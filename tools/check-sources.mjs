#!/usr/bin/env node
/* Check every quote in search-context.js against the page it links to.
   For Church pages it also checks the Spanish quote against the official
   Spanish page (lang=spa) and fails when that Spanish page is missing.
   Usage: node tools/check-sources.mjs [--es-only]
   Exit code 1 when an English quote, its link, or a Spanish link fails. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const SC = require(join(root, 'search-context.js'));

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CONCURRENCY = 4;

function norm(s) {
  return String(s == null ? '' : s)
    .replace(/\\u003c/gi, '<').replace(/\\u003e/gi, '>').replace(/\\u0026/gi, '&')
    .replace(/\\u0027/gi, "'").replace(/\\"/g, '"').replace(/\\n/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&mdash;|&ndash;/g, '-')
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d))
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^a-z0-9]+/g, ' ')
    /* verse numbers on scripture pages sit between verse texts */
    .replace(/\b\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
}

function pageText(html) {
  return norm(html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '));
}

/* Every clause of the quote must appear on the page, in order. Clause breaks
   (commas, sentences, ellipses) may have extra words on the page, such as
   "he said" or a conversion attribution. Words inside a clause must match. */
function clauses(quote) {
  return String(quote).split(/[.,;:!?]+|\u2026/).map(norm).filter(Boolean);
}

function quoteInPage(page, quote) {
  const parts = clauses(quote);
  if (!parts.length) return { ok: false, missing: '' };
  let at = 0;
  for (const f of parts) {
    const i = page.indexOf(f, at);
    if (i < 0) return { ok: false, missing: f.slice(0, 90) };
    at = i + f.length;
  }
  return { ok: true };
}

async function get(url, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9,es;q=0.8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(25000)
      });
      if (res.ok) return { ok: true, status: res.status, html: await res.text(), finalUrl: res.url };
      last = { ok: false, status: res.status };
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) {
      last = { ok: false, error: String(e && e.message || e) };
    }
    await new Promise(r => setTimeout(r, 800));
  }
  return last;
}

async function runPool(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

function spanishUrl(url) {
  if (!/^https:\/\/(www\.)?churchofjesuschrist\.org\//.test(url)) return null;
  if (/newsroom\./.test(url)) return null;
  if (!/[?&]lang=eng\b/.test(url)) return null;
  return url.replace(/([?&]lang=)eng\b/, '$1spa');
}

/* A point can give its own Spanish link with esUrl (for example, the English
   page when no official Spanish page exists). Only lang=spa pages are checked. */
function officialSpanishUrl(p) {
  if (p.esUrl) return /[?&]lang=spa\b/.test(p.esUrl) ? p.esUrl : null;
  return spanishUrl(p.url);
}

const esOnly = process.argv.includes('--es-only');
const pages = new Map();
const points = SC.TOPICS.flatMap(t => t.points.map(p => ({ topic: t.id, p })));
const enUrls = [...new Set(points.map(x => x.p.url))];
const esUrls = [...new Set(points.map(x => officialSpanishUrl(x.p)).filter(Boolean))];

await runPool(enUrls, CONCURRENCY, async url => {
  const r = await get(url);
  pages.set(url, r.ok ? { ok: true, text: pageText(r.html) } : r);
});
await runPool(esUrls.filter(u => !pages.has(u)), CONCURRENCY, async url => {
  const r = await get(url);
  pages.set(url, r.ok ? { ok: true, text: pageText(r.html) } : r);
});

let enFail = 0, esFail = 0, esChecked = 0, esNone = 0, esBroken = 0;
for (const { topic, p } of points) {
  const pg = pages.get(p.url);
  const tag = `[${topic}] ${p.source}`;
  if (!esOnly) {
    if (!pg || !pg.ok) {
      enFail++;
      console.log(`FAIL  ${tag} -> link error (${pg && (pg.status || pg.error)}) ${p.url}`);
    } else {
      const r = quoteInPage(pg.text, p.text);
      if (!r.ok) {
        enFail++;
        console.log(`FAIL  ${tag} -> text not found on page (starts "${r.missing}...") ${p.url}`);
      } else {
        console.log(`ok    ${tag}`);
      }
    }
  }
  const su = officialSpanishUrl(p);
  if (!su || !pg || !pg.ok) { esNone++; continue; }
  const sp = pages.get(su);
  if (!sp || !sp.ok) {
    /* The note links here with lang=spa, so a missing page is a broken link. */
    esBroken++;
    console.log(`ES-BROKEN ${tag} -> Spanish link error (${sp && (sp.status || sp.error)}) ${su}`);
    continue;
  }
  esChecked++;
  const r = quoteInPage(sp.text, p.es ? p.es.text : '');
  if (!r.ok) {
    esFail++;
    console.log(`ES?   ${tag} -> Spanish quote differs from official page (starts "${r.missing}...")`);
  }
}

console.log(`\nEnglish quotes checked: ${points.length}, failures: ${enFail}`);
console.log(`Spanish quotes checked on official pages: ${esChecked}, differences: ${esFail}, broken Spanish links: ${esBroken}, no official Spanish page: ${esNone}`);
process.exit(enFail || esBroken ? 1 : 0);
