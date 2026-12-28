import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const S = require('../savior-study.js');
const E = require('../savior-study-es.js');
const tut = require('../tutorials.js').tutorials;
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
const js = readFileSync(new URL('../savior-study.js', import.meta.url), 'utf8');

test('the study holds 125 languages in 11 regions and 8 strategies', () => {
  assert.equal(S.count, 125);
  assert.equal(S.entries.length, 125);
  assert.equal(new Set(S.entries.map(e => e.lang)).size, 125, 'language names must be unique');
  assert.equal(S.regions.length, 11);
  assert.equal(S.strategies.length, 8);
  const fields = ['lang', 'region', 'form', 'translit', 'gloss', 'strategy', 'source', 'conf', 'ipa', 'breakdown'];
  for (const e of S.entries) {
    for (const k of fields) assert.ok(typeof e[k] === 'string' && e[k].trim(), e.lang + ' is missing ' + k);
    assert.ok(S.regions.includes(e.region), e.lang + ' has an unknown region');
    assert.ok(S.strategies.includes(e.strategy), e.lang + ' has an unknown strategy');
    assert.ok(['high', 'medium', 'low'].includes(e.conf), e.lang + ' has an unknown confidence');
  }
  assert.equal(S.entries.filter(e => e.conf === 'low').length, 12);
  assert.equal(S.entries.filter(e => e.region === 'Europe').length, 41);
});

