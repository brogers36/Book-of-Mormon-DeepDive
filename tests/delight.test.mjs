import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const sectionIds = [...main.matchAll(/<section id="([^"]+)"[^>]*>/g)].map(m => m[1]);

test('every section has its own accent colour in dark and light themes', () => {
  for (const id of sectionIds) {
    if (id === 'home') continue;
    assert.match(css, new RegExp('body\\.dd22\\[data-dd-section=' + id + '\\]\\{--dd-acc:#[0-9a-f]{6}'), id + ' has no dark accent colour');
    assert.match(css, new RegExp('body\\.dd22\\.v11-light\\[data-dd-section=' + id + '\\]\\{--dd-acc:#[0-9a-f]{6}'), id + ' has no light accent colour');
  }
  assert.match(layout, /dataset\.ddSection=id/, 'the active section must be exposed for the accent colours');
});

test('the engagement script is loaded and pre-cached for offline use', () => {
  assert.match(html, /<script src="\.\/delight-v44\.js\?v=\d+" defer><\/script>/);
  assert.match(sw, /'\.\/delight-v44\.js'/);
});
