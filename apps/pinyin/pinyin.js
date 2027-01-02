'use strict';
/* 拼音练习 — web version (same rules as the Mac app). */

/* ================= 拼音核心 ================= */
const P = (() => {
  const TONED = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  const REV = {};
  for (const b in TONED) [...TONED[b]].forEach((c, k) => { REV[c] = [b, k + 1]; });
  const isVowel = c => c in TONED;
  const base = c => (isVowel(c) ? c : REV[c] ? REV[c][0] : null);
  const toned = (b, t) => (t >= 1 && t <= 4 && TONED[b] ? TONED[b][t - 1] : b);

  /** 标调规则:有 a 标 a,没 a 找 o e,i u 并列标在后 */
  function markIndex(L) {
    for (const v of ['a', 'e', 'o']) { const k = L.indexOf(v); if (k >= 0) return k; }
    for (let k = L.length - 1; k >= 0; k--) if ('iuü'.includes(L[k])) return k;
    return -1;
  }
  /** 孩子打字时:v → ü,只保留字母(数字不再用来标调) */
  function clean(raw) {
    let out = '';
    for (const ch of raw.normalize('NFC').toLowerCase()) {
      if (ch === 'v') out += 'ü';
      else if (/[a-z]/.test(ch) || isVowel(ch) || REV[ch]) out += ch;
    }
    return [...out].slice(0, 8).join('');
  }
  const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
  function syl(numbered) {
    let s = numbered.toLowerCase().replace(/v/g, 'ü'); let tone = 5;
    const d = s.slice(-1);
    if (/[0-5]/.test(d)) { tone = +d || 5; s = s.slice(0, -1); }
    const L = [...s]; const mi = markIndex(L);
    const disp = [...L]; if (tone <= 4 && mi >= 0) disp[mi] = toned(disp[mi], tone);
    const initial = INITIALS.find(i => s.startsWith(i)) || '';
    const fin = s.slice(initial.length);
    const tags = new Set(); if (initial) tags.add(initial); tags.add(fin === 'üe' ? 'ue' : fin);
    return { letters: s, tone, markIndex: mi, display: disp.join(''), initial, tags };
  }
  const MSG = { correct: '正确', empty: '还没填', wrongLetters: '字母拼错了', umlaut: 'j q x y 遇到 ü,要去掉两点哦',
    missing: '忘了标声调', wrongTone: '声调不对', wrongPos: '声调标错字母了', extra: '一个音节只标一个声调' };
  function grade(input, a) {
    const s = clean(input); if (!s) return 'empty';
    const L = []; const marks = [];
    for (const c of s) { if (REV[c]) { marks.push([L.length, REV[c][1]]); L.push(REV[c][0]); } else L.push(c); }
    const typed = L.join('');
    if (typed !== a.letters) {
      if ('jqxy'.includes(a.initial) && typed.replace(/ü/g, 'u') === a.letters) return 'umlaut';
      return 'wrongLetters';
    }
    if (a.tone === 5) {
      if (!marks.length) return 'correct';
      if (marks.length > 1) return 'extra';
      return marks[0][0] === a.markIndex ? 'correct' : 'wrongPos';
    }
    if (!marks.length) return 'missing';
    if (marks.length > 1) return 'extra';
    if (marks[0][1] !== a.tone) return 'wrongTone';
    if (marks[0][0] !== a.markIndex) return 'wrongPos';
    return 'correct';
  }
  return { TONED, REV, isVowel, base, toned, clean, syl, grade, MSG };
})();

const FOCUS = ['x', 's', 'sh', 'y', 'in', 'ing', 'ou', 'iu', 'ui', 'ue', 'j', 'z', 'zh', 'ian', 'uan', 'ong', 'iong', 'uang', 'iang', 'q', 'ch', 'c'];
// 每日生词:从 2026-12-24 起每天一个,学过的词会留在词库里,以后继续练到
const NEW = window.NEW_WORDS || [];
const newIdx = key => Math.round((Date.parse(key + 'T00:00:00Z') - Date.UTC(2026, 11, 24)) / 864e5);
const newOn = key => { const n = newIdx(key); return n >= 0 && NEW.length ? NEW[n % NEW.length] : null; };
const NEW_TODAY = newOn(KX.dayKey());
const BANK = [...window.WORDS, ...NEW.slice(0, Math.max(0, newIdx(KX.dayKey()) + 1))].map(([hanzi, py, picture, english]) => {
  const syls = py.split(' ').map(P.syl);
  const tags = new Set(); syls.forEach(s => s.tags.forEach(t => tags.add(t)));
  return { hanzi, chars: [...hanzi], syls, picture, english, tags, display: syls.map(s => s.display).join(' ') };
});
const BY = Object.fromEntries(BANK.map(w => [w.hanzi, w]));
// Parent settings (parent page → Apps & Settings)
const PSET = KX.appSettings('pinyin');
// 每轮题数:默认 20,孩子可以在主页选 25 或 30(只算今天);家长页可以改默认值
const COUNT_OPTIONS = [20, 25, 30];
const DEFAULT_COUNT = COUNT_OPTIONS.includes(Number(PSET.count)) ? Number(PSET.count) : 20;
let COUNT = DEFAULT_COUNT;

