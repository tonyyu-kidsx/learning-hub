'use strict';
/* Free tickets that Mum and Dad give on the parent page. One ticket is one visit for one person, only for the place written on it; with a friend he uses two. At the counter of that place there is a button to use it;
 * the server marks it as used, so it works once, on any computer. The list is under "My tickets" in the pause menu. */
(function (J) {
  const P = J.Pass = { n: () => 0, on() {}, tick() {}, lines: () => [SAY] }, JAC = J.JAC, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const NAME = P.NAME = { trip: 'Flight from Changi Airport', hotel: 'A night at St Michael Hotel', cinema: 'Star Cinema', coaster: 'Roller coaster', carousel: 'Carousel', splash: 'Splash River', bumper: 'Bumper cars', dig: 'Dino Dig', cable: 'Cable car', flyer: 'Singapore Flyer', boat: 'Speedboat', show: 'Firework show', cruise: 'River cruise', safari: 'Night safari', trishaw: 'Trishaw ride' }, SAY = 'You have a free ticket! Would you like to see it?';
  let A = {}, L = [], at = 0, busy = false; const KEY = KX.key('bp-pass'), st = () => Object.assign({ told: [], keys: {} }, KX.ls.get(KEY, {}) || {}), keep = o => KX.ls.set(KEY, Object.assign(st(), o));
  P.on = a => { A = a; P.pull(); }; P.n = k => L.filter(x => x.place === k).length; P.all = () => L.length;
  P.pull = async () => { at = Date.now(); try { const l = await KX.kidVouchers(); if (Array.isArray(l) && !busy) L = l.filter(x => NAME[x.place]); } catch (e) { /* asked again soon */ } };
  /** The words on the button at a counter. */
  P.label = (k, who) => who ? P.n(k) > 1 ? '🎟 Use 2 free tickets' : '🎟 1 free ticket: only for you' : `🎟 Use your free ticket${P.n(k) > 1 ? ` (you have ${P.n(k)})` : ''}`;
  /** Uses one ticket for this place, two when a friend comes along, then ok(). b = the button; when it did not work it says why, and no ticket is lost. */
  P.use = async (b, k, who, ok, redo) => {
    const X = L.filter(q => q.place === k).slice(0, who ? 2 : 1); if (!X.length || busy) return; if (who && X.length < 2) { b.disabled = true; b.textContent = 'Choose “Just me”: for two you need 2 free tickets'; setTimeout(() => { if (b.isConnected) redo(); }, 3200); return; }
    busy = true; const ids = X.map(x => x.id), nm = ids.join('_'), s = st(), key = s.keys[nm] || `${nm}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; s.keys[nm] = key; keep({ keys: s.keys }); b.disabled = true; b.textContent = 'One moment …'; let r = null;
    try { r = await KX.voucherUse(ids, key, who || ''); } catch (e) { /* no connection */ } busy = false;
    if (r === true) { L = L.filter(q => !X.includes(q)); const z = st(); delete z.keys[nm]; keep({ keys: z.keys }); return ok(); }
    if (r === false) { P.pull(); b.textContent = 'This ticket was used already'; } else b.textContent = 'No connection. Your ticket is safe, please try again'; setTimeout(() => { if (b.isConnected) redo(); }, 2600);
  };
  /** Every ticket that he has, and the way to each place. */
  P.open = back => {
    P.pull().then(() => { if (g.isConnected) show(); }); const p = A.panel('<h2>My tickets</h2><p class="say"></p><div class="hearts"></div>', [['Back', '', back]], back), g = p.querySelector('.hearts'); p.classList.add('wide', 'mates');
    const show = () => { g.textContent = ''; p.querySelector('.say').textContent = L.length ? 'Free tickets from Mum and Dad. One ticket is for one person, and only for the place on it. To bring a friend you need two. Tap one to go there.' : 'No free tickets now. When Mum or Dad gives you one, it is here.'; Object.keys(NAME).filter(P.n).forEach(k => { const e = mk('button'); e.type = 'button'; e.append(mk('b', '', `🎟 ${NAME[k]}${P.n(k) > 1 ? ` × ${P.n(k)}` : ''}`), mk('span', '', 'Take me there')); e.onclick = () => { J.snd.play('click'); J.Cash.go(k); }; g.append(e); }); }; show();
  };
  /** A new ticket: his friend tells him once, when he has a quiet moment. */
  P.tick = (G, dt) => {
    if (Date.now() - at > 90000) P.pull(); if ((P.t = (P.t === undefined ? 12 : P.t) - dt) > 0) return; P.t = 4; const told = st().told, nw = L.filter(x => !told.includes(x.id)); if (!nw.length) return;
    if (G.state !== 'play' || G.bag || G.foe || G.train || G.lap || G.toy || G.sky || G.view || J.Pal.open || J.Cards.on() || J.Road.on() || J.Desk.state() || J.Trail.calm()) return;
    const go = () => { J.Pal.hush(); A.stop(); P.open(() => { A.hush(); A.resume(); }); }; if (JAC) { J.Mates.bubble('chloe', SAY, 16, go, true); if (A.read()) A.say(SAY, 'chloe'); } else { if (!G.ents.some(e => e.kind === 'natalie' && !e.gone)) return; J.Pal.say(G, SAY, 16, true, go, 'see it'); }
    keep({ told: [...told, ...nw.map(x => x.id)].slice(-80) });
  };
})(window.JM);
