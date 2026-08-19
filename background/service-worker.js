/**
 * GitPulse - Background Service Worker (Manifest V3)
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log('GitPulse extension installed successfully.');

  // Create context menus for quick dev access
  if (chrome.contextMenus) {
    chrome.contextMenus.create({
      id: 'gitpulse-parent',
      title: 'GitPulse Tools',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: 'gitpulse-b64-encode',
      parentId: 'gitpulse-parent',
      title: 'Encode selected text to Base64',
      contexts: ['selection']
    });

    chrome.contextMenus.create({
      id: 'gitpulse-b64-decode',
      parentId: 'gitpulse-parent',
      title: 'Decode selected Base64 text',
      contexts: ['selection']
    });
  }
});

// Context Menu listener
if (chrome.contextMenus) {
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (!info.selectionText) return;

    if (info.menuItemId === 'gitpulse-b64-encode') {
      try {
        const encoded = btoa(unescape(encodeURIComponent(info.selectionText)));
        chrome.storage.local.set({ tool_b64_clipboard: encoded });
      } catch (e) {
        console.error('Context menu encode error:', e);
      }
    } else if (info.menuItemId === 'gitpulse-b64-decode') {
      try {
        const decoded = decodeURIComponent(escape(atob(info.selectionText)));
        chrome.storage.local.set({ tool_b64_clipboard: decoded });
      } catch (e) {
        console.error('Context menu decode error:', e);
      }
    }
  });
}
