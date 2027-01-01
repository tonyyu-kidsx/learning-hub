'use strict';
/* How focused Jacob and Joshua are in their tasks (questions, reading, training), 1 to 100 percent, for them and for Mum and Dad.
 * One score for each finished step: it goes along with the result (detail.att) and so shows in the transactions and on the parent page.
 * What counts: leaving the page, sitting still for long, answers given faster than the question can be read (when they are wrong), wild tapping,
 * rushing at the end; looking back at the text adds a little. Games, films and calls are left out. Counts and times only, nothing he types.
 * KXAttn.answer({ ok, words, first }) = a question was answered · KXAttn.take(app) = the score up to now, and a new start (api.js, KX.submit). */
(function () {
  const ses = window.KX && KX.session && KX.session(); if (!ses || !['jacobgao', 'joshuagao'].includes(ses.kid.username) || window.KXAttn) return;
  // how long he may sit still (seconds) before it counts: 0 = never counted, because the task itself is listening, praying, speaking or thinking with closed eyes
  const STILL = { pinyin: 75, mathmine: 60, abacus: 60, joshcomp: 120, jcomp: 150, jg2: 150, kmexam: 150, kmgeo: 120, horrible: 150, jlibrary: 180, engstar: 0, jwrite: 180, social: 180, cnreading: 0, cnwrite: 90, huawen: 120, reading: 0, bible: 0, jbible: 0, focus: 0, rbteen: 0, rightbrain: 0, typing: 45 };
  const app = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1]; if (!(app in STILL)) return;
  const KEY = `kx-attn:${ses.kid.username}:${app}`, now = () => Date.now(), LONG = 600000, fresh = () => ({ d: KX.dayKey(), t: 0, aw: 0, as: 0, id: 0, n: 0, hs: 0, tap: 0, lk: 0, run: 0, best: 0, q: [] });
  let D; try { D = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { D = null; } if (!D || D.d !== KX.dayKey()) D = fresh();
  let last = now(), hand = now(), goneAt = 0, qAt = now(), qAct = 0, clicks = [];
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* not important */ } }, still = STILL[app] * 1000;
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(n => addEventListener(n, () => { hand = now(); }, { passive: true, capture: true }));
  /** Something is being played to him: listening is not sitting still. */
  const playing = new Set(), play0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { playing.add(this); return play0.apply(this, arguments); };
  const listens = () => { if (window.speechSynthesis && speechSynthesis.speaking) return true; for (const e of playing) { if (e.paused || e.ended) playing.delete(e); else if (!e.loop) return true; } return false; };
  const here = () => !document.hidden && document.hasFocus(), rest = () => document.querySelector('.kxr, .kxr-b, #kxRest') !== null;
  const cut = () => { D.best = Math.max(D.best, D.run); D.run = 0; };
  function tick() {
    const t = now(), dt = Math.min(2000, t - last), slept = t - last > 15000; last = t; if (rest()) { hand = t; goneAt = 0; return; }
    if (!here()) { if (!goneAt) goneAt = t; return; }
    if (goneAt || slept) { const g = t - (goneAt || t - 15000); goneAt = 0; hand = t; if (g > LONG) { cut(); } else if (g > 3000) { D.aw++; D.as += Math.min(180, g / 1000); cut(); } }   // away for more than ten minutes is a break, not a distraction
    if (listens()) hand = Math.max(hand, t - 1000);
    D.t += dt / 1000; qAct += dt; if (still && t - hand > still) { D.id += dt / 1000; if (D.run) cut(); } else D.run += dt / 1000;
  }
  setInterval(tick, 500); setInterval(keep, 5000); addEventListener('blur', tick); addEventListener('focus', tick); addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { tick(); keep(); });
  addEventListener('pointerdown', e => { const t = now(); if (e.target.closest && e.target.closest('canvas,[data-tap],.kb,.keys')) return; clicks = clicks.filter(x => t - x < 1500); clicks.push(t); if (clicks.length >= 6) { D.tap++; clicks = []; } }, { passive: true, capture: true });
  window.KXAttn = {
    /** q: the question, k: its kind or skill (both go to trace.js). When one button checks a whole set, only the first call carries the time. */
    answer({ ok, words = 0, first = true, q = '', k = '', skip = false }) { tick(); if (window.KXTrace && (q || skip)) KXTrace.ans({ ok, words, first, q, k, skip }); if (window.KXCare && !skip) KXCare.result(ok); const s = qAct / 1000; qAct = 0; if (!first) return; D.n++; D.q.push([+s.toFixed(1), ok ? 1 : 0]); if (D.q.length > 120) D.q.shift(); if (!ok && s > .05 && s < Math.max(1.6, words / 330 * 60)) D.hs++; keep(); },
    look() { D.lk++; },
    take(id) {
      tick(); if (id && id !== app && !(id === 'reading' && app === 'reading')) return null; const x = D; x.best = Math.max(x.best, x.run); D = fresh(); qAct = 0; keep(); if (x.t < 40) return null;
      const all = x.t + x.as, h = x.q.length >> 1, avg = (l, k) => l.reduce((a, q) => a + q[k], 0) / (l.length || 1), A = x.q.slice(0, h), B = x.q.slice(h), rush = x.q.length >= 6 && avg(B, 0) < avg(A, 0) * .5 && avg(B, 1) < avg(A, 1) - .15;
      const cost = Math.min(45, 4 * x.aw + 90 * x.as / all) + Math.min(35, 80 * x.id / all) + (x.n ? Math.min(50, 100 * x.hs / x.n) : 0) + Math.min(10, 3 * x.tap) + (rush ? 8 : 0);
      const r = { s: Math.max(1, Math.min(100, Math.round(100 - cost + Math.min(4, x.lk * 2)))), t: Math.round(x.t), b: Math.round(x.best) }; if (x.aw) { r.aw = x.aw; r.as = Math.round(x.as); } if (x.id >= 5) r.id = Math.round(x.id); if (x.hs) r.hs = x.hs; if (x.n) r.n = x.n; if (x.tap) r.tap = x.tap; if (rush) r.rush = 1; if (x.lk) r.lk = x.lk; if (window.KXCare) Object.assign(r, KXCare.take()); return r;
    },
    peek: () => D
  };
})();
