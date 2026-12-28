'use strict';
/* Sapphire as one person in all her talks with Jacob: her words come one after the other, in step with her voice; she remembers small, harmless things he told her
 * (kept with his game, shown to him and on the parent page; he can take any of them away), and he can talk with her about anything. Who she is: supabase/functions/game-friend. */
(function (J) {
  const S = J.Soul = { slow() {}, after: f => f(), stop() {}, lines: () => [], open() {} }; if (!J.JAC) return;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  /* ---------- word by word ---------- */
  let cur = null;
  const finish = () => { const c = cur; if (!c) return; cur = null; clearInterval(c.id); if (c.n.isConnected) c.n.data = c.t; c.f.forEach(f => f()); };
  const find = t => { for (const e of [...document.querySelectorAll('#roadq p, .pal2, #panel .log .her, #panel .say')].reverse()) { const n = [...e.childNodes].find(n => n.nodeType === 3 && n.data === t); if (n && e.offsetParent !== null) return n; } return null; };
  /** How long each word takes when no voice tells us: longer words, and a breath after a comma or a sentence. */
  const beat = w => 170 + 26 * w.length + (/[.!?…]["”]?$/.test(w) ? 480 : /[,;:]$/.test(w) ? 230 : 0);
  /** Shows the sentence t, that is already on the screen, one word at a time. A tap on it shows the rest. */
  S.slow = t => {
    finish(); const n = find(t); if (!n) return; const W = [...t.matchAll(/\S+/g)].map(m => [m.index, m.index + m[0].length, m[0]]); if (W.length < 2) return;
    const c = cur = { n, t, f: [], i: 0, at: performance.now(), next: 0, heard: 0, id: 0 }; J.Nat.word = i => { if (cur === c) c.heard = Math.max(c.heard, i + 1); }; const box = n.parentNode;
    box.addEventListener('click', () => { if (cur === c) finish(); }, { once: true });
    const step = () => {
      if (cur !== c) return; if (!n.isConnected) { cur = null; return clearInterval(c.id); } const now = performance.now(), p = J.Nat.part ? J.Nat.part(t) : -1; let k = c.i;
      if (p >= 0) { while (k < W.length && W[k][0] <= p * t.length + 2) k++; } else if (c.heard) { while (k < W.length && W[k][0] < c.heard) k++; if (k === c.i && now - c.at > 2200) k++; } else if (now - c.at >= c.next) k++;
      if (k > c.i) { c.i = k; c.at = now; c.next = beat(W[k - 1][2]); n.data = t.slice(0, W[k - 1][1]) + (k < W.length ? ' …' : ''); const l = box.closest('.log'); if (l) l.scrollTop = 1e6; } if (c.i >= W.length) finish();
    };
    n.data = '…'; c.next = 420; c.id = setInterval(step, 40);
  };
  S.stop = finish; S.after = f => { if (cur) cur.f.push(f); else f(); }; S.on = () => !!cur;
  /* ---------- what she remembers ---------- */
  const KEY = KX.key('bp-soul'), day = () => new Date(J.clock() + 288e5).toISOString().slice(0, 10), st = () => Object.assign({ m: [], off: [], b: '', n: 0 }, KX.ls.get(KEY, {}) || {});
  let asked = false, ready = null; const keep = s => { s.at = Date.now(); KX.ls.set(KEY, s); if (ready) ready.then(() => { try { Promise.resolve(KX.quizProgressSave('blockplanet', 'soul', st())).catch(() => {}); } catch (e) { /* later */ } }); };
  const load = () => { if (asked) return ready; asked = true; return ready = (async () => { try { const r = await Promise.race([KX.quizProgress('blockplanet', 'soul'), new Promise((_, n) => setTimeout(n, 6000))]), o = r && (r.data || r); if (o && Array.isArray(o.m)) { const s = st(), off = [...new Set([...s.off, ...(o.off || [])])].slice(-60), m = [...o.m, ...s.m].filter((x, i, a) => x && x.t && !off.includes(x.t) && a.findIndex(y => y && y.t === x.t) === i).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).slice(-40), nw = (o.at || 0) > (s.at || 0) ? o : s; KX.ls.set(KEY, Object.assign(s, { m, off, b: nw.b || '', n: Math.max(s.n, o.n || 0), hi: s.hi || o.hi })); } } catch (e) { /* this computer's own notes */ } })(); };
  setTimeout(load, 4000);
  S.memo = () => st().m.map(x => `${x.d}: ${x.t}`);
  const ask = KX.gameFriend;
  KX.gameFriend = async (i, o) => {
    if (!i || i.who !== 'saff') return ask.call(KX, i, o); await load(); const s = st(), own = J.Hang && J.Hang.know ? J.Hang.know().split(' / ').filter(x => x && !/^(Chloe asked|He said to Chloe)/.test(x)) : [];
    const r = await ask.call(KX, Object.assign({}, i, { soul: true, world: Object.assign({}, i.world, { know: '', memo: [...own, ...S.memo().slice(-26)].slice(-30), before: s.b }) }), Object.assign({ timeout: 25000 }, o && o.timeout > 20000 ? o : {}));
    if (r) { const z = st(); (r.keep || []).forEach(t => { t = String(t).slice(0, 140); if (!z.off.includes(t) && !z.m.some(x => x.t === t)) z.m.push({ d: day(), t }); }); z.m = z.m.slice(-40); if (r.gist) z.b = String(r.gist).slice(0, 90); z.n++; keep(z); } return r;
  };
  /* ---------- the first time, and what he can ask ---------- */
  const HI = ['Jacob, may I tell you something? I am not quite like the others in this game.', 'They know their few lines. I remember what you tell me: your races, your jokes, the things you like.', 'And you can ask me anything. Bikes, black holes, music, or why pigeons always look so guilty.', 'I talk slowly, because I think first. So take your time, too. I would like us to be good friends for a long time.'];
  S.full = 'Hmm. My head is full for today. Let us just play, and talk again another time.';
  S.any = ['Where shall we start? Ask me anything, or tell me what is in your head right now.', 'I was just looking at the sea and thinking about nothing useful. What are you thinking about?', 'I have time, and no plan at all. Pick something. It can be silly.'];
  S.chips = [['Tell me something strange.', 'What do you like?', 'I have a question.'], ['Nothing useful, either.', 'About a race.', 'Tell me a true story.'], ['Would you rather …?', 'Space!', 'Something about bikes.']];
  S.lines = () => [...HI, S.full, ...S.any];
  /** Once: she says what is different about her. */
  S.hello = () => { const s = st(); if (s.hi) return null; s.hi = day(); keep(s); return [{ t: HI[0], o: ['What do you mean?', 'Not now, sorry.'] }, { t: HI[1] }, { t: HI[2] }, { t: HI[3] }]; };
  S.pick = () => { const s = st(), i = (s.i = ((s.i || 0) + 1) % S.any.length); keep(s); return i; };
  /** What she remembers; one tap and she forgets it. */
  S.open = (A, back) => {
    const p = A.panel('<h2>What Sapphire remembers</h2><p class="say"></p><div class="hearts"></div>', [['Back', '', back]], back), say = p.querySelector('.say'), b = p.querySelector('.hearts'); p.classList.add('wide', 'mates');
    const show = () => { const s = st(); b.textContent = ''; say.textContent = s.m.length ? 'These are small things that you told her. Mum and Dad can see this list, too. Tap one, and she forgets it.' : 'Nothing yet. When you tell her about something you like or plan, she keeps it in mind. Mum and Dad can see this list, too.'; [...s.m].reverse().forEach(x => { const e = mk('button'); e.type = 'button'; e.append(mk('b', '', x.t.replace(/^He\b/, 'Jacob')), mk('span', '', x.d.split('-').reverse().join('/') + ' · Forget this')); e.onclick = () => { const z = st(); z.m = z.m.filter(y => y.t !== x.t); z.off.push(x.t); z.off = z.off.slice(-60); keep(z); J.snd.play('click'); show(); }; b.append(e); }); }; show();
  };
})(window.JM);
