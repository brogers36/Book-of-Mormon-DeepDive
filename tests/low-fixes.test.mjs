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
  assert.equal(VS.stripFootnotes('Now ye know that a Moses was commanded'), 'Now ye know that Moses was commanded');
  assert.equal(VS.stripFootnotes('will raise up a Moses; and I'), 'will raise up a Moses; and I');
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

test('leftover a footnote markers are removed from the PDF text layer', () => {
  const cases = [
    ['the record which I make is a true; and I make it', 'the record which I make is true; and I make it'],
    ['these records are a true. And behold, also', 'these records are true. And behold, also'],
    ['there is a true and living God', 'there is a true and living God'],
    ['that he was a obedient unto the word', 'that he was obedient unto the word'],
    ['those people were a angry with me', 'those people were angry with me'],
    ['shall be brought into a bondage and they', 'shall be brought into bondage and they'],
    ['the people in a power and great glory', 'the people in power and great glory'],
    ['were gone into a captivity because they', 'were gone into captivity because they'],
    ['And I also saw a gold and silver', 'And I also saw gold and silver'],
    ['I will be a merciful unto the Gentiles', 'I will be merciful unto the Gentiles'],
    ['it shall be a well with them', 'it shall be well with them'],
    ['not spoken in a secret; from the', 'not spoken in secret; from the'],
    ['for the special a purpose that there', 'for the special purpose that there'],
    ['be brought into a judgment.', 'be brought into judgment.'],
    ['the Holy Ghost giveth a authority that I', 'the Holy Ghost giveth authority that I'],
    ['tree which is a precious above all', 'tree which is precious above all'],
    ['the people who were a sick and who', 'the people who were sick and who'],
    ['many plain and a precious things', 'many plain and precious things'],
    ['back by that a abominable church', 'back by that abominable church'],
    ['its numbers were a few because of', 'its numbers were few because of'],
    ['yea even that a awful hell of', 'yea even that awful hell of'],
    ['did speak many a hard words unto', 'did speak many hard words unto'],
    ['I had spoken a hard things against', 'I had spoken hard things against'],
    ['let us be a faithful in keeping', 'let us be faithful in keeping'],
    ['let us be a strong like unto', 'let us be strong like unto'],
    ['with his own a sword.', 'with his own sword.'],
    ['having received much a strength of', 'having received much strength of'],
    ['we did take a seed of every kind', 'we did take seed of every kind'],
    ['made of fine a steel and after', 'made of fine steel and after'],
    ['did travel and a wade through', 'did travel and wade through'],
    ['wherewith to a blow the fire', 'wherewith to blow the fire'],
    ['ye are a swift to do', 'ye are swift to do'],
    ['Behold I am a full of the spirit', 'Behold I am full of the spirit'],
    ['always abounding in a good works', 'always abounding in good works'],
    ['whatsoever is a good cometh', 'whatsoever is good cometh'],
    ['it were a better that he should', 'it were better that he should'],
    ['O be a wise what can I', 'O be wise what can I'],
    ['walked in open a rebellion against God', 'walked in open rebellion against God'],
    ['stained with a blood and all', 'stained with blood and all'],
    ['have a familiar spirits and', 'have familiar spirits and'],
    ['went forth from a city to city', 'went forth from city to city'],
    ['yea, he was appointed chief judge and a governor over the people', 'yea, he was appointed chief judge and governor over the people'],
    ['to be chief judge and a governor over the people', 'to be chief judge and a governor over the people'],
    ['therefore, they are a just and true', 'therefore, they are just and true'],
    ['he was a just man', 'he was a just man'],
    ['A choice a seer will I raise up', 'A choice seer will I raise up'],
    ['But a seer will I raise up', 'But a seer will I raise up'],
    ['Behold, I am a guilty, and these', 'Behold, I am guilty, and these'],
    ['church in that a land, that king', 'church in that land, that king'],
    ['and also a Jew, and all ye', 'and also Jew, and all ye'],
    ['out of the mouth of a Jew', 'out of the mouth of a Jew'],
    ['Is God that a Great Spirit that', 'Is God that Great Spirit that'],
    ['there was a Great Spirit', 'there was a Great Spirit'],
    ['concerning faith—a faith is not to have', 'concerning faith—faith is not to have'],
    ['so according to his time—a senine of gold', 'so according to his time—a senine of gold'],
    ['they were a few because of', 'they were few because of'],
    ['a few words', 'a few words'],
    ['he was a man a like unto Moroni', 'he was a man like unto Moroni'],
    ['that great and a abominable church', 'that great and abominable church'],
    ['gave a charge concerning all things', 'gave charge concerning all things'],
    ['and a part of their substance', 'and a part of their substance'],
    ['it was a cause of much affliction', 'it was a cause of much affliction'],
    ['given the lesser a portion of the word', 'given the lesser portion of the word'],
    ['give me a portion of his spirit', 'give me a portion of his spirit'],
    ['and also a great many more', 'and also a great many more'],
    ['it was a choice land', 'it was a choice land'],
    ['filled with a sorrow because of this', 'filled with sorrow because of this'],
    ['there began to be a mourning and a lamentation', 'there began to be a mourning and a lamentation'],
    ['Yea, a small record of that which hath taken place', 'Yea, a small record of that which hath taken place'],
    ['And that a New Jerusalem should be built up', 'And that a New Jerusalem should be built up'],
    ['they had seen a angels and had conversed with them', 'they had seen angels and had conversed with them'],
    ['when they were about to a perish with hunger', 'when they were about to perish with hunger'],
    ['that God placed a cherubim and a flaming sword', 'that God placed cherubim and a flaming sword'],
    ['by the foolish a imaginations of his heart', 'by the foolish imaginations of his heart'],
    ['made known unto a just and holy men', 'made known unto just and holy men']
  ];
  for (const [input, expected] of cases) {
    assert.equal(VS.stripFootnotes(input), expected);
    assert.equal(VS.stripFootnotes(expected), expected, 'cleanup must be idempotent: ' + expected);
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

test('a full backup saves and restores every app key', () => {
  const tools = readFileSync(new URL('../study-tools.js', import.meta.url), 'utf8');
  assert.match(html, /id="exportAll">Export all data</);
  assert.match(html, /id="backupPanel"/);
  assert.match(html, /id="importAll"/);
  assert.match(tools, /const BACKUP_APP = 'book-of-mormon-deepdive'/);
  assert.match(tools, /const isAppKey = k => \/\^\(\?:bom-\|deepdive-\)\//);
  assert.match(tools, /function collectBackup\(\)/);
  assert.match(tools, /function checkBackup\(obj\)/);
  assert.match(tools, /function restoreBackup\(obj\)/);
  assert.match(tools, /bom-deepdive-backup\.json/);
  assert.match(tools, /respaldo-bom-deepdive\.json/);
  assert.match(tools, /location\.reload\(\)/);
  assert.match(tools, /window\.DeepDiveNative\.saveBackup\(filename, text\)/, 'Android export needs the native Save dialog bridge');
  assert.ok(tools.indexOf('DeepDiveNative.saveBackup') < tools.indexOf('URL.createObjectURL(new Blob([text]'), 'the native bridge must run before the browser download fallback');
  assert.match(locale, /"Export all data":"Exportar todos los datos"/);
  assert.match(locale, /"Restore all data":"Restaurar todos los datos"/);
  assert.match(locale, /"Back up all app data":"Copia de seguridad de todos los datos de la app"/);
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
