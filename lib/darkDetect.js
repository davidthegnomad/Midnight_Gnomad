import { isDarkColor, isTransparentBg, luminance } from './colorUtils.js';

const DARK_CLASS_RE =
  /\b(dark|theme-dark|dark-mode|darkmode|lights-out|night-mode|gn-dark|color-scheme-dark)\b/i;

const LIGHT_CLASS_RE = /\b(light|theme-light|light-mode)\b/i;

/**
 * Pure hint evaluation (testable without DOM).
 * @param {object} hints
 * @returns {boolean | null} true = native dark, false = native light, null = unknown
 */
export function evaluateDarkHints(hints) {
  const {
    colorSchemeMeta = '',
    themeColor = '',
    htmlColorScheme = '',
    htmlClass = '',
    bodyClass = '',
    htmlDataTheme = '',
    bodyDataTheme = '',
    htmlDataColorMode = '',
    bodyDataColorMode = '',
    htmlHasDarkAttr = false,
    htmlBg = '',
    bodyBg = '',
    htmlColor = '',
    bodyColor = '',
  } = hints;

  if (/dark/i.test(colorSchemeMeta) && !/only\s+light/i.test(colorSchemeMeta)) {
    return true;
  }

  if (htmlColorScheme.includes('dark') && !htmlColorScheme.includes('only light')) {
    return true;
  }

  if (themeColor && isDarkColor(themeColor)) {
    return true;
  }

  if (htmlHasDarkAttr) {
    return true;
  }

  const themeTokens = [
    htmlDataTheme,
    bodyDataTheme,
    htmlDataColorMode,
    bodyDataColorMode,
    htmlClass,
    bodyClass,
  ]
    .filter(Boolean)
    .join(' ');

  if (DARK_CLASS_RE.test(themeTokens)) {
    return true;
  }

  if (LIGHT_CLASS_RE.test(themeTokens)) {
    return false;
  }

  const htmlBgDark = !isTransparentBg(htmlBg) && isDarkColor(htmlBg);
  const bodyBgDark = !isTransparentBg(bodyBg) && isDarkColor(bodyBg);
  const htmlBgLight = !isTransparentBg(htmlBg) && !isDarkColor(htmlBg);
  const bodyBgLight = !isTransparentBg(bodyBg) && !isDarkColor(bodyBg);

  if (htmlBgDark && (isTransparentBg(bodyBg) || bodyBgDark)) {
    return true;
  }

  if (bodyBgDark && (isTransparentBg(htmlBg) || htmlBgDark)) {
    return true;
  }

  if (htmlBgLight && bodyBgLight) {
    return false;
  }

  const brightText =
    [htmlColor, bodyColor].some((c) => !isTransparentBg(c) && luminance(c) !== null && luminance(c) > 200);

  if ((htmlBgDark || bodyBgDark) && brightText) {
    return true;
  }

  return null;
}

/**
 * Detect if the current page already uses a dark theme.
 */
export function isNativeDarkSite(doc = document) {
  const html = doc.documentElement;
  const body = doc.body;

  const htmlStyle = doc.defaultView?.getComputedStyle(html);
  const bodyStyle = body ? doc.defaultView?.getComputedStyle(body) : null;

  return evaluateDarkHints({
    colorSchemeMeta: doc.querySelector('meta[name="color-scheme"]')?.content || '',
    themeColor: doc.querySelector('meta[name="theme-color"]')?.getAttribute('content') || '',
    htmlColorScheme: htmlStyle?.colorScheme || '',
    htmlClass: html.className || '',
    bodyClass: body?.className || '',
    htmlDataTheme: html.getAttribute('data-theme') || '',
    bodyDataTheme: body?.getAttribute('data-theme') || '',
    htmlDataColorMode: html.getAttribute('data-color-mode') || '',
    bodyDataColorMode: body?.getAttribute('data-color-mode') || '',
    htmlHasDarkAttr: html.hasAttribute('dark'),
    htmlBg: htmlStyle?.backgroundColor || '',
    bodyBg: bodyStyle?.backgroundColor || '',
    htmlColor: htmlStyle?.color || '',
    bodyColor: bodyStyle?.color || '',
  });
}
