'use strict';
/* Geometry Dash: the five levels. Each is written along its own music (46 bars): a section is [way of moving, beats, notes].
 * Cube notes, with their length in beats — . rest 1 · s one spike 1 · d two spikes 1 · k step up, spike, down 3 · u stairs 5 · p pillars 5 · o ring over
 * spikes 2 · m two rings 3 · t three spikes 1 · M three rings 4 · H upside down with a jump on every beat 7 ·
 * h pink ring 2 · R red ring over a tower 3 · B blue ring: up to the ceiling 7 · b blue spring 4 · q pink spring 1 · T teleport 5 · S saw 1 · Z hanging saw (do not jump) 2 · N, Y small cube, jumps twice as fast 6 · V mirror 2 · j spring over a tower 2 · J spring to a high road 5 · n low roof (do not jump) 2 · G upside down 7 · * star 1 · + star over a ring 2
 * Rocket notes: where the opening is, every 2 beats (0-9; a c after it = a star). Ball: x change side, - stay, one a beat. Dart: u up, d down, one every half beat (turned round at the edge).
 * UFO: like the rocket. Robot, one a beat: l low hop (short press), h high jump (long press). Spider, one a beat: x change side, X twice. */
(function (G) {
  const DEF = [
    { id: 1, name: 'First Light', stars: 1, face: 'Easy', bpm: 128, col: [[205, 95], [265, 80], [320, 85], [190, 90]], sec: [
      ['cube', 16, '. . . . . . . . s . . . s . . .'],
      ['cube', 32, 's . s . s . . . k . s . . * . . u s . . . j . . . s . s .'],
      ['cube', 16, 'n . s . n . s . p .'],
      ['cube', 32, 's . s . o . . j . . s . s . k . J . . . . .'],
      ['ship', 32, '4.5 4.5 3.5 4.5 5.5 4.5 3.5c 3 4 5 6 5 4 4.5 4.5 4.5', { gap: 5.6 }],
      ['cube', 16, '. . . s . s . s . . u'],
      ['cube', 32, '. s . s . o . . o . . j . . j . . s . s . p . + s .'],
      ['cube', 8, '. . . . . . . .']], coin: [[177.46, 2.75]] },
    { id: 2, name: 'Sky Steps', stars: 2, face: 'Easy', bpm: 132, col: [[150, 80], [195, 90], [35, 90], [285, 80]], sec: [
      ['cube', 16, '. . . . s . s . . s . s . s . .'],
      ['cube', 32, 'u s . o . s . j . . k s . p . * . s s . . .'],
      ['cube', 16, 'n . s n . s u . .'],
      ['cube', 32, '. s s . J . o . o . . G . s s . . . .'],
      ['ship', 32, '4.5 4.5 3 4.5 6 4.5 3 4 5.5 6.5 5 3.5c 3 4.5 5.5 4.5', { gap: 5 }],
      ['cube', 16, '. . . s s . p s . . .'],
      ['ball', 32, '- - x - x - x - x - - - x - x - x - x x - - x - x - x - x - - -'],
      ['cube', 8, '. . . . . . . .']], coin: [[166.5, 2.6]] },
    { id: 3, name: 'Neon River', stars: 4, face: 'Normal', bpm: 138, col: [[175, 95], [310, 90], [225, 95], [25, 95]], sec: [
      ['cube', 16, '. . . . s . s s . . d . d . . .'],
      ['cube', 32, 'k s . o . d . p . s j . . u d . * . n . .'],
      ['cube', 16, 's s . s s . m . d . d . .'],
      ['ball', 32, '- - x - x - x x - - x - x x x - - - x - x - x x - x - x x - - -'],
      ['ship', 32, '4.5 4.5 2.8 4.8 6.4 4.4 2.8 4.8 6.4 5 3 5c 6.5 4.5 3 4.5', { gap: 4.4 }],
      ['cube', 16, '. . . d . s s . m . n . .'],
      ['cube', 32, '. G . d . o . J . m . s s . . + . .'],
      ['cube', 8, '. . . . . . . .']] },
    { id: 4, name: 'Storm Circuit', stars: 6, face: 'Hard', bpm: 142, col: [[265, 85], [205, 95], [345, 90], [45, 95]], sec: [
      ['cube', 16, '. . . . d . s s . d . s s s . .'],
      ['cube', 32, 'p d . m . k d . o o . j . * . u s s s . .'],
      ['cube', 16, 'd . d . s s s . m d n .'],
      ['wave', 32, 'uuuu dddd uudd uuuu dddd uudd uddu uuuu dddd uduu dduu uudd dduu uudd uudd uudd', { gap: 1.9 }],
      ['ship', 32, '4.5 3 5 6.5 4.5 2.6 4.6 6.6 4.6 2.6c 4.4 6.4 6.4 4 2.8 4.5', { gap: 3.8 }],
      ['cube', 16, '. . . d s s . m . d . . .'],
      ['ball', 32, '- - x x - x x - x - x x x - - - x x - x x - x x x - x - x x - -'],
      ['cube', 8, '. . . . . . . .']], coin: [[164.5, 2.6]] },
    { id: 5, name: 'Nova Core', stars: 8, face: 'Expert', bpm: 150, col: [[350, 90], [280, 90], [15, 95], [195, 95]], sec: [
      ['cube', 16, '. . . . d s s . d d . s s s . .'],
      ['cube', 32, 'm d . p d . o o . k d s . J . j . * . .'],
      ['cube', 16, 'd d . s s s s . m d s s .'],
      ['wave', 32, 'uuuu dddd uudd uudd uuuu dudd dudu uuuu dddd uudu dduu uudu dddd uuuu ddud uudd', { gap: 1.6 }],
      ['ship', 32, '4.5 2.6 4.6 6.6 4.4 2.4 4.6 6.8 4.6 2.4 4.6 6.6c 4.4 2.6 4.6 4.5', { gap: 3.4 }],
      ['cube', 16, '. . . d d . G . . .'],
      ['ball', 32, '- - x x x - x x x - x x x - x x - - x x x - x x x - x x x x - -'],
      ['cube', 8, '. . . . . . . .']], coin: [[20.46, 2.75], [164.5, 2.6]] },
  ];
  const LEN = { h: 2, R: 3, B: 7, b: 4, q: 1, T: 5, S: 1, Z: 2, N: 6, Y: 6, V: 2, t: 1, M: 4, H: 7, '.': 1, s: 1, d: 1, k: 3, u: 5, p: 5, o: 2, m: 3, j: 2, J: 5, n: 2, G: 7, '*': 1, '+': 2 };
  function build(D) {
    const O = [], tubes = [], taps = [], path = [], marks = []; let b = 0, coin = 0, seg = 0;
    const block = (a, z, y0, y1, k) => O.push({ t: 'block', x0: a, x1: z, y0, y1, k }), spike = (c, y = 0, up = true, h = .42, small) => O.push({ t: 'spike', x0: c - .5, x1: c + .5, y0: up ? y : y - 1, y1: up ? y + 1 : y, up, h: small ? .3 : h, small }),
      star = (x, y) => O.push({ t: 'coin', x0: x - .5, x1: x + .5, y0: y - .5, y1: y + .5, n: coin++ }), saw = (x, y, r) => O.push({ t: 'saw', x0: x - r, x1: x + r, y0: y - r, y1: y + r, cx: x, cy: y, r }), orb = (x, y, k) => O.push({ t: 'orb', k, x0: x - .5, x1: x + .5, y0: y - .5, y1: y + .5 }), pad = (x, k) => O.push({ t: 'pad', k, x0: x - .5, x1: x + .5, y0: 0, y1: .3 }),
      portal = (x, k, H, y, tall) => O.push({ t: 'portal', x0: x, x1: x + .6, k, H, y0: y || 0, y1: (y || 0) + (tall || 3) }), tap = (x, w) => taps.push({ x, w }), few = (a, z) => { for (let c = a; c <= z + .01; c++) spike(c, 0, true, .3, true); };
    D.sec.forEach(([mode, beats, notes, opt], si) => {
      const P0 = b * 4, prev = si ? D.sec[si - 1][0] : 'cube'; marks.push({ x: P0, mode }); const room = { ship: 9, wave: 9, ufo: 9, ball: 6, spider: 6, cube: 0, robot: 0 }; if (mode !== prev) portal(P0, mode, room[mode], 0, room[prev]);
      if (mode === 'cube') {
        let n = 0; for (const t of notes.split(' ')) {
          if (n + LEN[t] > beats) break; const P = (b + n) * 4; n += LEN[t];   // what does not fit in the section is left out
          if (t === 's') { spike(P + 1.85); tap(P); }
          if (t === 'd') { spike(P + 1.35); spike(P + 2.35); tap(P); }
          if (t === 'h') { few(P + 1.6, P + 4.1); orb(P + 2, 2.6, 'pink'); tap(P); tap(P + 1.8); }
          if (t === 'R') { few(P + 1.6, P + 5.6); block(P + 4.4, P + 5.6, 0, 4, 1); orb(P + 2, 2.6, 'red'); tap(P); tap(P + 1.8); }
          if (t === 'B') { block(P + 1.2, P + 26.4, 5, 6); few(P + 3, P + 22); orb(P + 2, 2.6, 'blue'); spike(P + 9.85, 5, false); spike(P + 17.85, 5, false); portal(P + 24, 'gdn', 0, 2); tap(P); tap(P + 1.8); tap(P + 8); tap(P + 16); }
          if (t === 'b') { pad(P, 'blue'); block(P + .6, P + 14.4, 5, 6); few(P + 4, P + 10); spike(P + 9.85, 5, false); portal(P + 12, 'gdn', 0, 2); tap(P + 8); }
          if (t === 'q') { pad(P, 'pink'); few(P + 1, P + 2.4); }
          if (t === 'T') { portal(P + 1.5, 'tp', 3); block(P + 1, P + 13.6, 2, 3); few(P + 3.5, P + 11.5); spike(P + 9.85, 3); tap(P + 8); }
          if (t === 'S') { saw(P + 1.85, 0, .85); tap(P); }
          if (t === 'Z') { saw(P + 3.85, 3.1, 1); }
          if (t === 'N' || t === 'Y') { portal(P, 'mini', 0, 0, 2.2); (t === 'N' ? [4, 6, 8, 10, 14, 16, 18] : [4, 6, 10, 12, 14, 18]).forEach(c => { spike(P + c + .93, 0, true, .3, true); tap(P + c, .4); }); portal(P + 21, 'big', 0, 0, 2.2); }
          if (t === 'V') portal(P + 1, 'mir');
          if (t === 't') { [1.05, 1.85, 2.65].forEach(c => spike(P + c)); tap(P); }
          if (t === 'M') { few(P + 1.6, P + 9.6); orb(P + 2, 2.6); orb(P + 4, 4.65); orb(P + 6, 6.7); tap(P); [1.8, 3.8, 5.8].forEach(c => tap(P + c)); }
          if (t === 'H') { portal(P, 'gup'); block(P + .6, P + 26.4, 5, 6); few(P + 4, P + 22); [4, 8, 12, 16].forEach(c => { spike(P + c + 1.85, 5, false); tap(P + c); }); portal(P + 24, 'gdn', 0, 2); }
          if (t === 'k') { block(P + 2.3, P + 7, 0, 1); spike(P + 5.85, 1); tap(P); tap(P + 4); }
          if (t === 'u') { block(P + 2.3, P + 6.3, 0, 1); block(P + 6.3, P + 10.3, 0, 2); block(P + 10.3, P + 14.5, 0, 3); tap(P); tap(P + 4); tap(P + 8); }
          if (t === 'p') { [4, 8, 12].forEach(c => block(P + c - 1.1, P + c + 1.2, 0, 1, 1)); few(P + 2.3, P + 2.3); few(P + 5.8, P + 6.3); few(P + 9.8, P + 10.3); [0, 4, 8, 12].forEach(c => tap(P + c)); }
          if (t === 'o') { few(P + 1.6, P + 4.6); orb(P + 2, 2.6); tap(P); tap(P + 1.8); }
          if (t === 'm') { few(P + 1.6, P + 7.6); orb(P + 2, 2.6); orb(P + 4, 4.65); tap(P); tap(P + 1.8); tap(P + 3.8); }
          if (t === 'j') { pad(P); block(P + 2, P + 3.4, 0, 2, 1); }
          if (t === 'J') { pad(P); block(P + 3, P + 13.6, 2, 3); few(P + 3.5, P + 11.5); spike(P + 9.85, 3); tap(P + 8); }
          if (t === 'n') { block(P + .5, P + 6.5, 1.75, 2.75, 1); }
          if (t === 'G') { portal(P, 'gup'); block(P + .6, P + 26.4, 5, 6); few(P + 4, P + 22); spike(P + 9.85, 5, false); spike(P + 17.85, 5, false); portal(P + 24, 'gdn', 0, 2); tap(P + 8); tap(P + 16); }
          if (t === '*') star(P + 1.85, 2.75);
          if (t === '+') { orb(P + 2, 2.6); star(P + 4, 5); }
        }
      } else if (mode === 'robot') {
        const l = notes.split(' '); if (l.length !== beats) throw new Error(D.name + ' robot ' + l.length);
        l.forEach((q, i) => { const P = P0 + i * 4; if (q === 'l') { spike(P + 1.1, 0, true, .3, true); block(P + .3, P + 2.3, 2.3, 3.3, 1); tap(P, .15); } if (q === 'h') { block(P + 1.4, P + 2.2, 0, 1.5, 1); tap(P, 1.3); } });
      } else if (mode === 'spider') {
        const l = notes.split(' '); if (l.length !== beats) throw new Error(D.name + ' spider ' + l.length); let up = false;
        const flip = (P, cs) => { cs.forEach(c => up ? spike(P + c, 6, false) : spike(P + c)); tap(P, .15); up = !up; };
        l.forEach((q, i) => { const P = P0 + i * 4; if (q === 'x') flip(P, [.95, 1.95, 2.95]); if (q === 'X') { flip(P, [.95]); flip(P + 2, [.95]); } });
      } else if (mode === 'ship' || mode === 'ufo') {
        const g = opt.gap / 2, l = notes.split(' '); if (l.length * 2 !== beats) throw new Error(D.name + ' rocket ' + l.length); seg++;
        path.push({ x: P0 + 1, y: 2, s: seg });
        l.forEach((q, i) => { const y = parseFloat(q), c = P0 + i * 8 + 4; path.push({ x: c - .6, y, s: seg }, { x: c + .6, y, s: seg }); if (i && i < l.length - 1 && opt.saw) { saw(c, y - g - 1.1, 1.3); saw(c, y + g + 1.1, 1.3); } else if (i && i < l.length - 1) { if (y - g > .2) block(c - .6, c + .6, 0, y - g, 1); if (y + g < 8.8) block(c - .6, c + .6, y + g, 9, 1); } if (/c$/.test(q)) { const m = (y + parseFloat(l[i + 1])) / 2; star(c + 4, m > 4.5 ? m - 1.9 : m + 1.9); }; });
      } else if (mode === 'ball') {
        const l = notes.split(' '); if (l.length !== beats) throw new Error(D.name + ' ball ' + l.length); let up = false;
        l.forEach((q, i) => { const P = P0 + i * 4; if (q === 'x') { [2.2, 3.2].forEach(c => up ? spike(P + c, 6, false) : spike(P + c)); tap(P, .4); up = !up; } else if (i > 1 && i < beats - 2 && i % 2) [1.5, 2.5].forEach(c => up ? spike(P + c) : spike(P + c, 6, false)); });
      } else if (mode === 'wave') {
        const l = notes.replace(/ /g, ''); if (l.length !== beats * 2) throw new Error(D.name + ' dart ' + l.length); seg++;
        const z = [{ x: P0 + .7, y: 4.5, h: 5.2 }, { x: P0 + 1.4, y: .5, h: 9 }]; let y = .5; path.push({ x: P0 + .1, y: .5, s: seg });
        [...l].forEach((q, i) => { let d = q === 'u' ? 2 : -2; if (y + d < 0 || y + d > 9) d = -d; y += d; const x = P0 + (i + 1) * 2, k = i < 3 ? 5.2 - i * 1.1 : opt.gap; path.push({ x, y, s: seg }); z.push({ x, y, h: i > l.length - 3 ? 5 : k }); }); tubes.push(z);
      }
      b += beats;
    });
    (D.coin || []).forEach(([bt, y]) => star(bt * 4, y)); const end = marks[marks.length - 1].x + 6;
    O.sort((p, q) => p.x0 - q.x0); return Object.assign({}, D, { objs: O, tubes, taps: taps.sort((p, q) => p.x - q.x), path, marks, len: end, speed: D.bpm / 60 * 4, coins: coin });
  }
  G.BLLevels = DEF.map(build); G.BLDef = DEF; G.BLBuild = build;
})(typeof window === 'undefined' ? globalThis : window);