/* ================= 每天 20 / 25 / 30 题 ================= */
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function shuffled(arr, r) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function planDay(key, recent, wrong) {
  const r = Blocks.rng(hashStr(key));
  const all = shuffled(BANK, r);
  const chosen = []; const used = new Set();
  const add = w => { chosen.push(w); used.add(w.hanzi); };
  wrong.slice(0, 6).forEach(h => { if (BY[h] && !used.has(h)) add(BY[h]); });
  const fresh = all.filter(w => !recent.has(w.hanzi));
  const pool = fresh.length >= COUNT * 2 ? fresh : all;
  for (const tag of shuffled(FOCUS, r)) {
    if (chosen.length >= COUNT) break;
    if (chosen.some(w => w.tags.has(tag))) continue;
    const w = pool.find(x => !used.has(x.hanzi) && x.tags.has(tag)) || all.find(x => !used.has(x.hanzi) && x.tags.has(tag));
    if (w) add(w);
  }
  for (const w of pool) {
    if (chosen.length >= COUNT || chosen.filter(x => x.syls.length === 3).length >= Math.ceil(COUNT / 6)) break;
    if (w.syls.length === 3 && !used.has(w.hanzi)) add(w);
  }
  for (const w of pool) { if (chosen.length >= COUNT) break; if (!used.has(w.hanzi)) add(w); }
  for (const w of all) { if (chosen.length >= COUNT) break; if (!used.has(w.hanzi)) add(w); }
  return shuffled(chosen, r).map(w => w.hanzi);
}

/* ================= 存档(每个孩子分开) ================= */
const session = KX.requireApp('pinyin');
const SKEY = KX.key('pinyin-v1');
const S = Object.assign({ stars: 0, daySets: {}, wrongQueue: [], days: {} }, KX.ls.get(SKEY, {}));
const save = () => KX.ls.set(SKEY, S);
const today = () => KX.dayKey();
if (S.countPick && S.countPick.day === today() && COUNT_OPTIONS.includes(S.countPick.n)) COUNT = S.countPick.n;
function pickCount(n) { COUNT = n; S.countPick = { day: today(), n }; save(); renderHome(); }
function dateBack(n) { const d = new Date(); d.setDate(d.getDate() - n); return KX.dayKey(d); }
function todaySet() {
  const k = today(); let dirty = false;
  if (!(S.daySets[k] && S.daySets[k].length === COUNT && S.daySets[k].every(h => BY[h]))) {
    const recent = new Set(); [1, 2, 3].forEach(n => (S.daySets[dateBack(n)] || []).forEach(h => recent.add(h)));
    S.daySets[k] = planDay(k + ':' + (session ? session.kid.username : ''), recent, S.wrongQueue);
    dirty = true;
    const keep = new Set([...Array(14)].map((_, n) => dateBack(n)));
    for (const d in S.daySets) if (!keep.has(d)) delete S.daySets[d];
  }
  // 今日生词是第 1 题,昨天的生词是第 2 题(复习);总题数不变
  const must = [NEW_TODAY, newOn(dateBack(1))].filter(Boolean).map(w => w[0]);
  if (must.some((h, i) => S.daySets[k][i] !== h)) { S.daySets[k] = [...must, ...S.daySets[k].filter(h => !must.includes(h))].slice(0, COUNT); dirty = true; }
  if (dirty) save();
  return S.daySets[k].map(h => BY[h]);
}

