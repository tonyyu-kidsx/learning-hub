'use strict';
/* The voices of the skaters: everybody at Swift Skating has an own one (man or woman, grown-up, teenager or child).
 * What was written before is recorded (pal.js). What a skater says just now is made on this computer with the same voice (common/coachvoice.js); nothing is sent anywhere.
 * Where the computer cannot do that, the closest system voice takes over, a different one for everybody. */
(function (J) {
  // v: voice or mixture · sp: speed · up: smaller throat, higher voice · m: a man's or boy's system voice
  const CAST = J.CAST = {
    sw_jill: { v: 'af_bella', sp: .96, up: 1.06 }, sw_limin: { v: 'af_kore', sp: .92, up: 1 }, sw_qien: { v: 'am_echo', sp: .96, up: 1, m: 1 }, sw_lucas: { v: 'am_eric', sp: 1, up: 1.03, m: 1 },
    sw_shafran: { v: 'am_puck', sp: 1, up: 1, m: 1 }, sw_sahana: { v: 'af_jessica', sp: .98, up: 1.06 }, sw_alaina: { v: 'af_nova', sp: .98, up: 1.12 }, sw_alethea: { v: 'mix_af_heart_60_af_jessica_40', sp: 1.02, up: 1.08 },
    sw_zhengyi: { v: 'mix_am_puck_30_af_heart_70', sp: .98, up: 1.27, m: 1 }, sw_zhengqi: { v: 'mix_am_liam_30_af_jessica_70', sp: .96, up: 1.22, m: 1 }, sw_chloe: { v: 'af_heart', sp: .96, up: 1.25 }, sw_evelyn: { v: 'mix_af_bella_50_bf_emma_50', sp: .98, up: 1.2 }, sw_julian: { v: 'mix_am_eric_50_af_jessica_50', sp: 1.03, up: 1.27, m: 1 }, sw_sophie: { v: 'mix_af_nova_50_af_bella_50', sp: 1, up: 1.34 }
  };
  const F = J.Folk = { has: k => k in CAST, can: k => k in CAST && !!window.KXTalk && KXTalk.can }, RATE = 24000, memo = new Map(); let AC = null, src = null, seq = 0;
  /** Faster and higher at the same time, as in a smaller throat. */
  const small = (a, up) => { if (up === 1) return a; const n = Math.floor(a.length / up), o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * up, k = Math.floor(x), f = x - k; o[i] = a[k] * (1 - f) + (a[k + 1] || 0) * f; } return o; };
  const even = a => { let s = 0, n = 0, top = .01; for (const x of a) { const y = Math.abs(x); if (y > .01) { s += x * x; n++; } if (y > top) top = y; } const g = Math.min(.085 / Math.sqrt(s / Math.max(1, n) || 1), .97 / top); for (let i = 0; i < a.length; i++) a[i] *= g; return a; };
  const read = t => String(t).replace(/([a-z])\1{2,}/gi, '$1$1').replace(/[“”]/g, '"').replace(/\s*[…—–]\s*/g, ', ').replace(/[()]/g, ' ').trim(), cut = t => (read(t).match(/[^.!?]+(?:[.!?]+["']?|$)/g) || []).map(x => x.trim()).filter(x => /\w/.test(x));
  /** The sentences of one line, each as sound. The first one is there first. */
  const make = (t, k) => { const key = k + '|' + t; let l = memo.get(key); if (l) return l; const c = CAST[k]; l = cut(t).map(s => KXTalk.voice(s, { v: c.v, sp: c.sp }).then(a => a && even(small(a, c.up)))); l.forEach(p => p.then(a => { if (!a) memo.delete(key); })); memo.set(key, l); if (memo.size > 120) memo.delete(memo.keys().next().value); return l; };
  F.make = make;
  /** Get ready while he chooses his food. */
  F.warm = () => { if (F.can('sw_jill')) KXTalk.warm(); };
  F.ahead = (t, k) => { if (F.can(k) && KXTalk.ready()) make(t, k); };
  F.stop = () => { seq++; if (src) { src.onended = null; try { src.stop(); } catch (e) { /* already over */ } src = null; } };
  /** Says it; end(true) afterwards, end(false) when there is no such voice now. */
  F.say = async (t, k, end) => {
    F.stop(); const my = seq; if (!F.can(k) || !KXTalk.ready()) { F.warm(); return end(false); } AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => { });
    const L = make(t, k); let good = 0; F.last = { k, t, n: 0, s: 0 };
    for (const p of L) { const a = await p; if (my !== seq) return; if (!a) continue; good++; F.last.n++; F.last.s += a.length / RATE; const b = AC.createBuffer(1, a.length, RATE); b.getChannelData(0).set(a); await new Promise(z => { src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.onended = z; src.start(); setTimeout(z, a.length / RATE * 1000 + 1500); }); if (my !== seq) return; await new Promise(z => setTimeout(z, 130)); if (my !== seq) return; }
    end(good > 0);
  };
  /** The system voice for somebody: men and women from different lists, everybody another one. */
  const WOMEN = ['Ava', 'Samantha', 'Allison', 'Zoe', 'Karen', 'Moira', 'Tessa', 'Serena', 'Veena', 'Kate', 'Susan', 'Fiona'], MEN = ['Evan', 'Nathan', 'Tom', 'Aaron', 'Daniel', 'Oliver', 'Alex', 'Rishi', 'Arthur', 'Gordon', 'Lee'];
  F.system = (t, k, end) => {
    const Y = window.speechSynthesis, c = CAST[k]; if (!Y || !c) return false; const V = Y.getVoices().filter(v => /^en/i.test(v.lang)), l = (c.m ? MEN : WOMEN).map(n => V.find(v => v.name.startsWith(n))).filter(Boolean); if (!l.length) return false; const same = Object.keys(CAST).filter(q => !CAST[q].m === !c.m), u = new SpeechSynthesisUtterance(read(t)); u.voice = l[same.indexOf(k) % l.length]; u.lang = u.voice.lang; u.pitch = Math.min(1.8, 1 + (c.up - 1) * 2.4); u.rate = .97; let once = false; u.onend = u.onerror = () => { if (!once) { once = true; end(true); } }; Y.cancel(); Y.speak(u); return true;
  };
})(window.JM);
