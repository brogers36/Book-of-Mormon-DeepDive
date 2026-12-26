import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const Tutorials = createRequire(import.meta.url)('../tutorials.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const sectionIds = [...main.matchAll(/<section id="([^"]+)"[^>]*>/g)].map(m => m[1]);
const T = Tutorials.tutorials;

test('every section has a tutorial with steps in English and Spanish', () => {
  for (const id of sectionIds) {
    const t = T[id];
    assert.ok(t, 'missing tutorial for ' + id);
    assert.ok(Array.isArray(t.name) && t.name.length === 2 && t.name[0] && t.name[1], id + ' needs a bilingual name');
    assert.ok(t.steps.length >= 2 && t.steps.length <= 6, id + ' needs 2 to 6 steps');
    t.steps.forEach((step, i) => {
      assert.equal(step.length, 4, id + ' step ' + i + ' needs title and text in both languages');
      assert.ok(step.every((x, k) => typeof x === 'string' && x.trim().length > (k % 2 ? 20 : 3)), id + ' step ' + i + ' text is too short');
    });
  }
});

test('tutorials only exist for real sections', () => {
  for (const id of Object.keys(T)) assert.ok(sectionIds.includes(id), id + ' has no section');
});

test('the closed tutorial overlay is hidden even though the modal uses flex', () => {
  const js = readFileSync(new URL('../tutorials.js', import.meta.url), 'utf8');
  assert.match(js, /\.dd27-overlay\.hidden\{display:none!important\}/);
});

test('the tutorial script is loaded and pre-cached for offline use', () => {
  assert.match(html, /<script src="\.\/tutorials\.js\?v=\d+" defer><\/script>/);
  assert.match(sw, /'\.\/tutorials\.js'/);
});
