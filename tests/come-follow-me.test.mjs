import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const root = new URL('..', import.meta.url);
const CFM = createRequire(import.meta.url)('../come-follow-me.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const TOPICS = JSON.parse(html.match(/const TOPICS=(\{.*?\}),BOOKS=/)[1]);

test('Come Follow Me covers the 2026 and 2027 courses with 52 weeks each', () => {
  assert.deepEqual(CFM.years.map(y => y.year), [2026, 2027]);
  assert.equal(CFM.weeks.length, 104);
  for (const year of [2026, 2027]) {
    const ws = CFM.weeks.filter(w => w.year === year);
    assert.deepEqual(ws.map(w => w.n).sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i + 1), year + ' must list weeks 1 to 52');
  }
  const seen = new Set();
  for (const w of CFM.weeks) {
    assert.match(w.id, /^\d{4}-\d{2}$/);
    assert.ok(!seen.has(w.id), 'duplicate week ' + w.id);
    seen.add(w.id);
    assert.match(w.start, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(w.end, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(w.start < w.end, w.id + ' start must come before end');
    for (let k = 0; k < 2; k++) {
      assert.ok(w.dates[k].length > 5, w.id + ' needs dates in both languages');
      assert.ok(w.title[k].length > 3, w.id + ' needs a title in both languages');
      assert.ok(w.reading[k].length > 3, w.id + ' needs a reading in both languages');
    }
    assert.ok(w.topics.length >= 2, w.id + ' needs at least two topics');
    assert.ok(w.terms.length >= 2, w.id + ' needs at least two search words');
    for (const t of w.topics) assert.ok(TOPICS[t], w.id + ' uses unknown topic ' + t);
    assert.ok(w.topics.every(t => CFM.topicEs[t]), w.id + ' topic needs a Spanish name: ' + w.topics.join(', '));
  }
});

test('the current week follows the calendar and links to the official lesson', () => {
  assert.equal(CFM.currentWeek('2026-12-27').id, '2026-52');
  assert.equal(CFM.currentWeek('2026-12-28').id, '2027-01');
  assert.equal(CFM.currentWeek('2027-03-25').id, '2027-14', 'Easter week comes before week 13 by date');
  assert.equal(CFM.currentWeek('2027-04-01').id, '2027-13');
  assert.equal(CFM.nearestWeek('2030-01-01').id, '2027-52', 'after the list ends, use the last week');
  assert.equal(CFM.lessonUrl(CFM.currentWeek('2026-12-27'), 'en'), 'https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-old-testament-2026/52?lang=eng');
  assert.equal(CFM.lessonUrl(CFM.currentWeek('2026-12-28'), 'es'), 'https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-new-testament-2027/01?lang=spa');
  assert.match(CFM.allResourcesUrl('en'), /churchofjesuschrist\.org\/study\/come-follow-me\?lang=eng$/);
});

test('the section, tutorial accent, and offline file are wired in', () => {
  assert.match(html, /<section id="cfm" class="hidden"><div class="panel" id="cfmPanel"><\/div><\/section>/);
  assert.match(html, /<script src="\.\/come-follow-me\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /discover:\[\['cfm','✝'\]/);
  assert.match(sw, /'\.\/come-follow-me\.js'/);
  const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
  assert.match(css, /body\.dd22\[data-dd-section=cfm\]\{--dd-acc:#[0-9a-f]{6}/);
  assert.match(css, /body\.dd22\.v11-light\[data-dd-section=cfm\]\{--dd-acc:#[0-9a-f]{6}/);
});
