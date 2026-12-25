'use strict';
/* Going by MRT and by bus: choose where to go, get on, listen for the stops, change lines, get off. */
(function (J) {
  J.Transit = function (tools, fn) {
    const { mk, go, sgOf } = fn, A = () => tools(), H = J.Town.H, LEN = 5.2, hex = c => `rgb(${c.map(v => v * 255 | 0)})`, byId = id => J.LINES.find(l => l.id === id), $ = q => document.querySelector(q);
    const chips = (codes, box = mk('span', 'chips')) => { codes.forEach(([t, c]) => { const e = mk('i', '', t); e.style.background = hex(c); box.append(e); }); return box; }, endOf = (l, d) => l.loop ? null : l.stops[d > 0 ? l.stops.length - 1 : 0].name, toward = (l, i, d) => l.loop ? `via ${l.stops[(i + d * 3 + l.stops.length * 3) % l.stops.length].name}` : `to ${endOf(l, d)}`, nextI = (l, i, d) => { const n = l.stops.length; return l.loop ? (i + d + n) % n : i + d < 0 || i + d >= n ? -1 : i + d; };

    /* ---------- where the tracks run ---------- */
    let known = null; function net(a) {
      if (known && known.a === a) return known; known = { a, up: {}, bus: {} }; const EW = byId('EW').stops.map(s => s.name), fill = (id, names) => { const v = a.lines.find(l => l.id === id), m = known.up[id] = new Map(); m.v = v; let p = -1; const S = names.map(n => (v.stops.find(q => q.name === n) || {}).s); S.forEach((s, i) => { if (s === undefined) return; m.set(names[i], s); if (p >= 0) for (let k = p + 1; k < i; k++) m.set(names[k], S[p] + (s - S[p]) * (k - p) / (i - p)); p = i; }); return m; };
      fill('EW', [...EW.slice(EW.indexOf('Bedok')).reverse(), 'Tanah Merah', 'Expo', 'Changi Airport']); known.up.CG = known.up.EW; const ns = byId('NS').stops.map(s => s.name); fill('NS', ns.slice(0, ns.indexOf('Raffles Place') + 1));
      J.BUSES.forEach(b => { const segs = []; let s = 0; for (let i = 1; i < b.via.length; i++) { const [x, z] = b.via[i - 1], [p, q] = b.via[i], l = Math.hypot(p - x, q - z); segs.push({ x, z, u: (p - x) / l, v: (q - z) / l, l, s }); s += l; } const at = s => { const g = segs.find(g => s <= g.s + g.l) || segs[segs.length - 1], t = s - g.s; return [a.X0 + g.x + g.u * t + .5, a.Z0 + g.z + g.v * t + .5, g.u, g.v]; }, on = ([x, z]) => { let m = [1e9, 0]; for (const g of segs) { const t = Math.max(0, Math.min(g.l, (x - g.x) * g.u + (z - g.z) * g.v)), d = Math.hypot(g.x + g.u * t - x, g.z + g.v * t - z); if (d < m[0]) m = [d, g.s + t]; } return m[1]; }; known.bus[b.id] = { at, s: b.s.map(n => on(J.BUSAT[n])) }; }); return known;
    }
    /** One ride between two stops: its length and where it is after the part u (0–1). */
    function hop(G, t, j) {
      const a = sgOf(G), W = net(a); if (t.bus) { const q = W.bus[t.l.id], s0 = q.s[t.i], s1 = q.s[j], len = Math.max(1, Math.abs(s1 - s0)), d = Math.sign(s1 - s0) || 1; return { len, up: true, at: u => { const r = q.at(s0 + (s1 - s0) * u), x = r[2] * d, z = r[3] * d; return [r[0] + z * 1.7, r[1] - x * 1.7, x, z]; } }; }
      const A0 = t.l.stops[t.i].name, B0 = t.l.stops[j].name, m = W.up[t.l.id]; if (m && m.has(A0) && m.has(B0)) { const s0 = m.get(A0), s1 = m.get(B0), d = Math.sign(s1 - s0) || 1; return { len: Math.max(110, Math.abs(s1 - s0)), up: true, at: u => { const r = m.v.at(s0 + (s1 - s0) * u); return [r[0], r[1], r[2] * d, r[3] * d]; } }; }
      const p = a.stops.get(A0), q = a.stops.get(B0), l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return { len: 120, up: false, at: u => [p.x + (q.x - p.x) * u, p.z + (q.z - p.z) * u, (q.x - p.x) / l, (q.z - p.z) / l] };
    }

    /* ---------- the way from one station to another, with as few changes as it can ---------- */
    function route(from, to) {
      const key = (l, i) => l.id + i, D = new Map(), Q = [], add = (c, l, i, d, p) => { const k = key(l, i) + d; if (D.has(k) && D.get(k).c <= c) return; const n = { c, l, i, d, p }; D.set(k, n); Q.push(n); }; J.LINES.forEach(l => l.stops.forEach((s, i) => { if (s.name === from) for (const d of [1, -1]) add(0, l, i, d, null); }));
      while (Q.length) { let b = 0; for (let k = 1; k < Q.length; k++) if (Q[k].c < Q[b].c) b = k; const n = Q.splice(b, 1)[0]; if (D.get(key(n.l, n.i) + n.d) !== n) continue; const name = n.l.stops[n.i].name; if (name === to) { const way = []; for (let q = n; q; q = q.p) way.unshift(q); const legs = []; way.forEach(q => { const g = legs[legs.length - 1]; if (!g || g.l !== q.l || g.d !== q.d) legs.push({ l: q.l, d: q.d, i: q.i, j: q.i, n: 0 }); else { g.j = q.i; g.n++; } }); return legs.filter(g => g.n); }
        const j = nextI(n.l, n.i, n.d); if (j >= 0) add(n.c + 1, n.l, j, n.d, n); J.STN.get(name).lines.forEach(l => { if (l !== n.l) { const i = l.stops.findIndex(s => s.name === name); for (const d of [1, -1]) add(n.c + 4, l, i, d, n); } }); } return [];
    }

    /* ---------- getting on ---------- */
    function board(q) { const G = A().G(), T = G.train = { ...q, u: 0, v: 0, wait: 3.2, fast: false }; G.ride = null; G.lap = null; const j = nxt(T); if (j < 0) { G.train = null; return; } T.hop = hop(G, T, j); const c = T.hop.at(0); G.p.yaw = Math.atan2(-c[2], -c[3]); G.p.pitch = 0; J.snd.play('door'); A().resume(); A().tip(`${T.bus ? `Bus ${T.l.id}` : T.l.name}. Next stop: ${nameAt(T, j)}.`, 4); strip(G, true); }
    const nxt = t => t.bus ? (t.i + t.d < 0 || t.i + t.d >= t.l.s.length ? -1 : t.i + t.d) : nextI(t.l, t.i, t.d), nameAt = (t, i) => t.bus ? t.l.s[i] : t.l.stops[i].name;
    const start = legs => { const g = legs[0]; board({ l: g.l, i: g.i, d: g.d, legs, leg: 0 }); };
    const near = (G, m) => { let b = null; for (const s of m.values()) { const d = Math.hypot(s.x - G.p.x, s.z - G.p.z); if (!b || d < b[0]) b = [d, s]; } return b; };
    /** The list to choose from: at a gate, or anywhere with J. */
    function mrt(name) {
      const a = sgOf(A().G()), p = A().panel('<h2></h2><p class="fromc"></p><label class="where2">Where to? <input type="search" autocomplete="off" placeholder="Type a station name"></label><div class="golist"></div>', [['Bus stops', '', () => bus()], ['Not now', '', A().resume]], A().resume), b = p.querySelector('.golist'), inp = p.querySelector('input'), S = J.STN.get(name); p.classList.add('wide');
      p.querySelector('h2').textContent = `${name} station`; chips(S.codes, p.querySelector('.fromc')); const POP = ['Queenstown', 'Orchard', 'Marina Bay', 'Changi Airport', 'HarbourFront', 'Stadium', 'Chinatown', 'Botanic Gardens', 'Gardens by the Bay', 'Tiong Bahru', 'Woodlands', 'Punggol'];
      const list = () => { b.replaceChildren(); const q = inp.value.trim().toLowerCase(), hit = q ? [...J.STN.values()].filter(s => s.name.toLowerCase().includes(q) || s.codes.some(c => c[0].toLowerCase() === q)).sort((x, y) => x.name.toLowerCase().indexOf(q) - y.name.toLowerCase().indexOf(q)).slice(0, 24) : POP.map(n => J.STN.get(n)); hit.filter(s => s.name !== name).forEach(s => { const e = mk('button', 'b line', s.name); e.append(chips(s.codes)); e.onclick = () => plan(name, s.name); b.append(e); }); if (!b.children.length) b.append(mk('p', '', 'No station with that name.'));
        if (!q) S.lines.forEach(l => { const i = l.stops.findIndex(s => s.name === name); for (const d of [1, -1]) { const j = nextI(l, i, d); if (j < 0) continue; const e = mk('button', 'b line', `${l.name}, ${toward(l, i, d)}`); e.style.borderLeft = `10px solid ${hex(l.col)}`; e.append(mk('small', '', `Next: ${l.stops[j].name}`)); e.onclick = () => board({ l, i, d }); b.append(e); } }); }; inp.oninput = list; list(); return a;
    }
    function plan(from, to) {
      const legs = route(from, to); const p = A().panel('<h2></h2><ol class="legs"></ol>', [['Get on', 'gold', () => start(legs)], ['Another station', '', () => mrt(from)]], () => mrt(from)); p.querySelector('h2').textContent = `${from} to ${to}`; const o = p.querySelector('.legs'); legs.forEach((g, k) => { const e = mk('li'); e.style.borderLeft = `8px solid ${hex(g.l.col)}`; e.append(mk('b', '', `${k ? 'Change to the ' : ''}${g.l.name}`), mk('span', '', `${toward(g.l, g.i, g.d)}: ${g.n} ${g.n === 1 ? 'stop' : 'stops'}, get off at ${g.l.stops[g.j].name}`)); o.append(e); });
    }
    function bus(name) {
      const G = A().G(), a = sgOf(G), p = A().panel('<h2></h2><p></p><div class="golist one"></div>', [['MRT', '', () => mrt(near(G, a.stops)[1].name)], ['Not now', '', A().resume]], A().resume), b = p.querySelector('.golist'); p.classList.add('wide'); p.querySelector('h2').textContent = name ? `Bus stop: ${name}` : 'Take a bus'; p.querySelector('p').textContent = 'Main stops of three real bus services. Choose where you want to get off.';
      J.BUSES.filter(l => !name || l.s.includes(name)).forEach(l => { const from = name || l.s.map(n => a.busstops.get(n)).sort((x, y) => Math.hypot(x.x - G.p.x, x.z - G.p.z) - Math.hypot(y.x - G.p.x, y.z - G.p.z))[0].name, i = l.s.indexOf(from), r = mk('div', 'busrow'), h = mk('b', '', l.id); h.style.background = hex(l.col); r.append(h, mk('span', '', `from ${from}`)); const w = mk('div'); l.s.forEach((n, j) => { if (j === i) return; const e = mk('button', 'b', n); e.onclick = () => board({ bus: true, l, i, d: j > i ? 1 : -1, end: j }); w.append(e); }); r.append(w); b.append(r); });
    }
    function journey() {
      const G = A().G(), a = sgOf(G), t = G.train; if (!a) return A().tip('There are no trains in this world.', 3); if (!t) { const n = near(G, a.stops); A().stop(); return mrt(n[1].name); } if (t.bus) return A().tip('Press Shift at a stop to get off the bus.', 3); if (t.v > .1 || t.wait <= 0) return A().tip('Wait for the next station, then press J to change.', 3); if (t.legs && t.leg < t.legs.length - 1 && t.i === t.legs[t.leg].j) { const g = t.legs[t.leg + 1]; board({ l: g.l, i: g.i, d: g.d, legs: t.legs, leg: t.leg + 1 }); return; } const n = nameAt(t, t.i); A().stop(); G.train = null; go(...((s) => [s.x, s.y, s.z, Math.PI])(a.stops.get(n))); strip(G); mrt(n);
    }

    /* ---------- the ride ---------- */
    const hold = t => t.bus ? t.i === t.end : t.legs && t.i === t.legs[t.leg].j;
    function rail(G, dt) {
      const t = G.train, p = G.p; if (t.fast) dt *= 3; const j = nxt(t);
      if (t.wait > 0) { t.v = 0; if (!hold(t)) t.wait -= dt; if (t.wait <= 0) { if (j < 0) return alight(true); const c0 = t.hop.at(1); t.hop = hop(G, t, j); const c = t.hop.at(0); if (t.u >= 1) turn(p, c0, c); t.u = 0; J.snd.play('door', .7); } }
      else { const left = (1 - t.u) * t.hop.len, want = Math.min(t.bus ? 13 : 19, Math.sqrt(2 * 5 * left) + .3); t.v += Math.max(-9 * dt, Math.min(4.5 * dt, want - t.v)); const c0 = t.hop.at(t.u); t.u = Math.min(1, t.u + t.v * dt / t.hop.len); turn(p, c0, t.hop.at(t.u)); if ((1 - t.u) * t.hop.len < .15) { t.u = 1; t.i = j; t.v = 0; t.wait = 5; J.snd.play('make', .6); arrived(G, t); } }
      const q = t.hop.at(t.u); Object.assign(p, { x: q[0], y: t.bus ? H + 1.62 : t.hop.up ? H + 8.12 : H - 14, z: q[1], vx: 0, vy: 0, vz: 0, ground: true, top: null, wet: false, fly: false, safe: 1 }); G.speed = 0; strip(G);
    }
    const turn = (p, a, b) => { let d = Math.atan2(-b[2], -b[3]) - Math.atan2(-a[2], -a[3]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.yaw += d; };
    function arrived(G, t) {
      const n = nameAt(t, t.i), last = nxt(t) < 0; if (hold(t)) { const g = t.legs && t.legs[t.leg + 1]; return A().tip(g ? `${n}. Press J to change to the ${g.l.name}, ${toward(g.l, g.i, g.d)}.` : `${n}. You are here! Press Shift to get off.`, 9); }
      const o = t.bus ? [] : J.STN.get(n).lines.filter(l => l.name.split(',')[0] !== t.l.name); A().tip(last ? `${n}. The last stop. Everyone off, please.` : `${n}.${o.length ? ` Change here for the ${[...new Set(o.map(l => l.name.split(',')[0]))].join(' and the ')}.` : ''}`, 4.5);
    }
    /** Get off: only while the train or bus stands at a stop. */
    function alight(end) { const G = A().G(), t = G.train; if (!t) return; if (!end && (t.v > .1 || t.wait <= 0)) return A().tip('Please wait for the next stop.', 2); const n = nameAt(t, t.i), a = sgOf(G), s = t.bus ? a.busstops.get(n) : a.stops.get(n); G.train = null; go(s.x + (t.bus ? 1 : 0), s.y, s.z + (t.bus ? 2 : 0), Math.PI); G.save.local(); strip(G); A().tip(`Welcome to ${n}.`, 3); }

    /* ---------- the line at the top: this stop, the next ones, and what to press ---------- */
    let shown = ''; function strip(G, now) {
      const e = $('#line'), t = G.train; $('#game').classList.toggle('riding', !!t); if (!t) { if (!e.hidden) { e.hidden = true; shown = ''; } return; } const at = t.wait > 0, k = [t.l.id, t.i, t.d, at, t.fast, t.leg].join(); if (k === shown && !now) return; shown = k; e.hidden = false; e.style.setProperty('--lc', hex(t.l.col)); e.replaceChildren(); const h = mk('div', 'lh'); h.append(mk('b', '', t.bus ? `Bus ${t.l.id}` : t.l.name), mk('span', '', t.bus ? `to ${t.l.s[t.d > 0 ? t.l.s.length - 1 : 0]}` : toward(t.l, t.i, t.d))); const o = mk('ol'); let i = t.i; for (let n = 0; n < 5 && i >= 0; n++) { const s = nameAt(t, i), q = mk('li', n === 0 ? at ? 'on' : 'past' : n === 1 && !at ? 'on' : ''); q.append(mk('span', '', s)); if (!t.bus) { const c = J.STN.get(s).codes; q.append(chips(c.length > 1 ? c : c.slice(0, 1))); if (c.length > 1) q.classList.add('x'); } o.append(q); i = nxt({ ...t, i }); }
      const b = mk('div', 'lb'), add = (x, f) => { const y = mk('button', '', x); y.onclick = () => { y.blur(); f(); }; b.append(y); }; add('Get off (Shift)', () => alight()); if (!t.bus) add('Change line (J)', journey); add(t.fast ? 'Normal speed (Space)' : 'Faster (Space)', fast); e.append(h, o, b);
    }
    const fast = () => { const t = A().G().train; if (t) { t.fast = !t.fast; strip(A().G(), true); } };

    /* ---------- drawing: carriages, tunnel, platforms, bus ---------- */
    const boards = []; function draw(B, G, X, Y, Z, s, l) {
      boards.length = 0; const t = G.train; if (!t) return; const q = t.hop.at(t.u), yaw = Math.atan2(q[2], q[3]), y0 = G.p.y - .12, P = () => new J.Pose().t(q[0] - X, y0 - Y, q[1] - Z).ry(yaw), C = t.l.col; if (!t.bus && !t.hop.up) { s = -1; l = 0; } if (t.bus) return coach(B, P(), C, s, l, t);
      for (const c of [-1, 0, 1]) { let m; if (t.hop.up) { const r = t.hop.at(Math.max(0, Math.min(1, t.u))), o = c * (LEN * 2 + .5); m = new J.Pose().t(r[0] + r[2] * o - X, y0 - Y, r[1] + r[3] * o - Z).ry(yaw); } else m = P().t(0, 0, c * (LEN * 2 + .5)); car(B, m, C, s, l, c); } if (!t.hop.up) tunnel(B, P(), t, q, yaw, y0, G);
    }
    function car(B, m, C, s, l, c) {
      const w = 1.45, b = (x0, y0, z0, x1, y1, z1, col) => B.box(m, x0, y0, z0, x1, y1, z1, 'white', col, s, l), W = [.9, .91, .93], W2 = [.8, .82, .85], D = [.24, .26, .3]; b(-w, 0, -LEN, w, .1, LEN, D); b(-w, 2.75, -LEN, w, 2.9, LEN, W2); b(-.25, 2.71, -LEN, .25, 2.75, LEN, [1, 1, .94]);
      for (const k of [-w, w - .1]) { b(k, .1, -LEN, k + .1, 1, LEN, W); b(k - .01, .72, -LEN, k + .11, .9, LEN, C); b(k, 2.25, -LEN, k + .1, 2.75, LEN, W); b(k - .01, 2.4, -LEN, k + .11, 2.58, LEN, C); for (let z = -LEN; z <= LEN; z += LEN / 3) b(k, 1, z - .12, k + .1, 2.25, z + .12, W2); }
      for (const k of [-w + .1, w - .55]) for (const z of [-LEN * .62, LEN * .62]) { b(k, .1, z - 1.2, k + .45, .5, z + 1.2, C); b(k < 0 ? k : k + .38, .5, z - 1.2, k < 0 ? k + .07 : k + .45, .95, z + 1.2, C.map(v => v * .8)); } for (const z of [-LEN * .5, 0, LEN * .5]) b(-.03, .1, z - .03, .03, 2.75, z + .03, [.85, .75, .2]);
    }
    J.trainCar = car;
    function tunnel(B, m, t, q, yaw, y0, G) {
      const far = 46, d = t.u * t.hop.len, b = (x0, a0, z0, x1, a1, z1, col) => { z0 = Math.max(-far, z0); z1 = Math.min(far, z1); if (z1 > z0) B.box(m, x0, a0, z0, x1, a1, z1, 'white', col, -1, 0); }, W = [.17, .18, .21], F = [.11, .11, .13], C = t.l.col, PL = 15, st = [[-d, t.wait > 0 && t.u >= 1 ? null : nameAt(t, t.i)], [t.hop.len - d, t.u >= 1 ? nameAt(t, t.i) : nameAt(t, nxt(t))]].filter(e => e[1]);
      b(-2.6, -1, -far, 2.6, -.9, far, F); b(-7.4, 4, -far, 2.6, 4.1, far, F); b(2.5, -1, -far, 2.6, 4, far, W); B.box(m, -7.4, -1, far, 2.6, 4.1, far + .1, 'white', [.03, .03, .04], -1, 0); B.box(m, -7.4, -1, -far - .1, 2.6, 4.1, -far, 'white', [.03, .03, .04], -1, 0); for (const x of [-.8, .7]) b(x, -.9, -far, x + .1, -.8, far, [.4, .4, .43]);
      for (let z = -((d % 9) + 45); z < far; z += 9) { b(2.42, 2.2, z, 2.5, 2.4, z + 1.2, [1, .93, .7]); b(2.46, -1, z + 4, 2.52, 4, z + 4.25, [.12, .13, .15]); }
      let from = -far; const wall = (a, c) => { b(-2.6, -1, a, -2.5, 4, c, W); for (let z = -((d % 9) + 45); z < far; z += 9) if (z > a && z + 1.2 < c) b(-2.5, 2.2, z, -2.42, 2.4, z + 1.2, [1, .93, .7]); };
      for (const [z, n] of st) { if (z - PL > far || z + PL < -far) continue; wall(from, z - PL); from = Math.max(-far, z + PL); b(-7, -.1, z - PL, -1.65, .08, z + PL, [.62, .63, .64]); b(-1.95, .08, z - PL, -1.7, .1, z + PL, [.95, .8, .15]); b(-7.1, 0, z - PL, -7, 4, z + PL, [.86, .87, .86]); b(-7, 3.1, z - PL, -6.95, 3.35, z + PL, C); b(-7, 0, z - PL - .1, -2.5, 4, z - PL, [.55, .56, .58]); b(-7, 0, z + PL, -2.5, 4, z + PL + .1, [.55, .56, .58]); b(-4.7, 3.92, z - PL, -4.2, 4, z + PL, [1, 1, .95]); for (const k of [-10, -3.4, 3.4, 10]) { b(-5.2, .08, z + k - .25, -4.7, 4, z + k + .25, C.map(v => v * .75 + .18)); } b(2.44, 1.2, z - PL, 2.5, 3, z + PL, [.8, .81, .8]);
        for (const k of [-7, 0, 7]) { const lx = -6.9, lz = z + k; if (Math.abs(lz) > far) continue; const c = Math.cos(yaw), e = Math.sin(yaw); boards.push({ n, x: q[0] + lx * c + lz * e, y: y0 + 1.75, z: q[1] - lx * e + lz * c, w: 4, yaw: yaw + Math.PI / 2, lit: 1 }); { const rx = 2.4; boards.push({ n, x: q[0] + rx * c + (lz + 3) * e, y: y0 + 1.6, z: q[1] - rx * e + (lz + 3) * c, w: 3.6, yaw: yaw - Math.PI / 2, lit: 1 }); } } }
      wall(from, far);
    }
    function coach(B, m, C, s, l, t) {
      const w = 1.4, E = 4.6, b = (x0, y0, z0, x1, y1, z1, col) => B.box(m, x0, y0, z0, x1, y1, z1, 'white', col, s, l), G1 = [.28, .62, .24], G2 = [.2, .48, .18], D = [.22, .24, .27]; b(-w, -.1, -E, w, .1, E, D); b(-w, 2.6, -E, w, 2.8, E, G2);
      for (const k of [-w, w - .1]) { b(k, -.1, -E, k + .1, .95, E, G1); b(k, 2.2, -E, k + .1, 2.6, E, G1); for (const z of [-E, -E * .5, 0, E * .5, E - .2]) b(k, .95, z, k + .1, 2.2, z + .2, G2); } for (const z of [-E, E - .1]) { b(-w, -.1, z, w, .85, z + .1, G1); b(-w, 2.3, z, w, 2.6, z + .1, G1); } b(-.5, 2.36, E - .02, .5, 2.56, E + .06, [1, .75, .2]);
      for (const k of [-w + .1, w - .7]) for (const z of [-3.6, -2.2, 1.4]) { b(k, .1, z, k + .6, .5, z + .55, C); b(k, .5, z - .08, k + .6, 1.05, z + .02, C.map(v => v * .8)); } b(.35, .1, E - 1.6, 1.1, .5, E - 1.1, D); b(.5, .85, E - .7, 1.05, .95, E - .35, D); for (const z of [-1, 1.2]) b(-.03, .1, z, .03, 2.6, z + .06, [.9, .75, .15]); for (const k of [-w - .02, w - .2]) for (const z of [-3, 2.6]) b(k, -.62, z, k + .22, -.02, z + .75, [.06, .06, .07]);
    }
    /** Every line, station by station: choose one and see the way there. */
    function lines(box) {
      const G = A().G(), a = sgOf(G), from = near(G, a.stops)[1].name; box.append(mk('p', 'mapk', `You are near ${from}. Choose a station to see the way there.`)); [['EW', 'CG'], ['NS'], ['NE'], ['CC', 'CD'], ['DT'], ['TE']].forEach(ids => { const l0 = byId(ids[0]), d = mk('details', 'mline'), h = mk('summary', '', l0.name); h.style.borderLeft = `12px solid ${hex(l0.col)}`; d.append(h); if (l0.stops.some(s => s.name === from)) d.open = true; ids.forEach(id => { const l = byId(id), o = mk('ol'); o.style.setProperty('--lc', hex(l.col)); if (id !== ids[0]) d.append(mk('b', '', l.name)); l.stops.forEach(s => { const q = mk('li', s.name === from ? 'on' : ''), e = mk('button', '', s.name); const more = J.STN.get(s.name).codes.filter(c => c[0] !== s.code); q.append(mk('i', '', s.code), e); if (more.length) q.append(chips(more)); e.onclick = () => { if (s.name !== from) plan(from, s.name); }; o.append(q); }); d.append(o); }); box.append(d); });
    }
    return { lines, mrt, bus, journey, rail, alight, draw, boards, fast, strip, route };
  };
})(window.JM);
