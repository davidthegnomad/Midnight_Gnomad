import test from 'node:test';
import assert from 'node:assert/strict';
import { parseColor, isDarkColor, isTransparentBg, luminance } from '../lib/colorUtils.js';

test('parseColor handles rgb and hex', () => {
  assert.deepEqual(parseColor('rgb(10, 20, 30)'), { r: 10, g: 20, b: 30, a: 1 });
  assert.deepEqual(parseColor('#111111'), { r: 17, g: 17, b: 17, a: 1 });
});

test('isDarkColor uses luminance threshold', () => {
  assert.equal(isDarkColor('rgb(0, 0, 0)'), true);
  assert.equal(isDarkColor('rgb(255, 255, 255)'), false);
  assert.equal(isDarkColor('#1a1a1a'), true);
});

test('isTransparentBg treats low alpha as transparent', () => {
  assert.equal(isTransparentBg('rgba(0, 0, 0, 0)'), true);
  assert.equal(isTransparentBg('rgba(17, 24, 39, 1)'), false);
});

test('luminance returns null for transparent', () => {
  assert.equal(luminance('transparent'), null);
  assert.ok(luminance('rgb(255, 255, 255)') > 200);
});
