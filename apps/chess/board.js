'use strict';
/* Our own pieces and board. new CBoard(el, {onMove(uci), side}) */
(() => {
  const S = {
    p: '<circle cx="22.5" cy="14" r="6"/><path d="M15.5 22.5h14l-3 2.6c.4 5.4 2.2 8.2 5 10.4h-18c2.8-2.2 4.6-5 5-10.4z"/><path d="M10.5 40c0-3 1.6-4.5 4-4.5h16c2.4 0 4 1.5 4 4.5z"/>',
    r: '<path d="M10.5 8h5.6v3.6h3.6V8h5.6v3.6h3.6V8h5.6v9l-3.7 3.4H14.2L10.5 17z"/><path d="M15 20.4h15l1.6 12.8H13.4z"/><path d="M9.5 40v-3.6c0-2 1.2-3.2 3.2-3.2h19.6c2 0 3.2 1.2 3.2 3.2V40z"/>',
    n: '<path d="M12.8 35c-.2-7 2.6-10.6 7.4-14.6-2.8.5-4.4 1.8-6 3.7-1.3 1.5-3.4 1.6-4.6.2-1.1-1.3-1-3 .3-4.3l6.6-7c.5-2.500 1.500-4.300 3.400-5.700l1.600 3.300c7.800.500 12.800 6.100 12.600 14.600-.100 4-1 7-1.400 9.800z"/><path d="M9.500 40c0-3.200 1.300-5 4-5h19c2.700 0 4 1.800 4 5z"/><circle class="e" cx="18.300" cy="15.300" r="1.400"/>',
    b: '<circle cx="22.5" cy="7.600" r="2.800"/><path d="M22.500 10c5.500 4 8.300 7.900 8.300 12.300 0 3.700-2 6.300-4.600 8h-7.400c-2.600-1.700-4.600-4.300-4.600-8 0-4.400 2.800-8.300 8.300-12.300z"/><path class="l" d="M24.800 14.500l-4.300 7"/><path d="M16.800 30.300h11.400l1.300 4.200h-14z"/><path d="M9.500 40c.300-3.600 2.300-5.500 6-5.500h14c3.700 0 5.700 1.900 6 5.500z"/>',
    q: '<path d="M8 13.500l5.200 6.500 2.600-10.300 4.300 9.300 2.400-11.500 2.400 11.500 4.300-9.300 2.600 10.300 5.200-6.500-3.800 18.500H11.800z"/><circle cx="7.600" cy="12" r="2.200"/><circle cx="15.400" cy="8.300" r="2.200"/><circle cx="22.500" cy="6" r="2.400"/><circle cx="29.600" cy="8.300" r="2.200"/><circle cx="37.400" cy="12" r="2.200"/><path d="M9.500 40v-3.500c0-2.800 1.500-4.500 4-4.500h18c2.500 0 4 1.700 4 4.500V40z"/>',
    k: '<path d="M20.700 3.500h3.600v3.200h3.200v3.400h-3.200v4h-3.600v-4h-3.200V6.700h3.200z"/><path d="M22.500 13.500c3-1.800 13.500-2.300 13.500 6 0 5.500-4.500 8-5.500 12.500h-16C13.500 27.500 9 25 9 19.500c0-8.300 10.500-7.800 13.500-6z"/><path class="l" d="M22.500 17v11"/><path d="M9.500 40v-3.500c0-2.800 1.500-4.500 4-4.500h18c2.500 0 4 1.700 4 4.500V40z"/>',
  };
  const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const svg = (c, k) => `<svg viewBox="0 0 45 45" class="pc k${c}" aria-hidden="true">${S[k]}</svg>`;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  class CBoard {
    constructor(el, o = {}) { this.o = o; this.flip = o.side === 1; this.on = false; this.sel = -1; el.classList.add('cb'); el.innerHTML = ''; this.el = el; this.sq = {}; this.ps = new Map(); const gr = mk('div', 'cb-g'); el.append(gr); this.gr = gr;
      for (let i = 0; i < 64; i++) { const b = mk('button', 'sq'); b.type = 'button'; gr.append(b); b.dataset.i = i; }
      this.ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.ov.setAttribute('viewBox', '0 0 80 80'); this.ov.setAttribute('class', 'cb-a'); this.ov.setAttribute('aria-hidden', 'true'); this.pl = mk('div', 'cb-p'); el.append(this.pl, this.ov); this.lay();
      gr.addEventListener('click', e => { if (this.drg) { this.drg = 0; return; } const b = e.target.closest('.sq'); if (b) this.tap(+b.dataset.s); });
      gr.addEventListener('pointerdown', e => { const b = e.target.closest('.sq'); this.drg = 0; if (!b || !this.on || e.button) return; const s = +b.dataset.s; if (!this.mine(s)) return; const p = this.ps.get(s); if (!p) return; const r = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY; let moved = false;
        const mv = q => { if (!moved && Math.hypot(q.clientX - x0, q.clientY - y0) < 6) return; if (!moved) { moved = true; this.pick(s); p.classList.add('drag'); } p.style.transform = `translate(${(q.clientX - r.left) / r.width * 800 - 50}%,${(q.clientY - r.top) / r.height * 800 - 50}%)`; };
        const up = q => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!moved) return; this.drg = 1; setTimeout(() => { this.drg = 0; }, 60); p.classList.remove('drag'); const c = Math.floor((q.clientX - r.left) / r.width * 8), w = Math.floor((q.clientY - r.top) / r.height * 8), t = c < 0 || c > 7 || w < 0 || w > 7 || q.type === 'pointercancel' ? -1 : this.at(w * 8 + c); if (t >= 0 && this.can.has(t)) this.go(s, t, true); else { this.place(p, s); this.unpick(); } };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
    }
    at(i) { if (this.flip) i = 63 - i; return (i >> 3) * 16 + (i & 7); }
    lay() { [...this.gr.children].forEach((b, i) => { const s = this.at(i); b.dataset.s = s; this.sq[s] = b; b.classList.toggle('dk', ((s >> 4) + (s & 7)) % 2 === 1); b.dataset.r = i % 8 === 0 ? 8 - (s >> 4) : ''; b.dataset.f = i > 55 ? 'abcdefgh'[s & 7] : ''; }); }
    place(p, s) { let c = s & 7, r = s >> 4; if (this.flip) { c = 7 - c; r = 7 - r; } p.style.transform = `translate(${c * 100}%,${r * 100}%)`; }
    /** Show a position. last: uci of the move that led to it (the piece slides). */
    show(g, last) { this.g = g; const old = this.ps, now = new Map(), un = []; let f = -1, t = -1; if (last) { f = CE.sq(last.slice(0, 2)); t = CE.sq(last.slice(2, 4)); }
      for (let s = 0; s < 128; s++) { if (s & 0x88 || !g.b[s]) continue; const id = g.b[s], o = old.get(s); if (o && +o.dataset.p === id && s !== t) { now.set(s, o); old.delete(s); } else un.push([s, id]); }
      for (const [s, id] of un) { let o = null, k = null; if (s === t && old.get(f)) { k = f; o = old.get(f); } else for (const [q, e] of old) if (+e.dataset.p === id && q !== t) { k = q; o = e; break; } if (o) old.delete(k); else { o = mk('div', 'cb-i'); this.place(o, s); this.pl.append(o); } if (+o.dataset.p !== id) { o.dataset.p = id; o.innerHTML = svg(id > 8 ? 'b' : 'w', 'pnbrqk'[(id & 7) - 1]); } now.set(s, o); }
      old.forEach(e => e.remove()); this.ps = now; now.forEach((e, s) => this.place(e, s)); this.last = last; this.unpick(); const ck = g.check() ? g.k[g.t] : -1;
      for (const s in this.sq) { const b = this.sq[s], p = g.b[s]; b.classList.toggle('lm', +s === f || +s === t); b.classList.toggle('ck', +s === ck); b.classList.remove('hi', 'bad', 'good'); b.setAttribute('aria-label', CE.nm(+s) + (p ? ', ' + (p > 8 ? 'black ' : 'white ') + NAME['pnbrqk'[(p & 7) - 1]] : '')); } this.arrows([]); return this; }
    set side(v) { if (this.flip === (v === 1)) return; this.flip = v === 1; this.lay(); this.ps.forEach((e, s) => this.place(e, s)); }
    ask(fn) { this.on = !!fn; this.fn = fn; this.el.classList.toggle('mine', this.on); if (!fn) this.unpick(); }
    mine(s) { const p = this.g && this.g.b[s]; return p && p >> 3 === this.g.t; }
    pick(s) { this.unpick(); this.sel = s; this.can = new Set(this.g.legal().filter(m => (m & 127) === s).map(m => m >> 7 & 127)); this.sq[s].classList.add('sel'); this.can.forEach(t => this.sq[t].classList.add(this.g.b[t] ? 'cap' : 'dot')); }
    unpick() { this.sel = -1; this.can = new Set(); for (const s in this.sq) this.sq[s].classList.remove('sel', 'dot', 'cap'); }
    tap(s) { if (!this.on) return; if (this.sel >= 0 && this.can.has(s)) return this.go(this.sel, s); if (this.sel === s) return this.unpick(); if (this.mine(s)) this.pick(s); else this.unpick(); }
    async go(f, t) { const g = this.g, L = g.legal().filter(m => (m & 127) === f && (m >> 7 & 127) === t); if (!L.length) return; let u = CE.nm(f) + CE.nm(t); this.unpick(); if (L.length > 1) { const k = await this.promo(g.t); if (!k) { this.show(g, this.last); return; } u += k; } const fn = this.fn; this.ask(null); fn(u); }
    promo(t) { return new Promise(ok => { const d = mk('div', 'cb-pr'); d.append(mk('b', '', 'Choose a piece')); for (const k of 'qrbn') { const b = mk('button'); b.type = 'button'; b.setAttribute('aria-label', NAME[k]); b.innerHTML = svg(t ? 'b' : 'w', k); b.onclick = () => { d.remove(); ok(k); }; d.append(b); } const x = mk('button', 'x', 'Back'); x.type = 'button'; x.onclick = () => { d.remove(); ok(''); }; d.append(x); this.el.append(d); }); }
    mark(s, c) { this.sq[typeof s === 'string' ? CE.sq(s) : s].classList.add(c); }
    arrows(L, cls = '') { this.ov.innerHTML = L.map(u => { const p = q => { const s = CE.sq(q); let c = s & 7, r = s >> 4; if (this.flip) { c = 7 - c; r = 7 - r; } return [c * 10 + 5, r * 10 + 5]; }, [x, y] = p(u.slice(0, 2)), [a, b] = p(u.slice(2, 4)), d = Math.hypot(a - x, b - y) || 1, ux = (a - x) / d, uy = (b - y) / d, ex = a - ux * 4.200, ey = b - uy * 4.200; return `<g class="${cls}"><line x1="${x + ux * 2}" y1="${y + uy * 2}" x2="${ex}" y2="${ey}"/><path d="M${a - ux * .800} ${b - uy * .800}L${ex - uy * 2.600} ${ey + ux * 2.600}L${ex + uy * 2.600} ${ey - ux * 2.600}z"/></g>`; }).join(''); }
  }
  window.CBoard = CBoard; CBoard.svg = svg; CBoard.NAME = NAME;
})();
