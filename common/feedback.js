'use strict';
/* Jacob's ideas: now and then, when he is back on the home page after a game or an app, one short question: how was it, and what could be better? He may type, tap a face, or say no.
 * At most once a day; a game again after 3 days, any other app after 7. Mum and Dad see it on the parent page, and the card says so. No points for it, so that he says what he really thinks. */
(function () {
  const s = KX.session(); if (!s || s.kid.username !== 'jacobgao') return; const K = KX.key('ideas'), GAMES = ['blockplanet', 'beatleap', 'gridteen', 'chess', 'cube', 'doudizhu', 'typing'], SKIP = ['vcall', 'sls', 'gclass', 'browser', 'chat'];
  const get = () => Object.assign({ use: {}, last: {}, day: '', q: [] }, KX.ls.get(K, {}) || {}), set = o => KX.ls.set(K, o), here = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1];
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  /** What could not be sent (no internet) goes out later; the key makes sure that nothing arrives twice. */
  async function send() { for (const m of get().q.slice(0, 5)) { try { if (await KX.feedback(m.app, m.mood, m.text, m.key) === undefined) return; } catch (e) { return; } const o = get(); o.q = o.q.filter(x => x.key !== m.key); set(o); } }
  if (here) {   // in an app: only the minutes of real use are counted
    if (SKIP.includes(here)) return; let used = Date.now(); ['pointerdown', 'keydown', 'pointermove'].forEach(n => addEventListener(n, () => { used = Date.now(); }, { passive: true, capture: true }));
    setInterval(() => { if (document.hidden || Date.now() - used > 60000) return; const o = get(), u = o.use[here], old = u && Date.now() - u.at < 36e5 ? u.s : 0; o.use[here] = { s: old + 10, at: Date.now() }; set(o); }, 10000); return;
  }
  if (/\/parent\//.test(location.pathname)) return;
  const CSS = `#kx-idea{position:fixed;right:20px;bottom:20px;z-index:9990;width:min(400px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;box-sizing:border-box;background:#fff;color:#1d2a38;border:1px solid #cfd8e3;border-radius:16px;padding:16px 18px;box-shadow:0 16px 44px rgba(16,28,44,.3);font:500 16px/1.45 Inter,system-ui,sans-serif}
#kx-idea h2{margin:0 0 10px;font:800 18px/1.3 Inter,system-ui,sans-serif;color:inherit}#kx-idea label{display:block;margin:12px 0 6px;font-weight:700}#kx-idea .m{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#kx-idea button{min-height:44px;border:1px solid #b9c5d3;border-radius:11px;background:#f4f7fa;color:#1d2a38;font:700 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer;padding:6px 10px}
#kx-idea .m button.on{background:#d9e8fb;border-color:#1f5fae;box-shadow:inset 0 0 0 1px #1f5fae}#kx-idea textarea{width:100%;box-sizing:border-box;min-height:84px;border:1px solid #8fa0b3;border-radius:11px;padding:10px 12px;font:500 16px/1.45 Inter,system-ui,sans-serif;color:#1d2a38;background:#fff;resize:vertical}#kx-idea p{margin:8px 0 0;font-size:14px;color:#4a5b6d}
#kx-idea .a{display:flex;gap:8px;margin-top:12px}#kx-idea .a .go{flex:1;background:#1f5fae;border-color:#1f5fae;color:#fff}#kx-idea .a .go:disabled{background:#dfe5ec;border-color:#dfe5ec;color:#5a6876;cursor:default}#kx-idea button:focus-visible,#kx-idea textarea:focus-visible{outline:3px solid #1f63c4;outline-offset:2px}`;
  function ask(app, name) {
    const o = get(); o.last[app] = Date.now(); o.day = KX.dayKey(); delete o.use[app]; set(o); if (!document.getElementById('kx-ideac')) { const c = mk('style'); c.id = 'kx-ideac'; c.textContent = CSS; document.head.append(c); }
    const w = mk('section'); w.id = 'kx-idea'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Your ideas'); let mood = null; const m = mk('div', 'm'), t = mk('textarea'), l = mk('label', '', 'What could be better? What do you wish for?'), a = mk('div', 'a'), go = mk('button', 'go', 'Send'), no = mk('button', '', 'Not now');
    [[3, 'Great'], [2, 'Okay'], [1, 'Not so good']].forEach(([v, n]) => { const b = mk('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { mood = v; m.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); ok(); }; m.append(b); });
    const ok = () => { go.disabled = !mood && !t.value.trim(); }; t.id = 'kx-ideat'; l.htmlFor = t.id; t.maxLength = 1000; t.placeholder = GAMES.includes(app) ? 'Too easy? Boring? Something missing? A bug?' : 'Too hard? Too long? Something not clear?'; t.oninput = ok; t.addEventListener('keydown', e => { e.stopPropagation(); }); go.type = no.type = 'button'; ok(); no.onclick = () => w.remove();
    go.onclick = () => { const n = get(); n.q.push({ app, mood, text: t.value.trim(), key: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}` }); set(n); send(); w.textContent = ''; w.append(mk('h2', '', 'Thank you, Jacob!'), mk('p', '', 'Mum and Dad will read it. Good ideas can really change the app.')); setTimeout(() => w.remove(), 4500); };
    a.append(go, no); w.append(mk('h2', '', `How was ${name}?`), m, l, t, mk('p', '', 'Mum and Dad can read this. Say what you really think.'), a); document.body.append(w);
  }
  function look() {
    if (document.hidden || window.KXOne && KXOne.resting || document.getElementById('kx-idea') || document.getElementById('kx-jill')) return; const o = get(); if (o.q.length) send(); if (o.day === KX.dayKey()) return;
    const hit = Object.entries(o.use).filter(([k, u]) => u.s >= 480 && Date.now() - u.at < 18e5 && Date.now() - (o.last[k] || 0) > (GAMES.includes(k) ? 3 : 7) * 864e5).sort((a, b) => b[1].at - a[1].at)[0]; if (!hit) return; const p = (KX.APPS || []).find(x => x.id === hit[0]); if (p) ask(hit[0], (p.names || {}).jacobgao || p.name);
  }
  setTimeout(look, 5000); setInterval(look, 12000); window.KXIdea = { ask, look };
})();
