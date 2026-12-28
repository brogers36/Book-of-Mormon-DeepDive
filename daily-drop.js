/* DeepDive: "Daily spiritual drop" — one short lesson, fact, scripture, or
   invitation for each day. It shows on Home once per day and can be opened
   again from the Home button. The data part also loads in Node for tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveDaily = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Scripture link map: book name -> path on churchofjesuschrist.org. */
  var BOOKS = {
    '1 Nephi': 'bofm/1-ne', '2 Nephi': 'bofm/2-ne', '3 Nephi': 'bofm/3-ne', '4 Nephi': 'bofm/4-ne',
    'Jacob': 'bofm/jacob', 'Enos': 'bofm/enos', 'Jarom': 'bofm/jarom', 'Omni': 'bofm/omni',
    'Mosiah': 'bofm/mosiah', 'Alma': 'bofm/alma', 'Helaman': 'bofm/hel', 'Mormon': 'bofm/morm',
    'Ether': 'bofm/ether', 'Moroni': 'bofm/moro', 'Doctrine and Covenants': 'dc-testament/dc',
    '1 Kings': 'ot/1-kgs'
  };

  /* Build a churchofjesuschrist.org link from a reference such as "Alma 32:28".
     es = true gives the Spanish scriptures site (lang=spa). */
  function refUrl(ref, es) {
    var lang = es ? 'spa' : 'eng';
    var m = /^(.+?)\s(\d+):(\d+)(?:-(\d+))?$/.exec(String(ref || '').trim());
    if (!m || !Object.prototype.hasOwnProperty.call(BOOKS, m[1])) return 'https://www.churchofjesuschrist.org/study/scriptures?lang=' + lang;
    var v = m[3], end = m[4];
    var id = end ? 'p' + v + '-p' + end : 'p' + v;
    return 'https://www.churchofjesuschrist.org/study/scriptures/' + BOOKS[m[1]] + '/' + m[2] + '?lang=' + lang + '&id=' + id + '#p' + v;
  }

  var TYPES = {
    lesson: ['Quick lesson', 'Lecci\u00f3n breve'],
    fact: ['Book of Mormon fact', 'Dato del Libro de Morm\u00f3n'],
    scripture: ['Scripture', 'Escritura'],
    invitation: ['Try this today', 'Prueba esto hoy']
  };

  /* Each item has a type, a title, a short body, and an optional scripture reference. */
  var ITEMS = [
    { type: 'lesson', title: ['Faith is like a seed', 'La fe es como una semilla'],
      body: ['Alma 32 compares faith to a seed. If you plant it and care for it, it grows. If you ignore it, it does not.', 'Alma 32 compara la fe con una semilla. Si la plantas y la cuidas, crece. Si la ignoras, no crece.'],
      ref: 'Alma 32:28' },
    { type: 'fact', title: ['The first printing was in 1830', 'La primera impresi\u00f3n fue en 1830'],
      body: ['The Book of Mormon was first published in Palmyra, New York, in March 1830.', 'El Libro de Morm\u00f3n se public\u00f3 por primera vez en Palmyra, Nueva York, en marzo de 1830.'] },
    { type: 'scripture', title: ['I will go and do', 'Irr\u00e9 y har\u00e9'],
      body: ['Nephi said, \u201cI will go and do the things which the Lord hath commanded\u201d (1 Nephi 3:7).', 'Nefi dijo: \u00abIrr\u00e9 y har\u00e9 lo que el Se\u00f1or ha mandado\u00bb (1 Nefi 3:7).'],
      ref: '1 Nephi 3:7' },
    { type: 'invitation', title: ['Ask one honest question', 'Haz una pregunta sincera'],
      body: ['Before you study today, ask God one honest question. Then pause and listen.', 'Antes de estudiar hoy, haz una pregunta sincera a Dios. Luego haz una pausa y escucha.'] },
    { type: 'lesson', title: ['Grace is more than forgiveness', 'La gracia es m\u00e1s que perd\u00f3n'],
      body: ['Grace is the power of Christ to forgive, heal, and strengthen us. It helps us change and keep going.', 'La gracia es el poder de Cristo para perdonarnos, sanarnos y fortalecernos. Nos ayuda a cambiar y seguir adelante.'],
      ref: '2 Nephi 25:23' },
    { type: 'fact', title: ['Fifteen books, 239 chapters', 'Quince libros, 239 cap\u00edtulos'],
      body: ['The Book of Mormon has 15 books, from 1 Nephi to Moroni, and 239 chapters.', 'El Libro de Morm\u00f3n tiene 15 libros, desde 1 Nefi hasta Moroni, y 239 cap\u00edtulos.'] },
    { type: 'scripture', title: ['Believe in God', 'Cree en Dios'],
      body: ['Mosiah 4:9 invites us to believe in God and in His Son, Jesus Christ.', 'Mos\u00edah 4:9 nos invita a creer en Dios y en Su Hijo, Jesucristo.'],
      ref: 'Mosiah 4:9' },
    { type: 'lesson', title: ['Small and simple things', 'Cosas peque\u00f1as y sencillas'],
      body: ['Alma 37:6: \u201cBy small and simple things are great things brought to pass.\u201d Small acts of faith matter.', 'Alma 37:6: \u00abPor cosas peque\u00f1as y sencillas se realizan grandes cosas.\u00bb Los peque\u00f1os actos de fe importan.'],
      ref: 'Alma 37:6' },
    { type: 'fact', title: ['Moroni was the last writer', 'Moroni fue el \u00faltimo escritor'],
      body: ['Moroni finished the record and buried the plates in a hill. He also wrote the last words of the Book of Mormon.', 'Moroni termin\u00f3 el registro y enterr\u00f3 las planchas en un cerro. Tambi\u00e9n escribi\u00f3 las \u00faltimas palabras del Libro de Morm\u00f3n.'],
      ref: 'Moroni 10:34' },
    { type: 'invitation', title: ['Write one line', 'Escribe una l\u00ednea'],
      body: ['Write one sentence about what you noticed or felt today. A short note helps you remember.', 'Escribe una oraci\u00f3n sobre lo que notaste o sentiste hoy. Una nota breve te ayuda a recordar.'] },
    { type: 'scripture', title: ['Charity is kind', 'La caridad es benigna'],
      body: ['Moroni 7:45: \u201cCharity suffereth long, and is kind.\u201d Christlike love is patient and active.', 'Moroni 7:45: \u00abLa caridad es sufrida y es benigna.\u00bb El amor semejante al de Cristo es paciente y activo.'],
      ref: 'Moroni 7:45' },
    { type: 'lesson', title: ['Mind and heart', 'Mente y coraz\u00f3n'],
      body: ['The Lord taught Oliver Cowdery that revelation comes \u201cin your mind and in your heart\u201d (Doctrine and Covenants 8:2).', 'El Se\u00f1or ense\u00f1\u00f3 a Oliver Cowdery que la revelaci\u00f3n llega \u00aben tu mente y en tu coraz\u00f3n\u00bb (Doctrina y Convenios 8:2).'],
      ref: 'Doctrine and Covenants 8:2' },
    { type: 'fact', title: ['Several peoples in one record', 'Varios pueblos en un solo registro'],
      body: ['The Book of Mormon tells of several groups, including the Nephites, the Lamanites, the Mulekites, and the Jaredites.', 'El Libro de Morm\u00f3n habla de varios grupos, como los nefitas, los lamanitas, los mulekitas y los jareditas.'] },
    { type: 'invitation', title: ['Carry a verse with you', 'Lleva un vers\u00edculo contigo'],
      body: ['Choose one verse from today\u2019s study. Think about it again during the day.', 'Elige un vers\u00edculo de tu estudio de hoy. Pi\u00e9nsalo de nuevo durante el d\u00eda.'] },
    { type: 'lesson', title: ['Opposition helps us choose', 'La oposici\u00f3n nos ayuda a elegir'],
      body: ['2 Nephi 2 teaches that opposition is part of God\u2019s plan. It lets us learn to choose what is good.', '2 Nefi 2 ense\u00f1a que la oposici\u00f3n es parte del plan de Dios. Nos permite aprender a elegir el bien.'],
      ref: '2 Nephi 2:11' },
    { type: 'fact', title: ['Mormon led armies', 'Morm\u00f3n dirigi\u00f3 ej\u00e9rcitos'],
      body: ['Mormon compiled the record. As a young man, he also became the commander of the Nephite armies (Mormon 2:1\u20132).', 'Morm\u00f3n compil\u00f3 el registro. De joven tambi\u00e9n lleg\u00f3 a ser comandante de los ej\u00e9rcitos nefitas (Morm\u00f3n 2:1-2).'],
      ref: 'Mormon 2:1' },
    { type: 'scripture', title: ['All are alike unto God', 'Todos son iguales ante Dios'],
      body: ['2 Nephi 26:33 says that all people are alike unto God and that He invites everyone to come to Him.', '2 Nefi 26:33 dice que todos son iguales ante Dios y que \u00c9l invita a todos a venir a \u00c9l.'],
      ref: '2 Nephi 26:33' },
    { type: 'invitation', title: ['Say thank you', 'Da gracias'],
      body: ['Name three blessings in your life and thank God for each one.', 'Nombra tres bendiciones de tu vida y agradece a Dios por cada una.'] },
    { type: 'lesson', title: ['A still small voice', 'Una voz apacible y delicada'],
      body: ['God often speaks in quiet ways. Helaman 5:30 describes a still small voice, like a whisper.', 'Dios suele hablar de maneras calladas. Helam\u00e1n 5:30 describe una voz apacible y delicada, como un susurro.'],
      ref: 'Helaman 5:30' },
    { type: 'fact', title: ['Written by prophecy and revelation', 'Escrito por profec\u00eda y revelaci\u00f3n'],
      body: ['The title page says the Book of Mormon was written \u201cby the spirit of prophecy and of revelation.\u201d', 'La portada dice que el Libro de Morm\u00f3n se escribi\u00f3 \u00abpor el esp\u00edritu de profec\u00eda y de revelaci\u00f3n\u00bb.'] },
    { type: 'scripture', title: ['Press forward', 'Seguir adelante'],
      body: ['2 Nephi 31:20 invites us to \u201cpress forward with a steadfastness in Christ.\u201d Keep moving toward Him.', '2 Nefi 31:20 nos invita a \u00abseguir adelante con firmeza en Cristo\u00bb. Sigue avanzando hacia \u00c9l.'],
      ref: '2 Nephi 31:20' },
    { type: 'lesson', title: ['Prayer can widen our love', 'La oraci\u00f3n puede ampliar nuestro amor'],
      body: ['Enos prayed for himself, then for his family, then for his enemies. Prayer can widen our love.', 'En\u00f3s or\u00f3 por s\u00ed mismo, luego por su familia y luego por sus enemigos. La oraci\u00f3n puede ampliar nuestro amor.'],
      ref: 'Enos 1:4' },
    { type: 'invitation', title: ['Read a verse aloud', 'Lee un vers\u00edculo en voz alta'],
      body: ['Open a verse and read it aloud slowly. Notice one word that stands out to you.', 'Abre un vers\u00edculo y l\u00e9elo en voz alta despacio. Nota una palabra que te llame la atenci\u00f3n.'] },
    { type: 'fact', title: ['Alma has 63 chapters', 'Alma tiene 63 cap\u00edtulos'],
      body: ['Alma is the longest book in the Book of Mormon by chapters. It has 63 chapters.', 'Alma es el libro m\u00e1s largo del Libro de Morm\u00f3n por n\u00famero de cap\u00edtulos. Tiene 63 cap\u00edtulos.'] },
    { type: 'lesson', title: ['Weak things can become strong', 'Lo d\u00e9bil puede hacerse fuerte'],
      body: ['Ether 12:27 teaches that God can make weak things strong through His grace.', '\u00c9ter 12:27 ense\u00f1a que Dios puede hacer fuertes las cosas d\u00e9biles mediante Su gracia.'],
      ref: 'Ether 12:27' },
    { type: 'scripture', title: ['Strength to bear burdens', 'Fuerza para soportar cargas'],
      body: ['Mosiah 24:15: the Lord strengthened His people so they could bear their burdens with ease.', 'Mos\u00edah 24:15: el Se\u00f1or fortaleci\u00f3 a Su pueblo para que pudiera soportar sus cargas con facilidad.'],
      ref: 'Mosiah 24:15' },
    { type: 'invitation', title: ['Share one sentence', 'Comparte una oraci\u00f3n'],
      body: ['Tell a friend or family member one thing you learned today.', 'Cuenta a un amigo o familiar una cosa que aprendiste hoy.'] },
    { type: 'lesson', title: ['Christ is the center', 'Cristo es el centro'],
      body: ['Every prophet in the Book of Mormon points to Jesus Christ. He is the center of the whole record.', 'Cada profeta del Libro de Morm\u00f3n se\u00f1ala a Jesucristo. \u00c9l es el centro de todo el registro.'],
      ref: '2 Nephi 25:26' },
    { type: 'fact', title: ['Named after Mormon', 'Lleva el nombre de Morm\u00f3n'],
      body: ['The Book of Mormon is named after Mormon, the prophet who compiled most of the record.', 'El Libro de Morm\u00f3n lleva el nombre de Morm\u00f3n, el profeta que compil\u00f3 la mayor parte del registro.'] },
    { type: 'scripture', title: ['Pray in your families', 'Oren en familia'],
      body: ['3 Nephi 18:19\u201320 invites families to pray together in the name of Jesus Christ.', '3 Nefi 18:19-20 invita a las familias a orar juntas en el nombre de Jesucristo.'],
      ref: '3 Nephi 18:19-20' }
  ];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* Local calendar day, for example "2026-12-27". */
  function dateKey(date) {
    var d = date instanceof Date ? date : new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* Same item for every visit on the same local day; the next day moves to the next item. */
  function pick(date) {
    var d = date instanceof Date ? date : new Date();
    var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    var idx = ((day % ITEMS.length) + ITEMS.length) % ITEMS.length;
    return { index: idx, item: ITEMS[idx], day: day };
  }

  function linkFor(item, es) {
    return item && item.ref ? refUrl(item.ref, es) : '';
  }

  /* ---------- Page UI ---------- */
  function init() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    var es = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
    var L = function (en, sp) { return es() ? sp : en; };
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
      });
    };
    var SEEN_KEY = 'deepdive-daily-seen';
    var overlay = document.createElement('div');
    overlay.id = 'ddDaily';
    overlay.className = 'dd-modal dd-daily-modal hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ddDailyTitle');
    document.body.appendChild(overlay);

    var openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.id = 'ddDailyOpen';
    openBtn.className = 'dd-daily-open';
    var grid = document.querySelector('#home .v12-choice-grid');
    if (grid && grid.parentNode) grid.parentNode.insertBefore(openBtn, grid);

    function labelOpen() {
      openBtn.textContent = '\u2726 ' + L('Today\u2019s spiritual drop', 'Pausa espiritual de hoy');
      openBtn.setAttribute('aria-label', L('Open today\u2019s spiritual drop', 'Abrir la pausa espiritual de hoy'));
    }

    function html() {
      var isEs = es();
      var p = pick(new Date());
      var it = p.item;
      var type = TYPES[it.type] || TYPES.lesson;
      var url = linkFor(it, isEs);
      return '<div class="dd-modal-card dd-daily-card" role="document">' +
        '<button type="button" class="dd-modal-x" aria-label="' + esc(L('Close', 'Cerrar')) + '">\u2715</button>' +
        '<div class="dd-daily-eyebrow">\u2726 ' + esc(L('Daily spiritual drop', 'Pausa espiritual diaria')) + '</div>' +
        '<span class="dd-daily-type dd-daily-type-' + esc(it.type) + '">' + esc(isEs ? type[1] : type[0]) + '</span>' +
        '<h2 id="ddDailyTitle">' + esc(isEs ? it.title[1] : it.title[0]) + '</h2>' +
        '<p class="dd-daily-body">' + esc(isEs ? it.body[1] : it.body[0]) + '</p>' +
        (url ? '<p class="dd-daily-ref"><a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(L('Read this scripture online \u2197', 'Leer esta Escritura en l\u00ednea \u2197')) + '</a></p>' : '') +
        '<div class="dd-daily-actions"><button type="button" class="primary dd-daily-close">' + esc(L('Close', 'Cerrar')) + '</button></div>' +
        '</div>';
    }

    function render() {
      overlay.innerHTML = html();
      var x = overlay.querySelector('.dd-modal-x');
      if (x) x.onclick = close;
      var c = overlay.querySelector('.dd-daily-close');
      if (c) c.onclick = close;
    }

    function seenToday() {
      try { return localStorage.getItem(SEEN_KEY) === dateKey(new Date()); } catch (e) { return false; }
    }
    function markSeen() {
      try { localStorage.setItem(SEEN_KEY, dateKey(new Date())); } catch (e) {}
    }
    function isHome() {
      var s = document.querySelector('main>section:not(.hidden)');
      return !s || s.id === 'home';
    }
    function blocked() {
      return !!document.querySelector('.dd27-overlay:not(.hidden), .dd-modal:not(.hidden), #ddBgMenu:not(.hidden)');
    }
    function show() {
      render();
      overlay.classList.remove('hidden');
      document.body.classList.add('dd-modal-open');
      var c = overlay.querySelector('.dd-daily-close');
      if (c) c.focus();
    }
    function close() {
      if (overlay.classList.contains('hidden')) return;
      overlay.classList.add('hidden');
      document.body.classList.remove('dd-modal-open');
      markSeen();
      if (openBtn && openBtn.focus) { try { openBtn.focus(); } catch (e) {} }
    }
    function attempt(tries) {
      if (!isHome() || seenToday() || !overlay.classList.contains('hidden')) return;
      if (blocked()) {
        if (tries < 20) setTimeout(function () { attempt(tries + 1); }, 900);
        return;
      }
      show();
    }

    openBtn.onclick = show;
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !overlay.classList.contains('hidden')) { e.preventDefault(); close(); }
    });
    document.getElementById('v12Language')?.addEventListener('click', function () {
      setTimeout(function () {
        labelOpen();
        if (!overlay.classList.contains('hidden')) render();
      }, 60);
    });
    labelOpen();

    if (typeof window.tab === 'function') {
      var prevTab = window.tab;
      window.tab = function (id) {
        var r = prevTab.apply(this, arguments);
        setTimeout(function () { attempt(0); }, 450);
        return r;
      };
    }
    document.getElementById('v12Home')?.addEventListener('click', function () {
      setTimeout(function () { attempt(0); }, 450);
    });
    setTimeout(function () { attempt(0); }, 1100);
  }

  var api = { ITEMS: ITEMS, TYPES: TYPES, pick: pick, dateKey: dateKey, refUrl: refUrl, linkFor: linkFor };
  if (typeof document !== 'undefined' && typeof window !== 'undefined') init();
  return api;
});
