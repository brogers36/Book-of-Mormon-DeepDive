import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const VS = require('../verse-search.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../layout-v24.css', import.meta.url), 'utf8');
const privacy = readFileSync(new URL('../privacy.html', import.meta.url), 'utf8');
const tutorials = readFileSync(new URL('../tutorials.js', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../layout-v24.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app-v19.js', import.meta.url), 'utf8');
const cfm = readFileSync(new URL('../come-follow-me.js', import.meta.url), 'utf8');
const locale = readFileSync(new URL('../locale-es-complete.js', import.meta.url), 'utf8');

test('search snippets drop stray footnote letters', () => {
  assert.equal(VS.stripFootnotes('which b charity is c love'), 'which charity is love');
  const sn = VS.snippet('And the Lord God hath given a commandment that all men should have a charity, which b charity is c love.', 'charity', 20, 80);
  assert.ok(!/\s[b-hj-z]\s/.test(sn), 'snippet must not contain a single footnote letter: ' + sn);
  assert.match(sn, /charity is love/);
  assert.equal(VS.stripFootnotes('I have charity for the a Jew and his a prayers'), 'I have charity for the Jew and his prayers');
  assert.equal(VS.stripFootnotes('hath a heard and this a love'), 'hath heard and this love');
  assert.equal(VS.stripFootnotes('And see that ye have a faith, hope, and charity'), 'And see that ye have faith, hope, and charity');
  assert.equal(VS.stripFootnotes('after ye have obtained a hope in Christ'), 'after ye have obtained a hope in Christ');
  assert.ok(VS.stripFootnotes('a record of a goodly family').startsWith('a record of a goodly family'), 'real article a stays');
});

test('section tutorials do not open on every tab change', () => {
  assert.ok(!/window\.tab\s*=\s*function/.test(tutorials), 'tab must not auto-open section tutorials');
  assert.match(tutorials, /if \(activeSection\(\) === 'home'\) autoShow\(\)/);
});

test('background menu closes after a pick and Home highlight follows the active section', () => {
  assert.match(layout, /applyBg\(b\.dataset\.ddBgPick,true\);closeBgMenu\(false\)/);
  assert.match(html, /body\.dd-home \.v12-nav #v12Home\{background:#23577d/);
  assert.match(css, /body\.dd22\.v11-light\.dd-home \.v12-nav #v12Home\{/);
  assert.match(css, /:not\(\[data-dd-bg=midnight\]\)\.dd-home \.v12-nav #v12Home\{/);
  assert.match(layout, /homeBtn\.setAttribute\('aria-current','page'\)/);
});

test('Escape leaves map full screen', () => {
  assert.match(app, /keydown[\s\S]{0,220}e\.key!=='Escape'/);
  assert.match(app, /atlas\.classList\.remove\('v19-fullscreen'\)/);
});

test('Home text size scales Home text, not only reading cards', () => {
  assert.match(css, /body\.dd22\[data-dd-text\] #home \.v12-landing h2\{font-size:/);
  assert.match(css, /body\.dd22\[data-dd-text\] #home \.v12-landing>p\{font-size:/);
  assert.match(css, /body\.dd22\[data-dd-text\] #home \.v12-choice strong\{font-size:/);
});

test('quiz prompts vary and typed references get reference-aware questions in both languages', () => {
  assert.match(html, /const QUIZ_PROMPTS=\[/);
  assert.match(html, /QUIZ_PROMPTS\[quizRound\+\+%QUIZ_PROMPTS\.length\]/);
  assert.match(html, /isRefStudy/);
  assert.match(html, /What happens in the chapters around/);
  assert.match(locale, /Which of these passages helps you explore/);
  assert.match(locale, /Pick the passage that belongs to the suggested starting points/);
  assert.match(locale, /What happens in the chapters around/);
  assert.match(locale, /Which principles or questions in/);
});

test('Spanish journal export uses a Spanish filename and modern voice titles are translated', () => {
  assert.match(html, /diario-bom-deepdive\.json/);
  assert.match(html, /bom-deepdive-journal\.json/);
  assert.match(html, /VT_TITLES=/);
  assert.match(html, /Revelación para la Iglesia, revelación para nuestra vida/);
  assert.match(html, /Charlas y escritos/);
});

test('come follow me labels courses by year and puts the selected week year first', () => {
  assert.match(cfm, /y\.year \+ ' · ' \+ y\.name\[k\]/);
  assert.match(cfm, /esc\(w\.year \+ ' · ' \+ w\.yearName\[k\]\)/);
  assert.match(cfm, /dd-cfm-yearnote/);
  assert.match(cfm, /a\.year === w\.year \? -1/);
});

test('Spanish short topic names open the study guides and PDF links are safe', () => {
  assert.match(html, /'caridad':'Charity and Love'/);
  assert.match(html, /'pobres':'Caring for the Poor'/);
  assert.match(html, /'gracia':'Grace and Atonement'/);
  assert.match(html, /book-of-mormon\.pdf#page=\$\{p\.p\}" target="_blank" rel="noopener"/);
});

test('the privacy page shows Spanish first when the app language is Spanish', () => {
  assert.match(privacy, /id="privacyEn"/);
  assert.match(privacy, /id="privacyEs"/);
  assert.match(privacy, /localStorage\.getItem\('deepdive-language'\) === 'es'/);
  assert.match(privacy, /main\.insertBefore\(es, en\)/);
  assert.match(privacy, /Volver a Book of Mormon DeepDive/);
});
