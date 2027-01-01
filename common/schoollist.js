'use strict';
/* Jacob and Joshua, on school days (MOE calendar, in the database: _school_day) from 2 pm: the school list. Their coach shows it, they do the items one by one, in order.
 *  Every tick gives the points of the item at once; an item without a tick at the end of the day costs the same points; an item that was ticked but not done costs 100 points (Mum or Dad mark it on the parent page).
 *  Until the list is finished every other app is covered. Open stay: SLS, Google Classroom (the list needs them) and the family calls.
 *  A learning page that was open already at 2 pm is finished first; a game saves itself. Ticks and remarks are saved at once, so the list can be done step by step.
 *  The words of the items: KX.schoolItems (api.js), also for the parent page. Loaded by nav.js. */
(function () {
  const ses = window.KX && KX.session && KX.session(), u = ses && ses.kid.username; if (!['jacobgao', 'joshuagao'].includes(u) || !KX.school || KX.TRY || window.KXSchool || /\/(parent|share)\//.test(location.pathname)) return;
  const ROOT = new URL('../', document.querySelector('script[src*="common/schoollist.js"]').src).href, J = u === 'jacobgao', app = (location.pathname.match(/\/apps\/([a-z0-9]+)\//) || [])[1] || '', GAME = ['beatleap', 'blockplanet', 'blockdrop', 'minecraft'].includes(app), OPEN = ['sls', 'gclass', 'vcall'].includes(app);
  const KEY = 'kx-school-' + u, mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, T = id => KX.schoolItems(u).find(x => x.id === id) || { id, t: id, d: '' }, pts = n => `${n} ${n === 1 ? 'point' : 'points'}`;
  const V = `https://tonyyu-kidsx.github.io/learning-hub-horrible1/${J ? 'jill' : 'xigua'}/`, SAY = window.KX_SCHOOL_SAY || (J ? { hi: ['63255710b5bb'], end: ['bc454c837659'] } : { hi: ['4a84298bcb7f'], end: ['38b6fa197360'] });
  let D = null, box = null, held = null, opensAt = 0, busy = false, sure = '', err = '', was = false, first = true, late = 0, told = false, au = null, ask0 = 0, tap = null; const draft = {}, timer = {}, sent = {};
  const fresh = d => d && d.day === KX.dayKey();
  const on = () => !!(fresh(D) && D.school && !D.off && D.left > 0 && (D.on || opensAt && Date.now() >= opensAt));
  const hook = () => (window.KXLock && KXLock.rest && KXLock.rest()) || window.KXRestHook || {}, host = () => document.fullscreenElement || document.body, breakOn = () => !!(window.KXRest && KXRest.covering && KXRest.covering());
  const quiet0 = KX.quiet; KX.quiet = (...a) => !a.length && !!box || (quiet0 ? quiet0(...a) : false);   // the other reminders of the coach wait behind the list
  function take(d) { if (!d || !d.items) return; D = d; opensAt = Date.now() + (d.opens || 0) * 1000; KX.ls.set(KEY, { ...d, opensAt }); }
  { const c = KX.ls.get(KEY, null); if (fresh(c)) { D = c; opensAt = c.opensAt || 0; } }

  const css = `.kxsl{position:fixed;inset:0;z-index:99992;overflow:auto;background:#eef3f8;color:#14283c;font:500 17px/1.5 -apple-system,BlinkMacSystemFont,"Avenir Next","Segoe UI",sans-serif;text-align:left;cursor:default}
.kxsl *{box-sizing:border-box}.kxsl-m{width:min(760px,100%);margin:0 auto;padding:max(20px,env(safe-area-inset-top)) 18px 40px;display:grid;gap:14px}
.kxsl-h{display:flex;align-items:center;gap:18px}.kxsl-h .av,.kxsl-h>svg{flex:none;width:112px;height:auto;border-radius:16px}.kxsl-h>div:last-child{min-width:0}.kxsl h2{margin:0;font-size:28px;line-height:1.2;font-weight:800}.kxsl p{margin:0}.kxsl-h p{margin-top:4px;color:#3d5368}
.kxsl-w{padding:12px 16px;border-radius:12px;background:#fff3dc;color:#5c3a00;font-size:16px}.kxsl-w b{color:#a3290f}
.kxsl-b{display:flex;align-items:center;gap:12px;font-weight:700;font-variant-numeric:tabular-nums}.kxsl-b i{flex:1;height:12px;border-radius:6px;background:#cfdbe6;overflow:hidden}.kxsl-b i::after{content:"";display:block;height:100%;width:var(--p);background:#1b6a4b;border-radius:6px;transition:width .3s}
.kxsl ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}.kxsl li{display:grid;grid-template-columns:36px 1fr auto;gap:4px 12px;align-items:center;padding:12px 14px;border-radius:14px;background:#fff}.kxsl li>b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:2px solid #9fb4c6;font-size:16px;font-variant-numeric:tabular-nums}.kxsl li>strong{font-size:17px;line-height:1.3}.kxsl li>small{color:#3d5368;font-size:15px;font-weight:700;white-space:nowrap}
.kxsl li.ok>b{border-color:#1b6a4b;background:#1b6a4b;color:#fff}.kxsl li.bad>b{border-color:#a3290f;background:#a3290f;color:#fff}.kxsl li.wait{background:#f7fafc;color:#52677b}.kxsl li.now{border:3px solid #1f5fa8;padding:16px 14px}.kxsl li.now>b{border-color:#1f5fa8;color:#1f5fa8}.kxsl li.now>strong{font-size:20px}
.kxsl-d{grid-column:2/4;display:grid;gap:12px;min-width:0}.kxsl-d p{color:#3d5368}.kxsl-d.s{font-size:15px;gap:4px}.kxsl-r{display:flex;flex-wrap:wrap;gap:10px}.kxsl label{display:grid;gap:4px;font-size:15px;font-weight:700;color:#3d5368}.kxsl textarea{width:100%;min-height:52px;padding:10px 12px;border:1.5px solid #9fb4c6;border-radius:10px;background:#fff;color:#14283c;font:500 17px/1.4 inherit;font-family:inherit;resize:vertical}
.kxsl button,.kxsl a{width:auto;margin:0;box-shadow:none;display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border:2px solid #1f5fa8;border-radius:12px;background:#fff;color:#1f5fa8;font:700 17px/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer}.kxsl button.go{background:#1f5fa8;color:#fff}.kxsl button:disabled{opacity:.5;cursor:default}.kxsl button.t{min-height:36px;padding:0;border:0;background:none;text-decoration:underline;font-size:15px;justify-self:start}.kxsl button:focus-visible,.kxsl a:focus-visible,.kxsl textarea:focus-visible{outline:3px solid #e39a12;outline-offset:2px}
.kxsl-e{color:#a3290f!important;font-weight:700}.kxsl-f{display:flex;flex-wrap:wrap;gap:10px;align-items:center;color:#3d5368;font-size:15px}.kxsl-f a,.kxsl-f button{min-height:44px;font-size:16px}
.kxsl-t{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99991;width:max-content;max-width:calc(100vw - 24px);padding:12px 18px;border-radius:12px;background:#14283c;color:#fff;font:700 16px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
@media(max-width:560px){.kxsl-h{align-items:flex-start;gap:12px}.kxsl-h .av,.kxsl-h>svg{width:76px}.kxsl h2{font-size:23px}.kxsl li{grid-template-columns:34px 1fr auto;gap:4px 10px;padding:12px 10px}.kxsl li.now .kxsl-d{grid-column:1/4}.kxsl-r>*{flex:1 1 100%}}@media(prefers-reduced-motion:reduce){.kxsl-b i::after{transition:none}}`;
  const style = () => { if (!document.getElementById('kxsl-css')) { const s = mk('style'); s.id = 'kxsl-css'; s.textContent = css; document.head.append(s); } };

  /* ---------- the coach ---------- */
  function hush() { if (au) au.pause(); if (tap) { removeEventListener('pointerdown', tap, true); tap = null; } }
  function say(l) { hush(); if (!l || !l[0] || quiet0 && quiet0() || breakOn()) return; au = au || new Audio(); if (box && window.KXOne) KXOne.rest(au); au.src = `${V}${l[0].slice(0, 2)}/${l[0]}.m4a`; const p = au.play(); if (p) p.catch(() => { tap = () => { removeEventListener('pointerdown', tap, true); tap = null; if (box) au.play().catch(() => 0); }; addEventListener('pointerdown', tap, true); }); }
  async function coach(h) {
    try { if (!window.CAST) { if (!J) window.CH_XI = 1; const at = f => new URL('apps/chess/' + f, ROOT).href, c = mk('link'); c.rel = 'stylesheet'; c.href = at('cast.css'); document.head.append(c); await new Promise((ok, no) => { const e = mk('script'); e.src = at('cast.js'); e.onload = ok; e.onerror = no; document.head.append(e); }); } const o = h.querySelector('.av'); if (o) o.remove(); h.prepend(CAST.jill('wave', 'smile')); } catch (e) { /* the words are enough */ }
  }

  /* ---------- remarks: kept a moment after the last key, and when the page closes ---------- */
  const noteOf = i => draft[i.id] != null ? draft[i.id] : i.note || '';
  async function keep(id) { clearTimeout(timer[id]); timer[id] = 0; const v = draft[id]; if (v == null || sent[id] === v) return; sent[id] = v; const s = box && box.querySelector(`[data-s="${id}"]`); try { if (!await KX.schoolNote(id, v)) throw new Error('not kept'); const i = D.items.find(x => x.id === id); if (i) i.note = v.trim(); if (s) s.textContent = 'Saved'; } catch (e) { sent[id] = null; if (s) s.textContent = 'Not saved yet. Is the internet on?'; timer[id] = setTimeout(() => keep(id), 5000); } }
  function remark(i) { const l = mk('label', '', 'Remark (if you want)'), t = mk('textarea'), s = mk('small'); t.maxLength = 200; t.rows = 1; t.value = noteOf(i); t.dataset.n = i.id; s.dataset.s = i.id; s.setAttribute('role', 'status'); t.oninput = () => { draft[i.id] = t.value; s.textContent = ''; clearTimeout(timer[i.id]); timer[i.id] = setTimeout(() => keep(i.id), 700); }; t.onblur = () => keep(i.id); l.append(t, s); return l; }
  addEventListener('pagehide', () => Object.keys(draft).forEach(keep));

  /* ---------- the list ---------- */
  const editing = new Set();
  async function tick(i, ans) {
    if (busy) return; busy = true; err = ''; paint();
    try { const r = await KX.schoolTick(i.id, ans, draft[i.id] == null ? null : draft[i.id]); if (r && r.items) take(r); if (r && r.ok) { sent[i.id] = draft[i.id]; sure = ''; KX.home(true).catch(() => 0); } else err = r && r.wait ? `One by one, please. Do this one first. You can tick it in ${r.wait} seconds.` : 'This one could not be ticked now. Look at the list again.'; }
    catch (e) { err = 'Not saved. Check the internet and try again.'; }
    busy = false; look(); if (box) paint(true);
  }
  function card(i, n, now) {
    const t = T(i.id), li = mk('li', i.at ? i.false ? 'bad' : 'ok' : i === now ? 'now' : 'wait'), no = mk('b', '', i.at ? i.false ? '✕' : '✓' : String(n + 1)); li.append(no, mk('strong', '', t.t), mk('small', '', i.false ? '−100' : i.at ? `+${i.p}` : pts(i.p)));
    if (i.at) { const d = mk('div', 'kxsl-d s'), a = i.ans === 'none' ? t.none : i.ans === 'done' ? t.done : ''; if (a) d.append(mk('p', '', a)); if (editing.has(i.id)) d.append(remark(i)); else { if (noteOf(i)) d.append(mk('p', '', `Remark: ${noteOf(i)}`)); const e = mk('button', 't', noteOf(i) ? 'Change remark' : 'Add a remark'); e.type = 'button'; e.onclick = () => { editing.add(i.id); paint(); const x = box.querySelector(`[data-n="${i.id}"]`); if (x) x.focus(); }; d.append(e); } li.append(d); return li; }
    if (i !== now) return li; li.setAttribute('aria-current', 'step');
    const d = mk('div', 'kxsl-d'); d.append(mk('p', '', t.d)); const go = (x, c, fn) => { const b = mk('button', c, x); b.type = 'button'; b.disabled = busy; b.onclick = fn; return b; }, row = mk('div', 'kxsl-r');
    if (t.links) { const w = mk('div', 'kxsl-r'); t.links.filter(k => (ses.kid.apps || []).includes(k)).forEach(k => { const a = mk('a', '', { sls: 'Open SLS', gclass: 'Open Google Classroom', vcall: 'Call or message Daddy' }[k]); a.href = new URL(`apps/${k}/index.html`, ROOT).href; w.append(a); }); if (w.children.length) d.append(w); }
    d.append(remark(i));
    if (sure) { const a = sure === 'none' ? t.none : t.q ? t.done : 'I have done this.'; d.append(mk('p', '', `“${a}” Is that true? If not, it costs 100 points.`)); row.append(go(busy ? 'Saving…' : 'Yes, it is true', 'go', () => tick(i, t.q ? sure : null)), go('Not yet', '', () => { sure = ''; err = ''; paint(true); })); }
    else if (t.q) row.append(go(t.none, '', () => { sure = 'none'; paint(true); }), go(t.done, '', () => { sure = 'done'; paint(true); })); else row.append(go('✓ Done', 'go', () => { sure = 'done'; paint(true); }));
    d.append(row); if (err) { const e = mk('p', 'kxsl-e', err); e.setAttribute('role', 'alert'); d.append(e); } li.append(d); return li;
  }
  function paint(focus) {
    if (!box) return; const L = D.items, now = L.find(i => !i.at), m = box.querySelector('.kxsl-m'), act = document.activeElement, n = act && act.dataset ? act.dataset.n : '', pos = n ? act.selectionStart : 0, done = L.length - L.filter(i => !i.at).length, pct = Math.round(done * 100 / L.length), top = box.scrollTop;
    const bar = box.querySelector('.kxsl-b'); bar.style.setProperty('--p', pct + '%'); bar.lastChild.textContent = `${done} of ${L.length} · ${pct}%`; m.querySelector('ol').replaceChildren(...L.map((i, k) => card(i, k, now)));
    box.scrollTop = top; if (n) { const t = box.querySelector(`[data-n="${n}"]`); if (t) { t.focus({ preventScroll: true }); try { t.setSelectionRange(pos, pos); } catch (e) { /* none */ } } } else if (focus) { const t = box.querySelector('li.now .kxsl-d>.kxsl-r:last-of-type button') || box; t.focus({ preventScroll: true }); const li = box.querySelector('li.now'); if (li) li.scrollIntoView({ block: 'nearest' }); }
  }
  function cover() {
    style(); box = mk('div', 'kxsl'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'School list'); box.tabIndex = -1; const m = mk('div', 'kxsl-m'), h = mk('div', 'kxsl-h'), t = mk('div'), w = mk('p', 'kxsl-w'), b = mk('div', 'kxsl-b'), f = mk('div', 'kxsl-f');
    t.append(mk('h2', '', `${J ? 'Jacob' : 'Joshua'}, your school list`), mk('p', '', J ? 'Coach Jill: School is over. Do the items one by one, and tick each one when you have really done it.' : '西瓜老师: School is over. Let us do your list together, one by one.')); h.append(t); coach(h);
    w.append('Tick only what you have really done. ', mk('b', '', 'Ticked but not done: −100 points.'), ' Not ticked today: you lose the points of that item. Your other apps open when the list is finished.'); b.append(mk('i'), mk('span')); b.setAttribute('role', 'status');
    f.append(mk('span', '', 'Your ticks and remarks are saved. You can stop and go on later.')); ['vcall'].forEach(() => { const a = mk('a', '', 'Family Videocall/Chat'); a.href = new URL('apps/vcall/index.html', ROOT).href; f.append(a); }); const o = mk('button', '', 'Logout'); o.type = 'button'; o.onclick = async () => { await Promise.all(Object.keys(draft).map(keep)); KX.logout(); location.href = ROOT; }; f.append(o);
    m.append(h, w, b, mk('ol'), f); box.append(m); host().append(box); was = true; if (document.exitPointerLock) try { document.exitPointerLock(); } catch (e) { /* none */ }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); document.querySelectorAll('audio,video').forEach(a => { if (!a.paused) a.pause(); }); if (window.speechSynthesis) speechSynthesis.cancel(); const k = hook(); held = k; Promise.resolve().then(() => k.stop && k.stop()).catch(e => console.error(e)); paint(); box.focus({ preventScroll: true });
    const s = KEY + '-said'; if (KX.ls.get(s, '') !== D.day) { KX.ls.set(s, D.day); setTimeout(() => { if (box) say(SAY.hi); }, 900); }
  }
  function uncover(done) {
    hush(); if (window.KXOne) KXOne.rest(null); box.remove(); box = null; const h = held || {}; held = null; if (h.open) h.open(); if (!done) return; say(SAY.end);
    const t = mk('div', 'kxsl-t', `Your school list is done. +${D.items.reduce((n, i) => n + i.p, 0)} points. All your apps are open again.`); t.setAttribute('role', 'status'); host().append(t); setTimeout(() => t.remove(), 9000);
  }
  /** A learning page that was open before 2 pm is finished first. */
  function look() {
    const go = on(); if (!go) { first = false; if (box) uncover(fresh(D) && D.left === 0); return; }
    if (OPEN || window.__vcInCall) { if (box) uncover(false); return; } if (box) { if (box.parentNode !== host()) host().append(box); return; } if (breakOn()) return;
    if (app && !GAME && !first) { if (!told) { told = true; style(); const t = mk('div', 'kxsl-t', 'Time for your school list. Finish this first, then go to the home page.'); t.setAttribute('role', 'status'); host().append(t); setTimeout(() => t.remove(), 10000); } return; }
    if (GAME) { const h = hook(); if (h.film && h.film() || h.asking && h.asking()) { ask0 = ask0 || Date.now(); if (Date.now() - ask0 < 600000) return; } }
    cover();
  }
  async function load() { if (document.hidden || busy || !KX.session()) return; try { const sig = JSON.stringify(D && D.items); take(await KX.school()); look(); if (box && JSON.stringify(D.items) !== sig) paint(); } catch (e) { /* asked again soon */ } first = false; }
  window.KXSchool = { on, covering: () => !!box, load, get state() { return D; } };
  ['keydown', 'keyup', 'keypress'].forEach(n => window.addEventListener(n, e => { if (!box || breakOn() || e.metaKey) return; if (box.contains(e.target)) { if (e.key === 'Escape') e.preventDefault(); e.stopPropagation(); return; } if (document.querySelector('.kxring')) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.key === 'Tab') box.focus(); }, true));
  const go = () => { if (on()) look(); load(); setInterval(load, 30000); setInterval(look, 1000); }; if (document.body) go(); else addEventListener('DOMContentLoaded', go);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
