import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const D = require('../daily-drop.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../daily-drop.js', import.meta.url), 'utf8');

test('the daily drop has quick lessons, facts, scriptures and invitations in English and Spanish', () => {
  assert.ok(D.ITEMS.length >= 28, 'expected at least 28 daily items, got ' + D.ITEMS.length);
  const types = new Set(D.ITEMS.map(x => x.type));
  for (const t of ['lesson', 'fact', 'scripture', 'invitation']) {
    assert.ok(types.has(t), 'missing daily item type: ' + t);
    assert.ok(D.TYPES[t] && D.TYPES[t][0] && D.TYPES[t][1], 'type needs labels in EN and ES: ' + t);
    assert.ok(D.ITEMS.filter(x => x.type === t).length >= 4, 'type needs at least 4 items: ' + t);
  }
  for (const x of D.ITEMS) {
    assert.ok(D.TYPES[x.type], 'unknown type: ' + x.type);
    assert.ok(Array.isArray(x.title) && x.title.length === 2 && x.title[0] && x.title[1], 'title needs EN and ES');
    assert.ok(Array.isArray(x.body) && x.body.length === 2 && x.body[0] && x.body[1], 'body needs EN and ES');
    assert.ok(x.title[0].length > 5 && x.title[1].length > 5);
    assert.ok(x.body[0].length > 30 && x.body[1].length > 30);
    assert.notEqual(x.title[0], x.title[1], 'title must be translated');
    assert.notEqual(x.body[0], x.body[1], 'body must be translated');
  }
  const refs = D.ITEMS.filter(x => x.ref);
  assert.ok(refs.length >= 10, 'several items should link to a scripture');
  assert.ok(refs.some(x => x.type === 'scripture'));
});

test('pick returns the same item on the same day and moves to the next item the next day', () => {
  const a = D.pick(new Date(2026, 11, 27, 8, 0));
  const b = D.pick(new Date(2026, 11, 27, 23, 30));
  assert.equal(a.index, b.index);
  assert.equal(a.item, b.item);
  const c = D.pick(new Date(2026, 11, 28, 8, 0));
  assert.equal(c.index, (a.index + 1) % D.ITEMS.length);
  assert.equal(D.dateKey(new Date(2026, 0, 5, 12)), '2026-01-05');
  const seen = new Set();
  for (let i = 0; i < D.ITEMS.length; i++) seen.add(D.pick(new Date(2026, 0, 1 + i)).index);
  assert.equal(seen.size, D.ITEMS.length, 'one full cycle visits every item');
});

test('scripture links point to the official Church site in the right language', () => {
  assert.equal(D.linkFor({ ref: 'Alma 32:28' }, false), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/32?lang=eng&id=p28#p28');
  assert.equal(D.linkFor({ ref: 'Doctrine and Covenants 8:2' }, true), 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/8?lang=spa&id=p2#p2');
  assert.equal(D.linkFor({ ref: '3 Nephi 18:19-20' }, false), 'https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/18?lang=eng&id=p19-p20#p19');
  assert.equal(D.linkFor({}, false), '');
  for (const x of D.ITEMS.filter(x => x.ref)) {
    assert.match(D.linkFor(x, false), /^https:\/\/www\.churchofjesuschrist\.org\/study\/scriptures\//);
  }
});

test('the daily pop-up is loaded, cached, styled and shown once per day on Home', () => {
  assert.match(html, /<script src="\.\/daily-drop\.js\?v=\d+" defer><\/script>/);
  assert.ok(sw.includes("'./daily-drop.js'"), 'daily-drop.js must be in the service worker CORE list');
  assert.ok(css.includes('.dd-daily-open') && css.includes('.dd-daily-card') && css.includes('.dd-daily-body'));
  assert.ok(js.includes("id = 'ddDailyOpen'"));
  assert.ok(js.includes("id = 'ddDaily'"));
  assert.ok(js.includes('deepdive-daily-seen'));
  assert.ok(js.includes("setAttribute('role', 'dialog')"));
  assert.ok(js.includes('main>section:not(.hidden)'));
  assert.ok(js.includes('dd27-overlay:not(.hidden)'));
  assert.ok(js.includes("v12Language"));
});
