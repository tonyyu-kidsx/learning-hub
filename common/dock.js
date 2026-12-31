'use strict';
/* The school site or the browser lies on this page, under the top bar (Mac app 1.6.23 and newer: mac/dock.swift).
 * This tells the app where the bar ends and where a card of J&J lies now (a call, a break, a message), so the card stays visible and can be pressed. */
(function () {
  const NAT = window.KX_NATIVE, can = app => !!NAT && NAT[app === 'browser' ? 'browser' : 'school'] >= 2, post = m => window.webkit.messageHandlers.screen.postMessage(m);
  let on = false, last = '', timer = null;
  const FLY = /\bkxn-(star|orb|spark|burst|float)\b/, seen = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null; const s = getComputedStyle(e); return s.visibility === 'hidden' || Number(s.opacity) < .05 ? null : [r, s]; };
  /** Only the bar stays on top; below it only what he needs now: the note of Dad's test and a call that is on. */
  const lines = () => [...document.querySelectorAll('.kxn,.kxn-try,.kxvc')];
  const top = () => { document.body.classList.add('kxdock'); return Math.round(Math.max(0, ...lines().map(e => e.getBoundingClientRect().bottom))); };
  function look() {
    if (!on) return; const t = top(), W = innerWidth, H = innerHeight, holes = []; let cover = false;
    const take = r => { const y = Math.max(t, r.top), h = Math.min(H, r.bottom) - y, x = Math.max(0, r.left), w = Math.min(W, r.right) - x; if (w > 3 && h > 3) holes.push([x, y, w, h].map(Math.round)); };
    for (const e of document.body.children) {
      if (/^(SCRIPT|STYLE|MAIN)$/.test(e.tagName) || FLY.test(e.className) || lines().includes(e)) continue; const q = seen(e); if (!q || q[1].position !== 'fixed') continue;
      const [r, s] = q; if (r.width > W * .9 && r.height > H * .7) { if (s.pointerEvents !== 'none') cover = true; } else take(r);
    }
    for (const l of lines()) for (const e of l.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.bottom > t + 6 && r.width > 40 && seen(e) && /absolute|fixed/.test(getComputedStyle(e).position)) take(r); }
    const m = { action: 'dock', top: t, holes: holes.slice(0, 12), cover }, sig = JSON.stringify(m); if (sig === last) return; last = sig; post(m).catch(() => { last = ''; });
  }
  window.KXDock = {
    can, top,
    start() { on = true; last = ''; scrollTo(0, 0); clearInterval(timer); timer = setInterval(look, 150); look(); },
    stop() { on = false; clearInterval(timer); document.body.classList.remove('kxdock'); },
  };
  addEventListener('resize', look);
  addEventListener('kx:dock', () => KXDock.stop());      // he has closed the last tab: the page with its button is there again
  const c = document.createElement('style'); c.textContent = 'body.kxdock{overflow:hidden}body.kxdock .kxn-phone,body.kxdock .kxn-rule,body.kxdock .kxn-sum{display:none!important}'; document.head.append(c);
})();
