import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const SC = require(join(root, 'search-context.js'));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const locale = readFileSync(join(root, 'locale-es-complete.js'), 'utf8');

test('every context topic has sourced scripture and modern leader points', () => {
  assert.ok(SC.TOPICS.length >= 9, 'expected at least 9 topics');
  const ids = SC.TOPICS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const t of SC.TOPICS) {
    assert.ok(t.id && t.label && t.intro, 'topic fields missing for ' + t.id);
    assert.ok(Array.isArray(t.triggers) && t.triggers.length > 0, 'triggers missing for ' + t.id);
    assert.ok(t.points.length >= 3, 'need at least 3 points for ' + t.id);
    for (const p of t.points) {
      assert.ok(p.source && p.text && p.url, 'point fields missing in ' + t.id);
      assert.match(p.url, /^https:\/\/(www\.)?(churchofjesuschrist\.org|thechurchnews\.com|newsroom\.churchofjesuschrist\.org)\//, 'unexpected source URL in ' + t.id + ': ' + p.url);
      assert.ok(p.es && p.es.source && p.es.text, 'missing Spanish point text in ' + t.id);
      assert.ok(SC.spanish[p.text], 'missing Spanish translation for a quote in ' + t.id);
      assert.ok(SC.spanish['“' + p.text + '”'], 'missing wrapped Spanish quote key in ' + t.id);
      assert.ok(SC.spanish[p.source], 'missing Spanish translation for a source in ' + t.id);
    }
    assert.ok(SC.spanish[t.label] && SC.spanish[t.intro], 'missing Spanish topic text for ' + t.id);
  }
  for (const key of ['Scripture context check', 'Read source']) assert.ok(SC.spanish[key], 'missing UI translation: ' + key);
});

test('the notes carry the verified core counterpoints', () => {
  const all = SC.TOPICS.flatMap(t => t.points.map(p => p.text)).join('\n');
  assert.match(all, /all are alike unto God/);
  assert.match(all, /disavows the theories advanced in the past/);
  assert.match(all, /never to give an offense/);
  assert.match(all, /renounce war and proclaim peace/);
  assert.match(all, /brought their misery upon themselves/);
  assert.match(all, /equal partners/);
  assert.match(all, /threat to democracy/);
  assert.match(all, /regardless of their immigration status/);
  assert.match(all, /gangs, drug cartels, and organized crime families/);
  assert.match(all, /not a political position/);
  assert.match(all, /Thou shalt love thy neighbor as thyself\. Thou shalt not steal/);
  const sources = SC.TOPICS.flatMap(t => t.points.map(p => p.source)).join('\n');
  assert.match(sources, /First Presidency letter, June 1, 2023/);
  assert.match(sources, /General Handbook, 38\.6/);
  assert.match(sources, /Race and the Priesthood/);
});

test('politically loaded searches trigger the right context note', () => {
  const id = q => SC.match(q).map(t => t.id);
  assert.deepEqual(id('illegal immigrants'), ['immigration']);
  assert.deepEqual(id('christian nation'), ['nationalism']);
  assert.deepEqual(id('captain moroni'), ['war']);
  assert.deepEqual(id('self-defense'), ['war']);
  assert.deepEqual(id('second amendment'), ['war']);
  assert.deepEqual(id('secret combinations'), ['conspiracy']);
  assert.deepEqual(id('deep state'), ['conspiracy']);
  assert.deepEqual(id('skin of blackness'), ['race']);
  assert.deepEqual(id('welfare'), ['poverty']);
  assert.deepEqual(id('abortion'), ['abortion']);
  assert.deepEqual(id('pro-life'), ['abortion']);
  assert.deepEqual(id('wives submit'), ['gender']);
  assert.deepEqual(id('straight ticket'), ['parties']);
  assert.deepEqual(id('Republicans'), ['parties']);
  assert.deepEqual(id('immigrants on welfare'), ['immigration', 'poverty']);
});

test('ordinary scripture study words do not trigger a note', () => {
  for (const q of ['charity', 'faith', 'goodly parents', 'pure love of Christ', 'atonement', 'baptism', 'prayer', 'reward', 'devote', 'forward', '']) {
    assert.deepEqual(SC.match(q), [], 'unexpected note for: ' + q);
  }
  assert.equal(SC.html('charity', 'eng'), '');
});

test('matching uses whole words and ignores punctuation', () => {
  assert.deepEqual(SC.match('war').map(t => t.id), ['war']);
  assert.deepEqual(SC.match('reward'), []);
  const h = SC.html('pro-life', 'eng');
  assert.match(h, /class="context-note"/);
  assert.match(h, /Abortion, life, and political platforms/);
  assert.match(h, /href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/59\?lang=eng&amp;id=p6#p6"/);
});

test('rendered notes link every source and use the current language', () => {
  const en = SC.html('christian nation', 'eng');
  assert.match(en, /class="context-note"/);
  assert.match(en, /Nation, flag, and covenant/);
  assert.match(en, /class="context-quote"/);
  assert.match(en, />Read source ↗<\/a>/);
  const es = SC.html('christian nation', 'spa');
  assert.match(es, /href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/98\?lang=spa&amp;id=p5#p5"/);
  assert.match(es, /class="context-note"/);
  assert.ok(SC.spanish['President Dallin H. Oaks, April 2026 general conference']);
});

test('the search page shows the context panel automatically and the offline cache includes it', () => {
  assert.ok(existsSync(join(root, 'search-context.js')));
  assert.match(html, /<script src="\.\/search-context\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /SearchContext\.html\(q,lang\)/);
  assert.match(html, /context note below gives related scriptures and Church statements/);
  assert.match(html, /\.context-note\{/);
  assert.ok(sw.includes("'./search-context.js'"), 'search-context.js must be in the service worker CORE list');
  assert.match(locale, /SearchContext\.spanish/);
});
