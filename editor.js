/**
 * Mo Tech Social Studio — pure helpers behind the canvas editor.
 * Zero dependencies. Runs in the browser and in Node.
 *
 * MIT License · Copyright (c) 2026 Mo Tech
 */

/** Export sizes. All are the real pixel sizes the platforms accept. */
export const FORMATS = [
  { id: 'square', label: 'مربع ١:١', hint: 'إنستجرام · فيسبوك', width: 1080, height: 1080 },
  { id: 'portrait', label: 'طولي ٤:٥', hint: 'إنستجرام · فيسبوك', width: 1080, height: 1350 },
  { id: 'story', label: 'ستوري ٩:١٦', hint: 'تيك توك · ريلز · ستوري', width: 1080, height: 1920 },
  { id: 'landscape', label: 'عرضي ١٦:٩', hint: 'يوتيوب · لينكدإن', width: 1280, height: 720 },
];

/**
 * Areas covered by the platform's own interface, where text gets hidden.
 * Percentages of the canvas, measured from the edges.
 */
export const SAFE_ZONES = {
  story: { top: 0.13, bottom: 0.22, left: 0.06, right: 0.12 },
  square: { top: 0.04, bottom: 0.04, left: 0.04, right: 0.04 },
  portrait: { top: 0.04, bottom: 0.04, left: 0.04, right: 0.04 },
  landscape: { top: 0.04, bottom: 0.04, left: 0.04, right: 0.04 },
};

export const BRAND_PRESETS = [
  { id: 'motech', label: 'مو تك', from: '#0d1117', to: '#123c33', accent: '#3fd0a0' },
  { id: 'night', label: 'ليلي', from: '#111827', to: '#1f2937', accent: '#93c5fd' },
  { id: 'sunrise', label: 'شروق', from: '#7c2d12', to: '#f59e0b', accent: '#fff7ed' },
  { id: 'clean', label: 'فاتح', from: '#f8fafc', to: '#e2e8f0', accent: '#0f172a' },
];

export function findFormat(id) {
  return FORMATS.find((format) => format.id === id) || FORMATS[0];
}

export function safeZoneFor(formatId, width, height) {
  const zone = SAFE_ZONES[formatId] || SAFE_ZONES.square;
  return {
    top: Math.round(zone.top * height),
    bottom: Math.round(zone.bottom * height),
    left: Math.round(zone.left * width),
    right: Math.round(zone.right * width),
  };
}

/** "#3fd0a0" or "3fd0a0" or "#3fd" to {r,g,b}; null when it is not a colour. */
export function parseColor(value) {
  const text = String(value ?? '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(text)) {
    return {
      r: parseInt(text[0] + text[0], 16),
      g: parseInt(text[1] + text[1], 16),
      b: parseInt(text[2] + text[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(text)) {
    return {
      r: parseInt(text.slice(0, 2), 16),
      g: parseInt(text.slice(2, 4), 16),
      b: parseInt(text.slice(4, 6), 16),
    };
  }
  return null;
}

export function isHexColor(value) {
  return parseColor(value) !== null;
}

/** Normalise any accepted colour to "#rrggbb", or fall back. */
export function normalizeColor(value, fallback = '#000000') {
  const color = parseColor(value);
  if (!color) return fallback;
  const hex = (n) => n.toString(16).padStart(2, '0');
  return `#${hex(color.r)}${hex(color.g)}${hex(color.b)}`;
}

/** Readable text colour for a background, using perceived brightness. */
export function contrastColor(background, light = '#ffffff', dark = '#111827') {
  const color = parseColor(background);
  if (!color) return light;
  const brightness = (color.r * 299 + color.g * 587 + color.b * 114) / 1000;
  return brightness > 150 ? dark : light;
}

/**
 * End points of a linear gradient for an angle in degrees
 * (0 = bottom to top, 90 = left to right, like CSS).
 */
export function gradientPoints(angleDeg, width, height) {
  const angle = ((Number(angleDeg) || 0) * Math.PI) / 180;
  const half = Math.abs(Math.sin(angle)) * width / 2 + Math.abs(Math.cos(angle)) * height / 2;
  const cx = width / 2;
  const cy = height / 2;
  const dx = Math.sin(angle) * half;
  const dy = -Math.cos(angle) * half;
  return {
    x0: cx - dx,
    y0: cy - dy,
    x1: cx + dx,
    y1: cy + dy,
  };
}

/**
 * Wrap text to a pixel width.
 * measure(text) must return the rendered width of a string.
 * Handles explicit newlines, collapses spaces, and splits words that are
 * wider than the line on their own.
 */
export function wrapText(text, maxWidth, measure) {
  const paragraphs = String(text ?? '').split(/\r?\n/);
  const lines = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }

    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (measure(candidate) <= maxWidth) {
        current = candidate;
        continue;
      }

      if (current) lines.push(current);

      if (measure(word) <= maxWidth) {
        current = word;
      } else {
        let piece = '';
        for (const char of word) {
          if (piece && measure(piece + char) > maxWidth) {
            lines.push(piece);
            piece = char;
          } else {
            piece += char;
          }
        }
        current = piece;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

/** File name that survives every OS: no slashes, no spaces, no surprises. */
export function exportName(formatId, kind = 'png', date = new Date()) {
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const safeKind = String(kind).toLowerCase() === 'jpg' ? 'jpg' : 'png';
  return `motech-post-${formatId}-${stamp}.${safeKind}`;
}

/** Where the text block starts, given its anchor. */
export function textAnchorY(anchor, height, zone) {
  const top = zone.top;
  const bottom = height - zone.bottom;
  if (anchor === 'top') return top;
  if (anchor === 'bottom') return bottom;
  return Math.round((top + bottom) / 2);
}

/** Scale a font size from the design width so every format stays readable. */
export function scaledFont(size, width, designWidth = 1080) {
  const scale = width / designWidth;
  return Math.max(12, Math.round(Number(size) * scale));
}
