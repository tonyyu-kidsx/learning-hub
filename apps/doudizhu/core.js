'use strict';
/* 斗地主: the rules, the computer players, the coach's judgement, the end-game puzzles and the table itself. No page in here: it also runs in a worker.
   A card is 0–53: rank = card / 4 (0 = 3 … 7 = 10, 8 = J, 11 = A, 12 = 2), 52 = small joker, 53 = big joker. */
(self => {
  const F = Math.floor, rk = c => c < 52 ? c >> 2 : c - 39, NAME = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2', '小王', '大王'], sort = l => l.slice().sort((a, b) => b - a);
  const count = l => { const c = Array(15).fill(0); for (const x of l) c[rk(x)]++; return c; }, size = c => c.reduce((a, b) => a + b, 0);
  const TYPE = { 1: '单张', 2: '对子', 3: '三张', 31: '三带一', 32: '三带二', s: '顺子', ss: '连对', p: '飞机', p1: '飞机带单', p2: '飞机带对', 41: '四带二', 42: '四带两对', b: '炸弹', j: '王炸' };

  /** What kind of play is this? { t, r (rank that counts), k (how many in a row), n (cards) } or null. */
  function kind(cards) {
    const n = cards.length; if (!n) return null; const c = count(cards), R = [], by = [[], [], [], [], []]; c.forEach((v, r) => { if (v) { R.push(r); by[v].push(r); } }); const run = l => l.length && l[l.length - 1] < 12 && l[l.length - 1] - l[0] === l.length - 1;
    if (n === 1) return { t: 1, r: R[0], k: 1, n }; if (n === 2) return R.length === 1 ? { t: 2, r: R[0], k: 1, n } : R[0] === 13 ? { t: 'j', r: 14, k: 1, n } : null;
    if (n === 3 && R.length === 1) return { t: 3, r: R[0], k: 1, n }; if (n === 4 && R.length === 1) return { t: 'b', r: R[0], k: 1, n }; if (n === 4 && by[3].length === 1) return { t: 31, r: by[3][0], k: 1, n }; if (n === 5 && by[3].length === 1 && by[2].length === 1) return { t: 32, r: by[3][0], k: 1, n };
    if (n >= 5 && R.length === n && run(R)) return { t: 's', r: R[0], k: n, n }; if (n >= 6 && n % 2 === 0 && by[2].length === n / 2 && run(by[2])) return { t: 'ss', r: R[0], k: n / 2, n };
    const tri = c.map((v, r) => v >= 3 && r < 12 ? r : -1).filter(r => r >= 0), best = (k, ok) => { for (let i = tri.length - 1; i >= k - 1; i--) { const l = tri.slice(i - k + 1, i + 1); if (l.length === k && run(l) && ok(l)) return l[0]; } return -1; };
    if (n >= 6 && n % 3 === 0 && by[3].length === n / 3 && run(by[3])) return { t: 'p', r: by[3][0], k: n / 3, n };
    if (n >= 8 && n % 4 === 0) { const r = best(n / 4, () => true); if (r >= 0) return { t: 'p1', r, k: n / 4, n }; }
    if (n >= 10 && n % 5 === 0) { const r = best(n / 5, l => c.every((v, q) => (v - (l.includes(q) ? 3 : 0)) % 2 === 0)); if (r >= 0) return { t: 'p2', r, k: n / 5, n }; }
    if (by[4].length) { const r = by[4][by[4].length - 1]; if (n === 6) return { t: 41, r, k: 1, n }; if (n === 8 && c.every(v => v % 2 === 0)) return { t: 42, r, k: 1, n }; } return null;
  }
  const beats = (a, b) => !!a && (!b || (a.t === 'j' ? true : b.t === 'j' ? false : a.t === 'b' ? b.t !== 'b' || a.r > b.r : a.t === b.t && a.k === b.k && a.n === b.n && a.r > b.r));

  /* ---------- how a hand falls into plays: the fewest turns, the weak cards first ---------- */
  const cost = (t, r) => t === 'b' ? -.55 : t === 'j' ? -.9 : t === 1 ? (r === 14 ? -.25 : r === 13 ? -.05 : r === 12 ? .25 : r === 11 ? .75 : 1.12 - r * .015) : t === 2 ? (r === 12 ? .1 : r === 11 ? .6 : 1.08 - r * .015) : t === 3 ? (r >= 11 ? .45 : .98 - r * .012) : .92 - r * .012;
  const memo = new Map();
  /** { v: value (lower is better), g: groups [{ t, r, k }] } */
  function split(c) {
    const key = c.join(''); let m = memo.get(key); if (m) return m; if (memo.size > 60000) memo.clear(); let nodes = 0, best = null; const base = (c, g) => { const G = g.slice(); let v = 0, tri = 0, low = 0; const joker = c[13] && c[14]; for (let r = 0; r < 15; r++) { const n = c[r]; if (!n || joker && r > 12) continue; const t = n === 4 ? 'b' : n; G.push({ t, r, k: 1 }); if (n < 3 && r < 11) low++; if (n === 3) tri++; } if (joker) G.push({ t: 'j', r: 14, k: 1 }); for (const q of G) { v += cost(q.t, q.r); if (q.t === 'p') tri += q.k; } v -= Math.min(tri, low) * .94; if (!best || v < best.v - 1e-9) best = { v, g: G }; };
    (function rec(c, g, from) {
      base(c, g); if (++nodes > 900) return; let id = 0;
      for (const [t, need, min] of [['s', 1, 5], ['ss', 2, 3], ['p', 3, 2]]) for (let s = 0; s + min <= 12; s++) { let l = 0; while (s + l < 12 && c[s + l] >= need) l++; for (let k = min; k <= 12 - s; k++) { id++; if (k > l || id < from) continue; const d = c.slice(); for (let i = 0; i < k; i++) d[s + i] -= need; rec(d, [...g, { t, r: s, k }], id); } }
    })(c.slice(), [], 0);
    memo.set(key, best); return best;
  }

  /* ---------- every play that is allowed: { t, r, k, c: { rank: number } } ---------- */
  const mv = (t, r, k, list) => ({ t, r, k, list, n: list.length }), rep = (r, n) => Array(n).fill(r), combos = (a, k) => { const o = []; (function f(i, l) { if (l.length === k) return void o.push(l); for (let j = i; j < a.length; j++) f(j + 1, [...l, a[j]]); })(0, []); return o; };
  function moves(c, last, full) {
    const o = [], want = t => !last || last.t === t, up = r => !last || r > last.r; if (last && last.t === 'j') return o;
    const singles = (ex, k) => { const pool = []; c.forEach((v, r) => { const n = v - (ex[r] || 0); for (let i = 0; i < Math.min(n, k); i++) pool.push(r); }); if (full || k === 1) { const seen = new Set(); return combos(pool, k).filter(l => { const q = l.join(); if (seen.has(q)) return false; seen.add(q); return true; }).slice(0, 400); } const g = split(c.map((v, r) => v - (ex[r] || 0))).g, l = g.filter(q => q.t === 1).map(q => q.r).concat(g.filter(q => q.t === 2).flatMap(q => [q.r, q.r])); return l.length >= k ? [l.slice(0, k)] : pool.length >= k ? [pool.slice(0, k)] : []; };
    const pairs = (ex, k) => { const pool = c.map((v, r) => v - (ex[r] || 0) >= 2 && r < 13 ? r : -1).filter(r => r >= 0), A = combos(pool, k); return (full || k === 1 ? A : A.slice(0, 3)).map(l => l.flatMap(r => [r, r])); };
    for (let r = 0; r < 15; r++) { const n = c[r]; if (!n) continue; if (n >= 1 && want(1) && up(r)) o.push(mv(1, r, 1, [r])); if (n >= 2 && want(2) && up(r)) o.push(mv(2, r, 1, [r, r])); if (n >= 3 && up(r)) { if (want(3)) o.push(mv(3, r, 1, rep(r, 3))); if (want(31)) for (const s of singles({ [r]: Math.min(n, 4) }, 1)) o.push(mv(31, r, 1, [...rep(r, 3), ...s])); if (want(32)) for (const s of pairs({ [r]: 4 }, 1)) o.push(mv(32, r, 1, [...rep(r, 3), ...s])); } if (n === 4) { if (!last || last.t !== 'b' || r > last.r) o.push(mv('b', r, 1, rep(r, 4))); if (want(41) && up(r)) for (const s of singles({ [r]: 4 }, 2)) o.push(mv(41, r, 1, [...rep(r, 4), ...s])); if (want(42) && up(r)) for (const s of pairs({ [r]: 4 }, 2)) o.push(mv(42, r, 1, [...rep(r, 4), ...s])); } }
    if (c[13] && c[14]) o.push(mv('j', 14, 1, [13, 14]));
    for (const [t, need, min] of [['s', 1, 5], ['ss', 2, 3], ['p', 3, 2]]) { const fam = t === 'p' ? ['p', 'p1', 'p2'] : [t]; if (last && !fam.includes(last.t)) continue; for (let s = 0; s + min <= 12; s++) { if (last && s <= last.r) continue; for (let k = 1; s + k <= 12 && c[s + k - 1] >= need; k++) { if (k < min || last && k !== last.k) continue; const l = []; for (let i = 0; i < k; i++) l.push(...rep(s + i, need)); if (want(t)) o.push(mv(t, s, k, l)); if (t === 'p') { const ex = {}; for (let i = 0; i < k; i++) ex[s + i] = 3; if (want('p1') && size(c) >= 4 * k) for (const q of singles(ex, k)) o.push(mv('p1', s, k, [...l, ...q])); if (want('p2')) for (const q of pairs(ex, k)) o.push(mv('p2', s, k, [...l, ...q])); } } } }
    return o;
  }
  const less = (c, l) => { const d = c.slice(); for (const r of l) d[r]--; return d; };
  /** Real cards for a list of ranks. */
  const pick = (hand, l) => { const h = hand.slice(), o = []; for (const r of l) { const i = h.findIndex(x => rk(x) === r); o.push(h[i]); h.splice(i, 1); } return o; };

  /* ---------- playing a game out quickly: every hand is a list of groups ---------- */
  const N = { 1: 1, 2: 2, 3: 3, b: 4, j: 2, s: 1, ss: 2, p: 3 }, num = q => (N[q.t] || 1) * q.k;
  function play(H, left, turn, lord, last, by) {
    let pass = last ? (turn - by + 3) % 3 - 1 : 0;
    for (let step = 0; step < 160; step++) {
      const G = H[turn], mate = s => s !== lord && turn !== lord, next = (turn + 1) % 3, foes = turn === lord ? [(lord + 1) % 3, (lord + 2) % 3] : [lord], near = Math.min(...foes.map(s => left[s])); let i = -1, took = null;
      if (!last) {
        let w = 1e9; for (let j = 0; j < G.length; j++) { const q = G[j]; let s = q.t === 'b' ? 60 + q.r : q.t === 'j' ? 90 : q.t === 1 || q.t === 2 ? q.r * 1.6 + (q.r > 10 ? 14 : 0) : q.r - q.k * 1.5; if (q.t === 1 && near === 1) s = 40 - q.r; if (q.t === 2 && near === 2) s += 12 - q.r * .8; if (q.t === 1 && turn !== lord && next !== lord && left[next] === 1) s = q.r - 40; if (s < w) { w = s; i = j; } }
        const q = G[i]; took = { t: q.t, r: q.r, k: q.k, w: 0 }; let u = num(q); G.splice(i, 1);
        if (q.t === 3 || q.t === 'p') { const k = q.k; for (const t of [1, 2]) { const l = G.filter(x => x.t === t).sort((a, b) => a.r - b.r).slice(0, k); if (l.length === k && (l[k - 1].r < 11 || G.length <= k)) { l.forEach(x => G.splice(G.indexOf(x), 1)); took.w = t; u += t * k; break; } } }
        left[turn] -= u;
      } else {
        const friend = mate(by), lw = last.w || 0; let w = 1e9; if (!(friend && (last.r >= 7 || last.t !== 1 || left[by] < 4) && G.length > 1)) for (let j = 0; j < G.length; j++) { const q = G[j]; if (q.t === last.t && q.k === last.k && q.r > last.r && q.r < w) { if (lw && G.filter(x => x.t === lw).length < q.k) continue; w = q.r; i = j; } }
        if (i >= 0 && last.t === 1 && G[i].r >= 12 && last.r < 8 && near > 9 && G.length > 5) i = -1;
        if (i >= 0) { const q = G[i]; G.splice(i, 1); let u = num(q); if (lw) { const l = G.filter(x => x.t === lw).sort((a, b) => a.r - b.r).slice(0, q.k); l.forEach(x => G.splice(G.indexOf(x), 1)); u += lw * q.k; } took = { t: q.t, r: q.r, k: q.k, w: lw }; left[turn] -= u; }
        else if (!friend) {
          if (last.t === 1 || last.t === 2) { const need = last.t; let b = -1; for (let j = 0; j < G.length; j++) { const q = G[j]; if ((q.t === 2 || q.t === 3) && q.t > need && q.r > last.r && (q.r >= 10 || near < 5) && (b < 0 || q.r < G[b].r)) b = j; } if (b >= 0) { const q = G[b]; if (q.t === 3) G[b] = { t: 3 - need, r: q.r, k: 1 }; else G[b] = { t: 1, r: q.r, k: 1 }; took = { t: need, r: q.r, k: 1, w: 0 }; left[turn] -= need; } }
          if (!took && (near <= 6 || G.length <= 3 || last.t === 'b')) { const b = G.findIndex(q => q.t === 'b' && (last.t !== 'b' || q.r > last.r)), z = b >= 0 ? b : last.t !== 'j' ? G.findIndex(q => q.t === 'j') : -1; if (z >= 0) { const q = G[z]; G.splice(z, 1); took = { t: q.t, r: q.r, k: 1, w: 0 }; left[turn] -= num(q); } }
        }
      }
      if (took) { if (left[turn] <= 0 || !G.length) return turn; last = took; by = turn; pass = 0; } else if (++pass >= 2) { last = null; pass = 0; turn = by; continue; } turn = next;
    } return lord;
  }

  /** The cards nobody at this seat can see. seen = what lies on the table; the landlord's three cards are known to be his until he plays them. */
  function hidden(v, me) {
    const gone = new Set([...v.hands[me], ...v.log.flatMap(q => q.c || [])]); return Array.from({ length: 54 }, (_, i) => i).filter(i => !gone.has(i));
  }
  const shuffle = (l, rnd) => { for (let i = l.length - 1; i > 0; i--) { const j = F(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  /** One way the hidden cards may lie. */
  function guess(v, me, pool, rnd) {
    const o = [null, null, null], a = (me + 1) % 3, b = (me + 2) % 3, keep = v.lord >= 0 && v.lord !== me ? v.bottom.filter(x => pool.includes(x)) : [], l = shuffle(pool.filter(x => !keep.includes(x)), rnd); const na = v.cnt[a] - (v.lord === a ? keep.length : 0); o[a] = l.slice(0, na).concat(v.lord === a ? keep : []); o[b] = l.slice(na, na + v.cnt[b] - (v.lord === b ? keep.length : 0)).concat(v.lord === b ? keep : []); return o;
  }
  const lastOf = v => v.last && { ...kind(v.last.c), s: v.last.s }, sim = q => ({ t: q.t === 31 || q.t === 32 ? 3 : q.t === 'p1' || q.t === 'p2' ? 'p' : q.t === 41 || q.t === 42 ? 'b' : q.t, r: q.r, k: q.k, w: q.t === 31 || q.t === 'p1' ? 1 : q.t === 32 || q.t === 'p2' ? 2 : 0 });

  /** The best plays at this seat, best first: [{ list, p (chance to win), v }]. deals = how many ways the hidden cards are tried. An empty list = pass. */
  function think(v, me, { deals = 40, top = 9, rnd = Math.random, ms = 900, must = null } = {}) {
    const c = count(v.hands[me]), last = lastOf(v), free = !last || last.s === me, all = moves(c, free ? null : last), t0 = Date.now(), n0 = size(c); let L = all.map(m => { const w = split(less(c, m.list)); return { list: m.list, m, v: w.v + (m.t === 'b' ? .5 : m.t === 'j' ? .9 : 0) - m.n * .02 }; }); const now = L.find(q => q.list.length === n0); if (now) return [{ ...now, p: 1 }];
    L.sort((a, b) => a.v - b.v); const seen = new Set(), key = l => l.slice().sort((a, b) => a - b).join(); let P = L.filter(q => { const k = key(q.list); return !seen.has(k) && seen.add(k); }).slice(0, top); for (const t of [1, 2]) { const q = L.filter(x => x.m.t === t).pop(); if (q && !P.includes(q)) P.push(q); } if (!free) P.push({ list: [], m: null, v: split(c).v }); if (must && !P.some(q => key(q.list) === key(must))) { const q = L.find(x => key(x.list) === key(must)); if (q) P.push(q); else if (must.length) { const m = kind(pick(v.hands[me], must)); if (m) P.push({ list: must, m, v: split(less(c, must)).v }); } }
    if (P.length < 2 || !deals) return P.map(q => ({ ...q, p: .5 })); const pool = hidden(v, me), win = P.map(() => 0), after = P.map(q => split(less(c, q.list)).g); let n = 0; const side = me === v.lord;
    while (n < deals && (n < 8 || Date.now() - t0 < ms)) { const h = guess(v, me, pool, rnd), g = h.map(x => x && split(count(x)).g); P.forEach((q, i) => { const H = g.map(x => x && x.map(y => ({ ...y }))); H[me] = after[i].map(y => ({ ...y })); const left = v.cnt.slice(); left[me] -= q.list.length; const w = q.m ? play(H, left, (me + 1) % 3, v.lord, sim(q.m), me) : (() => { const passes = (me - last.s + 3) % 3; return passes === 2 ? play(H, left, last.s, v.lord, null, last.s) : play(H, left, (me + 1) % 3, v.lord, sim(last), last.s); })(); if (side ? w === v.lord : w !== v.lord) win[i]++; }); n++; }
    P.forEach((q, i) => { q.p = win[i] / n; }); return P.sort((a, b) => (b.p - b.v * .012) - (a.p - a.v * .012));
  }
  /** How often this hand wins as the landlord (0–1). */
  function chance(hand, { deals = 60, rnd = Math.random } = {}) { const rest = Array.from({ length: 54 }, (_, i) => i).filter(i => !hand.includes(i)); let w = 0; for (let i = 0; i < deals; i++) { const l = shuffle(rest.slice(), rnd), H = [split(count([...hand, ...l.slice(0, 3)])).g, split(count(l.slice(3, 20))).g, split(count(l.slice(20))).g].map(g => g.map(y => ({ ...y }))); if (play(H, [20, 17, 17], 0, 0, null, 0) === 0) w++; } return w / deals; }
  const bid = (hand, high, lv, rnd = Math.random) => { const p = chance(hand, { deals: lv > 2 ? 60 : 24, rnd }) + (lv < 3 ? (rnd() - .5) * .16 : 0), w = p > .58 ? 3 : p > .5 ? 2 : p > .42 ? 1 : 0; return w > high ? w : 0; };
  /** A computer player of level 1 (new) to 6 (strong). */
  function robot(v, me, lv, rnd = Math.random) {
    const last = lastOf(v), free = !last || last.s === me, friend = !free && me !== v.lord && last.s !== v.lord; if (lv <= 2) { const T = think(v, me, { deals: 0, rnd }), best = T.sort((a, b) => a.v - b.v)[0]; if (!best || !best.list.length) return []; if (friend && (last.r > 6 || rnd() < .6) && best.list.length < size(count(v.hands[me]))) return []; const pass = T.find(q => !q.list.length); if (pass && best.v > pass.v + .55 && v.cnt[v.lord === me ? (me + 1) % 3 : v.lord] > 5) return []; if (lv === 1 && rnd() < .22 && T.length > 2) return T[1].list; return best.list; }
    const T = think(v, me, { deals: [0, 0, 0, 14, 34, 70, 130][lv], ms: [0, 0, 0, 260, 420, 650, 900][lv], rnd }); return T.length ? T[0].list : [];
  }

  /* ---------- end games with open cards: you against one other player, solved exactly ---------- */
  function solver() {
    const M = new Map(); let nodes = 0; const S = { get nodes() { return nodes; }, win(a, b, last) { const k = a.join('') + '|' + b.join('') + '|' + (last ? last.t + ',' + last.r + ',' + last.k + ',' + last.n : ''), m = M.get(k); if (m !== undefined) return m; if (++nodes > 60000) throw new Error('big'); let r = false; for (const q of moves(a, last, true)) { const d = less(a, q.list); if (!size(d) || !S.win(b, d, q)) { r = true; break; } } if (!r && last) r = !S.win(b, a, null); M.set(k, r); return r; } }; return S;
  }
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /** Puzzle number n (1, 2, 3 …): the same for everybody. You move first and can win, but only with the right first play. */
  function puzzle(n) {
    const a = Math.min(5 + F(n / 4), 10), b = Math.min(3 + F(n / 5), 9), few = n < 6 ? 3 : 1; for (let i = 0; i < 400; i++) { const r = rng(n * 7919 + i * 104729), deck = shuffle(Array.from({ length: 54 }, (_, x) => x).filter(x => n > 10 || x < 52), r); if (n > 0) { const c0 = F(r() * 7), sub = deck.filter(x => rk(x) >= c0 && rk(x) < c0 + 6 || rk(x) > 11); if (sub.length > a + b) deck.splice(0, deck.length, ...sub); } const me = sort(deck.slice(0, a)), op = sort(deck.slice(a, a + b)), A = count(me), B = count(op), S = solver(); try { const all = moves(A, null, true); if (all.length < (n < 5 ? 4 : 5)) continue; const ok = all.filter(q => { const d = less(A, q.list); return !size(d) || !S.win(B, d, q); }), one = new Set(ok.map(q => q.t + ',' + q.r + ',' + q.k)); if (!ok.length || ok.some(q => q.n === a) || one.size > few) continue; const lazy = all.slice().sort((x, y) => split(less(A, x.list)).v - split(less(A, y.list)).v)[0]; if (n > 8 && ok.some(q => q.t === lazy.t && q.r === lazy.r)) continue; return { n, me, op, ok: ok.map(q => q.list) }; } catch (e) { continue; } } return n > 1 ? puzzle(n - 1) : null;
  }
  /** The other player's answer in a puzzle: a win if there is one, else the reply that leaves you the fewest good moves. */
  function reply(b, a, last) { const S = solver(), L = moves(b, last, true); let best = null; try { for (const q of L) { const d = less(b, q.list); if (!size(d) || !S.win(a, d, q)) return { list: q.list, win: true }; } if (last && !S.win(a, b, null)) return { list: [], win: true }; for (const q of [...L, ...(last ? [null] : [])]) { const d = q ? less(b, q.list) : b, good = moves(a, q, true).filter(m => { const e = less(a, m.list); return !size(e) || !S.win(d, e, m); }).length + (q && !S.win(d, a, null) ? 1 : 0), s = good * 10 - (q ? q.n : 0); if (!best || s < best.s) best = { s, list: q ? q.list : [] }; } } catch (e) { return { list: L.length ? L[0].list : [] }; } return best || { list: [] }; }
  const can = (a, b, last) => { try { return solver().win(a, b, last); } catch (e) { return null; } };
  const goodMoves = (a, b, last) => { const S = solver(); return moves(a, last, true).filter(q => { const d = less(a, q.list); return !size(d) || !S.win(b, d, q); }).map(q => q.list); };

  /* ---------- one deal: the same steps here and on the server (supabase: ddz) ---------- */
  function deal(seats, rnd = Math.random) { const d = shuffle(Array.from({ length: 54 }, (_, i) => i), rnd); return { seats, hands: [0, 1, 2].map(i => sort(d.slice(i * 17, i * 17 + 17))), cnt: [17, 17, 17], bottom: d.slice(51), phase: 'bid', bids: [null, null, null], turn: F(rnd() * 3), lord: -1, base: 0, mult: 1, last: null, log: [], won: null, again: [] }; }
  function doBid(g, s, v) { if (g.phase !== 'bid' || g.turn !== s || g.bids[s] !== null) return false; const high = Math.max(0, ...g.bids.map(x => x || 0)); if (v && (v <= high || v > 3)) return false; g.bids[s] = v; g.log.push({ s, a: 'bid', v }); if (v === 3 || g.bids.every(x => x !== null)) { const top = Math.max(...g.bids.map(x => x || 0)); if (!top) { g.phase = 'void'; return true; } const l = g.bids.indexOf(top); Object.assign(g, { lord: l, base: top, phase: 'play', turn: l, last: null }); if (g.hands[l] && g.bottom) g.hands[l] = sort([...g.hands[l], ...g.bottom]); g.cnt[l] = 20; } else g.turn = (s + 1) % 3; return true; }
  function doPlay(g, s, cards) {
    if (g.phase !== 'play' || g.turn !== s) return false; const last = g.last && g.last.s !== s ? kind(g.last.c) : null; if (!cards.length) { if (!last) return false; g.log.push({ s, a: 'pass' }); g.turn = (s + 1) % 3; if (g.last.s === g.turn) g.last = null; return true; }
    if (new Set(cards).size !== cards.length || cards.some(c => !g.hands[s].includes(c))) return false; const k = kind(cards); if (!beats(k, last)) return false; cards = sort(cards); g.hands[s] = g.hands[s].filter(c => !cards.includes(c)); g.cnt[s] = g.hands[s].length; g.last = { s, c: cards }; g.log.push({ s, a: 'play', c: cards }); if (k.t === 'b' || k.t === 'j') g.mult *= 2;
    if (!g.cnt[s]) { g.phase = 'done'; g.won = s === g.lord ? 'lord' : 'farm'; const P = g.log.filter(q => q.a === 'play'), spring = g.won === 'lord' ? P.every(q => q.s === g.lord) : P.filter(q => q.s === g.lord).length === 1; if (spring) { g.mult *= 2; g.spring = true; } } else g.turn = (s + 1) % 3; return true;
  }
  /** The points of this deal for a seat (only for fun: never the points of the learning space). */
  const score = (g, s) => { const b = g.base * g.mult, w = (g.won === 'lord') === (s === g.lord); return (w ? 1 : -1) * b * (s === g.lord ? 2 : 1); };

  self.DDZ = { rk, NAME, TYPE, sort, count, size, kind, beats, split, moves, less, pick, think, chance, bid, robot, hidden, puzzle, reply, can, goodMoves, deal, doBid, doPlay, score, rng, lastOf };
  if (typeof document === 'undefined' && typeof postMessage === 'function') self.onmessage = e => { const { id, f, a } = e.data; let r = null; try { r = self.DDZ[f](...a); } catch (x) { r = { error: String(x) }; } postMessage({ id, r }); };
})(typeof self !== 'undefined' ? self : this);
