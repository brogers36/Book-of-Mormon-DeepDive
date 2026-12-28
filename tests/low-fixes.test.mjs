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
  assert.equal(VS.stripFootnotes('And a Laman and Lemuel partook not'), 'And Laman and Lemuel partook not');
  assert.equal(VS.stripFootnotes('the name of the place a Shazer'), 'the name of the place Shazer');
  assert.equal(VS.stripFootnotes('I, a Mormon, do write the things'), 'I, Mormon, do write the things');
  assert.equal(VS.stripFootnotes('it behooveth the great a Creator'), 'it behooveth the great Creator');
  assert.equal(VS.stripFootnotes('A a Bible! A Bible!'), 'A Bible! A Bible!');
  assert.equal(VS.stripFootnotes('And the people did still remain in wickedness) a Amos died'), 'And the people did still remain in wickedness) Amos died');
  assert.equal(VS.stripFootnotes('they saw a Man descending out of heaven'), 'they saw a Man descending out of heaven');
  assert.equal(VS.stripFootnotes('out of the mouth of a Jew'), 'out of the mouth of a Jew');
  assert.equal(VS.stripFootnotes('Now ye know that a Moses was commanded'), 'Now ye know that a Moses was commanded');
  assert.equal(VS.stripFootnotes('Believe in a God; believe that he is'), 'Believe in God; believe that he is');
  assert.equal(VS.stripFootnotes('for there is a God'), 'for there is a God');
});

test('search snippets remove leftover a markers before verbs and after of', () => {
  assert.equal(VS.stripFootnotes('For should the mighty a miracles be wrought among other nations'), 'For should the mighty miracles be wrought among other nations');
  const sn = VS.snippet('For should the mighty a miracles be wrought among other nations they would repent.', 'miracles', 30, 50);
  assert.match(sn, /mighty miracles/);
  assert.equal(VS.stripFootnotes('from the beginning of a Christ'), 'from the beginning of Christ');
  assert.equal(VS.stripFootnotes('there should be a Christ'), 'there should be a Christ');
  assert.equal(VS.stripFootnotes('such a being as a Christ shall come'), 'such a being as a Christ shall come');
  assert.equal(VS.stripFootnotes('he shall be a born of Mary'), 'he shall be born of Mary');
  assert.equal(VS.stripFootnotes('that it is a not reasonable'), 'that it is not reasonable');
  assert.equal(VS.stripFootnotes('was a great a stumbling-block'), 'was a great stumbling-block');
  assert.equal(VS.stripFootnotes('with a steadfastness for the signs'), 'with steadfastness for the signs');
  assert.equal(VS.stripFootnotes('with a steadfastness in Christ'), 'with a steadfastness in Christ');
  assert.equal(VS.stripFootnotes('bringeth a meekness'), 'bringeth meekness');
  assert.equal(VS.stripFootnotes('brought to a lowliness of heart'), 'brought to a lowliness of heart');
  assert.equal(VS.stripFootnotes('time—a b senine of gold'), 'time—a senine of gold');
  assert.equal(VS.stripFootnotes('saying—a Repent ye'), 'saying—Repent ye');
  assert.equal(VS.stripFootnotes('with a consciousness of his guilt'), 'with a consciousness of his guilt');
  assert.equal(VS.stripFootnotes('make a mock of the great plan'), 'make a mock of the great plan');
});

