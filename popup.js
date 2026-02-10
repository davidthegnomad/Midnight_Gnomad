// Sync UI with storage on open
chrome.storage.local.get(['enabled'], (res) => {
  document.getElementById('toggle').checked = res.enabled ?? true;
});

// Toggle Master Switch
document.getElementById('toggle').addEventListener('change', (e) => {
  const isEnabled = e.target.checked;
  chrome.storage.local.set({ enabled: isEnabled });

  // Tell current tab to update immediately
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'TOGGLE', enabled: isEnabled });
    }
  });
});

// Blacklist Logic
document.getElementById('blacklistBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url) return;
  
  const domain = new URL(tab.url).hostname;

  chrome.storage.local.get(['blacklist'], (res) => {
    const list = res.blacklist || [];
    if (!list.includes(domain)) {
      list.push(domain);
      chrome.storage.local.set({ blacklist: list }, () => {
        alert(`${domain} excluded!`);
        chrome.tabs.reload(tab.id); // Reload to remove styles
      });
    }
  });
});
