#!/usr/bin/env node
/* Browser smoke test for Book of Mormon DeepDive.
   Starts a local static server, opens the real app in headless Chromium, and
   checks search, word forms, backup/restore, offline cache, and Spanish search.

   Usage: node tests-e2e/smoke.mjs  (after `npm ci` and `npx playwright install chromium`) */
import http from 'node:http';
import { readFileSync, existsSync, createReadStream, mkdtempSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8'
};

function startServer() {
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const file = normalize(join(root, rel));
      if (!file.startsWith(root + sep) && file !== root) { res.writeHead(403); res.end('forbidden'); return; }
      if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
      const size = statSync(file).size;
      const type = MIME[file.slice(file.lastIndexOf('.'))] || 'application/octet-stream';
      const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (range) {
        let start = range[1] === '' ? Math.max(0, size - Number(range[2])) : Number(range[1]);
        let end = range[1] !== '' && range[2] !== '' ? Math.min(size - 1, Number(range[2])) : size - 1;
        if (start > end || start >= size) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); res.end(); return; }
        res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' });
        createReadStream(file, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
      if (req.method === 'HEAD') { res.end(); return; }
      createReadStream(file).pipe(res);
    } catch (e) {
      res.writeHead(500); res.end('server error');
    }
  });
  return new Promise((resolveServer, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolveServer({ server, port: server.address().port }));
  });
}

