'use strict';
/* Figures for the questions of the maths and science papers: { paper: { question number from 0: figure } }, drawn by common/book.js. */
window.EXAM_FIGS = (() => {
  const R = (w, h, u = 'cm', x) => ({ f: 'rects', r: [{ w, h, u, ...x }] }), cube = { f: 'solids', s: ['cylinder', 'cube', 'cone', 'sphere'] };
  return {
    'maths-01': { 16: { f: 'solids', s: ['cylinder', 'sphere', 'cone', 'cube'] }, 17: { f: 'picto', sym: 'star', rows: [['Cars', 7]], key: '4 cars' } },
    'maths-04': { 14: cube },
    'maths-05': { 15: { f: 'clock', h: 2, m: 26 }, 17: { f: 'strip', parts: [...Array(10)].map((_, i) => [i < 3 ? 'red' : i < 7 ? 'blue' : '', 1, i < 3 ? '#efc9c5' : i < 7 ? '#cfe0f0' : '#fff']) }, 19: { f: 'strip', parts: [['1 m 35 cm', 135], ['?', 365]], total: '5 m' } },
    'maths-07': { 15: { f: 'picto', sym: 'tri', rows: [['Park A', 6], ['Park B', 2]], key: '10 trees' }, 24: { f: 'slices', n: 12 } },
    'maths-08': { 0: R(8, 5), 1: R(7, 7, 'm'), 2: R(9, 4), 3: R(6, 6), 4: { f: 'grid', rows: [4, 4, 3] },
      6: { f: 'geo', p: { a: [0, 6], b: [8, 6], c: [8, 0], d: [5, 0], e: [5, 4], f: [0, 4] }, fill: ['abcdef'], s: ['ab', 'bc', 'cd', 'de', 'ef', 'fa'], r: ['abc', 'bcd', 'cde', 'efa', 'fab'], l: [['ab', '8 cm'], ['bc', '6 cm'], ['cd', '3 cm'], ['de', '4 cm'], ['ef', '5 cm'], ['fa', '2 cm']] },
      7: { f: 'grid', rows: [6, 2, 2] }, 8: { f: 'rects', r: [{ w: 9, h: 5, t: ' ', only: 'w' }] }, 12: { f: 'geo', h: 130, p: { a: [0, 2], b: [6, 2], c: [3, 0], d: [3, 4], e: [3, 2] }, s: ['ab', 'cd'], r: ['bed'] },
      19: R(9, 9, 'm'), 20: { f: 'rects', r: [{ w: 8, h: 5, u: 'cm', a: 'A' }, { w: 6, h: 6, u: 'cm', a: 'B' }] }, 21: R(45, 30, 'm'), 22: R(12, 9), 23: R(10, 7), 24: R(8, 6, 'm') },
    'maths-09': { 21: { f: 'rects', r: [{ w: 12, h: 6, u: 'cm', only: 'w' }] } },
    'maths-10': { 8: { f: 'rects', r: [{ w: 5, h: 5, t: ' ', only: 'w' }] }, 22: R(9, 7, 'm') },
    'maths-11': { 9: { f: 'geo', h: 60, p: { a: [0, 0], b: [8, 0], c: [0, 1.3], d: [8, 1.3] }, s: ['ab', 'cd'] }, 12: { f: 'picto', sym: 'sq', rows: [['Pupils', 8]], key: '3 pupils' }, 13: { f: 'solids', s: ['cube', 'sphere', 'cylinder', 'cuboid'] }, 22: { f: 'rects', r: [{ w: 11, h: 5, u: 'cm' }, { w: 9, h: 9, u: 'cm' }] }, 24: { f: 'strip', parts: [['1 m 90 cm', 190], ['?', 230]], total: '4 m 20 cm' } },
    'maths-12': { 9: { f: 'geo', h: 150, p: { a: [0, 4], b: [4, 4], c: [2, 4], d: [2, 0] }, s: ['ab', 'cd'] }, 23: R(120, 80, 'm') },
    'science-04': { 6: { f: 'magnets', m: ['SN', 'NS'] }, 7: { f: 'magnets', m: ['SN', 'SN'] }, 8: { f: 'hang' }, 10: { f: 'magnets', m: ['  ', 'SN'], names: ['Magnet A', 'Magnet B'] }, 23: { f: 'coil' } },
    'science-06': { 16: { f: 'train' }, 20: { f: 'rings' } },
    'science-07': { 14: { f: 'scene', kind: 'cycle', data: { nodes: ['egg', 'larva', '?', 'adult'] }, w: 420 } },
    'science-08': { 24: { f: 'coil' } },
  };
})();
