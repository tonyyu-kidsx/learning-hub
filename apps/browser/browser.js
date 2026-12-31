'use strict';
/* Jacob Browser: this page is the door. The browser itself lies on this page, under the top bar (mac/browser.swift, mac/dock.swift).
 * 15 free minutes every day, used first and not kept (database: _web_free). After that 5 points = 1 minute (database: web_buy, same rule as the games). Closed sites and closed times come from the parent page.
 * Mum and Dad can see the addresses he opens; this page says so. */
(function () {
  if (!KX.requireApp('browser')) return;
  const $ = q => document.querySelector(q), mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, NAT = window.KX_NATIVE, TRY = !!KX.TRY, box = $('#time');
  const say = (a, b) => { $('#msg').textContent = a; $('#tip').textContent = b || ''; }, TIP = 'Mum and Dad can see the websites you open. If a site is closed and you need it for school, ask them.';
  const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  let R = null, busy = false;
  if (!NAT) { say('The browser works in the J&J Learning Space app on your Mac.', 'Open this page there.'); $('#go').hidden = true; return; }
  if (!NAT.browser) { $('#go').textContent = 'Update J&J now'; say('This needs the newest J&J Learning Space app.', 'After the update, open it here again.'); $('#go').onclick = () => { try { window.webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); } catch (e) { /* none */ } }; return; }
  const IN = KXDock.can('browser'), post = m => window.webkit.messageHandlers.screen.postMessage(m);
  /** The end of the closed time that is on now. */
  const until = () => { const n = new Date(R.now * 1000 + 288e5).toISOString().slice(11, 16); const p = (R.periods || []).find(p => p.from < p.to ? n >= p.from && n < p.to : n >= p.from || n < p.to); return p ? clock(p.to) : ''; };
  function paint() {
    const m = Math.ceil(R.secs / 60), f = Math.ceil((R.free || 0) / 60), own = Math.ceil((R.secs - (R.free || 0)) / 60), go = $('#go'); go.hidden = !TRY && (R.closed || R.secs < 1); go.textContent = 'Open the browser'; box.hidden = TRY || R.closed; box.replaceChildren();
    if (TRY) { say('Test: the browser opens without points, and nothing is saved.'); return; }
    if (R.closed) { say(`The browser is closed until ${until()}.`, own ? `The ${own} ${own === 1 ? 'minute' : 'minutes'} you got with points are kept.` : TIP); return; }
    say(m ? `You have ${m} ${m === 1 ? 'minute' : 'minutes'} left${f && own ? `: ${f} free today and ${own} from your points` : f ? ', free today' : ''}.` : 'Your browser time is used up. Tomorrow you get 15 free minutes again.', (f ? 'You get 15 free minutes every day. What you do not use today is not kept for tomorrow. ' : '') + TIP);
    box.append(mk('h2', '', m ? 'Get more time' : 'Get time'), mk('p', '', `5 points give 1 minute. You have ${R.total} points.`));
    if (R.need > 0) { box.append(mk('p', '', R.total < 50 ? `You need ${R.need} more points first. Below 50 points you cannot get browser time, the same as in the games.` : `Your points went below 50 before. Earn ${R.need} more points first, the same as in the games.`)); return; }
    const o = mk('div', 'o'); [5, 10, 15, 20, 30].forEach(n => { const b = mk('button', '', `${n} minutes`); b.type = 'button'; b.append(mk('small', '', `${n * 5} points`)); b.disabled = n * 5 > R.total; b.onclick = () => ask(n); o.append(b); }); box.append(o);
  }
  function ask(n) {
    const left = R.total - n * 5, key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`, a = mk('div', 'ask'), y = mk('button', 'y', `Yes, use ${n * 5} points`), x = mk('button', '', 'No, go back'), p = mk('p', '', `You will have ${left} points left.${left < 50 ? ' That is below 50: then you need 25 new points before you can get time or unlock a game again.' : ''}`);
    [y, x].forEach(b => { b.type = 'button'; }); x.onclick = paint; a.append(y, x); box.replaceChildren(mk('h2', '', `${n} minutes for ${n * 5} points?`), p, a); y.focus();
    y.onclick = async () => { if (busy) return; busy = true; y.disabled = x.disabled = true; try { R = await KX.webBuy(n, key); KX.fetchStatus && KX.fetchStatus().catch(() => 0); paint(); await open(); } catch (e) { const t = String(e && e.message || e); p.textContent = /closed now/.test(t) ? 'The browser is closed now. No points were used.' : /enough/.test(t) ? 'You do not have enough points now. No points were used.' : 'No connection. Try again: the points are used only once.'; y.disabled = x.disabled = false; } busy = false; };
  }
  async function open() {
    let ok = false; try { const r = await post({ action: 'browser', kid: TRY ? '' : KX.session().kid.username, rules: R, top: IN ? KXDock.top() : 0 }); ok = !!(r && r.ok); } catch (e) { /* below */ }
    if (!ok && IN) KXDock.stop(); if (!ok) say('The browser did not open. Press the button to try again.'); else if (IN) KXDock.start(); else $('#go').textContent = 'Show the browser again';
  }
  async function load(first) {
    try { R = await KX.webSync([], '', 0); } catch (e) { say('No connection. Check the internet, then try again.'); $('#go').textContent = 'Try again'; $('#go').onclick = () => load(first); return; }
    $('#go').onclick = open; paint(); if (first && !TRY && !R.closed && R.secs > 0 && !/time/.test(location.search)) open();
  }
  window.addEventListener('kx:websync', e => { if (!R || busy || box.querySelector('.ask')) return; const was = `${Math.ceil(R.secs / 60)}|${R.closed}|${R.total}|${R.need}`; R = e.detail; if (was !== `${Math.ceil(R.secs / 60)}|${R.closed}|${R.total}|${R.need}`) paint(); });
  addEventListener('pageshow', e => { if (e.persisted && IN) location.reload(); });
  load(true); setInterval(() => { if (!document.hidden && R && !busy && !box.querySelector('.ask') && R.closed) load(false); }, 60000);
})();
