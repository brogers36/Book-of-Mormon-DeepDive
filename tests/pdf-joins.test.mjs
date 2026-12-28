import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
const byRef = Object.fromEntries(verses.map(v => [v.ref, v]));
const cleaned = ref => VS.stripFootnotes(byRef[ref].text);

test('embedded PDF page data stays intact after repair', () => {
  assert.equal(pages.length, 535);
  assert.equal(verses.length, 6604);
  for (const p of pages) assert.equal(typeof p.t, 'string');
  assert.ok(!pages.some(p => /\u00ad/.test(p.t)), 'soft hyphens are removed from the page text');
});

test('joined words in the PDF text are split with spaces', () => {
  const expected = {
    '1 Nephi 3:14': 'which Laban had done, unto us. And we began',
    '1 Nephi 5:5': 'bring them down again unto us in the wilderness',
    '1 Nephi 13:24': 'proceeded forth from the mouth of a Jew',
    '1 Nephi 15:16': 'being a natural branch of the olive tree',
    '1 Nephi 18:4': 'And it came to pass that after I had finished the ship',
    '2 Nephi 2:13': 'And if there be no righteousness',
    '2 Nephi 12:19': 'the glory of his majesty',
    'Jacob 5:42': 'Behold, I knew that all the fruit of the vineyard',
    'Mosiah 2:27': 'had served you, walking with a clear conscience',
    'Helaman 9:2': 'of a surety whether this man be a prophet',
    '3 Nephi 5:15': 'Yea, a small record of that which',
    '3 Nephi 12:4': 'And again, blessed are all they that mourn',
    '3 Nephi 18:7': 'that ye do always remember me. And if ye',
    'Mormon 2:11': 'to be a mourning and a lamentation',
    'Mormon 8:12': 'And whoso receiveth this record',
    'Ether 12:36': 'I prayed unto the Lord that he would give unto the Gentiles',
    'Ether 13:6': 'And that a New Jerusalem should'
  };
  for (const [ref, text] of Object.entries(expected)) {
    assert.ok(cleaned(ref).includes(text), ref + ' should read: ' + text + ' | got: ' + cleaned(ref).slice(0, 180));
  }
});

test('soft-hyphen and line-break word splits are joined', () => {
  assert.ok(cleaned('1 Nephi 3:22').includes('the land of our inheritance'));
  assert.ok(cleaned('1 Nephi 7:9').includes('ye have not hearkened unto the word of the Lord'));
  assert.ok(cleaned('1 Nephi 15:33').includes('have been filthiness'));
  assert.ok(cleaned('1 Nephi 19:9').includes('he suffereth it'));
  assert.ok(cleaned('2 Nephi 20:6').includes('hypocritical nation'));
  assert.ok(cleaned('Alma 4:5').includes('to the church of God and were baptized'));
  assert.ok(cleaned('Alma 17:34').includes('they did as Ammon commanded them, and he went forth'));
});

test('no run-together words remain in verse or page text', () => {
  const joined = [
    'downagainuntousinthewilderness',
    'proceededforthfromthemouthofa',
    'walkingwithaclear',
    'suretywhetherthismanbeaprophet',
    'smallrecordofthatwhich',
    'NewJerusalemshould',
    'Labanhaddone',
    'untotheLordthathewouldgiveunto',
    'andallthehouseofIshmaelhadcome',
    'theydidarmthemselveswithswords',
    'churchofGodandwerebaptized',
    'yedoalwaysrememberme',
    'whichtheycalledthemount',
    'AndthelightofIsraelshallbefor'
  ];
  for (const tok of joined) {
    assert.ok(!verses.some(v => v.text.includes(tok)), 'joined token remains in verses: ' + tok);
    assert.ok(!pages.some(p => p.t.includes(tok)), 'joined token remains in pages: ' + tok);
  }
  assert.ok(pages.find(p => p.p === 47).t.includes('proceeded forth from the mouth of a Jew'));
  assert.ok(pages.find(p => p.p === 439).t.includes('Yea, a a small record of that which'));
});

test('verse text that continued on a chapter-start page is now in the right verse', () => {
  assert.ok(cleaned('2 Nephi 16:1').startsWith('In the year that king Uzziah died'));
  assert.ok(cleaned('2 Nephi 32:1').includes('And now, behold, my beloved brethren, I suppose that ye ponder'));
  assert.ok(cleaned('Moroni 8:1').includes('An epistle of my father Mormon'));
  assert.ok(cleaned('1 Nephi 7:22').includes('come down unto the tent of our father'));
  assert.ok(cleaned('1 Nephi 8:1').includes('we had gathered together all manner of seeds'));
  assert.ok(cleaned('3 Nephi 9:1').includes('there was a voice heard among all the inhabitants of the earth'));
  assert.ok(cleaned('Helaman 5:1').includes('behold, Nephi delivered up the judgment-seat'));
  assert.ok(cleaned('Mosiah 29:1').includes('Now when Mosiah had done this he sent out throughout all the land'));
});

test('verses cut at footnote-like names and leftover a markers read cleanly', () => {
  assert.ok(cleaned('Mosiah 6:3').includes('consecrated his son Mosiah to be a ruler and a king'));
  assert.ok(cleaned('Mosiah 17:2').includes('whose name was Alma, he also being a descendant of Nephi'));
  assert.ok(cleaned('Ether 1:6').includes('record was Ether, and he was a descendant of Coriantor'));
  assert.ok(cleaned('Ether 12:2').includes('Ether was a prophet of the Lord'));
  assert.ok(cleaned('Alma 51:5').includes('were called king men'));
  assert.ok(cleaned('3 Nephi 7:2').includes('they did separate one from another'));
  assert.ok(cleaned('Mosiah 26:4').includes('they were a separate people'));
});
