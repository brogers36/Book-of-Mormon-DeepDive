/* DeepDive 49: study tools that work across every section.
   - Text size buttons (A− / A+) for reading cards. The choice is saved on this device.
   - Listen button on verse cards and search verse results (uses the browser's own speech).
   - Save a verse on any verse card, with a Saved verses list in My study.
   - Reading mode: hide the bars and extras, and read in one calm column.
   - Search from anywhere: a Search button in the top bar and the / key.
   - Continue card on Home for the last topic, search, guided path, or built path. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const $ = id => document.getElementById(id);
  const es = () => { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
  const L = (en, sp) => es() ? sp : en;
  const tr = s => { try { return window.deepDiveTranslate ? window.deepDiveTranslate(String(s)) : s; } catch (e) { return s; } };
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  /* Saved verses are stored on this device and read back later. Only allow
     web links and the bundled PDF, never javascript:, data: or other schemes. */
  const SAFE_URL = /^https?:\/\//i;
  const SAFE_PDF = /^(?:\.\/)?book-of-mormon\.pdf(?:#page=\d+)?$/;
  const safeUrl = u => { const s = typeof u === 'string' ? u.trim() : ''; return SAFE_URL.test(s) ? s : ''; };
  const safePdf = u => { const s = typeof u === 'string' ? u.trim() : ''; return SAFE_PDF.test(s) ? s : ''; };
  const main = document.querySelector('main');
  if (!main) return;

  /* ---------------- Text size ---------------- */
  const TEXT_KEY = 'deepdive-text-size';
  const LEVELS = [['Standard', 'Estándar'], ['Large', 'Grande'], ['Extra large', 'Muy grande'], ['Largest', 'El más grande']];
  let textLevel = 0;
  try {
    const n = parseInt(localStorage.getItem(TEXT_KEY), 10);
    if (Number.isFinite(n)) textLevel = Math.max(0, Math.min(LEVELS.length - 1, n));
  } catch (e) {}
  const navRight = document.querySelector('.v12-nav-right');
  let tsWrap = null, tsDown = null, tsUp = null;
  if (navRight) {
    tsWrap = document.createElement('span');
    tsWrap.className = 'dd-ts';
    tsWrap.setAttribute('role', 'group');
    tsDown = document.createElement('button');
    tsDown.type = 'button'; tsDown.id = 'ddTextDown'; tsDown.className = 'dd-ts-btn'; tsDown.textContent = 'A−';
    tsUp = document.createElement('button');
    tsUp.type = 'button'; tsUp.id = 'ddTextUp'; tsUp.className = 'dd-ts-btn'; tsUp.textContent = 'A+';
    tsWrap.appendChild(tsDown); tsWrap.appendChild(tsUp);
    const before = $('ddBgBtn');
    if (before && before.parentNode === navRight) navRight.insertBefore(tsWrap, before);
    else navRight.appendChild(tsWrap);
    tsDown.onclick = () => { if (textLevel > 0) { textLevel--; applyText(true); } };
    tsUp.onclick = () => { if (textLevel < LEVELS.length - 1) { textLevel++; applyText(true); } };
  }
  function applyText(save) {
    if (textLevel > 0) document.body.dataset.ddText = String(textLevel);
    else delete document.body.dataset.ddText;
    if (save) { try { localStorage.setItem(TEXT_KEY, String(textLevel)); } catch (e) {} }
    labelText();
  }
  function labelText() {
    if (!tsWrap) return;
    tsWrap.setAttribute('aria-label', L('Text size', 'Tamaño del texto') + ': ' + L(LEVELS[textLevel][0], LEVELS[textLevel][1]));
    tsDown.disabled = textLevel <= 0;
    tsUp.disabled = textLevel >= LEVELS.length - 1;
    const smaller = L('Smaller text', 'Texto más pequeño');
    const larger = L('Larger text', 'Texto más grande');
    tsDown.setAttribute('aria-label', smaller); tsDown.title = smaller;
    tsUp.setAttribute('aria-label', larger); tsUp.title = larger;
  }
  applyText(false);

  /* ---------------- Search from anywhere + Reading mode ---------------- */
  const activeSection = () => {
    const s = [...document.querySelectorAll('main>section')].find(x => !x.classList.contains('hidden'));
    return s ? s.id : 'home';
  };
  let readBtn = null, readExit = null, reading = false;
  let searchNavBtn = null;
  if (navRight) {
    const mkBtn = (id, glyph) => {
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.className = 'dd-icon-btn'; b.textContent = glyph;
      return b;
    };
    readBtn = mkBtn('ddReadBtn', '📖');
    readBtn.setAttribute('aria-pressed', 'false');
    searchNavBtn = mkBtn('ddSearchBtn', '🔍');
    /* Put Search and Reading mode next to Home, so the right-hand controls stay on one row on phones. */
    const homeBtn = $('v12Home');
    if (homeBtn && homeBtn.parentNode) {
      homeBtn.parentNode.insertBefore(readBtn, homeBtn.nextSibling);
      homeBtn.parentNode.insertBefore(searchNavBtn, readBtn);
    } else if (tsWrap && tsWrap.parentNode === navRight) {
      navRight.insertBefore(readBtn, tsWrap);
      navRight.insertBefore(searchNavBtn, readBtn);
    } else {
      navRight.appendChild(readBtn);
      navRight.appendChild(searchNavBtn);
    }
    readBtn.onclick = () => setReading(!reading);
    searchNavBtn.onclick = openSearch;
  }
  readExit = document.createElement('button');
  readExit.type = 'button'; readExit.id = 'ddReadExit'; readExit.className = 'dd-read-exit'; readExit.hidden = true;
  readExit.onclick = () => setReading(false);
  document.body.appendChild(readExit);
  function setReading(on) {
    reading = !!on && activeSection() !== 'home';
    document.body.classList.toggle('dd-reading', reading);
    readExit.hidden = !reading;
    if (readBtn) readBtn.setAttribute('aria-pressed', String(reading));
    if (reading) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} }
  }
  function labelNavTools() {
    if (searchNavBtn) {
      const l = L('Search from anywhere', 'Buscar desde cualquier lugar');
      searchNavBtn.setAttribute('aria-label', l); searchNavBtn.title = l + ' (/)';
    }
    if (readBtn) {
      const l = L('Reading mode', 'Modo lectura');
      readBtn.setAttribute('aria-label', l); readBtn.title = l;
    }
    if (readExit) readExit.textContent = '✕ ' + L('Exit reading mode', 'Salir del modo lectura');
  }

  /* Quick search dialog: works on every page. It runs the normal Search page. */
  const searchDlg = document.createElement('div');
  searchDlg.id = 'ddSearchDlg'; searchDlg.className = 'dd-search-dlg hidden';
  searchDlg.setAttribute('role', 'dialog'); searchDlg.setAttribute('aria-modal', 'true'); searchDlg.setAttribute('aria-labelledby', 'ddSearchLabel');
  searchDlg.innerHTML =
    '<form id="ddSearchForm" class="dd-search-card" role="search" novalidate>' +
      '<div class="dd-search-top"><label id="ddSearchLabel" for="ddSearchQuick"></label>' +
      '<button type="button" id="ddSearchClose" class="dd-search-close">✕</button></div>' +
      '<div class="dd-search-row"><input id="ddSearchQuick" type="search" autocomplete="off" spellcheck="false"><button type="submit" class="primary" id="ddSearchGo"></button></div>' +
      '<p class="dd-search-hint" id="ddSearchHint"></p></form>';
  document.body.appendChild(searchDlg);
  const quickInput = $('ddSearchQuick');
  let searchOpener = null;
  function labelSearch() {
    const l = $('ddSearchLabel'), b = $('ddSearchGo'), c = $('ddSearchClose'), h = $('ddSearchHint');
    if (l) l.textContent = L('Search from anywhere', 'Buscar desde cualquier lugar');
    if (quickInput) quickInput.placeholder = L('Enter a word or exact phrase', 'Escribe una palabra o frase exacta');
    if (b) b.textContent = L('Search', 'Buscar');
    if (c) { c.setAttribute('aria-label', L('Close search', 'Cerrar búsqueda')); c.title = L('Close', 'Cerrar'); }
    if (h) h.textContent = L('Searches the whole Book of Mormon and opens the Search page. Tip: press / to open this box.', 'Busca en todo el Libro de Mormón y abre la página Buscar. Consejo: pulsa / para abrir esta caja.');
    searchDlg.setAttribute('aria-label', L('Search from anywhere', 'Buscar desde cualquier lugar'));
  }
  function openSearch() {
    if (!searchDlg.classList.contains('hidden')) { try { quickInput.focus(); } catch (e) {} return; }
    searchOpener = document.activeElement;
    const cur = $('searchInput');
    quickInput.value = cur ? cur.value : '';
    searchDlg.classList.remove('hidden');
    labelSearch();
    setTimeout(() => { try { quickInput.focus(); quickInput.select(); } catch (e) {} }, 20);
  }
  function closeSearch(refocus) {
    if (searchDlg.classList.contains('hidden')) return;
    searchDlg.classList.add('hidden');
    if (refocus !== false && searchOpener && typeof searchOpener.focus === 'function' && document.body.contains(searchOpener)) {
      try { searchOpener.focus(); } catch (e) {}
    }
    searchOpener = null;
  }
  function runQuickSearch(q) {
    const v = clean(q == null ? '' : q);
    if (!v) { try { quickInput.focus(); } catch (e) {} return; }
    closeSearch(false);
    setReading(false);
    const target = $('searchInput');
    if (target) target.value = v;
    if (typeof window.tab === 'function') window.tab('search');
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    setTimeout(() => { const b = $('searchBtn'); if (b) b.click(); else if (typeof window.search === 'function') window.search(); }, 50);
  }
  $('ddSearchForm').addEventListener('submit', e => { e.preventDefault(); runQuickSearch(quickInput.value); });
  $('ddSearchClose').onclick = () => closeSearch(true);
  searchDlg.addEventListener('click', e => { if (e.target === searchDlg) closeSearch(true); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!searchDlg.classList.contains('hidden')) { e.preventDefault(); closeSearch(true); return; }
      if (reading && !document.querySelector('.dd27-overlay:not(.hidden)')) setReading(false);
      return;
    }
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (document.querySelector('.dd27-overlay:not(.hidden)')) return;
    e.preventDefault();
    openSearch();
  });

  /* ---------------- Listen ---------------- */
  /* Browsers have speechSynthesis. Android WebView does not, so the app uses
     the native TextToSpeech plugin inside the Android package when it exists. */
  const hasWebSpeech = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  let capTTS = null;
  try {
    const cap = window.Capacitor;
    if (!hasWebSpeech && cap && typeof cap.nativePromise === 'function' && Array.isArray(cap.PluginHeaders) &&
        cap.PluginHeaders.some(h => h && h.name === 'TextToSpeech')) capTTS = cap;
  } catch (e) { capTTS = null; }
  const canSpeak = hasWebSpeech || !!capTTS;
  let voices = [], activeBtn = null, activeUtt = null;
  function loadVoices() {
    if (!hasWebSpeech) return;
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
  }
  if (canSpeak) {
    loadVoices();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      else window.speechSynthesis.onvoiceschanged = loadVoices;
    } catch (e) {}
  }
  function looksSpanish(t) {
    const s = t || '';
    if (/[áéíóúüñ¿¡]/i.test(s)) return true;
    const words = s.toLowerCase().match(/[a-z]+/g) || [];
    if (words.length < 8) return false;
    const stop = ['el', 'la', 'los', 'las', 'que', 'de', 'del', 'en', 'y', 'un', 'una', 'por', 'para', 'con', 'se', 'su', 'sus', 'al', 'como', 'más', 'pero', 'es', 'son'];
    let n = 0;
    words.forEach(w => { if (stop.indexOf(w) > -1) n++; });
    return n / words.length > 0.18;
  }
  function pickVoice(lang) {
    const pre = lang.slice(0, 2).toLowerCase();
    const match = voices.filter(v => v && typeof v.lang === 'string' && v.lang.toLowerCase().replace('_', '-').startsWith(pre));
    if (!match.length) return null;
    if (pre === 'es') return match.find(v => /^es[-_]us/i.test(v.lang)) || match.find(v => v.localService) || match[0];
    return match.find(v => /^en[-_]us/i.test(v.lang) && v.localService) ||
      match.find(v => /^en[-_]us/i.test(v.lang)) ||
      match.find(v => v.localService) || match[0];
  }
  function setListenBtn(btn, on) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const label = on ? '⏹ ' + L('Stop', 'Detener') : '🔊 ' + L('Listen', 'Escuchar');
    if (btn.textContent !== label) btn.textContent = label;
    const tip = on ? L('Stop reading aloud', 'Detener la lectura en voz alta') : L('Read this passage aloud', 'Leer este pasaje en voz alta');
    if (btn.title !== tip) btn.title = tip;
    if (btn.getAttribute('aria-label') !== tip) btn.setAttribute('aria-label', tip);
  }
  function stopSpeech() {
    if (!canSpeak) return;
    const had = activeBtn;
    activeUtt = null; activeBtn = null;
    if (hasWebSpeech) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (capTTS) {
      try {
        const p = capTTS.nativePromise('TextToSpeech', 'stop', {});
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}
    }
    if (had) setListenBtn(had, false);
  }
  function cardText(card) {
    if (!card) return '';
    if (card.classList.contains('verse-result')) {
      const ref = card.querySelector(':scope > b'), p = card.querySelector(':scope > p');
      if (!ref || !p) return '';
      return clean(ref.textContent) + '. ' + clean(p.textContent);
    }
    const ref = card.querySelector(':scope > strong'), p = card.querySelector(':scope > p.scripture-summary');
    if (!ref || !p) return '';
    return clean(ref.textContent) + '. ' + clean(p.textContent);
  }
  function speakCard(btn) {
    const card = btn.closest('.verse, .verse-result');
    if (!card) return;
    if (activeBtn === btn) { stopSpeech(); return; }
    const text = cardText(card);
    if (!text) return;
    stopSpeech();
    const lang = looksSpanish(text) ? 'es-ES' : 'en-US';
    if (!hasWebSpeech) {
      if (!capTTS) return;
      activeBtn = btn; setListenBtn(btn, true);
      const finish = () => { if (activeBtn === btn) { activeBtn = null; setListenBtn(btn, false); } };
      const run = (l, retry) => {
        if (activeBtn !== btn) return;
        let p;
        try {
          p = capTTS.nativePromise('TextToSpeech', 'speak', { text: text, lang: l, rate: 0.95, pitch: 1, volume: 1, queueStrategy: 0 });
        } catch (e) { finish(); return; }
        if (!p || typeof p.then !== 'function') { finish(); return; }
        p.then(finish, () => {
          if (retry && activeBtn === btn) run(/^es/i.test(l) ? 'es-MX' : (l === 'en-US' ? 'en-GB' : 'en-US'), false);
          else finish();
        });
      };
      run(lang, true);
      return;
    }
    let utt;
    try { utt = new window.SpeechSynthesisUtterance(text); } catch (e) { return; }
    utt.lang = lang; utt.rate = 0.95; utt.pitch = 1;
    const v = pickVoice(lang);
    if (v) utt.voice = v;
    const finish = () => {
      if (activeUtt === utt) { activeUtt = null; activeBtn = null; setListenBtn(btn, false); }
    };
    utt.onend = finish; utt.onerror = finish;
    activeUtt = utt; activeBtn = btn; setListenBtn(btn, true);
    /* A short pause after cancel() keeps Chrome from dropping the new utterance. */
    setTimeout(() => {
      if (activeUtt !== utt) return;
      try { window.speechSynthesis.resume(); window.speechSynthesis.speak(utt); }
      catch (e) { finish(); }
    }, 60);
  }
  function makeListenBtn() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dd-listen'; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => speakCard(b);
    setListenBtn(b, false);
    return b;
  }
  function decorateListen() {
    if (!canSpeak) return;
    main.querySelectorAll('.verse').forEach(card => {
      if (card.querySelector('.dd-listen')) return;
      const ref = card.querySelector(':scope > strong');
      const p = card.querySelector(':scope > p.scripture-summary');
      const row = card.querySelector(':scope > .flex');
      if (!ref || !p || !row || !cardText(card)) return;
      row.appendChild(makeListenBtn());
    });
    main.querySelectorAll('.result.verse-result').forEach(card => {
      if (card.querySelector('.dd-listen')) return;
      const row = card.querySelector(':scope > .result-actions');
      if (!row || !cardText(card)) return;
      row.appendChild(makeListenBtn());
    });
  }
  function relabelListen() {
    main.querySelectorAll('.dd-listen').forEach(b => setListenBtn(b, b === activeBtn));
  }
  let scanTimer = 0;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => { scanTimer = 0; decorateListen(); decorateSave(); relabelListen(); refreshSaveButtons(); }, 80);
  }
  new MutationObserver(scheduleScan).observe(main, { childList: true, subtree: true });
  scheduleScan();
  if (typeof window.tab === 'function') {
    const origTab = window.tab;
    window.tab = function () {
      stopSpeech();
      setReading(false);
      if (typeof closeSearch === 'function') closeSearch(false);
      const r = origTab.apply(this, arguments);
      if (activeSection() === 'saved') renderSaved();
      return r;
    };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeech(); });

  /* ---------------- Full backup and restore ---------------- */
  /* Every app key starts with bom- or deepdive-. The backup holds user work
     and settings only: journal, saved verses, paths, progress, and choices. */
  const BACKUP_APP = 'book-of-mormon-deepdive', BACKUP_VERSION = 1;
  const isAppKey = k => /^(?:bom-|deepdive-)/.test(String(k || ''));
  function collectBackup() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isAppKey(k)) data[k] = localStorage.getItem(k);
    }
    return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: data };
  }
  function checkBackup(obj) {
    if (!obj || obj.app !== BACKUP_APP || obj.version !== BACKUP_VERSION || !obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) return null;
    const entries = Object.entries(obj.data);
    for (const [k, v] of entries) if (!isAppKey(k) || typeof v !== 'string') return null;
    return entries;
  }
  function restoreBackup(obj) {
    const entries = checkBackup(obj);
    if (!entries) throw Error(L('Invalid backup file', 'Archivo de copia no válido'));
    const old = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isAppKey(k)) old.push(k); }
    old.forEach(k => localStorage.removeItem(k));
    entries.forEach(([k, v]) => localStorage.setItem(k, v));
    return entries.length;
  }
  function wireBackup() {
    const exp = $('exportAll'), imp = $('importAll');
    if (exp) exp.onclick = () => {
      let b;
      try { b = collectBackup(); } catch (e) { alert(L('Could not read the saved data.', 'No se pudieron leer los datos guardados.')); return; }
      const text = JSON.stringify(b, null, 2);
      const filename = L('bom-deepdive-backup.json', 'respaldo-bom-deepdive.json');
      /* Android WebView ignores blob downloads, so the Android app hands the
         file to the system Save dialog through its small native bridge. */
      if (window.DeepDiveNative && typeof window.DeepDiveNative.saveBackup === 'function') {
        try { window.DeepDiveNative.saveBackup(filename, text); return; } catch (e) {}
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    if (imp) imp.onchange = async e => {
      const input = e.target, f = input.files && input.files[0];
      try {
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) throw Error(L('This backup file is too large.', 'Este archivo de copia es demasiado grande.'));
        const obj = JSON.parse(await f.text());
        if (!checkBackup(obj)) throw Error(L('This is not a DeepDive backup file.', 'Este no es un archivo de copia de DeepDive.'));
        if (!confirm(L('Restore this backup? It replaces your journal, saved verses, study paths, progress, and settings on this device.', '¿Restaurar esta copia? Reemplaza tu diario, versículos guardados, rutas de estudio, progreso y ajustes en este dispositivo.'))) return;
        restoreBackup(obj);
        alert(L('Backup restored. The page will reload.', 'Copia restaurada. La página se recargará.'));
        location.reload();
      } catch (err) {
        alert(err && err.message ? err.message : L('Could not restore this backup.', 'No se pudo restaurar esta copia.'));
        try { input.value = ''; } catch (err2) {}
      }
    };
  }
  wireBackup();

  /* ---------------- Saved verses ---------------- */
  const SAVED_KEY = 'deepdive-saved-verses-v1';
  let saved = [];
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    if (Array.isArray(raw)) {
      saved = raw.filter(x => x && typeof x.ref === 'string' && typeof x.text === 'string' && clean(x.ref) && clean(x.text)).map(x => ({
        ref: clean(x.ref), text: clean(x.text),
        url: safeUrl(x.url),
        pdf: safePdf(x.pdf)
      }));
    }
  } catch (e) { saved = []; }
  function savedKey(d) { return clean(d.ref).toLowerCase() + '|' + clean(d.text).toLowerCase().slice(0, 60); }
  function isSaved(d) { const k = savedKey(d); return saved.some(x => savedKey(x) === k); }
  function persistSaved() { try { localStorage.setItem(SAVED_KEY, JSON.stringify(saved.slice(-300))); } catch (e) {} }
  function verseData(card) {
    if (!card) return null;
    if (card.classList.contains('verse-result')) {
      const b = card.querySelector(':scope > b'), p = card.querySelector(':scope > p');
      if (!b || !p) return null;
      const ref = clean(b.textContent), text = clean(p.textContent);
      if (!ref || !text) return null;
      const link = b.querySelector('a');
      const pdf = card.querySelector(':scope > .result-actions a[href*="book-of-mormon.pdf"]');
      return { ref: ref, text: text, url: safeUrl(link ? link.getAttribute('href') : ''), pdf: safePdf(pdf ? pdf.getAttribute('href') : '') };
    }
    const strong = card.querySelector(':scope > strong'), p = card.querySelector(':scope > p.scripture-summary');
    if (!strong || !p) return null;
    const ref = clean(strong.textContent), text = clean(p.textContent);
    if (!ref || !text) return null;
    const row = card.querySelector(':scope > .flex');
    let url = '', pdf = '';
    if (row) row.querySelectorAll('a[target]').forEach(a => {
      const h = a.getAttribute('href') || '';
      if (!h) return;
      if (/\.pdf(?:#|$)/i.test(h)) { if (!pdf) pdf = h; }
      else if (!url) url = h;
    });
    if (!url) {
      try { if (window.VerseSearch && typeof VerseSearch.verseUrl === 'function') url = VerseSearch.verseUrl(ref, es() ? 'spa' : 'eng'); } catch (e) {}
    }
    return { ref: ref, text: text, url: safeUrl(url), pdf: safePdf(pdf) };
  }
  function setSaveBtn(btn) {
    if (!btn) return;
    const d = verseData(btn.closest('.verse, .verse-result'));
    const on = d ? isSaved(d) : false;
    const label = on ? '★ ' + L('Saved', 'Guardado') : '☆ ' + L('Save', 'Guardar');
    if (btn.textContent !== label) btn.textContent = label;
    const tip = on ? L('Remove from saved verses', 'Quitar de los versículos guardados') : L('Save this verse', 'Guardar este versículo');
    if (btn.title !== tip) btn.title = tip;
    if (btn.getAttribute('aria-label') !== tip) btn.setAttribute('aria-label', tip);
    if (btn.getAttribute('aria-pressed') !== String(on)) btn.setAttribute('aria-pressed', String(on));
  }
  function refreshSaveButtons() { main.querySelectorAll('.dd-save').forEach(setSaveBtn); }
  function makeSaveBtn() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dd-save'; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => toggleSave(b);
    setSaveBtn(b);
    return b;
  }
  function decorateSave() {
    main.querySelectorAll('.verse').forEach(card => {
      if (card.querySelector('.dd-save')) return;
      const row = card.querySelector(':scope > .flex');
      if (!row || !verseData(card)) return;
      row.appendChild(makeSaveBtn());
    });
    main.querySelectorAll('.result.verse-result').forEach(card => {
      if (card.querySelector('.dd-save')) return;
      const row = card.querySelector(':scope > .result-actions');
      if (!row || !verseData(card)) return;
      row.appendChild(makeSaveBtn());
    });
  }
  function toggleSave(btn) {
    const card = btn.closest('.verse, .verse-result');
    const d = verseData(card);
    if (!d) return;
    const k = savedKey(d);
    const idx = saved.findIndex(x => savedKey(x) === k);
    const inSaved = !!(card && card.closest('#savedList'));
    if (idx > -1) saved.splice(idx, 1);
    else {
      saved.push({ ref: d.ref, text: d.text, url: safeUrl(d.url), pdf: safePdf(d.pdf) });
      if (saved.length > 300) saved = saved.slice(-300);
    }
    persistSaved();
    if (inSaved || activeSection() === 'saved') renderSaved();
    else refreshSaveButtons();
  }
  function renderSaved() {
    const host = $('savedList');
    if (!host) return;
    host.textContent = '';
    if (!saved.length) {
      const empty = document.createElement('p');
      empty.className = 'dd-saved-empty';
      empty.textContent = L('No saved verses yet. Tap ☆ Save on any verse card.', 'Aún no hay versículos guardados. Toca ☆ Guardar en cualquier tarjeta de versículo.');
      host.appendChild(empty);
      return;
    }
    saved.slice().reverse().forEach(d => {
      const card = document.createElement('div');
      card.className = 'verse';
      card.dataset.ddSaved = savedKey(d);
      const strong = document.createElement('strong');
      strong.textContent = d.ref;
      const p = document.createElement('p');
      p.className = 'scripture-summary';
      p.textContent = d.text;
      const row = document.createElement('div');
      row.className = 'flex';
      row.style.marginTop = '9px';
      const url = safeUrl(d.url), pdf = safePdf(d.pdf);
      if (url) {
        const a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = L('Read scripture ↗', 'Leer escritura ↗');
        row.appendChild(a);
      }
      if (pdf) {
        const a = document.createElement('a');
        a.href = pdf; a.target = '_blank'; a.rel = 'noopener';
        const m = pdf.match(/page=(\d+)/);
        a.textContent = m ? L('Open PDF at page ' + m[1] + ' ↗', 'Abrir PDF en la página ' + m[1] + ' ↗') : L('Open PDF ↗', 'Abrir PDF ↗');
        row.appendChild(a);
      }
      card.appendChild(strong); card.appendChild(p); card.appendChild(row);
      host.appendChild(card);
    });
    scheduleScan();
  }
  function labelSaved() {
    const sec = $('saved');
    if (!sec) return;
    const h = sec.querySelector('.panel > h2');
    if (h) h.textContent = L('Saved verses', 'Versículos guardados');
    const p = sec.querySelector('.panel > p.muted');
    if (p) p.textContent = L('Verses you save stay on this device. Tap ★ Saved on a card to take it out.', 'Los versículos que guardas se quedan en este dispositivo. Toca ★ Guardado en una tarjeta para quitarlo.');
  }

  /* ---------------- Continue card ---------------- */
  const CONT_KEY = 'deepdive-continue-v1';
  const CONT_TYPES = ['topic', 'search', 'path', 'builder'];
  let cont = null;
  try {
    const x = JSON.parse(localStorage.getItem(CONT_KEY) || 'null');
    if (x && CONT_TYPES.indexOf(x.type) > -1) {
      if (x.type === 'topic' || x.type === 'search') { if (x.value) cont = { type: x.type, value: String(x.value) }; }
      else cont = { type: x.type, value: '' };
    }
  } catch (e) {}
  let contBtn = null;
  const choiceGrid = document.querySelector('#home .v12-choice-grid');
  if (choiceGrid && choiceGrid.parentNode) {
    contBtn = document.createElement('button');
    contBtn.type = 'button'; contBtn.id = 'ddContinue'; contBtn.className = 'dd-continue';
    contBtn.innerHTML = '<span class="dd-cont-ico" aria-hidden="true">↻</span>' +
      '<span class="dd-cont-body"><span class="dd-cont-kicker" id="ddContKicker"></span><strong class="dd-cont-title" id="ddContTitle"></strong><span class="dd-cont-sub" id="ddContSub"></span></span>' +
      '<span class="dd-cont-go" id="ddContGo" aria-hidden="true"></span>';
    contBtn.hidden = true;
    contBtn.onclick = goContinue;
    choiceGrid.parentNode.insertBefore(contBtn, choiceGrid);
  }
  function describeContinue() {
    if (!cont) return null;
    const kicker = L('Continue where you left off', 'Continúa donde te quedaste');
    if (cont.type === 'topic') {
      return { kicker, title: tr(cont.value), sub: L('Last topic you studied', 'Último tema que estudiaste') };
    }
    if (cont.type === 'search') {
      return { kicker, title: '“' + cont.value + '”', sub: L('Your last search', 'Tu última búsqueda') };
    }
    if (cont.type === 'path') {
      let steps = null, idx = 0;
      try {
        if (typeof activeSteps === 'function') steps = activeSteps();
        if (typeof pathIndex === 'number') idx = pathIndex;
      } catch (e) {}
      if (steps && steps.length) {
        idx = Math.max(0, Math.min(steps.length - 1, idx));
        return {
          kicker,
          title: tr(steps[idx].title || '') || L('Guided path', 'Ruta guiada'),
          sub: L('Guided path · step ' + (idx + 1) + ' of ' + steps.length, 'Ruta guiada · paso ' + (idx + 1) + ' de ' + steps.length)
        };
      }
      return { kicker, title: L('Guided path', 'Ruta guiada'), sub: L('Keep going on your saved path', 'Continúa tu ruta guardada') };
    }
    if (cont.type === 'builder') {
      let route = null, step = 0;
      try {
        if (typeof v9Route !== 'undefined' && Array.isArray(v9Route)) {
          route = v9Route;
          if (typeof v9Step === 'number') step = v9Step;
        }
      } catch (e) {}
      if (route && route.length) {
        step = Math.max(0, Math.min(route.length - 1, step));
        return {
          kicker,
          title: tr(route[step]),
          sub: L('Your own path · stop ' + (step + 1) + ' of ' + route.length, 'Tu propia ruta · etapa ' + (step + 1) + ' de ' + route.length)
        };
      }
      return { kicker, title: L('Your own path', 'Tu propia ruta'), sub: L('Built from the topics you chose', 'Creada con los temas que elegiste') };
    }
    return null;
  }
  function renderContinue() {
    if (!contBtn) return;
    const d = describeContinue();
    if (!d) { contBtn.hidden = true; return; }
    const k = $('ddContKicker'), t = $('ddContTitle'), s = $('ddContSub'), g = $('ddContGo');
    if (k) k.textContent = d.kicker;
    if (t) t.textContent = d.title;
    if (s) s.textContent = d.sub;
    if (g) g.textContent = L('Continue →', 'Continuar →');
    contBtn.setAttribute('aria-label', d.kicker + ': ' + d.title + '. ' + L('Continue', 'Continuar'));
    contBtn.hidden = false;
  }
  function saveContinue(type, value) {
    const v = clean(value || '');
    if ((type === 'topic' || type === 'search') && !v) return;
    if (cont && cont.type === type && (cont.value || '') === v) { renderContinue(); return; }
    cont = { type: type, value: v };
    try { localStorage.setItem(CONT_KEY, JSON.stringify(cont)); } catch (e) {}
    renderContinue();
  }
  function goContinue() {
    if (!cont) return;
    stopSpeech();
    const t = cont.type;
    try {
      if (t === 'topic') {
        if (typeof window.tab === 'function') window.tab('explore');
        if (typeof window.study === 'function') window.study(cont.value);
      } else if (t === 'search') {
        if (typeof window.tab === 'function') window.tab('search');
        const inp = $('searchInput');
        if (inp) inp.value = cont.value;
        setTimeout(() => { const b = $('searchBtn'); if (b) b.click(); }, 40);
      } else if (t === 'path') {
        if (typeof window.tab === 'function') window.tab('path');
      } else if (t === 'builder') {
        if (typeof window.tab === 'function') window.tab('builder');
      }
    } catch (e) {}
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  }
  renderContinue();

  /* Record study actions after the page's own handlers run. */
  document.addEventListener('click', e => {
    if (!e.target || !e.target.closest) return;
    const sb = e.target.closest('#searchBtn');
    if (sb) {
      const inp = $('searchInput');
      const v = inp ? clean(inp.value) : '';
      if (v) saveContinue('search', v);
    }
    const pb = e.target.closest('#pathNext,#pathPrev,#pathPersonal,#pathSocial,#pathRestart');
    if (pb && !pb.disabled) {
      let finishing = false;
      if (pb.id === 'pathNext') {
        try {
          if (typeof pathIndex === 'number' && typeof activeSteps === 'function') finishing = pathIndex >= activeSteps().length - 1;
        } catch (err) {}
      }
      if (!finishing) saveContinue('path', '');
    }
    const bb = e.target.closest('#v9Create,#v9Forward,#v9Back');
    if (bb && !bb.disabled) {
      let hasRoute = true;
      try { if (typeof v9Route !== 'undefined') hasRoute = Array.isArray(v9Route) && v9Route.length > 0; } catch (err) {}
      if (hasRoute) saveContinue('builder', '');
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'searchInput') {
      const v = clean(e.target.value);
      if (v) saveContinue('search', v);
    }
  });

  /* Page functions that open a topic or run a search save the Continue card too. */
  if (typeof window.study === 'function' && !window.study.__ddWrapped) {
    const origStudy = window.study;
    window.study = function (q) {
      const r = origStudy.apply(this, arguments);
      try { const v = clean(q == null ? '' : q); if (v) saveContinue('topic', v); } catch (e) {}
      return r;
    };
    window.study.__ddWrapped = true;
  }
  if (typeof window.search === 'function' && !window.search.__ddWrapped) {
    const origSearch = window.search;
    window.search = function () {
      const r = origSearch.apply(this, arguments);
      try { const inp = $('searchInput'); const v = inp ? clean(inp.value) : ''; if (v) saveContinue('search', v); } catch (e) {}
      return r;
    };
    window.search.__ddWrapped = true;
  }

  labelNavTools(); labelSearch(); labelSaved(); renderSaved();

  $('v12Language')?.addEventListener('click', () => {
    stopSpeech();
    setTimeout(() => {
      try { if (es() && typeof loadEs === 'function') loadEs(); } catch (e) {}
      labelText(); relabelListen(); renderContinue();
      labelNavTools(); labelSearch(); labelSaved(); renderSaved();
    }, 320);
  });
})();
