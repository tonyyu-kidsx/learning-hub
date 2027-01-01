'use strict';
/* Home page: 雅格 and 孔明 can drag their app cards into any order. Mouse: just drag. Finger: hold a card for a moment, then drag.
 * The order is kept on this device and on the server (quiz_progress: app 'home', lesson 'order'), so it is the same everywhere.
 * Until a child has moved something, the apps in FIRST stand first (= the top row on a computer). New apps go to the end. */
window.KXHome = (function () {
  const FIRST = { joshuagao: ['reading', 'joshcomp', 'engstar'], jacobgao: ['jcomp', 'jg2', 'jwrite'] };
  const can = u => !!FIRST[u], key = u => 'kx-home-order:' + u;
  let busy = false, again = null, synced = null;
  const saved = u => { const o = KX.ls.get(key(u), null); return o && Array.isArray(o.ids) ? o : null; };
  function order(u, list) {
    if (!can(u)) return list;
    const o = saved(u), ids = o ? o.ids : FIRST[u], at = a => { const i = ids.indexOf(a.id); return i < 0 ? (a.id === 'social' ? 2.5 : a.id === 'huawen' ? 2.6 : 1000) : i;   /* new, once a week: near the top until he moves it */ };
    return list.map((a, i) => [a, i]).sort((x, y) => at(x[0]) - at(y[0]) || x[1] - y[1]).map(x => x[0]);
  }
  /** Get the order from the server once per visit; the newest one wins. */
  async function sync(u, redraw) {
    if (!can(u) || synced === u) return; synced = u;
    try {
      const o = await KX.quizProgress('home', 'order'), mine = saved(u);
      if (o && Array.isArray(o.ids) && (!mine || (o.at || 0) > (mine.at || 0))) { KX.ls.set(key(u), o); redraw(); }
      else if (mine && (!o || (mine.at || 0) > (o.at || 0))) await KX.quizProgressSave('home', 'order', mine);
    } catch (e) { synced = null; /* offline: next time */ }
  }
  function keep(u, ids) { const o = { ids, at: Date.now() }; KX.ls.set(key(u), o); KX.quizProgressSave('home', 'order', o).catch(() => { synced = null; }); }
  function css() {
    if (document.getElementById('kxho')) return;
    const s = document.createElement('style'); s.id = 'kxho';
    s.textContent = `.kxho .tile{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
      .kxho .tile.kxho-gap{opacity:.28;outline:3px dashed currentColor;outline-offset:-8px}
      .kxho-fly{position:fixed!important;z-index:900;margin:0!important;pointer-events:none;transform:scale(1.03) rotate(1deg)!important;opacity:.95;transition:none!important;box-shadow:0 26px 50px rgba(0,0,0,.4)!important}
      body.kxho-on,body.kxho-on *{cursor:grabbing!important}
      .kxho-tip{display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;margin:16px 0 0;font:600 14px/1.4 -apple-system,system-ui,sans-serif;opacity:.85}
      .kxho-tip button{font:inherit;color:inherit;background:none;border:1px solid currentColor;border-radius:8px;padding:5px 12px;cursor:pointer}
      @media (min-width:761px){body .kxho.apps{grid-template-columns:repeat(3,minmax(0,1fr))!important}}`;
    document.head.appendChild(s);
  }
  function attach(box, u, redraw) {
    const old = document.querySelector('.kxho-tip'); if (old) old.remove();
    box.classList.toggle('kxho', can(u)); if (!can(u)) return; css();
    const tip = document.createElement('div'); tip.className = 'kxho-tip'; tip.append(Object.assign(document.createElement('span'), { textContent: matchMedia('(pointer:coarse)').matches ? '✋ Hold a card, then drag it to move it.' : '✋ Drag a card to move it.' }));
    if (saved(u)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Usual order'; b.onclick = () => { keep(u, FIRST[u]); redraw(); }; tip.appendChild(b); }
    box.after(tip);
    if (box.dataset.kxho) return; box.dataset.kxho = '1';
    let d = null;   // the drag: {el, id, x0, y0, x, y, fly, timer}
    const tiles = () => [...box.querySelectorAll(':scope > .tile')];
    function lift() {
      clearTimeout(d.timer); const r = d.el.getBoundingClientRect(); d.dx = d.x - r.left; d.dy = d.y - r.top; d.before = tiles().map(t => t.dataset.app).join();
      d.fly = d.el.cloneNode(true); d.fly.removeAttribute('data-app'); d.fly.classList.add('kxho-fly'); d.fly.style.width = r.width + 'px'; d.fly.style.height = r.height + 'px'; box.appendChild(d.fly);
      d.el.classList.add('kxho-gap'); document.body.classList.add('kxho-on'); busy = true; put(); tick();
      if (d.touch && navigator.vibrate) navigator.vibrate(15);
    }
    function put() { d.fly.style.left = d.x - d.dx + 'px'; d.fly.style.top = d.y - d.dy + 'px'; }
    function place() {   // the card under the pointer gives way
      const over = document.elementsFromPoint(d.x, d.y).map(e => e.closest && e.closest('.tile')).find(t => t && t !== d.fly && t !== d.el && t.parentElement === box);
      if (!over || over === d.last) { if (!over) d.last = null; return; }
      d.last = over; const all = tiles().filter(t => t !== d.fly), a = all.indexOf(d.el), b = all.indexOf(over);
      box.insertBefore(d.el, a < b ? over.nextSibling : over);
    }
    function tick() {   // near the top or bottom edge the page scrolls along
      if (!d || !d.fly) return; const m = 90, v = d.y < m + 60 && d.y < d.y0 - 25 ? (d.y - m - 60) / 6 : d.y > innerHeight - m && d.y > d.y0 + 25 ? (d.y - innerHeight + m) / 6 : 0;
      if (v) { scrollBy(0, Math.max(-22, Math.min(22, v))); place(); }
      d.raf = requestAnimationFrame(tick);
    }
    function end(ok) {
      if (!d) return; const g = d; clearTimeout(g.timer); d = null; if (!g.fly) return;
      cancelAnimationFrame(g.raf); g.fly.remove(); g.el.classList.remove('kxho-gap'); document.body.classList.remove('kxho-on'); busy = false;
      const stop = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 80);   // letting go is not a tap
      const ids = tiles().map(t => t.dataset.app); if (ok && ids.join() !== g.before) { keep(u, ids); redraw(); } else if (again || !ok) redraw(); again = null;
    }
    box.addEventListener('pointerdown', e => {
      const el = e.target.closest('.tile'); if (d || !el || el.parentElement !== box || e.button) return; const touch = e.pointerType !== 'mouse';
      d = { el, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch, pid: e.pointerId, last: null }; if (touch) d.timer = setTimeout(() => d && lift(), 380);
    });
    addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.pid) return; d.x = e.clientX; d.y = e.clientY;
      if (!d.fly) { if (Math.hypot(d.x - d.x0, d.y - d.y0) < 8) return; if (d.touch) { clearTimeout(d.timer); d = null; return; } lift(); return; }   // a finger that moves at once is scrolling
      put(); place();
    });
    addEventListener('pointerup', e => { if (d && e.pointerId === d.pid) end(true); });
    addEventListener('pointercancel', e => { if (d && e.pointerId === d.pid) end(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && d && d.fly) { const b = d.before.split(','); b.forEach(id => { const t = box.querySelector(`:scope > [data-app="${id}"]`); if (t) box.appendChild(t); }); end(false); } });
    addEventListener('blur', () => end(true));
    box.addEventListener('touchmove', e => { if (d && d.fly) e.preventDefault(); }, { passive: false });
    box.addEventListener('contextmenu', e => { if (d && d.touch) e.preventDefault(); });
    box.addEventListener('dragstart', e => e.preventDefault());
  }
  /** While a card is being dragged the page must not redraw the cards; it is done afterwards. */
  const hold = () => { if (busy) again = true; return busy; };
  return { order, attach, sync, hold };
})();
