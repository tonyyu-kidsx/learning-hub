'use strict';
/* Calm warm-up music for the right-brain apps (孔明右脑开发, 雅格右脑开发).
 * Original music made live in the browser with the Web Audio API (no recordings, nothing copyrighted):
 * a slow chord pad, a soft bell melody on a pentatonic scale, a low bass and (teen) gentle wave noise, through a soft reverb.
 * About 60 beats a minute; it fades in and out. A canvas shows slow light that moves with the sound.
 *
 *   KXMusic.session(box, { minutes: 3.5, style: 'kid' | 'teen', title, lines: [...], canSkip, onDone })
 *     box: element to draw into. onDone() runs when the music ends (or is skipped, if canSkip).
 *     heard: seconds he has already heard today (only the rest is played) · onHeard(seconds): called every few seconds.
 *   Testing: ?fast=N in the page URL makes the music N× shorter. */
(function () {
  const css = `
  .kxmus{position:relative;border-radius:0;overflow:hidden;padding:28px 22px 24px;text-align:center;color:#fff;min-height:440px;
       background:#1f2a44}
  .kxmus.teen{background:#14171c}
  .kxmus canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.95}
  .kxmus .in{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:12px}
  .kxmus .kick{font-size:16px;font-weight:600;opacity:.8}
  .kxmus h2{font-size:44px;letter-spacing:-.02em;margin:0;line-height:1.2}
  .kxmus .sub{max-width:520px;opacity:.88;line-height:1.5;margin:0}
  .kxmus .clock{position:static;float:none;align-self:center;margin:6px auto 0;padding:0;background:none;border:0;box-shadow:none;color:#fff;font-size:54px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:2px;margin-top:6px}
  .kxmus .bar{width:min(420px,90%);height:8px;border-radius:99px;background:rgba(255,255,255,.18);overflow:hidden}
  .kxmus .bar i{display:block;height:100%;width:0;background:#f2b134;transition:width .5s linear}
  .kxmus .line{min-height:52px;font-size:19px;font-weight:600;max-width:560px;line-height:1.45;transition:opacity .8s}
  .kxmus .line.fade{opacity:0}
  .kxmus .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px}
  .kxmus button{font:inherit;font-weight:800;border:0;border-radius:8px;padding:14px 28px;cursor:pointer;font-size:18px;background:#fff;color:#1d2160}
  .kxmus button.ghost{background:rgba(255,255,255,.14);color:#fff;font-size:15px;padding:10px 18px}
  .kxmus button:disabled{opacity:.45;cursor:default}
  .kxmus button:focus-visible{outline:3px solid #8be9fd;outline-offset:3px}
  .kxmus .vol{display:flex;align-items:center;gap:8px;font-size:14px;opacity:.85}
  .kxmus .vol input{accent-color:#c4b5fd}`;
  let styled = false;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
  const SPEED = (() => { const q = new URLSearchParams(location.search); return q.has('fast') ? Math.max(2, Number(q.get('fast')) || 20) : 1; })();

  /* ---------------- the music ---------------- */
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const STYLES = {
    // 孔明: bright C major, gentle bells. 雅格: D, a little darker and wider, with soft waves.
    kid:  { root: 60, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], bell: 0.11, waves: 0.0, bpm: 60 },
    teen: { root: 62, scale: [0, 3, 5, 7, 10, 12, 15, 17], chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -4, 0, 5], [-2, 2, 5, 9]], bell: 0.08, waves: 0.05, bpm: 56 },
    // study music (bgmusic.js): one of these each day. tone = how a note sounds; arp = notes of the chord played in this order (no random melody)
    piano:  { root: 60, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7, 14], [-3, 0, 4, 11], [-7, -3, 0, 7], [-5, -1, 2, 9]], bell: 0.13, waves: 0, bpm: 60, tone: 'piano', pad: 0.55, rest: 0.3 },
    harp:   { root: 65, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7, 11], [-5, -1, 2, 6], [-3, 0, 4, 7], [-7, -3, 0, 4]], bell: 0.1, waves: 0, bpm: 66, tone: 'harp', pad: 0.6, arp: [0, 1, 2, 3, 2, 1, 2, 1] },
    rain:   { root: 57, scale: [0, 3, 5, 7, 10, 12, 15, 17], chords: [[0, 3, 7, 14], [-4, 0, 3, 7], [-2, 2, 5, 9], [-5, -2, 2, 7]], bell: 0.1, waves: 0.05, rain: 0.05, bpm: 54, tone: 'epiano', pad: 0.5, rest: 0.45 },
    marimba:{ root: 55, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7, 9], [-7, -3, 0, 5], [-3, 0, 4, 7], [-5, 0, 2, 7]], bell: 0.16, waves: 0.03, bpm: 72, tone: 'marimba', pad: 0.6, arp: [0, 2, 1, 3, 0, 2, 3, 1] },
  };
  // [multiple of the note, loudness, seconds until silent]
  const TONES = { bell: [[1, 1, 3.2], [2, 0.25, 1.6], [3.01, 0.08, 1.06]], piano: [[1, 1, 2.6], [2, 0.42, 1.7], [3, 0.16, 1.1], [4.02, 0.07, 0.7]],
    harp: [[1, 1, 2.1], [2, 0.3, 1.1], [3, 0.14, 0.6]], epiano: [[1, 1, 3], [2, 0.12, 2], [7, 0.05, 0.35]], marimba: [[1, 1, 0.9], [3.93, 0.2, 0.22]] };

  function makeReverb(ctx, seconds = 3.2) {
    const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const cv = ctx.createConvolver(); cv.buffer = buf; return cv;
  }

  function Player(style, seconds) {
    const S = STYLES[style] || STYLES.kid;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0;
    const vol = ctx.createGain(); vol.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    const an = ctx.createAnalyser(); an.fftSize = 512;
    const rev = makeReverb(ctx), wet = ctx.createGain(), dry = ctx.createGain(); wet.gain.value = 0.45; dry.gain.value = 0.7;
    const bus = ctx.createGain();
    bus.connect(dry); bus.connect(rev); rev.connect(wet); dry.connect(master); wet.connect(master);
    master.connect(comp); comp.connect(vol); vol.connect(an); an.connect(ctx.destination);

    const beat = 60 / S.bpm, barLen = beat * 4;
    let t0 = 0, nextBar = 0, bar = 0, timer = null, noise = null, last = 0;
    const stepNotes = S.scale.map(s => S.root + 12 + s);

    function pad(chord, at, dur) {
      chord.forEach((iv, k) => {
        [-6, 6].forEach(det => {
          const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
          o.type = k === 0 ? 'triangle' : 'sawtooth'; o.frequency.value = midi(S.root + iv); o.detune.value = det;
          f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.3;
          const peak = (k === 0 ? 0.05 : 0.022) * (S.pad || 1);
          g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + dur * 0.35); g.gain.linearRampToValueAtTime(peak * 0.8, at + dur * 0.8);
          g.gain.linearRampToValueAtTime(0, at + dur + 1.5);
          o.connect(f); f.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + 1.6);
        });
      });
      const b = ctx.createOscillator(), bg = ctx.createGain();   // bass: the chord's root, an octave down
      b.type = 'sine'; b.frequency.value = midi(S.root - 12 + chord[0]);
      bg.gain.setValueAtTime(0, at); bg.gain.linearRampToValueAtTime(0.09, at + 1.2); bg.gain.linearRampToValueAtTime(0, at + dur + 0.8);
      b.connect(bg); bg.connect(bus); b.start(at); b.stop(at + dur + 1);
    }
    function bell(note, at, amp) {
      TONES[S.tone || 'bell'].forEach(([mult, a, len]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = midi(note) * mult;
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(amp * a, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(g); g.connect(bus); o.start(at); o.stop(at + len + 0.2);
      });
    }
    function rain() {   // steady light rain
      if (!S.rain) return;
      const len = ctx.sampleRate * 6, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true; const hi = ctx.createBiquadFilter(), lo = ctx.createBiquadFilter(), g = ctx.createGain(); hi.type = 'highpass'; hi.frequency.value = 500; lo.type = 'lowpass'; lo.frequency.value = 3200; g.gain.value = S.rain;
      n.connect(hi); hi.connect(lo); lo.connect(g); g.connect(master); n.start();
    }
    function waves() {   // soft sea-like noise, rising and falling every ~8 seconds
      if (!S.waves) return;
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let b = 0; for (let i = 0; i < len; i++) { b = 0.985 * b + 0.015 * (Math.random() * 2 - 1); d[i] = b * 6; }
      noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      const g = ctx.createGain(); g.gain.value = S.waves * 0.5;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 1 / 8; lg.gain.value = S.waves * 0.45;
      lfo.connect(lg); lg.connect(g.gain); noise.connect(f); f.connect(g); g.connect(bus); noise.start(); lfo.start();
    }
    function scheduleBar(at) {
      const chord = S.chords[bar % S.chords.length];
      if (bar % 2 === 0) pad(chord, at, barLen * 2);
      // melody: a slow random walk on the scale; more rests at the start and the end
      const fadeIn = Math.min(1, (at - t0) / 25), fadeOut = Math.min(1, (t0 + seconds - at) / 20);
      if (S.arp) { S.arp.forEach((n, k) => { if (Math.random() < 0.12) return; bell(S.root + 12 + chord[n % chord.length], at + k * beat / 2 + Math.random() * 0.02, S.bell * (k % 4 ? 0.6 : 0.85) * (0.85 + Math.random() * 0.15)); }); bar++; return; }
      for (let k = 0; k < 4; k++) {
        if (Math.random() < (S.rest || 0.38) + 0.3 * (1 - Math.min(fadeIn, fadeOut))) continue;
        last = Math.max(0, Math.min(stepNotes.length - 1, last + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const off = k * beat + (Math.random() < 0.25 ? beat / 2 : 0);
        bell(stepNotes[last], at + off, S.bell * (0.7 + Math.random() * 0.3));
      }
      bar++;
    }
    return {
      ctx, analyser: an,
      start() {
        if (ctx.state === 'suspended') ctx.resume();
        t0 = ctx.currentTime + 0.1; nextBar = t0;
        master.gain.setValueAtTime(0, t0); master.gain.linearRampToValueAtTime(1, t0 + 6);
        master.gain.setValueAtTime(1, t0 + Math.max(7, seconds - 9)); master.gain.linearRampToValueAtTime(0, t0 + seconds);
        waves(); rain();
        timer = setInterval(() => { while (nextBar < ctx.currentTime + 1.5 && nextBar < t0 + seconds - 2) { scheduleBar(nextBar); nextBar += barLen; } }, 200);
      },
      elapsed() { return Math.max(0, ctx.currentTime - t0); },
      setVolume(v) { vol.gain.setTargetAtTime(v, ctx.currentTime, 0.1); },
      stop() { clearInterval(timer); try { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.4); } catch (e) { /* closed */ }
        setTimeout(() => { try { noise && noise.stop(); ctx.close(); } catch (e) { /* closed */ } }, 1500); },
    };
  }

  /* ---------------- the screen ---------------- */
  function session(box, opt = {}) {
    if (!styled) { const s = mk('style'); s.textContent = css; document.head.appendChild(s); styled = true; }
    const style = opt.style === 'teen' ? 'teen' : 'kid';
    const had = opt.heard || 0, total = Math.max(20, (opt.minutes || 3.5) * 60 - had) / SPEED;
    const lines = opt.lines && opt.lines.length ? opt.lines : [];
    const wrap = mk('div', 'kxmus ' + style);
    const cv = mk('canvas'); wrap.appendChild(cv);
    const inn = mk('div', 'in'); wrap.appendChild(inn);
    inn.append(mk('div', 'kick', opt.kick || 'Warm-up · Brain music'), mk('h2', '', opt.title || '🎵 Calm music'),
      mk('p', 'sub', opt.sub || 'Sit comfortably, relax your shoulders and just listen. Let your mind make pictures with the music.'));
    const clock = mk('div', 'clock', fmt(total * SPEED)); const bar = mk('div', 'bar'); const fill = mk('i'); bar.appendChild(fill);
    const line = mk('div', 'line', '');
    const row = mk('div', 'row');
    const play = mk('button', '', '▶ Start the music'); play.type = 'button';
    row.appendChild(play);
    const skip = mk('button', '', opt.skipText || 'Skip (already listened today)'); skip.type = 'button';
    if (opt.canSkip) row.appendChild(skip);
    const vr = mk('label', 'vol'); const vi = mk('input'); vi.type = 'range'; vi.min = 0; vi.max = 1; vi.step = 0.05; vi.value = 0.8; vr.append('🔈', vi, '🔊');
    inn.append(clock, bar, line, row, vr);
    box.replaceChildren(wrap);

    let P = null, raf = 0, iv = 0, li = -1, ended = false, told = 0;
    const finish = () => { if (ended) return; ended = true; cancelAnimationFrame(raf); clearInterval(iv); if (P) P.stop(); opt.onDone && opt.onDone(); };
    skip.onclick = finish;
    vi.oninput = () => P && P.setVolume(+vi.value);

    // drawing: soft glowing circles that breathe with the music
    const g = cv.getContext('2d'); const dots = Array.from({ length: 18 }, (_, i) => ({ a: Math.random() * 6.3, r: 0.15 + Math.random() * 0.35, s: 0.0006 + Math.random() * 0.0012, h: (i * 37) % 360 }));
    let buf = null;
    function draw(ts) {
      const w = cv.width = cv.clientWidth * devicePixelRatio, h = cv.height = cv.clientHeight * devicePixelRatio;
      let lvl = 0.15;
      if (P) { buf = buf || new Uint8Array(P.analyser.frequencyBinCount); P.analyser.getByteFrequencyData(buf); let s = 0; for (let i = 2; i < 60; i++) s += buf[i]; lvl = 0.15 + s / 58 / 255 * 1.4; }
      g.globalCompositeOperation = 'lighter';
      dots.forEach((d, i) => {
        d.a += d.s * 16;
        const x = w / 2 + Math.cos(d.a + i) * w * d.r, y = h * 0.55 + Math.sin(d.a * 1.3 + i) * h * d.r * 0.6;
        const rad = (40 + 90 * lvl) * devicePixelRatio * (0.6 + (i % 4) * 0.2);
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        const hue = style === 'teen' ? 180 + (d.h % 80) : (d.h + ts / 80) % 360;
        gr.addColorStop(0, `hsla(${hue},85%,70%,${0.18 + lvl * 0.12})`); gr.addColorStop(1, `hsla(${hue},85%,60%,0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.fill();
      });
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    play.onclick = () => {
      if (P) return;
      try { P = Player(style, total); P.start(); P.setVolume(+vi.value); } catch (e) { P = null; }
      play.disabled = true; play.textContent = '🎵 Listening…';
      const t0 = Date.now();
      iv = setInterval(() => {
        const el = P ? P.elapsed() : (Date.now() - t0) / 1000, left = Math.max(0, total - el);
        clock.textContent = fmt(left * SPEED); fill.style.width = `${Math.min(100, el / total * 100)}%`;
        if (opt.onHeard && (el - told >= 3 / SPEED || left <= 0)) { told = el; opt.onHeard(had + Math.min(el, total) * SPEED); }
        const k = lines.length ? Math.min(lines.length - 1, Math.floor(el / (total / lines.length))) : -1;
        if (k !== li && k >= 0) { li = k; line.classList.add('fade'); setTimeout(() => { line.textContent = lines[k]; line.classList.remove('fade'); }, 600); }
        if (left <= 0) {
          clearInterval(iv); clock.textContent = '✓'; line.textContent = opt.doneText || 'Well done. Your mind is calm and ready.';
          play.disabled = false; play.textContent = opt.nextText || 'Start training ▸'; play.onclick = finish;
          if (P) { P.stop(); P = null; }
        }
      }, 250);
    };
    return { stop() { ended = true; cancelAnimationFrame(raf); clearInterval(iv); if (P) P.stop(); } };
  }

  window.KXMusic = { session, player: Player };
})();
