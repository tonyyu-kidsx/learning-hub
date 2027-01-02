'use strict';
/* 孔明一、二年级每日一读 — one Chinese story a day, five steps in order:
 *  1. 认字     look through the story paragraph by paragraph; the hard words show no pinyin at first, only when he taps one (pinyin, meaning, picture); a tap on any other character shows its pinyin (no narration: Dad does not want the AI voice)
 *  2. 朗读     read it aloud on camera (video saved on this Mac, ≤ 7 MB, shareable to WhatsApp — same as Joshua Daily Reading);
 *              tap a dotted word for its pinyin, a picture and the English meaning
 *  3. 阅读理解 6 multiple-choice questions, 3 of them asking for thinking (any mistake → again, with other questions); right after reading, while he remembers the story
 *  4. 词语     5 words: choose the right pinyin and the right English meaning (any mistake → whole quiz again, mixed up)
 *  5. 拼音     type the pinyin of the 6 words with tones (any mistake → all 6 again)
 * Each step earns its points once per lesson (KX.CN_READING_STEPS). */
(function () {
  const APP = 'cnreading';
  const START = '2026-12-24';
  const MAX_BYTES = 7 * 1024 * 1024;           // WhatsApp-friendly video size
  const MAX_SECONDS = 20 * 60;                 // safety stop for a forgotten recording
  const CPM_MAX = 300;                         // reading faster than this (characters a minute) means the story was not read fully

  const session = KX.requireApp(APP);
  if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }

  const $ = s => document.querySelector(s);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  /** an instruction in Chinese, with the English under it */
  const bi = (cls, zh, en) => { const p = mk('p', cls, zh), e = mk('span', 'en2', en); e.lang = 'en'; p.appendChild(e); return p; };
  const btn = (text, cls, onclick) => { const b = mk('button', 'btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; if (onclick) b.onclick = onclick; return b; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const WEEK = '日一二三四五六';
  const pretty = (k, long) => { const [y, m, d] = k.split('-').map(Number); const w = new Date(y, m - 1, d).getDay(); return long ? `${y}年${m}月${d}日 星期${WEEK[w]}` : `${m}月${d}日 周${WEEK[w]}`; };
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const mb = n => (n / 1024 / 1024).toFixed(1) + ' MB';
  /** What the voice should say for questions and words with 多音字 (the text on screen stays the same): 长(zhǎng)出, 教(jiāo), 系(jì), 副词“地”(de, the voice says dì) … */
  const SAYFIX = {"大黄南瓜长在哪里？": "大黄南瓜涨在哪里？", "蝴蝶要为含羞草做什么？": "蝴蝶要位含羞草做什么？", "陈老师在教大家做什么？": "陈老师在交大家做什么？", "后来，土豆姑娘的身上长出了什么？": "后来，土豆姑娘的身上涨出了什么？", "谁给儿子系鞋带？": "谁给儿子记鞋带？", "小班的孩子教南瓜星上的人做什么？": "小班的孩子交南瓜星上的人做什么？", "系鞋带": "记鞋带", "年长的猴子听了，说了什么？": "年涨的猴子听了，说了什么？", "年长的猴子生气后做了什么？": "年涨的猴子生气后做了什么？", "年长": "年涨", "系上": "记上", "长耳朵兔为什么没空陪小老虎玩？": "长耳朵兔为什么没控陪小老虎玩？", "这只小松鼠叫什么名字？": "这支小松鼠叫什么名字？", "鸡妈妈要教小鸡什么本领？": "鸡妈妈要交小鸡什么本领？", "这只伤心的小鸡长得怎么样？": "这支伤心的小鸡涨得怎么样？", "这只小鸡为什么不愿意捉？": "这支小鸡为什么不愿意捉？", "最后，那只小鸡怎么样了？": "最后，那支小鸡怎么样了？", "小蜗牛有空时喜欢做什么？": "小蜗牛有控时喜欢做什么？", "菜畦里种着什么？": "菜畦里众着什么？", "白菜是谁种的？": "白菜是谁众的？", "谁教小熊过桥的办法？": "谁交小熊过桥的办法？", "小白兔为什么想为大家报仇？": "小白兔为什么想位大家报仇？", "和萝卜鼠玩泥巴时，雨鞋当成了什么？": "和萝卜鼠玩泥巴时，雨鞋荡成了什么？", "小喜鹊为小田鼠做了什么？": "小喜鹊位小田鼠做了什么？", "几天后，地上长出了什么？": "几天后，地上涨出了什么？", "比划": "比话", "最后他们为什么满意地笑了？": "最后他们为什么满意的笑了？"};
  const say = (text, rate = 1) => KXVoice.speak(SAYFIX[text] || text, { lang: 'zh-CN', rate });
  /* Words: a real person's recording (Audio-CMN), the same voice as 拼音练习; words without one are spoken from their pinyin. No connection → the old voice. */
  const WORDS_AT = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/pinyin/'; let wordEl = null, wordSeq = 0;
  const hushWord = () => { wordSeq++; if (wordEl) wordEl.pause(); };
  function sayWord(word, b) {
    KXVoice.stop(); const my = ++wordSeq, id = KXVoice.vid('zh', word), e = wordEl = wordEl || new Audio(); let over = false;
    document.querySelectorAll('.say.on').forEach(x => x.classList.remove('on')); if (b) b.classList.add('on'); const off = () => { if (b) b.classList.remove('on'); };
    const old = () => { if (over || my !== wordSeq) return; over = true; clearTimeout(late); e.pause(); off(); say(word); };
    if (KXVoice.unclear(word)) { over = true; e.onplaying = e.onerror = null; e.onended = e.onpause = null; e.pause(); if (b) b.classList.add('on'); KXVoice.device(word, { lang: 'zh-CN', rate: 0.9, onEnd: off }); return; }
    const late = setTimeout(old, 5000); e.onplaying = () => clearTimeout(late); e.onended = off; e.onpause = off; e.onerror = old; e.src = `${WORDS_AT}${id.slice(0, 2)}/${id}.m4a`;
    const p = e.play(); if (p) p.catch(x => { if (x.name !== 'AbortError') old(); });
  }
  const sayBtn = (word, text) => { const b = mk('button', 'say' + (text ? ' txt' : ''), text ? `🔊 ${text}` : '🔊'); b.type = 'button'; b.title = '听一听'; b.setAttribute('aria-label', `听 ${word}`); b.onclick = ev => { ev.stopPropagation(); sayWord(word, b); }; return b; };
  const native = () => window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.native && window.KX_NATIVE && window.KX_NATIVE.video;
  const hanzi = t => (String(t).match(/[一-鿿]/g) || []).length;

  /* ================= pinyin (same rules as 拼音练习) ================= */
  const P = (() => {
    const TONED = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
    const REV = {};
    for (const b in TONED) [...TONED[b]].forEach((c, k) => { REV[c] = [b, k + 1]; });
    const isVowel = c => c in TONED;
    const base = c => (isVowel(c) ? c : REV[c] ? REV[c][0] : null);
    const toned = (b, t) => (t >= 1 && t <= 4 && TONED[b] ? TONED[b][t - 1] : b);
    function markIndex(L) {
      for (const v of ['a', 'e', 'o']) { const k = L.indexOf(v); if (k >= 0) return k; }
      for (let k = L.length - 1; k >= 0; k--) if ('iuü'.includes(L[k])) return k;
      return -1;
    }
    function clean(raw) {
      let out = '';
      for (const ch of raw.normalize('NFC').toLowerCase()) {
        if (ch === 'v') out += 'ü';
        else if (/[a-z]/.test(ch) || isVowel(ch) || REV[ch]) out += ch;
      }
      return [...out].slice(0, 8).join('');
    }
    function syl(numbered) {
      let s = numbered.toLowerCase().replace(/v/g, 'ü'); let tone = 5;
      const d = s.slice(-1);
      if (/[0-5]/.test(d)) { tone = +d || 5; s = s.slice(0, -1); }
      const L = [...s]; const mi = markIndex(L);
      const disp = [...L]; if (tone <= 4 && mi >= 0) disp[mi] = toned(disp[mi], tone);
      return { letters: s, tone, markIndex: mi, display: disp.join('') };
    }
    const MSG = { correct: '正确', empty: '还没填', wrongLetters: '字母拼错了', umlaut: 'j q x y 遇到 ü,要去掉两点哦',
      missing: '忘了标声调', wrongTone: '声调不对', wrongPos: '声调标错字母了', extra: '一个音节只标一个声调' };
    function grade(input, a) {
      const s = clean(input); if (!s) return 'empty';
      const L = []; const marks = [];
      for (const c of s) { if (REV[c]) { marks.push([L.length, REV[c][1]]); L.push(REV[c][0]); } else L.push(c); }
      const typed = L.join('');
      if (typed !== a.letters) {
        const ini = (a.letters.match(/^(zh|ch|sh|[a-z])/) || [''])[0];
        if ('jqxy'.includes(ini) && typed.replace(/ü/g, 'u') === a.letters.replace(/ü/g, 'u') && typed !== a.letters) return 'umlaut';
        return 'wrongLetters';
      }
      if (a.tone === 5) {
        if (!marks.length) return 'correct';
        if (marks.length > 1) return 'extra';
        return marks[0][0] === a.markIndex ? 'correct' : 'wrongPos';   // the same as in 拼音练习
      }
      if (!marks.length) return 'missing';
      if (marks.length > 1) return 'extra';
      if (marks[0][1] !== a.tone) return 'wrongTone';
      if (marks[0][0] !== a.markIndex) return 'wrongPos';
      return 'correct';
    }
    return { TONED, REV, isVowel, base, toned, clean, syl, grade, MSG };
  })();
  /* Words whose last sound is light in daily speech although the dictionary gives it a tone. */
  const SOFT = new Set(['打算', '位置', '力量', '礼物', '感激', '邻居', '意见', '照顾', '仔细']);
  /** Which syllables have no clear tone: they are never asked in a choice, and any tone counts when typed. */
  const softOf = v => { const t = v.py.split(' '); return t.map((x, k) => /[05]$/.test(x) || !/\d$/.test(x) || (k === t.length - 1 && SOFT.has(v.word))); };
  const isSoft = v => softOf(v).some(Boolean);
  const pyShow = py => py.split(' ').map(x => P.syl(x).display).join(' ');

  /** Three wrong pinyin spellings for a word: a changed tone, a confusable initial or final, two changed tones. */
  function pyWrong(py) {
    const sy = py.split(' ');
    const right = pyShow(py);
    const out = new Set();
    const put = arr => { const s = arr.join(' '); const d = pyShow(s); if (d !== right) out.add(d); };
    const tone = x => +x.slice(-1);
    const letters = x => x.slice(0, -1);
    const otherTone = t => shuffle([1, 2, 3, 4].filter(k => k !== t))[0];
    // 1. one syllable with another tone
    const i1 = Math.floor(Math.random() * sy.length);
    put(sy.map((x, k) => k === i1 ? letters(x) + otherTone(tone(x)) : x));
    // 2. confusable sounds
    const SWAP = [['zh', 'z'], ['ch', 'c'], ['sh', 's'], ['z', 'zh'], ['c', 'ch'], ['s', 'sh'], ['n', 'l'], ['l', 'n'], ['f', 'h'], ['h', 'f']];
    const FIN = [['ang', 'an'], ['an', 'ang']];   // not in / ing, en / eng: too close to tell apart in a choice
    const tries = [];
    sy.forEach((x, k) => {
      const l = letters(x);
      SWAP.forEach(([a, b]) => { if (l.startsWith(a) && !(a.length === 1 && /^(zh|ch|sh)/.test(l))) tries.push(sy.map((y, j) => j === k ? b + l.slice(a.length) + tone(x) : y)); });
      FIN.forEach(([a, b]) => { if (l.endsWith(a) && !(a === 'in' && l.endsWith('ing')) && !(a === 'en' && l.endsWith('eng')) && !(a === 'an' && l.endsWith('ang'))) tries.push(sy.map((y, j) => j === k ? l.slice(0, -a.length) + b + tone(x) : y)); });
    });
    if (tries.length) put(shuffle(tries)[0]);
    // 3. two syllables with other tones (or the same syllable with a third tone)
    let guard = 0;
    while (out.size < 3 && guard++ < 40) {
      put(sy.map((x, k) => (sy.length === 1 || Math.random() < 0.6) ? letters(x) + otherTone(tone(x)) : x));
    }
    return [...out].slice(0, 3);
  }

  /* ================= progress ================= */
  const STEPS = KX.CN_READING_STEPS;
  const SKEY = KX.key('cnreading-v1');
  const S = Object.assign({ lessons: {} }, KX.ls.get(SKEY, {}));
  const save = () => KX.ls.set(SKEY, S);
  const prog = d => S.lessons[d] || (S.lessons[d] = {});
  const done = (d, step) => !!(S.lessons[d] && S.lessons[d][step] && S.lessons[d][step].done);
  const allDone = d => STEPS.every(s => done(d, s.id));

  const INDEX = window.CNREADING_INDEX || [];
  const TODAY = KX.dayKey();
  const open = d => d <= TODAY;
  const DAILY = INDEX;
  const todayLesson = () => DAILY.find(x => x.date === TODAY) || (TODAY < START ? DAILY[0] : DAILY[DAILY.length - 1]);

  function loadLesson(date) {
    if (window.__cnLessons[date]) return Promise.resolve(window.__cnLessons[date]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `lessons/${date}.js`;
      s.onload = () => window.__cnLessons[date] ? resolve(window.__cnLessons[date]) : reject(new Error('empty lesson'));
      s.onerror = () => reject(new Error('lesson not found'));
      document.head.appendChild(s);
    });
  }

  async function syncFromServer() {
    try {
      // this child's own points rows (KX.parentOverview needs a parent login and always failed here), in the old shape
      const tx = await KX.transactions(START, TODAY), me = (KX.session() || { kid: {} }).kid.username;
      const o = { results: ((tx && tx.rows) || []).filter(r => r.kind === 'app').map(r => ({ username: me, app: r.category, day: r.day, detail: r.detail || {}, created_at: r.created_at })) };
      let changed = false;
      ((o && o.results) || []).forEach(r => {
        const d = r.detail || {};
        if (r.username !== session.kid.username || r.app !== APP || !d.date || !d.step) return;
        if (!done(d.date, d.step)) { prog(d.date)[d.step] = { done: true, at: Date.parse(r.created_at) || 0, fromServer: true }; changed = true; }
      });
      if (changed) { save(); if (!$('#home').hidden) renderHome(); }
    } catch (e) { /* offline: local progress only */ }
  }

  /** Record a finished step: points only the first time. */
  function award(L, stepId, extra = {}) {
    const st = STEPS.find(s => s.id === stepId);
    if (done(L.date, stepId)) return 0;
    prog(L.date)[stepId] = Object.assign({ done: true, at: Date.now() }, extra);
    save();
    KX.submit(APP, { once: `${L.date}:${stepId}`, points: st.points, correct: extra.correct || 0, total: extra.total || 0,
      detail: { date: L.date, title: L.title, n: L.n, step: stepId, stepName: st.zh, tries: extra.tries || 1,
                minutes: extra.seconds ? Math.round(extra.seconds / 6) / 10 : undefined } });
    return st.points;
  }

  /* ================= home ================= */
  function renderHome() {
    stopEverything();
    $('#lesson').hidden = true; $('#home').hidden = false; window.scrollTo(0, 0);
    $('#heroSub').textContent = `${session.kid.chinese_name || session.kid.display_name.split(' ')[0]}，你好！今天是${pretty(TODAY, true)}。`;
    const t = todayLesson();
    const total = STEPS.reduce((s, x) => s + x.points, 0);
    $('#levelBox').replaceChildren(mk('span', 'small muted', '每个故事'), mk('b', '', `${total} 分`));
    const tc = $('#todayCard'); tc.replaceChildren();
    if (t) {
      const card = mk('div', 'today');
      card.appendChild(mk('div', 'big-emoji', t.emoji || '📗'));
      const mid = mk('div');
      mid.appendChild(mk('div', 'small muted', `${t.date === TODAY ? '今天的故事' : '故事'} · ${pretty(t.date)} · 第 ${t.n} 篇 · ${t.chars} 个字`));
      mid.appendChild(mk('h2', 'zh', t.title));
      mid.appendChild(stepDots(t.date));
      const n = STEPS.filter(s => done(t.date, s.id)).length;
      card.append(mid, btn(n === 0 ? '开始 ▶' : n < STEPS.length ? '继续 ▶' : '完成 ✓ 打开', 'big', () => openLesson(t.date)));
      tc.appendChild(card);
    } else tc.appendChild(mk('div', 'card', '还没有故事。'));

    const months = $('#months'); months.replaceChildren();
    const byMonth = {};
    DAILY.forEach(x => { (byMonth[x.date.slice(0, 7)] = byMonth[x.date.slice(0, 7)] || []).push(x); });
    Object.keys(byMonth).forEach(m => {
      const sec = mk('div', 'month');
      const [y, mo] = m.split('-').map(Number);
      sec.appendChild(mk('h3', '', `${y}年${mo}月`));
      const grid = mk('div', 'days');
      byMonth[m].forEach(x => {
        const b = mk('button', 'daybtn' + (allDone(x.date) ? ' done' : '') + (x.date === TODAY ? ' today' : '')); b.type = 'button';
        b.disabled = !open(x.date);
        b.append(mk('span', 'd', pretty(x.date)), mk('span', 't zh', open(x.date) ? `${x.emoji || ''} ${x.title}` : '🔒 到那天才能打开'));
        const dots = mk('span', 'dots'); STEPS.forEach(s => dots.appendChild(mk('span', 'dot' + (done(x.date, s.id) ? ' on' : ''))));
        b.appendChild(dots);
        b.setAttribute('aria-label', `${pretty(x.date)}：${open(x.date) ? x.title : '还没开放'}，完成 ${STEPS.filter(s => done(x.date, s.id)).length} / ${STEPS.length} 步`);
        b.onclick = () => openLesson(x.date);
        grid.appendChild(b);
      });
      sec.appendChild(grid); months.appendChild(sec);
    });
  }
  function stepDots(date) {
    const w = mk('div', 'stepdots');
    STEPS.forEach((s, i) => w.appendChild(mk('span', done(date, s.id) ? 'on' : '', `${done(date, s.id) ? '✓' : i + 1} ${s.zh}`)));
    return w;
  }

  /* ================= lesson ================= */
  let cur = null;   // { L, step }
  async function openLesson(date, step) {
    if (!open(date)) return;
    let L;
    try { L = await loadLesson(date); } catch (e) { alert('对不起，这个故事打不开。'); return; }
    stopEverything();
    cur = { L, step: step || (STEPS.find(s => !done(date, s.id)) || STEPS[0]).id };
    $('#home').hidden = true; $('#lesson').hidden = false;
    $('#lTitle').textContent = `${L.emoji || ''} ${L.title}`;
    $('#lMeta').textContent = `${pretty(L.date, true)} · 第 ${L.n} 篇 · ${L.chars} 个字`;
    renderStep();
  }
  const unlocked = (date, i) => STEPS.slice(0, i).every(s => done(date, s.id));
  function renderSteps() {
    const nav = $('#steps'); nav.replaceChildren();
    STEPS.forEach((s, i) => {
      const b = mk('button', 'step' + (cur.step === s.id ? ' cur' : '') + (done(cur.L.date, s.id) ? ' done' : '')); b.type = 'button';
      b.disabled = !unlocked(cur.L.date, i);
      const t = mk('span'); t.append(mk('b', '', `${s.emoji} ${s.zh}`), mk('small', '', done(cur.L.date, s.id) ? `✓ +${s.points} 分` : b.disabled ? '🔒 先完成上一步' : `${s.points} 分`));
      b.append(mk('span', 'n', done(cur.L.date, s.id) ? '✓' : String(i + 1)), t);
      b.onclick = () => { if (cur.step !== s.id && !leaveOk()) return; stopEverything(); cur.step = s.id; renderStep(); };
      nav.appendChild(b);
    });
  }
  function renderStep() {
    renderSteps();
    const body = $('#stepBody'); body.replaceChildren();
    ({ listen: stepLook, read: stepRead, vocab: stepVocab, pinyin: stepPinyin, comp: stepComp })[cur.step](body, cur.L);
    window.scrollTo(0, 0);
  }
  function nextStep() {
    stopEverything();
    const i = STEPS.findIndex(s => s.id === cur.step);
    if (i < STEPS.length - 1) { cur.step = STEPS[i + 1].id; renderStep(); } else renderHome();
  }
  function celebrate(box, L, points, text) {
    const c = mk('div', 'celebrate');
    c.append(mk('div', 'big', points ? '🎉' : '👍'), mk('h2', '', text), mk('div', 'score', points ? `+${points} 分` : '这一步的分数之前已经加过了。'));
    const i = STEPS.findIndex(s => s.id === cur.step);
    const last = i === STEPS.length - 1;
    const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '12px';
    row.appendChild(btn(last ? (allDone(L.date) ? '今天的故事全部完成！回到首页' : '回到首页') : `下一步：${STEPS[i + 1].zh} ▶`, 'big green', nextStep));
    c.appendChild(row);
    box.appendChild(c);
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    renderSteps();
  }

  /* ================= pictures: spread through the story ================= */
  function picAfter(L) {   // paragraph index → pictures shown after it
    const n = L.paras.length, pics = L.pics || [], at = {};
    pics.forEach((p, k) => { const i = Math.max(0, Math.round((k + 1) * n / (pics.length + 1)) - 1); (at[i] = at[i] || []).push(p); });
    return at;
  }
  function figure(list) {
    const row = mk('div', 'pics');
    list.forEach(p => {
      const f = mk('figure', 'pic'); const im = new Image(); im.loading = 'lazy'; im.alt = p.cap; im.src = p.src;
      im.onerror = () => f.remove();
      const cap = mk('figcaption'); cap.appendChild(document.createTextNode(p.cap + ' '));
      if (p.page) { const a = mk('a', '', '图片来源'); a.href = p.page; a.target = '_blank'; a.rel = 'noopener'; cap.appendChild(a); }
      f.append(im, cap); row.appendChild(f);
    });
    return row;
  }
  function addParas(art, L, render) {
    const at = picAfter(L);
    L.paras.forEach((p, i) => { art.appendChild(render(p, i)); if (at[i]) art.appendChild(figure(at[i])); });
  }

  /* ================= pinyin above the hard words: on / off ================= */
  const PYKEY = KX.key('cnreading-py');
  function pyToggle(root) {
    const on = () => KX.ls.get(PYKEY, true) !== false;
    const b = btn('', 'ghost small pytoggle', () => { KX.ls.set(PYKEY, !on()); draw(); });
    const draw = () => { root.classList.toggle('nopy', !on()); b.textContent = on() ? '拼音：开' : '拼音：关'; b.setAttribute('aria-pressed', String(on())); };
    draw(); return b;
  }
  function storyArticle(L) {
    const entries = wordEntries(L);
    const art = mk('article', 'article zh story');
    const tt = mk('h2', 'story-title'); tt.append(chars(L.title, pyOf(L, L.title), 0)); art.appendChild(tt);
    addParas(art, L, p => { const el = mk('p'); const t = p.tok.map(t => t[0]).join(''); el.appendChild(wrapText(t, entries, pyOf(L, t))); return el; });
    attachPopups(art, entries);
    return art;
  }

  /* ================= step 1: look at the words, one paragraph after another ================= */
  function stepLook(box, L) {
    const p = prog(L.date), was = done(L.date, 'listen');
    box.append(bi('muted', '先自己认一认，这一步不写拼音。哪个字不认识，就按一下那个字，上面会出拼音，再按一下就收起来。有虚线的词，按一下还能看到意思和图片。每看懂一段，就点“会读了”。', 'Try to read the words by yourself first. There is no pinyin in this step. If you do not know a word, tap it to see its pinyin, and tap it again to hide it. Words with dots under them also show the meaning and a picture. When you can read a paragraph, press “会读了” (I can read it).'));
    const art = storyArticle(L); art.classList.add('look', 'hidepy'); box.appendChild(art);
    if (was) { const n = mk('div', 'note ok', '✓ 这一步已经完成了。 '); n.appendChild(btn('下一步：朗读 ▶', 'green small', nextStep)); art.before(n); return; }
    const paras = [...art.querySelectorAll('p')];
    // short paragraphs (dialogue) go together: a tick for about every 50 characters
    const groups = []; let g = [], c = 0;
    paras.forEach((el, i) => { g.push(el); c += hanzi(L.paras[i].tok.map(t => t[0]).join('')); if (c >= 50 || i === paras.length - 1) { groups.push(g); g = []; c = 0; } });
    const seen = new Set((p.look || []).filter(k => k < groups.length));
    groups.forEach((gr, k) => {
      const b = btn('', 'ghost small lookbtn', () => { seen.add(k); p.look = [...seen]; save(); draw(); if (seen.size === groups.length && !done(L.date, 'listen')) celebrate(box, L, award(L, 'listen'), '字都认识啦！'); });
      const draw = () => { const ok = seen.has(k); b.textContent = ok ? '✓ 会读了' : '会读了'; b.disabled = ok; gr.forEach(x => x.classList.toggle('known', ok)); };
      gr[gr.length - 1].after(b); draw();
    });
  }

  /* ================= words: dotted words with a pop-up ================= */
  function wordEntries(L) {
    const list = [];
    L.vocab.forEach(v => list.push(Object.assign({ vocab: true }, v)));
    L.glossary.forEach(g => list.push(Object.assign({ vocab: false }, g)));
    return list;
  }
  /** Every character can be tapped: its pinyin appears above it, one more tap takes it away. py: the pinyin of all Chinese characters of this text, i: the first one of this piece. */
  const pyOf = (L, t) => ((L.apy || {})[t] || '').split(' ');
  function chars(text, py, i) {
    const f = document.createDocumentFragment(); let plain = '';
    for (const c of text) { if (!/[一-鿿]/.test(c)) { plain += c; continue; } const y = py[i++]; if (!y) { plain += c; continue; } if (plain) { f.append(plain); plain = ''; } const s = mk('span', 'ch', c); s.dataset.py = y; f.append(s); }
    if (plain) f.append(plain); return f;
  }
  document.addEventListener('click', ev => {
    const s = ev.target.closest && ev.target.closest('.ch'); if (!s || String(window.getSelection() || '').length > 1) return;
    const c = s.dataset.c || s.textContent; if (s.dataset.c) { delete s.dataset.c; s.classList.remove('on'); s.textContent = c; return; }
    s.dataset.c = c; s.classList.add('on'); const rb = mk('ruby', '', c); rb.append(mk('rt', '', s.dataset.py)); s.replaceChildren(rb);
  });
  /** A question or an answer with the pinyin above its hard words (made by content-tools/cnreading/qpy.py). */
  function withPy(L, text) {
    const f = document.createDocumentFragment(), py = pyOf(L, text), put = (a, b) => f.append(chars(text.slice(a, b), py, hanzi(text.slice(0, a)))); let i = 0;
    ((L.qpy || {})[text] || []).forEach(([w, py]) => { const j = text.indexOf(w, i); if (j < 0) return; put(i, j); const rb = mk('ruby', 'qpy', w); rb.append(mk('rt', '', pyShow(py))); f.append(rb); i = j + w.length; });
    put(i); return f;
  }
  function wrapText(text, entries, py = []) {
    const forms = entries.map((e, i) => [e.word, i]).sort((a, b) => b[0].length - a[0].length);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(' + forms.map(f => esc(f[0])).join('|') + ')', 'g');
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = re.exec(text))) {
      frag.appendChild(chars(text.slice(last, m.index), py, hanzi(text.slice(0, last))));
      const i = forms.find(f => f[0] === m[0])[1];
      const e = entries[i];
      const s = mk('span', 'word' + (e.vocab ? ' v' : ''));
      const rb = mk('ruby', '', m[0]); rb.appendChild(mk('rt', '', pyShow(e.py))); s.appendChild(rb);
      s.tabIndex = 0; s.dataset.i = i; s.setAttribute('role', 'button');
      s.setAttribute('aria-label', `${m[0]}：看拼音和意思`);
      frag.appendChild(s);
      last = m.index + m[0].length;
    }
    frag.appendChild(chars(text.slice(last), py, hanzi(text.slice(0, last))));
    return frag;
  }
  const wikiCache = {};
  function wikiImage(title) {
    if (!title) return Promise.resolve(null);
    if (!(title in wikiCache)) {
      wikiCache[title] = fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title.replace(/ /g, '_')))
        .then(r => r.ok ? r.json() : null).then(j => (j && j.thumbnail && j.thumbnail.source) || null).catch(() => null);
    }
    return wikiCache[title];
  }
  let popCleanup = null;
  function attachPopups(root, entries) {
    const pop = $('#pop'); let hideT = null, pinned = null, shownFor = null;
    const show = (el) => {
      clearTimeout(hideT);
      if (shownFor === el) return;
      root.querySelectorAll('.word.open').forEach(x => x.classList.remove('open'));
      el.classList.add('open'); shownFor = el;
      const e = entries[+el.dataset.i];
      pop.replaceChildren();
      const img = mk('div', 'img', e.emoji || '📘'); pop.appendChild(img);
      wikiImage(e.image).then(src => {
        if (!src || shownFor !== el) return;
        const im = new Image(); im.alt = e.en; im.onload = () => { if (shownFor === el) img.replaceChildren(im); }; im.src = src;
      });
      pop.appendChild(mk('div', 'py', pyShow(e.py)));
      const w = mk('div', 'w'); w.append(mk('span', 'zh', e.word));
      if (e.vocab) w.appendChild(sayBtn(e.word)); else { const sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.title = '听一听'; sb.setAttribute('aria-label', `听 ${e.word}`); sb.onclick = ev => { ev.stopPropagation(); hushWord(); say(e.word); }; w.appendChild(sb); }
      pop.appendChild(w);
      pop.appendChild(mk('div', 'def', e.en));
      if (e.vocab) pop.appendChild(mk('div', 'small muted', '⭐ 今天的词语 — 后面的练习会考到'));
      pop.hidden = false;
      const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      let x = r.left + window.scrollX + r.width / 2 - pw / 2;
      x = Math.max(window.scrollX + 8, Math.min(x, window.scrollX + document.documentElement.clientWidth - pw - 8));
      let y = r.bottom + window.scrollY + 8;
      if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) y = r.top + window.scrollY - ph - 8;
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
    };
    const hide = (now) => {
      clearTimeout(hideT);
      const go = () => { if (pinned) return; pop.hidden = true; if (shownFor) shownFor.classList.remove('open'); shownFor = null; };
      if (now) go(); else hideT = setTimeout(go, 280);
    };
    root.addEventListener('click', ev => {
      const el = ev.target.closest('.word'); if (!el) return;
      if (pinned === el) { pinned = null; hide(true); } else { pinned = el; show(el); }
    });
    root.addEventListener('keydown', ev => {
      const el = ev.target.closest('.word');
      if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); el.click(); }
    });
    const onKey = ev => { if (ev.key === 'Escape') { pinned = null; hide(true); } };
    const onClick = ev => { if (pinned && !ev.target.closest('.word') && !ev.target.closest('#pop')) { pinned = null; hide(true); } };
    document.addEventListener('keydown', onKey); document.addEventListener('click', onClick);
    popCleanup = () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }
  function hidePop() { const p = $('#pop'); if (p) p.hidden = true; if (popCleanup) { popCleanup(); popCleanup = null; } }

  /* ================= step 2: read aloud on camera ================= */
  let rec = null;   // { stream, recorder, chunks, bytes, t0, timer }
  function stopEverything() { hushWord();
    hidePop();
    KXVoice.stop();
    if (rec) {
      try { if (rec.recorder && rec.recorder.state !== 'inactive') { rec.recorder.onstop = null; rec.recorder.stop(); } } catch (e) { /* ignore */ }
      if (rec.stream) rec.stream.getTracks().forEach(t => t.stop());
      clearInterval(rec.timer); rec = null;
    }
  }
  const recording = () => rec && rec.recorder && rec.recorder.state === 'recording';
  function leaveOk() { return !recording() || confirm('还在录像。要停止并离开吗？这段视频不会保存。'); }
  if (window.KXNav) KXNav.guard = leaveOk;
  window.addEventListener('beforeunload', ev => { if (recording()) { ev.preventDefault(); ev.returnValue = ''; } });

  function pickMime() {
    if (!window.MediaRecorder) return null;
    const list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'];
    return list.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
  }
  function fileName(L, ext) { return `${L.date} 孔明每日一读 - ${L.title.replace(/[\\/:*?"<>|]/g, '')}.${ext}`; }
  function shareText(L) { return `📗 孔明一二年级每日一读 —《${L.title}》— ${pretty(L.date, true)}`; }

  function stepRead(box, L) {
    const minSec = Math.round(L.chars / CPM_MAX * 60);
    const grid = mk('div', 'readgrid');
    const art = storyArticle(L);
    const cam = mk('aside', 'cam');
    grid.append(art, cam);
    box.append(bi('muted', '大声把故事读一遍，读错了没关系，接着读。难的字上面有拼音。别的字不认识，按一下就出拼音；有虚线的词，按一下还能看意思。', 'Read the whole story aloud. If you make a mistake, that is fine, just keep reading. Hard words have pinyin above them. Tap any other word you do not know to see its pinyin. Words with dots under them also show the meaning.'), pyToggle(box));
    box.appendChild(grid);
    const p = prog(L.date).read;
    renderCam(cam, L, minSec, p && p.path ? p : null);
  }

  function renderCam(cam, L, minSec, lastVideo) {
    cam.replaceChildren();
    cam.appendChild(mk('h3', '', '🎥 朗读视频'));
    cam.appendChild(bi('small muted', `点“开始”，然后大声读整个故事。读完点“我读完了”。（大约要 ${mmss(minSec)} 或更久。）`, `Press “开始” (Start) and read the whole story aloud. When you finish, press “我读完了” (I have finished). It takes about ${mmss(minSec)} or longer.`));
    if (done(L.date, 'read')) {
      cam.appendChild(mk('div', 'note ok', '✓ 这个故事你已经读过了。'));
      if (lastVideo) cam.appendChild(savedActions(L, lastVideo));
    }
    const go = btn(done(L.date, 'read') ? '● 再录一次' : '● 开始', 'big red', () => startRecording(cam, L, minSec));
    go.style.width = '100%'; go.style.marginTop = '10px';
    cam.appendChild(go);
    if (done(L.date, 'read')) { const nx = btn('下一步：词语 ▶', 'green', nextStep); nx.style.width = '100%'; nx.style.marginTop = '10px'; cam.appendChild(nx); }
    if (!pickMime() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      go.disabled = true;
      cam.appendChild(mk('div', 'note bad', '这个浏览器不能录像。请用 J&J Learning Space 的 Mac app、Safari 或 Chrome。'));
    }
  }

  async function startRecording(cam, L, minSec) {
    const mime = pickMime();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 15, max: 20 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch (e) {
      cam.appendChild(mk('div', 'note bad', '摄像头或麦克风被关掉了。请爸爸妈妈打开：系统设置 → 隐私与安全性 → 摄像头 和 麦克风 → 打开“J&J Learning Space”，然后重新打开 app。'));
      return;
    }
    let recorder;
    try { recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 110000, audioBitsPerSecond: 32000 }); }
    catch (e) { recorder = new MediaRecorder(stream); }
    rec = { stream, recorder, chunks: [], bytes: 0, t0: Date.now(), timer: null };
    cam.replaceChildren();
    const head = mk('div', 'row'); head.append(mk('span', 'rec-dot'), mk('b', '', '正在录像')); const tm = mk('span', 'timer', '0:00'); tm.style.marginLeft = 'auto'; head.appendChild(tm);
    const v = mk('video', 'mirror'); v.muted = true; v.playsInline = true; v.autoplay = true; v.srcObject = stream;
    const sz = mk('div', 'small muted', '');
    const stop = btn('■ 我读完了', 'big', () => recorder.stop()); stop.style.width = '100%'; stop.style.marginTop = '10px';
    const wv = mk('div'); cam.append(head, wv, v, sz, stop); KXWave.on(wv, stream, { zh: true, pin: true });
    recorder.ondataavailable = e => { if (e.data && e.data.size) { rec.chunks.push(e.data); rec.bytes += e.data.size; } };
    recorder.onstop = () => finishRecording(cam, L, minSec);
    recorder.start(1000);
    rec.timer = setInterval(() => {
      const s = (Date.now() - rec.t0) / 1000;
      tm.textContent = mmss(s);
      sz.textContent = s < minSec ? `继续读……（至少 ${mmss(minSec)}）` : '很好 —— 读到最后就点“我读完了”。';
      if (s >= MAX_SECONDS) recorder.stop();
    }, 500);
  }

  async function finishRecording(cam, L, minSec) {
    const r = rec; if (!r) return;
    clearInterval(r.timer);
    r.stream.getTracks().forEach(t => t.stop());
    const seconds = (Date.now() - r.t0) / 1000;
    const type = r.recorder.mimeType || r.chunks[0] && r.chunks[0].type || 'video/mp4';
    const ext = /mp4/.test(type) ? 'mp4' : 'webm';
    const blob = new Blob(r.chunks, { type });
    rec = null;
    cam.replaceChildren(mk('h3', '', '🎥 你的朗读'));
    const v = mk('video'); v.controls = true; v.playsInline = true; v.src = URL.createObjectURL(blob);
    cam.appendChild(v);
    cam.appendChild(mk('div', 'small muted', `长度 ${mmss(seconds)}`));
    if (seconds < minSec) {
      cam.appendChild(mk('div', 'note bad', `只有 ${mmss(seconds)}。请把整个故事大声读完 —— 至少要 ${mmss(minSec)}。`));
      const again = btn('● 再试一次', 'big red', () => startRecording(cam, L, minSec)); again.style.width = '100%'; again.style.marginTop = '10px';
      cam.appendChild(again);
      return;
    }
    const st = mk('div', 'note info', '正在把视频存到这台电脑……'); cam.appendChild(st);
    let saved;
    try { saved = await saveVideo(blob, fileName(L, ext), L); }
    catch (e) { st.className = 'note bad'; st.textContent = '视频没存好：' + e.message; return; }
    saved.seconds = Math.round(seconds);
    st.className = 'note ok';
    st.textContent = `✓ 已保存（${mb(saved.bytes)}）${saved.path ? '：' + saved.path.replace(/^.*\/(Movies|Downloads)\//, '$1/') : '，在“下载”文件夹'}`;
    if (saved.bytes > MAX_BYTES) cam.appendChild(mk('div', 'note bad', `视频有 ${mb(saved.bytes)}，超过 7 MB，WhatsApp 可能发不了。用 Mac app 录，视频会自动变小。`));
    const pts = award(L, 'read', { path: saved.path || '', bytes: saved.bytes, seconds: saved.seconds, name: saved.name });
    cam.appendChild(savedActions(L, saved, blob));
    celebrate($('#stepBody'), L, pts, '读得真好！');
  }

  /** Mac app: send the video in pieces; it shrinks it to ≤ 7 MB and saves it in Movies. Browser: download it. */
  function saveVideo(blob, name, L) {
    if (!native()) {
      const a = mk('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      return Promise.resolve({ path: '', bytes: blob.size, name });
    }
    return new Promise((resolve, reject) => {
      const id = 'v' + Date.now();
      const n = window.webkit.messageHandlers.native;
      window.__kxVideo = window.__kxVideo || {};
      window.__kxVideo[id] = res => { delete window.__kxVideo[id]; res && res.ok ? resolve(res) : reject(new Error((res && res.error) || 'unknown error')); };
      n.postMessage({ action: 'videoBegin', id, name });
      const PART = 3 * 256 * 1024;
      let off = 0;
      const next = () => {
        if (off >= blob.size) { n.postMessage({ action: 'videoEnd', id, name, maxBytes: MAX_BYTES, title: L.title, date: L.date }); return; }
        const fr = new FileReader();
        fr.onload = () => { n.postMessage({ action: 'videoChunk', id, data: String(fr.result).split(',')[1] || '' }); off += PART; setTimeout(next, 0); };
        fr.onerror = () => reject(new Error('could not read the recording'));
        fr.readAsDataURL(blob.slice(off, off + PART));
      };
      next();
    });
  }

  function savedActions(L, saved, blob) {
    const box = mk('div', 'row'); box.style.marginTop = '10px';
    if (native() && saved.path) {
      box.appendChild(btn('📂 在 Finder 里显示', 'ghost small', () => window.webkit.messageHandlers.native.postMessage({ action: 'videoReveal', path: saved.path })));
      box.appendChild(btn('发到 WhatsApp', 'wa small', () => window.webkit.messageHandlers.native.postMessage({ action: 'videoShare', path: saved.path, text: shareText(L) })));
    } else if (blob) {
      const file = new File([blob], saved.name || fileName(L, 'mp4'), { type: blob.type });
      box.appendChild(btn('发到 WhatsApp', 'wa small', async () => {
        const text = shareText(L);
        try {
          if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: L.title, text }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(text); } catch (e) { /* ignore */ }
        alert('正在打开 WhatsApp。视频在“下载”文件夹里 —— 在聊天里点 📎 加上它。消息文字已经复制好了。');
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }));
    }
    if (saved.path) box.appendChild(mk('div', 'small muted', '分享的话：' + shareText(L)));
    return box;
  }

  /* ================= quiz helpers ================= */
  function optionGroup(options, onPick, label) {
    const opts = mk('div', 'opts two'); opts.setAttribute('role', 'radiogroup'); if (label) opts.setAttribute('aria-label', label);
    options.forEach((o, k) => {
      const b = mk('button', 'opt'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
      b.append(mk('span', 'k', 'ABCD'[k]), mk('span', 'ot', o));
      b.onclick = () => { if (opts.locked) return; opts.querySelectorAll('.opt').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', String(x === b)); }); onPick(o); };
      opts.appendChild(b);
    });
    return opts;
  }
  function markGroup(opts, right, pick) {
    opts.locked = true;
    opts.querySelectorAll('.opt').forEach(o => { const t = o.querySelector('.ot').textContent; if (t === right) o.classList.add('good'); else if (t === pick) o.classList.add('badpick'); });
  }

  /* ================= step 3: words — pinyin + English ================= */
  function stepVocab(box, L) {
    const p = prog(L.date);
    box.appendChild(bi('muted', `今天的 ${L.vocab.length} 个词：给每个词选出正确的拼音和英文意思。全部做对才能得分；有一个不对，就要把整套题打乱再做一遍。`, `Today's ${L.vocab.length} words: choose the right pinyin and the right English meaning for each word. You get the points when all are right. If one is wrong, you do them all again in a new order.`));
    const list = mk('div', 'vgrid'); box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    function build() {
      list.replaceChildren(); bar.replaceChildren();
      const qs = shuffle(L.vocab).map(v => ({ v, py: pyShow(v.py), soft: isSoft(v), pys: isSoft(v) ? [] : shuffle([pyShow(v.py), ...pyWrong(v.py)]), ens: shuffle([v.en, ...v.enWrong]), pp: null, ep: null }));
      const check = btn('检查答案', 'big', () => {
        p.vocabTries = (p.vocabTries || 0) + 1; save();
        let right = 0;
        qs.forEach(q => {
          const okP = q.soft || q.pp === q.py, okE = q.ep === q.v.en, ok = okP && okE; if (ok) right++; if (window.KXAttn) KXAttn.answer({ ok: ok, first: p.vocabTries === 1, words: 0, q: q.v.zh || q.v.w || q.v.word || q.py, k: '词语' });
          if (!q.soft) markGroup(q.gp, q.py, q.pp); markGroup(q.ge, q.v.en, q.ep);
          q.card.classList.add(ok ? 'right' : 'wrong');
          const msg = ok ? '✓ 全对！' : [okP ? '' : `拼音应该是 ${q.py}`, okE ? '' : `意思是 “${q.v.en}”`].filter(Boolean).join('；');
          const vd = mk('div', 'verdict ' + (ok ? 'ok' : 'bad'), (ok ? '' : '✗ ') + msg + ' ');
          q.card.appendChild(vd);
        });
        bar.replaceChildren(mk('span', 'score', `做对 ${right} / ${qs.length} 个词`));
        if (right === qs.length) {
          const pts = award(L, 'vocab', { correct: right, total: qs.length, tries: p.vocabTries });
          celebrate(box, L, pts, p.vocabTries === 1 ? '词语第一次就全对！' : '词语全对了！');
        } else {
          bar.appendChild(btn('↻ 再做一遍', 'big', () => { build(); window.scrollTo(0, 0); }));
          bar.appendChild(mk('span', 'muted small', '先看看红色的地方，再做一遍。题目会打乱。'));
        }
      });
      check.disabled = true;
      const ready = () => { check.disabled = qs.some(q => !(q.soft || q.pp) || !q.ep); };
      qs.forEach((q, i) => {
        const card = mk('div', 'q vq');
        const head = mk('div', 'vhead');
        head.append(mk('span', 'num', `${i + 1}.`), mk('span', 'emo', q.v.emoji || '📘'), mk('span', 'vword zh', q.v.word), sayBtn(q.v.word, '听一听'));
        card.appendChild(head);
        card.appendChild(mk('div', 'lbl', '拼音'));
        if (q.soft) { const g = mk('p', 'pygiven'); g.append(mk('b', '', q.py), mk('span', '', '有一个音读得很轻，这里不用选。听一听，跟着读一遍。')); card.appendChild(g); }
        else { q.gp = optionGroup(q.pys, o => { q.pp = o; ready(); }, `${q.v.word} 的拼音`); q.gp.classList.add('py'); card.appendChild(q.gp); }
        card.appendChild(mk('div', 'lbl', 'English'));
        q.ge = optionGroup(q.ens, o => { q.ep = o; ready(); }, `${q.v.word} 的英文意思`); card.appendChild(q.ge);
        q.card = card; list.appendChild(card);
      });
      bar.appendChild(check);
    }
    build();
  }

  /* ================= step 4: pinyin practice ================= */
  function stepPinyin(box, L) {
    const p = prog(L.date);
    box.appendChild(bi('muted', `给今天的 ${L.vocab.length} 个词写拼音：先打字母（v = ü），再点蓝色的字母，选声调。全部都要写对；有一个不对，就再写一遍。`, `Write the pinyin of today's ${L.vocab.length} words: type the letters first (v = ü), then press a blue letter and choose its tone. All must be right. If one is wrong, you write them again.`));
    const card = mk('div', 'pycard'); box.appendChild(card);
    let order, results, i, st, sel;
    function round() { order = shuffle(L.vocab); results = []; i = 0; show(); }
    function show() {
      const v = order[i];
      const syls = v.py.split(' ').map(P.syl), soft = softOf(v);
      st = { inputs: syls.map(() => ''), graded: null }; sel = null;
      card.replaceChildren();
      const pg = mk('div', 'prog'); order.forEach((_, k) => pg.appendChild(mk('i', k < i ? (results[k] ? 'on' : 'off') : k === i ? 'cur' : ''))); card.appendChild(pg);
      card.appendChild(mk('div', 'small muted', `第 ${i + 1} / ${order.length} 个词`));
      const top = mk('div', 'pytop'); top.append(mk('span', 'emo', v.emoji || '✏️'), mk('span', 'en', v.en));
      top.appendChild(sayBtn(v.word, '听一听')); card.appendChild(top);
      const cols = mk('div', 'cols');
      const ins = [], tiles = [], hints = [];
      [...v.word].forEach((ch, k) => {
        const c = mk('div', 'col');
        c.appendChild(mk('div', 'hz zh', ch));
        const inp = mk('input', 'slot'); inp.autocomplete = 'off'; inp.spellcheck = false; inp.autocapitalize = 'off'; inp.setAttribute('autocorrect', 'off');
        inp.setAttribute('aria-label', `第 ${k + 1} 个字“${ch}”的拼音`);
        inp.addEventListener('input', () => { if (st.graded) return; const t = P.clean(inp.value); if (t !== inp.value) inp.value = t; st.inputs[k] = t; if (sel && sel.k === k && sel.j >= [...t].length) sel = null; drawTiles(k); drawPicker(); });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); act.click(); } });
        const tl = mk('div', 'tiles'); const h = mk('div', 'hint');
        c.append(inp, tl, h); cols.appendChild(c);
        ins.push(inp); tiles.push(tl); hints.push(h);
      });
      card.appendChild(cols);
      const selNote = mk('div', 'selnote');
      const tones = mk('div', 'tones');
      const toneBtns = [1, 2, 3, 4, 0].map(t => {
        const b = mk('button', 'btn ghost tone'); b.type = 'button';
        b.append(mk('span', 'tc', ''), mk('small', '', t ? `${t} 声` : '轻声'));
        b.onclick = () => setTone(t); tones.appendChild(b); return b;
      });
      card.append(selNote, tones);
      const fb = mk('div', 'fb', ''); fb.setAttribute('aria-live', 'polite'); card.appendChild(fb);
      const act = btn('检查 ✓', 'big', () => {
        if (st.graded) { i++; if (i < order.length) show(); else finish(); return; }
        if (st.inputs.some(s => !s)) { fb.textContent = '还有空格没填哦 ✏️'; fb.className = 'fb warn'; const e = st.inputs.findIndex(s => !s); ins[e].focus(); return; }
        st.graded = syls.map((s, k) => P.grade(st.inputs[k], soft[k] ? Object.assign({}, s, { tone: 5 }) : s));
        const ok = st.graded.every(g => g === 'correct');
        results.push(ok); if (window.KXAttn) KXAttn.answer({ ok: ok, first: true, words: 0, q: syls.map(s => s.display).join(' '), k: '拼音' });
        sel = null;
        syls.forEach((s, k) => { ins[k].disabled = true; ins[k].classList.add(st.graded[k] === 'correct' ? 'good' : 'bad'); hints[k].textContent = st.graded[k] === 'correct' ? '✔' : s.display; hints[k].className = 'hint show'; drawTiles(k); });
        drawPicker();
        if (ok) { fb.textContent = `✔ ${['太棒了！', '答对啦！', '真厉害！', '完美！'][Math.floor(Math.random() * 4)]}  ${pyShow(v.py)}`; fb.className = 'fb good'; }
        else { fb.textContent = `✘ ${[...new Set(st.graded.filter(g => g !== 'correct').map(g => P.MSG[g]))].join('；')}　正确：${pyShow(v.py)}`; fb.className = 'fb bad'; }
        act.textContent = i + 1 < order.length ? '下一个 ▶' : '看结果 ▶';
        act.focus();
      });
      const row = mk('div', 'row'); row.style.justifyContent = 'center'; row.style.marginTop = '10px'; row.appendChild(act); card.appendChild(row);
      function drawTiles(k) {
        const box = tiles[k]; box.replaceChildren();
        const Ls = [...st.inputs[k]];
        if (!Ls.length) { box.appendChild(mk('span', 'tip-s', '先打字母')); return; }
        Ls.forEach((ch, j) => {
          const vowel = P.base(ch) !== null, marked = !!P.REV[ch];
          const on = sel && sel.k === k && sel.j === j;
          const b = mk('button', 'tile' + (vowel ? ' v' : '') + (marked ? ' m' : '') + (on ? ' sel' : ''), ch); b.type = 'button';
          b.title = vowel ? '点我，把声调标在这个字母上' : '声调只标在 a o e i u ü 上';
          if (!vowel || st.graded) b.disabled = true;
          b.onclick = () => { sel = on ? null : { k, j }; tiles.forEach((_, x) => drawTiles(x)); drawPicker(); };
          box.appendChild(b);
        });
      }
      function drawPicker() {
        const ch = sel ? [...st.inputs[sel.k]][sel.j] : null;
        const b = ch ? P.base(ch) : null;
        selNote.textContent = b ? `已选：第 ${sel.k + 1} 个字的「${b}」—— 选声调：` : '点上面蓝色的字母，再选声调';
        selNote.className = 'selnote' + (b ? ' ok' : '');
        toneBtns.forEach((bt, x) => { const t = [1, 2, 3, 4, 0][x]; bt.querySelector('.tc').textContent = t ? P.toned(b || 'a', t) : (b || 'a'); bt.disabled = !b || !!st.graded; });
      }
      function setTone(t) {
        if (!sel || st.graded) return;
        const k = sel.k;
        const Ls = [...st.inputs[k]].map(c => P.base(c) || c);
        if (!P.isVowel(Ls[sel.j])) return;
        if (t) Ls[sel.j] = P.toned(Ls[sel.j], t);
        st.inputs[k] = Ls.join(''); ins[k].value = st.inputs[k];
        drawTiles(k); drawPicker(); ins[k].focus();
      }
      syls.forEach((_, k) => drawTiles(k)); drawPicker();
      setTimeout(() => ins[0] && ins[0].focus(), 60);
    }
    function finish() {
      p.pinyinTries = (p.pinyinTries || 0) + 1; save();
      const right = results.filter(Boolean).length;
      card.replaceChildren(mk('h2', '', '这一轮的拼音'));
      const list = mk('div', 'pysum');
      order.forEach((v, k) => {
        const r = mk('div', 'q ' + (results[k] ? 'right' : 'wrong'));
        r.append(mk('b', 'zh', v.word + '  '), mk('span', 'pyl', pyShow(v.py) + ' '), sayBtn(v.word));
        r.appendChild(mk('div', 'verdict ' + (results[k] ? 'ok' : 'bad'), results[k] ? '✓ 写对了' : '✗ 这个没写对'));
        list.appendChild(r);
      });
      card.appendChild(list);
      if (right === order.length) {
        const pts = award(L, 'pinyin', { correct: right, total: order.length, tries: p.pinyinTries });
        celebrate(box, L, pts, p.pinyinTries === 1 ? '拼音第一次就全对！' : '拼音全对了！');
      } else {
        card.appendChild(mk('p', 'muted', `写对 ${right} / ${order.length} 个。看看上面的正确拼音，再写一遍。`));
        const again = btn('↻ 再写一遍', 'big', () => { round(); window.scrollTo(0, 0); }); card.appendChild(again);
      }
    }
    round();
  }

  /* ================= step 5: reading comprehension ================= */
  function stepComp(box, L) {
    const ASK = 6, THINK = 3;   // half of the questions ask for thinking (marked in the new stories)
    const p = prog(L.date);
    p.seen = p.seen || {};
    box.appendChild(bi('muted', `回答 ${ASK} 个问题。不认识的字，按一下就出拼音。全部答对才能得分；有一个不对，就会换一些新的问题再做一遍。`, `Answer ${ASK} questions. Tap a word you do not know to see its pinyin. You get the points when all are right. If one is wrong, you try again with some new questions.`));
    const rd = btn('📖 再看看故事', 'ghost small', () => toggleStory()); box.appendChild(rd);
    // the same story as in 认字 and 朗读: pinyin above the hard words, a click shows the picture and the English
    const pyb = pyToggle(box), tip = bi('muted small', '不认识的字，按一下就出拼音。有虚线的词，按一下还能看图片和英文意思。', 'Tap a word you do not know to see its pinyin. Words with dots under them also show a picture and the English meaning.'), story = storyArticle(L); story.style.margin = '12px 0'; box.append(' ', pyb, tip, story);
    tip.hidden = story.hidden = true;
    const toggleStory = () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); tip.hidden = story.hidden = !story.hidden; rd.textContent = story.hidden ? '📖 再看看故事' : '把故事收起来'; };
    const list = mk('div'); list.style.marginTop = '12px'; box.appendChild(list);
    const bar = mk('div', 'bar'); box.appendChild(bar);
    let lastSet = [];
    function pick() {
      // least-seen questions first, never exactly the same set twice in a row
      const idx = L.mcq.map((_, k) => k);
      const order = shuffle(idx).sort((a, b) => (p.seen[a] || 0) - (p.seen[b] || 0) || (lastSet.includes(a) - lastSet.includes(b)));
      const deep = order.filter(k => L.mcq[k].think).slice(0, THINK);
      const set = shuffle([...deep, ...order.filter(k => !deep.includes(k) && !L.mcq[k].think).slice(0, ASK - deep.length)]);
      set.forEach(k => { p.seen[k] = (p.seen[k] || 0) + 1; }); save();
      lastSet = set;
      return set;
    }
    function build() {
      list.replaceChildren(); bar.replaceChildren();
      const qs = pick().map(k => { const m = L.mcq[k]; return { m, opts: shuffle(m.options.map((o, j) => ({ o, right: j === m.answer }))), pick: null }; });
      const check = btn('检查答案', 'big', () => {
        p.compTries = (p.compTries || 0) + 1; save();
        let right = 0;
        qs.forEach(q => {
          const ok = q.pick.right; if (ok) right++; if (window.KXAttn) KXAttn.answer({ ok: ok, first: p.compTries === 1, words: Math.round(q.m.q.length / 2), q: q.m.q, k: '阅读理解' });
          q.group.locked = true;
          q.group.querySelectorAll('.opt').forEach((o, k) => { if (q.opts[k].right) o.classList.add('good'); else if (q.opts[k] === q.pick) o.classList.add('badpick'); });
          q.card.classList.add(ok ? 'right' : 'wrong');
          q.card.appendChild(mk('div', 'verdict ' + (ok ? 'ok' : 'bad'), ok ? `✓ 答对了！${q.m.explain}` : `✗ 正确答案是“${q.m.options[q.m.answer]}”。${q.m.explain}`));
        });
        bar.replaceChildren(mk('span', 'score', `答对 ${right} / ${qs.length} 题`));
        if (right === qs.length) {
          const pts = award(L, 'comp', { correct: right, total: qs.length, tries: p.compTries });
          celebrate(box, L, pts, '故事你全都读懂了！');
        } else {
          bar.appendChild(btn('↻ 换一些题再做', 'big', () => { build(); window.scrollTo(0, 0); }));
        }
      });
      check.disabled = true;
      qs.forEach((q, i) => {
        const card = mk('div', 'q');
        const h = mk('h3', 'zh'); h.append(mk('span', 'num', `${i + 1}.`), withPy(L, q.m.q));
        const sb = mk('button', 'say', '🔊'); sb.type = 'button'; sb.title = '听题目'; sb.setAttribute('aria-label', '听题目'); sb.onclick = () => say(q.m.q); h.appendChild(sb);
        card.appendChild(h);
        q.group = optionGroup(q.opts.map(o => o.o), o => { q.pick = q.opts.find(x => x.o === o); check.disabled = qs.some(x => !x.pick); }, q.m.q);
        q.group.classList.add('zh'); q.group.querySelectorAll('.ot').forEach((e, k) => e.replaceChildren(withPy(L, q.opts[k].o)));
        card.appendChild(q.group);
        q.card = card; list.appendChild(card);
      });
      bar.appendChild(check);
    }
    build();
  }

  /* ================= start ================= */
  $('#demo').hidden = KX.LIVE;
  $('#backBtn').onclick = () => { if (leaveOk()) renderHome(); };
  const want = new URLSearchParams(location.search).get('d');
  if (want && INDEX.some(x => x.date === want) && open(want)) openLesson(want); else renderHome();
  syncFromServer();
})();
