'use strict';
/* Mummy's pages, under the navigation bar: 雅格 and 孔明 — online or not, today's percentage and points. A tap opens the list of today's tasks and
 * the buttons +2 / −2 (always 2 points; the database checks who she is and the amount). No places here. */
(function () {
  const s = window.KX && KX.session(), bar = document.querySelector('.kxn'); if (!s || KX.TRY || s.kid.username !== 'esther' || !bar || window.KXMum) return; window.KXMum = 1;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let list = null, at = 0, bad = false, open = '', busy = false, retry = null;
  const css = mk('style'); css.textContent = `.kxm{all:initial;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:8px;padding:8px 14px;background:#f4f6fb;border-bottom:1px solid #dde3f0;position:relative;z-index:38}.kxm,.kxmd{font:500 15px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#1d2740}
.kxm button{all:unset;box-sizing:border-box;flex:1 1 300px;min-width:0;display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:3px 10px;align-items:center;padding:9px 12px;border-radius:10px;background:#fff;border:1px solid #dde3f0;cursor:pointer}.kxm button:hover{background:#eef3fd}
.kxm button:focus-visible,.kxmd button:focus-visible,.kxmd input:focus-visible{outline:3px solid #3f6fd8;outline-offset:2px}.kxm i{width:11px;height:11px;border-radius:50%;background:#a9b1c2}.kxm .on i{background:#1c9d5b}.kxm .brk i{background:#e08a00}
.kxm b{font-weight:700;margin-right:8px}.kxm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kxm em{font-style:normal;color:#5b6579}.kxm .on em{color:#14713f}.kxm .brk em{color:#8a5200}.kxm u{text-decoration:none;color:#285bc0;font-weight:600}
.kxm p{grid-column:2/4;margin:0;display:flex;flex-wrap:wrap;gap:2px 16px;font-variant-numeric:tabular-nums}.kxm strong,.kxmd strong{font-weight:700}
.kxmd{box-sizing:border-box;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow:auto;border:0;border-radius:14px;padding:20px;background:#fff;box-shadow:0 18px 50px rgba(20,30,60,.3)}.kxmd::backdrop{background:rgba(20,28,50,.5)}
.kxmd header{display:flex;justify-content:space-between;align-items:center;gap:12px}.kxmd h2{font-size:21px;line-height:1.3;margin:0}.kxmd h3{font-size:16px;margin:20px 0 8px}.kxmd p{margin:6px 0 0}
.kxmd button{font:600 15px/1.2 inherit;font-family:inherit;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #c5cee0;background:#fff;color:#1d2740;cursor:pointer}.kxmd button:disabled{opacity:.55;cursor:default}
.kxmd .give{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.kxmd .give button{min-height:54px;font-size:18px;color:#fff;border:0}.kxmd .plus{background:#147a45}.kxmd .minus{background:#b3362b}
.kxmd label{display:block}.kxmd input{box-sizing:border-box;width:100%;min-height:44px;margin-top:6px;padding:0 12px;border:1px solid #aab4c8;border-radius:10px;font:inherit;background:#fff;color:inherit}.kxmd .say{min-height:22px;color:#14713f}.kxmd .say.bad{color:#a32a20}
.kxmd ul{list-style:none;margin:0;padding:0}.kxmd li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #e6eaf3}.kxmd li>span:first-child{flex:1;min-width:0;overflow-wrap:anywhere}.kxmd li small{font-size:14px;color:#5b6579;white-space:nowrap}.kxmd li .ok{color:#14713f}`; document.head.append(css);
  const box = mk('div', 'kxm'); box.lang = 'zh'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '雅格和孔明今天的进度'); bar.after(box);
  const D = mk('dialog', 'kxmd'); D.lang = 'zh'; D.setAttribute('aria-labelledby', 'kxmdh'); document.body.append(D);
  const h2 = mk('h2'), x = mk('button', '', '关闭'), head = mk('header'), sum = mk('p'), note = mk('input'), lab = mk('label', '', '原因（可以不写，孩子会看到）'), give = mk('div', 'give'), plus = mk('button', 'plus', '加 2 分'), minus = mk('button', 'minus', '减 2 分'), say = mk('p', 'say'), hist = mk('div'), tasks = mk('div');
  h2.id = 'kxmdh'; [x, plus, minus].forEach(b => { b.type = 'button'; }); note.maxLength = 100; note.autocomplete = 'off'; lab.append(note); give.append(plus, minus); say.setAttribute('role', 'status'); head.append(h2, x); D.append(head, sum, mk('h3', '', '加分或减分'), lab, give, say, hist, tasks);
  x.onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close(); }; D.onclose = () => { open = ''; retry = null; };
  const ago = t => t < 120 ? '刚刚' : t < 3600 ? `${Math.floor(t / 60)} 分钟前` : t < 86400 ? `${Math.floor(t / 3600)} 小时前` : `${Math.floor(t / 86400)} 天前`, sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const nameOf = (u, id) => id === 'home' ? '首页' : (KX.appsFor(u).find(a => a.id === id) || KX.APPS.find(a => a.id === id) || { name: id }).name;
  function sums(el, q) { const g = KX.progressOf(q.apps), put = (l, v) => { const e = mk('span', '', l + ' '); e.append(mk('strong', '', v)); el.append(e, ' '); }; put('任务', `${g.pct}%（${g.done}/${g.total}）`); put('今天', `${sg(q.today)} 分`); put('总分', String(q.total)); }
  function paint() {
    const plusT = (Date.now() - at) / 1000, old = plusT > 90;
    if (!list) { box.replaceChildren(mk('span', '', bad ? '现在看不到孩子的进度，请检查网络。' : '正在看孩子的进度…')); return; }
    const had = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.u : '';
    box.replaceChildren(...list.map(p => {
      const L = (p.doing || []).filter(d => !d.brk), rest = !old && p.rest > plusT, on = !old && !rest && (p.on || L.length > 0), b = mk('button', rest ? 'brk' : on ? 'on' : ''), t = mk('span'), m = mk('p'); b.type = 'button'; b.dataset.u = p.username;
      const ap = L.length ? [...new Set(L.map(d => nameOf(p.username, d.app)))].join(' + ') : p.app ? nameOf(p.username, p.app) : '';
      t.append(mk('b', '', p.name), mk('em', '', old ? '网络断了，等一下再看' : rest ? `休息中 · 还有 ${Math.ceil((p.rest - plusT) / 60)} 分钟` : on ? `在线${ap ? ' · ' + ap : ''}` : p.ago == null ? '离线' : `离线 · ${ago(p.ago + plusT)}用过`));
      if (p.score) sums(m, p.score); b.append(mk('i'), t, mk('u', '', '进度 · 加减分 ›'), m); b.onclick = () => { open = p.username; note.value = ''; say.textContent = ''; say.className = 'say'; retry = null; fill(); D.showModal(); D.scrollTop = 0; }; return b; }));
    if (had) { const b = box.querySelector(`[data-u="${had}"]`); if (b) b.focus(); }
    if (open) fill();
  }
  function fill() {
    const p = (list || []).find(q => q.username === open); if (!p) return; h2.textContent = `${p.name}今天的进度`; sum.replaceChildren(); if (p.score) sums(sum, p.score); [plus, minus].forEach(b => { b.disabled = busy; });
    hist.replaceChildren(); tasks.replaceChildren();
    if ((p.given || []).length) { const ul = mk('ul'); p.given.forEach(g => { const li = mk('li'), u = mk('button', '', '撤销'); u.type = 'button'; u.disabled = busy; u.setAttribute('aria-label', `撤销 ${sg(g.points)} 分${g.note ? '，' + g.note : ''}`); u.onclick = () => undo(g.id); li.append(mk('span', '', `${sg(g.points)} 分${g.note ? ' · ' + g.note : ''}`), mk('small', '', new Date(g.at).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Singapore' })), u); ul.append(li); }); hist.append(mk('h3', '', '你今天加减的分'), ul); }
    const A = ((p.score || {}).apps || []).map(a => ({ a, must: KX.progressOf([a]).total > 0, ok: KX.progressOf([a]).pct === 100 })), put = (title, l) => { if (!l.length) return; const ul = mk('ul'); l.forEach(q => { const li = mk('li'), pts = q.a.points ? ` · ${sg(q.a.points)} 分` : ''; li.append(mk('span', '', nameOf(p.username, q.a.app)), mk('small', q.ok ? 'ok' : '', (q.must ? q.ok ? '✓ 做完了' : q.a.points ? '还没做完' : '还没做' : '做过') + pts)); ul.append(li); }); tasks.append(mk('h3', '', title), ul); };
    put('今天要做的任务', A.filter(q => q.must).sort((m, n) => m.ok - n.ok)); put('自己选做的', A.filter(q => !q.must && q.a.points));
  }
  async function send(n) {
    if (busy || !open) return; const u = open, why = note.value.trim(), who = (list.find(p => p.username === u) || {}).name || ''; busy = true; fill(); say.className = 'say'; say.textContent = '正在保存…';
    if (!retry || retry.u !== u || retry.n !== n || retry.why !== why) retry = { u, n, why, key: 'mum-' + crypto.randomUUID() };   // the same press sent again is counted once
    try { await KX.mumPoints(u, n, why, retry.key); retry = null; if (open === u) { note.value = ''; say.textContent = `${who} ${n > 0 ? '加了' : '减了'} 2 分`; } await look(true); }
    catch (e) { if (open === u) { say.className = 'say bad'; say.textContent = /too many/.test(String(e && e.message || e)) ? '今天加减分的次数已经到上限（40 次）。' : '没有保存，请检查网络，再按一次。'; } }
    busy = false; paint();
  }
  async function undo(id) { if (busy) return; busy = true; fill(); try { await KX.mumUndo(id); say.className = 'say'; say.textContent = '已经撤销'; await look(true); } catch (e) { say.className = 'say bad'; say.textContent = '没有撤销，请检查网络，再按一次。'; } busy = false; paint(); }
  plus.onclick = () => send(2); minus.onclick = () => send(-2);
  async function look(now) { if (document.hidden || (busy && now !== true)) return; try { list = await KX.mumKids(); at = Date.now(); bad = false; } catch (e) { bad = true; } paint(); }
  paint(); look(); setInterval(look, 45000); document.addEventListener('visibilitychange', look);
})();
