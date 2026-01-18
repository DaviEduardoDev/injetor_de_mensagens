chrome.contextMenus.onClicked.addListener((e, t) => { if (e.menuItemId.toString().startsWith("paste-note-") && t?.id) { const o = e.menuItemId.toString().replace("paste-note-", ""), s = decodeURIComponent(o); chrome.tabs.sendMessage(t.id, { type: "PASTE_NOTE", text: s }, { frameId: e.frameId }) } }); const r = async () => { chrome.contextMenus.removeAll(), chrome.contextMenus.create({ id: "supabase-notepad-root", title: "Injetor de Mensagens", contexts: ["editable"] }); const { notes: e } = await chrome.storage.local.get("notes"); e && Array.isArray(e) && e.length > 0 ? e.forEach(t => { chrome.contextMenus.create({ id: `note-${t.id}`, parentId: "supabase-notepad-root", title: t.title || "Untitled Note", contexts: ["editable"] }) }) : chrome.contextMenus.create({ id: "no-notes", parentId: "supabase-notepad-root", title: "No notes available", contexts: ["editable"], enabled: !1 }) }; chrome.storage.onChanged.addListener((e, t) => { t === "local" && e.notes && r() }); chrome.runtime.onInstalled.addListener(() => { r() }); chrome.contextMenus.onClicked.addListener(async (e, t) => { if (e.menuItemId.toString().startsWith("note-") && t?.id) { const o = e.menuItemId.toString().replace("note-", ""), a = (await chrome.storage.local.get("notes")).notes?.find(n => n.id === o); if (a) try { await chrome.tabs.sendMessage(t.id, { type: "PASTE_NOTE", text: a.content }, { frameId: e.frameId }) } catch (n) { console.error("Supabase Notepad: Could not paste note. The content script might not be loaded in this frame.", n) } } });

// --- Quick Search Listener ---
chrome.commands.onCommand.addListener(async (command) => {
    if (command === "open-search") {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
            const { notes } = await chrome.storage.local.get("notes");
            // Send message to the active tab to open the modal
            chrome.tabs.sendMessage(tab.id, {
                type: "OPEN_SEARCH_MODAL",
                notes: notes || []
            }).catch(err => console.log("Could not send to tab (maybe content script not loaded):", err));
        }
    }
});
