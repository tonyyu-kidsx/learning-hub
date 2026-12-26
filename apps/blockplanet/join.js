'use strict';
/* Into the world where the brother is playing. A world for two opens at once. At the door of a one-player world he knocks first;
 * after a yes the world becomes a world for two (duo.js) with everything that was built there, and both go in. */
(function (J) {
  const M = J.Join = {}, NAME = J.Duo.mate, wait = ms => new Promise(y => setTimeout(y, ms)); let A = {}, asked = false, waiting = false; const B = () => window.KXBro;
  M.on = a => { A = a; const go = () => { if (!B()) return; B().where = () => { const G = A.G(); return G && G.state !== 'off' ? { key: G.w.duo ? G.w.key : 'solo', name: G.w.name } : null; }; B().join = M.go; B().on = heard; }; go(); addEventListener('kxbro', go); if (/[?&]join=1/.test(location.search)) { history.replaceState(null, '', location.pathname); M.go(); } };
  const back = () => { waiting = false; if (A.G()) A.resume(); else A.closePanel(); }, tell = (t, x, acts) => { const p = A.panel('<h2></h2><p></p>', acts || [['OK', 'gold', back]], back); p.querySelector('h2').textContent = t; p.querySelector('p').textContent = x; return p; };
  const inside = async key => { const G = A.G(); if (G && G.w.duo && G.w.key === key) return back(); let w; try { w = (await J.Duo.list()).find(w => w.key === key); } catch (e) { return tell('No connection', 'Please try again in a moment.'); } if (!w) return tell('No world found', `${NAME} has left that world.`); if (A.G()) await A.leave(); A.closePanel(); await A.enter(w); B().poll(); };
  M.go = async () => {
    if (waiting) return; await A.time(); if (A.left() < 1) return A.shop(() => M.go(), 'Unlock time to play'); if (A.G()) A.stop(); tell('One moment …', `Looking for ${NAME}.`, []); for (let i = 0; i < 25 && !B(); i++) await wait(200); const s = B() && (await B().poll()); if (!s) return tell('No connection', 'Please try again in a moment.');
    if (s.app !== 'blockplanet') return tell(`${NAME} is not in Minecraft now`, 'You can play in your own world.'); if (!s.world) return tell(`${NAME} is still choosing a world`, 'Try again in a moment.', [['Try again', 'gold', M.go], ['Not now', '', back]]); if (s.world.key !== 'solo') return inside(s.world.key);
    try { if (!await KX.bro.knock()) throw 0; } catch (e) { return tell('No connection', 'Please try again in a moment.'); } waiting = true; const p = tell('Knock, knock!', `${NAME} plays alone in “${s.world.name}”. Waiting for ${NAME} to open the door …`, [['Stop waiting', '', back]]), end = Date.now() + 65000;
    while (waiting && p.isConnected && Date.now() < end) { await wait(M.quick ? 200 : 2500); if (!waiting) return; const q = await B().poll(); if (!waiting) return; if (q && q.answer === 'no') { waiting = false; return tell(`${NAME} would like to play alone now`, `Maybe later. You can ask ${NAME} to make a world for two with you.`); } if (q && q.answer) { waiting = false; return inside(q.answer); } }
    if (waiting) { waiting = false; tell(`${NAME} did not hear you`, 'Try again in a little while.', [['Knock again', 'gold', M.go], ['Not now', '', back]]); }
  };
  /** The brother knocks. A question, a story or a fight is finished first. */
  function heard(s) {
    if (!s || !s.knock) { asked = false; return; } const G = A.G(); if (asked || !G || G.w.duo || G.state !== 'play' || G.foe || J.Lab.busy()) return; asked = true; A.stop(); J.snd.play('pop'); const no = () => { KX.bro.answer('no').catch(() => 0); A.resume(); };
    tell(`${NAME} is at the door`, `${NAME} would like to come into “${G.w.name}”. If you say yes, it becomes a world for the two of you, with everything that you built. ${NAME} can build and dig there too.`, [[`Let ${NAME} in`, 'gold', () => share()], ['Not now', '', no]]);
  }
  /** A one-player world becomes a world for two: same land, same buildings, same chests. The old one leaves the list, its data stays saved. */
  async function share() {
    const G = A.G(), w = G.w, fail = () => { KX.bro.answer('no').catch(() => 0); tell('That did not work', 'Your world is safe. Please try again in a moment.'); }; tell('Opening the door …', 'Please wait a moment.', []); if (!Number.isInteger(w.seed) || w.seed < 0 || w.seed >= 1e9) return fail();
    try {
      const h = G.head(), key = `${w.mode === 'build' ? 'build' : 'adv'}-${Date.now().toString(36)}`; await KX.duo.make(key, w.seed, w.name); await KX.duo.base(key, { sg: h.sg, town: h.town, lm: h.lm, spawn: h.spawn }); const regs = {}; for (const c of G.W.edits.keys()) { const e = G.W.edits.get(c); if (e && e.size) { const [x, z] = J.unkey(c), n = J.reg(x, z); ((regs[n] = regs[n] || { t: Date.now(), c: {}, be: {} }).c)[x + ',' + z] = J.enc(e); } }
      for (const k in G.be) { const [x, , z] = k.split(',').map(Number), n = J.reg(x >> 4, z >> 4); (regs[n] = regs[n] || { t: Date.now(), c: {}, be: {} }).be[k] = G.be[k]; } const L = Object.entries(regs); for (let i = 0; i < L.length; i += 6) await Promise.all(L.slice(i, i + 6).map(([n, v]) => KX.duo.save(key, 'r' + n, v))); await KX.duo.save(key, 'head', h); await KX.duo.save(key, 'time', { t: Math.round(G.time) });
      w.gone = true; w.to = key; w.t = Date.now(); await J.Save.list({ ...w }); await A.leave(); await inside(key); await KX.bro.answer(key); B().poll();
    } catch (e) { console.error(e); if (!w.gone) fail(); }
  }
})(window.JM);
