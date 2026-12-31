'use strict';
/* Cards at the skating team's table, the rules only (deal.js shows them).
 * Colour Cards: match the colour or the number; our own cards. A card is colour * 16 + value: colours 0–3, 4 = any colour; 0–9, 10 miss a turn, 11 turn round, 12 take two, 13 any colour, 14 any colour and take four.
 * Big Two: 52 cards as in 斗地主 (rank = card >> 2 with 0 = 3 … 11 = A, 12 = 2; suit = card & 3: spade, heart, club, diamond). */
(function (J) {
  const shuffle = (l, R) => { for (let i = l.length - 1; i > 0; i--) { const k = R() * (i + 1) | 0; [l[i], l[k]] = [l[k], l[i]]; } return l; };
  /* ---------- Colour Cards ---------- */
  const C = { col: c => c >> 4, val: c => c & 15 };
  C.start = (n = 4, R = Math.random) => {
    const d = []; for (let c = 0; c < 4; c++) { d.push(c * 16); for (let v = 1; v < 13; v++) d.push(c * 16 + v, c * 16 + v); } for (let i = 0; i < 4; i++) d.push(77, 78); shuffle(d, R);
    const s = { R, n, deck: d, h: Array.from({ length: n }, () => d.splice(0, 7)), dir: 1, turn: 0 }, i = d.findIndex(c => C.val(c) < 10); s.pile = d.splice(i, 1); s.col = C.col(s.pile[0]); return s;
  };
  C.fits = (s, c) => C.col(c) === 4 || C.col(c) === s.col || C.val(c) === C.val(s.pile[s.pile.length - 1]);
  C.next = (s, k = 1) => ((s.turn + s.dir * k) % s.n + s.n) % s.n;
  C.draw = (s, p, n = 1) => { const got = []; while (got.length < n) { if (!s.deck.length) { if (s.pile.length < 2) break; s.deck = shuffle(s.pile.splice(0, s.pile.length - 1), s.R); } got.push(s.deck.pop()); } s.h[p].push(...got); return got; };
  /** The player whose turn it is puts a card down. What happened: { hit: who has to take cards, n, miss: who misses a turn, turned, won }. */
  C.play = (s, c, col) => {
    const p = s.turn, i = s.h[p].indexOf(c), v = C.val(c), o = { p, c }; if (i < 0 || !C.fits(s, c)) return null; s.h[p].splice(i, 1); s.pile.push(c); s.col = C.col(c) === 4 ? col : C.col(c); if (!s.h[p].length) { o.won = true; return o; }
    if (v === 11) { s.dir = -s.dir; o.turned = true; } const q = C.next(s); if (v === 12 || v === 14) { o.hit = q; o.n = v === 12 ? 2 : 4; C.draw(s, q, o.n); o.miss = q; } if (v === 10) o.miss = q; s.turn = o.miss === undefined ? q : C.next(s, 2); return o;
  };
  C.pass = s => { s.turn = C.next(s); };
  C.best = (s, p) => { const n = [0, 0, 0, 0]; s.h[p].forEach(c => { if (C.col(c) < 4) n[C.col(c)]++; }); return n.indexOf(Math.max(...n)); };
  /** What a friend would play; wild = how often somebody plays just anything. */
  C.bot = (s, p, wild = 0) => {
    const l = s.h[p].filter(c => C.fits(s, c)); if (!l.length) return null; if (s.R() < wild) return l[s.R() * l.length | 0]; const n = [0, 0, 0, 0, 0]; s.h[p].forEach(c => n[C.col(c)]++); const near = s.h[C.next(s)].length < 3;
    const w = c => { const v = C.val(c); return (C.col(c) === 4 ? (near && v === 14 ? 9 : -6) : n[C.col(c)]) + (v > 9 && v < 13 ? (near ? 7 : 1.5) : 0) + v * .05; }; return l.sort((a, b) => w(b) - w(a))[0];
  };
  /* ---------- Big Two ---------- */
  const B = {}, rk = c => c >> 2, su = c => 3 - (c & 3), pw = c => rk(c) * 4 + su(c); B.pow = pw;
  B.sort = l => l.slice().sort((a, b) => pw(a) - pw(b)); B.start = (R = Math.random) => { const d = shuffle(Array.from({ length: 52 }, (_, i) => i), R), h = [0, 1, 2, 3].map(i => B.sort(d.slice(i * 13, i * 13 + 13))); return { R, h, turn: h.findIndex(x => x.includes(3)), last: null, by: -1, out: 0, first: true }; };
  const NAMES = ['', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  /** { n, k: kind of five, p: power, t: name } or null */
  B.kind = l => {
    const n = l.length, r = l.map(rk).sort((a, b) => a - b), top = Math.max(...l.map(pw)), same = r.every(x => x === r[0]); if (n === 1) return { n, k: 0, p: top, t: 'One card' }; if ((n === 2 || n === 3) && same) return { n, k: 0, p: top, t: n === 2 ? 'Pair' : 'Three of a kind' }; if (n !== 5) return null;
    const c = {}; r.forEach(x => { c[x] = (c[x] || 0) + 1; }); const by = Object.entries(c).sort((a, b) => b[1] - a[1]), run = by.length === 5 && r[4] - r[0] === 4 && r[4] < 12, fl = l.every(x => (x & 3) === (l[0] & 3)), k = run && fl ? 5 : by[0][1] === 4 ? 4 : by[0][1] === 3 && by[1][1] === 2 ? 3 : fl ? 2 : run ? 1 : 0; return k ? { n, k, p: k === 3 || k === 4 ? +by[0][0] * 4 : top, t: NAMES[k] } : null;
  };
  B.beats = (a, b) => !!a && (!b || a.n === b.n && (a.k > b.k || a.k === b.k && a.p > b.p));
  const pick = (l, n) => n === 1 ? l.map(x => [x]) : l.flatMap((x, i) => pick(l.slice(i + 1), n - 1).map(y => [x, ...y]));
  /** Everything that can be played from a hand. */
  B.all = (h, n) => {
    const by = Array.from({ length: 13 }, () => []); B.sort(h).forEach(c => by[rk(c)].push(c)); const o = []; if (!n || n === 1) h.forEach(c => o.push([c])); for (const k of [2, 3]) if (!n || n === k) by.forEach(l => { if (l.length >= k) o.push(...pick(l, k)); }); if (n && n !== 5) return o;
    for (let r = 0; r < 8; r++) { const l = by.slice(r, r + 5); if (l.every(x => x.length)) { o.push(l.map(x => x[0]), [...l.slice(0, 4).map(x => x[0]), l[4][l[4].length - 1]]); for (let s = 0; s < 4; s++) { const f = l.map(x => x.find(c => (c & 3) === s)); if (f.every(x => x !== undefined)) o.push(f); } } }
    for (let s = 0; s < 4; s++) { const l = B.sort(h).filter(c => (c & 3) === s); if (l.length > 4) o.push(l.slice(0, 5), [...l.slice(0, 4), l[l.length - 1]]); }
    by.forEach((t, r) => { if (t.length > 2) by.forEach((q, r2) => { if (r2 !== r && q.length > 1) o.push([...t.slice(0, 3), ...q.slice(0, 2)]); }); if (t.length === 4) { const x = B.sort(h).find(c => rk(c) !== r); if (x !== undefined) o.push([...t, x]); } }); return o;
  };
  /** About how many turns a hand still needs. */
  const need = h => { let l = h.slice(), n = 0; for (let g = 0; g < 2 && l.length > 4; g++) { const f = B.all(l, 5).sort((a, b) => B.kind(a).k - B.kind(b).k)[0]; if (!f) break; l = l.filter(c => !f.includes(c)); n += .9; } const by = {}; l.forEach(c => { by[rk(c)] = (by[rk(c)] || 0) + 1; }); for (const r in by) n += r === '12' ? .3 : r === '11' ? .7 : 1; return n; };
  B.can = s => { const h = s.h[s.turn]; return B.all(h, s.last ? s.last.length : 0).filter(l => B.beats(B.kind(l), s.last && B.kind(s.last)) && (!s.first || l.includes(3))); };
  /** The play a friend would choose, or null to pass. */
  B.bot = (s, wild = 0) => {
    const h = s.h[s.turn], l = B.can(s); if (!l.length) return null; const danger = s.h.some((x, i) => i !== s.turn && x.length < 4), was = need(h); if (s.last && s.R() < wild && !danger) return null;
    let best = null, bv = 1e9; for (const c of l) { const rest = h.filter(x => !c.includes(x)), v = rest.length ? need(rest) - (s.last ? 0 : c.length * .22) + B.kind(c).p * (danger && c.length === 1 && !s.last ? -.03 : .012) : -99; if (v < bv) { bv = v; best = c; } }
    return s.last && !danger && bv > was + .75 ? null : best;
  };
  B.play = (s, l) => { const k = l && B.kind(l); if (!l) { if (!s.last) return null; s.out++; s.turn = (s.turn + 1) % 4; if (s.out > 2) { s.last = null; s.out = 0; return { pass: true, clear: true }; } return { pass: true }; } if (!k || !B.beats(k, s.last && B.kind(s.last)) || s.first && !l.includes(3) || !l.every(c => s.h[s.turn].includes(c))) return null; const p = s.turn; s.h[p] = s.h[p].filter(c => !l.includes(c)); s.last = l.slice(); s.by = p; s.out = 0; s.first = false; s.turn = (p + 1) % 4; return { p, k, won: !s.h[p].length }; };
  J.Decks = { colour: C, two: B };
})(window.JM);
