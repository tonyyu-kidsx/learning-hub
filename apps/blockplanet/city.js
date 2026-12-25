'use strict';
/* A living city: cars, taxis and buses on the left side of the road, and trains on the high tracks. They stop for people; nobody can be run over. */
(function (J) {
  const city = J.city = {}, H = J.Town.H, COL = [[.92, .92, .93], [.2, .22, .26], [.72, .74, .77], [.72, .12, .12], [.15, .33, .62], [.93, .74, .12], [.25, .5, .42]];
  let S = null;
  function ring(a, pts) { const g = []; let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1) return; g.push({ x: p[0], z: p[1], u: (q[0] - p[0]) / l, v: (q[1] - p[1]) / l, l, s }); s += l; }); return { len: s, at: (t, d) => { t = (t % s + s) % s; let lo = 0, hi = g.length - 1; while (lo < hi) { const m = lo + hi + 1 >> 1; if (g[m].s <= t) lo = m; else hi = m - 1; } const q = g[lo], r = t - q.s; return [a.X0 + q.x + q.u * r + .5, a.Z0 + q.z + q.v * r + .5, q.u * d, q.v * d]; } }; }
  function begin(a) {
    const L = a.loop.slice(0, -1), i = (x, z) => L.findIndex(p => p[0] === x && p[1] === z), arc = (from, to) => { const o = []; for (let k = from; ; k = (k + 1) % L.length) { o.push(L[k]); if (k === to) return o; } }, mid = [[180, 240], [250, 262], [286, 250], [345, 250], [398, 285]];
    const R = [ring(a, L), ring(a, [...arc(i(400, 322), i(115, 190)), ...mid]), ring(a, [...arc(i(340, 80), i(470, 322)), [400, 322], [398, 285], [385, 240], [385, 140]])]; S = { a, cars: [], trains: [], t: 0 };
    R.forEach((r, n) => { for (const d of [1, -1]) { const m = Math.floor(r.len / (n ? 118 : 104)); for (let k = 0; k < m; k++) { const bus = (k + n) % 6 === 2; S.cars.push({ r, d, s: r.len * k / m + (k * 37 + n * 23) % 40, v: 0, top: bus ? 7 : 8 + (k * 7 + n) % 4, bus, col: COL[(k * 5 + n * 3 + (d > 0 ? 1 : 0)) % COL.length], len: bus ? 4.4 : 2, yaw: null, x: 0, z: 0 }); } } });
    a.lines.forEach(l => { for (const [f, d] of [[.12, 1], [.62, -1]]) S.trains.push({ l, d, s: l.len * f, wait: 0, v: 0 }); });
  }
  city.tick = (G, dt) => {
    const a = G.W.areas.find(a => a.ground && a.loop); if (!a) { S = null; return; } if (!S || S.a !== a) begin(a); const p = G.p, all = [[p.x, p.z]]; if (G.duo && G.duo.peer) all.push([G.duo.peer.x, G.duo.peer.z]); if (G.train && !G.train.bus) all.length = 0; G.ents.forEach(e => { if (e.t === 'mob' && Math.abs(e.x - p.x) < 90 && Math.abs(e.z - p.z) < 90) all.push([e.x, e.z]); });
    S.t -= dt; const look = S.t <= 0; if (look) S.t = .12; const near = S.cars.filter(c => (c.near = Math.abs(c.x - p.x) < 130 && Math.abs(c.z - p.z) < 130));
    for (const c of S.cars) {
      if (look && c.near) { let gap = 60; const ahead = (x, z, w, own) => { const X = x - c.x, Z = z - c.z, f = X * c.u + Z * c.w, side = Math.abs(X * c.w - Z * c.u); if (f > -.2 && f < gap + own && side < w) gap = f - own; }; all.forEach(q => ahead(q[0], q[1], 2.1, c.len + 1.6)); near.forEach(o => { if (o !== c && o.u * c.u + o.w * c.w > .2) ahead(o.x, o.z, 1.6, c.len + o.len + 1.4); }); c.gap = gap; } else if (!c.near) c.gap = 60;
      const want = Math.min(c.top, Math.max(0, (c.gap === undefined ? 60 : c.gap) * 1.1 - .4)); c.v += Math.max(-14 * dt, Math.min(3.5 * dt, want - c.v)); if (c.gap < .3) c.v = 0; c.s += c.v * c.d * dt; const q = c.r.at(c.s, c.d); c.u = q[2]; c.w = q[3]; c.x = q[0] + q[3] * 1.75; c.z = q[1] - q[2] * 1.75; const y = Math.atan2(q[2], q[3]); if (c.yaw === null) c.yaw = y; let k = y - c.yaw; while (k > Math.PI) k -= 2 * Math.PI; while (k < -Math.PI) k += 2 * Math.PI; c.yaw += k * Math.min(1, dt * (c.v + 1) * .8);
    }
    for (const t of S.trains) { if (t.wait > 0) { t.wait -= dt; t.v = 0; continue; } const st = t.l.stops, n = t.d > 0 ? st.find(q => q.s > t.s + .3) : [...st].reverse().find(q => q.s < t.s - .3); if (!n) { t.d = -t.d; t.wait = 6; continue; } const left = Math.abs(n.s - t.s), want = Math.min(15, Math.sqrt(8 * left) + .3); t.v += Math.max(-9 * dt, Math.min(4 * dt, want - t.v)); t.s += t.d * Math.min(left, t.v * dt); if (left < .4) { t.s = n.s; t.wait = 5; } }
  };
  function car(B, c, X, Y, Z, s, l, night) {
    const m = new J.Pose().t(c.x - X, H + 1 - Y, c.z - Z).ry(c.yaw), b = (x0, y0, z0, x1, y1, z1, col, g) => B.box(m, x0, y0, z0, x1, y1, z1, 'white', col, g ? -1 : s, g ? 0 : l), C = c.col, K = [.08, .08, .1], W = [.24, .34, .42];
    if (c.bus) { const E = 4.4; b(-1.25, .45, -E, 1.25, 1.25, E, [.28, .62, .24]); b(-1.22, 1.25, -E + .05, 1.22, 2.35, E - .05, W); for (let z = -E; z <= E; z += 2.2) b(-1.26, 1.25, Math.min(z, E - .25), 1.26, 2.35, Math.min(z, E - .25) + .25, [.24, .54, .2]); b(-1.25, 2.35, -E, 1.25, 2.85, E, [.28, .62, .24]); b(-.7, 2.42, E, .7, 2.74, E + .05, [1, .75, .2], true); for (const x of [-1.27, .97]) for (const z of [-3, 2.2]) b(x, 0, z, x + .3, .85, z + .9, K); }
    else { b(-.88, .32, -2, .88, .92, 2, C); b(-.78, .92, -1.35, .78, 1.42, .75, W); b(-.72, 1.42, -1.15, .72, 1.52, .5, C); for (const z of [-1.4, -.35, .68]) b(-.8, .92, z, .8, 1.44, z + .08, C); if (C === COL[5] || C === COL[4]) b(-.3, 1.52, -.5, .3, 1.7, -.2, [1, .95, .75], night); for (const x of [-.92, .66]) for (const z of [-1.55, .95]) b(x, 0, z, x + .26, .62, z + .62, K); }
    const w = c.bus ? 1 : .62, e = c.bus ? 4.4 : 2, stop = c.v < c.top * .5; for (const x of [-w, w - .3]) { b(x, .55, e, x + .3, .75, e + .04, [1, .97, .82], true); b(x, .55, -e - .04, x + .3, .75, -e, stop ? [1, .15, .1] : [.5, .06, .05], true); }
  }
  city.draw = (B, G, X, Y, Z, li) => {
    if (!S || G.train && !G.train.bus && !G.train.hop.up) return; const night = G.day < .35; for (const c of S.cars) { if (Math.abs(c.x - X) > 88 || Math.abs(c.z - Z) > 88) continue; const [s, l] = li(c.x, H + 2, c.z); car(B, c, X, Y, Z, s, l, night); }
    for (const t of S.trains) { const q = t.l.at(t.s); if (Math.abs(q[0] - X) > 110 || Math.abs(q[1] - Z) > 110 || G.train && !G.train.bus && Math.hypot(q[0] - G.p.x, q[1] - G.p.z) < 34) continue; for (const k of [-1, 0, 1]) { const at = t.s + k * 10.9; if (at < 0 || at > t.l.len) continue; const r = t.l.at(at), [s, l] = li(r[0], H + 11, r[1]); J.trainCar(B, new J.Pose().t(r[0] - X, H + 8 - Y, r[1] - Z).ry(Math.atan2(r[2], r[3])), t.l.col, s, l); } }
  };
  city.state = () => S;
})(window.JM);
