/* The teacher in the bottom right corner: he types a question and she answers (Supabase function "ask-teacher"). Coach Jill in Jacob SSP S3-S4 Studies, 西瓜老师 in Joshua's Exam Papers and World Explorer.
 * She never gives the answer of a question that is still open: another example, how to think, a way to remember it. A word, a thing or a place is explained in simple English, with a picture.
 *   <script src="../../common/askteacher.js" data-who="jacob|joshua" data-app="jg2|kmexam|kmgeo"></script>
 * What is on the screen comes from the page: every question element has data-ask and .kxask = () => ({ q, options, correct, picked, open, used? }); used() is called when she has shown the way to do it.
 * window.KXAskCtx = () => ({ subject, topic, year, notes, others, words }); words = what he can tap to have it explained. An element with data-noask (a mock test) hides her. The talk stays in this page; the parents can read it (parent_asks). */
(function () {
  'use strict';
  const me = document.currentScript, JO = me.dataset.who === 'joshua', NAME = JO ? '西瓜老师' : 'Coach Jill', ROOT = new URL('../', me.src).href;
  if (!window.KX || !KX.session()) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const css = mk('style'); css.textContent = `#kxask,#kxaskp{--a:${JO ? '#1d6a4b' : '#5a2a45'};--s:${JO ? '#e4f3ea' : '#f5ecf2'};font:500 16.5px/1.5 Inter,"PingFang SC",system-ui,sans-serif}
#kxask{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:10px;min-height:60px;padding:4px 18px 4px 5px;border:2px solid var(--a);border-radius:34px;background:#fff;color:var(--a);font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(20,20,40,.22)}#kxask .f{width:52px;height:52px;border-radius:50%;overflow:hidden;background:var(--s)}#kxask .av{border-radius:50%}
#kxaskp{position:fixed;right:16px;bottom:16px;z-index:9970;width:min(430px,calc(100vw - 24px));height:min(640px,calc(100vh - 90px));box-sizing:border-box;display:flex;flex-direction:column;background:#fff;color:#22252b;border:1px solid #cfd3da;border-radius:18px;box-shadow:0 20px 60px rgba(20,20,40,.34);overflow:hidden}#kxask[hidden],#kxaskp[hidden]{display:none}
#kxaskp header{display:flex;align-items:center;gap:12px;padding:10px 12px;background:var(--a);color:#fff}#kxaskp header .f{width:46px;height:46px;border-radius:50%;overflow:hidden;background:var(--s);flex:none}#kxaskp header .av{border-radius:50%}#kxaskp header b{display:block;font-size:18px;line-height:1.2}#kxaskp header small{font-size:13.5px;color:#fff}#kxaskp header button{margin-left:auto;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font:700 24px/1 system-ui;cursor:pointer}
#kxaskp .l{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}#kxaskp .m{max-width:92%;padding:10px 13px;border-radius:14px;background:var(--s);align-self:flex-start;overflow-wrap:anywhere}#kxaskp .m.me{background:var(--a);color:#fff;align-self:flex-end;white-space:pre-wrap}#kxaskp .m p{margin:0 0 8px}#kxaskp .m p:last-child{margin:0}
#kxaskp .eg{margin:4px 0 8px;padding:10px 12px;border-radius:10px;background:#fff;border-left:4px solid var(--a);white-space:pre-line}#kxaskp .eg b,#kxaskp .rm b{display:block;font-size:13.5px;color:var(--a)}#kxaskp .rm{margin:4px 0 8px;padding:8px 12px;border-radius:10px;background:#fff6d9;color:#3f3205}#kxaskp .m .tn{font-weight:700}#kxaskp figure{margin:4px 0 8px}#kxaskp figure img{display:block;max-width:100%;max-height:230px;border-radius:10px;background:#fff}#kxaskp figcaption,#kxaskp .nt{font-size:13.5px;color:#545a66}#kxaskp .m button{min-height:40px;padding:4px 14px;border:1.5px solid var(--a);border-radius:20px;background:#fff;color:var(--a);font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer}
#kxaskp .wd{display:flex;flex-wrap:wrap;gap:6px}
#kxaskp .ab{flex:none;max-height:38px;box-sizing:border-box;padding:7px 12px;border-top:1px solid #e3e6eb;font-size:14px;color:#454b57;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kxaskp .ch{display:flex;flex-wrap:wrap;gap:6px;padding:2px 12px 8px}#kxaskp .ch button{min-height:40px;padding:4px 11px;border:1px solid #c3c8d1;border-radius:20px;background:#fff;color:#22252b;font:600 14.5px/1.2 inherit;font-family:inherit;cursor:pointer}
#kxaskp form{display:flex;gap:8px;padding:0 12px 8px}#kxaskp textarea{flex:1;min-width:0;min-height:48px;max-height:110px;box-sizing:border-box;resize:none;padding:10px 12px;border:1.5px solid #aab0bb;border-radius:12px;background:#fff;color:#22252b;font:500 16.5px/1.4 inherit;font-family:inherit}#kxaskp form button{min-width:74px;border:0;border-radius:12px;background:var(--a);color:#fff;font:800 16px/1 inherit;font-family:inherit;cursor:pointer}#kxaskp button:disabled{opacity:.5;cursor:default}#kxaskp .nt{padding:0 12px 10px;margin:0}
#kxask:focus-visible,#kxaskp :focus-visible{outline:3px solid #f2b134;outline-offset:2px}body{padding-bottom:96px}@media(max-width:560px){#kxask{padding:4px}#kxask span{display:none}#kxaskp{right:0;left:0;bottom:0;width:100%;height:min(76vh,620px);border-radius:18px 18px 0 0}}@media print{#kxask,#kxaskp{display:none}}`;
  css.textContent += `#kxasktip{position:fixed;right:16px;bottom:88px;z-index:60;width:min(330px,calc(100vw - 32px));box-sizing:border-box;padding:14px 16px;border:2px solid #5a2a45;border-radius:16px;background:#fff;color:#22252b;font:500 16.5px/1.5 Inter,"PingFang SC",system-ui,sans-serif;box-shadow:0 8px 24px rgba(20,20,40,.22)}#kxasktip p{margin:0 0 10px}#kxasktip div{display:flex;gap:8px;flex-wrap:wrap}#kxasktip button{min-height:44px;padding:0 16px;border:1.5px solid #5a2a45;border-radius:22px;background:#fff;color:#5a2a45;font:700 15.5px/1.2 inherit;font-family:inherit;cursor:pointer}#kxasktip .go{background:#5a2a45;color:#fff}@media print{#kxasktip{display:none}}`;
  document.head.append(css);

  /* ---------- the question in front of him ---------- */
  let last = null, faces = [];
  addEventListener('pointerdown', e => { const q = e.target.closest && e.target.closest('[data-ask]'); if (q) last = q; }, true);
  function items() { return [...document.querySelectorAll('[data-ask]')].filter(e => e.kxask && e.offsetParent).map(e => { let d = null; try { d = e.kxask(); } catch (x) { /* a question that is being drawn */ } return d && d.q ? { e, d } : null; }).filter(Boolean); }
  function current(l) {
    const H = innerHeight, see = l.filter(x => { const r = x.e.getBoundingClientRect(); return r.bottom > 70 && r.top < H - 60; }); if (!see.length) return null;
    const t = see.find(x => x.e === last); if (t) return t;
    const far = x => { const r = x.e.getBoundingClientRect(), y = H * .4; return r.top <= y && r.bottom >= y ? 0 : Math.min(Math.abs(r.top - y), Math.abs(r.bottom - y)); }; return see.sort((a, b) => far(a) - far(b))[0];
  }

  /* ---------- the button and the window ---------- */
  const btn = mk('button'), f0 = mk('div', 'f'), box = mk('section'), log = mk('div', 'l'), about = mk('div', 'ab'), chips = mk('div', 'ch'), form = mk('form'), ta = mk('textarea'), go = mk('button', '', 'Ask'), nt = mk('p', 'nt'); let talk = [], busy = false;
  btn.id = 'kxask'; btn.type = 'button'; btn.append(f0, mk('span', '', `Ask ${NAME}`)); btn.setAttribute('aria-label', `Ask ${NAME}`); box.id = 'kxaskp'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Ask ${NAME}`); log.setAttribute('aria-live', 'polite');
  { const h = mk('header'), f1 = mk('div', 'f'), t = mk('div'), x = mk('button', '', '×'); t.append(mk('b', '', NAME), mk('small', '', 'AI teacher')); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = shut; h.append(f1, t, x); faces = [f0, f1];
    ta.rows = 1; ta.maxLength = 500; ta.placeholder = JO ? 'Type your question…' : 'Type your question here…'; ta.setAttribute('aria-label', 'Your question'); go.type = 'submit'; form.append(ta, go); nt.textContent = `${NAME} is a computer teacher and can make mistakes. Mum and Dad can read this.`; box.append(h, log, about, chips, form, nt); }
  [[JO ? 'How do I do it?' : 'How do I start?', () => send(JO ? 'I don’t know how to do this question.' : 'I don’t know how to start this question.')], ['Explain a word', () => pickWord()], ['Help me remember', () => send('How can I remember this?')]].forEach(([t, fn]) => { const b = mk('button', '', t); b.type = 'button'; b.onclick = fn; chips.append(b); });
  /* Chinese in Jacob's SSP: she tells him that he can ask her about any character or word (Dad's wish), once for each topic. */
  const ZH = () => { const c = (window.KXAskCtx || Object)() || {}; return !JO && /Chinese|中文|华文/.test(c.subject || '') ? c : null; }, zhAsk = x => `How do I read “${x}”? What does it mean, and how do I use it?`;
  let tip = null, told = '';
  function nudge() {
    const c = ZH(), k = c && (c.topic || c.subject); if (tip && (!c || btn.hidden)) { tip.remove(); tip = null; } if (!c || btn.hidden || told === k) return; told = k; if (tip) tip.remove();
    tip = mk('div'); tip.id = 'kxasktip'; tip.setAttribute('role', 'status'); const a = mk('button', 'go', 'Ask about a word'), n = mk('button', '', 'OK'), r = mk('div'); a.type = n.type = 'button'; r.append(a, n);
    tip.append(mk('p', '', 'Chinese today! If you don’t know a character or a word, ask me. I teach you how to read it, what it means and how to use it.'), r);
    n.onclick = () => { tip.remove(); tip = null; }; a.onclick = () => { n.onclick(); btn.onclick(); pickWord(); }; document.body.append(tip);
  }
  /** The Chinese words on the screen: the question and its answers, or the lesson. */
  function zhWords(d, ctx) {
    const t = d ? [d.q, ...(d.options || [])].join('\n') : String(ctx.notes || '').slice(0, 1500); let l = [];
    try { l = [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(t)].map(x => x.segment); } catch (e) { l = t.match(/[\u4e00-\u9fff]{2,4}/g) || []; }
    const whole = d ? (d.options || []).map(o => String(o).trim()).filter(o => /^[\u4e00-\u9fff]{2,6}$/.test(o)) : [], inside = x => whole.some(o => o !== x && o.includes(x));   // an idiom stays whole
    return [...new Set([...whole, ...l.filter(x => !inside(x))].filter(x => /^[\u4e00-\u9fff]{2,}$/.test(x)))].slice(0, 24);
  }
  const word = w => { ta.value = `What does “${w}” mean?`; ta.focus(); const p = 11 + w.length; ta.setSelectionRange(p, p); };
  /** Words of the question, its answers and the lesson to tap, so that he does not have to type them. */
  function pickWord() {
    const c = current(items()), ctx = (window.KXAskCtx || Object)() || {}, zh = !!ZH(), w = ctx.words ? ctx.words(c && c.d) : zh ? zhWords(c && c.d, ctx) : []; if (!w.length) return word('');
    const m = say('Tap a word, or type one below.'), r = mk('div', 'wd'); w.forEach(x => { const b = mk('button', '', x); b.type = 'button'; b.onclick = () => send(zh ? zhAsk(x) : `What does “${x}” mean?`); r.append(b); }); m.append(r); word(''); log.scrollTop = 1e6;
  }
  const say = d => { const m = mk('div', 'm'); [].concat(d).forEach(x => m.append(typeof x === 'string' ? mk('p', '', x) : x)); log.append(m); return m; };
  function show() { const c = current(items()); about.textContent = c ? `${c.d.open ? 'This question' : 'Checked question'}: ${String(c.d.q).replace(/\s+/g, ' ')}` : 'Ask me about your lesson, a word or a place.'; }
  function hello() { const ctx = (window.KXAskCtx || Object)() || {}; say([JO ? 'Hello Joshua! Do you have a question?' : 'Hi Jacob. What would you like to ask?', JO ? 'I can show you how to do a question like yours. I can tell you what a word or a place is. I don’t tell you the answer.' : 'I can show you the method with another example, give you a way to remember it, or explain a word or a term. I won’t give you the answer to an open question.', ...(ctx.hint ? [ctx.hint] : ZH() ? ['This is Chinese: ask me about any character or word. I tell you the pinyin, what it means and how to use it in a sentence.'] : [])]); }
  let picked = ''; btn.addEventListener('pointerdown', () => { picked = String(getSelection() || '').trim(); });
  btn.onclick = () => { if (tip) { tip.remove(); tip = null; } box.hidden = false; btn.hidden = true; if (!log.childNodes.length) hello(); show(); log.scrollTop = 1e6; if (picked && picked.length <= 40 && !picked.includes('\n')) word(picked); else ta.focus({ preventScroll: true }); picked = ''; };
  function shut() { box.hidden = true; hush(); see(); btn.focus({ preventScroll: true }); }
  function hush() { if (window.KXVoice && speaking) { KXVoice.stop(); speaking.textContent = 'Listen'; speaking = null; } } let speaking = null;
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); }); ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); send(ta.value); } });
  ['keyup', 'keypress'].forEach(k => box.addEventListener(k, e => e.stopPropagation())); form.onsubmit = e => { e.preventDefault(); send(ta.value); };
  function see() { const off = !!document.querySelector('[data-noask]'); if (off) { box.hidden = true; btn.hidden = true; } else btn.hidden = !box.hidden; if (!box.hidden && !busy) show(); nudge(); }

  function answer(r, used) {
    const a = []; r.say.forEach(x => a.push(String(x)));
    if (r.picture) { const g = mk('figure'), i = mk('img'); i.alt = r.picture.title; i.referrerPolicy = 'no-referrer'; if (r.picture.w) { i.width = r.picture.w; i.height = r.picture.h; i.style.height = 'auto'; } i.onerror = () => g.remove(); i.onload = () => { log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 60); }; i.src = r.picture.url; g.append(i, mk('figcaption', '', `${r.picture.title}. Picture: Wikipedia`)); a.push(g); }
    if (r.example) { const e = mk('div', 'eg'); e.append(mk('b', '', 'Another example'), String(r.example)); a.push(e); }
    if (r.remember) { const e = mk('div', 'rm'); e.append(mk('b', '', 'Remember'), String(r.remember)); a.push(e); }
    if (r.turn) a.push(mk('p', 'tn', r.turn)); if (used) a.push(mk('p', '', 'This was a hint, so a new question like this one will come later.'));
    const m = say(a), txt = [...r.say, r.remember, r.turn].filter(Boolean).join(' '), zh = (txt.match(/[\u4e00-\u9fff]/g) || []).length > txt.length / 3;
    if (window.KXVoice) { const b = mk('button', '', 'Listen'); b.type = 'button'; b.onclick = () => { if (speaking === b) return hush(); hush(); speaking = b; b.textContent = 'Stop'; KXVoice.speak(txt, { lang: zh ? 'zh-CN' : 'en-US', rate: .9, onEnd: () => { if (speaking === b) speaking = null; b.textContent = 'Listen'; } }); }; m.append(b); }
    return m;
  }
  async function send(t) {
    t = String(t || '').trim(); if (busy || !t || /^What does “\s*” mean\?$/.test(t)) return; hush(); busy = true; go.disabled = true; [...chips.children].forEach(b => { b.disabled = true; }); ta.value = '';
    log.append(mk('div', 'm me', t)); const w = say('Thinking…'); log.scrollTop = 1e6;
    const l = items(), c = current(l), ctx = (window.KXAskCtx || Object)() || {}, d = c && c.d, others = (ctx.others || l.filter(x => x !== c && x.d.open).map(x => x.d)).filter(x => !d || x.q !== d.q).map(x => ({ q: x.q, correct: x.correct }));
    const r = await KX.askTeacher({ who: JO ? 'joshua' : 'jacob', app: me.dataset.app, say: t, subject: ctx.subject || '', topic: ctx.topic || '', year: ctx.year || '', notes: (d && d.notes) || ctx.notes || '', now: d ? { q: d.q, options: d.options || [], correct: d.correct || '', picked: d.picked || '', open: !!d.open } : null, others, talk: talk.slice(-6) });
    w.remove(); busy = false; go.disabled = false; [...chips.children].forEach(b => { b.disabled = false; });
    if (r && r.result) {
      const hint = !!(d && d.open && d.used && r.result.kind === 'method'); if (hint) try { d.used(); } catch (e) { /* the question has gone */ }
      const m = answer(r.result, hint); talk.push({ me: true, text: t }, { text: [...r.result.say, r.result.example, r.result.turn].filter(Boolean).join(' ') }); talk = talk.slice(-8); log.scrollTop = Math.max(0, m.offsetTop - log.offsetTop - 60);
      if (r.left <= 5) say(r.left > 0 ? `You can ask ${r.left} more question${r.left > 1 ? 's' : ''} today.` : 'That was the last question for today.');
    } else { say(r && r.err === 'limit' ? 'You have asked many questions today. We can go on tomorrow. You can also ask Mum or Dad.' : 'I cannot answer right now. Please check the internet and try again.'); if (!(r && r.err === 'limit')) ta.value = t; log.scrollTop = 1e6; }
    show();
  }

  document.body.append(btn, box); let sT = 0; addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => { if (!box.hidden) show(); }, 150); }, { passive: true, capture: true });
  let oT = 0; new MutationObserver(l => { if (l.every(x => box.contains(x.target) || btn.contains(x.target))) return; clearTimeout(oT); oT = setTimeout(see, 120); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-noask'] });
  const draw = () => faces.forEach(f => f.replaceChildren(CAST.jill('stand', 'smile')));
  if (window.CAST) draw(); else { if (JO) window.CH_XI = 1; const c = mk('link'), s = mk('script'); c.rel = 'stylesheet'; c.href = ROOT + 'apps/chess/cast.css'; s.src = ROOT + 'apps/chess/cast.js'; s.onload = draw; document.head.append(c, s); }
  see();
})();
