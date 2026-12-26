'use strict';
/* The small chat at the right while both brothers are in one world: words and emoji only, the last ten lines. It goes over the live channel of the world (duo.js);
 * each computer keeps its own ten lines, and the one who comes in gets those of the other. Nothing is stored on the server; Mum and Dad see how many messages were sent. */
(function (J) {
  const C = J.Chat = {}, MAX = 10, LEN = 120, EMO = ['😀', '😂', '👍', '❤️', '🎉', '🔥', '😮', '😢', '🙏', '👋'], ME = () => KX.session().kid.username, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  let A = {}, box = null, log, form, inp, emo, L = [], key = '', fresh = 0; C.on = a => { A = a; };
  const good = m => m && typeof m.i === 'string' && m.i.length < 40 && typeof m.x === 'string' && m.x.trim() && Number.isFinite(m.t) && typeof m.u === 'string', clean = m => ({ i: m.i, u: m.u, t: m.t, x: m.x.replace(/\s+/g, ' ').trim().slice(0, LEN) });
  const add = list => { const old = new Set(L.map(m => m.i)), n = list.filter(m => good(m) && !old.has(m.i)).map(clean); if (!n.length) return 0; L = [...L, ...n].sort((a, b) => a.t - b.t).slice(-MAX); KX.ls.set(key, L); draw(); return n.length; };
  function build() {
    if (box) return; box = mk('section'); box.id = 'dchat'; box.setAttribute('aria-label', `Chat with ${J.Duo.mate}`); const h = mk('button', 'dh'); h.type = 'button'; h.append(mk('b', '', `Chat with ${J.Duo.mate}`), mk('small', '', A.touch() ? 'Tap to write' : 'Press T to write')); h.onclick = () => C.write(); log = mk('div', 'dl'); log.setAttribute('aria-live', 'polite'); log.onclick = () => C.write();
    form = mk('form'); form.hidden = true; emo = mk('div', 'de'); EMO.forEach(e => { const b = mk('button', '', e); b.type = 'button'; b.setAttribute('aria-label', `Add ${e}`); b.onclick = () => { if (inp.value.length + e.length <= LEN) inp.value += e; inp.focus(); }; emo.append(b); }); inp = mk('input'); inp.maxLength = LEN; inp.autocomplete = 'off'; inp.placeholder = 'Write a message'; inp.setAttribute('aria-label', 'Your message'); const s = mk('button', 'ds', 'Send'), r = mk('div', 'dr'); r.append(inp, s); form.append(emo, r);
    form.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) C.send(t); inp.value = ''; done(); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); done(); } }; box.append(h, log, form); document.querySelector('#game').append(box);
  }
  const draw = () => { if (!box) return; const me = ME(); log.replaceChildren(...L.map(m => { const p = mk('p', m.u === me ? 'me' : ''); p.append(mk('b', '', m.u === me ? 'You' : J.Duo.mate), document.createTextNode(m.x)); return p; })); if (!L.length) log.append(mk('p', 'none', 'No messages yet.')); log.scrollTop = 1e6; };
  const done = () => { if (form.hidden) return; form.hidden = true; box.classList.remove('on'); inp.blur(); const G = A.G(); if (G && G.state === 'play' && !G.bag) A.lock(); };
  C.busy = () => !!form && !form.hidden;
  C.write = () => { const G = A.G(); if (!G || !G.duo || !G.duo.peer || G.state !== 'play' || G.bag) return false; form.hidden = false; box.classList.add('on', 'new'); fresh = 8; A.free(); inp.focus(); log.scrollTop = 1e6; return true; };
  C.send = x => { const G = A.G(); if (!G || !G.duo) return; const m = clean({ i: ME()[1] + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), u: ME(), t: Date.now(), x }); add([m]); G.duo.chat({ m: [m] }); if (J.Trail) J.Trail.n('msg'); };
  /** A world for two is opened: its last ten lines on this computer. */
  C.enter = w => { key = KX.key('bp-chat-' + w.key); L = (KX.ls.get(key, []) || []).filter(good).slice(-MAX); build(); draw(); }; C.list = () => L;
  C.hear = m => { if (!Array.isArray(m.m)) return; const n = add(m.m.slice(-MAX)); if (n && !m.old) { fresh = 8; J.snd.play('pop'); } };
  C.tick = (G, dt) => { if (!box) return; const on = !!(G.duo && G.duo.peer); if (box.hidden === on) { box.hidden = !on; if (!on) done(); } if (on && !C.busy()) { fresh = Math.max(0, fresh - dt); box.classList.toggle('new', fresh > 0); } if (C.busy() && (G.state !== 'play' || G.bag)) done(); };
  C.leave = () => { if (box) { done(); box.remove(); box = null; form = null; } L = []; };
})(window.JM);
