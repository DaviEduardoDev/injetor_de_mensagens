// ui-patch.js - Runtime UI Patching & Custom Toast & i18n
// This script overrides default browser alerts/confirms, injects a language toggle, and translates the UI.

document.addEventListener("DOMContentLoaded", async () => {
  // --- 0. Language Management ---
  const getStoredLanguage = () => {
    return new Promise((resolve) => {
      chrome.storage.local.get("appLanguage", (result) => {
        // Default to PT-BR if not set, or detect browser
        if (result.appLanguage) {
          resolve(result.appLanguage);
        } else {
          const browserLang = navigator.language || "en";
          const defaultLang = browserLang.startsWith("pt") ? "pt" : "en";
          chrome.storage.local.set({ appLanguage: defaultLang });
          resolve(defaultLang);
        }
      });
    });
  };

  const currentLang = await getStoredLanguage();

  // --- 1. Language Toggle UI ---
  const toggleContainer = document.createElement("div");
  toggleContainer.id = "lang-toggle";
  toggleContainer.style.cssText = `
        position: fixed;
        bottom: 10px;
        right: 15px;
        z-index: 9999;
        background: rgba(0, 0, 0, 0.8);
        padding: 4px;
        border-radius: 20px;
        display: flex;
        gap: 5px;
        backdrop-filter: blur(4px);
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
    `;

  const createLangBtn = (langCode, label) => {
    const btn = document.createElement("button");
    btn.textContent = label;
    btn.style.cssText = `
            background: ${currentLang === langCode ? 'rgba(255, 255, 255, 0.2)' : 'transparent'};
            color: ${currentLang === langCode ? '#fff' : 'rgba(255, 255, 255, 0.5)'};
            border: none;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: bold;
            cursor: pointer;
            transition: all 0.2s;
        `;
    btn.onclick = () => {
      if (currentLang !== langCode) {
        chrome.storage.local.set({ appLanguage: langCode }, () => {
          location.reload();
        });
      }
    };
    return btn;
  };

  toggleContainer.appendChild(createLangBtn("pt", "PT"));
  toggleContainer.appendChild(createLangBtn("en", "EN"));
  document.body.appendChild(toggleContainer);

  // --- 2. Translation Dictionary ---
  // Moved up so it can be used by alert/confirm/dom logic
  const translations = {
    // UI Static Text
    // Login / Auth Page
    "Your notes, everywhere.": "Suas notas, em qualquer lugar.",
    "Email address": "Endereço de e-mail",
    "Sign In": "Entrar",
    "Sign Up": "Cadastrar",
    "Create Account": "Criar Conta",
    "Forgot Password?": "Esqueceu a senha?",
    "Please enter your email address to reset your password:": "Por favor, digite seu e-mail para recuperar a senha:",
    "Sending password recovery email...": "Enviando e-mail de recuperação...",
    "Password recovery email sent! Check your inbox.": "E-mail de recuperação enviado! Verifique sua caixa de entrada.",
    "Error sending recovery email: ": "Erro ao enviar e-mail de recuperação: ",
    "Email is required.": "O e-mail é obrigatório.",
    "Enter your new password:": "Digite sua nova senha:",
    "Password is required.": "A senha é obrigatória.",
    "Updating password...": "Atualizando senha...",
    "Password updated successfully! You can now sign in.": "Senha atualizada com sucesso! Você pode entrar agora.",
    "Error updating password: ": "Erro ao atualizar a senha: ",
    "Don't have an account? Sign Up": "Não tem uma conta? Crie uma agora",
    "Don't have an account?": "Não tem uma conta?",
    "Already have an account? Sign In": "Já tem uma conta? Entrar",

    "Notes": "Notas",
    "My Notes": "Minhas Notas",
    "Add Note": "Adicionar Nota",
    "New Note": "Nova Nota",
    "Title": "Título",
    "Content": "Conteúdo",
    "Save": "Salvar",
    "Save Note": "Salvar Nota",
    "Cancel": "Cancelar",
    "Delete": "Excluir",
    "Edit": "Editar",
    "Settings": "Configurações",
    "Logout": "Sair",
    "Login": "Entrar",
    "Sign Up": "Cadastrar",
    "Email": "E-mail",
    "Password": "Senha",
    "Loading...": "Carregando...",
    "An error occurred": "Ocorreu um erro",

    // Dialogs & Messages
    "Are you sure?": "Você tem certeza?",
    "Are you sure you want to delete this note?": "Tem certeza que deseja excluir esta nota?",
    "Note deleted successfully": "Nota excluída com sucesso",
    "Note saved successfully": "Nota salva com sucesso",
    "Copied to clipboard": "Copiado para a área de transferência",
    "Please select a note": "Por favor, selecione uma nota",
    "Could not paste. Make sure you are on a web page and have a text field focused.": "Não foi possível colar. Certifique-se de estar em uma página web e ter um campo de texto focado.",

    // Tooltips (often single words)
    "Copy": "Copiar",
    "Remove": "Remover",
    "Back": "Voltar",
    "Close": "Fechar"
  };

  const getTranslatedText = (text) => {
    if (!text) return text;
    const trimmed = text.trim();
    return translations[trimmed] || trimmed; // Return original if no match
  };

  // --- 3. Custom Alert & Confirm Overrides ---

  // Custom Toast for Alerts
  const style = document.createElement("style");
  style.innerHTML = `
        .custom-toast {
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(-20px);
            background: #333;
            color: #fff;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s, transform 0.3s;
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 14px;
            pointer-events: none;
            max-width: 80%;
            text-align: center;
        }
        .custom-toast.show {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    `;
  document.head.appendChild(style);

  const toastContainer = document.createElement("div");
  toastContainer.className = "custom-toast";
  document.body.appendChild(toastContainer);

  // Override window.alert
  const originalAlert = window.alert;
  window.alert = function (message) {
    let displayMessage = message;
    if (currentLang === "pt") {
      displayMessage = getTranslatedText(message);
    }

    toastContainer.textContent = displayMessage;
    toastContainer.classList.add("show");
    setTimeout(() => {
      toastContainer.classList.remove("show");
    }, 3000);
  };

  // Override window.confirm
  const originalConfirm = window.confirm;
  window.confirm = function (message) {
    let displayMessage = message;
    if (currentLang === "pt") {
      displayMessage = getTranslatedText(message);
    }
    // We still use the native confirm, but with translated text.
    // We cannot easily replace confirm() with a non-blocking UI without breaking app logic.
    return originalConfirm(displayMessage);
  };

  // --- 4. Runtime DOM Translation (i18n) ---
  // Only run if language is PT
  if (currentLang === "pt") {
    const translateNode = (node) => {
      if (!node) return;

      // 1. Text Nodes
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue.trim();
        // We use the dictionary directly.
        // NOTE: We only replace if there IS a translation, to avoid weird artifacts.
        if (text && translations[text]) {
          node.nodeValue = translations[text];
        }
      }
      // 2. Element Attributes (title, placeholder, aria-label)
      else if (node.nodeType === Node.ELEMENT_NODE) {
        // Placeholder
        if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
          const placeholder = node.getAttribute("placeholder");
          if (placeholder && translations[placeholder]) {
            node.setAttribute("placeholder", translations[placeholder]);
          }
        }

        // Title (Tooltips)
        const title = node.getAttribute("title");
        if (title && translations[title]) {
          node.setAttribute("title", translations[title]);
        }

        // Aria Label
        const ariaLabel = node.getAttribute("aria-label");
        if (ariaLabel && translations[ariaLabel]) {
          node.setAttribute("aria-label", translations[ariaLabel]);
        }

        // Recursively Check Children
        node.childNodes.forEach(translateNode);
      }
    };

    // Initial Translation
    translateNode(document.body);

    // Observer for Dynamic Content (React updates)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        // Inject Forgot Password link if on login page
        const passwordInput = document.querySelector('input[type="password"]');
        if (passwordInput && !document.getElementById('forgot-password-link')) {
          const link = document.createElement('a');
          link.id = 'forgot-password-link';
          link.href = '#';
          link.innerText = getTranslatedText("Forgot Password?");
          link.style.cssText = 'display: block; margin-top: 5px; font-size: 12px; color: #888; text-decoration: none; text-align: right; cursor: pointer; transition: color 0.2s;';
          link.onmouseover = () => link.style.color = '#ddd';
          link.onmouseout = () => link.style.color = '#888';

          link.onclick = async (e) => {
            e.preventDefault();
            let email = document.querySelector('input[type="email"]')?.value;

            if (!email) {
              email = prompt(getTranslatedText("Please enter your email address to reset your password:"));
            }

            if (email) {
              window.alert(getTranslatedText("Sending password recovery email..."));
              try {
                const response = await fetch('https://nekzmgzpsigumcaxdeeh.supabase.co/auth/v1/recover', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5la3ptZ3pwc2lndW1jYXhkZWVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM5MDIzODIsImV4cCI6MjA3OTQ3ODM4Mn0.zabHd8DHtJRlyirbY5lTgxvjUAGDEuYKu6y4Z6m6KRw'
                  },
                  body: JSON.stringify({ email: email })
                });

                if (response.ok) {
                  window.alert(getTranslatedText("Password recovery email sent! Check your inbox."));
                } else {
                  const data = await response.json();
                  window.alert(getTranslatedText("Error sending recovery email: ") + (data.msg || data.message || data.error_description || "Unknown error"));
                }
              } catch (err) {
                window.alert(getTranslatedText("Error sending recovery email: ") + err.message);
              }
            } else {
              // User cancelled prompt or empty
            }
          };

          passwordInput.parentNode.insertBefore(link, passwordInput.nextSibling);
        }

        // Translate added nodes
        mutation.addedNodes.forEach((node) => {
          translateNode(node);
        });

        // Translate character data changes (text updates)
        if (mutation.type === 'characterData') {
          translateNode(mutation.target);
        }

        // Watch for attribute changes (tooltips appearing dynamically)
        if (mutation.type === 'attributes') {
          const node = mutation.target;
          const attrName = mutation.attributeName;
          if (['title', 'placeholder', 'aria-label'].includes(attrName)) {
            const val = node.getAttribute(attrName);
            if (val && translations[val]) {
              // Prevent infinite loop by checking if it's already translated
              if (val !== translations[val]) {
                node.setAttribute(attrName, translations[val]);
              }
            }
          }
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true, // Watch attributes too
      attributeFilter: ['title', 'placeholder', 'aria-label']
    });

    console.log("Supabase Notepad: Full Runtime translation to PT active.");
  }
});