/* ================= 小工具 ================= */
const $ = (s, el = document) => el.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
/* 词语发音:真人录音 (Audio-CMN),没有真人录音或录音不清楚的词用这台设备的普通话声音 (KXVoice.unclear) */
const WORDS_AT = 'https://tonyyu-kidsx.github.io/learning-hub-horrible1/pinyin/'; let wordEl = null, wordSeq = 0;
function say(w, slow) {
  KXVoice.stop(); const my = ++wordSeq, id = KXVoice.vid('zh', w.hanzi), e = wordEl = wordEl || new Audio(); let over = false;
  const old = () => { if (over || my !== wordSeq) return; over = true; clearTimeout(late); e.pause(); KXVoice.device(w.hanzi, { lang: 'zh-CN', rate: slow ? 0.5 : 0.9 }); };
  if (KXVoice.unclear(w.hanzi)) { e.onplaying = e.onerror = null; over = true; e.pause(); KXVoice.device(w.hanzi, { lang: 'zh-CN', rate: slow ? 0.5 : 0.9 }); return; }
  const late = setTimeout(old, 5000); e.onplaying = () => clearTimeout(late); e.onerror = old; e.src = `${WORDS_AT}${id.slice(0, 2)}/${id}.m4a`;
  e.preservesPitch = e.webkitPreservesPitch = true; e.defaultPlaybackRate = e.playbackRate = slow ? 0.65 : 1; const p = e.play(); if (p) p.catch(x => { if (x.name !== 'AbortError') old(); });
}
const hushWord = () => { wordSeq++; if (wordEl) wordEl.pause(); };
function show(id) { ['home', 'practice', 'result'].forEach(x => { $('#' + x).hidden = x !== id; }); window.scrollTo(0, 0); }
function toast(t) { const d = el('div', 'toast panel dark ts', t); document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }

/* ================= 主页 ================= */
function renderHome() {
  show('home');
  const k = session.kid;
  $('#hiName').textContent = `${k.chinese_name || k.display_name} 的拼音练习`;
  $('#homeStars').textContent = S.stars;
  const rounds = S.days[today()] || [];
  $('#homeRounds').textContent = rounds.length;
  $('#homeBest').textContent = rounds.length ? Math.max(...rounds.map(r => r.correct)) + '/' + COUNT : '–';
  renderNewWord();
  const tags = new Set(); todaySet().forEach(w => w.tags.forEach(t => tags.add(t)));
  $('#chips').innerHTML = '';
  FOCUS.forEach(t => $('#chips').appendChild(el('span', 'chip' + (tags.has(t) ? ' on' : ''), t)));
  const cp = $('#countPick'); cp.innerHTML = '';
  COUNT_OPTIONS.forEach(n => {
    const b = el('button', 'btn small' + (n === COUNT ? ' green' : ''), `${n} 题`); b.type = 'button';
    b.setAttribute('aria-pressed', String(n === COUNT)); b.onclick = () => pickCount(n); if (runNow()) { b.disabled = true; b.title = '先把这一轮做完'; } cp.appendChild(b);
  });
  const run = runNow(), ds = run && run.day !== today() ? '上次没做完的,' : '';
  $('#startBtn').textContent = run ? (run.n >= run.words.length ? ((f => f ? `▶ ${ds}接着改错(还有 ${f} 个词)` : '▶ 看成绩 ★')(run.fix ? run.fix.length : run.results.filter(x => !x).length)) : `▶ ${ds}接着做(第 ${run.n + 1} / ${run.words.length} 题)`) : rounds.length ? '▶ 再练一次(还能得积分!)' : `▶ 开始今天的 ${COUNT} 题`;
  const wk = $('#week'); wk.innerHTML = '';
  for (let n = 6; n >= 0; n--) {
    const d = new Date(); d.setDate(d.getDate() - n);
    const rs = S.days[KX.dayKey(d)] || [];
    const pts = rs.reduce((s, r) => s + r.correct, 0);
    const c = el('div', 'day panel ' + (n === 0 ? 'planks' : 'dark'));
    c.appendChild(el('div', 'dn', n === 0 ? '今天' : '日一二三四五六'[d.getDay()]));
    const im = el('div'); im.innerHTML = Blocks.starImg(30, rs.length ? 'gold' : 'empty'); c.appendChild(im);
    c.appendChild(el('div', 'dp', rs.length ? String(pts) : '–'));
    wk.appendChild(c);
  }
}

