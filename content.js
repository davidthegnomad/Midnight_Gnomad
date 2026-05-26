import { evaluateDarkHints, isNativeDarkSite } from './lib/darkDetect.js';

const STYLE_ID = 'midnight-gnomad-style';
const SKIP_ATTR = 'data-midnight-gnomad-skip';

const INVERT_CSS = `
  html {
    filter: invert(1) hue-rotate(180deg) !important;
    background-color: #fff !important;
  }
  img, picture, video, canvas, iframe, embed, object, svg image, .midnight-reinvert {
    filter: invert(1) hue-rotate(180deg) !important;
  }
`;

let reconcileTimer = null;
let themeObserver = null;

function applyTheme(shouldEnable) {
  const html = document.documentElement;
  let styleTag = document.getElementById(STYLE_ID);

  if (shouldEnable && !styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = STYLE_ID;
    styleTag.textContent = INVERT_CSS;
    html.appendChild(styleTag);
    html.removeAttribute(SKIP_ATTR);
  } else if (!shouldEnable && styleTag) {
    styleTag.remove();
  }
}

function markNativeDarkSkip(isSkipped) {
  if (isSkipped) {
    document.documentElement.setAttribute(SKIP_ATTR, 'native-dark');
  } else {
    document.documentElement.removeAttribute(SKIP_ATTR);
  }
}

/** Fast check before body exists (document_start). */
function isNativeDarkEarly() {
  const html = document.documentElement;
  const htmlStyle = document.defaultView?.getComputedStyle(html);

  const hint = evaluateDarkHints({
    colorSchemeMeta: document.querySelector('meta[name="color-scheme"]')?.content || '',
    themeColor: document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || '',
    htmlColorScheme: htmlStyle?.colorScheme || '',
    htmlClass: html.className || '',
    htmlDataTheme: html.getAttribute('data-theme') || '',
    htmlDataColorMode: html.getAttribute('data-color-mode') || '',
    htmlHasDarkAttr: html.hasAttribute('dark'),
    htmlBg: htmlStyle?.backgroundColor || '',
    htmlColor: htmlStyle?.color || '',
  });

  return hint === true;
}

function reconcile() {
  chrome.storage.local.get(['enabled', 'blacklist'], (res) => {
    const domain = window.location.hostname;
    const isBlacklisted = (res.blacklist || []).includes(domain);
    const isEnabled = res.enabled !== false;

    if (!isEnabled || isBlacklisted) {
      applyTheme(false);
      markNativeDarkSkip(false);
      return;
    }

    if (isNativeDarkSite() === true || isNativeDarkEarly()) {
      applyTheme(false);
      markNativeDarkSkip(true);
      return;
    }

    applyTheme(true);
    markNativeDarkSkip(false);
  });
}

function scheduleReconcile() {
  clearTimeout(reconcileTimer);
  reconcileTimer = setTimeout(reconcile, 120);
}

function startThemeObserver() {
  if (themeObserver) return;

  const config = {
    attributes: true,
    attributeFilter: ['class', 'dark', 'data-theme', 'data-color-mode', 'data-bs-theme', 'style'],
  };

  themeObserver = new MutationObserver(scheduleReconcile);
  themeObserver.observe(document.documentElement, config);

  if (document.body) {
    themeObserver.observe(document.body, config);
  }
}

let bgObserver = null;

function checkNodeForBackground(node) {
  if (node.nodeType !== 1) return; // Only element nodes
  const skipTags = ['IMG', 'PICTURE', 'VIDEO', 'IFRAME', 'CANVAS', 'SVG'];
  if (skipTags.includes(node.tagName)) return;

  const style = window.getComputedStyle(node);
  if (style.backgroundImage && style.backgroundImage !== 'none' && style.backgroundImage.startsWith('url(')) {
    node.classList.add('midnight-reinvert');
  }
}

function startBackgroundObserver() {
  if (bgObserver) return;

  bgObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => {
        checkNodeForBackground(node);
        if (node.nodeType === 1) {
          node.querySelectorAll('*').forEach(checkNodeForBackground);
        }
      });
    }
  });

  bgObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // Initial check
  document.querySelectorAll('*').forEach(checkNodeForBackground);
}

// document_start: never flash invert on pages already dark
if (!isNativeDarkEarly()) {
  applyTheme(true);
}

reconcile();

document.addEventListener('DOMContentLoaded', () => {
  reconcile();
  startThemeObserver();
  startBackgroundObserver();
});

window.addEventListener('load', reconcile);

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'GET_STATUS') {
    const nativeDark = isNativeDarkSite() === true || isNativeDarkEarly();
    sendResponse({
      nativeDark,
      inverted: Boolean(document.getElementById(STYLE_ID)),
    });
    return true;
  }

  if (msg.type === 'RECONCILE') {
    reconcile();
    sendResponse({ ok: true });
    return true;
  }

  return false;
});
