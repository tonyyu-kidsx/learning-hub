'use strict';
/* The Builder's Wand: mark two corners, then fill, wall in, round off, copy and paste. And undo: the last thing that he built or took away comes back.
   In Creative everything is free; in Survival the blocks come out of the bag. */
(function (J) {
  const B = J.Build = {}, K = J.K, F = Math.floor, R = Math.random, blocks = J.blocks, items = J.items, MAXV = 32768, MAXN = 6000, STEP = 140; let A = {}, a = null, c = null, clip = null, paste = false, work = null, world = null, back = [], fore = [], acc = 0, told = false;
  const mk = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x !== undefined) e.textContent = x; return e; }, same = (p, q) => p && q && p[0] === q[0] && p[1] === q[1] && p[2] === q[2];
  const keepOut = id => { const b = blocks[id]; return !!b && (b.hard < 0 || ['chest', 'furnace', 'lit_furnace', 'portal', 'bedrock'].includes(b.key)); };
  /* ---------- undo ---------- */
  /** Everything that changes while f runs is one step that can be taken back. */
  B.group = (G, f) => { const W = G.W; if (W.log) return f(); W.log = []; try { return f(); } finally { keep(W.log); W.log = null; } };
  const keep = l => { if (!l.length || l.some(q => keepOut(q[3]) || keepOut(q[5]))) return; back.push(l); if (back.length > 60) back.shift(); fore = []; };
  const itemOf = id => { const b = blocks[id]; if (!b || !id || b.liquid) return 0; if (b.hidden) return b.drop ? K[b.drop] : 0; return id; };
  const have = (p, id) => p.inv.reduce((n, s) => n + (s && s.id === id && !s.d ? s.n : 0), 0), take = (p, id, n) => { for (let i = 0; i < p.inv.length && n; i++) { const s = p.inv[i]; if (!s || s.id !== id) continue; const k = Math.min(s.n, n); s.n -= k; n -= k; if (!s.n) p.inv[i] = null; } };
  const refund = (id, n) => { while (n > 0) { const g = { id, n: Math.min(n, items[id].stack) }; n -= g.n; if (!A.give(g)) { A.drop(A.G().p.x, A.G().p.y + 1, A.G().p.z, id, g.n); } } };
  /** What a list of changes [x, y, z, id, meta] needs from the bag: null in Creative. */
  function price(G, list) { if (G.p.free) return null; const n = new Map(); for (const q of list) { const i = itemOf(q[3]); if (!i || blocks[q[3]].shape === 'door' && q[4] & 8 || blocks[q[3]].shape === 'bed' && q[4] & 8) continue; n.set(i, (n.get(i) || 0) + 1); } return n; }
  const missing = (G, need) => need ? [...need].filter(([id, n]) => have(G.p, id) < n).map(([id, n]) => `${n - have(G.p, id)} more ${items[id].name}`) : [];
  function step(dir) {
    const G = A.G(), W = G.W, from = dir < 0 ? back : fore, l = from[from.length - 1]; if (work) return; if (!l) return A.tip(dir < 0 ? 'Nothing to undo.' : 'Nothing to do again.', 2);
    const todo = dir < 0 ? l.filter(q => W.get(q[0], q[1], q[2]) === q[5]).map(q => [q[0], q[1], q[2], q[3], q[4], q[5]]).reverse() : l.filter(q => W.get(q[0], q[1], q[2]) === q[3]).map(q => [q[0], q[1], q[2], q[5], q[6], q[3]]);
    const need = price(G, todo), short = missing(G, need); if (short.length) return A.tip(`You need ${short[0]} to do that.`, 3); from.pop(); (dir < 0 ? fore : back).push(l); if (!todo.length) return A.tip('That place has changed already.', 2);
    if (need) { need.forEach((n, id) => take(G.p, id, n)); const got = price(G, todo.map(q => [q[0], q[1], q[2], q[5], 0])); got.forEach((n, id) => refund(id, n)); A.hud(); }
    run(G, todo, null, dir < 0 ? 'One step back.' : 'Done again.');
  }
  B.undo = () => step(-1); B.redo = () => step(1); B.steps = () => [back.length, fore.length];
  /* ---------- working through a list, a little in every frame: the building grows before his eyes ---------- */
  function run(G, list, log, say) { work = { G, list, i: 0, log, say, t: 0 }; }
  const inWay = (G, x, y, z) => { const hit = e => e.x + .3 > x && e.x - .3 < x + 1 && e.z + .3 > z && e.z - .3 < z + 1 && e.y + (e.h || 1.8) > y && e.y < y + 1; return hit(G.p) || G.ents.some(e => e.t === 'mob' && !e.dead && hit(e)); };
  B.busy = () => !!work; const wait = [];
  /** A gift of blocks: it costs nothing and is not a step that can be taken back. Several wait for each other. */
  B.raise = (G, list, say, then) => { wait.push({ G, list, say, then }); };
  B.tick = (G, dt) => {
    if (world !== G) { world = G; a = c = null; paste = false; work = null; back = []; fore = []; }
    if (!work && wait.length) { const q = wait.shift(); if (q.G === G) { run(G, q.list, null, q.say); work.then = q.then; } }
    if (work) { const W = G.W; let n = 0; W.log = work.log; while (work.i < work.list.length && n < STEP) { const [x, y, z, id, m] = work.list[work.i++]; if (id && blocks[id].solid && inWay(G, x, y, z)) { if (work.pay && itemOf(id)) refund(itemOf(id), 1); continue; } W.set(x, y, z, id, m, true); n++; if (n % 24 === 0) { G.puff(x + .5, y + .5, z + .5, 'white', { col: [1, .9, .55], s: .08, g: 0, life: .4 }); } } W.log = null; work.t -= dt; const last = work.list[Math.min(work.i, work.list.length) - 1]; if (work.t <= 0 && last) { work.t = .09; const b = blocks[last[3]] || blocks[K.stone]; J.snd.block(b.snd || 'stone', .4); }
      if (work.i >= work.list.length) { const w = work; work = null; for (const q of w.list) if (q[0] !== undefined && (q[1] < 1 || (w.list.length < 2500))) W.nudge(q[0], q[1], q[2]); if (w.log) { keep(w.log); J.Homes.hit(); } if (w.say) A.tip(w.say, 3); if (w.then) w.then(); G.save.local(); } }
    if (G.age > 8 && !told && !G.sky && !G.ride && !(J.Bits.asking && J.Bits.asking()) && !J.Park.busy()) { told = true; if (B.news(G)) return; }
    acc -= dt; if (acc < 0) { acc = .22; const s = G.hand(); if (s && items[s.id].key === 'wand' && a) { const e = c || (G.look ? cell(G.look) : a), q = paste && clip && G.look ? spot(G.look) : null, [l, h] = q ? [q, [q[0] + clip.w - 1, q[1] + clip.h - 1, q[2] + clip.d - 1]] : span(a, e); frame(G, l, h, q ? [.5, .9, 1] : [1, .85, .3]); } else if (s && items[s.id].key === 'wand' && paste && clip && G.look) { const q = spot(G.look); frame(G, q, [q[0] + clip.w - 1, q[1] + clip.h - 1, q[2] + clip.d - 1], [.5, .9, 1]); } }
  };
  /** Little lights along the twelve edges of the marked box. */
  function frame(G, l, h, col) { const E = [h[0] + 1 - l[0], h[1] + 1 - l[1], h[2] + 1 - l[2]], len = 4 * (E[0] + E[1] + E[2]), st = Math.max(.5, len / 130); for (let ax = 0; ax < 3; ax++) for (const u of [0, 1]) for (const v of [0, 1]) for (let t = 0; t <= E[ax]; t += st) { const p = [0, 0, 0], o = [0, 1, 2].filter(i => i !== ax); p[ax] = l[ax] + t; p[o[0]] = l[o[0]] + u * E[o[0]]; p[o[1]] = l[o[1]] + v * E[o[1]]; G.puff(p[0], p[1], p[2], 'white', { col, s: .07, g: 0, life: .3, vx: 0, vy: 0, vz: 0 }); } }
  const cell = h => [h.x, h.y, h.z], span = (p, q) => [[0, 1, 2].map(i => Math.min(p[i], q[i])), [0, 1, 2].map(i => Math.max(p[i], q[i]))], spot = h => { const N = J.FN[h.f], x = h.x + N[0], y = h.y + N[1], z = h.z + N[2]; return [x - (clip.w >> 1), y, z - (clip.d >> 1)]; };
  /* ---------- the wand in his hand ---------- */
  B.use = h => {
    const G = A.G(); G.swing = .001; if (work) return A.tip('One moment, I am still building.', 2); if (paste && clip) { if (!h) return A.tip('Look at the place where the copy should stand.', 2); return place(G, spot(h)); }
    if (!h) return a ? menu() : A.tip('Look at a block and press ' + (A.touch() ? 'it' : 'U') + ' to mark the first corner.', 3); const q = cell(h); J.snd.play('click');
    if (!a || c) { a = q; c = null; return A.tip('First corner marked. Now mark the second one: any block, also far away or higher up.', 4); } c = q; menu();
  };
  const SHAPES = [['fill', 'Fill it', 'A solid block'], ['walls', 'Four walls', 'No floor, no roof'], ['room', 'A room', 'Walls, floor and ceiling, empty inside'], ['floor', 'Floor only', 'The lowest layer'], ['roof', 'Pointed roof', 'It gets smaller to the top'], ['tower', 'Round tower', 'A round wall'], ['dome', 'Dome', 'Half a ball'], ['clear', 'Clear it', 'Everything inside goes']];
  /** Which cells of the box w × h × d belong to a shape. */
  B.shape = (k, x, y, z, w, h, d) => {
    const ex = x === 0 || x === w - 1, ez = z === 0 || z === d - 1, u = (x + .5) / w * 2 - 1, v = (z + .5) / d * 2 - 1, t = Math.max(2 / w, 2 / d); switch (k) {
      case 'fill': case 'clear': return true; case 'walls': return ex || ez; case 'room': return ex || ez || y === 0 || y === h - 1; case 'floor': return y === 0;
      case 'roof': { const i = Math.min(x, z, w - 1 - x, d - 1 - z), top = Math.min(h, Math.ceil(Math.min(w, d) / 2)); return y < top && i >= y && (i === y || y === top - 1); }
      case 'tower': { const r = Math.hypot(u, v); return r <= 1 && Math.hypot(Math.abs(u) + 2 / w, v) > 1 || r <= 1 && Math.hypot(u, Math.abs(v) + 2 / d) > 1; }
      case 'dome': { const q = (y + .5) / h, r = Math.hypot(u, v, q), o = Math.max(t, 1 / h); return r <= 1 && (Math.hypot(Math.abs(u) + 2 / w, v, q) > 1 || Math.hypot(u, Math.abs(v) + 2 / d, q) > 1 || Math.hypot(u, v, q + 1 / h) > 1) && o > 0; }
    } return false; };
  const swatch = () => { const G = A.G(), l = []; for (const s of [...G.p.inv.slice(0, 9), ...G.p.off, ...(G.p.free ? [] : G.p.inv.slice(9))]) if (s && blocks[s.id] && blocks[s.id].shape === 'cube' && !blocks[s.id].liquid && !blocks[s.id].falls && !keepOut(s.id) && !l.includes(s.id)) l.push(s.id); return l; };
  let mat = 0;
  function menu() {
    const G = A.G(), [l, h] = span(a, c || a), w = h[0] - l[0] + 1, t = h[1] - l[1] + 1, d = h[2] - l[2] + 1, L = swatch(); if (!L.includes(mat)) mat = L[0] || 0; A.stop(); let P;
    const shut = () => { A.resume(); }, tall = document.createElement('input'); let extra = 0;
    P = A.panel("<h2>Builder's Wand</h2><p class='bw-size'></p><div class='bw'></div>", [['Copy it', '', () => { const n = copy(G, l, h); shut(); A.tip(n ? 'Copied! Look where it should stand and press ' + (A.touch() ? 'there' : 'U') + '. Yellow lights show the place.' : 'There is nothing to copy.', 5); }], ...(clip ? [['Paste my copy', '', () => { paste = true; shut(); A.tip('Look where the copy should stand.', 3); }]] : []), ['Undo', '', () => { shut(); B.undo(); }], ['Do again', '', () => { shut(); B.redo(); }], ['New corners', '', () => { a = c = null; paste = false; shut(); }], ['Close', '', shut]], shut); P.classList.add('wandp'); void tall;
    const box = P.querySelector('.bw'), draw = () => {
      const H = t + extra; P.querySelector('.bw-size').textContent = `${w} long, ${d} wide, ${H} high`; box.replaceChildren(); const up = mk('div', 'bw-up'); up.append(mk('span', '', 'Height')); [['−', -1], ['+', 1], ['+5', 5]].forEach(([s, n]) => { const b = mk('button', '', s); b.onclick = () => { extra = Math.max(1 - t, Math.min(63, extra + n)); draw(); }; up.append(b); }); box.append(up);
      box.append(mk('p', 'bw-h', L.length ? 'Build with' : 'Put building blocks in your bag first. The wand builds with them.')); const m = mk('div', 'bw-mat'); L.forEach(id => { const b = mk('button', id === mat ? 'on' : ''); b.title = items[id].name; b.append(A.icon(id)); b.append(mk('span', '', items[id].name + (G.p.free ? '' : ' × ' + have(G.p, id)))); b.onclick = () => { mat = id; draw(); }; m.append(b); }); box.append(m);
      const s = mk('div', 'bw-shapes'); SHAPES.forEach(([k, n, x]) => { if (k !== 'clear' && !mat || k === 'clear' && !G.p.free) return; const b = mk('button'); b.append(mk('b', '', n), mk('small', '', x)); b.onclick = () => { shut(); make(G, k, l, w, H, d); }; s.append(b); }); box.append(s); }; draw();
  }
  function make(G, k, l, w, h, d) {
    if (w * h * d > MAXV) return A.tip('That is too big for one go. Try a smaller part.', 4); const list = [], id = k === 'clear' ? 0 : mat, W = G.W; let far = false;
    for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { if (!B.shape(k, x, y, z, w, h, d)) continue; const X = l[0] + x, Y = l[1] + y, Z = l[2] + z; if (Y < 1 || Y >= J.CH - 1) continue; if (!W.loaded(X, Z)) { far = true; continue; } const o = W.get(X, Y, Z); if (o === id || keepOut(o)) continue; list.push([X, Y, Z, id, 0]); }
    if (far) return A.tip('Part of it is too far away. Come closer.', 3); if (k === 'clear') list.reverse(); go(G, list, k === 'clear' ? 'Cleared. Press Backspace to take it back.' : 'Built! Press Backspace to take it back.');
  }
  function go(G, list, say) {
    if (!list.length) return A.tip('It is already like that.', 2); if (list.length > MAXN) return A.tip(`That needs ${list.length} blocks. The wand can do ${MAXN} in one go.`, 4); const need = price(G, list), short = missing(G, need); if (short.length) return A.tip(`You need ${short.slice(0, 2).join(' and ')}.`, 4);
    if (need) { need.forEach((n, id) => take(G.p, id, n)); const got = price(G, list.map(q => [q[0], q[1], q[2], G.W.get(q[0], q[1], q[2]), 0])); got.forEach((n, id) => { if (blocks[id] && !/_ore$/.test(blocks[id].key)) refund(id, n); }); A.hud(); }
    J.Trail.n('put'); run(G, list, [], A.touch() ? say.replace('Press Backspace', 'Use Undo in the wand') : say); if (need) work.pay = true;
  }
  /* ---------- copy, turn, paste ---------- */
  function copy(G, l, h) { const w = h[0] - l[0] + 1, t = h[1] - l[1] + 1, d = h[2] - l[2] + 1, W = G.W, q = []; if (w * t * d > MAXV) return 0; for (let y = 0; y < t; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const id = W.get(l[0] + x, l[1] + y, l[2] + z); if (id && !keepOut(id) && !blocks[id].liquid) q.push([x, y, z, id, W.meta(l[0] + x, l[1] + y, l[2] + z)]); } if (!q.length) return 0; clip = { w, h: t, d, q }; paste = true; a = c = null; return q.length; }
  /** A quarter turn: places turn, and so do stairs, doors, beds, torches and furniture. */
  B.spinMeta = (id, m) => { const b = blocks[id]; switch (b.shape) { case 'torch': case 'switch': return m & 7 ? m & 8 | ((m & 7) - 1 + 1 & 3) + 1 : m; case 'stairs': case 'ladder': case 'door': case 'bed': case 'trapdoor': return m & 28 | (m + 1 & 3); case 'portal': return m ^ 1; case 'lantern': return m > 1 ? (m - 2 + 1 & 3) + 2 : m; default: return b.axis ? m && 3 - m : b.face ? m & 12 | (m + 1 & 3) : m; } };
  B.turn = () => { if (!clip) return false; clip = { w: clip.d, h: clip.h, d: clip.w, q: clip.q.map(([x, y, z, id, m]) => [clip.d - 1 - z, y, x, id, B.spinMeta(id, m)]) }; return true; };
  function place(G, s) { const flat = q => blocks[q[3]].shape === 'cube' ? 0 : 1, list = clip.q.map(([x, y, z, id, m]) => [s[0] + x, s[1] + y, s[2] + z, id, m]).filter(q => q[1] > 0 && q[1] < J.CH - 1 && G.W.loaded(q[0], q[2]) && !keepOut(G.W.get(q[0], q[1], q[2])) && !(G.W.get(q[0], q[1], q[2]) === q[3] && G.W.meta(q[0], q[1], q[2]) === q[4])); list.sort((p, q) => flat(p) - flat(q) || p[1] - q[1]); go(G, list, 'There it stands! Press Backspace to take it back.'); }
  /** Keys: Backspace = undo. With a copy in the wand: R turns it, X puts it away. */
  B.key = (c0, e) => { const G = A.G(); if (!G || G.state !== 'play' || G.bag) return false; if (c0 === 'Backspace') { e.shiftKey ? B.redo() : B.undo(); return true; } const s = G.hand(); if (!s || items[s.id].key !== 'wand') return false; if (paste && clip && c0 === 'KeyR') { B.turn(); J.snd.play('click'); A.tip('Turned.', 1); return true; } if ((paste || a) && c0 === 'KeyX') { paste = false; a = c = null; A.tip('The wand is free again.', 2); return true; } return false; };
  B.hint = () => paste && clip ? A.touch() ? 'Tap where the copy should stand' : 'U: put the copy here · R: turn it · X: stop' : a && !c ? 'Mark the second corner' : 'Mark the first corner';
  B.on = t => { A = t; }; B._ = { copy, place, make, setMat: i => { mat = i; }, get clip() { return clip; }, corners: (p, q) => { a = p; c = q; }, menu };
  /** One time: show him what is new, and give him the wand. */
  B.news = G => { const k = KX.key('bp-news-build'); if (KX.ls.get(k, 0)) return false; KX.ls.set(k, 1); A.stop(); const got = ['wand', 'pup_whistle', 'pony_bell'].map(q => G.p.inv.some(s => s && items[s.id].key === q) || A.give({ id: K[q], n: 1 })).every(Boolean); A.hud(); A.panel("<h2>New: tools, pets and a sky house</h2><ul class='how'><li><b>Builder's Wand</b>: mark two corners, then fill it, make walls, a room, a round tower, a dome or a roof in one go</li><li><b>Copy and paste</b>: build one window or one house, then copy it as often as you like</li><li><kbd>Backspace</kbd> takes back the last thing that you did</li><li><b>Levers, buttons and lamps</b>: join them with redstone and switch on your lights and doors</li><li>New colours, carpets, glass panes, roofs and pictures</li><li><b>A puppy and a pony</b>: call them with the whistle and the bell. You can ride the pony everywhere</li><li><b>A house in the sky</b> with a room for everybody: Adventures, Sky house</li></ul>" + (got ? '<p>The wand, the whistle and the bell are in your bag (E).</p>' : '<p>Your bag is full. Make some room: you can make the wand, the whistle and the bell yourself (E).</p>'), [['Let me try!', 'gold', () => A.resume()]], () => A.resume()); return true; };
})(window.JM);
