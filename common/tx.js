'use strict';
/* Points transactions list — shared by the kids' top bar (common/nav.js) and the parent page.
 *   KXTx.mount(box, { load(from, to) → Promise<{ rows, status }>, onDelete?(row) → Promise, onEdit?(row, { kind, category, points, note, detail }) → Promise, onLoaded?(res) })
 * Filters: Recent (30 days) · Today · Week · Month (with ‹ › to step back) · Custom dates; type filter; summary.
 * English only. Include after api.js. */
(function () {
  const css = `
  .kxt{display:grid;gap:12px;font:500 15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#24214a}
  .kxt *{box-sizing:border-box;min-width:0}
  .kxt-seg{display:flex;flex-wrap:wrap;gap:6px}
  .kxt button,.kxt select,.kxt input{font:700 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:#24214a;border-radius:10px;min-height:38px}
  .kxt button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:38px;padding:0 12px;border-radius:10px;background:#f2f0fb;font-weight:800;font-size:14px}
  .kxt button.on{background:#2563eb;color:#fff}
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
  .kxt-row{display:grid;grid-template-columns:58px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #f4f2fa}
  @media (max-width:480px){.kxt-row{grid-template-columns:56px 1fr auto;gap:8px}.kxt-range b{min-width:0;flex-basis:100%;order:-1}.kxt select{flex:1}.kxt-seg button{padding:0 10px}}
  .kxt-t{font-size:12.5px;color:#6d6896;font-weight:700;font-variant-numeric:tabular-nums}
  .kxt-n{font-weight:800}
  .kxt-d{font-size:13px;color:#6d6896}
  .kxt-g{display:inline-block;margin-top:3px;font-size:13px;font-weight:800;color:#4a5672;font-variant-numeric:tabular-nums}.kxt-g.up{color:#2f8a3a}
  .kxt-p{font-size:17px;font-weight:900;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
  .kxt-x{margin-left:6px;min-height:28px!important;padding:0 8px!important;font-size:12px!important;background:#fbe6e6!important;color:#a12f2f!important}
  .kxt-acts{display:flex;gap:6px;justify-content:flex-end;margin-top:4px}.kxt-acts .kxt-x{margin-left:0}
  .kxt-e{min-height:28px!important;padding:0 8px!important;font-size:12px!important;background:#e6edfb!important;color:#1f4fb0!important}
  .kxt-form{display:grid;gap:10px;padding:12px;margin:0 0 10px;background:#f8f7fd;border:1px solid #dcd7f0;border-radius:12px}
  .kxt-form label{display:grid;gap:4px;font-size:13px;font-weight:700;color:#6d6896}
  .kxt-form input,.kxt-form select{width:100%;border:1px solid #dcd7f0;background:#fff;padding:0 10px}
  .kxt-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
  .kxt-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.kxt-foot .kxt-say{flex:1 1 180px;font-size:13.5px;font-weight:700}
  .kxt-foot .kxt-ok{background:#2563eb;color:#fff}
  @media (max-width:480px){.kxt-acts{flex-direction:column;align-items:flex-end}.kxt-foot .kxt-say{flex-basis:100%}.kxt-foot button{flex:1}}
  .kxt-wait{display:inline-block;margin-left:6px;font-size:11px;font-weight:800;background:#fff3cd;color:#8a5a00;border-radius:6px;padding:1px 6px}
  .kxt-empty{padding:24px 0;text-align:center;color:#6d6896}`;
  let styled = false;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const pad = n => String(n).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const key = d => KX.dayKey(d);
  const add = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  let lang = 'en';   // 'en' (default) or 'zh' — set by mount({ lang }) or KXTx.setLang()
  const Z = lang2 => lang2 === 'zh';
  const W = {
    en: { recent: 'Recent', day: 'Day', week: 'Week', month: 'Month', custom: 'Custom', earlier: 'Earlier', later: 'Later', from: 'From', to: 'to',
          type: 'Type', last30: 'Last 30 days', today: 'Today', loading: 'Loading…', fail: 'Could not load — check the internet connection.',
          none: 'No points in this period.', earned: 'Earned', lost: 'Lost / spent', net: 'Net', screen: '📱 Screen time used', wait: 'waiting to upload',
          types: ['All types', 'App points', 'Bonuses & streaks', 'Missed apps', 'Rewards from parents', 'Deductions', 'Redeemed (cash / screen)'] },
    zh: { recent: '最近', day: '日', week: '周', month: '月', custom: '自定义', earlier: '更早', later: '更晚', from: '从', to: '到',
          type: '类型', last30: '最近 30 天', today: '今天', loading: '加载中…', fail: '加载失败，请检查网络。',
          none: '这段时间没有积分记录。', earned: '得到', lost: '扣掉 / 花掉', net: '净得', screen: '📱 已用屏幕时间', wait: '等待上传',
          types: ['全部类型', 'App 得分', '奖励分和连续奖励', '未完成的 app', '家长奖励', '扣分', '兑换（现金 / 屏幕时间）'] },
  };
  const w = () => W[lang] || W.en;
  const loc = () => (Z(lang) ? 'zh-CN' : 'en-GB');
  const pretty = (k, o) => parse(k).toLocaleDateString(loc(), o || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  /** 75 → "1 h 15 min" */
  const mins = m => { m = Math.round(Number(m) || 0); const h = Math.floor(m / 60), left = m % 60;
    if (Z(lang)) return h ? `${h} 小时${left ? ` ${left} 分钟` : ''}` : `${left} 分钟`;
    return h ? `${h} h${left ? ` ${left} min` : ''}` : `${left} min`; };
  /** A skill on its real scale (server: _skill_rate), in words. */
  const AL = v => v >= 90 ? 1 : v >= 85 ? 2 : v >= 80 ? 3 : v >= 75 ? 4 : v >= 65 ? 5 : v >= 45 ? 6 : v >= 20 ? 7 : 8, G2 = v => v >= 75 ? '1' : v >= 70 ? '2' : v >= 65 ? '3' : v >= 60 ? '4' : v >= 50 ? '5' : 'U';
  const rate = (r, zh) => { const v = +(+r.v).toFixed(1), k = { soc: [`social score ${Math.round(v)}`, `社交分 ${Math.round(v)}`], wait: [`${Math.round(v)} s of calm waiting`, `安静等待 ${Math.round(v)} 秒`], grade: [v >= 10 ? `Dan ${Math.min(3, Math.floor(v) - 9)}` : `Grade ${10 - Math.floor(v)}`, v >= 10 ? `${Math.min(3, Math.floor(v) - 9)} 段` : `${10 - Math.floor(v)} 级`], ge: [`GE ${v.toFixed(1)}`, `GE ${v.toFixed(1)}`], rating: [`rating ${Math.round(v)}`, `棋力 ${Math.round(v)}`], wpm: [`${v} words a minute`, `每分钟 ${v} 词`], idx: [`focus score ${Math.round(v)}`, `专注指数 ${Math.round(v)}`], brain: [`brain score ${Math.round(v)}`, `${Math.round(v)} / 100`], pm: [`${v} sums a minute`, `每分钟 ${v} 题`], al: [`AL${AL(v)}, ${v} marks`, `AL${AL(v)}（${v} 分）`], g2: [`Grade ${G2(v)}, ${v}%`, `G2 Grade ${G2(v)}（${v}%）`], '%': [`${Math.round(v)}% right`, `${Math.round(v)}%`], cleared: [`${v} levels cleared`, `通过 ${v} 关`], chapters: [`${v} chapters read`, `读完 ${v} 章`], puzzles: [`${v} end games solved`, `残局解开 ${v} 关`], points: [`best score ${v}`, `最高 ${v} 分`] }[r.u]; return k ? k[zh ? 1 : 0] : String(v); };
  const live = r => r.category === 'levelup' || r.category === 'school' && r.kind === 'bonus';
  const when = r => ['bonus', 'penalty', 'streak'].includes(r.kind) && !live(r) || !r.created_at ? Date.parse(r.day + 'T23:59:59+08:00') : Date.parse(r.created_at);
  const oneMin = r => { const a = Number((r.detail || {}).amount); return a > 0 && Math.ceil(a) === Math.abs(r.points); };   // how this record was charged (older ones: 2 minutes a point)
  const screenMin = x => x.kind === 'redeem' && x.category === 'screen' ? Number((x.detail || {}).amount) || Math.abs(x.points) * 2 : 0;

  const CAT_ZH = { drive: '爸爸接送', exam: '考试成绩好', mustdo: '每日必做清单', competition: '比赛成绩好', selflearn: '主动学习新东西', chores: '做家务',
    piano: '练琴', reading: '读书', rubik: '魔方', cups: '叠杯子', mumclass: '跟妈妈上课', mumcall: '和妈妈视频', mum: '妈妈加减分', cycling: '骑自行车', other: '其他',
    rude: '行为不当（如没礼貌、对爸爸妈妈不尊重）', phone: '没按时交手机', absent: '上课或训练缺勤' };
  const APP_ZH = { patience: '慢慢花园（耐心）', social: 'SocialX 社交练习', sls: 'SLS', gclass: 'Google Classroom', browser: '浏览器', jbible: '每日圣经学习', engstar: '每日英文之星', jwrite: '雅格英文写作', pinyin: '拼音练习', rightbrain: '孔明右脑开发', rbteen: '雅格右脑开发', reading: '英文阅读', cnreading: '孔明一二年级每日一读',
    jcomp: '英文阅读理解', joshcomp: '英文阅读理解', mathmine: '速算', abacus: '珠心算', cnwrite: '每日认读写', huawen: '每日华文', bible: '每日圣经', gridteen: '方块游戏', dropkid: '方块游戏', beatleap: '节拍跳跃', chess: '国际象棋', typing: '十指打字', cube: '魔方教练', doudizhu: '斗地主', minecraft: 'Minecraft 时间', blockplanet: '挖矿建造游戏',
    kmexam: '孔明 Exam Papers', kmgeo: '世界地理', babastory: '爸爸讲故事', jlibrary: '雅格图书馆', horrible: '可怕的科学', jg2: 'SSP 学习', journal: '每日日记', focus: '每日专注训练' };
  const catLabel = (kind, id) => { if (Z(lang) && CAT_ZH[id]) return CAT_ZH[id]; const c = ((KX.ADJUST || {})[kind] || []).find(x => x.id === id); return c ? c.label.replace(/ \(.*\)$/, '') : id; };
  let who = '';   // whose rows these are: some apps have another name for one child
  const appName = id => { const a = KX.APPS.find(x => x.id === id); if (!a) return id;
    const u = who || ((KX.session() || {}).kid || {}).username, own = a.names && a.names[u];
    if (own && (!Z(lang) || /[一-鿿]/.test(own))) return `${a.emoji} ${own}`;
    if (Z(lang)) { const z = APP_ZH[id] || a.name; return `${a.emoji} ${['jacobgao', 'joshuagao'].includes(u) ? z : z.replace(/孔明|雅格/, '').trim()}`; }   // family names only for the two brothers
    return `${a.emoji} ${a.en && /[一-鿿]/.test(a.name) && !/[一-鿿]/.test(a.en) ? a.en : a.name}`; };
  /** How focused he was (attn.js), with the reasons: "Focus 82% (left the page 2 times, 40 s)". */
  function focus(r, zh) {
    const a = (r.detail || {}).att; if (!a || !a.s) return ''; const z = zh === undefined ? Z(lang) : zh, w = [], t = n => n >= 90 ? (z ? `${Math.round(n / 60)} 分钟` : `${Math.round(n / 60)} min`) : (z ? `${n} 秒` : `${n} s`);
    if (a.aw) w.push(z ? `离开页面 ${a.aw} 次，共 ${t(a.as)}` : `left the page ${a.aw} time${a.aw > 1 ? 's' : ''}, ${t(a.as)}`); if (a.id) w.push(z ? `停着没动 ${t(a.id)}` : `no activity for ${t(a.id)}`); if (a.fp) w.push(z ? `${a.np} 题里有 ${a.fp} 题没读完就选` : `${a.fp} of ${a.np} chosen before reading`); else if (a.hs) w.push(z ? `${a.hs} 题没读完就答，答错了` : `${a.hs} answered too fast and wrong`); if (a.tap) w.push(z ? '有乱点' : 'some wild tapping'); if (a.rush) w.push(z ? '后半段赶着做' : 'rushed at the end');
    return `🎯 ${z ? '专注' : 'Focus'} ${a.s}%${w.length ? (z ? `（${w.join('；')}）` : ` (${w.join('; ')})`) : ''}`;
  }
  /** Title and one-line description of a transaction, in English. */
  /** u = whose row it is (the parent page has several children). */
  function describe(r, u) { if (u) who = u; const d = says(r), f = r.kind === 'app' && focus(r); return f ? [d[0], [d[1], f].filter(Boolean).join(' · ')] : d; }
  function says(r) {
    { const w = r.detail || {}; if (r.kind === 'app' && w.wait5) { const x = says({ ...r, detail: { ...w, wait5: 0 } }); return [x[0], [x[1], Z(lang) ? `${w.wait5} 分，当天 5 关全部做完才给` : `${w.wait5} points, only when all 5 parts are finished that day`].filter(Boolean).join(' · '), ...x.slice(2)]; } }
    const d = r.detail || {}; if (r.kind === 'app' && (d.held || d.nopay)) { const x = says({ ...r, detail: { ...d, held: 0, nopay: 0 } }), z = Z(lang); return [x[0], [x[1], d.held ? (z ? `${d.held} 分先扣住，重要任务做完就补回` : `${d.held} points wait until the important tasks are done`) : (z ? '低于 50 分，重要任务没做完，不加分' : 'no points: below 50 the important tasks come first')].filter(Boolean).join(' · ')]; }
    if (r.category === 'school') { const z = Z(lang), i = KX.schoolItem(d.item, who), n = z ? i.zh : i.t; return r.kind === 'bonus' ? [`✅ ${z ? '放学清单' : 'School list'}: ${n}`, z ? '做完并 tick 了' : 'Ticked'] : r.kind === 'penalty' ? [`⚠️ ${z ? '放学清单' : 'School list'}: ${n}`, z ? '当天没有 tick' : 'Not ticked that day'] : [`➖ ${z ? '放学清单' : 'School list'}: ${n}`, z ? '没做却 tick 了' : 'Ticked but not done']; }
    if (Z(lang)) switch (r.kind) {
      case 'app': {
        const bits = [d.stepName, d.title && `“${d.title}”`, d.ref, d.game, d.mission, d.skill, d.summary,
          r.app === 'pinyin' || r.category === 'pinyin' ? `${r.correct}/${r.total} 正确` : '', d.tries > 1 ? `做了 ${d.tries} 次` : '', r.app === 'jwrite' ? `${d.score}/100` : r.app === 'engstar' && d.writing ? { read: '朗读范文', write: '第一稿', rewrite: '改写稿' }[d.writing] : ''].filter(Boolean);
        return [appName(r.category), [...new Set(bits)].join(' · ')];
      }
      case 'bonus': if (r.category === 'levelup') return [d.r ? `📈 ${APP_ZH[d.skill] || d.skill}提高到${rate(d.r, true)}` : `📈 ${APP_ZH[d.skill] || d.skill} 升到第 ${d.lv} 级`, '比自己以前进步了，奖励分'];
        return ['🌟 Star Day 奖励', d.need ? `${d.have}/${d.apps} 个 app 得到 4 分以上（需要 ${d.need} 个）` : 'app 得到 4 分以上'];
      case 'penalty': if (d.daily) return ['⚠️ 雅格图书馆：当天没读完一章', '每天要读完一章']; if (d.week) return ['⚠️ 雅格图书馆：本周没读够', `只读完 ${d.have}/${d.need} 章`]; return [`⚠️ 未完成：${appName(r.category)}`, /^Not finished/.test(r.note || '') ? `当天 ${d.points} 分，但是题目没有做完` : `当天 ${d.points != null ? d.points : 0} 分 — 需要 ${d.need || 4} 分才算完成`];
      case 'streak': return r.category === 'journal' ? ['📔 日记连续奖励', `连续 ${d.days || ''} 天`] : (r.category === 'days40' ? ['🔥 连续奖励', `连续 ${d.days || ''} 天每天 40 分以上`] : ['🔥 Star Day 连续奖励', `连续 ${d.days || ''} 个 Star Day`]);
      case 'reward': if (r.category === 'family') return ['🎁 家长加分', r.note || '']; return [`🎁 奖励：${catLabel('reward', r.category)}`, [r.note, d.amount && d.unit ? `${d.amount} ${d.unit === 'km' ? '公里' : d.unit}` : ''].filter(Boolean).join(' · ')];
      case 'deduct': if (r.category === 'family') return ['➖ 家长扣分', r.note || ''];
        return [`➖ 扣分：${catLabel('deduct', r.category)}`, [d.unit === 'trips' ? `单程 ${d.amount} 次` : '', r.note].filter(Boolean).join(' · ')];
      case 'redeem':
        if (r.category === 'webtime') return [`🌐 浏览器时间：${mins(d.amount)}`, '5 分 = 1 分钟'];
        if (r.category === 'gametime' && d.free) return [`🎁 ${d.why === 'day60' ? '完成今天 60% 的任务，送' : '系统免费解锁：'}${mins(d.amount)}`, `不扣分 · ${appName(d.app)}`];
        if (r.category === 'gametime' && d.quiz) return [`🎮 答题换时间：${mins(d.amount)}`, `答对 5 个英文词：${(d.words || []).join('、')} · 不扣分 · ${appName(d.app)}`];
        if (r.category === 'gametime') return [`🎮 游戏时间：${mins(d.amount || Math.abs(r.points))}`, `1 分 = 1 分钟 · ${appName(d.app || 'beatleap')}`];
        if (r.category === 'screen') return [`📱 屏幕时间：${mins(d.amount || Math.abs(r.points) * 2)}`, [oneMin(r) ? '1 分钟 = 1 分' : '2 分钟 = 1 分', r.note].filter(Boolean).join(' · ')];
        if (r.category === 'cash') return [`💵 现金：${d.amount ? '$' + d.amount : `$${Math.abs(r.points) / 10}`}`, ['10 分 = $1', r.note].filter(Boolean).join(' · ')];
        return [`💵 兑换：${catLabel('redeem', r.category)}`, r.note || ''];
      default: return [r.kind, r.note || ''];
    }
    switch (r.kind) {
      case 'app': {
        const bits = [d.stepName, d.title && `“${d.title}”`, d.ref, d.game, d.mission, d.skill, d.summary,
          r.app === 'pinyin' || r.category === 'pinyin' ? `${r.correct}/${r.total} correct` : '',
          d.tries > 1 ? `${d.tries} tries` : '', r.app === 'jwrite' ? `${d.score}/100` : r.app === 'engstar' && d.writing ? { read: 'models read aloud', write: 'first version', rewrite: 'rewritten' }[d.writing] : ''].filter(Boolean);
        return [appName(r.category), [...new Set(bits)].join(' · ')];
      }
      case 'bonus': if (r.category === 'levelup') return [`📈 ${((KX.APPS || []).find(a => a.id === d.skill) || {}).name || d.skill}: ${d.r ? rate(d.r) : 'Level ' + d.lv}`, 'You got better than before: bonus points'];
        return ['🌟 Star Day bonus', d.need ? `${d.have} of ${d.apps} apps got 4+ points (needed ${d.need})` : 'Apps got 4+ points'];
      case 'penalty': if (d.daily) return ['⚠️ Jacob Library: no chapter finished that day', 'one chapter a day is needed']; if (d.week) return ['⚠️ Jacob Library: weekly reading not done', `${d.have} of ${d.need} chapters`]; return [`⚠️ App not done: ${appName(r.category)}`, /^Not finished/.test(r.note || '') ? `${d.points} points that day, but the questions were not finished` : `${d.points != null ? d.points : 0} points that day — needed ${d.need || 4} to count as done`];
      case 'streak': return r.category === 'journal' ? ['📔 Journal streak', `${(d.days || '')} days in a row`] : r.category === 'days40' ? ['🔥 Streak reward', `${(d.days || '')} days in a row with 40+ points`] : ['🔥 Star Day streak', `${(d.days || '')} Star Days in a row`];
      case 'reward': if (r.category === 'family') return ['🎁 Reward from parent', r.note || '']; return [`🎁 Reward: ${catLabel('reward', r.category)}`, [r.note, d.amount && d.unit ? `${d.amount} ${d.unit}` : ''].filter(Boolean).join(' · ')];
      case 'deduct': if (r.category === 'family') return ['➖ Points deducted by parent', r.note || ''];
        return [`➖ Deduction: ${catLabel('deduct', r.category)}`, [d.unit === 'trips' ? `${d.amount} one-way trip${d.amount === 1 ? '' : 's'}` : '', r.note].filter(Boolean).join(' · ')];
      case 'redeem':
        if (r.category === 'webtime') return [`🌐 Browser time: ${mins(d.amount)}`, '5 points = 1 minute'];
        if (r.category === 'gametime' && d.free) return [`🎁 ${d.why === 'day60' ? '60% of the day done: free' : '系统免费解锁 (free unlock):'} ${mins(d.amount)}`, `no points used · ${appName(d.app)}`];
        if (r.category === 'gametime' && d.quiz) return [`🎮 Time for words: ${mins(d.amount)}`, `5 English words right: ${(d.words || []).join(', ')} · no points · ${appName(d.app)}`];
        if (r.category === 'gametime') return [`🎮 Game time: ${mins(d.amount || Math.abs(r.points))}`, `1 point = 1 minute · ${appName(d.app || 'beatleap')}`];
        if (r.category === 'screen') return [`📱 Screen time used: ${d.amount ? mins(d.amount) : `${Math.abs(r.points) * 2} min`}`,
          [oneMin(r) ? '1 minute = 1 point' : '2 minutes = 1 point', r.note].filter(Boolean).join(' · ')];
        if (r.category === 'cash') return [`💵 Cash: ${d.amount ? '$' + d.amount : `$${Math.abs(r.points) / 10}`}`, ['10 points = $1', r.note].filter(Boolean).join(' · ')];
        return [`💵 Redeemed: ${catLabel('redeem', r.category)}`, r.note || ''];
      default: return [r.kind, r.note || ''];
    }
  }
  /** Progress of an app row against the time before: [text, better?] or null. The server adds r.prog = { u: unit, v: now, was: the time before }. */
  function progress(r) {
    const g = r.prog; if (!g || g.v == null) return null; const z = Z(lang), v = +g.v, was = g.was == null ? null : +g.was, n = Math.round((v - (was || 0)) * 10) / 10, low = g.u === 'sec' || g.u === 'secq', up = was != null && (low ? n < 0 : n > 0);
    if (g.u === 'clear' && was != null && v <= was) return null;      // an easier level played again is not a step back
    const now = { level: z ? `等级 ${v}` : `Level ${v}`, clear: z ? `过到第 ${v} 关` : `Level ${v} cleared`, pct: z ? `第一次就答对 ${v}%` : `${v}% right first time`, mark: z ? `${v} 分` : `Score ${v}`, sec: z ? `最快 ${v} 秒` : `Best ${v} s`, secq: z ? `每题 ${v} 秒` : `${v} s a question`, words: z ? `${v} 字` : `${v} words`, wpm: z ? `每分钟 ${v} 个词` : `${v} words a minute`, cards: z ? `记住 ${v} 张` : `${v} cards remembered` }[g.u]; if (!now) return null;
    const a = Math.abs(n), un = g.u === 'pct' ? '%' : low ? (z ? ' 秒' : ' s') : '';
    const diff = was == null ? (z ? '第一次记录' : 'first record') : !n ? (z ? '和上次一样' : 'same as last time') : low ? (z ? `比上次${up ? '快' : '慢'} ${a}${un}` : `${a}${un} ${up ? 'faster' : 'slower'} than last time`) : (z ? `比上次 ${signed(n)}${un}` : `${signed(n)}${un} from last time`);
    return [`${up ? '📈 ' : ''}${now} · ${diff}`, up];
  }
  const TYPE_IDS = ['all', 'app', 'bonus', 'penalty', 'reward', 'deduct', 'redeem'];
  const typeOk = (t, r) => t === 'all' || r.kind === t || (t === 'bonus' && r.kind === 'streak');

  function mount(box, opt) { who = (opt && opt.user) || '';
    if (!styled) { const st = mk('style'); st.textContent = css; document.head.appendChild(st); styled = true; }
    const today = key(new Date());
    if (opt.lang) lang = opt.lang;
    const st = { mode: opt.mode || 'recent', anchor: today, from: add(today, -6), to: today, type: 'all' };
    const root = mk('div', 'kxt'); box.replaceChildren(root);
    const seg = mk('div', 'kxt-seg');
    const modes = ['recent', 'day', 'week', 'month', 'custom'].map(id => [id, w()[id]]);
    const mb = {};
    modes.forEach(([id, label]) => { const b = mk('button', '', label); b.type = 'button'; b.onclick = () => { st.mode = id; st.anchor = today; draw(); }; mb[id] = b; seg.appendChild(b); });
    const range = mk('div', 'kxt-range');
    const prev = mk('button', '', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', w().earlier);
    const lab = mk('b');
    const next = mk('button', '', '›'); next.type = 'button'; next.setAttribute('aria-label', w().later);
    const f = mk('input'); f.type = 'date'; f.setAttribute('aria-label', w().from);
    const t = mk('input'); t.type = 'date'; t.setAttribute('aria-label', w().to);
    const ty = mk('select'); ty.setAttribute('aria-label', w().type);
    TYPE_IDS.forEach((v, i) => { const o = mk('option', '', w().types[i]); o.value = v; ty.appendChild(o); });
    ty.onchange = () => { st.type = ty.value; paint(); };
    const sum = mk('div', 'kxt-sum');
    const list = mk('div');
    root.append(seg, range, sum, list);
    let data = null;

    function span() {
      const a = st.anchor;
      if (st.mode === 'recent') return [add(today, -29), today, w().last30];
      if (st.mode === 'day') return [a, a, a === today ? `${w().today} · ${pretty(a)}` : pretty(a)];
      if (st.mode === 'week') {
        const d = parse(a); const mon = add(a, -((d.getDay() + 6) % 7)); const sun = add(mon, 6);
        return [mon, sun, `${pretty(mon, { day: 'numeric', month: 'short' })} – ${pretty(sun, { day: 'numeric', month: 'short', year: 'numeric' })}`];
      }
      if (st.mode === 'month') {
        const d = parse(a); const first = key(new Date(d.getFullYear(), d.getMonth(), 1)); const last = key(new Date(d.getFullYear(), d.getMonth() + 1, 0));
        return [first, last, d.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })];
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
      if (st.mode === 'custom') { f.value = st.from; t.value = st.to; f.max = t.max = today; range.append(mk('span', 'kxt-d', w().from), f, mk('span', 'kxt-d', w().to), t); }
      else if (st.mode === 'recent') range.append(mk('b', '', text));
      else { lab.textContent = text; next.disabled = to >= today; range.append(prev, lab, next); }
      range.appendChild(ty);
      sum.replaceChildren(); list.replaceChildren(mk('div', 'kxt-empty', w().loading));
      let res;
      try { res = await opt.load(from, to); } catch (e) { console.warn(e); list.replaceChildren(mk('div', 'kxt-empty', w().fail)); return; }
      if (span()[0] !== from || span()[1] !== to) return;    // a newer request is on its way
      data = res || { rows: [] };
      if (opt.onLoaded) opt.onLoaded(data);
      paint();
    }
    function paint() {
      if (!data) return; who = (opt && opt.user) || '';   // the parent page shows several children: each list has its own names
      // newest first: by day, then by time (bonuses, −2s and streaks are counted at 23:59:59 of their day)
      const rows = (data.rows || []).filter(r => typeOk(st.type, r)).sort((a, b) => b.day.localeCompare(a.day) || when(b) - when(a));
      const plus = rows.filter(r => r.points > 0).reduce((s, r) => s + r.points, 0);
      const minus = rows.filter(r => r.points < 0).reduce((s, r) => s + r.points, 0);
      const cell = (l, v, cls) => { const d = mk('div'); d.append(mk('small', '', l), mk('b', cls, v)); return d; };
      sum.replaceChildren(cell(w().earned, signed(plus), 'pos'), cell(w().lost, signed(minus), minus ? 'neg' : ''), cell(w().net, signed(plus + minus), plus + minus < 0 ? 'neg' : 'pos'));
      const scr = rows.reduce((t, x) => t + screenMin(x), 0);
      if (scr) sum.appendChild(cell(w().screen, mins(scr), ''));
      list.replaceChildren();
      if (!rows.length) { list.appendChild(mk('div', 'kxt-empty', w().none)); return; }
      let lastDay = null, dayBox = null;
      rows.forEach(r => {
        if (r.day !== lastDay) {
          lastDay = r.day;
          const net = rows.filter(x => x.day === r.day).reduce((s, x) => s + x.points, 0);
          const h = mk('div', 'kxt-day'); h.append(mk('span', '', r.day === today ? `${w().today} · ${pretty(r.day)}` : pretty(r.day)), mk('span', net < 0 ? 'neg' : 'pos', signed(net)));
          list.appendChild(h);
        }
        const [title, desc] = describe(r);
        const row = mk('div', 'kxt-row');
        const tm = r.created_at && (r.kind !== 'bonus' || live(r)) && r.kind !== 'penalty' && r.kind !== 'streak' ? new Date(r.created_at) : null;
        row.appendChild(mk('div', 'kxt-t', tm ? `${pad(tm.getHours())}:${pad(tm.getMinutes())}` : '23:59:59'));
        const mid = mk('div'); const n = mk('div', 'kxt-n', title);
        if (r.pending) n.appendChild(mk('span', 'kxt-wait', w().wait));
        mid.append(n); if (desc) mid.appendChild(mk('div', 'kxt-d', desc));
        if (window.KXMandala && r.kind === 'app' && r.detail && r.detail.mandala) { const m = mk('div'); m.style.cssText = 'width:132px;height:132px;margin:6px 0'; m.innerHTML = KXMandala.show(r.detail.mandala, 'Mandala'); mid.appendChild(m); }
        const g = r.kind === 'app' && progress(r); if (g) mid.appendChild(mk('div', 'kxt-g' + (g[1] ? ' up' : ''), g[0]));
        const p = mk('div', 'kxt-p ' + (r.points < 0 ? 'neg' : 'pos'), signed(r.points));
        const mine = r.id && ['reward', 'deduct', 'redeem'].includes(r.kind), acts = mk('div', 'kxt-acts');
        if (opt.onEdit && mine && !['gametime', 'webtime'].includes(r.category)) { const e = mk('button', 'kxt-e', Z(lang) ? '修改' : 'Edit'); e.type = 'button'; e.onclick = () => { const old = row.nextElementSibling; if (old && old.classList.contains('kxt-form')) { old.remove(); return; } list.querySelectorAll('.kxt-form').forEach(x => x.remove()); row.after(editForm(r)); }; acts.appendChild(e); }
        if (opt.onDelete && mine && (!['gametime', 'webtime'].includes(r.category) || opt.onEdit && r.points < 0) && (!opt.canDelete || opt.canDelete(r))) {
          const full = !!opt.onEdit, x = mk('button', 'kxt-x', Z(lang) ? '撤销' : full ? 'Reverse' : 'Undo'); x.type = 'button'; x.title = Z(lang) ? '删除这一条（按错了）' : 'Remove this entry (made by mistake)';
          const ask = Z(lang) ? `删除“${title}”（${signed(r.points)}）？` : !full ? `Remove “${title}” (${signed(r.points)})?` : `Reverse “${title}” (${signed(r.points)})?\n\nThe total changes by ${signed(-r.points)} and this record disappears for everyone. It cannot be brought back.${['gametime', 'webtime'].includes(r.category) ? '\nMinutes of it that are not used yet are taken back too.' : ''}`;
          x.onclick = async () => { if (!confirm(ask)) return; x.disabled = true; try { await opt.onDelete(r); draw(); } catch (e) { x.disabled = false; alert(Z(lang) ? '没有删除，请检查网络。' : 'Could not remove — check the connection.'); } };
          acts.appendChild(x);
        }
        if (acts.childNodes.length) p.appendChild(acts);
        row.append(mid, p); list.appendChild(row);
      });
    }
    /** Change one record: what it is, its category, its points and the note. */
    function editForm(r) {
      const box = mk('div', 'kxt-form'), names = { redeem: 'Redeem', reward: 'Reward +', deduct: 'Deduct −' }; let kind = r.kind;
      const seg = mk('div', 'kxt-seg'), two = mk('div', 'kxt-two'), foot = mk('div', 'kxt-foot');
      const field = (t, el) => { const l = mk('label'); l.append(mk('span', '', t), el); return l; };
      const cat = mk('select'), pts = mk('input'), note = mk('input'); pts.type = 'number'; pts.min = '1'; pts.step = '1'; pts.inputMode = 'numeric'; pts.value = Math.abs(r.points); note.maxLength = 300; note.value = r.note || '';
      const say = mk('span', 'kxt-say'), ok = mk('button', 'kxt-ok', 'Save'), no = mk('button', '', 'Cancel'); ok.type = no.type = 'button'; say.setAttribute('role', 'status');
      const cats = () => { const l = ((KX.ADJUST || {})[kind] || []).filter(c => !c.only || !opt.user || c.only.includes(opt.user)); return kind === r.kind && !l.some(c => c.id === r.category) ? [{ id: r.category, label: r.category === 'family' ? 'From the family page' : r.category }, ...l] : l; };
      const value = () => { const n = Number(pts.value); return Number.isInteger(n) && n > 0 && n <= 100000 ? n : 0; };
      const cur = () => cats().find(c => c.id === cat.value) || {}, same = () => kind === r.kind && cat.value === r.category && value() === Math.abs(r.points);
      const amount = () => { const c = cur(), v = value(); if (!c.per || !v) return null; const a = v / c.per; return c.unit === 'trips' && a % 1 ? null : { amount: a, unit: c.unit }; };
      function tell() {
        const v = value(), now = kind === 'reward' ? v : -v, a = amount(), was = r.points; say.className = 'kxt-say';
        say.textContent = !v ? 'Enter the points (a whole number)' : `${signed(was)} → ${signed(now)} points${a ? a.unit === '$' ? ` ($${a.amount})` : ` (${a.amount} ${a.unit === 'trips' ? 'one-way trip' + (a.amount === 1 ? '' : 's') : a.unit})` : ''} · total changes by ${signed(now - was) || 0}`;
        ok.disabled = !v || same() && note.value.trim() === (r.note || '').trim();
      }
      function fill() { seg.replaceChildren(...Object.keys(names).map(k => { const b = mk('button', k === kind ? 'on' : '', names[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(k === kind)); b.onclick = () => { kind = k; fill(); }; return b; }));
        cat.replaceChildren(...cats().map(c => { const o = mk('option', '', c.label); o.value = c.id; return o; })); if (kind === r.kind) cat.value = r.category; tell(); }
      cat.onchange = pts.oninput = note.oninput = tell; no.onclick = () => box.remove();
      ok.onclick = async () => { ok.disabled = no.disabled = true; say.textContent = 'Saving…';
        try { if (!await opt.onEdit(r, { kind, category: cat.value, points: value(), note: note.value.trim(), detail: same() ? r.detail || {} : amount() || {} })) throw new Error('not found'); draw(); }
        catch (e) { console.warn(e); no.disabled = ok.disabled = false; say.className = 'kxt-say neg'; say.textContent = 'Not saved. Check the connection and try again.'; } };
      two.append(field('Category', cat), field('Points', pts), field('Note', note)); foot.append(say, no, ok); box.append(seg, two, foot); fill(); return box;
    }
    draw();
    return { reload: draw };
  }
  window.KXTx = { rate, focus, mount, describe, signed, mins, when, setLang: l => { lang = l === 'zh' ? 'zh' : 'en'; } };
})();
