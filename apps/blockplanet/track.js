'use strict';
/* One key to find the brother in a world for two: an arrow, the distance, and a tall light where he stands. */
(function (J) {
  const tk = J.track = { on: false }, $ = s => document.querySelector(s), can = G => !J.JAC && !!(G && G.duo); let t = 0, tip = () => 0;
  tk.start = f => { tip = f; };
  tk.toggle = G => {
    if (J.JAC) return; const M = J.Duo.mate; if (!can(G)) return tip(`Finding ${M} works in a world for two. Choose Worlds, then one that you both play in.`, 6);
    if (!G.duo.peer) { tk.on = false; return tip(`${M} is not in this world now. Ask him to open it too.`, 5); }
    tk.on = !tk.on; t = 0; tip(tk.on ? `Finding ${M}: follow the arrow to the tall yellow light. Press Y again to stop.` : `Stopped finding ${M}.`, 5); J.snd.play('pop', .8); tk.tick(G, 1);
  };
  tk.tick = (G, dt) => {
    const b = $('#findBtn'), q = G.duo && G.duo.peer; if (!q && tk.on) { tk.on = false; if (G.duo) tip(`${J.Duo.mate} left, so the search stopped.`, 4); } t -= dt; if (t > 0) return; t = .1; b.hidden = !(can(G) && q); if (b.hidden) return;
    const M = J.Duo.mate, i = b.firstElementChild, e = b.lastElementChild; b.classList.toggle('on', tk.on); b.setAttribute('aria-pressed', tk.on); i.hidden = !tk.on; if (!tk.on) { if (e.textContent !== `Find ${M} (Y)`) e.textContent = `Find ${M} (Y)`; return; }
    const p = G.p, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), dy = q.y - p.y; if (d < 5 && Math.abs(dy) < 5) { tk.on = false; tip(`You found ${M}!`, 4); J.snd.play('make', .8); t = 0; return; }
    let a = Math.atan2(dx, -dz) + p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); i.style.transform = `rotate(${a}rad)`; const w = Math.abs(a) < .4 ? 'straight ahead' : Math.abs(a) > 2.5 ? 'behind you' : a > 0 ? 'to your right' : 'to your left', s = `${M} · ${Math.round(d)} m · ${w}${d < 40 && Math.abs(dy) > 6 ? dy > 0 ? ', higher up' : ', lower down' : ''}`; if (e.textContent !== s) e.textContent = s;
  };
  tk.draw = (B, G, X, Y, Z) => { const q = G.duo && G.duo.peer; if (!tk.on || !q) return; const dx = q.x - X, dz = q.z - Z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, 70 / d), w = .16 + d * k * .006, m = new J.Pose().t(dx * k, q.y - Y, dz * k).ry(G.age); B.box(m, -w, 2.6, -w, w, 90, w, 'white', [1, .82, .2], -1, 0); };
  tk.stop = () => { tk.on = false; $('#findBtn').hidden = true; };
})(window.JM);
