/* DeepDive 26: a connection web for any topic.
   Core builds links from curated edges, shared words, study guides, scripture
   references and the full text. The UI part replaces the map picker so a visitor
   can type any word or reference and get its own web. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TopicWeb = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function own(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  var STOP = { the: 1, a: 1, an: 1, and: 1, or: 1, of: 1, in: 1, to: 1, for: 1, with: 1, on: 1, about: 1, is: 1, are: 1, be: 1, by: 1, from: 1, as: 1, at: 1, it: 1, its: 1, that: 1, this: 1, into: 1, how: 1, what: 1, why: 1, who: 1, de: 1, la: 1, el: 1, los: 1, las: 1, y: 1, en: 1, del: 1, al: 1, que: 1, un: 1, una: 1, sobre: 1, con: 1, por: 1, para: 1, mi: 1, tu: 1, su: 1, sus: 1, mis: 1, tus: 1, lo: 1, le: 1, les: 1, se: 1, si: 1, no: 1, es: 1, son: 1, era: 1, fue: 1, ser: 1, hay: 1, como: 1, mas: 1, pero: 1, muy: 1, ya: 1, cuando: 1, donde: 1, porque: 1, tambien: 1, todo: 1, toda: 1, todos: 1, todas: 1, este: 1, esta: 1, estos: 1, estas: 1, ese: 1, esa: 1, eso: 1, entre: 1, sin: 1, ni: 1, cual: 1, cuales: 1, quien: 1, quienes: 1 };
  /* Spanish display names for the 26 study topics, used for aliases and labels. */
  var TOPIC_ES = { 'Spiritual Language & Idiolects': 'Lenguaje espiritual e idiolectos', 'The Divine Beauty of Imperfection': 'La belleza divina de la imperfecci\u00f3n', 'Caring for the Poor': 'Cuidar de los pobres', 'Neglecting the Poor': 'Desatender a los pobres', 'Racism and Prejudice': 'Racismo y prejuicios', 'Economic Equality': 'Igualdad econ\u00f3mica', 'Grace and Atonement': 'Gracia y Expiaci\u00f3n', 'Holy Ghost': 'Esp\u00edritu Santo', 'Faith': 'Fe', 'Revelation': 'Revelaci\u00f3n', 'Charity and Love': 'Caridad y amor', 'Covenants': 'Convenios', 'Pride and Humility': 'Orgullo y humildad', 'Repentance': 'Arrepentimiento', 'Justice and Mercy': 'Justicia y misericordia', 'Jesus Christ': 'Jesucristo', 'Baptism': 'Bautismo', 'Forgiveness': 'Perd\u00f3n', 'Women in the Book of Mormon': 'Las mujeres en el Libro de Morm\u00f3n', 'War and Peace': 'Guerra y paz', 'Leadership': 'Liderazgo', 'Prayer': 'Oraci\u00f3n', 'Family': 'Familia', 'Agency': 'Albedr\u00edo', 'Resurrection': 'Resurrecci\u00f3n', 'Identity and Divine Potential': 'Identidad y potencial divino' };
  /* Spanish words for topic-name words, so a Spanish map reason never quotes an
     English word such as "faith" when it explains a shared word or theme. */
  var ES_WORD = { faith: 'fe', jesus: 'jesucristo', christ: 'cristo', grace: 'gracia', atonement: 'expiación', prayer: 'oración', holy: 'santo', ghost: 'espíritu', covenants: 'convenios', repentance: 'arrepentimiento', forgiveness: 'perdón', charity: 'caridad', love: 'amor', agency: 'albedrío', justice: 'justicia', mercy: 'misericordia', revelation: 'revelación', identity: 'identidad', divine: 'divino', potential: 'potencial', women: 'mujeres', book: 'libro', mormon: 'mormón', leadership: 'liderazgo', war: 'guerra', peace: 'paz', pride: 'orgullo', humility: 'humildad', baptism: 'bautismo', resurrection: 'resurrección', family: 'familia', spiritual: 'espiritual', language: 'lenguaje', idiolects: 'idiolectos', beauty: 'belleza', imperfection: 'imperfección', caring: 'cuidado', poor: 'pobres', neglecting: 'desatender', racism: 'racismo', prejudice: 'prejuicios', economic: 'económica', equality: 'igualdad' };
  function esWord(w) { var k = String(w == null ? '' : w).toLowerCase(); return own(ES_WORD, k) ? ES_WORD[k] : w; }
  /* Spanish short names that the Topics page opens as built-in study topics.
     A map term such as "gracia" or "pobres" opens the same guide, not a custom web. */
  var ES_EXACT = { caridad: 'Charity and Love', pobres: 'Caring for the Poor', pobre: 'Caring for the Poor', 'los pobres': 'Caring for the Poor', gracia: 'Grace and Atonement' };
  function normalize(text) {
    return String(text == null ? '' : text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function clean(text) { return String(text == null ? '' : text).trim().replace(/\s+/g, ' '); }
  function tokensOf(text) { return normalize(text).split(' ').filter(function (w) { return w.length >= 2 && !own(STOP, w); }); }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hasWord(normalizedText, word) { return new RegExp('(^| )' + escapeRegExp(word) + '( |$)').test(normalizedText); }

  /* Standard works: Bible, Book of Mormon, Doctrine and Covenants, and
     Pearl of Great Price. Each row is [work, citation name, URL slug, Spanish name]. */
  var WORKS = [
    ['bofm', '1 Nephi', '1-ne', '1 Nefi'],
    ['bofm', '2 Nephi', '2-ne', '2 Nefi'],
    ['bofm', '3 Nephi', '3-ne', '3 Nefi'],
    ['bofm', '4 Nephi', '4-ne', '4 Nefi'],
    ['bofm', 'Words of Mormon', 'w-of-m', 'Palabras de Mormón'],
    ['bofm', 'Jacob', 'jacob', 'Jacob'],
    ['bofm', 'Enos', 'enos', 'Enós'],
    ['bofm', 'Jarom', 'jarom', 'Jarom'],
    ['bofm', 'Omni', 'omni', 'Omni'],
    ['bofm', 'Mosiah', 'mosiah', 'Mosíah'],
    ['bofm', 'Alma', 'alma', 'Alma'],
    ['bofm', 'Helaman', 'hel', 'Helamán'],
    ['bofm', 'Mormon', 'morm', 'Mormón'],
    ['bofm', 'Ether', 'ether', 'Éter'],
    ['bofm', 'Moroni', 'moro', 'Moroni'],
    ['ot', 'Genesis', 'gen', 'Génesis'],
    ['ot', 'Exodus', 'ex', 'Éxodo'],
    ['ot', 'Leviticus', 'lev', 'Levítico'],
    ['ot', 'Numbers', 'num', 'Números'],
    ['ot', 'Deuteronomy', 'deut', 'Deuteronomio'],
    ['ot', 'Joshua', 'josh', 'Josué'],
    ['ot', 'Judges', 'judg', 'Jueces'],
    ['ot', 'Ruth', 'ruth', 'Rut'],
    ['ot', '1 Samuel', '1-sam', '1 Samuel'],
    ['ot', '2 Samuel', '2-sam', '2 Samuel'],
    ['ot', '1 Kings', '1-kgs', '1 Reyes'],
    ['ot', '2 Kings', '2-kgs', '2 Reyes'],
    ['ot', '1 Chronicles', '1-chr', '1 Crónicas'],
    ['ot', '2 Chronicles', '2-chr', '2 Crónicas'],
    ['ot', 'Ezra', 'ezra', 'Esdras'],
    ['ot', 'Nehemiah', 'neh', 'Nehemías'],
    ['ot', 'Esther', 'esth', 'Ester'],
    ['ot', 'Job', 'job', 'Job'],
    ['ot', 'Psalm', 'ps', 'Salmos'],
    ['ot', 'Proverbs', 'prov', 'Proverbios'],
    ['ot', 'Ecclesiastes', 'eccl', 'Eclesiastés'],
    ['ot', 'Song of Solomon', 'song', 'Cantares'],
    ['ot', 'Isaiah', 'isa', 'Isaías'],
    ['ot', 'Jeremiah', 'jer', 'Jeremías'],
    ['ot', 'Lamentations', 'lam', 'Lamentaciones'],
    ['ot', 'Ezekiel', 'ezek', 'Ezequiel'],
    ['ot', 'Daniel', 'dan', 'Daniel'],
    ['ot', 'Hosea', 'hosea', 'Oseas'],
    ['ot', 'Joel', 'joel', 'Joel'],
    ['ot', 'Amos', 'amos', 'Amós'],
    ['ot', 'Obadiah', 'obad', 'Obadías'],
    ['ot', 'Jonah', 'jonah', 'Jonás'],
    ['ot', 'Micah', 'micah', 'Miqueas'],
    ['ot', 'Nahum', 'nahum', 'Nahúm'],
    ['ot', 'Habakkuk', 'hab', 'Habacuc'],
    ['ot', 'Zephaniah', 'zeph', 'Sofonías'],
    ['ot', 'Haggai', 'hag', 'Hageo'],
    ['ot', 'Zechariah', 'zech', 'Zacarías'],
    ['ot', 'Malachi', 'mal', 'Malaquías'],
    ['nt', 'Matthew', 'matt', 'Mateo'],
    ['nt', 'Mark', 'mark', 'Marcos'],
    ['nt', 'Luke', 'luke', 'Lucas'],
    ['nt', 'John', 'john', 'Juan'],
    ['nt', 'Acts', 'acts', 'Hechos'],
    ['nt', 'Romans', 'rom', 'Romanos'],
    ['nt', '1 Corinthians', '1-cor', '1 Corintios'],
    ['nt', '2 Corinthians', '2-cor', '2 Corintios'],
    ['nt', 'Galatians', 'gal', 'Gálatas'],
    ['nt', 'Ephesians', 'eph', 'Efesios'],
    ['nt', 'Philippians', 'philip', 'Filipenses'],
    ['nt', 'Colossians', 'col', 'Colosenses'],
    ['nt', '1 Thessalonians', '1-thess', '1 Tesalonicenses'],
    ['nt', '2 Thessalonians', '2-thess', '2 Tesalonicenses'],
    ['nt', '1 Timothy', '1-tim', '1 Timoteo'],
    ['nt', '2 Timothy', '2-tim', '2 Timoteo'],
    ['nt', 'Titus', 'titus', 'Tito'],
    ['nt', 'Philemon', 'philem', 'Filemón'],
    ['nt', 'Hebrews', 'heb', 'Hebreos'],
    ['nt', 'James', 'james', 'Santiago'],
    ['nt', '1 Peter', '1-pet', '1 Pedro'],
    ['nt', '2 Peter', '2-pet', '2 Pedro'],
    ['nt', '1 John', '1-john', '1 Juan'],
    ['nt', '2 John', '2-john', '2 Juan'],
    ['nt', '3 John', '3-john', '3 Juan'],
    ['nt', 'Jude', 'jude', 'Judas'],
    ['nt', 'Revelation', 'rev', 'Apocalipsis'],
    ['dc', 'D&C', 'dc', 'DyC'],
    ['pgp', 'Moses', 'moses', 'Moisés'],
    ['pgp', 'Abraham', 'abr', 'Abraham'],
    ['pgp', 'Joseph Smith—Matthew', 'js-m', 'José Smith—Mateo'],
    ['pgp', 'Joseph Smith—History', 'js-h', 'José Smith—Historia'],
    ['pgp', 'Articles of Faith', 'a-of-f', 'Artículos de Fe']
  ];
  var SLUGS = Object.create(null), ES_NAME = Object.create(null), aliasToCanon = Object.create(null);
  function stripAccents(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function addAlias(a, canon) { if (a) aliasToCanon[String(a).toLowerCase()] = canon; }
  WORKS.forEach(function (w) {
    var group = w[0], name = w[1], slug = w[2], es = w[3];
    var prefix = group === 'bofm' ? 'bofm/' : group === 'dc' ? 'dc-testament/' : group + '/';
    SLUGS[name] = prefix + slug;
    ES_NAME[name] = es;
    var variants = [name, es];
    [name, es].forEach(function (v) {
      if (v.indexOf('\u2014') >= 0) variants.push(v.replace(/\u2014/g, '-'), v.replace(/\u2014/g, ' '));
    });
    variants.slice().forEach(function (v) { variants.push(stripAccents(v)); });
    variants.forEach(function (v) { addAlias(v, name); });
  });
  /* Common alternate names. */
  [['Psalms', 'Psalm'], ['Song of Songs', 'Song of Solomon'], ['Doctrine and Covenants', 'D&C'],
   ['Doctrine & Covenants', 'D&C'], ['D and C', 'D&C'], ['DC', 'D&C'], ['A of F', 'Articles of Faith'],
   ['JS-H', 'Joseph Smith—History'], ['JS—H', 'Joseph Smith—History'], ['JS-M', 'Joseph Smith—Matthew'], ['JS—M', 'Joseph Smith—Matthew']
  ].forEach(function (p) { addAlias(p[0], p[1]); });
  var ALIAS_PATTERN = Object.keys(aliasToCanon).sort(function (a, b) { return b.length - a.length; }).map(escapeRegExp).join('|');
  var BOOK_PATTERN = new RegExp('^(' + ALIAS_PATTERN + ')\\b\\s*(\\d+)?(?:\\s*:\\s*(\\d+(?:\\s*[-\\u2013]\\s*\\d+)?))?', 'i');
  var REF_TEXT = new RegExp('(^|[^A-Za-z0-9\\u00c0-\\u024f])(' + ALIAS_PATTERN + ')\\s+(\\d+)(?:\\s*:\\s*(\\d+(?:\\s*[-\\u2013]\\s*\\d+)?))?', 'i');

  function parseReference(input) {
    var m = clean(input).match(BOOK_PATTERN);
    if (!m) return null;
    var book = aliasToCanon[m[1].toLowerCase()];
    if (!book) return null;
    var chapter = m[2] ? Number(m[2]) : null;
    var verses = m[3] ? m[3].replace(/\s+/g, '') : null;
    return { book: book, chapter: chapter, verses: verses, label: book + (chapter ? ' ' + chapter : '') + (verses ? ':' + verses : '') };
  }
  function refParts(ref) {
    var m = String(ref || '').match(/^(.+?)\s+(\d+)(?::\s*(\d+(?:\s*[-\u2013]\s*\d+)?))?/);
    if (!m) return null;
    return { book: m[1], chapter: Number(m[2]), verses: m[3] ? m[3].replace(/\s+/g, '') : null, chapterKey: m[1] + ' ' + m[2] };
  }
  /* Find the first chapter or verse reference shown in a reason, in English or Spanish. */
  function referenceFromText(text) {
    var m = clean(text).match(REF_TEXT);
    if (!m) return null;
    var book = aliasToCanon[m[2].toLowerCase()];
    if (!book) return null;
    var ref = book + ' ' + m[3];
    if (m[4]) ref += ':' + m[4].replace(/\s+/g, '');
    return ref;
  }
  function locRef(ref, spanish) {
    if (!spanish) return ref;
    var m = String(ref).match(/^(.+?)(\s+\d+[\s\S]*)$/);
    return m ? (ES_NAME[m[1]] || m[1]) + m[2] : ref;
  }
  function verseUrl(ref, lang) {
    var m = clean(ref || '').match(/^(.+?)\s+(\d+)(?::\s*(\d+))?/);
    if (!m) return '';
    var slug = SLUGS[m[1]];
    if (!slug) return '';
    var base = 'https://www.churchofjesuschrist.org/study/scriptures/' + slug + '/' + m[2] + '?lang=' + (lang === 'spa' ? 'spa' : 'eng');
    if (!m[3]) return base;
    return base + '&id=p' + m[3] + '#p' + m[3];
  }
  function matchPages(pages, phrase) {
    var q = clean(phrase).toLowerCase();
    if (!q || !Array.isArray(pages)) return { count: 0, first: [] };
    var found = [];
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (p && typeof p.t === 'string' && p.t.toLowerCase().indexOf(q) !== -1) found.push(p.p);
    }
    return { count: found.length, first: found.slice(0, 3) };
  }

  function words(spanish) {
    if (spanish) return {
      nameMatch: function (f) { return 'Su nombre coincide con \u00ab' + f + '\u00bb.'; },
      sharesWord: function (w) { return 'Comparte la palabra \u00ab' + w + '\u00bb con tu tema.'; },
      guideMentions: function (f) { return 'Su gu\u00eda de estudio menciona \u00ab' + f + '\u00bb.'; },
      guideDiscusses: function (w) { return 'Su gu\u00eda de estudio trata \u00ab' + w + '\u00bb.'; },
      includesVerse: function (r) { return 'Incluye ' + locRef(r, true) + '.'; },
      includesChapter: function (b, c) { return 'Incluye pasajes de ' + locRef(b + ' ' + c, true) + '.'; },
      containsRefs: function (n, b) { return 'Contiene ' + n + (n === 1 ? ' referencia' : ' referencias') + ' de ' + (ES_NAME[b] || b) + '.'; },
      sharesContext: function (c) { return 'Lee el mismo contexto del pasaje: ' + locRef(c, true) + '.'; },
      sharesContextWith: function (c, t) { return 'Comparte el contexto de ' + locRef(c, true) + ' con \u00ab' + t + '\u00bb.'; },
      connectedThrough: function (t, w) { return 'Conectado por \u00ab' + t + '\u00bb: ' + w; },
      sharesTheme: function (w) { return 'Comparte la palabra tem\u00e1tica \u00ab' + w + '\u00bb.'; },
      passageDiscusses: function (c, w) { return 'Un pasaje que estudia (' + locRef(c, true) + ') trata \u00ab' + w + '\u00bb.'; },
      guideRelated: function (f) { return 'Su gu\u00eda de estudio contiene una forma relacionada de \u00ab' + f + '\u00bb.'; },
      passageRelated: function (c, f) { return 'Un pasaje que estudia (' + locRef(c, true) + ') contiene una forma relacionada de \u00ab' + f + '\u00bb.'; }
    };
    return {
      nameMatch: function (f) { return 'Its name matches \u201c' + f + '\u201d.'; },
      sharesWord: function (w) { return 'Shares the word \u201c' + w + '\u201d with your topic.'; },
      guideMentions: function (f) { return 'Its study guide mentions \u201c' + f + '\u201d.'; },
      guideDiscusses: function (w) { return 'Its study guide discusses \u201c' + w + '\u201d.'; },
      includesVerse: function (r) { return 'Includes ' + r + '.'; },
      includesChapter: function (b, c) { return 'Includes passages from ' + b + ' ' + c + '.'; },
      containsRefs: function (n, b) { return 'Contains ' + n + ' reference' + (n === 1 ? '' : 's') + ' from ' + b + '.'; },
      sharesContext: function (c) { return 'Reads the same passage context, ' + c + '.'; },
      sharesContextWith: function (c, t) { return 'Shares the passage context of ' + c + ' with \u201c' + t + '\u201d.'; },
      connectedThrough: function (t, w) { return 'Connected through \u201c' + t + '\u201d: ' + w; },
      sharesTheme: function (w) { return 'Shares the theme word \u201c' + w + '\u201d.'; },
      passageDiscusses: function (c, w) { return 'A passage it studies (' + c + ') discusses \u201c' + w + '\u201d.'; },
      guideRelated: function (f) { return 'Its study guide contains a related form of \u201c' + f + '\u201d.'; },
      passageRelated: function (c, f) { return 'A passage it studies (' + c + ') contains a related form of \u201c' + f + '\u201d.'; }
    };
  }

  function build(input, data, options) {
    data = data || {};
    options = options || {};
    var topics = data.topics || {};
    var guides = data.guides || {};
    var edges = data.edges || [];
    var chapters = data.chapters || {};
    var names = Object.keys(topics);
    var focus = clean(input);
    if (!focus) return null;
    var nfocus = normalize(focus);
    var ft = tokensOf(focus);
    var ref = parseReference(focus);
    var spanish = !!options.spanish;
    var label = typeof options.label === 'function' ? options.label : function (t) { return spanish ? (own(TOPIC_ES, t) ? TOPIC_ES[t] : t) : t; };
    var W = words(spanish);
    var guidesEs = data.guidesEs || {};

    var exact = null;
    for (var i = 0; i < names.length; i++) if (normalize(names[i]) === nfocus) { exact = names[i]; break; }
    if (!exact && spanish) for (var i = 0; i < names.length; i++) if (own(TOPIC_ES, names[i]) && normalize(TOPIC_ES[names[i]]) === nfocus) { exact = names[i]; break; }
    if (!exact && spanish && own(ES_EXACT, nfocus) && own(topics, ES_EXACT[nfocus])) exact = ES_EXACT[nfocus];

    var base = Object.create(null);
    function add(topic, score, why, kind) {
      if (!topic || topic === exact || !own(topics, topic)) return;
      var cur = own(base, topic) ? base[topic] : null;
      if (!cur || score > cur.score) base[topic] = { topic: topic, score: score, why: why, kind: kind };
    }
    function edgeWhy(e) { return (options.spanish && e[3]) ? e[3] : e[2]; }
    function edgesOf(topic) {
      var list = [];
      for (var i = 0; i < edges.length; i++) if (edges[i][0] === topic || edges[i][1] === topic) list.push({ other: edges[i][0] === topic ? edges[i][1] : edges[i][0], edge: edges[i] });
      return list;
    }

    if (exact) {
      /* Curated edges first, then links found from shared words, guides and passages. */
      edgesOf(exact).forEach(function (x, idx) { add(x.other, 60 - idx, edgeWhy(x.edge), 'curated'); });
      var exactTokens = tokensOf(exact);
      var exactGuide = normalize((own(guides, exact) ? guides[exact] : []).join(' '));
      var exactRefs = (own(topics, exact) ? topics[exact] : []).map(refParts).filter(Boolean);
      var exactChapters = Object.create(null);
      exactRefs.forEach(function (r) { exactChapters[r.chapterKey] = r; });
      names.forEach(function (t) {
        if (t === exact) return;
        var reasons = [];
        var tn = normalize(t);
        var sharedWord = null;
        for (var a = 0; a < exactTokens.length; a++) if (hasWord(tn, exactTokens[a])) { sharedWord = exactTokens[a]; break; }
        if (!sharedWord) {
          var tTokens = tokensOf(t);
          for (var b = 0; b < tTokens.length; b++) if (tTokens[b].length >= 4 && hasWord(normalize(exact), tTokens[b])) { sharedWord = tTokens[b]; break; }
        }
        if (sharedWord) reasons.push({ score: 3, why: W.sharesWord(spanish ? esWord(sharedWord) : sharedWord) });
        var tRefs = (own(topics, t) ? topics[t] : []).map(refParts).filter(Boolean);
        var sharedContext = null;
        tRefs.forEach(function (r) { if (!sharedContext && exactChapters[r.chapterKey]) sharedContext = r; });
        if (sharedContext) reasons.push({ score: 2, why: W.sharesContext(sharedContext.chapterKey) });
        var tGuide = normalize((own(guides, t) ? guides[t] : []).join(' '));
        var guideWord = null;
        for (var c = 0; c < exactTokens.length; c++) if (exactTokens[c].length >= 4 && hasWord(tGuide, exactTokens[c])) { guideWord = exactTokens[c]; break; }
        if (guideWord) reasons.push({ score: 2, why: W.guideDiscusses(spanish ? esWord(guideWord) : guideWord) });
        var nameWord = null;
        var tTokens2 = tokensOf(t);
        for (var d = 0; d < tTokens2.length; d++) if (tTokens2[d].length >= 4 && hasWord(exactGuide, tTokens2[d])) { nameWord = tTokens2[d]; break; }
        if (nameWord) reasons.push({ score: 2, why: W.sharesTheme(spanish ? esWord(nameWord) : nameWord) });
        if (!reasons.length) return;
        var total = 0;
        reasons.forEach(function (r) { total += r.score; });
        reasons.sort(function (x, y) { return y.score - x.score; });
        var cur = own(base, t) ? base[t] : null;
        if (!cur || total > cur.score) add(t, total, reasons[0].why, 'derived');
      });
      /* One step out along curated links, so the web can grow beyond direct neighbours. */
      Object.keys(base).filter(function (t) { return base[t].kind === 'curated'; }).forEach(function (s) {
        edgesOf(s).forEach(function (x) {
          if (!own(base, x.other)) add(x.other, 1, W.connectedThrough(label(s), edgeWhy(x.edge)), 'edge');
        });
      });
    } else {
      /* Loose roots catch simple word pairs such as anxiety / anxious. */
      var roots = ft.filter(function (w) { return w.length >= 5; }).map(function (w) { return escapeRegExp(w.slice(0, 4)); });
      var looseHit = function (text) {
        for (var r = 0; r < roots.length; r++) if (new RegExp('(^| )' + roots[r] + '[a-z]*').test(text)) return true;
        return false;
      };
      names.forEach(function (t) {
        var reasons = [];
        var tn = normalize(t);
        if (nfocus.length >= 3 && (tn.indexOf(nfocus) !== -1 || nfocus.indexOf(tn) !== -1)) {
          reasons.push({ score: 8, why: W.nameMatch(focus), kind: 'name' });
        }
        var tnEs = spanish ? normalize(own(TOPIC_ES, t) ? TOPIC_ES[t] : '') : '';
        if (tnEs && nfocus.length >= 3 && (tnEs.indexOf(nfocus) !== -1 || nfocus.indexOf(tnEs) !== -1)) {
          reasons.push({ score: 8, why: W.nameMatch(focus), kind: 'name' });
        }
        var wordHit = null;
        ft.forEach(function (w) { if (!wordHit && hasWord(tn, w)) wordHit = w; });
        if (wordHit) reasons.push({ score: 5, why: W.sharesWord(spanish ? esWord(wordHit) : wordHit), kind: 'name' });
        if (spanish) {
          var esWordHit = null;
          ft.forEach(function (w) { if (!esWordHit && hasWord(tnEs, w)) esWordHit = w; });
          if (esWordHit) reasons.push({ score: 5, why: W.sharesWord(esWordHit), kind: 'name' });
        }
        var reverseHit = null;
        tokensOf(t).forEach(function (w) { if (!reverseHit && w.length >= 4 && hasWord(nfocus, w)) reverseHit = w; });
        if (spanish) tokensOf(own(TOPIC_ES, t) ? TOPIC_ES[t] : '').forEach(function (w) { if (!reverseHit && w.length >= 4 && hasWord(nfocus, w)) reverseHit = w; });
        if (reverseHit) reasons.push({ score: 3, why: W.sharesWord(spanish ? esWord(reverseHit) : reverseHit), kind: 'name' });
        var gn = normalize((own(guides, t) ? guides[t] : []).join(' '));
        if (nfocus.length >= 4 && hasWord(gn, nfocus)) {
          reasons.push({ score: 4, why: W.guideMentions(focus), kind: 'guide' });
        } else {
          var guideHit = null;
          ft.forEach(function (w) { if (!guideHit && w.length >= 3 && hasWord(gn, w)) guideHit = w; });
          if (guideHit) reasons.push({ score: 2, why: W.guideDiscusses(spanish ? esWord(guideHit) : guideHit), kind: 'guide' });
          else if (roots.length && looseHit(gn)) reasons.push({ score: 1, why: W.guideRelated(focus), kind: 'guide' });
        }
        if (spanish && own(guidesEs, t) && guidesEs[t] && guidesEs[t].length) {
          var gnEs = normalize(guidesEs[t].join(' '));
          if (nfocus.length >= 4 && hasWord(gnEs, nfocus)) {
            reasons.push({ score: 4, why: W.guideMentions(focus), kind: 'guide' });
          } else {
            var guideEsHit = null;
            ft.forEach(function (w) { if (!guideEsHit && w.length >= 3 && hasWord(gnEs, w)) guideEsHit = w; });
            if (guideEsHit) reasons.push({ score: 2, why: W.guideDiscusses(guideEsHit), kind: 'guide' });
            else if (roots.length && looseHit(gnEs)) reasons.push({ score: 1, why: W.guideRelated(focus), kind: 'guide' });
          }
        }
        /* Passage summaries that go with this topic's references. */
        var chapterHit = null, chapterWord = null, looseChapter = null;
        (own(topics, t) ? topics[t] : []).map(refParts).filter(Boolean).forEach(function (r) {
          if (chapterHit) return;
          var sum = own(chapters, r.chapterKey) ? chapters[r.chapterKey] : null;
          if (!sum) return;
          var sn = normalize(sum);
          if (nfocus.length >= 4 && hasWord(sn, nfocus)) { chapterHit = r.chapterKey; chapterWord = focus; return; }
          for (var q = 0; q < ft.length; q++) if (ft[q].length >= 3 && hasWord(sn, ft[q])) { chapterHit = r.chapterKey; chapterWord = ft[q]; break; }
          if (!chapterHit && !looseChapter && roots.length && looseHit(sn)) looseChapter = r.chapterKey;
        });
        if (chapterHit) reasons.push({ score: chapterWord === focus ? 3 : 1, why: W.passageDiscusses(chapterHit, spanish ? esWord(chapterWord) : chapterWord), kind: 'passage' });
        else if (looseChapter) reasons.push({ score: 1, why: W.passageRelated(looseChapter, focus), kind: 'passage' });
        if (ref) {
          var tRefs = (own(topics, t) ? topics[t] : []).map(refParts).filter(Boolean);
          var bookHits = tRefs.filter(function (r) { return normalize(r.book) === normalize(ref.book); });
          if (bookHits.length) {
            var hitsChapter = ref.chapter != null ? bookHits.filter(function (r) { return r.chapter === ref.chapter; })[0] : null;
            var refScore = Math.min(6, bookHits.length * 3);
            var refWhy = W.containsRefs(bookHits.length, bookHits[0].book);
            if (hitsChapter) {
              refScore += 4;
              if (ref.verses && hitsChapter.verses === ref.verses) refScore += 6;
              refWhy = hitsChapter.verses ? W.includesVerse(hitsChapter.book + ' ' + hitsChapter.chapter + ':' + hitsChapter.verses) : W.includesChapter(hitsChapter.book, hitsChapter.chapter);
            }
            reasons.push({ score: refScore, why: refWhy, kind: 'reference' });
          }
        }
        if (!reasons.length) return;
        var total = 0;
        reasons.forEach(function (r) { total += r.score; });
        reasons.sort(function (x, y) { return y.score - x.score; });
        add(t, total, reasons[0].why, reasons[0].kind);
      });
      /* Grow the web: neighbours of strong matches, then topics that share a passage context with them. */
      var seeds = Object.keys(base).sort(function (a, b) { return base[b].score - base[a].score; }).slice(0, 4);
      seeds.forEach(function (s) {
        var score = Math.max(1, Math.round(base[s].score / 3));
        edgesOf(s).forEach(function (x) {
          if (!own(base, x.other)) add(x.other, score, W.connectedThrough(label(s), edgeWhy(x.edge)), 'edge');
        });
      });
      seeds.forEach(function (s) {
        var seedChapters = Object.create(null);
        (own(topics, s) ? topics[s] : []).map(refParts).filter(Boolean).forEach(function (r) { seedChapters[r.chapterKey] = r; });
        names.forEach(function (t) {
          if (own(base, t)) return;
          var shared = null;
          (own(topics, t) ? topics[t] : []).map(refParts).filter(Boolean).forEach(function (r) { if (!shared && seedChapters[r.chapterKey]) shared = r; });
          if (shared) add(t, 1, W.sharesContextWith(shared.chapterKey, label(s)), 'derived');
        });
      });
    }

    var matches = Object.keys(base).map(function (t) { return base[t]; }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.topic < b.topic ? -1 : 1;
    });

    matches.forEach(function (m) { m.ref = referenceFromText(m.why); });

    return {
      focus: focus,
      kind: exact ? 'builtin' : 'custom',
      exact: exact,
      matches: matches,
      fullText: matchPages(data.pages, options.fullTextQuery || focus)
    };
  }

  return { build: build, parseReference: parseReference, referenceFromText: referenceFromText, verseUrl: verseUrl, matchPages: matchPages, normalize: normalize, tokensOf: tokensOf, topicEs: TOPIC_ES };
});

