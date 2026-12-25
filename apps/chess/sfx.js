'use strict';
/* The sounds of Chess Journey, played live: soft mallets for good news, real wood for the pieces. Every sound is our own. */
window.SFX = (() => {
  const MUTE = /[?&]mute/.test(location.search); let ac = null, out = null, main = null, on = () => true; const log = [];
  const up = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); const d = ac.createDelay(.5), f = ac.createGain(), w = ac.createGain(), l = ac.createBiquadFilter(); d.delayTime.value = .11; f.gain.value = .28; w.gain.value = .16; l.type = 'lowpass'; l.frequency.value = 2600; out.connect(d); d.connect(l); l.connect(f); f.connect(d); l.connect(w); w.connect(c); } if (ac.state !== 'running') ac.resume().catch(() => {}); };
  /* the first touch of the page wakes the sound, so that the first move is heard */
  if (!MUTE) addEventListener('pointerdown', () => { if (on()) try { up(); } catch (e) { /* no sound */ } }, true);
  /** One sound from the left or the right side of the board (x: 0 to 1). */
  const from = (x, f) => { if (x == null || !ac.createStereoPanner) return f(); const p = ac.createStereoPanner(); p.pan.value = (x - .5) * .9; p.connect(out); main = out; out = p; try { f(); } finally { out = main; } };
  const T = n => 440 * Math.pow(2, (n - 69) / 12);
  const osc = (type, a, b, d, l, v) => { const t = ac.currentTime + d, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0006, t + l); o.connect(g).connect(out); o.start(t); o.stop(t + l + .03); };
  const mal = (n, d = 0, v = .34, l = .5) => { osc('sine', T(n), T(n), d, l, v); osc('sine', T(n) * 3.94, T(n) * 3.94, d, .09, v * .32); osc('triangle', T(n) * 2, T(n) * 2, d, l * .4, v * .12); };
  const puff = (d, l, v, a, b, q = 1.2) => { const t = ac.currentTime + d, n = Math.ceil(ac.sampleRate * l), u = ac.createBuffer(1, n, ac.sampleRate), x = u.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = u; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.value = v; s.connect(f).connect(g).connect(out); s.start(t); };
  /* a wooden piece with felt under it on a thick board: a click, the four tones of the wood, the deep board, the felt */
  const wood = (d = 0, f = 1, v = .55) => { const j = f * (.96 + Math.random() * .08); puff(d, .012, v * .9, 5200, 3000, .8); [[318, 1, .075], [861, .5, .042], [1638, .26, .024], [2610, .13, .015]].forEach(([h, a, l]) => osc('sine', h * j, h * j * .985, d, l, v * a * .8)); osc('sine', 104 * j, 82 * j, d, .11, v * .75); puff(d + .006, .05, v * .16, 900, 420, .6); };
  const slide = (d, l, v) => puff(d, l, v, 520, 1150, .7);
  const SC = [0, 2, 4, 7, 9, 12, 14, 16];
  const N = {
    tap: () => { osc('sine', 520, 760, 0, .06, .34); puff(0, .02, .12, 3000, 2200); }, lift: () => { puff(0, .03, .25, 1500, 2600, 1); osc('sine', 610, 700, 0, .04, .2); }, near: () => osc('sine', 880, 900, 0, .025, .13), nope: () => { osc('sine', 190, 165, 0, .07, .26); osc('sine', 170, 145, .09, .09, .26); },
    move: (o = {}) => from(o.x, () => { if (o.d) slide(0, o.d, .035); wood(o.d || 0, 1, .5); }), cap: (o = {}) => from(o.x, () => { const d = o.d || 0; if (d) slide(0, d, .035); wood(d, .8, .62); wood(d + .055, 1.35, .34); wood(d + .15, 1.6, .12); }),
    castle: (o = {}) => from(o.x, () => { const d = o.d || 0; wood(d, .92, .5); slide(d + .05, .1, .03); wood(d + .17, 1.06, .46); }), promo: (o = {}) => from(o.x, () => { const d = o.d || 0; wood(d, 1, .5); [72, 76, 79, 84, 88].forEach((n, i) => mal(n, d + .06 + i * .06, .17, .6)); }),
    check: (o = {}) => from(o.x, () => { const d = o.d || 0; wood(d, 1, .5); mal(76, d + .05, .2, .25); mal(75, d + .16, .2, .4); }), great: () => { [79, 83, 86, 91].forEach((n, i) => mal(n, i * .05, .2, .55)); puff(.1, .3, .05, 5000, 8000, 1.5); },
    ok: c => { const b = 67 + SC[Math.min(7, c || 0)]; mal(b, 0, .3, .35); mal(b + 5, .085, .34, .6); mal(b + 12, .17, .16, .5); }, no: () => { mal(55, 0, .3, .28); mal(51, .13, .3, .45); wood(0, .6, .16); }, hint: () => [79, 84, 88].forEach((n, i) => mal(n, i * .06, .14, .5)),
    combo: () => { [67, 72, 76, 79, 84].forEach((n, i) => mal(n, i * .055, .26, .45)); puff(.18, .4, .12, 1200, 6000, .8); }, step: () => { mal(72, 0, .2, .2); mal(79, .07, .22, .3); }, sheet: () => puff(0, .16, .1, 500, 1500, .7), tick: () => mal(84, 0, .1, .08), tile: i => mal(67 + SC[(i || 0) + 1], 0, .28, .5),
    win: () => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79]].forEach((c, i) => c.forEach((n, j) => mal(n, [0, .16, .32, .52][i] + j * .012, .22, i === 3 ? 1.3 : .35))); mal(84, .7, .2, 1); mal(88, .8, .16, 1.1); wood(.52, .7, .3); }, lose: () => { [67, 63, 60].forEach((n, i) => mal(n, i * .2, .24, .7)); }, title: () => { [60, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => mal(n, i * .075, .26, 1)); [72, 76, 79, 84].forEach(n => mal(n, .75, .24, 1.8)); },
  };
  return { play(k, a) { log.push(k); if (log.length > 80) log.shift(); if (MUTE || !on() || !N[k]) return; try { up(); N[k](a); } catch (e) { /* no sound */ } }, gate(f) { on = f; }, log, names: Object.keys(N) };
})();
