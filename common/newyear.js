/* New Year 2027 (Singapore time): the last 60 seconds of the year, then 3 minutes of fireworks in front of every page. Apps pause; a call goes on behind it. The sounds are made here, soft while a call is on. At the end the wishes, word by word. */
(function () {
  'use strict';
  const T0 = window.NY_TEST || Date.parse('2026-12-31T16:00:00Z'), A = T0 - 60000, Z = T0 + 180000; if (window.KXNewYear || Date.now() > Z) return; window.KXNewYear = true;
  let box = null, c, x, big, msg, hook = null, raf = 0, last = 0, next = 0, P = [], R = []; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const call = () => !!window.__vcInCall, host = () => document.fullscreenElement || document.body, mk = (t, s) => { const e = document.createElement(t); e.style.cssText = s; return e; };
  const COL = ['#ffd166', '#ff6b6b', '#5ec8ff', '#7ee787', '#ff8ad8', '#ffffff', '#ffa24a', '#b9a2ff'], rnd = (a, b) => a + Math.random() * (b - a);
  /* sounds: a browser lets them play only after a touch or a key, so the first one on the page gets them ready */
  let ac = null, nz = null; const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => 0); } catch (e) { ac = null; } }; ['pointerdown', 'keydown', 'touchend'].forEach(n => window.addEventListener(n, wake, { capture: true, passive: true }));
  function noise(at, len, f0, f1, g, type) { if (!nz) { nz = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = nz; f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + len); v.gain.setValueAtTime(g, at); v.gain.exponentialRampToValueAtTime(.0001, at + len); s.connect(f).connect(v).connect(ac.destination); s.start(at, Math.random()); s.stop(at + len); }
  function tone(f, at, len, g) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(g, at + .02); v.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(v).connect(ac.destination); o.start(at); o.stop(at + len); }
  const snd = f => { if (ac && ac.state === 'running' && !document.hidden) try { f(ac.currentTime + .01, call() ? .25 : 1); } catch (e) { /* no sound */ } };
  const boom = b => snd((t, g) => { noise(t, b ? 1.5 : 1, 420, 50, (b ? .5 : .32) * g, 'lowpass'); for (let i = 0; i < 7; i++) noise(t + .3 + Math.random() * .9, .05, 3500, 2500, .05 * g, 'highpass'); });
  const who = (() => { try { return KX.session().kid.username; } catch (e) { return ''; } })(), WISH = [['希望', ['clarisse', 'april', 'natalie'].includes(who) ? '大家' : '雅格和孔明', '学习进步'], ['一家人', '健康', '幸福', '喜乐', '平安']], FLAT = WISH.flat(), W0 = Z - 60000, STEP = 3000; let shown = 0, wish = null, lastS = 0;
  function wishes(now) {
    const n = Math.min(FLAT.length, Math.floor((now - W0) / STEP) + 1); if (n <= shown) return;
    if (!wish) { big.style.display = msg.style.display = 'none'; wish = mk('div', 'font-weight:800;font-size:clamp(34px,8vw,92px);line-height:1.5;color:#ffe08a'); wish.lang = 'zh'; let k = 0; WISH.forEach(l => { const d = mk('div', 'display:flex;flex-wrap:wrap;justify-content:center;gap:0 .45em'); l.forEach(w => { const e = mk('span', 'opacity:0;transform:scale(.6);transition:opacity .9s,transform .9s'); e.textContent = w; e.dataset.k = k++; d.append(e); }); wish.append(d); }); msg.after(wish); wish.getBoundingClientRect(); }
    [...wish.querySelectorAll('span')].forEach(e => { if (+e.dataset.k < n) { e.style.opacity = 1; e.style.transform = 'none'; } }); shown = n; snd((t, g) => [523, 659, 784].forEach((f, i) => tone(f * (n % 2 ? 1 : 1.125), t + i * .09, 1.2, .09 * g)));
  }
  function open() {
    box = mk('div', 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;cursor:default;touch-action:none;user-select:none;-webkit-user-select:none;outline:none'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'New Year'); box.tabIndex = -1;
    c = mk('canvas', 'position:absolute;inset:0;width:100%;height:100%'); const w = mk('div', 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Avenir Next","PingFang SC",sans-serif;text-shadow:0 2px 14px rgba(0,0,0,.75);padding:20px');
    big = mk('div', 'font-size:min(34vw,300px);font-weight:800;line-height:1;font-variant-numeric:tabular-nums'); msg = mk('div', 'font-size:clamp(22px,4vw,42px);font-weight:700;margin-top:14px;line-height:1.35;white-space:pre-line'); w.append(big, msg); box.append(c, w); x = c.getContext('2d'); host().append(box);
    try { if (document.pointerLockElement) document.exitPointerLock(); if (document.activeElement) document.activeElement.blur(); } catch (e) { /* none */ } box.focus({ preventScroll: true });
    if (!call()) { try { hook = (window.KXLock && KXLock.rest && KXLock.rest()) || window.KXRestHook || null; if (hook && hook.stop) Promise.resolve(hook.stop()).catch(() => 0); } catch (e) { hook = null; } quiet(); }
    wake(); raf = requestAnimationFrame(draw);
  }
  function quiet() { if (call()) return; document.querySelectorAll('audio,video').forEach(a => { if (!a.paused) { a.pause(); } }); if (window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel(); }
  function close() { cancelAnimationFrame(raf); box.remove(); box = null; try { if (hook && hook.open) hook.open(); } catch (e) { /* none */ } }
  function burst(X, Y, big9) { const n = calm ? 40 : big9 ? 150 : 95, col = COL[Math.random() * COL.length | 0], col2 = Math.random() < .5 ? col : COL[Math.random() * COL.length | 0], ring = Math.random() < .3, v = Math.min(c.width, c.height) * (big9 ? .42 : .3); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + rnd(-.05, .05), s = v * (ring ? rnd(.85, 1) : Math.sqrt(Math.random())); P.push({ x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, l: rnd(1.4, 2.6), c: i % 3 ? col : col2 }); } }
  function draw(t) {
    raf = requestAnimationFrame(draw); const d = Math.min(.05, (t - last) / 1000 || .016); last = t; const k = Math.min(1.5, devicePixelRatio || 1), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const now = Date.now(), on = now >= T0, inCall = call(); box.style.background = inCall ? 'rgba(6,12,34,.28)' : 'linear-gradient(#050a20,#14224d 70%,#2a2f63)';
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${Math.min(1, d * 7)})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    if (on && now < Z - 3000 && t > next) { const end = now > Z - 25000 || now < T0 + 12000; next = t + (calm ? 1800 : end ? rnd(180, 420) : rnd(450, 1000)); R.push({ x: W * rnd(.1, .9), y: H, to: H * rnd(.12, .5), s: H * rnd(.75, 1), c: COL[Math.random() * COL.length | 0], b: Math.random() < .2 }); }
    R = R.filter(r => { r.y -= r.s * d; x.fillStyle = r.c; x.beginPath(); x.arc(r.x, r.y, 2.4 * k, 0, 7); x.fill(); if (r.y <= r.to) { burst(r.x, r.y, r.b); boom(r.b); return false; } return true; });
    const drag = Math.pow(.32, d); P = P.filter(p => { p.t += d; if (p.t > p.l) return false; p.vx *= drag; p.vy = p.vy * drag + H * .09 * d; p.x += p.vx * d; p.y += p.vy * d; const f = 1 - p.t / p.l; x.globalAlpha = f; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, (1 + 1.6 * f) * k, 0, 7); x.fill(); return true; }); x.globalAlpha = 1;
  }
  function tick() {
    const now = Date.now(); if (now >= Z) { if (box) close(); clearInterval(tm); return; } if (now < A) return; if (!box) open(); if (box.parentNode !== host()) host().append(box); quiet();
    const s = Math.ceil((T0 - now) / 1000), b = s > 0 ? String(s) : '2027', m = s > 0 ? 'to the New Year\n新年倒计时' : 'Happy New Year!\n新年快乐！'; if (big.textContent !== b) { big.textContent = b; big.style.fontSize = s > 0 ? 'min(34vw,300px)' : call() ? 'min(16vw,120px)' : 'min(26vw,230px)'; } if (msg.textContent !== m) msg.textContent = m; if (s > 0 && s !== lastS) { lastS = s; snd((t, g) => tone(s <= 10 ? 880 : 560, t, .18, (s <= 10 ? .16 : .06) * g)); } if (now >= W0) wishes(now);
  }
  ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchmove', 'wheel'].forEach(n => window.addEventListener(n, e => { if (!box || e.metaKey) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }, { capture: true, passive: false }));
  const tm = setInterval(tick, 200); tick();
})();
