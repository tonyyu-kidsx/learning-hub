'use strict';
/* 绘本讲故事 — picture books made from the family's own slides + narration.
 * A book: book.json {title, by, secs, spread, pages:[{img, r?, text:[box]}]}.
 *   printed words (in the picture): box.print, lines [{t, y, x:[left of each character…, right], c:[[start,end]|0…]}]
 *   separate words (slide text):    box.x/y/w/h, lines [{t, c}]
 * One whole paper book read (every quiz done) gives one unlock, plus bonus points (table picbook_bonus); the child picks the book. */
window.PicBook = (function () {
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const I = { x: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z', play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z', prev: 'M15.4 6 14 4.6 6.6 12l7.4 7.4 1.4-1.4-6-6z', next: 'M8.6 6 10 4.6l7.4 7.4-7.4 7.4L8.6 18l6-6z', lock: 'M17 9V7A5 5 0 0 0 7 7v2H5v12h14V9zM9 7a3 3 0 0 1 6 0v2H9z', full: 'M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z' };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const btn = (html, label, fn, cls) => { const b = mk('button', cls); b.type = 'button'; b.innerHTML = html; b.setAttribute('aria-label', label); b.title = label; b.onclick = fn; return b; };
  const SEG = window.Intl && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  const HOLD = 2600;            // a page without words stays this long
  let O, St;                    // options, saved state {open:[ids], two}

  const DATA = 'book3.json';    // the words, and which part of the narration belongs to every page (page.a)

  /* ---------- shelf ---------- */
  // age = suggested age band, series, theme: used for grouping and filters. Add a book here after uploading its files.
  const BOOKS = [
    { id: 'moon', title: '爸爸，我要月亮', by: '艾瑞·卡尔', mins: 3, age: '2–4 岁', series: '艾瑞·卡尔', theme: '爸爸妈妈的爱' },
    { id: 'pig', title: '一只很饿很饿的小猪', by: '马丁·奥尔', mins: 6, age: '4–6 岁', series: '名家绘本', theme: '好笑的故事' },
    { id: 'luck', title: '今天运气怎么这么好', by: '宫西达也', mins: 6, age: '4–6 岁', series: '宫西达也 · 大灰狼', theme: '好笑的故事' },
    { id: 'yum', title: '你看起来好像很好吃', by: '宫西达也', mins: 8, age: '4–6 岁', series: '宫西达也 · 恐龙', theme: '爸爸妈妈的爱' },
    { id: 'rex', title: '我是霸王龙', by: '宫西达也', mins: 10, age: '4–6 岁', series: '宫西达也 · 恐龙', theme: '友情和善良' },
    { id: 'love', title: '最爱的，是我', by: '宫西达也', mins: 12, age: '4–6 岁', series: '宫西达也 · 恐龙', theme: '爸爸妈妈的爱' },
    { id: 'tree', title: '爱心树', by: '谢尔·希尔弗斯坦', mins: 8, age: '6 岁以上', series: '名家绘本', theme: '友情和善良' },
    { id: 'p012', title: '世界上最好的爸爸', by: '阿兰德·丹姆', mins: 5, age: '2–4 岁', series: '小熊和爸爸', theme: '爸爸妈妈的爱' },
    { id: 'p126', title: '我长大了', by: '阿兰德·丹姆', mins: 5, age: '2–4 岁', series: '小熊和爸爸', theme: '勇敢和成长' },
    { id: 'p026', title: '动物绝对不应该穿衣服', by: '朱迪·巴瑞特', mins: 3, age: '2–4 岁', series: '名家绘本', theme: '好笑的故事' },
    { id: 'p032', title: '和甘伯伯去游河', by: '约翰·伯宁罕', mins: 3, age: '2–4 岁', series: '名家绘本', theme: '友情和善良' },
    { id: 'p095', title: '忘了说我爱你', by: '米丽娅姆·莫斯', mins: 5, age: '2–4 岁', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p169', title: '笨拙的螃蟹', by: '露丝·盖乐薇', mins: 4, age: '2–4 岁', series: '名家绘本', theme: '勇敢和成长' },
    { id: 'p156', title: '狼大叔的红焖鸡', by: '庆子·凯萨兹', mins: 4, age: '4–6 岁', series: '庆子·凯萨兹', theme: '好笑的故事' },
    { id: 'p118', title: '我的幸运一天', by: '庆子·凯萨兹', mins: 7, age: '4–6 岁', series: '庆子·凯萨兹', theme: '好笑的故事' },
    { id: 'p005', title: '三个强盗', by: '汤米·温格尔', mins: 4, age: '4–6 岁', series: '名家绘本', theme: '友情和善良' },
    { id: 'p011', title: '不要睡觉，赛莉', by: '', mins: 4, age: '4–6 岁', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p141', title: '有个性的羊', by: '达尼拉·楚岑思克', mins: 3, age: '4–6 岁', series: '名家绘本', theme: '勇敢和成长' },
    { id: 'p196', title: '鳄鱼爱上长颈鹿', by: '达妮拉·库洛特', mins: 4, age: '4–6 岁', series: '名家绘本', theme: '友情和善良' },
    { id: 'p090', title: '布鲁姆博士去游泳', by: '丹尼尔·纳波', mins: 5, age: '4–6 岁', series: '布鲁姆博士', theme: '好笑的故事' },
    { id: 'p091', title: '布鲁姆博士搞不懂', by: '丹尼尔·纳波', mins: 5, age: '4–6 岁', series: '布鲁姆博士', theme: '好笑的故事' },
    { id: 'p192', title: '阿文的小毯子', by: '凯文·亨克斯', mins: 6, age: '4–6 岁', series: '名家绘本', theme: '勇敢和成长' },
    { id: 'p173', title: '纸袋公主', by: '罗伯特·蒙施', mins: 6, age: '4–6 岁', series: '名家绘本', theme: '勇敢和成长', pos: 'right' },
    { id: 'p058', title: '妈妈心，妈妈树', by: '方素珍', mins: 7, age: '4–6 岁', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p042', title: '大棕熊的秘密', by: '', mins: 8, age: '4–6 岁', series: '名家绘本', theme: '友情和善良' },
    { id: 'p146', title: '汤姆去农场', by: '', mins: 7, age: '4–6 岁', series: '名家绘本', theme: '认识世界' },
    { id: 'p154', title: '爷爷一定有办法', by: '菲比·吉尔曼', mins: 8, age: '4–6 岁', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p024', title: '农夫去旅行', by: '克里斯迪安·提尔曼', mins: 8, age: '4–6 岁', series: '名家绘本', theme: '奇妙冒险' },
    { id: 'p150', title: '爱打嗝的斑马', by: '大卫·麦基', mins: 9, age: '4–6 岁', series: '名家绘本', theme: '好笑的故事' },
    { id: 'p152', title: '爱花的牛', by: '曼罗·里夫', mins: 8, age: '4–6 岁', series: '名家绘本', theme: '勇敢和成长' },
    { id: 'p114', title: '我最佩服的火车司机', by: '拉尔夫·布茨科', mins: 10, age: '4–6 岁', series: '名家绘本', theme: '认识世界' },
    { id: 'p165', title: '睡鼠的睡梦时光', by: '', mins: 11, age: '4–6 岁', series: '名家绘本', theme: '友情和善良' },
    { id: 'p072', title: '小猪闹闹', by: '汉斯·比尔', mins: 11, age: '4–6 岁', series: '汉斯·比尔', theme: '奇妙冒险' },
    { id: 'p142', title: '朱家故事', by: '安东尼·布朗', mins: 6, age: '6 岁以上', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p008', title: '三只小猪的真实故事', by: '乔恩·谢斯卡', mins: 8, age: '6 岁以上', series: '名家绘本', theme: '好笑的故事' },
    { id: 'p144', title: '梦是什么', by: '', mins: 8, age: '6 岁以上', series: '名家绘本', theme: '认识世界' },
    { id: 'p057', title: '妈妈，你好吗？', by: '后藤龙二', mins: 9, age: '6 岁以上', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p076', title: '小老鼠亚历山大', by: '伯尼·鲍斯', mins: 12, age: '6 岁以上', series: '汉斯·比尔', theme: '奇妙冒险' },
    { id: 'p066', title: '小恩的秘密花园', by: '萨拉·斯图尔特', mins: 12, age: '6 岁以上', series: '名家绘本', theme: '勇敢和成长' },
    { id: 'p195', title: '驴小弟变石头', by: '威廉·史塔克', mins: 15, age: '6 岁以上', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p155', title: '爷爷变成了幽灵', by: '金·弗珀兹·艾克松', mins: 18, age: '6 岁以上', series: '名家绘本', theme: '爸爸妈妈的爱' },
    { id: 'p102', title: '我去找回太阳', by: '克利斯提昂·约里波瓦', mins: 12, age: '6 岁以上', series: '不一样的卡梅拉', theme: '奇妙冒险' },
    { id: 'p116', title: '我爱小黑猫', by: '克利斯提昂·约里波瓦', mins: 15, age: '6 岁以上', series: '不一样的卡梅拉', theme: '友情和善良', pos: 'right' },
    { id: 'p123', title: '我要找到朗朗', by: '克利斯提昂·约里波瓦', mins: 23, age: '6 岁以上', series: '不一样的卡梅拉', theme: '奇妙冒险' },
    { id: 'p107', title: '我好喜欢她', by: '克利斯提昂·约里波瓦', mins: 27, age: '6 岁以上', series: '不一样的卡梅拉', theme: '奇妙冒险' },
  ];
  // one letter per picture (content-tools/picbook/tools/shape.py): S = an open book, two paper pages in one picture; . = one paper page; 1 = one paper page that stands alone
  const SHAPE = { moon: '...............................', pig: '........................', luck: '.SSSSSSSSSSSSSSSSS.', yum: '.SSSSSSSSSSSSSSSSSSSSSS', rex: '.SSSSSSSSSSSSSSSSSSSS', love: '.SSSSS.SSSSSSSSSSSSSS', tree: '.SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS', p012: '........................', p126: '..SSSSSSSSSS.', p026: '.............................', p032: '.S.SSSSSSSSSSSSSS.', p095: '.........................', p169: '..........................', p156: '.SSSSSSSSSSSSSS', p118: '..SSSSSSSSSSSS.', p005: '.SSSSSSSSSSSSSSSSS', p011: '.SSS..SSSSS..SSSS..', p141: '..S.SSSSSSSSSS', p196: '.S1........................', p090: '.S.S..SS..SSSSSSSS', p091: '..S........S...........', p192: '.S1.......................', p173: 'SSSSSSSSSSSSSSSS', p058: '..................', p042: '.SSSSSSSSSSSS.', p146: '.SSSSSSSSSSS.', p154: '..............................', p024: '..SSSSSSSSSSSS', p150: '.............................', p152: '.S..................................', p114: '.SSSSSSSSSSSS.', p165: '..SSSSSS.SSSSS', p072: '.SSSSSSSSSSS.', p142: '.............................', p008: '.11SSSSSSSSSSSSS.', p144: '.SSSSSSSSSSSS', p057: '..SSSSSSSSSSSSSS.', p076: '.SSSSSSSSSSSSSS', p066: '.SSSSSSSSSSSSSSSSSS', p195: '..SSSSSSSSSSSSSS.', p155: '.SSSSSSSSSSSSSS', p102: '.SSSSSSSSSSSSSSSSSSSSSS.', p116: 'SSSSSSSSSSSSSSSSSSSSSSSS', p123: '.SSSSSSSSSSSSSSSSSSSSSS.', p107: '.SSSSSSSSSSSSSSSSSSSSSS.' };
  /** The same judgement for a book that is not in the table: a picture about twice as wide as this book's single pages shows two pages. */
  function shapeOf(rs, wideSingles) { const one = rs.filter(x => x < 1.24), lim = one.length ? 1.5 * Math.min(...one) : 1.24; return rs.map(x => wideSingles || x < lim ? '.' : 'S').join(''); }
  const BY = [['age', '年龄'], ['series', '系列'], ['theme', '主题']];
  const STATE = [['open', '已打开'], ['read', '已读'], ['unread', '没读过'], ['lock', '还没打开']];
  function init(o) {
    O = o; St = Object.assign({ open: [], read: {}, two: true, by: 'age', f: {}, links: {}, covers: {} }, KX.ls.get(O.key, {}));
    if (St.tv !== 2) { St.two = true; St.tv = 2; KX.ls.set(O.key, St); }      // two pages at a time is now the default on a wide screen
    if (!O.base && !O.api) return;            // looking around without a login: no picture books
    paint(); api.ready = true; if (O.api) sync();
  }
  const save = () => KX.ls.set(O.key, St);
  const isOpen = id => St.all || St.open.includes(id);
  const left = () => Math.max(0, (O.api ? St.fin || 0 : O.finished()) - St.open.length);
  const cover = id => O.base ? `${O.base}/${id}/00.jpg` : St.covers[id] || '';
  async function sync() {
    const r = await O.api({ action: 'state' }); if (!r || !r.ok) return;
    St.fin = r.finished; St.all = r.all; St.open = r.open.map(x => x.id);
    r.open.forEach(x => { const n = St.read[x.id] || 0; if (n > x.reads) O.api({ action: 'read', book: x.id, n }); else if (x.reads) St.read[x.id] = x.reads; });
    if (!(St.cUntil > Date.now()) || Object.keys(r.covers).some(k => !St.covers[k])) { St.covers = r.covers; St.cUntil = Date.now() + 6 * 864e5; }   // keep the same links so the browser cache is used
    save(); if (!R) paint();
  }
  async function files(id) {                  // file name → address
    if (O.base) return f => `${O.base}/${id}/${f}`;
    let L = St.links[id];
    if (!L || L.until < Date.now() || !L.files[DATA]) { const r = await O.api({ action: 'get', book: id }); if (!r || !r.ok) return null; L = St.links[id] = { until: r.until, files: r.files }; save(); }
    return f => L.files[f];
  }
  function sel(label, opts, val, on) {
    const l = mk('label', 'pbsel' + (val ? ' on' : '')), x = mk('select'); l.append(mk('span', '', label), x);
    [['', '全部'], ...opts].forEach(([v, t]) => { const p = mk('option', '', t); p.value = v; x.append(p); });
    x.value = val || ''; x.setAttribute('aria-label', label); x.onchange = () => on(x.value); return l;
  }
  function paint() {
    if (!O.base && !O.api) return;
    let w = document.getElementById('pbShelf');
    if (!w) { w = mk('section', 'wrap pbwrap'); w.id = 'pbShelf'; O.into.append(w); }
    const n = left(), nx = O.next && O.next(), hint = nx ? nx.text : ''; w.innerHTML = '';
    const h = mk('div', 'pbhead'); h.append(mk('h2', '', '绘本讲故事'));
    if (!St.all) h.append(mk('span', 'tix' + (n ? ' have' : ''), n ? `解锁能力值 ${n} · 可以解锁 ${n} 本` : hint || '先去读完一本书'));
    const bar = mk('div', 'pbfil'), seg = mk('div', 'pbseg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '排列');
    BY.forEach(([k, t]) => { const b = mk('button', St.by === k ? 'on' : '', '按' + t); b.type = 'button'; b.setAttribute('aria-pressed', St.by === k); b.onclick = () => { St.by = k; save(); paint(); }; seg.append(b); });
    const set = k => v => { St.f[k] = v; save(); paint(); };
    bar.append(seg, ...BY.map(([k, t]) => sel(t, [...new Set(BOOKS.map(b => b[k]))].map(v => [v, v]), St.f[k], set(k))), sel('进度', STATE, St.f.state, set('state')));
    const inState = b => ({ open: isOpen(b.id), read: !!St.read[b.id], unread: isOpen(b.id) && !St.read[b.id], lock: !isOpen(b.id) })[St.f.state];
    const L = BOOKS.filter(b => BY.every(([k]) => !St.f[k] || b[k] === St.f[k]) && (!St.f.state || inState(b)));
    if (Object.values(St.f).some(Boolean)) { const c = mk('button', 'pbclr', '清除筛选'); c.type = 'button'; c.onclick = () => { St.f = {}; save(); paint(); }; bar.append(c); }
    if (!St.all) {
      const how = mk('div', 'pbhow'), ic = mk('span'), t = mk('div'); ic.innerHTML = svg('lock');
      t.append(mk('p', '', '怎样解锁：在“故事书”里把一整本书读完，并且每个故事的题都答对，解锁能力值就加 1。用 1 点能力值可以解锁一本绘本，解锁后想看几遍都可以。'));
      const en = mk('p', '', 'How to unlock: finish a whole book in “故事书” (Story Books) and get every quiz right to earn 1 unlock point. Each point unlocks one picture book, and you can read it as many times as you like.'); en.lang = 'en'; t.append(en); how.append(ic, t); w.append(h, how, bar);
    } else w.append(h, bar);
    if (!L.length) w.append(mk('p', 'pbnone', '没有符合的绘本，换一个条件试试。'));
    const groups = mk('div', 'pbgroups');
    [...new Set(BOOKS.map(b => b[St.by]))].forEach(g => {
      const G = L.filter(b => b[St.by] === g); if (!G.length) return;
      const s = mk('div', 'pbg'), row = mk('div', 'pbrow'), t = mk('h3', 'pbgh', g); t.append(mk('small', '', ` ${G.length} 本`)); s.append(t, row); groups.append(s);
      G.forEach(b => row.append(card(b, n, nx)));
    });
    w.append(groups); if (O.onPaint) O.onPaint(St.all ? null : n);
  }
  function card(b, n, nx) {
    const hint = nx ? nx.text : '', pct = nx ? Math.floor((nx.total - nx.left) / nx.total * 100) : 0;
    const on = isOpen(b.id), k = mk('button', 'pbk' + (on ? '' : ' lock')); k.type = 'button';
    const im = mk('div', 'im'), g = mk('img'); g.src = cover(b.id); g.alt = ''; g.loading = 'lazy'; if (b.pos) g.style.objectPosition = b.pos; im.append(g);
    if (St.read[b.id]) im.append(mk('span', 'rd', '已读'));
    const ic = mk('b'); ic.innerHTML = svg(on ? 'play' : 'lock'); im.append(ic);
    if (!on) {                                // pointer (or keyboard) on a locked book: unlock button + how much unlock power there is
      const u = mk('div', 'pbun' + (n ? ' can' : '')); u.append(mk('strong', '', 'Unlock now'), mk('span', '', `解锁能力值 Points: ${n}`));
      if (!n) { const m = mk('i'), f = mk('i'); f.style.width = pct + '%'; m.append(f); u.append(m, mk('small', '', hint || '读完一本纸质书 +1')); } else u.append(mk('small', '', `现在可以解锁 ${n} 本`));
      im.append(u);
    }
    k.append(im, mk('h4', '', b.title), mk('p', '', (St.by !== 'age' ? b.age + ' · ' : b.by ? b.by + ' · ' : '') + (on ? `${b.mins} 分钟` + (St.read[b.id] > 1 ? ` · 看过 ${St.read[b.id]} 遍` : '') : n ? '可以选' : '还没打开')));
    k.setAttribute('aria-label', b.title + (on ? '，打开看' + (St.read[b.id] ? '，已读' : '') : '，还没解锁'));
    k.onclick = () => on ? open(b) : n ? O.modal(`<h2>选《${b.title}》吗？</h2><p>打开以后，随时都可以再看。现在有 ${n} 点解锁能力值，会用掉 1 点。</p><p lang="en">You have ${n} unlock point${n > 1 ? 's' : ''}. This uses 1 point. You can read the book again any time.</p>`, [['再想想', 'ghost', () => {}], ['解锁 Unlock now', 'gold', () => unlock(b)]])
      : O.modal(`<h2>《${b.title}》还没打开</h2><p>先把故事书里的一本书全部读完、答完题，就能选一本绘本。</p><p lang="en">You have 0 unlock points. Finish a whole story book and get every quiz right to earn 1.</p>${hint ? `<p>${hint}</p>` : ''}`, [['知道了', 'gold', () => {}]]);
    return k;
  }
  async function unlock(b) {
    if (O.api) { const r = await O.api({ action: 'open', book: b.id }); if (!r || !r.ok) { O.modal('<h2>还不能打开</h2><p>请检查网络，或者先读完一本书再来。</p>', [['好的', 'gold', () => {}]]); sync(); return; } }
    if (!St.open.includes(b.id)) St.open.push(b.id); save(); paint(); open(b);
  }

  /* ---------- reader ---------- */
  let R = null, tick = 0;            // tick: every open or close cancels an opening still under way
  const clear = () => { tick++; document.querySelectorAll('body > .pbr').forEach(x => x.remove()); document.body.classList.remove('pbopen'); };
  const under = el => { const nav = document.querySelector('nav.kxn'); document.body.classList.add('pbopen'); el.style.top = (nav ? Math.round(nav.getBoundingClientRect().height) : 0) + 'px'; };   // J&J's bar stays on top
  const quit = fn => btn(svg('prev') + '<span>返回书架</span>', '关上绘本，回到书架', fn, 'quit');
  async function open(meta) {
    if (R || document.querySelector('body > .pbr')) return;      // a second tap while the first is loading
    const my = ++tick, wt = mk('div', 'pbr'), wb = mk('div', 'top'); wb.append(quit(clear), mk('b', '', meta.title || '')); wt.append(wb, mk('p', 'pbwait', '正在打开绘本…')); document.body.append(wt); under(wt);
    let B, at; try { at = await files(meta.id); B = await (await fetch(at(DATA))).json(); } catch (e) { if (my !== tick) return; clear(); O.modal('<h2>绘本没有载入</h2><p>请检查网络后再试一次。</p>', [['好的', 'gold', () => {}]]); return; }
    if (my !== tick) return;
    if (O.onOpen) O.onOpen();
    // words: group characters so a whole word lights up at once
    const words = [];
    B.pages.forEach((p, pi) => p.text.forEach((box, bi) => box.lines.forEach((l, li) => {
      const ch = [...l.t]; const groups = []; l.w = [];
      if (SEG) for (const s of SEG.segment(l.t)) groups.push([s.index, s.index + s.segment.length]); else ch.forEach((_, i) => groups.push([i, i + 1]));
      groups.forEach(([a, b]) => { const t = l.c.slice(a, b).filter(Boolean); if (t.length) { l.w.push([a, b, words.length]); words.push({ s: t[0][0], e: t[t.length - 1][1], p: pi, bi, li, a, b }); } });
    })));
    B.pages.forEach((p, i) => { const w = words.filter(x => x.p === i); p.s = w.length ? w[0].s : null; p.e = w.length ? w[w.length - 1].e : null; if (p.a) [p.s, p.e] = p.a; });
    const el = mk('div', 'pbr'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', B.title);
    const top = mk('div', 'top'), stage = mk('div', 'stage'), bar = mk('div', 'pbbar');
    const bTwo = btn('双页', '两页一起看', () => { St.two = !St.two; save(); layout(); });
    top.append(quit(() => close()), mk('b', '', B.title)); top.append(bTwo);
    const bFull = document.documentElement.requestFullscreen ? btn(svg('full'), '全屏', () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen().catch(() => {})) : null; if (bFull) top.append(bFull);
    const bPrev = btn(svg('prev'), '上一页', () => go(-1)), bNext = btn(svg('next'), '下一页', () => go(1)), bPlay = btn(svg('play'), '播放', () => toggle(), 'pl'), num = mk('span', 'n');
    bar.append(bPrev, bPlay, bNext, num);
    el.append(top, stage, bar); wt.remove(); document.body.append(el); under(el);
    const audio = new Audio(at(B.voice || 'voice.m4a')); audio.preload = 'auto';
    R = { B, words, el, stage, audio, playing: false, views: [], v: 0, hold: 0, raf: 0, cur: -1, turning: false };
    // the Back button (browser, phone, trackpad swipe) closes the book and shows the shelf again
    const onBack = () => { if (!(history.state && history.state.pb)) close(true); };
    history.pushState({ pb: 1 }, ''); addEventListener('popstate', onBack);
    let rt = 0; const onR = () => { clearTimeout(rt); rt = setTimeout(() => { if (R) { under(el); layout(); } }, 80); };
    const onK = e => { const f = { ArrowRight: () => go(1), ArrowLeft: () => go(-1), Space: () => toggle(), Escape: () => close() }[e.code]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } };
    let page = 0, sheet = null, spread = false, W = 0, H = 0;

    addEventListener('resize', onR); addEventListener('keydown', onK, true);
    const me = R, ratio = p => p.r || p.nr || 1.43;
    await Promise.all(B.pages.slice(0, 3).map((p, i) => pre(i)));
    if (R !== me) return;          // closed while loading
    function pre(i) { const p = B.pages[i]; if (!p || p.im) return p && p.im; const g = new Image(); g.src = at(p.img); return p.im = g.decode().catch(() => {}).then(() => { if (p.r || !g.naturalWidth) return; p.nr = g.naturalWidth / g.naturalHeight; if (R === me && !R.turning && sheet && R.views[R.v].includes(i)) render(); }); }   // a picture that came late: now its true shape is known
    let shape = SHAPE[meta.id]; if (!shape || shape.length !== B.pages.length) { await Promise.all(B.pages.map((p, i) => pre(i))); if (R !== me) return; shape = shapeOf(B.pages.map(ratio), B.spread); }
    /* Two at a time means two paper pages: a picture that already shows an open book has the whole screen, single pages stand side by side, the cover is alone
     * (and so is a first inside page without a partner). */
    function views(sp) {
      const n = B.pages.length, o = [[0]]; if (!sp) return B.pages.map((_, i) => [i]); let i = 1; if (B.spread && n > 1) { o.push([1]); i = 2; }
      while (i < n) {
        if (shape[i] !== '.') { o.push([i++]); continue; }
        let j = i; while (j < n && shape[j] === '.') j++;
        if (i === 1 && j < n && (j - i) % 2) o.push([i++]);
        for (; i < j; i += 2) o.push(i + 1 < j ? [i, i + 1] : [i]); i = j;
      }
      return o;
    }

    function layout() {
      if (!R) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      bTwo.hidden = w < h * 1.2 || !views(true).some(x => x.length > 1); spread = !bTwo.hidden && St.two; bTwo.setAttribute('aria-pressed', spread); R.views = views(spread);
      R.v = Math.max(0, R.views.findIndex(x => x.includes(page))); render();
    }
    /* Words that are not printed in the book sit in a blank strip above the picture, never on it. */
    const strip = i => B.pages[i].text.filter(b => !b.print && !b.keep).map(b => b.lines.reduce((n, l) => n + [...l.t].length, 0));
    function band(i, w) { const P = strip(i); if (!P.length) return [0, 0]; const fs = Math.max(w * .0245, 15), per = Math.max(4, Math.floor(w * .92 / fs) - 1); return [P.reduce((n, c) => n + Math.ceil(c / per), 0) * fs * 1.5 + fs * 1.3, fs]; }
    function size(view) {
      const w = stage.clientWidth - 12, h = stage.clientHeight - 10, r = ratio(B.pages[view[0]]), n = view.length; W = Math.min(w / n, h * r);
      const tall = x => x / r + Math.max(...view.map(i => band(i, x)[0]));
      for (let k = 0; k < 60 && tall(W) > h; k++) W *= .985;
      H = tall(W); return [W, H];
    }
    function pageEl(i, w, h, side) {
      const p = B.pages[i], e = mk('div', 'pg ' + side); e.style.width = w + 'px'; e.style.height = h + 'px'; e.dataset.p = i;
      const bh = Math.max(0, h - w / ratio(p)), art = mk('div', 'art'), g = mk('img'); g.src = at(p.img); g.alt = ''; art.append(g);
      const [, bfs] = band(i, w), sb = bfs ? mk('div', 'ban') : null; if (sb) { sb.style.cssText = `height:${bh}px;font-size:${bfs}px`; e.append(sb); }
      art.style.cssText = bfs ? `top:${bh}px` : ''; e.append(art); if (bfs) h -= bh;
      p.text.forEach((box, bi) => {
        if (!box.print && !box.keep) { const d = mk('p'); box.lines.forEach(l => fill(d, l)); sb.append(d); return; }
        if (box.print) box.lines.forEach((l, li) => {
          const lh = box.lh || (box.lines.length > 1 ? .037 : .04);
          l.w.forEach(([a, b, wi]) => { const c = mk('i', 'ch'); c.dataset.w = wi; Object.assign(c.style, { left: l.x[a] * 100 + '%', width: (l.x[b] - l.x[a]) * 100 + '%', top: (l.y - lh / 2) * 100 + '%', height: lh * 100 + '%' }); c.dataset.t = [...l.t].slice(a, b).join(''); c.dataset.fs = (l.x[b] - l.x[a]) * w / (b - a) * 1.02; art.append(c); });
        }); else {
          const m = Math.max(...box.lines.map(l => [...l.t].reduce((s, c) => s + (/[“”]/.test(c) ? .5 : 1), 0))), n = box.lines.length;
          // as big as the slide's own box allows, always inside the page
          const x = box.fs ? box.x : Math.min(box.x, .92 - Math.min(.86, m * .03)), fs = box.fs ? box.fs * w : Math.min(w * .046, box.w * 1.06 * w / m, (.97 - x) * w / m, Math.max(box.h, .06 * n) * h / n / 1.3);
          const t = mk('div', 'tb' + (box.wh ? ' wh' : '') + (box.bg ? ' bg' : '')); t.style.cssText = `left:${x * 100}%;font-size:${Math.max(fs, w * (box.fs ? .016 : .026))}px`;
          const y = Math.min(box.y, .97 - n * 1.36 * Math.max(fs, w * (box.fs ? .016 : .026)) / h); t.style.top = Math.max(.02, y) * 100 + '%';
          if (box.bg) t.style.setProperty('--bg', box.bg);
          box.lines.forEach(l => { const d = mk('div'); fill(d, l); t.append(d); }); art.append(t);
        }
      });
      return e;
    }
    function fill(d, l) { let k = 0; const ch = [...l.t]; l.w.forEach(([a, b, wi]) => { if (a > k) d.append(ch.slice(k, a).join('')); const s = mk('span', '', ch.slice(a, b).join('')); s.dataset.w = wi; d.append(s); k = b; }); if (k < ch.length) d.append(ch.slice(k).join('')); }
    function build(view) { view.forEach(pre); const [w, h] = size(view), s = mk('div', 'sheet'); view.forEach((i, k) => s.append(pageEl(i, w, h, view.length < 2 ? 'one' : k ? 'r' : 'l'))); return s; }
    function render() {
      stage.innerHTML = ''; sheet = build(R.views[R.v]); stage.append(sheet); R.cur = -1; page = R.views[R.v][0]; R.views[R.v].forEach(i => (R.seen = R.seen || new Set()).add(i));
      const last = R.views[R.v]; num.textContent = `${last[last.length - 1] + 1} / ${B.pages.length}`;
      bPrev.disabled = R.v === 0; bNext.disabled = R.v === R.views.length - 1;
      [1, 2, 3].forEach(k => pre(last[last.length - 1] + k)); paintWord();
    }
    /* turn a leaf: 700 ms, then the plain new view */
    function turn(to) {
      const from = R.v; if (to === from || !R.views[to]) return; const fwd = to > from, A = R.views[from], Z = R.views[to];
      const oldS = sheet, newS = build(Z); R.v = to; page = Z[0];
      const token = R.tk = {}; const pair = A.length === 2 && Z.length === 2;
      stage.innerHTML = '';
      if (pair) {
        const under = mk('div', 'sheet'); const [aL, aR] = [...oldS.children], [zL, zR] = [...newS.children]; const leaf = mk('div', 'leaf');
        leaf.style.cssText = `left:${W}px;width:${W}px;height:${H}px;transform-origin:0 50%`;
        if (fwd) { under.append(aL, zR); zL.classList.add('bk'); leaf.append(aR, zL); } else { under.append(zL, aR); aL.classList.add('bk'); leaf.append(zR, aL); leaf.style.transform = 'rotateY(-180deg)'; }
        under.append(leaf); stage.append(under); leaf.getBoundingClientRect(); leaf.style.transform = fwd ? 'rotateY(-180deg)' : 'rotateY(0deg)';
      } else {
        const over = fwd ? oldS : newS; stage.append(fwd ? newS : oldS, over); over.style.zIndex = 5;
        over.style.transformOrigin = '0 50%'; const T0 = 'translate(-50%,-50%) rotateY(0deg)', T1 = 'translate(-50%,-50%) rotateY(-105deg)';
        over.style.transform = fwd ? T0 : T1; over.style.transition = 'transform .6s cubic-bezier(.45,.05,.35,1),opacity .6s ease-in'; over.style.opacity = fwd ? 1 : 0; over.getBoundingClientRect(); over.style.transform = fwd ? T1 : T0; over.style.opacity = fwd ? 0 : 1;
      }
      sheet = newS; R.turning = true;
      setTimeout(() => { if (R && R.tk === token) { R.turning = false; render(); } }, pair ? 720 : 620);
    }
    const vStart = v => { const s = v.map(i => B.pages[i].s).filter(x => x != null); return s.length ? Math.min(...s) : null; };
    const vEnd = v => { const s = v.map(i => B.pages[i].e).filter(x => x != null); return s.length ? Math.max(...s) : null; };
    const nextTalk = k => { for (let i = k + 1; i < R.views.length; i++) if (vStart(R.views[i]) != null) return i; return -1; };
    const prevTalk = k => { for (let i = k - 1; i >= 0; i--) if (vStart(R.views[i]) != null) return i; return -1; };
    const voice = on => { if (on) audio.play().catch(e => { if (R === me && !(e && e.name === 'AbortError')) { R.playing = false; paintPlay(); } }); else audio.pause(); };
    /* The voice is never skipped: while the book plays by itself the recording only pauses, it does not jump.
     * Pictures without words between two talking pages: a long quiet stretch (music) plays on and is shared among them;
     * a short one waits while each picture is shown for a moment. */
    function quiet(v) {      // the recording between the talking pages around picture v
      const a = prevTalk(v), b = nextTalk(v), from = a < 0 ? 0 : vEnd(R.views[a]) + 300; if (b < 0) return null;
      const to = vStart(R.views[b]) - 400, n = b - a - 1, k = v - a - 1; return { from, to, n, start: from + (to - from) * k / n, end: from + (to - from) * (k + 1) / n, long: to - from >= n * HOLD };
    }
    function arrive() {      // after the page changed: talk, or look at the picture for a moment
      clearTimeout(R.hold); R.flipAt = null; if (vStart(R.views[R.v]) != null) { if (R.playing) voice(true); return; }
      const q = quiet(R.v);
      if (q && q.long) { const t = audio.currentTime * 1000; if (t < q.start - 1500 || t > q.end) audio.currentTime = q.start / 1000; R.flipAt = q.end; if (R.playing) voice(true); return; }
      voice(false); if (!R.playing) return;
      R.hold = setTimeout(() => { if (!R || !R.playing) return; if (R.v + 1 < R.views.length) { turn(R.v + 1); inPlace(); arrive(); } else done(); }, HOLD);
    }
    function seekHere() { const s = vStart(R.views[R.v]); if (s != null) audio.currentTime = Math.max(0, s / 1000 - .35); }
    function inPlace() {     // jump only if the recording is really somewhere else (the child turned pages)
      const v = R.v, s = vStart(R.views[v]); if (s == null) return; const t = audio.currentTime * 1000, a = prevTalk(v), b = nextTalk(v);
      if (t < (a < 0 ? 0 : Math.min(s - 900, vEnd(R.views[a]))) || t > (b < 0 ? vEnd(R.views[v]) + 900 : vStart(R.views[b]))) seekHere();
    }
    function go(d) { const to = R.v + d; if (!R.views[to]) return; turn(to); seekHere(); arrive(); }
    function toggle(on) { R.playing = on == null ? !R.playing : on; paintPlay(); if (R.playing) { inPlace(); arrive(); loop(); } else { voice(false); clearTimeout(R.hold); } }
    function paintPlay() { bPlay.innerHTML = svg(R.playing ? 'pause' : 'play'); bPlay.setAttribute('aria-label', R.playing ? '暂停' : '播放'); }
    function loop() {
      cancelAnimationFrame(R.raf);
      const f = () => {
        if (!R || !R.playing) return;
        if (R.flipAt != null && !R.turning && (audio.currentTime * 1000 >= R.flipAt || audio.ended)) { turn(R.v + 1); arrive(); }
        else if (!audio.paused && !R.turning) {
          const ms = audio.currentTime * 1000, e = vEnd(R.views[R.v]), nt = nextTalk(R.v); paintWord(ms);
          if (e != null && (ms > e + 250 || audio.ended)) {
            if (nt < 0) { if (ms > e + 900 || audio.ended) { voice(false); if (R.v + 1 < R.views.length) { turn(R.v + 1); arrive(); } else done(); } }
            else if (nt > R.v + 1) { turn(R.v + 1); arrive(); }
            else if (ms > vStart(R.views[nt]) - 750) turn(nt);
          } else if (nt === R.v + 1 && ms >= vStart(R.views[nt]) - 60) turn(nt);
        }
        R.raf = requestAnimationFrame(f);
      };
      R.raf = requestAnimationFrame(f);
    }
    function paintWord(ms) {
      if (ms == null) ms = audio.currentTime * 1000;
      let k = -1; for (let i = 0; i < words.length && words[i].s <= ms + 60; i++) k = i;
      if (k >= 0 && ms > words[k].e + 700) k = -1;
      const vis = k >= 0 && R.views[R.v].includes(words[k].p);
      if (!vis) k = -1; if (k === R.cur) return; R.cur = k;
      el.querySelectorAll('.on').forEach(x => x.classList.remove('on')); stage.querySelectorAll('.hl').forEach(x => x.remove());
      if (k < 0) return;
      el.querySelectorAll(`[data-w="${k}"]`).forEach(x => { if (x.classList.contains('ch')) { const h = mk('i', B.mark ? 'hl mark' : 'hl', B.mark ? '' : x.dataset.t); h.style.cssText = x.style.cssText; h.style.fontSize = x.dataset.fs + 'px'; x.parentNode.append(h); } else x.classList.add('on'); });
    }
    function done() {
      R.playing = false; paintPlay(); if (el.querySelector('.end')) return;
      if (R.seen.size >= B.pages.length * .9) { St.read[B.id] = (St.read[B.id] || 0) + 1; save(); if (O.api) O.api({ action: 'read', book: B.id, n: St.read[B.id] }); R.seen.clear(); }   // turned (almost) every page: one full reading
      const e = mk('div', 'end'), c = mk('div'); c.append(mk('h2', '', `《${B.title}》看完了`));
      c.append(btn('再看一遍', '再看一遍', () => { e.remove(); R.v = 0; page = 0; audio.currentTime = 0; render(); toggle(true); }), btn('回到书架', '回到书架', () => close(), 'go')); e.append(c); stage.append(e);
    }
    function close(back) {
      clear(); const r = R; R = null; api.ready = true; if (!r) return;
      removeEventListener('popstate', onBack); removeEventListener('resize', onR); removeEventListener('keydown', onK, true);
      clearTimeout(r.hold); cancelAnimationFrame(r.raf); audio.pause(); audio.removeAttribute('src'); audio.load();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (back !== true && history.state && history.state.pb) history.back();
      paint();
    }
    el.addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (w) { audio.currentTime = Math.max(0, words[+w.dataset.w].s / 1000 - .03); toggle(true); } else if (e.target.closest('.stage') && !e.target.closest('.end')) { const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; if (x > .8) go(1); else if (x < .2) go(-1); } });
    let sx = null; stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); stage.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }, { passive: true });
    R.dbg = { audio, size, pageEl, go, toggle, layout, views: () => R.views };
    layout(); toggle(true);
  }
  const api = { init, paint, open, get r() { return R; } }; return api;
})();
