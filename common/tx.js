'use strict';
/* Points transactions list — shared by the kids' top bar (common/nav.js) and the parent page.
 *   KXTx.mount(box, { load(from, to) → Promise<{ rows, status }>, onDelete?(row) → Promise, onLoaded?(res) })
 * Filters: Recent (30 days) · Today · Week · Month (with ‹ › to step back) · Custom dates; type filter; summary.
 * English only. Include after api.js. */
(function () {
  const css = `
  .kxt{display:grid;gap:12px;font:500 15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#24214a}
  .kxt *{box-sizing:border-box;min-width:0}
  .kxt-seg{display:flex;flex-wrap:wrap;gap:6px}
  .kxt button,.kxt select,.kxt input{font:700 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#24214a;border-radius:10px;min-height:38px}
  .kxt button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:38px;padding:0 12px;border-radius:10px;background:#f2f0fb;font-weight:800;font-size:14px}
  .kxt button.on{background:#24214a;color:#fff}
  .kxt button:disabled{opacity:.35;cursor:default}
  .kxt button:focus-visible,.kxt select:focus-visible,.kxt input:focus-visible{outline:3px solid #ffb703;outline-offset:2px}
  .kxt-range{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .kxt-range b{flex:1;text-align:center;font-weight:800;min-width:150px}
  .kxt input[type=date]{border:1px solid #dcd7f0;padding:0 8px;background:#fff}
  .kxt select{border:1px solid #dcd7f0;padding:0 8px;background:#fff}
  .kxt-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
  .kxt-sum div{background:#f8f7fd;border-radius:12px;padding:8px 10px;text-align:center}
  .kxt-sum small{display:block;font-size:12px;color:#6d6896;font-weight:700}
  .kxt-sum b{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums}
  .kxt .pos{color:#2f8a3a}.kxt .neg{color:#c23b3b}
  .kxt-day{position:sticky;top:0;background:#fff;padding:10px 0 4px;font-weight:800;font-size:13px;color:#6d6896;display:flex;justify-content:space-between;border-bottom:1px solid #eeeaf8;z-index:1}
  .kxt-row{display:grid;grid-template-columns:46px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #f4f2fa}
  .kxt-t{font-size:12.5px;color:#6d6896;font-weight:700;font-variant-numeric:tabular-nums}
  .kxt-n{font-weight:800}
  .kxt-d{font-size:13px;color:#6d6896}
  .kxt-p{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
  .kxt-x{margin-left:6px;min-height:28px!important;padding:0 8px!important;font-size:12px!important;background:#fbe6e6!important;color:#a12f2f!important}
  .kxt-wait{display:inline-block;margin-left:6px;font-size:11px;font-weight:800;background:#fff3cd;color:#8a5a00;border-radius:6px;padding:1px 6px}
  .kxt-empty{padding:24px 0;text-align:center;color:#6d6896}`;
  let styled = false;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pad = n => String(n).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const key = d => KX.dayKey(d);
  const add = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  const pretty = (k, o) => parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  /** 75 → "1 h 15 min" */
  const mins = m => { m = Math.round(Number(m) || 0); const h = Math.floor(m / 60), left = m % 60; return h ? `${h} h${left ? ` ${left} min` : ''}` : `${left} min`; };
  const screenMin = x => x.kind === 'redeem' && x.category === 'screen' ? Number((x.detail || {}).amount) || Math.abs(x.points) * 2 : 0;

  const catLabel = (kind, id) => { const c = ((KX.ADJUST || {})[kind] || []).find(x => x.id === id); return c ? c.label.replace(/ \(.*\)$/, '') : id; };
  const appName = id => { const a = KX.APPS.find(x => x.id === id); return a ? `${a.emoji} ${a.en && /[一-鿿]/.test(a.name) && !/[一-鿿]/.test(a.en) ? a.en : a.name}` : id; };
  /** Title and one-line description of a transaction, in English. */
  function describe(r) {
    const d = r.detail || {};
    switch (r.kind) {
      case 'app': {
        const bits = [d.stepName, d.title && `“${d.title}”`, d.ref, d.game, d.mission, d.skill, d.summary,
          r.app === 'pinyin' || r.category === 'pinyin' ? `${r.correct}/${r.total} correct` : '',
          d.tries > 1 ? `${d.tries} tries` : ''].filter(Boolean);
        return [appName(r.category), [...new Set(bits)].join(' · ')];
      }
      case 'bonus': return ['🌟 Star Day bonus', d.need ? `${d.have} of ${d.apps} apps got 4+ points (needed ${d.need})` : 'Apps got 4+ points'];
      case 'penalty': return [`⚠️ App not done: ${appName(r.category)}`, `${d.points != null ? d.points : 0} points that day — needed ${d.need || 4} to count as done`];
      case 'streak': return r.category === 'journal' ? ['📔 Journal streak', `${(d.days || '')} days in a row`] : ['🔥 Star Day streak', `${(d.days || '')} Star Days in a row`];
      case 'reward': return [`🎁 Reward: ${catLabel('reward', r.category)}`, [r.note, d.amount && d.unit ? `${d.amount} ${d.unit}` : ''].filter(Boolean).join(' · ')];
      case 'deduct': return [`➖ Deduction: ${catLabel('deduct', r.category)}`, r.note || ''];
      case 'redeem':
        if (r.category === 'screen') return [`📱 Screen time used: ${d.amount ? mins(d.amount) : `${Math.abs(r.points) * 2} min`}`,
          ['2 minutes = 1 point', r.note].filter(Boolean).join(' · ')];
        if (r.category === 'cash') return [`💵 Cash: ${d.amount ? '$' + d.amount : `$${Math.abs(r.points) / 10}`}`, ['10 points = $1', r.note].filter(Boolean).join(' · ')];
        return [`💵 Redeemed: ${catLabel('redeem', r.category)}`, r.note || ''];
      default: return [r.kind, r.note || ''];
    }
  }
  const TYPES = [
    ['all', 'All types'], ['app', 'App points'], ['bonus', 'Bonuses & streaks'], ['penalty', 'Missed apps'],
    ['reward', 'Rewards from parents'], ['deduct', 'Deductions'], ['redeem', 'Redeemed (cash / screen)'],
  ];
  const typeOk = (t, r) => t === 'all' || r.kind === t || (t === 'bonus' && r.kind === 'streak');

  function mount(box, opt) {
    if (!styled) { const st = mk('style'); st.textContent = css; document.head.appendChild(st); styled = true; }
    const today = key(new Date());
    const st = { mode: opt.mode || 'recent', anchor: today, from: add(today, -6), to: today, type: 'all' };
    const root = mk('div', 'kxt'); box.replaceChildren(root);
    const seg = mk('div', 'kxt-seg');
    const modes = [['recent', 'Recent'], ['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['custom', 'Custom']];
    const mb = {};
    modes.forEach(([id, label]) => { const b = mk('button', '', label); b.type = 'button'; b.onclick = () => { st.mode = id; st.anchor = today; draw(); }; mb[id] = b; seg.appendChild(b); });
    const range = mk('div', 'kxt-range');
    const prev = mk('button', '', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Earlier');
    const lab = mk('b');
    const next = mk('button', '', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Later');
    const f = mk('input'); f.type = 'date'; f.setAttribute('aria-label', 'From');
    const t = mk('input'); t.type = 'date'; t.setAttribute('aria-label', 'To');
    const ty = mk('select'); ty.setAttribute('aria-label', 'Type');
    TYPES.forEach(([v, l]) => { const o = mk('option', '', l); o.value = v; ty.appendChild(o); });
    ty.onchange = () => { st.type = ty.value; paint(); };
    const sum = mk('div', 'kxt-sum');
    const list = mk('div');
    root.append(seg, range, sum, list);
    let data = null;

    function span() {
      const a = st.anchor;
      if (st.mode === 'recent') return [add(today, -29), today, 'Last 30 days'];
      if (st.mode === 'day') return [a, a, a === today ? `Today · ${pretty(a)}` : pretty(a)];
      if (st.mode === 'week') {
        const d = parse(a); const mon = add(a, -((d.getDay() + 6) % 7)); const sun = add(mon, 6);
        return [mon, sun, `${pretty(mon, { day: 'numeric', month: 'short' })} – ${pretty(sun, { day: 'numeric', month: 'short', year: 'numeric' })}`];
      }
      if (st.mode === 'month') {
        const d = parse(a); const first = key(new Date(d.getFullYear(), d.getMonth(), 1)); const last = key(new Date(d.getFullYear(), d.getMonth() + 1, 0));
        return [first, last, d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })];
      }
      return [st.from, st.to, ''];
    }
    function step(n) {
      if (st.mode === 'day') st.anchor = add(st.anchor, n);
      else if (st.mode === 'week') st.anchor = add(st.anchor, 7 * n);
      else if (st.mode === 'month') { const d = parse(st.anchor); st.anchor = key(new Date(d.getFullYear(), d.getMonth() + n, 1)); }
      if (st.anchor > today) st.anchor = today;
      draw();
    }
    prev.onclick = () => step(-1); next.onclick = () => step(1);
    f.onchange = t.onchange = () => { if (f.value && t.value) { st.from = f.value <= t.value ? f.value : t.value; st.to = f.value <= t.value ? t.value : f.value; draw(); } };

    async function draw() {
      Object.entries(mb).forEach(([id, b]) => { b.classList.toggle('on', id === st.mode); b.setAttribute('aria-pressed', String(id === st.mode)); });
      const [from, to, text] = span();
      range.replaceChildren();
      if (st.mode === 'custom') { f.value = st.from; t.value = st.to; f.max = t.max = today; range.append(mk('span', 'kxt-d', 'From'), f, mk('span', 'kxt-d', 'to'), t); }
      else if (st.mode === 'recent') range.append(mk('b', '', text));
      else { lab.textContent = text; next.disabled = to >= today; range.append(prev, lab, next); }
      range.appendChild(ty);
      sum.replaceChildren(); list.replaceChildren(mk('div', 'kxt-empty', 'Loading…'));
      let res;
      try { res = await opt.load(from, to); } catch (e) { console.warn(e); list.replaceChildren(mk('div', 'kxt-empty', 'Could not load — check the internet connection.')); return; }
      if (span()[0] !== from || span()[1] !== to) return;    // a newer request is on its way
      data = res || { rows: [] };
      if (opt.onLoaded) opt.onLoaded(data);
      paint();
    }
    function paint() {
      if (!data) return;
      const rows = (data.rows || []).filter(r => typeOk(st.type, r));
      const plus = rows.filter(r => r.points > 0).reduce((s, r) => s + r.points, 0);
      const minus = rows.filter(r => r.points < 0).reduce((s, r) => s + r.points, 0);
      const cell = (l, v, cls) => { const d = mk('div'); d.append(mk('small', '', l), mk('b', cls, v)); return d; };
      sum.replaceChildren(cell('Earned', signed(plus), 'pos'), cell('Lost / spent', signed(minus), minus ? 'neg' : ''), cell('Net', signed(plus + minus), plus + minus < 0 ? 'neg' : 'pos'));
      const scr = rows.reduce((t, x) => t + screenMin(x), 0);
      if (scr) sum.appendChild(cell('📱 Screen time used', mins(scr), ''));
      list.replaceChildren();
      if (!rows.length) { list.appendChild(mk('div', 'kxt-empty', 'No points in this period.')); return; }
      let lastDay = null, dayBox = null;
      rows.forEach(r => {
        if (r.day !== lastDay) {
          lastDay = r.day;
          const net = rows.filter(x => x.day === r.day).reduce((s, x) => s + x.points, 0);
          const h = mk('div', 'kxt-day'); h.append(mk('span', '', r.day === today ? `Today · ${pretty(r.day)}` : pretty(r.day)), mk('span', net < 0 ? 'neg' : 'pos', signed(net)));
          list.appendChild(h);
        }
        const [title, desc] = describe(r);
        const row = mk('div', 'kxt-row');
        const tm = r.created_at && r.kind !== 'bonus' && r.kind !== 'penalty' && r.kind !== 'streak' ? new Date(r.created_at) : null;
        row.appendChild(mk('div', 'kxt-t', tm ? `${pad(tm.getHours())}:${pad(tm.getMinutes())}` : '23:59:59'));
        const mid = mk('div'); const n = mk('div', 'kxt-n', title);
        if (r.pending) n.appendChild(mk('span', 'kxt-wait', 'waiting to upload'));
        mid.append(n); if (desc) mid.appendChild(mk('div', 'kxt-d', desc));
        const p = mk('div', 'kxt-p ' + (r.points < 0 ? 'neg' : 'pos'), signed(r.points));
        if (opt.onDelete && r.id && ['reward', 'deduct', 'redeem'].includes(r.kind)) {
          const x = mk('button', 'kxt-x', 'Undo'); x.type = 'button'; x.title = 'Remove this entry (made by mistake)';
          x.onclick = async () => { if (!confirm(`Remove “${title}” (${signed(r.points)})?`)) return; x.disabled = true; try { await opt.onDelete(r); draw(); } catch (e) { x.disabled = false; alert('Could not remove — check the connection.'); } };
          p.appendChild(x);
        }
        row.append(mid, p); list.appendChild(row);
      });
    }
    draw();
    return { reload: draw };
  }
  window.KXTx = { mount, describe, signed, mins };
})();
