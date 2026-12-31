'use strict';
/* How Jacob and Joshua work in every learning app, for Mum and Dad's page: time on each question, looking back at the text or the notes,
 * the hint, leaving the page, copying a question, pasting an answer. Counts and times only: what he types is never kept here.
 * One row for each computer and day: quiz_progress trace/<day>:<computer>. Used by quiz.js, jcomp.js and jg2.js;
 * the other apps tell attn.js about their answers, and it passes them on (ans). S = totals for each app: seconds in it, away, answers, hints, looking back. Loaded by nav.js. */
(function () {
  const ses = window.KX && KX.session && KX.session(); if (!ses || !['jacobgao', 'joshuagao'].includes(ses.kid.username) || window.KXTrace) return;
  const APP = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || '', PLAY = ['patience', 'sls', 'gclass', 'browser', 'blockplanet', 'beatleap', 'minecraft', 'blockdrop', 'vcall'].includes(APP);
  const KEY = KX.key('trace-day'), DEV = KX.key('trace-dev'), IDLE = 90000, now = () => Date.now(), secs = ms => Math.round(ms / 1000);
  let dev = KX.ls.get(DEV, ''); if (!dev) { dev = Math.random().toString(36).slice(2, 8); KX.ls.set(DEV, dev); }
  let D = KX.ls.get(KEY, null), late = 0, hand = now(), last = now(), act = 0, looking = 0, away = 0, gone = 0, goneAt = 0, copied = 0, look = 0, looks = 0, ctx = null;
  const day = () => { const d = KX.dayKey(); if (!D || D.d !== d || !Array.isArray(D.it)) D = { v: 2, d, it: [], S: {} }; if (!D.S) D.S = {}; return D; };
  const tot = a => { const s = day().S; return s[a] = s[a] || { t: 0, aw: 0, as: 0, n: 0, r: 0, q: 0, h: 0, lk: 0, op: 0 }; };
  const push = async () => { clearTimeout(late); late = 0; try { await KX.quizProgressSave('trace', `${D.d}:${dev}`, D); } catch (e) { late = setTimeout(push, 60000); } };
  const keep = () => { KX.ls.set(KEY, D); if (!late) late = setTimeout(push, 4000); };
  const item = (id, make) => { const l = day().it; let x = l.find(y => y.id === id); if (!x) { x = Object.assign({ id, at: secs(now()), sec: 0 }, make()); l.push(x); if (l.length > 260) l.shift(); } return x; };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(n => addEventListener(n, () => { hand = now(); }, { passive: true, capture: true }));
  /** Every second: is he here, is the text open, or is he somewhere else? */
  const here = () => !document.hidden && document.hasFocus();
  function tick() { const t = now(), dt = Math.min(2000, t - last); last = t; if (here()) { if (goneAt) { const g = t - goneAt; goneAt = 0; if (g > 2500) { away++; gone += g; if (APP && !PLAY && g < 6e5) { const s = tot(APP); s.aw++; s.as += secs(g); } } hand = t; } if (t - hand < IDLE) { act += dt; if (APP && !PLAY) { tot(APP).t += dt / 1000; if ((slow += dt) > 60000) { slow = 0; keep(); } } if (looking) look += dt; if (lesson) lesson.ms += dt; } } else if (!goneAt) goneAt = t; }
  let lesson = null, slow = 0, wait = []; if (APP && !PLAY) tot(APP).op++;
  setInterval(tick, 500); addEventListener('blur', tick); addEventListener('focus', tick); document.addEventListener('visibilitychange', () => { tick(); if (document.hidden && late) push(); });
  document.addEventListener('copy', () => { const s = String(getSelection()); if (ctx && s.length > 15) copied += s.length; });
  /** What happened since the last touch belongs to the question he touches now. */
  function settle(x) { tick(); x.sec = +(x.sec + act / 1000).toFixed(1); act = 0; if (away) { x.aw = (x.aw || 0) + away; x.as = (x.as || 0) + secs(gone); away = gone = 0; } if (copied) { x.cp = (x.cp || 0) + copied; copied = 0; } if (looks || look > 1000) { x.lk = (x.lk || 0) + looks; x.ls = (x.ls || 0) + secs(look); looks = 0; look = 0; } }
  const words = (q, o) => `${q} ${(o || []).join(' ')}`.split(/\s+/).length;
  const hash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  /** Several answers checked with one button share the time since the last check. */
  function flush() {
    const l = wait; wait = []; if (!l.length) return; tick(); const each = act / 1000 / l.length, T = tot(APP); act = 0; const aw = away, as = secs(gone), cp = copied, lk = looks, ls = secs(look); away = gone = copied = looks = look = 0;
    l.forEach((o, k) => { if (o.first !== false) { T.n++; if (o.ok) T.r++; } T.q += each; if (!o.q || o.skip) return; const x = item(`${APP}|${o.l || ''}|${o.first === false ? 2 : 1}|${hash(o.q)}`, () => ({ a: APP, l: o.l || '', r: o.first === false ? 2 : 1, t: 'm', q: String(o.q).replace(/\s+/g, ' ').slice(0, 110), w: o.words || 0 })); x.sec = +(x.sec + each).toFixed(1); x.ok = o.ok ? 1 : 0; x.at = secs(now()); if (o.k) x.k = String(o.k).slice(0, 40); if (!k) { if (aw) { x.aw = (x.aw || 0) + aw; x.as = (x.as || 0) + as; } if (cp) x.cp = (x.cp || 0) + cp; if (lk || ls) { x.lk = (x.lk || 0) + lk; x.ls = (x.ls || 0) + ls; } } }); keep();
  }
  window.KXTrace = {
    /** An answer in an app with its own questions: {q, ok, words, first, k: the kind or skill, skip: only count it}. */
    ans(o) { if (!wait.length) setTimeout(flush, 0); wait.push(o); },
    /** He opened a hint. */
    help() { if (!APP) return; tot(APP).h++; keep(); },
    /** Starts a quiz: {app, lesson}. */
    quiz(id) {
      ctx = id; tick(); act = away = gone = copied = look = looks = 0; lesson = null; const nm = (r, i) => `${id.app}|${id.lesson}|${r}|${i}`;
      return {
        touch(r, i, q, o) { const x = item(nm(r, i), () => ({ a: id.app, l: id.lesson, r, t: o ? 'm' : 'o', q: String(q).replace(/\s+/g, ' ').slice(0, 110), w: words(q, o) })); if (!x.q) Object.assign(x, { t: o ? 'm' : 'o', q: String(q).replace(/\s+/g, ' ').slice(0, 110), w: words(q, o) }); settle(x); return x; },
        input(r, i, q, e, len) { const x = this.touch(r, i, q), k = e && e.inputType || ''; x.n = len; if (/Paste|Drop|Replacement/.test(k)) { x.ps = Math.max(x.ps || 0, x.pl ? x.pl : (e.data || '').length); x.pl = 0; } keep(); },
        paste(r, i, q, n) { const x = this.touch(r, i, q); x.pl = n; x.ps = (x.ps || 0) + n; },
        done(r, i, q, o, ok) { const x = this.touch(r, i, q, o); x.ok = ok ? 1 : 0; delete x.pl; x.at = secs(now()); const T = tot(id.app); if (r === 1) { T.n++; if (ok) T.r++; } T.q += x.sec; keep(); },
      };
    },
    /** He asked for the method before he answered. */
    hint(id, r, i) { const k = `${id.app}|${id.lesson}|${r}|${i}`, x = item(k, () => ({ a: id.app, l: id.lesson, r, t: 'm', q: '', w: 0 })); if (!x.h) tot(id.app).h++; x.h = 1; keep(); },
    /** The article or the notes are open beside the questions. */
    look(on) { tick(); if (on && window.KXAttn) KXAttn.look(); if (on && !looking) { looks++; if (APP) tot(APP).lk++; } looking = on ? 1 : 0; },
    /** The teaching part of an SSP section, before its questions. */
    lesson(id, title) { tick(); ctx = null; act = 0; lesson = { ms: 0 }; const L = lesson, x = item(`L|${id}`, () => ({ a: 'jg2', l: id, t: 'L', q: String(title).slice(0, 110) })), s0 = x.sec; const t = setInterval(() => { if (lesson !== L) return clearInterval(t); x.sec = s0 + secs(L.ms); keep(); }, 5000); },
    /** The longest stretch of learning in one go today (stay.js), and his own goal. */
    stay(t, g) { day().S._stay = { t, g: g || 0 }; keep(); },
    data: () => day(), push
  };
})();
