'use strict';
/* The three cubes as data, and a solver that thinks like a beginner's lesson: leaf cube (four turning corners, six leaves), 2x2 and 3x3.
 * A cube is a list of places ("slots") with a colour number each: 0 yellow (top), 1 orange (right), 2 green (front), 3 white (bottom), 4 red (left), 5 blue (back).
 * Every move is a permutation that is worked out from the geometry, so the picture and the solver can never disagree. */
window.CUBE = (() => {
  const N = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]], FACE = ['U', 'R', 'F', 'D', 'L', 'B'], COL = ['yellow', 'orange', 'green', 'white', 'red', 'blue'], PI = Math.PI;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < .01;
  const rot = (v, k, t) => { const c = Math.cos(t), s = Math.sin(t), d = dot(k, v) * (1 - c); return [v[0] * c + (k[1] * v[2] - k[2] * v[1]) * s + k[0] * d, v[1] * c + (k[2] * v[0] - k[0] * v[2]) * s + k[1] * d, v[2] * c + (k[0] * v[1] - k[1] * v[0]) * s + k[2] * d]; };
  const TET = { F: [1, 1, 1], R: [1, -1, -1], L: [-1, -1, 1], B: [-1, 1, -1] };   // the four corners of the leaf cube that turn

  function build(kind) {
    const S = [], M = {}, leaf = kind === 'leaf', n = leaf ? 0 : +kind;
    if (leaf) { N.forEach((v, f) => S.push({ f, n: v, p: v, c: v, leaf: 1 })); Object.entries(TET).forEach(([k, t]) => N.forEach((v, f) => { if (dot(v, t) > 0) S.push({ f, n: v, p: t.map((x, i) => v[i] ? x : x * .8), c: t, at: k }); })); }
    else { const h = (n - 1) / 2; N.forEach((v, f) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const c = f === 0 ? [b - h, h, a - h] : f === 3 ? [b - h, -h, h - a] : f === 1 ? [h, h - a, h - b] : f === 4 ? [-h, h - a, b - h] : f === 2 ? [b - h, h - a, h] : [h - b, h - a, -h]; S.push({ f, n: v, c, p: c.map((x, i) => x + v[i] * .5) }); } }); if (n === 2) N.forEach((v, f) => S.push({ f, n: v, c: v.map(x => x * 9), p: v.map(x => x * 9), ghost: 1 })); }
    const add = (name, k, t, inside) => { const P = new Uint8Array(S.length), mv = []; S.forEach((s, i) => { if (!inside(s)) { P[i] = i; return; } mv.push(i); const q = rot(s.p, k, t), w = rot(s.n, k, t), j = S.findIndex(o => near(o.p, q) && near(o.n, w)); if (j < 0) throw new Error(kind + name); P[j] = i; }); M[name] = { P, k, t, inside, mv }; };
    if (leaf) Object.entries(TET).forEach(([k, t]) => { const a = t.map(x => x / Math.sqrt(3)), ins = s => s.leaf ? dot(s.n, t) > 0 : s.at === k; add(k, a, -2 * PI / 3, ins); add(k + "'", a, 2 * PI / 3, ins); });
    else { FACE.forEach((k, f) => { const ins = s => !s.ghost && dot(s.c, N[f]) > .4; add(k, N[f], -PI / 2, ins); add(k + "'", N[f], PI / 2, ins); add(k + '2', N[f], -PI, ins); }); if (n === 3) [['M', 4], ['E', 3], ['S', 2]].forEach(([k, f]) => { const ins = s => Math.abs(dot(s.c, N[f])) < .1; add(k, N[f], -PI / 2, ins); add(k + "'", N[f], PI / 2, ins); }); [['x', 1], ['y', 0], ['z', 2]].forEach(([k, f]) => { add(k, N[f], -PI / 2, () => true); add(k + "'", N[f], PI / 2, () => true); add(k + '2', N[f], -PI, () => true); }); }
    const solved = Uint8Array.from(S, s => s.f), T = { kind, n, S, M, solved, fresh: () => solved.slice() };
    T.turn = (st, m) => { const P = M[m].P, o = new Uint8Array(st.length); for (let i = 0; i < o.length; i++) o[i] = st[P[i]]; return o; };
    T.run = (st, list) => { for (const m of typeof list === 'string' ? list.split(' ').filter(Boolean) : list) st = T.turn(st, m); return st; };
    T.isDone = st => N.every((_, f) => { const l = S.map((s, i) => s.f === f && !s.ghost ? st[i] : -1).filter(c => c >= 0); return l.every(c => c === l[0]); });
    // the pieces: which slots belong together
    const G = {}; S.forEach((s, i) => { if (!s.ghost && !s.leaf) (G[s.c.join()] = G[s.c.join()] || []).push(i); }); T.pieces = Object.values(G).filter(g => g.length > 1).map(g => ({ s: g, c: S[g[0]].c })); T.corners = T.pieces.filter(p => p.s.length === 3); T.edges = T.pieces.filter(p => p.s.length === 2); return T;
  }
  const P = { leaf: build('leaf'), 2: build('2'), 3: build('3') }, INV = m => m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'", inv = l => (typeof l === 'string' ? l.split(' ') : l).slice().reverse().map(INV), pick = l => l[Math.random() * l.length | 0];
  const Q = k => k === 1 ? '' : k === 2 ? '2' : "'", quarter = (m, k) => (k = ((k % 4) + 4) % 4) ? [m + Q(k)] : [];
  /** Joins neighbours: U U -> U2, y y' -> nothing. */
  const tidy = l => { const o = [], v = m => m.endsWith('2') ? 2 : m.endsWith("'") ? 3 : 1; for (const m of l) { const a = o[o.length - 1]; if (a && a[0] === m[0]) { o.pop(); o.push(...quarter(m[0], v(a) + v(m))); } else o.push(m); } return o; };
  const ALG = { trigger: "R U R' U'", right: "U R U' R' U' F' U F", left: "U' L' U L U F U' F'", cross: "F R U R' U' F'", edges: "R U R' U R U2 R' U", cycle: "U R U' L' U R' U' L", twist: "R' D' R D" };

  /* ---------- the solver for 2x2 and 3x3 ---------- */
  function Work(kind, st) {
    const T = P[kind], W = { T, st: st.slice(), out: [] }, cenSlot = f => kind === '3' || kind === 3 ? T.S.findIndex(s => s.f === f && near(s.c, N[f])) : T.S.findIndex(s => s.ghost && s.f === f), CEN = N.map((_, f) => cenSlot(f)), slot = {}; T.pieces.forEach(p => p.s.forEach(i => { slot[p.s.map(j => FACE[T.S[j].f]).sort().join('') + ':' + FACE[T.S[i].f]] = i; }));
    W.cen = f => W.st[CEN[f]]; W.at = (place, face) => W.st[slot[place.split('').sort().join('') + ':' + face]]; W.CEN = CEN;
    W.do = (moves, note, say) => { const l = typeof moves === 'string' ? moves.split(' ').filter(Boolean) : moves; if (!l.length) return; W.st = T.run(W.st, l); const a = W.out[W.out.length - 1]; if (a && a.note === note && note) a.moves = tidy([...a.moves, ...l]); else W.out.push({ moves: tidy(l), note: note || '', say }); };
    W.find = cols => { const k = cols.slice().sort().join(); const p = T.pieces.find(p => p.s.length === cols.length && p.s.map(i => W.st[i]).sort().join() === k); return p && { p, name: p.s.map(i => FACE[T.S[i].f]).join(''), face: c => FACE[T.S[p.s.find(i => W.st[i] === c)].f] }; };
    W.home = p => p.s.every(i => W.st[i] === W.cen(T.S[i].f)); return W;
  }
  const YAW = ['F', 'R', 'B', 'L'];   // y brings R to the front
  const name = c => COL[c];
  /* daisy: a table of all places of the four white edges, distance to "four petals round the yellow centre" */
  let DZ = null; const FM = FACE.flatMap(f => [f, f + "'", f + '2']);
  function daisy() {
    if (DZ) return DZ; const T = P[3], E = T.edges.flatMap(p => p.s), ix = new Int8Array(T.S.length).fill(-1); E.forEach((s, i) => { ix[s] = i; }); const mv = FM.map(m => { const o = new Uint8Array(24); E.forEach((s, i) => { o[ix[T.M[m].P[s]]] = i; }); return o; });   // where the sticker at i goes
    const up = E.map((s, i) => T.S[s].f === 0 ? i : -1).filter(i => i >= 0), key = a => { const b = a.slice().sort((x, y) => x - y); return (b[0] * 24 + b[1]) * 576 + b[2] * 24 + b[3]; }, D = new Int8Array(24 ** 4).fill(-1); let L = [up]; D[key(up)] = 0; for (let d = 1; L.length; d++) { const X = []; for (const a of L) for (const m of mv) { const b = a.map(i => m[i]), k = key(b); if (D[k] < 0) { D[k] = d; X.push(b); } } L = X; }
    return DZ = { E, mv, key, D };
  }
  function toDaisy(W) { const Z = daisy(), wh = W.cen(3); for (let g = 0; g < 14; g++) { let a = []; Z.E.forEach((s, i) => { if (W.st[s] === wh) a.push(i); }); const d = Z.D[Z.key(a)]; if (d === 0) return; for (let m = 0; m < FM.length; m++) if (Z.D[Z.key(a.map(i => Z.mv[m][i]))] === d - 1) { W.do([FM[m]], 'Bring the white edges up around the yellow centre.'); break; } } }
  const petal = W => ['UF', 'UR', 'UB', 'UL'].every(e => W.at(e, 'U') === W.cen(3));
  const crossOk = W => ['DF', 'DR', 'DB', 'DL'].every(e => W.at(e, 'D') === W.cen(3) && W.at(e, e[1]) === W.cen(FACE.indexOf(e[1])));
  function toCross(W) { for (let g = 0; g < 8 && !crossOk(W); g++) { let best = null; YAW.forEach((f, i) => { if (W.at('U' + f, 'U') !== W.cen(3)) return; const c = W.at('U' + f, f), t = YAW.findIndex(q => W.cen(FACE.indexOf(q)) === c), k = ((i - t) % 4 + 4) % 4, cost = k === 0 ? 0 : k === 2 ? 2 : 1; if (!best || cost < best.cost) best = { k, t, c, cost }; }); if (!best) return; W.do([...quarter('U', best.k), YAW[best.t] + '2'], `The ${name(best.c)} petal: turn the top until it meets the ${name(best.c)} centre, then turn that side twice.`); } }
  const cornerSet = W => [['DFR', 'F', 'R'], ['DRB', 'R', 'B'], ['DBL', 'B', 'L'], ['DLF', 'L', 'F']], layerOk = W => cornerSet(W).every(([p, a, b]) => W.at(p, 'D') === W.cen(3) && W.at(p, a) === W.cen(FACE.indexOf(a)) && W.at(p, b) === W.cen(FACE.indexOf(b)));
  const yaw = (W, k, note) => W.do(quarter('y', k), note);
  function toLayer(W) {
    const wh = W.cen(3), SIDE = ['FR', 'RB', 'BL', 'LF']; for (let g = 0; g < 16 && !layerOk(W); g++) {
      const L = []; SIDE.forEach((s, i) => { const a = W.cen(FACE.indexOf(s[0])), b = W.cen(FACE.indexOf(s[1])), q = W.find([wh, a, b]); if (W.home(q.p)) return; const up = q.name.includes('U'), u = up ? SIDE.findIndex(x => q.name.includes(x[0]) && q.name.includes(x[1])) : -1; L.push({ i, a, b, up, u, cost: (up ? 0 : 5) + (i === 0 ? 0 : i === 2 ? 2 : 1) + (up && u !== i ? 1 : 0) }); }); L.sort((p, q) => p.cost - q.cost); const c = L[0];
      if (!c.up) { const q = W.find([wh, c.a, c.b]), at = SIDE.findIndex(x => q.name.includes(x[0]) && q.name.includes(x[1])); const n9 = 'This corner is stuck at the bottom. Hold it at the front right and do the four moves once to lift it out.'; yaw(W, at, n9); W.do(ALG.trigger, n9); continue; }
      const nm = `white, ${name(c.a)} and ${name(c.b)}`, n1 = `Find the corner with ${nm}. Bring it above its place, at the front right.`; yaw(W, c.i, n1); W.do(quarter('U', ((c.u - c.i) % 4 + 4) % 4), n1); for (let k = 0; k < 6 && !(W.home(W.T.pieces.find(p => p.s.length === 3 && p.s.map(j => FACE[W.T.S[j].f]).sort().join('') === 'DFR'))); k++) W.do(ALG.trigger, 'Repeat the four moves until the corner is right.', 'trigger');
    }
  }
  const midOk = W => ['FR', 'RB', 'BL', 'LF'].every(e => e.split('').every(f => W.at(e, f) === W.cen(FACE.indexOf(f))));
  function toMiddle(W) {
    const ye = W.cen(0); for (let g = 0; g < 14 && !midOk(W); g++) {
      const L = []; YAW.forEach((f, i) => { const s = W.at('U' + f, f), u = W.at('U' + f, 'U'); if (s === ye || u === ye) return; const t = YAW.findIndex(q => W.cen(FACE.indexOf(q)) === s); L.push({ s, u, t, k: ((i - t) % 4 + 4) % 4, cost: (t === 0 ? 0 : 1) + (i === t ? 0 : 1) }); });
      if (!L.length) { const E = ['FR', 'RB', 'BL', 'LF'], i = E.findIndex(e => e.split('').some(f => W.at(e, f) !== W.cen(FACE.indexOf(f)))), n = 'This edge sits in the wrong place. Hold it at the front right and do the right-hand moves once to lift it out.'; yaw(W, i, n); W.do(ALG.right, n, 'right'); continue; }
      L.sort((a, b) => a.cost - b.cost); const c = L[0], n1 = `Find the ${name(c.s)} and ${name(c.u)} edge. Turn the top until its ${name(c.s)} side meets the ${name(c.s)} centre, and hold that side in front.`; yaw(W, c.t, n1); W.do(quarter('U', c.k), n1); const r = W.cen(1) === c.u; W.do(r ? ALG.right : ALG.left, r ? 'The edge belongs on the right.' : 'The edge belongs on the left.', r ? 'right' : 'left');
    }
  }
  const upEdge = W => YAW.map(f => W.at('U' + f, 'U') === W.cen(0)), ycOk = W => upEdge(W).every(Boolean);
  function toYCross(W) { for (let g = 0; g < 4 && !ycOk(W); g++) { const e = upEdge(W), n = e.filter(Boolean).length; if (n >= 2) { if (e[0] && e[2]) W.do('U', 'You see a yellow line. Turn the top until the line lies flat, from left to right.'); else if (!(e[1] && e[3])) { const k = [0, 1, 2, 3].find(k => { const x = upEdge({ ...W, at: undefined, cen: W.cen, ...peek(W, quarter('U', k)) }); return x[2] && x[3]; }); W.do(quarter('U', k), 'You see a yellow corner shape. Turn the top until it points to the back and to the left.'); } } W.do(ALG.cross, n === 0 ? 'Only a yellow dot: do the six moves once.' : 'Now the six moves.', 'cross'); } }
  function peek(W, moves) { const X = Work(W.T.kind, W.T.run(W.st, moves)); return { at: X.at, cen: X.cen, st: X.st, home: X.home }; }
  const sides = W => YAW.map(f => W.at('U' + f, f) === W.cen(FACE.indexOf(f))), yeOk = W => ycOk(W) && sides(W).every(Boolean);
  /** The shortest way with one trick: turn the top, turn the cube, trick; again if needed. */
  function byTrick(W, ok, alg, texts, say, tops) {
    let L = [[]]; for (let d = 0; d < 4; d++) { for (const l of L) for (let k = 0; k < 4; k++) if (ok(peek(W, [...l.flatMap(x => x.m), ...quarter('U', k)]))) { l.forEach(x => { W.do(x.pre, texts[0]); W.do(alg, texts[1], say); }); W.do(quarter('U', k), texts[2]); return true; } const X = []; for (const l of L) for (const u of d === 0 || tops ? [0, 1, 3, 2] : [0]) for (const y of [0, 1, 3, 2]) { const pre = [...quarter('U', u), ...quarter('y', y)]; X.push([...l, { pre, m: [...pre, ...alg.split(' ')] }]); } L = d < 2 ? X : []; if (!L.length) return false; } return false;
  }
  const toYEdges = W => yeOk(W) || byTrick(W, yeOk, ALG.edges, ['Turn the top until two edges match their centres. Hold those two at the back and on the right.', 'Now swap the other two.', 'Turn the top until all four edges match.'], 'edges');
  const inPlace = W => [['UFR'], ['URB'], ['UBL'], ['ULF']].map(([p]) => p.split('').map(f => W.at(p, f)).sort().join() === p.split('').map(f => W.cen(FACE.indexOf(f))).sort().join()), placeOk = W => (W.T ? W.T.n : W.at && 3) && inPlace(W).every(Boolean);
  function toPlace(W) {
    const three = W.T.n === 3, tx = ['Find a corner that is already in its place. Hold it at the front right.', 'These eight moves swap the other three corners.', '']; if (placeOk(W)) return; const test = X => inPlace(X).every(Boolean);
    if (three) { for (let g = 0; g < 3 && !placeOk(W); g++) { const i = inPlace(W).findIndex(Boolean); if (i > 0) yaw(W, i, tx[0]); W.do(ALG.cycle, i < 0 ? 'No corner is in its place yet. Do the eight moves once.' : tx[1], 'cycle'); } return; }
    byTrick(W, test, ALG.cycle, ['Turn the top until one corner is in its place, and hold it at the front right.', tx[1], 'Turn the top: now every corner is in its place.'], 'cycle');
  }
  const doneOk = W => W.T.isDone(W.st);
  function toEnd(W) { for (let g = 0; g < 5 && !doneOk(W); g++) { const C = ['UFR', 'URB', 'UBL', 'ULF'], i = C.findIndex(p => W.at(p, 'U') !== W.cen(0)); if (i < 0) break; W.do(quarter('U', i), 'Turn only the top: bring the next wrong corner to the front right.'); for (let k = 0; k < 3 && W.at('UFR', 'U') !== W.cen(0); k++) W.do(ALG.twist + ' ' + ALG.twist, 'Repeat the four moves until this corner shows yellow on top.', 'twist'); } for (let k = 1; k < 4 && !doneOk(W); k++) if (doneOk({ T: W.T, st: W.T.run(W.st, quarter('U', k)) })) W.do(quarter('U', k), 'Turn the top one last time.'); }
  const STAGE = { 3: [['daisy', 'The daisy', toDaisy, W => petal(W) || crossOk(W)], ['cross', 'White cross', toCross, crossOk], ['layer', 'White corners', toLayer, W => crossOk(W) && layerOk(W)], ['middle', 'Middle layer', toMiddle, W => layerOk(W) && midOk(W)], ['ycross', 'Yellow cross', toYCross, W => midOk(W) && layerOk(W) && ycOk(W)], ['yedges', 'Match the edges', toYEdges, W => midOk(W) && layerOk(W) && yeOk(W)], ['place', 'Corners in place', toPlace, W => midOk(W) && layerOk(W) && yeOk(W) && placeOk(W)], ['twist', 'Twist the corners', toEnd, doneOk]], 2: [['layer', 'First layer', toLayer, layerOk], ['place', 'Corners in place', toPlace, W => layerOk(W) && placeOk(W)], ['twist', 'Twist the corners', toEnd, doneOk]] };
  /** Whole solution, part by part. */
  function solve(kind, st, upto) { if (kind === 'leaf') return solveLeaf(st, upto); const W = Work(kind, st), R9 = []; for (const [id, title, go, ok] of STAGE[kind]) { W.out = []; if (!ok(W)) go(W); if (!ok(W)) throw new Error('stage ' + id); R9.push({ id, title, steps: W.out }); if (id === upto) break; } return { parts: R9, st: W.st }; }
  const stageOk = (kind, id, st) => { if (kind === 'leaf') return leafOk(id, st); return STAGE[kind].find(s => s[0] === id)[3](Work(kind, st)); };

  /* ---------- the leaf cube ---------- */
  const LS = P.leaf, cornerIx = Object.fromEntries('FRLB'.split('').map(k => [k, LS.S.map((s, i) => s.at === k ? i : -1).filter(i => i >= 0)])), cornerFit = (st, k) => cornerIx[k].every(i => st[i] === LS.S[i].f), WORDS = { F: 'front', R: 'right', L: 'left', B: 'back' };
  const leafOk = (id, st) => { const c = 'FRLB'.split('').every(k => cornerFit(st, k)); return id === 'corners' ? c : LS.isDone(st); };
  let LT = null; function leafTable() { if (LT) return LT; const G = [], K = 'FRLB'.split(''); for (const a of K) for (const b of K) if (a !== b) for (const x of [a, a + "'"]) for (const y of [b, b + "'"]) G.push([x, y, INV(x), INV(y)]); const key = s => s.slice(0, 6).join(''), M = new Map([[key(LS.solved), null]]); let L = [LS.solved]; while (L.length) { const X = []; for (const s of L) for (const g of G) { const t = LS.run(s, inv(g)), k = key(t); if (!M.has(k)) { M.set(k, g); X.push(t); } } L = X; } return LT = { M, key }; }
  function solveLeaf(st, upto) { let s = st.slice(); const A = [], B = []; for (const k of 'FRLB') { for (const m of [[], [k], [k + "'"]]) if (cornerFit(LS.run(s, m), k)) { if (m.length) { s = LS.run(s, m); A.push({ moves: m, note: `The ${WORDS[k]} corner: turn it until its three colours match the other corners.` }); } break; } } const parts = [{ id: 'corners', title: 'The four corners', steps: A }]; if (upto === 'corners') return { parts, st: s }; const T = leafTable(); for (let g = 0; g < 8 && !LS.isDone(s); g++) { const m = T.M.get(T.key(s)); if (!m) throw new Error('leaf'); s = LS.run(s, m); B.push({ moves: m, note: `Corner, corner, back, back: the ${WORDS[m[0][0]]} and the ${WORDS[m[1][0]]} corner. Three leaves change places.`, say: 'leaves' }); } parts.push({ id: 'leaves', title: 'The six leaves', steps: B }); return { parts, st: s }; }

  /* ---------- mixing, and reading a real cube ---------- */
  function mix(kind, len) { const T = P[kind], K = kind === 'leaf' ? 'FRLB'.split('') : kind == 2 ? ['U', 'R', 'F'] : FACE, OP = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' }, l = []; len = len || (kind === 'leaf' ? 8 : kind == 2 ? 9 : 20); while (l.length < len) { const k = pick(K), a = l[l.length - 1], b = l[l.length - 2]; if (a && a[0] === k || kind == 3 && a && b && b[0] === k && OP[k] === a[0]) continue; l.push(k + pick(kind === 'leaf' ? ['', "'"] : ['', "'", '2'])); } const st = T.run(T.fresh(), l); return T.isDone(st) ? mix(kind, len) : { moves: l, st }; }
  /** A mixed cube for one part of the lesson: everything before it is done, this part is not. */
  function caseFor(kind, id) { for (let g = 0; g < 60; g++) { const m = mix(kind), L = kind === 'leaf' ? ['corners', 'leaves'] : STAGE[kind].map(s => s[0]), i = L.indexOf(id), st = i ? solve(kind, m.st, L[i - 1]).st : m.st; if (!stageOk(kind, id, st)) return st; } return P[kind].fresh(); }
  /** Colours typed in by hand -> a cube the solver can use, or what is wrong. */
  function read(kind, cols) {
    const T = P[kind], st = Uint8Array.from(T.S, (s, i) => cols[i] == null ? 9 : cols[i]), vis = T.S.map((s, i) => s.ghost ? -1 : i).filter(i => i >= 0); if (vis.some(i => st[i] > 5)) return { err: 'Some squares have no colour yet.' };
    const cnt = Array(6).fill(0); vis.forEach(i => cnt[st[i]]++); const want = vis.length / 6, bad = cnt.findIndex(c => c !== want); if (kind !== 'leaf' && bad >= 0) return { err: `There are ${cnt[bad]} ${COL[bad]} squares. There must be ${want}. Look at every side again.` };
    if (kind === 'leaf') { const L = 'FRLB'.split(''); if (cnt.slice().some(c => c !== 3)) return { err: 'Every colour must be there three times: two corners and one leaf. Look at every side again.' }; for (let a = 0; a < 81; a++) { let s = st, q = a; L.forEach(k => { for (let j = 0; j < q % 3; j++) s = LS.turn(s, k); q = q / 3 | 0; }); const c = N.map((_, f) => LS.S.map((x, i) => !x.leaf && x.f === f ? s[i] : -1).filter(v => v >= 0)); if (c.every(x => x[0] === x[1]) && new Set(c.map(x => x[0])).size === 6) { const map = []; c.forEach((x, f) => { map[x[0]] = f; }); const o = st.map(v => map[v]); if (leafFix(o)) return { st: o, names: map }; } } return { err: 'These colours do not fit together. Look at the corners again, and hold the cube as in the picture.' }; }
    const say = 'One piece has colours that cannot be next to each other. Look at the corners and edges again.';
    if (kind == 2) { const wf = W => cornerSet(W).filter(([p, a, b]) => W.at(p, 'D') === 3 && W.at(p, a) === W.cen(FACE.indexOf(a)) && W.at(p, b) === W.cen(FACE.indexOf(b))).length; let best = null; const gi = T.S.map((s, i) => s.ghost ? i : -1).filter(i => i >= 0); const ids = T.corners.map(p => p.s.map(i => st[i]).sort().join()), ok = new Set(T.corners.map(p => p.s.map(i => T.S[i].f).sort().join())); if (new Set(ids).size !== 8 || ids.some(i => !ok.has(i))) return { err: say }; for (let k = 0; k < 4; k++) { const g = T.run(T.fresh(), quarter('y', k)), s = st.slice(); gi.forEach(i => { s[i] = g[i]; }); const n = wf(Work(2, s)); if (!best || n > best.n) best = { n, s }; } try { solve(2, best.s); return { st: best.s }; } catch (e) { return { err: 'One corner is twisted or two colours are swapped. Look at every corner again.' }; } }
    const ids = T.pieces.map(p => p.s.map(i => st[i]).sort().join()), ok = new Set(T.pieces.map(p => p.s.map(i => T.S[i].f).sort().join())); if (new Set(ids).size !== 20 || ids.some(i => !ok.has(i))) return { err: say }; try { solve(3, st); return { st }; } catch (e) { return { err: 'This cube cannot be solved with these colours. Look for a mistake. If there is none, a piece was put in the wrong way round.' }; }
  }
  const leafFix = s => { try { return LS.isDone(solveLeaf(s).st); } catch (e) { return false; } };
  /** Whole-cube turns that bring yellow to the top and green to the front again (after middle layers were turned). */
  function upright(st) { const T = P[3], c = N.map((_, f) => T.S.findIndex(s => s.f === f && near(s.c, N[f]))), ok = z => c.every((i, f) => z[i] === f); let Q = [[st, []]]; for (let d = 0; d < 4; d++) { const o = []; for (const [z, l] of Q) { if (ok(z)) return l; for (const m of ['y', "y'", 'y2', 'x', "x'", 'x2']) if (!l.length || l[l.length - 1][0] !== m[0]) o.push([T.turn(z, m), [...l, m]]); } Q = o; } return []; }
  return { upright, P, N, FACE, COL, ALG, INV, inv, tidy, solve, stageOk, STAGE, mix, caseFor, read, rot, TET, dot };
})();
