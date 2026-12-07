// Background service worker

// Listen for installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('DOMCraft installed');
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CONFIG') {
    getConfig(message.url)
      .then(config => sendResponse({ config }))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }
  
  if (message.type === 'SAVE_CONFIG') {
    saveConfig(message.url, message.config)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }
});

async function getConfig(url) {
  const urlObj = new URL(url);
  const keys = [
    `page:${urlObj.href}`,
    `path:${urlObj.origin}${urlObj.pathname}`,
    `domain:${urlObj.origin}`
  ];
  
  const result = await chrome.storage.local.get(keys);
  
  for (const key of keys) {
    if (result[key]) {
      return result[key];
    }
  }
  
  return null;
}

async function saveConfig(url, config) {
  const urlObj = new URL(url);
  let storageKey;
  
  switch (config.urlPattern) {
    case 'exact':
      storageKey = `page:${urlObj.href}`;
      break;
    case 'path':
      storageKey = `path:${urlObj.origin}${urlObj.pathname}`;
      break;
    case 'domain':
      storageKey = `domain:${urlObj.origin}`;
      break;
    case 'custom':
      storageKey = `custom:${config.customPattern}`;
      break;
    default:
      storageKey = `page:${urlObj.href}`;
  }
  
  await chrome.storage.local.set({ [storageKey]: config });
}
