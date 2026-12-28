#!/usr/bin/env node
/* Check every cleaned verse against the official Church pages.
   Usage: node tools/check-verses.mjs [--lang=eng|spa|both]
   Default: both languages.

   English: the cleaned PDF text (stripFootnotes) must hold the same words as
   the official page. Space around dashes and hyphens is ignored, because the
   PDF text layer differs there. Any missing or extra word fails.
   Spanish: the stored Spanish verse text (verse-search-es.js) must match the
   official page text exactly (whitespace normalised).

   The script exits with code 1 when any verse differs. The test suite holds a
   SHA-256 snapshot of both texts; update it only after this check passes. */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const VS = require(join(root, 'verse-search.js'));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const pages = JSON.parse(gunzipSync(Buffer.from(html.match(/DATA='([^']+)'/)[1], 'base64')).toString());
const verses = VS.build(pages);

const argLang = (process.argv.find(a => a.startsWith('--lang=')) || '').split('=')[1] || 'both';
const langs = argLang === 'both' ? ['eng', 'spa'] : [argLang];
if (!langs.every(l => l === 'eng' || l === 'spa')) {
  console.error('Use --lang=eng, --lang=spa, or --lang=both');
  process.exit(2);
}

/* Chapter list from the built index: slug and highest verse number. */
const chapters = {};
for (const v of verses) {
  const key = v.book + '|' + v.ch;
  if (!chapters[key] || chapters[key].max < v.v) chapters[key] = { book: v.book, ch: v.ch, slug: VS.BOOKS[v.book], max: v.v };
}
const list = Object.values(chapters).sort((a, b) => a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : a.ch - b.ch);

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CONCURRENCY = 4;

function decode(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013')
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d));
}
function parseChapter(page) {
  const out = {};
  const re = /<p class="verse"[^>]*\bid="p(\d+)"[^>]*>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(page))) {
    const inner = m[2].replace(/<span class="verse-number">[\s\S]*?<\/span>/g, ' ').replace(/<sup\b[\s\S]*?<\/sup>/g, '');
    out[+m[1]] = decode(inner.replace(/<[^>]+>/g, '')).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return out;
}
async function get(url, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9,es;q=0.8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(30000)
      });
      if (res.ok) return await res.text();
      last = 'HTTP ' + res.status;
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) { last = String(e && e.message || e); }
    await new Promise(r => setTimeout(r, 800));
  }
  throw new Error(last + ' ' + url);
}
async function pool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i], i); }
  }));
  return out;
}

function words(s) {
  return String(s == null ? '' : s).replace(/\u00a0/g, ' ').toLowerCase()
    .replace(/[\u2014\u2013-]/g, ' ').replace(/[^a-z0-9']+/g, ' ').replace(/\s+/g, ' ').trim();
}
function tidy(s) {
  return String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

const storedEs = langs.includes('spa') ? JSON.parse(gunzipSync(Buffer.from(
  readFileSync(join(root, 'verse-search-es.js'), 'utf8').match(/VERSE_TEXT_ES_GZ='([^']+)'/)[1], 'base64')).toString()) : null;

let failures = 0;
for (const lang of langs) {
  const official = {};
  const problems = [];
  await pool(list, CONCURRENCY, async c => {
    const url = `https://www.churchofjesuschrist.org/study/scriptures/bofm/${c.slug}/${c.ch}?lang=${lang}`;
    try {
      const got = parseChapter(await get(url));
      for (let n = 1; n <= c.max; n++) {
        if (typeof got[n] !== 'string' || !got[n]) { problems.push(`${c.book} ${c.ch}:${n} is missing on the official page`); continue; }
        official[`${c.book} ${c.ch}:${n}`] = got[n];
      }
    } catch (e) {
      problems.push(`${c.book} ${c.ch}: ${e.message}`);
    }
  });

  let bad = 0;
  for (const v of verses) {
    const off = official[v.ref];
    if (off == null) continue; /* chapter fetch error already counted */
    const ok = lang === 'eng'
      ? words(VS.stripFootnotes(v.text)) === words(off)
      : tidy(storedEs[v.ref]) === tidy(off);
    if (!ok) {
      bad++;
      if (bad <= 15) {
        const mine = lang === 'eng' ? tidy(VS.stripFootnotes(v.text)) : tidy(storedEs[v.ref]);
        const other = tidy(off);
        let i = 0;
        while (i < mine.length && i < other.length && mine[i] === other[i]) i++;
        const from = Math.max(0, i - 40);
        console.log(`FAIL [${lang}] ${v.ref}`);
        console.log('  stored:   …' + mine.slice(from, i + 100));
        console.log('  official: …' + other.slice(from, i + 100));
      }
    }
  }
  const total = problems.length + bad;
  console.log(`${lang === 'eng' ? 'English' : 'Spanish'} verses checked: ${verses.length}, mismatches: ${bad}, fetch problems: ${problems.length}`);
  for (const p of problems.slice(0, 15)) console.log('  ' + p);
  failures += total;
}
process.exit(failures ? 1 : 0);
