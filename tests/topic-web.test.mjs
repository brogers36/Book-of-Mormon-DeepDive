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

test('Spanish topic names and words build Spanish connection webs', () => {
  const oracion = TopicWeb.build('oración', data, { spanish: true });
  assert.equal(oracion.kind, 'builtin');
  assert.equal(oracion.exact, 'Prayer');
  assert.ok(oracion.matches.length >= 1, 'oración should return connections');
  assert.equal(TopicWeb.build('oracion', data, { spanish: true }).exact, 'Prayer');
  assert.equal(TopicWeb.build('fe', data, { spanish: true }).exact, 'Faith');
  assert.equal(TopicWeb.build('oración', data).kind, 'custom', 'Spanish aliases are only used in Spanish mode');

  const gracia = TopicWeb.build('gracia', data, { spanish: true });
  assert.equal(gracia.kind, 'builtin');
  assert.equal(gracia.exact, 'Grace and Atonement');
  assert.ok(gracia.matches.length >= 1, 'gracia should return connections');
  assert.equal(TopicWeb.build('gracia', data).kind, 'custom', 'the Spanish alias gracia is only used in Spanish mode');

  const caridad = TopicWeb.build('caridad', data, { spanish: true });
  assert.equal(caridad.kind, 'builtin');
  assert.equal(caridad.exact, 'Charity and Love');
  assert.ok(caridad.matches.length >= 1, 'caridad should return connections');
  assert.equal(TopicWeb.build('caridad', data).kind, 'custom', 'the Spanish alias caridad is only used in Spanish mode');

  const pobres = TopicWeb.build('pobres', data, { spanish: true });
  assert.equal(pobres.kind, 'builtin');
  assert.equal(pobres.exact, 'Caring for the Poor');
  assert.ok(pobres.matches.length >= 1, 'pobres should return connections');
  for (const key of ['pobre', 'los pobres']) {
    const web = TopicWeb.build(key, data, { spanish: true });
    assert.equal(web.kind, 'builtin', key + ' should open a built-in topic');
    assert.equal(web.exact, 'Caring for the Poor');
  }
  assert.equal(TopicWeb.build('pobres', data).kind, 'custom', 'the Spanish alias pobres is only used in Spanish mode');

  const servicio = TopicWeb.build('servicio', data, { spanish: true });
  assert.equal(servicio.kind, 'custom');
  const through = servicio.matches.find(m => m.why.startsWith('Conectado por «'));
  assert.ok(through, 'expected a Spanish connected-through reason');
  assert.match(through.why, /«Liderazgo»/, 'Spanish topic names should appear inside the reason');
});

test('Spanish map reasons quote Spanish words, not English topic words', () => {
  const web = TopicWeb.build('Faith', data, { spanish: true });
  assert.ok(web.matches.length >= 1);
  assert.ok(web.matches.some(m => /«fe»/.test(m.why)), 'a shared word reason should say «fe»');
  const english = /«(?:faith|grace|charity|love|prayer|revelation|covenants|repentance|forgiveness|agency|justice|mercy|baptism|resurrection|family|leadership|pride|humility|war|peace|book|mormon|women|identity|divine|potential|spiritual|language|idiolects|beauty|imperfection|caring|neglecting|racism|prejudice|economic|equality|jesus|christ|holy|ghost|atonement)»/i;
  assert.ok(web.matches.every(m => !english.test(m.why)), 'no English topic word in Spanish reasons: ' + web.matches.map(m => m.why).join(' | '));
});

test('the map topic dropdown follows the web and clears for custom terms', () => {
  const tweb = readFileSync(new URL('../topic-web.js', import.meta.url), 'utf8');
  assert.match(tweb, /else if \(web\.exact\) select\.value = web\.exact/);
  assert.match(tweb, /select\.selectedIndex = -1/);
});

test('the map history has Back and Next and brings the details into view after a click', () => {
  const tweb = readFileSync(new URL('../topic-web.js', import.meta.url), 'utf8');
  assert.match(tweb, /forwardStack/);
  assert.match(tweb, /id="v26Next"/);
  assert.match(tweb, /forwardStack\.push\(currentFocus\)/);
  assert.match(tweb, /historyStack\.push\(currentFocus\)/);
  assert.match(tweb, /jump\.id = 'v26Details'/);
  assert.match(tweb, /window\.ddReveal\(d, true\)/);
  assert.match(tweb, /render\(node\.getAttribute\('data-star-topic'\), 'push', true\)/);
  const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
  assert.match(layout, /window\.ddReveal\s*=/);
});

test('Spanish study guide words and full-text queries are used in Spanish mode', () => {
  const esData = { ...data, guidesEs: { Revelation: ['La revelación incluye ayuno y oración.'] }, pages: [{ p: 9, t: 'And charity suffereth long.' }] };
  const ayuno = TopicWeb.build('ayuno', esData, { spanish: true });
  assert.equal(ayuno.kind, 'custom');
  assert.ok(ayuno.matches.some(m => m.topic === 'Revelation' && /guía de estudio/i.test(m.why)), 'ayuno should match the Spanish guide for Revelation');
  const charity = TopicWeb.build('caridad', esData, { spanish: true, fullTextQuery: 'charity' });
  assert.equal(charity.fullText.count, 1);
  assert.deepEqual(charity.fullText.first, [9]);
});

