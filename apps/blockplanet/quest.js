'use strict';
/* Which question comes next in the block world (bits.js). Each boy has his own: first what he got wrong before (in his exam papers, SSP set, Speed Math or here),
 * then what he is learning now (his own papers; the SSP topics of the last days), then something new. A question that was wrong comes back the next day,
 * then after 3, 7 and 16 days, until it was right three times. Kept on the server, so both computers know it. */
(function (J) {
  const L = J.Learn = {}, JAC = J.JAC, day = n => new Date(J.clock() + 288e5 + (n || 0) * 864e5).toISOString().slice(0, 10), STEP = [1, 3, 7, 16]; let S = { m: {}, n: 0 }, D = null, pool = [], bank = [], t = 0;
  const cut = (q, o, a, e, x) => { a = Number(a); if (!q || !Array.isArray(o) || o[a] === undefined || o.some(v => /of the above|of these$|^both |^neither /i.test(v))) return null; const bad = o.filter((_, i) => i !== a).map(v => [Math.random(), v]).sort((p, r) => p[0] - r[0]).map(v => v[1]); return bad.length < 2 ? null : Object.assign({ q: String(q), o: [o[a], bad[0], bad[1]].map(String), why: String(e || '') }, x); };
  const fits = r => r && r.q.length <= (JAC ? 210 : 150) && Math.max(...r.o.map(v => v.length)) <= (JAC ? 90 : 72) && r.why.length <= 330 && !/passage|the text|the story|paragraph|blank \(|picture|diagram|graph below|table below/i.test(r.q);
  const file = (src, on) => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(on()); s.onerror = () => ok(null); document.head.append(s); });
  /** 7 × 8 from Speed Math as a question. */
  const fact = k => { const m = /^(\d+)([×÷])(\d+)$/.exec(k); if (!m) return null; const a = +m[1], b = +m[3], x = m[2] === '×', r = x ? a * b : a / b; if (!Number.isInteger(r) || a < 2 || b < 2) return null; const w = [...new Set(x ? [r + a, r - b, r + 2, r - 1] : [r + 1, r - 1, r + 2])].filter(v => v > 0 && v !== r).slice(0, 2); return { q: `What is ${a} ${m[2]} ${b}?`, o: [r, ...w].map(String), why: `${a} ${m[2]} ${b} = ${r}`, s: 'maths', f: 'mist' }; };
  /* ---------- Jacob: the set of the week. Every Monday (or when he first plays in a week) it is made new from what he did in his SSP Studies in the last three weeks:
   * topics with many wrong answers and the parts he found hard get the most questions, topics he knows get a few, so that he does not forget them. Kept as quiz_progress blockplanet/week. */
  const MINE = ['eng', 'math', 'sci', 'hum', 'ess'], SIZE = 42; let W = null, wt = 0;
  const monday = () => { const d = day(), n = (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7; return new Date(Date.parse(d + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10); };
  const topicOf = async id => { const i = (window.G2_INDEX || []).find(x => x.id === id); return i && (window.__g2[id] || await file(`../jg2/topics/${id}.js?v=${i.v || 1}`, () => window.__g2[id])); };
  const ours = id => MINE.includes(String(id).split('-')[0]);
  async function week() {
    const w = monday(); if (D.week && D.week.w === w && (D.week.q || []).length) W = D.week; else {
      const M = {}, at = id => M[id] || (M[id] = { id, c: 0, n: 0, h: new Set() }); (D.ssp || []).filter(r => ours(r.t)).forEach(r => { const o = at(r.t); o.c += Number(r.c) || 0; o.n += Number(r.n) || 0; (r.h || []).forEach(x => o.h.add(x)); }); (D.again || []).filter(a => a.topicId && ours(a.topicId)).forEach(a => { const o = at(a.topicId); if (a.name) o.h.add(a.name); });
      const L9 = Object.values(M); if (!L9.length) return; L9.forEach(o => { o.k = o.h.size || o.n && o.c / o.n < .6 ? 1 : 0; }); const all = L9.reduce((a, o) => a + (o.k ? 3 : 1), 0), q = [], t9 = [];
      for (const o of L9) { const d = await topicOf(o.id); if (!d) continue; const l = d.mcq.filter(x => !x.listen && !(S.m[x.q] || {}).done && fits(g2(d, x, 'now'))).map(x => [(o.h.has(x.subtopic) ? 0 : 1) + Math.random() * .9, x]).sort((a, b) => a[0] - b[0]).slice(0, Math.max(2, Math.min(9, Math.round(SIZE * (o.k ? 3 : 1) / all)))); if (!l.length) continue; l.forEach(([, x]) => q.push([x.id, o.id, o.h.has(x.subtopic) || o.k ? 1 : 0])); t9.push({ id: o.id, s: d.subject, t: d.topic, c: o.c, n: o.n, k: o.k, h: [...o.h].slice(0, 5), q: l.length }); }
      if (!q.length) return; W = { w, at: Date.now(), t: t9, q, r: {} }; keepW();
    }
    for (const [id, tid, k] of W.q) { const d = await topicOf(tid), q = d && d.mcq.find(x => x.id === id), r = q && g2(d, q, 'now'); if (fits(r) && r.x) bank.push(Object.assign(r, { tid, wk: 1, k })); }
  }
  const keepW = () => { clearTimeout(wt); wt = setTimeout(() => KX.quizProgressSave('blockplanet', 'week', W).catch(() => {}), 1300); };
  /** One question of the week for a place where he has to answer (his friends, the Workplace, one more lock). kinds: only these subjects; without it every subject but Mathematics. */
  L.one = (kinds, not) => { const d = day(), l = [...pool.filter(r => r.tid), ...bank.filter(r => r.wk)].filter(r => (kinds ? kinds.includes(r.s) : r.s !== 'math') && !(not && not.has(r.q))), z = r => S.m[r.q], due = l.filter(r => !z(r) || !z(r).done && z(r).d <= d), bad = due.filter(r => z(r) && z(r).bad || r.f === 'mist'), hard = due.filter(r => r.k), a = bad.length && Math.random() < .5 ? bad : hard.length && Math.random() < .75 ? hard : due; return a.length ? a[Math.random() * a.length | 0] : null; };
  /** Twenty percent more questions where he has to answer: after every five of them one more comes, from his SSP topics, never Mathematics. n = how many this place asks. */
  L.more = n => { if (!JAC || !L.one()) return 0; S.x = Math.round(((S.x || 0) + n * .2) * 100) / 100; const y = Math.min(2, Math.floor(S.x)); S.x = Math.round((S.x - y) * 100) / 100; save(); return y; };
  /** The SSP topics of the last days: the same plan as in jg2.js. Only when there is no set of the week. */
  function topics(d) {
    const I = window.G2_INDEX || [], T = k => I.filter(x => x.subject === k), no = Math.max(0, Math.round((new Date(d + 'T12:00:00') - new Date('2026-12-22T12:00:00')) / 864e5)); return ['eng', 'math', 'sci', 'hum', 'nfs'].flatMap(k => { const u = T(k).flatMap(x => [0, 1, 2].map(() => x.id)); return u.length ? [0, 1].map(n => u[(no * 2 + n) % u.length]) : []; });
  }
  const card = (d, q) => { const c = d.cards.find(x => x.title.toLowerCase().includes(String(q.subtopic || '').toLowerCase().split(/[,:]/)[0])) || d.cards[Math.min(d.cards.length - 1, Math.max(0, d.mcq.indexOf(q) * d.cards.length / d.mcq.length | 0))], s = String(c.body).replace(/\*\*/g, '').split('\n')[0].match(/[^.!?]+[.!?]+(?=\s|$)/g) || []; let out = ''; for (const z of s) { if ((out + z).length > 230) break; out += z; } return out.trim(); };
  const g2 = (d, q, f) => q.fig || q.figure || q.img || /\n|\|/.test(q.q) ? null : cut(q.q, q.options, q.answer, q.explain, { s: d.subject, f, id: q.id, t: q.subtopic || d.topic, x: card(d, q) });
  L.load = async () => {
    if (D || !KX.kidLearn) return; D = await KX.kidLearn().catch(() => null) || {}; const mine = D.mine; if (mine && mine.m && (mine.at || 0) > (S.at || 0)) S = mine; const v = JM_V();
    if (JAC) {
      await file(`../jg2/topics/index.js?d=${v}`, () => 1); window.__g2 = window.__g2 || {}; window.G2_TOPIC = d => { window.__g2[d.id] = d; }; await week().catch(() => {}); const again = (D.again || []).filter(a => a.t === 'm' && ours(a.topicId)), now = W ? [] : [...new Set([...topics(day(-1)), ...topics(day(-2))])].filter(ours), ids = [...new Set([...again.map(a => a.topicId), ...now])].slice(0, 24);
      for (const id of ids) { const i = (window.G2_INDEX || []).find(x => x.id === id), d = i && await topicOf(id); if (!d) continue; for (const q of d.mcq) { if (q.listen) continue; const a = again.some(z => z.id === q.id); if (!a && !now.includes(id)) continue; const r = g2(d, q, a ? 'mist' : 'now'); if (fits(r) && r.x) (a ? pool : bank).push(Object.assign(r, { tid: id })); } }
      const M = new Set(pool.map(r => r.q)); bank = bank.filter(r => !M.has(r.q));
    } else {
      pool = [...(D.mist || []).filter(r => r.s !== 'hcl').map(r => cut(r.q, r.o, r.a, r.e, { s: r.s, f: 'mist' })).filter(fits), ...(D.weak || []).map(fact).filter(Boolean)]; await file(`../kmexam/papers/index.js?d=${v}`, () => 1); window.__exPapers = window.__exPapers || {}; window.EXAM_PAPER = d => { window.__exPapers[d.id] = d; };
      const done = (D.done || []).filter(id => !/^hcl/.test(id)), ids = [...new Set([...done, 'maths-01', 'science-01', 'english-01'])].slice(-9); for (const id of ids) { const i = (window.EXAM_INDEX || []).find(x => x.id === id), d = i && await file(`../kmexam/papers/${id}.js?v=${i.v || 1}`, () => window.__exPapers[id]); if (d) for (const q of d.questions) { if (q.passage || q.fig) continue; const r = cut(q.q, q.options, q.answer, q.explain, { s: d.subject, f: 'now' }); if (fits(r)) bank.push(r); } }
      const M = new Set(pool.map(r => r.q)); bank = bank.filter(r => !M.has(r.q));
    }
  };
  const JM_V = () => day();
  const save = () => { S.at = Date.now(); const k = Object.keys(S.m); if (k.length > 500) k.sort((a, b) => S.m[a].d < S.m[b].d ? -1 : 1).slice(0, k.length - 500).forEach(q => delete S.m[q]); clearTimeout(t); t = setTimeout(() => KX.quizProgressSave('blockplanet', 'learn', S).catch(() => {}), 1200); };
  /** Mistakes, now, new, now, mistakes, new … : fresh = the list of new things written for this world. */
  L.next = fresh => {
    const d = day(), due = l => l.filter(r => { const z = S.m[r.q]; return !z || !z.done && z.d <= d; }), old = [...bank, ...fresh].filter(r => { const z = S.m[r.q]; return z && z.bad && !z.done && z.d <= d; }).map(r => Object.assign({}, r, { f: 'mist' })), P = { mist: [...old, ...due(pool)], now: due(bank).filter(r => !S.m[r.q] || r.wk && !S.m[r.q].bad), new: due(fresh).filter(r => !S.m[r.q]) };
    const O = W ? [['mist', 'now', 'new'], ['now', 'mist', 'new'], ['now', 'mist', 'new'], ['new', 'now', 'mist']][S.n % 4] : [['mist', 'now', 'new'], ['now', 'new', 'mist'], ['new', 'mist', 'now']][S.n % 3]; for (const k of O) if (P[k].length) { const l = P[k], c = k === 'mist' ? l.slice(0, 6) : l; return Object.assign({ f: k }, c[Math.random() * c.length | 0], k === 'mist' ? { f: 'mist' } : {}); }
    const l = [...bank, ...fresh]; return l[Math.random() * l.length | 0];
  };
  L.shown = () => { S.n++; save(); };
  /** right at the first try → later and later; wrong → tomorrow again */
  L.done = (r, ok) => { KX.skillLog('blockplanet', ok ? 100 : 0, 5); const z = S.m[r.q] || (S.m[r.q] = { n: 0 }); if (ok) { z.n++; if (!z.bad && r.f !== 'mist' && !(r.k && z.n < 2) || z.n >= 3) z.done = 1; } else { z.bad = 1; z.n = 0; delete z.done; } z.d = day(ok ? STEP[Math.min(3, z.n)] : 1); save(); if (W && r.tid) { const c = (W.r = W.r || {})[r.tid] || (W.r[r.tid] = [0, 0]); c[1]++; if (ok) c[0]++; keepW(); } };
  L.fits = fits; L.cut = cut; L.fact = fact; L.state = () => ({ S, pool, bank, D, W });
})(window.JM);