test('the report text, patterns, outliers and references are complete', () => {
  for (const id of ['summary', 'scope', 'corpus', 'overview', 'cluster', 'findings', 'data', 'breakdowns', 'limits', 'refs']) {
    const c = S.chapters[id];
    assert.ok(c && c.en && c.es && c.hintEn && c.hintEs, 'chapter ' + id + ' needs titles and hints in EN and ES');
    if (id !== 'refs') assert.ok(c.html && c.html.length > 150, 'chapter ' + id + ' needs text');
  }
  assert.deepEqual(S.patterns.map(p => p.id), ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7']);
  for (const p of S.patterns) assert.ok(p.en && p.es && p.html, p.id + ' needs titles and text');
  const p47 = S.patterns.find(p => p.id === '4.7');
  assert.deepEqual(p47.sub.map(p => p.id), ['4.7.1', '4.7.2', '4.7.3', '4.7.4', '4.7.5', '4.7.6', '4.7.7', '4.7.8']);
  assert.equal(S.outliers.length, 7);
  assert.ok(S.refs.length >= 15 && S.refs.every(r => /<a href="https?:\/\//.test(r)), 'references need links');
});

test('the section is wired with nav, accents, tutorial, script and offline cache', () => {
  assert.match(html, /<section id="savior" class="hidden"><div class="panel" id="saviorPanel"><\/div><\/section>/);
  assert.match(html, /<script src="\.\/savior-study-es\.js\?v=\d+" defer><\/script><script src="\.\/savior-study\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /deep:\[\['research','▤'\],\['linguistic','✎'\],\['idiolects','❖'\],\['savior','✺'\]\]/);
  assert.match(html, /cfm:'Come Follow Me',savior:'The Savior in different languages'/);
  assert.match(html, /savior:'El Salvador en distintos idiomas'/);
  assert.match(layout, /\['savior','The Savior in different languages','El Salvador en distintos idiomas'\]/);
  assert.doesNotMatch(layout, /'zion','Zion & justice'/);
  assert.doesNotMatch(layout, /'imperfection','Imperfection'/);
  assert.ok(!js.includes('Religious Sense'), 'the old study title must not remain');
  assert.ok(!html.includes('Religious Sense'), 'the old study title must not remain in index.html');
  assert.match(sw, /'\.\/savior-study-es\.js',\s*'\.\/savior-study\.js'/);
  assert.match(css, /body\.dd22\[data-dd-section=savior\]\{--dd-acc:#[0-9a-f]{6};--dd-line:#[0-9a-f]{6}\}/);
  assert.match(css, /body\.dd22\.v11-light\[data-dd-section=savior\]\{--dd-acc:#[0-9a-f]{6};--dd-line:#[0-9a-f]{6}\}/);
  const t = tut.savior;
  assert.ok(t && t.steps.length === 4, 'savior needs a 4-step tutorial');
});

test('every view inside the section has a Go back button', () => {
  const body = name => {
    const start = js.indexOf('function ' + name + '(');
    assert.ok(start >= 0, 'missing ' + name);
    const end = js.indexOf('\n    function ', start + 10);
    return js.slice(start, end < 0 ? undefined : end);
  };
  for (const name of ['overviewHtml', 'patternsHtml', 'patternHtml', 'exploreHtml', 'entryHtml', 'refsHtml']) {
    assert.ok(body(name).includes('backBtn()'), name + ' needs a Go back button');
  }
  assert.ok(body('viewHtml').includes('backBtn()') && body('viewHtml').includes('bottom()'), 'chapter view needs a Go back button');
  assert.ok(body('backBtn').includes("L('Go back', 'Volver')"), 'back button label must be bilingual');
  assert.ok(!body('hubHtml').includes('data-sav-back'), 'the hub is the start of the section and has no back button');
});

test('the languages the reader sees are in alphabetical order for every filter', () => {
  const sorted = S.sortEntries(S.entries).map(e => e.lang);
  const expected = S.entries.map(e => e.lang).slice().sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  assert.deepEqual(sorted, expected);
  assert.notDeepEqual(sorted, S.entries.map(e => e.lang), 'the data order is not alphabetical, so the sort must be applied');
  assert.ok(js.includes('sortEntries(api.entries.filter'), 'fillRows must sort the filtered list');
  assert.ok(js.includes('Showing \' + list.length + \' of \''), 'the count text stays the same');
});

test('every report part, note, reference and language has Spanish text', () => {
  for (const id of ['summary', 'scope', 'corpus', 'overview', 'cluster', 'findings', 'data', 'breakdowns', 'limits']) {
    const t = E.chapters[id];
    assert.ok(typeof t === 'string' && t.includes('<p>') && t.length > 100, 'chapter ' + id + ' needs Spanish text');
    assert.ok(!/ the | of | and | which /.test(t), 'chapter ' + id + ' Spanish text looks English');
  }
  for (const id of ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.7.1', '4.7.2', '4.7.3', '4.7.4', '4.7.5', '4.7.6', '4.7.7', '4.7.8']) {
    const p = E.patterns[id];
    assert.ok(p && typeof p.html === 'string' && p.html.includes('<p>'), id + ' needs Spanish text');
    assert.ok(!/ the | of | and | which /.test(p.html), id + ' Spanish text looks English');
  }
  assert.ok(E.patterns['4.6'].after && E.patterns['4.7'].close, 'pattern notes need Spanish text');
  assert.equal(E.outliers.length, S.outliers.length);
  assert.ok(E.outliers.every(r => r.length === 4 && r[2] && r[3]), 'outlier rows need Spanish strategy and note');
  assert.equal(E.refs.length, S.refs.length);
  assert.ok(E.refs.every(r => /<a href="https?:\/\//.test(r) && !r.includes('retrieved')), 'references need Spanish text and links');
  assert.ok(E.refs.filter(r => r.includes('consultad')).length >= 15, 'references need Spanish retrieval notes');
  assert.ok(E.overview2.includes('<p>'), 'overview note needs Spanish text');
  assert.ok(!E.chapters.summary.includes('Across the 125-entry corpus'));
  assert.ok(!E.refs[0].includes('retrieved 2 October 2026'));
});

test('all 125 languages show a Spanish name, gloss and breakdown, sorted by the visible name', () => {
  assert.equal(Object.keys(E.entries).length, 125);
  for (const e of S.entries) {
    assert.ok(E.entries[e.lang], 'missing Spanish entry for ' + e.lang);
    assert.ok(typeof e.langEs === 'string' && e.langEs.trim(), e.lang + ' needs a Spanish name');
    assert.ok(typeof e.glossEs === 'string' && e.glossEs.trim(), e.lang + ' needs a Spanish gloss');
    assert.ok(typeof e.breakdownEs === 'string' && e.breakdownEs.trim(), e.lang + ' needs a Spanish breakdown');
    assert.ok(!/ one who |segmentation is |centers |historically a Romance/.test(e.glossEs + ' ' + e.breakdownEs), e.lang + ' Spanish text looks English');
  }
  assert.equal(new Set(S.entries.map(e => e.langEs)).size, 125, 'Spanish language names must be unique');
  const sorted = S.sortEntries(S.entries, true).map(e => e.langEs);
  const expected = S.entries.map(e => e.langEs).slice().sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
  assert.deepEqual(sorted, expected);
  assert.ok(sorted.indexOf("Ñe'engatú") > sorted.indexOf('Niuano'), 'Spanish order puts Ñ after N');
  assert.ok(js.includes('sortEntries(api.entries.filter'), 'fillRows must sort the filtered list');
  assert.ok(js.includes('}), isEs());'), 'fillRows must sort by the Spanish name when Spanish is on');
  assert.ok(js.includes('es ? e.langEs : e.lang'), 'rows and entry view must show the Spanish name');
  assert.ok(js.includes('es ? e.glossEs : e.gloss'), 'rows and entry view must show the Spanish gloss');
  assert.ok(js.includes('es ? e.breakdownEs : e.breakdown'), 'entry view must show the Spanish breakdown');
  assert.ok(js.includes('pe.html || p.html'), 'patterns must show Spanish text');
  assert.ok(js.includes('api.chaptersEs[key]'), 'chapter views must show Spanish text');
  assert.ok(js.includes('api.refsEs.length ? api.refsEs : api.refs'), 'references must show Spanish text');
  assert.ok(js.includes('api.outliersEs.length ? api.outliersEs : api.outliers'), 'outlier table must show Spanish text');
});

test('ordered chapters have a Next button beside Go back, and the last chapter does not', () => {
  assert.match(js, /function nextView\(\)/);
  assert.match(js, /ORDER\[i \+ 1\]/);
  assert.match(js, /data-sav-next/);
  assert.match(js, /backBtn\(\) \+ nextBtn\(\)/);
  assert.match(css, /\.dd-sav-topwrap,\.dd-sav-bottom[^{]*\{display:flex/);
});
