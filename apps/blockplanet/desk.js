'use strict';
/* Every place that sells a ticket: a counter with a person behind it, and somebody who leads the way: to the counter, then to the gate, then on board.
 * town.js puts the counters into the city (T.desks: { id, at, name, c = where he stands at the counter, g = the gate, w = the way from the counter to the gate, in }).
 * A paid ticket is kept until the ride starts, also when he goes away or closes the game. */
(function (J) {
  const D = J.Desk = { on() {}, tick() {}, lines: () => LINES }, F = Math.floor, JAC = J.JAC, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const PARK = ['carousel', 'splash', 'bumper', 'dig'];
  /* hi = on arrival, go = after paying, how = at the gate: what to do and how it works, b = the button at the gate */
  const WORD = {
    trip: { t: 'Changi Airport', hi: 'Welcome to Changi Airport! Do you want to fly to another country? The ticket counter is inside. Come with me!', step: ['Go into the airport', 'Buy a ticket', 'Get on the plane'] },
    hotel: { t: 'St Michael Hotel', hi: 'Welcome to St Michael Hotel! The front desk is inside. Come with me, and we find you a room by the sea.', step: ['Go to the front desk', 'Pay for the room', 'Go up to your room'] },
    cinema: { t: 'Star Cinema', hi: 'Welcome to Star Cinema! The ticket counter is inside. Come with me and choose a film.', step: ['Go to the ticket counter', 'Choose a film and pay', 'Sit down and watch'] },
    cable: { t: 'Cable car', hi: 'Welcome to the cable car to Sentosa! First you buy a ticket, up the steps. Come with me!', go: 'You have your ticket! Now follow me to the cabin.', how: 'Step into the red cabin and sit down. It carries you high over the sea to Sentosa. Turn left and right with the arrow keys to look around.', b: 'Step into the cabin' },
    isle: { t: 'Cable car back to the city', hi: 'This is the cable car back to the city. Come with me to the counter!', go: 'You have your ticket! Now follow me to the cabin.', how: 'Step into the red cabin and sit down. It carries you back over the sea. Turn left and right with the arrow keys to look around.', b: 'Step into the cabin' },
    flyer: { t: 'Singapore Flyer', hi: 'Welcome to the Singapore Flyer, the giant wheel! The ticket counter is right here. Come with me!', go: 'You have your ticket! Now follow me to the wheel.', how: 'Step into the glass cabin. The wheel turns slowly, once all the way round. Turn left and right with the arrow keys to look around.', b: 'Step into the cabin' },
    boat: { t: 'Speedboat', hi: 'Welcome to the speedboats! First you buy a ticket at the counter. Come with me!', go: 'You have your ticket! Now follow me to the pier.', how: 'Get into the red boat. You are the captain! Steer with the left and right arrow keys, and catch the gold stars.', b: 'Get into the boat' },
    show: { t: 'Firework show', hi: 'Welcome to the firework show! The ticket counter is right here. Come with me!', go: 'You have your ticket! Now follow me to the seats.', how: 'Go in and sit down by the sea. It is evening, and the show starts when you sit. Turn left and right with the arrow keys to look around.', b: 'Go in and sit down' },
    coaster: { t: 'Universal Studio', hi: 'Welcome to Universal Studio! Choose a ride at the counter and buy your ticket. Come with me!', go: 'You have your ticket! Now follow me to the ride.', how: 'Sit down in the first car and close the bar. Hold on tight!', b: 'Get on' },
    cruise: { t: 'River cruise', hi: 'Welcome to the river cruise! The ticket counter is right here. Come with me!', go: 'You have your ticket! Now follow me to the boat.', how: 'Step onto the boat and find a seat. When you see a famous place, take a photo with the space bar.', b: 'Step onto the boat' },
    safari: { t: 'Night safari', hi: 'Welcome to the night safari! The ticket counter is right here. Come with me!', go: 'You have your ticket! Now follow me to the gate.', how: 'Go in quietly. It is dark, so move your torch with the mouse. When you find an animal, click on it.', b: 'Go in' },
    trishaw: { t: 'Trishaw ride', hi: 'Welcome to the trishaw rides! The ticket counter is right here. Come with me!', go: 'You have your ticket! Now follow me to the trishaw.', how: 'Sit down in the trishaw and lean back. When people wave, ring the bell with the space bar.', b: 'Sit down' } };
  const HOW2 = { carousel: 'Climb onto your horse and hold on. Look out for the golden rings!', splash: 'Get into the raft. Steer round the rocks with the arrow keys and collect the stars.', bumper: 'Get into your bumper car. Drive with the arrow keys and bump the other cars from the side!', dig: 'Take your brush and go to the sand. The numbers tell you where the dinosaur bones are.' };
  const HAVE = 'You already have a ticket. Follow me!', LINES = [...Object.values(WORD).flatMap(w => [w.hi, w.go, w.how]), ...Object.values(HOW2), HAVE].filter((x, i, l) => x && l.indexOf(x) === i);
  let A = {}, cur = null, chip = null, bub = null, bt = 0, cool = {}, wish = null; if (!document.querySelector) return;
  const KEY = KX.key('bp-ticket'), held = () => { const t = KX.ls.get(KEY, null); return t && t.at ? t : null; }, keep = t => KX.ls.set(KEY, t);
  let had = null, hadW = null; const list = () => { const G = A.G && A.G(); if (!G) return []; if (hadW !== G.W.town) { hadW = G.W.town; had = G.W.areas.flatMap(a => a.desks || []); cur = null; } return had; }, find = at => { const G = A.G && A.G(), l = list().filter(d => d.at === at); return l.sort((a, b) => Math.hypot(a.c[0] - G.p.x, a.c[2] - G.p.z) - Math.hypot(b.c[0] - G.p.x, b.c[2] - G.p.z))[0]; };
  const atOf = id => PARK.includes(id) ? 'coaster' : id;
  D.on = a => { A = a; }; D.has = id => !!WORD[id]; D.ticket = held; D.state = () => cur;
  /* ---------- the counter and the ticket ---------- */
  D.counter = (id, want = '', who = '') => {
    const t = held(), at = atOf(id); if (t && t.at === at && find(at)) return card(find(at), t);
    if (id === 'trip') return J.Trip.open(who); if (id === 'hotel') return J.Hotel.open(who); if (id === 'cinema') return J.Cinema.open(who); if (id === 'isle') return J.Scenic.open('cable', who, true); if (['cable', 'flyer', 'boat', 'show'].includes(id)) return J.Scenic.open(id, who); if (id === 'coaster') return want ? J.Fair.open(want, who) : J.Park.open(who); return J.Fair.open(id, who);
  };
  const start = t => { const used = () => keep(null); if (['cable', 'flyer', 'boat', 'show'].includes(t.k)) return J.Scenic.start(t.k, t.who, t.back, t.cost, used); if (t.k === 'coaster') return J.Park.start(t.who, used, t.cost); used(); J.Fair.play(t.k, t.who, t.cost); };
  /** He has paid: somebody leads him to the gate. false = there is no counter near him, so the ride starts at once. */
  D.sold = t => {
    const G = A.G(), at = t.k === 'cable' && t.back ? 'isle' : atOf(t.k), d = find(at); if (!d || !d.g || Math.hypot(d.c[0] - G.p.x, d.c[2] - G.p.z) > 45) return false;
    keep({ ...t, at }); A.hush(); A.resume(); if (t.who) J.Cash.bring(t.who); begin(d, 'gate'); say(WORD[at].go); return true;
  };
  /** The card in front of him (or at the counter when he has a ticket already). */
  function card(d, t) {
    const w = WORD[d.at], near = Math.hypot(d.g[0] - A.G().p.x, d.g[2] - A.G().p.z) < 5; A.stop(); const back = () => { A.hush(); A.resume(); if (!near) begin(d, 'gate'); else if (cur) cur.shown = 1; };
    const p = A.panel('<h2></h2><p class="say"></p><p class="tell"></p>', near ? [[w.b, 'gold', () => { stop(d.at, 120); start(t); }], ['Not yet', '', back]] : [['Take me to the gate', 'gold', back]], back); p.classList.add('cash', 'cine'); p.querySelector('h2').textContent = t.name; const s = near ? HOW2[t.k] || w.how : HAVE; p.querySelector('.say').textContent = s; p.querySelector('.tell').textContent = near ? 'Your ticket is ready.' : ''; if (A.read()) A.say(s, 'guide');
  }
  /* ---------- the one who leads ---------- */
  const say = t => { const e = guide(); if (!t) return; if (A.read()) A.say(t, 'guide'); if (bub) bub.remove(); bub = mk('div', 'dkbub'); bub.append(mk('b', '', e ? J.PEOPLE[e.kind].name : 'Nora'), document.createTextNode(t)); document.querySelector('#game').append(bub); bt = 2.5 + t.length * .06; };
  const guide = () => cur && A.G().ents.find(e => e.post && e.post.desk && e.post.desk.role === 'lead' && e.post.desk.id === cur.d.id && !e.gone);
  function begin(d, step) { cur = { d, step, i: 0, w: step === 'gate' ? [...(d.w || []), d.g] : [...(d.in || []), d.c], shown: 0 }; }
  function stop(at, secs = 600) { if (at) cool[at] = performance.now() + secs * 1000; cur = null; if (chip) chip.hidden = true; if (bub) { bub.remove(); bub = null; } }
  /** He wants to go there (from the list of places, or because a friend asked): he arrives, and the way to the counter is shown. */
  D.arrive = (id, who = '') => { const at = atOf(id), d = find(at); if (!d) return false; wish = { at, k: PARK.includes(id) ? id : '', who }; A.hush(); A.resume(); const t = held(); begin(d, t && t.at === at ? 'gate' : 'buy'); cool[at] = 0; cur.hi = 1; D.lp = null; return true; };
  D.meet = e => {
    const q = e.post.desk, d = list().find(x => x.id === q.id), t = held(), mine = t && t.at === d.at, w = WORD[d.at], me = J.PEOPLE[e.kind]; if (q.role === 'sell') return D.counter(d.at, wish && wish.at === d.at ? wish.k : '', wish && wish.at === d.at ? wish.who : '');
    A.stop(); const go = () => { A.hush(); A.resume(); begin(d, mine ? 'gate' : 'buy'); }, over = () => { A.hush(); A.resume(); }, to = mine ? d.g : d.c, p = A.panel('<h2></h2><p class="say"></p><ol class="dkhow"></ol>', [['Show me the way', 'gold', go], ['Take me there now', '', () => { go(); J.fun.go({ x: to[0], y: to[1], z: to[2], yaw: to[3] || 0 }); D.lp = null; }], ['Bye', '', over]], over);
    p.querySelector('h2').textContent = me.name; p.querySelector('.say').textContent = mine ? HAVE : w.hi; steps(d).forEach((s, i) => { const l = mk('li', mine && i < 1 ? 'ok' : '', s); p.querySelector('.dkhow').append(l); }); if (A.read()) A.say(mine ? HAVE : w.hi, 'guide');
  };
  const steps = d => WORD[d.at].step || ['Buy a ticket at the counter', 'Walk to the gate', WORD[d.at].b];
  /** The ground under a place, near the height y. */
  const floor = (G, x, y, z) => { const s = J.SOLID, X = F(x), Z = F(z), Y = F(y + .3); for (const h of [0, 1, -1, 2, -2, 3, -3]) if (s[G.W.get(X, Y + h - 1, Z)] && !s[G.W.get(X, Y + h, Z)] && !s[G.W.get(X, Y + h + 1, Z)]) return Y + h; return null; };
  /** Moves the one who leads; true = moved here, not by the town. */
  D.move = (G, e, dt) => {
    const q = e.post.desk; if (!q || q.role !== 'lead') return false; const p = G.p, mine = cur && cur.d.id === q.id, face = (x, z) => { let a = (Math.atan2(x - e.x, z - e.z) - e.yaw) % 6.283; if (a > Math.PI) a -= 6.283; if (a < -Math.PI) a += 6.283; e.yaw += a * Math.min(1, dt * 7); }; e.age += dt; e.vx = e.vz = 0;
    if (G.state !== 'play' || !mine) { if (Math.hypot(p.x - e.x, p.z - e.z) < 9) face(p.x, p.z); return true; }
    const t = cur.w[cur.i]; if (!t) { face(p.x, p.z); return true; } const dx = t[0] - e.x, dz = t[2] - e.z, l = Math.hypot(dx, dz), far = Math.hypot(p.x - e.x, p.z - e.z), last = cur.i === cur.w.length - 1; if (l < (last ? 1.5 : .35)) { if (!last) cur.i++; else face(p.x, p.z); return true; } if (far > 7.5) { face(p.x, p.z); return true; }
    const v = Math.min(l, 4 * dt), x = e.x + dx / l * v, z = e.z + dz / l * v, y = floor(G, x, e.y, z); e.x = x; e.z = z; if (y !== null) e.y += (y + .02 - e.y) * Math.min(1, dt * 12); e.vx = dx / l * 4; e.vz = dz / l * 4; face(t[0], t[2]); return true;
  };
  D.tick = (G, dt) => {
    if (bub && (bt -= dt) <= 0) { bub.remove(); bub = null; } const p = G.p; if (!list().length || G.sky || G.train || G.ride || G.lap || G.w.duo && G.toy) { if (cur) stop(cur.d.at, 20); return; }
    /* he was brought somewhere else, or walks to another counter */
    { const L = D.lp, j = L && Math.hypot(L[0] - p.x, L[1] - p.z) > 8; D.lp = [p.x, p.z]; if (cur && j) stop(cur.d.at, 5); } if (cur && cur.step === 'buy' && cur.age > 2) { const o = list().find(d => d.at !== cur.d.at && (cool[d.at] || 0) < performance.now() && Math.hypot(d.u[0] - p.x, d.u[2] - p.z) < 6); if (o && Math.hypot(cur.d.c[0] - p.x, cur.d.c[2] - p.z) > 12) stop(cur.d.at, 60); }
    if (!cur) {
      const now = performance.now(), T = held(); if ((D.t = (D.t || 0) - dt) > 0) return; D.t = .4; const near = d => Math.hypot(d.u[0] - p.x, d.u[2] - p.z); for (const d of list().slice().sort((a, b) => near(a) - near(b))) { if ((cool[d.at] || 0) > now) continue; const u = d.u, r = Math.hypot(u[0] - p.x, u[2] - p.z); if (r > 13 || Math.abs(u[1] - p.y) > 5) continue; const mine = T && T.at === d.at; begin(d, mine ? 'gate' : 'buy'); cur.hi = 1; break; } if (!cur) return;
    }
    cur.age = (cur.age || 0) + dt; const d = cur.d, to = cur.step === 'gate' ? d.g : d.c, r = Math.hypot(to[0] - p.x, to[2] - p.z), up = Math.abs(to[1] - p.y) < 2.2; if (r > 95 || r > cur.far + 22) return stop(d.at, 300); cur.far = Math.min(cur.far === undefined ? 1e9 : cur.far, r);
    if (cur.hi && guide()) { cur.hi = 0; say(cur.step === 'gate' ? HAVE : WORD[d.at].hi); }
    if (cur.step === 'buy' && r < 1.9 && up && !cur.shown && cur.age > 3) { cur.shown = 1; const w = wish && wish.at === d.at ? wish : null; wish = null; stop(d.at, 60); return D.counter(d.at, w ? w.k : '', w ? w.who : ''); }
    if (cur.step === 'gate') { const t = held(); if (!t || t.at !== d.at) return stop(d.at, 120); if (r > 5) cur.shown = 0; if (r < 2.1 && up && !cur.shown) { cur.shown = 1; return card(d, t); } }
    if ((cur.t = (cur.t || 0) - dt) > 0) return; cur.t = .08; if (!chip) { chip = mk('div', 'dkchip'); chip.append(mk('i', '', '⬆'), mk('b'), mk('small')); document.querySelector('#game').append(chip); } chip.hidden = false;
    /* the arrow shows where to walk: first to the next corner of the way */
    const W = cur.w; cur.pi = cur.pi || 0; while (cur.pi < W.length - 1 && (Math.hypot(W[cur.pi][0] - p.x, W[cur.pi][2] - p.z) < 2.6 || Math.hypot(W[cur.pi + 1][0] - p.x, W[cur.pi + 1][2] - p.z) < Math.hypot(W[cur.pi + 1][0] - W[cur.pi][0], W[cur.pi + 1][2] - W[cur.pi][2]) * .9)) cur.pi++; const n = W[cur.pi], a = Math.atan2(-(n[0] - p.x), -(n[2] - p.z)) - p.yaw; chip.firstChild.style.transform = `rotate(${(-a * 57.3).toFixed(0)}deg)`; const s = steps(d), first = cur.step === 'buy'; chip.children[1].textContent = first ? s[0] : `${WORD[d.at].t}: ${s[1].toLowerCase()}`; chip.children[2].textContent = `${Math.max(1, Math.round(r))} m`;
  };
})(window.JM);
