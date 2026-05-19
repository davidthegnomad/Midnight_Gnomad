# Midnight Gnomad 🌙

**Midnight Gnomad** is a premium, intelligent dark mode extension for Chrome that transforms the bright web into a soothing, high-contrast nightscape.

![Midnight Gnomad Icon](icon.png)

## Features

*   **Smart Inversion Engine**: Uses high-performance CSS filters (`invert` and `hue-rotate`) to darken pages without breaking images or videos.
*   **Zero-Latency Switching**: Injects styles at `document_start` to eliminate blinding white flashes on page loads.
*   **Native Dark Mode Detection**: Automatically detects if a website is already dark (e.g., YouTube Dark Mode, Discord) and disables itself to prevent "double negative" inversions.
*   **Glassmorphic Interface**: A modern, beautiful popup UI.
*   **Domain Blacklist**: Easily exclude specific domains with a single click.

## Installation

1.  Clone or download this repository.
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** in the top right corner.
4.  Click **Load unpacked**.
5.  Select the `Midnight Gnomad` directory.

## Usage

*   **Toggle Global Dark Mode**: Click the extension icon and use the master switch.
*   **Whitelist a Site**: If a site looks broken or you prefer its original design, click "Exclude This Domain" in the popup.
*   **Enjoy the Shadows**: Browse the web without eye strain.

## Development

*   `manifest.json`: Extension configuration (Manifest V3).
*   `content.js`: Injects inversion CSS and reconciles with storage + native-dark detection.
*   `lib/darkDetect.js` / `lib/colorUtils.js`: Heuristics for sites that are already dark (meta `color-scheme`, `html[dark]`, theme classes, dark backgrounds).
*   `popup.html` / `popup.js`: Popup UI and per-tab status.
*   `demo.html`: Local test page for inversion and the built-in dark section (should stay unchanged).
*   `npm test`: Unit tests for color parsing and dark-detection hints.

## Privacy

Midnight Gnomad runs entirely on your device. It stores your preferences (enabled status and blacklist) locally using `chrome.storage.local`. No browsing data is tracked or sent to external servers.

---
*Created by [Your Name/Handle]*
# Midnight_Gnomad
