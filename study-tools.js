/* DeepDive 47: study tools that work across every section.
   - Text size buttons (A− / A+) for reading cards. The choice is saved on this device.
   - Listen button on verse cards and search verse results (uses the browser's own speech).
   - Continue card on Home for the last topic, search, guided path, or built path. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const $ = id => document.getElementById(id);
  const es = () => { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
  const L = (en, sp) => es() ? sp : en;
  const tr = s => { try { return window.deepDiveTranslate ? window.deepDiveTranslate(String(s)) : s; } catch (e) { return s; } };
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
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
          if (retry && activeBtn === btn) run(l === 'en-US' ? 'en-GB' : 'en-US', false);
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
    scanTimer = setTimeout(() => { scanTimer = 0; decorateListen(); relabelListen(); }, 80);
  }
  new MutationObserver(scheduleScan).observe(main, { childList: true, subtree: true });
  scheduleScan();
  if (typeof window.tab === 'function') {
    const origTab = window.tab;
    window.tab = function () { stopSpeech(); return origTab.apply(this, arguments); };
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeech(); });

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

  $('v12Language')?.addEventListener('click', () => {
    stopSpeech();
    setTimeout(() => { labelText(); relabelListen(); renderContinue(); }, 320);
  });
})();
