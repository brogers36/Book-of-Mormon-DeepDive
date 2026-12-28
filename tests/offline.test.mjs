import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(join(root, rel), 'utf8');
const sw = read('sw.js');
const html = read('index.html');
const manifest = JSON.parse(read('manifest.webmanifest'));

function coreList() {
  const m = sw.match(/CORE\s*=\s*(\[[^\]]*\])/);
  assert.ok(m, 'sw.js must define a CORE list');
  return JSON.parse(m[1].replace(/'/g, '"'));
}
function localPath(href) {
  return href.split('?')[0].split('#')[0];
}
function existsInRepo(path) {
  if (path === './' || path === './index.html') return existsSync(join(root, 'index.html'));
  return existsSync(join(root, path.replace(/^\.\//, '')));
}

test('the offline cache covers every script, style, icon and manifest the page loads', () => {
  const core = coreList();
  const assets = new Set();
  for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) assets.add(localPath(m[1]));
  for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) assets.add(localPath(m[1]));
  for (const m of html.matchAll(/<link[^>]+rel="(?:manifest|icon|apple-touch-icon)"[^>]+href="([^"]+)"/g)) assets.add(localPath(m[1]));
  assert.ok(assets.size >= 8, 'expected to find the app shell assets in index.html');
  for (const asset of assets) {
    assert.ok(existsInRepo(asset), 'missing file: ' + asset);
    assert.ok(core.includes(asset), 'asset is not in the service worker CORE list: ' + asset);
  }
});

test('every cached file exists and the list has no duplicates', () => {
  const core = coreList();
  assert.equal(new Set(core).size, core.length, 'CORE has duplicate entries');
  for (const path of core) assert.ok(existsInRepo(path), 'CORE lists a missing file: ' + path);
  assert.ok(core.includes('./index.html'));
});

test('the manifest icons and start page are cached', () => {
  const core = coreList();
  for (const icon of manifest.icons) {
    const src = localPath(icon.src);
    assert.ok(existsInRepo(src), 'missing icon: ' + src);
    assert.ok(core.includes(src), 'icon is not cached: ' + src);
  }
  assert.ok(core.includes(localPath(manifest.start_url)));
});

test('the offline fallback matches versioned URLs and the worker is registered', () => {
  assert.match(sw, /ignoreSearch\s*:\s*true/, 'sw.js fallback needs ignoreSearch so ?v= URLs use the cached copy');
  assert.match(html, /serviceWorker\.register\('\.\/sw\.js'\)/);
});

test('the cleanup stays done', () => {
  assert.ok(!existsSync(join(root, 'index(10).html')), 'duplicate index(10).html should stay removed');
  assert.ok(!/file_0000000044b481fdb60d381c5c10681b/.test(html), 'the large favicon image should not be referenced');
  assert.match(html, /<link rel="icon"[^>]+href="\.\/icon\.svg/);
});

test('the PDF linked from search results is present and cached for offline use', () => {
  assert.ok(html.includes('book-of-mormon.pdf#page='));
  assert.ok(existsSync(join(root, 'book-of-mormon.pdf')));
  assert.match(sw, /'\.\/book-of-mormon\.pdf'/, 'sw.js must cache book-of-mormon.pdf for offline use');
  assert.match(sw, /r\.status === 200/, 'sw.js must not cache partial (206) PDF answers');
});

test('the site links a privacy policy page and caches it offline', () => {
  assert.ok(existsSync(join(root, 'privacy.html')));
  assert.match(html, /<a href="\.\/privacy\.html">Privacy<\/a>/);
  assert.ok(coreList().includes('./privacy.html'), 'privacy.html must be in CORE');
});

function spanishMap() {
  const src = read('locale-es-complete.js');
  const map = {};
  const main = src.match(/^const D=(\{.*\});$/m);
  assert.ok(main, 'locale-es-complete.js must define the D map');
  Object.assign(map, JSON.parse(main[1]));
  for (const m of src.matchAll(/Object\.assign\(D,(\{.*?\})\);/g)) Object.assign(map, JSON.parse(m[1]));
  return map;
}

test('the pages send a CSP that allows only their own scripts and inline scripts by hash', () => {
  for (const file of ['index.html', 'privacy.html']) {
    const page = read(file);
    const meta = page.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(meta, file + ' must have a CSP meta tag');
    const csp = meta[1];
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /base-uri 'none'/);
    assert.match(csp, /form-action 'none'/);
    assert.match(csp, /style-src 'self' 'unsafe-inline'/);
    const scriptSrc = (csp.match(/script-src([^;]*)/) || [])[1] || '';
    assert.ok(!/'unsafe-inline'/.test(scriptSrc), 'script-src must not allow unsafe-inline');
    assert.ok(!/'unsafe-eval'/.test(csp), 'CSP must not allow unsafe-eval');
    const hashes = [...csp.matchAll(/'sha256-([^']+)'/g)].map(m => m[1]);
    const inline = [...page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter(m => !/\bsrc=/.test(m[1]) && m[2].trim());
    assert.equal(hashes.length, inline.length, file + ' CSP hash count must match the inline script count');
    for (const m of inline) {
      const hash = createHash('sha256').update(m[2], 'utf8').digest('base64');
      assert.ok(hashes.includes(hash), file + ' CSP must include the hash of each inline script');
    }
  }
});

test('the footer says the app is not an official Church app in English and Spanish', () => {
  const foot = html.match(/<footer>[\s\S]*<\/footer>/);
  assert.ok(foot, 'index.html must have a footer');
  assert.match(foot[0], /<span class="official-note">Not an official Church app<\/span>/, 'footer must show the official-app note');
  const es = spanishMap();
  assert.equal(es['Not an official Church app'], 'No es una aplicación oficial de la Iglesia');
  assert.equal(
    es['Independent personal study tool • Scripture links open ChurchofJesusChrist.org'],
    'Herramienta independiente de estudio personal • Los enlaces abren ChurchofJesusChrist.org'
  );
});

test('the footer links to the LDS scriptures online and shows the copyright and AI-training notice', () => {
  const foot = html.match(/<footer>[\s\S]*<\/footer>/)[0];
  assert.match(foot, /id="ddScripturesLink">Read the LDS scriptures online ↗<\/a>/);
  assert.match(foot, /id="ddScripturesLink"[^>]*>|href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\?lang=eng"[^>]*>/);
  assert.ok(foot.includes('https://www.churchofjesuschrist.org/study/scriptures?lang=eng'));
  assert.ok(foot.includes('© 2026 Brandon M. A. Rogers. All rights reserved.'));
  assert.ok(foot.includes('No part of this work may be used to train artificial intelligence (AI) models.'));
  const es = spanishMap();
  assert.equal(es['Read the LDS scriptures online ↗'], 'Lee las Escrituras SUD en línea ↗');
  assert.equal(
    es['© 2026 Brandon M. A. Rogers. All rights reserved. No part of this work may be used to train artificial intelligence (AI) models.'],
    '© 2026 Brandon M. A. Rogers. Todos los derechos reservados. Ninguna parte de esta obra puede usarse para entrenar modelos de inteligencia artificial (IA).'
  );
  const layout = read('layout-v24.js');
  assert.match(layout, /ddScripturesLink/);
  assert.match(layout, /study\/scriptures\?lang=/);
});
