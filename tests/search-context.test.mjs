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
  assert.ok(SC.TOPICS.length >= 17, 'expected at least 17 topics');
  const ids = SC.TOPICS.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate topic id');
  for (const id of ['parties', 'nationalism', 'immigration', 'poverty', 'race', 'war', 'conspiracy', 'abortion', 'gender', 'elections', 'guns', 'economy', 'neighbors', 'creation', 'militarism', 'sharing', 'openborders']) {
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
  for (const key of ['Scripture context check', 'Whole chapter', 'Show 3 more quotes', 'Share this note', 'Copied']) assert.ok(SC.spanish[key], 'missing UI translation: ' + key);
});

test('Spanish searches trigger the right context note', () => {
  const id = q => SC.match(q).map(t => t.id);
  assert.deepEqual(id('inmigración'), ['immigration']);
  assert.deepEqual(id('inmigracion'), ['immigration']);
  assert.deepEqual(id('partido político'), ['parties']);
  assert.deepEqual(id('fronteras abiertas'), ['openborders']);
  assert.deepEqual(id('cambio climático'), ['creation']);
  assert.deepEqual(id('ley de consagración'), ['sharing']);
  assert.deepEqual(id('matrimonio gay'), ['neighbors']);
  assert.deepEqual(id('segunda enmienda'), ['guns']);
  assert.deepEqual(id('impuestos'), ['economy']);
  assert.deepEqual(id('elecciones'), ['elections']);
  assert.deepEqual(id('aborto'), ['abortion']);
  assert.deepEqual(id('racismo'), ['race']);
  assert.deepEqual(id('guerra'), ['war']);
  assert.deepEqual(id('conspiración'), ['conspiracy']);
  assert.deepEqual(id('oración'), []);
  assert.deepEqual(id('caridad'), []);
  for (const t of SC.TOPICS) assert.ok(Array.isArray(t.triggersEs) && t.triggersEs.length > 0, 'missing Spanish triggers for ' + t.id);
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
  assert.match(all, /blessed are all the peacemakers/);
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
  assert.deepEqual(id('political violence'), ['elections']);
  assert.deepEqual(id('elections'), ['elections']);
  assert.deepEqual(id('civil war'), ['elections']);
  assert.deepEqual(id('war on terror'), ['militarism']);
  assert.deepEqual(id('no poor among them'), ['sharing']);
  assert.deepEqual(id('all things common'), ['sharing']);
  assert.deepEqual(id('tax the rich'), ['sharing']);
  assert.deepEqual(id('open borders'), ['openborders']);
  assert.deepEqual(id('no one is illegal'), ['openborders']);
  assert.deepEqual(id('undocumented immigrants'), ['openborders']);
  assert.deepEqual(id('government handouts'), ['economy']);
  assert.deepEqual(id('taxation is theft'), ['economy']);
  assert.deepEqual(id('socialism'), ['economy']);
  assert.deepEqual(id('reaganomics'), ['economy']);
  assert.deepEqual(id('woke'), ['neighbors']);
  assert.deepEqual(id('transgender'), ['neighbors']);
  assert.deepEqual(id('culture war'), ['neighbors']);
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
  for (const q of ['charity', 'faith', 'goodly parents', 'pure love of Christ', 'atonement', 'baptism', 'prayer', 'reward', 'devote', 'forward', 'peace', 'creation', 'steward', 'neighbor', 'consecration', 'temple', 'freedom', '']) {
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
  assert.match(h, /href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/59\?lang=eng"/);
});

test('each source is a link, and each scripture quote also links to its whole chapter', () => {
  for (const t of SC.TOPICS) {
    const h = SC.html(t.triggers[0], 'eng');
    const verseCount = t.points.filter(p => /\/study\/scriptures\//.test(p.url) && /[?&]id=/.test(p.url)).length;
    const chapterCount = (h.match(/class="context-chapter"/g) || []).length;
    assert.equal(chapterCount, verseCount, 'chapter link count for ' + t.id);
  }
  const h = SC.html('second amendment', 'eng');
  assert.match(h, /<a class="context-chapter" href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/bofm\/3-ne\/12\?lang=eng" target="_blank" rel="noopener">Whole chapter ↗<\/a>/);
  assert.match(h, /<a class="context-source" href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/bofm\/3-ne\/12\?lang=eng&amp;id=p9#p9" target="_blank" rel="noopener">3 Nephi 12:9 ↗<\/a>/);
  assert.doesNotMatch(h, /Read source/);
  assert.doesNotMatch(h, /3-ne\/12\?lang=eng&amp;id=p9#p9"[^>]*>Whole chapter/);
  assert.doesNotMatch(h, /general-conference[^>]*>Whole chapter/);
  const talk = SC.html('peace through strength', 'eng');
  assert.match(talk, /<a class="context-source" href="https:\/\/www\.churchofjesuschrist\.org\/study\/general-conference\//);
  assert.doesNotMatch(talk, /general-conference[^>]*>Whole chapter/);
  const chapHrefs = [...talk.matchAll(/class="context-chapter" href="([^"]+)"/g)].map(m => m[1]);
  assert.ok(chapHrefs.length === 2 && chapHrefs.every(u => /\/scriptures\//.test(u) && !/id=/.test(u)), 'only verse quotes get a chapter link, without a verse id');
  const es = SC.html('pro-life', 'spa');
  assert.match(es, /class="context-chapter" href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/59\?lang=spa"/);
  assert.doesNotMatch(es, /dc\/59\?lang=spa&amp;id=p6#p6"[^>]*class="context-chapter/);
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
  assert.match(en, /<a class="context-source" href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/98\?lang=eng&amp;id=p5#p5" target="_blank" rel="noopener">Doctrine and Covenants 98:5 ↗<\/a>/);
  assert.match(en, /<a class="context-chapter" href="https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\/dc-testament\/dc\/98\?lang=eng" target="_blank" rel="noopener">Whole chapter ↗<\/a>/);
  assert.doesNotMatch(en, /context-foot/);
  assert.doesNotMatch(en, /context-topic-intro/);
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
  assert.match(guns, /blessed are all the peacemakers/);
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

test('left-leaning proof-texts get notes that also quote the law', () => {
  const s = SC.html('no poor among them', 'eng');
  assert.match(s, /class="context-note"/);
  assert.match(s, /‘All things common’ and forced sharing/);
  assert.match(s, /Common political claim: Scripture commands the state to take from the rich/);
  assert.match(s, /did not envision communal ownership of property/);
  assert.match(s, /class="context-reply"/);
  const b = SC.html('open borders', 'eng');
  assert.match(b, /‘Love the stranger’ and open borders/);
  assert.match(b, /every nation has the right to enforce its laws and secure its borders/);
  assert.match(b, /In short: /);
  assert.equal(SC.spanish['‘All things common’ and forced sharing'], '«Todas las cosas en común» y el reparto forzado');
  assert.equal(SC.spanish['In short: Scripture tells God\'s people to love the stranger, and it also tells them to obey the law.'], 'En resumen: Las Escrituras dicen al pueblo de Dios que ame al extranjero, y también que obedezca la ley.');
  assert.equal(SC.spanish['Revelations in Context, ‘The Law’'], 'Revelaciones en contexto, «La ley»');
  assert.match(SC.spanish['Political movements often quote scripture to defend their agenda. These passages and statements from modern Church leaders say something different.'], /Estos pasajes y declaraciones de líderes modernos de la Iglesia dicen algo diferente/);
});

test('points with an English-only source keep the English link in Spanish mode', () => {
  const es = SC.html('stolen election', 'spa');
  assert.match(es, /religion-vs-violence\?lang=eng/);
  assert.doesNotMatch(es, /religion-vs-violence\?lang=spa/);
  assert.match(es, /dc\/134\?lang=spa&amp;id=p5#p5/);
  const nat = SC.html('christian nation', 'spa');
  assert.match(nat, /broadcasts\/miscellaneous-events\/2026\/09\/11oaks\?lang=eng/);
  assert.doesNotMatch(nat, /11oaks\?lang=spa/);
  assert.match(es, /religion-vs-violence\?lang=eng" data-keep-lang/);
  assert.doesNotMatch(es, /dc\/134\?lang=spa&amp;id=p5#p5" data-keep-lang/);
});

test('notes stay short: one quote and one topic show first, and a note can be copied', () => {
  const h = SC.html('christian nation', 'eng');
  assert.match(h, /<h2 class="result-group">Scripture context check<\/h2>/);
  assert.match(h, /class="context-share" data-query="christian nation">Share this note<\/button>/);
  assert.match(h, /<button type="button" class="context-toggle context-quotes-toggle" aria-expanded="false" data-more="5">Show 5 more quotes<\/button>/);
  assert.equal((h.match(/context-extra"/g) || []).length, 5, 'christian nation has 6 quotes: 1 shown, 5 extra');
  assert.doesNotMatch(h, /context-topics-toggle/, 'a single topic has no second-topic toggle');
  const two = SC.html('immigrants on welfare', 'eng');
  assert.match(two, /<button type="button" class="context-toggle context-topics-toggle" aria-expanded="false" data-first-label="Wealth, poverty, and the ‘lazy poor’"><span class="ctx-prefix">Also: <\/span><span class="ctx-label">Wealth, poverty, and the ‘lazy poor’<\/span><\/button>/);
  assert.match(two, /<div class="context-extra-topics"><div class="context-topic">/);
  assert.equal((two.match(/class="context-note"/g) || []).length, 1, 'both topics are in one note');
  for (const key of ['Show all quotes', 'Show fewer quotes', 'Show 1 more quote', 'Show 5 more quotes', 'Also:', 'Show fewer topics', 'Share this note', 'Copied']) {
    assert.ok(SC.spanish[key], 'missing UI translation: ' + key);
  }
  assert.equal(SC.spanish['Show all quotes'], 'Mostrar todas las citas');
  assert.equal(SC.spanish['Show 5 more quotes'], 'Mostrar 5 citas más');
  assert.match(html, /b\.dataset\.more/);
  assert.match(html, /src\.textContent\.replace/);
  assert.equal(SC.spanish['Share this note'], 'Compartir esta nota');
});

test('the search page shows the context panel automatically and the offline cache includes it', () => {
  assert.ok(existsSync(join(root, 'search-context.js')));
  assert.match(html, /<script src="\.\/search-context\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /SearchContext\.html\(q,lang\)/);
  assert.match(html, /context note below gives related scriptures and Church statements/);
  assert.match(html, /\.context-note\{/);
  assert.match(html, /\.context-claim\{/);
  assert.match(html, /\.context-reply\{/);
  assert.doesNotMatch(html, /\.context-foot\{/);
  assert.doesNotMatch(html, /Show all quotes':'Show all quotes'\}/);
  assert.match(html, /a\[href\*="churchofjesuschrist\.org"\]:not\(\[data-keep-lang\]\)/);
  assert.match(html, /\.context-extra\{display:none\}/);
  assert.match(html, /\.context-note\.topics-open \.context-extra-topics\{display:block\}/);
  assert.match(html, /function ctxToggle\(/);
  assert.match(html, /function ctxShare\(/);
  assert.ok(sw.includes("'./search-context.js'"), 'search-context.js must be in the service worker CORE list');
  assert.match(locale, /SearchContext\.spanish/);
});
