import type { ExtensionMessage } from '@/types';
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
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message.type === 'SETTINGS_UPDATE') {
      chrome.storage.local.set({ settings: message.payload }).then(() => {
        sendResponse({ ok: true });
      });
      return true; 
    }
    if (message.type === 'PREMIUM_CHECK') {
      chrome.storage.local.get('settings').then(({ settings }) => {
        sendResponse({ isPremium: settings?.isPremium ?? false });
      });
      return true;
    }
  },
);
chrome.contextMenus?.create?.({
  id: 'spell-check-pro',
  title: 'Spell Check Pro',
  contexts: ['editable'],
});