function renderNewWord() {
  const box = $('#newWord'); box.hidden = !NEW_TODAY; if (!NEW_TODAY) return;
  const w = BY[NEW_TODAY[0]], rb = $('#nwRuby'); rb.innerHTML = '';
  w.chars.forEach((ch, i) => { const c = el('span', 'nw-c'); c.append(el('span', 'nw-py', w.syls[i].display), el('span', 'nw-hz', ch)); rb.append(c); });
  $('#nwPic').textContent = w.picture; $('#nwEn').textContent = w.english;
  const s = $('#nwSen'); s.innerHTML = '';
  NEW_TODAY[4].split(w.hanzi).forEach((t, i) => { if (i) s.append(el('b', '', w.hanzi)); s.append(t); });
  $('#nwSay').onclick = () => say(w);
  $('#nwSaySen').onclick = () => { hushWord(); KXVoice.speak(NEW_TODAY[4], { lang: 'zh-CN', rate: 0.85 }); };
}

/* ================= 练习 ================= */
let st = null;           // 当前一轮
let sel = null;          // 选中的字母 {syl, idx}
let gems = 0;

/* The round so far is a draft: saved after every answer and while typing, on this computer and on the server, so leaving,
 * an update, another computer or the next day never loses it. It keeps its own words, and is over only after 看成绩. */
let runT = 0, runReady = null;
const pushRun = () => { clearTimeout(runT); runT = 0; if (KX.quizProgressSave) KX.quizProgressSave('pinyin', 'run', S.run || { day: today(), none: true, at: S.runAt || Date.now() }).catch(() => {}); };
function keepRun(done, typing) {
  S.runAt = Date.now();
  S.run = done ? null : { id: st.id, day: st.day, n: st.results.length, results: st.results, answers: st.answers, words: st.words.map(w => w.hanzi), fix: st.fix || st.fixNext || null, typing: st.grades ? [] : st.inputs.slice(), at: S.runAt };
  save(); clearTimeout(runT);
  if (typing) runT = setTimeout(pushRun, 1200); else pushRun();
}
const runNow = () => { const r = S.run; return r && r.words && r.words.length && r.words.every(h => BY[h]) && (r.n > 0 || (r.typing || []).some(Boolean)) ? r : null; };
/** The draft on the server, when it is newer than the one here (another computer / the other app). */
function syncRun() {
  if (!KX.quizProgress) return Promise.resolve();
  return KX.quizProgress('pinyin', 'run').then(d => {
    const mine = Math.max(S.runAt || 0, (S.run && S.run.at) || 0), theirs = (d && d.at) || 0;
    if (theirs > mine) { S.run = d.none ? null : d; S.runAt = theirs; save(); if (!$('#home').hidden) renderHome(); }
    else if (mine > theirs) pushRun();      // the last answers did not reach the server (offline, or closed at once)
  }).catch(() => {});
}
async function startRound() {
  const b = $('#startBtn');
  if (b.disabled) return;
  if (runReady) { b.disabled = true; await Promise.race([runReady, new Promise(ok => setTimeout(ok, 4000))]); b.disabled = false; }   // a draft from another computer first
  const r = runNow(), words = r ? r.words.map(h => BY[h]) : todaySet();
  st = { id: (r && (r.id || 'r' + r.at)) || 'r' + Date.now(), day: r ? r.day : today(), words, i: r ? r.n : 0, inputs: [], grades: null, results: r ? r.results.slice() : [], answers: r ? r.answers.slice() : [] };
  gems = 0; $('#gemN').textContent = '0';
  if (st.i >= words.length) {      // every question was answered: the wrong words first, then the score
    st.fix = r && r.fix ? r.fix.slice() : wrongAt(); if (!st.fix.length) return finish();
  }
  show('practice');
  loadQuestion(r && r.typing);
}

