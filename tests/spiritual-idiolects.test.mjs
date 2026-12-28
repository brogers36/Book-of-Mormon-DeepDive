import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const I = require('../spiritual-idiolects.js');
const tut = require('../tutorials.js').tutorials;
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../spiritual-idiolects.js', import.meta.url), 'utf8');

test('the lesson opens with a definition of idiolect, then dialect and spiritual idiolect', () => {
  const d = I.DEFINITIONS;
  assert.ok(d.idiolect && d.dialect && d.spiritual, 'three definitions are required');
  for (const key of ['idiolect', 'dialect', 'spiritual']) {
    assert.ok(d[key].termEn && d[key].termEs && d[key].en && d[key].es, key + ' needs terms and text in EN and ES');
    assert.ok(d[key].en.length > 80 && d[key].es.length > 80, key + ' definitions must be complete sentences');
  }
  assert.match(d.idiolect.en, /vocabulary, grammar, pronunciation, and rhythm of speech/);
  assert.match(d.idiolect.es, /vocabulario, gramática, pronunciación y ritmo del habla/);
  assert.ok(js.indexOf('var DEFINITIONS') < js.indexOf('var PARTS'), 'definitions come before the lesson parts');
  const hub = js.slice(js.indexOf('function hubHtml('), js.indexOf('function partHtml('));
  const defPos = hub.indexOf('defBox()');
  const listPos = hub.indexOf('dd-id-list-hub');
  assert.ok(defPos > 0 && listPos > defPos, 'the definition box must appear before the part list');
  assert.ok(hub.indexOf('Definition: what is an idiolect?') < listPos, 'the idiolect definition heading comes first');
});

test('the lesson has five parts with bilingual titles and hints', () => {
  assert.deepEqual(I.PARTS.map(p => p.id), ['dialect', 'idiolect', 'language', 'research', 'voice']);
  for (const p of I.PARTS) {
    assert.ok(p.num && p.en && p.es && p.hintEn && p.hintEs, p.id + ' needs titles and hints in EN and ES');
  }
  assert.ok(js.includes('Abish'), 'the featured Abish example is present');
  assert.ok(js.includes('Rogers, AVENUE corpus analyses'), 'the research source is named');
  assert.ok(js.includes('132') && js.includes('39.4') && js.includes('698.0'), 'the corpus figures are present');
});

test('the lesson text covers the slide topics', () => {
  for (const phrase of [
    'Southern American English', 'Polynesian wards', 'Shakespeare', 'Enos',
    'I will tell you in your mind', 'still small voice', 'Doctrine and Covenants 1:24',
    'Isogloss', 'Covert prestige', 'Code-switching', 'Accommodation theory',
    'Mapudungun', 'fente + -pu', 'wüño + -me', 'Keep a revelation journal'
  ]) {
    assert.ok(js.includes(phrase), 'lesson text is missing: ' + phrase);
  }
});

test('scripture links point to churchofjesuschrist.org in the right language', () => {
  assert.equal(I.refUrl('Alma 19:16-17', false), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/19?lang=eng&id=p16-p17#p16');
  assert.equal(I.refUrl('Doctrine and Covenants 8:2', true), 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/8?lang=spa&id=p2#p2');
  assert.equal(I.refUrl('1 Kings 19:12', false), 'https://www.churchofjesuschrist.org/study/scriptures/ot/1-kgs/19?lang=eng&id=p12#p12');
  assert.match(I.refUrl('Unknown 1:1', false), /^https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\?lang=eng$/);
});

test('every part has a Go back button at the top and at the bottom', () => {
  assert.ok(js.includes("L('Go back', 'Volver')"), 'back button label must be bilingual');
  const part = js.slice(js.indexOf('function partHtml('), js.indexOf('function render('));
  assert.ok(part.includes('topwrap()') && part.includes('bottom()'), 'part view needs top and bottom back buttons');
  assert.ok(part.indexOf('topwrap()') < part.indexOf('BODY[pt.id]'), 'top back button comes before the text');
  assert.ok(part.indexOf('bottom()') > part.indexOf('BODY[pt.id]'), 'bottom back button comes after the text');
  assert.ok(!js.slice(js.indexOf('function hubHtml('), js.indexOf('function partHtml(')).includes('data-id-back'), 'the hub has no back button');
});

test('the section is wired with nav, accents, tutorial, script and offline cache', () => {
  assert.match(html, /<section id="idiolects" class="hidden"><div class="panel" id="idiolectsPanel"><\/div><\/section>/);
  assert.match(html, /<script src="\.\/spiritual-idiolects\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /idiolects:'Spiritual idiolects'/);
  assert.match(html, /idiolects:'Idiolectos espirituales'/);
  assert.match(html, /deep:\[\['research','▤'\],\['linguistic','✎'\],\['idiolects','❖'\],\['savior','✺'\]\]/);
  assert.match(sw, /'\.\/spiritual-idiolects\.js'/);
  assert.match(css, /body\.dd22\[data-dd-section=idiolects\]\{--dd-acc:#[0-9a-f]{6};--dd-line:#[0-9a-f]{6}\}/);
  assert.match(css, /body\.dd22\.v11-light\[data-dd-section=idiolects\]\{--dd-acc:#[0-9a-f]{6};--dd-line:#[0-9a-f]{6}\}/);
  const t = tut.idiolects;
  assert.ok(t && t.steps.length === 4, 'idiolects needs a 4-step tutorial');
});

test('all five lesson parts are translated to Spanish', () => {
  for (const id of ['dialect', 'idiolect', 'language', 'research', 'voice']) {
    const en = I.bodyFor(id, false);
    const es = I.bodyFor(id, true);
    assert.ok(en && en.length > 200, id + ' needs an English body');
    assert.ok(es && es.length > 200, id + ' needs a Spanish body');
    assert.notEqual(en, es, id + ' Spanish body must differ from the English body');
    assert.notEqual(es, en, id + ' Spanish body must not be a placeholder');
  }
  assert.match(I.bodyFor('dialect', true), /Ejemplos lingüísticos/);
  assert.match(I.bodyFor('idiolect', true), /Idiolectos en las Escrituras y la historia/);
  assert.match(I.bodyFor('language', true), /Mente, corazón, voz/);
  assert.match(I.bodyFor('language', true), /Ejemplo destacado: Abish/);
  assert.match(I.bodyFor('research', true), /Dialectología y analogías espirituales/);
  assert.match(I.bodyFor('research', true), /Rogers, análisis del corpus AVENUE/);
  assert.match(I.bodyFor('voice', true), /Invitaciones para actuar/);
  assert.ok(!/Dialectology and spiritual analogies/.test(I.bodyFor('research', true)));
  assert.ok(!/Invitations to act/.test(I.bodyFor('voice', true)));
  assert.match(js, /var BODY_ES = \{/);
  assert.match(js, /BODY_ES\[pt\.id\]/);
  assert.ok(!js.includes('Lesson text in English\''), 'the hub must not say the lesson text is English only');
});

test('each lesson part has a Next button beside Go back, except the last part', () => {
  assert.match(js, /function nextId\(\)/);
  assert.match(js, /PARTS\[i \+ 1\]\.id/);
  assert.match(js, /data-id-next/);
  assert.match(js, /backBtn\(\) \+ nextBtn\(\)/);
  assert.match(css, /\.dd-id-topwrap,\.dd-id-bottom\{display:flex/);
});
