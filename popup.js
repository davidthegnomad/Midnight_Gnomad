const toggleEl = document.getElementById('toggle');
const statusEl = document.getElementById('status');
const blacklistBtn = document.getElementById('blacklistBtn');

function setStatus(text, dim = true) {
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.style.opacity = dim ? '1' : '1';
}

async function refreshTabStatus() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || tab.url?.startsWith('chrome://')) {
    setStatus('Open a normal web page to use Midnight Gnomad.');
    toggleEl.disabled = true;
    blacklistBtn.disabled = true;
    return;
  }

  toggleEl.disabled = false;
  blacklistBtn.disabled = false;

  try {
    const status = await chrome.tabs.sendMessage(tab.id, { type: 'GET_STATUS' });
    if (status?.nativeDark) {
      setStatus('This page is already dark — inversion is off.');
      toggleEl.checked = false;
      toggleEl.disabled = true;
    } else if (status?.inverted) {
      setStatus('Dark mode is active on this tab.');
      toggleEl.disabled = false;
    } else {
      setStatus('Dark mode is off on this tab.');
    }
  } catch {
    setStatus('Reload this tab after installing or updating the extension.');
  }
}

chrome.storage.local.get(['enabled', 'blacklist'], async (res) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  let onBlacklist = false;

  if (tab?.url) {
    try {
      const domain = new URL(tab.url).hostname;
      onBlacklist = (res.blacklist || []).includes(domain);
    } catch {
      /* ignore */
    }
  }

  toggleEl.checked = !onBlacklist && res.enabled !== false;
  await refreshTabStatus();
});

toggleEl.addEventListener('change', async (e) => {
  const isEnabled = e.target.checked;
  await chrome.storage.local.set({ enabled: isEnabled });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: 'RECONCILE' });
    } catch {
      /* content script not ready */
    }
  }

  await refreshTabStatus();
});

blacklistBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) return;

  let domain;
  try {
    domain = new URL(tab.url).hostname;
  } catch {
    return;
  }

  chrome.storage.local.get(['blacklist'], (res) => {
    const list = res.blacklist || [];
    if (list.includes(domain)) {
      chrome.storage.local.set({ blacklist: list.filter((d) => d !== domain) }, () => {
        setStatus(`${domain} is no longer excluded.`);
        chrome.tabs.reload(tab.id);
      });
      return;
    }

    list.push(domain);
    chrome.storage.local.set({ blacklist: list }, () => {
      setStatus(`${domain} excluded.`);
      chrome.tabs.reload(tab.id);
    });
  });
});
