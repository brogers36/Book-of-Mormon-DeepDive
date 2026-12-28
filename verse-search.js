/* DeepDive: verse-level full-text search.
   The page text (extracted from the 2013 English edition PDF) starts with a
   running header that gives the page's verse range, and each verse starts with
   its printed number. This module uses that structure to split the pages into
   verses, so search can show references such as "Moroni 7:45" instead of only
   PDF page numbers. It also works in Node for tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.VerseSearch = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var BOOK_ALT = '(?:[1-4][a-z]?\\s*Nephi|Words of Mormon|Jacob|Enos|Jarom|Omni|Mosiah|Alma|Helaman|Mormon|Ether|Moroni)';
  /* Running header, for example: "2 1 Nephi 1:6–16", "3 1 Nephi 1:17–2:4",
     "53 1 Nephi 22:27–2 Nephi 1:5", "143 Omni 1:29–Words of Mormon 1:6". */
  var HDR = new RegExp('^\\s*(\\d+)\\s+(' + BOOK_ALT + ')\\s+(\\d+):(\\d+)\\s*[\\u2013\\u2014-]\\s*(?:(' + BOOK_ALT + ')\\s+)?(?:(\\d+):)?(\\d+)\\b');
  var HEADING = '(The (?:First|Second|Third|Fourth) Book of Nephi|The Book of (?:Jacob|Enos|Jarom|Omni|Mosiah|Alma|Helaman|Ether|Moroni)|The Words of Mormon)';
  var CITE = '(?!(?:[1-4]?\\s*)?(?:Ne|Kgs|Chr|Sam|Cor|Thess|Tim|Pet|John|Matt|Luke|Acts|Rom|Gal|Eph|Philip|Col|Heb|James|Jude|Rev|Gen|Ex|Lev|Num|Deut|Josh|Judg|Ruth|Isa|Jer|Ezek|Dan|Hosea|Joel|Amos|Obad|Jonah|Micah|Nahum|Hab|Zeph|Hag|Zech|Mal|Abr|Moses|A\\s+of\\s+F)\\.|D&C|JS\\u2014H|JS-M)';
  /* Matches, in reading order: a book title, a "Chapter N" heading, or a verse
     number followed by the start of verse text (allowing a footnote letter). */
  var SCAN = new RegExp(HEADING + '|\\bChapter\\s+(\\d+)\\b|(^|[^\\w:])(\\d{1,3})\\s+(?:[a-z]\\s+)?' + CITE + '(?=[(A-Z\\u201c\\u2018\\x27\\[])', 'g');
  /* Start of the footnote block at the bottom of a page. */
  var FOOT = /(?:^|\s)(?:\d{1,3}[a-z]|[a-z])\s+(?:(?:tg|bd|ie|gr)\b|(?:HEB|JST|OR)\b|A of F|(?:[1-4]\s*)?(?:Ne|Kgs|Chr|Sam|Cor|Thess|Tim|Pet|John|Matt|Luke|Acts|Rom|Gal|Eph|Philip|Col|Heb|James|Jude|Rev|Gen|Ex|Lev|Num|Deut|Josh|Judg|Ruth|Isa|Jer|Lam|Ezek|Dan|Hosea|Joel|Obad|Jonah|Micah|Nahum|Hab|Zeph|Hag|Zech|Mal|Abr|Morm|Moro|Hel|Alma|Mosiah|Ether|D&C|JS\u2014H|JS-M)\b\.?)/;

  var SINGLE = { 'Enos': 1, 'Jarom': 1, 'Omni': 1, 'Words of Mormon': 1, '4 Nephi': 1 };
  var SLUGS = { '1 Nephi': '1-ne', '2 Nephi': '2-ne', '3 Nephi': '3-ne', '4 Nephi': '4-ne', 'Words of Mormon': 'w-of-m', 'Jacob': 'jacob', 'Enos': 'enos', 'Jarom': 'jarom', 'Omni': 'omni', 'Mosiah': 'mosiah', 'Alma': 'alma', 'Helaman': 'hel', 'Mormon': 'morm', 'Ether': 'ether', 'Moroni': 'moro' };
  /* Every standard work, for verse links outside the Book of Mormon full text. */
  var ALL_SLUGS = { '1 Nephi': 'bofm/1-ne', '2 Nephi': 'bofm/2-ne', '3 Nephi': 'bofm/3-ne', '4 Nephi': 'bofm/4-ne', 'Words of Mormon': 'bofm/w-of-m', 'Jacob': 'bofm/jacob', 'Enos': 'bofm/enos', 'Jarom': 'bofm/jarom', 'Omni': 'bofm/omni', 'Mosiah': 'bofm/mosiah', 'Alma': 'bofm/alma', 'Helaman': 'bofm/hel', 'Mormon': 'bofm/morm', 'Ether': 'bofm/ether', 'Moroni': 'bofm/moro',
    'Genesis': 'ot/gen', 'Exodus': 'ot/ex', 'Leviticus': 'ot/lev', 'Numbers': 'ot/num', 'Deuteronomy': 'ot/deut', 'Joshua': 'ot/josh', 'Judges': 'ot/judg', 'Ruth': 'ot/ruth', '1 Samuel': 'ot/1-sam', '2 Samuel': 'ot/2-sam', '1 Kings': 'ot/1-kgs', '2 Kings': 'ot/2-kgs', '1 Chronicles': 'ot/1-chr', '2 Chronicles': 'ot/2-chr', 'Ezra': 'ot/ezra', 'Nehemiah': 'ot/neh', 'Esther': 'ot/esth', 'Job': 'ot/job', 'Psalm': 'ot/ps', 'Proverbs': 'ot/prov', 'Ecclesiastes': 'ot/eccl', 'Song of Solomon': 'ot/song', 'Isaiah': 'ot/isa', 'Jeremiah': 'ot/jer', 'Lamentations': 'ot/lam', 'Ezekiel': 'ot/ezek', 'Daniel': 'ot/dan', 'Hosea': 'ot/hosea', 'Joel': 'ot/joel', 'Amos': 'ot/amos', 'Obadiah': 'ot/obad', 'Jonah': 'ot/jonah', 'Micah': 'ot/micah', 'Nahum': 'ot/nahum', 'Habakkuk': 'ot/hab', 'Zephaniah': 'ot/zeph', 'Haggai': 'ot/hag', 'Zechariah': 'ot/zech', 'Malachi': 'ot/mal',
    'Matthew': 'nt/matt', 'Mark': 'nt/mark', 'Luke': 'nt/luke', 'John': 'nt/john', 'Acts': 'nt/acts', 'Romans': 'nt/rom', '1 Corinthians': 'nt/1-cor', '2 Corinthians': 'nt/2-cor', 'Galatians': 'nt/gal', 'Ephesians': 'nt/eph', 'Philippians': 'nt/philip', 'Colossians': 'nt/col', '1 Thessalonians': 'nt/1-thess', '2 Thessalonians': 'nt/2-thess', '1 Timothy': 'nt/1-tim', '2 Timothy': 'nt/2-tim', 'Titus': 'nt/titus', 'Philemon': 'nt/philem', 'Hebrews': 'nt/heb', 'James': 'nt/james', '1 Peter': 'nt/1-pet', '2 Peter': 'nt/2-pet', '1 John': 'nt/1-john', '2 John': 'nt/2-john', '3 John': 'nt/3-john', 'Jude': 'nt/jude', 'Revelation': 'nt/rev',
    'D&C': 'dc-testament/dc', 'Moses': 'pgp/moses', 'Abraham': 'pgp/abr', 'Joseph Smith—Matthew': 'pgp/js-m', 'Joseph Smith—History': 'pgp/js-h', 'Articles of Faith': 'pgp/a-of-f' };

  function normBook(name) {
    return String(name || '').replace(/\s+/g, ' ').trim()
      .replace(/^([1-4])[a-z]\s+/, '$1 ') /* "1a Jacob" from a stray footnote letter */
      .replace(/^([1-4])\s*(Nephi)$/i, '$1 Nephi');
  }
  function bookFromHeading(text) {
    var s = String(text || '');
    if (/Words of Mormon/i.test(s)) return 'Words of Mormon';
    if (/First Book of Nephi/i.test(s)) return '1 Nephi';
    if (/Second Book of Nephi/i.test(s)) return '2 Nephi';
    if (/Third Book of Nephi/i.test(s)) return '3 Nephi';
    if (/Fourth Book of Nephi/i.test(s)) return '4 Nephi';
    var m = s.match(/Book of (\w+)/);
    if (m && SLUGS[m[1]] && m[1] !== 'Mormon') return m[1];
    return null;
  }
  function lower(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/[\u2018\u2019]/g, "'");
  }
  function cleanText(raw, verse) {
    var s = String(raw || '').replace(/\u00ad/g, '').replace(/([a-z])-\s+([a-z])/g, '$1$2').replace(/\s+/g, ' ').trim();
    /* Some chapter starts keep the printed verse number in the body. */
    s = s.replace(/^(\d{1,3})\s+(?:[a-z]\s+)?(?=[A-Z\u201c"'])/, function (all, num) { return Number(num) === verse ? '' : all; });
    return s.trim();
  }
  /* Position just after the "About ... ." line (for example "About 600 b.c.",
     "About a.d. 385.", "About 130–124 b.c.") that closes a chapter summary. */
  function afterAbout(body, from) {
    var win = body.slice(from, from + 1200);
    var m = win.match(/\bAbout\s+(?:(?:a\.d\.|b\.c\.)\s*)?\d[\d\s\u2013\u2014\-–—]*?(?:\s*(?:a\.d\.|b\.c\.)|\.)(?=\s|$)/i);
    if (!m) return from;
    return from + m.index + m[0].length;
  }

  function build(pages) {
    pages = pages || [];
    var verses = [], byKey = {};
    for (var pi = 0; pi < pages.length; pi++) {
      var page = pages[pi], t = String(page.t || ''), m;
      var startBook, startCh, startV, endBook, endCh, endV, bodyStart = 0, headerless = false;
      HDR.lastIndex = 0;
      m = HDR.exec(t);
      if (m) {
        startBook = normBook(m[2]); startCh = +m[3]; startV = +m[4];
        endBook = m[5] ? normBook(m[5]) : startBook;
        endCh = m[6] ? +m[6] : startCh;
        endV = +m[7];
        bodyStart = m[0].length;
      } else {
        /* Chapter-start pages without a running header (for example the first
           page of 1 Nephi, 4 Nephi and Mormon). Infer the book from the next
           page that has a header. */
        var nx = null;
        for (var pj = pi + 1; pj < pages.length; pj++) {
          HDR.lastIndex = 0;
          var nm = HDR.exec(String(pages[pj].t || ''));
          if (nm) { nx = { book: normBook(nm[2]), ch: +nm[3], v: +nm[4] }; break; }
        }
        if (!nx) continue; /* title or pronunciation pages: no verses */
        startBook = nx.book; startCh = nx.ch; startV = 1;
        endBook = nx.book; endCh = nx.ch; endV = Math.max(1, nx.v - 1);
        headerless = true;
      }
      if (!SLUGS[startBook] || !SLUGS[endBook]) continue;

      var body = t.slice(bodyStart);
      var segs = [], curBook = startBook, curCh = startCh, nextV = 0, pendingStart = headerless;
      if (!headerless) {
        if (startV > 1) { segs.push({ pos: 0, mark: 0, book: curBook, ch: curCh, v: startV - 1, cont: true }); nextV = startV; }
        else { segs.push({ pos: 0, mark: 0, book: curBook, ch: curCh, v: 1, cont: true }); nextV = 2; }
      }
      SCAN.lastIndex = 0;
      while ((m = SCAN.exec(body))) {
        if (m[1]) { /* book title */
          var nb = bookFromHeading(m[1]);
          if (!nb) continue;
          curBook = nb; curCh = 1;
          if (SINGLE[nb]) {
            var ci = afterAbout(body, m.index + m[0].length);
            segs.push({ pos: ci, mark: m.index, book: curBook, ch: 1, v: 1 });
            nextV = 2; pendingStart = false;
            if (curBook === endBook && endCh === 1 && endV <= 1) break;
          } else {
            nextV = 0; /* wait for the "Chapter N" heading */
          }
        } else if (m[2]) { /* Chapter N */
          var cn = +m[2];
          /* A cross-book page switches to the ending book at its chapter heading. */
          if (curBook === startBook && endBook !== startBook) curBook = endBook;
          curCh = cn;
          var cpos = afterAbout(body, m.index + m[0].length);
          segs.push({ pos: cpos, mark: m.index, book: curBook, ch: cn, v: 1 });
          nextV = 2; pendingStart = false;
          if (curBook === endBook && cn === endCh && endV <= 1) break;
        } else { /* verse number */
          var n = +m[4], pos = m.index + m[0].length, mark = m.index + (m[3] ? m[3].length : 0);
          /* Rare PDF glitch: Mosiah 9:2 comes out as "92 Therefore". */
          if (n > 90 && n < 100 && nextV > 0 && nextV < 10 && n % 10 === nextV) n = nextV;
          if (pendingStart && n === 2) {
            /* A chapter page with no heading (4 Nephi 1): verse 1 starts the page. */
            segs.push({ pos: afterAbout(body, 0), mark: 0, book: curBook, ch: curCh, v: 1 });
            pendingStart = false;
            nextV = 2;
          }
          if (nextV > 0 && n === nextV) {
            segs.push({ pos: pos, mark: mark, book: curBook, ch: curCh, v: n });
            nextV = n + 1;
            if (curBook === endBook && curCh === endCh && n >= endV) break;
          }
        }
      }

      /* Cut each verse at the next verse start or at the footnote block. */
      for (var si = 0; si < segs.length; si++) {
        var seg = segs[si];
        if (seg.v < 1) continue;
        var end = si + 1 < segs.length ? segs[si + 1].mark : body.length;
        var rest = body.slice(seg.pos);
        FOOT.lastIndex = 0;
        var fm = FOOT.exec(rest);
        if (fm) {
          var footAt = seg.pos + fm.index;
          if (footAt < end) end = footAt;
        }
        if (end <= seg.pos) continue;
        var text = cleanText(body.slice(seg.pos, end), seg.v);
        if (!text) continue;
        var key = seg.book + ' ' + seg.ch + ':' + seg.v;
        var rec = byKey[key];
        if (rec) {
          /* Text continuing from the previous page: join it to the same verse. */
          if (seg.cont && lower(rec.text).indexOf(lower(text)) < 0) rec.text = (rec.text + ' ' + text).replace(/\s+/g, ' ').trim();
        } else {
          rec = { ref: key, book: seg.book, ch: seg.ch, v: seg.v, text: text, page: page.p, order: verses.length };
          byKey[key] = rec;
          verses.push(rec);
        }
      }
    }
    return verses;
  }

  /* Search key: lowercase, curly quotes normalised, and printed footnote
     letters (a-e set in front of a word by the PDF text layer) dropped so an
     exact phrase like "pure love of Christ" still matches "the pure b love". */
  function searchKey(text) {
    return lower(text).replace(/(^|\s)[a-e](?=\s)/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function countOccurrences(text, word) {
    if (!word) return 0;
    var n = 0, i = 0;
    while ((i = text.indexOf(word, i)) !== -1) { n++; i += word.length; }
    return n;
  }

  /* Find verses that contain every word of the query. Ranked by how often the
     words (and the exact phrase) appear in the verse. */
  function search(verses, query) {
    var raw = lower(query).replace(/\s+/g, ' ').trim();
    if (!raw || !verses || !verses.length) return [];
    var q = searchKey(raw) || raw;
    var terms = q.split(' ').filter(Boolean);
    var hits = [];
    for (var i = 0; i < verses.length; i++) {
      var v = verses[i], text = searchKey(v.text);
      var all = true;
      for (var k = 0; k < terms.length; k++) if (text.indexOf(terms[k]) < 0) { all = false; break; }
      if (!all) continue;
      var n = countOccurrences(text, q) * 4;
      for (var j = 0; j < terms.length; j++) n += countOccurrences(text, terms[j]);
      hits.push({ ref: v.ref, book: v.book, ch: v.ch, v: v.v, text: v.text, page: v.page, order: v.order, n: n });
    }
    hits.sort(function (a, b) { return b.n - a.n || a.order - b.order; });
    return hits;
  }

  function stripFootnotes(text) {
    var t = String(text == null ? '' : text);
    /* Footnote markers are single lowercase letters set apart by spaces.
       b-z are never English words. "a" is also the article, so remove it only
       where an article cannot go, and before the uncountable word "charity". */
    t = t.replace(/\s+/g, ' ').replace(/(^|\s)[b-hj-z](?=\s)/g, '$1');
    t = t.replace(/\b(the|a|an|my|thy|his|her|our|their|your|its|this|these|those|no|every|any)\s+a(?=\s)/g, '$1');
    t = t.replace(/\ba\s+(?=(?:my|thy|his|her|our|their|your|its|the|this|these|those|an|all|every|no)\b)/g, '');
    t = t.replace(/\ba\s+(?=(?:is|are|was|were|be|been|being|am|hath|hast|have|has|had|doth|do|did|does|shall|shalt|will|wilt|would|should|can|canst|could|may|might|must|saith|said|say|says|spake|speak|speaks|spoke|came|come|comes|went|go|goes|gone|saw|see|sees|seen|heard|hear|hears|gave|give|gives|given|made|make|makes|took|take|takes|taken|brought|bring|brings|found|find|finds|began|begin|begins|became|become|becomes|received|receive|receives|dwelleth|dwell|dwelt|suffereth|suffer|rejoiceth|rejoice|believeth|believe|hopeth|endureth|endure|seeketh|seek|thinketh|think)\b)/g, '');
    t = t.replace(/\ba\s+(?=(?:charity|faith|grace|mercy|love|wisdom|knowledge|understanding|repentance|righteousness)\b)/g, '');
    /* Footnote 'a' also stands before capitalised names: "of a Nephi",
       "And a Laman", "city a Jerusalem". Keep real article phrases such as
       "a God", "a Messiah", "a Moses", "a Jew", "a Nephite" and "a Son". */
    t = t.replace(/(^|[\s\u2014\u2013(])([A-Za-z][A-Za-z.'\u2019-]*)([.,;:!?\u2014\u2013)"\u201d\u2019']*\s*)a\s+([A-Z][A-Za-z'\u2019]*)/g, function (m, lead, prev, gap, next) {
      var keep = /^(?:God|Messiah|Savior|Jew|Moses|Christ|Bible|Man|Nephite|Lamanite|Son|Supreme|New)$/.test(next);
      if (next === 'God' && /^(?:in|that|great)$/i.test(prev)) keep = false;
      if (prev === 'A') keep = false;
      return lead + prev + gap + (keep ? 'a ' : '') + next;
    });
    t = t.replace(/^a\s+([A-Z][A-Za-z'\u2019]*)/, function (m, next) {
      return /^(?:God|Messiah|Savior|Jew|Moses|Christ|Bible|Man|Nephite|Lamanite|Son|Supreme|New)$/.test(next) ? m : next;
    });
    return t.replace(/\s{2,}/g, ' ').trim();
  }

  function snippet(text, query, before, after) {
    var t = stripFootnotes(text), low = lower(t), q = lower(query).replace(/\s+/g, ' ').trim();
    before = before == null ? 70 : before; after = after == null ? 120 : after;
    var at = q ? low.indexOf(q) : -1;
    if (at < 0) {
      var terms = q.split(' ');
      for (var i = 0; i < terms.length; i++) {
        var j = low.indexOf(terms[i]);
        if (j >= 0 && (at < 0 || j < at)) at = j;
      }
    }
    if (at < 0) at = 0;
    var from = Math.max(0, at - before), to = Math.min(t.length, at + q.length + after);
    return (from > 0 ? '\u2026' : '') + stripFootnotes(t.slice(from, to)) + (to < t.length ? '\u2026' : '');
  }

  /* Common Spanish gospel words mapped to the English words of the built-in
     full text. The page uses this so a Spanish search can find English verses. */
  var ES_EN = {
    'fe': 'faith', 'creencia': 'belief', 'creencias': 'beliefs', 'testimonio': 'testimony',
    'oracion': 'prayer', 'orar': 'pray', 'oren': 'pray', 'orando': 'praying',
    'caridad': 'charity', 'amor': 'love', 'amar': 'love', 'amado': 'beloved',
    'gracia': 'grace', 'arrepentimiento': 'repentance', 'arrepentirse': 'repent', 'arrepentir': 'repent',
    'arrepentido': 'repentant', 'perdon': 'forgiveness', 'perdonar': 'forgive', 'perdona': 'forgive',
    'misericordia': 'mercy', 'justicia': 'justice', 'juicio': 'judgment',
    'esperanza': 'hope', 'dios': 'god', 'senor': 'lord', 'jesucristo': 'jesus christ',
    'jesus': 'jesus', 'cristo': 'christ', 'espiritu santo': 'holy ghost', 'espiritu': 'spirit',
    'santo': 'saint', 'santos': 'saints', 'salvacion': 'salvation', 'redencion': 'redemption',
    'redentor': 'redeemer', 'resurreccion': 'resurrection', 'expiacion': 'atonement',
    'sacrificio': 'sacrifice', 'obediencia': 'obedience', 'obedecer': 'obey',
    'mandamiento': 'commandment', 'mandamientos': 'commandments', 'convenio': 'covenant',
    'convenios': 'covenants', 'bautismo': 'baptism', 'bautizado': 'baptized', 'bautizar': 'baptize',
    'profeta': 'prophet', 'profetas': 'prophets', 'revelacion': 'revelation',
    'escritura': 'scripture', 'escrituras': 'scriptures', 'sagradas escrituras': 'holy scriptures',
    'libro de mormon': 'book of mormon', 'plan de salvacion': 'plan of salvation',
    'vida eterna': 'eternal life', 'vida': 'life', 'vidas': 'lives', 'muerte': 'death',
    'resucitado': 'risen', 'angeles': 'angels', 'angel': 'angel', 'vision': 'vision',
    'sueno': 'dream', 'promesa': 'promise', 'promesas': 'promises',
    'bendicion': 'blessing', 'bendiciones': 'blessings', 'milagro': 'miracle', 'milagros': 'miracles',
    'familia': 'family', 'familias': 'families', 'matrimonio': 'marriage', 'esposo': 'husband',
    'esposa': 'wife', 'esposos': 'husbands', 'esposas': 'wives', 'marido': 'husband', 'mujer': 'woman',
    'mujeres': 'women', 'hombre': 'man', 'hombres': 'men', 'hijo': 'son', 'hijos': 'children',
    'hija': 'daughter', 'hijas': 'daughters', 'padre': 'father', 'padres': 'parents',
    'madre': 'mother', 'madres': 'mothers', 'hermano': 'brother', 'hermanos': 'brethren',
    'hermana': 'sister', 'hermanas': 'sisters', 'nino': 'child', 'ninos': 'children',
    'pueblo': 'people', 'pueblos': 'peoples', 'nacion': 'nation', 'naciones': 'nations',
    'rey': 'king', 'reyes': 'kings', 'reina': 'queen', 'juez': 'judge', 'jueces': 'judges',
    'sacerdote': 'priest', 'sacerdocio': 'priesthood', 'iglesia': 'church', 'reino': 'kingdom',
    'cielo': 'heaven', 'cielos': 'heavens', 'tierra': 'earth', 'mundo': 'world',
    'corazon': 'heart', 'corazones': 'hearts', 'alma': 'soul', 'almas': 'souls', 'mente': 'mind',
    'cuerpo': 'body', 'cuerpos': 'bodies', 'fuerza': 'strength', 'fortaleza': 'strength',
    'debilidad': 'weakness', 'debil': 'weak', 'enfermedad': 'sickness', 'enfermo': 'sick',
    'sanacion': 'healing', 'sanar': 'heal', 'sano': 'whole', 'consuelo': 'comfort', 'consolar': 'comfort',
    'paz': 'peace', 'pacifico': 'peaceful', 'pazmakers': 'peacemakers', 'pacificadores': 'peacemakers',
    'guerra': 'war', 'guerras': 'wars', 'conflicto': 'conflict', 'conflictos': 'conflicts',
    'violencia': 'violence', 'espada': 'sword', 'espadas': 'swords', 'ejercito': 'army',
    'soldado': 'soldier', 'soldados': 'soldiers', 'batalla': 'battle', 'batallas': 'battles',
    'enemigo': 'enemy', 'enemigos': 'enemies', 'amigo': 'friend', 'amigos': 'friends',
    'pecado': 'sin', 'pecados': 'sins', 'tentacion': 'temptation', 'tentaciones': 'temptations',
    'malo': 'evil', 'mal': 'evil', 'malvado': 'wicked', 'malvados': 'wicked', 'iniquidad': 'iniquity',
    'justo': 'righteous', 'justos': 'righteous', 'rectitud': 'righteousness', 'verdad': 'truth',
    'verdadero': 'true', 'verdaderas': 'true', 'luz': 'light', 'tinieblas': 'darkness',
    'oscuridad': 'darkness', 'humildad': 'humility', 'humilde': 'humble', 'orgullo': 'pride',
    'orgulloso': 'proud', 'pobre': 'poor', 'pobres': 'poor', 'pobreza': 'poverty', 'rico': 'rich',
    'ricos': 'rich', 'riqueza': 'riches', 'riquezas': 'riches', 'tesoro': 'treasure',
    'tesoros': 'treasures', 'oro': 'gold', 'plata': 'silver', 'trabajo': 'work', 'obras': 'works',
    'obra': 'work', 'servicio': 'service', 'servir': 'serve', 'servido': 'served', 'ayuda': 'help',
    'ayudar': 'help', 'ayuda a los pobres': 'help the poor',
    'diezmo': 'tithe', 'diezmos': 'tithes', 'ofrenda': 'offering', 'ofrendas': 'offerings',
    'ayuno': 'fasting', 'ayunar': 'fast', 'ayuno y oracion': 'fasting and prayer',
    'templo': 'temple', 'templos': 'temples', 'casa del senor': 'house of the lord',
    'llamamiento': 'calling', 'llamamientos': 'callings', 'mision': 'mission', 'misiones': 'missions',
    'misionero': 'missionary', 'misioneros': 'missionaries', 'escriba': 'scribe', 'escribas': 'scribes',
    'ladron': 'thief', 'ladrones': 'thieves', 'asesino': 'murderer', 'asesinos': 'murderers',
    'juicio final': 'final judgment', 'dia de reposo': 'sabbath', 'diezmo y ofrendas': 'tithes and offerings',
    'historia': 'history', 'registro': 'record', 'registros': 'records', 'planchas': 'plates',
    'planchas de oro': 'gold plates', 'profecia': 'prophecy', 'profetas': 'prophets',
    'escogido': 'chosen', 'elegido': 'chosen', 'elegidos': 'chosen', 'cautivo': 'captive',
    'cautivos': 'captives', 'libertad': 'liberty', 'libre': 'free', 'libres': 'free',
    'salvo': 'saved', 'salvar': 'save', 'salvador': 'savior', 'redimir': 'redeem', 'redimido': 'redeemed',
    'sangre': 'blood', 'sangre de cristo': 'blood of christ', 'cuerpo de cristo': 'body of christ',
    'luz de cristo': 'light of christ', 'amor de dios': 'love of god', 'amor de cristo': 'love of christ',
    'palabra de dios': 'word of god', 'hijo de dios': 'son of god', 'hijos de dios': 'sons of god',
    'reino de dios': 'kingdom of god', 'pueblo de dios': 'people of god', 'siervo de dios': 'servant of god',
    'espiritu de dios': 'spirit of god', 'poder de dios': 'power of god', 'mano de dios': 'hand of god',
    'voluntad de dios': 'will of god', 'nombre de cristo': 'name of christ', 'nombre de jesus': 'name of jesus',
    'ultimos dias': 'latter days', 'santos de los ultimos dias': 'latter-day saints',
    'segunda venida': 'second coming', 'venida de cristo': 'coming of christ',
    'inmigracion': 'immigration', 'inmigrante': 'immigrant', 'inmigrantes': 'immigrants',
    'frontera': 'border', 'fronteras': 'borders', 'extranjero': 'stranger', 'extranjeros': 'strangers',
    'refugiado': 'refugee', 'refugiados': 'refugees', 'paz y guerra': 'peace and war',
    'racismo': 'racism', 'prejuicio': 'prejudice', 'prejuicios': 'prejudice',
    'aborto': 'abortion', 'eleccion': 'election', 'elecciones': 'elections', 'voto': 'vote',
    'votar': 'vote', 'gobierno': 'government', 'ley': 'law', 'leyes': 'laws', 'impuesto': 'tax',
    'impuestos': 'taxes', 'armas': 'weapons', 'militar': 'military', 'politica': 'politics',
    'justicia social': 'social justice', 'cuidado de los pobres': 'caring for the poor',
    'cuidar a los pobres': 'care for the poor', 'los pobres': 'the poor',
    'vida cristiana': 'christian life', 'discipulado': 'discipleship', 'discipulo': 'disciple',
    'discipulos': 'disciples', 'testificar': 'testify', 'testimonio de jesus': 'testimony of jesus',
    'nuevo testamento': 'new testament', 'antiguo testamento': 'old testament',
    'libro de mormon': 'book of mormon', 'doctrina y convenios': 'doctrine and covenants',
    'perla de gran precio': 'pearl of great price', 'articulos de fe': 'articles of faith'
  };
  var ES_SKIP = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, un: 1, una: 1, unos: 1, unas: 1, y: 1, e: 1, o: 1, u: 1, a: 1, en: 1, al: 1, con: 1, por: 1, para: 1, sobre: 1, que: 1, se: 1, su: 1, sus: 1, mi: 1, mis: 1, tu: 1, tus: 1, lo: 1, le: 1, les: 1, es: 1, son: 1, era: 1, fue: 1, ser: 1, estar: 1, hay: 1, como: 1, mas: 1, pero: 1, muy: 1, ya: 1, cuando: 1, donde: 1, porque: 1, tambien: 1, todo: 1, toda: 1, todos: 1, todas: 1, este: 1, esta: 1, estos: 1, estas: 1, ese: 1, esa: 1, esos: 1, esas: 1, entre: 1, sin: 1, si: 1, no: 1, ni: 1, me: 1, te: 1, nos: 1, os: 1, eso: 1, esto: 1, aquel: 1, aquella: 1, cual: 1, cuales: 1, quien: 1, quienes: 1 };
  var REF_LIKE = /^[1-4]?\s*[A-Za-z\u00c0-\u024f.]+\s+\d+/;
  function esKey(text) {
    return String(text == null ? '' : text).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u00bf\u00a1.,;:!?"'\u201c\u201d()]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function translateQuery(query) {
    var original = String(query == null ? '' : query);
    var trimmed = original.trim();
    if (!trimmed) return original;
    if (REF_LIKE.test(trimmed)) return original;
    var key = esKey(trimmed);
    if (!key) return original;
    if (Object.prototype.hasOwnProperty.call(ES_EN, key)) return ES_EN[key];
    var words = key.split(' '), out = [], changed = false;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (ES_SKIP[w]) continue;
      if (Object.prototype.hasOwnProperty.call(ES_EN, w)) { out.push(ES_EN[w]); changed = true; }
      else out.push(w);
    }
    if (!changed || !out.length) return original;
    return out.join(' ');
  }

  function verseUrl(ref, lang) {
    var m = String(ref || '').match(/^(.+?)\s+(\d+)(?::\s*(\d+))?/);
    if (!m) return '';
    var slug = ALL_SLUGS[m[1]];
    if (!slug) return '';
    var base = 'https://www.churchofjesuschrist.org/study/scriptures/' + slug + '/' + m[2] + '?lang=' + (lang === 'spa' ? 'spa' : 'eng');
    if (!m[3]) return base;
    return base + '&id=p' + m[3] + '#p' + m[3];
  }

  return { build: build, search: search, snippet: snippet, stripFootnotes: stripFootnotes, verseUrl: verseUrl, searchKey: searchKey, translateQuery: translateQuery, BOOKS: SLUGS };
});
