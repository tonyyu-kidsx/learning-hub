'use strict';
/* SLS and Google Classroom (Jacob; Joshua has SLS): opens the school site inside the J&J Mac app, under its top bar, not in Safari (mac/school.swift).
 * He logs in by himself there. J&J never sees or keeps what he types. No points, no deductions. */
(function () {
  const app = document.body.dataset.school; if (!KX.requireApp(app)) return;
  const $ = q => document.querySelector(q), name = document.title, NAT = window.KX_NATIVE, URLS = { sls: 'https://vle.learning.moe.edu.sg/login', gclass: 'https://classroom.google.com/' };
  const say = (a, b) => { $('#msg').textContent = a; $('#tip').textContent = b || ''; };
  const IN = KXDock.can(app);
  if (NAT && NAT.school) {
    const open = async () => {
      let ok = false; try { const r = await window.webkit.messageHandlers.screen.postMessage({ action: 'school', app, kid: KX.TRY ? '' : KX.session().kid.username, top: IN ? KXDock.top() : 0 }); ok = !!(r && r.ok); } catch (e) { /* below */ }
      if (ok && IN) { $('#go').textContent = `Open ${name} again`; say(`You closed ${name}.`, 'Your login stays on this Mac.'); KXDock.start(); }
      else if (ok) { $('#go').textContent = `Show ${name} again`; say(`${name} is open in its own window.`, 'Log in there once with your school account. If it asks “Stay signed in?”, press Yes. This Mac remembers it. The school site can still ask you to log in again after some time.'); }
      else { if (IN) KXDock.stop(); say(`${name} did not open. Press the button to try again.`); }
    };
    $('#go').onclick = open; open(); addEventListener('pageshow', e => { if (e.persisted && IN) open(); });
  } else if (NAT) { $('#go').textContent = 'Update J&J now'; say('This needs the newest J&J Learning Space app.', 'After the update, open it here again.'); $('#go').onclick = () => { try { window.webkit.messageHandlers.native.postMessage({ action: 'checkUpdate' }); } catch (e) { /* none */ } }; }
  else { say('On your Mac, open it in the J&J Learning Space app. It opens inside the app there.', 'On this device it opens in the browser.'); $('#go').onclick = () => window.open(URLS[app], '_blank', 'noopener'); }
})();
