'use strict';
/* Geometry Dash: the rules of movement, without any drawing. x is counted in blocks; one beat of the music = 4 blocks in every level, so the
 * same jump always lasts the same part of a beat. Fixed steps of 1/24 block (about 240 a second): the same input always gives the same run. */
(function (G) {
  const DS = 1 / 24, V = 2.324, GR = 1.256, SHIP_A = .115, SHIP_V = .72, BALL_G = .95, MINI_V = 1.55, MINI_G = 1.67, ROB_V = 1.5, ROB_G = 1.6, ROB_T = 1.1, UFO_V = 1.35, UFO_G = 1.1, RING = { pink: .72, red: 1.38 };
  function start(L) { return { n: 0, x: 0, y: 0, v: 0, g: 1, mode: 'cube', H: 0, ground: true, buf: false, hold: false, dead: false, won: false, coins: 0, mini: false, mir: false, rh: 0, last: '', i: 0, used: {}, ev: [] }; }
  const clone = s => Object.assign({}, s, { used: Object.assign({}, s.used), ev: [] });
  /** objects are sorted by x0; walk only the ones near the player */
  function near(L, s, f) { const o = L.objs; while (s.i < o.length && o[s.i].x1 < s.x - 2) { if (o[s.i].x1 + 14 < s.x) s.i++; else break; } for (let k = s.i; k < o.length && o[k].x0 < s.x + 1; k++) if (o[k].x1 > s.x - 1 && f(o[k], k) === false) return; }
  function tube(L, x) { const t = L.tubes; for (const z of t) if (x >= z[0].x && x <= z[z.length - 1].x) { let i = 1; while (z[i].x < x) i++; const a = z[i - 1], b = z[i], k = (x - a.x) / (b.x - a.x || 1); return [a.y + (b.y - a.y) * k, a.h + (b.h - a.h) * k]; } return null; }
  function step(L, s, hold) {
    if (s.dead || s.won) return s;
    const press = hold && !s.hold; if (press) s.buf = true; if (!hold) s.buf = false; s.hold = hold;
    s.n++; s.x = s.n * DS; const c = s.mode === 'cube', wave = s.mode === 'wave', rob = s.mode === 'robot', ufo = s.mode === 'ufo';
    if (s.mode === 'ship') { s.v += (hold ? SHIP_A : -SHIP_A) * DS * 1; s.v = Math.max(-SHIP_V, Math.min(SHIP_V, s.v)); }
    else if (wave) s.v = hold ? 1 : -1;
    else if (rob && s.rh > 0 && hold) { s.rh -= DS; s.v = ROB_V; }
    else { s.rh = 0; if (ufo && s.buf) { s.v = UFO_V; s.buf = false; s.ev.push('flap'); } s.v -= (c ? (s.mini ? MINI_G : GR) : rob ? ROB_G : ufo ? UFO_G : BALL_G) * DS * s.g; const m = 3.3; s.v = Math.max(-m, Math.min(m, s.v)); }
    const was = s.ground; s.y += s.v * DS; s.ground = false;
    const land = y => { s.y = y; s.v = 0; s.ground = true; if (!was) s.ev.push('land'); };
    if (s.y <= 0) { if (s.g > 0 || s.mode !== 'cube') land(0); else { s.y = 0; s.v = Math.max(0, s.v); } }
    if (s.H && s.y >= s.H - 1) { if (s.mode === 'cube' && s.g > 0) { s.y = s.H - 1; s.v = Math.min(0, s.v); } else land(s.H - 1); }
    const X = s.x, die = () => { if (!s.dead) { s.dead = true; s.ev.push('dead'); } };
    near(L, s, (o, k) => {
      if (o.t === 'block') {
        if (X + .5 <= o.x0 || X - .5 >= o.x1 || s.y >= o.y1 || s.y + 1 <= o.y0) return;
        if (wave) { if (X + .16 > o.x0 && X - .16 < o.x1 && s.y + .34 < o.y1 && s.y + .66 > o.y0) die(); return; }
        const tol = .34 + Math.abs(s.v) * DS * 2, top = o.y1 - s.y <= tol, bot = s.y + 1 - o.y0 <= tol, ship = s.mode === 'ship' || ufo;
        if (top && (s.g > 0 || ship) && s.v <= .001) land(o.y1);
        else if (bot && (s.g < 0 || ship) && s.v >= -.001) land(o.y0 - 1);
        else if (X + .2 > o.x0 && X - .2 < o.x1 && s.y + .3 < o.y1 && s.y + .7 > o.y0) return die(), false;
      } else if (o.t === 'spike') { const cx = (o.x0 + o.x1) / 2, r = wave ? .16 : s.mini || rob ? .26 : .44, lo = wave ? .34 : .04, hi = wave ? .66 : .96, a = o.up ? o.y0 : o.y1 - o.h, b = o.up ? o.y0 + o.h : o.y1; if (Math.abs(X - cx) < r + .13 && s.y + lo < b && s.y + hi > a) return die(), false; }
      else if (o.t === 'saw') { const b = wave ? .12 : .3, dx = Math.max(0, Math.abs(X - o.cx) - b), dy = Math.max(0, s.y + .5 - b - o.cy, o.cy - s.y - .5 - b); if (dx * dx + dy * dy < o.r * o.r * .64) return die(), false; }
      else if (s.used[k]) return;
      else if (o.t === 'portal') { if (X >= o.x0) { s.used[k] = 1; s.ev.push('portal:' + o.k); if (o.k === 'gup') { s.g = -1; s.ground = false; } else if (o.k === 'gdn') { s.g = 1; s.ground = false; } else if (o.k === 'mini' || o.k === 'big') s.mini = o.k === 'mini'; else if (o.k === 'mir') s.mir = !s.mir; else if (o.k === 'tp') { s.from = s.y; s.y = o.H; s.v = 0; s.ground = false; } else { s.mode = o.k; s.mini = false; s.rh = 0; s.H = o.H || 0; s.g = 1; if (o.k !== 'cube') s.v = Math.max(-.4, Math.min(.4, s.v)); s.buf = false; } } }
      else if (o.t === 'coin') { const cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2; if (Math.abs(X - cx) < .85 && Math.abs(s.y + .5 - cy) < .85) { s.used[k] = 1; s.coins |= 1 << o.n; s.ev.push('coin'); } }
      else if (o.t === 'pad') { if (Math.abs(X - (o.x0 + o.x1) / 2) < .3 && Math.abs(s.y - o.y0) < .6) { s.used[k] = 1; s.last = o.k || ''; if (o.k === 'blue') { s.g = -s.g; s.v = -V * .6 * s.g; } else s.v = V * (o.k === 'pink' ? .95 : 1.36) * s.g; s.ground = false; s.ev.push('pad'); } }
      else if (o.t === 'orb') { if (s.buf && !s.ground && Math.abs(X - (o.x0 + o.x1) / 2) < 1.05 && Math.abs(s.y + .5 - (o.y0 + o.y1) / 2) < 1.05) { s.used[k] = 1; s.buf = false; s.last = o.k || ''; if (o.k === 'blue') { s.g = -s.g; s.v = -V * .3 * s.g; } else s.v = V * (RING[o.k] || .98) * s.g; s.ev.push('orb'); } }
    });
    if (s.dead) return s;
    const T = L.tubes.length && tube(L, X); if (T && Math.abs(s.y + .5 - T[0]) > T[1] - .17) { die(); return s; }
    if (c && s.mode === 'cube' && hold && s.ground) { s.v = (s.mini ? MINI_V : V) * s.g; s.ground = false; s.buf = false; s.ev.push('jump'); }
    if (rob && s.mode === 'robot' && s.buf && s.ground) { s.v = ROB_V; s.rh = ROB_T; s.ground = false; s.buf = false; s.ev.push('jump'); }
    if (s.mode === 'spider' && s.buf && s.ground) { s.from = s.y; s.g = -s.g; s.y = s.g < 0 ? s.H - 1 : 0; s.v = 0; s.buf = false; s.ev.push('zap'); }
    if (s.mode === 'ball' && s.buf && s.ground) { s.g = -s.g; s.buf = false; s.ground = false; s.v = -.25 * s.g; s.ev.push('flip'); }
    if (X >= L.len) { s.won = true; s.ev.push('won'); }
    return s;
  }
  /** The practice robot: plays a level from its own notes (L.taps) and steers rocket and dart along L.path. jit(i) moves a tap, in blocks. */
  function bot(L, jit) {
    let i = 0; const taps = L.taps.map((t, k) => ({ x: t.x + (jit ? jit(k) : 0), w: t.w || .7 }));
    const at = x => { const p = L.path; let k = 0; while (k < p.length && p[k].x < x) k++; if (!k || k === p.length) return null; const a = p[k - 1], b = p[k]; return a.s !== b.s ? null : a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x || 1); };
    return s => {
      if (s.mode === 'ship') { const y = at(s.x + 2.6); return y == null ? s.v < 0 : s.y + .5 + s.v * 2.6 < y; }
      if (s.mode === 'ufo') { if (s.hold) return false; const y = at(s.x + 1); return y == null ? s.y < 2.2 && s.v < 0 : s.y + .5 + s.v * .5 < y - .3; }
      if (s.mode === 'wave') { const y = at(s.x + .12); return y == null ? s.y < 4 : s.y + .5 < y; }
      while (i < taps.length && taps[i].x + taps[i].w < s.x) i++; while (i > 0 && taps[i - 1].x + taps[i - 1].w > s.x) i--;
      return i < taps.length && s.x >= taps[i].x && s.x < taps[i].x + taps[i].w;
    };
  }
  G.BLSim = { DS, start, clone, step, bot, tube };
})(typeof window === 'undefined' ? globalThis : window);
