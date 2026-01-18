// --- Logic for Tracking Focus & Pasting (Original) ---
let lastFocusedElement = null;

console.log("Supabase Notepad: Content script loaded in frame", window.location.href);

document.addEventListener("focus", (event) => {
  lastFocusedElement = event.target;
}, true);

const pasteText = (text) => {
  const target = lastFocusedElement || document.activeElement;

  if (!target || (!target.isContentEditable && target.tagName !== "INPUT" && target.tagName !== "TEXTAREA")) {
    console.warn("Supabase Notepad: No active text field found to paste into.");
    return false;
  }

  if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
    const start = target.selectionStart || 0;
    const end = target.selectionEnd || 0;
    const value = target.value;
    target.value = value.substring(0, start) + text + value.substring(end);
    target.selectionStart = target.selectionEnd = start + text.length;
  } else {
    target.focus();
    document.execCommand("insertText", false, text);
  }

  target.dispatchEvent(new Event("input", { bubbles: true }));
  target.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
};

// --- i18n Dictionary for Content Script ---
let activeLanguage = "pt"; // Default cache

const updateLanguage = () => {
  return new Promise((resolve) => {
    chrome.storage.local.get("appLanguage", (result) => {
      if (result.appLanguage) {
        activeLanguage = result.appLanguage;
      } else {
        // Fallback detection
        const browserLang = navigator.language || "en";
        activeLanguage = browserLang.startsWith("pt") ? "pt" : "en";
      }
      resolve(activeLanguage);
    });
  });
};

const getTranslation = (key) => {
  const isPT = activeLanguage === "pt";

  const strings = {
    searchPlaceholder: isPT ? "Digite para buscar..." : "Type to search...",
    noNotes: isPT ? "Nenhuma nota encontrada" : "No matching notes",
    untitled: isPT ? "Nota sem título" : "Untitled Note"
  };

  return strings[key] || key;
};

// --- Spotlight UI & Logic (Enhanced + i18n) ---

let modalContainer = null;
let filteredNotes = [];
let selectedIndex = 0;
let allNotes = [];

const injectStyles = () => {
  if (document.getElementById("supabase-notepad-styles")) return;
  const style = document.createElement("style");
  style.id = "supabase-notepad-styles";
  style.textContent = `
    @keyframes sn-slideDown {
      from { opacity: 0; transform: translate(-50%, -15px) scale(0.98); }
      to { opacity: 1; transform: translate(-50%, 0) scale(1); }
    }
    
    #supabase-notepad-modal {
      position: fixed;
      top: 20%;
      left: 50%;
      transform: translateX(-50%);
      width: 600px;
      max-width: 90%;
      background: rgba(30, 30, 30, 0.95);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05);
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: none;
      flex-direction: column;
      overflow: hidden;
      animation: sn-slideDown 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      opacity: 0;
    }

    #supabase-notepad-input {
      width: 100%;
      padding: 18px 20px;
      font-size: 18px;
      background: transparent;
      border: none;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      color: #fff;
      outline: none;
      transition: background 0.2s;
    }
    
    #supabase-notepad-input::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }

    #supabase-notepad-list {
      list-style: none;
      margin: 0;
      padding: 0;
      max-height: 320px;
      overflow-y: auto;
    }
    
    #supabase-notepad-list::-webkit-scrollbar {
      width: 8px;
    }
    #supabase-notepad-list::-webkit-scrollbar-track {
      background: transparent;
    }
    #supabase-notepad-list::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
    }
    
    .sn-item {
      padding: 12px 20px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      cursor: pointer;
      display: flex;
      flex-direction: column;
      transition: background 0.1s;
    }
    
    .sn-item.selected {
      background: rgba(0, 120, 212, 0.8);
    }
    
    .sn-item-title {
      font-weight: 600;
      font-size: 14px;
      color: #fff;
    }
    
    .sn-item.selected .sn-item-title {
      color: #fff;
    }
    
    .sn-item-preview {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.6);
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .sn-item.selected .sn-item-preview {
      color: rgba(255, 255, 255, 0.9);
    }
    
    .sn-empty {
      padding: 20px;
      text-align: center;
      color: rgba(255, 255, 255, 0.4);
    }
  `;
  document.head.appendChild(style);
};

