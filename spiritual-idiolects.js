/* DeepDive: "Speaking the Language of the Spirit: Spiritual Idiolects" — a lesson
   section built from the lesson slides (dialects, idiolects, personal revelation).
   It opens with the definition of idiolect. Every view has a Go back button.
   The lesson text is in English. The definition box and all UI labels follow the
   interface language (English or Spanish). The data part also loads in Node for tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveIdiolects = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Scripture link map: book name -> path on churchofjesuschrist.org. */
  var BOOKS = {
    '1 Nephi': 'bofm/1-ne', '2 Nephi': 'bofm/2-ne', 'Jacob': 'bofm/jacob', 'Mosiah': 'bofm/mosiah',
    'Alma': 'bofm/alma', 'Helaman': 'bofm/helaman', '3 Nephi': 'bofm/3-ne', 'Mormon': 'bofm/mormon',
    'Ether': 'bofm/ether', 'Moroni': 'bofm/moroni', 'Enos': 'bofm/enos',
    'Doctrine and Covenants': 'dc-testament/dc', '1 Kings': 'ot/1-kgs', 'Acts': 'nt/acts'
  };

  /* Build a churchofjesuschrist.org link from a reference such as "Alma 19:16-17".
     es = true gives the Spanish scriptures site (lang=spa). */
  function refUrl(ref, es) {
    var lang = es ? 'spa' : 'eng';
    var m = /^(.+?)\s(\d+):(\d+)(?:-(\d+))?$/.exec(String(ref || '').trim());
    if (!m || !BOOKS[m[1]]) return 'https://www.churchofjesuschrist.org/study/scriptures?lang=' + lang;
    var v = m[3], end = m[4];
    var id = end ? 'p' + v + '-p' + end : 'p' + v;
    return 'https://www.churchofjesuschrist.org/study/scriptures/' + BOOKS[m[1]] + '/' + m[2] + '?lang=' + lang + '&id=' + id + '#p' + v;
  }

  /* Opening definitions. The idiolect definition comes first, as asked. */
  var DEFINITIONS = {
    idiolect: {
      termEn: 'Idiolect', termEs: 'Idiolecto',
      en: 'The complete set of language features that belong to one person: your own vocabulary, grammar, pronunciation, and rhythm of speech. No one else in the world shares it exactly. Your idiolect is your linguistic fingerprint.',
      es: 'El conjunto completo de rasgos del lenguaje que pertenecen a una sola persona: tu propio vocabulario, gramática, pronunciación y ritmo del habla. Nadie más en el mundo lo comparte exactamente. Tu idiolecto es tu huella lingüística.'
    },
    dialect: {
      termEn: 'Dialect', termEs: 'Dialecto',
      en: 'A variety of a language used by a group of people who share a region, social class, or ethnicity. A dialect differs in vocabulary, grammar, or pronunciation from a standard variety. No dialect is wrong: every dialect is a valid language system.',
      es: 'Una variedad de un idioma que usa un grupo de personas que comparten una región, una clase social o una etnia. Un dialecto se diferencia de una variedad estándar en vocabulario, gramática o pronunciación. Ningún dialecto es incorrecto: todo dialecto es un sistema lingüístico válido.'
    },
    spiritual: {
      termEn: 'Spiritual idiolect', termEs: 'Idiolecto espiritual',
      en: 'The way you receive and express the Spirit that is unlike anyone else\u2019s. God speaks to you in your own language, and you answer in your own voice. This lesson uses \u201cspiritual idiolect\u201d as a modern metaphor for comparing spiritual experience. It is not an explicit scriptural doctrine.',
      es: 'La manera en que recibes y expresas el Espíritu, distinta a la de cualquier otra persona. Dios te habla en tu propio idioma y tú le respondes con tu propia voz. Esta lección usa \u00abidiolecto espiritual\u00bb como una metáfora moderna para comparar la experiencia espiritual. No es una doctrina explícita de las Escrituras.'
    }
  };

  var PARTS = [
    {
      id: 'dialect', num: '1',
      en: 'Dialect: one language, many voices', es: 'Dialecto: un idioma, muchas voces',
      hintEn: 'Language variation among communities and among God\u2019s children',
      hintEs: 'La variación del idioma entre comunidades y entre los hijos de Dios'
    },
    {
      id: 'idiolect', num: '2',
      en: 'The idiolect: your linguistic fingerprint', es: 'El idiolecto: tu huella lingüística',
      hintEn: 'What makes your speech different from everybody else\u2019s, with scriptural examples',
      hintEs: 'Lo que hace distinto tu modo de hablar, con ejemplos de las Escrituras'
    },
    {
      id: 'language', num: '3',
      en: 'God speaks your language', es: 'Dios habla tu idioma',
      hintEn: 'Mind, heart, voice, and scriptural examples of diverse spiritual idiolects',
      hintEs: 'Mente, corazón, voz y ejemplos de las Escrituras de diversos idiolectos espirituales'
    },
    {
      id: 'research', num: '4',
      en: 'From linguistics to the Spirit', es: 'De la lingüística al Espíritu',
      hintEn: 'Dialectology, deeper examples, and findings from my own research',
      hintEs: 'Dialectología, ejemplos más profundos y hallazgos de mi propia investigación'
    },
    {
      id: 'voice', num: '5',
      en: 'Growing your voice', es: 'Crecer en tu voz',
      hintEn: 'Four invitations, a summary, and summary scriptures',
      hintEs: 'Cuatro invitaciones, un resumen y Escrituras de resumen'
    }
  ];

  function partById(id) {
    for (var i = 0; i < PARTS.length; i++) if (PARTS[i].id === id) return PARTS[i];
    return null;
  }

  /* ---------- small HTML helpers (lesson text is English; refs link to the scriptures) ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function p(t) { return '<p>' + t + '</p>'; }
  function h3(t) { return '<h3 class="dd-id-h3">' + esc(t) + '</h3>'; }
  function h4(t) { return '<h4 class="dd-id-h4">' + esc(t) + '</h4>'; }
  function list(items) {
    return '<ul class="dd-id-list">' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
  }
  function quote(text, cite) {
    return '<blockquote class="dd-id-quote">' + text + (cite ? '<cite>' + esc(cite) + '</cite>' : '') + '</blockquote>';
  }
  function callout(title, inner) {
    return '<div class="dd-id-callout"><h4>' + esc(title) + '</h4>' + inner + '</div>';
  }
  function cols(leftTitle, leftInner, rightTitle, rightInner) {
    return '<div class="dd-id-cols"><div class="dd-id-col"><h4>' + esc(leftTitle) + '</h4>' + leftInner + '</div><div class="dd-id-col"><h4>' + esc(rightTitle) + '</h4>' + rightInner + '</div></div>';
  }
  function chips(items) {
    return '<div class="dd-id-grid">' + items.map(function (x) { return '<div class="dd-id-chip">' + x + '</div>'; }).join('') + '</div>';
  }
  function table(head, rows, labels) {
    return '<div class="dd-id-tablewrap"><table class="dd-id-table"><thead><tr>' +
      head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) { return '<td data-label="' + esc(labels[i] || '') + '">' + c + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }
  function bars(items, max, label) {
    return '<div class="dd-id-bars" role="list" aria-label="' + esc(label || '') + '">' + items.map(function (it) {
      var w = Math.max(0, Math.min(100, (it[1] / max) * 100));
      return '<div class="dd-id-bar" role="listitem"><span class="dd-id-bar-l">' + esc(it[0]) + '</span><span class="dd-id-bar-track"><span class="dd-id-bar-fill" style="width:' + w.toFixed(1) + '%"></span></span><span class="dd-id-bar-n">' + esc(it[2]) + '</span></div>';
    }).join('') + '</div>';
  }
  function stats(items) {
    return '<div class="dd-id-stats">' + items.map(function (it) {
      return '<div class="dd-id-stat"><b>' + esc(it[0]) + '</b><span>' + esc(it[1]) + '</span></div>';
    }).join('') + '</div>';
  }
  function refLink(ref, label, es) {
    return '<a href="' + esc(refUrl(ref, es)) + '" target="_blank" rel="noopener">' + esc(label || ref) + '</a>';
  }
  function refs(items, es) {
    return '<ul class="dd-id-refs">' + items.map(function (x) {
      return '<li>' + refLink(x[0], x[0], es) + (x[1] ? ' \u2014 ' + esc(x[1]) : '') + '</li>';
    }).join('') + '</ul>';
  }

  /* ---------- lesson bodies (English lesson text) ---------- */
  var BODY = {
    dialect: function (es) {
      return p('A <strong>dialect</strong> is a variety of a language used by a group of people who share a region, social class, or ethnicity. Dialects differ in vocabulary, grammar, and/or phonology from a standard variety. No dialect is \u201cwrong\u201d \u2014 all are equally valid linguistic systems. Dialectology studies this variation with isoglosses and dialect atlases.') +
        cols('Linguistic examples',
          list(['Southern American English', 'Utah English', 'African American English', 'New Zealand English']),
          'Communities of faith and revelation',
          list(['Polynesian wards', 'Latin American members', 'Pioneer Utah culture', 'Converts from non-Christian backgrounds'])) +
        h3('Spiritual parallel: communities of faith and revelation') +
        list([
          'Different wards, missions, and cultures receive and express the Spirit in distinct ways.',
          'A pioneer Utah Saint, a Polynesian convert, and a new member from Nigeria speak of faith differently.',
          'These \u201cspiritual dialects\u201d are not error \u2014 they are richness.',
          'The gospel crosses every dialect boundary. At Pentecost, the Spirit spoke through many tongues.'
        ]) +
        quote('\u201cWe do hear them speak in our tongues the wonderful works of God.\u201d', 'Acts 2:11 (KJV)') +
        p('The question is not which dialect is correct. The question is whether we can hear the same Spirit in a voice that does not sound like ours.');
    },

    idiolect: function (es) {
      return p('No two people speak in exactly the same way. Each of us has a personal version of our language.') +
        h4('Idiolect') +
        '<div class="dd-id-defbox"><span class="dd-id-term">Idiolect</span><p class="dd-id-def">' + esc(DEFINITIONS.idiolect.en) + '</p></div>' +
        list([
          '<strong>Shaped by:</strong> family, region, education, work, media, and personal history.',
          '<strong>Evolves:</strong> your idiolect changes as you read, travel, learn, and grow.',
          '<strong>Recognized:</strong> even two people who share a dialect speak differently.'
        ]) +
        quote('\u201cEvery person who has ever lived speaks a language no one else speaks in exactly the same way.\u201d', 'A principle of linguistics') +
        h3('Idiolects in scripture and history') +
        chips([
          '<strong>Shakespeare</strong> \u2014 a literary idiolect: distinctive vocabulary, new words, and rhythm.',
          '<strong>David O. McKay</strong> \u2014 a prophetic idiolect: flowing, elevated prose in the pulpit.',
          '<strong>Joseph Smith</strong> \u2014 a revelatory idiolect: scripture that sounds like his voice yet teaches with authority.',
          '<strong>Enos</strong> \u2014 a prayer idiolect: a whole night of pleading in his own words (Enos 1:4).'
        ]) +
        callout('Key insight: idiolects are not ranked',
          p('Enos\u2019s all-night prayer is no more \u201cspiritual\u201d than Nephi\u2019s quick impression \u2014 they are simply different. Comparison helps us notice the range of the Spirit\u2019s voice. It does not measure holiness.')) +
        p('If you want to study this in the Book of Mormon, open <em>Prophetic voices</em> in Go deeper. It compares scriptural, female, and modern voices.');
    },

    language: function (es) {
      return p('Your <strong>spiritual idiolect</strong> is the way God speaks to you \u2014 and you to Him \u2014 that is unlike anyone else\u2019s.') +
        '<div class="dd-id-defbox"><span class="dd-id-term">Spiritual idiolect</span><p class="dd-id-def">' + esc(DEFINITIONS.spiritual.en) + '</p></div>' +
        h3('Mind, heart, voice') +
        cols('Mind',
          p('\u201cI will tell you in your mind\u201d (Doctrine and Covenants 8:2). Some people receive clear thoughts, ideas, and understanding.') ,
          'Heart',
          p('\u201c\u2026and in your heart\u201d (Doctrine and Covenants 8:2). Some people receive feelings, impressions, and peace.')) +
        '<div class="dd-id-cols" style="grid-template-columns:1fr"><div class="dd-id-col"><h4>Voice</h4>' +
        p('\u201cA still small voice\u201d (1 Kings 19:12; Doctrine and Covenants 9:8). Some people hear a quiet inner voice. Sometimes the voice is another person\u2019s.') + '</div></div>' +
        quote('\u201cBehold, I say unto you, that these commandments are given unto my servants\u2026 after the manner of their language, that they might come to understanding.\u201d', 'Doctrine and Covenants 1:24') +
        h3('What this means for us') +
        list([
          '<strong>Accommodation:</strong> God adapts His message to the language and understanding of each person.',
          '<strong>No universal script:</strong> revelation does not always follow the same pattern.',
          '<strong>Weakness becomes meaning:</strong> the Lord can speak through our limits and styles, not only in spite of them.'
        ]) +
        h3('Scriptural examples of diverse spiritual idiolects') +
        table(['Person', 'How the Spirit came'], [
          ['Nephi', 'A vision and a willingness to ask (1 Nephi 11; 15:8\u201311).'],
          ['Oliver Cowdery', '\u201cTell you in your mind and in your heart\u201d \u2014 the Lord names the pattern for one person (Doctrine and Covenants 8:2\u20133).'],
          ['Elijah', 'Not in wind, earthquake, or fire, but in a still small voice (1 Kings 19:11\u201312).'],
          ['Lorenzo Snow', 'A quiet change of heart after earnest prayer.'],
          ['Joseph Smith Sr.', 'A father\u2019s blessing passed to his family through a patriarchal blessing.'],
          ['Emma Smith', 'A revelation addressed to her personally: \u201cfor a comfort unto my servant\u201d (Doctrine and Covenants 25:5).'],
          ['Abish', 'A silent, long-held conversion and a single act of gathering (Alma 19:16\u201317).']
        ], ['Person', 'How the Spirit came']) +
        '<div class="dd-id-featured"><h4 class="dd-id-h4" style="margin-top:0">Featured example: Abish \u2014 a silent witness idiolect</h4>' +
        p('Abish, \u201chaving been converted\u2026 for a long time, on account of a remarkable vision of her father,\u201d ran from house to house to gather the people (Alma 19:16\u201317). She did not preach a sermon or call attention to herself. Her witness was quiet, embodied, and full of memory. That different spiritual idiolect became the spark for a whole city\u2019s conversion.') +
        '</div>' +
        refs([
          ['Doctrine and Covenants 8:2'],
          ['Doctrine and Covenants 9:8'],
          ['1 Kings 19:11-12'],
          ['Doctrine and Covenants 1:24'],
          ['Alma 19:16-17']
        ], es);
    },

    research: function (es) {
      return h3('Dialectology and spiritual analogies') +
        table(['Concept', 'Linguistic meaning', 'Spiritual parallel'], [
          ['Isogloss', 'A geographic boundary of a particular language feature.', 'A boundary between one community\u2019s spiritual vocabulary and another\u2019s.'],
          ['Dialect continuum', 'Varieties that change gradually across geography.', 'A network of testimonies that change gradually across cultures and generations.'],
          ['Prestige dialect', 'The variety linked to social status and power.', 'The temptation to treat one spiritual style as the standard for everyone.'],
          ['Language change', 'All living languages change over time.', 'Faith language also changes: each generation speaks it differently.']
        ], ['Concept', 'Linguistic meaning', 'Spiritual parallel']) +
        h3('Deeper examples') +
        list([
          '<strong>Dialect leveling:</strong> varieties become more alike under pressure from a standard or a majority. In faith, a dominant spiritual style can make quieter idiolects harder to hear. Ask who is being silenced.',
          '<strong>Covert prestige:</strong> speakers take hidden pride in a low-status variety. In faith, people can hold a private, unshowy faith that is strong and real.',
          '<strong>Code-switching:</strong> speakers move between languages or styles in the same setting. In faith, many people pray, serve, and testify in different registers with different people.',
          '<strong>Accommodation theory:</strong> speakers adjust their language to connect with the listener. In faith, God adjusts His message to each hearer \u2014 the pattern in Doctrine and Covenants 1:24.'
        ]) +
        h3('From my own research: shared core, local variation') +
        p('I study Mapudungun, an Indigenous language of Chile and Argentina. One question interests me: if speakers share a feature as part of their grammar, why do they actually use it so differently?') +
        h4('Associated motion: fente + -pu (toward and complete)') +
        bars([['Lafkenche', 54.8, '54.8%'], ['Nguluche', 54.3, '54.3%'], ['Pewenche', 56.9, '56.9%']], 100, 'Use of fente + -pu by dialect') +
        h4('Associated motion: wüño + -me (return and \u201cto go\u201d)') +
        bars([['Lafkenche', 0, '0% (0 of 47)'], ['Nguluche', 7.8, '7.8%'], ['Pewenche', 18.4, '18.4%']], 20, 'Use of wüño + -me by dialect') +
        callout('Spiritual parallel: like dialect, like Spirit',
          p('The same feature can belong to a whole speech community and still be used by one person far more than another. In the same way, two people in the same church, ward, or family can share a spiritual grammar and still live it out differently. Difference is not defect.')) +
        h3('Idiolect inside the dialect') +
        p('The same corpus shows how much individual speakers vary. This measure counts code-switching into Spanish, per 1,000 Mapudungun words:') +
        stats([['132', 'consultants in the corpus'], ['1.5\u2013698.0', 'code-switches per 1,000 words (lowest to highest speaker)'], ['39.4', 'median code-switches per 1,000 words']]) +
        h4('Median code-switching density by dialect (per 1,000 words)') +
        bars([['Pewenche', 82.8, '82.8'], ['Lafkenche', 35.3, '35.3'], ['Nguluche', 27.1, '27.1']], 100, 'Median code-switching density by dialect') +
        '<p class="dd-id-note">The measure describes speaking style, not proficiency, identity, or devotion. It shows how wide individual variation is. Idiolects are described, not ranked.</p>' +
        '<p class="dd-id-note">Source: Rogers, AVENUE corpus analyses (in progress).</p>';
    },

    voice: function (es) {
      return h3('Invitations to act') +
        '<ol class="dd-id-invite">' +
        '<li><strong>Keep a revelation journal.</strong>Write down promptings, feelings, and answers you receive, even the small ones. You will start to see the pattern of how the Spirit speaks to you.</li>' +
        '<li><strong>Notice your language features.</strong>Pay attention to the thoughts, feelings, and impressions you get most often. Make a list of how the Spirit speaks to you, and review it after a week.</li>' +
        '<li><strong>Respect others\u2019 dialects.</strong>Do not expect everyone to receive or express the Spirit the way you do, and do not assume that they do not have the Spirit. \u201cAll are alike unto God\u201d (2 Nephi 26:33).</li>' +
        '<li><strong>Expand your register.</strong>Try new ways to worship, pray, and serve. Ask how someone else would have prayed a prayer that has become routine for you.</li>' +
        '</ol>' +
        callout('Summary',
          p('We each speak the Spirit\u2019s language differently \u2014 and that is by design.') +
          p('From a linguistic perspective: dialects vary among communities, idiolects vary among individuals, and no one variety is superior.') +
          p('From a spiritual perspective: the same God speaks to each of His children in the language they understand, through the pattern each one needs, and invites each one to receive Him in their own way.')) +
        h3('Summary scriptures') +
        refs([
          ['Doctrine and Covenants 1:24', 'After the manner of their language'],
          ['Doctrine and Covenants 8:2', 'I will tell you in your mind and in your heart'],
          ['1 Kings 19:12', 'A still small voice'],
          ['Moroni 10:5', 'By the power of the Holy Ghost'],
          ['2 Nephi 31:3', 'He speaketh unto men according to their language'],
          ['Enos 1:4', 'All the day long']
        ], es) +
        quote('\u201cFor my soul delighteth in the song of the heart; yea, the song of the righteous is a prayer unto me.\u201d', 'Doctrine and Covenants 25:12') +
        '<p class="dd-id-note">From the lesson slides \u201cSpeaking the Language of the Spirit: Spiritual Idiolects\u201d. Research slides: Rogers, AVENUE corpus analyses (in progress). The idea of a spiritual idiolect is a tool for reflection. It is not an official Church statement.</p>';
    }
  };

  /* ---------- UI ---------- */
  function init() {
    var panel = document.getElementById('idiolectsPanel');
    if (!panel) return;
    var isEs = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
    var L = function (en, sp) { return isEs() ? sp : en; };

    var stack = [];
    var state = { view: 'hub', id: '' };

    function defBox() {
      var es = isEs();
      var boxes = [
        '<div class="dd-id-defbox"><span class="dd-id-term">' + esc(L('Idiolect', 'Idiolecto (Idiolect)')) + '</span><p class="dd-id-def">' + esc(es ? DEFINITIONS.idiolect.es : DEFINITIONS.idiolect.en) + '</p></div>',
        '<div class="dd-id-defbox"><span class="dd-id-term">' + esc(L('Dialect', 'Dialecto (Dialect)')) + '</span><p class="dd-id-def">' + esc(es ? DEFINITIONS.dialect.es : DEFINITIONS.dialect.en) + '</p></div>',
        '<div class="dd-id-defbox"><span class="dd-id-term">' + esc(L('Spiritual idiolect', 'Idiolecto espiritual (Spiritual idiolect)')) + '</span><p class="dd-id-def">' + esc(es ? DEFINITIONS.spiritual.es : DEFINITIONS.spiritual.en) + '</p></div>'
      ];
      return boxes.join('');
    }

    function backBtn() {
      if (!stack.length) return '';
      return '<button type="button" class="dd-id-back" data-id-back>\u2190 ' + esc(L('Go back', 'Volver')) + '</button>';
    }
    function topwrap() { return stack.length ? '<div class="dd-id-topwrap">' + backBtn() + '</div>' : ''; }
    function bottom() { return stack.length ? '<div class="dd-id-bottom">' + backBtn() + '</div>' : ''; }

    function hubHtml() {
      var cards = PARTS.map(function (pt) {
        return '<button type="button" class="dd-id-card" data-id-part="' + pt.id + '">' +
          '<span class="dd-id-num">' + pt.num + '</span>' +
          '<span class="dd-id-card-t"><strong>' + esc(L(pt.en, pt.es)) + '</strong><span>' + esc(L(pt.hintEn, pt.hintEs)) + '</span></span>' +
          '<span class="dd-id-arrow" aria-hidden="true">\u2192</span></button>';
      }).join('');
      return '<div class="dd-id-eyebrow">' + esc(L('A LESSON ON SPIRITUAL IDIOLECTS', 'UNA LECCIÓN SOBRE IDIOLECTOS ESPIRITUALES')) + '</div>' +
        '<h2 class="dd-id-h2">' + esc(L('Speaking the Language of the Spirit', 'Hablar el idioma del Espíritu')) + '</h2>' +
        '<p class="dd-id-lead">' + esc(L('Dialects, idiolects, and personal revelation', 'Dialectos, idiolectos y revelación personal')) + '</p>' +
        '<p class="dd-id-meta">' + esc(L('Definition first \u00b7 5 parts \u00b7 Lesson text in English', 'Definición primero \u00b7 5 partes \u00b7 Texto de la lección en inglés')) + '</p>' +
        '<h3 class="dd-id-h3">' + esc(L('Definition: what is an idiolect?', 'Definición: ¿qué es un idiolecto?')) + '</h3>' +
        defBox() +
        '<p class="dd-id-note">' + esc(L('This section follows the lesson slides \u201cSpeaking the Language of the Spirit: Spiritual Idiolects\u201d. Definitions and buttons are in your language. Lesson text, tables, and quotes are in English.', 'Esta sección sigue las diapositivas de la lección «Hablar el idioma del Espíritu: idiolectos espirituales». Las definiciones y los botones están en tu idioma. El texto de la lección, las tablas y las citas están en inglés.')) + '</p>' +
        '<button type="button" class="dd-id-cta" data-id-part="dialect">' + esc(L('Start with part 1', 'Empieza por la parte 1')) + ' \u2192</button>' +
        '<div class="dd-id-list-hub">' + cards + '</div>';
    }

    function partHtml() {
      var pt = partById(state.id);
      if (!pt) return hubHtml();
      return topwrap() +
        '<div class="dd-id-eyebrow">' + esc(L('PART ', 'PARTE ') + pt.num + L(' OF 5', ' DE 5')) + '</div>' +
        '<h2 class="dd-id-h2">' + esc(pt.num + '. ' + L(pt.en, pt.es)) + '</h2>' +
        '<div class="dd-id-text">' + BODY[pt.id](isEs()) + '</div>' +
        bottom();
    }

    function render(scroll) {
      panel.innerHTML = (state.view === 'hub' ? hubHtml() : partHtml());
      if (scroll) { try { window.scrollTo(0, 0); } catch (e) {} }
    }

    function go(next) {
      stack.push({ view: state.view, id: state.id });
      state = next;
      render(true);
    }

    panel.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-id-back],[data-id-part]') : null;
      if (!t || !panel.contains(t)) return;
      if (t.hasAttribute('data-id-back')) {
        if (!stack.length) return;
        state = stack.pop();
        render(true);
        return;
      }
      if (t.getAttribute('data-id-part')) { go({ view: 'part', id: t.getAttribute('data-id-part') }); }
    });

    var langBtn = document.getElementById('v12Language');
    if (langBtn) langBtn.addEventListener('click', function () {
      setTimeout(function () { render(false); }, 140);
    });

    render(false);
  }

  var api = { DEFINITIONS: DEFINITIONS, PARTS: PARTS, refUrl: refUrl, partById: partById };
  if (typeof document !== 'undefined' && typeof window !== 'undefined') init();
  return api;
});
