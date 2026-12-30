import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const VS = require(join(root, 'verse-search.js'));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const data = JSON.parse(gunzipSync(Buffer.from(html.match(/DATA='([^']+)'/)[1], 'base64')).toString());
const esJs = readFileSync(join(root, 'verse-search-es.js'), 'utf8');
const esText = JSON.parse(gunzipSync(Buffer.from(esJs.match(/VERSE_TEXT_ES_GZ='([^']+)'/)[1], 'base64')).toString());

let cached = null;
const getVerses = () => (cached || (cached = VS.build(data)));
const byRef = () => Object.fromEntries(getVerses().map(v => [v.ref, v]));
let esCached = null;
const getEsVerses = () => (esCached || (esCached = getVerses().map(v => ({ ...v, text: esText[v.ref] || v.text }))));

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

test('the cleaned English and Spanish verse texts match the checked snapshot', () => {
  const en = createHash('sha256'), es = createHash('sha256');
  let count = 0;
  for (const v of getVerses()) {
    en.update(v.ref + '\t' + VS.stripFootnotes(v.text) + '\n');
    const t = esText[v.ref];
    assert.ok(typeof t === 'string' && t.length > 5, 'missing Spanish text for ' + v.ref);
    es.update(v.ref + '\t' + t + '\n');
    count++;
  }
  assert.equal(count, 6604);
  assert.equal(en.digest('hex'), '63a137b7d3e9eaaea44553b8fcf17e78b9cf2459d815316440b227d9e460cac3', 'English verse text changed; run tools/check-verses.mjs and update this snapshot on purpose');
  assert.equal(es.digest('hex'), 'e6a6d7e3d7f35ed220667b62984ae31e8dde2890278fff086910d397e1562cab', 'Spanish verse text changed; run tools/check-verses.mjs and update this snapshot on purpose');
});

test('the page loads the verse search script and each result has a web button', () => {
  assert.ok(existsSync(join(root, 'verse-search.js')));
  assert.ok(existsSync(join(root, 'verse-search-es.js')));
  assert.match(html, /<script src="\.\/verse-search\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /<script src="\.\/verse-search-es\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /VerseSearch\.build\(pages\)/);
  assert.match(html, /VerseSearch\.search\(/);
  assert.match(html, /VerseSearch\.searchEs\(/);
  assert.match(html, /class="build-web" data-ref=/);
  assert.match(html, /window\.v26OpenWeb\(ref\)/);
  assert.match(readFileSync(join(root, 'topic-web.js'), 'utf8'), /window\.v26OpenWeb = openWeb;/);
});

test('chapter summaries do not bleed into the verses around them', () => {
  const r = byRef();
  assert.ok(r['1 Nephi 12:23'].text.endsWith('all manner of abominations.'), '1 Nephi 12:23: ' + r['1 Nephi 12:23'].text);
  assert.doesNotMatch(r['1 Nephi 12:23'].text, /Chapter 13|About 600/);
  assert.ok(r['2 Nephi 22:6'].text.endsWith('in the midst of thee.'), '2 Nephi 22:6: ' + r['2 Nephi 22:6'].text);
  assert.doesNotMatch(r['2 Nephi 22:6'].text, /Chapter 23|destruction of Babylon/);
  assert.ok(r['2 Nephi 25:1'].text.startsWith('Now I, Nephi, do speak'), '2 Nephi 25:1: ' + r['2 Nephi 25:1'].text);
  assert.doesNotMatch(r['2 Nephi 25:1'].text, /About 559|Messiah—He will first come/);
  assert.ok(r['Jacob 4:18'].text.endsWith('over anxiety for you.'), 'Jacob 4:18: ' + r['Jacob 4:18'].text);
  assert.doesNotMatch(r['Jacob 4:18'].text, /Chapter 5|allegory of the tame/);
  assert.ok(r['Mosiah 8:21'].text.endsWith('beasts of the forest.'), 'Mosiah 8:21: ' + r['Mosiah 8:21'].text);
  assert.doesNotMatch(r['Mosiah 8:21'].text, /Record of Zeniff|Comprising chapters/);
  assert.ok(r['Alma 35:16'].text.endsWith('according to his own record.'), 'Alma 35:16: ' + r['Alma 35:16'].text);
  assert.doesNotMatch(r['Alma 35:16'].text, /commandments of Alma|Comprising chapters/);
  assert.ok(r['Alma 42:31'].text.endsWith('according to my words. Amen.'), 'Alma 42:31: ' + r['Alma 42:31'].text);
  assert.doesNotMatch(r['Alma 42:31'].text, /Chapter 43|Zoramites/);
  assert.ok(r['3 Nephi 1:1'].text.startsWith('Now it came to pass'), '3 Nephi 1:1: ' + r['3 Nephi 1:1'].text);
  assert.doesNotMatch(r['3 Nephi 1:1'].text, /About a\.d\.|new star arises/);
  assert.ok(r['Ether 1:1'].text.startsWith('And now I, Moroni, proceed'), 'Ether 1:1: ' + r['Ether 1:1'].text);
  assert.doesNotMatch(r['Ether 1:1'].text, /Moroni abridges/);
  assert.ok(r['Ether 6:1'].text.startsWith('And now I, Moroni, proceed'), 'Ether 6:1: ' + r['Ether 6:1'].text);
  assert.doesNotMatch(r['Ether 6:1'].text, /Jaredite barges/);
});

test('footnote blocks do not bleed into verse text', () => {
  const r = byRef();
  assert.ok(r['1 Nephi 3:5'].text.endsWith('a commandment of the Lord.'), '1 Nephi 3:5: ' + r['1 Nephi 3:5'].text);
  assert.doesNotMatch(r['1 Nephi 3:5'].text, /Ps\. 8:4|tg Guidance/);
  assert.match(r['2 Nephi 5:24'].text, /full of mischief and subtlety/);
  assert.doesNotMatch(r['2 Nephi 5:24'].text, /Jarom 1:8/);
  assert.ok(r['2 Nephi 9:54'].text.endsWith('remainder of my words. Amen.'), '2 Nephi 9:54: ' + r['2 Nephi 9:54'].text);
  assert.doesNotMatch(r['2 Nephi 9:54'].text, /Jacob 2:10/);
  assert.match(r['Mosiah 11:17'].text, /to keep them off; but he did not send/);
  assert.doesNotMatch(r['Mosiah 11:17'].text, /heb related words|Prov\. 29:3/);
  assert.ok(r['Mosiah 11:29'].text.endsWith('not repent of his evil doings.'), 'Mosiah 11:29: ' + r['Mosiah 11:29'].text);
  assert.doesNotMatch(r['Mosiah 11:29'].text, /Amos 6:13|See accounts of Abinadi/);
  assert.match(r['Alma 5:60'].text, /bring you into his fold, and ye are his sheep/);
  assert.doesNotMatch(r['Alma 5:60'].text, /Ps\. 74:12/);
  /* An inline footnote block: the verse continues after the block. */
  assert.match(r['Alma 12:37'].text, /harden not our hearts/);
  assert.doesNotMatch(r['Alma 12:37'].text, /Job 7:1|Heb\. 9:27/);
  assert.match(r['Alma 55:17'].text, /weapon of war, when Moroni had armed/);
  assert.doesNotMatch(r['Alma 55:17'].text, /Neh\. 6:8|Alma 47:30/);
  assert.ok(r['Alma 6:8'].text.endsWith('And thus it is written. Amen.'), 'Alma 6:8: ' + r['Alma 6:8'].text);
  assert.doesNotMatch(r['Alma 6:8'].text, /Comprising chapter 7/);
});

test('no verse carries a chapter summary, date line, section intro, or footnote entry', () => {
  const bad = {
    chapter: /Chapter\s+\d+/,
    about: /\bAbout\s+(?:(?:a\.d\.|b\.c\.)\s*)?\d/,
    comprising: /Comprising chapters?/i,
    definition: /\btg\b|\bheb\b/,
    citation: /\b\d{1,3}[a-z]\s+(?:See\b|Ps\.|Prov\.|Ne\.|Alma\b|Hel\.|Mosiah\b|Job\b|Heb\.|D&C\b|tg\b|Matt\.|Luke\b|Gen\.|Ex\.)/,
    zeniff: /The Record of Zeniff|See accounts of/
  };
  const hits = [];
  for (const v of getVerses()) {
    for (const [name, re] of Object.entries(bad)) {
      const m = re.exec(v.text);
      if (m) hits.push(v.ref + ' [' + name + ']: ' + m[0]);
    }
  }
  assert.deepEqual(hits, []);
});

test('leftover footnote markers at dashes, starts, and verse ends are removed', () => {
  const r = byRef(), clean = ref => VS.stripFootnotes(r[ref].text);
  assert.match(clean('1 Nephi 19:10'), /buried in a sepulchre/);
  assert.match(clean('1 Nephi 22:12'), /the Mighty One of Israel/);
  assert.match(clean('2 Nephi 9:9'), /stirreth up the children of men/);
  assert.match(clean('2 Nephi 9:14'), /even with the robe of righteousness/);
  assert.match(clean('2 Nephi 18:19'), /peep and mutter—should not/);
  assert.match(clean('2 Nephi 29:14'), /remember his seed forever/);
  assert.match(clean('Jacob 4:14'), /that they may stumble/);
  assert.match(clean('Mosiah 3:19'), /becometh a saint/);
  assert.match(clean('Alma 40:2'), /incorruption—until after/);
  assert.match(clean('Helaman 12:16'), /great deep—Be thou dried/);
  assert.match(clean('Moroni 5:2'), /we ask thee/);
  const bad = [];
  for (const v of getVerses()) {
    const t = VS.stripFootnotes(v.text);
    const m = t.match(/(?:^|[\s—–])[b-z](?=[\s—–]|$)|(?:^|\s)\d(?=\s|$)/);
    if (m) bad.push(v.ref + ': ' + m[0]);
  }
  assert.deepEqual(bad, []);
});

test('search finds common word forms such as say/said/saith, come/came, and speak/spake', () => {
  const all = getVerses(), r = byRef();
  assert.ok(VS.variants('say').includes('saith'));
  assert.ok(VS.variants('came').includes('come'));
  assert.ok(VS.variants('spake').includes('speak'));
  const say = VS.search(all, 'say').map(h => h.ref);
  assert.ok(say.includes('2 Nephi 28:22'), 'say must find a verse with saith');
  const came = VS.search(all, 'came').map(h => h.ref);
  assert.ok(came.includes('1 Nephi 1:4'), 'came must find a verse with came');
  const spake = VS.search(all, 'spake').map(h => h.ref);
  assert.ok(spake.includes('1 Nephi 1:16'), 'spake must find a verse with spake');
  const top = VS.search(all, 'say unto you')[0];
  assert.match(VS.stripFootnotes(r[top.ref].text), /\bsay unto you\b/i);
  const snip = VS.snippet(r['2 Nephi 28:22'].text, 'say');
  assert.match(snip, /saith/i, 'the snippet must center on the matched word form');
  assert.equal(VS.search(all, 'zzzznotaword').length, 0);
});

test('English search finds more irregular verb forms and plural nouns', () => {
  const all = getVerses();
  assert.ok(VS.variants('believe').includes('believed'));
  assert.ok(VS.variants('believed').includes('believe'));
  assert.ok(VS.variants('children').includes('child'));
  assert.ok(VS.variants('wept').includes('weep'));
  assert.ok(VS.variants('shown').includes('show'));
  assert.ok(VS.search(all, 'believe').some(h => h.ref === 'Alma 3:11'));
  assert.ok(VS.search(all, 'weep').some(h => h.ref === 'Jacob 5:41'));
  assert.ok(VS.search(all, 'show').some(h => h.ref === 'Ether 3:26'));
  assert.ok(VS.search(all, 'know').some(h => h.ref === 'Alma 19:17'));
  assert.ok(VS.search(all, 'child').some(h => h.ref === '2 Nephi 25:6'));
  assert.ok(VS.search(all, 'man').some(h => h.ref === 'Alma 30:17'));
  const snip = VS.snippet(byRef()['Jacob 5:41'].text, 'weep');
  assert.match(snip, /wept/i, 'the snippet must center on the matched word form');
  assert.equal(VS.search(all, 'zzzznotaword').length, 0);
});

test('Spanish search matches plural, gender, and verb forms', () => {
  const es = getEsVerses();
  assert.ok(VS.variantsEs('oraciones').includes('oracion'));
  assert.ok(VS.variantsEs('oracion').includes('oraciones'));
  const singular = VS.searchEs(es, 'oracion').map(h => h.ref);
  const plural = VS.searchEs(es, 'oraciones').map(h => h.ref);
  assert.ok(singular.includes('Mosiah 27:14'), 'oracion must find a verse with oraciones');
  assert.ok(plural.includes('2 Nephi 4:24'), 'oraciones must find a verse with oracion');
  assert.ok(VS.variantsEs('hija').includes('hijo') && VS.variantsEs('hija').includes('hijos'));
  assert.ok(VS.searchEs(es, 'arrepentimiento').some(h => h.ref === 'Mosiah 26:35'), 'arrepentimiento must find arrepintieron');
  assert.ok(VS.variantsEs('ciudades').includes('ciudad'));
  assert.deepEqual(VS.variantsEs('fe'), ['fe']);
  const fe = VS.searchEs(es, 'fe');
  assert.ok(fe.length > 0 && fe.every(h => /\bfe\b/i.test(h.text)), 'fe must still match the whole word only');
  const sn = VS.snippet(es.find(v => v.ref === '2 Nephi 4:24').text, 'oraciones', 40, 80, true, 'es');
  assert.match(sn, /oraci[oó]n/i, 'the Spanish snippet must center on the matched form');
  assert.equal(VS.searchEs(es, 'zzzznotaword').length, 0);
});

test('Spanish search reads the Spanish verse text and ignores accents', () => {
  const es = getEsVerses();
  const caridad = VS.searchEs(es, 'caridad');
  assert.ok(caridad.some(h => h.ref === 'Moroni 7:45'));
  assert.ok(caridad.every(h => /caridad/i.test(h.text)));
  const plain = VS.searchEs(es, 'oracion'), accented = VS.searchEs(es, 'oración');
  assert.ok(plain.length > 10);
  assert.deepEqual(plain.map(h => h.ref), accented.map(h => h.ref));
  assert.ok(plain.every(h => /oraci[oó]n/i.test(h.text)));
  const fe = VS.searchEs(es, 'fe');
  assert.ok(fe.some(h => h.ref === 'Alma 32:21'));
  assert.ok(fe.every(h => /\bfe\b/i.test(h.text)), 'fe must match the whole word only');
  const frase = VS.searchEs(es, 'amor puro de cristo');
  assert.ok(frase.some(h => h.ref === 'Moroni 7:47'));
  assert.equal(VS.searchEs(es, 'zzzznotaword').length, 0);
  assert.equal(VS.searchEs(es, '   ').length, 0);
  const snip = VS.snippet(es.find(v => v.ref === 'Moroni 7:45').text, 'caridad', 60, 130, true);
  assert.match(snip, /caridad/i);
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
