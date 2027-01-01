'use strict';
/* The child's own voice as moving bars while the microphone listens, so he can see that he is being heard.
 * KXWave.on(place, source, { zh, gate, dark, pin }): source = the microphone's MediaStream, or an AnalyserNode. Only loudness is looked at; nothing is kept.
 * pin: while its place is scrolled out of sight (he reads the story above), the bars stay at the bottom of the screen. */
(() => {
  const CSS = '.kxwave{display:block;margin:10px 0;color:#2f8a55;text-align:center}.kxwave canvas{display:block;width:100%;height:64px;border-radius:14px;background:rgba(47,138,85,.1)}.kxwave p{margin:6px 0 0;font-size:16px;line-height:1.35;min-height:1.35em;color:inherit;font-weight:600}.kxwave.low{color:#8a5a00}.kxwave.low canvas{background:rgba(214,150,30,.14)}.kxwave.pin{position:fixed;z-index:900;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(460px,92vw);margin:0;padding:8px 12px;background:#fff;border-radius:16px;box-shadow:0 4px 18px rgba(0,0,0,.28);pointer-events:none}.kxwave.pin canvas{height:44px}.kxwave.pin p{margin-top:3px;font-size:15px}.kxwave.dark{color:#8fe0ae}.kxwave.dark.low{color:#ffcf70}';
  const SAY = { zh: ['正在听… Listening…', '听到你的声音了！ I can hear you!', '听不到你，大声一点。 Louder, please.'], en: ['Listening…', 'I can hear you!', 'I cannot hear you. Please speak louder.'] };
  const live = new Map(); let styled = false;
  function on(place, source, o = {}) {
    if (!place || !source) return { stop() {} };
    const had = live.get(place); if (had && had.source === source && had.box.isConnected) return had; if (had) had.stop();
    if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
    let ctx = null, node = null, an = source;
    try { if (source instanceof MediaStream) { ctx = new (window.AudioContext || window.webkitAudioContext)(); node = ctx.createMediaStreamSource(source); an = ctx.createAnalyser(); an.fftSize = 1024; node.connect(an); if (ctx.state !== 'running') ctx.resume().catch(() => 0); } } catch (e) { if (ctx) ctx.close().catch(() => 0); return { stop() {} }; }
    const box = document.createElement('div'), cv = document.createElement('canvas'), p = document.createElement('p'), g = cv.getContext('2d'), buf = new Float32Array(an.fftSize), say = SAY[o.zh ? 'zh' : 'en'];
    box.className = 'kxwave' + (o.dark ? ' dark' : ''); box.setAttribute('aria-hidden', 'true'); box.append(cv, p); place.append(box);
    let bars = [], floor = .006, lev = 0, peak = 0, next = 0, heard = 0, quietFrom = performance.now(), word = -1, raf = 0, over = false;
    const tell = i => { if (i === word) return; word = i; p.textContent = say[i]; box.classList.toggle('low', i === 2); };
    function paint(now) {
      if (over) return; if (!box.isConnected) return stop(); raf = requestAnimationFrame(paint);
      const open = !o.gate || o.gate(), runs = an.context.state === 'running'; an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const a = open ? Math.sqrt(s / buf.length) : 0;
      if (open) floor = a < floor ? Math.max(.002, floor * .8 + a * .2) : Math.min(.03, floor + .00001);
      const voice = a > Math.max(.008, floor * 2); lev = Math.max(voice ? Math.min(1, Math.pow(a / .16, .55)) : 0, lev * .82); peak = Math.max(peak, lev);
      if (voice) { heard = now; quietFrom = now; } if (!open || !runs) quietFrom = now; tell(heard && now - heard < 900 ? 1 : now - quietFrom > 6000 ? 2 : 0);
      if (o.pin) { const q = place.getBoundingClientRect(), far = q.bottom < 30 || q.top > innerHeight - 70; if (far !== box.classList.contains('pin')) { place.style.minHeight = far ? box.offsetHeight + 'px' : ''; box.classList.toggle('pin', far); } }
      const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      const n = Math.floor(w / 8); if (now >= next) { next = now + 60; bars.push(peak); peak = 0; } bars = bars.slice(-n);
      g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = getComputedStyle(box).color;
      for (let i = 0; i < n; i++) { const k = bars.length - n + i, v = k < 0 ? 0 : i === n - 1 ? Math.max(bars[k], lev) : bars[k], t = Math.max(4, v * (h - 10)); g.globalAlpha = v > .02 ? .45 + .55 * i / n : .3; g.fillRect(i * 8 + 2, (h - t) / 2, 5, t); }
    }
    function stop() { if (over) return; over = true; cancelAnimationFrame(raf); if (live.get(place) === me) live.delete(place); place.style.minHeight = ''; box.remove(); if (ctx) { try { node.disconnect(); } catch (e) { /* gone */ } ctx.close().catch(() => 0); } }
    const me = { source, box, stop, level: () => lev }; live.set(place, me); tell(0); raf = requestAnimationFrame(paint); return me;
  }
  window.KXWave = { on, off: place => { const m = live.get(place); if (m) m.stop(); } };
})();
