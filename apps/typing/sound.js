'use strict';
/* Ten Fingers: a small piano, played live. ?mute keeps it silent. */
window.TFS = (() => {
  const MUTE = /[?&]mute/.test(location.search); let ac = null, out = null, on = localStorage.getItem('kx-typing-sound') !== '0';
  const up = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return !!ac; };
  const ok = () => { if (MUTE || !on) return false; try { return up(); } catch (e) { return false; } };
  const tone = (f, d, l, v, type = 'sine') => { const t = ac.currentTime + d, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g); g.connect(out); o.start(t); o.stop(t + l + .02); };
  /** A struck string: overtones that fade faster the higher they are. */
  const note = (m, d = 0, v = .34) => { if (!ok()) return; const f = 440 * Math.pow(2, (m - 69) / 12); [[1, 1, 1.5], [2, .42, .9], [3, .2, .55], [4, .1, .35], [5.02, .05, .22]].forEach(([h, a, l]) => tone(f * h, d, l, v * a)); };
  const thud = () => { if (!ok()) return; tone(110, 0, .16, .32, 'triangle'); tone(82, .01, .2, .28); };
  const chord = (l, d = 0, v = .2) => l.forEach((m, i) => note(m, d + i * .045, v));
  return { note, thud, chord, wake: ok, pass: () => { chord([60, 64, 67, 72]); chord([64, 67, 72, 76], .34); }, fail: () => { note(57, 0, .22); note(53, .2, .2); }, round: () => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => chord(c, i * .3, .2)); }, get on() { return on; }, toggle() { on = !on; localStorage.setItem('kx-typing-sound', on ? '1' : '0'); return on; } };
})();