const passed = [];
const failed = [];
function check(name, cond, detail) {
  if (cond) { passed.push(name); console.log('PASS ' + name); }
  else { failed.push(name + (detail ? ': ' + detail : '')); console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function assert(name, cond, detail) { check(name, cond, detail); if (!cond) throw new Error(name + (detail ? ': ' + detail : '')); }

async function waitForPages(page) {
  await page.waitForFunction(() => typeof pages !== 'undefined' && Array.isArray(pages) && pages.length > 0, null, { timeout: 60000 });
}

async function openTab(page, id) {
  const btn = page.locator(`button[data-dd-go="${id}"]`).first();
  if (await btn.isVisible().catch(() => false)) await btn.click();
  else await page.evaluate(name => tab(name), id);
  await page.waitForFunction(name => {
    const section = document.getElementById(name);
    return !!section && !section.classList.contains('hidden');
  }, id, { timeout: 15000 });
}

async function runSearch(page, query) {
  await openTab(page, 'search');
  await page.fill('#searchInput', query);
  await page.click('#searchBtn');
  await page.waitForFunction(q => {
    const st = typeof ddSearchState !== 'undefined' ? ddSearchState : null;
    const status = (document.getElementById('status') || {}).textContent || '';
    return st && st.userQ === q && !/still loading|Preparing/i.test(status);
  }, query, { timeout: 60000 });
}

let serverInfo, browser, tmpDir;
try {
  tmpDir = mkdtempSync(join(tmpdir(), 'deepdive-smoke-'));
  const cacheName = (readFileSync(join(root, 'sw.js'), 'utf8').match(/CACHE\s*=\s*'([^']+)'/) || [])[1];
  assert('sw.js has a cache name', !!cacheName, 'missing CACHE');
  serverInfo = await startServer();
  const base = `http://127.0.0.1:${serverInfo.port}`;
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [], consoleErrors = [], dialogs = [];
  page.on('pageerror', e => pageErrors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('dialog', async d => { dialogs.push(d.message()); await d.accept().catch(() => {}); });

  await page.goto(base + '/index.html', { waitUntil: 'load', timeout: 60000 });
  assert('page title is Book of Mormon DeepDive', (await page.title()) === 'Book of Mormon DeepDive', await page.title());
  await waitForPages(page);
  assert('the app shell loads with no page errors', pageErrors.length === 0, pageErrors.join(' | '));
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));

  /* English phrase search */
  await runSearch(page, 'charity suffereth long');
  await page.waitForSelector('.verse-result', { timeout: 30000 });
  const firstRef = (await page.locator('.verse-result a').first().innerText()).trim();
  assert('English phrase search finds Moroni 7:45 first', firstRef === 'Moroni 7:45', firstRef);

  /* English word forms */
  await runSearch(page, 'spake');
  await page.waitForSelector('.verse-result', { timeout: 30000 });
  const spakeMarks = await page.locator('.verse-result mark').allInnerTexts();
  assert('search for "spake" highlights a related form', spakeMarks.some(t => /speak|spake/i.test(t)), spakeMarks.slice(0, 8).join(','));
  const spakeStatus = await page.locator('#status').innerText();
  assert('search status reports matching verses', /matching verses/i.test(spakeStatus), spakeStatus);
  const sayRefs = await page.evaluate(() => VerseSearch.search(getVerseIndex(), 'say').map(h => h.ref));
  assert('search for "say" finds 2 Nephi 28:22 (saith)', sayRefs.includes('2 Nephi 28:22'), 'missing ref');

  /* Backup and restore */
  await page.evaluate(() => localStorage.setItem('bom-smoke-key', 'smoke-value'));
  await openTab(page, 'journal');
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#exportAll')]);
  const downloadPath = join(tmpDir, 'backup.json');
  await download.saveAs(downloadPath);
  const backup = JSON.parse(readFileSync(downloadPath, 'utf8'));
  assert('export backup has the app marker and version', backup.app === 'book-of-mormon-deepdive' && backup.version === 1, JSON.stringify({ app: backup.app, version: backup.version }));
  assert('export backup holds the app data key', backup.data && backup.data['bom-smoke-key'] === 'smoke-value', Object.keys(backup.data || {}).join(','));
  await page.evaluate(() => localStorage.setItem('bom-smoke-key', 'changed'));
  const reloaded = page.waitForEvent('load', { timeout: 30000 });
  await page.setInputFiles('#importAll', downloadPath);
  await reloaded;
  await waitForPages(page);
  const restored = await page.evaluate(() => localStorage.getItem('bom-smoke-key'));
  assert('restore puts the backup data back', restored === 'smoke-value', String(restored));
  check('restore asks for confirmation and tells the user', dialogs.length >= 1, dialogs.join(' | '));

  /* Offline cache */
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForFunction(async name => {
    const c = await caches.open(name);
    const urls = (await c.keys()).map(r => r.url);
    return urls.some(u => u.includes('verse-search-es.js')) && urls.some(u => u.includes('index.html')) && urls.some(u => u.includes('book-of-mormon.pdf'));
  }, cacheName, { timeout: 120000 });
  console.log('PASS the service worker cached the app shell and PDF');
  passed.push('the service worker cached the app shell and PDF');
  await context.setOffline(true);
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await waitForPages(page);
  assert('the app opens offline', (await page.title()) === 'Book of Mormon DeepDive', await page.title());
  await runSearch(page, 'charity suffereth long');
  await page.waitForSelector('.verse-result', { timeout: 30000 });
  const offlineRef = (await page.locator('.verse-result a').first().innerText()).trim();
  assert('search still finds Moroni 7:45 offline', offlineRef === 'Moroni 7:45', offlineRef);
  await context.setOffline(false);
  await page.reload({ waitUntil: 'load', timeout: 60000 });
  await waitForPages(page);

  /* Spanish search */
  await page.click('#v12Language');
  await page.waitForFunction(() => localStorage.getItem('deepdive-language') === 'es', null, { timeout: 15000 });
  await page.waitForFunction(() => typeof esText !== 'undefined' && esText && Object.keys(esText).length > 6000, null, { timeout: 60000 });
  await runSearch(page, 'oracion');
  await page.waitForSelector('.verse-result', { timeout: 30000 });
  const esLink = await page.locator('.verse-result a').first().getAttribute('href');
  assert('Spanish search result links to the Spanish Church page', !!esLink && esLink.includes('lang=spa'), String(esLink));
  const esSnippet = (await page.locator('.verse-result p').first().innerText()).toLowerCase();
  assert('Spanish search snippet shows the matching word', esSnippet.includes('oraci'), esSnippet.slice(0, 120));
  assert('Spanish search does not show the English bridge note', (await page.locator('.dd-search-bridge').count()) === 0, 'bridge button present');
  await runSearch(page, 'oraciones');
  await page.waitForSelector('.verse-result', { timeout: 30000 });
  const pluralLinks = await page.locator('.verse-result b a').evaluateAll(as => as.map(a => a.getAttribute('href') || ''));
  assert('Spanish plural search finds Spanish verses', pluralLinks.length > 0 && pluralLinks.every(h => h.includes('lang=spa')), pluralLinks.slice(0, 3).join(','));

  /* Errors collected across the whole session */
  assert('no page errors during the session', pageErrors.length === 0, pageErrors.join(' | '));
  check('no console errors during the session', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' | '));

  console.log(`\n${passed.length} checks passed, ${failed.length} failed`);
  if (failed.length) process.exitCode = 1;
} catch (err) {
  console.error('SMOKE TEST ERROR: ' + (err && err.stack || err));
  process.exitCode = 1;
} finally {
  try { if (browser) await browser.close(); } catch (e) {}
  try { if (serverInfo) await new Promise(r => serverInfo.server.close(r)); } catch (e) {}
  try { if (tmpDir) rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
}