const createModal = () => {
  if (document.getElementById("supabase-notepad-modal")) return;
  injectStyles();

  modalContainer = document.createElement("div");
  modalContainer.id = "supabase-notepad-modal";

  const input = document.createElement("input");
  input.id = "supabase-notepad-input";
  input.type = "text";
  input.placeholder = getTranslation("searchPlaceholder"); // i18n
  input.autocomplete = "off";

  const list = document.createElement("ul");
  list.id = "supabase-notepad-list";

  modalContainer.appendChild(input);
  modalContainer.appendChild(list);
  document.body.appendChild(modalContainer);

  input.addEventListener("input", (e) => filterAndRender(e.target.value));
  input.addEventListener("keydown", handleKeyNavigation);

  document.addEventListener("click", (e) => {
    if (modalContainer.style.display === "flex" && !modalContainer.contains(e.target)) {
      closeModal();
    }
  });
};

const openModal = (notes) => {
  if (!modalContainer) createModal();
  allNotes = notes;
  filteredNotes = notes;
  selectedIndex = 0;

  const input = document.getElementById("supabase-notepad-input");
  input.value = "";
  input.placeholder = getTranslation("searchPlaceholder"); // Update in case lang changed

  renderList();

  modalContainer.style.animation = "none";
  modalContainer.offsetHeight; // trigger reflow
  modalContainer.style.animation = "sn-slideDown 0.25s cubic-bezier(0.2, 0.8, 0.2, 1) forwards";

  modalContainer.style.display = "flex";

  setTimeout(() => input.focus(), 10);
};

const closeModal = () => {
  if (modalContainer) {
    modalContainer.style.display = "none";
    if (lastFocusedElement) lastFocusedElement.focus();
  }
};

const filterAndRender = (query) => {
  const lowerQuery = query.toLowerCase();
  filteredNotes = allNotes.filter(note =>
    (note.title && note.title.toLowerCase().includes(lowerQuery)) ||
    (note.content && note.content.toLowerCase().includes(lowerQuery))
  );
  selectedIndex = 0;
  renderList();
};

const renderList = () => {
  const list = document.getElementById("supabase-notepad-list");
  list.innerHTML = "";

  if (filteredNotes.length === 0) {
    const empty = document.createElement("li");
    empty.className = "sn-empty";
    empty.textContent = getTranslation("noNotes"); // i18n
    list.appendChild(empty);
    return;
  }

  filteredNotes.forEach((note, index) => {
    const li = document.createElement("li");
    li.className = `sn-item ${index === selectedIndex ? "selected" : ""}`;

    const title = document.createElement("span");
    title.className = "sn-item-title";
    title.textContent = note.title || getTranslation("untitledNote"); // i18n

    const preview = document.createElement("span");
    preview.className = "sn-item-preview";
    preview.textContent = note.content ? note.content.replace(/\n/g, " ") : "";

    li.appendChild(title);
    li.appendChild(preview);

    li.addEventListener("click", () => selectNoteAndPaste(note));
    li.addEventListener("mouseenter", () => {
      selectedIndex = index;
      Array.from(list.children).forEach((child, idx) => {
        if (idx === index) child.classList.add("selected");
        else child.classList.remove("selected");
      });
    });

    list.appendChild(li);
  });

  if (list.children[selectedIndex]) {
    list.children[selectedIndex].scrollIntoView({ block: "nearest" });
  }
};

const handleKeyNavigation = (e) => {
  if (filteredNotes.length === 0) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    selectedIndex = (selectedIndex + 1) % filteredNotes.length;
    renderList();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectedIndex = (selectedIndex - 1 + filteredNotes.length) % filteredNotes.length;
    renderList();
  } else if (e.key === "Enter") {
    e.preventDefault();
    selectNoteAndPaste(filteredNotes[selectedIndex]);
  } else if (e.key === "Escape") {
    e.preventDefault();
    closeModal();
  }
};

const selectNoteAndPaste = (note) => {
  if (!note) return;
  closeModal();
  setTimeout(() => {
    pasteText(note.content);
  }, 50);
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_SELECTION") {
    sendResponse({ selection: window.getSelection()?.toString() || "" });
  } else if (request.type === "PASTE_NOTE") {
    const success = pasteText(request.text);
    sendResponse({ success });
  } else if (request.type === "OPEN_SEARCH_MODAL") {
    updateLanguage().then(() => {
      openModal(request.notes);
      sendResponse({ success: true });
    });
    return true; // Keep message channel open for async response
  }
});