function loadQuestion(typed) {
  const w = st.w = st.words[st.fix ? st.fix[0] : st.i];
  st.inputs = w.syls.map(() => ''); st.grades = null; sel = null;
  $('#qNo').textContent = st.fix ? `改错 · 还有 ${st.fix.length} 个词` : `第 ${st.i + 1} / ${st.words.length} 题` + (NEW_TODAY && w.hanzi === NEW_TODAY[0] ? ' · 🌟 今日生词' : '');
  $('#xp').style.width = `${st.fix ? 100 - st.fix.length / wrongAt().length * 100 : st.i / st.words.length * 100}%`;
  $('#starN').textContent = st.results.filter(Boolean).length;
  $('#pic').textContent = w.picture;
  $('#en').textContent = w.english;
  const cols = $('#cols'); cols.innerHTML = '';
  w.chars.forEach((ch, i) => {
    const c = el('div', 'col');
    c.appendChild(el('div', 'hz panel paper', ch));
    const inp = el('input', 'slot py'); inp.id = 'in' + i;
    inp.setAttribute('aria-label', `第 ${i + 1} 个字的拼音`); inp.autocomplete = 'off'; inp.spellcheck = false; inp.autocapitalize = 'off';
    inp.addEventListener('input', () => onType(i));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitFrom(i); } });
    c.appendChild(inp);
    c.appendChild(el('div', 'tiles')).id = 'tiles' + i;
    c.appendChild(el('div', 'hint')).id = 'hint' + i;
    cols.appendChild(c);
    renderTiles(i);
  });
  setFeedback(st.fix ? '改错:这个词刚才没写对,再写一次。全部改对就能拿到积分!' : '1. 打拼音字母(v = ü)   2. 点蓝色的字母   3. 选 1–4 声   4. 回车检查', 'tip');
  $('#tags').textContent = '';
  if (typed && typed.length === w.syls.length) typed.forEach((t, i) => { if (t) { st.inputs[i] = t; $('#in' + i).value = t; renderTiles(i); } });     // what was typed before leaving
  renderPicker(); renderAction();
  setTimeout(() => $('#in0') && $('#in0').focus(), 60);
}

function onType(i) {
  if (st.grades) return;
  const inp = $('#in' + i); const t = P.clean(inp.value);
  if (t !== inp.value) inp.value = t;
  st.inputs[i] = t; keepRun(false, true);
  if (sel && sel.syl === i && sel.idx >= [...t].length) sel = null;
  renderTiles(i); renderPicker();
  if (/还有空格/.test($('#fb').textContent)) setFeedback('', 'tip');
}

function renderTiles(i) {
  const box = $('#tiles' + i); box.innerHTML = '';
  const L = [...st.inputs[i]];
  if (!L.length) { box.appendChild(el('span', 'tip-s', '先打字母')); return; }
  L.forEach((ch, j) => {
    const vowel = P.base(ch) !== null, marked = !!P.REV[ch];
    const on = sel && sel.syl === i && sel.idx === j;
    const b = el('button', 'tile' + (vowel ? ' v' : '') + (marked ? ' m' : '') + (on ? ' sel' : ''), ch);
    b.type = 'button';
    b.title = vowel ? '点我,把声调标在这个字母上' : '声调只标在 a o e i u ü 上';
    if (!vowel || st.grades) b.disabled = true;
    b.onclick = () => { sel = on ? null : { syl: i, idx: j }; renderTiles(i); st.inputs.forEach((_, k) => k !== i && renderTiles(k)); renderPicker(); };
    box.appendChild(b);
  });
}

function renderPicker() {
  const ch = sel ? [...st.inputs[sel.syl]][sel.idx] : null;
  const b = ch ? P.base(ch) : null;
  const shown = b || 'a';
  $('#selNote').textContent = b ? `已选:第 ${sel.syl + 1} 个字的「${b}」` : '先点上面蓝色的字母';
  $('#selNote').className = b ? 'sel-ok' : 'sel-no';
  document.querySelectorAll('#tones button').forEach(btn => {
    const t = +btn.dataset.t;
    btn.querySelector('.tc').textContent = t ? P.toned(shown, t) : shown;
    btn.disabled = !b || !!st.grades;
  });
}

function setTone(t) {
  if (!sel || st.grades) return;
  const i = sel.syl;
  const L = [...st.inputs[i]].map(c => P.base(c) || c);
  if (!P.isVowel(L[sel.idx])) return;
  if (t) L[sel.idx] = P.toned(L[sel.idx], t);
  st.inputs[i] = L.join(''); $('#in' + i).value = st.inputs[i]; keepRun(false, true);
  Blocks.sound('tink');
  renderTiles(i); renderPicker();
  $('#in' + i).focus();
}

function setFeedback(text, kind) { const f = $('#fb'); f.textContent = text; f.className = 'fb ts ' + kind; }

function submitFrom(i) {
  if (st.grades) { next(); return; }
  const empty = st.inputs.findIndex(s => !s);
  if (empty >= 0 && st.inputs[i]) { $('#in' + empty).focus(); return; }
  check();
}

