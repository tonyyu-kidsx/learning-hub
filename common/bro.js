/* Jacob and Joshua: one line under the top bar that says which game the brother is playing now. Minecraft: one click leads into the world he is in.
   Only on the home page and in Minecraft: learning pages stay quiet. Loaded by nav.js. The game sets KXBro.where() and KXBro.join(). */
(function () {
  'use strict';
  const ses = window.KX && KX.session(), path = location.pathname, app = (path.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || '';
  if (!ses || !KX.bro || !['jacobgao', 'joshuagao'].includes(ses.kid.username) || app && app !== 'blockplanet' || /\/(parent|share)\//.test(path)) return;
  const NAME = ses.kid.username === 'jacobgao' ? 'Joshua' : 'Jacob', GAME = { blockplanet: 'Minecraft', minecraft: 'Minecraft', beatleap: 'Beat Leap', blockdrop: 'Blocks', gridteen: 'Blocks', dropkid: 'Blocks', chess: 'J&J Chess', mathmine: 'Speed Math', doudizhu: '斗地主' };
  const ROOT = new URL('../', document.querySelector('script[src*="common/bro.js"]').src).href, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const B = window.KXBro = { name: NAME, state: null, where: null, join: null, on: null, fast: false }; let el = null, key = '', busy = false;
  const css = mk('style'); css.textContent = `.kxn-bro{all:initial;display:flex;align-items:center;justify-content:center;gap:6px 12px;flex-wrap:wrap;box-sizing:border-box;padding:6px 14px;background:#f4f7f8;color:#4b5d66;border-bottom:1px solid #dde5e8;position:relative;z-index:38;font:600 14px/1.35 -apple-system,BlinkMacSystemFont,"Avenir Next","PingFang SC","Segoe UI",sans-serif}
.kxn-bro i{width:9px;height:9px;border-radius:50%;background:#aab7bd;flex:none}.kxn-bro.on{background:#e8f5ec;color:#17452a;border-bottom-color:#bfe0ca}.kxn-bro.on i{background:#27964f}.kxn-bro span{all:unset;overflow-wrap:anywhere}
.kxn-bro button{all:unset;box-sizing:border-box;cursor:pointer;min-height:32px;padding:5px 16px;border-radius:9px;background:#1f7a42;color:#fff;font:700 14px/1.4 inherit;font-family:inherit}.kxn-bro button:hover{background:#17632f}.kxn-bro button:focus-visible{outline:3px solid #e8a21c;outline-offset:2px}`; css.textContent += '.kxn-bro.in{padding:3px 10px;border:1px solid #d3dde1;border-radius:9px;background:#fff;gap:4px 9px}.kxn-bro.in.on{background:#e8f5ec;border-color:#bfe0ca}.kxn-bro.in button{min-height:28px;padding:3px 12px}'; document.head.append(css);
  const shown = () => { const e = document.querySelector('.kxn-sum-in'); return !!(e && e.getClientRects().length); };   // the points strip is hidden while a game world is open
  function paint() {
    const s = B.state, g = s && s.app && GAME[s.app], me = B.where && B.where(), w = s && s.world, same = !!(me && w && me.key !== 'solo' && me.key === w.key), show = s && (g || !app);
    const k = JSON.stringify([show, g, w, same, s && s.brk]); if (k === key && (!show || el && el.isConnected && el.classList.contains('in') === shown())) return; key = k; if (!show) { if (el) el.remove(); el = null; dispatchEvent(new Event('resize')); return; }
    if (!el) { el = mk('div', 'kxn-bro'); el.setAttribute('role', 'status'); } const strip = document.querySelector('.kxn-sum-in'), inside = shown(); el.classList.toggle('in', !!inside);
    if (inside) { if (el.parentNode !== strip) { const c = strip.querySelector('.kxn-cur'); if (c) c.after(el); else strip.prepend(el); } }
    const after = !inside && (document.querySelector('.kxn-phone') || document.querySelector('nav.kxn, .kxn')); if (after && after.nextSibling !== el) after.after(el);
    el.classList.toggle('on', !!g); el.textContent = ''; el.append(mk('i'), mk('span', '', !g ? s.brk ? `${NAME} is having a break` : `${NAME} is not playing a game now` : same ? `${NAME} is in this world with you` : `${NAME} is playing ${g}${w && w.name ? `, in “${w.name}”` : ''}`));
    if (g && s.app === 'blockplanet' && !same) { const b = mk('button', '', `Join ${NAME}`); b.type = 'button'; b.onclick = () => { b.blur(); if (B.join) B.join(); else location.href = ROOT + 'apps/blockplanet/index.html?join=1'; }; el.append(b); }
    dispatchEvent(new Event('resize'));
  }
  B.poll = async () => { if (busy || document.hidden || !KX.session()) return B.state; busy = true; try { B.state = await KX.bro.now(app === 'blockplanet', B.where ? B.where() : null); paint(); if (B.on) B.on(B.state); } catch (e) { /* no connection: the line stays as it is */ } finally { busy = false; } return B.state; };
  B.poll(); setInterval(B.poll, 10000); setInterval(() => { if (B.state && !document.hidden) paint(); }, 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden) B.poll(); }); dispatchEvent(new Event('kxbro'));
})();
