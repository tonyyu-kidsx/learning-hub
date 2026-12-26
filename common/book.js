'use strict';
/* Textbook look for Jacob SSP S3-S4 Studies and Joshua's Exam Papers (with book.css):
 *  - KXBook.watch(root, { maths, science }): typesets fractions, indices, variables and small tables ("a | b" lines) in everything the app shows;
 *  - KXBook.example(text, n, t): "Worked Example 1", question, Solution, working line by line;
 *  - KXBook.fig(spec): a printed-style figure for a question (geometry, bar graph, solids, magnets ...). Never shows the answer. */
(function () {
  const S = window.KXScene, { el, txt, line, path, rect, circ, g, P, arrow, C, formula } = S;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  /* ---------- typesetting ---------- */
  const NOT = new Set('a an am as at be by do go he if in is it me my no of on or ox so to up us we i id ie eg vs ok mr ms dr'.split(' '));
  const UNIT = /^(?:km|m|cm|mm|g|kg|mg|s|h|min|ml|l|ℓ|J|kJ|kcal|units?|rad)[²³]?$/, OP = /^(?:[=+−×÷<>≤≥≈±]|-)$/, SPLIT = /^([(\[‘“"']*)(.*?)([.,;:?!’”"']*)$/;
  const word = w => {
    if (OP.test(w)) return 'op'; const c = (w.match(SPLIT) || [])[2] ? w.replace(/[.,;:?!’”"']+$/, '').replace(/^[‘“"']+/, '') : ''; if (!c) return '';
    if (/^[−-]?\$?\d[\d,.]*(?:%|°|¢|ℓ|[a-z]{1,2}[²³]?)?$/.test(c)) return 'num'; if (UNIT.test(c)) return 'unit'; if (/^_{2,}$/.test(c)) return 'num';
    if (!/^[\d()[\]a-zA-Zαβθπ√⅓⅔½¼¾²³⁴⁰¹⁵-⁹⁻ⁿˣ₀-₉ₙ^+\-−×÷/=.°%_$]+$/.test(c)) return '';
    const runs = c.match(/[a-zA-Z]+/g) || []; if (runs.some(r => r.length > 2 && !/^(sin|cos|tan|xyz|abc|bcx)$/.test(r))) return ''; if (/^[a-zA-Z]+$/.test(c) && NOT.has(c.toLowerCase()) && c !== 'a' && c !== 'A') return '';
    const sl = c.replace(/^\((?=[^()]*$)|^([^()]*)\)$/, '$1').split('/'); if (sl.length > 1) { if (sl.length > 2 || sl.some(x => !x) || /^[a-zA-Z]{2,}[²³]?$/.test(sl[0]) || /^(m|g|n|w)$/.test(sl[0]) && /^[a-zA-Z]+[²³]?$/.test(sl[1])) return ''; return 'strong'; }
    return /[\^²³⁴ⁿˣ√]/.test(c) && /[a-zA-Z\d)]/.test(c) ? 'strong' : 'term';
  };
  const even = s => { let n = 0; for (const c of s) { if (c === '(' || c === '[') n++; if (c === ')' || c === ']') if (--n < 0) return false; } return !n; };
  /** One line of text → nodes, or null when there is nothing to typeset. */
  function inline(t, o) {
    if (o.tables) return null;
    const W = t.split(/([ \u00a0]+)/), K = W.map((w, i) => i % 2 ? 'sp' : word(w)), out = []; let buf = '', hit = false;
    const flush = () => { if (buf) out.push(document.createTextNode(buf)); buf = ''; }, end = w => /[.,;:?!’”"']$/.test(w);
    for (let i = 0; i < W.length; i++) {
      if (K[i] && K[i] !== 'sp' && !(K[i] === 'unit')) {
        let j = i, last = -1; while (j < W.length && (K[j] === 'sp' ? j > i : K[j])) { if (K[j] !== 'sp') { last = j; if (end(W[j])) break; } j++; }
        while (last > i && K[last] === 'op') last -= 2;
        let s = W.slice(i, last + 1).join(''); const ks = K.slice(i, last + 1), strong = ks.includes('strong'), op = ks.some((k, n) => k === 'op' && n > 0) && ks.some(k => k === 'term' || k === 'strong' || k === 'num');
        let head = '', tail = ''; const m = s.match(/[.,;:?!’”"']+$/); if (m) { tail = m[0]; s = s.slice(0, -tail.length); } const h = s.match(/^[‘“"']+/); if (h) { head = h[0]; s = s.slice(head.length); }
        if (!even(s)) { if (s[0] === '(' && even(s.slice(1))) { head += '('; s = s.slice(1); } else if (/\)$/.test(s) && even(s.slice(0, -1))) { tail = ')' + tail; s = s.slice(0, -1); } }
        if (last >= i && (strong || op) && !/[³⁴ⁿ]√/.test(s) && even(s) && !(o.science && /[A-Z]/.test(s)) && (o.vars || /\d+\s*\/|_\s*\/|\/\s*_/.test(s))) {
          buf += head; flush(); const e = formula(s.replace(/²/g, '^2').replace(/³/g, '^3').replace(/\[/g, '(').replace(/\]/g, ')').replace(/([a-zA-Z\d)])√/g, '$1 √').replace(/√\(/g, 'sqrt(').replace(/√(\d[\d.]*|[a-zA-Z])/g, 'sqrt($1)')); e.classList.add('mx'); out.push(e); buf = tail; hit = true; i = last; continue; }
        if (o.vars && !o.science && /^[(‘“"']*[b-hj-zθ][).,;:?!’”"']*$/.test(W[i]) && K[i - 2] !== 'num') { const q = W[i].match(/^(\W*)(\w|θ)(.*)$/); if (q) { buf += q[1]; flush(); out.push(mk('i', 'mx fv', q[2])); buf = q[3]; hit = true; continue; } }
      }
      buf += W[i];
    }
    if (!hit) return null; flush(); return out;
  }
  function nodes(t, o) {
    if (o.tables && !/\S \| \S/.test(t)) return null;
    const L = t.split('\n'), out = []; let hit = false, tb = [];
    const table = () => { if (!tb.length) return; const rows = tb; tb = []; if (rows.length < 2) { out.push(document.createTextNode(rows[0] + '\n')); return; } hit = true; const T = mk('table', 'mx booktab'); rows.forEach((r, i) => { const tr = mk('tr'); r.split('|').forEach(c => { const d = mk(i ? 'td' : 'th'); d.append(...(inline(c.trim(), o) || [c.trim()])); tr.append(d); }); T.append(tr); }); if (out.length && out[out.length - 1].nodeType === 3) out[out.length - 1].textContent = out[out.length - 1].textContent.replace(/\n$/, ''); out.push(T); };
    L.forEach((l, i) => { if (/\S \| \S/.test(l)) { tb.push(l); return; } table(); const n = inline(l, o); if (n) { hit = true; out.push(...n); } else out.push(document.createTextNode(l)); if (i < L.length - 1) out.push(document.createTextNode('\n')); }); table();
    return hit ? out : null;
  }
  const SKIP = '.mx,.btn,svg,input,textarea,script,style,.kxf,.cvb,select,.nomx';
  function typeset(root, o) {
    if (!root || root.nodeType !== 1 || root.closest(SKIP)) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), A = []; while (w.nextNode()) A.push(w.currentNode);
    A.forEach(n => { if (!/[\d²√=/|]|\b[b-hj-z]\b/.test(n.data)) return; try { const r = nodes(n.data, o); if (r) n.replaceWith(...r); } catch (e) { /* the plain text stays */ } });
  }
  /** opt(): { vars, science } for what is on the page now, or null for no typesetting (languages). */
  function watch(root, opt) {
    const run = L => { const o = opt(); if (o) L.forEach(n => typeset(n, o)); };
    new MutationObserver(M => { const L = new Set(); M.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.isConnected && !n.closest('.mx')) L.add(n); else if (n.nodeType === 3 && n.parentElement && n.isConnected && !n.parentElement.closest(SKIP)) L.add(n.parentElement); })); if (L.size) run([...L]); }).observe(root, { childList: true, subtree: true }); run([root]);
  }

  /* ---------- worked example ---------- */
  function example(text, t, n) {
    const L = String(text).split('\n').map(s => s.trim().replace(/^(?:question|line \d+|step \d+|solution|q)\s*[:.]\s*/i, '')).filter(Boolean), e = mk('div', 'example'); e.append(mk('b', 'exh', n ? `${t.example} ${n}` : t.example));
    if (L.length > 1 && t.solution) { e.append(mk('p', 'exq', L[0]), mk('span', 'exs', t.solution)); L.shift(); } const w = mk('div', 'exw'); L.forEach(s => w.append(mk('p', '', s))); e.append(w); return e;
  }

  /* ---------- figures for questions ---------- */
  const F = {}, sv = (w, h, ...k) => el('svg', { viewBox: `0 0 ${w} ${h}`, class: 'kxs', role: 'img', style: `max-width:${w}px` }, ...k), T = (s, x, y, a) => txt(s, x, y, { size: 17, w: 500, ...a });
  const uv = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  /** Geometry. p: { A: [x, y] } (y up) · s: ['AB', 'CD-' dashed, 'EF>' parallel mark] · c: [['O', r]] · a: [['ABC', '38°']] at B, 'R' as third = reflex · r: ['ABC'] right angle · l: [['AB', '6 cm']] · fill: ['ABC'] tint · sec: ['OAB'] sector · hide: 'XY' · dot: 'O' · nts */
  F.geo = d => {
    const p = d.p, ks = Object.keys(p), xs = [], ys = []; ks.forEach(k => { xs.push(p[k][0]); ys.push(p[k][1]); }); (d.c || []).forEach(([o, r]) => { xs.push(p[o][0] - r, p[o][0] + r); ys.push(p[o][1] - r, p[o][1] + r); });
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((d.w || 340) / (x1 - x0 || 1), (d.h || 220) / (y1 - y0 || 1)), M = 46, W = (x1 - x0) * k + 2 * M, H = (y1 - y0) * k + 2 * M, X = q => [M + (q[0] - x0) * k, M + (y1 - q[1]) * k], at = c => X(p[c]), mid = [M + (x1 - x0) * k / 2, M + (y1 - y0) * k / 2], s = sv(Math.max(W, 180), H + (d.nts ? 22 : 0)), px = Math.max(0, ...(d.l || []).map(l => String(l[1]).length * 8.6 - 24)), pt = d.north ? 48 : 0; s.setAttribute('viewBox', `${-px} ${-pt} ${Math.max(W, 180) + 2 * px} ${H + (d.nts ? 22 : 0) + pt}`);
    (d.fill || []).forEach(f => s.append(el('path', { d: 'M' + [...f].map(c => at(c).join(' ')).join('L') + 'Z', fill: C.bl })));
    (d.sec || []).forEach(f => { const [o, a, b] = [...f].map(at), r = Math.hypot(a[0] - o[0], a[1] - o[1]), g1 = Math.atan2(o[1] - a[1], a[0] - o[0]), g2 = Math.atan2(o[1] - b[1], b[0] - o[0]), sw = (g2 - g1 + 2 * Math.PI) % (2 * Math.PI); s.append(el('path', { d: `M${o}L${a}A${r} ${r} 0 ${sw > Math.PI ? 1 : 0} 0 ${b}Z`, fill: C.bl, stroke: C.ink, 'stroke-width': 2, 'stroke-linejoin': 'round' })); });
    (d.arc || []).forEach(f => { const [o, a, b] = [...f].map(at), r = Math.hypot(a[0] - o[0], a[1] - o[1]), g1 = Math.atan2(o[1] - a[1], a[0] - o[0]), g2 = Math.atan2(o[1] - b[1], b[0] - o[0]), sw = (g2 - g1 + 2 * Math.PI) % (2 * Math.PI); s.append(path(`M${a}A${r} ${r} 0 ${sw > Math.PI + .001 ? 1 : 0} 0 ${b}`)); });
    (d.c || []).forEach(([o, r]) => s.append(circ(...at(o), r * k, { fill: 'none', stroke: C.ink, 'stroke-width': 2 })));
    (d.s || []).forEach(t => { const [a, b] = [at(t[0]), at(t[1])]; s.append(line(...a, ...b, t[2] === '-' ? { 'stroke-dasharray': '6 5', 'stroke-width': 2 } : {})); if (t[2] === '>') { const u = uv(a, b), m = [a[0] * .55 + b[0] * .45, a[1] * .55 + b[1] * .45]; s.append(path(`M${m[0] - u[0] * 7 - u[1] * 6} ${m[1] - u[1] * 7 + u[0] * 6}L${m}L${m[0] - u[0] * 7 + u[1] * 6} ${m[1] - u[1] * 7 - u[0] * 6}`, { 'stroke-width': 2 })); } });
    (d.r || []).forEach(t => { const b = at(t[1]), u = uv(b, at(t[0])), v = uv(b, at(t[2])), q = 13; s.append(path(`M${b[0] + u[0] * q} ${b[1] + u[1] * q}L${b[0] + (u[0] + v[0]) * q} ${b[1] + (u[1] + v[1]) * q}L${b[0] + v[0] * q} ${b[1] + v[1] * q}`, { 'stroke-width': 2 })); });
    (d.a || []).forEach(([t, lab, big]) => { const b = at(t[1]), u = uv(b, at(t[0])), v = uv(b, at(t[2])); let a = Math.atan2(-u[1], u[0]), e = Math.atan2(-v[1], v[0]), sw = (e - a + 2 * Math.PI) % (2 * Math.PI); if (sw > Math.PI !== (big === 'R')) { [a, e] = [e, a]; sw = 2 * Math.PI - sw; } const R = sw < .6 ? 38 : 24, pt = (r, z) => [b[0] + r * Math.cos(z), b[1] - r * Math.sin(z)], m = a + sw / 2, far = R + 13 + String(lab).length * (3.2 + 2.2 * Math.abs(Math.cos(m))); s.append(path(`M${pt(R, a)}A${R} ${R} 0 ${sw > Math.PI ? 1 : 0} 0 ${pt(R, a + sw)}`, { 'stroke-width': 1.8 })); s.append(T(lab, ...pt(far, m), { size: 16, halo: true })); });
    const cx = ks.reduce((q, c) => q + at(c)[0], 0) / ks.length, cy = ks.reduce((q, c) => q + at(c)[1], 0) / ks.length;
    (d.l || []).forEach(([t, lab, side]) => { const a = at(t[0]), b = at(t[1]), u = uv(a, b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let n = [-u[1], u[0]]; if (((m[0] + n[0] * 5 - cx) ** 2 + (m[1] + n[1] * 5 - cy) ** 2 < (m[0] - cx) ** 2 + (m[1] - cy) ** 2) !== (side === 'in')) n = [-n[0], -n[1]]; const q = 13 + Math.abs(n[0]) * (String(lab).length * 4.2); s.append(T(lab, m[0] + n[0] * q, m[1] + n[1] * q, { size: 16, halo: true })); });
    ks.filter(c => /^[A-Z]$/.test(c) && !(d.hide || '').includes(c)).forEach(c => { const q = at(c), o = d.c && d.c.length && c !== d.c[0][0] ? at(d.c[0][0]) : [cx, cy], u = d.c && c === d.c[0][0] ? (d.o || [0, 1]) : uv(o, q); if ((d.dot || '').includes(c)) s.append(circ(...q, 3.2, { fill: C.ink })); s.append(T(c, q[0] + u[0] * 17, q[1] + u[1] * 17, { it: true, size: 19, halo: true })); });
    if (d.north) d.north.split('').forEach(c => { const q = at(c); s.append(arrow(q[0], q[1], q[0], q[1] - 62, { color: C.ink, width: 2, head: 9 }), T('N', q[0], q[1] - 74, { size: 15 })); });
    if (d.nts) s.append(T('not drawn to scale', Math.max(W, 180) / 2, H + 8, { size: 13, fill: C.mute, style: 'font-style:italic' })); return s;
  };
  const box = (x, y, w, h, a) => rect(x, y, w, h, { fill: C.bl, 'stroke-width': 2, ...a });
  /** Rectangles next to each other: r: [{ w, h, a: 'A', u: 'cm', only: 'w' }] with their sides labelled */
  F.rects = d => { const m = Math.max(...d.r.map(r => r.w)), mh = Math.max(...d.r.map(r => r.h)), k = Math.min(190 / m, 150 / mh); let x = 20; const kids = []; d.r.forEach(r => { const w = r.w * k, h = r.h * k, y = 24 + (mh * k - h); kids.push(box(x, y, w, h)); if (r.a) kids.push(T(r.a, x + w / 2, y + h / 2)); if (r.only !== 'h') kids.push(T(r.t || `${r.w} ${r.u}`, x + w / 2, y + h + 18)); if (r.only !== 'w') kids.push(T(`${r.h} ${r.u}`, x + w + 10, y + h / 2, { anchor: 'start' })); x += w + 90; }); return sv(x, mh * k + 58, ...kids); };
  F.grid = d => { const c = 34, n = Math.max(...d.rows), k = []; d.rows.forEach((r, i) => { for (let j = 0; j < r; j++) k.push(box(12 + j * c, 12 + i * c, c, c, { rx: 0 })); }); return sv(n * c + 150, d.rows.length * c + 24, ...k, box(n * c + 40, 14, c, c, { rx: 0, fill: '#fff' }), T(d.key || '1 cm²', n * c + 82, 14 + c / 2, { anchor: 'start', size: 16 })); };
  /** Picture graph: rows: [['Park A', 6]], key */
  F.picto = d => { const lab = Math.max(...d.rows.map(r => r[0].length)) * 9 + 24, n = Math.max(...d.rows.map(r => r[1])), w = lab + n * 34 + 16, k = []; d.rows.forEach((r, i) => { const y = 14 + i * 44; k.push(rect(8, y, lab - 8, 44, { rx: 0, fill: '#fff', 'stroke-width': 1.5 }), rect(lab, y, w - lab - 8, 44, { rx: 0, fill: '#fff', 'stroke-width': 1.5 }), T(r[0], 18, y + 22, { anchor: 'start' })); for (let j = 0; j < r[1]; j++) k.push(sym(d.sym, lab + 22 + j * 34, y + 22)); }); const h = 14 + d.rows.length * 44; return sv(Math.max(w, 300), h + 40, ...k, T('Each', 14, h + 22, { anchor: 'start', size: 16 }), sym(d.sym, 70, h + 21), T(`stands for ${d.key}.`, 90, h + 22, { anchor: 'start', size: 16 })); };
  const sym = (s, x, y) => { const a = { fill: C.blue, stroke: C.ink, 'stroke-width': 1 }; if (s === 'star') return el('path', { d: 'M' + [...Array(10)].map((_, i) => P(x, y, i % 2 ? 5 : 12, 90 + i * 36).join(' ')).join('L') + 'Z', ...a }); if (s === 'tri') return el('path', { d: `M${x} ${y - 11}L${x + 12} ${y + 9}H${x - 12}Z`, ...a }); return el('rect', { x: x - 10, y: y - 10, width: 20, height: 20, ...a }); };
  /** Bar graph with a scale and no values on the bars: { title, y, top, step, bars: [['Mon', 40]] } */
  F.bargraph = d => { const L = 74, B = 270, H = 220, W = d.bars.length * 84 + 24, Y = v => B - v / d.top * H, k = []; for (let v = 0; v <= d.top; v += d.step) k.push(line(L, Y(v), L + W, Y(v), { stroke: C.line, 'stroke-width': 1.4 }), T(v, L - 9, Y(v), { anchor: 'end', size: 15 })); d.bars.forEach((b, i) => k.push(box(L + 30 + i * 84, Y(b[1]), 48, B - Y(b[1]), { rx: 0 }), T(b[0], L + 54 + i * 84, B + 19, { size: b[0].length > 9 ? 14 : 15 }))); k.push(line(L, B, L + W, B), line(L, Y(d.top) - 8, L, B), T(d.y, 0, 0, { size: 15, transform: `translate(18 ${B - H / 2}) rotate(-90)` })); return sv(L + W + 12, B + 38, ...k); };
  /** The papers used to describe their bar graphs in words: make the real graph from that text. */
  const graphOf = p => { const t = p.text, m = t.match(/marked ([\d, ]+)\./); if (!/^A bar graph/.test(t) || !m) return null; const N = m[1].split(',').map(Number), bars = [...t.matchAll(/^([^:\n]+): the bar (?:reaches (\d+)|ends halfway between (\d+) and (\d+))/gm)].map(q => [q[1], q[2] ? +q[2] : (+q[3] + +q[4]) / 2]); const y = (t.match(/how many (\w+(?: creams)?)/) || [])[1] || ''; return bars.length ? { f: 'bargraph', y: 'Number of ' + y, top: N[N.length - 1], step: N[1], bars } : null; };
  F.clock = d => { const c = 110, r = 92, k = [circ(c, c, r, { fill: '#fff', stroke: C.ink, 'stroke-width': 3 })]; for (let i = 0; i < 60; i++) k.push(line(...P(c, c, r - 3, i * 6), ...P(c, c, r - (i % 5 ? 8 : 13), i * 6), { 'stroke-width': i % 5 ? 1.2 : 2.2 })); for (let i = 1; i <= 12; i++) k.push(T(i, ...P(c, c, r - 25, 90 - i * 30), { size: 18 })); k.push(line(c, c, ...P(c, c, 42, 90 - (d.h % 12 + d.m / 60) * 30), { 'stroke-width': 7 }), line(c, c, ...P(c, c, 68, 90 - d.m * 6), { 'stroke-width': 4 }), circ(c, c, 5, { fill: C.ink })); return sv(220, 220, ...k); };
  F.solids = d => { const D = { cylinder: x => [path(`M${x} 40V110A34 11 0 0 0 ${x + 68} 110V40`, { fill: C.bl }), el('ellipse', { cx: x + 34, cy: 40, rx: 34, ry: 11, fill: '#fff', stroke: C.ink, 'stroke-width': 2 })], sphere: x => [circ(x + 36, 78, 38, { fill: C.bl, stroke: C.ink, 'stroke-width': 2 }), path(`M${x - 2} 78A38 11 0 0 0 ${x + 74} 78`, { 'stroke-width': 1.6 })], cone: x => [path(`M${x} 108L${x + 34} 30L${x + 68} 108A34 11 0 0 1 ${x} 108`, { fill: C.bl })], cube: x => [box(x, 54, 58, 58, { rx: 0 }), path(`M${x} 54L${x + 20} 34H${x + 78}L${x + 58} 54Z`, { fill: '#fff' }), path(`M${x + 58} 112L${x + 78} 92V34L${x + 58} 54Z`, { fill: '#fff' })], cuboid: x => [box(x - 4, 66, 76, 46, { rx: 0 }), path(`M${x - 4} 66L${x + 14} 46H${x + 90}L${x + 72} 66Z`, { fill: '#fff' }), path(`M${x + 72} 112L${x + 90} 92V46L${x + 72} 66Z`, { fill: '#fff' })] }; return sv(d.s.length * 128 + 10, 154, ...d.s.flatMap((s, i) => [...D[s](24 + i * 128), T(s, 60 + i * 128, 140, { size: 16 })])); };
  /** A length cut into parts: { parts: [['1 m 35 cm', 135], ['?', 365]], total } */
  F.strip = d => { const s = d.parts.reduce((t, q) => t + q[1], 0); let x = 20; const k = []; d.parts.forEach((q, i) => { const w = q[1] / s * 420; k.push(box(x, 44, w, 34, { rx: 0, fill: q[2] || (i % 2 ? '#fff' : C.bl) })); if (q[0]) k.push(T(q[0], x + w / 2, 61, { size: 16 })); x += w; }); if (d.total) k.push(path('M20 34V22H440V34', { 'stroke-width': 1.6 }), T(d.total, 230, 14, { halo: true, size: 16 })); return sv(460, 94, ...k); };
  F.slices = d => { const c = 100, k = [circ(c, c, 84, { fill: C.bl, stroke: C.ink, 'stroke-width': 2 })]; for (let i = 0; i < d.n; i++) { k.push(line(c, c, ...P(c, c, 84, 90 - i * 360 / d.n), { 'stroke-width': 1.6 })); if (d.num) k.push(T(i + 1, ...P(c, c, 58, 90 - (i + .5) * 360 / d.n))); } if (d.num) k.push(arrow(c, c + 6, c + 26, c - 30, { color: C.ink, width: 3, head: 11 })); return sv(200, 200, ...k); };
  F.dots = d => { const k = [line(20, 170, 60 * d.v.length + 20, 170)]; d.v.forEach((n, i) => { const x = 50 + i * 60; k.push(line(x, 166, x, 174), T(i, x, 190, { size: 16 })); for (let j = 0; j < n; j++) k.push(circ(x, 154 - j * 24, 7, { fill: C.ink })); }); return sv(60 * d.v.length + 40, 226, ...k, T(d.x, 30 * d.v.length + 20, 214, { size: 15 })); };
  /** Bar magnets: m: ['SN', 'NS'] with a gap; '?' for a pole that is asked; names below */
  const mag = (x, y, t, w = 130, a) => { const c = q => q === 'N' ? '#efc9c5' : q === 'S' ? '#cfe0f0' : '#fff'; return [rect(x, y, w / 2, 40, { rx: 0, fill: c(t[0]) }), rect(x + w / 2, y, w / 2, 40, { rx: 0, fill: c(t[1]) }), T(t[0], x + 18, y + 20, { w: 600 }), T(t[1], x + w - 18, y + 20, { w: 600 }), ...(a ? [T(a, x + w / 2, y + 60, { size: 16 })] : [])]; };
  F.magnets = d => { const k = []; let x = 16; d.m.forEach((t, i) => { k.push(...mag(x, 20, t, 130, (d.names || [])[i])); x += 130 + (d.gap || 46); }); return sv(x - (d.gap || 46) + 16, d.names ? 96 : 80, ...k); };
  F.hang = () => sv(260, 170, line(60, 14, 200, 14, { 'stroke-width': 4 }), line(130, 14, 130, 60, { 'stroke-width': 1.6 }), path('M130 60L88 92M130 60L172 92', { 'stroke-width': 1.6 }), ...mag(65, 92, 'NS'), T('bar magnet', 130, 152, { size: 16 }));
  F.pins = () => { const k = mag(80, 60, 'NS', 200); [0, 1, 2, 3, 4, 5].forEach(i => { k.push(line(62 - i * 3, 52 + i * 11, 80, 62 + i * 7, { 'stroke-width': 1.8 }), line(298 + i * 3, 52 + i * 11, 280, 62 + i * 7, { 'stroke-width': 1.8 })); }); return sv(360, 150, ...k); };
  F.coil = () => { const k = [rect(60, 46, 230, 14, { rx: 0, fill: '#d8dadd' }), rect(50, 38, 10, 30, { rx: 0, fill: '#d8dadd' }), path('M290 46L310 53L290 60Z', { fill: '#d8dadd' })]; for (let i = 0; i < 9; i++) k.push(path(`M${92 + i * 19} 66q-6 -13 6 -26q10 -2 9 4`, { stroke: '#a4531a', 'stroke-width': 3 })); k.push(path('M92 66V128H138M251 40V34H330V128H222', { stroke: '#a4531a', 'stroke-width': 2.4 }), rect(138, 112, 74, 32, { rx: 0, fill: '#fff' }), rect(212, 121, 9, 14, { rx: 0, fill: C.ink }), T('battery', 175, 128, { size: 15 }), T('iron nail', 175, 18, { size: 15 })); return sv(350, 160, ...k); };
  F.stroke = () => sv(380, 170, rect(40, 116, 250, 14, { rx: 0, fill: '#d8dadd' }), rect(30, 108, 10, 30, { rx: 0, fill: '#d8dadd' }), path('M290 116L312 123L290 130Z', { fill: '#d8dadd' }), g(...mag(0, 0, 'SN', 100)), T('iron nail', 170, 152, { size: 15 }));
  F.rings = d => { const e = (y, a, b) => [el('ellipse', { cx: 110, cy: y + 16, rx: 62, ry: 16, fill: '#cfd4da', stroke: C.ink, 'stroke-width': 2 }), rect(48, y, 124, 16, { rx: 0, fill: '#cfd4da', stroke: 'none' }), line(48, y, 48, y + 16, { 'stroke-width': 2 }), line(172, y, 172, y + 16, { 'stroke-width': 2 }), el('ellipse', { cx: 110, cy: y, rx: 62, ry: 16, fill: '#e6e9ec', stroke: C.ink, 'stroke-width': 2 }), el('ellipse', { cx: 110, cy: y, rx: 15, ry: 5, fill: '#fff', stroke: C.ink, 'stroke-width': 1.6 })]; return sv(330, 190, ...e(66), rect(106, 16, 8, 50, { rx: 0, fill: '#c9a878', 'stroke-width': 1.4 }), ...e(136), rect(106, 99, 8, 37, { rx: 0, fill: '#c9a878', 'stroke-width': 1.4 }), T('ring magnet', 188, 74, { anchor: 'start', size: 15 }), T('ring magnet', 188, 146, { anchor: 'start', size: 15 })); };
  F.train = () => { const c = (x, m) => [box(x, 30, 130, 60), circ(x + 32, 98, 13, { fill: '#fff', stroke: C.ink, 'stroke-width': 2 }), circ(x + 98, 98, 13, { fill: '#fff', stroke: C.ink, 'stroke-width': 2 }), ...['left', 'right'].map((_, i) => rect(i ? x + 130 : x - 16, 58, 16, 22, { rx: 0, fill: '#cfd4da' })), T(m[0], x - 8, 69, { size: 14 }), T(m[1], x + 138, 69, { size: 14 })]; return sv(400, 124, ...c(30, 'SN'), ...c(238, 'NS')); };
  /** Any picture of the AI teacher's set, finished and without captions */
  F.scene = d => { const s = S.make({ kind: d.kind, title: '', data: d.data, frames: [{ show: d.show || '', say: '' }] }); if (!s) throw new Error(S.make.why); s.go(s.n - 1); s.svg = s.el; s.el.querySelectorAll && s.el.querySelectorAll('.hot').forEach(e => e.classList.remove('hot')); s.el.style.maxWidth = (d.w || 460) + 'px'; return s.el; };
  function fig(d, cap) { if (!d) return null; try { const f = mk('figure', 'qfig nomx'); f.append(F[d.f](d)); if (cap || d.cap) f.append(mk('figcaption', '', cap || d.cap)); return f; } catch (e) { fig.why = `${d.f}: ${e.message}`; return null; } }
  window.KXBook = { mk, watch, typeset, example, fig, graphOf, F };
})();
