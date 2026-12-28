'use strict';
/* Daddy's pages, under the navigation bar: 雅格, 孔明 and Mummy — is J&J open there now, and where the device was last. Only he gets this (the database checks it). */
(function () {
  const s = window.KX && KX.session(), bar = document.querySelector('.kxn'); if (!s || KX.TRY || s.kid.username !== 'daddy' || !bar || window.KXDad) return; window.KXDad = 1;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, ROOT = bar.querySelector('a').href.replace(/index\.html.*/, ''); let list = null, at = 0, bad = false;
  const css = mk('style'); css.textContent = `.kxd{all:initial;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:8px;padding:8px 14px;background:#f4f6fb;border-bottom:1px solid #dde3f0;position:relative;z-index:38;font:500 14px/1.35 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#1d2740}
.kxd a{all:unset;box-sizing:border-box;flex:1 1 230px;min-width:0;display:grid;grid-template-columns:12px minmax(0,1fr);gap:0 10px;align-items:center;padding:7px 12px;border-radius:10px;background:#fff;border:1px solid #dde3f0;cursor:pointer}.kxd a:hover{border-color:#8ea2cf}.kxd a:focus-visible{outline:3px solid #3f6fd8;outline-offset:1px}
.kxd i{width:11px;height:11px;border-radius:50%;background:#a9b1c2}.kxd .on i{background:#1c9d5b}.kxd b{font-weight:700;margin-right:8px}.kxd .on em{color:#14713f;font-weight:600}.kxd em{font-style:normal;color:#5b6579}.kxd span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kxd small{grid-column:2;font-size:13px;color:#5b6579;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:640px){.kxd{padding:6px 10px;gap:6px}.kxd a{flex-basis:100%;padding:6px 10px}}`; document.head.append(css);
  const box = mk('div', 'kxd'); box.lang = 'zh'; box.setAttribute('aria-label', '雅格、孔明和妈妈现在的状况'); bar.after(box);
  const ago = t => t < 120 ? '刚刚' : t < 3600 ? `${Math.floor(t / 60)} 分钟前` : t < 86400 ? `${Math.floor(t / 3600)} 小时前` : `${Math.floor(t / 86400)} 天前`, WHY = { ask: '已经在请求，等他在设备上点“允许”', wait: '已经在请求，等他在设备上点“允许”', denied: '设备的系统设置不允许定位', none: '设备暂时找不到位置', app: 'Mac app 更新后就会请求' };
  const appOf = (u, id) => id === 'home' ? '首页' : (KX.appsFor(u).find(a => a.id === id) || KX.APPS.find(a => a.id === id) || { name: '' }).name;
  function paint() {
    const plus = (Date.now() - at) / 1000, old = plus > 90;
    box.replaceChildren(...(list || []).map(p => {
      const on = p.on && !old, a = mk('a', on ? 'on' : ''), t = mk('span'), ap = p.app ? appOf(p.username, p.app) : '', w = mk('small'); a.href = ROOT + 'apps/vcall/index.html?tab=place';
      t.append(mk('b', '', p.username === 'esther' ? '妈妈' : p.name), mk('em', '', old ? '网络断了，等一下再看' : on ? `在线${ap ? ' · ' + ap : ''}` : p.ago == null ? '不在线' : `不在线 · ${ago(p.ago + plus)}用过`));
      if (p.lat == null) w.textContent = '📍 ' + (p.sharing === false ? '位置已关闭' : (WHY[p.why] || '还没有位置，下次打开首页会请求').replace('他', p.username === 'esther' ? '妈妈' : '他')); else { const P = window.KXPlace, say = n => { w.textContent = `📍 ${n} · ${P ? P.dev(p.device, true) : ''} · ${ago(p.placeAgo + plus)}`; w.title = w.textContent + '（点一下看地图）'; }; say((P && P.known(p, true)) || '正在找地名…'); if (P && !P.known(p, true)) P.name(p, true).then(n => { if (w.isConnected) say(n || '点这里看地图'); }); }
      a.append(mk('i'), t, w); return a; }));
    if (!list) box.append(mk('span', '', bad ? '现在看不到家人的状况，请检查网络。' : '正在看家人的状况…'));
  }
  async function look() { if (document.hidden) return; try { list = await KX.familyState(); at = Date.now(); bad = false; } catch (e) { bad = true; } paint(); }
  addEventListener('load', paint); setTimeout(paint, 1500); paint(); look(); setInterval(look, 20000); document.addEventListener('visibilitychange', look);
})();
