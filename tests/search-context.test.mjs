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
  assert.ok(SC.TOPICS.length >= 15, 'expected at least 15 topics');
  const ids = SC.TOPICS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const id of ['parties', 'nationalism', 'immigration', 'poverty', 'race', 'war', 'conspiracy', 'abortion', 'gender', 'elections', 'guns', 'economy', 'neighbors', 'creation', 'militarism']) {
    assert.ok(ids.includes(id), 'missing topic: ' + id);
  }
  for (const t of SC.TOPICS) {
    assert.ok(t.id && t.label && t.intro, 'topic fields missing for ' + t.id);
    assert.ok(t.claim && t.es && t.es.claim, 'claim missing for ' + t.id);
    assert.ok(SC.spanish['Common political claim: ' + t.claim], 'missing Spanish claim for ' + t.id);
    assert.ok(t.reply && t.es.reply, 'reply missing for ' + t.id);
    assert.ok(t.reply.length <= 140 && !/\n/.test(t.reply), 'reply must be one short line for ' + t.id);
    assert.ok(SC.spanish['In short: ' + t.reply], 'missing Spanish reply for ' + t.id);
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
  assert.match(all, /Equal is a word that matters/);
  assert.match(all, /blessed are the peacemakers/);
  assert.match(all, /We condemn violence and lawless behavior/);
  assert.match(all, /peacefully accept the results of elections/);
  assert.match(all, /stewards, caretakers, and guardians/);
  assert.match(all, /Love your enemies/);
  const sources = SC.TOPICS.flatMap(t => t.points.map(p => p.source)).join('\n');
  assert.match(sources, /First Presidency letter, June 1, 2023/);
  assert.match(sources, /General Handbook, 38\.6/);
  assert.match(sources, /Race and the Priesthood/);
  assert.match(sources, /First Presidency and Quorum of the Twelve, January 15, 2021/);
});

test('politically loaded searches trigger the right context note', () => {
  const id = q => SC.match(q).map(t => t.id);
  assert.deepEqual(id('illegal immigrants'), ['immigration']);
  assert.deepEqual(id('christian nation'), ['nationalism']);
  assert.deepEqual(id('captain moroni'), ['war']);
  assert.deepEqual(id('self-defense'), ['guns']);
  assert.deepEqual(id('second amendment'), ['guns']);
  assert.deepEqual(id('militia'), ['guns']);
  assert.deepEqual(id('white nationalism'), ['race']);
  assert.deepEqual(id('great replacement'), ['race']);
  assert.deepEqual(id('confederate flag'), ['race']);
  assert.deepEqual(id('project 2025'), ['nationalism']);
  assert.deepEqual(id('america first'), ['nationalism']);
  assert.deepEqual(id('dominionism'), ['nationalism']);
  assert.deepEqual(id('take back our country'), ['nationalism', 'elections']);
  assert.deepEqual(id('stop the steal'), ['elections']);
  assert.deepEqual(id('political violence'), ['war', 'elections']);
  assert.deepEqual(id('government handouts'), ['economy']);
  assert.deepEqual(id('taxation is theft'), ['economy']);
  assert.deepEqual(id('socialism'), ['economy']);
  assert.deepEqual(id('reaganomics'), ['economy']);
  assert.deepEqual(id('woke'), ['neighbors']);
  assert.deepEqual(id('transgender'), ['neighbors']);
  assert.deepEqual(id('culture war'), ['war', 'neighbors']);
  assert.deepEqual(id('climate change'), ['creation']);
  assert.deepEqual(id('drill baby drill'), ['creation']);
  assert.deepEqual(id('peace through strength'), ['militarism']);
  assert.deepEqual(id('neoconservatives'), ['militarism']);
  assert.deepEqual(id('maga'), ['parties']);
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
  for (const q of ['charity', 'faith', 'goodly parents', 'pure love of Christ', 'atonement', 'baptism', 'prayer', 'reward', 'devote', 'forward', 'peace', 'creation', 'steward', 'neighbor', '']) {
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
  assert.match(en, /Christian nationalism and ‘America First’/);
  assert.match(en, /class="context-claim"/);
  assert.match(en, /Common political claim: America is a Christian nation chosen by God/);
  assert.match(en, /class="context-reply"/);
  assert.match(en, /In short: God belongs to all people, and the Constitution protects every faith, not one culture\./);
  assert.match(en, /class="context-quote"/);
  assert.match(en, />Read source ↗<\/a>/);
  const es = SC.html('christian nation', 'spa');
  assert.match(es, /href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/98\?lang=spa&amp;id=p5#p5"/);
  assert.match(es, /class="context-note"/);
  assert.equal(SC.spanish['Common political claim: America is a Christian nation chosen by God, and its laws should favor Christians and “real Americans.”'], 'Afirmación política común: Estados Unidos es una nación cristiana elegida por Dios, y sus leyes deben favorecer a los cristianos y a los «verdaderos estadounidenses».');
  assert.equal(SC.spanish['In short: God belongs to all people, and the Constitution protects every faith, not one culture.'], 'En resumen: Dios pertenece a todos los pueblos, y la Constitución protege toda fe, no una sola cultura.');
  assert.ok(SC.spanish['President Dallin H. Oaks, April 2026 general conference']);
});

test('the new topics render their claim and counterpoints in both languages', () => {
  const guns = SC.html('second amendment', 'eng');
  assert.match(guns, /Guns, militia, and the Second Amendment/);
  assert.match(guns, /Common political claim: God commands Christians to keep guns/);
  assert.match(guns, /blessed are the peacemakers/);
  const elections = SC.html('stolen election', 'eng');
  assert.match(elections, /Stolen elections and political violence/);
  assert.match(elections, /We condemn violence and lawless behavior/);
  assert.match(elections, /Articles of Faith 1:12/);
  const economy = SC.html('taxation is theft', 'eng');
  assert.match(economy, /Taxes, markets, and ‘government handouts’/);
  assert.match(economy, /governments were instituted of God for the benefit of man/);
  const es = SC.html('climate change', 'spa');
  assert.match(es, /class="context-note"/);
  assert.match(es, /lang=spa/);
  assert.equal(SC.spanish['Climate, pollution, and ‘drill, baby, drill’'], 'El clima, la contaminación y el «drill, baby, drill»');
  assert.equal(SC.spanish['Common political claim: God gave the earth for people to use, so environmental limits are a liberal myth.'], 'Afirmación política común: Dios dio la tierra para que las personas la usen, así que los límites ambientales son un mito de la izquierda.');
  const mil = SC.html('peace through strength', 'eng');
  assert.match(mil, /Foreign wars and ‘peace through strength’/);
  assert.match(mil, /Love your enemies/);
});

test('the search page shows the context panel automatically and the offline cache includes it', () => {
  assert.ok(existsSync(join(root, 'search-context.js')));
  assert.match(html, /<script src="\.\/search-context\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /SearchContext\.html\(q,lang\)/);
  assert.match(html, /context note below gives related scriptures and Church statements/);
  assert.match(html, /\.context-note\{/);
  assert.match(html, /\.context-claim\{/);
  assert.match(html, /\.context-reply\{/);
  assert.ok(sw.includes("'./search-context.js'"), 'search-context.js must be in the service worker CORE list');
  assert.match(locale, /SearchContext\.spanish/);
});
