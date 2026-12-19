'use strict';
/* Procedural pixel textures + pixel sprites (stars, gems) for the block-game look. */
window.Blocks = (function () {
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pickW(r, pal) { const tot = pal.reduce((s, p) => s + p[1], 0); let x = r() * tot; for (const [c, w] of pal) { if (x < w) return c; x -= w; } return pal[0][0]; }
  const PAL = {
    dirt: [['#866043', 5], ['#79553a', 4], ['#966c4a', 3], ['#593d29', 2], ['#b9855c', 1]],
    grass: [['#5e9d34', 5], ['#6db33f', 4], ['#4f8a2b', 3], ['#79c05a', 2]],
    stone: [['#7f7f7f', 6], ['#747474', 4], ['#8f8f8f', 3], ['#686868', 2]],
    gold: [['#fcee4b', 5], ['#f9d849', 4], ['#ffff9e', 2], ['#e8b530', 3]],
  };
  function tex(name, seed) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = c.getContext('2d'); const r = rng(seed);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let col;
      if (name === 'planks') {
        const p = y >> 2, seam = p % 2 ? 11 : 3;
        col = ['#b8945f', '#af8c56', '#a4834f', '#b28f59'][(p + (r() < .5 ? 0 : 1)) % 4];
        if (r() < 0.11) col = '#9c7a47';
        if (y % 4 === 3) col = '#6b5130'; else if (x === seam) col = '#7e6037';
      } else col = pickW(r, PAL[name]);
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    }
    return c.toDataURL();
  }
  const root = document.documentElement.style;
  [['dirt', 11], ['grass', 22], ['stone', 33], ['planks', 44], ['gold', 55]].forEach(([n, s]) => root.setProperty('--tex-' + n, `url(${tex(n, s)})`));

  const STAR = ['......KK......', '.....KYYK.....', '.....KYYK.....', '....KYWYYK....', 'KKKKKYWYYKKKKK', 'KYYYYYYYYYYYOK',
    '.KYYYYYYYYYOK.', '..KYYYYYYYOK..', '...KYYYYYOK...', '...KYYOOYOK...', '..KYYOKKOYOK..', '..KYOK..KOOK..', '.KYOK....KOOK.', '.KKK......KKK.'];
  const GEM = ['..KKKK..', '.KWCCCK.', 'KWCCCCCK', 'KCCCCCDK', '.KCCCDK.', '..KCDK..', '...KK...'];
  const STAR_PAL = { gold: { K: '#3b2a05', Y: '#ffd83d', O: '#e0920f', W: '#fffff0' },
                     diamond: { K: '#0b3b44', Y: '#5decf5', O: '#1fa3b8', W: '#e6ffff' },
                     empty: { K: '#2a2a2a', Y: '#5a5a5a', O: '#4a4a4a', W: '#6a6a6a' } };
  const GEM_PAL = [{ K: '#0b3b44', C: '#5decf5', D: '#1fa3b8', W: '#ffffff' }, { K: '#0a3a12', C: '#41f384', D: '#17a34a', W: '#e8ffef' },
                   { K: '#4a0a0a', C: '#ff4d4d', D: '#b81e1e', W: '#ffe0e0' }, { K: '#2e0b4a', C: '#c27bff', D: '#7b2fc2', W: '#f4e6ff' },
                   { K: '#4a3300', C: '#ffd83d', D: '#d9a01c', W: '#ffffd0' }];
  function drawSprite(g, rows, pal, x, y, p) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const c = pal[ch]; if (c) { g.fillStyle = c; g.fillRect(x + i * p, y + j * p, p + .3, p + .3); } }));
  }
  function spriteURL(rows, pal, p = 4) {
    const c = document.createElement('canvas'); c.width = rows[0].length * p; c.height = rows.length * p;
    drawSprite(c.getContext('2d'), rows, pal, 0, 0, p); return c.toDataURL();
  }
  const cache = {};
  return {
    rng, drawSprite, STAR, GEM, STAR_PAL, GEM_PAL,
    star(kind = 'gold') { return cache['s' + kind] || (cache['s' + kind] = spriteURL(STAR, STAR_PAL[kind])); },
    gem(i = 0) { return cache['g' + i] || (cache['g' + i] = spriteURL(GEM, GEM_PAL[i % GEM_PAL.length])); },
    /** <img> markup for a pixel star / gem */
    starImg(size = 28, kind = 'gold') { return `<img class="pixel" alt="" src="${this.star(kind)}" width="${size}" height="${size}" style="image-rendering:pixelated">`; },
    gemImg(size = 32, i = 0) { return `<img class="pixel" alt="" src="${this.gem(i)}" width="${size}" height="${Math.round(size * 7 / 8)}" style="image-rendering:pixelated">`; },
    sound(kind) {
      try {
        const A = window.__kxAudio || (window.__kxAudio = new (window.AudioContext || window.webkitAudioContext)());
        const notes = { ok: [[660, .08], [880, .08], [1320, .14]], bad: [[220, .18], [160, .22]], pop: [[900, .05]], tink: [[1500, .05]], win: [[523, .1], [659, .1], [784, .1], [1046, .25]] }[kind] || [[600, .1]];
        let t = A.currentTime;
        for (const [f, d] of notes) {
          const o = A.createOscillator(), v = A.createGain();
          o.type = kind === 'bad' ? 'sawtooth' : 'square'; o.frequency.value = f;
          v.gain.setValueAtTime(.08, t); v.gain.exponentialRampToValueAtTime(.001, t + d);
          o.connect(v).connect(A.destination); o.start(t); o.stop(t + d); t += d * .9;
        }
      } catch (e) { /* no audio */ }
    },
  };
})();
