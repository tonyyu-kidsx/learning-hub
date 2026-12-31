/* Joshua's home page: 西瓜老师 reminds him, with her own voice, of his two jobs away from the screen: the cube twice (10 points) and his cup stacking shown to Daddy twice (10 points).
   Nothing is added by itself: Daddy gives the points on the parent page (Rubik's Cube, Cup stacking), and she reminds him to ask. He can answer her: done, Daddy saw it and gave the points. Then she does not remind him of that job again today (quiz_progress: cube, told:<day>; Mum and Dad see it).
   Loaded by nav.js. The recordings: content-tools/voice/xigua.py with xigua_home_lines.json. */
(function () {
  'use strict';
  const ses = window.KX && KX.session(); if (!ses || ses.kid.username !== 'joshuagao' || /\/(apps|parent|share)\//.test(location.pathname)) return;
  const ROOT = new URL('../', document.querySelector('script[src*="common/xihome.js"]').src).href, V = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/xigua/';
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const HI = [["9e926333c746", "Hi Joshua! Your teacher is here. Two fun jobs are waiting for you today: your cube, and your stacking cups."], ["91fda7c3da95", "Joshua, are your fingers ready? It is time for your cube and your stacking cups!"]],
    CUBE = ["b91de1c28f7e", "Solve the cube two times, and you get ten points."], CUPS = ["6489480d6fbb", "Then show Daddy your cup stacking two times, and you get ten more points."], ASK = ["69cdad113606", "And do not forget: go to Daddy and ask him for your points!"],
    CUPSLEFT = ["b68228165cfc", "Your cube is done, well done! Now show Daddy your cup stacking two times, and you get ten points. Do not forget to ask him for them!"],
    CUBELEFT = ["0ffa4adbd3de", "Your cups are done, super fast! Now solve the cube two times, and you get ten points. Do not forget to ask Daddy for them!"],
    BOTH = ["72f3f5045b86", "Cube and cups are both done! Well done, Joshua. Did you ask Daddy for your points? Go and ask him now!"];
  const COACH = [["bd2e30d4e75a", "And here is a challenge from me. Open Cube Coach, and try to beat your own best time!"], ["8f32b00d7b1b", "I have a cube plan for you today, only ten minutes. Get faster than yesterday, and you get points!"]], coachToday = () => { const x = ((KX.ls.get('kx-cube:joshuagao', null) || {}).days || {})[KX.dayKey()]; return !!(x && (x.solves || x.checks)); };
  /* 60% of the day's tasks: the server adds 30 free minutes (kid_bonus); she tells him twice, and before that she reminds him of it */
  const DAY60 = [[["19ef95a6d13c", "Joshua, I have great news! You have finished sixty percent of today's tasks. That gives you thirty free minutes of Minecraft, and they cost no points!"], ["06d0d2ba852b", "Go and have fun, Joshua. You earned it!"]], [["38c84172b5a3", "Joshua, your thirty free minutes of Minecraft are still waiting for you. Enjoy them, and then finish the rest of your tasks!"]]], TO60 = ["3d719daafe1e", "And here is something nice: finish sixty percent of your tasks today, and you get thirty free minutes of Minecraft!"];
  const to60 = () => { const s = KX.cachedStatus(); return KX.dayKey() >= '2026-12-28' && s && s.apps && KX.progressOf(s.apps).pct < 60 ? [TO60] : []; }; let giftAt = 0;
  async function gift() {
    if (!window.KX_NATIVE && !/[?&]gift/.test(location.search) || KX.quiet() || Date.now() - giftAt < 24e4) return false; let l = []; try { l = await KX.bonus() || []; } catch (e) { return false; } const g = l.find(x => x.k === 'day60'); giftAt = Date.now(); if (!g) return false;
    const lines = DAY60[Math.min(1, g.told)], ap = (KX.APPS || []).find(x => x.id === g.app); await ready(); card(lines, ap && [ROOT + ap.path, `Play: ${g.min} free minutes`]); talk(lines); KX.bonus(g.id).catch(() => 0); return true;
  }
  const src = f => new Promise((ok, no) => { const e = mk('script'); e.src = ROOT + f; e.onload = ok; e.onerror = no; document.head.append(e); });
  const K = KX.key('xi-home'), mem = () => { const d = KX.ls.get(K, null); return d && d.d === KX.dayKey() ? d : { d: KX.dayKey(), n: 0, at: 0, cube: 0, cups: 0 }; };
  let got = {}, busy = false, au = null, tk = 0, wait = null;
  /** The points Daddy has given today for each of the two. */
  async function given() { const r = await KX.transactions(KX.dayKey(), KX.dayKey()), g = {}; ((r && r.rows) || []).forEach(x => { if (x.day === KX.dayKey() && x.points > 0 && (x.category === 'rubik' || x.category === 'cups')) { const k = x.category === 'rubik' ? 'cube' : 'cups'; g[k] = (g[k] || 0) + x.points; } }); got = g;
    const s = await KX.quizProgress('cube', 'told:' + KX.dayKey()).catch(() => null), m = mem(); if (s && !m.told) KX.ls.set(K, { ...m, told: { cube: s.cube, cups: s.cups } }); }      // he may have told her on another computer
  const told = k => !!(mem().told || {})[k], over = k => !!got[k] || told(k), done = k => over(k) || mem()[k] >= 2;
  function tell(k, on) { const m = mem(); m.told = { ...m.told, [k]: on ? Date.now() : null }; KX.ls.set(K, m); KX.quizProgressSave('cube', 'told:' + KX.dayKey(), m.told).catch(() => 0); hush();
    if (over('cube') && over('cups')) { card([['', 'Thank you for telling me, Joshua! I will not remind you of the cube and the cups again today.']]); return; }
    const l = say(); card(l); if (on && !KX.quiet()) talk(l.slice(0, 1)); }

  function hush() { tk++; if (au) au.pause(); if (wait) { removeEventListener('pointerdown', wait, true); wait = null; } document.querySelectorAll('#kx-xi .jill').forEach(a => a.classList.remove('talk')); }
  function talk(lines) {
    hush(); const my = tk, face = on => document.querySelectorAll('#kx-xi .jill').forEach(a => a.classList.toggle('talk', on));
    const go = i => { if (my !== tk) return; face(i < lines.length); if (i >= lines.length) return; const id = lines[i][0]; au = au || new Audio(); au.onended = () => { face(false); setTimeout(() => go(i + 1), 260); }; au.onerror = () => face(false); au.src = `${V}${id.slice(0, 2)}/${id}.m4a`;
      const p = au.play(); if (p) p.catch(() => { if (my !== tk) return; face(false); wait = e => { if (e.target.closest && e.target.closest('#kx-xi')) return; removeEventListener('pointerdown', wait, true); wait = null; go(i); }; addEventListener('pointerdown', wait, true); }); };   // a browser that allows no sound before the first click
    const begin = () => { if (my !== tk) return; if (window.KXOne && KXOne.busy(au)) return setTimeout(begin, 600); go(0); }; begin();   // never on top of another coach, or of a break
  }
  const CSS = `#kx-xi{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9991;zoom:.85;width:min(720px,calc(100vw - 24px));max-height:calc(100vh - 90px);overflow:auto;box-sizing:border-box;background:#fff;color:#2a2230;border-radius:20px;padding:16px 18px;box-shadow:0 20px 60px rgba(24,14,36,.42);display:grid;grid-template-columns:150px minmax(0,1fr);gap:6px 20px;align-items:start;font:500 16.5px/1.5 Inter,system-ui,sans-serif;animation:kxxi .4s cubic-bezier(.2,1.2,.4,1)}
#kx-xi .av{width:150px;border-radius:16px}#kx-xi h2{margin:0;font:800 20px/1.3 Inter,system-ui,sans-serif;color:#2a2230}#kx-xi p{margin:4px 0 0;color:#2a2230}
#kx-xi .x{position:absolute;right:10px;top:10px;display:flex;gap:6px}#kx-xi .x button{width:40px;height:40px;border:0;border-radius:50%;background:#f3edf4;color:#2a2230;cursor:pointer;display:grid;place-items:center}#kx-xi .x svg{width:20px;height:20px}
#kx-xi .r{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}#kx-xi .r a{min-height:50px;box-sizing:border-box;padding:8px 12px;border-radius:13px;background:#5a2a45;color:#fff;text-decoration:none;font:800 16.5px/1.25 Inter,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
#kx-xi .b{grid-column:1/3;display:flex;align-items:center;gap:14px;margin-top:8px;padding:10px 12px;border-radius:14px;background:#fff3d1;color:#3b2a06;text-decoration:none}#kx-xi .b i{flex:none;width:44px;height:58px;border-radius:5px 9px 9px 5px;box-shadow:inset 5px 0 0 rgba(0,0,0,.2)}#kx-xi .b span{flex:1;min-width:0}#kx-xi .b b{display:block;font:800 16.5px/1.3 Inter,system-ui,sans-serif}#kx-xi .b em{font-style:normal;font-weight:700;color:#a02c14}#kx-xi .b u{flex:none;text-decoration:none;background:#3b2a06;color:#fff;border-radius:11px;padding:10px 16px;font-weight:800}
#kx-xi a:focus-visible,#kx-xi button:focus-visible{outline:3px solid #1f63c4;outline-offset:2px}@keyframes kxxi{from{opacity:0;transform:translate(-50%,40px)}}
#kx-xi .j{display:grid;gap:9px;margin-top:12px}#kx-xi .j>div{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:14px;background:#e6f6ef;color:#12352a}#kx-xi .j>div>svg{flex:none;width:44px;height:44px}#kx-xi .j span{flex:1;min-width:0;font-weight:500}#kx-xi .j b{display:block;font:800 16.5px/1.3 Inter,system-ui,sans-serif}#kx-xi .j button{flex:none;width:46px;height:46px;border:3px solid #1c7a58;border-radius:50%;background:#fff;color:#1c7a58;font:800 18px/1 Inter,system-ui,sans-serif;cursor:pointer}#kx-xi .j button.on{background:#1c7a58;color:#fff}#kx-xi .j>div{flex-wrap:wrap}#kx-xi .j button.tell{width:auto;height:auto;min-height:44px;border-radius:12px;border-width:2px;padding:8px 14px;font-size:15px;line-height:1.25}#kx-xi .j button.tell:first-of-type{margin-left:auto}#kx-xi .j span+.tell,#kx-xi .j button+.tell{flex:0 1 auto}#kx-xi .j .got{font-weight:800;color:#1c6b4d}
@media(max-width:560px){#kx-xi{grid-template-columns:76px minmax(0,1fr);gap:6px 12px;padding:14px;font-size:15.5px}#kx-xi .av{width:76px}#kx-xi h2{padding-right:92px;font-size:18px}#kx-xi .t{display:contents}#kx-xi .av{grid-row:1/3}#kx-xi h2,#kx-xi .t>p{grid-column:2}#kx-xi .j{grid-column:1/3}#kx-xi .r{grid-template-columns:1fr;grid-column:1/3}#kx-xi .b{flex-wrap:wrap}#kx-xi .b u{flex:1 0 100%;text-align:center;box-sizing:border-box}}@media(prefers-reduced-motion:reduce){#kx-xi{animation:none}}`;
  const I = { say: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/></svg>', no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
  const PIC = { cube: '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="2" y="2" width="40" height="40" rx="7" fill="#1b2a33"/><g><rect x="5.500" y="5.500" width="9.500" height="9.500" rx="2" fill="#f4c20d"/><rect x="17.200" y="5.500" width="9.500" height="9.500" rx="2" fill="#2f7de1"/><rect x="29" y="5.500" width="9.500" height="9.500" rx="2" fill="#fff"/><rect x="5.500" y="17.200" width="9.500" height="9.500" rx="2" fill="#23a45b"/><rect x="17.200" y="17.200" width="9.500" height="9.500" rx="2" fill="#e5484d"/><rect x="29" y="17.200" width="9.500" height="9.500" rx="2" fill="#f4c20d"/><rect x="5.500" y="29" width="9.500" height="9.500" rx="2" fill="#f07f1a"/><rect x="17.200" y="29" width="9.500" height="9.500" rx="2" fill="#fff"/><rect x="29" y="29" width="9.500" height="9.500" rx="2" fill="#2f7de1"/></g></svg>',
    cups: '<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="#e5484d"><path d="M17 3h10l3 12H14z"/><path d="M10 17h10l3 12H7z" fill="#2f7de1"/><path d="M24 17h10l3 12H21z" fill="#f4c20d"/><path d="M4 31h9l2.500 11H1z" fill="#23a45b"/><path d="M17.500 31h9l2.500 11H15z"/><path d="M31 31h9l2.500 11H29z" fill="#f07f1a"/></g></svg>' };
  async function ready() { if (!window.CAST) { window.CH_XI = 1; const c = mk('link'); c.rel = 'stylesheet'; c.href = ROOT + 'apps/chess/cast.css'; document.head.append(c); await src('apps/chess/cast.js'); } if (!document.getElementById('kx-xic')) { const s = mk('style'); s.id = 'kx-xic'; s.textContent = CSS; document.head.append(s); } }
  function card(lines, play) {
    const old = document.getElementById('kx-xi'); if (old) old.remove(); const w = mk('section'); w.id = 'kx-xi'; w.setAttribute('role', 'status'); w.setAttribute('aria-label', '西瓜老师');
    const t = mk('div', 't'), x = mk('div', 'x'), j = mk('div', 'j'), bt = (k, n, f) => { const e = mk('button'); e.type = 'button'; e.innerHTML = I[k]; e.title = n; e.setAttribute('aria-label', n); e.onclick = f; x.append(e); };
    if (lines[0][0]) bt('say', 'Hear 西瓜老师 again', () => talk(lines)); bt('no', 'Close', () => { hush(); w.remove(); });
    const row = (k, name, what) => { const r = mk('div'), s = mk('span'), d = mem(); r.innerHTML = PIC[k]; s.append(mk('b', '', name), what); r.append(s);
      if (got[k]) r.append(mk('span', 'got', `✓ Daddy gave you ${got[k]}`));
      else if (told(k)) { const u = mk('button', 'tell', 'Undo'); u.type = 'button'; u.setAttribute('aria-label', `${name}: undo`); u.onclick = () => tell(k, false); r.append(mk('span', 'got', '✓ Done. No more reminders today.'), u); }
      else { [1, 2].forEach(n => { const b = mk('button', d[k] >= n ? 'on' : '', d[k] >= n ? '✓' : n); b.type = 'button'; b.setAttribute('aria-label', `${name}, time ${n}`); b.setAttribute('aria-pressed', String(d[k] >= n)); b.onclick = () => { const m = mem(); m[k] = m[k] >= n ? n - 1 : n; KX.ls.set(K, m); const l = say(); card(l); if (m[k] === 2 && !KX.quiet()) talk(l); }; r.append(b); });
        const b = mk('button', 'tell', 'Done! Daddy saw it and gave me points'); b.type = 'button'; b.onclick = () => tell(k, true); r.append(b); } j.append(r); };
    if (play) { const q = mk('div', 'r'), a = mk('a', '', play[1]); a.href = play[0]; q.append(a); t.append(mk('h2', '', '西瓜老师'), mk('p', '', lines.map(l => l[1]).join(' ')), q); w.append(CAST.jill('cheer', 'grin'), t, x); document.body.append(w); return; }
    row('cube', "Rubik's Cube, 2 times", '10 points from Daddy'); row('cups', 'Cup stacking, show Daddy 2 times', '10 points from Daddy');
    t.append(mk('h2', '', '西瓜老师'), mk('p', '', lines.map(l => l[1]).join(' ')), j); if ((ses.kid.apps || []).includes('cube')) { const q = mk('div', 'r'), a = mk('a', '', 'Open Cube Coach'); a.href = ROOT + 'apps/cube/index.html'; q.append(a, mk('p', '', 'Up to 15 points for getting better.')); t.append(q); } w.append(CAST.jill(done('cube') && done('cups') ? 'cheer' : 'wave', done('cube') && done('cups') ? 'grin' : 'smile'), t, x); document.body.append(w);
  }
  /* bonus points for a new level (levelup.js) */
  const LEVEL = [["fa2dc94961e6", "Joshua, I have good news! When you get better at Pinyin, English, maths, chess or any of your apps, you go up a level, and every new level gives you bonus points!"], ["12b303a27bf8", "Joshua, look at your level bars! The next level is getting closer, and bonus points are waiting there. Shall we go and get them?"]];
  const level = () => window.KXLevel && mem().n < 1 ? [LEVEL[KX.ls.get(KX.key('xi-level'), 0) < 2 ? 0 : 1]] : [];
  const say = () => [...( done('cube') && done('cups') ? [BOTH] : done('cube') ? [CUPSLEFT] : done('cups') ? [CUBELEFT] : [HI[mem().n % 2], CUBE, CUPS, ASK]), ...((ses.kid.apps || []).includes('cube') && !coachToday() && !over('cube') ? [COACH[new Date().getDate() % 2]] : [])];
  /** At most 3 times a day, two hours apart, never on top of another card; quiet once Daddy has given both, or he has told her so. */
  async function look(force) {
    if (busy || document.hidden || (window.KXOne && KXOne.resting) || !KX.session() || document.querySelector('#kx-xi,#kx-read')) return; busy = true;
    if (!force && await gift().catch(() => false)) { busy = false; return; } const d = mem(); if (!force && (d.n >= 3 || Date.now() - d.at < 72e5)) { busy = false; return; }
    try {
      await given(); if (force || !(over('cube') && over('cups'))) {
        await ready();
        const v = level(), l = [...say(), ...to60(), ...v]; if (v.length) KX.ls.set(KX.key('xi-level'), KX.ls.get(KX.key('xi-level'), 0) + 1); KX.ls.set(K, { ...mem(), n: d.n + 1, at: Date.now() }); card(l); if (!KX.quiet()) talk(l);
      }
    } catch (e) { /* no internet: the next look tries again */ } busy = false;
  }
  window.KXXi = { look, hush }; addEventListener('pagehide', hush); document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); else setTimeout(look, 1500); });
  setTimeout(look, 2500); setInterval(look, 60000);
})();
