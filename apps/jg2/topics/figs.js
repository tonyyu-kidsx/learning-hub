'use strict';
/* Figures for questions in Mathematics, drawn by common/book.js: { question id: figure }. Lengths and angles are drawn from the real values. */
window.G2_FIGS = (() => {
  const o = {}, q = (t, i, d) => { o[`math-${t}-q${String(i + 1).padStart(2, '0')}`] = d; }, G = d => ({ f: 'geo', ...d }), pol = (r, a, c = [0, 0]) => [c[0] + r * Math.cos(a * Math.PI / 180), c[1] + r * Math.sin(a * Math.PI / 180)], gr = (data, show) => ({ f: 'scene', kind: 'graph', data, show });
  /** third corner of a triangle on the base from (0,0) to (c,0) with angles a and b at its ends */
  const top = (c, a, b) => { const t = Math.PI / 180, s = c * Math.sin(b * t) / Math.sin((a + b) * t); return pol(s, a); };
  q('04', 7, gr({ xlabel: 'time (s)', ylabel: 'distance (m)', xmin: 0, xmax: 50, ymin: 0, ymax: 250, curves: [{ f: 'points', p: [[0, 0], [40, 200]] }], points: [{ x: 40, y: 200, label: '(40, 200)' }] }, 'c0 p0'));
  q('04', 10, gr({ xlabel: 'time (s)', ylabel: 'speed (m/s)', xmin: 0, xmax: 36, ymin: 0, ymax: 14, curves: [{ f: 'points', p: [[0, 0], [8, 12], [28, 12], [32, 0]] }] }, 'c0'));
  q('07', 5, gr({ xlabel: 'x', ylabel: 'y', xmin: -3, xmax: 5, ymin: -6, ymax: 10, curves: [{ f: 'quad', p: [1, -2, -3] }] }, 'c0'));
  const A5 = top(6, 71, 62); q('08', 5, G({ p: { A: A5, B: [0, 0], C: [6, 0], x: [9, 0] }, s: ['AB', 'AC', 'Bx'], a: [['BAC', '47°'], ['ACx', '118°']], nts: 1 }));
  q('08', 7, G({ h: 200, p: { a: pol(3, 90), b: pol(3, 162), c: pol(3, 234), d: pol(3, 306), e: pol(3, 18) }, s: ['ab', 'bc', 'cd', 'de', 'ea'], a: [['bae', '110°'], ['abc', '95°'], ['bcd', '120°'], ['cde', '130°'], ['dea', '?']], nts: 1 }));
  { const A = [3, 7], B = [0, 0], C = [9, 0], m = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; q('08', 11, G({ p: { A, B, C, D: m(A, B, .4), E: m(A, C, .4) }, s: ['AB', 'AC', 'BC>', 'DE>'], l: [['AD', '4 cm'], ['DB', '6 cm'], ['DE', '5 cm', 'in']], nts: 1 })); }
q('08', 12, (() => { const k = 1 / Math.tan(80 * Math.PI / 180), X = y => 5.5 + y * k; return G({ h: 200, p: { A: [0, 5], B: [10, 5], C: [0, 0], D: [10, 0], p: [X(5), 5], q: [X(0), 0], r: [X(6), 6], s: [X(-1), -1] }, s: ['AB>', 'CD>', 'rs'], a: [['Bpq', '(3x + 10)°'], ['pqD', '(2x + 20)°']], nts: 1 }); })());
  const seg = (P, xm, xM, ym, yM, close) => gr({ xlabel: 'x', ylabel: 'y', xmin: xm, xmax: xM, ymin: ym, ymax: yM, curves: [{ f: 'points', p: close ? [...P.map(r => r[1]), P[0][1]] : P.map(r => r[1]) }], points: P.map(r => ({ x: r[1][0], y: r[1][1], label: `${r[0]}(${r[1][0]}, ${String(r[1][1]).replace('-', '−')})`.replace('(-', '(−') })) }, 'c0 p0 p1 p2');
  q('09', 4, seg([['A', [-1, 4]], ['B', [3, -4]]], -3, 5, -6, 6)); q('09', 5, seg([['A', [1, 2]], ['B', [7, 10]]], 0, 10, 0, 12)); q('09', 12, seg([['A', [0, 0]], ['B', [8, 0]], ['C', [3, 6]]], -1, 10, -1, 8, 1)); q('09', 15, seg([['A', [1, 1]], ['B', [5, 4]], ['C', [8, 0]]], 0, 10, -1, 6, 1));
  q('10', 1, G({ h: 170, p: { a: [0, 0], b: [6, 0], c: [6, 3.6] }, s: ['ab', 'bc', 'ca'], r: ['abc'], a: [['bac', 'θ']], l: [['ab', 'adjacent'], ['bc', 'opposite'], ['ca', 'hypotenuse']] }));
  q('10', 5, G({ h: 170, p: { a: [0, 0], b: [15, 0], c: [15, 8] }, s: ['ab', 'bc', 'ca'], r: ['abc'], l: [['bc', '8 cm'], ['ca', '17 cm'], ['ab', '?']] }));
  q('10', 7, G({ h: 170, p: { a: [0, 0], b: [85.8, 0], t: [0, 40], h: [60, 40] }, s: ['at', 'ab', 'tb', 'th-'], r: ['tab'], a: [['htb', '25°']], l: [['at', '40 m'], ['ab', '?']], nts: 1 }));
  q('10', 8, G({ h: 170, north: 'BA', p: { B: [0, 0], A: pol(6, 25), n: [0, 2.4] }, s: ['BA'], a: [['nBA', '65°']] }));
  q('10', 9, G({ h: 150, p: { a: [0, 0], b: [11, 0], c: pol(8, 30) }, s: ['ab', 'bc', 'ca'], a: [['bac', '30°']], l: [['ab', '11 cm'], ['ca', '8 cm']] }));
  { const c = 9 * Math.sin(65 * Math.PI / 180) / Math.sin(40 * Math.PI / 180); q('10', 10, G({ p: { A: [0, 0], B: [c, 0], C: top(c, 40, 75) }, s: ['AB', 'BC', 'CA'], a: [['BAC', '40°'], ['ABC', '75°']], l: [['BC', '9 cm']] })); }
  q('10', 11, G({ h: 160, p: { A: [0, 0], B: [10, 0], C: pol(7, 120) }, s: ['AB', 'BC', 'CA'], a: [['BAC', '120°']], l: [['AB', '10 cm'], ['CA', '7 cm']] }));
  { const x = (81 + 25 - 49) / 18; q('10', 12, G({ h: 150, p: { a: [0, 0], b: [9, 0], c: [x, Math.sqrt(25 - x * x)] }, s: ['ab', 'bc', 'ca'], l: [['ab', '9 cm'], ['bc', '7 cm'], ['ca', '5 cm']] })); }
  { const b = 6 * Math.cos(72 * Math.PI / 180), h = 6 * Math.sin(72 * Math.PI / 180); q('10', 13, G({ p: { a: [0, 0], b: [b, 0], c: [b, h], w: [b, h + 1], g: [-1, 0] }, s: ['gb', 'bw', 'ac'], r: ['abc'], a: [['bac', '72°']], l: [['ac', '6 m']] })); }
  q('10', 14, G({ h: 150, north: 'J', p: { J: [0, 0], b: [12, 0], c: [12, -5] }, s: ['Jb', 'bc', 'Jc-'], r: ['Jbc'], l: [['Jb', '12 km'], ['bc', '5 km']] }));
  q('11', 0, G({ h: 130, p: { a: [0, 0], b: [9, 0], c: [7, 4], d: [2, 4], e: [2, 0] }, fill: ['abcd'], s: ['ab>', 'bc', 'dc>', 'da', 'de-'], r: ['deb'], l: [['ab', 'b'], ['dc', 'a'], ['de', 'h', 'in']] }));
  q('11', 4, G({ h: 130, p: { a: [0, 0], b: [12, 0], c: [16.9, 5], d: [4.9, 5], e: [4.9, 0] }, fill: ['abcd'], s: ['ab', 'bc', 'cd', 'da', 'de-'], r: ['deb'], l: [['ab', '12 cm'], ['bc', '7 cm'], ['de', '5 cm', 'in']] }));
  q('11', 6, G({ h: 170, p: { O: [0, 0], a: pol(9, 0), b: pol(9, 80) }, sec: ['Oab'], a: [['aOb', '80°']], l: [['Oa', '9 cm']] }));
  q('11', 7, G({ h: 130, p: { a: [0, 0], b: [100, 0], c: [100, 60], d: [0, 60], o: [100, 30], p: [0, 30], x: [130, 30], y: [-30, 30] }, s: ['ab', 'dc', 'ad-', 'bc-'], arc: ['obc', 'pda'], l: [['ab', '100 m'], ['ad', '60 m', 'in']] }));
  q('11', 8, { f: 'scene', kind: 'solid', data: { shape: 'cylinder', labels: { r: '3 cm', h: '10 cm' } }, show: 'r h base', w: 380 }); q('11', 10, { f: 'scene', kind: 'solid', data: { shape: 'cone', labels: { r: '5 cm', h: '12 cm' } }, show: 'r h base', w: 380 });
  q('11', 11, G({ h: 170, p: { O: [0, 0], a: pol(10, 10), b: pol(10, 78.8) }, sec: ['Oab'], a: [['aOb', '1.2 rad']], l: [['Oa', '10 cm']] }));
  q('11', 12, G({ h: 220, c: [['O', 8]], dot: 'O', p: { O: [0, 0], a: pol(8, 60), b: pol(8, 120) }, s: ['Oa', 'Ob', 'ab'], l: [['Oa', '8 cm']] }));
  const ci = (p, d) => G({ h: 230, c: [['O', 5]], dot: 'O', p: { O: [0, 0], ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Array.isArray(v) ? v : pol(5, v)])) }, ...d }), X = d => 5 / Math.cos(d * Math.PI / 180);
  { const a = Math.asin(12 / 13) * 180 / Math.PI; q('12', 4, ci({ A: 270 - a, B: 270 + a, m: [0, -25 / 13] }, { s: ['AB', 'OA', 'Om-'], r: ['OmB'], l: [['AB', '24 cm'], ['OA', '13 cm']], o: [0, -1] })); }
  q('12', 5, ci({ A: 232, B: 308, C: 80 }, { s: ['CA', 'CB', 'OA', 'OB'], a: [['ACB', '38°']], o: [1, -.6] }));
  q('12', 6, ci({ A: 215, B: 128, C: 63, D: 336 }, { s: ['AB', 'BC', 'CD', 'DA'], a: [['BAD', '104°']], hide: 'O', dot: '', p: { O: [0, 0], A: pol(5, 210), B: pol(5, 104), C: pol(5, 50), D: pol(5, 312) } }));
  const tan = (h, x) => { const a = 90 - h; return ci({ A: a, B: -a, P: [X(a), 0], ...x }, {}); };
  q('12', 7, { ...tan(25), s: ['PA', 'PB', 'OA', 'OB', 'OP'], a: [['APB', '50°']], o: [-1, 0] });
  q('12', 8, ci({ A: 180, B: 0, C: 68 }, { s: ['AB', 'AC', 'BC'], a: [['CAB', '34°']] }));
  q('12', 9, ci({ A: 223, B: 317, C: 65, D: 118 }, { s: ['CA', 'CB', 'DA', 'DB'], a: [['ACB', '47°']], hide: 'O', dot: '' }));
  { const h = Math.asin(8 / 17) * 180 / Math.PI; q('12', 10, { ...tan(h), s: ['PA', 'PB', 'OA', 'OB', 'OP'], l: [['OB', '8 cm'], ['OP', '17 cm']], o: [-1, 0] }); }
  q('12', 11, ci({ A: 208, B: 332, C: 80 }, { s: ['OA', 'OB', 'AB', 'CA', 'CB'], a: [['OAB', '28°']], o: [0, -1] }));
  q('12', 12, ci({ A: 145, B: 35, C: 95 }, { s: ['OA', 'OB', 'CA', 'CB'], a: [['AOB', '110°']], o: [0, 1] }));
  q('12', 13, G({ h: 230, c: [['O', 5]], hide: 'O', p: (() => { const O = [0, 0], A = pol(5, 210), B = pol(5, 110), C = pol(5, 14), D = pol(5, 292), u = [C[0] - D[0], C[1] - D[1]]; return { O, A, B, C, D, E: [C[0] + u[0] * .55, C[1] + u[1] * .55] }; })(), s: ['AB', 'BC', 'DE', 'DA'], a: [['BCE', '82°']], nts: 1 }));
  q('12', 14, { ...tan(32, { C: 165 }), s: ['PA', 'PB', 'CA', 'CB', 'OA-', 'OB-'], a: [['APB', '64°']], o: [1, 0] });
  q('13', 4, { f: 'dots', v: [1, 4, 2, 2, 1], x: 'number of siblings' }); q('14', 8, { f: 'slices', n: 8, num: 1 });
  return o;
})();
