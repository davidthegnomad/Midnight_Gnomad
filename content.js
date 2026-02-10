const STYLE_ID = 'midnight-gnomad-style';

const applyTheme = (shouldEnable) => {
    let styleTag = document.getElementById(STYLE_ID);

    if (shouldEnable && !styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = STYLE_ID;
        styleTag.textContent = `
      html { filter: invert(1) hue-rotate(180deg) !important; background: #fff !important; }
      img, video, iframe, canvas, [style*="background-image"] { 
        filter: invert(1) hue-rotate(180deg) !important; 
      }
    `;
        document.documentElement.appendChild(styleTag);
    } else if (!shouldEnable && styleTag) {
        styleTag.remove();
    }
};

const isDark = (colorStr) => {
    if (!colorStr) return false;
    const match = colorStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return false;
    const [_, r, g, b] = match.map(Number);
    // Brightness formula
    return ((r * 299 + g * 587 + b * 114) / 1000) < 128;
};

const checkAndApply = () => {
    chrome.storage.local.get(['enabled', 'blacklist'], (res) => {
        const domain = window.location.hostname;
        const isBlacklisted = (res.blacklist || []).includes(domain);
        const isEnabled = res.enabled !== false;

        if (!isEnabled || isBlacklisted) {
            applyTheme(false);
            return;
        }

        // Heuristic: If body is explicitly strict dark, don't invert
        if (document.body) {
            const bg = window.getComputedStyle(document.body).backgroundColor;
            // If body is dark (opacity > 0), disable
            if (bg && bg !== 'rgba(0, 0, 0, 0)' && isDark(bg)) {
                // Site is native dark mode
                applyTheme(false);
                return;
            }
        }

        // Default to enabled if no strong signal to disable
        applyTheme(true);
    });
};

// Initial run
checkAndApply();

// Re-check when DOM is ready (to catch body styles)
window.addEventListener('DOMContentLoaded', checkAndApply);
window.addEventListener('load', checkAndApply);

// Listen for instant toggles from popup.js
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'TOGGLE') {
        applyTheme(msg.enabled);
    }
});

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', checkAndApply);
