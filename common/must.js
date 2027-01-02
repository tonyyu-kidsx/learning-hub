'use strict';
/* Jacob and Joshua (from 31 Dec 2026), two things:
 *  1. Below 50 points in all, the important tasks come first, one after the other. Only the task whose turn it is gives points (database: _must, kid_submit).
 *     The home page shows the order; another app says before it starts that it gives no points now. Points of the other tasks that are due today wait
 *     and come when the important ones are done; free apps and games give none. Nothing is locked, and nothing pops up in J&J Chess and Cube Coach.
 *     Joshua (from 2 Jan 2027): also from 50 points on, as long as he still has to earn points before he can unlock a game (`need`).
 *     Joshua may put one of them off once a day and do another task of today first (KX.mustSkip).
 *  2. An important task starts with a card: how THIS app gives points (right answers, time, focus). Once a day for each app. */
(function () {
  const ses = window.KX && KX.session && KX.session(), u = ses && ses.kid.username; if (!['jacobgao', 'joshuagao'].includes(u) || window.KXMust) return;
  const ROOT = new URL('../', document.querySelector('script[src*="common/must.js"]').src).href, app = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || '', J = u === 'jacobgao';
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const NM = { jg2: 'SSP Studies', focus: 'Focus Training', jcomp: 'Daily Comprehension', jwrite: 'English Writing', social: 'SocialX', reading: 'Daily Reading', joshcomp: 'Comprehension', engstar: 'English Star', cnreading: '每日一读', cnwrite: '每日认读写', huawen: '每日华文', kmexam: 'Exam Papers', pinyin: 'Pinyin 拼音', abacus: '珠心算', typing: 'Ten Fingers' };
  const nm = id => NM[id] || (KX.appsFor(u).find(a => a.id === id) || { name: id }).name, go = id => { location.href = ROOT + KX.appById(id).path; }, NONE = ['vcall', 'patience', 'sls', 'gclass', 'browser', 'journal', 'doudizhu', 'minecraft'];      // no points there, or they always count
  const FOC = J ? 'Stay on the page and read before you choose. Guessing and long stops lower your focus score. Mum and Dad see it.' : 'Stay on the page and keep going. Leaving, long stops and quick guesses lower your focus score. Mum and Dad see it.';
  const FZ = '不要离开，不要停很久，也不要乱猜，不然专注分会变低。爸爸妈妈看得到专注分。', E = (max, right, time, foc) => ({ max, right, time, foc: foc || FOC }), NT = 'No points for being fast. Take the time you need.';
  const R = {
    pinyin: { zh: 1, max: '最多几分，看今天有几题', right: '第一次就答对，一题 1 分。答错的要再做对，但是没有分。', time: '做得快没有多的分。看清楚再答。', foc: FZ },
    cnreading: { zh: 1, max: '一课最多 35 分', right: '认字 3 分，朗读 7 分，阅读理解 9 分，词语 8 分，拼音 8 分。每一步都做对、做完才有分。', time: '做得快没有多的分。慢慢读，读清楚。', foc: FZ,
      en: { max: 'Up to 35 points a lesson. Finishing is not enough: it has to be right, and done with care.', right: 'Know the words 3, read aloud 7, questions 9, words 8, pinyin 8. A step pays when it is finished and right.', time: 'No points for being fast. Read slowly and clearly.', foc: FOC } },
    reading: E('Up to 25 points', 'Read aloud 5, questions 8, word meanings 6, spelling 6. A step pays when it is finished and right.', NT),
    joshcomp: E('Up to 15 points', 'Reading 3, questions 12. The 12 come when every question is right. A wrong one brings new questions.', NT),
    engstar: E('38 points, only when everything is finished', 'Lesson, review, find and fix, and one writing step. One part missing: no points. A wrong answer brings new questions before you get the points. Right at the first try takes you on faster.', NT),
    kmexam: E('Up to 15 points for a paper', 'Your points follow your score: 100% is 15 points, 80% is 12, 60% is 9. After mistakes, the points wait until the retry list is finished.', 'There is no time limit. Check your answers before you hand in.'),
    mathmine: E('15 points, only when all 5 parts are finished', '4 tunnels and Match-Up. The points come at the end, all together. Stop before, and there are no points. A wrong sum comes back until you know it.', 'Time counts here! Quick and right takes you deeper, from Stone to Diamond. Diamond gives 2 more points.'),
    kmgeo: E('Up to 10 points', 'Learn 2, quiz 8. The 8 come when the quiz is passed.', NT),
    jbible: E('Up to 8 points', 'Prayer 1, story 2, questions 5. The 5 come when every question is right.', 'The prayer takes 1 minute 30 seconds. For the rest, take the time you need.'),
    huawen: E('15 points, only when every part is finished', 'Read the text aloud, answer the questions, know the words, then write characters, words and a sentence. A character that needed help is asked again.', 'If you stop, your place is kept for today. Writing is easiest on a tablet or phone.'),
    cnwrite: E('20 points, only when every part is finished', 'Read the sentences, know the words, then write characters, words and a sentence. A character that needed help is asked again.', 'If you stop, your place is kept for today. Writing is easiest on a tablet or phone.'),
    abacus: E('Up to 20 points', '8 for the whole training, and up to 12 more for right answers at the first try.', 'First the lesson, then your turn. In the first check nothing is a mistake: just show what you know.'),
    ...(!J && !KX.isOptional('typing') ? { typing: E('10 points for the training of today', 'Type 5 different levels cleanly, with few slips. Speed does not matter for these points.', 'It takes about 10 minutes. After 12 minutes of typing you are done too, with 6 points.') } : {}),
    rightbrain: ((KX.session() || {}).kid || {}).username === 'joshuagao' ? E('3 points a game, 15 for the training', 'Pick 4 games. At least one must have a ★: it was not in your last two trainings. Mind Movie comes too.', 'Number Hunt has a target time. Slower than the target gives no points, but you can try again.') : E('3 points a game', 'You need enough right answers in a game to get its points.', 'Number Hunt has a target time. Slower than the target gives no points, but you can try again.'),
    jcomp: E('Up to 9 points', 'Reading 1, questions 8. The 8 come when every question is right.', 'Your reading time is checked. The article must really be read to the end before it counts.'),
    jg2: E('15 points finish the day, 40 at most', 'Each section: 3 points when its 5 questions are done, 1 more for the retry questions. Your first answers decide your grade.', NT),
    focus: E('10 points finish the day, 20 at most', '10 after Module 3, 16 after Module 4, 20 after Module 5. Only a finished quiz pays, listening alone does not.', 'About 25 to 30 minutes for everything.'),
    social: E('Up to 15 points, once a week', '9 for the whole session, up to 5 for how well you talk, 1 for the better line. One-word answers do not count.', 'No points for being fast. Read what they say and look at their faces.'),
    jwrite: E('Up to 15 points', 'The mark decides: 60 gives 12 points, 70 gives 13, 80 gives 14, 90 gives 15. Under 60, improve it and hand it in again.', NT),
    rbteen: E('Up to 17 points', 'Pass 3 different exercises for the first 9 points, then 3 for each new one. Too few right answers gives none.', 'Schulte Table and Mental Rotation have a target time. Slower gives no points, but you can try again.'),
    bible: E('Up to 8 points', 'Prayer 1, chapter 2, questions 5. The 5 come when every question is right.', 'The prayer takes 1 minute 30 seconds. For the rest, take the time you need.')
  };
  const css = mk('style'); css.textContent = `.kxm{position:fixed;inset:0;z-index:99980;display:grid;place-items:center;padding:16px;background:#16202ed9;overflow:auto}.kxm>div{box-sizing:border-box;width:min(560px,100%);background:#fff;color:#1b2430;border-radius:20px;padding:24px;font:500 17px/1.45 Inter,system-ui,sans-serif}.kxm h2{margin:0 0 4px;font:800 24px/1.25 Inter,system-ui,sans-serif;color:#1b2430}.kxm p{margin:0 0 14px;color:#1b2430}.kxm .r{display:flex;gap:12px;padding:12px 0;border-top:1px solid #dbe2ea}.kxm .r i{font-style:normal;font-size:24px;line-height:1.2}.kxm .r b{display:block;font-weight:800}.kxm .e{display:block;margin-top:2px;color:#44505f;font-size:15.5px}
.kxm button{display:block;box-sizing:border-box;width:100%;min-height:52px;margin-top:10px;padding:8px 16px;border:0;border-radius:13px;background:#1b6e3c;color:#fff;font:800 18px/1.25 Inter,system-ui,sans-serif;cursor:pointer}.kxm button.g{background:#e9eef4;color:#1b2430}.kxm button:focus-visible,.kxm-h button:focus-visible{outline:3px solid #0a6cff;outline-offset:2px}
.kxm-h{box-sizing:border-box;margin:0 0 18px;padding:14px 16px;border-radius:14px;background:#fff;color:#1b2430;border:2px solid #c81e32;font:500 15.5px/1.45 Inter,system-ui,sans-serif}.kxm-h h3{margin:0 0 2px;font:800 19px/1.3 Inter,system-ui,sans-serif;color:#1b2430}.kxm-h p{margin:0;color:#1b2430}.kxm-h ol{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;padding:0}.kxm-h li{flex:1 1 150px;min-width:0;margin:0}.kxm-h li button{box-sizing:border-box;width:100%;min-height:56px;padding:8px 12px;border:2px solid #c3cbd4;border-radius:12px;background:#f2f4f6;color:#44505f;font:700 16px/1.3 Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.kxm-h li button small{display:block;font-weight:600;font-size:13.5px}.kxm-h li.ok button{border-color:#1b8539;background:#e9f7ed;color:#14532b}.kxm-h li.now button{border-color:#c81e32;background:#c81e32;color:#fff}
.kxm .pk{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.kxm .pk button{margin:0;background:#fff;color:#1b2430;border:2px solid #1b6e3c}.kxm-h p.sk{margin-top:12px;font-weight:700}.kxm-h button.sk{display:block;box-sizing:border-box;min-height:46px;margin-top:12px;padding:8px 16px;border:2px solid #1b2430;border-radius:12px;background:#fff;color:#1b2430;font:700 16px/1.3 Inter,system-ui,sans-serif;cursor:pointer}
.kxm .r i{flex:0 0 30px}.kxn-sum button.kxm-c,.kxm-c{border:0;border-radius:999px;padding:4px 11px;background:#c81e32;color:#fff;font:700 13px/1.4 Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap;text-decoration:none}
.kxm-t{position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:99970;width:min(420px,calc(100vw - 28px));box-sizing:border-box;padding:12px 16px;border-radius:14px;background:#1b2430;color:#fff;font:600 15.5px/1.4 Inter,system-ui,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.35)}`; document.head.append(css);

  const free = id => { const c = KX.cachedStatus(), a = c && (c.apps || []).find(x => x.app === id); return a ? !!a.optional : KX.isOptional(id); };
  function box(title, sub, rows, btns, zh) {
    const o = mk('div', 'kxm'), d = mk('div'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', title); if (zh) o.lang = 'zh-CN'; d.append(mk('h2', '', title), mk('p', ''));  d.lastChild.append(...[].concat(sub));
    rows.forEach(([i, t, x]) => { const r = mk('div', 'r'), w = mk('div'); w.append(mk('b', '', t), ...[].concat(x)); r.append(mk('i', '', i), w); d.append(r); }); btns.forEach(([t, f, c]) => { const b = mk('button', c || '', t); b.type = 'button'; b.onclick = () => { o.remove(); f(); }; d.append(b); });
    o.append(d); document.body.append(o); d.querySelector('button').focus(); return o; }
  /** How this app gives points: once a day, before the first question. */
  function rules() {
    const r = R[app], K = KX.key('rules-seen'), s = KX.ls.get(K, {}); if (!r || s[app] === KX.dayKey() || document.getElementById('kx-turn') || document.querySelector('.kxm')) return;
    const e = r.en, two = (zh, k) => { if (!e) return zh; const s = mk('span', 'e', e[k]); s.lang = 'en'; return [zh, s]; }, h = (zh, en) => e ? `${zh} ${en}` : zh;      // en: Chinese with the English under it
    box(r.zh ? h('这里怎样得分', 'How you get points') : 'How you get points here', r.zh ? two(`${r.max}。做完还不够，还要做对、专心。`, 'max') : `${r.max}. Finishing is not enough: it has to be right, and done with care.`, [['✅', r.zh ? h('做对', 'Right answers') : 'Right answers', two(r.right, 'right')], ['⏱️', r.zh ? h('时间', 'Time') : 'Time', two(r.time, 'time')], ['🎯', r.zh ? h('专心', 'Focus') : 'Focus', two(r.foc, 'foc')]], [[r.zh ? h('明白了，开始', '· Start') : 'I understand. Start', () => KX.ls.set(K, Object.assign(KX.ls.get(K, {}), { [app]: KX.dayKey() }))]], r.zh);
  }
  /* Joshua, once a day: he may put the task off whose turn it is and do another one of today first. */
  let ask9 = false; const can = m => (m && m.picks || []).filter(id => KX.appById(id) && !KX.isPaused(id, u));
  async function skip(id, from) {
    ask9 = true; let ok = false; try { ok = await KX.mustSkip(id); } catch (e) { toast('No connection. Try again.'); ask9 = false; return; }
    if (!ok) { toast('You have used it today already.'); ask9 = false; look(); return; }
    if (id === app) { ask9 = false; toast(`OK. ${nm(app)} first, then ${nm(from)}.`); look(); } else go(id);
  }
  function choose(m) {
    const from = m.now, L = can(m), o = box('Do another one first', `You can do this once a day. ${nm(from)} comes right after it, and it still has to be done today.`, [], [...L.map(id => [nm(id), () => skip(id, from), 'p']), [`No, I will do ${nm(from)} now`, () => 0, 'g']]);
    const g = mk('div', 'pk'), B = [...o.querySelectorAll('button.p')]; B[0].before(g); B.forEach(b => g.append(b)); B[0].focus();
  }
  /** Why the order is on: fewer than 50 points, or (Joshua) points still to earn before the next game. */
  const why = m => m.total >= 50 && m.need ? `You have ${m.total} points and need ${m.need} more to unlock a game.` : `You have ${m.total} points.`, rule = m => m.total >= 50 && m.need ? 'To earn them,' : 'Below 50,';
  let told = false;
  /** Another app than the one whose turn it is: say it before he starts. */
  function warn(m) {
    if (told || !app || window.KXFree || NONE.includes(app) || app === m.now || ask9 || document.getElementById('kx-turn') || document.querySelector('.kxm')) return false; told = true; const f = free(app), n = nm(m.now);
    box(`First: ${n}`, `${why(m)} ${rule(m)} the important tasks come first, one after the other.`, [['⭐', f ? 'No points here now' : 'The points here wait', f ? `You may use this app, but it gives no points until ${n}${left(m).length > 1 ? ' and the other important tasks are' : ' is'} done.` : 'You may do it now. Its points come today as soon as the important tasks are done.'], ['📋', 'The order today', m.list.map(x => (x.done ? '✓ ' : '') + nm(x.app)).join(' → ')]], [[`Go to ${n}`, () => go(m.now)], ...(can(m).includes(app) ? [[`Do this one first, then ${n} (once a day)`, () => skip(app, m.now), 'g']] : []), [f ? 'Stay here, no points' : 'Do this one, points wait', () => setTimeout(rules, 50), 'g']]); return true;
  }
  const left = m => m.list.filter(x => !x.done);
  function home(m) {
    const at = document.getElementById('apps'); if (app || !at) return; const old = document.querySelector('.kxm-h'); if (old) old.remove(); if (!m) { document.querySelectorAll('.tile[data-kxm]').forEach(t => { const g = t.querySelector('.ktag'); if (g) g.textContent = t.dataset.kxm; delete t.dataset.kxm; }); return; }
    const b = mk('section', 'kxm-h'), l = mk('ol'), n = nm(m.now); b.setAttribute('aria-label', 'Do these first'); b.append(mk('h3', '', `Do this now: ${n}`), mk('p', '', `${why(m)} ${rule(m)} do the important tasks first, one after the other. Only they give points now. Other apps are open, but give no points now.${m.held ? ` ${m.held} points are waiting. You get them when these are done.` : ''}`));
    m.list.forEach((x, i) => { const li = mk('li', x.done ? 'ok' : x.app === m.now ? 'now' : ''), k = mk('button', '', `${x.done ? '✓' : i + 1 + '.'} ${nm(x.app)}`); k.type = 'button'; k.append(mk('small', '', x.done ? 'Done' : x.app === m.now ? 'Start now ▶' : `After ${nm(m.list.filter(y => !y.done)[left(m).indexOf(x) - 1].app)}`)); k.onclick = () => go(x.app); li.append(k); l.append(li); });
    b.append(l);
    if (m.skip && m.skip.open) b.append(mk('p', 'sk', `You put ${nm(m.skip.app)} off. It comes right after ${nm(m.skip.pick)}.`));
    else if (can(m).length) { const s = mk('button', 'sk', `Do another one first (once a day)`); s.type = 'button'; s.onclick = () => choose(KX.must() || m); b.append(s); }
    const p = document.querySelector('#homeView .kxpb'); (p || at).before(b); tags(m);
  }
  function tags(m) { document.querySelectorAll('#apps > .tile[data-app]').forEach(t => { const g = t.querySelector('.ktag'), id = t.dataset.app; if (!g || NONE.includes(id) || /DONE/.test(g.textContent) && id !== m.now) return; const x = id === m.now ? 'DO THIS NOW' : m.list.some(y => y.app === id) ? 'NEXT' : free(id) ? 'NO POINTS NOW' : 'POINTS WAIT'; if (g.textContent !== x) { if (t.dataset.kxm == null) t.dataset.kxm = g.textContent; g.textContent = x; } }); }
  const chip = () => { const m = KX.must(); if (!m || app === m.now) return null; const b = mk('button', 'kxm-c', `First: ${nm(m.now)} ›`); b.type = 'button'; b.title = 'The important tasks come first. Other apps give no points now.'; b.onclick = () => go(m.now); return b; };
  let was = null, tm = 0;
  function look() {
    if (!KX.session() || KX.session().kid.username !== u || ask9) return; const m = KX.must(), k = JSON.stringify(m || 0) + KX.dayKey();
    if (k !== was) { const first = was === null, before = was; was = k; home(m); if (window.KXNav && KXNav.sum) KXNav.sum(); if (!first && app && before && !window.KXFree) { const o = JSON.parse(before.slice(0, -10)) || null; if (o && o.now === app && (!m || m.now !== app)) toast(m ? `${nm(app)} is done! Next: ${nm(m.now)}.` : `The important tasks are done! Every app gives points again.${o.held ? ` Your ${o.held} waiting points are here.` : ''}`); } }
    if (!m || !warn(m)) { if (!m || app === m.now || told) rules(); }
  }
  function toast(t) { const o = document.querySelector('.kxm-t'); if (o) o.remove(); const e = mk('div', 'kxm-t', t); e.setAttribute('role', 'status'); document.body.append(e); clearTimeout(tm); tm = setTimeout(() => e.remove(), 7000); }
  addEventListener('kx:wait', e => { if (!window.KXFree) toast(e.detail.held ? `Saved. ${e.detail.n} points wait until ${nm(e.detail.first)} is done.` : `Saved, but no points now. First: ${nm(e.detail.first)}.`); });
  window.KXMust = { chip, look };
  setTimeout(look, 350); setInterval(look, 2000);
  { const a = document.getElementById('apps'); if (a && !app) new MutationObserver(() => { const m = KX.must(); if (m) { tags(m); if (!document.querySelector('.kxm-h')) home(m); } }).observe(a, { childList: true, subtree: true }); }
})();
