import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const VS = require(join(root, 'verse-search.js'));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const data = JSON.parse(gunzipSync(Buffer.from(html.match(/DATA='([^']+)'/)[1], 'base64')).toString());

let cached = null;
const getVerses = () => (cached || (cached = VS.build(data)));
const byRef = () => Object.fromEntries(getVerses().map(v => [v.ref, v]));

test('the verse index covers the whole Book of Mormon', () => {
  const all = getVerses();
  assert.ok(all.length > 6400, 'expected thousands of verses, got ' + all.length);
  for (const book of Object.keys(VS.BOOKS)) assert.ok(all.some(v => v.book === book), 'missing book ' + book);
  const r = byRef();
  assert.match(r['1 Nephi 1:1'].text, /having been .*goodly .*parents/i);
  assert.match(r['Alma 32:21'].text, /faith is not to have a perfect knowledge/i);
  assert.match(r['4 Nephi 1:3'].text, /all things common/i);
  assert.match(r['Moroni 7:45'].text, /charity suffereth long/i);
  assert.match(r['Moroni 7:47'].text, /pure .{0,4}love of Christ/i);
  assert.match(r['Moroni 7:48'].text, /Wherefore, my beloved brethren/i);
  assert.match(r['Mormon 1:1'].text, /I, Mormon/);
  assert.ok(r['Words of Mormon 1:1'] && r['Moroni 10:34']);
  for (const v of all) {
    assert.ok(v.text.length > 5, 'near-empty verse ' + v.ref);
    assert.ok(!/^[a-z]\.\s/.test(v.text), 'verse starts with a cut-off era fragment: ' + v.ref);
    assert.match(v.ref, /^(1 Nephi|2 Nephi|3 Nephi|4 Nephi|Words of Mormon|Jacob|Enos|Jarom|Omni|Mosiah|Alma|Helaman|Mormon|Ether|Moroni) \d+:\d+$/);
    assert.ok(v.page > 0);
  }
});

test('every chapter has unbroken verse numbers starting at 1', () => {
  const chapters = {};
  for (const v of getVerses()) {
    const key = v.book + ' ' + v.ch;
    if (!chapters[key]) chapters[key] = new Set();
    chapters[key].add(v.v);
  }
  for (const [key, set] of Object.entries(chapters)) {
    const max = Math.max(...set);
    assert.equal(set.size, max, key + ' has gaps');
    assert.ok(set.has(1), key + ' is missing verse 1');
  }
  assert.equal(chapters['Moroni 7'].size, 48);
  assert.equal(chapters['4 Nephi 1'].size, 49);
  assert.equal(chapters['Mosiah 9'].size, 19);
  assert.equal(chapters['Mormon 5'].size, 24);
  assert.equal(chapters['Mormon 8'].size, 41);
  assert.equal(chapters['Moroni 9'].size, 26);
});

test('verse search returns matching references, not only pages', () => {
  const hits = VS.search(getVerses(), 'charity');
  assert.ok(hits.length >= 15, 'expected many charity verses, got ' + hits.length);
  assert.ok(hits.every(h => /charity/i.test(h.text)));
  assert.ok(hits.some(h => h.ref === 'Moroni 7:45'));
  assert.ok(hits.some(h => h.ref === 'Moroni 7:47'));
  const refs = hits.map(h => h.ref);
  assert.equal(new Set(refs).size, refs.length, 'duplicate references in results');
});

test('a multi-word query finds the verse that holds the words', () => {
  assert.equal(VS.search(getVerses(), 'goodly parents')[0].ref, '1 Nephi 1:1');
  assert.equal(VS.search(getVerses(), 'faith is not to have a perfect knowledge')[0].ref, 'Alma 32:21');
  assert.equal(VS.search(getVerses(), 'pure love of Christ')[0].ref, 'Moroni 7:47');
  const common = VS.search(getVerses(), 'all things in common').map(h => h.ref);
  assert.ok(common.includes('4 Nephi 1:3'));
  assert.ok(!common.includes('4 Nephi 1:1'), 'chapter summary text should not count as verse 1');
});

test('Spanish queries map to English words for the full-text search', () => {
  assert.equal(VS.translateQuery('oración'), 'prayer');
  assert.equal(VS.translateQuery('oracion'), 'prayer');
  assert.equal(VS.translateQuery('caridad'), 'charity');
  assert.equal(VS.translateQuery('fe'), 'faith');
  assert.equal(VS.translateQuery('inmigración'), 'immigration');
  assert.equal(VS.translateQuery('amor de Dios'), 'love of god');
  assert.equal(VS.translateQuery('oración por los pobres'), 'prayer poor');
  assert.equal(VS.translateQuery('Alma 32:21'), 'Alma 32:21');
  assert.equal(VS.translateQuery('Juan 3:16'), 'Juan 3:16');
  assert.equal(VS.translateQuery('charity'), 'charity');
  assert.equal(VS.translateQuery(''), '');
  const hits = VS.search(getVerses(), VS.translateQuery('caridad'));
  assert.ok(hits.some(h => h.ref === 'Moroni 7:45'));
  const fe = VS.search(getVerses(), VS.translateQuery('fe'));
  assert.ok(fe.some(h => h.ref === 'Alma 32:21'));
  assert.ok(fe.length > 0 && fe.every(h => /faith/i.test(h.text)));
});

test('no hits for a missing word and blank input returns nothing', () => {
  assert.equal(VS.search(getVerses(), 'zzzznotaword').length, 0);
  assert.equal(VS.search(getVerses(), '   ').length, 0);
  assert.equal(VS.search([], 'charity').length, 0);
});

test('a verse reference links to the Church site in the current language', () => {
  assert.equal(VS.verseUrl('Moroni 7:45'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/moro/7?lang=eng&id=p45#p45');
  assert.equal(VS.verseUrl('1 Nephi 1:1', 'spa'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/1-ne/1?lang=spa&id=p1#p1');
  assert.equal(VS.verseUrl('Alma 32:21'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/32?lang=eng&id=p21#p21');
  assert.equal(VS.verseUrl(''), '');
});

test('verse links also work for the Bible, Doctrine and Covenants, and Pearl of Great Price', () => {
  assert.equal(VS.verseUrl('John 3:16'), 'https://www.churchofjesuschrist.org/study/scriptures/nt/john/3?lang=eng&id=p16#p16');
  assert.equal(VS.verseUrl('John 3:16', 'spa'), 'https://www.churchofjesuschrist.org/study/scriptures/nt/john/3?lang=spa&id=p16#p16');
  assert.equal(VS.verseUrl('Genesis 1:1'), 'https://www.churchofjesuschrist.org/study/scriptures/ot/gen/1?lang=eng&id=p1#p1');
  assert.equal(VS.verseUrl('D&C 19:16-19'), 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/19?lang=eng&id=p16#p16');
  assert.equal(VS.verseUrl('Moses 4:2'), 'https://www.churchofjesuschrist.org/study/scriptures/pgp/moses/4?lang=eng&id=p2#p2');
  assert.equal(VS.verseUrl('Articles of Faith 1:4'), 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p4#p4');
  /* The exported BOOKS map stays Book of Mormon only, because the full text is the Book of Mormon. */
  assert.ok(Object.keys(VS.BOOKS).every(book => !['John', 'Genesis', 'D&C', 'Moses'].includes(book)));
});

test('the search snippet keeps the query in view', () => {
  const v = byRef()['Moroni 7:45'];
  const snip = VS.snippet(v.text, 'charity');
  assert.match(snip, /charity/i);
  assert.ok(snip.length <= 260);
});

test('the page loads the verse search script and each result has a web button', () => {
  assert.ok(existsSync(join(root, 'verse-search.js')));
  assert.match(html, /<script src="\.\/verse-search\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /VerseSearch\.build\(pages\)/);
  assert.match(html, /VerseSearch\.search\(/);
  assert.match(html, /class="build-web" data-ref=/);
  assert.match(html, /window\.v26OpenWeb\(ref\)/);
  assert.match(readFileSync(join(root, 'topic-web.js'), 'utf8'), /window\.v26OpenWeb = openWeb;/);
});

test('search keeps every hit and offers a Show more button for verses and PDF pages', () => {
  assert.match(html, /id="ddMoreVerses"/);
  assert.match(html, /Show more verses/);
  assert.match(html, /id="ddMorePages"/);
  assert.match(html, /Show more PDF pages/);
  assert.ok(!html.includes('verseHits.slice(0,25)'), 'search must not cut verses at 25 before rendering');
  assert.ok(!html.includes('matches.slice(0,35)'), 'search must not cut PDF pages at 35 before rendering');
  assert.match(html, /limitV:25,limitP:35/);
  assert.match(html, /st\.limitV\+=25/);
  assert.match(html, /st\.limitP\+=35/);
  const locale = readFileSync(join(root, 'locale-es-complete.js'), 'utf8');
  assert.match(locale, /"Show more verses":"Mostrar más versículos"/);
  assert.match(locale, /"Show more PDF pages":"Mostrar más páginas del PDF"/);
});
