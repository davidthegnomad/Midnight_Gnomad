/**
 * Color parsing for native dark-mode detection (unit-testable).
 */

/** @returns {{ r: number, g: number, b: number, a: number } | null} */
export function parseColor(colorStr) {
  if (!colorStr || colorStr === 'transparent') return null;

  const rgb = colorStr.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/i);
  if (rgb) {
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
      a: rgb[4] !== undefined ? Number(rgb[4]) : 1,
    };
  }

  const hex = colorStr.trim().match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }

  return null;
}

/** Relative luminance 0–255 (sRGB weighted). */
export function luminance(colorStr) {
  const c = parseColor(colorStr);
  if (!c || c.a < 0.08) return null;
  return (c.r * 299 + c.g * 587 + c.b * 114) / 1000;
}

export function isDarkColor(colorStr, threshold = 128) {
  const lum = luminance(colorStr);
  return lum !== null && lum < threshold;
}

export function isTransparentBg(colorStr) {
  if (!colorStr || colorStr === 'transparent') return true;
  const c = parseColor(colorStr);
  return !c || c.a < 0.08;
}
