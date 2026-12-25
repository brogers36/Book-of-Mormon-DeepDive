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

  var STOP = { the: 1, a: 1, an: 1, and: 1, or: 1, of: 1, in: 1, to: 1, for: 1, with: 1, on: 1, about: 1, is: 1, are: 1, be: 1, by: 1, from: 1, as: 1, at: 1, it: 1, its: 1, that: 1, this: 1, into: 1, how: 1, what: 1, why: 1, who: 1, de: 1, la: 1, el: 1, los: 1, las: 1, y: 1, en: 1, del: 1, al: 1, que: 1, un: 1, una: 1, sobre: 1, con: 1, por: 1, para: 1 };
  var BOOKS = { 'words of mormon': 'Words of Mormon', '1 nephi': '1 Nephi', '2 nephi': '2 Nephi', '3 nephi': '3 Nephi', '4 nephi': '4 Nephi', 'jacob': 'Jacob', 'enos': 'Enos', 'jarom': 'Jarom', 'omni': 'Omni', 'mosiah': 'Mosiah', 'alma': 'Alma', 'helaman': 'Helaman', 'mormon': 'Mormon', 'ether': 'Ether', 'moroni': 'Moroni' };
  var BOOK_PATTERN = /^(words of mormon|[1-4]\s+nephi|jacob|enos|jarom|omni|mosiah|alma|helaman|mormon|ether|moroni)\b\s*(\d+)?(?:\s*:\s*(\d+(?:\s*[-\u2013]\s*\d+)?))?/i;

  function normalize(text) {
    return String(text == null ? '' : text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function clean(text) { return String(text == null ? '' : text).trim().replace(/\s+/g, ' '); }
  function tokensOf(text) { return normalize(text).split(' ').filter(function (w) { return w.length >= 2 && !STOP[w]; }); }
  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hasWord(normalizedText, word) { return new RegExp('(^| )' + escapeRegExp(word) + '( |$)').test(normalizedText); }

  function parseReference(input) {
    var m = clean(input).match(BOOK_PATTERN);
    if (!m) return null;
    var book = BOOKS[m[1].toLowerCase().replace(/\s+/g, ' ')];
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
      includesVerse: function (r) { return 'Incluye ' + r + '.'; },
      includesChapter: function (b, c) { return 'Incluye pasajes de ' + b + ' ' + c + '.'; },
      containsRefs: function (n, b) { return 'Contiene ' + n + (n === 1 ? ' referencia' : ' referencias') + ' de ' + b + '.'; },
      sharesContext: function (c) { return 'Lee el mismo contexto del pasaje: ' + c + '.'; },
      sharesContextWith: function (c, t) { return 'Comparte el contexto de ' + c + ' con \u00ab' + t + '\u00bb.'; },
      connectedThrough: function (t, w) { return 'Conectado por \u00ab' + t + '\u00bb: ' + w; },
      sharesTheme: function (w) { return 'Comparte la palabra tem\u00e1tica \u00ab' + w + '\u00bb.'; },
      passageDiscusses: function (c, w) { return 'Un pasaje que estudia (' + c + ') trata \u00ab' + w + '\u00bb.'; },
      guideRelated: function (f) { return 'Su gu\u00eda de estudio contiene una forma relacionada de \u00ab' + f + '\u00bb.'; },
      passageRelated: function (c, f) { return 'Un pasaje que estudia (' + c + ') contiene una forma relacionada de \u00ab' + f + '\u00bb.'; }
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
    var label = typeof options.label === 'function' ? options.label : function (t) { return t; };
    var W = words(!!options.spanish);

    var exact = null;
    for (var i = 0; i < names.length; i++) if (normalize(names[i]) === nfocus) { exact = names[i]; break; }

    var base = {};
    function add(topic, score, why, kind) {
      if (!topic || topic === exact || !topics[topic]) return;
      var cur = base[topic];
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
      var exactGuide = normalize((guides[exact] || []).join(' '));
      var exactRefs = (topics[exact] || []).map(refParts).filter(Boolean);
      var exactChapters = {};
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
        if (sharedWord) reasons.push({ score: 3, why: W.sharesWord(sharedWord) });
        var tRefs = (topics[t] || []).map(refParts).filter(Boolean);
        var sharedContext = null;
        tRefs.forEach(function (r) { if (!sharedContext && exactChapters[r.chapterKey]) sharedContext = r; });
        if (sharedContext) reasons.push({ score: 2, why: W.sharesContext(sharedContext.chapterKey) });
        var tGuide = normalize((guides[t] || []).join(' '));
        var guideWord = null;
        for (var c = 0; c < exactTokens.length; c++) if (exactTokens[c].length >= 4 && hasWord(tGuide, exactTokens[c])) { guideWord = exactTokens[c]; break; }
        if (guideWord) reasons.push({ score: 2, why: W.guideDiscusses(guideWord) });
        var nameWord = null;
        var tTokens2 = tokensOf(t);
        for (var d = 0; d < tTokens2.length; d++) if (tTokens2[d].length >= 4 && hasWord(exactGuide, tTokens2[d])) { nameWord = tTokens2[d]; break; }
        if (nameWord) reasons.push({ score: 2, why: W.sharesTheme(nameWord) });
        if (!reasons.length) return;
        var total = 0;
        reasons.forEach(function (r) { total += r.score; });
        reasons.sort(function (x, y) { return y.score - x.score; });
        var cur = base[t];
        if (!cur || total > cur.score) add(t, total, reasons[0].why, 'derived');
      });
      /* One step out along curated links, so the web can grow beyond direct neighbours. */
      Object.keys(base).filter(function (t) { return base[t].kind === 'curated'; }).forEach(function (s) {
        edgesOf(s).forEach(function (x) {
          if (!base[x.other]) add(x.other, 1, W.connectedThrough(label(s), edgeWhy(x.edge)), 'edge');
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
        var wordHit = null;
        ft.forEach(function (w) { if (!wordHit && hasWord(tn, w)) wordHit = w; });
        if (wordHit) reasons.push({ score: 5, why: W.sharesWord(wordHit), kind: 'name' });
        var reverseHit = null;
        tokensOf(t).forEach(function (w) { if (!reverseHit && w.length >= 4 && hasWord(nfocus, w)) reverseHit = w; });
        if (reverseHit) reasons.push({ score: 3, why: W.sharesWord(reverseHit), kind: 'name' });
        var gn = normalize((guides[t] || []).join(' '));
        if (nfocus.length >= 4 && hasWord(gn, nfocus)) {
          reasons.push({ score: 4, why: W.guideMentions(focus), kind: 'guide' });
        } else {
          var guideHit = null;
          ft.forEach(function (w) { if (!guideHit && w.length >= 3 && hasWord(gn, w)) guideHit = w; });
          if (guideHit) reasons.push({ score: 2, why: W.guideDiscusses(guideHit), kind: 'guide' });
          else if (roots.length && looseHit(gn)) reasons.push({ score: 1, why: W.guideRelated(focus), kind: 'guide' });
        }
        /* Passage summaries that go with this topic's references. */
        var chapterHit = null, chapterWord = null, looseChapter = null;
        (topics[t] || []).map(refParts).filter(Boolean).forEach(function (r) {
          if (chapterHit) return;
          var sum = chapters[r.chapterKey];
          if (!sum) return;
          var sn = normalize(sum);
          if (nfocus.length >= 4 && hasWord(sn, nfocus)) { chapterHit = r.chapterKey; chapterWord = focus; return; }
          for (var q = 0; q < ft.length; q++) if (ft[q].length >= 3 && hasWord(sn, ft[q])) { chapterHit = r.chapterKey; chapterWord = ft[q]; break; }
          if (!chapterHit && !looseChapter && roots.length && looseHit(sn)) looseChapter = r.chapterKey;
        });
        if (chapterHit) reasons.push({ score: chapterWord === focus ? 3 : 1, why: W.passageDiscusses(chapterHit, chapterWord), kind: 'passage' });
        else if (looseChapter) reasons.push({ score: 1, why: W.passageRelated(looseChapter, focus), kind: 'passage' });
        if (ref) {
          var tRefs = (topics[t] || []).map(refParts).filter(Boolean);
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
          if (!base[x.other]) add(x.other, score, W.connectedThrough(label(s), edgeWhy(x.edge)), 'edge');
        });
      });
      seeds.forEach(function (s) {
        var seedChapters = {};
        (topics[s] || []).map(refParts).filter(Boolean).forEach(function (r) { seedChapters[r.chapterKey] = r; });
        names.forEach(function (t) {
          if (base[t]) return;
          var shared = null;
          (topics[t] || []).map(refParts).filter(Boolean).forEach(function (r) { if (!shared && seedChapters[r.chapterKey]) shared = r; });
          if (shared) add(t, 1, W.sharesContextWith(shared.chapterKey, label(s)), 'derived');
        });
      });
    }

    var matches = Object.keys(base).map(function (t) { return base[t]; }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.topic < b.topic ? -1 : 1;
    }).slice(0, 6);

    return {
      focus: focus,
      kind: exact ? 'builtin' : 'custom',
      exact: exact,
      matches: matches,
      fullText: matchPages(data.pages, focus)
    };
  }

  return { build: build, parseReference: parseReference, matchPages: matchPages, normalize: normalize, tokensOf: tokensOf };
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
    var display = function (t) { return es() ? (ES_NAMES[t] || t) : t; };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var key = function (t) { return String(t == null ? '' : t).toLowerCase(); };

    /* Small styles for the new controls. */
    var style = document.createElement('style');
    style.textContent = '.v26-builder{margin:14px 0 2px}.v26-builder label{display:block;font-size:13px;font-weight:650;color:#c6d2ee;margin:0 0 6px}.v26-builder .flex{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.v26-builder input{flex:1;min-width:200px}.v26-fulltext{font-size:13.5px;color:#c8d9f6;margin:10px 0 0}.v26-study-web{margin:10px 0 4px}body.v11-light .v26-builder label{color:#3d5068}body.v11-light .v26-fulltext{color:#38526b}';
    document.head.appendChild(style);

    /* Typed-topic controls for the map. */
    var builder = document.createElement('div');
    builder.className = 'v26-builder';
    builder.innerHTML = '<label for="v26TopicInput">' + L('Or type any topic, word, or reference', 'O escribe cualquier tema, palabra o referencia') + '</label><div class="flex"><input id="v26TopicInput" autocomplete="off" placeholder="' + L('For example: grace, Alma 32:21, poor', 'Por ejemplo: gracia, Alma 32:21, pobres') + '"><button type="button" class="primary" id="v26Build">' + L('Build the web \u2726', 'Crear la red \u2726') + '</button></div>';
    if (select.parentNode) select.parentNode.insertBefore(builder, select.nextSibling);
    var input = $('v26TopicInput'), buildBtn = $('v26Build');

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
        if (t && t !== L('Choose a topic to begin', 'Elige un tema para comenzar')) openWeb(t);
      };
    }

    var currentFocus = '';
    function getData() {
      return {
        topics: typeof TOPICS !== 'undefined' ? TOPICS : {},
        guides: typeof STUDY_GUIDES !== 'undefined' ? STUDY_GUIDES : {},
        edges: typeof V9_EDGES !== 'undefined' ? V9_EDGES : [],
        chapters: typeof CHAPTER_SUMMARIES !== 'undefined' ? CHAPTER_SUMMARIES : {},
        pages: typeof pages !== 'undefined' && Array.isArray(pages) ? pages : [],
        spanish: es(),
        label: display
      };
    }
    function buildFor(term) {
      var data = getData();
      return api.build(term, data, { spanish: data.spanish, label: display });
    }
    function openWeb(q) {
      if (typeof tab === 'function') tab('map');
      if (input) input.value = q;
      render(q);
      if (canvas.scrollIntoView) { try { canvas.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    }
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
      var points = [{ topic: web.focus, x: 500, y: 340, tier: 0, color: '#ffe7a2' }];
      var taken = {};
      taken[key(web.focus)] = true;
      direct.forEach(function (item, i) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(1, direct.length);
        taken[key(item.topic)] = true;
        points.push({ topic: item.topic, x: 500 + 235 * Math.cos(a), y: 340 + 215 * Math.sin(a), tier: 1, parent: web.focus, color: palette[i % palette.length] });
      });
      var outer = 0;
      points.filter(function (p) { return p.tier === 1; }).forEach(function (primary) {
        var rel = buildFor(primary.topic).matches.filter(function (x) { return !taken[key(x.topic)]; }).slice(0, 2);
        rel.forEach(function (item) {
          taken[key(item.topic)] = true;
          var angle = Math.atan2(primary.y - 340, primary.x - 500) + (outer % 2 === 0 ? -0.18 : 0.18);
          var radius = 170 + ((outer % 3) * 15);
          var x = primary.x + radius * Math.cos(angle), y = primary.y + radius * Math.sin(angle);
          x = Math.max(64, Math.min(936, x));
          y = Math.max(58, Math.min(652, y));
          points.push({ topic: item.topic, x: x, y: y, tier: 2, parent: primary.topic, color: primary.color });
          outer++;
        });
      });

      var out = '<svg viewBox="0 0 1000 720" role="img" aria-label="' + esc(L('Interactive connection web', 'Red de conexiones interactiva')) + '"><defs><radialGradient id="v16space"><stop stop-color="#49409e" stop-opacity=".38"/><stop offset="1" stop-color="#090f28" stop-opacity="0"/></radialGradient><filter id="v16blur"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="v16star"><stop stop-color="#fff"/><stop offset=".35" stop-color="#fff7d6"/><stop offset="1" stop-color="#80c9ff"/></radialGradient></defs><ellipse cx="500" cy="340" rx="450" ry="340" fill="url(#v16space)"/>';
      for (var i = 0; i < 270; i++) {
        var sx = (i * 173 + 47) % 1000, sy = (i * 239 + 81) % 720, sr = i % 17 === 0 ? 2.1 : i % 5 === 0 ? 1.3 : .65;
        out += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="' + palette[i % 7] + '" opacity="' + (.2 + (i % 6) * .1) + '"/>';
      }
      points.slice(1).forEach(function (p) {
        var parent = points.filter(function (q) { return q.topic === p.parent; })[0];
        if (!parent) return;
        out += '<path d="M' + parent.x + ' ' + parent.y + ' L' + p.x + ' ' + p.y + '" stroke="' + p.color + '" stroke-width="11" opacity=".22" filter="url(#v16blur)"/><path class="star-path" d="M' + parent.x + ' ' + parent.y + ' L' + p.x + ' ' + p.y + '" stroke="' + p.color + '" stroke-width="' + (p.tier === 1 ? 2.1 : 1.3) + '" opacity="' + (p.tier === 1 ? .9 : .65) + '" fill="none"/>';
        var steps = p.tier === 1 ? 3 : 2;
        for (var j = 1; j <= steps; j++) {
          var t = j / (steps + 1);
          out += '<circle cx="' + (parent.x + (p.x - parent.x) * t) + '" cy="' + (parent.y + (p.y - parent.y) * t) + '" r="' + (p.tier === 1 ? 2.6 : 1.7) + '" fill="' + p.color + '" opacity=".9"/>';
        }
      });
      points.forEach(function (p) {
        var main = p.tier === 0, r = main ? 31 : p.tier === 1 ? 20 : 13, sz = main ? 17 : p.tier === 1 ? 13 : 11;
        var labelText = display(p.topic);
        var lines = wrapLabel(labelText, main ? 24 : 18);
        out += '<g class="star-pick" role="button" tabindex="0" data-star-topic="' + esc(p.topic) + '" aria-label="' + esc(labelText) + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 17) + '" fill="' + p.color + '" opacity=".07"/><circle class="star-halo" cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="1.5" opacity=".8"/><circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r * .75) + '" fill="' + p.color + '" opacity=".65" filter="url(#v16blur)"/><path d="M' + (p.x - r - 10) + ' ' + p.y + 'h' + (r * 2 + 20) + ' M' + p.x + ' ' + (p.y - r - 10) + 'v' + (r * 2 + 20) + '" stroke="' + p.color + '" stroke-width="' + (main ? 2 : 1) + '" opacity=".85"/><path d="M' + (p.x - r * .65) + ' ' + (p.y - r * .65) + 'l' + (r * 1.3) + ' ' + (r * 1.3) + ' M' + (p.x + r * .65) + ' ' + (p.y - r * .65) + 'l-' + (r * 1.3) + ' ' + (r * 1.3) + '" stroke="' + p.color + '" opacity=".45"/><circle class="star-core" cx="' + p.x + '" cy="' + p.y + '" r="' + (main ? 9 : p.tier === 1 ? 6 : 4) + '" fill="url(#v16star)"/><text class="star-label" x="' + p.x + '" y="' + (p.y + r + 26) + '" fill="' + (main ? '#ffe7ac' : p.color) + '" font-size="' + sz + '" font-weight="700" text-anchor="middle">' + lines.map(function (l, idx) { return '<tspan x="' + p.x + '" dy="' + (idx ? sz + 3 : 0) + '">' + esc(l) + '</tspan>'; }).join('') + '</text></g>';
      });
      out += '</svg>';
      canvas.innerHTML = out;
      canvas.querySelectorAll('[data-star-topic]').forEach(function (node) {
        var choose = function () { render(node.getAttribute('data-star-topic')); };
        node.onclick = choose;
        node.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } };
      });
    }

    function drawDetails(web) {
      var esOn = es();
      var builtin = web.exact;
      var overview = '';
      if (builtin) {
        var g = esOn && window.DEEP_ES && window.DEEP_ES.guides && window.DEEP_ES.guides[builtin];
        overview = (g && g[0]) || (typeof STUDY_GUIDES !== 'undefined' && STUDY_GUIDES[builtin] && STUDY_GUIDES[builtin][0]) || '';
      } else {
        overview = L('Connections are formed from shared words, study guides, scripture references and curated links. These are suggestions for study, not official claims.', 'Las conexiones se forman a partir de palabras compartidas, gu\u00edas de estudio, referencias de escritura y enlaces seleccionados. Son sugerencias de estudio, no afirmaciones oficiales.');
      }
      var html = '<h3>' + esc(display(web.focus)) + '</h3>';
      if (overview) html += '<p>' + esc(overview) + '</p>';
      if (web.fullText && web.fullText.count > 0) {
        html += '<p class="v26-fulltext">' + (esOn ? ('El texto completo menciona \u00ab' + esc(web.focus) + '\u00bb en ' + web.fullText.count + (web.fullText.count === 1 ? ' p\u00e1gina.' : ' p\u00e1ginas.')) : ('The full text mentions \u201c' + esc(web.focus) + '\u201d on ' + web.fullText.count + (web.fullText.count === 1 ? ' page.' : ' pages.'))) + '</p>';
      }
      html += '<h4>' + L('Connected constellations', 'Constelaciones relacionadas') + '</h4>';
      if (web.matches.length) {
        html += web.matches.map(function (x) {
          return '<button type="button" class="v9-related" data-v26-related="' + esc(x.topic) + '"><strong>' + esc(display(x.topic)) + '</strong><span>' + esc(x.why) + '</span></button>';
        }).join('');
      } else {
        html += '<p class="muted">' + L('No matching study topic yet. Try one word, or search the full text below.', 'A\u00fan no hay un tema de estudio que coincida. Prueba con una palabra o busca en todo el texto abajo.') + '</p>';
      }
      html += '<div class="flex"><button type="button" class="primary" id="v9StudySelected">' + L('Study this topic', 'Estudiar este tema') + '</button>';
      if (builtin) html += '<button type="button" id="v9AddSelected">' + L('Add to my study path', 'A\u00f1adir a mi ruta de estudio') + '</button>';
      html += '<button type="button" id="v26OpenSearch">' + L('Search the full text', 'Buscar en todo el texto') + '</button></div>';
      details.innerHTML = html;

      details.querySelectorAll('[data-v26-related]').forEach(function (b) {
        b.onclick = function () { render(b.getAttribute('data-v26-related')); };
      });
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

    function render(focus) {
      if (focus == null) focus = (input && input.value) || select.value || '';
      focus = String(focus).trim().replace(/\s+/g, ' ');
      if (!focus) return;
      var web = buildFor(focus);
      if (!web) return;
      currentFocus = focus;
      try { if (typeof v9Focus !== 'undefined') v9Focus = focus; } catch (e) {}
      var builtinName = null;
      for (var i = 0; i < select.options.length; i++) if (select.options[i].value.toLowerCase() === focus.toLowerCase()) { builtinName = select.options[i].value; break; }
      if (builtinName) select.value = builtinName;
      if (input && input.value.trim() !== focus) input.value = focus;
      drawAtlas(web);
      drawDetails(web);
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
    }

    if (buildBtn) buildBtn.onclick = function () {
      var q = input ? input.value.trim() : '';
      if (!q) { if (input) input.focus(); return; }
      render(q);
    };
    if (input) input.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var q = input.value.trim(); if (q) render(q); } };
    select.onchange = function () { if (input) input.value = select.value; render(select.value); };
    window.v9Map = function () { render(currentFocus || (input && input.value) || select.value); };
    document.getElementById('v12Language')?.addEventListener('click', function () {
      refreshText();
      setTimeout(function () { refreshText(); render(currentFocus || select.value); }, 280);
    });

    var initial = (typeof v9Focus !== 'undefined' && v9Focus) || select.value || 'Caring for the Poor';
    refreshText();
    render(initial);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
