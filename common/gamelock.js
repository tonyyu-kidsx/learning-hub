/* For every game: a parent can lock it at any moment (it stops within seconds), the parent page sees what is being played,
   and after three unlocks with points in one day there are fifteen quiet seconds before the next one.
   A game calls  KXLock.start('app id', { playing: () => is a round running?, stop: async () => save and leave the round, open: () => the lock is off again })
   and, before points are used,  if (!await KXLock.sure(minutes, points)) go back.  */
(function () {
  'use strict';
  let app = '', on = {}, locked = false, used = 0, spent = 0, box = null, busy = false, kind = '', undo = null;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const css = `.kxl{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;overflow:auto;background:rgba(8,14,28,.9);color:#fff;font:500 17px/1.5 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif}
.kxl-c{width:min(460px,100%);box-sizing:border-box;padding:26px 26px 22px;border-radius:18px;background:#18243f;border:1px solid #33456f;box-shadow:0 24px 60px rgba(0,0,0,.5);text-align:center}.kxl h2{margin:0 0 10px;font-size:24px;line-height:1.25;font-weight:800;color:#fff}.kxl p{margin:0 0 14px;color:#cfd9ee}.kxl p b{color:#ffd35c}
.kxl-a{display:grid;gap:10px;margin-top:18px}.kxl button{min-height:50px;border:0;border-radius:12px;font-family:inherit;font-size:17px;font-weight:700;line-height:1.2;color:#fff;background:#3a4d78;cursor:pointer}.kxl button.main{background:#1f9d6b}.kxl button:disabled{opacity:.5;cursor:default}.kxl button:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}
.kxl-lock{width:58px;height:44px;margin:26px auto 20px;border-radius:9px;background:#ffc83d;position:relative}.kxl-lock::before{content:"";position:absolute;left:11px;right:11px;top:-26px;height:28px;box-sizing:border-box;border:7px solid #b9c6de;border-bottom:0;border-radius:18px 18px 0 0}.kxl-lock::after{content:"";position:absolute;left:25px;top:14px;width:8px;height:16px;border-radius:4px;background:#5c430c}
.kxl-n{--p:1;width:116px;height:116px;margin:18px auto;border-radius:50%;display:grid;place-items:center;font-size:42px;font-weight:800;background:radial-gradient(circle,#18243f 0 60%,transparent 61%),conic-gradient(#ffc83d calc(var(--p)*360deg),#33456f 0)}`;
  function show(k, parts, acts) {
    hide(); if (!document.getElementById('kxl-css')) { const s = mk('style'); s.id = 'kxl-css'; s.textContent = css; document.head.append(s); }
    kind = k; box = mk('div', 'kxl'); const c = mk('div', 'kxl-c'), a = mk('div', 'kxl-a'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); c.append(...parts); acts.forEach(([t, main, f]) => { const b = mk('button', main ? 'main' : '', t); b.type = 'button'; b.onclick = () => f(b); a.append(b); }); c.append(a); box.append(c); document.body.append(box);
    if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* none */ } const f = a.querySelector('.main'); if (f) f.focus({ preventScroll: true }); return box;
  }
  function hide() { if (box) box.remove(); box = null; kind = ''; }
  const home = () => { location.href = '../../index.html'; };
  const lockView = () => show('lock', [mk('div', 'kxl-lock'), mk('h2', '', 'Your parent locked this game'), mk('p', '', 'Your game is saved, and the play time you have left is kept. Ask your parent when you can play again.')], [['Go to rest', true, home]]);
  // the game below must not hear the keys while a window is open
  ['keydown', 'keyup', 'keypress'].forEach(n => window.addEventListener(n, e => { if (!box) return; e.stopImmediatePropagation(); if (!box.contains(e.target) || e.key === 'Escape') { e.preventDefault(); return; } if (e.key === 'Tab' && n === 'keydown') { const b = [...box.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); e.preventDefault(); if (b.length) b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } }, true));
  async function shut() { if (busy) return; busy = true; if (undo) undo(false); lockView(); try { await on.stop(); } catch (e) { console.error(e); } busy = false; }
  function heard(r) { if (!r) return; used = r.used || 0; spent = r.spent || 0; const was = locked; locked = !!r.locked; if (locked) { if (!was || kind !== 'lock' || on.playing()) shut(); } else if (was) { if (kind === 'lock') hide(); if (on.open) on.open(); } }
  const beat = async () => { try { heard(await KX.gameBeat(app, !document.hidden && !locked && !!on.playing())); } catch (e) { /* no connection: asked again soon */ } };
  window.KXLock = {
    get locked() { return locked; },
    start(id, hooks) { app = id; on = hooks; beat(); setInterval(() => { if (!document.hidden) beat(); }, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); }); },
    /** A purchase was refused because of the lock: ask at once. */
    check: beat,
    /** Before points are used. From the fourth unlock of the day on: a reminder and fifteen seconds to think. True = go on. */
    async sure(minutes, points) {
      await Promise.race([beat(), new Promise(r => setTimeout(r, 3000))]); if (locked) return false; if (used < 3) return true;
      return new Promise(done => {
        let s = 15, t = 0; const end = v => { clearInterval(t); undo = null; if (kind === 'think') hide(); done(v); }; undo = end;
        const p = mk('p'); p.append('Today you already unlocked games ', mk('b', '', `${used} times`), ' and used ', mk('b', '', `${spent} points`), '. This one costs ', mk('b', '', `${minutes} more`), ` and leaves you ${points - minutes}.`); const n = mk('div', 'kxl-n', '15'); n.setAttribute('role', 'timer');
        const w = show('think', [mk('h2', '', 'You are using a lot of points'), p, n, mk('p', '', 'Think about it: do you really want to use more points, or is it time to rest?')], [['Go to rest', true, () => { end(false); show('rest', [mk('h2', '', 'Good choice!'), mk('p', '', 'You kept your points. Rest your eyes, drink some water and move around.')], [['Go home', true, async () => { try { await on.stop(); } catch (e) { /* saved on this computer */ } home(); }]]); }], ['Confirm unlock (15)', false, () => end(true)]]), b = w.querySelectorAll('button')[1]; b.disabled = true;
        t = setInterval(() => { if (document.hidden) return; s--; n.textContent = s; n.style.setProperty('--p', s / 15); b.textContent = s ? `Confirm unlock (${s})` : 'Confirm unlock'; if (!s) { clearInterval(t); b.disabled = false; } }, 1000);
      });
    },
  };
})();
