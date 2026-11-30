/* ==========================================================================
   Contrast test · every approved colour pair from the design spec, computed
   from the values in styles/tokens.css (WCAG 2.x relative luminance).
     npm test
   Thresholds: 4.5 normal text, 3.0 large text and UI components / graphics.
   The second half proves the restricted pairs really fail, so the rules in
   tokens.css stay honest if a colour ever changes.
   ========================================================================== */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = fs.readFileSync(path.join(ROOT, 'styles/tokens.css'), 'utf8');
const token = name => {
  const m = css.match(new RegExp(name + '\\s*:\\s*(#[0-9a-fA-F]{6})\\s*;'));
  if (!m) throw new Error('token ' + name + ' not found');
  return m[1].toLowerCase();
};

const C = Object.fromEntries(['surface-base', 'surface-muted', 'blue-soft', 'blue', 'accent-pink', 'highlight-cream', 'highlight-yellow', 'text-primary', 'text-secondary']
  .map(n => [n, token('--' + n)]));

function luminance(hex){
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function ratio(a, b){
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const NORMAL = 4.5, LARGE = 3.0, UI = 3.0;
const check = (fg, bg, min) => {
  const r = ratio(C[fg], C[bg]);
  assert.ok(r >= min, fg + ' on ' + bg + ' is ' + r.toFixed(2) + ':1, needs ' + min + ':1');
  return r;
};

test('palette matches the spec exactly', () => {
  assert.deepEqual(C, {
    'surface-base':'#fefefe', 'surface-muted':'#f4f4f4', 'blue-soft':'#e8f0fe', 'blue':'#aecbfa', 'accent-pink':'#ffc9c9',
    'highlight-cream':'#ffffbe', 'highlight-yellow':'#f9f93d', 'text-primary':'#5a5a5a', 'text-secondary':'#747474'
  });
});

/* ---- Text: approved for all sizes ---- */
for (const bg of ['surface-base', 'surface-muted', 'blue-soft', 'highlight-cream', 'highlight-yellow', 'accent-pink']){
  test('text-primary on ' + bg + ' passes normal text (4.5)', () => check('text-primary', bg, NORMAL));
}
test('text-secondary on surface-base passes normal text (4.5) — captions', () => check('text-secondary', 'surface-base', NORMAL));
test('surface-base on text-primary passes normal text (4.5) — toast', () => check('surface-base', 'text-primary', NORMAL));

/* ---- Text: large only ---- */
test('text-primary on blue passes large text (3.0)', () => check('text-primary', 'blue', LARGE));
test('text-primary on blue fails normal text, so body text on blue is banned', () => {
  assert.ok(ratio(C['text-primary'], C.blue) < NORMAL);
});
test('primary button label: 18px bold counts as WCAG large text', {
  todo: 'Spec conflict: WCAG large bold text starts at 18.66px (14pt). The 18px bold label is 0.66px short, so 4.18:1 is below the 4.5:1 it strictly needs. Awaiting a design decision.'
}, () => {
  const labelPx = 18, largeBoldPx = 18.66;
  assert.ok(labelPx >= largeBoldPx || ratio(C['text-primary'], C.blue) >= NORMAL);
});

/* ---- Non-text (1.4.11): borders, outlines, icons, focus ring against every surface ---- */
for (const bg of ['surface-base', 'surface-muted', 'blue-soft', 'blue', 'accent-pink', 'highlight-cream', 'highlight-yellow']){
  test('text-primary border/icon against ' + bg + ' passes UI (3.0)', () => check('text-primary', bg, UI));
}
test('text-secondary 1px border on surface-base passes UI (3.0)', () => check('text-secondary', 'surface-base', UI));
test('focus ring (text-primary) against its surface-base gap passes UI (3.0)', () => check('text-primary', 'surface-base', UI));

/* ---- Disabled controls: WCAG exempts inactive components (1.4.3, 1.4.11) ---- */
test('disabled label text-secondary on surface-muted is reported, not required', () => {
  const r = ratio(C['text-secondary'], C['surface-muted']);
  assert.ok(r >= LARGE && r < NORMAL, 'expected 3.0-4.5, got ' + r.toFixed(2));
});

/* ---- Restricted pairs really fail (why the rules exist) ---- */
for (const bg of ['surface-muted', 'blue-soft', 'blue', 'accent-pink', 'highlight-yellow']){
  test('text-secondary on ' + bg + ' fails 4.5, so captions stay on surface-base', () => {
    assert.ok(ratio(C['text-secondary'], C[bg]) < NORMAL);
  });
}
for (const fill of ['blue', 'accent-pink', 'highlight-yellow', 'blue-soft', 'highlight-cream']){
  test(fill + ' as text/icon on surface-base fails 3.0, so it is fill-only', () => {
    assert.ok(ratio(C[fill], C['surface-base']) < UI);
  });
  test(fill + ' fill against surface-base fails 3.0, so components need a text-primary border', () => {
    assert.ok(ratio(C[fill], C['surface-base']) < UI);
  });
}
