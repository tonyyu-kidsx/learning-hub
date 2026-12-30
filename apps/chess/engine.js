'use strict';
/* Our own chess engine: rules, notation, search. Used by the page, by its worker and by the puzzle maker.
   Board: 0x88. Pieces: 1 P, 2 N, 3 B, 4 R, 5 Q, 6 K; black = +8. */
const CE = (() => {
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, CH = '.PNBRQK..pnbrqk';
  const DN = [-33, -31, -18, -14, 14, 18, 31, 33], DB = [-17, -15, 15, 17], DR = [-16, -1, 1, 16], DK = DB.concat(DR);
  const VAL = [0, 100, 320, 330, 500, 950, 20000];
  const sq = s => (8 - +s[1]) * 16 + s.charCodeAt(0) - 97, nm = i => String.fromCharCode(97 + (i & 7)) + (8 - (i >> 4));
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  // random numbers for position keys (fixed seed, so keys are the same everywhere)
  let sd = 20261225; const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd; };
  const Z1 = [], Z2 = []; for (let i = 0; i < 16 * 128; i++) { Z1.push((rnd() << 9 ^ rnd()) | 0); Z2.push((rnd() << 9 ^ rnd()) | 0); }
  // piece-square tables, middle game and end game (white's view, a8 first)
  const T = {
    1: ['0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 5 22 22 0 0 0 5 -5 -8 2 2 -10 -5 5 5 10 10 -22 -22 10 10 5 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 0 0 90 90 85 80 80 85 90 90 55 55 50 45 45 50 55 55 30 28 25 22 22 25 28 30 15 15 12 10 10 12 15 15 6 6 6 6 6 6 6 6 4 4 6 6 6 6 4 4 0 0 0 0 0 0 0 0'],
    2: ['-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 12 15 15 12 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -38 -30 -30 -30 -30 -38 -50'],
    3: ['-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 12 10 10 12 0 -10 -10 10 10 10 10 10 10 -10 -10 8 0 2 2 0 8 -10 -20 -10 -12 -10 -10 -12 -10 -20'],
    4: ['0 0 0 0 0 0 0 0 10 15 15 15 15 15 15 10 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -3 0 5 10 10 6 0 -3'],
    5: ['-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 3 5 5 5 5 0 -10 -10 0 3 0 0 0 0 -10 -20 -10 -10 0 -5 -10 -10 -20'],
    6: ['-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -25 -25 -20 -20 -10 15 15 -8 -15 -15 -8 15 15 18 28 10 -5 0 8 30 18', '-50 -35 -25 -20 -20 -25 -35 -50 -30 -15 0 5 5 0 -15 -30 -25 0 22 30 30 22 0 -25 -25 0 30 40 40 30 0 -25 -25 0 30 40 40 30 0 -25 -25 0 20 28 28 20 0 -25 -30 -20 0 5 5 0 -20 -30 -50 -35 -25 -20 -20 -25 -35 -50'],
  };
  const MG = [], EG = []; for (let p = 0; p < 15; p++) { MG.push(new Int16Array(128)); EG.push(new Int16Array(128)); }
  for (let p = 1; p < 7; p++) { const a = T[p][0].split(' ').map(Number), b = (T[p][1] || T[p][0]).split(' ').map(Number);
    for (let i = 0; i < 64; i++) { const s = (i >> 3) * 16 + (i & 7), m = s ^ 0x70; MG[p][s] = VAL[p] % 20000 + a[i]; EG[p][s] = VAL[p] % 20000 + b[i]; MG[p + 8][m] = -MG[p][s]; EG[p + 8][m] = -EG[p][s]; } }
  const PH = [0, 0, 1, 1, 2, 4, 0], CR = new Uint8Array(128).fill(15); CR[sq('e1')] = 12; CR[sq('a1')] = 13; CR[sq('h1')] = 14; CR[sq('e8')] = 3; CR[sq('a8')] = 7; CR[sq('h8')] = 11;

  class Game {
    constructor(fen) { this.load(fen || START); }
    load(fen) {
      const f = fen.trim().split(/\s+/); this.b = new Uint8Array(128); this.k = [-1, -1]; /* -1: no such king (first lessons) */ let r = 0, c = 0;
      for (const ch of f[0]) { if (ch === '/') { r++; c = 0; } else if (ch >= '1' && ch <= '8') c += +ch; else { const p = CH.indexOf(ch); if (p < 1) throw new Error('fen'); this.b[r * 16 + c] = p; if ((p & 7) === K) this.k[p >> 3] = r * 16 + c; c++; } }
      this.t = f[1] === 'b' ? 1 : 0; const cs = f[2] || '-'; this.c = (cs.includes('K') ? 1 : 0) | (cs.includes('Q') ? 2 : 0) | (cs.includes('k') ? 4 : 0) | (cs.includes('q') ? 8 : 0);
      this.e = f[3] && f[3] !== '-' ? sq(f[3]) : -1; this.h = +(f[4] || 0); this.n = +(f[5] || 1); this.u = []; this.rekey(); return this;
    }
    rekey() { let a = 0, b = 0; for (let s = 0; s < 128; s++) if (!(s & 0x88) && this.b[s]) { a ^= Z1[this.b[s] * 128 + s]; b ^= Z2[this.b[s] * 128 + s]; } if (this.t) { a ^= Z1[0]; b ^= Z2[0]; } a ^= Z1[1 + this.c]; b ^= Z2[1 + this.c]; if (this.e >= 0) { a ^= Z1[20 + (this.e & 7)]; b ^= Z2[20 + (this.e & 7)]; } this.z1 = a; this.z2 = b; }
    fen() { let s = ''; for (let r = 0; r < 8; r++) { let e = 0; for (let c = 0; c < 8; c++) { const p = this.b[r * 16 + c]; if (!p) e++; else { if (e) s += e; e = 0; s += CH[p]; } } if (e) s += e; if (r < 7) s += '/'; } const c = (this.c & 1 ? 'K' : '') + (this.c & 2 ? 'Q' : '') + (this.c & 4 ? 'k' : '') + (this.c & 8 ? 'q' : ''); return `${s} ${this.t ? 'b' : 'w'} ${c || '-'} ${this.e >= 0 ? nm(this.e) : '-'} ${this.h} ${this.n}`; }
    hit(s, by) { // is square s attacked by side by?
      const b = this.b, o = by << 3, d = by ? -16 : 16; let x = s + d - 1; if (!(x & 0x88) && b[x] === P + o) return true; x = s + d + 1; if (!(x & 0x88) && b[x] === P + o) return true;
      for (let i = 0; i < 8; i++) { x = s + DN[i]; if (!(x & 0x88) && b[x] === N + o) return true; x = s + DK[i]; if (!(x & 0x88) && b[x] === K + o) return true; }
      for (let i = 0; i < 4; i++) { x = s + DB[i]; while (!(x & 0x88)) { const p = b[x]; if (p) { if (p === B + o || p === Q + o) return true; break; } x += DB[i]; } x = s + DR[i]; while (!(x & 0x88)) { const p = b[x]; if (p) { if (p === R + o || p === Q + o) return true; break; } x += DR[i]; } }
      return false;
    }
    check() { return this.k[this.t] >= 0 && this.hit(this.k[this.t], this.t ^ 1); }
    /* a move: from | to<<7 | promotion<<14 | flag<<17 (1 en passant, 2 castle, 3 pawn two squares) */
    gen(cap) {
      const b = this.b, t = this.t, o = t << 3, L = [];
      for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const p = b[s]; if (!p || p >> 3 !== t) continue; const k = p & 7;
        if (k === P) { const d = t ? 16 : -16, last = t ? 7 : 0; let x = s + d; const add = (y, f) => { if (y >> 4 === last) { for (const q of cap ? [Q] : [Q, N, R, B]) L.push(s | y << 7 | q << 14); } else L.push(s | y << 7 | f << 17); };
          if (!b[x] && (!cap || x >> 4 === last)) { add(x, 0); if (!cap && s >> 4 === (t ? 1 : 6) && !b[x + d]) L.push(s | x + d << 7 | 3 << 17); }
          for (const e of [-1, 1]) { x = s + d + e; if (x & 0x88) continue; if (b[x] ? b[x] >> 3 !== t : x === this.e) add(x, b[x] ? 0 : 1); } }
        else if (k === N || k === K) { const D = k === N ? DN : DK; for (let i = 0; i < 8; i++) { const x = s + D[i]; if (x & 0x88) continue; if (b[x] ? b[x] >> 3 !== t : !cap) L.push(s | x << 7); }
          if (k === K && !cap) { const c = this.c >> (t * 2), y = t ^ 1; if (c & 1 && !b[s + 1] && !b[s + 2] && !this.hit(s, y) && !this.hit(s + 1, y)) L.push(s | s + 2 << 7 | 2 << 17); if (c & 2 && !b[s - 1] && !b[s - 2] && !b[s - 3] && !this.hit(s, y) && !this.hit(s - 1, y)) L.push(s | s - 2 << 7 | 2 << 17); } }
        else { const D = k === B ? DB : k === R ? DR : DK; for (let i = 0; i < D.length; i++) { let x = s + D[i]; while (!(x & 0x88)) { if (b[x]) { if (b[x] >> 3 !== t) L.push(s | x << 7); break; } if (!cap) L.push(s | x << 7); x += D[i]; } } } }
      return L;
    }
    make(m) { // false (and taken back) when it leaves the own king in check
      const b = this.b, f = m & 127, x = m >> 7 & 127, pr = m >> 14 & 7, fl = m >> 17, p = b[f], t = this.t; let cs = x, cp = b[x]; if (fl === 1) { cs = x + (t ? -16 : 16); cp = b[cs]; }
      this.u.push(m, cp, this.c, this.e, this.h, this.z1, this.z2); let a = this.z1, z = this.z2;
      if (cp) { b[cs] = 0; a ^= Z1[cp * 128 + cs]; z ^= Z2[cp * 128 + cs]; } b[f] = 0; a ^= Z1[p * 128 + f]; z ^= Z2[p * 128 + f]; const q = pr ? pr | t << 3 : p; b[x] = q; a ^= Z1[q * 128 + x]; z ^= Z2[q * 128 + x];
      if ((p & 7) === K) { this.k[t] = x; if (fl === 2) { const rf = x > f ? x + 1 : x - 2, rt = x > f ? x - 1 : x + 1, r = b[rf]; b[rf] = 0; b[rt] = r; a ^= Z1[r * 128 + rf] ^ Z1[r * 128 + rt]; z ^= Z2[r * 128 + rf] ^ Z2[r * 128 + rt]; } }
      a ^= Z1[1 + this.c]; z ^= Z2[1 + this.c]; this.c &= CR[f] & CR[x]; a ^= Z1[1 + this.c]; z ^= Z2[1 + this.c]; if (this.e >= 0) { a ^= Z1[20 + (this.e & 7)]; z ^= Z2[20 + (this.e & 7)]; }
      this.e = fl === 3 ? (f + x) / 2 : -1; if (this.e >= 0) { a ^= Z1[20 + (this.e & 7)]; z ^= Z2[20 + (this.e & 7)]; } this.h = cp || (p & 7) === P ? 0 : this.h + 1; if (t) this.n++; this.t ^= 1; this.z1 = a ^ Z1[0]; this.z2 = z ^ Z2[0];
      if (this.k[t] >= 0 && this.hit(this.k[t], t ^ 1)) { this.undo(); return false; } return true;
    }
    undo() { const u = this.u; this.z2 = u.pop(); this.z1 = u.pop(); this.h = u.pop(); this.e = u.pop(); this.c = u.pop(); const cp = u.pop(), m = u.pop(), b = this.b, f = m & 127, x = m >> 7 & 127, fl = m >> 17; this.t ^= 1; const t = this.t; if (t) this.n--;
      b[f] = m >> 14 & 7 ? P | t << 3 : b[x]; b[x] = 0; if (cp) b[fl === 1 ? x + (t ? -16 : 16) : x] = cp; if ((b[f] & 7) === K) { this.k[t] = f; if (fl === 2) { const rf = x > f ? x + 1 : x - 2, rt = x > f ? x - 1 : x + 1; b[rf] = b[rt]; b[rt] = 0; } } return m; }
    legal() { return this.gen().filter(m => this.make(m) && (this.undo(), true)); }
    reps() { let n = 1; for (let i = this.u.length - 7, h = this.h; i >= 0 && h > 0; i -= 7, h--) if (this.u[i + 5] === this.z1 && this.u[i + 6] === this.z2) n++; return n; }
    bare() { let n = 0; for (let s = 0; s < 128; s++) { if (s & 0x88) continue; const k = this.b[s] & 7; if (k === P || k === R || k === Q) return false; if (k === N || k === B) n++; } return n < 2; }
    over() { if (!this.legal().length) return this.check() ? 'mate' : 'stalemate'; if (this.bare()) return 'material'; if (this.h >= 100) return 'fifty'; if (this.reps() >= 3) return 'repetition'; return ''; }
    san(m) { const f = m & 127, x = m >> 7 & 127, p = this.b[f] & 7, fl = m >> 17, pr = m >> 14 & 7; let s;
      if (fl === 2) s = x > f ? 'O-O' : 'O-O-O'; else { const cap = this.b[x] || fl === 1; if (p === P) s = (cap ? nm(f)[0] + 'x' : '') + nm(x) + (pr ? '=' + CH[pr] : ''); else { const o = this.legal().filter(y => y !== m && (y >> 7 & 127) === x && this.b[y & 127] === this.b[f]).map(y => y & 127); let d = ''; if (o.length) d = o.every(y => (y & 7) !== (f & 7)) ? nm(f)[0] : o.every(y => y >> 4 !== f >> 4) ? nm(f)[1] : nm(f); s = CH[p] + d + (cap ? 'x' : '') + nm(x); } }
      this.make(m); if (this.check()) s += this.legal().length ? '+' : '#'; this.undo(); return s; }
    uci(m) { return nm(m & 127) + nm(m >> 7 & 127) + (m >> 14 & 7 ? CH[(m >> 14 & 7) + 8] : ''); }
    find(s) { return this.legal().find(m => this.uci(m) === s) || (/^[a-h][1-8][a-h][1-8]$/.test(s) ? this.legal().find(m => this.uci(m) === s + 'q') : 0) || this.legal().find(m => this.san(m).replace(/[+#]/g, '') === s.replace(/[+#!?]/g, '')) || 0; }
    play(s) { const m = typeof s === 'number' ? s : this.find(s); if (!m || !this.make(m)) throw new Error('move ' + s + ' in ' + this.fen()); return m; }
    perft(d) { let n = 0; for (const m of this.gen()) if (this.make(m)) { n += d > 1 ? this.perft(d - 1) : 1; this.undo(); } return n; }
    evals() { // hundredths of a pawn, from the side to move
      const b = this.b; let mg = 0, eg = 0, ph = 0, bw = 0, bb = 0; const pw = [0, 0, 0, 0, 0, 0, 0, 0], pb = [0, 0, 0, 0, 0, 0, 0, 0], rw = [], adv = [7, 7, 7, 7, 7, 7, 7, 7], adb = [0, 0, 0, 0, 0, 0, 0, 0], ps = [];
      for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const p = b[s]; if (!p) continue; mg += MG[p][s]; eg += EG[p][s]; const k = p & 7, c = s & 7, bl = p >> 3; ph += PH[k];
        if (k === P) { ps.push(s); if (bl) { pb[c]++; adb[c] = Math.max(adb[c], s >> 4); } else { pw[c]++; adv[c] = Math.min(adv[c], s >> 4); } } else if (k === B) { bl ? bb++ : bw++; } else if (k === R) rw.push(s);
        if (k === B || k === R || k === Q) { const D = k === B ? DB : k === R ? DR : DK; let n = 0; for (let i = 0; i < D.length; i++) { let x = s + D[i]; while (!(x & 0x88)) { n++; if (b[x]) break; x += D[i]; } } const v = k === Q ? n - 12 : (n - 6) * 3; mg += bl ? -v : v; eg += bl ? -v : v; } }
      for (const s of ps) { const c = s & 7, r = s >> 4, bl = b[s] >> 3, own = bl ? pb : pw; let v = 0; if (own[c] > 1) v -= 9; if (!(own[c - 1] || own[c + 1])) v -= 12; let pass = true; for (let f = Math.max(0, c - 1); f <= Math.min(7, c + 1); f++) { if (bl) { for (let y = r + 1; y < 7; y++) if (b[y * 16 + f] === P) pass = false; } else for (let y = r - 1; y > 0; y--) if (b[y * 16 + f] === P + 8) pass = false; } const g = bl ? r - 1 : 6 - r, pv = pass ? [5, 10, 20, 38, 65, 105, 0][g] : 0; mg += bl ? -(v + pv / 2) : v + pv / 2; eg += bl ? -(v + pv) : v + pv; }
      for (const s of rw) { const c = s & 7, bl = b[s] >> 3, v = !pw[c] && !pb[c] ? 20 : !(bl ? pb : pw)[c] ? 10 : 0; mg += bl ? -v : v; }
      for (let t = 0; t < 2; t++) { const s = this.k[t], c = s & 7; if (s < 0) continue; if (c > 2 && c < 5) continue; let v = 0; for (let f = Math.max(0, c - 1); f <= Math.min(7, c + 1); f++) { const x = (s >> 4) * 16 + f + (t ? 16 : -16), y = x + (t ? 16 : -16), me = P + t * 8; if (!(x & 0x88) && b[x] === me) v += 12; else if (!(y & 0x88) && b[y] === me) v += 6; else v -= 10; } mg += t ? -v : v; }
      if (bw > 1) { mg += 30; eg += 45; } if (bb > 1) { mg -= 30; eg -= 45; }
      if (ph < 9 && Math.abs(eg) > 350) { const w = eg > 0 ? 0 : 1, l = this.k[w ^ 1], a = this.k[w], dc = Math.max(Math.abs((l & 7) - 3.5), Math.abs((l >> 4) - 3.5)) * 12, dk = 14 - Math.abs((l & 7) - (a & 7)) - Math.abs((l >> 4) - (a >> 4)); eg += (w ? -1 : 1) * (dc + dk * 5); }
      ph = Math.min(24, ph); const v = (mg * ph + eg * (24 - ph)) / 24; return Math.round(this.t ? -v : v) + 8;
    }
  }

  /* ---------- search ---------- */
  const MATE = 30000, SZ = 1 << 18, tk = new Int32Array(SZ), tk1 = new Int32Array(SZ), tm = new Int32Array(SZ), tv = new Int16Array(SZ), td = new Int8Array(SZ), tf = new Int8Array(SZ), HI = new Int32Array(16 * 128);
  let nodes = 0, stop = 0, lim = 0, KI = [];
  const mvv = (g, m) => { const c = g.b[m >> 7 & 127] & 7, pr = m >> 14 & 7; return c || pr || m >> 17 === 1 ? 1e6 + VAL[c || (m >> 17 === 1 ? P : 0)] % 20000 * 10 - (g.b[m & 127] & 7) + VAL[pr] : 0; };
  function qs(g, a, b, d) { nodes++; const ck = g.check(); let v = -MATE; if (!ck || d < -6) { v = g.evals(); if (v >= b) return v; if (v > a) a = v; if (d < -6) return v; }
    const L = g.gen(!ck), S = L.map(m => mvv(g, m)); let n = 0; for (let i = 0; i < L.length; i++) { let j = i; for (let k = i + 1; k < L.length; k++) if (S[k] > S[j]) j = k; const m = L[j]; L[j] = L[i]; S[j] = S[i]; if (!ck && v + 200 + VAL[g.b[m >> 7 & 127] & 7] % 20000 + VAL[m >> 14 & 7] < a) continue; if (!g.make(m)) continue; n++; const w = -qs(g, -b, -a, d - 1); g.undo(); if (w > v) { v = w; if (w > a) { a = w; if (a >= b) return v; } } }
    return ck && !n ? -MATE + 60 : v; }
  function ab(g, a, b, d, ply, nul) {
    if (nodes > lim) { stop = 1; return 0; } if (ply && (g.h >= 100 || g.reps() > 1 || g.bare())) return 0; const ck = g.check(); if (ck) d++; if (d <= 0) return qs(g, a, b, 0); nodes++;
    const i = g.z1 & SZ - 1; let hm = 0; if (tk[i] === g.z2 && tk1[i] === g.z1) { hm = tm[i]; if (ply && td[i] >= d && b - a < 2) { let v = tv[i]; if (v > MATE - 200) v -= ply; else if (v < -MATE + 200) v += ply; if (tf[i] === 0 || (tf[i] === 1 && v >= b) || (tf[i] === 2 && v <= a)) return v; } }
    if (nul && !ck && d >= 3 && b < MATE - 200) { let big = false; for (let s = 0; s < 120 && !big; s++) { if (s & 0x88) { s += 7; continue; } const p = g.b[s]; big = p && p >> 3 === g.t && (p & 7) > 1 && (p & 7) < 6; } if (big && g.evals() >= b) { const e = g.e, z1 = g.z1, z2 = g.z2; g.t ^= 1; g.z1 ^= Z1[0]; g.z2 ^= Z2[0]; if (e >= 0) { g.z1 ^= Z1[20 + (e & 7)]; g.z2 ^= Z2[20 + (e & 7)]; } g.e = -1; const v = -ab(g, -b, -b + 1, d - 3, ply + 1, false); g.t ^= 1; g.e = e; g.z1 = z1; g.z2 = z2; if (stop) return 0; if (v >= b) return v; } }
    const L = g.gen(), kl = KI[ply] || (KI[ply] = [0, 0]), S = L.map(m => m === hm ? 1e9 : mvv(g, m) || (m === kl[0] ? 9e5 : m === kl[1] ? 8e5 : HI[g.b[m & 127] * 128 + (m >> 7 & 127)])); let best = -MATE, bm = 0, a0 = a, n = 0;
    for (let q = 0; q < L.length; q++) { let j = q; for (let k = q + 1; k < L.length; k++) if (S[k] > S[j]) j = k; const m = L[j], sc = S[j]; L[j] = L[q]; S[j] = S[q]; if (!g.make(m)) continue; n++; let v;
      if (n === 1) v = -ab(g, -b, -a, d - 1, ply + 1, true); else { const r = d >= 3 && n > 4 && sc < 8e5 && !ck && !g.check() ? (n > 12 ? 2 : 1) : 0; v = -ab(g, -a - 1, -a, d - 1 - r, ply + 1, true); if (v > a && r) v = -ab(g, -a - 1, -a, d - 1, ply + 1, true); if (v > a && v < b) v = -ab(g, -b, -a, d - 1, ply + 1, true); }
      g.undo(); if (stop) return 0; if (v > best) { best = v; bm = m; if (v > a) { a = v; if (a >= b) { if (sc < 1e6 && m !== kl[0]) { kl[1] = kl[0]; kl[0] = m; } if (sc < 1e6) { const h = g.b[m & 127] * 128 + (m >> 7 & 127); HI[h] = Math.min(7e5, HI[h] + d * d); } break; } } } }
    if (!n) return ck ? -MATE + ply : 0; let s = best; if (s > MATE - 200) s += ply; else if (s < -MATE + 200) s -= ply; tk[i] = g.z2; tk1[i] = g.z1; tm[i] = bm; td[i] = d; tv[i] = s; tf[i] = best >= b ? 1 : best <= a0 ? 2 : 0; return best;
  }
  /** Best moves with scores: [{m, v, pv}] for the side to move. o: {depth, nodes, multi} */
  function search(g, o = {}) {
    const root = g.legal(); if (!root.length) return []; const multi = Math.min(o.multi || 1, root.length); lim = o.nodes || 2e5; nodes = 0; stop = 0; KI = []; HI.fill(0); if (o.fresh) tk.fill(0); let out = root.map(m => ({ m, v: 0 }));
    for (let d = 1; d <= (o.depth || 20); d++) { const res = []; for (const r of out) { const a = res.length < multi ? -MATE : res[multi - 1].v; g.make(r.m); let v = res.length < multi ? -ab(g, -MATE, MATE, d - 1, 1, true) : -ab(g, -a - 1, -a, d - 1, 1, true); if (!stop && res.length >= multi && v > a) v = -ab(g, -MATE, -a, d - 1, 1, true); g.undo(); if (stop) break; if (res.length < multi || v > a) { res.push({ m: r.m, v }); res.sort((x, y) => y.v - x.v); if (res.length > multi) res.length = multi; } }
      if (stop && !(d === 1)) break; const top = new Set(res.map(r => r.m)); out = res.concat(out.filter(r => !top.has(r.m))); out.done = d; if (res[0].v > MATE - 200 && MATE - res[0].v <= d) break; }
    const n = out.done || 1; out.length = multi; for (const r of out) r.pv = line(g, r.m, n); out.depth = n; out.nodes = nodes; return out;
  }
  function line(g, m, n) { const L = [m]; let k = 1; g.make(m); while (L.length < n) { const i = g.z1 & SZ - 1; if (tk[i] !== g.z2 || tk1[i] !== g.z1 || !tm[i] || !g.legal().includes(tm[i])) break; L.push(tm[i]); g.make(tm[i]); k++; if (g.reps() > 1) break; } while (k--) g.undo(); return L; }
  /** Moves until mate for a score (positive: the side to move mates), or 0. */
  const mateIn = v => v > MATE - 200 ? Math.ceil((MATE - v) / 2) : v < -MATE + 200 ? -Math.ceil((MATE + v) / 2) : 0;
  return { Game, search, mateIn, sq, nm, START, VAL, CH, MATE, DB, DR, DN, DK };
})();
if (typeof module !== 'undefined') module.exports = CE;
