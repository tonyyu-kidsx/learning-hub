'use strict';
/* Shared data layer for the kids' hub, the sub-apps and the parent page.
 * Talks to Supabase (RPC functions in supabase/schema.sql), or — with no config — a local demo store.
 */
(function () {
  const cfg = window.KX_CONFIG || {};
  const LIVE = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  /* Daddy tests an app with 雅格's or 孔明's account (started on his home page, for this tab only: sessionStorage kx-try).
   * The page sees the child's own data, but nothing is kept: the server undoes every call (try_call), and what the page
   * stores on this computer goes to a separate place that is thrown away when he is back on his home page. */
  const DEMO0 = 'kx-demo-db-v1', TRY = (() => {
    try {
      const real = window.localStorage, SS = sessionStorage, P = 'kxt:'; let t = null; try { t = JSON.parse(SS.getItem('kx-try') || 'null'); } catch (e) { t = null; }
      if (!t || !/\/apps\//.test(location.pathname)) { Object.keys(SS).filter(k => k.startsWith(P) || k === 'kx-try').forEach(k => SS.removeItem(k)); if (t && window.indexedDB) indexedDB.deleteDatabase('blockplanet-' + t.kid.username + '~try'); return null; }
      const mem = new Map(); Object.keys(SS).filter(k => k.startsWith(P)).forEach(k => mem.set(k.slice(P.length), SS.getItem(k)));
      const own = k => k === DEMO0 || /^kx-(voice-base|coach-voice)$/.test(k), shim = {
        getItem: k => own(k) ? real.getItem(k) : mem.has(String(k)) ? mem.get(String(k)) : null,
        setItem: (k, v) => { if (own(k)) return real.setItem(k, v); mem.set(String(k), String(v)); try { SS.setItem(P + k, String(v)); } catch (e) { /* full: kept until the page closes */ } },
        removeItem: k => { mem.delete(String(k)); SS.removeItem(P + k); }, clear: () => { mem.clear(); }, key: i => [...mem.keys()][i] || null, get length() { return mem.size; } };
      Object.defineProperty(window, 'localStorage', { value: shim, configurable: true }); if (window.localStorage !== shim) throw new Error('no separate storage');
      if (!mem.has('kx-session-v1')) shim.setItem('kx-session-v1', JSON.stringify({ token: t.token, kid: t.kid })); return t;
    } catch (e) { console.error(e); try { if (sessionStorage.getItem('kx-try')) { sessionStorage.removeItem('kx-try'); location.replace('../../index.html'); } } catch (x) { /* none */ } return null; }
  })();

  const APPS = [
    { id: 'pinyin', name: '拼音练习', en: 'Pinyin Practice', emoji: '🔤', path: 'apps/pinyin/index.html',
      desc: '每天练拼音,自己标声调', color: '#4E9A2E', only: ['joshuagao', 'april'],
      names: { april: 'Pinyin Practice' }, ens: { april: '拼音练习' }, descs: { april: 'Practise pinyin and tones every day' } },
    { id: 'rightbrain', name: '孔明右脑开发', en: 'Right-Brain Training', emoji: '🧠', path: 'apps/rightbrain/index.html',
      desc: '小游戏:看、记、画、想象 · 每个游戏 3 分', color: '#3F6FB5', only: ['joshuagao', 'guowenyu', 'clarisse'],
      names: { guowenyu: '右脑开发', clarisse: 'Right-Brain Training' }, descs: { clarisse: 'Mini games: look, remember, draw, imagine · 3 points each' }, ens: { clarisse: 'Brain games' } },
    { id: 'reading', name: 'Joshua Daily Reading', en: 'Read aloud · Words · Spelling · Questions', emoji: '📖',
      path: 'apps/reading/index.html', desc: 'One story a day: read it aloud, then 3 quizzes', color: '#B5651D',
      only: ['joshuagao', 'clarisse'], names: { clarisse: 'Clarisse Daily Reading' } },
    { id: 'cnreading', name: '孔明一二年级每日一读', en: '认字 · 朗读 · 词语 · 拼音 · 阅读理解', emoji: '📗',
      path: 'apps/cnreading/index.html', desc: '每天一篇 300 字左右的短文:认字、朗读录像、再做练习', color: '#9b3d6b',
      only: ['joshuagao'] },
    { id: 'joshcomp', name: 'Joshua Comprehension', en: 'Read · 6 choose + 2 write', emoji: '📖', path: 'apps/joshcomp/index.html',
      desc: 'One story a day: read it, then answer 8 questions (2 in your own words)', color: '#d9682b', only: ['joshuagao', 'april'],
      names: { april: 'Daily Comprehension' }, ens: { april: 'Read · 4 questions' }, descs: { april: 'One short story a day: read it, then answer 4 questions' } },
    { id: 'rbteen', name: '雅格右脑开发', en: 'Right-Brain Training · Level up', emoji: '🧠', path: 'apps/rbteen/index.html',
      desc: '7 brain games that get harder as you improve · pass 3 for the first 9 points, up to 17', color: '#2F5FA8', only: ['jacobgao'] },
    { id: 'jcomp', name: 'Jacob Daily Comprehension', en: 'Read · 8 questions', emoji: '📰', path: 'apps/jcomp/index.html',
      desc: 'One article a day: read it, then answer 8 questions', color: '#0F6E8C', only: ['jacobgao'] },
    { id: 'bible', name: 'Jacob Daily Bible', en: 'Pray · Read · 8 questions', emoji: '✝️', path: 'apps/bible/index.html',
      desc: 'One chapter a day, Genesis to Revelation: 1½ minutes of prayer, read along, then 8 questions', color: '#7a4e1d', only: ['jacobgao'] },
    { id: 'chess', name: 'J&J Chess', en: 'Lesson · puzzles · play your brother', emoji: '♞', path: 'apps/chess/index.html',
      desc: 'A lesson, puzzles and one game a day at your own level, exam games, and matches against your brother · up to 10 points, never a deduction', color: '#1f5f43', only: ['jacobgao', 'joshuagao'] },
    { id: 'typing', name: 'Ten Fingers', en: 'Touch typing · 24 levels', emoji: '⌨️', icon: 'icons/typing.svg', path: 'apps/typing/index.html',
      desc: 'Learn to type with ten fingers. Pass the last ten levels for 10 points, up to 3 rounds a day. Never a deduction', color: '#2b3942', only: ['jacobgao', 'joshuagao'] },
    { id: 'cube', name: 'Cube Coach', en: 'Leaf cube · 2×2 · 3×3', emoji: '🧊', icon: 'icons/cube.svg', path: 'apps/cube/index.html',
      desc: 'Learn or train with a real cube in your hand. Get better and get points: up to 15 a day. Never a deduction', color: '#1c4fa8', only: ['jacobgao', 'joshuagao'] },
    { id: 'abacus', name: '孔明珠心算', en: 'Abacus · in your head · flash', emoji: '🧮', icon: 'icons/abacus.svg', path: 'apps/abacus/index.html',
      desc: 'Every Monday and Thursday, about 12 minutes: sums with the beads, then only in your head · up to 20 points', color: '#1f4d3f', only: ['joshuagao'] },
    { id: 'cnwrite', name: '孔明每日认读写', en: 'Read · know · write Chinese', emoji: '✍️', icon: 'icons/cnwrite.svg', path: 'apps/cnwrite/index.html',
      desc: '每天读几句话，认字、懂意思，在田字格里写字、写词、写句子。全部做完 20 分', color: '#2f7a55', only: ['joshuagao'] },
    { id: 'huawen', name: '雅格每日华文', en: 'Read · understand · write Chinese', emoji: '📜', icon: 'icons/huawen.svg', path: 'apps/huawen/index.html',
      desc: '每天一篇中二到中三水平的短文：朗读、理解、词义，再写字、写词、默写一句。全部做完 15 分', color: '#31577a', only: ['jacobgao'] },
    { id: 'doudizhu', name: '斗地主', en: 'Card game · 残局 · 记牌', emoji: '🃏', icon: 'icons/doudizhu.svg', path: 'apps/doudizhu/index.html',
      desc: '和电脑打，也可以三个人一起打。每天练一练脑子，越打越厉害', color: '#1f6b57', only: ['jacobgao', 'joshuagao', 'esther', 'daddy'] },
    { id: 'patience', name: 'Slow Garden', en: 'Wait calmly · 3 minutes', emoji: '🌱', icon: 'icons/patience.svg', path: 'apps/patience/index.html',
      desc: 'Grow a flower without hurrying, and carry water with slow hands. The longer you can wait, the rarer the flower', color: '#2c5a7a', only: ['joshuagao'] },
    { id: 'sls', name: 'SLS', en: 'Student Learning Space · school', emoji: '🏫', icon: 'icons/sls.svg', path: 'apps/sls/index.html',
      desc: 'Your school lessons and homework on SLS. Opens in its own window in the Mac app', color: '#0f5c8c', only: ['jacobgao', 'joshuagao'] },
    { id: 'gclass', name: 'Google Classroom', en: 'Classes and homework · school', emoji: '📚', icon: 'icons/gclass.svg', path: 'apps/gclass/index.html',
      desc: 'Your classes, files and homework. Opens in its own window in the Mac app', color: '#2f6b4f', only: ['jacobgao'] },
    { id: 'browser', name: 'Jacob Browser', en: 'Websites · 15 free minutes a day', emoji: '🌐', icon: 'icons/browser.svg', path: 'apps/browser/index.html',
      desc: 'Search and open websites in a window of its own in the Mac app. 5 points give 1 minute', color: '#7a3b1d', only: ['jacobgao'] },
    { id: 'jbible', name: 'Daily Bible Studies', en: 'Pray · Story · 6 questions', emoji: '✝️', path: 'apps/jbible/index.html',
      desc: 'One Bible story a day in Primary 3–4 English: prayer, read along, then 6 questions', color: '#7b4fa3', only: ['joshuagao', 'clarisse', 'natalie'] },
    { id: 'gridteen', name: 'Gravity Grid', en: 'Falling blocks · 3 levels', emoji: '🧱', path: 'apps/blockdrop/index.html?g=teen',
      desc: '3 levels × 3 minutes, faster each time · beat all 3 for 10 points', color: '#3b2f8f', only: ['jacobgao'] },
    { id: 'blockplanet', name: 'Joshua Minecraft', en: 'Dig, build, explore', emoji: '🟩', icon: 'icons/joshua-minecraft.svg', path: 'apps/blockplanet/index.html',
      desc: 'Dig, build and explore your own world · 1 point = 1 minute', color: '#2f9c8f', only: ['joshuagao', 'jacobgao'], names: { jacobgao: '雅格的世界' }, icons: { jacobgao: 'icons/jacob-ride.svg' }, descs: { jacobgao: 'Dig, build, ride and skate in your own world · 1 point = 1 minute' }, ens: { jacobgao: 'Your own Singapore' } },
    { id: 'beatleap', name: 'Beat Leap', en: 'Jump to the beat', emoji: '🟩', path: 'apps/beatleap/index.html',
      desc: 'Jump, fly and roll to the music. Unlock play time with your points: 1 point = 1 minute', color: '#5a2fd6', only: ['joshuagao', 'jacobgao'] },
    { id: 'minecraft', name: 'Minecraft Education', en: 'Build and explore · on the Mac', emoji: '⛏️', path: 'apps/minecraft/index.html',
      desc: 'Unlock play time with your points: 1 point = 1 minute. When the time is up, the screen is covered', color: '#3d8b37', only: ['joshuagao', 'jacobgao'], names: { jacobgao: 'Minecraft' } },
    { id: 'dropkid', name: 'Rainbow Block Drop', en: 'Falling blocks · 3 levels', emoji: '🌈', path: 'apps/blockdrop/index.html?g=kid',
      desc: '3 levels × 3 minutes · beat all 3 for 10 points', color: '#e0457f', only: ['joshuagao'] },
    { id: 'jg2', name: 'Jacob SSP S3-S4 Studies', en: 'Sec 3 & 4 · 6 subjects', emoji: '🎓', path: 'apps/jg2/index.html',
      desc: 'Syllabus-aligned notes and MCQs: English, Maths, Science, Humanities, NFS · review and mock tests', color: '#3b3f9e', only: ['jacobgao'] },
    { id: 'focus', name: 'Daily Focus Training', en: 'Pray · focus games · listen · think', emoji: '🎯', path: 'apps/focus/index.html',
      desc: '25–30 minutes a day: train your focus, then listen to a 5-minute lesson and answer', color: '#e0457f', only: ['jacobgao'] },
    { id: 'journal', name: 'Daily Journal', en: 'Write every day', emoji: '📔', path: 'apps/journal/index.html',
      desc: 'Write about your day · read and edit old entries', color: '#8a5cc2', only: ['joshuagao', 'jacobgao', 'clarisse', 'april', 'natalie'] },
    { id: 'kmgeo', name: 'World Explorer', en: 'Geography · 12 lessons', emoji: '🌍', path: 'apps/kmgeo/index.html',
      desc: 'Learn about our world, lesson by lesson · listen, read, then 8 quiz questions', color: '#0b7a75', only: ['joshuagao', 'clarisse', 'april'] },
    { id: 'kmexam', name: '孔明 Exam Papers', en: 'P3 Maths · P3 Science · P2–P3 English · 高级华文', emoji: '📝', path: 'apps/kmexam/index.html',
      desc: 'Practice papers, all multiple choice · score 92% to master a paper', color: '#2f5fb3', only: ['joshuagao'] },
    { id: 'vcall', name: 'Family Videocall/Chat', en: 'Calls · chat · share screen · draw', emoji: '📞', path: 'apps/vcall/index.html',
      desc: 'Video call Mummy, voice call Daddy, chat with each of them or the whole family · no points, never a deduction', color: '#e4572e', only: ['joshuagao', 'jacobgao', 'esther', 'daddy', 'april', 'natalie'],
      names: { april: 'Videocall/Chat with Joshua', natalie: 'Videocall/Chat with Joshua' }, descs: { april: 'Call Joshua, or chat with Joshua: text, voice, photos, round videos, files, drawings · no points, never a deduction', natalie: 'Call Joshua, or chat with Joshua: text, voice, photos, round videos, files, drawings · no points, never a deduction' } },
    { id: 'mathmine', name: 'Speed Math Mine', en: '+ − × ÷ · beat the clock', emoji: '⛏️', path: 'apps/mathmine/index.html',
      desc: '4 tunnels + Match-Up a day: answer fast, dig to Diamond · 3 points each', descs: { joshuagao: '4 tunnels + Match-Up a day: answer fast, dig to Diamond · 15 points, only when all 5 are finished' }, names: { joshuagao: 'Speed Math Mine' }, color: '#6b4a2b', only: ['joshuagao', 'clarisse'] },
    { id: 'babastory', name: '爸爸讲故事', en: '听故事 · 逐词高亮 · 4 道选择题', emoji: '🌙', path: 'apps/babastory/index.html',
      desc: '挑一个故事听,听完答 4 道题:听完新故事 +1 · 全对 +4', color: '#1f2a4d', only: ['joshuagao', 'jacobgao', 'esther', 'daddy', 'april', 'natalie'], names: { april: '孔明的故事', natalie: '孔明的故事' } },
    { id: 'jlibrary', name: 'Jacob Library', en: 'Classic books · listen and read along', emoji: '📚', path: 'apps/jlibrary/index.html',
      desc: 'One chapter every day, or −5 · +2 points for each section finished', color: '#4a5568', only: ['jacobgao', 'esther', 'daddy'] },
    { id: 'horrible', name: 'Horrible Science', en: 'Read along with the audiobook · 5 questions', emoji: '🧪', path: 'apps/horrible/index.html',
      desc: 'One section a day from the contents page · listen and read along, then get all 5 questions right for 6 points · never a deduction', color: '#2d6a1f', only: ['joshuagao', 'jacobgao', 'april'] },
    { id: 'engstar', name: 'Daily English Star', en: 'Grammar · editing · listening · writing', emoji: '⭐', path: 'apps/engstar/index.html',
      desc: 'Primary 1 to 4 English, step by step: a short lesson, a mixed review and one writing step a day', color: '#2f62d9', only: ['joshuagao', 'april'] },
    { id: 'social', name: 'SocialX', en: 'Practise talking with people · 20 minutes', emoji: '💬', icon: 'icons/social.svg', path: 'apps/social/index.html',
      desc: 'Once a week: read a situation, learn one skill, talk with people played by an AI, and get your report · up to 15 points', color: '#16323a', only: ['jacobgao'] },
    { id: 'jwrite', name: 'Jacob English Writing', en: 'Compositions with teacher marking', emoji: '🖋️', path: 'apps/jwrite/index.html',
      desc: 'Due every Monday, Friday and Sunday: write, get it marked, rewrite until you reach 60 · up to 15 points', color: '#1f4f82', only: ['jacobgao'] },
  ];
  /** Steps of a Daily Reading lesson and the points each earns (once per lesson). */
  const READING_STEPS = [
    { id: 'read', en: 'Read aloud', points: 5 }, { id: 'comp', en: 'Comprehension', points: 8 }, // right after reading: he still remembers the story
    { id: 'vocab', en: 'Word meanings', points: 6 }, { id: 'spell', en: 'Spelling', points: 6 },
  ];
  /** Steps of a 孔明一二年级每日一读 lesson and the points each earns (once per lesson). */
  const CN_READING_STEPS = [
    { id: 'listen', zh: '认字', emoji: '👀', points: 3 }, { id: 'read', zh: '朗读', emoji: '🎥', points: 7 },
    { id: 'comp', zh: '阅读理解', emoji: '🤔', points: 9 }, // right after reading: he still remembers the story
    { id: 'vocab', zh: '词语', emoji: '🔤', points: 8 }, { id: 'pinyin', zh: '拼音', emoji: '✏️', points: 8 },
  ];
  /** Steps of a Jacob Daily Comprehension lesson and the points each earns (once per lesson). */
  const JCOMP_STEPS = [{ id: 'read', en: 'Read', points: 1 }, { id: 'comp', en: 'Comprehension', points: 8 }];
  const JOSHCOMP_STEPS = [{ id: 'read', en: 'Read', points: 2 }, { id: 'comp', en: 'Questions', points: 8 }];
  /** Joshua: up to 15 points a story from 28 December (reading 3, questions 12); April keeps 10. */
  const joshcompSteps = u => (u || ((KX.session() || {}).kid || {}).username) === 'joshuagao' ? JOSHCOMP_STEPS.map(x => ({ ...x, points: { read: 3, comp: 12 }[x.id] })) : JOSHCOMP_STEPS;
  /** Steps of a Jacob Daily Bible chapter and the points each earns (once per chapter). */
  /** Daily Focus Training (雅格): every step is worth double since 27 Dec 2026, 20 points a day at most (cap below); 10 points finish the day. */
  const FOCUS_STEPS = [{ id: 'pray', en: 'Prayer', points: 4 }, { id: 'games', en: 'Focus games', points: 10 }, { id: 'listen', en: 'Listen & answer', points: 10 },
    { id: 'deep', en: 'Deep dive', points: 6 }, { id: 'write', en: 'Think & write', points: 10 }];
  const BIBLE_STEPS = [{ id: 'pray', en: 'Prayer', points: 1 }, { id: 'read', en: 'Read', points: 2 }, { id: 'comp', en: 'Questions', points: 5 }];
  const JBIBLE_STEPS = [{ id: 'pray', en: 'Prayer', points: 1 }, { id: 'read', en: 'Story', points: 2 }, { id: 'comp', en: 'Questions', points: 5 }];   // 孔明 Daily Bible Studies, once per story
  /** Points rules (the database applies them: supabase/update_4_points.sql). */
  const RULES = {
    start: '2026-12-22', starMin: 4, starBonus: 20, missed: -2,
    missedBy: { focus: -10, jcomp: -10, jg2: -10 },                                         // apps that lose more than 2 when not done
    from1223: { day: '2026-12-23', optional: ['gridteen', 'dropkid'], need: { focus: 10, jg2: 25 }, missedBy: { focus: -15, jg2: -10 }, missedKid: { joshuagao: -3, clarisse: -3, april: -3 } },   // rules from 23 Dec 2026
    from1225: { day: '2026-12-25', missedKid: { clarisse: -1, april: -1 } },   // supabase update_40: 1 point for each app not done
    from1224: { day: '2026-12-24', jg2: { full: 20, low: -30, miss: -15 }, cap: { rbteen: 17, bible: 8, jcomp: 9, focus: 20 } },   // from 24 Dec 2026: SSP 20–24 points −15, under 20 −30; most points a day per app (supabase update_28)
    kmexam: { from: '2026-12-25', days: [2, 5] },   // 孔明 Exam Papers: only the days in the plan count (every Tuesday and Friday, or as the parent changed it; supabase update_42)
    babastory: { need: 1, from: '2026-12-25', kid: 'joshuagao', missed: -2 },   // 孔明: one new story a day (from 27 Dec with its 4 questions right); a bonus app for the others
    strict: { from: '2026-12-27', kid: 'joshuagao', apps: ['reading', 'cnreading', 'babastory'] },   // 孔明: done for the day only when the questions are done too (database: app_strict, app_done)
    horrible: { need: 6, missed: 0 },   // Horrible Science: 6 points a chapter, never a deduction (25 Dec 2026)
    jbible: { from: '2026-12-26', fromKid: { joshuagao: '2026-12-25' } }, engstar: { from: '2026-12-26', fromKid: { joshuagao: '2026-12-25' } }, jwrite: { from: '2026-12-27', days: [1, 5, 0], missed: -15 }, social: { from: '2027-01-01', days: [0], missed: -10 }, abacus: { from: '2027-01-04', days: [1, 4], missed: -15 }, cnwrite: { from: '2027-01-02', missed: -10 }, huawen: { from: '2027-01-02', missed: -10 }, typing: { from: '2027-01-01', days: [2, 5], kid: 'joshuagao' },   // supabase update_37: English Star counts from 26 Dec; Jacob's writing is due Mon, Fri, Sun
    starPct: { joshuagao: 70, jacobgao: 80 }, starPctDefault: 70,   // share of active apps that need 4+ points
    finishedNeed: { kmgeo: 12, kmexam: 44 },                          // apps that can be finished (then they stop counting)
    streak: [[3, 10], [7, 30], [14, 50], [30, 100]], streakEvery: [30, 100],      // streak rewards (days in a row with 40+ points)
    streakPts: 40,                                                                  // a streak day = 40+ points (apps + Parent rewards − deductions)
    journalEvery: [[7, 15], [30, 50]],                                             // journal streak: every 7th day +15, every 30th +50
    text: [
      '⭐ Every app gives points as usual — each time you earn some, a star flies to your score.',
      '🌟 Star Day: get 4 or more points in most of your apps in one day → +20 bonus. Joshua: at least 70% of your apps. Jacob: at least 80% of your apps.',
      '🏁 Finished apps (all 12 World Explorer lessons, or all 44 Exam Papers at 92%+) no longer count — no deduction and not part of the Star Day count.',
      '💬 SocialX (Jacob): one practice talk a week, any day until Sunday. Up to 15 points. Not finished by Sunday 23:59: −10. A second one in the same week: up to 5 points.',
      '✍️ Daily Journal: they write, the AI teacher marks it at once, they improve it and type it again. The points come only after that. Jacob: a blank page without prompts, one whole piece of at least 68 words, no recordings. Joshua: 20 words at Primary 2 level, one day writing, the next day recording.',
      '⭕ Progress chart: Pinyin, Daily Reading, Comprehension, World Explorer, Speed Math, Journal, Daily English Star and Daily Bible Studies count only when every step is finished. Other apps count from 4 points (Focus Training from 10, SSP Studies from 15).',
      '✅ 4 or more points in an app that day keeps it safe tonight. ⚠️ Every app with fewer than 4 points → Joshua −3, Jacob −2 (no app done at all → that × number of apps). Jacob Daily Comprehension under 4 points → −10. One of SSP (15 points) or Focus Training (10 points) every day; neither done → −21 once (−15 until 27 December).',
      '📖 Joshua Comprehension: up to 15 points a story from 28 December: reading 3, the 8 questions 12.',
      '⭐ Daily English Star (Joshua): up to 35 points a day from 27 December: lesson 14 · mixed review 9 · one writing step 12 (more writing on the same day: 5). After every 3 lessons a 35-minute revision test, up to 23 points, replaces the lesson and the review. 📕 每日一读: 35 points a lesson (认字 3, 朗读 7, 词语 8, 拼音 8, 阅读理解 9). Under 4 points on its day → −3.',
      '✝️ Daily Bible Studies (Joshua): prayer 1 · story 2 · questions 5. Under 4 points → −3, from 25 December.',
      '📝 孔明 Exam Papers (Joshua): one paper every Tuesday and Friday, chosen for you, with the subjects in turn: Maths, English, Higher Chinese. You may do it up to a week early. With mistakes, the paper counts only when the retry list is finished (2 new questions for each mistake, 3 rounds at most); the list gives +1 for every 4 right answers, up to +3, and never more than 15 with the paper. Not finished with 4 or more points by the end of its day → −3. No deduction on other days. Mum and Dad can change the subject or the day, or add a paper.',
      '🖋️ Jacob English Writing: due every Monday, Friday and Sunday, and it may be written early. Score 60–69 → 12 · 70–79 → 13 · 80–89 → 14 · 90 or more → 15 points. Not at 60 by the end of the due day → −15. No deduction on other days. First piece: Sunday 27 December.',
      '🧱 Falling-block games (Gravity Grid, Rainbow Block Drop) are a free bonus: clear all 3 levels for +4. Never a deduction, and not part of the Star Day count.',
      '🎯 SSP S3-S4 Studies: one set a day, 10 steps in a fixed order (every subject, shuffled daily). Each section = a lesson + 5 questions → +3 at once, then one short round of retry questions → +1 more, up to 40. The next section opens without the retry. The goal is 15 points.',
      '🔝 Most points a day for Jacob: Right-Brain Training 17 · Daily Bible 8 · Daily Comprehension 9. In Right-Brain Training only games really played earn points; Box Breathing is a warm-up without points.',
      '⏱ Right-brain speed games (Joshua: Number Hunt · Jacob: Schulte Table and Mental Rotation) have a target time: the average of your three best times until 3 January 2027, then 5% faster every Monday. Slower than the target = no points, but you can try again.',
      '🎯 Daily Focus Training: every module is worth double, 20 points a day at most. Points come with a finished quiz: 10 after Module 3, 16 after Module 4, 20 after Module 5. A wrong question is explained and swapped once for a new one, then you go on. Listening alone earns nothing.',
      '🔥 Streak: every day with 40 or more points (from apps and Parent rewards, minus Parent deductions) keeps your streak going. Miss 40 and it starts again. Rewards: day 3 +10 · day 7 +30 · day 14 +50 · day 30 +100 · then every 30 days +100.',
      '📔 Journal streak (journal days in a row): every 7th day +15 · every 30th day +50 more.',
      '📞 Family Videocall/Chat: calling and writing give no points and never a deduction. In a video call Mummy can give 2 points or take 2 points away.',
      '🎈 Free apps, never a deduction and not part of the Star Day count: Beat Leap, Minecraft, Joshua Minecraft and Jacob’s “雅格的世界” (they cost 1 point a minute), Horrible Science (+6 a chapter), Jacob Library (+2 a section; its daily chapter is below), 爸爸讲故事 (Jacob), Videocall/Chat and the falling-block games.',
      '🌙 爸爸讲故事: each new story heard to the end +1, all 4 questions right +4. Joshua: one new story every day with its 4 questions right, or −2. Jacob: a bonus app, never a deduction.',
      '📚 Jacob Library (Jacob): finish at least one chapter every day, from 27 December. No chapter finished by 23:59 → −5. The goal of the week is 3 or more chapters of the same book.',
      '📅 The plan. Joshua: Daily English Star every Tuesday, Thursday and Saturday; on Monday, Wednesday and Friday Daily Reading and Comprehension take turns. The day is set for him; the others cost nothing that day. Chinese reading on Wednesday, Saturday and Sunday. Jacob: SSP (15 points) or Focus Training every day, his choice; the Journal every day, 68 words, +14 points. 28 December to 3 January: Joshua’s right-brain training with 3 games he picks.',
      '🎮 Unlocking a game needs at least 50 points for Jacob and Joshua (30 for others). When their total falls below 50, they must earn at least 30 new points and have more than 75 in all before the next unlock (from 1 January 2027; before: 25 new points).',
      '🎒 School list (Jacob and Joshua, school days from 2 pm): every item gives its points when it is ticked. Not ticked by the end of the day: the same points are lost. Ticked but not done: −100. The other apps open when the list is finished.',
      '⭐ Daily English Star, Joshua, from 2 January 2027: 38 points for the whole day (lesson, mixed review, find and fix, one writing step). Nothing is paid until every part is finished. The revision test after every 3 lessons: 18 questions, 20 minutes.',
      '⛏️ From 28 December: when 60% of today’s apps are done, 30 free minutes of Minecraft are added by themselves, once a day. No points are used.',
      '📋 From 31 December, below 50 points in all: the important tasks come first, one after the other, and only the one whose turn it is gives points. Joshua: the English app of the day → 每日一读 or the exam paper of the day → Pinyin. Jacob: SSP or Focus Training → Daily Comprehension → English Writing on its days. Other apps stay open: the points of tasks that are due today wait and come when the important ones are done; games and free apps give none. With 50 points or more every app counts as usual. Jacob and Joshua, from 2 January 2027: the same order also holds from 50 points on, as long as they still have to earn points before they can unlock a game; chess and other easy points count only after the important tasks.',
      '🎁 Mum and Dad can add reward points or take points away.',
      '🚗 Daddy\'s Drive 爸爸接送 (Jacob): each one-way trip costs 30 points.',
      '💵 Spend points: 10 points = $1 · 1 point = 1 minute of screen time (from 25 December).',
      '🕛 Every night at 23:59:59 (Singapore time) the day is counted: −3 (Joshua) / −2 (Jacob) for each app under 4 points (Jacob: Comprehension −10, SSP or Focus −21 when neither is done, no chapter read in Jacob Library −5, English Writing −15 on its days), Star Day bonus and streak rewards. Your total can go below zero.',
    ],
  };
  const JOURNAL_PTS = { jacobgao: 14 };   // 10 for everyone else
  const JOURNAL_MIN = { jacobgao: 68, joshuagao: 20, clarisse: 20, april: 20, natalie: 20 }, JOURNAL_MAX = { clarisse: 40, april: 40, natalie: 40 };   // a child with a maximum types only: no recordings, English words only (kids.settings.journal)
  /** Look of the home page and the points effect per child ('trainer' = 雅格's creature-trainer theme, original artwork). */
  const THEMES = { jacobgao: 'trainer', joshuagao: 'blocks' };
  /** Daily no-phone times (24-hour clock) shown in the top bar. */
  const NO_PHONE = { jacobgao: [['14:00', '17:15'], ['21:50', '07:00']] };
  /** What parents can add or take away on the parent page. */
  const ADJUST = {
    reward: [
      { id: 'exam', label: 'Good exam result' }, { id: 'mustdo', label: 'Daily must-do list' },
      { id: 'competition', label: 'Good competition result' }, { id: 'selflearn', label: 'Learned something new on his own' },
      { id: 'chores', label: 'Housework / chores' }, { id: 'piano', label: 'Piano practice' },
      { id: 'reading', label: 'Reading books' }, { id: 'rubik', label: "Rubik's Cube" }, { id: 'cups', label: 'Cup stacking (shown to Dad)', only: ['joshuagao'] },
      { id: 'mumclass', label: 'Class with Mum' }, { id: 'mumcall', label: 'Video call with Mum' }, { id: 'mum', label: 'Points from Mummy' }, { id: 'cycling', label: 'Cycling (1 km = 10 points)', unit: 'km', per: 10 },
      { id: 'other', label: 'Other' },
    ],
    deduct: [
      { id: 'rude', label: 'Misbehaviour (e.g. no manners, rude to Dad or Mum)' }, { id: 'phone', label: 'Phone not handed in on time' },
      { id: 'absent', label: 'Missed a class or training' }, { id: 'mumcall', label: 'Video call with Mum' }, { id: 'mum', label: 'Points from Mummy' },
      { id: 'drive', label: "Daddy's Drive 爸爸接送 (one way = 30 points)", unit: 'trips', per: 30, only: ['jacobgao'] }, { id: 'other', label: 'Other' },
    ],
    redeem: [
      { id: 'screen', label: 'Screen time (1 minute = 1 point)', unit: 'minutes', per: 1 },   // first = preselected (used most)
      { id: 'cash', label: 'Cash ($1 = 10 points)', unit: '$', per: 10 },
    ],
  };
  /** Apps a parent may give this child (some apps are for one child only). */
  const appsFor = username => APPS.filter(a => !a.only || a.only.includes(username))
    .map(a => (a.names && a.names[username]) ? Object.assign({}, a, { name: a.names[username], desc: (a.descs || {})[username] || a.desc, en: (a.ens || {})[username] || a.en, icon: (a.icons || {})[username] || a.icon }) : a);
  /** Children whose every screen is English only (KX.EN). The login page remembers it after they log out. */
  const EN_KIDS = ['clarisse'];
  const EN_TEXT = [
    '⭐ Every app gives points — each time you earn some, a star flies to your score.',
    '⭕ Progress chart: Daily Reading, World Explorer, Speed Math and Journal count only when every step is finished. Other apps count from 4 points.',
    '✅ 4 or more points in an app that day keeps it safe tonight. ⚠️ Every app with fewer than 4 points → −1.',
    '🌟 Star Day: get 4 or more points in at least 70% of your apps in one day → +20 bonus.',
    '🔥 Streak: every day with 40 or more points keeps your streak going. Rewards: day 3 +10 · day 7 +30 · day 14 +50 · day 30 +100 · then every 30 days +100.',
    '📔 Daily Journal: 20 to 40 English words a day → +10. Journal streak: every 7th day in a row +15 · every 30th day +50 more.',
    '🏁 When all 12 World Explorer lessons are finished, that app no longer counts — no deduction.',
    '🕛 Every night at 23:59:59 (Singapore time) the day is counted. Your total can go below zero.',
  ];

  /** Points rules shown to April (her own apps only). */
  const APRIL_TEXT = [
    EN_TEXT[0],
    '⭕ Progress chart: Pinyin, Daily Comprehension, World Explorer, Journal and Daily English Star count only when every step is finished. Other apps count from 4 points.',
    '✅ 4 or more points in an app that day keeps it safe tonight. ⚠️ Every app with fewer than 4 points → −1. Horrible Science: a bonus app, never a deduction.',
    EN_TEXT[3], EN_TEXT[4], EN_TEXT[5], EN_TEXT[6],
    '⭐ Daily English Star: lesson 6 · mixed review 4 · one writing step 5. On Saturday (or Sunday) the 35-minute revision test, up to 10 points, replaces the lesson and the review. It counts from 26 December.',
    '📞 Videocall/Chat with Joshua: no points and never a deduction.',
    '🌙 孔明的故事: a bonus app — each new story +1, all 4 questions right +4. Never a deduction.',
    EN_TEXT[7],
  ];

  /** Points rules shown to Natalie (her own apps only). */
  const NATALIE_TEXT = [
    EN_TEXT[0],
    '⭕ Progress chart: Daily Bible Studies and Journal count only when every step is finished.',
    '💚 You only earn points. An app you did not do never takes points away.',
    '🌟 Star Day: get 4 or more points in both Daily Bible Studies and Daily Journal in one day → +20 bonus.', EN_TEXT[4], EN_TEXT[5],
    '✝️ Daily Bible Studies: prayer 1 · story 2 · questions 5, once per story.',
    '🌙 孔明的故事: each new story +1, all 4 questions right +4.',
    '📞 Videocall/Chat with Joshua: for fun, no points.',
    '🕛 Every night at 23:59:59 (Singapore time) the day is counted and the bonuses are added.',
  ];

  /* Per-child app settings (parents change them on the parent page). */
  const RB_GAMES = [
    { id: 'breathe', name: 'Calm Breathing', emoji: '🫧' }, { id: 'flash', name: 'Flash Cards / Picture Film', emoji: '⚡' },
    { id: 'photo', name: 'Photo Memory / Memory House', emoji: '📸' }, { id: 'schulte', name: 'Number Hunt', emoji: '🔢' },
    { id: 'match', name: 'Shape Lab', emoji: '🪞' }, { id: 'mandala', name: 'Mandala / Dot Cards', emoji: '🌸' },
    { id: 'imagine', name: 'Imagination Trip / Mind Path', emoji: '🌈' },
  ];
  const DEFAULTS = {
    pinyin: { count: 20, picture: true, sound: true },
    rightbrain: { games: RB_GAMES.map(g => g.id), voice: true },
  };
  /** Settings for one app, with defaults filled in. */
  function settingsFor(all, app) {
    const mine = (all && all[app]) || {};
    return Object.assign({}, DEFAULTS[app] || {}, mine);
  }

  const pad = n => String(n).padStart(2, '0');
  /* "Today" is the date in Singapore by the SERVER's clock (the nightly settle uses the same), never this device's own
   * time zone or clock. dayKey(someDate) still formats a given date as it is (for date arithmetic). */
  const SKEW_KEY = 'kx-clock-skew';
  let skew = 0; try { skew = Number(localStorage.getItem(SKEW_KEY)) || 0; } catch (e) { /* ignore */ }
  const SG_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' });
  const nowMs = () => Date.now() + skew;
  const dayKey = d => d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : SG_DAY.format(new Date(nowMs()));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  /* ---------- Supabase RPC ---------- */
  async function rpc(fn, args) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
        method: 'POST', keepalive: fn === 'kid_here', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey,
                   Authorization: `Bearer ${cfg.supabaseAnonKey}` },
        body: JSON.stringify(args || {}),
      });
      const text = await r.text();
      if (!r.ok) throw new Error(`${fn}: ${r.status} ${text.slice(0, 200)}`);
      return text ? JSON.parse(text) : null;
    } finally { clearTimeout(timer); }
  }

  /* ---------- Demo store (this browser only) ---------- */
  const DEMO = 'kx-demo-db-v1';
  function demoDb() {
    const db = ls.get(DEMO, null);
    if (db) {   // older demo data: add the host login for the video call
      if (!db.kids.some(k => k.username === 'esther')) { db.kids.push({ username: 'esther', display_name: 'Esther', chinese_name: '', pw: null, apps: ['vcall'], settings: { role: 'host' } });
        db.kids.forEach(k => { if (k.username !== 'esther' && !k.apps.includes('vcall')) k.apps.push('vcall'); }); ls.set(DEMO, db); }
      return db;
    }
    const seed = { kids: [
      { username: 'esther', display_name: 'Esther', chinese_name: '', pw: null, apps: ['vcall'], settings: { role: 'host' } },
      { username: 'joshuagao', display_name: 'Joshua Gao', chinese_name: '孔明', pw: null, apps: ['pinyin', 'rightbrain', 'reading', 'cnreading', 'mathmine', 'dropkid', 'beatleap', 'blockplanet', 'kmexam', 'kmgeo', 'joshcomp', 'engstar', 'jbible', 'journal', 'vcall', 'chess', 'typing', 'cube', 'doudizhu', 'abacus', 'patience', 'sls', 'cnwrite'] },
      { username: 'jacobgao', display_name: 'Jacob Gao', chinese_name: '雅格', pw: null, apps: ['rbteen', 'jcomp', 'bible', 'gridteen', 'beatleap', 'jg2', 'journal', 'focus', 'jwrite', 'social', 'huawen', 'vcall', 'jlibrary', 'blockplanet', 'chess', 'typing', 'cube', 'doudizhu', 'sls', 'gclass', 'browser'] },
    ], sessions: {}, results: [], ledger: [], settled: {}, journal: [] };
    ls.set(DEMO, seed);
    return seed;
  }
  const vcStatus = iso => { const t = Date.parse(iso), n = Date.now(); return n < t - 9e5 ? 'upcoming' : n <= t + 108e5 ? 'open' : 'expired'; };
  const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); const t = new Date(y, m - 1, d + n); return dayKey(t); };
  const countWords = t => (String(t || '').match(/[\u4e00-\u9fff]|[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  /* Demo copy of the database's daily settling (same rules as supabase/update_4_points.sql). */
  const starPct = u => RULES.starPct[u] || RULES.starPctDefault;
  /** Day an app was finished (World Explorer: all 12 quizzes; Exam Papers: all 44 papers at 92%+), or null. */
  function demoFinished(db, k, app) {
    const need = RULES.finishedNeed[app]; if (!need) return null;
    const first = {};
    db.results.filter(r => r.username === k.username && r.app === app).forEach(r => {
      const d = r.detail || {};
      const id = app === 'kmgeo' ? (d.step === 'quiz' && r.points > 0 ? d.lesson : null) : (+d.score >= 92 ? d.paperId : null);
      if (id != null && (!first[id] || r.day < first[id])) first[id] = r.day;
    });
    const days = Object.values(first);
    return days.length >= need ? days.sort().pop() : null;
  }
  /** Day rules per app: optional (never docked), points needed, points lost. Mirrors supabase update_16. */
  const startOf = (app, u) => (RULES[app].fromKid || {})[u === undefined ? ((KX.session() || {}).kid || {}).username : u] || RULES[app].from;   // the first day it counts for this child
  /** Is an exam paper due on this day? Parent page: the days of its last overview; child: the plan in the points status. */
  let EXAM_DAYS = null;
  function examDue(d) {
    if (!LIVE) return demoExam(demoDb()).some(x => x.due === d);
    if (EXAM_DAYS) return EXAM_DAYS.has(d);
    const c = KX.cachedStatus(); return c && c.exam ? c.exam.some(x => x.due === d) : RULES.kmexam.days.includes(new Date(d + 'T12:00:00Z').getUTCDay());
  }
  /* Demo copy of the plan (supabase update_42) */
  const EX_NEXT = { maths: 'english', english: 'hcl', hcl: 'science', science: 'maths' };
  function demoExam(db) {
    const E = db.exam = db.exam || [], t = dayKey(); let made = false;
    for (let i = 0; i < 28; i++) { const d = addDays(t, i); if (!RULES.kmexam.days.includes(new Date(d + 'T12:00:00Z').getUTCDay()) || E.some(x => x.slot === d)) continue;
      const last = E.filter(x => x.slot && x.slot < d).sort((a, b) => a.slot < b.slot ? 1 : -1)[0], s = EX_NEXT[last ? last.base : 'maths']; E.push({ id: E.length + 1, slot: d, base: s, due: d, subject: s, paper: demoPick(db, s) }); made = true; }
    if (made) ls.set(DEMO, db);
    return E.map(x => { const r = db.results.filter(q => q.app === 'kmexam' && (q.detail || {}).plan === x.id && q.day <= x.due), p = Math.max(0, ...r.map(q => q.points)); return { id: x.id, due: x.due, subject: x.subject, paper: x.paper, added: !x.slot, points: p, done: p >= 4, score: r.length ? Math.max(...r.map(q => q.detail.score)) : null, fix: (db.exfix || {})[x.paper] || null }; }).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : a.id - b.id);
  }
  function demoPick(db, s) { for (let n = 1; n <= (s === 'science' ? 8 : 12); n++) { const id = `${s}-${pad(n)}`; if (!db.exam.some(x => x.paper === id) && !db.results.some(r => (r.detail || {}).paperId === id)) return id; } return s + '-01'; }
  /** Apps a parent put away for now: no card on the child's home page, no play time to buy or use. The app stays assigned, so the Mac app keeps the game locked. */
  const PAUSED = { joshuagao: ['minecraft'], jacobgao: ['minecraft'] }, isPaused = (app, u) => (PAUSED[u === undefined ? ((KX.session() || {}).kid || {}).username : u] || []).includes(app);
  /* The week's plan (server: week_plan, app_plan): which apps are due today when the child picks the days or one of two apps.
     Child: today's plan comes with the points status. Parent page: setPlans() with the days of the overview. */
  const WEEK = { from: '2026-12-28', to: '2027-01-03', pick: { joshuagao: 3 } }, inWeek = d => d >= WEEK.from && d <= WEEK.to;
  const SSP = { from: '2026-12-25', need: 15, miss: -15, more: { from: '2026-12-28', miss: -21 } };   // one of SSP or Focus Training a day; SSP counts from 15 points
  let PLANS = null;
  const setPlans = rows => { PLANS = {}; (rows || []).forEach(x => { PLANS[`${x.username}|${x.app}|${x.day}`] = x.plan; }); };
  function planOf(app, d = dayKey(), u) {
    if (PLANS) return PLANS[`${u}|${app}|${d}`] || null;
    if (d !== dayKey() || (u !== undefined && u !== ((KX.session() || {}).kid || {}).username)) return null;
    const c = KX.cachedStatus(), a = c && (c.apps || []).find(x => x.app === app); return (a && a.day === d && a.plan) || null;
  }
  /** One short line for a card or a chip. */
  function planText(p, u) {
    if (!p) return ''; const nm = id => { const a = APPS.find(x => x.id === id) || { name: id }; return id === 'jg2' ? 'SSP' : id === 'focus' ? 'Focus Training' : (a.names || {})[u] || a.name; }, ch = p.choices || [], wk = `${p.have} of ${p.days} days done this week`;
    if (['rota', 'daily', 'dates'].includes(p.kind)) {      // scheduled apps: an app done early shows the date after the one that is already done
      const nx = p.next ? (p.subject ? KX.EXAM_SUBJECTS[p.subject] + ', ' : '') + new Date(p.next + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '';
      if (['extra', 'ahead'].includes(p.state)) return `✓ Done early${nx ? ` · next: ${nx}` : ''}`;
      if (['later', 'rest', 'other'].includes(p.state)) return nx ? `Scheduled: ${nx}` : 'Not scheduled this week';
      if (p.state === 'done') return nx ? `✓ Done · next: ${nx}` : ''; return p.group.length > 1 ? 'Its turn today' : ''; }
    switch (p.state) {
      case 'free': return p.note || 'Free choice';
      case 'skip': return 'Not needed today';
      case 'enough': return `✓ ${wk}`;
      case 'open': return `${wk}, you pick the days`;
      case 'other': return `Not needed today: ${nm(p.other)} is done`;
      case 'turn': return `Today it is ${nm(ch[0])}’s turn`;
      case 'due': return ch.length > 1 ? `Choose one today: ${ch.map(a => nm(a) + (appNeed(a) > RULES.starMin ? ` (${appNeed(a)}+ points)` : '')).join(' or ')}` : p.days < 7 ? `Needed today: ${wk}` : p.note || '';
      default: return p.group.length > 1 ? 'Your choice for today' : p.days < 7 ? wk : '';
    }
  }
  /** Scheduled = it has its own days (taking turns, one of two, papers and writing); not a free bonus app. */
  const isScheduled = (app, d = dayKey(), u) => { const p = planOf(app, d, u); return !!p && ['rota', 'daily', 'dates'].includes(p.kind); };
  /** Taking turns (Jacob: SSP / Focus Training; Joshua: the three English apps): the app that has to be finished first today, before this one opens; '' = open. */
  function turnFirst(app, d = dayKey(), u) { const p = planOf(app, d, u); if (!p || !p.turn || p.turn === app || (p.group || []).length < 2) return ''; const c = KX.cachedStatus(), a = c && (c.apps || []).find(x => x.app === app); return a && a.day === d && a.points > 0 ? '' : p.turn; }
  /** This week's timetable (Joshua): which of the English apps, and Chinese reading, has its turn on which day. */
  function weekStrip(u, d = dayKey()) {
    const en = planOf('reading', d, u), cn = planOf('cnreading', d, u), es = planOf('engstar', d, u), rows = [['English', en], ['Star', es && (es.group || []).length === 1 ? es : null], ['中文', cn], ['Abacus', planOf('abacus', d, u)], ['Typing', planOf('typing', d, u)]].filter(r => r[1] && r[1].kind === 'rota' && r[1].week); if (!rows.length) return null;
    const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, SH = { reading: ['📖', 'Reading'], joshcomp: ['🤔', 'Compre'], engstar: ['⭐', 'Star'], cnreading: ['📕', '每日一读'], abacus: ['🧮', '珠心算'], typing: ['⌨️', 'Typing'] };
    if (!document.getElementById('kx-wk')) { const s = mk('style'); s.id = 'kx-wk'; s.textContent = `.kxwk{margin:0 0 26px;border:1px solid rgba(110,130,150,.45);border-radius:14px;padding:12px 14px;background:rgba(130,150,170,.10);color:inherit}.kxwk b.t{display:block;font:800 15px/1.3 Inter,system-ui,sans-serif;margin:0 0 8px}.kxwk .g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.kxwk .d{border:1px solid rgba(110,130,150,.35);border-radius:10px;padding:6px 3px;text-align:center;font:600 12px/1.3 Inter,system-ui,sans-serif;min-width:0;min-height:74px}.kxwk .d.now{border:2px solid #e0283c;padding:5px 2px}.kxwk .d.now.ok{border-color:#1b8539}.kxwk .d.past{opacity:.62}.kxwk .w{display:block;font-weight:800;margin-bottom:3px}.kxwk .a{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kxwk .a i{font-style:normal;display:block;font-size:17px;line-height:1.25}.kxwk .r{opacity:.65;font-weight:500}@media(max-width:560px){.kxwk{padding:10px 8px}.kxwk .g{gap:3px}.kxwk .d{font-size:9.5px;border-radius:7px;padding:5px 1px}.kxwk .d.now{padding:4px 0}}body.blocks .kxwk,body.blocks .kxwk .d{border-radius:4px}`; document.head.append(s); }
    const box = mk('section', 'kxwk'), g = mk('div', 'g'), m = parseDay(d), mon = new Date(m); mon.setDate(m.getDate() - (m.getDay() + 6) % 7); box.append(mk('b', 't', 'Reading plan this week: one English app a day'), g);
    for (let i = 0; i < 7; i++) { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dayKey(x), c = mk('div', 'd' + (k === d ? ' now' : k < d ? ' past' : '')), L = rows.map(r => r[1].week.find(w => w.day === k)).filter(Boolean); c.append(mk('span', 'w', x.toLocaleDateString('en-GB', { weekday: 'short' })));
      L.forEach(w => { const a = mk('span', 'a'); a.append(mk('i', '', w.done ? '✅' : SH[w.app][0]), SH[w.app][1]); c.append(a); }); if (!L.length) c.append(mk('span', 'r', 'Rest')); if (L.length && L.every(w => w.done)) c.classList.add('ok');
      c.setAttribute('aria-label', `${x.toLocaleDateString('en-GB', { weekday: 'long' })}: ${L.length ? L.map(w => SH[w.app][1] + (w.done ? ', done' : '')).join(' and ') : 'rest'}`); c.setAttribute('role', 'img'); g.append(c); }
    return box;
  }
  /** Landing page: today's rule in plain words. Jacob: SSP or Focus Training. Joshua: whose turn it is today, and the week. go(id) opens an app. */
  function planBox(u, go, d = dayKey()) {
    const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, name = id => { const a = appsFor(u).find(x => x.id === id) || { name: id }; return id === 'jg2' ? 'SSP Studies' : id === 'focus' ? 'Focus Training' : a.name; };
    const st = KX.cachedStatus(), ptsOf = id => { const a = st && (st.apps || []).find(x => x.app === id && (!x.day || x.day === d)); return a ? a.points || 0 : 0; }, day = k => new Date(k + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
    if (!document.getElementById('kx-pb')) { const s = mk('style'); s.id = 'kx-pb'; s.textContent = `.kxpb{margin:0 0 22px;border:1px solid rgba(110,130,150,.45);border-radius:14px;padding:14px 16px;background:rgba(130,150,170,.10);color:inherit;font:500 15.5px/1.45 Inter,system-ui,sans-serif}.kxpb h3{font:800 18px/1.3 Inter,system-ui,sans-serif;margin:0 0 4px;color:inherit}.kxpb p{margin:0 0 10px;font:inherit;color:inherit}.kxpb p:last-child{margin:0}.kxpb .c{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 10px}.kxpb .c button{flex:1 1 200px;min-width:0;text-align:left;border:2px solid #e0283c;border-radius:12px;padding:10px 14px;background:#fff;color:#1b2430;font:700 16px/1.35 Inter,system-ui,sans-serif;cursor:pointer}.kxpb .c button small{display:block;font-weight:600;font-size:14px;color:#44505f}.kxpb .c button.ok{border-color:#1b8539;background:#e9f7ed}.kxpb .c button.no{border-color:#c3cbd4;background:#f2f4f6;color:#56616e}.kxpb .c button:focus-visible{outline:3px solid #0a6cff;outline-offset:2px}.kxpb .c b.or{font-weight:800}.kxpb .pbtop{display:flex;align-items:center;gap:8px 12px}.kxpb .pbtx{flex:1;min-width:0}.kxpb .pbtop h3{margin:0;font-size:15.5px}.kxpb .pbln{display:flex;flex-wrap:wrap;gap:0 14px;margin:1px 0 0;height:19px;overflow:hidden;font:500 13px/19px Inter,system-ui,sans-serif}.kxpb .pbln span{white-space:nowrap}.kxpb .pbln span.w{font-weight:700;color:#a01225}.kxpb .pbtop button{flex:none;width:auto;min-height:40px;padding:0 16px;border:0;border-radius:11px;font:700 15px Inter,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.72);color:#1b2430}.kxpb .pbtop .pbgo{background:#c81e32;color:#fff}.kxpb .pbtop button:focus-visible{outline:3px solid #0a6cff;outline-offset:2px}.kxpb .pbbody{margin-top:12px}.kxpb .pbbody[hidden]{display:none}.kxpb:has(.pbbody[hidden]){padding:9px 14px}.kxpb .kxwk{margin:4px 0 0;border:0;padding:0;background:none}@media(max-width:520px){.kxpb{padding:12px 10px}.kxpb .pbtop{gap:6px}.kxpb .pbtop h3{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kxpb .pbtop button{padding:0 10px;font-size:14px}.kxpb .pbln{font-size:12px;gap:0 9px}.kxpb .kxwk .g{gap:3px}.kxpb .kxwk .d{padding:5px 0;font-size:10.5px;letter-spacing:-.02em}}`; document.head.appendChild(s); }
    const chip = (id, cls, sub) => { const b = mk('button', cls, name(id)); b.type = 'button'; b.append(mk('small', '', sub)); b.onclick = () => go(id); return b; };
    const pair = planOf('jg2', d, u), box = mk('section', 'kxpb');
    const sd = k => new Date(k + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
    /* folded: what to do now, and one small line of facts; the rest opens with More */
    const fold = info => { const h = box.firstChild, r = mk('div', 'pbtop'), b = mk('button', 'pbmore'), body = mk('div', 'pbbody'); h.before(r); const tx = mk('div', 'pbtx'), ln = mk('p', 'pbln'); r.append(tx); tx.append(h); info.filter(Boolean).forEach(([t, c]) => ln.append(mk('span', c || '', t))); if (ln.firstChild) tx.append(ln); const c0 = box.querySelector('.c button:not(.ok):not(.no)'); if (c0) { const s = mk('button', 'pbgo', 'Start'); s.type = 'button'; s.setAttribute('aria-label', `Start ${c0.firstChild.textContent}`); s.onclick = () => c0.click(); r.append(s); } r.append(b); while (r.nextSibling) body.append(r.nextSibling); box.append(body); b.type = 'button'; const set = v => { planBox.open = v; body.hidden = !v; b.textContent = v ? 'Less ▴' : 'More ▾'; b.setAttribute('aria-expanded', String(v)); }; b.onclick = () => set(body.hidden); set(!!planBox.open); return box; };
    if (pair && (pair.group || []).length === 2 && pair.group.includes('focus')) {
      const G = ['jg2', 'focus'], ahead = G.some(id => (planOf(id, d, u) || {}).state === 'ahead'), up = G.map(id => [(planOf(id, d, u) || {}).next, id]).filter(x => x[0]).sort()[0] || [], nxd = up[0] ? day(up[0]) : 'tomorrow', turn = done => !done && !ahead && (pair.turn || 'jg2'), miss = Math.abs(appMiss('jg2', d, u)), done = G.find(id => (planOf(id, d, u) || {}).state === 'done' || ptsOf(id) >= appNeed(id, d)); box.append(mk('h3', '', done ? `✓ ${name(done)} is done for today` : ahead ? '✓ Today is already done: you did it early' : `Your turn today: ${name(pair.turn || 'jg2')}`));
      const c = mk('div', 'c'); G.forEach((id, i) => { if (i) c.append(mk('b', 'or', '→')); const n = appNeed(id, d), p = ptsOf(id), ok = p >= n || id === done, own = (planOf(id, d, u) || {}).next; c.append(chip(id, ok ? 'ok' : id === turn(done) ? '' : 'no', ok ? (p >= n ? `✓ Done · ${p} points` : '✓ Done') : id === turn(done) ? `${n} points finish it · you have ${p}` : own ? `${done || ahead ? '' : '🔒 '}Its turn: ${day(own)}` : 'Next turn')); });
      box.append(c, mk('p', '', done || ahead ? `Next: ${name(up[1] || 'focus')}, ${nxd}. ${G.every(id => ptsOf(id) >= appNeed(id, d)) ? '' : 'You can do it early: you get the points at once, and that day is then done.'}` : `They take turns. ${name(G.find(x => x !== turn(done)))} opens when ${name(turn(done))} is finished. A turn that is not done stays: it is the same one again tomorrow. Not finished by 23:59: −${miss} points.`)); { const t = turn(done); return fold([t && [`${appNeed(t, d)} points finish it, you have ${ptsOf(t)}`], t && [`Not finished by 23:59: −${miss}`, 'w'], t ? [`Then: ${name(G.find(x => x !== t))}`] : up[0] && [`Next: ${name(up[1])}, ${sd(up[0])}`], t && ['A turn that is not done stays for tomorrow'], !t && G.some(id => ptsOf(id) < appNeed(id, d)) && ['You can do it early and get the points at once']]); }
    }
    const en = planOf('reading', d, u), cn = planOf('cnreading', d, u), e1 = planOf('engstar', d, u), es = e1 && e1.kind === 'rota' && (e1.group || []).length === 1 ? e1 : null, two = ['abacus', 'typing'].filter(id => (planOf(id, d, u) || {}).kind === 'rota'); if (!en || en.kind !== 'rota') return null;   // es: English Star has its own days (from 31 Dec 2026)
    const early = ['reading', 'joshcomp', 'engstar', 'cnreading', ...two].filter(id => (planOf(id, d, u) || {}).state === 'ahead'), must = [en, es, cn, ...two.map(id => planOf(id, d, u))].filter(p => p && p.kind === 'rota' && p.today).map(p => p.today), ok = id => (planOf(id, d, u) || {}).state === 'done' || (!strictApp(id, d, u) && ptsOf(id) >= appNeed(id, d)), left = must.filter(id => !ok(id));
    box.append(mk('h3', '', !must.length ? early.length ? `✓ Already done early: ${early.map(name).join(' and ')}` : 'No scheduled app today' : !left.length ? '✓ Today’s plan is done' : `Your turn today: ${left.map(name).join(' and ')}`));
    if (must.length) { const c = mk('div', 'c'); must.forEach(id => c.append(chip(id, ok(id) ? 'ok' : '', ok(id) ? '✓ Done' : 'Do this one today'))); box.append(c); }
    const rest = (en.group || []).filter(id => id !== en.today), nxt = (en.group || []).map(id => [(planOf(id, d, u) || {}).next, id]).filter(x => x[0]).sort()[0], lose = Math.abs(appMiss('reading', d, u)), most = id => Math.abs(appMiss(id, d, u)), same = left.every(id => most(id) === lose), cost = left.map(id => `${{ reading: 'Reading', joshcomp: 'Comprehension', engstar: 'English Star', cnreading: '每日一读', abacus: '珠心算', typing: 'Ten Fingers' }[id]} −${most(id)}`).join(', ');
    box.append(mk('p', '', `${es ? `English Star has its own days: Tuesday, Thursday and Saturday. On Monday, Wednesday and Friday ${name('reading')} and ${name('joshcomp')} take turns.${en.turn ? ` Today it is ${name(en.turn)}. A turn that is not done stays: it is the same one again next time.` : ''}` : en.today ? en.turn ? `You do one English app a day, and they take turns. ${rest.map(name).join(' and ')} open when ${name(en.today)} is done. A turn that is not done stays: it is the same one again on the next day.` : `Well done! ${rest.map(name).join(' and ')} are open too. You can do them if you like, and you lose nothing if you do not.` : `${early.some(id => id !== 'cnreading') ? 'Today’s English app is already done.' : 'The three English apps have no turn today.'}${nxt ? ` Next: ${name(nxt[1])} on ${day(nxt[0])}.` : ''}`}${two.length ? ' 珠心算 is on Monday and Thursday, Ten Fingers on Tuesday and Friday.' : ''}${cn && cn.kind === 'rota' && !cn.today && cn.next ? ` ${name('cnreading')} is next on ${day(cn.next)}.` : ''} You can do a reading app early: you get the points at once, and its next day is then done.${!left.length ? '' : same ? ` Not done by 23:59: −${lose} points${left.length > 1 ? ' for each' : ''}.` : ` Not done by 23:59: ${cost} points.`}`));
    const w = weekStrip(u, d); if (w) { const t = w.querySelector('.t'); if (t) t.textContent = 'This week'; box.append(w); }
    const SN = { reading: 'Reading', joshcomp: 'Comprehension', engstar: 'English Star', cnreading: '每日一读', abacus: '珠心算', typing: 'Ten Fingers' }, nx = [...new Set([...(en.group || []), 'engstar', 'cnreading', ...two])].map(id => [(planOf(id, d, u) || {}).next, id]).filter(x => x[0] && x[0] > d).sort();
    return fold([...left.map(id => [`${left.length > 1 ? SN[id] + ': ' : ''}up to ${dailyMax(id, null, u)} points, you have ${ptsOf(id)}`]), left.length && [same ? `Not done by 23:59: −${lose}${left.length > 1 ? ' each' : ''}` : `Not done by 23:59: ${cost}`, 'w'], ...nx.slice(0, 4).map(([k, id]) => [`${sd(k)}: ${SN[id]}`])]);
  }
  const parseDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  /** Old timetable by date (the real turns come from the database: planOf). */
  function rotaApp(d) { if (d < '2026-12-28') return null; const e = parseDay(d); if (!(e.getDay() % 6)) return null; let n = 0; for (const x = parseDay('2026-12-28'); x < e; x.setDate(x.getDate() + 1)) if (x.getDay() % 6) n++; return ['reading', 'joshcomp', 'engstar'][n % 3]; }
  const isOptional = (app, d = dayKey(), u) => { const p = planOf(app, d, u); return p ? !!p.optional : optionalRule(app, d, u); };
  const optionalRule = (app, d = dayKey(), u) => app === 'vcall' || app === 'patience' || app === 'sls' || app === 'gclass' || app === 'browser' || (app === 'babastory' && !(d >= RULES.babastory.from && (u === undefined ? ((KX.session() || {}).kid || {}).username : u) === RULES.babastory.kid)) || app === 'jlibrary' || app === 'chess' || (app === 'typing' && !(d >= RULES.typing.from && RULES.typing.days.includes(new Date(d + 'T12:00:00Z').getUTCDay()) && (u === undefined ? ((KX.session() || {}).kid || {}).username : u) === RULES.typing.kid)) || app === 'cube' || app === 'doudizhu' || app === 'beatleap' || app === 'blockplanet' || app === 'minecraft' || app === 'horrible' || (app === 'engstar' && d < startOf('engstar', u)) || (app === 'jbible' && d < startOf('jbible', u))
    || (app === 'kmexam' && d >= RULES.kmexam.from && !examDue(d)) || (app === 'abacus' && (d < RULES.abacus.from || !RULES.abacus.days.includes(new Date(d + 'T12:00:00Z').getUTCDay()))) || ((app === 'cnwrite' || app === 'huawen') && d < RULES[app].from) || (app === 'social' && (d < RULES.social.from || !RULES.social.days.includes(new Date(d + 'T12:00:00Z').getUTCDay()))) || (app === 'jwrite' && (d < RULES.jwrite.from || !RULES.jwrite.days.includes(new Date(d + 'T12:00:00Z').getUTCDay()))) || (d >= RULES.from1223.day && RULES.from1223.optional.includes(app));
  const appNeed = (app, d = dayKey()) => app === 'jg2' && d >= SSP.from ? SSP.need : app === 'horrible' ? RULES.horrible.need : app === 'babastory' ? (d >= RULES.strict.from ? 4 : RULES.babastory.need) : (d >= RULES.from1223.day && RULES.from1223.need[app]) || RULES.starMin;
  const strictApp = (app, d = dayKey(), u) => d >= RULES.strict.from && RULES.strict.apps.includes(app) && (u === undefined ? ((KX.session() || {}).kid || {}).username : u) === RULES.strict.kid;
  /** Safe tonight for the logged-in child? Enough points, and for the strict apps every step with its questions. */
  const dayOk = (app, pts) => (strictApp(app) ? doneToday(app, pts || 0) : (pts || 0) >= appNeed(app));
  const NO_LOSS = ['natalie'];   // only earns points: no nightly deduction (kids.settings.no_loss)
  const appMiss = (app, d = dayKey(), user, points = 0) => { if (NO_LOSS.includes(user || ((KX.session() || {}).kid || {}).username)) return 0; if ((app === 'jg2' || app === 'focus') && d >= SSP.more.from) return SSP.more.miss; if (app === 'jg2' && d >= SSP.from) return SSP.miss; if (app === 'horrible') return RULES.horrible.missed; if (app === 'babastory' && (user || ((KX.session() || {}).kid || {}).username) === RULES.babastory.kid) return RULES.babastory.missed; if (d >= RULES.from1225.day && RULES.from1225.missedKid[user]) return RULES.from1225.missedKid[user]; if (app === 'jwrite' || app === 'abacus' || app === 'social' || app === 'cnwrite' || app === 'huawen') return RULES[app].missed; if (app === 'jg2' && d >= RULES.from1224.day) return (points || 0) < RULES.from1224.jg2.full ? RULES.from1224.jg2.low : RULES.from1224.jg2.miss; const m = (d >= RULES.from1223.day && RULES.from1223.missedBy[app]) || RULES.missedBy[app] || RULES.missed;
    return m === RULES.missed && d >= RULES.from1223.day && RULES.from1223.missedKid[user] ? RULES.from1223.missedKid[user] : m; };   // Joshua: −3 from 23 Dec 2026
  function demoSettle(db, k) {
    db.ledger = db.ledger || []; db.settled = db.settled || {}; db.journal = db.journal || [];
    const add = row => { if (row.sys_key && db.ledger.some(x => x.sys_key === row.sys_key)) return; db.ledger.push(Object.assign({ id: db.ledger.length + 1, detail: {}, note: '', created_at: new Date().toISOString() }, row, { username: k.username })); };
    const pts = (d, a) => db.results.filter(r => r.username === k.username && r.day === d && r.app === a).reduce((s, r) => s + r.points, 0);
    const star = d => db.ledger.some(x => x.sys_key === `bonus:${k.username}:${d}`);
    const streakDay = d => db.results.filter(r => r.username === k.username && r.day === d).reduce((t, r) => t + r.points, 0)
      + db.ledger.filter(x => x.username === k.username && x.day === d && (x.kind === 'reward' || x.kind === 'deduct')).reduce((t, x) => t + x.points, 0) >= RULES.streakPts;
    const jday = d => db.journal.some(j => j.username === k.username && j.day === d);
    for (let d = RULES.start; d < dayKey(); d = addDays(d, 1)) {
      const sk = `${k.username}:${d}`; if (db.settled[sk]) continue;
      const act = k.apps.filter(a => { const f = demoFinished(db, k, a); return (!f || f >= d) && !isOptional(a, d, k.username); });
      if (act.length) {
        act.forEach(a => { if (strictApp(a, d, k.username) ? !completeFrom(db.results.filter(r => r.username === k.username), a, d) : pts(d, a) < appNeed(a, d)) add({ day: d, kind: 'penalty', category: a, points: appMiss(a, d, k.username, pts(d, a)), note: strictApp(a, d, k.username) && pts(d, a) > 0 ? 'Not finished (the questions were not done)' : `Not done (under ${appNeed(a, d)} points)`, detail: { points: pts(d, a), need: appNeed(a, d) }, sys_key: `pen:${sk}:${a}` }); });
        const have = act.filter(a => pts(d, a) >= RULES.starMin && (!strictApp(a, d, k.username) || completeFrom(db.results.filter(r => r.username === k.username), a, d))).length, need = Math.ceil(act.length * starPct(k.username) / 100);
        if (have >= need) {
          add({ day: d, kind: 'bonus', category: 'starday', points: RULES.starBonus, note: 'Star Day', detail: { have, need, apps: act.length }, sys_key: `bonus:${sk}` });
        }
      }
      if (streakDay(d)) {   // streak reward: days in a row with 40+ points
        let s = 0; while (s < 400 && streakDay(addDays(d, -s))) s++;
        const hit = RULES.streak.find(x => x[0] === s); const rw = hit ? hit[1] : (s > 30 && s % 30 === 0 ? RULES.streakEvery[1] : 0);
        if (rw) add({ day: d, kind: 'streak', category: 'days40', points: rw, note: `${s}-day streak (40+ points a day)`, detail: { days: s }, sys_key: `streak:${sk}` });
      }
      if (k.apps.includes('journal') && jday(d)) {
        let s = 0; while (jday(addDays(d, -s))) s++;
        const rw = RULES.journalEvery.reduce((t, [n, p]) => t + (s % n === 0 ? p : 0), 0);
        if (rw) add({ day: d, kind: 'streak', category: 'journal', points: rw, note: `${s}-day journal streak`, detail: { days: s }, sys_key: `jstreak:${sk}` });
      }
      db.settled[sk] = true;
    }
  }
  const kindSum = (led, d, kinds) => led.filter(x => x.day === d && kinds.includes(x.kind)).reduce((t, x) => t + x.points, 0);
  function demoDay(db, k, d, mine, led) {
    const act = k.apps.filter(a => { const f = demoFinished(db, k, a); return (!f || f >= d) && !isOptional(a, d, k.username); });
    const pts = a => mine.filter(r => r.day === d && r.app === a).reduce((t, r) => t + r.points, 0);
    const done = act.filter(a => completeFrom(mine, a, d)).length, have = act.filter(a => pts(a) >= RULES.starMin && (!strictApp(a, d, k.username) || completeFrom(mine, a, d))).length;
    const appPts = mine.filter(r => r.day === d).reduce((t, r) => t + r.points, 0);
    return { day: d, pct: act.length ? Math.round(done / act.length * 100) : 0, done, total: act.length, star_have: have, star_need: Math.ceil(act.length * starPct(k.username) / 100), app_points: appPts,
             reward: kindSum(led, d, ['reward']), deduct: kindSum(led, d, ['deduct']), redeem: kindSum(led, d, ['redeem']),
             missed: kindSum(led, d, ['penalty']), lost: kindSum(led, d, ['penalty', 'deduct']), bonus: kindSum(led, d, ['bonus', 'streak']),
             net: appPts + led.filter(x => x.day === d).reduce((t, x) => t + x.points, 0) };
  }
  function demoStatus(db, k, day) {
    demoSettle(db, k); ls.set(DEMO, db);
    const mine = db.results.filter(r => r.username === k.username), led = db.ledger.filter(x => x.username === k.username);
    const apps = k.apps.map(a => { const f = demoFinished(db, k, a); return { app: a, points: mine.filter(r => r.day === day && r.app === a).reduce((s, r) => s + r.points, 0), done: !!f && f < day, complete: completeFrom(mine, a, day),
      optional: isOptional(a, day, k.username), need: appNeed(a, day), miss: appMiss(a, day, k.username) }; });
    const act = apps.filter(a => !a.done && !a.optional);
    const starHave = act.filter(a => a.points >= RULES.starMin && (!strictApp(a.app, day, k.username) || a.complete)).length, starNeed = Math.ceil(act.length * starPct(k.username) / 100);
    const todayStar = act.length > 0 && starHave >= starNeed;
    const star = d => led.some(x => x.sys_key === `bonus:${k.username}:${d}`);
    const dpts = d => mine.filter(r => r.day === d).reduce((t, r) => t + r.points, 0) + led.filter(x => x.day === d && (x.kind === 'reward' || x.kind === 'deduct')).reduce((t, x) => t + x.points, 0);
    const sd = d => dpts(d) >= RULES.streakPts;
    let s = 0; const st0 = sd(day) ? day : addDays(day, -1); while (s < 400 && sd(addDays(st0, -s))) s++;
    const jday = d => db.journal.some(j => j.username === k.username && j.day === d);
    let js = 0; while (jday(addDays(day, -js))) js++;
    if (!js) while (jday(addDays(day, -1 - js))) js++;
    const sum = a => a.reduce((t, r) => t + r.points, 0);
    return { today: sum(mine.filter(r => r.day === day)) + sum(led.filter(x => x.day === day)), total: sum(mine) + sum(led),
             streak: s, streak_today: sd(day), streak_pts: dpts(day), streak_need: RULES.streakPts, today_star: todayStar, star_need: starNeed, star_have: starHave, star_pct: starPct(k.username),
             journal_streak: js, journal_today: jday(day), apps,
             parent_today: { reward: kindSum(led, day, ['reward']), deduct: kindSum(led, day, ['deduct']), redeem: kindSum(led, day, ['redeem']) },
             yesterday: demoDay(db, k, addDays(day, -1), mine, led) };
  }
  function demoTx(db, k, from, to) {
    demoSettle(db, k);
    const rows = db.results.filter(r => r.username === k.username && r.day >= from && r.day <= to)
      .map(r => ({ kind: 'app', category: r.app, day: r.day, points: r.points, correct: r.correct, total: r.total, detail: r.detail, note: '', created_at: r.created_at, id: null }))
      .concat(db.ledger.filter(x => x.username === k.username && x.day >= from && x.day <= to)
        .map(x => ({ kind: x.kind, category: x.category, day: x.day, points: x.points, detail: x.detail || {}, note: x.note, id: x.id,
                     created_at: x.sys_key ? new Date(x.day + 'T23:59:59').toISOString() : x.created_at })));
    return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  const pub = k => ({ username: k.username, display_name: k.display_name, chinese_name: k.chinese_name, apps: k.apps, settings: k.settings || {} });
  const demo = {
    kid_login({ p_username, p_password }) {
      const db = demoDb();
      const k = db.kids.find(x => x.username === String(p_username).trim().toLowerCase());
      if (!k || !p_password) return null;
      // Demo only: no passwords live in this code. The first password used on this device becomes the password.
      if (k.pw == null) k.pw = String(p_password);
      if (k.pw !== String(p_password)) return null;
      const token = uid(); db.sessions[token] = k.username; ls.set(DEMO, db);
      return { token, kid: pub(k) };
    },
    try_kids(a) { const db = demoDb(); return db.sessions[a.p_token] === 'daddy' ? db.kids.filter(k => ['jacobgao', 'joshuagao'].includes(k.username)).map(k => ({ username: k.username, display_name: k.display_name, chinese_name: k.chinese_name, apps: k.apps, settings: k.settings || {} })) : []; },
    family_seen_put() { return true; }, family_state(a) { const sc = u => a.p_full ? (x => ({ total: x.total, today: x.today, apps: x.apps }))(demo.kid_points({ p_token: (db => { const t = Object.keys(db.sessions).find(t => db.sessions[t] === u); return t; })(demoDb()), p_day: dayKey() }) || {}) : null; return ls.get('zz-family', [{ username: 'jacobgao', name: '雅格', on: true, app: 'jg2', ago: 9, sharing: true, lat: 1.3048, lng: 103.8318, acc: 40, placeAgo: 130, device: 'mac' }, { username: 'joshuagao', name: '孔明', on: false, app: 'journal', ago: 5400, sharing: true, lat: 1.2949, lng: 103.8060, acc: 40, placeAgo: 5500, device: 'mac' }, { username: 'esther', name: 'Esther', on: false, app: null, ago: null, sharing: null, lat: null, lng: null, placeAgo: null }]).map(p => p.username === 'esther' ? p : { ...p, score: sc(p.username) }); },
    vcall_list({ p_token }) {
      const db = demoDb(), me = db.kids.find(k => k.username === db.sessions[p_token]); if (!me) throw new Error('not logged in');
      const V = db.vcall || [], role = (me.settings || {}).role, host = role === 'host', kidsAll = db.kids.filter(k => k.apps.includes('vcall') && !(k.settings || {}).role).map(k => ({ username: k.username, display_name: k.display_name, chinese_name: k.chinese_name }));
      if (role === 'dad') return { host: false, dad: true, missed: ls.get('demo-missed', []), kids: kidsAll, invites: [] };
      const kidsOf = v => db.kids.filter(k => v.invitees.includes(k.username)).map(k => ({ username: k.username, display_name: k.display_name, chinese_name: k.chinese_name }));
      const js = v => Object.assign({}, v, { status: vcStatus(v.starts_at), invitees: kidsOf(v), host: 'Esther',
        opens_at: new Date(Date.parse(v.starts_at) - 9e5).toISOString(), closes_at: new Date(Date.parse(v.starts_at) + 108e5).toISOString() });
      if (host) return { host: true, missed: ls.get('demo-missed', []), kids: kidsAll,
        invites: V.filter(v => !v.direct).sort((a, b) => b.starts_at.localeCompare(a.starts_at)).map(js) };
      return { host: false, missed: ls.get('demo-missed', []), pals: ls.get('demo-pals', []), mummy: !(me.settings && me.settings.pal), daddy: true, invites: V.filter(v => !v.direct && v.invitees.includes(me.username) && Date.parse(v.starts_at) > Date.now() - 27 * 36e5).sort((a, b) => a.starts_at.localeCompare(b.starts_at)).map(js) };
    },
    vcall_save({ p_token, p_id, p_title, p_starts_at, p_invitees }) {
      const db = demoDb(); db.vcall = db.vcall || [];
      if (!(p_invitees || []).length) throw new Error('choose who to invite');
      let v = p_id && db.vcall.find(x => x.id === p_id);
      if (!v) { v = { id: uid(), room: uid(), created_at: new Date().toISOString() }; db.vcall.push(v); }
      Object.assign(v, { title: p_title || 'Video call with Mummy', starts_at: new Date(p_starts_at).toISOString(), invitees: p_invitees, updated_at: new Date().toISOString() });
      ls.set(DEMO, db); return v;
    },
    place_put(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.place = db.place || {}; if (db.place[u] && !db.place[u].sharing && !a.p_start) return false; { const at = new Date().toISOString(), o = { lat: a.p_lat, lng: a.p_lng, acc: a.p_acc, device: a.p_device }; db.place[u] = { sharing: true, ...o, at, past: [{ ...o, since: at, until: at }, ...((db.place[u] || {}).past || [])].slice(0, 5) }; } ls.set(DEMO, db); return true; },
    place_off(a) { const db = demoDb(); db.place = db.place || {}; db.place[db.sessions[a.p_token]] = { sharing: false }; ls.set(DEMO, db); return true; },
    place_list(a) { const db = demoDb(), u = db.sessions[a.p_token]; return db.kids.filter(k => ['jacobgao', 'joshuagao', 'esther', 'daddy'].includes(k.username) && (k.username !== 'daddy' || u === 'daddy')).map(k => ({ username: k.username, me: k.username === u, name: k.chinese_name || k.display_name, en: k.display_name.split(' ')[0], role: (k.settings || {}).role || null, ...((db.place || {})[k.username] || {}) })).sort((x, y) => x.me - y.me); },
    vcall_ring_channel({ p_token }) { const db = demoDb(), me = db.kids.find(k => k.username === db.sessions[p_token]); if (!me || !me.apps.includes('vcall')) throw new Error('not allowed');
      return { channel: 'demo-ring', username: me.username, name: me.chinese_name || me.display_name, en: me.display_name.split(' ')[0], host: !!(me.settings && me.settings.role === 'host') }; },
    vcall_call({ p_token, p_to }) {
      const db = demoDb(), me = db.kids.find(k => k.username === db.sessions[p_token]); db.vcall = db.vcall || [];
      const dad = (me.settings || {}).role === 'dad', voice = dad || (p_to || []).includes('daddy'), host = dad || !!(me.settings && me.settings.role === 'host');
      const to = host ? (p_to || []) : [voice ? 'daddy' : 'esther'];
      if (!to.length) throw new Error('choose who to call');
      const v = { id: uid(), room: uid(), direct: true, caller: me.username, voice, title: dad ? 'Call from Daddy' : host ? 'Call from Mummy' : 'Call from ' + me.display_name,
        starts_at: new Date().toISOString(), invitees: host ? to : [me.username], created_at: new Date().toISOString() };
      db.vcall.push(v); ls.set(DEMO, db); return { id: v.id, room: v.room, voice, to };
    },
    mum_kids() { const db = demoDb(); return ['jacobgao', 'joshuagao'].map(u => { const k = db.kids.find(q => q.username === u), x = demoStatus(db, k, dayKey()); return { username: u, name: k.chinese_name, on: u === 'jacobgao', app: u === 'jacobgao' ? 'jg2' : 'journal', ago: u === 'jacobgao' ? 9 : 5400, score: { total: x.total, today: x.today, apps: x.apps }, given: (db.ledger || []).filter(l => l.username === u && l.category === 'mum' && l.day === dayKey()).map(l => ({ id: l.id, points: l.points, note: l.note, at: l.created_at })).reverse() }; }); },
    mum_points({ p_username, p_points, p_note, p_key }) { const db = demoDb(); db.ledger = db.ledger || []; let x = db.ledger.find(q => q.detail && q.detail.key === p_key); if (!x) { x = { id: Math.max(0, ...db.ledger.map(q => q.id || 0)) + 1, username: p_username, day: dayKey(), kind: p_points > 0 ? 'reward' : 'deduct', category: 'mum', points: p_points, note: p_note || '', detail: { key: p_key }, sys_key: null, created_at: new Date().toISOString() }; db.ledger.push(x); ls.set(DEMO, db); } return { ok: true, id: x.id }; },
    mum_undo({ p_id }) { const db = demoDb(); db.ledger = db.ledger.filter(x => x.id !== p_id); ls.set(DEMO, db); return true; },
    vcall_points({ p_token, p_id, p_username, p_points, p_note, p_key }) {
      const db = demoDb(), me = KX.session().kid; if (me.username !== 'esther') throw new Error('not allowed');
      const v = (db.vcall || []).find(x => x.id === p_id); if (!v || !v.invitees.includes(p_username)) throw new Error('not allowed'); db.ledger = db.ledger || [];
      let x = db.ledger.find(q => q.username === p_username && q.detail && q.detail.key === p_key);
      if (!x) { x = { id: Math.max(0, ...db.ledger.map(q => q.id || 0)) + 1, username: p_username, day: dayKey(), kind: p_points > 0 ? 'reward' : 'deduct', category: 'mumcall', points: p_points, note: p_note || '', detail: { key: p_key }, sys_key: null, created_at: new Date().toISOString() }; db.ledger.push(x); ls.set(DEMO, db); }
      return { ok: true, id: x.id, points: x.points, total: demoStatus(db, db.kids.find(k => k.username === p_username), dayKey()).total };
    },
    vcall_delete({ p_id }) { const db = demoDb(); db.vcall = (db.vcall || []).filter(v => v.id !== p_id); ls.set(DEMO, db); return true; },
    vcall_beat({ p_token, p_id, p_off }) { const db = demoDb(), u = db.sessions[p_token]; db.vlive = db.vlive || {}; const o = db.vlive[p_id] = db.vlive[p_id] || {}; if (p_off) delete o[u]; else o[u] = Date.now(); ls.set(DEMO, db); return true; },
    vcall_now() { const db = demoDb(); return (db.vcall || []).filter(v => !v.voice).map(v => ({ id: v.id, who: Object.entries((db.vlive || {})[v.id] || {}).filter(x => Date.now() - x[1] < 50000).map(x => x[0]) })).filter(x => x.who.includes('esther') && x.who.length > 1); },
    vcall_join({ p_token, p_id }) {
      const db = demoDb(), me = db.kids.find(k => k.username === db.sessions[p_token]); const v = (db.vcall || []).find(x => x.id === p_id);
      if (!v) throw new Error('not found');
      const host = !!(me.settings && me.settings.role === 'host'), st = vcStatus(v.starts_at);
      if (st === 'expired') throw new Error('expired'); if (st === 'upcoming' && !host) throw new Error('too early');
      const dad = (me.settings || {}).role === 'dad'; return { room: v.room, voice: !!v.voice, invite: v, me: { username: me.username, name: dad ? 'Daddy' : me.chinese_name || me.display_name, host, guest: dad && !v.voice, locked: !host && !v.voice && me.username === 'jacobgao', pal: v.voice && !dad ? 'Daddy' : null, thread: v.voice && !dad ? 'dad:' + me.username : null } };
    },
    kid_me({ p_token }) {
      const db = demoDb(); const u = db.sessions[p_token];
      const k = db.kids.find(x => x.username === u); return k ? pub(k) : null;
    },
    game_time_get(a) { const db = demoDb(), u = db.sessions[a.p_token]; if (!u) throw new Error('not logged in');
      const sum = l => (l || []).filter(x => x.username === u || x.kid === u).reduce((t, x) => t + x.points, 0); return { secs: (db.glock || {})[u + '|beatleap'] ? 0 : (db.game || {})[u] || 0, total: sum(db.results) + sum(db.ledger), need: demo.gneed(db, u) }; },
    /** Points still to earn before the next unlock: 50 or more in all for the two boys (30 for others), and after falling below 50 at least 30 new points and more than 75 in all (since 1 Jan 2027). Same rule as _unlock_need on the server. */
    gneed(db, u) { const mn = ['jacobgao', 'joshuagao'].includes(u) ? 50 : 30; let tot = 0, got = 0, shut = true; [...(db.results || []).filter(x => x.kid === u || x.username === u), ...(db.ledger || []).filter(x => x.username === u)].filter(x => x.points).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)).forEach(x => { tot += x.points; if (shut) { if (x.points > 0) got += x.points; if (mn === 30 ? tot >= 30 : got >= 30 && tot > 75) shut = false; } else if (tot < mn && x.points < 0) { shut = true; got = 0; } }); return mn === 30 ? Math.max(0, 30 - tot) : Math.max(shut ? 30 - got : 0, shut ? 76 - tot : 0, mn - tot, 0); },
    _web(db) { return db.web = db.web || { blocked: ['google.com', 'gemini.google.com', 'chatgpt.com', 'copilot.microsoft.com', 'claude.ai'], periods: [{ from: '21:45', to: '06:55' }], secs: 0, ack: '', rows: [], spent: 0 }; },
    _webFree(w) { return w.freeDay === dayKey() ? w.free : 900; },
    web_sync(a) { const db = demoDb(), u = db.sessions[a.p_token], w = demo._web(db), g = demo.game_time_get(a); (a.p_rows || []).forEach(r => { const t = new Date(r.at * 1000 + 288e5).toISOString(); w.rows.unshift({ day: t.slice(0, 10), at: t.slice(11, 16), root: r.r, url: r.u, title: r.t || '', b: !!r.b }); });
      if (a.p_use_key && a.p_use > 0 && w.ack !== a.p_use_key) { const f = demo._webFree(w); w.secs = Math.max(0, w.secs - Math.max(0, a.p_use - f)); w.free = Math.max(0, f - a.p_use); w.freeDay = dayKey(); w.ack = a.p_use_key; } ls.set(DEMO, db); const n = new Date(Date.now() + 288e5).toISOString().slice(11, 16);
      return { blocked: w.blocked, periods: w.periods, now: Date.now() / 1000, secs: w.secs + demo._webFree(w), free: demo._webFree(w), ack: w.ack, price: 5, closed: w.periods.some(p => p.from < p.to ? n >= p.from && n < p.to : n >= p.from || n < p.to), need: g.need, total: g.total }; },
    web_buy(a) { const o = demo.web_sync(a), db = demoDb(), w = demo._web(db); if (o.closed) throw new Error('closed now'); if (o.need > 0 || o.total < a.p_minutes * 5) throw new Error('not enough points'); w.secs += a.p_minutes * 60; w.spent += a.p_minutes * 5;
      db.ledger.push({ id: uid(), username: db.sessions[a.p_token], day: dayKey(), kind: 'redeem', category: 'webtime', points: -5 * a.p_minutes, note: '', detail: { app: 'browser', amount: a.p_minutes }, created_at: new Date().toISOString() }); ls.set(DEMO, db); return demo.web_sync({ p_token: a.p_token }); },
    parent_asks(a) { return (demoDb().asks || []).filter(r => r.u === a.p_username && r.day === a.p_day); },
    parent_web(a) { const w = demo._web(demoDb()); return { blocked: w.blocked, ai: ['chatgpt.com', 'claude.ai', 'copilot.microsoft.com', 'gemini.google.com'], periods: w.periods, secs: w.secs, free: demo._webFree(w), spent: w.spent, days: {}, rows: w.rows.filter(r => r.day === a.p_day) }; },
    parent_web_block(a) { const db = demoDb(), w = demo._web(db); w.blocked = w.blocked.filter(x => x !== a.p_site); if (a.p_on) w.blocked.push(a.p_site); ls.set(DEMO, db); return true; },
    parent_web_times(a) { const db = demoDb(), w = demo._web(db); w.periods = a.p_periods; ls.set(DEMO, db); return true; },
    game_time_buy(a) { const o = demo.game_time_get(a), db = demoDb(), u = db.sessions[a.p_token]; if (o.need > 0) throw new Error('need 30 points'); if (o.total < a.p_minutes) throw new Error('not enough points');
      db.ledger.push({ id: uid(), username: u, day: dayKey(), kind: 'redeem', category: 'gametime', points: -a.p_minutes, note: '', detail: { app: 'beatleap', amount: a.p_minutes }, created_at: new Date().toISOString() });
      db.game = db.game || {}; db.game[u] = (db.game[u] || 0) + a.p_minutes * 60; ls.set(DEMO, db); return demo.game_time_get(a); },
    game_time_use(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.game = db.game || {}; db.game[u] = Math.max(0, (db.game[u] || 0) - a.p_secs); ls.set(DEMO, db); return demo.game_time_get(a); },
    bro_now(a) { if (a.p_in) ls.set('kx-demo-in', a.p_world); return Object.assign({ app: null, world: null, brk: false, knock: false, answer: null }, ls.get('kx-demo-bro', {})); },
    bro_knock() { ls.set('kx-demo-knock', Date.now()); return true; },
    bro_answer(a) { ls.set('kx-demo-answer', a.p_answer); return true; },
    duo_base(a) { const w = ls.get('kx-duo-' + a.p_mode, null); w.meta.base = a.p_base; ls.set('kx-duo-' + a.p_mode, w); return true; },
    duo_new(a) { ls.set('kx-duo-' + a.p_mode, { meta: { seed: a.p_seed, room: 'demo-' + a.p_mode, name: a.p_name, by: demoDb().sessions[a.p_token], made: Date.now() }, regs: {}, heads: {}, at: {}, time: null }); ls.set('kx-duos', [a.p_mode, ...ls.get('kx-duos', [])]); return true; },
    world_counts() { return ls.get('demo-worlds', { max: 14, me: { own: 1, two: 1 }, mate: { own: 1, two: 1 } }); },
    parent_worlds() { return { max: 14, jacobgao: { own: 1, two: 6 }, joshuagao: { own: 1, two: 6 }, asks: [{ name: 'Sky Town', by: 'jacobgao' }], gone: [] }; },
    duo_remove(a) { const u = demoDb().sessions[a.p_token], k = 'kx-duo-' + a.p_mode, w = ls.get(k, null), m = w.meta; let r = 'kept'; if (a.p_act === 'keep') { if (m.del !== u) m.kept = u; delete m.del; } else if (m.del && m.del !== u) { m.gone = 1; r = 'gone'; } else { delete m.kept; m.del = u; r = 'asked'; } ls.set(k, w); return r; },
    duo_list(a) { const u = demoDb().sessions[a.p_token]; return ls.get('kx-duos', []).filter(k => !(ls.get('kx-duo-' + k, { meta: {} }).meta.gone)).map(k => { const w = ls.get('kx-duo-' + k, null); return { key: k, name: w.meta.name, by: w.meta.by, del: w.meta.del, kept: w.meta.kept, made: w.meta.made, time: w.time && w.time.t, t: (w.at || {})[u] || null }; }); },
    duo_open(a) { const w = ls.get('kx-duo-' + a.p_mode, null) || { meta: { seed: a.p_seed, room: 'demo-' + a.p_mode }, regs: {}, heads: {}, time: null }; ls.set('kx-duo-' + a.p_mode, w); return { meta: w.meta, head: w.heads[demoDb().sessions[a.p_token]] || null, time: w.time, regs: w.regs }; },
    duo_save(a) { const w = ls.get('kx-duo-' + a.p_mode, null); if (!w) throw new Error('not open'); if (a.p_key === 'head') { const u = demoDb().sessions[a.p_token]; w.heads[u] = a.p_v; (w.at = w.at || {})[u] = Date.now(); } else if (a.p_key === 'time') w.time = a.p_v; else w.regs[a.p_key.slice(1)] = a.p_v; ls.set('kx-duo-' + a.p_mode, w); return true; },
    play_time_get(a) { const db = demoDb(), u = db.sessions[a.p_token], t = demo.game_time_get(a); return { secs: (db.glock || {})[u + '|blockplanet'] ? 0 : (db.play || {})[u] || 0, total: t.total, need: t.need }; },
    game_beat(a) { const db = demoDb(), u = db.sessions[a.p_token], k = u + '|' + a.p_app, st = demo.gstate(db, u); st.locked = st.night || !!(db.glock || {})[k]; if (a.p_on && !st.locked) { db.gplay = db.gplay || {}; const now = Date.now(), g = db.gplay[k] && db.gplay[k].day === dayKey() ? db.gplay[k] : { day: dayKey(), secs: 0, from: now, seen: now }; if (now - g.seen < 15000) g.secs += (now - g.seen) / 1000; if (now - g.seen > 90000) g.from = now; g.seen = now; db.gplay[k] = g; ls.set(DEMO, db); } return st; },
    game_more(a) { const db = demoDb(), u = db.sessions[a.p_token]; if (demo.gstate(db, u).offer) { (db.gmore = db.gmore || {})[u] = dayKey(); ls.set(DEMO, db); } return demo.game_beat({ ...a, p_on: false }); },
    gstate(db, u) { const b = db.ledger.filter(x => x.username === u && x.day === dayKey() && x.kind === 'redeem' && x.category === 'gametime' && x.points < 0); const m = (Date.now() / 60000 + 480) % 1440; const late = m >= 1312 && m < 1332, own = late && (db.gmore || {})[u] === dayKey(), ext = (db.gext || {})[u] || 0, gift = ext > Date.now(), end = Math.max(gift ? ext : 0, own ? Date.now() + (1332 - m) * 60000 : 0), more = end > 0, shut = m >= 1312 || m < 420; return { night: shut && !more, extra: more, left: more ? Math.ceil((end - Date.now()) / 1000) : 0, gift, late: shut, offer: late && !more, used: b.length, spent: b.reduce((n, x) => n - x.points, 0) }; },
    kid_locks(a) { const db = demoDb(), u = db.sessions[a.p_token]; return Object.entries(db.glockAt || {}).filter(([k]) => k.startsWith(u + '|')).map(([k, at]) => ({ app: k.split('|')[1], locked: !!(db.glock || {})[k], at })); },
    rest_beat(a) { const db = demoDb(), u = db.sessions[a.p_token], now = Date.now(); db.rest = db.rest || {}; const g = (db.rest[u] || {}).given > now ? { by: 'parent', len: 900 } : {}; const s = db.rest[u] = window.KXRest.step(db.rest[u], a.p_mode, a.p_on, now); ls.set(DEMO, db); return { ...g, used: Math.round(s.used), at: s.at > now - 20000 && s.at ? (s.at - now) / 1000 : null, left: Math.max(0, Math.ceil((s.until - now) / 1000)), n: s.n, wait: s.used >= 3600 && a.p_mode !== "learn" && now - (s.learn || 0) < 40000 }; },
    kid_here(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.here = db.here || {}; const h = db.here[u]; if (a.p_on) db.here[u] = { app: a.p_app, from: h && h.app === a.p_app && Date.now() - h.seen < 90000 ? h.from : Date.now(), seen: Date.now() }; else if (h && h.app === a.p_app) delete db.here[u]; ls.set(DEMO, db); return true; },
    library_db(a) { const db = demoDb(), t = dayKey(), d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); const from = d.toISOString().slice(0, 10); d.setUTCDate(d.getUTCDate() + 6); const to = d.toISOString().slice(0, 10);
        db.lib = db.lib || []; if (a && !db.lib.some(x => x.book === a.p_book && x.n === a.p_chapter)) { db.lib.push({ book: a.p_book, n: a.p_chapter, day: a.p_day, title: a.p_title }); ls.set(DEMO, db); }
        const c = db.lib.filter(x => x.day >= from && x.day <= to), by = {}; c.forEach(x => { by[x.book] = (by[x.book] || 0) + 1; }); const book = Object.keys(by).sort((x, y) => by[y] - by[x])[0] || null;
        return { from, to, need: 3, miss: -5, daily: true, today: c.filter(x => x.day === t).length, counts: from >= '2026-12-28', book, title: book && c.find(x => x.book === book).title, have: book ? by[book] : 0, chapters: c }; },
      library_week() { return demo.library_db(); }, library_done(a) { return demo.library_db(a); },
      parent_reading() {
        const back = n => { const d = new Date(dayKey() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
        return [['jacobgao', 'jcomp', 9.2, 8, [8, null, 7, 6, 0, 7, 7]], ['joshuagao', 'reading', 4.2, 6, [6, 4, null, 1, 3, 5, null]]].map(([username, app, text, total, r]) => ({ username, app, library: app === 'jcomp' ? demo.library_db() : null, typing: ls.get('kx-typing:' + username, {}), cube: ls.get('kx-cube:' + username, {}), chess: (app === 'jcomp' ? [5, 5, 5.1, 5.3, 5.2, 5.4, 5.6] : [1.8, 1.8, 2, 2.1, 2.3, 2.4, 2.6]).map((g, i) => ({ day: back(12 - 2 * i), g, steps: 3, ok: 6, n: 8, game: 'won' })), chess_pf: app === 'jcomp' ? null : { a: 'lion', c: 6, p: 'n', m: 3 }, chess_streak: { today: app === 'jcomp', n: app === 'jcomp' ? 4 : 2, days: [], got: [], sum: app === 'jcomp' ? 13 : 4 },
          week: r.map((right, i) => ({ day: back(6 - i), read: right != null, right, total: right == null ? null : total, tries: 2, minutes: 6.5, title: 'Sample lesson' })),
          ge: r.map((v, i) => v != null ? { day: back(6 - i), ge: +(text + Math.max(-1.5, (100 * v / total - 75) / 25)).toFixed(1), n: Math.min(3, i + 1), text, pct: Math.round(100 * v / total) } : null).filter(Boolean),
          reports: [{ day: back(0), lesson: back(0), title: 'Sample lesson', headline: '示例：主旨抓得准，推断要多练', summary: '这是演示数据。孩子读完了文章，第一次就答对了大部分题目。', strengths: ['能说出文章的主旨。'], work_on: ['推断题要回到原文找依据。'], week: '这是演示数据：7 天里读了 5 天。', tip: '请孩子用自己的话讲讲文章里最有意思的一件事。', strong_skill: 'main_idea', weak_skill: 'inference', from: text, level: +(text + .1).toFixed(1) }] }));
      },
      parent_notes(a) { const db = demoDb(), l = db.notes = db.notes || []; if (a.p_text && !l.some(n => n.key === a.p_key)) { l.unshift({ id: Date.now(), u: a.p_username, key: a.p_key, text: a.p_text, at: new Date().toISOString(), seen: null }); ls.set(DEMO, db); } return { ...Object.fromEntries(['jacobgao', 'joshuagao'].map(u => [u, l.filter(n => n.u === u && !n.kind)])), plan: { typ: 'public', name: 'New Year\'s Day', t1: '10:30', t2: '15:30' }, 'plan:joshuagao': { typ: 'weekday', name: null, t1: '14:45', t2: '17:00' }, ...Object.fromEntries(['jacobgao', 'joshuagao'].map(u => ['auto:' + u, l.filter(n => n.u === u && n.kind && dayKey(new Date(n.at)) === dayKey())])) }; },
      /* chess: both brothers live in the same demo database, so a match can be tried in two windows */
      chess_run(u) { const db = demoDb(), R = db.results.filter(r => r.username === u && r.app === 'chess'), W = [...new Set(R.filter(r => !/^srv:/.test(r.client_id)).map(r => r.day))].sort(), D = dayKey(), bk = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10), len = d => { let n = 0; while (W.includes(bk(d, n))) n++; return n; }, on = W.includes(D), n = len(on ? D : bk(D, 1)), P = { 3: 5, 5: 8, 10: 15, 30: 30, 50: 50 }[n]; if (on) [['checkin', 2, 'Daily check-in'], ...(P ? [['streak', P, n + ' days in a row']] : [])].forEach(([k, p, title]) => { const c = `srv:${u}:chess:${k}${k === 'streak' ? n : ''}:${D}`; if (!db.results.some(r => r.client_id === c)) { db.results.push({ username: u, app: 'chess', day: D, points: p, correct: 0, total: 0, detail: { step: k, n: k === 'streak' ? n : null, title }, client_id: c, created_at: new Date().toISOString() }); ls.set(DEMO, db); } });
        const G = demoDb().results.filter(r => r.username === u && /^srv:.*:chess:/.test(r.client_id)); return { today: on, n, days: W.slice(-60), got: G.filter(r => r.day === D).map(r => ({ k: r.detail.step, n: r.detail.n, p: r.points })), sum: G.reduce((t, r) => t + r.points, 0) }; },
      chess_home(a) { const RUN = Object.fromEntries(['joshuagao', 'jacobgao'].map(k => [k, demo.chess_run(k)])), db = demoDb(), u = db.sessions[a.p_token], C = db.chess = db.chess || { lv: {}, m: [] }; if (a.p_lv) { const o = C.lv[u] || { hist: [] }; o.lv = a.p_lv; o.pz = a.p_pz; o.gm = a.p_gm; o.hist = o.hist.filter(h => h[0] !== dayKey()).concat([[dayKey(), a.p_lv]]); C.lv[u] = o; ls.set(DEMO, db); } const N = { joshuagao: ['Joshua', '孔明'], jacobgao: ['Jacob', '雅格'] }; return { me: u, kids: ['joshuagao', 'jacobgao'].map(k => ({ u: k, name: N[k][0], zh: N[k][1], here: k === u, streak: RUN[k], ...(C.lv[k] || { lv: null, hist: [] }) })), match: C.m.filter(m => m.state === 'ask' || m.state === 'on').pop() || null, past: C.m.filter(m => m.state === 'done').reverse().slice(0, 12) }; },
      chess_ask(a) { const db = demoDb(), u = db.sessions[a.p_token], C = db.chess = db.chess || { lv: {}, m: [] }, o = u === 'jacobgao' ? 'joshuagao' : 'jacobgao', x = C.m.find(m => m.state === 'ask' || m.state === 'on'); if (x) return x; const m = { id: uid(), w: a.p_side === 'w' ? u : o, b: a.p_side === 'w' ? o : u, by: u, odds: a.p_odds || '', state: 'ask', moves: [], lv: Object.fromEntries(Object.entries(C.lv).map(([k, v]) => [k, v.lv])), draw: null, over: null, won: null, at: new Date().toISOString(), idle: 0 }; C.m.push(m); ls.set(DEMO, db); return m; },
      chess_do(a) { const db = demoDb(), u = db.sessions[a.p_token], m = db.chess.m.find(x => x.id === a.p_id), n = m.moves.length, w = a.p_what, o = m.w === u ? m.b : m.w; if (w === 'get') return m; if ((w === 'yes' || w === 'no') && m.state === 'ask') m.state = w === 'yes' ? 'on' : 'no'; else if (m.state !== 'on') return m; else if (w === 'move') { if (a.p_n !== n) return m; m.moves.push(a.p_uci); if (m.draw === o) m.draw = null; } else if (['mate', 'stalemate', 'material', 'fifty', 'repetition'].includes(w)) { if (a.p_n !== n || n < 3) return m; m.state = 'done'; m.over = w; m.won = w === 'mate' ? (n % 2 ? m.w : m.b) : 'draw'; } else if (w === 'resign') { m.state = 'done'; m.over = 'resign'; m.won = o; } else if (w === 'draw') { if (m.draw === o) { m.state = 'done'; m.over = 'agreed'; m.won = 'draw'; } else m.draw = u; } else if (w === 'nodraw') m.draw = null; ls.set(DEMO, db); return m; },
      kid_notes_all(a) { const db = demoDb(), u = db.sessions[a.p_token], g = a.p_got && (db.notes || []).find(n => n.id === a.p_got); if (g && !g.got) { g.got = new Date().toISOString(); ls.set(DEMO, db); } return demo.kid_notes_get(a).filter(n => !n.kind || Date.parse(n.exp) > Date.now()); },
      kid_jill_note(a) { const db = demoDb(); if (a.p_seen && db.jill) { db.jill.seen = 1; ls.set(DEMO, db); } return db.jill && !db.jill.seen ? db.jill : null; },
      kid_notes_get(a) { const db = demoDb(), u = db.sessions[a.p_token], l = (db.notes || []).filter(n => n.u === u), q = a.p_seen && l.find(n => n.id === a.p_seen); if (q && !q.seen) { q.seen = new Date().toISOString(); ls.set(DEMO, db); } return l.filter(n => !n.seen).slice(0, 5).reverse(); },
      parent_turn_switch(a) { const P = ls.get('demo-plan', {}); ['jg2', 'focus'].forEach(id => { P[id] = { ...(P[id] || { kind: 'daily', group: ['jg2', 'focus'], days: 7, week: [] }), today: a.p_app, turn: a.p_app, state: id === a.p_app ? 'due' : 'later', optional: id !== a.p_app }; }); ls.set('demo-plan', P); return P[a.p_app]; },
      parent_game_extend(a) { const db = demoDb(), s = demo.gstate(db, a.p_username); if (!s.late) throw new Error('only after 9:52 pm'); (db.gext = db.gext || {})[a.p_username] = Date.now() + s.left * 1000 + a.p_minutes * 60000; ls.set(DEMO, db); return this.parent_games({}); },
      /* the school list in the demo: a school day when localStorage zz-school is set */
      sch(db, u) { const day = dayKey(), s = ((db.sch = db.sch || {})[u] = db.sch[u] || {})[day] = db.sch[u][day] || { t: {}, n: {}, off: false }, L = KX.schoolItems(u), items = L.map(i => ({ id: i.id, p: u === 'jacobgao' && ['check', 'plan', 'bag'].includes(i.id) ? 2 : 1, q: !!i.q, ...(s.t[i.id] || {}), ...(s.n[i.id] ? { note: s.n[i.id] } : {}) })), left = items.filter(i => !i.at).length, school = !!ls.get('zz-school', 0); return { s, r: { day, school, off: s.off, items, left, pct: Math.round((L.length - left) * 100 / L.length), opens: 0, on: school && !s.off && left > 0 } }; },
      kid_school(a) { const db = demoDb(); return demo.sch(db, db.sessions[a.p_token]).r; },
      kid_school_note(a) { const db = demoDb(), x = demo.sch(db, db.sessions[a.p_token]); x.s.n[a.p_item] = (a.p_note || '').trim(); ls.set(DEMO, db); return true; },
      kid_school_tick(a) { const db = demoDb(), u = db.sessions[a.p_token], x = demo.sch(db, u), i = x.r.items.find(q => !q.at), last = Math.max(0, ...Object.values(x.s.t).map(q => Date.parse(q.at))); if (!x.r.on || !i || i.id !== a.p_item || i.q && !['none', 'done'].includes(a.p_ans)) return { ...x.r, ok: false }; if (Date.now() - last < 10000) return { ...x.r, ok: false, wait: Math.ceil((10000 - Date.now() + last) / 1000) }; x.s.t[i.id] = { at: new Date().toISOString(), ...(i.q ? { ans: a.p_ans } : {}) }; if (a.p_note != null) x.s.n[i.id] = a.p_note.trim(); db.ledger.push({ id: uid(), username: u, day: dayKey(), kind: 'bonus', category: 'school', points: i.p, note: 'School list', detail: { item: i.id }, created_at: new Date().toISOString() }); ls.set(DEMO, db); return { ...demo.sch(db, u).r, ok: true, got: i.p }; },
      parent_school() { const db = demoDb(); return Object.fromEntries(['jacobgao', 'joshuagao'].map(u => [u, [demo.sch(db, u).r]])); },
      parent_school_off(a) { const db = demoDb(); demo.sch(db, a.p_username).s.off = a.p_off; ls.set(DEMO, db); return this.parent_school(); },
      parent_school_false(a) { const db = demoDb(), t = demo.sch(db, a.p_username).s.t[a.p_item]; if (!t) throw new Error('not ticked'); if (a.p_on && !t.false) { t.false = true; db.ledger.push({ id: 'sf-' + a.p_username + a.p_day + a.p_item, username: a.p_username, day: dayKey(), kind: 'deduct', category: 'school', points: -100, note: 'Ticked but not done', detail: { item: a.p_item, of: a.p_day }, created_at: new Date().toISOString() }); } else if (!a.p_on) { delete t.false; db.ledger = db.ledger.filter(l => l.id !== 'sf-' + a.p_username + a.p_day + a.p_item); } ls.set(DEMO, db); return this.parent_school(); },
      parent_rest_end(a) { const db = demoDb(), r = (db.rest || {})[a.p_username]; if (r) { r.until = 0; r.given = 0; r.used = 0; r.at = 0; ls.set(DEMO, db); } return this.parent_games({}); },
      parent_rest_start(a) { const db = demoDb(), t = Date.now() + 900000; db.rest = db.rest || {}; const r = db.rest[a.p_username] = Object.assign({ used: 0, seen: 0, at: 0, until: 0, n: 0, learn: 0 }, db.rest[a.p_username]); Object.assign(r, { until: t, given: t, used: 0, at: 0, n: r.n + 1 }); ls.set(DEMO, db); return this.parent_games({}); },
      kid_points_mark(a) { const db = demoDb(), st = demo.kid_home({ p_token: a.p_token, p_day: dayKey() }); return st && st.status ? { today: st.status.today, total: st.status.total, m: [dayKey(), st.status.today, st.status.total, (db.results || []).length].join(':') } : null; },
      parent_games(a) { const db = demoDb(); if (a.p_username) { db.glock = db.glock || {}; a.p_apps.forEach(x => { db.glock[a.p_username + '|' + x] = a.p_on; (db.glockAt = db.glockAt || {})[a.p_username + '|' + x] = Date.now(); }); ls.set(DEMO, db); } return ['jacobgao', 'joshuagao'].map(u => ({ username: u, rest: (r => r ? { next: r.until > Date.now() ? (ls.get('zz-srv:home:next', null) || {}).app : '', used: Date.now() - r.seen < 780000 ? Math.round(r.used) : 0, left: Math.max(0, Math.ceil((r.until - Date.now()) / 1000)), n: r.n } : null)((db.rest || {})[u]), now: (h => h && Date.now() - h.seen < 40000 ? { app: h.app, secs: Math.round((Date.now() - h.from) / 1000) } : null)((db.here || {})[u]), ...demo.gstate(db, u), need: demo.gneed(db, u), pts: (k => { if (!k) return null; const t = demoStatus(db, k, dayKey()); return { today: t.today, total: t.total, m: [dayKey(), t.today, t.total, (db.results || []).length].join(':') }; })(db.kids.find(k => k.username === u)), games: ['blockplanet', 'beatleap'].map(app => { const g = (db.gplay || {})[u + '|' + app] || {}; return { app, locked: !!(db.glock || {})[u + '|' + app], today: Math.round(g.secs || 0), playing: Date.now() - (g.seen || 0) < 14000, session: Math.round(((g.seen || 0) - (g.from || 0)) / 1000), seen: g.seen, left: ((app === 'beatleap' ? db.game : db.play) || {})[u] || 0 }; }) })); },
    play_time_buy(a) { const o = demo.play_time_get(a), db = demoDb(), u = db.sessions[a.p_token]; if (o.need > 0) throw new Error('need 30 points'); if (o.total < a.p_minutes) throw new Error('not enough points');
      db.ledger.push({ id: uid(), username: u, day: dayKey(), kind: 'redeem', category: 'gametime', points: -a.p_minutes, note: '', detail: { app: a.p_app, amount: a.p_minutes }, created_at: new Date().toISOString() });
      db.play = db.play || {}; db.play[u] = (db.play[u] || 0) + a.p_minutes * 60; ls.set(DEMO, db); return demo.play_time_get(a); },
    play_time_quiz(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.pq = (db.pq || []); const n = db.pq.filter(x => x.u === u && x.day === dayKey()).length; if (!a.p_key) return { left: Math.max(0, 2 - n) }; if (n >= 2) throw new Error('no more today'); db.pq.push({ u, day: dayKey() }); db.play = db.play || {}; db.play[u] = (db.play[u] || 0) + 300; ls.set(DEMO, db); return { ...demo.play_time_get(a), left: 1 - n }; },
    play_time_use(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.play = db.play || {}; db.play[u] = Math.max(0, (db.play[u] || 0) - a.p_secs); ls.set(DEMO, db); return demo.play_time_get(a); },
    quiz_review_save(a) { const db = demoDb(), u = db.sessions[a.p_token]; db.reviews = db.reviews || {}; const k = `${u}|${a.p_app}|${a.p_lesson}`; if (!db.reviews[k]) { db.reviews[k] = a.p_data; ls.set(DEMO, db); } return true; },
    quiz_review_get(a) { const db = demoDb(); return (db.reviews || {})[`${db.sessions[a.p_token]}|${a.p_app}|${a.p_lesson}`] || null; },
    kid_submit(a) {
      const db = demoDb(); const u = db.sessions[a.p_token];
      if (!u) throw new Error('not logged in');
      if (!db.results.some(r => r.client_id === a.p_client_id)) {
        db.results.push({ username: u, app: a.p_app, day: a.p_day, points: a.p_points, correct: a.p_correct,
          total: a.p_total, detail: a.p_detail || {}, client_id: a.p_client_id, created_at: new Date().toISOString() });
        ls.set(DEMO, db);
      }
      if (a.p_app === 'mathmine' && u === 'joshuagao') { const R = db.results.filter(r => r.username === u && r.app === 'mathmine' && r.day === a.p_day), n = new Set(R.filter(r => !(r.detail || {}).practice).map(r => (r.detail || {}).group)).size;   // like _math_release on the server
        R.forEach(r => { const d = r.detail || (r.detail = {}); if (n < 5 && r.points > 0) { d.wait5 = r.points; r.points = 0; } else if (n >= 5 && d.wait5) { r.points += d.wait5; delete d.wait5; } }); ls.set(DEMO, db); }
      return 1;
    },
    kid_history({ p_token, p_day }) {
      const db = demoDb(); const u = db.sessions[p_token];
      return db.results.filter(r => r.username === u && r.day === p_day);
    },
    parent_overview({ p_from, p_to }) {
      const db = demoDb();
      const totals = {}, status = {};
      db.kids.forEach(k => { status[k.username] = demoStatus(db, k, dayKey()); totals[k.username] = status[k.username].total; });
      return { kids: db.kids.map(pub), results: db.results.filter(r => r.day >= p_from && r.day <= p_to),
               ledger: (db.ledger || []).filter(x => x.day >= p_from && x.day <= p_to), totals, status,
               complete: [].concat(...db.kids.map(k => { const m = db.results.filter(r => r.username === k.username); return [...new Set(m.filter(r => r.day >= p_from && r.day <= p_to).map(r => r.app + '|' + r.day))].map(s => s.split('|')).filter(([a, d]) => completeFrom(m, a, d)).map(([a, d]) => ({ username: k.username, app: a, day: d })); })),
               finished: [].concat(...db.kids.map(k => k.apps.map(a => ({ username: k.username, app: a, day: demoFinished(db, k, a) })).filter(f => f.day))) };
    },
    kid_points({ p_token, p_day }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === db.sessions[p_token]);
      return k ? demoStatus(db, k, p_day) : null;
    },
    kid_home({ p_token, p_day }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === db.sessions[p_token]);
      if (!k) return null;
      return { me: pub(k), status: demoStatus(db, k, p_day), rows: db.results.filter(r => r.username === k.username && r.day === p_day) };
    },
    kid_transactions({ p_token, p_from, p_to }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === db.sessions[p_token]);
      if (!k) return null; const rows = demoTx(db, k, p_from, p_to); return { rows, status: demoStatus(db, k, dayKey()) };
    },
    kid_journal_list({ p_token }) {
      const db = demoDb(); const u = db.sessions[p_token]; if (!u) return null; db.journal = db.journal || [];
      return { min: JOURNAL_MIN[u] || 30, voice_secs: u === 'jacobgao' ? 90 : 60, today: dayKey(),
               entries: db.journal.filter(j => j.username === u).sort((a, b) => b.day.localeCompare(a.day)) };
    },
    kid_journal_save({ p_token, p_day, p_body }) {
      const db = demoDb(); const u = db.sessions[p_token]; if (!u) throw new Error('not logged in'); db.journal = db.journal || [];
      const w = countWords(p_body), m = JOURNAL_MIN[u] || 30;
      const old = db.journal.find(j => j.username === u && j.day === p_day);
      if (w < m && !(old && old.has_audio)) throw new Error(`too short: ${w} of ${m} words`);
      if (!old && p_day !== dayKey()) throw new Error('new entries only for today');
      const now = new Date().toISOString();
      if (old) Object.assign(old, { body: p_body, words: w, updated_at: now });
      else db.journal.push({ username: u, day: p_day, body: p_body, words: w, created_at: now, updated_at: now });
      let points = 0;
      if (!old && !db.results.some(r => r.client_id === `journal:${u}:${p_day}`)) {
        db.results.push({ username: u, app: 'journal', day: p_day, points: JOURNAL_PTS[u] || 10, correct: w, total: m, detail: { summary: `Journal entry · ${w} words`, words: w }, client_id: `journal:${u}:${p_day}`, created_at: now });
        points = 10;
      }
      ls.set(DEMO, db);
      return { words: w, min: m, new: !old, points };
    },
    exam_plan_get() { const db = demoDb(), t = dayKey(); return demoExam(db).filter(x => x.due <= addDays(t, 7)); },
    parent_exam_plan() { return demoExam(demoDb()); },
    parent_exam_set({ p_id, p_due, p_subject }) { const db = demoDb(); demoExam(db);
      if (!p_id) db.exam.push({ id: db.exam.length + 1, slot: null, due: p_due, subject: p_subject, paper: demoPick(db, p_subject) });
      else { const x = db.exam.find(y => y.id === p_id); if (x.subject !== p_subject) x.paper = demoPick(db, p_subject); x.due = p_due; x.subject = p_subject; }
      ls.set(DEMO, db); return demoExam(db); },
    parent_exam_remove({ p_id }) { const db = demoDb(); db.exam = db.exam.filter(x => x.id !== p_id || x.slot); ls.set(DEMO, db); return demoExam(db); },
    parent_transactions({ p_username, p_from, p_to }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === p_username);
      if (!k) return null; const rows = demoTx(db, k, p_from, p_to); return { rows, status: demoStatus(db, k, dayKey()) };
    },
    parent_adjust({ p_username, p_kind, p_category, p_points, p_note, p_day, p_detail }) {
      const db = demoDb(); db.ledger = db.ledger || [];
      if (!db.kids.some(x => x.username === p_username)) throw new Error('no such child');
      const pts = p_kind === 'reward' ? Math.abs(p_points) : -Math.abs(p_points);
      const id = Math.max(0, ...db.ledger.map(x => x.id || 0)) + 1;
      db.ledger.push({ id, username: p_username, day: p_day || dayKey(), kind: p_kind, category: p_category, points: pts, note: p_note || '', detail: p_detail || {}, sys_key: null, created_at: new Date().toISOString() });
      ls.set(DEMO, db); return id;
    },
    family_deduct({ p_share, p_points, p_note, p_key }) {
      const db = demoDb(); db.ledger = db.ledger || []; const old = db.ledger.find(x => x.detail && x.detail.key === p_key); if (old) return { ok: true, id: old.id };
      const id = Math.max(0, ...db.ledger.map(x => x.id || 0)) + 1;
      db.ledger.push({ id, username: p_share === 'demo-jacob' ? 'jacobgao' : 'joshuagao', day: dayKey(), kind: 'deduct', category: 'family', points: -p_points, note: p_note, detail: { key: p_key }, sys_key: null, created_at: new Date().toISOString() });
      ls.set(DEMO, db); return { ok: true, id };
    },
    family_reward({ p_share, p_points, p_note, p_key }) {
      const db = demoDb(); db.ledger = db.ledger || []; const old = db.ledger.find(x => x.detail && x.detail.key === p_key); if (old) return { ok: true, id: old.id };
      const id = Math.max(0, ...db.ledger.map(x => x.id || 0)) + 1;
      db.ledger.push({ id, username: p_share === 'demo-jacob' ? 'jacobgao' : 'joshuagao', day: dayKey(), kind: 'reward', category: 'family', points: p_points, note: p_note, detail: { key: p_key }, sys_key: null, created_at: new Date().toISOString() });
      ls.set(DEMO, db); return { ok: true, id };
    },
    family_deduct_undo({ p_id }) { const db = demoDb(); db.ledger = (db.ledger || []).filter(x => x.id !== p_id); ls.set(DEMO, db); return { ok: true }; },
    public_summary({ p_share }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === (p_share === 'demo-jacob' ? 'jacobgao' : 'joshuagao'));
      const st = demoStatus(db, k, dayKey()); const mine = db.results.filter(r => r.username === k.username), led = (db.ledger || []).filter(x => x.username === k.username);
      return { kid: pub(k), total: st.total, can_deduct: p_share === 'demo-family',
               today: demoDay(db, k, dayKey(), mine, led), yesterday: st.yesterday, rows: demoTx(db, k, addDays(dayKey(), -29), dayKey()), from: addDays(dayKey(), -29), to: dayKey() };
    },
    parent_auth_state() { return { set: true, setup_open: false }; },
    parent_login({ p_username, p_password }) { return p_username && p_password ? { ok: true, token: 'demo-parent' } : { ok: false, error: 'wrong' }; },
    parent_setup() { return { ok: false, error: 'already set' }; },
    parent_logout() { return null; },
    parent_journal({ p_username, p_from, p_to }) {
      const db = demoDb();
      return (db.journal || []).filter(j => j.username === p_username && j.day >= p_from && j.day <= p_to).sort((a, b) => b.day.localeCompare(a.day))
        .map(j => ({ day: j.day, body: j.body || '', words: j.words || 0, has_audio: !!j.has_audio, seconds: j.seconds || null, created_at: j.created_at, updated_at: j.updated_at, versions: (ls.get(`zz-srv:journal:w:${j.day}`, null) || {}).v }));
    },
    parent_writing() { return ls.get('zz-writing', []); },
    parent_told() { const t = ls.get(`zz-srv:cube:told:${dayKey()}`, null) || {}, l = demoDb().ledger || [], p = c => l.filter(x => x.username === 'joshuagao' && x.day === dayKey() && x.category === c && x.points > 0).reduce((s, x) => s + x.points, 0); return { cube: t.cube, cups: t.cups, cube_pts: p('rubik'), cups_pts: p('cups') }; },
    kid_journal_heard({ p_token, p_day, p_text }) { const db = demoDb(), u = db.sessions[p_token], j = (db.journal || []).find(x => x.username === u && x.day === p_day); if (!j) return false; j.transcript = p_text; j.heard = true; ls.set(DEMO, db); return true; },
    parent_journal_audio({ p_username, p_day }) {
      const a = ls.get('kx-demo-audio', {})[`${p_username}:${p_day}`]; return a || null;
    },
    kid_journal_save_voice({ p_token, p_day, p_audio, p_mime, p_seconds }) {
      const db = demoDb(); const u = db.sessions[p_token]; if (!u) throw new Error('not logged in'); db.journal = db.journal || [];
      const mx = u === 'jacobgao' ? 180 : 60;
      if (p_seconds < Math.floor(mx * 0.75)) throw new Error(`too short: ${p_seconds} of ${Math.floor(mx * 0.75)} seconds`);
      if (!p_audio || p_audio.length < 2000) throw new Error('recording empty');
      const old = db.journal.find(j => j.username === u && j.day === p_day);
      if (!old && p_day !== dayKey()) throw new Error('new entries only for today');
      const now = new Date().toISOString(), sec = Math.min(p_seconds, mx);
      const store = ls.get('kx-demo-audio', {}); store[`${u}:${p_day}`] = { mime: p_mime.split(';')[0], seconds: sec, data: p_audio };
      try { ls.set('kx-demo-audio', store); } catch (e) { /* too big for demo storage */ }
      if (old) Object.assign(old, { has_audio: true, seconds: sec, updated_at: now });
      else db.journal.push({ username: u, day: p_day, body: '', words: 0, has_audio: true, seconds: sec, created_at: now, updated_at: now });
      let points = 0;
      if (!old && !db.results.some(r => r.client_id === `journal:${u}:${p_day}`)) {
        db.results.push({ username: u, app: 'journal', day: p_day, points: JOURNAL_PTS[u] || 10, correct: 0, total: 0, detail: { summary: `Voice journal · ${sec} s` }, client_id: `journal:${u}:${p_day}`, created_at: now });
        points = 10;
      }
      ls.set(DEMO, db);
      return { seconds: sec, new: !old, points };
    },
    kid_journal_audio({ p_token, p_day }) {
      const db = demoDb(); const u = db.sessions[p_token]; return (ls.get('kx-demo-audio', {})[`${u}:${p_day}`]) || null;
    },
    parent_delete_adjust({ p_id }) {
      const db = demoDb(); const i = (db.ledger || []).findIndex(x => x.id === p_id && !x.sys_key);
      if (i < 0) return null; db.ledger.splice(i, 1); ls.set(DEMO, db); return true;
    },
    parent_edit_adjust({ p_id, p_kind, p_category, p_points, p_note, p_detail }) {
      const db = demoDb(), x = (db.ledger || []).find(q => q.id === p_id && !q.sys_key); if (!x) return false;
      Object.assign(x, { kind: p_kind, category: p_category, points: p_kind === 'reward' ? Math.abs(p_points) : -Math.abs(p_points), note: p_note || '', detail: p_detail || {} }); ls.set(DEMO, db); return true;
    },
    parent_set_apps({ p_username, p_apps }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === p_username);
      if (!k) return null; k.apps = p_apps; ls.set(DEMO, db); return true;
    },
    parent_set_settings({ p_username, p_settings }) {
      const db = demoDb(); const k = db.kids.find(x => x.username === p_username);
      if (!k) return null; k.settings = p_settings || {}; ls.set(DEMO, db); return true;
    },
  };

  const call0 = (fn, args) => LIVE ? rpc(fn, args) : Promise.resolve().then(() => demo[fn](args));
  /** A test by Daddy: nothing of the others is touched (calls, chat, places, breaks, locks, the brother), games always have time, the rest runs with the child's data and is undone. */
  const OPEN9 = { secs: 7200, need: 0, total: 999 }, TRYS = {
    kid_here: () => true, kid_jill_note: () => null, family_seen_put: () => true, kid_locks: () => [], kid_notes_all: () => [], kid_bonus: () => [], kid_feedback_put: () => true, game_trail_put: () => true, kid_skill_log: () => true, kid_journal_heard: () => true, kid_journal_audio: () => null,
    kid_journal_save_voice: () => ({ points: 0 }), rest_beat: () => ({ used: 0, at: null, left: 0, n: 0, wait: false, off: true }), game_beat: () => ({ locked: false, night: false, extra: false, offer: false, used: 0, spent: 0, left: null }), game_more: () => ({ locked: false, night: false, extra: false, offer: false, used: 0, spent: 0, left: null }),
    game_time_get: () => OPEN9, game_time_buy: () => OPEN9, game_time_use: () => OPEN9, play_time_get: () => OPEN9, play_time_buy: () => OPEN9, play_time_use: () => OPEN9, play_time_quiz: a => a.p_key ? { ...OPEN9, left: 2 } : { left: 2 },
    chat_state: () => ({ me: '', host: false, threads: [], members: [], news: [] }), vcall_list: () => ({ host: false, invites: [], missed: [], pals: [] }), place_list: () => [], bro_now: () => ({ app: null, world: null, brk: false, knock: false, answer: null }), duo_list: () => [], world_counts: () => ({}), ddz: a => a.p_what === 'home' ? { mine: null, tables: [] } : {},
    quiz_progress_save: a => { ls.set(`kx-tryqp:${a.p_app}:${a.p_lesson}`, a.p_data); return true; }, quiz_review_save: a => { ls.set(`kx-tryqr:${a.p_app}:${a.p_lesson}`, a.p_data); return true; } };
  let tryLine = Promise.resolve();   // demo: one after the other
  async function tryRun(fn, args) {
    if (TRYS[fn]) return TRYS[fn](args || {}); const kept = fn === 'quiz_progress_get' ? 'kx-tryqp' : fn === 'quiz_review_get' ? 'kx-tryqr' : ''; if (kept) { const v = ls.get(`${kept}:${args.p_app}:${args.p_lesson}`, null); if (v !== null) return v; }
    let r; if (LIVE) { const a = Object.assign({}, args); delete a.p_token; r = await rpc('try_call', { p_token: TRY.token, p_kid: TRY.kid.username, p_fn: fn, p_args: a }); }
    else { const go = tryLine.then(() => { const was = localStorage.getItem(DEMO0), d = JSON.parse(was); d.sessions[TRY.token] = TRY.kid.username; localStorage.setItem(DEMO0, JSON.stringify(d)); return Promise.resolve().then(() => demo[fn](args)).finally(() => localStorage.setItem(DEMO0, was)); }); tryLine = go.catch(() => 0); r = await go; }
    if (fn === 'kid_skills' && r && r.ups) r.ups = []; return r;
  }
  const call = TRY ? tryRun : call0;
  /** Parent functions: send the parent login; when it is missing or expired, ask the page to show the login screen. */
  const PTOKEN = 'kx-parent-token';
  /* Voice journal recordings: private file storage, reached through the "journal-audio" function. */
  async function journalFn(o) {
    if (TRY) return o.action === 'save' ? { points: 0 } : null;   // a test: no recording is kept
    const f = new FormData(); Object.entries(o).forEach(([k, v]) => v instanceof Blob ? f.append(k, v, 'journal') : f.append(k, String(v)));
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 90000);
    try {
      const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/journal-audio`, { method: 'POST', signal: ctl.signal, body: f, headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` } });
      const j = await r.json().catch(() => null);
      if (r.status === 404 && j && j.error === 'not found') return null;
      if (!j || !j.ok) throw new Error((j && j.error) || `journal ${r.status}`);
      return j.result || j;
    } finally { clearTimeout(timer); }
  }
  async function journalGet(o) {
    const a = await journalFn(Object.assign({ action: 'get' }, o)); if (!a) return null;
    const r = await fetch(a.url); if (!r.ok) throw new Error('recording ' + r.status);
    return { src: URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: a.mime })), mime: a.mime, seconds: a.seconds };
  }
  function fromB64(a) {
    if (!a || !a.data) return null;
    const bin = atob(a.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return { src: URL.createObjectURL(new Blob([u8], { type: a.mime })), mime: a.mime, seconds: a.seconds };
  }
  async function pcall(fn, args) {
    try { return await call(fn, Object.assign({ p_ptoken: ls.get(PTOKEN, null) }, args)); }
    catch (e) {
      if (/parent login needed|28000/.test(String(e && e.message || e))) {
        ls.del(PTOKEN);
        try { window.dispatchEvent(new Event('kx:parent-login')); } catch (er) { /* old browser */ }
        const err = new Error('parent login needed'); err.parentLogin = true; throw err;
      }
      throw e;
    }
  }

  /* ---------- Kid session ---------- */
  const SESSION = 'kx-session-v1';
  const OUTBOX = 'kx-outbox-v1', OUTBOX_HELD = 'kx-outbox-held';
  let flushing = null;

  const KX = {
    APPS, LIVE, dayKey, ls, RB_GAMES, DEFAULTS, settingsFor, READING_STEPS, CN_READING_STEPS, JCOMP_STEPS, JOSHCOMP_STEPS, joshcompSteps, BIBLE_STEPS, JBIBLE_STEPS, FOCUS_STEPS, appsFor, progressOf, donut, isPaused, isOptional, strictApp, dayOk, planOf, turnFirst, isScheduled, planText, setPlans, weekStrip, planBox, rotaApp, WEEK, inWeek, appNeed, appMiss, isComplete, doneToday, dailyMax, THEMES, RULES, JOURNAL_MIN, JOURNAL_MAX, NO_PHONE, ADJUST, countWords,
    /** The logged-in child's settings for one app (defaults filled in). */
    appSettings: app => settingsFor((KX.session() && KX.session().kid.settings) || {}, app),
    appById: id => { const s = KX.session(); return (s && appsFor(s.kid.username).find(a => a.id === id)) || APPS.find(a => a.id === id); },
    session: () => ls.get(SESSION, null),

    async login(username, password) {
      const res = await call('kid_login', { p_username: username, p_password: password });
      if (!res || !res.token) return null;
      if (res.ptoken) ls.set(PTOKEN, res.ptoken); delete res.ptoken;   // Daddy: the same login opens the parents' page
      ls.set(SESSION, res);
      return res;
    },
    logout() { if (TRY) return KX.tryStop(); if (KX.isDad()) KX.parentLogout(); ls.del(SESSION); },
    /** Daddy's tests: the boys with their apps · open one app with one boy's account · back home. */
    TRY, tryKids: async () => { const s = KX.session(); if (!s) return []; const l = await call('try_kids', { p_token: s.token }); ls.set('kx-try-kids', l); return l; }, tryKidsOld: () => ls.get('kx-try-kids', []),
    tryStart(kid, path) { sessionStorage.setItem('kx-try', JSON.stringify({ token: KX.session().token, kid })); location.href = path; },
    tryStop() { sessionStorage.removeItem('kx-try'); location.href = '../../index.html'; },
    mumKids: () => call('mum_kids', { p_token: (KX.session() || {}).token }), mumPoints: (u, n, note, key) => call('mum_points', { p_token: (KX.session() || {}).token, p_username: u, p_points: n, p_note: note, p_key: key }), mumUndo: id => call('mum_undo', { p_token: (KX.session() || {}).token, p_id: id }),
    familyState: full => call('family_state', { p_token: (KX.session() || {}).token, p_full: !!full }), familySeen: (app, place) => call('family_seen_put', { p_token: (KX.session() || {}).token, p_app: app, p_place: place || null }),
    /** Calls that reach a phone while J&J is closed (function call-push, common/reach.js). */
    pushPut: (endpoint, key, auth, device) => call('push_put', { p_token: (KX.session() || {}).token, p_endpoint: endpoint, p_p256dh: key, p_auth: auth, p_device: device }), pushOff: endpoint => call('push_off', { p_token: (KX.session() || {}).token, p_endpoint: endpoint }),
    async callPush(o) { if (!LIVE || TRY) return {}; const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/call-push`, { method: 'POST', headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true }); if (!r.ok) throw new Error('push ' + r.status); return r.json(); },
    /** A message was sent: phones where J&J is closed get a notification (never waits, never an error for the sender). */
    chatPush: uid => { KX.callPush({ token: (KX.session() || {}).token, id: uid, what: 'chat' }).catch(() => 0); },
    callPushFor: (id, what) => KX.callPush({ token: (KX.session() || {}).token, id, what }),

    /** Refresh the child's assigned apps from the server (falls back to what we have). */
    async refreshMe() {
      const s = KX.session(); if (!s) return null;
      try {
        const h = await KX.home();
        if (h === null) { KX.logout(); return null; }  // token no longer valid
      } catch (e) { console.warn('offline, using saved profile', e); }
      return KX.session();
    },

    /** One request for everything a page needs at start: profile, points status and today's records.
     *  Shared: calls within 5 s (or while one is on its way) reuse the same answer. null = not logged in. */
    home(force = false) {
      const s = KX.session(); if (!s) return Promise.resolve(null);
      const day = dayKey();
      if (!force && homeP && homeDay === day && (homeAt === -1 || Date.now() - homeAt < 5000)) return homeP;
      homeDay = day; homeAt = -1;
      const p = call('kid_home', { p_token: s.token, p_day: day }).then(h => {
        if (p !== homeP) return h;
        homeAt = Date.now();
        if (!h) return null;
        const cur = KX.session(); if (cur && cur.token === s.token) { cur.kid = h.me; ls.set(SESSION, cur); }
        if (h.status) ls.set('kx-status:' + h.me.username, Object.assign({ day }, h.status));
        return h;
      }, e => { if (p === homeP) { homeP = null; homeAt = 0; } throw e; });
      homeP = p;
      return p;
    },
    /** Last points status saved on this computer (shown at once while the fresh one loads). */
    /** Below 50 points the important tasks come first (server: _must): { now, list, total, held }, or null. */
    must: () => { const c = KX.cachedStatus(); return c && c.must && c.must.now && (!c.day || c.day === dayKey()) && (c.apps || []).every(a => !a.day || a.day === dayKey()) ? c.must : null; },
    /** Joshua, once a day: another task of today first, the one whose turn it is comes right after it (server: must_skip). */
    rbRecent: async () => { const s = KX.session(); return s ? call('kid_rb_recent', { p_token: s.token }) : null; },   // 孔明's last right-brain trainings: which games
    mustSkip: async pick => { const s = KX.session(); if (!s) return false; const r = await call('kid_must_skip', { p_token: s.token, p_pick: pick }); await KX.home(true).catch(() => 0); return !!(r && r.ok); },
    cachedStatus() {
      const s = KX.session(); if (!s) return null;
      const st = ls.get('kx-status:' + s.kid.username, null);
      if (!st) return null;
      return st.day === dayKey() ? st : Object.assign({}, st, { today: 0, today_star: false, apps: (st.apps || []).map(a => ({ app: a.app, points: 0 })) });
    },

    /** Record a result. Saved to an outbox first, so nothing is lost when offline. */
    /** Points this app can still give today (Infinity = no daily limit). The server applies the same limit. */
    capLeft(app) {
      const cap = RULES.from1224.cap[app], s = KX.session(), day = dayKey(); if (!cap || !s || day < RULES.from1224.day) return Infinity;
      const c = KX.cachedStatus(), a = c && c.day === day && (c.apps || []).find(x => x.app === app), m = ls.get('kx-cap:' + s.kid.username, {});
      return Math.max(0, cap - Math.max(a ? a.points : 0, m.day === day && m[app] || 0));
    },
    /** once: for points that can be earned only once (a lesson step, a chapter, a paper a day…), a fixed name for this
     *  award. The server keeps only the first record with that name, so another computer or app cannot pay it twice. */
    async submit(app, { points, correct = 0, total = 0, detail = {}, once = null, show = null }) {   // show: the points that fly to the total now, when it is not `points`
      const s = KX.session(); if (!s) return false;
      const att = window.KXAttn && KXAttn.take(app); if (att) detail = Object.assign({}, detail, { att });   // how focused he was (attn.js)
      const left = KX.capLeft(app);
      if (left !== Infinity) { points = Math.min(points, left); const k = 'kx-cap:' + s.kid.username; ls.set(k, Object.assign({}, ls.get(k, {}).day === dayKey() ? ls.get(k, {}) : {}, { day: dayKey(), [app]: RULES.from1224.cap[app] - left + points })); }
      const item = { p_token: s.token, p_app: app, p_day: dayKey(), p_points: Math.max(0, Math.round(points)),
                     p_correct: correct, p_total: total, p_detail: detail, p_client_id: once ? `${s.kid.username}:${app}:${once}` : uid(), _kid: s.kid.username };
      const box = ls.get(OUTBOX, []); box.push(item); ls.set(OUTBOX, box);
      { const m = KX.must(); if (item.p_points > 0 && m && m.now !== app) { const c = KX.cachedStatus(), a = c && (c.apps || []).find(x => x.app === app); try { dispatchEvent(new CustomEvent('kx:wait', { detail: { app, first: m.now, n: item.p_points, held: !(a && a.optional) } })); } catch (e) { /* old browser */ } } else if ((show ?? item.p_points) > 0) earned(show ?? item.p_points); }
      changed();
      return KX.flush();
    },
    /* Upload waiting results, one upload at a time. A result whose login is no longer valid gets this child's
     * current login; one the server refuses for good is set aside (kx-outbox-held) so it never blocks the
     * results after it. Results are removed by their id, never by position. */
    flush() {
      if (flushing) return flushing;
      flushing = (async () => {
        const s = KX.session();
        if (s) {    // results held because their login had ended: send them again with this child's new login
          const held = ls.get(OUTBOX_HELD, []), back = held.filter(o => o._why === 'login' && o._kid === s.kid.username);
          if (back.length) {
            ls.set(OUTBOX_HELD, held.filter(o => !back.includes(o)));
            ls.set(OUTBOX, back.map(o => { const x = Object.assign({}, o, { p_token: s.token }); delete x._why; return x; }).concat(ls.get(OUTBOX, [])));
          }
        }
        const drop = (o, why) => {
          ls.set(OUTBOX, ls.get(OUTBOX, []).filter(x => x.p_client_id !== o.p_client_id));
          if (why) { const h = ls.get(OUTBOX_HELD, []); h.push(Object.assign({}, o, { _why: why, _at: Date.now() })); ls.set(OUTBOX_HELD, h.slice(-200)); }
          changed();
        };
        let tries = 0;
        for (;;) {
          const box = ls.get(OUTBOX, []); if (!box.length) return true;
          if (++tries > 500) return false;
          const o = box[0], send = Object.assign({}, o); delete send._kid;
          try { await call('kid_submit', send); drop(o); }
          catch (e) {
            const m = String((e && e.message) || e), now = KX.session();
            if (/not logged in/.test(m)) {
              if (now && o._kid === now.kid.username && o.p_token !== now.token) {   // same child, newer login: use it
                ls.set(OUTBOX, ls.get(OUTBOX, []).map(x => x.p_client_id === o.p_client_id ? Object.assign({}, x, { p_token: now.token }) : x));
                continue;
              }
              drop(o, 'login'); continue;            // kept aside; sent again when this child logs in
            }
            if (/kid_submit: 4\d\d/.test(m)) { console.warn('result refused', m); drop(o, 'refused'); continue; }
            console.warn('upload later', e); return false;   // offline / server busy: try again later
          }
        }
      })().finally(() => { flushing = null; });
      return flushing;
    },
    pending: () => ls.get(OUTBOX, []).length,

    /** Every try of a finished quiz (common/quiz.js), kept so it can be looked at again on any device. */
    quizReviewSave: async (app, lesson, data) => { const s = KX.session(); return s ? call('quiz_review_save', { p_token: s.token, p_app: app, p_lesson: lesson, p_data: data }) : false; },
    quizReview: async (app, lesson) => { const s = KX.session(); return s ? call('quiz_review_get', { p_token: s.token, p_app: app, p_lesson: lesson }) : null; },
    // a quiz still being answered, so it opens the same on every computer and app (table quiz_progress)
    /** One sitting in the block world (apps/blockplanet/trail.js); the whole sitting is sent again each time. */
    gameTrail: async (run, data) => { const s = KX.session(); return s && LIVE ? call('game_trail_put', { p_token: s.token, p_app: 'blockplanet', p_run: run, p_data: data }) : false; },
    quizProgressSave: async (app, lesson, data) => { const s = KX.session(); return s ? call('quiz_progress_save', { p_token: s.token, p_app: app, p_lesson: lesson, p_data: data }) : false; },
    /** Beat Leap: playing time bought with points, 1 point = 1 minute. get / buy(minutes, key: the same key is never charged twice) / use(seconds) → { secs, total } */
    /** Every game, every few seconds (common/gamelock.js): is it locked by a parent? on = a round is running now. */
    /** Which app is open in front of the child now (common/nav.js, every 15 s); the parent page shows it on that app's tag. */
    locks: () => call('kid_locks', { p_token: KX.session().token }),
    restBeat: (mode, on) => call('rest_beat', { p_token: KX.session().token, p_mode: mode, p_on: !!on }),
    here: (app, on) => call('kid_here', { p_token: KX.session().token, p_app: app, p_on: !!on }),
    /** 9:52 pm: 20 more minutes, once a night, until 10:12 pm. */
    gameMore: app => call('game_more', { p_token: KX.session().token, p_app: app }),
    /** Jacob's Browser (mac/browser.swift): sends the addresses he opened and the seconds used, gets the rules, the time left and his points. */
    webSync: (rows, useKey, use) => call('web_sync', { p_token: KX.session().token, p_rows: rows || [], p_use_key: useKey || '', p_use: use || 0 }),
    webBuy: (n, key) => call('web_buy', { p_token: KX.session().token, p_minutes: n, p_key: key }),
    gameBeat: (app, on) => call('game_beat', { p_token: KX.session().token, p_app: app, p_on: !!on }),
    gameTime: {
      get: async () => { const s = KX.session(); return call('game_time_get', { p_token: s.token }); },
      buy: async (n, key) => { const s = KX.session(); return call('game_time_buy', { p_token: s.token, p_minutes: n, p_key: key }); },
      use: async n => { const s = KX.session(); return call('game_time_use', { p_token: s.token, p_secs: n }); },
    },
    /** Minecraft (孔明: Education, 雅格: the normal one): its own bought time, counted by the Mac app (mac/playguard.swift). */
    playTime: {
      get: async () => call('play_time_get', { p_token: KX.session().token, p_app: 'minecraft' }),
      buy: async (n, key) => call('play_time_buy', { p_token: KX.session().token, p_app: 'minecraft', p_minutes: n, p_key: key }),
      use: async n => call('play_time_use', { p_token: KX.session().token, p_app: 'minecraft', p_secs: n }),
    },
    /** What the brother plays now, and the knock at the door of his world (common/bro.js, blockplanet/join.js). */
    bro: {
      now: (inside, world) => call('bro_now', { p_token: KX.session().token, p_in: !!inside, p_world: world || null }),
      knock: () => call('bro_knock', { p_token: KX.session().token }),
      answer: a => call('bro_answer', { p_token: KX.session().token, p_answer: a }),
    },
    /** The world the two brothers share (blockplanet/duo.js). */
    duo: {
      list: async () => call('duo_list', { p_token: KX.session().token }),
      /** 'ask' = please remove it (the second yes removes it), 'keep' = no. */
      remove: async (key, act) => call('duo_remove', { p_token: KX.session().token, p_mode: key, p_act: act }),
      counts: async () => call('world_counts', { p_token: KX.session().token }),
      make: async (key, seed, name) => call('duo_new', { p_token: KX.session().token, p_mode: key, p_seed: seed, p_name: name }),
      open: async (mode, seed) => call('duo_open', { p_token: KX.session().token, p_mode: mode, p_seed: seed }),
      base: async (mode, base) => call('duo_base', { p_token: KX.session().token, p_mode: mode, p_base: base }),
      save: async (mode, key, v) => call('duo_save', { p_token: KX.session().token, p_mode: mode, p_key: key, p_v: v }),
    },
    /** Joshua's Block Planet: its own bought time, counted by the game itself. */
    planetTime: {
      get: async () => call('play_time_get', { p_token: KX.session().token, p_app: 'blockplanet' }),
      buy: async (n, key) => call('play_time_buy', { p_token: KX.session().token, p_app: 'blockplanet', p_minutes: n, p_key: key }),
      use: async n => call('play_time_use', { p_token: KX.session().token, p_app: 'blockplanet', p_secs: n }),
      /** Five English words = 5 minutes, no points, twice a day. Without a key: only how many are left today. */
      quiz: async (key, words, tries) => call('play_time_quiz', { p_token: KX.session().token, p_app: 'blockplanet', p_key: key || null, p_words: words || null, p_tries: tries || 0 }),
    },
    kidLearn: () => { const s = KX.session(); return s ? call('kid_learn', { p_token: s.token }) : Promise.resolve(null); },
    quizProgress: async (app, lesson) => { const s = KX.session(); return s ? call('quiz_progress_get', { p_token: s.token, p_app: app, p_lesson: lesson }) : null; },

    async points() {
      const s = KX.session(); if (!s) return { today: 0, total: 0 };
      try { return await call('kid_points', { p_token: s.token, p_day: dayKey() }) || { today: 0, total: 0 }; }
      catch (e) { return null; }
    },

    /** Every points record of the logged-in child for one day (newest first), incl. ones still waiting to upload. */
    async history(day = dayKey()) {
      const s = KX.session(); if (!s) return null;
      const me = s.kid.username;
      const waiting = ls.get(OUTBOX, []).filter(o => o.p_token === s.token && o.p_day === day).map(o => ({
        username: me, app: o.p_app, day: o.p_day, points: o.p_points, correct: o.p_correct, total: o.p_total,
        detail: o.p_detail || {}, client_id: o.p_client_id, created_at: null, pending: true }));
      let rows = [], offline = false;
      try {
        let mine = null;
        if (day === dayKey()) { const h = await KX.home(); mine = h ? h.rows : null; }
        else { try { mine = await call('kid_history', { p_token: s.token, p_day: day }); } catch (e) { mine = null; } }
        if (!Array.isArray(mine)) mine = [];
        rows = mine.filter(r => r.username === me && r.day === day);
      } catch (e) { offline = true; }
      const seen = new Set(rows.map(r => r.client_id));
      const all = rows.concat(waiting.filter(w => !seen.has(w.client_id)))
        .sort((a, b) => (b.created_at || '9') .localeCompare(a.created_at || '9'));
      return { kid: s.kid, day, rows: all, total: all.reduce((t, r) => t + (r.points || 0), 0), offline };
    },

    /** Per-child local storage key for app state (so two children can share one Mac). */
    key: name => `${name}:${(KX.session() && KX.session().kid.username) || 'guest'}`,

    /** Kids pages: make sure someone is logged in and allowed to use this app. */
    requireApp(appId, home = '../../index.html') {
      const s = KX.session();
      if (!s || !s.kid.apps.includes(appId)) { location.replace(home); return null; }
      // pick up changes the parent made (settings apply from the next time the app opens)
      KX.refreshMe().then(f => { if (!f || !f.kid.apps.includes(appId)) location.replace(home); });
      return s;
    },

    // Parent page
    parentOverview: async (from, to) => {   // host logins (Esther) are not children: leave them out of the parent page
      const d = await pcall('parent_overview', { p_from: from, p_to: to });
      if (d && Array.isArray(d.kids)) d.kids = d.kids.filter(k => !(k.settings && ['host', 'dad'].includes(k.settings.role)));
      if (d && d.plans2) d.plans = (d.plans || []).concat(d.plans2);      // papers and writing
      if (d && d.dues) EXAM_DAYS = new Set(d.dues.filter(x => x.app === 'kmexam').map(x => x.day));
      return d;
    },
    /* ---------- Mummy's Video Call ---------- */
    /* token of the logged-in child (or host) */
    isHost: () => { const s = KX.session(); return !!(s && s.kid.settings && ['host', 'dad'].includes(s.kid.settings.role)); },   // a parent (Mummy or Daddy): Chinese pages, no points
    isDad: () => { const s = KX.session(); return !!(s && s.kid.settings && s.kid.settings.role === 'dad'); },
    vcallList: () => call('vcall_list', { p_token: (KX.session() || {}).token }),
    vcallSave: (id, title, startsAt, invitees) => call('vcall_save', { p_token: (KX.session() || {}).token, p_id: id || null, p_title: title, p_starts_at: startsAt, p_invitees: invitees }),
    /** Mummy, in the meeting: points for one child (more or less than 0). The same key never counts twice. */
    vcallPoints: (id, username, points, note, key) => call('vcall_points', { p_token: (KX.session() || {}).token, p_id: id, p_username: username, p_points: points, p_note: note, p_key: key }),
    vcallDelete: id => call('vcall_delete', { p_token: (KX.session() || {}).token, p_id: id }),
    vcallJoin: id => call('vcall_join', { p_token: (KX.session() || {}).token, p_id: id }),
    /** In a video call, every 20 s: “I am in this call” (off = I left). Daddy sees Mummy's running call with the boys through vcallNow and can join it. */
    vcallBeat: (id, off) => call('vcall_beat', { p_token: (KX.session() || {}).token, p_id: id, p_off: !!off }),
    vcallNow: () => call('vcall_now', { p_token: (KX.session() || {}).token }),
    vcallDecline: id => call('vcall_decline', { p_token: (KX.session() || {}).token, p_id: id }),
    /** Missed calls of the last 7 days that this person has not looked at yet on this device. */
    missedNew: list => { const s = KX.session(), t = s && ls.get('kx-missed-seen:' + s.kid.username, ''); return (list || []).filter(m => !t || m.at > t); },
    missedSeen: list => { const s = KX.session(); if (s && list && list.length) ls.set('kx-missed-seen:' + s.kid.username, list[0].at); },
    vcallCall: to => call('vcall_call', { p_token: (KX.session() || {}).token, p_to: to || [] }),
    vcallRing: () => call('vcall_ring_channel', { p_token: (KX.session() || {}).token }),
    /* where the family is (common/place.js, apps/vcall/map.js) */
    placePut: (lat, lng, acc, device, start) => call('place_put', { p_token: (KX.session() || {}).token, p_lat: lat, p_lng: lng, p_acc: acc, p_device: device, p_start: start }),
    placeOff: () => call('place_off', { p_token: (KX.session() || {}).token }),
    placeList: () => call('place_list', { p_token: (KX.session() || {}).token }),
    /* ---------- chat (Family Videocall/Chat) ---------- */
    /** No notification sounds (Singapore time): 雅格 and 孔明 21:30–07:00, 雅格 also 14:40–17:15. Notifications still show. */
    /** A child who can call and write to one friend only (the database decides; this is for the words on the page). */
    palOnly: () => ({ april: 'Joshua', natalie: 'Joshua' })[((KX.session() || {}).kid || {}).username] || '',
    quiet: (at = Date.now(), user = ((KX.session() || {}).kid || {}).username) => {
      const m = Math.floor(at / 60000 + 480) % 1440, night = m >= 1290 || m < 420;
      return user === 'joshuagao' ? night : user === 'jacobgao' ? night || (m >= 880 && m < 1035) : false;
    },
    /** Splits a chat message at its @names → [[text, username or null], …]. members: from chat_state. */
    chatTags: (body, members) => {
      const names = []; (members || []).forEach(u => [u.name, u.en, ...(u.host ? ['Mummy', 'Mum', '妈妈'] : [])].forEach(n => { if (n) names.push([n, u.username]); }));
      names.sort((a, b) => b[0].length - a[0].length); if (!names.length) return [[body, null]];
      const re = new RegExp('(^|[^A-Za-z0-9_])(@(?:' + names.map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (/[A-Za-z]$/.test(n) ? '(?![A-Za-z])' : '')).join('|') + '))', 'gi');
      const out = []; let at = 0, x;
      while ((x = re.exec(body))) { const i = x.index + x[1].length, who = x[2].slice(1).toLowerCase(); if (i > at) out.push([body.slice(at, i), null]); out.push([x[2], names.find(([n]) => n.toLowerCase() === who)[1]]); at = i + x[2].length; re.lastIndex = at; }
      if (at < body.length) out.push([body.slice(at), null]); return out;
    },
    chatState: () => call('chat_state', { p_token: (KX.session() || {}).token }),
    chatSend: (thread, uid, body) => call('chat_send', { p_token: (KX.session() || {}).token, p_thread: thread, p_uid: uid, p_body: body }),
    chatRead: (thread, id) => call('chat_read', { p_token: (KX.session() || {}).token, p_thread: thread, p_id: id }),
    /** Lists messages (with links to the private files), sends a picture / voice / drawing / file, recalls a message: function "chat". */
    async chatFn(o) {
      if (TRY) throw new Error('not in a test');
      const f = new FormData(); f.append('token', (KX.session() || {}).token || ''); Object.entries(o).forEach(([k, v]) => v instanceof Blob ? f.append(k, v, 'file') : f.append(k, String(v)));
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), o.file ? 180000 : 30000);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/chat`, { method: 'POST', signal: ctl.signal, body: f, headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` } });
        const j = await r.json().catch(() => null); if (!j || !j.ok) throw new Error((j && j.error) || 'chat ' + r.status); return j;
      } finally { clearTimeout(timer); }
    },
    /** A live message channel (Supabase Realtime broadcast; demo mode: other tabs of this browser).
     *  channel(name, onMsg) → { send(msg), close(), onopen } — used for call set-up and for ringing. */
    channel(name, onMsg) {
      if (TRY) return { send() {}, close() {}, onopen: null };   // a test never reaches the children's computers
      if (!LIVE) { const bc = new BroadcastChannel(name); bc.onmessage = e => onMsg(e.data);
        const api = { send: m => bc.postMessage(JSON.parse(JSON.stringify(m))), close: () => bc.close(), onopen: null }; setTimeout(() => api.onopen && api.onopen(), 0); return api; }
      let ws = null, ref = 0, hb = 0, closed = false, ready = false, late = 0, tries = 0; const queue = [], topic = 'realtime:' + name;
      const api = {
        send(m) { const f = { topic, event: 'broadcast', payload: { type: 'broadcast', event: 'msg', payload: m }, ref: String(++ref), join_ref: '1' };
          if (ready && ws && ws.readyState === 1) ws.send(JSON.stringify(f)); else queue.push(f); },
        close() { closed = true; clearInterval(hb); clearTimeout(late); try { ws && ws.close(); } catch (e) { /* closed */ } },
        onopen: null,
      };
      const connect = () => {
        if (closed) return; clearTimeout(late); let over = false;
        const again = () => { if (over) return; over = true; clearInterval(hb); clearTimeout(late); ready = false; try { me.close(); } catch (e) { /* closed */ } if (!closed) setTimeout(connect, tries++ < 3 ? 400 : 3000); };
        late = setTimeout(again, 7000);   // a slow network: a line that is not ready after 7 s is dialled again
        const me = ws = new WebSocket(cfg.supabaseUrl.replace(/^http/, 'ws').replace(/\/$/, '') + `/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.supabaseAnonKey)}&vsn=1.0.0`); ready = false;
        ws.onopen = () => {
          if (over) return; ws.send(JSON.stringify({ topic, event: 'phx_join', ref: String(++ref), join_ref: '1',
            payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false }, access_token: cfg.supabaseAnonKey } }));
          clearInterval(hb); hb = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); } catch (e) { /* reconnects */ } }, 25000);
        };
        ws.onmessage = e => {
          if (over) return; let m; try { m = JSON.parse(e.data); } catch (er) { return; }
          if (m.topic === topic && ((m.event === 'phx_reply' && !ready && m.payload && m.payload.status === 'error') || m.event === 'phx_error' || m.event === 'phx_close')) { tries = Math.max(tries, 3); again(); return; }
          if (m.event === 'phx_reply' && m.topic === topic && m.payload && m.payload.status === 'ok' && !ready) {
            ready = true; tries = 0; clearTimeout(late); while (queue.length) ws.send(JSON.stringify(queue.shift())); if (api.onopen) api.onopen(); return; }
          if (m.event === 'broadcast' && m.payload && m.payload.event === 'msg') onMsg(m.payload.payload);
        };
        ws.onclose = again; ws.onerror = again;
      };
      connect();
      return api;
    },

    /** Is the AI helper set up (function deployed + Claude key present)? Checked once per page, 6 s max. */
    aiReady() {
      if (KX._aiReady) return KX._aiReady;
      const s = KX.session();
      if (!LIVE || !s || !s.token || !navigator.onLine) return Promise.resolve(false);
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 6000);
      KX._aiReady = fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/ai`, {
        signal: ctl.signal, headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` } })
        .then(r => r.ok ? r.json() : null).then(j => !!(j && j.ok && j.key)).catch(() => false)
        .finally(() => clearTimeout(timer));
      return KX._aiReady;
    },

    /** The composition teacher (Supabase function "mark-writing"): marks, circled mistakes, better sentences … or null when it cannot be reached. */
    async markWriting(input, { timeout = 110000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/mark-writing`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, input }) });
        const j = await r.json(); return r.ok && j.ok ? j.result : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    /** Natalie in the block game answers (Supabase function "game-friend"); null when she cannot be reached. */
    async gameFriend(input, { timeout = 20000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/${input.banter ? 'team-banter' : 'game-friend'}`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, input }) });
        const j = await r.json(); return r.ok && j.ok ? j.result : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    /** The children at the skating team's table answer Joshua (Supabase function "table-talk"); null when they cannot be reached. */
    async tableTalk(input, { timeout = 25000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/table-talk`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, input }) });
        const j = await r.json(); return r.ok && j.ok ? j.result : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    /** The study coach of Jacob SSP S3-S4 Studies (Supabase function "study-coach"): teaches an idea or a method; null when it cannot be reached. */
    async studyCoach(input, { timeout = 75000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/study-coach`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, input }) });
        const j = await r.json(); return r.ok && j.ok ? j.result : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    /** The teacher in the bottom right corner (Supabase function "ask-teacher"): { result, left } or { err: 'limit' | 'net' }. */
    async askTeacher(input, { timeout = 60000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return { err: 'net' };
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/ask-teacher`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, input }) });
        const j = await r.json(); return r.ok && j.ok ? { result: j.result, left: j.left } : { err: r.status === 429 ? 'limit' : 'net' };
      } catch (e) { return { err: 'net' }; } finally { clearTimeout(t); }
    },

    /** SocialX: the people of a practice talk and the coach (Supabase function "social-coach"): mode 'reply', 'hint', 'report', 'redo' → { result, left } or { err: 'limit' | 'net' }. */
    async social(mode, input, { timeout = 80000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return { err: 'net' };
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/social-coach`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, mode, input }) });
        const j = await r.json(); return r.ok && j.ok ? { result: j.result, left: j.left } : { err: r.status === 429 ? 'limit' : 'net' };
      } catch (e) { return { err: 'net' }; } finally { clearTimeout(t); }
    },

    /** Mr Jack goes through a marked composition (Supabase function "writing-teacher"): mode 'plan' or 'reply'; null when he cannot be reached. */
    async writingTeacher(mode, input, { timeout = 90000 } = {}) {
      const s = KX.session(); if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/writing-teacher`, { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` }, body: JSON.stringify({ token: s.token, mode, input }) });
        const j = await r.json(); return r.ok && j.ok ? j.result : null;
      } catch (e) { return null; } finally { clearTimeout(t); }
    },

    /** Ask the shared AI helper (Supabase function "ai"). Tasks: check-answers, hint, writing-feedback,
     *  make-questions, explain-mistake. Resolves to the task's result, or null when AI is not available
     *  (offline, demo mode, not set up, error) — callers keep an offline fallback. */
    async ai(task, input, { timeout = 30000 } = {}) {
      const s = KX.session();
      if (!LIVE || !s || !s.token) return null;
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), timeout);
      try {
        const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/functions/v1/ai`, {
          method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}` },
          body: JSON.stringify({ task, token: s.token, input }),
        });
        const j = await r.json().catch(() => null);
        if (j && j.ok) return j.result;
        console.warn('AI unavailable:', task, r.status, j && j.error, j && j.detail);
        return null;
      } catch (e) {
        console.warn('AI unavailable:', task, e && e.name);
        return null;
      } finally { clearTimeout(timer); }
    },
    earned,
    /** Balance, today's points, streaks and today's progress per app (points still waiting to upload included). */
    async status() {
      const s = KX.session(); if (!s) return null;
      const wait = ls.get(OUTBOX, []).filter(o => o.p_token === s.token);
      let st;
      try { const h = await KX.home(); st = h && h.status ? JSON.parse(JSON.stringify(h.status)) : null; } catch (e) { return null; }
      if (!st || typeof st.total !== 'number') return st ? { today: st.today || 0, total: st.total || 0, streak: 0, apps: [] } : null;
      wait.forEach(o => { st.total += o.p_points; if (o.p_day === dayKey()) { st.today += o.p_points; const a = (st.apps || []).find(x => x.app === o.p_app); if (a) a.points += o.p_points; } });
      return st;
    },
    /** Did the points change on the server (another computer, a parent, a game bought, the night count)? Then everything on the page that shows points is refreshed. */
    async pointsWatch() {
      const s = KX.session(); if (!s) return; const r = await call('kid_points_mark', { p_token: s.token }); if (!r || !KX.session() || KX.session().token !== s.token) return;
      if (ptsMark !== r.m) { const st = KX.cachedStatus(); ptsMark = r.m; if (ptsSeen || !st || st.total !== r.total || st.today !== r.today) changed(); } ptsSeen = true;
    },
    /** All points changes (app points, bonuses, penalties, streaks, parent rewards/deductions/redeems) in a date range. */
    async transactions(from, to) {
      const s = KX.session(); if (!s) return null;
      const res = await call('kid_transactions', { p_token: s.token, p_from: from, p_to: to });
      if (!res) return null;
      const wait = ls.get(OUTBOX, []).filter(o => o.p_token === s.token && o.p_day >= from && o.p_day <= to)
        .map(o => ({ kind: 'app', category: o.p_app, day: o.p_day, points: o.p_points, correct: o.p_correct, total: o.p_total, detail: o.p_detail || {}, note: '', created_at: new Date().toISOString(), pending: true }));
      res.rows = wait.concat(res.rows || []);
      return res;
    },
    journalList: () => { const s = KX.session(); return s ? call('kid_journal_list', { p_token: s.token }) : Promise.resolve(null); },
    async journalSave(day, body) {
      const s = KX.session(); if (!s) throw new Error('not logged in');
      const r = await call('kid_journal_save', { p_token: s.token, p_day: day, p_body: body });
      if (r && r.points > 0) earned(r.points);
      changed();
      return r;
    },
    parentTransactions: (username, from, to) => pcall('parent_transactions', { p_username: username, p_from: from, p_to: to }),
    /** 孔明 Exam Papers plan: the child's own (30 days back, one week ahead) and the parent's (all; add, change, remove). */
    examPlan: () => { const s = KX.session(); return s ? call('exam_plan_get', { p_token: s.token }) : Promise.resolve(null); },
    parentExamPlan: username => pcall('parent_exam_plan', { p_username: username }),
    parentExamSet: (username, id, due, subject) => pcall('parent_exam_set', { p_username: username, p_id: id || null, p_due: due, p_subject: subject }),
    parentExamRemove: (username, id) => pcall('parent_exam_remove', { p_username: username, p_id: id }),
    /** The next paper that is not done yet, from the points status on this computer. */
    examNext: () => { const c = KX.cachedStatus(), e = LIVE ? (c && c.exam) || [] : demoExam(demoDb()); return e.find(x => !x.done && x.due >= dayKey()) || null; },
    EXAM_SUBJECTS: { maths: 'Maths', english: 'English', hcl: 'Higher Chinese', science: 'Science' },
    parentAdjust: (username, kind, category, points, note, day, detail) =>
      pcall('parent_adjust', { p_username: username, p_kind: kind, p_category: category, p_points: points, p_note: note, p_day: day, p_detail: detail || {} }),
    parentEditAdjust: (id, e) => pcall('parent_edit_adjust', { p_id: id, p_kind: e.kind, p_category: e.category, p_points: e.points, p_note: e.note, p_detail: e.detail || {} }),
    parentDeleteAdjust: id => pcall('parent_delete_adjust', { p_id: id }),
    parentSetApps: (username, apps) => pcall('parent_set_apps', { p_username: username, p_apps: apps }),
    /** Games of Jacob and Joshua: what is being played, for how long, and lock or open it at once. Without a name: only look. */
    /** Jacob Library, this week's plan (3 chapters of one book, Monday to Sunday). The last answer is kept for the home page. */
    libraryWeek: async done => { const s = KX.session(); if (!s || s.kid.username !== 'jacobgao') return null; const w = done ? await call('library_done', { p_token: s.token, p_book: done.book, p_chapter: done.n, p_day: done.day, p_title: done.title }) : await call('library_week', { p_token: s.token }); if (w) ls.set('kx-libweek', w); return w; },
    libraryPlan: w => { const t = dayKey(), i = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(new Date(t + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' })); if (!w || t < w.from || t > w.to) return null; const due = !w.counts ? 0 : i >= 5 ? 3 : i >= 3 ? 2 : i >= 1 ? 1 : 0; return { left: Math.max(0, w.need - w.have), due, behind: w.have < due, last: i === 6 }; },
    parentReading: () => pcall('parent_reading', {}),
    /** Jacob's and Joshua's block worlds, day by day: { username: { play, runs, words, saff } }. */
    parentTrail: () => pcall('parent_trail', {}),
    /** Jacob's talks of one day with the friends in his world, word by word: [{ id, at, w, t, on, l: [[1 = he, text]] }]. */
    parentTalks: (username, day) => pcall('parent_talks', { p_username: username, p_day: day }),
    parentWorlds: () => pcall('parent_worlds', {}),
    /** How Jacob worked on his reading and SSP questions, one row for each day and computer (trace.js). */
    /** Both boys, every learning app: results of 28 days in short form, and how they worked. */
    parentInsight: () => pcall('parent_insight', {}),
    parentAnswers: () => pcall('parent_answers', {}),
    /** Jacob Daily Comprehension: his reading level for this day's lesson, from his own results (database: _jcomp_level). */
    readingLevel: async lesson => { const s = KX.session(); return s && LIVE ? call('jcomp_level', { p_token: s.token, p_lesson: lesson }) : null; },
    readingPack: async (app, lesson) => { const s = KX.session(); return s && LIVE ? call('reading_pack', { p_token: s.token, p_app: app, p_lesson: lesson }) : null; },
    /** Short messages from Mum & Dad to one child: they pop up in the child's app and as a Mac notification. */
    parentNotes: (username, text, key) => pcall('parent_notes', { p_username: username || null, p_text: text || null, p_key: key || null }),
    /** Free play time from a parent: what the child was not told twice yet. told = the id he was just told about. */
    bonus: told => { const s = KX.session(); return s && LIVE ? call('kid_bonus', { p_token: s.token, p_told: told || null }) : Promise.resolve(KX.__bonus || []); },
    /** Coach Jill's own message for Jacob, or null; seen = the id he has closed. */
    jillNote: seen => { const s = KX.session(); return s ? call('kid_jill_note', { p_token: s.token, p_seen: seen || null }) : Promise.resolve(null); },
    kidNotes: (seen, got) => { const s = KX.session(); return s ? call('kid_notes_all', { p_token: s.token, p_seen: seen || null, p_got: got || null }) : Promise.resolve([]); },
    /** Bonus points for getting better: the levels of this child, and the new ones (the server adds the points). */
    /** 斗地主: the tables of the three children. what: home, open, get, ask, ans, deal, put, ready, leave. */
    ddz: (what, id, ver, data) => { const s = KX.session(); return s && LIVE ? call('ddz', { p_token: s.token, p_what: what, p_id: id || null, p_ver: ver === undefined ? null : ver, p_data: data || null }) : Promise.resolve(window.DDZ_SRV ? window.DDZ_SRV(what, id, ver, data) : { tables: [] }); },
    /** The level core: every app says here how well one round went (a score, a percentage or seconds). Better, worse or the same is worked out for all apps in one place
     *  on the server (_skill_trend). group: small rounds are first averaged, so many of them count as one. New apps for Jacob and Joshua call this after each round. */
    skillLog: (app, v, group = 1) => { const s = KX.session(); if (!s || !['jacobgao', 'joshuagao'].includes(s.kid.username) || !Number.isFinite(+v)) return Promise.resolve(false); const k = `kx-skl:${s.kid.username}:${app}`, l = [...(group > 1 ? ls.get(k, []) : []), +v]; if (l.length < group) { ls.set(k, l); return Promise.resolve(true); } if (group > 1) ls.set(k, []); const m = Math.round(10 * l.reduce((a, b) => a + b, 0) / l.length) / 10; if (!LIVE) { const d = ls.get('zz-skilllog', []); d.push([app, m]); ls.set('zz-skilllog', d); return Promise.resolve(true); } return call('kid_skill_log', { p_token: s.token, p_app: app, p_v: m }).catch(() => false); },
    /** What went well lately, for the teachers in the game. */
    good: () => { const s = KX.session(); return s && LIVE ? call('kid_good', { p_token: s.token }) : Promise.resolve(ls.get('zz-good', null)); },
    skills: () => { const s = KX.session(); return s && LIVE ? call('kid_skills', { p_token: s.token }) : Promise.resolve(ls.get('zz-skills', null)); },
    /** The chess school of the two brothers: levels, invitations and moves. */
    chess: { home: (lv, pz, gm) => call('chess_home', { p_token: KX.session().token, p_lv: lv || null, p_pz: pz || null, p_gm: gm || null }), ask: (side, odds) => call('chess_ask', { p_token: KX.session().token, p_side: side, p_odds: odds || '' }), act: (id, what, n, uci) => call('chess_do', { p_token: KX.session().token, p_id: id, p_what: what, p_n: n == null ? null : n, p_uci: uci || null }) },
    /** The school list (common/schoollist.js): the words of every item, for the child and for the parent page. Order, points and school days are kept in the database (_school_items, _school_day). */
    schoolItems: u => u === 'jacobgao' ? [
      { id: 'check', zh: '查看 SLS 和 Google Classroom 的作业', t: 'Check SLS & Google Classroom', d: 'Open both and look at every assignment: what is new, and when is it due?', links: ['sls', 'gclass'] },
      ...[['en', 'English', '英文'], ['cl', 'Chinese', '华文'], ['ma', 'Mathematics', '数学'], ['ss', 'Social Studies', '社会研究'], ['geo', 'Geography', '地理'], ['chem', 'Chemistry', '化学'], ['bio', 'Biology', '生物'], ['ess', 'Exercise & Sports Science', '运动科学']].map(([id, t, zh]) => ({ id, t: `${t} homework`, zh: `${zh}作业`, d: `Is there ${t} homework today? If yes, do today's part first, then tick it. You can write in the remark what it is.`, q: true, none: 'No homework today', done: "Yes, and I did today's part", noneZh: '今天没有作业', doneZh: '有作业，今天的部分做完了' })),
      { id: 'plan', zh: '把训练和活动写进 Apple 日历', t: 'Plan in Apple Calendar', d: 'Open Calendar and put in your training and your other activities, at least for today and tomorrow.' },
      { id: 'bag', zh: '准备训练包和今天要用的东西', t: 'Pack your training bag', d: 'Pack the training bag and everything you need for today.' }
    ] : [
      { id: 'lost', zh: '检查水壶、书、老师给的材料和钱包有没有弄丢', t: 'Is anything lost?', d: 'Check your water bottle, all the books and papers from your teachers in your school bag, your wallet and your other things. Is something missing? Write it in the remark and tell Daddy.' },
      { id: 'wallet', zh: '看钱包里有没有钱', t: 'Look in your wallet', d: 'Is there money in your wallet? If not, ask Daddy for some, politely.', links: ['vcall'] },
      { id: 'diary', zh: '看 APLS diary book 和老师的 note / slip', t: 'Read your APLS diary book', d: 'Read your diary book and every note or slip from your teacher. Show them to Daddy if he has to sign.' },
      { id: 'table', zh: '看课程表：下一个上学日上什么科目', t: 'Look at your timetable', d: 'Which subjects do you have on your next school day?' },
      ...[['en', 'English', '英文'], ['ma', 'Math', '数学'], ['cl', 'Chinese', '华文']].map(([id, t, zh]) => ({ id, t: `School ${t} homework`, zh: `学校${zh}作业`, d: `Is there ${t} homework from Alexandra Primary School? If yes, do it first, then tick it.`, q: true, none: 'No homework today', done: 'Yes, and I did it', noneZh: '今天没有作业', doneZh: '有作业，做完了' })),
      { id: 'spell', zh: '华文听写（2–3 天内）', t: 'Chinese spelling 听写', d: 'Is there a 听写 in the next 2 to 3 days? If yes, practise the words first, then tick it.', q: true, none: 'No 听写 soon', done: 'Yes, and I practised', noneZh: '2–3 天内没有听写', doneZh: '有听写，练习了' },
      { id: 'sls', zh: '查看 SLS', t: 'Check SLS', d: 'Open SLS and look for new work from your teachers.', links: ['sls'] },
      { id: 'bag', zh: '整理书包和文具盒', t: 'Pack your school bag', d: 'Make your bag clean and tidy. Put in the books for your next school day. Check your pencil case: pencils, eraser, pens and ruler.' }
    ],
    schoolItem: (id, u) => (u ? KX.schoolItems(u) : [...KX.schoolItems('jacobgao'), ...KX.schoolItems('joshuagao')]).find(x => x.id === id) || { t: id, zh: id },
    school: () => call('kid_school', { p_token: KX.session().token }),
    schoolTick: (item, ans, note) => call('kid_school_tick', { p_token: KX.session().token, p_item: item, p_ans: ans || null, p_note: note == null ? null : note }),
    schoolNote: (item, note) => call('kid_school_note', { p_token: KX.session().token, p_item: item, p_note: note }),
    parentSchool: () => pcall('parent_school', {}),
    parentSchoolFalse: (username, day, item, on) => pcall('parent_school_false', { p_username: username, p_day: day, p_item: item, p_on: !!on }),
    parentSchoolOff: (username, off) => pcall('parent_school_off', { p_username: username, p_off: !!off }),
    /** The parent ends a child's break. Returns the same list as parentGames. */
    parentRestEnd: username => pcall('parent_rest_end', { p_username: username }),
    /** A break of 15 minutes that starts now. */
    parentRestStart: username => pcall('parent_rest_start', { p_username: username }),
    /** After 9:52 pm: the parent gives 15 or 30 more minutes of games. Returns the same list as parentGames. */
    /** SSP / Focus Training: the parent makes the other one today's. */
    parentTurnSwitch: (username, app) => pcall('parent_turn_switch', { p_username: username, p_app: app }),
    /** Free tickets for places in the block game: what he has, and using one (true = used now, false = it is gone). */
    /** What Jacob says about an app (common/feedback.js), and the parents' list of it. */
    feedback: async (app, mood, text, key) => { const s = KX.session(); return s ? call('kid_feedback_put', { p_token: s.token, p_app: app, p_mood: mood || null, p_text: text || '', p_key: key }) : undefined; },
    parentFeedback: (id, done) => pcall('parent_feedback', { p_id: id || null, p_done: done == null ? null : !!done }),
    kidVouchers: async () => { const s = KX.session(); return s ? call('kid_vouchers', { p_token: s.token }) : []; },
    voucherUse: async (ids, key, who) => { const s = KX.session(); return s ? call('voucher_use', { p_token: s.token, p_ids: ids, p_key: key, p_with: who || null }) : null; },
    /** No arguments: only the lists of both boys. n = 1 or 2 tickets; drop = take an unused one back. */
    parentVoucher: (username, place, n, key, drop) => pcall('parent_voucher', { p_username: username || null, p_place: place || null, p_n: n || null, p_key: key || null, p_drop: drop || null }),
    parentGameExtend: (username, minutes) => pcall('parent_game_extend', { p_username: username, p_minutes: minutes }),
    /** Jacob's Browser: the addresses of a day, the closed sites, the closed times. */
    parentAsks: (username, day) => pcall('parent_asks', { p_username: username, p_day: day }),
    parentWeb: (username, day) => pcall('parent_web', { p_username: username, p_day: day }),
    parentWebBlock: (username, site, on) => pcall('parent_web_block', { p_username: username, p_site: site, p_on: !!on }),
    parentWebTimes: (username, periods) => pcall('parent_web_times', { p_username: username, p_periods: periods }),
    parentGames: (username, apps, on) => pcall('parent_games', { p_username: username || null, p_apps: apps || null, p_on: on == null ? null : on }),
    parentSetSettings: (username, settings) => pcall('parent_set_settings', { p_username: username, p_settings: settings }),
    /** Read-only share page (no login): a child's points summary from a secret link token. */
    publicSummary: token => call('public_summary', { p_share: token }),
    /** Clarisse's and April's family pages: take points away (the same key is never taken twice) / undo it. */
    familyDeduct: (token, points, note, key) => call('family_deduct', { p_share: token, p_points: points, p_note: note, p_key: key }),
    familyReward: (token, points, note, key) => call('family_reward', { p_share: token, p_points: points, p_note: note, p_key: key }),
    familyDeductUndo: (token, id) => call('family_deduct_undo', { p_share: token, p_id: id }),
    parentJournal: (username, from, to) => pcall('parent_journal', { p_username: username, p_from: from, p_to: to }),
    /** What the boys write and tell, how good it is, which school year it matches (function writing-level). */
    parentWriting: () => pcall('parent_writing', {}),
    parentTold: () => pcall('parent_told', {}),
    parentJournalAudio: async (username, day) => LIVE ? journalGet({ ptoken: ls.get(PTOKEN, null) || '', username, day }) : fromB64(await pcall('parent_journal_audio', { p_username: username, p_day: day })),

    /* Parent login (username + password, chosen by the parent; the database keeps only a hash). */
    parentLoggedIn: () => !!ls.get(PTOKEN, null),
    parentAuthState: () => call('parent_auth_state', {}),
    async parentLogin(username, password) {
      const r = await call('parent_login', { p_username: username, p_password: password });
      if (r && r.ok) ls.set(PTOKEN, r.token);
      return r;
    },
    async parentSetup(username, password) {
      const r = await call('parent_setup', { p_username: username, p_password: password });
      if (r && r.ok) ls.set(PTOKEN, r.token);
      return r;
    },
    async parentLogout() {
      const t = ls.get(PTOKEN, null); ls.del(PTOKEN);
      if (t) { try { await call('parent_logout', { p_ptoken: t }); } catch (e) { /* offline */ } }
    },

    /** Voice journal: save a recording (Blob) for a day; play one back. */
    async journalSaveVoice(day, blob, seconds) {
      const s = KX.session(); if (!s) throw new Error('not logged in');
      let r;
      if (LIVE) r = await journalFn({ action: 'save', token: s.token, day, seconds: Math.round(seconds), audio: blob });   // the file goes to private storage, not into the database
      else { const b64 = await new Promise((ok, bad) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1] || ''); fr.onerror = bad; fr.readAsDataURL(blob); });
        r = await call('kid_journal_save_voice', { p_token: s.token, p_day: day, p_audio: b64, p_mime: blob.type || 'audio/mp4', p_seconds: Math.round(seconds) }); }
      if (r && r.points > 0) earned(r.points);
      changed();
      return r;
    },
    /** → { src, mime, seconds } ready for an <audio>, or null */
    /** The words of his voice journal, found by his own Mac (journal.js). */
    journalHeard: (day, text) => { const s = KX.session(); return s ? call('kid_journal_heard', { p_token: s.token, p_day: day, p_text: text }) : Promise.resolve(false); },
    journalAudio: async day => { const s = KX.session(); if (!s) return null; return LIVE ? journalGet({ token: s.token, day }) : fromB64(await call('kid_journal_audio', { p_token: s.token, p_day: day })); },
  };
  /** Points an app can give in one day (its normal daily plan), shown as "earned / this" in the progress lists.
   *  Apps without a fixed daily cap use one day's plan: Exam Papers and World Explorer = one paper / lesson,
   *  SSP Studies = today's set (10 steps × 4). Bonuses (e.g. Speed Math 💎 +2) can go above it. */
  const rbNeed = st => Math.min(4, (Array.isArray(st.games) && st.games.length ? st.games : ['flash', 'photo']).reduce((n, g) => n + (['flash', 'photo', 'mandala', 'imagine'].includes(g) ? 2 : 1), 0));
  function dailyMax(app, settings, u) {
    const st = (settings && settings[app]) || {};
    const sum = steps => steps.reduce((t, s) => t + s.points, 0);
    switch (app) {
      case 'pinyin': return Number(st.count) > 0 ? Number(st.count) : 20;                 // 1 point per word, 20 words by default
      case 'rightbrain': return u === 'joshuagao' ? 3 * (rbNeed(st) + 1) : 3 * (Array.isArray(st.games) && st.games.length ? st.games.length : 7);   // 孔明: four games he picks, and Mind Movie on top
      case 'rbteen': return RULES.from1224.cap.rbteen;   // 7 games × 3, at most 17 a day
      case 'reading': return sum(READING_STEPS);
      case 'cnreading': return sum(CN_READING_STEPS);
      case 'jcomp': return sum(JCOMP_STEPS);
      case 'joshcomp': return sum(joshcompSteps(u));
      case 'bible': return sum(BIBLE_STEPS);
      case 'jbible': return sum(JBIBLE_STEPS);
      case 'mathmine': return 5 * 3;
      case 'dropkid': case 'gridteen': return 4;
      case 'journal': return JOURNAL_PTS[u || ((KX.session() || {}).kid || {}).username] || 10;
      case 'vcall': case 'beatleap': case 'blockplanet': case 'minecraft': return 0;
      case 'chess': return dayKey() >= '2027-01-03' ? 7 : 12;   // 60% since 3 Jan 2027: 6 for lesson, puzzles, games and wins together (10 before), and 1 for the check-in (2); streak rewards come on top
      case 'doudizhu': case 'patience': case 'sls': case 'gclass': case 'browser': return 0;
      case 'cube': return 15;   // points for getting better; the server checks each one (_cube_points)
      case 'typing': if ((u || ((KX.session() || {}).kid || {}).username) === 'joshuagao') return 10;   // his training on Tuesday and Friday
        return 30;   // 3 rounds of 10; the server checks each round (_typing_points)
      case 'jlibrary': return 2;   // one section of up to 50 minutes
      case 'focus': return RULES.from1224.cap.focus;
      case 'kmexam': return 17;      // with the warm-up on his weak points (2)
      // a paper: round(score ÷ 10 × 1.5), raised by 50% on 24 Dec 2026
      case 'kmgeo': return 10;
      case 'engstar': return (u || ((KX.session() || {}).kid || {}).username) === 'joshuagao' ? (dayKey() >= '2027-01-02' ? 38 : 35) : 15;   // Joshua: lesson 14 + review 9 + one writing step 12; others 6 + 4 + 5
      case 'jwrite': case 'social': case 'huawen': return 15;
      case 'cnwrite': return 20;   // all parts of the day finished
      case 'abacus': return 20;   // Monday and Thursday: 8 for the whole training, up to 12 for right answers
      case 'horrible': return 6;   // the daily goal: one chapter heard + all 5 questions right (more chapters give 6 each, no maximum)
      case 'babastory': return 5;   // one new episode: heard +1, all 4 questions right +4
      case 'jg2': return 40;   // today's set: 10 steps × 4
      default: return 10;
    }
  }
  /** Apps with several steps: they count in the progress chart only when every step is done (the server says so: 'complete').
   *  All other apps: 4+ points (拼音 and the journal give points only when finished). Deductions and Star Day stay at 4+ points. */
  function isComplete(a) {
    const full = ['reading', 'cnreading', 'joshcomp', 'jcomp', 'kmgeo', 'mathmine', 'engstar', 'jbible', 'babastory', 'rightbrain'];
    return full.includes(a.app) && a.complete != null ? !!a.complete : a.points >= (a.app === 'babastory' ? appNeed('babastory') : Math.max(RULES.starMin, appNeed(a.app)));   // Focus needs 10 and SSP 25: below that they still lose points
  }
  /** The same rule from result rows (demo mode). Mirrors app_complete() in supabase/update_33_progress_full.sql. */
  function completeFrom(rows, app, d) {
    const mine = rows.filter(r => r.app === app && r.day <= d), now = mine.filter(r => r.day === d);
    if (now.reduce((t, r) => t + r.points, 0) < (app === 'babastory' ? RULES.babastory.need : Math.max(RULES.starMin, appNeed(app, d)))) return false;
    if (app === 'babastory' && d >= RULES.strict.from) return now.some(r => (r.detail || {}).step === 'quiz' && r.points > 0);
    const x = r => r.detail || {}, steps = { reading: 4, cnreading: 5, joshcomp: 2, jcomp: 2, jbible: 3 }[app];
    if (steps) return now.some(t => new Set(mine.filter(r => x(r).date === x(t).date && x(r).step).map(r => x(r).step)).size >= steps);
    if (app === 'kmgeo') return now.some(r => x(r).step === 'quiz' && r.points > 0);
    if (app === 'engstar') return now.some(r => x(r).dayDone);
    if (app === 'rightbrain' && now[0].username === 'joshuagao' && d >= '2027-01-01') return new Set(now.map(r => x(r).game).filter(g => g && g !== 'Mind Movie')).size >= 4;
    if (app === 'mathmine') return new Set(now.filter(r => !x(r).practice).map(r => x(r).group).filter(Boolean)).size >= 5;
    return true;
  }
  /** Is this app done today for the logged-in child? (home page cards) */
  function doneToday(app, points) { const c = KX.cachedStatus(), a = c && (c.apps || []).find(x => x.app === app); return isComplete({ app, points: points || 0, complete: a ? !!a.complete : false }); }
  /** Today's app progress: share of today's apps that are done; finished apps (🏁) are left out. */
  function progressOf(apps) {
    const act = (apps || []).filter(a => !a.done && !(a.optional != null ? a.optional : isOptional(a.app)));
    const doneN = act.filter(isComplete).length;
    return { done: doneN, total: act.length, pct: act.length ? Math.round(doneN / act.length * 100) : 0 };
  }
  /** Progress ring (SVG). size in px; mark = Star Day share (70 / 80) drawn as a small tick. */
  function donut(pct, { size = 30, stroke = 4, mark = null, label = '' } = {}) {
    const NS = 'http://www.w3.org/2000/svg', r = 15.9155, c = 100;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 36 36'); svg.setAttribute('width', size); svg.setAttribute('height', size);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label || `${pct}% done`);
    svg.classList.add('kx-donut');
    const mkc = (cls, dash) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', 18); e.setAttribute('cy', 18); e.setAttribute('r', r);
      e.setAttribute('fill', 'none'); e.setAttribute('stroke-width', stroke * 36 / size); e.setAttribute('class', cls);
      if (dash != null) { e.setAttribute('stroke-dasharray', `${dash} ${c}`); e.setAttribute('transform', 'rotate(-90 18 18)'); e.setAttribute('stroke-linecap', dash > 0 && dash < 100 ? 'round' : 'butt'); }
      return e; };
    svg.appendChild(mkc('kx-donut-track'));
    svg.appendChild(mkc('kx-donut-fill' + (pct >= 100 ? ' full' : mark && pct >= mark ? ' star' : ''), Math.max(0, Math.min(100, pct))));
    if (mark) {
      const a = (mark / 100) * 2 * Math.PI - Math.PI / 2, x1 = 18 + (r - 3.5) * Math.cos(a), y1 = 18 + (r - 3.5) * Math.sin(a), x2 = 18 + (r + 3.5) * Math.cos(a), y2 = 18 + (r + 3.5) * Math.sin(a);
      const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); l.setAttribute('class', 'kx-donut-mark');
      svg.appendChild(l);
    }
    return svg;
  }
  /** A star flies to the top bar (common/nav.js listens). */
  function earned(points) { try { window.dispatchEvent(new CustomEvent('kx:earned', { detail: { points } })); } catch (e) { /* old browser */ } }
  let ptsMark = null, ptsSeen = false;
  let homeP = null, homeAt = 0, homeDay = '';
  function changed() {
    homeAt = 0; try { window.dispatchEvent(new Event('kx:changed')); } catch (e) { /* old browser */ } }
  KX.EN_KIDS = EN_KIDS;
  { const s = KX.session(); if (s && s.kid) ls.set('kx-en', EN_KIDS.includes(s.kid.username)); }
  KX.EN = !!ls.get('kx-en', false);
  if (KX.EN) KX.RULES = Object.assign({}, KX.RULES, { text: EN_TEXT });
  { const s = KX.session(); if (s && s.kid && s.kid.username === 'april') KX.RULES = Object.assign({}, KX.RULES, { text: APRIL_TEXT }); if (s && s.kid && s.kid.username === 'natalie') KX.RULES = Object.assign({}, KX.RULES, { text: NATALIE_TEXT }); }
  window.KX = KX;
  window.addEventListener('online', () => KX.flush());
  KX.now = nowMs;
  // learn how far this device's clock is from the server's (for KX.dayKey / KX.now)
  if (LIVE) (async () => {
    try {
      const t0 = Date.now(), srv = Number(await call('server_now', {})), t1 = Date.now();
      if (srv > 0 && t1 - t0 < 5000) { skew = Math.round(srv - (t0 + t1) / 2); ls.set(SKEW_KEY, skew); }
    } catch (e) { /* offline: last known difference */ }
  })();
})();
