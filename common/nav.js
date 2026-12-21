'use strict';
/* J&J Learning Space shared top bar — the same on the hub and inside every app.
 * Shows: Home · child's name · today's date · today's points (tap → points history) · Logout.
 * Include after api.js. Pages may set KXNav.guard = () => true/false to confirm before leaving.
 */
(function () {
  const ROOT = new URL('../', document.currentScript.src).href;     // web/ folder (works for http and file://)
  const HOME = ROOT + 'index.html';
  const WD = ['日', '一', '二', '三', '四', '五', '六'];
  const APP_EN = { pinyin: 'Pinyin', rightbrain: 'Right-brain', reading: 'Daily Reading', cnreading: '每日一读', rbteen: 'Right-brain', jcomp: 'Comprehension', mathmine: 'Speed Math' };

  const css = `
  .kxn{all:initial;display:block;position:relative;z-index:40;font:500 15px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Segoe UI",system-ui,sans-serif;
       background:#ffffff;color:#24214a;border-bottom:1px solid #e7e4f3;box-shadow:0 2px 10px rgba(40,30,90,.06);-webkit-font-smoothing:antialiased;image-rendering:auto}
  .kxn *{box-sizing:border-box;font:inherit;color:inherit;min-width:0}
  .kxu{all:initial;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 12px;padding:8px 14px;background:#fff6d6;border-bottom:1px solid #f1dc94;
       font:700 14px/1.3 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#5a4300;position:relative;z-index:39}
  .kxu-go{all:unset;cursor:pointer;background:#7c5cff;color:#fff;border-radius:999px;padding:6px 14px;font-weight:800}
  .kxu-x{all:unset;cursor:pointer;padding:4px 8px;border-radius:8px;opacity:.6}
  .kxu-go:focus-visible,.kxu-x:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxn-in{max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:10px;padding:8px 14px;min-height:58px}
  .kxn a,.kxn button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;cursor:pointer;border-radius:12px;min-height:42px;padding:0 12px;white-space:nowrap;font-weight:700}
  .kxn a:focus-visible,.kxn button:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxn-brand{font-weight:800!important;font-size:17px;padding-left:4px!important;letter-spacing:.5px}
  .kxn-brand b{display:grid;place-items:center;width:38px;height:32px;border-radius:10px;background:linear-gradient(135deg,#7c5cff,#ff7ab6);color:#fff;font-size:12.5px;font-weight:900;letter-spacing:-.3px}
  .kxn-home{background:#f2f0fb}
  .kxn-home:hover,.kxn-out:hover{background:#e7e3fa}
  .kxn-sp{flex:1}
  .kxn-who{display:flex;flex-direction:column;align-items:flex-end;line-height:1.15}
  .kxn-name{font-weight:800;font-size:16px}
  .kxn-date{font-size:12.5px;color:#6d6896;font-weight:600;white-space:nowrap}
  .kxn-name{white-space:nowrap}
  @media (max-width:900px){.kxn-pts .l,.kxn-brand span{display:none}}
  .kxn-pts{background:linear-gradient(135deg,#ffd166,#ffb703);color:#4a3000!important;box-shadow:0 2px 0 #e09b00}
  .kxn-pts:hover{filter:brightness(1.05)}
  .kxn-pts .n{font-size:19px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxn-pts .l{font-size:12px;font-weight:700;opacity:.85}
  .kxn-out{background:#f2f0fb}
  .kxn-out i{font-style:normal}
  .kxn-pts.bump{animation:kxnb .5s}
  @keyframes kxnb{40%{transform:scale(1.15)}}
  @media (max-width:640px){
    .kxn-in{gap:6px;padding:6px 10px;min-height:54px}
    .kxn-brand span,.kxn-home span,.kxn-out span,.kxn-pts .l{display:none}
    .kxn a,.kxn button{padding:0 10px}
    .kxn-name{font-size:15px}
  }
  /* points history panel */
  .kxp{all:initial;position:fixed;inset:0;z-index:1000;display:flex;justify-content:flex-end;background:rgba(30,20,60,.42);
       font:500 15px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",system-ui,sans-serif;color:#24214a;image-rendering:auto}
  .kxp *{box-sizing:border-box;font:inherit;color:inherit;min-width:0}
  .kxp-card{background:#fff;width:min(460px,100%);height:100%;display:flex;flex-direction:column;box-shadow:-10px 0 40px rgba(0,0,0,.2);animation:kxpin .22s ease-out}
  @keyframes kxpin{from{transform:translateX(40px);opacity:0}}
  .kxp-hd{padding:18px 18px 12px;border-bottom:1px solid #eeeaf8}
  .kxp-top{display:flex;align-items:center;gap:10px}
  .kxp-top h2{margin:0;font-size:20px;font-weight:800;flex:1}
  .kxp button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-grid;place-items:center;min-width:42px;min-height:42px;border-radius:12px;background:#f2f0fb;font-weight:800;padding:0 10px}
  .kxp button:focus-visible,.kxp input:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxp button:disabled{opacity:.35;cursor:default}
  .kxp-who{margin-top:4px;color:#6d6896;font-weight:600}
  .kxp-day{display:flex;gap:8px;align-items:center;margin-top:12px}
  .kxp-day input{all:unset;box-sizing:border-box;flex:1;min-height:42px;border-radius:12px;border:1px solid #dcd7f0;padding:0 12px;font-weight:700;text-align:center}
  .kxp-sum{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}
  .kxp-total{font-size:30px;font-weight:900;color:#b77900;font-variant-numeric:tabular-nums}
  .kxp-chip{background:#f6f4fd;border-radius:999px;padding:4px 10px;font-size:13px;font-weight:700}
  .kxp-list{flex:1;overflow:auto;padding:6px 18px 24px}
  .kxp-row{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #f0edf8}
  .kxp-t{font-size:13px;color:#6d6896;font-weight:700;font-variant-numeric:tabular-nums}
  .kxp-app{font-weight:800}
  .kxp-d{font-size:13px;color:#6d6896}
  .kxp-p{font-size:18px;font-weight:900;color:#2f8a3a;font-variant-numeric:tabular-nums}
  .kxp-wait{display:inline-block;margin-left:6px;font-size:11px;font-weight:800;background:#fff3cd;color:#8a5a00;border-radius:6px;padding:1px 6px}
  .kxp-empty{padding:30px 0;text-align:center;color:#6d6896}
  .kxp-note{font-size:12.5px;color:#6d6896;padding:10px 18px;border-top:1px solid #eeeaf8}
  @media (max-width:640px){
    .kxp{align-items:flex-end}
    .kxp-card{height:88vh;border-radius:20px 20px 0 0;animation-name:kxpup}
    @keyframes kxpup{from{transform:translateY(40px);opacity:0}}
  }`;

  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pad = n => String(n).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDay = (k, short) => { const d = parse(k); return short ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 周${WD[d.getDay()]}`; };
  const shift = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return KX.dayKey(d); };
  const kidName = k => k.chinese_name || k.display_name;

  function stopVoice() {
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* none */ }
    try { const n = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.speech; n && n.postMessage({ action: 'stop' }); } catch (e) { /* none */ }
  }
  function leave(go) {
    if (typeof KXNav.guard === 'function' && !KXNav.guard()) return;
    stopVoice(); go();
  }

  let bar, ptsBtn, ptsN, lastPts = null;

  function build() {
    const st = mk('style'); st.textContent = css; document.head.appendChild(st);
    bar = mk('nav', 'kxn'); bar.setAttribute('aria-label', 'J&J Learning Space');
    document.body.prepend(bar);
    render();
    window.addEventListener('kx:changed', () => refreshPoints());
    window.addEventListener('focus', () => refreshPoints());
    window.addEventListener('pageshow', e => { if (e.persisted) render(); });
    window.addEventListener('kx:native', updateBanner);
    updateBanner();
  }

  // Mac app: a new version was found (window.KX_NATIVE is set by the app).
  function updateBanner() {
    const N = window.KX_NATIVE, old = document.querySelector('.kxu');
    if (old) old.remove();
    if (!N || !N.update || !bar) return;
    const u = mk('div', 'kxu');
    const t = mk('span', 'kxu-t');
    if (N.mode === 'ready') {
      t.textContent = `🎉 新版本 ${N.update} 已准备好 · Version ${N.update} is ready`;
      const go = mk('button', 'kxu-go', '重启更新 Restart'); go.type = 'button';
      go.onclick = () => leave(() => window.webkit.messageHandlers.native.postMessage({ action: 'installUpdate' }));
      u.append(t, go);
    } else {
      t.textContent = `有新版本 ${N.update} · New version ${N.update}`;
      const a = mk('a', 'kxu-go', '下载 Download'); a.href = N.url || 'https://tonyyu-kidsx.github.io/learning-hub/#download';
      u.append(t, a);
    }
    const x = mk('button', 'kxu-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', '稍后 Later');
    x.onclick = () => u.remove();
    u.appendChild(x);
    bar.after(u);
  }

  function render() {
    const s = KX.session();
    const inner = mk('div', 'kxn-in');
    const brand = mk('a', 'kxn-brand'); brand.href = HOME;
    brand.innerHTML = '<b>J&amp;J</b><span>J&amp;J Learning Space</span>';
    brand.onclick = e => { e.preventDefault(); leave(() => { location.href = HOME; }); };
    inner.appendChild(brand);
    if (s) {
      const home = mk('a', 'kxn-home'); home.href = HOME; home.innerHTML = '🏠<span>首页 Home</span>';
      home.setAttribute('aria-label', '首页 Home');
      home.onclick = brand.onclick;
      inner.appendChild(home);
      inner.appendChild(mk('div', 'kxn-sp'));
      const who = mk('div', 'kxn-who');
      who.appendChild(mk('span', 'kxn-name', kidName(s.kid)));
      const today = KX.dayKey();
      const dt = mk('span', 'kxn-date'); dt.textContent = fmtDay(today);
      if (matchMedia('(max-width:640px)').matches) dt.textContent = `${fmtDay(today, true)} 周${WD[new Date().getDay()]}`;
      who.appendChild(dt);
      inner.appendChild(who);
      ptsBtn = mk('button', 'kxn-pts'); ptsBtn.type = 'button';
      ptsBtn.setAttribute('aria-label', '今天的积分,点击看明细');
      ptsN = mk('span', 'n', lastPts == null ? '–' : String(lastPts));
      ptsBtn.append('⭐', ptsN, mk('span', 'l', '今日积分'));
      ptsBtn.onclick = () => openHistory();
      inner.appendChild(ptsBtn);
      const out = mk('button', 'kxn-out'); out.type = 'button'; out.innerHTML = '🚪<i>退出</i><span>Logout</span>';
      out.setAttribute('aria-label', '退出 Logout');
      out.onclick = () => leave(() => { KX.logout(); location.href = HOME; });
      inner.appendChild(out);
    } else {
      inner.appendChild(mk('div', 'kxn-sp'));
    }
    bar.replaceChildren(inner);
    if (s) refreshPoints();
  }

  async function refreshPoints() {
    if (!KX.session() || !ptsN) return;
    const h = await KX.history(KX.dayKey());
    if (!h) return;
    if (lastPts != null && h.total > lastPts) { ptsBtn.classList.remove('bump'); void ptsBtn.offsetWidth; ptsBtn.classList.add('bump'); }
    lastPts = h.total; ptsN.textContent = String(h.total);
  }

  /* ---------- points history ---------- */
  function describe(r) {
    const d = r.detail || {};
    if (r.app === 'pinyin') {
      const pct = r.total ? Math.round(r.correct / r.total * 100) : 0;
      return `做对 ${r.correct}/${r.total} 题 (${pct}%)` + (d.wrong && d.wrong.length ? ` · 要再练:${d.wrong.slice(0, 6).join(' ')}` : '');
    }
    if (r.app === 'rightbrain') return ['完成游戏', d.game, d.summary].filter(Boolean).join(' · ');
    if (r.app === 'reading') return [d.stepName, d.title && `“${d.title}”`, d.date].filter(Boolean).join(' · ');
    if (r.app === 'mathmine') return [d.mission, d.skill, d.avg ? `avg ${d.avg} s` : ''].filter(Boolean).join(' · ');
    if (r.app === 'rbteen') return [d.game, d.level ? `Level ${d.level}` : '', d.summary].filter(Boolean).join(' · ');
    if (r.app === 'jcomp') return [d.stepName, d.title && `“${d.title}”`, d.tries > 1 ? `${d.tries} tries` : '', d.date].filter(Boolean).join(' · ');
    if (r.app === 'cnreading') return [d.stepName, d.title && `《${d.title}》`, d.tries > 1 ? `做了 ${d.tries} 次` : '', d.date].filter(Boolean).join(' · ');
    return '';
  }

  async function openHistory(startDay) {
    const s = KX.session(); if (!s) return;
    let day = startDay || KX.dayKey();
    const wrap = mk('div', 'kxp'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '积分明细');
    const card = mk('div', 'kxp-card'); wrap.appendChild(card);
    const hd = mk('div', 'kxp-hd');
    const top = mk('div', 'kxp-top'); top.appendChild(mk('h2', '', '⭐ 积分明细 Points'));
    const close = mk('button', '', '✕'); close.type = 'button'; close.setAttribute('aria-label', '关闭 Close'); top.appendChild(close);
    hd.appendChild(top);
    hd.appendChild(mk('div', 'kxp-who', `得分人:${kidName(s.kid)} · ${s.kid.display_name} (@${s.kid.username})`));
    const dayRow = mk('div', 'kxp-day');
    const prev = mk('button', '', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', '前一天');
    const inp = mk('input'); inp.type = 'date'; inp.setAttribute('aria-label', '选择日期'); inp.max = KX.dayKey();
    const next = mk('button', '', '›'); next.type = 'button'; next.setAttribute('aria-label', '后一天');
    const tbtn = mk('button', '', '今天'); tbtn.type = 'button';
    dayRow.append(prev, inp, next, tbtn); hd.appendChild(dayRow);
    const sum = mk('div', 'kxp-sum'); hd.appendChild(sum);
    card.appendChild(hd);
    const list = mk('div', 'kxp-list'); card.appendChild(list);
    card.appendChild(mk('div', 'kxp-note', '拼音:每做对 1 题 = 1 分 · 右脑:每完成 1 个游戏 = 3 分 · 每日阅读:每一步第一次完成时得分'));
    document.body.appendChild(wrap);
    const lastFocus = document.activeElement;
    close.focus();

    const shut = () => { wrap.remove(); document.removeEventListener('keydown', onKey); lastFocus && lastFocus.focus && lastFocus.focus(); };
    const onKey = e => { if (e.key === 'Escape') shut(); };
    document.addEventListener('keydown', onKey);
    close.onclick = shut;
    wrap.addEventListener('click', e => { if (e.target === wrap) shut(); });

    async function load() {
      inp.value = day;
      next.disabled = day >= KX.dayKey();
      sum.replaceChildren(mk('span', 'kxp-d', '加载中… Loading…'));
      list.replaceChildren();
      const h = await KX.history(day);
      if (!h || inp.value !== day) return;
      sum.replaceChildren();
      const tot = mk('span', 'kxp-total', String(h.total)); sum.append(tot, mk('span', '', ` 分 · ${fmtDay(day)}`));
      const per = {};
      h.rows.forEach(r => { per[r.app] = (per[r.app] || 0) + r.points; });
      Object.keys(per).forEach(a => { const app = KX.appById(a); sum.appendChild(mk('span', 'kxp-chip', `${app ? app.emoji + ' ' + app.name : a} ${per[a]} 分`)); });
      if (h.offline) list.appendChild(mk('div', 'kxp-empty', '现在连不上网络,只显示这台设备上还没上传的成绩。'));
      if (!h.rows.length) { list.appendChild(mk('div', 'kxp-empty', day === KX.dayKey() ? '今天还没有得分,快去练习吧!💪' : '这一天没有得分记录。')); return; }
      h.rows.forEach(r => {
        const app = KX.appById(r.app);
        const row = mk('div', 'kxp-row');
        const t = r.created_at ? new Date(r.created_at) : null;
        row.appendChild(mk('div', 'kxp-t', t ? `${pad(t.getHours())}:${pad(t.getMinutes())}` : '--:--'));
        const mid = mk('div');
        const an = mk('div', 'kxp-app', `${app ? app.emoji + ' ' + app.name : r.app} `);
        an.appendChild(mk('span', 'kxp-d', APP_EN[r.app] || ''));
        if (r.pending) an.appendChild(mk('span', 'kxp-wait', '等待上传'));
        mid.append(an, mk('div', 'kxp-d', describe(r)));
        row.append(mid, mk('div', 'kxp-p', `+${r.points}`));
        list.appendChild(row);
      });
    }
    prev.onclick = () => { day = shift(day, -1); load(); };
    next.onclick = () => { if (day < KX.dayKey()) { day = shift(day, 1); load(); } };
    tbtn.onclick = () => { day = KX.dayKey(); load(); };
    inp.onchange = () => { if (inp.value) { day = inp.value > KX.dayKey() ? KX.dayKey() : inp.value; load(); } };
    load();
  }

  // Installable web app: register the service worker (https or localhost only; not inside the Mac app).
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).catch(() => {}));
  }

  const KXNav = { render, refreshPoints, openHistory, guard: null, HOME };
  window.KXNav = KXNav;
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