/** The words of this round that were wrong at the first try. */
const wrongAt = () => st.words.map((_, k) => k).filter(k => !st.results[k]);
function check() {
  if (st.grades) return;
  if (st.inputs.some(s => !s)) { setFeedback('还有空格没填哦 ✏️', 'warn'); Blocks.sound('bad'); return; }
  const w = st.w;
  st.grades = w.syls.map((s, k) => P.grade(st.inputs[k], s));
  const ok = st.grades.every(g => g === 'correct'); if (window.KXAttn) KXAttn.answer({ ok, first: !st.fix, q: w.hanzi });
  if (st.fix) { const k = st.fix.shift(); if (!ok) st.fix.push(k); }      // a word that is still wrong comes back at the end
  else { st.results.push(ok); st.answers.push(st.inputs.join(' ')); if (st.results.length >= st.words.length) { const f = wrongAt(); if (f.length) st.fixNext = f; } }
  keepRun();
  sel = null;
  w.syls.forEach((s, k) => {
    const inp = $('#in' + k); inp.disabled = true; inp.classList.add(st.grades[k] === 'correct' ? 'good' : 'bad');
    const h = $('#hint' + k);
    h.textContent = st.grades[k] === 'correct' ? '✔' : s.display; h.className = 'hint ts show';
    renderTiles(k);
  });
  renderPicker();
  if (ok) {
    setFeedback(`✔ ${['太棒了!', '答对啦!', '厉害!', '完美!', '满分操作!', '继续冲!'][Math.floor(Math.random() * 6)]}  ${w.display}`, 'good');
    Blocks.sound('ok'); reward();
  } else {
    const why = [...new Set(st.grades.filter(g => g !== 'correct').map(g => P.MSG[g]))].join(';');
    setFeedback(`✘ ${why}  正确答案:${w.display}`, 'bad'); Blocks.sound('bad');
  }
  $('#starN').textContent = st.results.filter(Boolean).length;
  $('#xp').style.width = `${st.fix ? 100 - st.fix.length / wrongAt().length * 100 : (st.i + 1) / st.words.length * 100}%`;
  $('#tags').textContent = '练习点:' + FOCUS.filter(t => w.tags.has(t)).join(' · ');
  renderAction();
  $('#actBtn').focus();
}

function next() {
  if (!st.grades) return;
  if (st.fix) { if (st.fix.length) loadQuestion(); else finish(); }
  else if (st.i + 1 < st.words.length) { st.i++; loadQuestion(); }
  else if (st.fixNext) { st.fix = st.fixNext; keepRun(); loadQuestion(); toast(`先把 ${st.fix.length} 个词改对,再看成绩!`); }
  else finish();
}

function renderAction() {
  const b = $('#actBtn');
  if (st.grades) { b.className = 'btn blue big'; b.textContent = (st.fix ? st.fix.length : st.i + 1 < st.words.length) ? '下一题 ▶' : !st.fix && st.fixNext ? `改错(${st.fixNext.length} 个词)▶` : '看成绩 ★'; }
  else { b.className = 'btn green big'; b.textContent = '✔ 检查'; }
}