test('footnote cleanup keeps real articles before rare nouns and names', () => {
  const cases = [
    ['how great a number had a testified of these things', 'how great a number had testified of these things'],
    ['accomplish so great a work', 'accomplish so great a work'],
    ['of so great a crime', 'of so great a crime'],
    ['was known so great a slaughter among all the people', 'was known so great a slaughter among all the people'],
    ['wrought so great a miracle among the Lamanites', 'wrought so great a miracle among the Lamanites'],
    ['having a knowledge of the creation', 'having a knowledge of the creation'],
    ['of hope, and a love of God and of all men', 'of hope, and a love of God and of all men'],
    ['and a repentance granted', 'and a repentance granted'],
    ['as a witness before him', 'as a witness before him'],
    ['in a wilderness and hated of our brethren', 'in a wilderness and hated of our brethren'],
    ['it was a b still voice of perfect mildness', 'it was a still voice of perfect mildness'],
    ['even as a dried reed', 'even as a dried reed'],
    ['made me a polished shaft', 'made me a polished shaft'],
    ['having a live coal in his hand', 'having a live coal in his hand'],
    ['a sign or a wonder from heaven', 'a sign or a wonder from heaven'],
    ['with a mount, and raised forts', 'with a mount, and raised forts'],
    ['I can answer a clear b conscience before God', 'I can answer a clear conscience before God'],
    ['when I made a feast unto my sons', 'when I made a feast unto my sons'],
    ['did not travel a direct course', 'did not travel a direct course'],
    ['behold, this is a sin which is unpardonable', 'behold, this is a sin which is unpardonable'],
    ['it had been a whisper', 'it had been a whisper'],
    ['gathered you as a hen', 'gathered you as a hen'],
    ['laid him upon a bed', 'laid him upon a bed'],
    ['the pains of a b damned soul', 'the pains of a damned soul'],
    ['with a determined resolution', 'with a determined resolution'],
    ['a wonderfully great army', 'a wonderfully great army'],
    ['a prophet of a holy God', 'a prophet of a holy God'],
    ['they might obtain a pass to their armies', 'they might obtain a pass to their armies'],
    ['give her a writing of divorcement', 'give her a writing of divorcement'],
    ['they took up a howling and a lamentation', 'they took up a howling and a lamentation'],
    ['shall do a work for the fruit', 'shall do a work for the fruit'],
    ['and then shall a cry go forth', 'and then shall a cry go forth'],
    ['the land; yea, a cry went forth', 'the land; yea, a cry went forth'],
    ['are not we a remnant of the seed', 'are not we a remnant of the seed'],
    ['neither hath he a shadow of turning', 'neither hath he a shadow of turning'],
    ['the foundation of a 50 city', 'the foundation of a 50 city'],
    ['in a wild and a hardened and a ferocious people', 'in a wild and a hardened and a ferocious people'],
    ['the a knowledge of the fulness', 'the knowledge of the fulness'],
    ['given me a knowledge by visions', 'given me knowledge by visions'],
    ['the a love of God', 'the love of God'],
    ['seeketh a repentance', 'seeketh repentance'],
    ['remember to a search them', 'remember to search them'],
    ['did a work all kinds of work', 'did work all kinds of work'],
    ['the a writing which was upon', 'the writing which was upon'],
    ['and a howling and weeping', 'and howling and weeping'],
    ['they shall a cry from the dust', 'they shall cry from the dust'],
    ['Yea, a cry unto him', 'Yea, cry unto him'],
    ['had become a hardened and impenitent', 'had become hardened and impenitent'],
    ['ye shall a clear away the branches', 'ye shall clear away the branches']
  ];
  for (const [input, expected] of cases) {
    assert.equal(VS.stripFootnotes(input), expected);
  }
});

test('section tutorials do not open on every tab change', () => {
  assert.ok(!/window\.tab\s*=\s*function/.test(tutorials), 'tab must not auto-open section tutorials');
  assert.match(tutorials, /if \(activeSection\(\) === 'home'\) autoShow\(\)/);
});

test('background menu closes after a pick and Home highlight follows the active section', () => {
  assert.match(layout, /applyBg\(b\.dataset\.ddBgPick,true\);closeBgMenu\(false\)/);
  assert.doesNotMatch(layout, /themeBtn\?\.click\(\).*applyBg/, 'picking a background color must stay in the light theme');
  assert.match(css, /@media\(max-width:680px\)[\s\S]*\.v12-nav #v12Home\{[^}]*min-height:44px/);
  assert.match(css, /@media\(max-width:680px\)[\s\S]*\.v12-nav-right>button:not\(#v12Language\)[^{]*\{[^}]*min-height:44px/);
  assert.match(css, /@media\(max-width:680px\)[\s\S]*\.dd-sections button\{[^}]*min-height:44px/);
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

test('clicks that add content below the screen bring that content into view', () => {
  assert.match(html, /window\.ddReveal&&window\.ddReveal\(document\.getElementById\('quizFeedback'\)\)/);
  assert.match(html, /const fn=document\.querySelector\('#notes \.verse'\);window\.ddReveal&&window\.ddReveal\(fn\)/);
  assert.match(html, /v9ShowRoute\(\);window\.ddReveal&&window\.ddReveal\(\$\('v9Route'\)\)/);
  assert.match(html, /function v10Reveal\(id,force\)/);
  assert.match(html, /v10Reveal\('v10VoiceDetail',true\)/);
  assert.match(html, /v10Reveal\('v10MotifDetail',true\)/);
  assert.match(layout, /window\.ddReveal=function\(el,force\)/);
  const savior = readFileSync(new URL('../savior-study.js', import.meta.url), 'utf8');
  assert.match(savior, /window\.ddReveal\(document\.getElementById\('ddSavRows'\)\)/);
  assert.match(savior, /window\.ddReveal\(document\.getElementById\('ddSavRows'\), true\)/);
  assert.match(html, /v10Reveal\('v10ZionDetail'\)/);
  assert.match(html, /v10Reveal\('v10ImperfectionDetail'\)/);
  assert.match(html, /v10Reveal\('v10ResearchOutput'\)/);
  assert.match(html, /v10Reveal\('v10CompareOutput'\)/);
  assert.match(html, /window\.ddReveal\(\$\('pathContent'\),true\)/);
  const cfm = readFileSync(new URL('../come-follow-me.js', import.meta.url), 'utf8');
  assert.match(cfm, /window\.ddReveal\(panel, true\)/);
});

test('the privacy page shows Spanish first when the app language is Spanish', () => {
  assert.match(privacy, /id="privacyEn"/);
  assert.match(privacy, /id="privacyEs"/);
  assert.match(privacy, /localStorage\.getItem\('deepdive-language'\) === 'es'/);
  assert.match(privacy, /main\.insertBefore\(es, en\)/);
  assert.match(privacy, /Volver a Book of Mormon DeepDive/);
});
