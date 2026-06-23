import type { ExtensionMessage } from '@/types';

// Default settings persisted in chrome.storage.local
const DEFAULT_SETTINGS = {
  enabled: true,
  locale: 'en_US',
  mode: 'spell',
  isPremium: false,
};

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  }
});

// Relay messages from popup → content scripts
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message.type === 'SETTINGS_UPDATE') {
      chrome.storage.local.set({ settings: message.payload }).then(() => {
        sendResponse({ ok: true });
      });
      return true; // keep channel open for async sendResponse
    }

    if (message.type === 'PREMIUM_CHECK') {
      chrome.storage.local.get('settings').then(({ settings }) => {
        sendResponse({ isPremium: settings?.isPremium ?? false });
      });
      return true;
    }
  },
);

// Context menu — future: right-click → "Spell Check Pro"
chrome.contextMenus?.create?.({
  id: 'spell-check-pro',
  title: 'Spell Check Pro',
  contexts: ['editable'],
});
