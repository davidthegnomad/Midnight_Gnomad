import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDarkHints } from '../lib/darkDetect.js';

test('color-scheme meta dark skips inversion', () => {
  assert.equal(
    evaluateDarkHints({ colorSchemeMeta: 'dark light' }),
    true,
  );
});

test('YouTube-style html[dark] attribute', () => {
  assert.equal(evaluateDarkHints({ htmlHasDarkAttr: true }), true);
});

test('GitHub-style data-color-mode', () => {
  assert.equal(evaluateDarkHints({ htmlDataColorMode: 'dark' }), true);
});

test('explicit light theme tokens do not skip', () => {
  assert.equal(evaluateDarkHints({ htmlClass: 'theme-light' }), false);
});

test('dark body background skips inversion', () => {
  assert.equal(
    evaluateDarkHints({
      htmlBg: 'rgba(0, 0, 0, 0)',
      bodyBg: 'rgb(17, 24, 39)',
    }),
    true,
  );
});

test('bright page backgrounds allow inversion', () => {
  assert.equal(
    evaluateDarkHints({
      htmlBg: 'rgb(255, 255, 255)',
      bodyBg: 'rgb(255, 255, 255)',
    }),
    false,
  );
});

test('unknown hints return null', () => {
  assert.equal(evaluateDarkHints({}), null);
});
