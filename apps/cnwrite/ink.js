/* 田字格: one Chinese character written with the finger, a pen or the mouse; every stroke is checked for its place, its direction and its order.
 * Stroke shapes: hanzi-writer-data (Make Me a Hanzi), from Arphic fonts, see strokes/LICENSE.txt. */
window.INK = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; }, mem = {}; let uid = 0;
  const load = ch => mem[ch] || (mem[ch] = fetch(`strokes/${ch.codePointAt(0).toString(16)}.json`).then(r => { if (!r.ok) throw new Error('no strokes ' + ch); return r.json(); }).catch(e => { delete mem[ch]; throw e; }));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), len = p => p.reduce((s, q, i) => s + (i ? dist(q, p[i - 1]) : 0), 0);
  /** n points at equal steps along a line */
  function even(p, n) { const L = len(p), o = [p[0]]; if (L < 1) return Array.from({ length: n }, () => p[0]); let need = L / (n - 1), run = 0; for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; let d = dist(a, b); while (run + d >= need - 1e-6 && o.length < n - 1) { const t = (need - run) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); d = dist(a, b); run = 0; if (d < 1e-6) break; } run += d; } while (o.length < n) o.push(p[p.length - 1]); return o; }
  /** How far a drawn line is from a stroke: 0 = the same. Units: the square is 1024 wide. */
  function far(u, m) {
    const N = 16, a = even(u, N), b = even(m, N), la = len(u), lb = len(m), mid = p => [p.reduce((s, q) => s + q[0], 0) / N, p.reduce((s, q) => s + q[1], 0) / N], ca = mid(a), cb = mid(b);
    const place = dist(ca, cb), shape = a.reduce((s, q, i) => s + Math.hypot(q[0] - ca[0] - b[i][0] + cb[0], q[1] - ca[1] - b[i][1] + cb[1]), 0) / N; let dir = 0; for (let i = 1; i < N; i++) { const x = a[i][0] - a[i - 1][0], y = a[i][1] - a[i - 1][1], v = b[i][0] - b[i - 1][0], w = b[i][1] - b[i - 1][1]; dir += (x * v + y * w) / ((Math.hypot(x, y) * Math.hypot(v, w)) || 1); } dir /= N - 1;
    return { place, shape, dir, ratio: (la + 60) / (lb + 60), lb };
  }
  const fits = f => f.place < 190 && f.shape < 75 + f.lb * .16 && f.dir > (f.lb < 190 ? .1 : .45) && f.ratio > .42 && f.ratio < 2.3;
  const score = f => f.place + f.shape * 1.5 + (1 - f.dir) * 160;
  /** 'ok', 'back' (drawn the wrong way), 'order' (a later stroke), 'no' */
  function judge(u, ms, i) {
    if (len(u) < 12) return 'dot'; const f = far(u, ms[i]), me = score(f), later = ms.map((m, k) => k > i ? far(u, m) : null);
    if (fits(f)) return later.some(g => g && fits(g) && score(g) < me * .45 && me > 150) ? 'order' : 'ok';
    const r = far([...u].reverse(), ms[i]); if (fits(r) && f.lb > 150) return 'back'; return later.some(g => g && fits(g)) ? 'order' : 'no';
  }
  /** A square. opt: {trace, onMiss(kind, n), onHint()}. Returns {el, run() → {help}, hint(), demo(), again(), off()} */
  function box(ch, data, opt) {
    const id = 'k' + (++uid), svg = el('svg', { viewBox: '0 0 1024 1024', class: 'tian', role: 'img', 'aria-label': '田字格' }), g = el('g', { class: 'grid' }, svg); el('rect', { x: 8, y: 8, width: 1008, height: 1008 }, g); el('path', { d: 'M512 8v1008M8 512h1008' }, g);
    const wrap = el('g', { transform: 'translate(0,900) scale(1,-1)' }, svg), defs = el('defs', {}, wrap), ghost = el('g', { class: 'ghost' }, wrap), ink = el('g', { class: 'ink' }, wrap), show = el('g', { class: 'show' }, wrap), me = el('polyline', { class: 'me' }, svg);
    data.s.forEach((d, i) => { el('path', { d }, el('clipPath', { id: `${id}-${i}` }, defs)); if (opt.trace) el('path', { d }, ghost); });
    let i = 0, pts = null, pid = null, miss = 0, all = 0, help = false, busy = false, dead = false, end; const done = new Promise(r => { end = r; });
    /* one stroke drawn the way the hand goes */
    const play = (k, ms) => new Promise(ok => { const m = data.m[k], l = el('polyline', { points: m.map(q => q.join(',')).join(' '), 'clip-path': `url(#${id}-${k})` }, show), L = len(m) + 200; l.style.strokeDasharray = `${L} ${L}`; const a = l.animate ? l.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, fill: 'forwards', easing: 'ease-in-out' }) : null; setTimeout(() => ok(l), a ? ms + 60 : 400); });
    async function demo() { if (busy) return; busy = true; show.textContent = ''; for (let k = 0; k < data.s.length && !dead; k++) await play(k, Math.min(700, 260 + len(data.m[k]) * .5)); await new Promise(r => setTimeout(r, 500)); show.textContent = ''; busy = false; }
    async function hint() { if (busy || i >= data.s.length) return; busy = true; if (!opt.trace) { help = true; if (opt.onHint) opt.onHint(); } const l = await play(i, 600); await new Promise(r => setTimeout(r, 350)); l.remove(); busy = false; }
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, 900 - (e.clientY - r.top) / r.height * 1024]; }, line = () => me.setAttribute('points', pts ? pts.map(q => `${q[0]},${900 - q[1]}`).join(' ') : '');
    svg.addEventListener('pointerdown', e => { if (busy || dead || i >= data.s.length || pid !== null || e.button > 0) return; e.preventDefault(); pid = e.pointerId; try { svg.setPointerCapture(pid); } catch (x) { /* a test event */ } pts = [at(e)]; line(); });
    svg.addEventListener('pointermove', e => { if (e.pointerId !== pid || !pts) return; e.preventDefault(); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(x => { const q = at(x); if (dist(q, pts[pts.length - 1]) > 4) pts.push(q); }); line(); });
    const up = e => { if (e.pointerId !== pid) return; pid = null; const u = pts; pts = null; line(); if (!u || e.type === 'pointercancel') return; take(u); }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    ['touchstart', 'touchmove'].forEach(n => svg.addEventListener(n, e => e.preventDefault(), { passive: false }));
    function take(u) {
      const r = judge(u, data.m, i); if (r === 'dot') return; if (r === 'ok') { el('path', { d: data.s[i], class: 'new' }, ink); i++; miss = 0; if (opt.onStroke) opt.onStroke(i, data.s.length); if (i === data.s.length) { svg.classList.add('full'); setTimeout(() => end({ help, miss: all }), 420); } return; }
      miss++; all++; svg.classList.remove('bad'); svg.getBoundingClientRect(); svg.classList.add('bad'); if (opt.onMiss) opt.onMiss(r, miss); if (miss >= 3) { miss = 0; hint(); }
    }
    return { el: svg, done, demo, hint, again: () => { if (i >= data.s.length || busy) return; i = 0; miss = 0; ink.textContent = ''; if (opt.onStroke) opt.onStroke(0, data.s.length); }, off: () => { dead = true; }, take, get at() { return i; } };
  }
  /** The square for his own handwriting: no order, no direction, no place. He says when it is finished, then the whole shape is looked at.
   * opt: {onLook(result, misses), onHint(), onInk(lines)}. done → {help, miss} */
  function free(ch, data, opt) {
    const svg = el('svg', { viewBox: '0 0 1024 1024', class: 'tian', role: 'img', 'aria-label': '田字格' }), g = el('g', { class: 'grid' }, svg); el('rect', { x: 8, y: 8, width: 1008, height: 1008 }, g); el('path', { d: 'M512 8v1008M8 512h1008' }, g);
    const ghost = el('g', { class: 'ghost', transform: 'translate(0,900) scale(1,-1)' }, svg), mine = el('g', { class: 'mine' }, svg); data.s.forEach(d => el('path', { d }, ghost)); ghost.style.display = 'none';
    let lines = [], cur = null, pid = null, miss = 0, help = false, busy = false, dead = false, end; const done = new Promise(r => { end = r; }), rest = ms => new Promise(r => setTimeout(r, ms));
    const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1024, 900 - (e.clientY - r.top) / r.height * 1024]; }, put = l => l.node.setAttribute('points', l.map(q => `${q[0].toFixed(0)},${(900 - q[1]).toFixed(0)}`).join(' ')), told = () => { if (opt.onInk) opt.onInk(lines.length); };
    const clear = () => { lines = []; mine.textContent = ''; told(); };
    svg.addEventListener('pointerdown', e => { if (busy || dead || pid !== null || e.button > 0) return; e.preventDefault(); pid = e.pointerId; try { svg.setPointerCapture(pid); } catch (x) { /* a test event */ } cur = [at(e)]; cur.node = el('polyline', {}, mine); put(cur); });
    svg.addEventListener('pointermove', e => { if (e.pointerId !== pid || !cur) return; e.preventDefault(); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(x => { const q = at(x); if (dist(q, cur[cur.length - 1]) > 4) cur.push(q); }); put(cur); });
    const up = e => { if (e.pointerId !== pid) return; pid = null; const l = cur; cur = null; if (!l) return; if (e.type === 'pointercancel' || len(l) < 12) { l.node.remove(); return; } lines.push(l); told(); }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    ['touchstart', 'touchmove'].forEach(n => svg.addEventListener(n, e => e.preventDefault(), { passive: false }));
    async function hint() { if (busy || dead) return; busy = true; help = true; clear(); if (opt.onHint) opt.onHint(); ghost.style.display = ''; await rest(2600); ghost.style.display = 'none'; busy = false; }
    async function look() {
      if (busy || dead || !lines.length) return; busy = true; const r = SHAPE.look(lines, ch); if (r.ok) { svg.classList.add('full'); opt.onLook(r, miss); await rest(900); return end({ help, miss }); }
      miss++; svg.classList.add('wrong'); opt.onLook(r, miss); await rest(1900); svg.classList.remove('wrong'); if (dead) return; busy = false; if (miss >= 5) return end({ help: true, miss }); if (miss >= 2) hint(); else clear();
    }
    const copy = () => { const s = el('svg', { viewBox: '0 0 1024 1024', 'aria-hidden': 'true', class: 'mine' }); lines.forEach(l => s.append(l.node.cloneNode())); return s; };
    return { el: svg, done, look, hint, copy, back: () => { if (!busy && lines.length) { lines.pop().node.remove(); told(); } }, again: () => { if (!busy) clear(); }, off: () => { dead = true; }, lines: () => lines };
  }
  /** a finished character, small */
  const small = d => { const s = el('svg', { viewBox: '0 0 1024 1024', 'aria-hidden': 'true' }), g = el('g', { transform: 'translate(0,900) scale(1,-1)' }, s); d.s.forEach(p => el('path', { d: p }, g)); return s; };
  return { load, box, free, small, judge, far, fits };
})();