/* ================= 答对奖励:宝箱开出 10 颗宝石,飞到右下角 ================= */
const GEMS = 10, FLY = 0.42, DUR = 2.0;
const flyStart = i => 1.0 + i * 0.05;
const landAt = i => flyStart(i) + FLY;
function reward() {
  const cv = $('#fx'); const g = cv.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
  const card = $('#card').getBoundingClientRect(), tgt = $('#gemIcon').getBoundingClientRect();
  const C = { x: card.left + card.width / 2, y: card.top + card.height * 0.45 };
  const T = { x: tgt.left + tgt.width / 2, y: tgt.top + tgt.height / 2 };
  const t0 = performance.now();
  const landed = new Set();
  Blocks.sound('pop');
  const backOut = x => { x = Math.min(Math.max(x, 0), 1) - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; };
  const R = (i, s) => { const r = Blocks.rng(i * 2654435761 + s); return r(); };
  const burst = (i, tau) => {
    const a = -Math.PI / 2 + (i / (GEMS - 1) - 0.5) * 2.4 + (R(i, 3) - 0.5) * 0.3, sp = 330 + R(i, 5) * 120;
    return { x: C.x + Math.cos(a) * sp * tau, y: C.y - 30 + Math.sin(a) * sp * tau + 620 * tau * tau };
  };
  const px = (x, y, s, c) => { g.fillStyle = c; g.fillRect(x, y, s + .4, s + .4); };
  function chest(t) {
    if (t > 1.7) return;
    g.save(); if (t > 1.25) g.globalAlpha = Math.max(0, 1 - (t - 1.25) / .45);
    const s = backOut(t / .28), p = 8 * s, w = 14 * p, bh = 8 * p, lh = 4 * p, ox = C.x - w / 2, by = C.y - bh / 2 + lh / 2;
    if (t > .4) { g.save(); g.globalAlpha *= .55 * Math.min((t - .4) / .2, 1); g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(C.x, by - 45, 90, 65, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = '#000'; g.fillRect(ox - 3, by - 3, w + 6, bh + 6);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 14; x++) px(ox + x * p, by + y * p, p, (x === 0 || x === 13 || y === 7) ? '#5a3a14' : ((x + y) % 5 === 0 ? '#8a5a26' : '#a06c30'));
    const open = t > .3 ? Math.min((t - .3) / .15, 1) : 0, shake = t > .15 && t < .3 ? Math.sin(t * 90) * 3 : 0;
    g.save(); g.translate(ox, by); g.rotate((-40 * open + shake) * Math.PI / 180); g.translate(0, -lh);
    g.fillStyle = '#000'; g.fillRect(-3, -3, w + 6, lh + 6);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 14; x++) px(x * p, y * p, p, (x === 0 || x === 13 || y === 0) ? '#5a3a14' : '#b57a38');
    px(6 * p, 2 * p, 2 * p, '#c9c9c9'); px(6 * p, 3 * p, 2 * p, '#7a7a7a');
    g.restore(); g.restore();
  }
  function frame(now) {
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (t >= DUR) return;
    chest(t);
    for (let i = 0; i < GEMS; i++) {
      const s0 = .45 + i * .025; if (t < s0) continue;
      if (t >= landAt(i)) {
        if (!landed.has(i)) { landed.add(i); gems++; $('#gemN').textContent = gems; const ic = $('#gemIcon'); ic.classList.remove('bump'); void ic.offsetWidth; ic.classList.add('bump'); if (i % 2 === 0) Blocks.sound('tink'); }
        continue;
      }
      let pos, p = 5;
      if (t < flyStart(i)) pos = burst(i, t - s0);
      else {
        const from = burst(i, flyStart(i) - s0), k = (t - flyStart(i)) / FLY, e = k * k, u = 1 - e;
        const ctrl = { x: (from.x + T.x) / 2, y: Math.min(from.y, T.y) - 160 };
        pos = { x: u * u * from.x + 2 * u * e * ctrl.x + e * e * T.x, y: u * u * from.y + 2 * u * e * ctrl.y + e * e * T.y };
        p = 5 - 2 * e;
      }
      Blocks.drawSprite(g, Blocks.GEM, Blocks.GEM_PAL[i % 5], pos.x - 4 * p, pos.y - 3.5 * p, p);
    }
    if (t > .5 && t < 1.5) {
      const k = (t - .5); g.save(); g.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3;
      g.font = '800 30px ui-monospace, Menlo, monospace'; g.fillStyle = '#0b3b44'; g.fillText('+10 💎', C.x + 103, C.y - 20 - 40 * k + 3);
      g.fillStyle = '#7ff5ff'; g.fillText('+10 💎', C.x + 100, C.y - 20 - 40 * k); g.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ================= 成绩 ================= */
async function finish() {
  const correct = st.results.filter(Boolean).length, total = st.words.length;
  const percent = Math.round(correct / total * 100);
  const doubled = percent >= 95;
  const stars = doubled ? correct * 2 : correct;
  const wrong = st.words.map((w, k) => ({ w, typed: st.answers[k] })).filter((_, k) => !st.results[k]);
  // 存档
  S.stars += stars;
  (S.days[today()] = S.days[today()] || []).push({ correct, total, at: Date.now() });
  const q = S.wrongQueue.filter(h => !st.words.some((w, k) => w.hanzi === h && st.results[k]));
  wrong.forEach(x => { if (!q.includes(x.w.hanzi)) q.push(x.w.hanzi); });
  S.wrongQueue = q.slice(-20);
  save(); keepRun(true);

  show('result');
  $('#rTitle').textContent = percent === 100 ? '全部答对!太厉害了!' : percent >= 95 ? '超级棒!星星翻倍!' : percent >= 80 ? '很不错!继续加油!' : percent >= 60 ? '完成啦!再练练会更好' : '完成啦!明天会更好!';
  $('#rCorrect').textContent = `做对 ${correct} / ${total} 题`;
  $('#rXp').style.width = percent + '%';
  $('#rGems').textContent = `这次收集了 ${correct * GEMS} 颗宝石`;
  $('#rDouble').textContent = doubled ? '达到 95%,星星翻倍!' : '达到 95% 星星就能翻倍哦';
  $('#rPoints').textContent = `+${correct}`;
  const up = $('#rUpload'); up.textContent = '正在上传积分… Saving points…';
  KX.submit('pinyin', { once: st.id, points: correct, correct, total, detail: { percent, wrong: wrong.map(x => x.w.hanzi), ...(wrong.length ? { fixed: true } : {}) } })
    .then(ok => { up.textContent = ok ? '✔ 积分已记录,爸爸妈妈能看到啦 · Points saved' : '离线中,联网后会自动上传 · Will upload when online'; });

  const wl = $('#wrongList'); wl.innerHTML = '';
  $('#wrongBox').hidden = !wrong.length;
  wrong.forEach(({ w, typed }) => {
    const r = el('div', 'wr panel paper');
    r.appendChild(el('span', 'wr-pic', w.picture));
    r.appendChild(el('span', 'wr-hz', w.hanzi));
    const m = el('div', 'wr-mid');
    m.appendChild(el('div', 'wr-py', `${w.display} · ${w.english}`));
    m.appendChild(el('div', 'wr-you', `你写:${typed}`));
    r.appendChild(m);
    if (PSET.sound) { const b = el('button', 'btn gold small', '🔊'); b.type = 'button'; b.onclick = () => say(w); r.appendChild(b); }
    wl.appendChild(r);
  });

  // 动画:百分比 → 星星一颗颗出现 → 翻倍
  const sp = $('#rPct'); const grid = $('#stars'); grid.innerHTML = ''; $('#rStarN').textContent = '+0';
  $('#doubleBanner').hidden = true;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (let k = 1; k <= 20; k++) { sp.textContent = Math.round(percent * k / 20) + '%'; await sleep(35); }
  sp.style.color = percent >= 95 ? '#ffd83d' : percent >= 80 ? '#86d35a' : percent >= 60 ? '#7aa6e8' : '#e77272';
  await sleep(300);
  let n = 0;
  const addStar = kind => { const s = el('span', 'pop'); s.innerHTML = Blocks.starImg(32, kind); grid.appendChild(s); n++; $('#rStarN').textContent = '+' + n; };
  for (let k = 0; k < correct; k++) { await sleep(110); addStar('gold'); if (k % 2 === 0) Blocks.sound('pop'); }
  if (doubled && correct) {
    await sleep(500); Blocks.sound('win'); $('#doubleBanner').hidden = false;
    await sleep(600);
    for (let k = 0; k < correct; k++) { await sleep(70); addStar('diamond'); if (k % 3 === 0) Blocks.sound('tink'); }
  }
  $('#rTotal').textContent = `现在一共有 ${S.stars} 颗星星 🏆`;
}

/* ================= 绑定 ================= */
if (session) {
  $('#demo').hidden = KX.LIVE;
  // shared top bar: confirm before leaving in the middle of a round
  if (window.KXNav) KXNav.guard = () => true;     // a round in progress is saved: coming back carries on
  runReady = syncRun();
  addEventListener('pagehide', () => { if (runT) pushRun(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (runT) pushRun(); } else if ($('#practice').hidden) runReady = syncRun(); });
  $('#startBtn').onclick = startRound;
  $('#quitBtn').onclick = () => { if (runT) pushRun(); renderHome(); toast('✔ 已保存,下次接着做'); };
  if (!PSET.picture) document.querySelector('.piccol').hidden = true;
  if (!PSET.sound) document.querySelector('.speak').hidden = true;
  $('#sayBtn').onclick = () => say(st.w);
  $('#slowBtn').onclick = () => say(st.w, true);
  $('#actBtn').onclick = () => (st.grades ? next() : check());
  document.querySelectorAll('#tones button').forEach(b => { b.onclick = () => setTone(+b.dataset.t); });
  $('#againBtn').onclick = startRound;
  $('#homeBtn').onclick = renderHome;
  $('#gemIconImg').innerHTML = Blocks.gemImg(40);
  $('#rGemImg').innerHTML = Blocks.gemImg(30);
  $('#rStarImg').innerHTML = Blocks.starImg(34);
  $('#rDoubleImg1').innerHTML = $('#rDoubleImg2').innerHTML = Blocks.starImg(40, 'diamond');
  $('#homeStarImg').innerHTML = Blocks.starImg(40);
  $('#ruleStar').innerHTML = Blocks.starImg(24);
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && st && st.grades && !$('#practice').hidden && document.activeElement !== $('#actBtn')) { e.preventDefault(); next(); }
  });
  renderHome();
}
