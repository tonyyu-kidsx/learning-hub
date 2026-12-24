/* Home-page celebrations (雅格 and 孔明): Star Day, 70%+ of today's apps done, and a 3+ day streak.
   Each one shows once per day. Look follows the child's home theme: 'blocks' (pixel) or 'trainer' (neon). Original artwork, no copied characters. */
(function () {
  'use strict';
  const STYLE = `
  .kxc{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(6,10,24,.72);backdrop-filter:blur(3px);animation:kxcFade .3s ease both}
  .kxc canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .kxc-card{position:relative;z-index:2;width:min(440px,90vw);padding:30px 26px 22px;text-align:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;
    animation:kxcPop .7s cubic-bezier(.2,1.6,.4,1) both}
  .kxc-big{font-size:78px;line-height:1;margin:4px 0 6px;display:inline-block}
  .kxc-num{font-size:54px;font-weight:900;line-height:1;letter-spacing:-1px}
  .kxc-t{font-size:28px;font-weight:900;margin:10px 0 6px;letter-spacing:.5px}
  .kxc-s{font-size:16px;line-height:1.45;margin:0 0 6px}
  .kxc-n{font-size:14px;margin:8px 0 0;opacity:.85}
  .kxc-go{margin-top:18px;font:inherit;font-weight:800;font-size:17px;padding:12px 30px;cursor:pointer}
  .kxc-dots{margin-top:10px;font-size:12px;opacity:.6}
  .kxc.shake .kxc-card{animation:kxcPop .7s cubic-bezier(.2,1.6,.4,1) both,kxcShake .5s .55s both}
  .kxc-rays{position:absolute;z-index:1;width:900px;height:900px;left:50%;top:50%;margin:-450px 0 0 -450px;pointer-events:none;opacity:.55;
    background:repeating-conic-gradient(from 0deg,rgba(255,214,77,.35) 0 9deg,transparent 9deg 22deg);border-radius:50%;
    -webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%);animation:kxcSpin 14s linear infinite}
  .kxc-ring{width:150px;height:150px;margin:2px auto 4px;position:relative}
  .kxc-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
  .kxc-ring .num{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;font-weight:900}
  .kxc-flame{animation:kxcFlick 1.1s ease-in-out infinite}
  .kxc-star{animation:kxcStar 1.6s ease-in-out infinite}
  /* 孔明: pixel blocks */
  .kxc.blocks .kxc-card{background:#f4e8c8;color:#1d2330;border:5px solid #1d2330;border-radius:4px;box-shadow:inset -6px -6px 0 rgba(0,0,0,.18),inset 6px 6px 0 rgba(255,255,255,.5),0 12px 0 rgba(0,0,0,.35);
    font-family:ui-rounded,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",system-ui,sans-serif}
  .kxc.blocks .kxc-t{font-size:30px;text-transform:uppercase;text-shadow:none}
  .kxc.blocks .kxc-s,.kxc.blocks .kxc-n{font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
  .kxc.blocks .kxc-go{background:#3f7f24;color:#fff;border:4px solid #1d2330;border-radius:3px;box-shadow:inset -4px -4px 0 rgba(0,0,0,.25),inset 4px 4px 0 rgba(255,255,255,.35);text-shadow:none;font-family:ui-rounded,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",system-ui,sans-serif}
  .kxc.blocks .kxc-go:hover{filter:brightness(1.08)}
  .kxc.blocks .kxc-ring .num{font-family:ui-rounded,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",system-ui,sans-serif}
  /* 雅格: neon trainer */
  .kxc.trainer .kxc-card{background:linear-gradient(160deg,#121b3d,#0a0f24);color:#e9eeff;border:1px solid rgba(140,170,255,.35);border-radius:22px;
    box-shadow:0 0 0 1px rgba(0,209,255,.25),0 0 40px rgba(0,209,255,.35),0 0 90px rgba(155,92,255,.35)}
  .kxc.trainer .kxc-card::before{content:"";position:absolute;inset:-2px;border-radius:24px;padding:2px;pointer-events:none;
    background:conic-gradient(from var(--a,0deg),#00d1ff,#9b5cff,#ff3d7f,#ffd64d,#00d1ff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
    -webkit-mask-composite:xor;mask-composite:exclude;animation:kxcBorder 3s linear infinite}
  .kxc.trainer .kxc-t{background:linear-gradient(90deg,#00d1ff,#9b5cff,#ff3d7f);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:30px;text-transform:uppercase;letter-spacing:2px}
  .kxc.trainer .kxc-s{color:#c9d3f5}.kxc.trainer .kxc-n{color:#93a0c8}
  .kxc.trainer .kxc-go{background:linear-gradient(90deg,#00d1ff,#9b5cff);color:#fff;border:0;border-radius:999px;box-shadow:0 0 22px rgba(0,209,255,.5)}
  .kxc.trainer .kxc-go:hover{box-shadow:0 0 32px rgba(155,92,255,.8)}
  @property --a{syntax:"<angle>";inherits:false;initial-value:0deg}
  @keyframes kxcBorder{to{--a:360deg}}
  @keyframes kxcFade{from{opacity:0}}
  @keyframes kxcPop{0%{transform:scale(.3) rotate(-6deg);opacity:0}60%{opacity:1}100%{transform:none}}
  @keyframes kxcShake{0%,100%{transform:none}20%{transform:translate(-8px,3px) rotate(-1deg)}40%{transform:translate(7px,-4px) rotate(1deg)}60%{transform:translate(-5px,2px)}80%{transform:translate(4px,-2px)}}
  @keyframes kxcSpin{to{transform:rotate(360deg)}}
  @keyframes kxcFlick{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.12) rotate(3deg)}}
  @keyframes kxcStar{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.15) rotate(10deg)}}
  @media (prefers-reduced-motion:reduce){.kxc *,.kxc{animation:none!important}}`;

  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; };

  /* ---------- particles ---------- */
  function particles(canvas, theme, kind) {
    const ctx = canvas.getContext('2d'); let W, H; const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener('resize', size);
    const pix = theme === 'blocks';
    const cols = pix ? ['#5bbd3a', '#ffcf3f', '#3fa7ff', '#e0457f', '#9b6bd6', '#ff8a2a', '#7cb342', '#fff']
                     : kind === 'streak' ? ['#ff3d7f', '#ff8a2a', '#ffd64d', '#fff'] : ['#00d1ff', '#9b5cff', '#ff3d7f', '#ffd64d', '#fff'];
    const P = [];
    const burst = (x, y, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random());
      P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .25, life: 1, d: .006 + Math.random() * .012, s: pix ? 6 + (Math.random() * 3 | 0) * 3 : 2 + Math.random() * 3,
        c: cols[Math.random() * cols.length | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .3 }); } };
    const rain = n => { for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vx: (Math.random() - .5) * 1.5, vy: 2 + Math.random() * 3, life: 1, d: .003,
      s: pix ? 8 : 3 + Math.random() * 4, c: cols[Math.random() * cols.length | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .2, conf: true }); };
    const embers = n => { for (let i = 0; i < n; i++) P.push({ x: W / 2 + (Math.random() - .5) * 260, y: H / 2 + 120, vx: (Math.random() - .5) * 1.2, vy: -1.5 - Math.random() * 3, life: 1,
      d: .008 + Math.random() * .01, s: pix ? 6 : 2 + Math.random() * 3, c: cols[Math.random() * cols.length | 0], r: 0, vr: 0, up: true }); };
    let t = 0, raf, stop = false; const R = reduce();
    const scale = R ? .25 : 1;
    if (kind === 'star') { burst(W / 2, H / 2, 160 * scale, 11); rain(120 * scale); }
    else if (kind === 'pct') { burst(W / 2, H / 2, 110 * scale, 8); }
    else embers(60 * scale);
    function frame() {
      if (stop) return; t++;
      if (!R && kind === 'star' && t % 38 === 0 && t < 400) burst(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .45), 70, 7);
      if (!R && kind === 'pct' && t % 55 === 0 && t < 300) burst(W * (.2 + Math.random() * .6), H * (.2 + Math.random() * .4), 50, 6);
      if (!R && kind === 'streak' && t % 4 === 0 && t < 600) embers(3);
      ctx.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i];
        if (p.up) { p.vy -= .02; p.vx += (Math.random() - .5) * .2; } else { p.vy += p.conf ? .03 : .16; p.vx *= .99; }
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.d;
        if (p.life <= 0 || p.y > H + 30) { P.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4)); ctx.fillStyle = p.c;
        if (pix) { const s = p.s; ctx.fillRect(Math.round(p.x / 3) * 3, Math.round(p.y / 3) * 3, s, s); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(Math.round(p.x / 3) * 3 + s - 2, Math.round(p.y / 3) * 3, 2, s); }
        else if (p.conf) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s, -p.s / 3, p.s * 2, p.s / 1.5); ctx.restore(); }
        else { ctx.shadowBlur = 12; ctx.shadowColor = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    frame();
    return () => { stop = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }

  function ring(pct, theme) {
    const w = el('div', 'kxc-ring'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 36 36');
    const c = (stroke, dash, col) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', 18); e.setAttribute('cy', 18); e.setAttribute('r', 15.9155);
      e.setAttribute('fill', 'none'); e.setAttribute('stroke', col); e.setAttribute('stroke-width', stroke); e.setAttribute('stroke-dasharray', dash);
      if (theme === 'trainer') e.style.filter = 'drop-shadow(0 0 2px ' + col + ')'; return e; };
    const bg = c(3.4, '100 0', theme === 'blocks' ? 'rgba(29,35,48,.18)' : 'rgba(140,170,255,.18)');
    const fg = c(3.4, '0 100', theme === 'blocks' ? '#5bbd3a' : '#00d1ff');
    if (theme === 'blocks') fg.setAttribute('stroke-linecap', 'butt'); else fg.setAttribute('stroke-linecap', 'round');
    svg.append(bg, fg); const num = el('div', 'num', '0%'); w.append(svg, num);
    const t0 = performance.now(), dur = reduce() ? 0 : 1300;
    const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3), v = Math.round(pct * e);
      fg.setAttribute('stroke-dasharray', `${pct * e} ${100 - pct * e}`); num.textContent = v + '%'; if (k < 1) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 350);
    return w;
  }
  function countUp(node, to) {
    const t0 = performance.now(), dur = reduce() ? 0 : 900;
    const step = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    setTimeout(() => requestAnimationFrame(step), 300);
  }

  /* ---------- one popup ---------- */
  function showOne(item, theme, idx, total) {
    return new Promise(done => {
      if (!document.getElementById('kxc-style')) { const s = el('style'); s.id = 'kxc-style'; s.textContent = STYLE; document.head.appendChild(s); }
      const wrap = el('div', `kxc ${theme} ${item.kind === 'star' ? 'shake' : ''}`);
      wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', item.title);
      const cv = el('canvas'); wrap.appendChild(cv);
      if (item.kind === 'star') wrap.appendChild(el('div', 'kxc-rays'));
      const card = el('div', 'kxc-card');
      if (item.kind === 'star') card.appendChild(el('div', 'kxc-big kxc-star', theme === 'blocks' ? '🌟' : '⭐'));
      if (item.kind === 'pct') card.appendChild(ring(item.pct, theme));
      if (item.kind === 'streak') { card.appendChild(el('div', 'kxc-big kxc-flame', '🔥')); const n = el('div', 'kxc-num', '0'); card.appendChild(n); countUp(n, item.days); }
      card.append(el('div', 'kxc-t', item.title), el('p', 'kxc-s', item.sub));
      if (item.note) card.appendChild(el('p', 'kxc-n', item.note));
      const go = el('button', 'kxc-go', item.button || "Let's go!"); go.type = 'button'; card.appendChild(go);
      if (total > 1) card.appendChild(el('div', 'kxc-dots', `${idx + 1} / ${total}`));
      wrap.appendChild(card); document.body.appendChild(wrap);
      const stop = particles(cv, theme, item.kind);
      const close = () => { stop(); wrap.style.transition = 'opacity .25s'; wrap.style.opacity = '0'; setTimeout(() => { wrap.remove(); done(); }, 250); document.removeEventListener('keydown', key); };
      const key = e => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
      go.onclick = close; wrap.addEventListener('click', e => { if (e.target === wrap) close(); }); document.addEventListener('keydown', key);
      setTimeout(() => go.focus(), 50);
    });
  }

  /* ---------- what to show today ---------- */
  const STREAK_STEPS = [[3, 10], [7, 30], [14, 50], [30, 100]];
  function nextStreakReward(n) {
    for (const [d, r] of STREAK_STEPS) if (d > n) return [d, r];
    return [Math.ceil((n + 1) / 30) * 30, 100];
  }
  function build(st, apps) {
    const out = []; const p = apps;   // {done,total,pct}
    if (st.today_star) out.push({ kind: 'star', title: 'Star Day!',
      sub: `${st.star_have} of your apps have 4+ points today. That's a Star Day — +20 bonus points tonight at 23:59!`,
      note: 'Legendary work. Keep finishing the rest for an even bigger day.', button: 'Awesome!' });
    else if (p.total && p.pct >= 70) { const left = Math.max(0, (st.star_need || 0) - (st.star_have || 0));
      out.push({ kind: 'pct', pct: p.pct, title: `${p.pct}% done today!`, sub: `${p.done} of ${p.total} apps finished. You're on fire!`,
        note: left ? `Just ${left} more app${left > 1 ? 's' : ''} for a Star Day (+20)!` : 'Keep going!', button: 'Keep going!' }); }
    if ((st.streak || 0) >= 3) { const n = st.streak, [d, r] = nextStreakReward(n);
      out.push({ kind: 'streak', days: n, title: `${n}-day streak!`,
        sub: st.streak_today ? `40+ points today already — your streak is safe. Amazing!` : `You've had 40+ points ${n} days in a row. Get 40+ today (${st.streak_pts || 0} so far) to keep it alive!`,
        note: `Day ${d} streak = +${r} bonus points.`, button: st.streak_today ? 'Yes!' : "I'm on it!" }); }
    return out;
  }

  let busy = false;
  async function maybeShow(user, theme, st, progress, day) {
    if (busy || !st || !theme) return; busy = true;
    try {
      const seen = k => { try { return localStorage.getItem(`kxc:${user}:${day}:${k}`); } catch (e) { return '1'; } };
      const mark = k => { try { localStorage.setItem(`kxc:${user}:${day}:${k}`, '1'); } catch (e) { /* none */ } };
      const list = build(st, progress).filter(i => !seen(i.kind) && !(i.kind === 'pct' && seen('star')));
      for (let i = 0; i < list.length; i++) { mark(list[i].kind); if (list[i].kind === 'star') mark('pct'); await showOne(list[i], theme, i, list.length); }
    } finally { busy = false; }
  }
  window.KXCelebrate = { maybeShow, _showOne: showOne, _build: build };
})();