test('the page maps Spanish topic names and explains translated searches', () => {
  assert.match(html, /function exactTopicKey\(q,spanish\)/);
  assert.match(html, /VerseSearch\.translateQuery\(q\)/);
  assert.match(html, /El texto completo está en inglés/);
  assert.match(html, /dd-search-bridge/);
  assert.ok(html.includes("'Topic challenge':'Prueba de conocimiento'"));
  assert.ok(!html.includes("'Topic challenge':'Desafío de temas'"));
  assert.ok(!html.includes('"Topic challenge":"Desafío de temas"'));
  const app = readFileSync(new URL('../app-v19.js', import.meta.url), 'utf8');
  assert.ok(!app.includes("'Topic challenge':'Desafío de temas'"));
  assert.match(app, /pendingStar/);
  assert.match(app, /fold\('explore','Next: questions for deeper study','Siguiente: preguntas para profundizar',\['questions'\]\)/);
});

test('the topic explorer builds any typed term from the connection web and the full text', () => {
  const start = html.indexOf('function study(q){');
  assert.notEqual(start, -1, 'study() not found in index.html');
  const end = html.indexOf('function overlap', start);
  const fn = html.slice(start, end);
  assert.match(fn, /TopicWeb\.build\(q,/);
  assert.match(fn, /VerseSearch\.translateQuery\(q\)/);
  assert.match(fn, /VerseSearch\.search\(vi,lookupQ\)/);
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

const BOM_BOOKS = ['1 Nephi', '2 Nephi', '3 Nephi', '4 Nephi', 'Words of Mormon', 'Jacob', 'Enos', 'Jarom', 'Omni', 'Mosiah', 'Alma', 'Helaman', 'Mormon', 'Ether', 'Moroni'];
const PGP_BOOKS = ['Moses', 'Abraham', 'Joseph Smith—Matthew', 'Joseph Smith—History', 'Articles of Faith'];
function workOf(ref) {
  const m = ref.match(/^(.+?)\s+\d+/);
  assert.ok(m, 'unreadable reference ' + ref);
  const book = m[1];
  if (BOM_BOOKS.includes(book)) return 'Book of Mormon';
  if (book === 'D&C') return 'Doctrine and Covenants';
  if (PGP_BOOKS.includes(book)) return 'Pearl of Great Price';
  return 'Bible';
}

test('every study topic has connections from all four standard works', () => {
  const works = ['Bible', 'Book of Mormon', 'Doctrine and Covenants', 'Pearl of Great Price'];
  for (const topic of topicNames) {
    const set = new Set(data.topics[topic].map(workOf));
    for (const work of works) assert.ok(set.has(work), topic + ' has no reference from ' + work);
    for (const ref of data.topics[topic]) assert.ok(TopicWeb.parseReference(ref), topic + ' has an unreadable reference: ' + ref);
  }
});

test('references from the Bible, Doctrine and Covenants, and Pearl of Great Price are parsed', () => {
  const cases = [
    ['John 3:16', 'John', 3, '16'],
    ['1 Corinthians 13:4-7', '1 Corinthians', 13, '4-7'],
    ['D&C 19:16-19', 'D&C', 19, '16-19'],
    ['Doctrine and Covenants 64:9-11', 'D&C', 64, '9-11'],
    ['DyC 19:16-19', 'D&C', 19, '16-19'],
    ['Moses 4:2', 'Moses', 4, '2'],
    ['Abraham 3:22-23', 'Abraham', 3, '22-23'],
    ['Joseph Smith—History 1:14-17', 'Joseph Smith—History', 1, '14-17'],
    ['Articles of Faith 1:4', 'Articles of Faith', 1, '4'],
    ['Artículos de Fe 1:4', 'Articles of Faith', 1, '4'],
    ['Juan 3:16', 'John', 3, '16'],
    ['Salmos 82:6', 'Psalm', 82, '6']
  ];
  for (const [input, book, chapter, verses] of cases) {
    const ref = TopicWeb.parseReference(input);
    assert.ok(ref, input + ' should parse');
    assert.deepEqual({ book: ref.book, chapter: ref.chapter, verses: ref.verses }, { book, chapter, verses }, input);
  }
});

test('verse links open the Church site for every standard work', () => {
  assert.equal(TopicWeb.verseUrl('John 3:16', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/nt/john/3?lang=eng&id=p16#p16');
  assert.equal(TopicWeb.verseUrl('Genesis 17:7', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/ot/gen/17?lang=eng&id=p7#p7');
  assert.equal(TopicWeb.verseUrl('D&C 19:16-19', 'spa'), 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/19?lang=spa&id=p16#p16');
  assert.equal(TopicWeb.verseUrl('Moses 4:2', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/pgp/moses/4?lang=eng&id=p2#p2');
  assert.equal(TopicWeb.verseUrl('Articles of Faith 1:4', 'eng'), 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p4#p4');
});

test('typed references from every standard work connect to their topics', () => {
  const cases = [
    ['John 3:16', 'Jesus Christ'],
    ['D&C 64:9-11', 'Forgiveness'],
    ['Moses 4:2', 'Jesus Christ'],
    ['Articles of Faith 1:4', 'Faith'],
    ['Joseph Smith—History 1:14-17', 'Prayer'],
    ['Psalm 82:6', 'Identity and Divine Potential']
  ];
  for (const [q, topic] of cases) {
    const web = TopicWeb.build(q, data);
    const hit = web.matches.find(m => m.topic === topic);
    assert.ok(hit, q + ' should connect to ' + topic);
    assert.ok(hit.ref, q + ' should give a reference to open');
  }
});

test('Spanish references are understood and labelled in Spanish', () => {
  const web = TopicWeb.build('Juan 3:16', data, { spanish: true });
  assert.ok(web.matches.some(m => m.topic === 'Jesus Christ' && m.why === 'Incluye Juan 3:16.' && m.ref === 'John 3:16'));
  const dc = TopicWeb.build('DyC 19:16-19', data, { spanish: true });
  assert.ok(dc.matches.some(m => m.topic === 'Grace and Atonement' && m.why === 'Incluye DyC 19:16-19.'));
});

test('reference reasons in other standard works and Spanish are recognised', () => {
  assert.equal(TopicWeb.referenceFromText('Includes John 3:16.'), 'John 3:16');
  assert.equal(TopicWeb.referenceFromText('Incluye Juan 3:16.'), 'John 3:16');
  assert.equal(TopicWeb.referenceFromText('Includes D&C 64:9-11.'), 'D&C 64:9-11');
  assert.equal(TopicWeb.referenceFromText('Incluye DyC 19:16-19.'), 'D&C 19:16-19');
  assert.equal(TopicWeb.referenceFromText('Includes Moses 4:2.'), 'Moses 4:2');
  assert.equal(TopicWeb.referenceFromText('Incluye Artículos de Fe 1:3.'), 'Articles of Faith 1:3');
  assert.equal(TopicWeb.referenceFromText('Includes Joseph Smith—History 1:14-17.'), 'Joseph Smith—History 1:14-17');
  assert.equal(TopicWeb.referenceFromText('Includes 1 John 3:17-18.'), '1 John 3:17-18');
  assert.equal(TopicWeb.referenceFromText('Contains 2 references from John.'), null);
});

test('the page builds links for every standard work and reads the current language', () => {
  const bStart = html.indexOf('BOOKS={') + 'BOOKS='.length;
  const bEnd = html.indexOf(',DATA=', bStart);
  const books = JSON.parse(html.slice(bStart, bEnd));
  for (const key of ['Alma', 'John', '1 Corinthians', 'Psalm', 'D&C', 'Moses', 'Joseph Smith—History', 'Articles of Faith']) assert.ok(books[key], 'missing URL path for ' + key);
  const uStart = html.indexOf('function url(ref){');
  const uEnd = html.indexOf('}const VERSE_SUMMARIES=', uStart);
  const makeUrl = lang => new Function('BOOKS', 'localStorage', html.slice(uStart, uEnd + 1) + '; return url;')(books, { getItem: () => lang });
  assert.equal(makeUrl(null)('John 3:16'), 'https://www.churchofjesuschrist.org/study/scriptures/nt/john/3?lang=eng&id=p16#p16');
  assert.equal(makeUrl('es')('D&C 19:16-19'), 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/19?lang=spa&id=p16#p16');
  assert.equal(makeUrl(null)('Moses 4:2'), 'https://www.churchofjesuschrist.org/study/scriptures/pgp/moses/4?lang=eng&id=p2#p2');
  assert.equal(makeUrl(null)('Alma 32:21'), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/32?lang=eng&id=p21#p21');
});

test('Spanish names the quiz Prueba de conocimiento and the search copy names the built-in PDF', () => {
  const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
  const locale = readFileSync(new URL('../locale-es-complete.js', import.meta.url), 'utf8');
  const tutorials = readFileSync(new URL('../tutorials.js', import.meta.url), 'utf8');
  assert.ok(layout.includes("['quiz','Quiz','Prueba de conocimiento']"));
  assert.ok(locale.includes('"Quiz": "Prueba de conocimiento"'));
  assert.ok(locale.includes('"Scripture quiz": "Prueba de conocimiento"'));
  assert.ok(tutorials.includes('la prueba de conocimiento'));
  for (const [name, text] of [['index.html', html], ['layout-v24.js', layout], ['locale-es-complete.js', locale], ['tutorials.js', tutorials]]) {
    assert.ok(!/cuestionario/i.test(text), name + ' still says cuestionario');
  }
  assert.ok(!/uploaded edition/i.test(html));
  assert.ok(!/uploaded 2013/i.test(html) && !/uploaded 2013/i.test(locale));
  assert.ok(html.includes('comes with the app (2013 English edition)'));
  assert.ok(locale.includes('incluida en la aplicación'));
});