/* ------------------------------------------------------------------ */
/* Browser UI: works with the page elements created by index.html.     */
/* ------------------------------------------------------------------ */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  var api = window.TopicWeb;

  var ES_NAMES = { 'Spiritual Language & Idiolects': 'Lenguaje espiritual e idiolectos', 'The Divine Beauty of Imperfection': 'La belleza divina de la imperfecci\u00f3n', 'Caring for the Poor': 'Cuidar de los pobres', 'Neglecting the Poor': 'Desatender a los pobres', 'Racism and Prejudice': 'Racismo y prejuicios', 'Economic Equality': 'Igualdad econ\u00f3mica', 'Grace and Atonement': 'Gracia y Expiaci\u00f3n', 'Holy Ghost': 'Esp\u00edritu Santo', 'Faith': 'Fe', 'Revelation': 'Revelaci\u00f3n', 'Charity and Love': 'Caridad y amor', 'Covenants': 'Convenios', 'Pride and Humility': 'Orgullo y humildad', 'Repentance': 'Arrepentimiento', 'Justice and Mercy': 'Justicia y misericordia', 'Jesus Christ': 'Jesucristo', 'Baptism': 'Bautismo', 'Forgiveness': 'Perd\u00f3n', 'Women in the Book of Mormon': 'Las mujeres en el Libro de Morm\u00f3n', 'War and Peace': 'Guerra y paz', 'Leadership': 'Liderazgo', 'Prayer': 'Oraci\u00f3n', 'Family': 'Familia', 'Agency': 'Albedr\u00edo', 'Resurrection': 'Resurrecci\u00f3n', 'Identity and Divine Potential': 'Identidad y potencial divino' };
  var palette = ['#4fe4ff', '#e6a5ff', '#ffc77c', '#65f0b4', '#ff84b6', '#93a6ff', '#ffe38a'];

  function start() {
    if (!api) return;
    var $ = function (id) { return document.getElementById(id); };
    var canvas = $('v9MapCanvas'), details = $('v9MapDetails'), select = $('v9MapTopic');
    if (!canvas || !details || !select) return;
    var es = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
    var L = function (en, sp) { return es() ? sp : en; };
    var display = function (t) { return es() ? (Object.prototype.hasOwnProperty.call(ES_NAMES, t) ? ES_NAMES[t] : t) : t; };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var key = function (t) { return String(t == null ? '' : t).toLowerCase(); };

    /* Small styles for the new controls. */
    var style = document.createElement('style');
    style.textContent = [
      '.v26-builder{margin:14px 0 2px}.v26-builder label{display:block;font-size:13px;font-weight:650;color:#c6d2ee;margin:0 0 6px}.v26-builder .flex{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.v26-builder input{flex:1;min-width:200px}.v26-study-web{margin:10px 0 4px}',
      '.v26-examples{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 2px;font-size:12.5px}.v26-try{color:#9fb0e6;font-weight:700}.v26-examples button{background:#172a46;border:1px solid #48627c;color:#cfe6ff;border-radius:999px;padding:4px 11px;font-size:12.5px;cursor:pointer}.v26-examples button:hover{border-color:#8fb0dc;background:#22395b}',
      '#v9MapDetails h3{margin:0 0 4px;font:700 24px Georgia,serif;color:#ffe7ac}.v26-titlebar{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;margin-bottom:4px}.v26-titlebar h3{margin:0}.v26-badge{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#12203a;background:#f0c878;border-radius:999px;padding:3px 9px}.v26-badge.custom{background:#8fd8e8}.v26-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.v26-chip{font-size:12.5px;font-weight:650;color:#cfe0f7;background:#122a44;border:1px solid #3f5a7c;border-radius:999px;padding:3px 10px}',
      '.v26-back{background:transparent;border:1px solid #48627c;color:#cfe0f7;border-radius:999px;padding:5px 12px;font-size:13px;margin:0 0 10px;cursor:pointer}.v26-back:hover{border-color:#8fb0dc;background:#22395b}.v26-history{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.v26-history .v26-back{margin:0}.v18-atlas.v19-fullscreen #v26Details,.v18-atlas:fullscreen #v26Details{display:none!important}',
      '.v26-list{display:flex;flex-direction:column;gap:8px;margin-top:4px}.v26-conn{display:flex;gap:8px;align-items:stretch}.v26-conn a.v26-verse{flex:1;margin:0}.v26-follow{flex:0 0 44px;min-width:44px;border-radius:12px;border:1px solid #48627c;background:#1a3249;color:#ffe1a5;font-size:17px;cursor:pointer;line-height:1}.v26-follow:hover{border-color:#8fb0dc;background:#25405f}',
      '.v9-related{display:block;width:100%;text-align:left;margin:0;background:#1a3249;border:1px solid #48627c;border-radius:12px;padding:12px 14px;color:#e9efff;cursor:pointer;text-decoration:none;transition:border-color .15s,background .15s}.v9-related:hover,.v9-related:focus-visible{border-color:#8fb0dc;background:#20395a}.v26-body{display:flex;gap:10px;align-items:flex-start}.v26-dot{flex:0 0 10px;width:10px;height:10px;border-radius:50%;margin-top:6px}.v26-text{min-width:0}.v9-related strong{display:block;color:#fff3d6;font-size:15px}.v9-related span{display:block;font-size:13px;color:#d4e1e8;margin-top:4px}.v26-open{display:block;font-style:normal;font-size:12.5px;font-weight:700;color:#ffe1a5;margin-top:6px}',
      '.v26-empty{border:1px dashed #48627c;border-radius:12px;padding:14px;background:#16293f;color:#d4e1e8;font-size:13.5px;margin:4px 0 10px}.v26-empty p{margin:0 0 8px}.v26-actions{margin-top:14px}',
      '.star-pick{transform-box:fill-box;transform-origin:center;animation:v26in .45s cubic-bezier(.2,.9,.3,1.15) both}.star-core-group{transform-box:fill-box;transform-origin:center;transition:transform .18s ease}.star-pick:hover .star-core-group,.star-pick:focus-visible .star-core-group{transform:scale(1.16)}.star-orbit{transform-box:fill-box;transform-origin:center;animation:v26spin 28s linear infinite}.v26-edge-glow{animation:v26fade .9s ease-out both}',
      '@keyframes v26in{from{opacity:0;transform:scale(.35)}to{opacity:1;transform:scale(1)}}@keyframes v26fade{from{opacity:0}to{opacity:1}}@keyframes v26spin{to{transform:rotate(360deg)}}',
      '@media(prefers-reduced-motion:reduce){.star-pick,.v26-edge-glow,.star-orbit{animation:none!important}}',
      'body.v11-light .v26-builder label{color:#3d5068}body.v11-light .v26-chip{background:#e7eef8;border-color:#c4d0e4;color:#2a3b55}body.v11-light .v26-badge.custom{background:#bfe8f2;color:#12313c}body.v11-light .v26-back{color:#22364f;border-color:#c4d0e4}body.v11-light .v9-related,body.v11-light .v26-follow{background:#eef3fa;color:#22364f;border-color:#c4d0e4}body.v11-light .v9-related strong,body.v11-light .v9-related span,body.v11-light a.v26-verse strong,body.v11-light a.v26-verse span{color:#22364f}body.v11-light .v26-open{color:#7a4e0e}body.v11-light #v9MapDetails h3{color:#7a4e0e}body.v11-light .v26-empty{background:#f2f6fb;border-color:#c4d0e4;color:#2a3b55}body.v11-light .v26-examples button{background:#eef3fa;border-color:#c4d0e4;color:#22364f}'
    ].join('');
    document.head.appendChild(style);

    /* Typed-topic controls for the map. */
    var builder = document.createElement('div');
    builder.className = 'v26-builder';
    function exampleTerms() { return es() ? ['gracia', 'caridad', 'pobres', 'Juan 3:16'] : ['grace', 'charity', 'poor', 'Alma 32:21']; }
    function exampleChips() {
      return '<div class="v26-examples"><span class="v26-try">' + L('Try:', 'Prueba:') + '</span>' + exampleTerms().map(function (t) { return '<button type="button" data-v26-example="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    }
    function bindExamples() {
      builder.querySelectorAll('[data-v26-example]').forEach(function (b) { b.onclick = function () { openWeb(b.getAttribute('data-v26-example')); }; });
    }
    builder.innerHTML = '<label for="v26TopicInput">' + L('Or type any topic, word, or reference', 'O escribe cualquier tema, palabra o referencia') + '</label><div class="flex"><input id="v26TopicInput" autocomplete="off" placeholder="' + L('For example: grace, Alma 32:21, poor', 'Por ejemplo: gracia, Juan 3:16, pobres') + '"><button type="button" class="primary" id="v26Build">' + L('Build the web \u2726', 'Crear la red \u2726') + '</button></div>' + exampleChips();
    if (select.parentNode) select.parentNode.insertBefore(builder, select.nextSibling);
    var input = $('v26TopicInput'), buildBtn = $('v26Build');
    bindExamples();

    /* A visible way to reach the details below the map. */
    var toolbar = document.querySelector('.v18-toolbar');
    if (toolbar && !$('v26Details')) {
      var jump = document.createElement('button');
      jump.type = 'button'; jump.id = 'v26Details';
      toolbar.appendChild(jump);
      jump.onclick = function () { revealDetails(); };
    }
    function revealDetails() {
      var d = $('v9MapDetails');
      if (!d) return;
      if (typeof window.ddReveal === 'function') window.ddReveal(d, true);
      else if (d.scrollIntoView) { try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
    }

    /* Button in the search tab: turn a full-text search into a web. */
    var searchBtn = $('searchBtn'), searchInput = $('searchInput');
    if (searchBtn && searchBtn.parentNode) {
      var mapSearch = document.createElement('button');
      mapSearch.type = 'button'; mapSearch.id = 'v26MapSearch';
      mapSearch.textContent = L('Build connection web', 'Crear red de conexiones');
      searchBtn.parentNode.insertBefore(mapSearch, searchBtn.nextSibling);
      mapSearch.onclick = function () {
        var q = searchInput ? searchInput.value.trim() : '';
        if (!q) { if (searchInput) searchInput.focus(); return; }
        openWeb(q);
      };
    }

    /* Button in the topics panel: open the web for the topic being studied. */
    var studyIntro = $('studyIntro');
    if (studyIntro && studyIntro.parentNode) {
      var studyWeb = document.createElement('div');
      studyWeb.className = 'v26-study-web';
      studyWeb.innerHTML = '<button type="button" id="v26StudyWeb">' + L('Build the connection web \u2726', 'Crear la red de conexiones \u2726') + '</button>';
      studyIntro.parentNode.insertBefore(studyWeb, studyIntro.nextSibling);
      $('v26StudyWeb').onclick = function () {
        var t = $('studyTitle') ? $('studyTitle').textContent.trim() : '';
        if (!t || t === L('Choose a topic to begin', 'Elige un tema para comenzar')) return;
        var key = null;
        if (typeof TOPICS !== 'undefined') {
          if (Object.prototype.hasOwnProperty.call(TOPICS, t)) key = t;
          else if (api.topicEs) { for (var k in api.topicEs) if (api.topicEs[k] === t) { key = k; break; } }
          if (!key) { var nt = api.normalize(t); for (var k2 in TOPICS) if (api.normalize(k2) === nt) { key = k2; break; } }
        }
        openWeb(key || t);
      };
    }

    var currentFocus = '', WEB_KEY = 'deepdive-web-topic', historyStack = [], forwardStack = [], showAllTopics = false, lastWeb = null;
    function remember(q) { try { localStorage.setItem(WEB_KEY, q); } catch (e) {} }
    function recall() { try { return localStorage.getItem(WEB_KEY) || ''; } catch (e) { return ''; } }
    function getData() {
      return {
        topics: typeof TOPICS !== 'undefined' ? TOPICS : {},
        guides: typeof STUDY_GUIDES !== 'undefined' ? STUDY_GUIDES : {},
        edges: typeof V9_EDGES !== 'undefined' ? V9_EDGES : [],
        chapters: typeof CHAPTER_SUMMARIES !== 'undefined' ? CHAPTER_SUMMARIES : {},
        guidesEs: (typeof window.DEEP_ES !== 'undefined' && window.DEEP_ES.guides) ? window.DEEP_ES.guides : {},
        pages: typeof pages !== 'undefined' && Array.isArray(pages) ? pages : [],
        spanish: es(),
        label: display
      };
    }
    function buildFor(term) {
      var data = getData();
      var fq = (data.spanish && window.VerseSearch && typeof VerseSearch.translateQuery === 'function') ? VerseSearch.translateQuery(term) : term;
      return api.build(term, data, { spanish: data.spanish, label: display, fullTextQuery: fq });
    }
    function openWeb(q) {
      if (typeof tab === 'function') tab('map');
      if (input) input.value = q;
      render(q, 'new', true);
    }
    window.v26OpenWeb = openWeb;
    function openSearch(q) {
      if (typeof tab === 'function') tab('search');
      var si = $('searchInput');
      if (si) {
        si.value = q;
        if (typeof search === 'function') search();
      }
    }

    function wrapLabel(text, width) {
      var parts = String(text).split(/\s+/), lines = [], line = '';
      for (var i = 0; i < parts.length; i++) {
        var w = parts[i];
        if (line && (line + ' ' + w).length > width) { lines.push(line); line = w; }
        else line = line ? line + ' ' + w : w;
      }
      if (line) lines.push(line);
      if (lines.length > 3) { lines = lines.slice(0, 3); lines[2] = lines[2].replace(/\s+\S*$/, '') + '\u2026'; }
      return lines;
    }

    function drawAtlas(web) {
      var direct = web.matches.slice(0, 6);
      var centerTopic = web.exact || web.focus;
      var points = [{ topic: centerTopic, x: 500, y: 338, tier: 0, color: '#ffe7a2', why: '' }];
      var taken = {};
      taken[key(centerTopic)] = true;
      direct.forEach(function (item, i) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, direct.length);
        taken[key(item.topic)] = true;
        points.push({ topic: item.topic, x: 500 + 240 * Math.cos(a), y: 338 + 212 * Math.sin(a), tier: 1, parent: centerTopic, color: palette[i % palette.length], why: item.why });
      });
      /* Place outer stars around their parent, pushing them apart so labels stay readable. */
      var outer = 0, outerPoints = [];
      function farEnough(x, y, min) {
        for (var q = 0; q < outerPoints.length; q++) if (Math.sqrt((outerPoints[q].x - x) * (outerPoints[q].x - x) + (outerPoints[q].y - y) * (outerPoints[q].y - y)) < min) return false;
        return true;
      }
      points.filter(function (p) { return p.tier === 1; }).forEach(function (primary) {
        var rel = buildFor(primary.topic).matches.filter(function (x) { return !taken[key(x.topic)]; }).slice(0, 2);
        rel.forEach(function (item) {
          taken[key(item.topic)] = true;
          var baseAngle = Math.atan2(primary.y - 338, primary.x - 500);
          var offsets = [-0.24, 0.24, -0.55, 0.55, -0.9, 0.9, 0, 1.25, -1.25];
          var placed = null;
          for (var o = 0; o < offsets.length && !placed; o++) {
            var angle = baseAngle + offsets[o];
            var radius = 152 + ((outer % 3) * 20);
            var x = primary.x + radius * Math.cos(angle);
            var y = primary.y + radius * Math.sin(angle);
            if (x < 72 || x > 928 || y < 80 || y > 632) continue;
            if (!farEnough(x, y, 112)) continue;
            placed = { x: x, y: y };
          }
          if (!placed) {
            var fallback = baseAngle + (outer % 2 === 0 ? 0.45 : -0.45);
            placed = { x: Math.max(72, Math.min(928, primary.x + 150 * Math.cos(fallback))), y: Math.max(80, Math.min(632, primary.y + 150 * Math.sin(fallback))) };
          }
          outerPoints.push(placed);
          points.push({ topic: item.topic, x: placed.x, y: placed.y, tier: 2, parent: primary.topic, color: primary.color, why: item.why });
          outer++;
        });
      });

      function curve(p1, p2, bend) {
        var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        return { cx: mx - (p2.y - p1.y) * bend, cy: my + (p2.x - p1.x) * bend };
      }
      function onCurve(p1, c, p2, t) {
        var u = 1 - t;
        return { x: u * u * p1.x + 2 * u * t * c.cx + t * t * p2.x, y: u * u * p1.y + 2 * u * t * c.cy + t * t * p2.y };
      }
      function f(n) { return n.toFixed(1); }

      var out = '<svg viewBox="0 0 1000 720" role="img" aria-label="' + esc(L('Interactive connection web', 'Red de conexiones interactiva')) + '"><defs><radialGradient id="v16space"><stop stop-color="#49409e" stop-opacity=".38"/><stop offset="1" stop-color="#090f28" stop-opacity="0"/></radialGradient><filter id="v16blur"><feGaussianBlur stdDeviation="7"/></filter><filter id="v16soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="24"/></filter><radialGradient id="v16star"><stop stop-color="#fff"/><stop offset=".35" stop-color="#fff7d6"/><stop offset="1" stop-color="#80c9ff"/></radialGradient></defs><ellipse cx="500" cy="338" rx="460" ry="345" fill="url(#v16space)"/>';
      for (var i = 0; i < 270; i++) {
        var sx = (i * 173 + 47) % 1000, sy = (i * 239 + 81) % 720, sr = i % 17 === 0 ? 2.1 : i % 5 === 0 ? 1.3 : .65;
        out += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="' + palette[i % 7] + '" opacity="' + (.2 + (i % 6) * .1) + '"/>';
      }
      points.filter(function (p) { return p.tier === 1; }).forEach(function (p) {
        out += '<circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="96" fill="' + p.color + '" opacity=".07" filter="url(#v16soft)"/>';
      });
      var edgeIndex = 0;
      points.slice(1).forEach(function (p) {
        var parent = points.filter(function (q) { return q.topic === p.parent; })[0];
        if (!parent) return;
        var c = curve(parent, p, (p.tier === 1 ? 0.085 : 0.11) * (edgeIndex % 2 === 0 ? 1 : -1));
        var d = 'M' + f(parent.x) + ' ' + f(parent.y) + ' Q' + f(c.cx) + ' ' + f(c.cy) + ' ' + f(p.x) + ' ' + f(p.y);
        var delay = 60 + edgeIndex * 45;
        out += '<path class="v26-edge-glow" d="' + d + '" stroke="' + p.color + '" stroke-width="12" opacity=".2" fill="none" filter="url(#v16blur)" style="animation-delay:' + delay + 'ms"/><path class="star-path" d="' + d + '" stroke="' + p.color + '" stroke-width="' + (p.tier === 1 ? 2.2 : 1.4) + '" opacity="' + (p.tier === 1 ? .9 : .68) + '" fill="none"/>';
        var steps = p.tier === 1 ? 3 : 2;
        for (var j = 1; j <= steps; j++) {
          var pt = onCurve(parent, c, p, j / (steps + 1));
          out += '<circle cx="' + f(pt.x) + '" cy="' + f(pt.y) + '" r="' + (p.tier === 1 ? 2.7 : 1.8) + '" fill="' + p.color + '" opacity=".95"/>';
        }
        edgeIndex++;
      });
      points.forEach(function (p, idx) {
        var main = p.tier === 0, r = main ? 31 : p.tier === 1 ? 20 : 13, sz = main ? 18 : p.tier === 1 ? 13.5 : 11.5;
        var labelText = display(p.topic);
        var lines = wrapLabel(labelText, main ? 24 : 18);
        var delay = main ? 0 : (p.tier === 1 ? 140 + idx * 45 : 260 + idx * 35);
        var desc = main ? labelText : labelText + (p.why ? ': ' + p.why : '');
        out += '<g class="star-pick" role="button" tabindex="0" data-star-topic="' + esc(p.topic) + '" aria-label="' + esc(desc) + '" style="animation-delay:' + delay + 'ms"><title>' + esc(desc) + '</title><circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="' + (r + 17) + '" fill="' + p.color + '" opacity=".07"/>';
        if (main) out += '<circle class="star-orbit" cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="47" fill="none" stroke="#ffe7a2" stroke-width="1.1" stroke-dasharray="3 9" opacity=".6"/>';
        out += '<g class="star-core-group"><circle class="star-halo" cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="1.5" opacity=".8"/><circle cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="' + (r * .75) + '" fill="' + p.color + '" opacity=".65" filter="url(#v16blur)"/><path d="M' + f(p.x - r - 10) + ' ' + f(p.y) + 'h' + (r * 2 + 20) + ' M' + f(p.x) + ' ' + f(p.y - r - 10) + 'v' + (r * 2 + 20) + '" stroke="' + p.color + '" stroke-width="' + (main ? 2 : 1) + '" opacity=".85"/><path d="M' + f(p.x - r * .65) + ' ' + f(p.y - r * .65) + 'l' + f(r * 1.3) + ' ' + f(r * 1.3) + ' M' + f(p.x + r * .65) + ' ' + f(p.y - r * .65) + 'l-' + f(r * 1.3) + ' ' + f(r * 1.3) + '" stroke="' + p.color + '" opacity=".45"/><circle class="star-core" cx="' + f(p.x) + '" cy="' + f(p.y) + '" r="' + (main ? 9 : p.tier === 1 ? 6 : 4) + '" fill="url(#v16star)"/></g><text class="star-label" x="' + f(p.x) + '" y="' + f(p.y + r + 25) + '" fill="' + (main ? '#ffe7ac' : p.color) + '" font-size="' + sz + '" font-weight="700" text-anchor="middle">' + lines.map(function (l, idx2) { return '<tspan x="' + f(p.x) + '" dy="' + (idx2 ? sz + 3 : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text></g>';
      });
      out += '</svg>';
      canvas.innerHTML = out;
      canvas.querySelectorAll('[data-star-topic]').forEach(function (node) {
        var choose = function () { render(node.getAttribute('data-star-topic'), 'push', true); };
        node.onclick = choose;
        node.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } };
      });
    }

    function drawDetails(web) {
      var esOn = es();
      var builtin = web.exact;
      var overview = '';
      if (builtin) {
        var eg = esOn && window.DEEP_ES && window.DEEP_ES.guides;
        var g = eg && Object.prototype.hasOwnProperty.call(eg, builtin) ? eg[builtin] : null;
        var sg = typeof STUDY_GUIDES !== 'undefined' && Object.prototype.hasOwnProperty.call(STUDY_GUIDES, builtin) ? STUDY_GUIDES[builtin] : null;
        overview = (g && g[0]) || (sg && sg[0]) || '';
      } else {
        overview = L('Connections are formed from shared words, study guides, scripture references and curated links. These are suggestions for study, not official claims.', 'Las conexiones se forman a partir de palabras compartidas, gu\u00edas de estudio, referencias de escritura y enlaces seleccionados. Son sugerencias de estudio, no afirmaciones oficiales.');
      }
      var count = web.matches.length;
      var html = '';
      if (historyStack.length || forwardStack.length) {
        html += '<div class="v26-history">';
        if (historyStack.length) html += '<button type="button" id="v26Back" class="v26-back">\u2190 ' + L('Back', 'Volver') + '</button>';
        if (forwardStack.length) html += '<button type="button" id="v26Next" class="v26-back v26-next">' + L('Next \u2192', 'Siguiente \u2192') + '</button>';
        html += '</div>';
      }
      html += '<div class="v26-titlebar"><h3>' + esc(display(web.exact || web.focus)) + '</h3><span class="v26-badge' + (builtin ? '' : ' custom') + '">' + (builtin ? L('Study topic', 'Tema de estudio') : L('Built from your term', 'Creado desde tu t\u00e9rmino')) + '</span></div>';
      var chips = '<span class="v26-chip">\u2726 ' + (esOn ? (count + (count === 1 ? ' conexi\u00f3n' : ' conexiones')) : (count + (count === 1 ? ' connection' : ' connections'))) + '</span>';
      if (web.fullText && web.fullText.count > 0) {
        chips += '<span class="v26-chip">' + (esOn ? ('Texto completo: ' + web.fullText.count + (web.fullText.count === 1 ? ' p\u00e1gina' : ' p\u00e1ginas')) : ('Full text: ' + web.fullText.count + (web.fullText.count === 1 ? ' page' : ' pages'))) + '</span>';
      }
      html += '<div class="v26-chips">' + chips + '</div>';
      if (overview) html += '<p>' + esc(overview) + '</p>';
      html += '<h4>' + L('Connected constellations', 'Constelaciones relacionadas') + '</h4>';
      if (count) {
        var shown = showAllTopics ? web.matches : web.matches.slice(0, 6);
        html += '<div class="v26-list">' + shown.map(function (x, i) {
          var body = '<div class="v26-body"><span class="v26-dot" style="background:' + palette[i % palette.length] + '"></span><div class="v26-text"><strong>' + esc(display(x.topic)) + '</strong><span>' + esc(x.why) + '</span></div></div>';
          var href = x.ref ? api.verseUrl(x.ref, esOn ? 'spa' : 'eng') : '';
          if (href) {
            return '<div class="v26-conn"><a class="v9-related v26-verse" href="' + esc(href) + '" target="_blank" rel="noopener" data-v26-verse="' + esc(x.ref) + '">' + body + '<em class="v26-open">' + esc(L('Open ', 'Abrir ') + x.ref + ' \u2197') + '</em></a><button type="button" class="v26-follow" data-v26-related="' + esc(x.topic) + '" title="' + esc(L('Show the web for ', 'Ver la red de ') + display(x.topic)) + '" aria-label="' + esc(L('Show the web for ', 'Ver la red de ') + display(x.topic)) + '">\u2726</button></div>';
          }
          return '<button type="button" class="v9-related" data-v26-related="' + esc(x.topic) + '">' + body + '<em class="v26-open">' + esc(L('Explore topic \u2726', 'Explorar tema \u2726')) + '</em></button>';
        }).join('') + '</div>';
        if (count > shown.length) html += '<button type="button" class="dd-more-btn v26-more" id="v26MoreTopics">' + L('Show more topics', 'Mostrar m\u00e1s temas') + '</button>';
      } else {
        html += '<div class="v26-empty"><p>' + L('No matching study topic yet. Try one word, or search the full text below.', 'A\u00fan no hay un tema de estudio que coincida. Prueba con una palabra o busca en todo el texto abajo.') + '</p>' + exampleChips() + '</div>';
      }
      html += '<div class="flex v26-actions"><button type="button" class="primary" id="v9StudySelected">' + L('Study this topic', 'Estudiar este tema') + '</button>';
      if (builtin) html += '<button type="button" id="v9AddSelected">' + L('Add to my study path', 'A\u00f1adir a mi ruta de estudio') + '</button>';
      html += '<button type="button" id="v26OpenSearch">' + L('Search the full text', 'Buscar en todo el texto') + '</button></div>';
      details.innerHTML = html;

      details.querySelectorAll('[data-v26-related]').forEach(function (b) {
        b.onclick = function () { render(b.getAttribute('data-v26-related'), 'push', true); };
      });
      details.querySelectorAll('[data-v26-example]').forEach(function (b) {
        b.onclick = function () { openWeb(b.getAttribute('data-v26-example')); };
      });
      var moreTopics = $('v26MoreTopics');
      if (moreTopics) moreTopics.onclick = function () { showAllTopics = true; drawDetails(lastWeb); };
      var back = $('v26Back');
      if (back) back.onclick = function () { if (!historyStack.length) return; forwardStack.push(currentFocus); render(historyStack.pop(), 'keep', true); };
      var next = $('v26Next');
      if (next) next.onclick = function () { if (!forwardStack.length) return; historyStack.push(currentFocus); render(forwardStack.pop(), 'keep', true); };
      var studyBtn2 = $('v9StudySelected');
      if (studyBtn2) studyBtn2.onclick = function () {
        if (typeof tab === 'function') tab('explore');
        if (typeof study === 'function') study(web.focus);
      };
      var addBtn = $('v9AddSelected');
      if (addBtn) addBtn.onclick = function () {
        try {
          if (typeof v9Selections !== 'undefined' && v9Selections.indexOf(web.focus) === -1) v9Selections.push(web.focus);
          if (typeof v9Persist === 'function') v9Persist();
          if (typeof v9Builder === 'function') v9Builder();
          if (typeof tab === 'function') tab('builder');
        } catch (e) {}
      };
      var searchBtn2 = $('v26OpenSearch');
      if (searchBtn2) searchBtn2.onclick = function () { openSearch(web.focus); };
    }

    function render(focus, mode, reveal) {
      if (focus == null) focus = (input && input.value) || select.value || '';
      focus = String(focus).trim().replace(/\s+/g, ' ');
      if (!focus) return;
      var web = buildFor(focus);
      if (!web) return;
      mode = mode || 'push';
      if (mode === 'new') { historyStack = []; forwardStack = []; }
      else if (mode !== 'keep') { if (currentFocus && currentFocus.toLowerCase() !== focus.toLowerCase()) historyStack.push(currentFocus); forwardStack = []; }
      currentFocus = focus;
      try { if (typeof v9Focus !== 'undefined') v9Focus = focus; } catch (e) {}
      var builtinName = null;
      for (var i = 0; i < select.options.length; i++) if (select.options[i].value.toLowerCase() === focus.toLowerCase()) { builtinName = select.options[i].value; break; }
      /* Keep the topic dropdown in step with the web. A custom term or a
         reference has no topic option, so clear the old topic instead. */
      if (builtinName) select.value = builtinName;
      else if (web.exact) select.value = web.exact;
      else if (select.options.length) select.selectedIndex = -1;
      if (input && input.value.trim() !== focus) input.value = focus;
      remember(focus);
      lastWeb = web;
      showAllTopics = false;
      drawAtlas(web);
      drawDetails(web);
      if (reveal) revealDetails();
    }

    function refreshText() {
      var lab = builder.querySelector('label');
      if (lab) lab.textContent = L('Or type any topic, word, or reference', 'O escribe cualquier tema, palabra o referencia');
      if (input) input.placeholder = L('For example: grace, Alma 32:21, poor', 'Por ejemplo: gracia, Alma 32:21, pobres');
      if (buildBtn) buildBtn.textContent = L('Build the web \u2726', 'Crear la red \u2726');
      var ms = $('v26MapSearch');
      if (ms) ms.textContent = L('Build connection web', 'Crear red de conexiones');
      var sw = $('v26StudyWeb');
      if (sw) sw.textContent = L('Build the connection web \u2726', 'Crear la red de conexiones \u2726');
      var jb = $('v26Details');
      if (jb) { jb.textContent = L('Details \u2193', 'Detalles \u2193'); jb.setAttribute('aria-label', L('Go to the connections below the map', 'Ir a las conexiones debajo del mapa')); }
      var ex = builder.querySelector('.v26-examples');
      if (ex) { ex.outerHTML = exampleChips(); bindExamples(); }
      else builder.querySelectorAll('.v26-try').forEach(function (el) { el.textContent = L('Try:', 'Prueba:'); });
    }

    if (buildBtn) buildBtn.onclick = function () {
      var q = input ? input.value.trim() : '';
      if (!q) { if (input) input.focus(); return; }
      render(q, 'new', true);
    };
    if (input) input.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var q = input.value.trim(); if (q) render(q, 'new', true); } };
    select.onchange = function () { if (input) input.value = select.value; render(select.value, 'new', true); };
    window.v9Map = function () { render(currentFocus || (input && input.value) || select.value, 'keep'); };
    document.getElementById('v12Language')?.addEventListener('click', function () {
      refreshText();
      setTimeout(function () { refreshText(); render(currentFocus || select.value, 'keep'); }, 280);
    });

    var initial = recall() || (typeof v9Focus !== 'undefined' && v9Focus) || select.value || 'Caring for the Poor';
    refreshText();
    render(initial, 'new');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
