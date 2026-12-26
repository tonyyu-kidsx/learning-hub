'use strict';
/* Jacob English Writing — Sec 3–4 G2 (Singapore) compositions. One piece is due every Monday, Friday and Sunday (first: Sun 27 Dec 2026); it may be done early.
 *  Plan (text type, model text, planning questions) → write → the teacher marks it out of 100 → type the whole piece again → … until 60 or more.
 *  Points by the final score: 60–69 → 12, 70–79 → 13, 80–89 → 14, 90+ → 15. Not at 60 on the due day: −15 that night (database: update_37).
 *  Tasks and models: content-tools/engstar/jwrite.txt. */
(function () {
  const APP = 'jwrite', session = KX.requireApp(APP); if (!session) return;
  if (!KX.appsFor(session.kid.username).some(a => a.id === APP)) { location.replace('../../index.html'); return; }
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (t, c, f) => { const b = mk('button', 'btn ' + (c || ''), t); b.type = 'button'; if (f) b.onclick = f; return b; };
  const root = document.getElementById('app'), TODAY = KX.dayKey(), FIRST = '2026-12-27', T = window.JW_TASKS, F = window.JW_FORMS, TARGET = 60;
  const add = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), dow = d => new Date(d + 'T12:00:00Z').getUTCDay();
  const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  // every writing day up to two weeks ahead; the task belongs to the date, so it never changes
  const DUES = []; for (let d = FIRST, i = 0; d <= add(TODAY > FIRST ? TODAY : FIRST, 14); d = add(d, 1)) if ([1, 5, 0].includes(dow(d))) { DUES.push({ d, t: T[i % T.length], again: i >= T.length }); i++; }
  const PTS = s => s >= 90 ? 15 : s >= 80 ? 14 : s >= 70 ? 13 : 12;
  const SK = KX.key('jwrite-v1'); let S = Object.assign({ w: {} }, KX.ls.get(SK, {})), pT = 0, wr = null;
  const save = () => { S.at = Date.now(); KX.ls.set(SK, S); clearTimeout(pT); pT = setTimeout(() => KX.quizProgressSave(APP, 'state', S).catch(() => {}), 1500); };
  const of = d => S.w[d] || {};

  function home() {
    if (wr) { wr.close(); wr = null; } root.replaceChildren(); scrollTo(0, 0);
    const h = mk('header', 'hero'), l = mk('div'); l.append(mk('h1', '', 'Jacob English Writing'), mk('p', 'muted', 'Three compositions a week: due every Monday, Friday and Sunday. You can write them early: you get the points at once, and that day is then done.'));
    const done = Object.values(S.w).filter(x => x.done), lb = mk('div', 'levelbox'); lb.append(mk('span', 'small muted', 'Average score'), mk('b', '', done.length ? String(Math.round(done.reduce((t, x) => t + x.score, 0) / done.length)) : '–')); h.append(l, lb); root.appendChild(h);
    const early = x => x.d > TODAY && of(x.d).done, now = DUES.filter(x => x.d >= TODAY && !of(x.d).done).slice(0, 3), old = DUES.filter(x => x.d < TODAY || of(x.d).done).reverse();
    const row = x => { const s = of(x.d), r = mk('div', 'jw-due'), d = mk('div', 'd', nice(x.d)); d.appendChild(mk('small', '', early(x) ? 'done early' : x.d === TODAY ? 'due today' : x.d < TODAY ? '' : 'coming up')); const m = mk('div'); m.append(mk('b', '', x.t.t), mk('span', 's', `${F[x.t.f].t} · ${x.t.min} to ${x.t.max} words${x.again ? ' · second time: aim higher' : ''}`));
      const a = mk('div', 'jw-act'); if (s.done) a.append(mk('span', 'jw-tag ok', `✓ ${s.score}/100 · +${s.pts}`), btn('Read it', 'ghost small', () => write(x))); else { if (s.score != null) a.append(mk('span', 'jw-tag no', `${s.score}/100, not passed yet`)); else if (x.d < TODAY) a.append(mk('span', 'jw-tag no', 'missed')); a.append(btn(s.go ? 'Continue' : 'Start', now[0] && x.d === now[0].d ? '' : 'ghost', () => write(x))); }
      r.append(d, m, a); return r; };
    const c = mk('section', 'card'); c.append(mk('h2', '', 'Due next'), ...now.map(row)); root.appendChild(c);
    const g = mk('section', 'card'); g.append(mk('h2', '', 'How it works')); const u = mk('ul'); u.style.lineHeight = '1.6'; ['Plan, write, and hand it in. It is marked out of 100.', 'Then Mr Jack goes through it with you, one change at a time. He explains with his voice, asks you, and explains again until it is clear.', 'Now write the whole piece again yourself. It is marked again. Keep improving until you reach 60.', 'Points: 60 to 69 gives 12, 70 to 79 gives 13, 80 to 89 gives 14, 90 and above gives 15.', 'If the piece is not at 60 by 23:59 on its due day, you lose 15 points. Other days: no deduction.'].forEach(t => u.appendChild(mk('li', '', t))); g.appendChild(u); root.appendChild(g);
    if (old.length) { const o = mk('section', 'card'); o.append(mk('h2', '', 'Done and earlier'), ...old.map(row)); root.appendChild(o); }
  }

  function write(x) {
    if (wr) { wr.close(); wr = null; } root.replaceChildren(); scrollTo(0, 0); const s = S.w[x.d] = of(x.d), t = x.t, f = F[t.f];
    root.appendChild(btn('‹ All writing', 'ghost small', home)); const h = mk('div', 'jw-top'); h.append(mk('div', 'muted', `${f.t} · due ${nice(x.d)} · ${t.min} to ${t.max} words`), mk('h1', '', t.t)); root.appendChild(h);
    const c = mk('section', 'card jw-task'); c.append(mk('h2', '', 'Your task'));
    if (t.s) { const b = mk('div', 'jw-src'); b.append(mk('b', '', t.s[0]), ...t.s.slice(1).map(p => mk('p', '', p))); c.appendChild(b); }
    c.append(mk('p', '', t.q[0])); if (t.q.length > 1) { const u = mk('ul'); t.q.slice(1).forEach(q => u.appendChild(mk('li', '', q))); c.appendChild(u); } root.appendChild(c);
    const g = mk('details', 'card'); g.open = !s.score && !s.done; g.append(mk('summary', '', '1. Learn and plan'), mk('p', '', f.r));
    const m = mk('details', 'jw-src jw-model'), a = mk('audio'); a.controls = true; a.preload = 'none'; a.src = `audio/${t.f}.m4a`; a.onerror = () => a.remove(); m.append(mk('summary', '', `Model text: ${f.m[0]}`), a, mk('h3', '', f.m[0]), ...f.m[1].split('\n').map(p => mk('p', '', p))); g.appendChild(m);
    const pl = mk('div', 'jw-plan'); s.g = s.g || []; f.g.forEach(([lab, q], i) => { const l = mk('label'), e = mk('textarea'); e.value = s.g[i] || ''; e.spellcheck = false; e.oninput = () => { s.g[i] = e.value; s.go = 1; save(); }; l.append(mk('b', '', lab), mk('span', 'muted', q), e); pl.appendChild(l); }); g.appendChild(pl);
    const ph = mk('div', 'jw-ph'); f.h.forEach(p => ph.appendChild(mk('span', '', p))); g.append(mk('h3', '', 'Useful phrases'), ph); root.appendChild(g);
    const w = mk('section', 'card'); w.append(mk('h2', '', s.done ? 'Your piece' : '2. Write')); root.appendChild(w);
    const last = (fb, n) => { s.go = 1; s.score = KXWriting.total(fb); s.n = n; save(); };
    wr = KXWriting.mount(w, { app: APP, key: x.d, level: 'g2', stage: 'Secondary 3 to 4, G2 English', form: f.t, title: t.t, task: t.q.join('\n- '), points: t.s ? t.s.join('\n') : '', min: t.min, max: t.max, target: TARGET, showScore: true, teacher: 'Mr Jack', onDraft: last,
      onPass: (fb, n, st) => { last(fb, n); if (s.done) return; s.done = TODAY; s.pts = PTS(s.score); save();
        KX.submit(APP, { once: x.d, points: s.pts, correct: s.score, total: 100, detail: { due: x.d, title: t.t, form: f.t, score: s.score, first: KXWriting.total(st.v[0].fb), versions: n, talked: st.v.reduce((a, v) => a + ((v.talk && v.talk.rules) || []).filter(Boolean).length, 0), learned: [...new Set(st.v.flatMap(v => ((v.talk && v.talk.rules) || []).filter(Boolean)))].slice(0, 9), words: KXWriting.count(st.v[n - 1].text), text: st.v[n - 1].text.slice(0, 5000), draft: st.v[0].text.slice(0, 5000) } });
        const p = mk('div', 'celebrate'); p.append(mk('h2', '', `Passed with ${s.score}`), mk('div', 'score', `+${s.pts} points`)); const r = mk('div', 'row'); r.style.justifyContent = 'center'; r.append(btn('Back to all writing', '', home)); p.appendChild(r); w.prepend(p); } });
  }

  document.getElementById('demo').hidden = KX.LIVE; home();
  KX.quizProgress(APP, 'state').catch(() => null).then(d => { if (d && d.w && (d.at || 0) > (S.at || 0)) { S = Object.assign({ w: {} }, d); KX.ls.set(SK, S); if (!wr) home(); } });
})();
