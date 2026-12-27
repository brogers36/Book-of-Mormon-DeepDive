/* DeepDive 44: engagement polish on top of the existing study tools.
   Section accent colours and all dd44-* styles live in layout-v24.css.
   This script adds:
   - a small study streak plus progress lines for Path, Quiz, and Builder,
   - quick visual wins for the quiz goal and saved journal reflections,
   - "Show more" folding for long paragraphs. */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const $ = id => document.getElementById(id);
  const es = () => { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
  const L = (en, sp) => es() ? sp : en;
  const reduceMotion = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

  /* ---------- stored progress ---------- */
  const DAYS_KEY = 'deepdive-study-days-v1';
  const QUIZ_KEY = 'deepdive-quiz-day-v1';
  const NOTES_KEY = 'bom-deepdive-notes-v1';
  const QUIZ_GOAL = 5;

  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }
  function studyDays() {
    const a = readJSON(DAYS_KEY, []);
    return Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];
  }
  function recordDay() {
    const t = dayKey(), a = studyDays();
    if (a.includes(t)) return;
    a.push(t); a.sort();
    while (a.length > 120) a.shift();
    writeJSON(DAYS_KEY, a);
  }
  function streak() {
    const set = new Set(studyDays());
    if (!set.size) return 0;
    const d = new Date();
    if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function quizToday() {
    const q = readJSON(QUIZ_KEY, null), t = dayKey();
    if (q && q.date === t && typeof q.count === 'number' && q.count >= 0) return q;
    return { date: t, count: 0 };
  }
  function notesCount() {
    if (typeof getNotes === 'function') { try { const a = getNotes(); if (Array.isArray(a)) return a.length; } catch (e) {} }
    const a = readJSON(NOTES_KEY, []);
    return Array.isArray(a) ? a.length : 0;
  }

  /* ---------- quick win toast ---------- */
  let live = null, toastTimer = null;
  function ensureLive() {
    if (live && document.body.contains(live)) return live;
    live = document.createElement('div');
    live.id = 'dd44Live';
    live.className = 'dd44-live';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    document.body.appendChild(live);
    return live;
  }
  function toast(text) {
    const host = ensureLive();
    host.textContent = '';
    const el = document.createElement('div');
    el.className = 'dd44-toast';
    const check = document.createElement('span');
    check.className = 'dd44-check';
    check.setAttribute('aria-hidden', 'true');
    check.textContent = '✓';
    const label = document.createElement('span');
    label.textContent = text;
    el.appendChild(check); el.appendChild(label); host.appendChild(el);
    void el.offsetWidth;
    el.classList.add('in');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), reduceMotion() ? 0 : 260);
    }, 2600);
  }
  function bump(el) {
    if (!el || reduceMotion()) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  /* ---------- progress rows ---------- */
  function statusRow(id) {
    const sec = $(id); if (!sec) return null;
    const panel = sec.querySelector('.panel'); if (!panel) return null;
    let row = panel.querySelector(':scope > .dd44-status');
    if (row) return row;
    row = document.createElement('div');
    row.className = 'dd44-status';
    row.innerHTML = '<span class="dd44-chip dd44-streak" hidden></span>' +
      '<span class="dd44-chip dd44-jcount" hidden></span>' +
      '<span class="dd44-meta"></span>' +
      '<div class="dd44-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>';
    const guide = panel.querySelector(':scope > .v19-section-guide');
    if (guide && guide.parentNode === panel) guide.after(row);
    else {
      const h = panel.querySelector(':scope > h2');
      if (h) h.after(row); else panel.prepend(row);
    }
    return row;
  }
  function setText(el, text) { if (el && el.textContent !== text) el.textContent = text; }
  function setBar(bar, pct, label) {
    if (!bar) return;
    bar.querySelector('span').style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
    if (label) bar.setAttribute('aria-label', label);
  }

  function refreshStreak() {
    const n = streak();
    ['path', 'quiz', 'builder'].forEach(id => {
      const row = statusRow(id); if (!row) return;
      const chip = row.querySelector('.dd44-streak'); if (!chip) return;
      if (n < 1) { chip.hidden = true; return; }
      chip.hidden = false;
      setText(chip, n === 1 ? L('🔥 1-day streak', '🔥 Racha de 1 día') : L('🔥 ' + n + '-day streak', '🔥 Racha de ' + n + ' días'));
      chip.setAttribute('title', L('You studied today', 'Estudiaste hoy'));
    });
  }

  function refreshPath() {
    const row = statusRow('path'); if (!row) return;
    const total = typeof activeSteps === 'function' ? activeSteps().length : 6;
    const idx = typeof pathIndex === 'number' ? pathIndex : 0;
    const pos = Math.min(total, Math.max(1, idx + 1));
    const bar = row.querySelector('.dd44-bar');
    setText(row.querySelector('.dd44-meta'), L(pos + ' of ' + total + ' steps', pos + ' de ' + total + ' pasos'));
    setBar(bar, total ? Math.round(100 * pos / total) : 0, L('Path progress', 'Avance de la ruta'));
    bar.classList.toggle('done', pos === total);
  }

  function refreshQuiz() {
    const row = statusRow('quiz'); if (!row) return;
    const q = quizToday(), done = q.count >= QUIZ_GOAL;
    setText(row.querySelector('.dd44-meta'), done
      ? L('✓ ' + q.count + ' correct today', '✓ ' + q.count + ' correctas hoy')
      : L(q.count + ' of ' + QUIZ_GOAL + ' correct today', q.count + ' de ' + QUIZ_GOAL + ' correctas hoy'));
    const bar = row.querySelector('.dd44-bar');
    setBar(bar, Math.min(100, Math.round(100 * q.count / QUIZ_GOAL)), L('Correct answers today', 'Respuestas correctas hoy'));
    bar.classList.toggle('done', done);
  }

  function refreshBuilder() {
    const row = statusRow('builder'); if (!row) return;
    const route = (typeof v9Route !== 'undefined' && Array.isArray(v9Route)) ? v9Route : [];
    const step = typeof v9Step === 'number' ? v9Step : 0;
    const meta = row.querySelector('.dd44-meta'), bar = row.querySelector('.dd44-bar');
    if (!route.length) {
      setText(meta, L('Build a path to see your progress', 'Crea una ruta para ver tu avance'));
      bar.classList.add('hidden');
      setBar(bar, 0, L('Path progress', 'Avance de la ruta'));
      return;
    }
    const pos = Math.min(route.length, Math.max(1, step + 1));
    setText(meta, L(pos + ' of ' + route.length + ' stops', pos + ' de ' + route.length + ' etapas'));
    bar.classList.remove('hidden');
    setBar(bar, Math.round(100 * pos / route.length), L('Path progress', 'Avance de la ruta'));
    bar.classList.toggle('done', pos === route.length);
  }

  function refreshJournal(animate) {
    const row = statusRow('journal'); if (!row) return;
    const chip = row.querySelector('.dd44-jcount');
    row.querySelector('.dd44-meta').hidden = true;
    row.querySelector('.dd44-bar').hidden = true;
    const n = notesCount();
    if (n < 1) { chip.hidden = true; return; }
    chip.hidden = false;
    setText(chip, n === 1 ? L('✓ 1 reflection saved', '✓ 1 reflexión guardada') : L('✓ ' + n + ' reflections saved', '✓ ' + n + ' reflexiones guardadas'));
    if (animate) bump(chip);
  }

  /* ---------- short cards: fold long paragraphs ---------- */
  const CLAMP_AT = 150;
  const SKIP = '.result,.context-note,#quizQuestion,.prompt,.v19-section-guide,.dd44-status,footer,.dd44-live,pre,code,.dd-sav-text,.dd-sav-entry,.dd-sav-note,.dd-id-text,.dd-id-def,.dd-id-note';
  function scanLong() {
    const main = document.querySelector('main'); if (!main) return;
    main.querySelectorAll('p').forEach(p => {
      if (p.classList.contains('dd44-clamp')) return;
      if (p.closest(SKIP)) return;
      if (p.querySelector('a,button,input,select,textarea,label')) return;
      if (p.offsetParent === null) return; /* measure only what is on screen */
      if ((p.textContent || '').trim().length < CLAMP_AT) return;
      p.classList.add('dd44-clamp');
      if (p.scrollHeight <= p.clientHeight + 2) { p.classList.remove('dd44-clamp'); return; }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dd44-more';
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = L('Show more ▾', 'Mostrar más ▾');
      btn.addEventListener('click', () => {
        const open = p.classList.toggle('dd44-open');
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? L('Show less ▴', 'Mostrar menos ▴') : L('Show more ▾', 'Mostrar más ▾');
      });
      p.after(btn);
    });
  }
  function relabelMore() {
    document.querySelectorAll('.dd44-more').forEach(b => {
      const open = b.getAttribute('aria-expanded') === 'true';
      setText(b, open ? L('Show less ▴', 'Mostrar menos ▴') : L('Show more ▾', 'Mostrar más ▾'));
    });
  }

  function refreshAll() {
    refreshStreak();
    refreshPath();
    refreshQuiz();
    refreshBuilder();
    refreshJournal(false);
    relabelMore();
  }

  /* ---------- study actions ---------- */
  function wire() {
    const finish = { path: false, builder: false };

    /* Path: mark the day, update the bar, celebrate the last stop. */
    const pathSec = $('path');
    if (pathSec) {
      pathSec.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'pathNext' && typeof pathIndex === 'number' && typeof activeSteps === 'function' && pathIndex === activeSteps().length - 1) finish.path = true;
      }, true);
      pathSec.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (!['pathNext', 'pathPrev', 'pathSave', 'pathRestart'].includes(b.id)) return;
        recordDay(); refreshStreak();
        if (b.id === 'pathNext' && finish.path) toast(L('Path complete', 'Ruta completada'));
        finish.path = false;
        refreshPath();
      });
    }
    const pc = $('pathContent');
    if (pc) new MutationObserver(() => refreshPath()).observe(pc, { childList: true });
    const pp = $('pathProgress');
    if (pp) new MutationObserver(() => refreshPath()).observe(pp, { childList: true, characterData: true, subtree: true });

    /* Quiz: color the answers, count correct answers today, celebrate the goal. */
    const qa = $('quizAnswers');
    if (qa) {
      qa.addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        const answer = typeof quizAnswer === 'string' ? quizAnswer : '';
        const correct = !!answer && btn.textContent.trim() === answer;
        const fb = $('quizFeedback');
        if (fb) { fb.classList.toggle('dd44-good', correct); fb.classList.toggle('dd44-bad', !correct); }
        qa.querySelectorAll('button').forEach(b => {
          if (b.textContent.trim() === answer) b.classList.add('dd44-correct');
          else if (b === btn && !correct) b.classList.add('dd44-wrong');
        });
        setTimeout(() => {
          recordDay();
          const row = statusRow('quiz');
          const meta = row ? row.querySelector('.dd44-meta') : null;
          if (correct) {
            const q = quizToday();
            q.count += 1;
            writeJSON(QUIZ_KEY, q);
            refreshQuiz(); refreshStreak(); bump(meta);
            if (q.count === QUIZ_GOAL && row) {
              row.classList.remove('win');
              void row.offsetWidth;
              row.classList.add('win');
              toast(L('5 of 5 correct! Great work today', '¡5 de 5 correctas! Buen trabajo hoy'));
            }
          } else { refreshQuiz(); refreshStreak(); }
        }, 0);
      });
    }
    const nextQuizBtn = $('nextQuiz');
    if (nextQuizBtn) nextQuizBtn.addEventListener('click', () => {
      const fb = $('quizFeedback');
      if (fb) fb.classList.remove('dd44-good', 'dd44-bad');
      refreshQuiz();
    });

    /* Builder: mark the day, update the line, celebrate the last stop. */
    const builderSec = $('builder');
    if (builderSec) {
      builderSec.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.id === 'v9Forward' && typeof v9Step === 'number' && typeof v9Route !== 'undefined' && Array.isArray(v9Route) && v9Route.length && v9Step === v9Route.length - 1) finish.builder = true;
      }, true);
      builderSec.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (!['v9Create', 'v9Forward', 'v9Back', 'v9Save'].includes(b.id)) return;
        recordDay(); refreshStreak();
        if (b.id === 'v9Forward' && finish.builder) toast(L('Path complete', 'Ruta completada'));
        finish.builder = false;
        setTimeout(refreshBuilder, 0);
      });
    }
    const vr = $('v9Route');
    if (vr) new MutationObserver(() => refreshBuilder()).observe(vr, { childList: true });

    /* Journal: count saved reflections and show a gold check after each save. */
    const saveBtn = $('saveNote');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const before = notesCount();
      setTimeout(() => {
        if (notesCount() > before) {
          recordDay(); refreshStreak(); refreshJournal(true);
          toast(L('Reflection saved', 'Reflexión guardada'));
        } else refreshJournal(false);
      }, 0);
    }, true); /* capture: count the notes before the save handler runs */
    const notes = $('notes');
    if (notes) new MutationObserver(() => refreshJournal(false)).observe(notes, { childList: true });
    const importNotes = $('importNotes');
    if (importNotes) importNotes.addEventListener('change', () => setTimeout(() => refreshJournal(false), 400));

    /* Keep labels in the current language. */
    const lang = $('v12Language');
    if (lang) lang.addEventListener('click', () => setTimeout(() => { refreshAll(); scanLong(); }, 360));

    /* Refresh when the visible section changes and fold new long text. */
    if (typeof window.tab === 'function') {
      const prev = window.tab;
      window.tab = function () {
        const r = prev.apply(this, arguments);
        setTimeout(() => { refreshAll(); scanLong(); }, 80);
        return r;
      };
    }
    let resizeTimer = null;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(scanLong, 250); });
  }

  wire();
  refreshAll();

  const main = document.querySelector('main');
  if (main) {
    let scanTimer = null;
    new MutationObserver(() => { clearTimeout(scanTimer); scanTimer = setTimeout(scanLong, 160); }).observe(main, { childList: true, subtree: true, characterData: true });
    scanLong();
  }
})();
