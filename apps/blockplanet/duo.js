'use strict';
/* One world for the two brothers. Every change travels at once over a live channel; the server keeps the world.
 * Each child has their own bag, place and best times. Creatures and things lying on the ground belong to each screen. */
(function (J) {
  const F = Math.floor, at = (x, y, z) => y << 8 | (z & 15) << 4 | x & 15, U = () => KX.session().kid.username;
  const MATE = J.JAC ? 'Joshua' : 'Jacob', LOOK = J.PEOPLE[J.JAC ? 'joshua' : 'jacob'];
  const D = J.Duo = { mate: MATE, kind: J.JAC ? 'joshua' : 'jacob' };
  /** Every world for two has its own key: "adv-…" or "build-…". r = one line of the server's list. */
  D.world = r => ({ id: 'duo-' + r.key, key: r.key, name: r.name || `World with ${MATE}`, mode: r.key.split('-')[0], duo: true, seed: 0, by: r.by, del: r.del || null, kept: r.kept || null, made: Number(r.made) || 0, t: Number(r.t) || 0, day: 1 + F((Number(r.time) || 0) / 1200) });
  D.list = async () => (await KX.duo.list()).map(D.world);
  D.make = async (mode, name) => { const key = mode + '-' + Date.now().toString(36), now = Date.now(); await KX.duo.make(key, Math.random() * 1e9 | 0, name); return D.world({ key, name, by: U(), made: now, t: now }); };
  /** Everything the server has of this world, in the shape game.js opens. */
  D.open = async w => {
    const r = await KX.duo.open(w.key, Math.random() * 1e9 | 0), o = { head: r.head || null, edits: new Map(), be: {}, regs: {}, sent: {}, room: r.meta.room, base: r.meta.base || null }; w.seed = Number(r.meta.seed);
    for (const n in r.regs) { const q = r.regs[n]; for (const k in q.c) { const [x, z] = k.split(',').map(Number); o.edits.set(J.ckey(x, z), J.dec(q.c[k])); } Object.assign(o.be, q.be || {}); }
    if (r.time) o.time = r.time.t; return o;
  };
  /** Join the live channel with a running game. A = what game.js lends: tip, hear(kind, x, y, z), look(). */
  D.join = (G, room, A) => {
    const W = G.W, set = W.set, log = new Map(), seen = new Map(), me = U(); let applying = false, out = [], sendT = 0, slow = 0, last = '', beT = 0, lastTime = G.time, off = false; const known = {}; for (const k in G.be) known[k] = JSON.stringify(G.be[k]);
    const d = G.duo = { peer: null, get lead() { return !d.peer || d.peer.st !== 'play' || me < d.peer.u; } };
    W.set = (x, y, z, id, meta, quiet) => { const ok = set(x, y, z, id, meta, quiet); if (ok && !applying) { const k = x + ',' + y + ',' + z, e = [x, y, z, id, meta || 0, Date.now()]; log.set(k, e); seen.set(k, e[5]); out.push(e); } return ok; };
    const apply = list => { if (!Array.isArray(list)) return; applying = true; try { for (const e of list.slice(0, 20000)) { const [x, y, z, id, m, t] = e; if (![x, y, z, id, m, t].every(Number.isInteger) || y < 1 || y >= J.CH || id && !J.blocks[id]) continue; const k = x + ',' + y + ',' + z; if (seen.get(k) >= t) continue; seen.set(k, t); if (W.loaded(x, z)) set(x, y, z, id, m, true); else { const c = J.ckey(x >> 4, z >> 4); let q = W.edits.get(c); if (!q) W.edits.set(c, q = new Map()); q.set(at(x, y, z), id | m << 8); } } } finally { applying = false; } };
    const box = o => { for (const k in o) { if (!/^-?\d+,\d+,-?\d+$/.test(k)) continue; known[k] = JSON.stringify(o[k]); if (!o[k]) delete G.be[k]; else if (G.be[k]) Object.assign(G.be[k], o[k]); else G.be[k] = o[k]; } A.look(); };
    const ch = KX.channel('duo-' + room, m => {
      if (off || !m || m.u === me) return; const p = d.peer;
      if (m.k === 'hi') { ch.send({ k: 'log', u: me, e: [...log.values()].slice(-4000), be: G.be, t: G.time }); say(); ch.send({ k: 'c', u: me, m: J.Chat.list(), old: 1 }); if (!p) A.tip(`${MATE} came into the world!`, 5); }
      if (m.k === 'c') { J.Chat.hear(m); return; }
      if (m.k === 'bye') { d.peer = null; A.tip(`${MATE} has left the world.`, 4); return; }
      if (m.k === 'h') { if (p && Number.isFinite(m.d) && m.d > 0 && Number.isFinite(m.x) && Number.isFinite(m.z)) A.struck(Math.min(m.d, 40), m.x, m.z, m.by === 'natalie'); return; }
      if (m.k === 'w') { if (p) A.won(); return; }
      if (m.k === 'f') { if (p) J.Diner.hear(m); return; }
      if (m.k === 'e') apply(m.e); if (m.k === 'log') { apply(m.e); box(m.be || {}); } if (m.k === 'be') box(m.be || {}); if (m.t > G.time + 1) lastTime = G.time = m.t;
      if (m.k === 'p' && [m.x, m.y, m.z, m.a, m.b].every(Number.isFinite)) { const q = d.peer || (d.peer = { u: m.u, x: m.x, y: m.y, z: m.z, yaw: m.a, walk: 0, vx: 0, vz: 0, age: 0, hurt: 0 }); q.to = [m.x, m.y, m.z, m.a]; q.pitch = m.b; q.id = J.items[m.i] ? m.i : 0; q.ride = m.r; q.hd = Number.isFinite(m.c) ? m.c : 0; q.st = m.s; q.hp = Number.isFinite(m.h) ? m.h : 20; q.seen = performance.now(); if (!p) A.tip(`${MATE} is here too!`, 4); }
    });
    J.Chat.enter(G.w); ch.onopen = () => { ch.send({ k: 'hi', u: me }); ch.send({ k: 'c', u: me, m: J.Chat.list(), old: 1 }); };
    const say = () => { const p = G.p, h = p.inv[p.sel]; ch.send({ k: 'p', u: me, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), a: +p.yaw.toFixed(2), b: +p.pitch.toFixed(2), i: h ? h.id : 0, h: Math.ceil(p.hp), c: G.cart ? +(G.cart.hd || 0).toFixed(2) : 0, r: G.train ? 'train' : G.cart ? 'cart' : G.sky ? J.JAC ? 'prop:' + G.sky.who : 'dragon' : G.ride || '', s: G.state === 'dead' ? 'dead' : G.state }); };
    /** Runs on a clock of its own, so a paused game still shows what the brother builds. */
    const beat = setInterval(() => {
      if (off) return; if (out.length) { for (let i = 0; i < out.length; i += 1500) ch.send({ k: 'e', u: me, e: out.slice(i, i + 1500) }); out = []; }
      const p = G.p, now = [p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1), p.yaw.toFixed(1), p.sel, G.state, G.sky ? 1 : G.ride, Math.ceil(p.hp)].join(); if (now !== last || ++slow > 12) { last = now; slow = 0; say(); }
      if (Math.abs(G.time - lastTime) > 6 || ++sendT > 60) { sendT = 0; ch.send({ k: 't', u: me, t: Math.round(G.time) }); } lastTime = G.time;
      if (++beT > 4) { beT = 0; const o = {}; let n = 0; for (const k in G.be) { const s = JSON.stringify(G.be[k]); if (known[k] !== s && (G.be[k].t !== 'k' || d.lead || G.bag && G.bag.be === G.be[k])) { known[k] = s; o[k] = G.be[k]; n++; } } for (const k in known) if (!(k in G.be) && known[k]) { known[k] = ''; o[k] = null; n++; } if (n) ch.send({ k: 'be', u: me, be: o }); }
      if (d.peer && performance.now() - d.peer.seen > 9000) { d.peer = null; A.tip(`${MATE} is not here now.`, 3); }
    }, 125);
    d.tick = dt => { const q = d.peer; if (!q || !q.to) return; const [x, y, z, a] = q.to, k = Math.min(1, dt * 11), ox = q.x, oz = q.z; if (Math.hypot(x - q.x, y - q.y, z - q.z) > 14) { q.x = x; q.y = y; q.z = z; } q.x += (x - q.x) * k; q.y += (y - q.y) * k; q.z += (z - q.z) * k; q.yaw += Math.atan2(Math.sin(a - q.yaw), Math.cos(a - q.yaw)) * k; q.vx = (q.x - ox) / dt; q.vz = (q.z - oz) / dt; if (!q.ride) q.walk += Math.hypot(q.x - ox, q.z - oz) * 5; q.age += dt; q.hurt = Math.max(0, q.hurt - dt); };
    /** Hit the brother. His own screen counts it, with his armour and shield. */
    d.hit = (n, x, z, by) => { if (!d.peer) return; d.peer.hurt = .4; ch.send({ k: 'h', u: me, d: +n.toFixed(1), x: +x.toFixed(2), z: +z.toFixed(2), by }); };
    d.won = () => ch.send({ k: 'w', u: me });
    d.chat = o => ch.send(Object.assign({ k: 'c', u: me }, o));
    d.send = o => ch.send(Object.assign({ k: 'f', u: me }, o));
    d.draw = (B, X, Y, Z, s, l) => { const q = d.peer; if (!q || Math.hypot(q.x - X, q.z - Z) > 90) return; const up = q.ride === 'bike' ? .34 : q.ride === 'skates' ? .1 : q.ride === 'dragon' ? .58 : q.ride === 'pony' ? .7 : q.ride === 'cart' ? -.24 : 0; if (q.ride === 'pony') J.drawMob(B, { kind: 'pony', x: q.x, y: q.y, z: q.z, yaw: q.yaw + Math.PI, walk: q.walk * .5, vx: q.vx, vz: q.vz, hurt: 0, ground: true, age: q.age }, X, Y, Z, s, l, q.age); if (q.ride === 'cart') J.Gear.drawCart(B, q.x - X, q.y - .12 - Y, q.z - Z, q.hd || 0, 0, s, l); if (q.ride === 'dragon') J.Fly.peer(B, q, X, Y, Z, s, l); if (/^prop:/.test(q.ride)) J.Fly.pair(B, q, X, Y, Z, s, l); const ox = q.ride === 'dragon' ? [Math.cos(q.yaw) * -.34, Math.sin(q.yaw) * .34] : [0, 0]; J.drawMob(B, { looks: LOOK, sit: q.ride === 'dragon' || q.ride === 'cart', x: q.x + ox[0], y: q.y + up, z: q.z + ox[1], yaw: q.yaw + Math.PI, walk: q.walk, vx: q.ride ? 0 : q.vx, vz: q.ride ? 0 : q.vz, hurt: q.hurt, age: q.age }, X, Y, Z, s, l, q.age); const m = () => new J.Pose().t(q.x - X, q.y - Y, q.z - Z).ry(q.yaw + Math.PI); if (q.ride === 'bike') J.drawItem(B, m().t(0, .5, 0).ry(1.57).s(1.5), J.K.bike, s, l); else if (q.id && !/^(dragon|prop:)/.test(q.ride)) J.drawItem(B, m().t(-.36, .78 + up, .32).ry(1.57).s(J.flatTex(q.id) ? .55 : .3), q.id, s, l); };
    d.close = () => { off = true; J.Chat.leave(); clearInterval(beat); W.set = set; if (out.length) ch.send({ k: 'e', u: me, e: out }); ch.send({ k: 'bye', u: me }); setTimeout(() => ch.close(), 500); };
    addEventListener('pagehide', () => { if (!off) d.close(); }, { once: true });
    return d;
  };
  /** The saver: same shape as J.Save.run, but into the shared world. Only places this child changed are sent. */
  D.saver = G => {
    const dirty = new Set(), mode = G.w.key; let busy = false, timer = 0, fails = 0;
    const pack = n => { const [rx, rz] = n.split('_').map(Number), c = {}, be = {}; for (let z = rz * 4; z < rz * 4 + 4; z++) for (let x = rx * 4; x < rx * 4 + 4; x++) { const e = G.W.edits.get(J.ckey(x, z)); if (e && e.size) c[x + ',' + z] = J.enc(e); } for (const k in G.be) { const [x, , z] = k.split(',').map(Number); if (J.reg(x >> 4, z >> 4) === n) be[k] = G.be[k]; } return { t: Date.now(), c, be }; };
    return { touch: (x, z) => dirty.add(J.reg(x, z)), get waiting() { return dirty.size > 0; }, local: async () => {},
      async push() { if (busy) return; busy = true; J.Save.status('Saving…'); const list = [...dirty]; try { for (const n of list) { dirty.delete(n); try { await KX.duo.save(mode, 'r' + n, pack(n)); } catch (e) { dirty.add(n); throw e; } } await KX.duo.save(mode, 'head', G.head()); await KX.duo.save(mode, 'time', { t: Math.round(G.time) }); fails = 0; J.Save.status('✓ Saved'); } catch (e) { fails++; J.Save.status('Waiting for internet to save'); } finally { busy = false; } },
      tick(dt) { timer += dt; if (timer > 12 * Math.min(4, 1 + fails)) { timer = 0; this.push(); } } };
  };
})(window.JM);
