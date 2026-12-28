'use strict';
/* Pictures for the two right-brain apps. Everything is drawn here as flat shapes (no emoji, nothing loaded):
 * KXArt.pic(name) a coloured picture · KXArt.icon(id) a line icon for an exercise · KXArt.cubes(list, …) a solid made of cubes, seen from any side. */
window.KXArt = (function () {
  const R = '#e4572e', Y = '#f2b134', G = '#3a9d6e', B = '#2f6fb5', N = '#1f2a44', W = '#fbf7ee', P = '#d9739c', T = '#4fb3bf', O = '#ee8434', K = '#8a5a3b', V = '#7a5ea8';
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, r = (x, y, w, h, q, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`, p = (d, f) => `<path d="${d}" fill="${f}"/>`, l = (d, s, w = 5) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, e = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const PICS = {
    apple: p('M50 30C22 16 8 40 16 64c6 20 20 28 34 21 14 7 28-1 34-21C92 40 78 16 50 30Z', R) + l('M50 30C49 22 52 14 58 9', K) + p('M56 20C62 8 76 8 82 12 78 24 66 27 56 20Z', G),
    fish: p('M8 50C22 22 56 20 72 46L94 28v44L72 54C56 80 22 78 8 50Z', O) + p('M40 29c10 10 10 32 0 42 8 0 15-3 20-8V37c-5-5-12-8-20-8Z', W) + c(24, 45, 5, N),
    house: r(20, 44, 60, 44, 2, Y) + p('M10 48 50 12l40 36Z', R) + r(43, 60, 16, 28, 1, N) + r(64, 14, 10, 20, 1, K) + r(27, 54, 11, 11, 1, W),
    tree: r(44, 60, 12, 32, 2, K) + c(50, 38, 27, G) + c(30, 50, 15, G) + c(70, 50, 15, G) + c(42, 34, 5, Y) + c(60, 46, 5, Y),
    boat: p('M10 62h80L76 86H26Z', R) + r(46, 12, 5, 50, 1, K) + p('M54 14 84 56H54Z', W) + p('M43 24v32H20Z', Y),
    kite: p('M58 6 86 40 48 66 24 28Z', B) + p('M58 6 48 66 24 28Z', T) + l('M48 66C38 74 52 82 40 94', N, 4) + p('m36 74 12 4-10 6Z', R),
    umbrella: p('M8 52a42 40 0 0 1 84 0c-7-7-14-7-21 0-7-7-14-7-21 0-7-7-14-7-21 0-7-7-14-7-21 0Z', V) + l('M50 52v32c0 12-17 12-17 1', N),
    key: c(28, 34, 20, Y) + c(28, 34, 8, W) + r(43, 29, 46, 10, 2, Y) + r(70, 36, 8, 16, 1, Y) + r(82, 36, 7, 12, 1, Y),
    cup: r(18, 34, 48, 50, 8, T) + l('M66 44h8a12 12 0 0 1 0 24h-8', T, 7) + r(18, 50, 48, 10, 0, W) + l('M32 26c-5-6 5-9 0-16M50 26c-5-6 5-9 0-16', N, 4),
    star: p('m50 8 13 28 30 4-22 21 5 31-26-15-26 15 5-31L7 40l30-4Z', Y),
    moon: p('M62 8a42 42 0 1 0 30 58A36 36 0 0 1 62 8Z', Y) + c(36, 48, 5, O) + c(50, 70, 7, O),
    sun: Array.from({ length: 8 }, (_, i) => `<rect x="46" y="4" width="8" height="18" rx="4" fill="${O}" transform="rotate(${i * 45} 50 50)"/>`).join('') + c(50, 50, 23, Y),
    cloud: c(32, 58, 19, B) + c(54, 44, 24, B) + c(74, 60, 16, B) + r(30, 56, 46, 21, 10, B) + l('M36 84l-4 9M54 84l-4 9M72 84l-4 9', T),
    mushroom: r(40, 48, 20, 40, 9, W) + p('M10 54a40 40 0 0 1 80 0Z', R) + c(34, 36, 7, W) + c(56, 28, 6, W) + c(70, 44, 6, W) + l('M40 86h20', K, 4),
    flower: l('M50 50v42', G, 6) + p('M50 78c8-14 20-14 26-10-4 12-16 16-26 10Z', G) + Array.from({ length: 6 }, (_, i) => `<ellipse cx="50" cy="19" rx="10" ry="14" fill="${P}" transform="rotate(${i * 60} 50 38)"/>`).join('') + c(50, 38, 9, Y),
    leaf: p('M16 82C8 40 36 12 88 12c2 50-26 78-66 66Z', G) + l('M10 92 66 34M36 64V42M50 50h22', W, 4),
    car: p('M22 46 34 26h30l14 20Z', T) + r(6, 44, 88, 26, 9, R) + p('M38 32h11v13H30ZM54 32h8l9 13H54Z', W) + c(27, 72, 11, N) + c(74, 72, 11, N) + c(27, 72, 4, W) + c(74, 72, 4, W),
    train: r(32, 34, 58, 36, 4, B) + r(8, 44, 28, 26, 3, R) + r(14, 26, 10, 20, 1, N) + r(60, 14, 30, 22, 3, B) + r(66, 24, 17, 14, 1, W) + c(22, 78, 10, N) + c(50, 78, 10, N) + c(78, 78, 10, N),
    rocket: p('M50 4c20 18 22 44 16 66H34C28 48 30 22 50 4Z', W) + p('M50 4c8 7 13 16 15 25H35C37 20 42 11 50 4Z', R) + c(50, 44, 9, B) + p('M33 50 16 72v10l20-10ZM67 50l17 22v10L64 72Z', R) + p('M40 74h20L50 96Z', Y),
    balloon: e(50, 38, 27, 32, P) + p('m50 68-7 10h14Z', P) + l('M50 78c-8 6 8 10 0 18', N, 3) + e(40, 28, 6, 10, W),
    bell: p('M50 12c-20 0-25 18-26 34-1 14-6 20-10 26h72c-4-6-9-12-10-26-1-16-6-34-26-34Z', Y) + c(50, 80, 8, O) + r(45, 5, 10, 10, 4, O),
    book: p('M50 26C38 16 22 16 8 20v56c14-4 30-4 42 6 12-10 28-10 42-6V20c-14-4-30-4-42 6Z', B) + p('M50 26v56c-10-8-24-10-36-7V25c12-3 26-2 36 1ZM54 30c9-6 20-7 32-5v50c-12-3-22-1-32 6Z', W) + l('M20 38h20M20 50h20M62 40h16M62 52h16', N, 3),
    clock: c(50, 50, 40, N) + c(50, 50, 32, W) + l('M50 28v22l15 9', R, 6) + c(50, 50, 4, N),
    drum: p('M14 40h72v34c0 18-72 18-72 0Z', R) + e(50, 40, 36, 13, W) + l('m16 50 14 32 20-30 20 30 14-32', Y, 4) + l('M34 32 14 10M66 32 86 10', K, 5),
    ladder: l('M30 8v84M70 8v84M30 24h40M30 42h40M30 60h40M30 78h40', K, 8),
    hat: e(50, 74, 44, 12, N) + p('M26 72 30 22c12-7 28-7 40 0l4 50c-14 7-34 7-48 0Z', N) + p('M27 56c14 7 32 7 46 0l1 12c-14 7-34 7-48 0Z', R),
    cactus: p('M42 86V26a9 9 0 0 1 18 0v26h8V38a7 7 0 0 1 14 0v18a11 11 0 0 1-11 11H60v19ZM42 62H30a11 11 0 0 1-11-11V44a7 7 0 0 1 14 0v5h9Z', G) + p('M28 82h46l-6 14H34Z', O) + c(51, 14, 6, P),
    butterfly: p('M48 46C38 12 8 12 8 34c0 16 18 22 40 16ZM52 46c10-34 40-34 40-12 0 16-18 22-40 16Z', V) + p('M48 52c-20 0-30 10-26 24s22 10 26-20ZM52 52c20 0 30 10 26 24s-22 10-26-20Z', Y) + r(47, 32, 6, 48, 3, N) + l('M49 34 40 18M51 34l9-16', N, 3) + c(26, 32, 6, W) + c(74, 32, 6, W),
    snail: p('M10 84c0-8 8-10 20-10h44V48a9 9 0 0 1 18 0v24c0 8-5 12-13 12Z', Y) + c(44, 52, 28, R) + l('M44 52c0-6 9-6 9 1 0 10-18 10-18-2 0-16 28-16 28 2', W, 5) + l('m80 42-5-14M88 42l5-14', Y, 4) + c(84, 52, 3, N),
    owl: p('M20 22 34 30h32l14-8v44c0 34-60 34-60 0Z', K) + c(37, 44, 13, W) + c(63, 44, 13, W) + c(38, 45, 6, N) + c(62, 45, 6, N) + p('m50 50 7 8-7 9-7-9Z', Y) + l('M38 72c4 5 8 5 12 0 4 5 8 5 12 0', Y, 4),
    cat: p('M22 14 40 28h20l18-14v40c0 38-56 38-56 0Z', O) + c(38, 48, 5, N) + c(62, 48, 5, N) + p('M45 58h10l-5 6Z', N) + l('M50 64c-2 6-8 6-11 3M50 64c2 6 8 6 11 3', N, 3) + l('M8 54l16 3M8 68l16-4M92 54l-16 3M92 68l-16-4', N, 3),
    whale: p('M6 58c0-26 24-36 46-30 14 4 20 14 28 14 6 0 5-10-2-16 12-2 18 4 17 10 8-2 11 6 3 12-9 6-6 38-46 38C22 86 6 76 6 58Z', B) + p('M8 66c12 8 34 8 46 0-6 18-36 22-46 0Z', W) + c(24, 54, 4, N) + l('M36 22c0-8-8-12-14-8M36 22c0-8 8-12 14-8', T, 4),
  };
  const NAMES = Object.keys(PICS), ONEWAY = ['fish', 'boat', 'kite', 'key', 'cup', 'leaf', 'car', 'train', 'snail', 'whale', 'moon', 'house'];   // look different in a mirror
  const pic = (n, o = {}) => `<svg class="art" viewBox="0 0 100 100" role="img" aria-label="${o.label === '' ? '' : o.label || n}"${o.style ? ` style="${o.style}"` : ''}>${PICS[n] || ''}</svg>`;
  const LINE = {
    movie: '<path d="M3 5h18v14H3zM7 5v14M17 5v14M3 9.700h4M3 14.300h4M17 9.700h4M17 14.300h4"/><circle cx="12" cy="12" r="1.800" class="f"/>', breathe: '<rect x="4" y="4" width="16" height="16"/><circle cx="4" cy="4" r="2.4" class="f"/><path d="M12 9v6M9 12h6"/>', flash: '<path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M8 9v6M12 9v6M16 9v6"/>',
    schulte: '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/><circle cx="12" cy="12" r="1.7" class="f"/>', nback: '<path d="M3 9h7v7H3zM14 9h7v7h-7z"/><path d="M17.5 5.5C15 2 9 2 6.5 5.5M6.5 5.5V2.4M6.5 5.5h3"/>',
    rotate: '<path d="m12 2 8.5 5v10L12 22l-8.5-5V7zM12 12v10M12 12l8.5-5M12 12 3.500 7"/>', anzan: '<path d="M3 4h18v16H3zM3 9h18M8 4v16M16 4v16"/><circle cx="8" cy="6.500" r="1.500" class="f"/><circle cx="8" cy="12.500" r="1.500" class="f"/><circle cx="16" cy="16" r="1.500" class="f"/>',
    corsi: '<path d="M2.500 3h5v5h-5zM16 5h5v5h-5zM9 15.500h5v5H9z"/><path d="m7.500 6 8.500 1.500M17 10l-4 5.500"/>', fold: '<path d="M4 3h16v18H4zM4 12h16M20 3 12 12"/><circle cx="8.500" cy="16.500" r="1.500" class="f"/>',
    closure: '<path d="M12 3a9 9 0 0 1 8 5M21 13a9 9 0 0 1-6 7.500M10 21a9 9 0 0 1-7-7M3 9.500A9 9 0 0 1 7.500 4"/>', change: '<path d="M2.500 5h8v14h-8zM13.500 5h8v14h-8z"/><circle cx="6.500" cy="9" r="1.400" class="f"/><circle cx="6.500" cy="15" r="1.400" class="f"/><circle cx="17.500" cy="9" r="1.400" class="f"/>',
    chain: '<path d="M10 8H7a4 4 0 0 0 0 8h3M14 8h3a4 4 0 0 1 0 8h-3M8.500 12h7"/>', palace: '<path d="M3 11 12 3l9 8v10H3zM3 14h18M12 14v7"/>', house: '<path d="M3 11 12 3l9 8v10H3zM3 14h18M12 14v7"/>',
    dots: '<rect x="3" y="3" width="18" height="18" rx="2"/><g class="f"><circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/></g>', reader: '<path d="M3 6h12M3 12h18M3 18h9"/><circle cx="18" cy="6" r="2" class="f"/>', route: '<path d="M4 20V13h8V6h8"/><circle cx="4" cy="20" r="1.8" class="f"/><path d="m17 3 3.500 3L17 9"/>',
    matrix: '<path d="M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4z"/><path d="M19 17v1.500M19 21v.1"/>', photo: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',
    match: '<path d="M12 2v20M9 6 3 12l6 6zM15 6l6 6-6 6z"/>', mandala: '<circle cx="12" cy="12" r="9.500"/><path d="M12 2.500c3 4 3 15 0 19-3-4-3-15 0-19zM2.500 12c4-3 15-3 19 0-4 3-15 3-19 0z"/>', imagine: '<path d="M3 18c3-8 6-8 9 0M9 18c3-11 8-11 12 0zM3 18h18"/><circle cx="6" cy="6" r="2"/>',
  };
  const icon = id => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round">${(LINE[id] || '').replace(/class="f"/g, 'fill="currentColor" stroke="none"')}</svg>`;
  /** cells [[x,y,z],…] (y up) seen after turning by yaw and tilting by pitch (degrees); col = [top, left, right] */
  function cubes(cells, yaw, pitch, col, unit = 30, label = 'a solid made of cubes') {
    const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), rot = ([x, y, z]) => { const x1 = x * ca + z * sa, z1 = z * ca - x * sa; return [x1, y * cb - z1 * sb, y * sb + z1 * cb]; };
    const has = new Set(cells.map(q => q.join())), F = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
    const out = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    cells.forEach(q => { const d = rot(q.map(v => v + .5))[2]; F.forEach(([n, v]) => { if (has.has(q.map((t, i) => t + n[i]).join())) return; const m = rot(n); if (m[2] <= .02) return; const pts = v.map(t => { const s = rot(t.map((u, i) => u + q[i])); const X = s[0] * unit, Y = -s[1] * unit; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); return `${X.toFixed(1)},${Y.toFixed(1)}`; }); out.push([d, `<polygon points="${pts.join(' ')}" fill="${Math.abs(n[1]) ? col[0] : Math.abs(n[0]) ? col[1] : col[2]}"/>`]); }); });
    out.sort((u, v) => u[0] - v[0]); const w = x1 - x0 + 6, h = y1 - y0 + 6;
    return `<svg class="solid" viewBox="${(x0 - 3).toFixed(1)} ${(y0 - 3).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" role="img" aria-label="${label}" stroke="#14171c" stroke-width="1.6" stroke-linejoin="round">${out.map(o => o[1]).join('')}</svg>`;
  }
  return { NAMES, ONEWAY, pic, icon, cubes };
})();
