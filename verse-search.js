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
  var FOOT = /(?:^|\s)(?:(?:\d{1,3}\s+)?\d{1,3}[a-z]|[a-z])\s+(?:(?:tg|bd|ie|gr|heb)\b|See\b|(?:HEB|JST|OR)\b|A of F|(?:[1-4]\s*)?(?:Ne|Kgs|Chr|Sam|Cor|Thess|Tim|Pet|Jn|John|Matt|Mark|Luke|Acts|Rom|Gal|Eph|Philip|Col|Heb|James|Jude|Rev|Gen|Ex|Lev|Num|Deut|Josh|Judg|Ruth|Isa|Jer|Lam|Ezek|Dan|Hosea|Joel|Amos|Obad|Jonah|Micah|Nahum|Hab|Zeph|Hag|Zech|Mal|Abr|Morm|Moro|Hel|Alma|Mosiah|Ether|D&C|JS\u2014H|JS-M|Neh|Ps|Prov|Eccl|Song|Job|Moses|Jacob|Enos|Jarom|Omni|W of M)\b\.?(?=\s*\d))/;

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
    if (m && Object.prototype.hasOwnProperty.call(SLUGS, m[1]) && m[1] !== 'Mormon') return m[1];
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
  function afterAbout(body, from, book) {
    var win = body.slice(from, from + 1200);
    var m = win.match(/\bAbout\s+(?:(?:a\.d\.|b\.c\.)\s*)?\d[\d\s\u2013\u2014\-–—]*?(?:\s*(?:a\.d\.|b\.c\.)|\.)(?=\s|$)/i);
    if (m) return from + m.index + m[0].length;
    /* Ether chapter summaries have no "About ..." line; they end at the first period. */
    if (book === 'Ether') {
      var s = win.match(/\.\s+/);
      if (s) return from + s.index + 1;
    }
    return from;
  }
  /* A section heading after the last verse of a page (for example "The Record of Zeniff"). */
  function introIndex(s) {
    var re = /(?:The Record of Zeniff|An account of (?:Alma|the sons of Mosiah|the preaching of Aaron)|The words (?:which Alma|of Alma)|The commandments of Alma|The account of the people of Nephi|The Prophecy of Nephi|The prophecy of Samuel|Jesus Christ did show himself|The second epistle of Mormon)\b/gi, m;
    while ((m = re.exec(s))) {
      if (/(?:comprising|beginning with)\s+chapters?/i.test(s.slice(m.index, m.index + 700))) return m.index;
    }
    return -1;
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
      if (!Object.prototype.hasOwnProperty.call(SLUGS, startBook) || !Object.prototype.hasOwnProperty.call(SLUGS, endBook)) continue;

      var body = t.slice(bodyStart);
      var segs = [], curBook = startBook, curCh = startCh, nextV = 0, pendingStart = headerless;
      if (!headerless) {
        if (startV > 1) { segs.push({ pos: 0, mark: 0, book: curBook, ch: curCh, v: startV - 1, cont: true }); nextV = startV; }
        else {
          /* A chapter summary can continue on the next page after the running
             header, before verse 1. Skip it when it ends before the first mark. */
          var startPos = 0, aPos = afterAbout(body, 0);
          if (aPos > 0) {
            SCAN.lastIndex = 0;
            var first = SCAN.exec(body);
            if (!first || aPos <= first.index) startPos = aPos;
          }
          segs.push({ pos: startPos, mark: 0, book: curBook, ch: curCh, v: 1, cont: true }); nextV = 2;
        }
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
          var cpos = afterAbout(body, m.index + m[0].length, curBook);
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

      /* Cut each verse at the next verse start, heading, section title, or footnote block. */
      for (var si = 0; si < segs.length; si++) {
        var seg = segs[si];
        if (seg.v < 1) continue;
        var end = si + 1 < segs.length ? segs[si + 1].mark : body.length;
        if (end <= seg.pos) continue;
        var raw = body.slice(seg.pos, end), cut = raw.length;
        var hm = /\bChapter\s+\d+\b/.exec(raw);
        if (hm && hm.index < cut) cut = hm.index;
        var tm = /(?:(?:Third|Fourth) Nephi The Book of Nephi|The Book of Mormon\s+\d+)/.exec(raw);
        if (tm && tm.index < cut) cut = tm.index;
        var ii = introIndex(raw);
        if (ii >= 0 && ii < cut) cut = ii;
        raw = raw.slice(0, cut);
        /* Find the footnote block. An inline footnote block (with verse text after
           it) is removed, and the rest of the verse is kept. */
        var start = 0;
        for (var pass = 0; pass < 20; pass++) {
          FOOT.lastIndex = 0;
          var fm = FOOT.exec(raw.slice(start));
          if (!fm) break;
          var f = start + fm.index, after = f + fm[0].length;
          var tail = raw.slice(after), cont = -1, cm;
          var cre = /\.\s+([a-z][a-z\u2019']{1,})\b/g;
          while ((cm = cre.exec(tail))) {
            if (/^(?:tg|see|heb|bd|ie|gr|or|jst|heading)$/i.test(cm[1])) continue;
            var wi = after + cm.index + cm[0].length - cm[1].length;
            FOOT.lastIndex = 0;
            if (FOOT.test(raw.slice(Math.max(0, wi - 1), wi + 60))) continue;
            cont = wi; break;
          }
          if (cont > f) {
            raw = raw.slice(0, f) + ' ' + raw.slice(cont);
            start = f + 1;
          } else {
            raw = raw.slice(0, f);
            break;
          }
        }
        var text = cleanText(raw, seg.v);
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

  /* Common forms of the same verb in the 2013 text, modern and archaic.
     Searching "say" also finds "said" and "saith", and "come" finds
     "came", so a natural query does not miss the older wording. */
  var FORM_TABLE = 'say says said saith sayest sayeth saying|speak speaks spake spoke spoken speaketh speaking|come comes came cometh coming|go goes went gone goeth going|give gives gave given giveth giving|take takes took taken taketh taking|make makes made maketh making|know knows knew known knoweth knowing knowest|see sees saw seen seeth seeing|hear hears heard heareth hearing|do does did done doth doeth doing dost didst|have has had hath hast having|eat eats ate eaten eating|fall falls fell fallen falling|find finds found finding|think thinks thought thinking|bring brings brought bringing|buy buys bought buying|teach teaches taught teaching|keep keeps kept keeping|send sends sent sending|build builds built building|write writes wrote written writing|rise rises rose risen rising|arise arises arose arisen arising|run runs ran running|sit sits sat sitting|stand stands stood standing|understand understands understood understanding|lay lays laid laying|lead leads led leading|flee flees fled fleeing|bear bears bore born borne bare bearing|beat beats beaten beating|become becomes became becoming|begin begins began begun beginning|bind binds bound binding|break breaks broke broken breaking|choose chooses chose chosen choosing|draw draws drew drawn drawing|drive drives drove driven driving|forget forgets forgot forgotten forgetting|forsake forsakes forsook forsaken forsaking|grow grows grew grown growing|hide hides hid hidden hiding|hold holds held holding|lose loses lost losing|meet meets met meeting|pay pays paid paying|seek seeks sought seeking|sell sells sold selling|shake shakes shook shaken shaking|slay slays slew slain slaying|sleep sleeps slept sleeping|steal steals stole stolen stealing|strike strikes struck stricken striking|swear swears sware sworn swearing|throw throws threw thrown throwing|wake wakes woke woken waking|wear wears wore worn wearing|win wins won winning|smite smites smote smitten smiting|partake partakes partook partaken partaking|work works worked wrought working worketh|cleave cleaves clave cleft cloven cleaving|shall shalt should|will wilt would|can canst could|abide abode abideth abiding|answer answers answered answerest answereth answering|appear appears appeared appeareth appearing|ask asks asked askest asketh asking|baptize baptizes baptized baptizest baptizeth baptizing|believe believes believed believest believeth believing|bless blesses blessed blessest blesseth blessing|call calls called callest calleth calling|carry carries carried carrying|cast casts casteth casting|command commands commanded commandest commandeth commanding|confess confesses confessed confessest confesseth confessing|cry cries cried criest crieth crying|deliver delivers delivered deliverest delivereth delivering|deny denies denied denying|depart departs departed departing|descend descends descended descendedst descending|destroy destroys destroyed destroyeth destroying|die dies died diest dieth dying|dwell dwells dwelt dwellest dwelleth dwelling|endure endures endured endurest endureth enduring|enter enters entered entereth entering|establish establishes established establishest establisheth establishing|fear fears feared fearest feareth fearing|feel feels felt feelest feeling|fight fights fought fighting|fill fills filled fillest filleth filling|follow follows followed followest followeth following|forgive forgives forgave forgiven forgivest forgiveth forgiving|gather gathers gathered gatherest gathereth gathering|grant grants granted grantest granteth granting|heal heals healed healest healeth healing|help helps helped helpest helpeth helping|hope hopes hoped hopest hopeth hoping|humble humbles humbled humblest humbleth humbling|inherit inherits inherited inheriteth inheriting|judge judges judged judgest judgeth judging|kill kills killed killest killeth killing|learn learns learned learnt learning|lift lifts lifted liftest lifteth lifting|live lives lived livest liveth living|look looks looked lookest looketh looking|love loves loved lovest loveth loving|obey obeys obeyed obeyest obeyeth obeying|offer offers offered offerest offereth offering|open opens opened openeth opening|overcome overcomes overcame overcome overcoming|pray prays prayed prayest prayeth praying|preach preaches preached preachest preacheth preaching|promise promises promised promisest promiseth promising|prophesy prophesies prophesied prophesieth prophesying|put puts putting|read reads read reading|receive receives received receivest receiveth receiving|redeem redeems redeemed redeemest redeemeth redeeming|rejoice rejoices rejoiced rejoicest rejoiceth rejoicing|remember remembers remembered rememberest remembereth remembering|repent repents repented repentest repenteth repenting|save saves saved savest saveth saving|search searches searched searchest searcheth searching|serve serves served servest serveth serving|show shows showed shown showest showeth showing|sing sings sang sung singing|sow sows sowed sown sowing|spare spares spared sparing|suffer suffers suffered sufferest suffereth suffering|testify testifies testified testifieth testifying|thank thanks thanked thankest thanketh thanking|trust trusts trusted trusting|turn turns turned turneth turning|walk walks walked walketh walking|weep weeps wept weeping|worship worships worshipped worshiped worshippeth worshipping worshiping|man men|woman women|child children|thief thieves|wife wives|foot feet';
  var FORM_INDEX = Object.create(null);
  (function () {
    var rows = FORM_TABLE.split('|');
    for (var i = 0; i < rows.length; i++) {
      var forms = rows[i].split(' ');
      for (var j = 0; j < forms.length; j++) if (!FORM_INDEX[forms[j]]) FORM_INDEX[forms[j]] = forms;
    }
  })();
  /* All forms of the word, or only the word itself. */
  function variants(term) {
    return Object.prototype.hasOwnProperty.call(FORM_INDEX, term) ? FORM_INDEX[term] : [term];
  }

  /* Find verses that contain every word of the query. Ranked by how often the
     words (and the exact phrase) appear in the verse. */
  function search(verses, query) {
    var raw = lower(query).replace(/\s+/g, ' ').trim();
    if (!raw || !verses || !verses.length) return [];
    var q = searchKey(raw) || raw;
    var terms = q.split(' ').map(function (t) { return t.replace(/^[^a-z0-9\u2019']+|[^a-z0-9\u2019']+$/g, ''); }).filter(Boolean);
    if (!terms.length) return [];
    var phrase = terms.join(' '), groups = terms.map(variants), hits = [];
    for (var i = 0; i < verses.length; i++) {
      var v = verses[i], text = searchKey(v.text);
      var all = true;
      for (var k = 0; k < groups.length; k++) {
        var g = groups[k], found = false;
        for (var a = 0; a < g.length; a++) if (text.indexOf(g[a]) >= 0) { found = true; break; }
        if (!found) { all = false; break; }
      }
      if (!all) continue;
      var n = countOccurrences(text, phrase) * 4;
      for (var j = 0; j < groups.length; j++) {
        var best = 0;
        for (var b = 0; b < groups[j].length; b++) {
          var c = countOccurrences(text, groups[j][b]);
          if (c > best) best = c;
        }
        n += best;
      }
      hits.push({ ref: v.ref, book: v.book, ch: v.ch, v: v.v, text: v.text, page: v.page, order: v.order, n: n });
    }
    hits.sort(function (a, b) { return b.n - a.n || a.order - b.order; });
    return hits;
  }

  /* Spanish word forms. Keys are accent-free and lowercase, like esKey().
     A query in any form finds the other forms of the same word. */
  var FORM_TABLE_ES = 'orar orando oraba oraban orare orara|oracion oraciones|arrepentir arrepiente arrepienten arrepentia arrepentian arrepintio arrepintieron arrepienta arrepientan arrepentido arrepentida arrepentidos arrepentidas arrepentimiento arrepentimientos|bautizar bautiza bautizan bautizo bautizaron bautizaba bautizaban bautizado bautizada bautizados bautizadas bautizando bautismo bautismos|bendecir bendice bendicen bendijo bendijeron bendecia bendecido bendecida bendecidos bendecidas bendiciendo bendicion bendiciones bendito bendita benditos benditas|mandar manda mandan mando mandaron mandaba mandado mandada mandados mandadas mandando mandamiento mandamientos|guardar guarda guardan guardo guardaron guardaba guardado guardada guardados guardadas guardando|salvar salva salvan salvo salvaron salvaba salvado salvada salvados salvadas salvando salvacion salvador|redimir redime redimen redimio redimieron redimido redimida redimidos redimidas redimiendo redentor redencion|predicar predica predican predico predicaron predicaba predicado predicada predicados predicadas predicando predicacion|ensenar ensena ensenan enseno ensenaron ensenaba ensenado ensenada ensenados ensenadas ensenando ensenanza ensenanzas|testificar testifica testifican testifico testificaron testificado testificando testimonio testimonios|sanar sana sanan sano sanaron sanado sanada sanados sanadas sanando sanacion|pecar peca pecan peco pecaron pecado pecados pecador pecadores pecadora pecadoras pecando|amar ama aman amo amaron amaba amado amada amados amadas amando amor amores|temer teme temen temio temieron temido temiendo temor temores|obedecer obedece obedecen obedecio obedecieron obedecia obedecido obediencia obediente obedientes obedeciendo|alabar alaba alaban alabo alabaron alabado alabando alabanza alabanzas|servir sirve sirven sirvio sirvieron servia servian servido sirviendo servicio servicios|seguir sigue siguen siguio siguieron seguia seguian seguido siguiendo|pedir pide piden pidio pidieron pedia pedian pedido pedida pedidos pedidas pidiendo peticion peticiones|morir muere mueren murio murieron muerto muerta muertos muertas muriendo muerte muertes|nacer nace nacen nacio nacieron nacido nacida nacidos nacidas naciendo nacimiento|caer cae caen cayo cayeron caido caida caidos caidas cayendo|traer trae traen trajo trajeron trayendo traido traida traidos traidas|poner pone ponen puso pusieron pondra pondran poniendo puesto puesta puestos puestas|conocer conoce conocen conocio conocieron conocia conocido conocida conocidos conocidas conociendo conocimiento conocimientos|escoger escoge escogen escogio escogieron escogido escogida escogidos escogidas escogiendo elegir elige eligen eligio eligieron elegido elegida elegidos elegidas eligiendo|levantar levanta levantan levanto levantaron levantado levantada levantados levantadas levantando|juzgar juzga juzgan juzgo juzgaron juzgado juzgando juicio juicios juez jueces|creer cree creen creia creian creyo creyeron creera creeran creyendo creido creida creidos|venir viene vienen venia venian vinieron vendra vendran viniendo|ir va van iba iban yendo vaya vayan|tener tiene tienen tenia tenian tuvo tuvieron tendra tendran teniendo|hacer hace hacen hacia hacian hizo hicieron hara haran haciendo hecho hecha hechos hechas|decir dice dicen decia decian dijo dijeron dira diran diciendo dicho dicha dichos dichas|ver ve ven veia veian vio vieron vera veran viendo visto vista vistos vistas|dar da dan daba daban dio dieron dara daran dando dado dada dados dadas|recibir recibe reciben recibio recibieron recibiendo recibido recibida recibidos recibidas|huir huye huyen huyo huyeron huyendo|oir oye oyen oyo oyeron oyendo oido|trabajar trabaja trabajan trabajo trabajaron trabajado trabajando trabajos|reinar reina reinan reino reinaron reinado reinando rey reyes reinas|profetizar profetiza profetizan profetizo profetizaron profetizado profetizando profeta profetas profecia profecias|discipulo discipulos discipula discipulas|angel angeles|hombre hombres|mujer mujeres|hijo hija hijos hijas|hermano hermana hermanos hermanas|padre padres madre madres|senor senora senores|santo santa santos santas|justo justa justos justas|malo mala malos malas|bueno buena buenos buenas|perfecto perfecta perfectos perfectas|siervo sierva siervos siervas|vivo viva vivos vivas|ley leyes';
  var ES_INDEX = Object.create(null);
  (function () {
    var rows = FORM_TABLE_ES.split('|');
    for (var i = 0; i < rows.length; i++) {
      var forms = rows[i].split(' ');
      for (var j = 0; j < forms.length; j++) if (forms[j] && !ES_INDEX[forms[j]]) ES_INDEX[forms[j]] = forms;
    }
  })();
  /* All forms of a Spanish word, or simple plural/singular pairs for words
     outside the table (oracion/oraciones, palabra/palabras, luz/luces). */
  function variantsEs(term) {
    var k = esKey(term);
    if (!k) return [];
    var out = [], seen = Object.create(null);
    function add(x) { if (x && !seen[x]) { seen[x] = 1; out.push(x); } }
    add(k);
    if (Object.prototype.hasOwnProperty.call(ES_INDEX, k)) {
      var forms = ES_INDEX[k];
      for (var i = 0; i < forms.length; i++) add(forms[i]);
    }
    if (k.length >= 4) {
      if (/[aeiou]$/.test(k)) add(k + 's');
      else if (!/s$/.test(k)) add(k + 'es');
      if (/[aeiou]s$/.test(k)) add(k.slice(0, -1));
      if (/[^aeiou]es$/.test(k) && k.length >= 6) add(k.slice(0, -2));
      if (/ces$/.test(k)) add(k.slice(0, -3) + 'z');
      if (/z$/.test(k)) add(k.slice(0, -1) + 'ces');
    }
    if (!out.length) add(k);
    return out;
  }

  /* Spanish search: lowercase, drop accents, and match whole words. */
  function esKey(text) {
    return String(text == null ? '' : text).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function searchEs(verses, query) {
    var q = esKey(query);
    if (!q || !verses || !verses.length) return [];
    var terms = q.split(' ').filter(Boolean), groups = terms.map(variantsEs), hits = [];
    for (var i = 0; i < verses.length; i++) {
      var v = verses[i], padded = ' ' + esKey(v.text) + ' ';
      var all = true;
      for (var k = 0; k < groups.length; k++) {
        var g = groups[k], found = false;
        for (var a = 0; a < g.length; a++) if (padded.indexOf(' ' + g[a] + ' ') >= 0) { found = true; break; }
        if (!found) { all = false; break; }
      }
      if (!all) continue;
      var n = countOccurrences(padded, ' ' + q + ' ') * 4;
      for (var j = 0; j < groups.length; j++) {
        var best = 0;
        for (var b = 0; b < groups[j].length; b++) {
          var c = countOccurrences(padded, ' ' + groups[j][b] + ' ');
          if (c > best) best = c;
        }
        n += best;
      }
      hits.push({ ref: v.ref, book: v.book, ch: v.ch, v: v.v, text: v.text, page: v.page, order: v.order, n: n });
    }
    hits.sort(function (a, b) { return b.n - a.n || a.order - b.order; });
    return hits;
  }

  function wordMap(s) {
    var o = Object.create(null), a = s.split(' ');
    for (var i = 0; i < a.length; i++) if (a[i]) o[a[i]] = 1;
    return o;
  }
  /* Function words, prepositions, pronouns, and auxiliaries cannot follow an
     article. These are the words that cause a marker "a" to be dropped. */
  var DD_DET = wordMap('the a an my thy his her our their your its this these those no every any');
  var DD_FUNC = wordMap('about above across after again against all almost alone along already also although always among amongst an and another any anything as away back because before behind below beneath beside besides between beyond both but by down during each either else enough even ever every except for forth from further hence here hereafter how however if in inside into is are was were be been am hath hast have has had doth do does did shall shalt wilt would should can canst could may might must let it its itself least less many me mine much must my near neither never no none nor not nothing now of off on once only onto or other our out outside over own past per rather same she should since so some something still such than that the their them then there these they this those though through throughout thus thy to together too toward towards under until unto up upon us was we were what when where whether which who whom whose why will with within without would ye yes yet you your');
  var DD_UNCOUNT = wordMap('charity faith grace mercy wisdom knowledge understanding repentance righteousness');
  var DD_VERBS = wordMap('abide abound accept accomplish accuse add adhere administer afflict answer appeal appear appoint arise arm ascend ask assemble assist atone attack attain attempt avenge awake awaken baptize bear beat become befall begin behave behold believe beset bestow bind bless blind blot boast borrow bow break breathe bring build burn burst bury call canker carry cast catch cause cease chasten chain change choose clear cleave close clothe come comfort command commence commend commit compare compel complain comprehend conceive condemn conduct confer confess conquer consecrate consider console constrain consume contend continue convert convince covenant cover create cross crucify cry cure curse cut dance dash deal deceive declare defend deliver deny depart descend desire despise destroy detect devour die direct disannul disbelieve discover dispute distinguish divide divulge draw drink drive dwell dwindle ease eat employ enable encircle end endeavor endure engrave engraven enjoy enter err establish esteem exalt examine exchange excuse execute exercise exhort expect explain fail fall fast fear feast feed feel fellowship fight fill find flatter flee flock flow fly follow forbear forbid foresee forget forgive forsake fortify fret fulfil gain gather get give glorify glory glut go govern graft grant grasp grow guard hang harden harm hate heal hear hearken hedge help hew hide hiss hold hope howl humble hunger hurt impart increase inhabit inherit inquire insist interpret invent join judge justify keep kill kindle kneel know labor lament lay lead learn leave lengthen lick lie lift liken listen live look loose lop lose love magnify maintain make manifest mar march marry mean meet melt minister mock mount mourn murder murmur nourish number obey observe offend offer open operate overcome overflow overpower overrun overtake overthrow part partake pass pay perform perish persecute persist persuade pervert pierce pitch place plant play plead please pluck point poison possess pour praise pray preach prepare preserve press proceed proclaim profit prolong prophesy prosper protect prove publish pull punish pursue put quake quench question raise read reap rebel rebuke recall receive reclaim recover redeem reign reject rejoice release rely remain remember remove rend render repay repent resist rest retain retreat return reveal revile reward rid rise roar rob roll rule run sacrifice sanctify satisfy save say scatter scourge seal search secret secrete secure see seek sell send serve set shake shed shine shoot show shut sift sin sing sit slay slumber smite snatch soften sorrow sound sow spare speak spend spill spin spoil spread spring spurn stagger stain stand stay steer stiffen stir stop strengthen strive struggle subject submit subsist suffer suffice support suppose surround survive swallow swear sweep take tarry taste teach tell tend testify think thirst translate transpire travel tread treasure trim trust try tumble turn understand unfold unstop uphold use usurp utter vanish vary view visit wage wait walk wander war waste watch wax whisper win withdraw wither witness wonder work worship wrest write yield trade act anoint construct covet decoy delight deprive desolate discern doubt forswear lust ordain provide prune purify reach require sepa shock steal stumble succor tempt thank thrust tremble unite warn weary confirm');
  var DD_AUX = wordMap('shall should may might can could will would must let shalt wilt canst didst dost did do does doth is are was were be been being am hath hast have has had');
  var DD_BEHAVE = wordMap('is are was were be been being am hath hast have has had');
  /* Irregular past forms and participles that do not end in -ed or -en. */
  var DD_IRREG = wordMap('ate became began beheld bent beset bit blown bore born borne bought bound brought built burst came caught chose come dealt did done drank drawn drew driven eaten fed fell felt flew fought found gave given gone grew grown heard held hid hit hurt kept knew known laid led left lent lost made meant met paid put ran read risen rode rose said sang sat saw seen sent set shaken shed shone shot showed shown shut slain slept slid sold sought spake spoke spent spoke stood stole struck stuck swam swore sworn taken took taught thought threw told torn threw thrown understood went woke won worn wrote wrought');
  var DD_SKEEP = wordMap('compass bellows carcass Moses wilderness witness means wine-press pass');
  var DD_LY = wordMap('holy goodly lively highly supply wonderfully');
  var DD_LY_ALWAYS = wordMap('goodly lively highly supply');
  var DD_EDKEEP = wordMap('blessed broken chosen fallen favored flaxen frenzied hard-hearted lost promised stiffnecked wicked written');
  var DD_EDNOUN = wordMap('bed damned determined dried hen polished');
  var DD_INGKEEP = wordMap('being blessing burning cursing flaming girding king living lying neighboring never-ending sling stumbling suckling thing tinkling trembling gainsaying writing mourning');
  var DD_ALWAYS = wordMap('token den seed');
  var DD_EST = wordMap('believest desirest forgettest prayest manifest vilest lest');
  var DD_ADJ = wordMap('great deep large certain mighty very speedy little second more warm true new wicked perfect round most good last spacious awful');
  var DD_CAP = { God: 1, Messiah: 1, Savior: 1, Jew: 1, Moses: 1, Bible: 1, Man: 1, Nephite: 1, Lamanite: 1, Zoramite: 1, Son: 1, Supreme: 1, New: 1, Great: 1 };
  /* Verbs that are not normally nouns after an article. An "a" before one
     of these is always a footnote marker. Noun/verb words (hope, judge, rest,
     work, witness, etc.) need the context checks below. */
  var DD_NOUNVERB = wordMap('answer bow cause change charge clear covenant cry curse desire direct dream end fall feast fear gain glory hope judge labor live love mount mock number part place promise rest reward rise sacrifice search scourge secret sin sound stop treasure view war waste whisper witness wonder work');
  var DD_PURE = Object.create(null);
  (function () { for (var k in DD_VERBS) if (!DD_NOUNVERB[k]) DD_PURE[k] = 1; })();
  var DD_PRON = wordMap('i me he she it we ye you they them us him her thou thee');
  var DD_SUBJ = wordMap('i we ye they he she thou');
  var DD_NESSKEEP = wordMap('consciousness firmness forgiveness lowliness willingness witness wilderness');
  var DD_CONJ = wordMap('and or but');
  var DD_MODAL = wordMap('shall should may might can could will would must let shalt wilt canst didst dost did do does doth');
  var DD_DOOBJ = wordMap('good evil more less iniquity land lust otherwise again');
  var DD_NUM = wordMap('one two three four five six seven eight nine ten eleven twelve hundred thousand');
  var DD_NUMREM = wordMap('one two three four five six seven eight nine ten eleven twelve hundred');
  /* Footnote-marker "a" contexts from the 2013 Book of Mormon text: words
     that never follow a real article in the text, and neighbour word pairs
     that occur only after a PDF footnote marker. */
  function ddMarkMap(s) {
    var o = Object.create(null), parts = String(s).split('|');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].split(':');
      if (p[1] !== undefined) o[p[0]] = wordMap(p[1]);
    }
    return o;
  }
  var DD_MARKWORD = wordMap('able abominable accountable acknowledge admonish adultery adversary affliction alive angels angelsandhadconversedwiththem anger angry anguish apparel arouse at author authority awful baptism bare begat blameless blaspheme blood blow bondage bread bruise buy cannot captivity care charitable cheer cheru cherubim cherubims clean cloth compassion condemnation conscience contrary counsel courage damnation dead deliverance desirous despair dilemma diligence divorcement doubtful droop ear endless entrance envy epistle equal eternal evil expert extinct faction fair faithful flesh food forbade forever forty fruit game generation glad glorious gold got government grain guiltless gulf hail happy haughty he head heark hewn him himself hunt imagi imagination imaginations imagine immortality imperfection inasmuch incorruptible industrious inflict inheritance iniquity insomuch instruct intercession joy joyous judg judgment justice knelt liberty like likeness lucre mad manna martyrdom meat meek mightier mindful miserable mix mockery money mortality moth mountain nature naught northward nowise obedient obtain old order over-zealous overzealous path patience patient peace perish perishwith persecution pestilence plain poisonous ponder portionoftheworduntilthey powerful prayer precept pride priestcraft prison probation promised purpose quick rain rash ready real reckon reconcile refuge refuse reputation rest restore rich riotous ripe sackcloth salvation scorn serviceable seventy shame sick slew slippery slothful slow smote sorrow sorrowbecauseof sorry south southward steadfast steel stiff strength stubble stupor sunk sware swept temperate therefore thrice thunder tight top trample transgression tribulation trouble twenty-four unalterable unbelief unchangeable unclean unfaithful vanity veil vengeance vine wade wash water welfare well whatsoever whiter whither whosoever wine worth wrath wroth');
  var DD_MARK_NEXT2 = ddMarkMap('battle:against|better:that than for|bow:down|branch:also|carnal:and nature sensual|chance:throughout|charge:concerning|chief:captains|choice:above|city:to|contention:is|day:the they be whosoever|death:hath by that and comes in for _ not but|desire:to|destruction:_ awaiteth|dry:and|dumb:that|fallen:he|false:witness|familiar:spirits|famine:and people|fear:came|few:because|filthy:water|fire:should|firm:and|first:appeared who|fountain:cannot|free:according and from|full:of|good:works cometh|great:signs were day|greater:iniquities signs|guilty:of|hard:words things for|hell:and|high:priests birth|honey:shall|hope:how|house:to|jealous:of|just:take|king:save to men|lamanite:prophesies|land:_|large:bodies|light:and|loathsome:unto|lost:he|man:had|means:to for|merciful:unto the|mighty:to|more:of than cursed|moses:was whom will yea|nation:kindred shall|natural:man|new:_|numerous:almost yea|parent:whose|people:shall|perfect:even|possession:of|power:and given to according all that wherefore|precious:above things|prophecy:and|prophet:which|rebellion:against|redemption:cometh unto|remembrance:the|sacrifice:and their|secret:from murderers band and|seed:of unto|seer:after|sheep:have|small:but means|sober:my|separate:one|sorrowful:because|strict:are|strong:like|surety:hope|swift:to|sword:_|temporal:and|tree:of|true:of for _|vain:i in repetitions like|valley:on|war:one|weak:like because|whale:that|white:even through|wild:beasts|wise:what yet in|wo:be unto shall|word:which of|work:a|young:was|zealous:for');
  var DD_MARK_PREV = ddMarkMap('branch:righteous|chief:first|descendant:pure|fire:down|foolish:how|great:many|guilty:am|high:being|just:are unto anditshallbemadeknownunto|land:that|plan:cunning|portion:lesser|remembrance:in|rock:and|sign:another|true:are');
  function ddWord(tok) { var m = /[A-Za-z]+(?:['\u2019.-][A-Za-z]+)*/.exec(tok || ''); return m ? m[0] : ''; }
  function stripFootnotes(text) {
    var t = String(text == null ? '' : text);
    /* Footnote markers are single lowercase letters set apart by spaces.
       b-z are never English words. "a" is also the article, so remove it only
       where an article cannot go. */
    /* Standalone lowercase letters b-z (including i) never form a word in
       the English text. They can sit after a space, after an em or en dash,
       or at the end of the text. Standalone digits are printed footnote
       markers too; the English verse text has no digits. */
    t = t.replace(/\s+/g, ' ').replace(/([\u2014\u2013])[b-z]\s+/g, '$1');
    t = t.replace(/(^|[\s\u2014\u2013])[b-z](?=[\s\u2014\u2013]|$)/g, '$1');
    t = t.replace(/(^|\s)\d(?=\s|$)/g, '$1');
    t = t.replace(/([\u2014\u2013])a\s+(?=[A-Z])/g, '$1');
    t = t.replace(/([A-Za-z]+)([\u2014\u2013])a\s+\1\b/gi, '$1$2$1');
    var toks = t.split(' ').filter(function (x) { return x !== ''; });
    var out = [];
    function cleanTok(tk, w) { return tk.replace(/^[^A-Za-z]+/, '') === w; }
    function nounish(j, upperAllowed) {
      if (j < 0 || j >= toks.length) return false;
      var w = ddWord(toks[j]);
      if (!w) return false;
      if (w === 'and') return true;
      if (!upperAllowed && DD_FUNC[w.toLowerCase()]) return false;
      return true;
    }
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (tok !== 'a') { out.push(tok); continue; }
      var prev = ddWord(toks[i - 1] || ''), next = ddWord(toks[i + 1] || ''), nl = next.toLowerCase();
      var nextTok = toks[i + 1] || '';
      var keep = !next && /^\d/.test(nextTok);
      if (next) {
        var pl0 = prev.toLowerCase();
        var pp0 = ddWord(toks[i - 2] || '').toLowerCase();
        var prevClean = toks[i - 1] && toks[i - 1].replace(/^[^A-Za-z]+/, '') === prev;
        if (next === 'a') keep = true;
        else if (DD_DET[pl0] || (prevClean && DD_SUBJ[pl0])) {
          keep = (nl === 'remnant' && pl0 === 'we' && pp0 === 'not') || (nl === 'shadow' && pl0 === 'he' && pp0 === 'hath') || (nl === 'writing' && pl0 === 'her');
        }
        else if (DD_NUM[pl0] && prevClean) keep = false;
        else if (DD_FUNC[nl] && !/^[A-Z]/.test(next)) keep = nl === 'still';
        else if (/^[A-Z]/.test(next)) {
          keep = Object.prototype.hasOwnProperty.call(DD_CAP, next);
          if (next === 'Christ') keep = prev.toLowerCase() !== 'of';
          if (next === 'God' && /^(?:in|that|great)$/i.test(prev)) keep = false;
          if (next === 'Great') keep = /^(?:was|in|is)$/i.test(prev);
          if (next === 'Moses') keep = prev.toLowerCase() === 'up';
          if (next === 'Jew') keep = prev.toLowerCase() === 'of';
          if (prev === 'A') keep = false;
        } else if (DD_NUMREM[nl]) keep = false;
        else if (DD_UNCOUNT[nl]) {
          if (nl === 'knowledge') keep = pl0 !== 'me';
          else if (nl === 'repentance') keep = pl0 === 'and';
          else keep = false;
        }
        else if (/s$/i.test(next)) {
          if (/ness$/i.test(next)) {
            if (DD_NESSKEEP[nl]) keep = true;
            else if (nl === 'steadfastness') keep = ddWord(toks[i + 2] || '') === 'in';
            else if (nl === 'likeness') keep = pl0 !== 'own';
            else keep = false;
          } else {
            keep = (/(?:less|ous)$/i.test(next) && nl !== 'bless') || /[\u2019']s$/i.test(next) || !!DD_SKEEP[nl];
            if (nl === 'hiss') keep = ddWord(toks[i + 2] || '') === 'and';
          }
        } else if (DD_FUNC[nl]) keep = false;
        else if ((pl0 === 'do' || pl0 === 'does' || pl0 === 'did' || pl0 === 'doth') && DD_DOOBJ[nl]) keep = false;
        else if (DD_ALWAYS[nl]) keep = true;
        else if (nl === 'false') { var nx2 = ddWord(toks[i + 2] || ''); keep = !(nx2 === 'and' || (/s$/i.test(nx2) && !/ss$/i.test(nx2))); }
        else if (nl === 'fit') keep = false;
        else if (DD_ADJ[prev.toLowerCase()]) keep = pl0 === 'great' && /^(?:number|work|crime|slaughter|miracle)$/.test(nl);
        else if (/ly$/i.test(next)) keep = !!DD_LY[nl] && (!!DD_LY_ALWAYS[nl] || nounish(i + 2));
        else if (/eth$/i.test(next) || DD_EST[nl]) keep = false;
        else if (/ed$/i.test(next) || /en$/i.test(next)) {
          if (nl === 'hardened') keep = pl0 === 'and';
          else keep = !!DD_EDNOUN[nl] || (!!DD_EDKEEP[nl] && cleanTok(nextTok, next) && nounish(i + 2));
        }
        else if (/ing$/i.test(next)) {
          if (DD_INGKEEP[nl]) keep = true;
          else if (nl === 'howling') keep = pl0 !== 'and';
          else if (nl === 'cunning') keep = nounish(i + 2);
          else keep = false;
        } else if (DD_EDKEEP[nl] && !DD_VERBS[nl]) keep = cleanTok(nextTok, next) && nounish(i + 2);
        else if (DD_IRREG[nl] || DD_VERBS[nl]) {
          var pl = prev.toLowerCase();
          if (DD_EDKEEP[nl]) keep = cleanTok(nextTok, next) && nounish(i + 2);
          else if (DD_NOUNVERB[nl]) {
            var pl2 = ddWord(toks[i - 2] || '').toLowerCase();
            var nx2 = ddWord(toks[i + 2] || '').toLowerCase();
            if (nl === 'cry' && (nx2 === 'go' || nx2 === 'went')) keep = true;
            else if (nl === 'work' && pl === 'do') keep = true;
            else if (DD_PRON[pl] || DD_MODAL[pl]) keep = false;
            else if ((pl === 'not' || pl === 'never') && DD_AUX[pl2]) keep = false;
            else if (nx2 === 'ye') keep = false;
            else if (pl === 'to' && nl === 'war') keep = false;
            else if (nl === 'labor') keep = pl !== 'and' && pl !== 'much';
            else if (nl === 'judge') keep = pl !== 'to' && !(pl === 'lord' && nx2 === 'of');
            else if (nl === 'fear') keep = pl !== 'and';
            else if (nl === 'cry') keep = pl !== 'and' && pl !== 'yea';
            else if (nl === 'search') keep = pl !== 'to';
            else if (nl === 'gain') keep = pl !== 'get';
            else if (nl === 'reward') keep = pl !== 'for';
            else if (nl === 'rest') keep = pl !== 'at';
            else if (nl === 'glory') keep = pl !== 'in' && pl !== 'have';
            else if (nl === 'mock') keep = pl !== 'to';
            else keep = true;
          } else if (DD_IRREG[nl] || DD_PURE[nl]) keep = false;
          else if (DD_AUX[pl] && pl !== 'have' && pl !== 'has' && pl !== 'had') keep = false;
          else if (pl === 'to') keep = false;
          else if (DD_PRON[pl] || DD_CONJ[pl]) keep = false;
          else keep = true;
        } else if (nl.indexOf('-') > 0 && DD_FUNC[nl.split('-')[0]]) keep = false;
        else keep = true;
      }
      if (keep && next) {
        var mark = !!(DD_MARKWORD[nl] || (DD_MARK_NEXT2[nl] && DD_MARK_NEXT2[nl][ddWord(toks[i + 2] || '').toLowerCase() || '_']) || (DD_MARK_PREV[nl] && DD_MARK_PREV[nl][pl0]));
        if (!mark) {
          var mn2 = ddWord(toks[i + 2] || '').toLowerCase(), mn3 = ddWord(toks[i + 3] || '').toLowerCase();
          var mp2 = ddWord(toks[i - 2] || '').toLowerCase(), mp4 = ddWord(toks[i - 4] || '').toLowerCase();
          if (nl === 'true' && pl0 === 'is' && mn2 === 'and' && mn3 !== 'living') mark = true;
          else if (nl === 'seer' && pl0 === 'choice' && mn2 === 'will') mark = true;
          else if (nl === 'stiffnecked' && mp2 === 'perverse') mark = true;
          else if (nl === 'governor' && mp4 === 'appointed') mark = true;
        }
        if (mark) keep = false;
      }
      if (keep) out.push('a');
    }
    return out.join(' ').replace(/\s{2,}/g, ' ').trim();
  }

  var ES_ACC = { a: 'a\u00e1\u00e0', e: 'e\u00e9\u00e8', i: 'i\u00ed\u00ec', o: 'o\u00f3\u00f2', u: 'u\u00fa\u00f9\u00fc', n: 'n\u00f1' };
  function esPattern(term) {
    return String(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[aeioun]/g, function (c) { return '[' + ES_ACC[c] + ']'; });
  }
  function esPhrasePattern(phrase) {
    return esKey(phrase).split(' ').filter(Boolean).map(esPattern).join('\\s+');
  }

  function snippet(text, query, before, after, noStrip, lang) {
    var t = noStrip ? String(text == null ? '' : text).replace(/\s+/g, ' ').trim() : stripFootnotes(text);
    var low = lower(t), q = lower(query).replace(/\s+/g, ' ').trim();
    before = before == null ? 70 : before; after = after == null ? 120 : after;
    var at = q ? low.indexOf(q) : -1;
    if (at < 0 && lang === 'es') {
      try {
        var pm = q ? new RegExp(esPhrasePattern(q), 'i').exec(low) : null;
        if (pm) at = pm.index;
        else {
          var sterms = esKey(query).split(' ').filter(Boolean);
          for (var si = 0; si < sterms.length; si++) {
            var sv = variantsEs(sterms[si]);
            for (var sa = 0; sa < sv.length; sa++) {
              var sm = new RegExp('\\b' + esPattern(sv[sa]) + '\\b', 'i').exec(low);
              if (sm && (at < 0 || sm.index < at)) at = sm.index;
            }
          }
        }
      } catch (e) {}
    }
    if (at < 0) {
      var terms = q.split(' ');
      for (var i = 0; i < terms.length; i++) {
        var alts = variants(terms[i]);
        for (var a = 0; a < alts.length; a++) {
          var j = low.indexOf(alts[a]);
          if (j >= 0 && (at < 0 || j < at)) at = j;
        }
      }
    }
    if (at < 0) at = 0;
    var from = Math.max(0, at - before), to = Math.min(t.length, at + q.length + after);
    var piece = noStrip ? t.slice(from, to) : stripFootnotes(t.slice(from, to));
    return (from > 0 ? '\u2026' : '') + piece + (to < t.length ? '\u2026' : '');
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
      if (Object.prototype.hasOwnProperty.call(ES_SKIP, w)) continue;
      if (Object.prototype.hasOwnProperty.call(ES_EN, w)) { out.push(ES_EN[w]); changed = true; }
      else out.push(w);
    }
    if (!changed || !out.length) return original;
    return out.join(' ');
  }

  function verseUrl(ref, lang) {
    var m = String(ref || '').match(/^(.+?)\s+(\d+)(?::\s*(\d+))?/);
    if (!m) return '';
    var slug = Object.prototype.hasOwnProperty.call(ALL_SLUGS, m[1]) ? ALL_SLUGS[m[1]] : '';
    if (!slug) return '';
    var base = 'https://www.churchofjesuschrist.org/study/scriptures/' + slug + '/' + m[2] + '?lang=' + (lang === 'spa' ? 'spa' : 'eng');
    if (!m[3]) return base;
    return base + '&id=p' + m[3] + '#p' + m[3];
  }

  return { build: build, search: search, searchEs: searchEs, esKey: esKey, variants: variants, variantsEs: variantsEs, snippet: snippet, stripFootnotes: stripFootnotes, verseUrl: verseUrl, searchKey: searchKey, translateQuery: translateQuery, BOOKS: SLUGS };
});
