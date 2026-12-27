import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
const tut = readFileSync(new URL('../tutorials.js', import.meta.url), 'utf8');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

function data() {
  const start = html.indexOf('const V10_DATA=');
  const end = html.indexOf('\nconst v10Safe=', start);
  assert.ok(start > 0 && end > start, 'V10_DATA must be present');
  return JSON.parse(html.slice(start + 'const V10_DATA='.length, end).replace(/;\s*$/, ''));
}

function spanishVoices() {
  const e = html.indexOf('const E={');
  const i = html.indexOf('"voices":', e);
  assert.ok(e > 0 && i > 0, 'the Spanish E.voices array must be present');
  let depth = 0, start = i + '"voices":'.length, end = -1;
  for (let k = start; k < html.length; k++) {
    const c = html[k];
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) { end = k + 1; break; } }
  }
  assert.ok(end > start, 'E.voices array must close');
  return JSON.parse(html.slice(start, end));
}

test('prophetic voices include Book of Mormon voices, women of scripture, and modern men and women', () => {
  const v = data().voices;
  assert.ok(v.length >= 25, 'expected at least 25 voices, got ' + v.length);
  const groups = { book: v.filter(x => x.g === 'book'), women: v.filter(x => x.g === 'women'), men: v.filter(x => x.g === 'men'), 'women-modern': v.filter(x => x.g === 'women-modern') };
  for (const [g, list] of Object.entries(groups)) assert.ok(list.length >= 4, g + ' needs at least 4 voices');
  assert.ok(groups.book.length >= 8, 'Book of Mormon voices expanded');
  for (const name of ['Lehi', 'King Benjamin', 'Abinadi', 'Captain Moroni', 'Helaman']) {
    assert.ok(groups.book.some(x => x.n === name), 'missing Book of Mormon voice: ' + name);
  }
  for (const name of ['Sariah', 'Abish', 'Mary, the mother of Jesus', 'The mothers of the stripling warriors']) {
    assert.ok(groups.women.some(x => x.n === name), 'missing woman of scripture: ' + name);
  }
  assert.ok(groups.men.length >= 8 && groups['women-modern'].length >= 7, 'modern men and women are both well represented');
  for (const x of v) {
    assert.ok(x.n && x.d && x.q && x.q.length > 15, 'every voice needs a name, a profile, and an interpretive question');
    if (x.g === 'men' || x.g === 'women-modern') {
      assert.ok(Array.isArray(x.l) && x.l.length >= 1, x.n + ' needs at least one talk link');
      for (const link of x.l) {
        assert.equal(link.length, 3, x.n + ' link needs title, source, and URL');
        assert.match(link[2], /^https:\/\/www\.churchofjesuschrist\.org\/study\//, x.n + ' link must use the official Church website');
      }
    } else {
      assert.ok(Array.isArray(x.r) && x.r.length === 3, x.n + ' needs three representative passages');
    }
  }
});

test('the Spanish voice cards match the English voices in order', () => {
  const en = data().voices;
  const es = spanishVoices();
  assert.equal(es.length, en.length, 'E.voices must have one entry per voice');
  es.forEach((row, i) => {
    assert.equal(row.length, 3, 'E.voices[' + i + '] needs name, profile, and question');
    assert.ok(row.every(s => typeof s === 'string' && s.trim().length > 2), 'E.voices[' + i + '] has an empty field');
    assert.ok(row[1].length > 30 && row[2].length > 15, 'E.voices[' + i + '] text is too short');
  });
  assert.equal(es[0][0], 'Nefi');
  assert.equal(es.find(r => r[0] === 'Abish') !== undefined, true);
  assert.equal(es.find(r => r[0] === 'Nefi') !== undefined, true);
});

test('the voices markup keeps the card order used by the Spanish layer', () => {
  const fn = html.slice(html.indexOf('function v10Voice(i){'), html.indexOf('\nfunction v10Motif('));
  assert.ok(fn.includes("'<p>'+v10Safe(v.d)+'</p>'"), 'profile paragraph comes first');
  assert.ok(fn.includes('v10Refs(v.r)'), 'scripture voices show passages');
  assert.ok(fn.includes('v10-voice-links') && fn.includes('v.q'), 'modern voices show links and the question');
  const init = html.slice(html.indexOf('const V10_VOICE_GROUPS='), html.indexOf("$('v10Motifs').innerHTML="));
  for (const label of ['Book of Mormon voices', 'Women of scripture', 'Modern prophetic voices — men', 'Modern prophetic voices — women']) {
    assert.ok(init.includes(label), 'group heading missing: ' + label);
  }
});

test('the research lab lists topics as examples and holds Zion and Imperfection as worked examples', () => {
  const a = main.indexOf('<section id="research"');
  const b = main.indexOf('</section>', a);
  const research = main.slice(a, b);
  assert.match(research, /<label for="v10ResearchTopic">Example topic<\/label>/);
  assert.ok(research.includes('The topics in the list below are examples, not the only topics.'), 'topics must be framed as examples');
  assert.ok(research.includes('Examples of what the research lab can do'), 'worked examples block is missing');
  assert.ok(research.indexOf('Examples of what the research lab can do') < research.indexOf('id="v10ZionStages"'), 'examples block comes before the Zion example');
  for (const id of ['v10ZionStages', 'v10ZionDetail', 'v10ZionJournal', 'v10ImperfectionChoices', 'v10ImperfectionDetail', 'v10ImperfectionJournal']) {
    assert.ok(research.includes('id="' + id + '"'), 'research must keep ' + id);
  }
  for (const id of ['research', 'v10ResearchTopic', 'v10Lens', 'v10ResearchOutput', 'v10CompareA', 'v10CompareB', 'v10CompareBtn', 'v10CompareOutput', 'v10Questions']) {
    const re = id === 'research' ? /<section id="research"/ : new RegExp('id="' + id + '"');
    assert.match(research, re, 'research must keep ' + id);
  }
});

test('Zion and Imperfection are no longer sections of their own', () => {
  assert.ok(!/<section id="zion"/.test(main), '#zion section must be removed');
  assert.ok(!/<section id="imperfection"/.test(main), '#imperfection section must be removed');
  assert.doesNotMatch(html, /\['zion','/);
  assert.doesNotMatch(html, /\['imperfection','/);
  assert.ok(!layout.includes("'zion','Zion & justice'") && !layout.includes("'imperfection','Imperfection'"));
  for (const id of ['zion', 'imperfection']) {
    assert.ok(!new RegExp('^    ' + id + ': \\{', 'm').test(tut), 'tutorial must not exist for ' + id);
  }
});
