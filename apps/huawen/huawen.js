'use strict';
/* 雅格每日华文: a text of 3 paragraphs at Singapore Secondary 2 to 3 level. Everything has to be finished for the 15 points.
 *  生字 (characters of earlier days that he cannot write yet) → 朗读 → 理解 → 认字 → 词义 → 写字 → 写词 → 默写 → 再考 (whatever needed help today)
 * Grown from apps/cnwrite (ink.js and shape.js are shared): a character written alone at the first lesson and again on a later day counts as known.
 * Checking happens on the device. Reading aloud: the Mac compares the sound with the text; nothing is saved or sent. */
(function () {
  const APP = 'huawen', session = KX.requireApp(APP); if (!session) return; if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }
  if (!KX.LIVE) document.getElementById('demo').hidden = false;
  const L = window.HW.map(x => ({ ...x, s: x.u.map(p => [p.map(y => y[0]).join(''), p.map(y => y[1]).join(' ')]), one: x.u.flat() })), root = document.getElementById('root'), KEY = KX.key('huawen-v1'), HAN = /[\u4e00-\u9fff]/, han = t => t.match(/[\u4e00-\u9fff]/g) || [], GAP = [1, 1, 3, 7], DONE = 3, DUE = 8;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, btn = (x, c, f) => { const b = mk('button', 'b ' + (c || ''), x); b.type = 'button'; b.onclick = f; return b; }, sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, wait = ms => new Promise(r => setTimeout(r, ms));
  const bi = (c, zh, en) => { const p = mk('p', c, zh), e = mk('span', 'en', en); e.lang = 'en'; p.append(e); return p; }, plus = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  /* ---------- what he knows ---------- */
  const blank = () => ({ i: 0, c: {}, hist: [], run: null, at: 0 }); let S = Object.assign(blank(), KX.ls.get(KEY, {}) || {});
  const keep = () => { S.at = Date.now(); KX.ls.set(KEY, S); return Promise.resolve(KX.quizProgressSave(APP, 'state', S)).catch(() => 0); };
  const knows = () => Object.values(S.c).filter(x => x.b >= 2).length, weak = () => Object.keys(S.c).filter(k => S.c[k].b < DONE), due = d => weak().filter(k => S.c[k].due <= d).sort((a, b) => S.c[a].b - S.c[b].b || (S.c[a].due < S.c[b].due ? -1 : 1));
  const today = () => KX.dayKey(), doneToday = () => S.hist.some(h => h.d === today());
  /** A character of any lesson, asked inside a sentence: the other characters are shown, this one only as pinyin. */
  function cue(ch, les) { const all = [les, ...L.filter(x => x !== les)]; for (const x of all) for (const [t, p] of [...x.one, ...x.ss]) { if (!t.includes(ch)) continue; const y = p.split(' '); let k = 0; const f = mk('p', 'cue'); let first = ''; for (const c of t) { const q = HAN.test(c) ? y[k++] : ''; if (c === ch) { if (!first) first = q; f.append(mk('b', '', q)); } else f.append(c); } return { el: f, py: first }; } return { el: mk('p', 'cue'), py: '' }; }
  /* ---------- home ---------- */
  const head = (t, back) => { const h = mk('header', 'top'); h.append(mk('h1', '', t)); if (back) h.append(btn('先停一下', 'quiet', back)); return h; };
  const STEP = { old: ['生字', 'Old'], read: ['朗读', 'Read'], comp: ['理解', 'Questions'], know: ['认字', 'Sounds'], mean: ['词义', 'Meaning'], chars: ['写字', 'Write'], words: ['写词', 'Words'], sent: ['默写', 'Dictation'], again: ['再考', 'Check'] };
  function begin() {
    if (S.run && S.run.d === today()) return S.run; const old = due(today()).slice(0, DUE), many = weak().length > 14, les = S.i % L.length;
    return S.run = { d: today(), les, n: many ? 3 : 5, old, st: 0, k: 0, steps: [...(old.length ? ['old'] : []), 'read', 'comp', 'know', 'mean', 'chars', 'words', 'sent', 'again'], ok: {}, help: {}, bad: [], q: [0, 0], ms: 0, read: [] };
  }
  function home() {
    root.textContent = ''; root.className = ''; const r = S.run && S.run.d === today() ? S.run : null, fin = doneToday(), les = L[r ? r.les : (fin ? S.i - 1 : S.i) % L.length], w = weak(), p = mk('section', 'page'); root.append(head('每日华文'));
    p.append(mk('p', 'emo', les.e), mk('h2', '', les.t));
    if (fin) p.append(bi('lead', '今天的全部做完了，做得好！明天有新的短文。', 'All done for today. Well done! A new text comes tomorrow.'));
    else { p.append(bi('lead', `朗读 ${les.s.length} 段短文，回答问题，再学会里面的字和词。大约 20 到 25 分钟。`, `Read ${les.s.length} paragraphs aloud, answer the questions, then learn the characters and words. About 20 to 25 minutes.`), bi('rule', '全部做完才有 15 分。中途停下来，会记住你做到哪里。', '15 points, only when every part is finished. If you stop, your place is kept.'), btn(r ? '继续做' : '开始', 'go', () => { begin(); keep(); play(); }));
      if (!matchMedia('(pointer: coarse)').matches) p.append(bi('tip', '写字用平板或手机最好：在那里打开 J&J，接着做就可以。用鼠标也能写。', 'Writing is best on a tablet or phone: open J&J there and go on. The mouse works too.')); }
    root.append(p); const b = mk('section', 'book'); b.append(mk('h3', '', `会写的字：${knows()} 个`)); if (w.length) { b.append(mk('p', 'sub', '还要再考的字')); const g = mk('div', 'zi'); w.slice(0, 24).forEach(k => g.append(mk('span', '', k))); b.append(g); } else b.append(mk('p', 'sub', Object.keys(S.c).length ? '没有生疏的字了。' : '写过的字会收在这里。')); root.append(b);
  }
  /* ---------- one training ---------- */
  let token = 0, box = null, tick = 0;
  async function play() {
    const R = S.run, my = ++token, les = L[R.les], live = () => my === token; let last = Date.now(); clearInterval(tick); tick = setInterval(() => { const n = Date.now(); if (!document.hidden && n - last < 5000) R.ms += n - last; last = n; }, 1000);
    const stop = () => { token++; clearInterval(tick); if (box) box.off(); hush(); keep(); home(); };
    root.textContent = ''; root.className = 'run'; root.append(head(les.t, stop)); const bar = mk('ol', 'bar'), st = mk('section', 'stage'); R.steps.forEach(s => { const i = mk('li', '', STEP[s][0]); i.title = STEP[s][1]; bar.append(i); }); root.append(bar, st);
    while (live() && R.st < R.steps.length) { [...bar.children].forEach((e, i) => { e.className = i < R.st ? 'ok' : i === R.st ? 'on' : ''; if (i === R.st) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); }); if (bar.children[R.st].scrollIntoView) bar.scrollLeft = bar.children[R.st].offsetLeft - 60;
      await RUN[R.steps[R.st]](st, R, les, live); if (!live()) return; R.st++; R.k = 0; keep(); }
    if (live()) { clearInterval(tick); finish(R, les); }
  }
  const press = (st, text, c) => new Promise(r => { const b = btn(text, c || 'go', () => { b.disabled = true; r(); }); st.append(b); }), title = (st, zh, en) => { st.textContent = ''; st.append(bi('ask', zh, en)); setTimeout(up, 30); }, up = () => { const b = root.querySelector('.bar'); if (b) b.scrollIntoView({ block: 'start' }); };   // after the step is on the page, or there is nothing to scroll
  const SAYM = { back: ['方向反了，从另一头写起。', 'Start from the other end.'], order: ['笔顺不对，先写另一笔。', 'Another stroke comes first.'], no: ['这一笔不太像，再写一次。', 'Not quite. Try this stroke again.'] };
  /** One character. how: 'trace' (shown in grey) or 'mem' (from memory). → true when he wrote it without help */
  async function write(host, ch, how, live) {
    let d = null; while (!d) { try { d = await INK.load(ch); } catch (e) { if (!live()) return false; host.textContent = ''; host.append(bi('say', '网络断了，字还没有来。', 'No connection. Please try again.')); await press(host, '再试一次'); } } if (!live()) return false; host.textContent = '';
    const say = bi('say', how === 'trace' ? '看一看笔顺，再照着写。' : '自己写，不看提示。', how === 'trace' ? 'Watch the strokes, then write over them.' : 'Write it yourself, without help.'), tell = (a, b) => { say.firstChild.nodeValue = a; say.lastChild.textContent = b; };
    if (how === 'mem') return own(host, ch, d, say, tell, live);
    box = INK.box(ch, d, { trace: how === 'trace', onMiss: (k, n) => tell(...(n >= 3 ? ['看，这一笔这样写。', 'Look, it goes like this.'] : SAYM[k])), onHint: () => tell('看，这一笔这样写。等一下再考你一次。', 'It goes like this. We will try it again soon.'), onStroke: (i, n) => tell(i === n ? '写好了！' : `第 ${i + 1} 笔，一共 ${n} 笔。`, i === n ? 'Done!' : `Stroke ${i + 1} of ${n}.`) });
    const b = box, t = mk('div', 'tools'); t.append(btn(how === 'trace' ? '再看笔顺' : '提示', 'quiet', () => how === 'trace' ? b.demo() : b.hint()), btn('重写', 'quiet', () => b.again())); host.append(b.el, say, t); window.__cnbox = { b, ch, d, how }; setTimeout(() => { const u = t.isConnected ? t.getBoundingClientRect().bottom - innerHeight + 8 : 0; if (u > 0) scrollBy(0, u); }, 60); if (how === 'trace') b.demo(); const r = await b.done; return !r.help;
  }
  /** From memory he writes in his own way; only the whole shape counts. */
  async function own(host, ch, d, say, tell, live) {
    const t = mk('div', 'tools'), fin = btn('写好了', 'go', () => b.look()), undo = btn('擦一笔', 'quiet', () => b.back()); fin.disabled = undo.disabled = true; say.setAttribute('role', 'status'); tell('用你自己的写法写，写完按“写好了”。', 'Write it your own way, then press the green button.');
    const b = box = INK.free(ch, d, { onInk: n => { fin.disabled = undo.disabled = !n; if (n) say.classList.remove('bad'); }, onHint: () => { say.classList.remove('bad'); tell('看一看，这个字是这样的。等一下自己再写。', 'Look, this is the character. Then write it again by yourself.'); },
      onLook: (r, n) => { fin.disabled = undo.disabled = true; say.classList.toggle('bad', !r.ok); if (r.ok) tell(`写对了！像 ${r.pct}%。`, `Right! ${r.pct}% alike.`); else tell(r.pct >= 55 && r.like ? `写得不太对，更像“${r.like}”字。再写一次。` : `写得不太对，只像 ${Math.min(r.pct, 54)}%。再写一次。`, 'Not quite right. Please write it again.'); } });
    t.append(btn('提示', 'quiet', () => b.hint()), undo, btn('重写', 'quiet', () => b.again())); host.append(b.el, say, fin, t); window.__cnbox = { b, ch, d, how: 'mem' }; setTimeout(() => { const u = t.isConnected ? t.getBoundingClientRect().bottom - innerHeight + 8 : 0; if (u > 0) scrollBy(0, u); }, 60);
    const r = await b.done; return !r.help;
  }
  const note = (R, ch, ok) => { if (ok) { if (!R.help[ch]) R.ok[ch] = 1; } else { R.help[ch] = (R.help[ch] || 0) + 1; if (!R.bad.includes(ch)) R.bad.push(ch); } };
  /** Until he writes it alone: after help he sees the strokes and traces it once more, other characters come in between when there are some. */
  async function drill(st, R, les, live, list, teach, zh, en) {
    let q = R.queue && R.queue.s === R.steps[R.st] ? R.queue.q : list.map(c => [c, teach ? 1 : 0]); 
    while (q.length && live()) { R.queue = { s: R.steps[R.st], q }; const [ch, t, n = 0] = q[0], c = cue(ch, les); title(st, zh, en); st.append(mk('p', 'count', `还有 ${q.length} 个字`), c.el); const h = mk('div', 'pad'); st.append(h);
      if (t) { await write(h, ch, 'trace', live); if (!live()) return; }
      const ok = await write(h, ch, 'mem', live); if (!live()) return; note(R, ch, ok); q.shift(); if (!ok && n < 3) q.splice(Math.min(2, q.length), 0, [ch, 1, n + 1]);   /* four rounds are enough for one day: it comes back tomorrow */ else R.bad = R.bad.filter(x => x !== ch); keep(); await wait(350); }
    R.queue = null;
  }
  /** Words and sentences: a row of squares, one big square to write in. */
  async function row(st, R, live, text, py, zh, en, mean, peek) {
    title(st, zh, en); const y = py.split(' '); let k = 0; const line = mk('div', 'row'), cells = []; for (const c of text) { if (!HAN.test(c)) { line.append(mk('i', '', c)); continue; } const x = mk('span', 'cell'), s = mk('span', 'sq'); x.append(mk('small', '', y[k++]), s); line.append(x); cells.push([c, s, x]); } if (mean) st.append(mk('p', 'mean', mean)); st.append(line);
    if (peek) { const b = btn('看一看句子（3 秒）', 'quiet', () => { b.disabled = true; b.textContent = text; b.classList.add('peek'); setTimeout(() => { b.textContent = '看一看句子（3 秒）'; b.classList.remove('peek'); b.disabled = false; }, 3000); }); st.append(b); }
    const h = mk('div', 'pad'); st.append(h); for (const [c, s, x] of cells) { x.classList.add('on'); const ok = await write(h, c, 'mem', live); if (!live()) return; note(R, c, ok); s.append(ok && box.copy ? box.copy() : INK.small(await INK.load(c))); x.classList.remove('on'); x.classList.add(ok ? 'ok' : 'help'); }
    keep(); await wait(900);
  }
  /* choosing: the wrong one comes back later; at the third time it has been explained twice */
  async function choose(st, R, live, items, zh, en) {
    let q = items.map(x => ({ ...x, t: 0 })); while (q.length && live()) { const x = q.shift(); title(st, zh, en); st.append(x.show()); const g = mk('div', 'opts ' + (x.cls || '')); st.append(g); const ok = await new Promise(r => { sh(x.o).forEach(o => { const b = btn(o, 'o', () => { [...g.children].forEach(z => { z.disabled = true; if (z.dataset.v === x.a) z.classList.add('yes'); }); if (o !== x.a) b.classList.add('no'); r(o === x.a); }); b.dataset.v = o; if (x.zh) b.replaceChildren(mk('span', 'zh', x.zh[o]), mk('small', 'en', o)); g.append(b); }); }); if (!live()) return;
      if (!x.t) { R.q[1]++; if (ok) R.q[0]++; } st.append(x.tell(ok)); if (ok) await wait(900); else { q.splice(Math.min(2, q.length), 0, { ...x, t: x.t + 1 }); await wait(1200); if (!live()) return; await press(st, '记住了'); } }
  }
  const wordCard = w => { const d = mk('p', 'card'); d.append(mk('b', '', w[0]), mk('span', 'py', w[1]), mk('span', 'zh', w[3]), mk('span', 'en', w[2])); return d; };
  /* ---------- reading aloud ---------- */
  let mic = null, rec = null; const hush = () => { if (rec && rec.state === 'recording') rec.stop(); rec = null; if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; };
  const can = () => window.KX_NATIVE && KX_NATIVE.hear >= 2 && window.webkit && webkit.messageHandlers && webkit.messageHandlers.screen, ask = m => Promise.race([webkit.messageHandlers.screen.postMessage(m), wait(40000)]).catch(() => null); let ear = null;
  async function sound(blob) { const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = await new OC(1, 16000, 16000).decodeAudioData(await blob.arrayBuffer()), o = new OC(1, Math.max(1, Math.ceil(a.duration * 16000)), 16000), n = o.createBufferSource(); n.buffer = a; n.connect(o.destination); n.start(); return (await o.startRendering()).getChannelData(0); }
  const voiced = f => { const v = []; for (let i = 0; i + 800 <= f.length; i += 800) { let s = 0; for (let k = i; k < i + 800; k++) s += f[k] * f[k]; v.push(Math.sqrt(s / 800)); } const low = [...v].sort((a, b) => a - b)[Math.floor(v.length * .1)] || 0; return v.filter(x => x > Math.max(.008, low * 2.2)).length * .05; };
  const b64 = f => { const p = new Int16Array(f.length); for (let i = 0; i < f.length; i++) p[i] = Math.max(-1, Math.min(1, f[i])) * 32767; const b = new Uint8Array(p.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
  /** which syllables of the sentence were heard, in order */
  function match(a, b) { const n = a.length, m = b.length, t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]); const o = new Array(n).fill(false); let i = 0, j = 0; while (i < n && j < m) { if (a[i] === b[j]) { o[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; } return o; }
  /** One tap on a word: its pinyin, what it means in Chinese and English, and a picture if one shows it well. A second tap takes it away. */
  function meanings(st, R, les, k, cs, y) {
    const box = mk('div', 'gloss'), hint = () => box.replaceChildren(mk('p', 'tip', '按一下不会的字，看拼音。下面有点线的词，还有意思。')), T = han(les.s[k][0]).join(''), own = new Array(T.length).fill(null); box.setAttribute('role', 'status'); hint(); st.append(box);
    [...les.w, ...les.g].sort((a, b) => b[0].length - a[0].length).forEach(w => { for (let a = T.indexOf(w[0]); a >= 0; a = T.indexOf(w[0], a + 1)) if (own.slice(a, a + w[0].length).every(x => !x)) for (let i = 0; i < w[0].length; i++) own[a + i] = { w, a }; });
    cs.forEach((b, i) => { const o = own[i], from = o ? o.a : i, g = cs.slice(from, from + (o ? o.w[0].length : 1)), t = o ? o.w[0] : T[i]; if (o) b.classList.add('w'); b.setAttribute('aria-label', `${t}：看拼音${o ? '和意思' : ''}`); b.onclick = () => {
      if (b.classList.contains('on')) { g.forEach(z => z.classList.remove('on', 'py')); return hint(); } cs.forEach(z => z.classList.remove('on')); g.forEach(z => z.classList.add('on', 'py')); R.tap = (R.tap || 0) + 1;
      const d = mk('div'), h = mk('p', 'w'); h.append(mk('b', '', t), mk('span', 'py', y.slice(from, from + g.length).join(' '))); d.append(h); if (o) d.append(mk('p', 'z', o.w[3]), mk('p', 'e', o.w[2])); box.replaceChildren(d); }; });
  }
  async function readOne(st, R, les, live, k) {
    const [text, py] = les.s[k], y = py.split(' '), n = y.length; title(st, '大声朗读这一段。不会的字按一下。', 'Read this paragraph aloud. Tap what you do not know.'); st.append(mk('p', 'count', `第 ${k + 1} 段，一共 ${les.s.length} 段`)); const line = mk('p', 'sentence'), cs = []; let j = 0; for (const c of text) { if (!HAN.test(c)) { const q = cs[cs.length - 1]; if (q && '，。！？：；”’、》'.includes(c)) { let n = q.parentNode; if (n === line) { n = mk('span', 'nb'); q.replaceWith(n); n.append(q); } n.append(c); } else line.append(c); continue; } const b = mk('button', 'c'), t = mk('small', '', y[j++]); b.type = 'button'; b.append(t, c); cs.push(b); line.append(b); } st.append(line); meanings(st, R, les, k, cs, y); const say = mk('p', 'say'), act = mk('div', 'act'); say.setAttribute('role', 'status'); const wv = mk('div'); st.append(say, wv, act);
    for (let tries = 1; live(); tries++) {
      await new Promise(r => { act.textContent = ''; act.append(btn(tries > 1 ? '再读一次' : '开始读', 'go mic', r)); }); if (!live()) return; cs.forEach(b => b.classList.remove('miss'));
      let chunks = [], err = false; try { if (!mic || !mic.active) mic = await navigator.mediaDevices.getUserMedia({ audio: true }); rec = new MediaRecorder(mic); rec.ondataavailable = e => chunks.push(e.data); rec.start(); } catch (e) { err = true; } if (!live()) return hush();
      say.textContent = err ? '麦克风没有打开。还是要大声读出来。' : '我在听，慢慢读。'; if (!err) { KXWave.on(wv, mic, { zh: true }); setTimeout(up, 30); } await new Promise(r => { act.textContent = ''; const b = btn('读完了', 'go on', r); b.disabled = true; setTimeout(() => { b.disabled = false; }, Math.min(14000, n * (err ? 330 : 160))); act.append(b); }); if (!live()) return hush();
      if (err) { R.read.push([k, 'nomic']); return; }
      KXWave.off(wv); act.textContent = ''; say.textContent = '听一听你读得怎么样…'; const blob = await new Promise(r => { rec.onstop = () => r(new Blob(chunks, { type: rec.mimeType })); rec.stop(); }); let f = null; try { f = await sound(blob); } catch (e) { /* no sound */ } if (!live()) return; const v = f ? voiced(f) : 0;
      if (v < Math.max(.6, n * .11)) { say.textContent = '声音太小了，大声一点再读一次。'; if (tries < 4) continue; R.read.push([k, 'quiet']); return; }
      if (can()) { if (ear === null) { const q = await ask({ action: 'hearReady', lang: 'zh' }); ear = !!(q && q.ok); } if (ear) { const q = await ask({ action: 'hear', lang: 'zh', page: text, data: b64(f) }); if (!live()) return;
        if (q && q.ok && q.page && q.page.length === n) { const o = match(q.page, q.py || []), p = Math.round(100 * o.filter(Boolean).length / n); if (p < 70) { cs.forEach((b, i) => { if (!o[i]) b.classList.add('miss', 'py'); }); if (tries < 3) { say.textContent = '红色的字再看一看拼音，然后再读一次。'; continue; } } R.read.push([k, p, tries]); say.textContent = p >= 70 ? '读得很好。' : '可以了，继续下一段。'; await wait(1000); return; } } }
      R.read.push([k, 'voice', tries]); say.textContent = '读得很好。'; await wait(900); return;
    }
  }
  /* ---------- the steps ---------- */
  const tones = { a: 'āáǎà', o: 'ōóǒò', e: 'ēéěè', i: 'īíǐì', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  /** the same pinyin with another tone somewhere */
  function other(py) { const p = py.split(' '), i = Math.floor(Math.random() * p.length); let s = p[i], hit = false; for (const v in tones) for (const c of tones[v]) if (!hit && s.includes(c)) { hit = true; const o = [...tones[v]].filter(x => x !== c); s = s.replace(c, o[Math.floor(Math.random() * 3)]); } p[i] = s; return p.join(' '); }
  const RUN = {
    old: (st, R, les, live) => drill(st, R, les, live, R.old, false, '以前的字，还记得吗？把拼音的字写出来。', 'Characters from other days. Write the one shown in pinyin.'),
    read: async (st, R, les, live) => { try { while (R.k < les.s.length && live()) { await readOne(st, R, les, live, R.k); if (!live()) return; R.k++; keep(); } } finally { hush(); } },
    comp: (st, R, les, live) => choose(st, R, live, les.q.map(q => ({ a: q[1], o: q.slice(1), cls: 'one', show: () => { const d = mk('div'), t = mk('details', 'text'); t.append(mk('summary', '', '再看短文'), ...les.s.map(x => mk('p', '', x[0]))); d.append(t, mk('p', 'q', q[0])); return d; }, tell: ok => mk('p', 'card', ok ? '答对了。' : '再看一看短文，这一题等一下会再问。') })), '根据短文，选出正确的答案。', 'Choose the right answer from the text.'),
    know: (st, R, les, live) => choose(st, R, live, sh(les.w).map(w => { const o = new Set([w[1]]); let g = 0; while (o.size < 3 && g++ < 60) o.add(other(w[1])); const len = han(w[0]).length, more = sh(L.flatMap(x => x.w)).filter(x => han(x[0]).length === len && !o.has(x[1])); while (o.size < 4) o.add(more.pop()[1]); return { a: w[1], o: [...o], cls: 'two', show: () => mk('p', 'big', w[0]), tell: () => wordCard(w) }; }), '这个词怎么读？选对的拼音。', 'How do you read this word? Choose the pinyin.'),
    mean: async (st, R, les, live) => { if (R.k < 1) { await choose(st, R, live, sh(les.w).map(w => { const zh = { [w[2]]: w[3] }; for (const x of sh([...les.w, ...sh(L.flatMap(x => x.w)).slice(0, 6)])) if (Object.keys(zh).length < 4 && !zh[x[2]] && !Object.values(zh).includes(x[3])) zh[x[2]] = x[3]; return { a: w[2], o: Object.keys(zh), zh, cls: 'two long', show: () => mk('p', 'big', w[0]), tell: () => wordCard(w) }; }), '这个词是什么意思？', 'What does this word mean?'); if (!live()) return; R.k = 1; keep(); }
      await choose(st, R, live, sh(les.w).slice(0, 3).map(w => { const t = les.one.find(x => x[0].includes(w[0]))[0]; return { a: w[0], o: [w[0], ...sh(les.w.filter(x => x !== w && !t.includes(x[0])).map(x => x[0])).slice(0, 3)], cls: 'two', show: () => { const p = mk('p', 'cue'), i = t.indexOf(w[0]); p.append(t.slice(0, i), mk('b', '', '　　'), t.slice(i + w[0].length)); return p; }, tell: () => wordCard(w) }; }), '哪个词放进句子里？', 'Which word fits in the sentence?'); },
    chars: (st, R, les, live) => drill(st, R, les, live, [...les.c].slice(0, R.n), true, '学写新字。先照着写，再自己写。', 'New characters. Trace first, then write it yourself.'),
    words: async (st, R, les, live) => { while (R.k < les.ww.length && live()) { const w = les.ww[R.k]; await row(st, R, live, w[0], w[1], '看拼音和意思，写词语。', 'Look at the pinyin and the meaning, and write the word.', `${w[3]} · ${w[2]}`, false); if (!live()) return; R.k++; keep(); } },
    sent: async (st, R, les, live) => { const q = les.ss; while (R.k < q.length && live()) { await row(st, R, live, q[R.k][0], q[R.k][1], '看拼音，默写这一句。', 'Look at the pinyin and write the whole sentence from memory.', '', true); if (!live()) return; R.k++; keep(); } },
    again: async (st, R, les, live) => { if (R.bad.length || R.queue) await drill(st, R, les, live, [...R.bad], true, '刚才看过提示的字，再考一次。', 'The characters that needed help. One more time.'); }
  };
  /* ---------- the end ---------- */
  async function finish(R, les) {
    const d = R.d, first = !S.hist.some(h => h.d === d), before = knows(), help = Object.keys(R.help);
    if (first) { help.forEach(c => { S.c[c] = { b: 0, due: plus(d, 1), w: ((S.c[c] || {}).w || 0) + 1, l: d }; }); Object.keys(R.ok).filter(c => !R.help[c]).forEach(c => { const x = S.c[c], isNew = les.c.includes(c); if (!x && !isNew) return; if (x && x.b < DONE && x.due > d) return; const b = Math.min(DONE, (x ? x.b : 0) + 1); S.c[c] = { b, due: plus(d, GAP[b]), w: x ? x.w : 0, l: d }; });
      S.i++; S.hist = [...S.hist, { d, help: help.length, v: knows() }].slice(-60); }
    const v = knows(), min = Math.max(1, Math.round(R.ms / 60000)), heard = R.read.filter(x => typeof x[1] === 'number'), rd = heard.length ? Math.round(heard.reduce((s, x) => s + x[1], 0) / heard.length) : null; S.run = null;
    const detail = { step: 'all', title: les.t, v, known: v, weak: weak().length, help, wrote: Object.keys({ ...R.ok, ...R.help }).length, read: rd, nomic: R.read.filter(x => x[1] === 'nomic').length, minutes: min, summary: `“${les.t}” · ${R.q[0]}/${R.q[1]} right · ${help.length ? 'practise again: ' + help.join(' ') : 'wrote everything without help'}` };
    root.textContent = ''; root.className = ''; root.append(head('每日华文')); const p = mk('section', 'page'); p.append(mk('p', 'emo', les.e), mk('h2', '', '今天的华文做完了'), mk('p', 'lead', first ? `第一次答对 ${R.q[0]}/${R.q[1]}。${v > before ? `会写的字多了 ${v - before} 个，一共 ${v} 个！` : `今天写了 ${detail.wrote} 个不同的字。新字改天再写对一次，就算会写了。`}` : '')); if (help.length) { p.append(bi('sub', '这些字下次再考你：', 'These come back next time:')); const g = mk('div', 'zi'); help.forEach(c => g.append(mk('span', '', c))); p.append(g); } else p.append(mk('p', 'sub', '今天写的字都没有看提示。')); const s = mk('p', 'lead', '正在保存…'); s.setAttribute('role', 'status'); p.append(s, btn('完成', 'go', home)); root.append(p);
    await keep(); try { await KX.submit(APP, { points: first ? 15 : 0, correct: R.q[0], total: R.q[1], detail, once: `d_${d}` }); s.textContent = '今天的任务完成了，得 15 分。'; if (KX.skillLog) KX.skillLog(APP, v); } catch (e) { s.textContent = '还没有保存好，连上网以后会再试。'; }
  }
  window.addEventListener('pagehide', () => { if (S.run) keep(); hush(); });
  home(); Promise.resolve(KX.quizProgress(APP, 'state')).then(r => { const o = r && (r.data || r); if (o && o.at > S.at && !root.classList.contains('run')) { S = Object.assign(blank(), o); KX.ls.set(KEY, S); home(); } }).catch(() => 0);
})();
