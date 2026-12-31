/* New Year 2027 (Singapore time): the last 60 seconds of the year, then 3 minutes of fireworks in front of every page. Apps pause; a call goes on behind it. No sound. */
(function () {
  'use strict';
  const T0 = window.NY_TEST || Date.parse('2026-12-31T16:00:00Z'), A = T0 - 60000, Z = T0 + 180000; if (window.KXNewYear || Date.now() > Z) return; window.KXNewYear = true;
  let box = null, c, x, big, msg, hook = null, raf = 0, last = 0, next = 0, P = [], R = []; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const call = () => !!window.__vcInCall, host = () => document.fullscreenElement || document.body, mk = (t, s) => { const e = document.createElement(t); e.style.cssText = s; return e; };
  const COL = ['#ffd166', '#ff6b6b', '#5ec8ff', '#7ee787', '#ff8ad8', '#ffffff', '#ffa24a', '#b9a2ff'], rnd = (a, b) => a + Math.random() * (b - a);
  function open() {
    box = mk('div', 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;cursor:default;touch-action:none;user-select:none;-webkit-user-select:none;outline:none'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'New Year'); box.tabIndex = -1;
    c = mk('canvas', 'position:absolute;inset:0;width:100%;height:100%'); const w = mk('div', 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Avenir Next","PingFang SC",sans-serif;text-shadow:0 2px 14px rgba(0,0,0,.75);padding:20px');
    big = mk('div', 'font-size:min(34vw,300px);font-weight:800;line-height:1;font-variant-numeric:tabular-nums'); msg = mk('div', 'font-size:clamp(22px,4vw,42px);font-weight:700;margin-top:14px;line-height:1.35;white-space:pre-line'); w.append(big, msg); box.append(c, w); x = c.getContext('2d'); host().append(box);
    try { if (document.pointerLockElement) document.exitPointerLock(); if (document.activeElement) document.activeElement.blur(); } catch (e) { /* none */ } box.focus({ preventScroll: true });
    if (!call()) { try { hook = (window.KXLock && KXLock.rest && KXLock.rest()) || window.KXRestHook || null; if (hook && hook.stop) Promise.resolve(hook.stop()).catch(() => 0); } catch (e) { hook = null; } quiet(); }
    raf = requestAnimationFrame(draw);
  }
  function quiet() { if (call()) return; document.querySelectorAll('audio,video').forEach(a => { if (!a.paused) { a.pause(); } }); if (window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel(); }
  function close() { cancelAnimationFrame(raf); box.remove(); box = null; try { if (hook && hook.open) hook.open(); } catch (e) { /* none */ } }
  function burst(X, Y, big9) { const n = calm ? 40 : big9 ? 150 : 95, col = COL[Math.random() * COL.length | 0], col2 = Math.random() < .5 ? col : COL[Math.random() * COL.length | 0], ring = Math.random() < .3, v = Math.min(c.width, c.height) * (big9 ? .42 : .3); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + rnd(-.05, .05), s = v * (ring ? rnd(.85, 1) : Math.sqrt(Math.random())); P.push({ x: X, y: Y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, l: rnd(1.4, 2.6), c: i % 3 ? col : col2 }); } }
  function draw(t) {
    raf = requestAnimationFrame(draw); const d = Math.min(.05, (t - last) / 1000 || .016); last = t; const k = Math.min(1.5, devicePixelRatio || 1), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const now = Date.now(), on = now >= T0, inCall = call(); box.style.background = inCall ? 'rgba(6,12,34,.28)' : 'linear-gradient(#050a20,#14224d 70%,#2a2f63)';
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = `rgba(0,0,0,${Math.min(1, d * 7)})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    if (on && now < Z - 3000 && t > next) { const end = now > Z - 25000 || now < T0 + 12000; next = t + (calm ? 1800 : end ? rnd(180, 420) : rnd(450, 1000)); R.push({ x: W * rnd(.1, .9), y: H, to: H * rnd(.12, .5), s: H * rnd(.75, 1), c: COL[Math.random() * COL.length | 0], b: Math.random() < .2 }); }
    R = R.filter(r => { r.y -= r.s * d; x.fillStyle = r.c; x.beginPath(); x.arc(r.x, r.y, 2.4 * k, 0, 7); x.fill(); if (r.y <= r.to) { burst(r.x, r.y, r.b); return false; } return true; });
    const drag = Math.pow(.32, d); P = P.filter(p => { p.t += d; if (p.t > p.l) return false; p.vx *= drag; p.vy = p.vy * drag + H * .09 * d; p.x += p.vx * d; p.y += p.vy * d; const f = 1 - p.t / p.l; x.globalAlpha = f; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, (1 + 1.6 * f) * k, 0, 7); x.fill(); return true; }); x.globalAlpha = 1;
  }
  function tick() {
    const now = Date.now(); if (now >= Z) { if (box) close(); clearInterval(tm); return; } if (now < A) return; if (!box) open(); if (box.parentNode !== host()) host().append(box); quiet();
    const s = Math.ceil((T0 - now) / 1000), b = s > 0 ? String(s) : '2027', m = s > 0 ? 'to the New Year\n新年倒计时' : 'Happy New Year!\n新年快乐！'; if (big.textContent !== b) { big.textContent = b; big.style.fontSize = s > 0 ? 'min(34vw,300px)' : call() ? 'min(16vw,120px)' : 'min(26vw,230px)'; } if (msg.textContent !== m) msg.textContent = m;
  }
  ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchmove', 'wheel'].forEach(n => window.addEventListener(n, e => { if (!box || e.metaKey) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }, { capture: true, passive: false }));
  const tm = setInterval(tick, 200); tick();
})();
