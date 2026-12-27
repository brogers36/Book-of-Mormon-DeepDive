import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const TopicWeb = createRequire(import.meta.url)('../topic-web.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function jsonAfter(marker) {
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, marker + ' not found in index.html');
  let i = start + marker.length;
  while (html[i] !== '{' && html[i] !== '[') i++;
  const open = html[i];
  const close = open === '{' ? '}' : ']';
  let depth = 0, inStr = false, escaped = false;
  for (let j = i; j < html.length; j++) {
    const c = html[j];
    if (inStr) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return JSON.parse(html.slice(i, j + 1));
    }
  }
  throw new Error('Unbalanced JSON for ' + marker);
}

const data = {
  topics: jsonAfter('const TOPICS='),
  guides: jsonAfter('const STUDY_GUIDES='),
  edges: jsonAfter('V9_EDGES='),
  chapters: jsonAfter('const CHAPTER_SUMMARIES='),
  pages: [
    { p: 1, t: 'And now, as I said unto you, that ye must pray always, and not faint.' },
    { p: 2, t: 'And charity suffereth long, and is kind, and envieth not.' }
  ]
};

const topicNames = Object.keys(data.topics);

test('a built-in topic returns curated connections with their reasons', () => {
  const web = TopicWeb.build('Caring for the Poor', data);
  assert.equal(web.kind, 'builtin');
  assert.equal(web.exact, 'Caring for the Poor');
  const first = web.matches[0];
  assert.equal(first.topic, 'Neglecting the Poor');
  assert.match(first.why, /command to share/);
  assert.deepEqual(web.matches.slice(0, 3).map(m => m.topic), ['Neglecting the Poor', 'Economic Equality', 'Covenants']);
  assert.ok(web.matches.every(m => m.topic !== 'Caring for the Poor'));
});

test('curated reasons switch to Spanish when the page is in Spanish', () => {
  const edges = data.edges.map((edge, i) => i === 0 ? [...edge, 'Razón en español'] : edge);
  const web = TopicWeb.build('Caring for the Poor', { ...data, edges }, { spanish: true });
  assert.equal(web.matches[0].why, 'Razón en español');
});

test('every built-in topic has at least one connection and no duplicates', () => {
  for (const topic of topicNames) {
    const web = TopicWeb.build(topic, data);
    assert.equal(web.kind, 'builtin', topic);
    assert.ok(web.matches.length >= 1, topic + ' has no connections');
    const seen = new Set(web.matches.map(m => m.topic));
    assert.equal(seen.size, web.matches.length, topic + ' has duplicate matches');
    assert.ok(web.matches.every(m => m.topic !== topic && m.why && m.score > 0), topic + ' has a bad match');
  }
});

test('a typed word builds a web from topic names and study guides', () => {
  const web = TopicWeb.build('grace', data);
  assert.equal(web.kind, 'custom');
  assert.equal(web.matches[0].topic, 'Grace and Atonement');
  assert.match(web.matches[0].why, /grace/i);
});

test('a typed word reaches topics that only share a theme or a curated link', () => {
  const web = TopicWeb.build('poor', data);
  const names = web.matches.map(m => m.topic);
  assert.ok(names.includes('Caring for the Poor'));
  assert.ok(names.includes('Neglecting the Poor'));
  assert.ok(names.includes('Economic Equality'));
});

test('a typed scripture reference connects to the topics that use it', () => {
  const parsed = TopicWeb.parseReference('Alma 32:21');
  assert.deepEqual({ book: parsed.book, chapter: parsed.chapter, verses: parsed.verses }, { book: 'Alma', chapter: 32, verses: '21' });
  const web = TopicWeb.build('Alma 32:21', data);
  assert.equal(web.kind, 'custom');
  assert.equal(web.matches[0].topic, 'Faith');
  assert.match(web.matches[0].why, /Alma 32:21/);
});

test('a typed chapter reference still finds its topic', () => {
  const web = TopicWeb.build('Alma 32', data);
  assert.equal(web.matches[0].topic, 'Faith');
});

test('the full text count is included for any typed term', () => {
  const web = TopicWeb.build('charity', data);
  assert.equal(web.fullText.count, 1);
  assert.deepEqual(web.fullText.first, [2]);
  assert.equal(TopicWeb.matchPages(data.pages, 'nothing here').count, 0);
});

test('a word found only in a passage summary still connects to its topic', () => {
  const web = TopicWeb.build('anxious', data);
  assert.equal(web.kind, 'custom');
  assert.ok(web.matches.length >= 1, 'anxious should connect to a topic');
  assert.ok(web.matches.some(m => /passage it studies/i.test(m.why)), 'reason should name the passage');
});

