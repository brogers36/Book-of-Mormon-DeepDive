/* DeepDive: "Speaking the Language of the Spirit: Spiritual Idiolects" — a lesson
   section built from the lesson slides (dialects, idiolects, personal revelation).
   It opens with the definition of idiolect. Every view has a Go back button.
   The lesson text, definitions and UI labels follow the interface language
   (English or Spanish). The data part also loads in Node for tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveIdiolects = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Scripture link map: book name -> path on churchofjesuschrist.org. */
  var BOOKS = {
    '1 Nephi': 'bofm/1-ne', '2 Nephi': 'bofm/2-ne', 'Jacob': 'bofm/jacob', 'Mosiah': 'bofm/mosiah',
    'Alma': 'bofm/alma', 'Helaman': 'bofm/hel', '3 Nephi': 'bofm/3-ne', 'Mormon': 'bofm/morm',
    'Ether': 'bofm/ether', 'Moroni': 'bofm/moro', 'Enos': 'bofm/enos',
    'Doctrine and Covenants': 'dc-testament/dc', '1 Kings': 'ot/1-kgs', 'Acts': 'nt/acts'
  };

  /* Build a churchofjesuschrist.org link from a reference such as "Alma 19:16-17".
     es = true gives the Spanish scriptures site (lang=spa). */
  function refUrl(ref, es) {
    var lang = es ? 'spa' : 'eng';
    var m = /^(.+?)\s(\d+):(\d+)(?:-(\d+))?$/.exec(String(ref || '').trim());
    if (!m || !Object.prototype.hasOwnProperty.call(BOOKS, m[1])) return 'https://www.churchofjesuschrist.org/study/scriptures?lang=' + lang;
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
      return '<li>' + refLink(x[0], x[2] || x[0], es) + (x[1] ? ' \u2014 ' + esc(x[1]) : '') + '</li>';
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

  /* ---------- Spanish lesson text (same five parts) ---------- */
  var BODY_ES = {
    dialect: function (es) {
      return p('Un <strong>dialecto</strong> es una variedad de un idioma que usa un grupo de personas que comparten una regi\u00f3n, una clase social o una etnia. Los dialectos se diferencian de una variedad est\u00e1ndar en vocabulario, gram\u00e1tica o fonolog\u00eda. Ning\u00fan dialecto es \u00abincorrecto\u00bb: todos son sistemas ling\u00fc\u00edsticos igualmente v\u00e1lidos. La dialectolog\u00eda estudia esta variaci\u00f3n con isoglosas y atlas dialectales.') +
        cols('Ejemplos ling\u00fc\u00edsticos',
          list(['Ingl\u00e9s del sur de Estados Unidos', 'Ingl\u00e9s de Utah', 'Ingl\u00e9s afroestadounidense', 'Ingl\u00e9s de Nueva Zelanda']),
          'Comunidades de fe y revelaci\u00f3n',
          list(['Barrios polinesios', 'Miembros latinoamericanos', 'Cultura pionera de Utah', 'Conversos de origen no cristiano'])) +
        h3('Paralelo espiritual: comunidades de fe y revelaci\u00f3n') +
        list([
          'Barrios, misiones y culturas distintos reciben y expresan el Esp\u00edritu de maneras distintas.',
          'Un santo pionero de Utah, un converso polinesio y un nuevo miembro de Nigeria hablan de la fe de forma diferente.',
          'Estos \u00abdialectos espirituales\u00bb no son un error: son una riqueza.',
          'El evangelio cruza toda frontera dialectal. En Pentecost\u00e9s, el Esp\u00edritu habl\u00f3 por medio de muchas lenguas.'
        ]) +
        quote('\u00abLos o\u00edmos hablar en nuestras lenguas las maravillas de Dios.\u00bb', 'Hechos 2:11') +
        p('La pregunta no es qu\u00e9 dialecto es correcto. La pregunta es si podemos o\u00edr al mismo Esp\u00edritu en una voz que no suena como la nuestra.');
    },

    idiolect: function (es) {
      return p('No hay dos personas que hablen exactamente igual. Cada uno de nosotros tiene una versi\u00f3n personal de su idioma.') +
        h4('Idiolecto') +
        '<div class="dd-id-defbox"><span class="dd-id-term">Idiolecto</span><p class="dd-id-def">' + esc(DEFINITIONS.idiolect.es) + '</p></div>' +
        list([
          '<strong>Marcado por:</strong> la familia, la regi\u00f3n, la educaci\u00f3n, el trabajo, los medios y la historia personal.',
          '<strong>Evoluciona:</strong> tu idiolecto cambia a medida que lees, viajas, aprendes y creces.',
          '<strong>Reconocible:</strong> incluso dos personas que comparten un dialecto hablan de manera distinta.'
        ]) +
        quote('\u00abToda persona que ha vivido habla un idioma que nadie m\u00e1s habla exactamente de la misma manera.\u00bb', 'Un principio de la ling\u00fc\u00edstica') +
        h3('Idiolectos en las Escrituras y la historia') +
        chips([
          '<strong>Shakespeare</strong>: un idiolecto literario: vocabulario distintivo, palabras nuevas y ritmo.',
          '<strong>David O. McKay</strong>: un idiolecto prof\u00e9tico: prosa fluida y elevada en el p\u00falpito.',
          '<strong>Jos\u00e9 Smith</strong>: un idiolecto revelador: Escritura que suena a su propia voz y a la vez ense\u00f1a con autoridad.',
          '<strong>En\u00f3s</strong>: un idiolecto de oraci\u00f3n: una noche entera de s\u00faplica con sus propias palabras (En\u00f3s 1:4).'
        ]) +
        callout('Idea clave: los idiolectos no se clasifican',
          p('La oraci\u00f3n de toda la noche de En\u00f3s no es m\u00e1s \u00abespiritual\u00bb que la impresi\u00f3n r\u00e1pida de Nefi: simplemente son diferentes. La comparaci\u00f3n nos ayuda a notar la variedad de la voz del Esp\u00edritu. No mide la santidad.')) +
        p('Si quieres estudiar esto en el Libro de Morm\u00f3n, abre <em>Voces prof\u00e9ticas</em> en Profundizar. Compara voces de las Escrituras, de mujeres y modernas.');
    },

    language: function (es) {
      return p('Tu <strong>idiolecto espiritual</strong> es la manera en que Dios te habla a ti, y t\u00fa a \u00c9l, que no se parece a la de nadie m\u00e1s.') +
        '<div class="dd-id-defbox"><span class="dd-id-term">Idiolecto espiritual</span><p class="dd-id-def">' + esc(DEFINITIONS.spiritual.es) + '</p></div>' +
        h3('Mente, coraz\u00f3n, voz') +
        cols('Mente',
          p('\u00abTe dir\u00e9 en tu mente\u00bb (Doctrina y Convenios 8:2). Algunas personas reciben pensamientos claros, ideas y comprensi\u00f3n.'),
          'Coraz\u00f3n',
          p('\u00ab\u2026y en tu coraz\u00f3n\u00bb (Doctrina y Convenios 8:2). Algunas personas reciben sentimientos, impresiones y paz.')) +
        '<div class="dd-id-cols" style="grid-template-columns:1fr"><div class="dd-id-col"><h4>Voz</h4>' +
        p('\u00abUna voz apacible y delicada\u00bb (1 Reyes 19:12; Doctrina y Convenios 9:8). Algunas personas oyen una voz interior tranquila. A veces la voz es la de otra persona.') + '</div></div>' +
        quote('\u00abHe aqu\u00ed, te digo que estos mandamientos se dan a mis siervos\u2026 seg\u00fan el modo de su lenguaje, para que lleguen a entender.\u00bb', 'Doctrina y Convenios 1:24') +
        h3('Lo que esto significa para nosotros') +
        list([
          '<strong>Acomodaci\u00f3n:</strong> Dios adapta Su mensaje al idioma y al entendimiento de cada persona.',
          '<strong>Sin guion universal:</strong> la revelaci\u00f3n no siempre sigue el mismo patr\u00f3n.',
          '<strong>La debilidad se vuelve significado:</strong> el Se\u00f1or puede hablar por medio de nuestros l\u00edmites y estilos, no solo a pesar de ellos.'
        ]) +
        h3('Ejemplos de las Escrituras de diversos idiolectos espirituales') +
        table(['Persona', 'C\u00f3mo vino el Esp\u00edritu'], [
          ['Nefi', 'Una visi\u00f3n y la disposici\u00f3n de preguntar (1 Nefi 11; 15:8-11).'],
          ['Oliver Cowdery', '\u00abTe dir\u00e9 en tu mente y en tu coraz\u00f3n\u00bb: el Se\u00f1or nombra el patr\u00f3n para una persona (Doctrina y Convenios 8:2-3).'],
          ['El\u00edas', 'No en el viento, ni en el terremoto, ni en el fuego, sino en una voz apacible y delicada (1 Reyes 19:11-12).'],
          ['Lorenzo Snow', 'Un cambio silencioso de coraz\u00f3n despu\u00e9s de una oraci\u00f3n sincera.'],
          ['Jos\u00e9 Smith padre', 'Una bendici\u00f3n de padre transmitida a su familia mediante una bendici\u00f3n patriarcal.'],
          ['Emma Smith', 'Una revelaci\u00f3n dirigida a ella personalmente: \u00abpara consuelo de mi sierva\u00bb (Doctrina y Convenios 25:5).'],
          ['Abish', 'Una conversi\u00f3n silenciosa y larga, y un solo acto de reuni\u00f3n (Alma 19:16-17).']
        ], ['Persona', 'C\u00f3mo vino el Esp\u00edritu']) +
        '<div class="dd-id-featured"><h4 class="dd-id-h4" style="margin-top:0">Ejemplo destacado: Abish, un idiolecto de testimonio silencioso</h4>' +
        p('Abish, \u00abhabiendo sido convertida\u2026 desde hac\u00eda mucho tiempo, a causa de una visi\u00f3n extraordinaria de su padre\u00bb, corri\u00f3 de casa en casa para reunir al pueblo (Alma 19:16-17). No predic\u00f3 un serm\u00f3n ni llam\u00f3 la atenci\u00f3n hacia s\u00ed misma. Su testimonio fue silencioso, corporal y lleno de memoria. Ese idiolecto espiritual diferente se convirti\u00f3 en la chispa de la conversi\u00f3n de toda una ciudad.') +
        '</div>' +
        refs([
          ['Doctrine and Covenants 8:2', '', 'Doctrina y Convenios 8:2'],
          ['Doctrine and Covenants 9:8', '', 'Doctrina y Convenios 9:8'],
          ['1 Kings 19:11-12', '', '1 Reyes 19:11-12'],
          ['Doctrine and Covenants 1:24', '', 'Doctrina y Convenios 1:24'],
          ['Alma 19:16-17', '', 'Alma 19:16-17']
        ], true);
    },

    research: function (es) {
      return h3('Dialectolog\u00eda y analog\u00edas espirituales') +
        table(['Concepto', 'Significado ling\u00fc\u00edstico', 'Paralelo espiritual'], [
          ['Isoglosa', 'Un l\u00edmite geogr\u00e1fico de un rasgo ling\u00fc\u00edstico concreto.', 'Un l\u00edmite entre el vocabulario espiritual de una comunidad y el de otra.'],
          ['Continuo dialectal', 'Variedades que cambian gradualmente a trav\u00e9s de la geograf\u00eda.', 'Una red de testimonios que cambian gradualmente entre culturas y generaciones.'],
          ['Dialecto de prestigio', 'La variedad vinculada al estatus social y al poder.', 'La tentaci\u00f3n de tratar un estilo espiritual como el est\u00e1ndar para todos.'],
          ['Cambio ling\u00fc\u00edstico', 'Todos los idiomas vivos cambian con el tiempo.', 'El lenguaje de la fe tambi\u00e9n cambia: cada generaci\u00f3n lo habla de manera distinta.']
        ], ['Concepto', 'Significado ling\u00fc\u00edstico', 'Paralelo espiritual']) +
        h3('Ejemplos m\u00e1s profundos') +
        list([
          '<strong>Nivelaci\u00f3n dialectal:</strong> las variedades se vuelven m\u00e1s parecidas bajo la presi\u00f3n de un est\u00e1ndar o de una mayor\u00eda. En la fe, un estilo espiritual dominante puede hacer m\u00e1s dif\u00edciles de o\u00edr los idiolectos m\u00e1s callados. Pregunta qui\u00e9nes est\u00e1n siendo silenciados.',
          '<strong>Prestigio encubierto:</strong> los hablantes sienten un orgullo oculto por una variedad de bajo estatus. En la fe, las personas pueden tener una fe privada y sencilla que es fuerte y real.',
          '<strong>Alternancia de c\u00f3digos:</strong> los hablantes pasan de un idioma o estilo a otro en el mismo contexto. En la fe, muchas personas oran, sirven y testifican con distintos registros y con distintas personas.',
          '<strong>Teor\u00eda de la acomodaci\u00f3n:</strong> los hablantes ajustan su lenguaje para conectar con quien escucha. En la fe, Dios ajusta Su mensaje a cada oyente: el patr\u00f3n de Doctrina y Convenios 1:24.'
        ]) +
        h3('De mi propia investigaci\u00f3n: n\u00facleo compartido, variaci\u00f3n local') +
        p('Estudio el mapudungun, una lengua ind\u00edgena de Chile y Argentina. Una pregunta me interesa: si los hablantes comparten un rasgo como parte de su gram\u00e1tica, \u00bfpor qu\u00e9 lo usan de manera tan diferente en la pr\u00e1ctica?') +
        h4('Movimiento asociado: fente + -pu (hacia y completar)') +
        bars([['Lafkenche', 54.8, '54,8 %'], ['Nguluche', 54.3, '54,3 %'], ['Pewenche', 56.9, '56,9 %']], 100, 'Uso de fente + -pu por dialecto') +
        h4('Movimiento asociado: w\u00fc\u00f1o + -me (regresar y \u00abto go\u00bb)') +
        bars([['Lafkenche', 0, '0 % (0 de 47)'], ['Nguluche', 7.8, '7,8 %'], ['Pewenche', 18.4, '18,4 %']], 20, 'Uso de w\u00fc\u00f1o + -me por dialecto') +
        callout('Paralelo espiritual: como el dialecto, como el Esp\u00edritu',
          p('El mismo rasgo puede pertenecer a toda una comunidad de habla y aun as\u00ed ser usado por una persona mucho m\u00e1s que por otra. Del mismo modo, dos personas de la misma iglesia, barrio o familia pueden compartir una gram\u00e1tica espiritual y vivirla de maneras distintas. La diferencia no es un defecto.')) +
        h3('El idiolecto dentro del dialecto') +
        p('El mismo corpus muestra cu\u00e1nto var\u00edan los hablantes individuales. Esta medida cuenta la alternancia al espa\u00f1ol por cada 1.000 palabras en mapudungun:') +
        stats([['132', 'consultantes en el corpus'], ['1,5\u2013698,0', 'alternancias por cada 1.000 palabras (del hablante m\u00e1s bajo al m\u00e1s alto)'], ['39,4', 'mediana de alternancias por cada 1.000 palabras']]) +
        h4('Densidad mediana de alternancia por dialecto (por cada 1.000 palabras)') +
        bars([['Pewenche', 82.8, '82,8'], ['Lafkenche', 35.3, '35,3'], ['Nguluche', 27.1, '27,1']], 100, 'Densidad mediana de alternancia por dialecto') +
        '<p class="dd-id-note">La medida describe el estilo de habla, no la competencia, la identidad ni la devoci\u00f3n. Muestra cu\u00e1n amplia es la variaci\u00f3n individual. Los idiolectos se describen, no se clasifican.</p>' +
        '<p class="dd-id-note">Fuente: Rogers, an\u00e1lisis del corpus AVENUE (en curso).</p>';
    },

    voice: function (es) {
      return h3('Invitaciones para actuar') +
        '<ol class="dd-id-invite">' +
        '<li><strong>Lleva un diario de revelaci\u00f3n.</strong> Anota las impresiones, los sentimientos y las respuestas que recibas, incluso los peque\u00f1os. Empezar\u00e1s a ver el patr\u00f3n de c\u00f3mo te habla el Esp\u00edritu.</li>' +
        '<li><strong>Nota los rasgos de tu lenguaje.</strong> Presta atenci\u00f3n a los pensamientos, sentimientos e impresiones que recibes con m\u00e1s frecuencia. Haz una lista de c\u00f3mo te habla el Esp\u00edritu y rev\u00edsala despu\u00e9s de una semana.</li>' +
        '<li><strong>Respeta los dialectos de los dem\u00e1s.</strong> No esperes que todos reciban o expresen el Esp\u00edritu como t\u00fa, y no supongas que no tienen el Esp\u00edritu. \u00abTodos son iguales ante Dios\u00bb (2 Nefi 26:33).</li>' +
        '<li><strong>Ampl\u00eda tu registro.</strong> Prueba nuevas formas de adorar, orar y servir. Pregunta c\u00f3mo habr\u00eda orado otra persona una oraci\u00f3n que ya se ha vuelto rutina para ti.</li>' +
        '</ol>' +
        callout('Resumen',
          p('Cada uno hablamos el idioma del Esp\u00edritu de manera distinta, y eso es por dise\u00f1o.') +
          p('Desde la ling\u00fc\u00edstica: los dialectos var\u00edan entre comunidades, los idiolectos var\u00edan entre individuos y ninguna variedad es superior.') +
          p('Desde la perspectiva espiritual: el mismo Dios habla a cada uno de Sus hijos en el idioma que entiende, por el patr\u00f3n que cada uno necesita, e invita a cada uno a recibirlo a su manera.')) +
        h3('Escrituras de resumen') +
        refs([
          ['Doctrine and Covenants 1:24', 'Seg\u00fan el modo de su lenguaje', 'Doctrina y Convenios 1:24'],
          ['Doctrine and Covenants 8:2', 'Te dir\u00e9 en tu mente y en tu coraz\u00f3n', 'Doctrina y Convenios 8:2'],
          ['1 Kings 19:12', 'Una voz apacible y delicada', '1 Reyes 19:12'],
          ['Moroni 10:5', 'Por el poder del Esp\u00edritu Santo', 'Moroni 10:5'],
          ['2 Nephi 31:3', 'Habla a los hombres seg\u00fan su lenguaje', '2 Nefi 31:3'],
          ['Enos 1:4', 'Todo el d\u00eda', 'En\u00f3s 1:4']
        ], true) +
        quote('\u00abPorque mi alma se deleita en el canto del coraz\u00f3n; s\u00ed, el canto de los justos es una oraci\u00f3n para m\u00ed.\u00bb', 'Doctrina y Convenios 25:12') +
        '<p class="dd-id-note">De las diapositivas \u00abHablar el idioma del Esp\u00edritu: idiolectos espirituales\u00bb. Diapositivas de investigaci\u00f3n: Rogers, an\u00e1lisis del corpus AVENUE (en curso). La idea de un idiolecto espiritual es una herramienta de reflexi\u00f3n. No es una declaraci\u00f3n oficial de la Iglesia.</p>';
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
    function nextId() {
      if (state.view !== 'part') return '';
      for (var i = 0; i < PARTS.length; i++) {
        if (PARTS[i].id === state.id) return i < PARTS.length - 1 ? PARTS[i + 1].id : '';
      }
      return '';
    }
    function nextBtn() {
      var id = nextId();
      if (!id) return '';
      return '<button type="button" class="dd-id-back dd-id-next" data-id-next="' + esc(id) + '">' + esc(L('Next \u2192', 'Siguiente \u2192')) + '</button>';
    }
    function topwrap() { return stack.length ? '<div class="dd-id-topwrap">' + backBtn() + nextBtn() + '</div>' : ''; }
    function bottom() { return stack.length ? '<div class="dd-id-bottom">' + backBtn() + nextBtn() + '</div>' : ''; }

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
        '<p class="dd-id-meta">' + esc(L('Definition first \u00b7 5 parts \u00b7 Lesson text in English and Spanish', 'Definición primero \u00b7 5 partes \u00b7 Texto de la lección en inglés y español')) + '</p>' +
        '<h3 class="dd-id-h3">' + esc(L('Definition: what is an idiolect?', 'Definición: ¿qué es un idiolecto?')) + '</h3>' +
        defBox() +
        '<p class="dd-id-note">' + esc(L('This section follows the lesson slides \u201cSpeaking the Language of the Spirit: Spiritual Idiolects\u201d. Definitions, buttons, and lesson text follow your language. Tables and quotes are translated too.', 'Esta sección sigue las diapositivas de la lección «Hablar el idioma del Espíritu: idiolectos espirituales». Las definiciones, los botones y el texto de la lección siguen tu idioma. Las tablas y las citas también se traducen.')) + '</p>' +
        '<button type="button" class="dd-id-cta" data-id-part="dialect">' + esc(L('Start with part 1', 'Empieza por la parte 1')) + ' \u2192</button>' +
        '<div class="dd-id-list-hub">' + cards + '</div>';
    }

    function partHtml() {
      var pt = partById(state.id);
      if (!pt) return hubHtml();
      return topwrap() +
        '<div class="dd-id-eyebrow">' + esc(L('PART ', 'PARTE ') + pt.num + L(' OF 5', ' DE 5')) + '</div>' +
        '<h2 class="dd-id-h2">' + esc(pt.num + '. ' + L(pt.en, pt.es)) + '</h2>' +
        '<div class="dd-id-text">' + (isEs() && BODY_ES[pt.id] ? BODY_ES[pt.id] : BODY[pt.id])(isEs()) + '</div>' +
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
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-id-back],[data-id-next],[data-id-part]') : null;
      if (!t || !panel.contains(t)) return;
      if (t.hasAttribute('data-id-back')) {
        if (!stack.length) return;
        state = stack.pop();
        render(true);
        return;
      }
      if (t.hasAttribute('data-id-next')) { go({ view: 'part', id: t.getAttribute('data-id-next') }); return; }
      if (t.getAttribute('data-id-part')) { go({ view: 'part', id: t.getAttribute('data-id-part') }); }
    });

    var langBtn = document.getElementById('v12Language');
    if (langBtn) langBtn.addEventListener('click', function () {
      setTimeout(function () { render(false); }, 140);
    });

    render(false);
  }

  function bodyFor(id, es) { return (es && BODY_ES[id] ? BODY_ES[id] : BODY[id])(es); }
  var api = { DEFINITIONS: DEFINITIONS, PARTS: PARTS, refUrl: refUrl, partById: partById, bodyFor: bodyFor };
  if (typeof document !== 'undefined' && typeof window !== 'undefined') init();
  return api;
});
