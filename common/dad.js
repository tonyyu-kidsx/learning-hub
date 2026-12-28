'use strict';
/* Daddy's pages, under the navigation bar: 雅格, 孔明 and Mummy — online, on a break or offline, in which app; for the boys also today's percentage and points
 * (a tap opens the parents' page of that boy); and where the device was last (a tap opens the map). Only he gets this (the database checks it). */
(function () {
  const s = window.KX && KX.session(), bar = document.querySelector('.kxn'); if (!s || KX.TRY || s.kid.username !== 'daddy' || !bar || window.KXDad) return; window.KXDad = 1;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, ROOT = bar.querySelector('a').href.replace(/index\.html.*/, ''); let list = null, at = 0, bad = false, full = 0; const score = {};
  const css = mk('style'); css.textContent = `.kxd{all:initial;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:8px;padding:8px 14px;background:#f4f6fb;border-bottom:1px solid #dde3f0;position:relative;z-index:38;font:500 14px/1.35 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#1d2740}
.kxd>div{flex:1 1 300px;min-width:0;border-radius:10px;background:#fff;border:1px solid #dde3f0;overflow:hidden}.kxd>div:last-child{flex:.7 1 220px}
.kxd a{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:12px minmax(0,1fr);gap:0 10px;align-items:center;padding:7px 12px 3px;cursor:pointer}.kxd a.p{padding:3px 12px 7px}.kxd a:hover{background:#eef3fd}.kxd a:focus-visible{outline:3px solid #3f6fd8;outline-offset:-3px}
.kxd p{grid-column:2;margin:3px 0 0;display:flex;flex-wrap:wrap;gap:2px 14px;font-variant-numeric:tabular-nums}.kxd p strong{font-weight:700}.kxd u{text-decoration:none;color:#285bc0;font-weight:600;margin-left:auto}.kxd .brk i{background:#e08a00}.kxd .brk em{color:#8a5200;font-weight:600}
.kxd i{width:11px;height:11px;border-radius:50%;background:#a9b1c2}.kxd .on i{background:#1c9d5b}.kxd b{font-weight:700;margin-right:8px}.kxd .on em{color:#14713f;font-weight:600}.kxd em{font-style:normal;color:#5b6579}.kxd span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kxd small{grid-column:2;font-size:13px;color:#5b6579;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:640px){.kxd{padding:6px 10px;gap:6px}.kxd>div,.kxd>div:last-child{flex:1 1 100%}.kxd p{gap:2px 10px}.kxd u{font-size:0}.kxd u span{font-size:16px}}`; document.head.append(css);
  const box = mk('div', 'kxd'); box.lang = 'zh'; box.setAttribute('aria-label', '雅格、孔明和妈妈现在的状况'); bar.after(box);
  const ago = t => t < 120 ? '刚刚' : t < 3600 ? `${Math.floor(t / 60)} 分钟前` : t < 86400 ? `${Math.floor(t / 3600)} 小时前` : `${Math.floor(t / 86400)} 天前`, WHY = { ask: '已经在请求，等他在设备上点“允许”', wait: '已经在请求，等他在设备上点“允许”', denied: '设备的系统设置不允许定位', none: '设备暂时找不到位置', app: 'Mac app 更新后就会请求' };
  const appOf = (u, id) => id === 'home' ? '首页' : (KX.appsFor(u).find(a => a.id === id) || KX.APPS.find(a => a.id === id) || { name: '' }).name;
  function paint() {
    const plus = (Date.now() - at) / 1000, old = plus > 90;
    box.replaceChildren(...(list || []).map(p => {
      const boy = p.username !== 'esther', L = (p.doing || []).filter(d => !d.brk), rest = !old && boy && p.rest > plus, on = !old && !rest && (p.on || L.length > 0), c = mk('div', rest ? 'brk' : on ? 'on' : ''), a = mk('a'), t = mk('span'), pl = mk('a', 'p'), w = mk('small');
      const ap = L.length ? [...new Set(L.map(d => appOf(p.username, d.app)))].join(' + ') : p.app ? appOf(p.username, p.app) : ''; a.href = boy ? `${ROOT}parent/index.html?kid=${p.username}` : ROOT + 'apps/vcall/index.html'; pl.href = ROOT + 'apps/vcall/index.html?tab=place';
      t.append(mk('b', '', boy ? p.name : '妈妈'), mk('em', '', old ? '网络断了，等一下再看' : rest ? `休息中 · 还有 ${Math.ceil((p.rest - plus) / 60)} 分钟` : on ? `在线${ap ? ' · ' + ap : ''}` : p.ago == null ? '离线' : `离线 · ${ago(p.ago + plus)}用过`)); t.title = t.textContent; a.append(mk('i'), t);
      if (boy) { const q = score[p.username], m = mk('p'); if (q) { const g = KX.progressOf(q.apps), put = (l, v) => { const x = mk('span', '', l + ' '); x.append(mk('strong', '', v)); m.append(x); }; put('任务', `${g.pct}%（${g.done}/${g.total}）`); put('今天', `${q.today > 0 ? '+' : ''}${q.today} 分`); put('总分', String(q.total)); } else m.append(mk('span', '', '正在看分数…')); const u = mk('u', '', '详细 '); u.append(mk('span', '', '›')); m.append(u); a.append(m); }
      if (p.lat == null) w.textContent = '📍 ' + (p.sharing === false ? '位置已关闭' : (WHY[p.why] || '还没有位置，下次打开首页会请求').replace('他', p.username === 'esther' ? '妈妈' : '他')); else { const P = window.KXPlace, say = n => { w.textContent = `📍 ${n} · ${P ? P.dev(p.device, true) : ''} · ${ago(p.placeAgo + plus)}`; w.title = w.textContent + '（点一下看地图）'; }; say((P && P.known(p, true)) || '正在找地名…'); if (P && !P.known(p, true)) P.name(p, true).then(n => { if (w.isConnected) say(n || '点这里看地图'); }); }
      pl.append(mk('span'), w); c.append(a, pl); return c; }));
    if (!list) box.append(mk('span', '', bad ? '现在看不到家人的状况，请检查网络。' : '正在看家人的状况…'));
  }
  async function look() { if (document.hidden) return; const f = Date.now() - full > 55000; try { list = await KX.familyState(f); at = Date.now(); bad = false; if (f) { full = at; list.forEach(p => { if (p.score) score[p.username] = p.score; }); } } catch (e) { bad = true; } paint(); }
  addEventListener('load', paint); setTimeout(paint, 1500); paint(); look(); setInterval(look, 20000); document.addEventListener('visibilitychange', look);
})();