test('a related word form such as anxiety still connects', () => {
  const web = TopicWeb.build('anxiety', data);
  assert.equal(web.kind, 'custom');
  assert.ok(web.matches.length >= 1, 'anxiety should connect to a topic');
  assert.ok(web.matches.some(m => /related form/i.test(m.why)), 'reason should name the related form');
});

test('a connection reason gives its scripture reference when it has one', () => {
  assert.equal(TopicWeb.referenceFromText('Includes Alma 32:21.'), 'Alma 32:21');
  assert.equal(TopicWeb.referenceFromText('Reads the same passage context, Moroni 7.'), 'Moroni 7');
  assert.equal(TopicWeb.referenceFromText('A passage it studies (3 Nephi 13) discusses “anxious”.'), '3 Nephi 13');
  assert.equal(TopicWeb.referenceFromText('Mosíah 18 relaciona el convenio bautismal con llevar las cargas.'), 'Mosiah 18');
  assert.equal(TopicWeb.referenceFromText('Contains 2 references from Alma.'), null);
  assert.equal(TopicWeb.referenceFromText('Connected through “Charity and Love”: The community of 4 Nephi connects shared goods with the love of God.'), null);
  assert.equal(TopicWeb.referenceFromText('Its study guide mentions “grace”.'), null);
});

test('every match with a reference in its reason gets that reference', () => {
  const web = TopicWeb.build('Alma 32:21', data);
  assert.equal(web.matches[0].ref, 'Alma 32:21');
  const faith = TopicWeb.build('Faith', data);
  const withRef = faith.matches.filter(m => m.ref);
  assert.ok(withRef.length >= 1, 'Faith should have a connection with a reference');
  const withoutRef = faith.matches.filter(m => !m.ref);
  assert.ok(withoutRef.every(m => !/\b\d+:\d+|\b(Alma|Moroni|Mosiah|3 Nephi|1 Nephi) \d+\b/.test(m.why)));
});

test('the verse link goes to the Church site for the chapter and verse', () => {
  assert.equal(TopicWeb.verseUrl('Alma 32:21', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/32?lang=eng&id=p21#p21');
  assert.equal(TopicWeb.verseUrl('Moroni 7', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/moro/7?lang=eng');
  assert.equal(TopicWeb.verseUrl('3 Nephi 13', 'spa'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/13?lang=spa');
  assert.equal(TopicWeb.verseUrl('Unknown 1', 'eng'), '');
  assert.equal(TopicWeb.verseUrl('', 'eng'), '');
});

test('an unknown term gives an empty web instead of an error', () => {
  const web = TopicWeb.build('zzzzqqq', data);
  assert.equal(web.kind, 'custom');
  assert.deepEqual(web.matches, []);
  assert.equal(web.fullText.count, 0);
});

test('blank input returns null', () => {
  assert.equal(TopicWeb.build('   ', data), null);
});

test('the topic explorer builds any typed term from the connection web and the full text', () => {
  const start = html.indexOf('function study(q){');
  assert.notEqual(start, -1, 'study() not found in index.html');
  const end = html.indexOf('function overlap', start);
  const fn = html.slice(start, end);
  assert.match(fn, /TopicWeb\.build\(q,/);
  assert.match(fn, /VerseSearch\.search\(vi,q\)/);
  assert.doesNotMatch(fn, /This is a custom topic\. Search the full text/);
  const start2 = html.indexOf('function study(q){');
  assert.ok(start2 > 0);
});

test('the connection web keeps all matches and the pages offer a Show more button', () => {
  let most = 0;
  for (const q of topicNames.concat(['god', 'faith', 'jesus', 'prayer', 'grace', 'poor', 'charity', 'spirit', 'love', 'repentance', 'hope', 'light'])) {
    const web = TopicWeb.build(q, data);
    if (web.matches.length > most) most = web.matches.length;
  }
  assert.ok(most > 6, 'some query should return more than six connections, got ' + most);
  const tweb = readFileSync(new URL('../topic-web.js', import.meta.url), 'utf8');
  assert.match(tweb, /showAllTopics/);
  assert.ok(tweb.includes('v26MoreTopics'));
  assert.ok(tweb.includes('Show more topics'));
  assert.ok(html.includes('id="studyMoreTopics"'));
  assert.ok(html.includes('id="studyMoreVerses"'));
  assert.ok(html.includes('Show more topics'));
  assert.ok(html.includes('Show more verses'));
});
