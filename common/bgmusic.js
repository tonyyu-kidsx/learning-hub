'use strict';
/* Soft background music while Jacob studies (SSP, Focus Training). Uses the original live-made music in brainmusic.js.
 *   A different kind of music each day (DAYS below), the same one all day.
 *   KXBg.mount()                    shows a small "Music on/off" button; the music starts at the first tap (browsers need one).
 *   KXBg.hold(true / false)         silent during a listening part.
 * It also goes silent by itself while anything is read aloud and while the page is hidden. The on/off choice is remembered. */
window.KXBg = (function () {
  const KEY = window.KX && KX.key ? KX.key('bgmusic') : 'bgmusic', VOL = 0.168;
  const DAYS = [['teen', 'Night bells'], ['piano', 'Soft piano'], ['rain', 'Rain'], ['harp', 'Harp'], ['marimba', 'Marimba']], today = () => DAYS[Math.floor((Date.now() + 8 * 36e5) / 864e5) % DAYS.length];   // Singapore date
  let on = true, P = null, held = false, talk = 0, talkT = 0, quietT = 0, btn = null, style = '', name = '';
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* private window */ }
  const quiet = () => held || talk || document.hidden;
  function paint() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(on));
    const t = !on ? 'Music: off' : held ? 'Music: paused for listening' : `Music: ${name}`;
    btn.setAttribute('aria-label', t); btn.innerHTML = `<span aria-hidden="true">♪</span><span class="t">${t}</span>`;
  }
  function update() {
    paint(); clearTimeout(quietT);
    if (!P) return;
    if (!on || quiet()) { P.setVolume(0); quietT = setTimeout(() => { if (P && (!on || quiet())) P.ctx.suspend(); }, 500); }
    else { P.ctx.resume(); P.setVolume(VOL); }
  }
  function start() {
    if (!on || quiet() || !window.KXMusic || !KXMusic.player) return;
    if (P) { if (P.ctx.state !== 'running') update(); return; }
    try { P = KXMusic.player(style, 6 * 3600); P.setVolume(VOL); P.start(); } catch (e) { P = null; }
  }
  // silent while something is read aloud
  if (window.KXVoice) {
    const speak = KXVoice.speak.bind(KXVoice), stop = KXVoice.stop.bind(KXVoice); let n = 0;
    const free = id => { if (id !== n) return; clearTimeout(talkT); talkT = setTimeout(() => { if (id === n) { talk = 0; update(); } }, 1200); };
    KXVoice.speak = (text, o = {}) => {
      const id = ++n; talk = 1; clearTimeout(talkT); update();
      talkT = setTimeout(() => free(id), 6000 + String(text).length * 130);   // in case the voice never reports its end
      return speak(text, { ...o, onEnd: () => { free(id); if (o.onEnd) o.onEnd(); } });
    };
    KXVoice.stop = () => { const r = stop(); if (talk) free(++n); return r; };
  }
  // the same for the lesson voice (coachvoice.js)
  if (window.KXTalk) {
    const play = KXTalk.play; let n = 0;
    KXTalk.play = (parts, zh, o) => { const id = ++n; talk = 1; clearTimeout(talkT); update(); return play(parts, zh, { ...o, state: (st, p) => { if (id === n && /off|fail/.test(st)) { talk = 0; update(); } o.state(st, p); } }); };
  }
  document.addEventListener('visibilitychange', update);
  return {
    mount(o = {}) {
      [style, name] = o.style ? [o.style, 'on'] : today();
      const s = document.createElement('style');
      s.textContent = `.kxbg{position:fixed;left:12px;bottom:12px;z-index:40;font:600 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;min-height:36px;padding:0 14px;border-radius:4px;border:1px solid #c5ccd6;background:#fff;color:#33475b;cursor:pointer;display:inline-flex;gap:7px;align-items:center}@media (max-width:600px){.kxbg .t{display:none}.kxbg{font-size:18px;width:40px;padding:0;justify-content:center;left:8px;bottom:8px}.kxbg[aria-pressed=false]{text-decoration:line-through}}
        .kxbg[aria-pressed=false]{color:#6b7785}.kxbg:focus-visible{outline:3px solid #f2b134;outline-offset:2px}@media print{.kxbg{display:none}}`;
      document.head.appendChild(s);
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'kxbg';
      btn.onclick = e => { e.stopPropagation(); on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (x) { /* full */ } if (on) start(); update(); };
      document.body.appendChild(btn); paint();
      document.addEventListener('click', start); document.addEventListener('keydown', start);
    },
    hold(v) { v = !!v; if (v !== held) { held = v; update(); } },
    get state() { return { on, held, talk: !!talk, ctx: P ? P.ctx.state : null }; }, get player() { return P; },
  };
})();
