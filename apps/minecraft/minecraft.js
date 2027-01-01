'use strict';
/* Minecraft with points (孔明: Minecraft Education, 雅格: the normal Minecraft). This page sells the minutes and asks the Mac app to open Minecraft;
 * the clock, the warnings and the cover are in the Mac app (mac/playguard.swift). */
(function () {
  if (!KX.requireApp('minecraft')) return;
  const $ = s => document.querySelector(s), N = window.KX_NATIVE, java = KX.session().kid.username === 'jacobgao', NAME = java ? 'Minecraft' : 'Minecraft Education', can = !!(N && N.play) && (!java || N.play >= 2);
  document.title = $('h1').textContent = NAME; if (java) $('#runs').textContent = 'The time only runs while the game is in front. The Minecraft Launcher costs no time.';
  $('#demo').hidden = KX.LIVE;
  if (KX.isPaused('minecraft')) { $('.clock').innerHTML = '<h2>Resting for now</h2><p>Dad has put this game away for a while. Your saved time is safe.</p><a class="b go" href="../blockplanet/index.html">Open my own game</a>'; document.querySelectorAll('.card:not(.clock)').forEach(e => e.remove()); return; }
  let secs = null, points = 0, need = 0, n = 0, key = '', busy = false, installed = null;
  const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2) + '-x');
  const MIN = ['jacobgao', 'joshuagao'].includes((KX.session() || { kid: {} }).kid.username) ? 50 : 30;   // the fewest points that unlock time
  const pl = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  function paint() {
    $('#time').textContent = secs == null ? '–' : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`; $('#time').classList.toggle('low', secs != null && secs < 60);
    $('#msg').textContent = !N ? 'Open J&J Learning Space on your Mac to play.' : !can ? 'Please update the Mac app first: tap “Check Mac app update” at the top.' : installed === false ? `${NAME} is not installed on this Mac. Please ask Dad.` : secs === 0 ? 'Unlock some time first.' : '';
    $('#play').disabled = !can || installed === false || !(secs > 0);
    $('#pts').textContent = secs == null ? '' : `You have ${pl(points, 'point')}.`;
    const poor = secs != null && need > 0, max = poor ? 0 : Math.min(120, points), box = $('#mins'), list = [10, 20, 30, 60];
    if (n > max) n = 0;
    box.replaceChildren(...list.map(m => { const b = document.createElement('button'), s = document.createElement('small'); b.type = 'button'; s.textContent = m === 1 ? 'minute' : 'minutes'; b.append(String(m), s); b.disabled = m > max || busy; b.className = m === n ? 'on' : ''; b.setAttribute('aria-pressed', m === n); b.onclick = () => { n = m; key = newKey(); paint(); }; return b; }));
    box.hidden = poor; $('#buy').disabled = !poor && (!n || busy); $('#buy').textContent = poor ? 'Earn points' : busy ? 'One moment…' : n ? `Unlock ${n} min for ${pl(n, 'point')}` : 'Unlock';
    $('#sum').textContent = secs == null ? 'Checking your points…' : poor ? need > MIN - points ? `Your points went below 50. To unlock again, earn 30 new points and have more than 75 in all. Still to earn: ${need}. Do a learning app!` : `You need at least ${MIN} points to unlock time. Do a learning app and earn ${need} more!` : n ? `You will have ${pl(points - n, 'point')} left.${points - n < MIN ? ` Then you need to earn ${MIN === 50 ? Math.max(25, 50 - points + n) : 30 - points + n} points before you can unlock again.` : ''}` : 'How many minutes?';
  }
  const take = r => { secs = r.secs; points = r.total; need = r.need == null ? Math.max(0, MIN - points) : r.need; paint(); };
  async function load() { try { take(await KX.playTime.get()); } catch (e) { $('#sum').textContent = 'No connection. Please try again.'; } if (can) KXNav.playSync(); }
  $('#buy').onclick = async () => {
    if (secs != null && need > 0) { location.href = '../../index.html'; return; }
    if (!n || busy) return; busy = true; paint(); let bad = '';
    try { take(await KX.playTime.buy(n, key)); n = 0; if (can) await KXNav.playSync(); KXNav.refreshPoints(); }
    catch (e) { bad = /not enough|need 30/.test(e.message || '') ? 'You need to earn more points first.' : 'No connection. You can tap Unlock again: you will not pay twice.'; }
    busy = false; paint(); if (bad) $('#sum').textContent = bad;
  };
  $('#play').onclick = async () => { await KXNav.playSync(); KXNav.playPost({ action: 'playStart' }); };
  addEventListener('kx:playtime', e => take(e.detail));
  addEventListener('kx:play', e => { installed = e.detail.installed; if (e.detail.left != null) secs = e.detail.left; paint(); });
  addEventListener('focus', load);
  paint(); load();
})();
