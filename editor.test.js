import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  BRAND_PRESETS,
  FORMATS,
  contrastColor,
  exportName,
  findFormat,
  gradientPoints,
  isHexColor,
  normalizeColor,
  parseColor,
  safeZoneFor,
  scaledFont,
  textAnchorY,
  wrapText,
} from './editor.js';

/** Fake text measurement: every character is 10px wide. */
const measure = (text) => String(text).length * 10;

test('formats carry the real export sizes', () => {
  assert.equal(FORMATS.length, 4);
  const story = findFormat('story');
  assert.equal(story.width, 1080);
  assert.equal(story.height, 1920);
  assert.equal(findFormat('landscape').width, 1280);
  assert.equal(findFormat('nope').id, 'square');
  for (const format of FORMATS) {
    assert.ok(format.label && format.width > 0 && format.height > 0);
  }
});

test('safe zones scale with the canvas', () => {
  const zone = safeZoneFor('story', 1080, 1920);
  assert.equal(zone.top, Math.round(0.13 * 1920));
  assert.equal(zone.bottom, Math.round(0.22 * 1920));
  assert.equal(zone.right, Math.round(0.12 * 1080));
  const square = safeZoneFor('square', 1080, 1080);
  assert.equal(square.top, 43);
});

test('parseColor accepts three and six digit hex, rejects junk', () => {
  assert.deepEqual(parseColor('#3fd0a0'), { r: 63, g: 208, b: 160 });
  assert.deepEqual(parseColor('3FD0A0'), { r: 63, g: 208, b: 160 });
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255 });
  assert.equal(parseColor('red'), null);
  assert.equal(parseColor('#12345'), null);
  assert.equal(parseColor(''), null);
  assert.equal(isHexColor('#0d1117'), true);
  assert.equal(isHexColor('#zzz'), false);
});

test('normalizeColor always returns six digit hex', () => {
  assert.equal(normalizeColor('#fff'), '#ffffff');
  assert.equal(normalizeColor('3fd0a0'), '#3fd0a0');
  assert.equal(normalizeColor('nope', '#123456'), '#123456');
});

test('contrastColor picks a readable text colour', () => {
  assert.equal(contrastColor('#ffffff'), '#111827');
  assert.equal(contrastColor('#000000'), '#ffffff');
  assert.equal(contrastColor('#3fd0a0'), '#111827');
  assert.equal(contrastColor('nope'), '#ffffff');
});

test('gradientPoints stays inside the canvas and flips with the angle', () => {
  const flat = gradientPoints(90, 1000, 500);
  assert.ok(Math.abs(flat.x0 - 0) < 1e-9);
  assert.ok(Math.abs(flat.x1 - 1000) < 1e-9);
  assert.ok(Math.abs(flat.y0 - 250) < 1e-9);

  // CSS "0deg" means the gradient points to the top, so it starts at the bottom edge.
  const vertical = gradientPoints(0, 1000, 500);
  assert.ok(Math.abs(vertical.y0 - 500) < 1e-9);
  assert.ok(Math.abs(vertical.y1 - 0) < 1e-9);

  const flipped = gradientPoints(180, 1000, 500);
  assert.ok(Math.abs(flipped.y0 - 0) < 1e-9);
  assert.ok(Math.abs(flipped.y1 - 500) < 1e-9);

  for (const angle of [0, 45, 90, 135, 180, 270, 360]) {
    const points = gradientPoints(angle, 1080, 1920);
    assert.ok(Number.isFinite(points.x0) && Number.isFinite(points.y1));
  }
});

test('wrapText breaks on words that fit', () => {
  // 10px per character, 100px wide: "أحمد محمد" is 9 chars = 90px
  const lines = wrapText('أحمد محمد', 100, measure);
  assert.deepEqual(lines, ['أحمد محمد']);

  const split = wrapText('أحمد محمد علي', 100, measure);
  assert.deepEqual(split, ['أحمد محمد', 'علي']);
});

test('wrapText keeps explicit newlines and blank lines', () => {
  const lines = wrapText('سطر أول\n\nسطر تالت', 200, measure);
  assert.deepEqual(lines, ['سطر أول', '', 'سطر تالت']);
});

test('wrapText splits a word longer than the line', () => {
  const lines = wrapText('abcdefghij', 30, measure);
  assert.deepEqual(lines, ['abc', 'def', 'ghi', 'j']);
});

test('wrapText returns one empty line for empty text', () => {
  assert.deepEqual(wrapText('', 100, measure), ['']);
  assert.deepEqual(wrapText('   ', 100, measure), ['']);
  assert.deepEqual(wrapText(undefined, 100, measure), ['']);
});

test('wrapText never exceeds the width when a word fits', () => {
  const text = 'بنبني أدوات عربية مجانية للناس كلها';
  for (const width of [80, 120, 200]) {
    for (const line of wrapText(text, width, measure)) {
      assert.ok(measure(line) <= width, `${line} is wider than ${width}`);
    }
  }
});

test('exportName is safe and dated', () => {
  const date = new Date(2026, 11, 23);
  assert.equal(exportName('story', 'png', date), 'motech-post-story-2026-12-23.png');
  assert.equal(exportName('square', 'JPG', date), 'motech-post-square-2026-12-23.jpg');
  assert.equal(exportName('square', 'weird', date), 'motech-post-square-2026-12-23.png');
});

test('textAnchorY respects the safe zone', () => {
  const zone = safeZoneFor('story', 1080, 1920);
  assert.equal(textAnchorY('top', 1920, zone), zone.top);
  assert.equal(textAnchorY('bottom', 1920, zone), 1920 - zone.bottom);
  const middle = textAnchorY('center', 1920, zone);
  assert.ok(middle > zone.top && middle < 1920 - zone.bottom);
});

test('scaledFont keeps text proportional across formats', () => {
  assert.equal(scaledFont(64, 1080), 64);
  assert.equal(scaledFont(64, 540), 32);
  assert.equal(scaledFont(64, 1280), 76);
  assert.ok(scaledFont(1, 100) >= 12);
});

test('brand presets are valid colours', () => {
  assert.ok(BRAND_PRESETS.length >= 4);
  for (const preset of BRAND_PRESETS) {
    assert.equal(isHexColor(preset.from), true, preset.id);
    assert.equal(isHexColor(preset.to), true, preset.id);
    assert.equal(isHexColor(preset.accent), true, preset.id);
  }
});
