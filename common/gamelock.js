/* For every game: a parent can lock it at any moment (it stops within seconds), the parent page sees what is being played,
   and after three unlocks with points in one day there are fifteen quiet seconds before the next one.
   From 9:52 pm to 7:00 am every game is closed for 雅格 and 孔明 (at 9:52 pm each can choose 20 more minutes, once a night, until 10:12 pm; after 9:52 pm a parent can add 15 or 30 minutes on the parent page): the server says so, and this computer's clock stops the game when there is no connection.
   A game calls  KXLock.start('app id', { playing: () => is a round running?, stop: async () => save and leave the round, open: () => the lock is off again })
   and, before points are used,  if (!await KXLock.sure(minutes, points)) go back.  */
(function () {
  'use strict';
  let app = '', on = {}, locked = false, night = false, extra = false, offer = false, endAt = 0, heardAt = 0, told = 9, used = 0, spent = 0, box = null, busy = false, kind = '', undo = null;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const css = `.kxl{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;overflow:auto;background:rgba(8,14,28,.9);color:#fff;font:500 17px/1.5 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif}
.kxl-c{width:min(460px,100%);box-sizing:border-box;padding:26px 26px 22px;border-radius:18px;background:#18243f;border:1px solid #33456f;box-shadow:0 24px 60px rgba(0,0,0,.5);text-align:center}.kxl h2{margin:0 0 10px;font-size:24px;line-height:1.25;font-weight:800;color:#fff}.kxl p{margin:0 0 14px;color:#cfd9ee}.kxl p b{color:#ffd35c}
.kxl-a{display:grid;gap:10px;margin-top:18px}.kxl button{min-height:50px;border:0;border-radius:12px;font-family:inherit;font-size:17px;font-weight:700;line-height:1.2;color:#fff;background:#3a4d78;cursor:pointer}.kxl button.main{background:#1f9d6b}.kxl button:disabled{opacity:.5;cursor:default}.kxl button:focus-visible{outline:3px solid #ffd35c;outline-offset:3px}
.kxl-lock{width:58px;height:44px;margin:26px auto 20px;border-radius:9px;background:#ffc83d;position:relative}.kxl-lock::before{content:"";position:absolute;left:11px;right:11px;top:-26px;height:28px;box-sizing:border-box;border:7px solid #b9c6de;border-bottom:0;border-radius:18px 18px 0 0}.kxl-lock::after{content:"";position:absolute;left:25px;top:14px;width:8px;height:16px;border-radius:4px;background:#5c430c}
.kxl-moon{width:62px;height:62px;margin:4px auto 18px;border-radius:50%;box-shadow:inset -17px -9px 0 0 #ffd35c;transform:rotate(-18deg)}
.kxl-n{--p:1;width:116px;height:116px;margin:18px auto;border-radius:50%;display:grid;place-items:center;font-size:42px;font-weight:800;background:radial-gradient(circle,#18243f 0 60%,transparent 61%),conic-gradient(#ffc83d calc(var(--p)*360deg),#33456f 0)}`;
  /** Minutes since midnight in Singapore, and minutes until the games close (0 = closed now). Only for the two boys. */
  const mine = () => !KX.TRY && ['jacobgao', 'joshuagao'].includes(((KX.session() || {}).kid || {}).username), CLOSE = 1312, MORE = 20, OPEN = 420, closeAt = () => extra && endAt ? new Date(endAt).toLocaleTimeString('en-US', { timeZone: 'Asia/Singapore', hour: 'numeric', minute: '2-digit' }).toLowerCase() : '9:52 pm', mins = () => ((window.KXLock.clock() / 60000) + 480) % 1440, toNight = () => { if (!mine()) return Infinity; const m = mins(); if (extra && endAt) return Math.max(0, (endAt - window.KXLock.clock()) / 60000); return m >= CLOSE || m < OPEN ? 0 : CLOSE - m; };
  let bar = null, barT = 0; function tell(t) { if (bar) bar.remove(); clearTimeout(barT); bar = mk('div', '', t); bar.setAttribute('role', 'status'); bar.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99998;max-width:calc(100vw - 28px);box-sizing:border-box;padding:11px 18px;border-radius:12px;background:#18243f;color:#fff;border:2px solid #ffc83d;font:700 16px/1.35 -apple-system,"Avenir Next",sans-serif;text-align:center;pointer-events:none'; document.body.append(bar); barT = setTimeout(() => { bar.remove(); bar = null; }, 9000); }
  function show(k, parts, acts) {
    hide(); if (!document.getElementById('kxl-css')) { const s = mk('style'); s.id = 'kxl-css'; s.textContent = css; document.head.append(s); }
    kind = k; box = mk('div', 'kxl'); const c = mk('div', 'kxl-c'), a = mk('div', 'kxl-a'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); c.append(...parts); acts.forEach(([t, main, f]) => { const b = mk('button', main ? 'main' : '', t); b.type = 'button'; b.onclick = () => f(b); a.append(b); }); c.append(a); box.append(c); document.body.append(box);
    if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* none */ } const f = a.querySelector('.main'); if (f) f.focus({ preventScroll: true }); return box;
  }
  function hide() { if (box) box.remove(); box = null; kind = ''; }
  const boy = () => !KX.TRY && ['jacobgao', 'joshuagao'].includes(((KX.session() || {}).kid || {}).username), first = () => { const m = boy() && KX.must && KX.must(); return (m && KX.appById(m.now)) || null; };
  const home = () => { location.href = '../../index.html'; };
  /** 9:52 pm: play 20 more minutes (until 10:12 pm) or rest. */
  function offerView() {
    const n = Math.max(1, Math.ceil(CLOSE + MORE - mins())), err = mk('p'); err.setAttribute('role', 'alert'); err.hidden = true;
    return show('lock', [mk('div', 'kxl-moon'), mk('h2', '', 'Games close at 9:52 pm'), mk('p', '', `Your game is saved. You can stop now, or play ${n} more ${n === 1 ? 'minute' : 'minutes'}, until 10:12 pm. You can choose this once a night.`), err], [['Go to rest', true, home], [`Play ${n} more ${n === 1 ? 'minute' : 'minutes'}`, false, async b => { b.disabled = true; try { heard(await KX.gameMore(app)); heardAt = Date.now(); } catch (e) { err.textContent = 'That did not work. Please try again.'; err.hidden = false; b.disabled = false; } }]]);
  }
  const lockView = () => night && offer ? offerView() : night ? show('lock', [mk('div', 'kxl-moon'), mk('h2', '', 'Games are closed for the night'), mk('p', '', 'Games close at 9:52 pm and open again at 7:00 am, so that you can rest and sleep well.'), mk('p', '', 'Your game is saved, and the play time you have left is kept.')], [['Go to rest', true, home]]) : show('lock', [mk('div', 'kxl-lock'), mk('h2', '', 'Your parent locked this game'), mk('p', '', 'Your game is saved, and the play time you have left is kept. Ask your parent when you can play again.')], [['Go to rest', true, home]]);
  // the game below must not hear the keys while a window is open
  ['keydown', 'keyup', 'keypress'].forEach(n => window.addEventListener(n, e => { if (!box) return; e.stopImmediatePropagation(); if (!box.contains(e.target) || e.key === 'Escape') { e.preventDefault(); return; } if (e.key === 'Tab' && n === 'keydown') { const b = [...box.querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); e.preventDefault(); if (b.length) b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } }, true));
  async function shut() { if (busy) return; busy = true; if (undo) undo(false); lockView(); try { await on.stop(); } catch (e) { console.error(e); } busy = false; }
  function heard(r) { if (!r) return; used = r.used || 0; spent = r.spent || 0; const was = locked, wn = night, wo = offer; locked = !!r.locked; night = !!r.night; extra = !!r.extra; offer = !!r.offer; const e0 = endAt; if (r.left != null) endAt = extra ? window.KXLock.clock() + r.left * 1000 : 0; if (r.gift && !locked && endAt > e0 + 60000) { told = 9; if (heardAt) setTimeout(() => tell(`Your parent gave you more time. Games close at ${closeAt()}.`), 300); } if (locked) { if (!was || wn !== night || wo !== offer || kind !== 'lock' || on.playing()) shut(); } else if (was) { if (kind === 'lock') hide(); if (on.open) on.open(); } }
  const beat = async () => { try { const r = await KX.gameBeat(app, !document.hidden && !locked && !!on.playing()); heardAt = Date.now(); heard(r); } catch (e) { if (Date.now() - heardAt > 12000 && (toNight() === 0) !== night) heard({ locked: !night, night: !night, extra: extra && night, used, spent }); /* no connection: this computer's clock decides */ }
    const m = toNight(); if (!locked && on.playing() && m > 0 && m <= 5 && told > (m <= 1 ? 1 : 5)) { told = m <= 1 ? 1 : 5; tell(m <= 1 ? 'Games close in 1 minute. Your game will be saved.' : `Games close at ${closeAt()}, in ${Math.ceil(m)} minutes. Find a good place to stop.`); } else if (m > 5) told = 9; };
  window.KXLock = {
    get locked() { return locked; }, get night() { return night; }, clock: () => Date.now(), toNight, closeAt, get extra() { return extra; }, /** for the hourly break (rest.js) */ rest: () => on,
    start(id, hooks) { app = id; on = hooks; beat(); setInterval(() => { if (!document.hidden) beat(); }, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); }); },
    /** The fewest points a game can be unlocked with: 50 for the two boys, 30 for everybody else. When the boys go below 50, they must earn 30 new points and have more than 75 in all.
        The server decides and sends `need`, the points still to earn (0 = can unlock). */
    short: (points, need) => need == null ? Math.max(0, KXLock.min() - points) : need,
    min: () => mine() ? 50 : 30,
    need: (points, left) => mine() && left > 50 - points ? `Your points went below 50. To unlock again, earn 30 new points and have more than 75 in all. Still to earn: ${left}. ${first() ? 'Your important tasks come first, one after the other. Chess and other easy points do not count until they are done.' : 'Do a learning app!'}` : `You need at least ${KXLock.min()} points to unlock a game. Do a learning app and earn ${left} more!`,
    after: rest => rest < KXLock.min() ? ` Then you need to earn ${mine() ? Math.max(30, 76 - rest) : 30 - rest} points before you can unlock again.` : '',
    /** Earn points: the home page; the two boys go straight to the important task whose turn it is (server: _must). */
    async earn() { try { await on.stop(); } catch (e) { /* saved on this computer */ } let a = null; if (boy()) { try { await Promise.race([KX.status(), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* the last known order */ } a = first(); } if (a) location.href = '../../' + a.path; else home(); },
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
