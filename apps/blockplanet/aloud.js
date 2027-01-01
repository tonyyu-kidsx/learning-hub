'use strict';
/* Reading aloud: the page he reads is recorded in memory, the Mac app finds the words in it (mac/listen.swift, on this Mac only),
 * and they are compared with the text. The sound is thrown away as soon as the page is checked: never saved, never sent anywhere. */
(function (J) {
  const L = J.Aloud = {}, RATE = 16000, MAX = 300 * RATE; let mic = null;
  const app = () => window.KX_NATIVE && window.KX_NATIVE.hear && window.webkit && webkit.messageHandlers && webkit.messageHandlers.screen, post = m => app().postMessage(m);
  /** '' = the Mac can check the words; otherwise why not: 'app' (update it), 'off', 'none', 'net'. */
  L.ready = async zh => { if (!app() || zh && !(window.KX_NATIVE.hear >= 2)) return 'app'; try { const r = await Promise.race([post({ action: 'hearReady', lang: zh ? 'zh' : 'en' }), new Promise(ok => setTimeout(() => ok({ why: 'net' }), 60000))]); return r && r.ok ? '' : r && r.why || 'none'; } catch (e) { return 'none'; } };
  L.live = () => !!mic;
  /** Opens the microphone. Throws if it is not allowed. */
  L.open = async () => {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), c = new (window.AudioContext || window.webkitAudioContext)(), src = c.createMediaStreamSource(s), p = c.createScriptProcessor(4096, 1, 1), mute = c.createGain(), an = c.createAnalyser(); an.fftSize = 1024; mute.gain.value = 0;
    const m = { s, c, p, an, buf: [], n: 0, lev: 0, skip: 0, pos: 0, sum: 0, k: 0 }, step = c.sampleRate / RATE;
    p.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); let a = 0; for (const v of d) a += v * v; m.lev = Math.sqrt(a / d.length); if (performance.now() < m.skip || m.n > MAX) return; const out = new Int16Array(Math.ceil(d.length / step) + 1); let o = 0; for (const v of d) { m.sum += v; m.k++; if (++m.pos >= step) { m.pos -= step; out[o++] = Math.max(-1, Math.min(1, m.sum / m.k)) * 32767; m.sum = m.k = 0; } } m.buf.push(out.subarray(0, o)); m.n += o; };
    src.connect(an); src.connect(p); p.connect(mute); mute.connect(c.destination); if (c.state === 'suspended') c.resume().catch(() => 0); mic = m; return m;
  };
  L.level = () => mic ? mic.lev : 0; L.an = () => mic && mic.an; L.hears = () => !!mic && performance.now() >= mic.skip; L.skip = ms => { if (mic) mic.skip = performance.now() + ms; }; L.clear = () => { if (mic) { mic.buf = []; mic.n = 0; } };
  L.close = () => { const m = mic; mic = null; if (!m) return; m.p.onaudioprocess = null; m.buf = []; m.s.getTracks().forEach(t => t.stop()); try { m.c.close(); } catch (e) { /* closed */ } };
  const take = () => { const b = new Uint8Array(mic.n * 2); let o = 0; for (const x of mic.buf) { b.set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength), o); o += x.byteLength; } L.clear(); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); };
  /* ---------- the comparison ---------- */
  const ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const num = n => n < 20 ? ONE[n] : n < 100 ? TEN[n / 10 | 0] + (n % 10 ? ' ' + ONE[n % 10] : '') : n < 1000 ? ONE[n / 100 | 0] + ' hundred' + (n % 100 ? ' and ' + num(n % 100) : '') : String(n);
  const words = t => String(t).toLowerCase().replace(/[’']/g, '').replace(/\d+/g, d => ' ' + num(+d) + ' ').split(/[^a-z]+/).filter(Boolean);
  const far = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
  /** A child's voice: nearly the same word counts (door / doors, grey / gray). */
  const same = (a, b) => a === b || Math.min(a.length, b.length) > 3 && Math.abs(a.length - b.length) < 3 && far(a, b) <= (Math.max(a.length, b.length) > 6 ? 2 : 1);
  /** How much of the text was read, in the right order: {ok, part 0..1, miss: numbers of the words (split at spaces) that were not heard}. */
  L.match = (text, heard) => {
    const W = []; text.split(' ').forEach((w, i) => words(w).forEach(x => W.push([x, i]))); const H = words(heard), n = W.length, m = H.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = same(W[i][0], H[j]) ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const hit = new Uint8Array(n); for (let i = 0, j = 0; i < n && j < m;) if (same(W[i][0], H[j]) && D[i][j] === D[i + 1][j + 1] + 1) { hit[i++] = 1; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    const share = (a, b) => { let k = 0; for (let i = a; i < b; i++) k += hit[i]; return b > a ? k / (b - a) : 1; }, third = Math.floor(n / 3), part = share(0, n), miss = [...new Set(W.filter((_, i) => !hit[i]).map(w => w[1]))];
    return { ok: part >= .475 && share(0, third) >= .3 && share(n - third, n) >= .3, part, miss };
  };
  /** Chinese: compared by sound (syllables without tones), so a word written differently but sounding the same counts. 36 % is enough: he reads slowly and looks words up. */
  const soft = x => String(x).toLowerCase().replace(/ü/g, 'v').replace(/^([zcs])h/, '$1').replace(/ng$/, 'n');
  L.matchZh = (page, heard) => {
    const W = page.map(soft), H = heard.map(soft), n = W.length, m = H.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), hit = new Uint8Array(n);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = W[i] === H[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    for (let i = 0, j = 0; i < n && j < m;) if (W[i] === H[j]) { hit[i++] = 1; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    const part = n ? D[0][0] / n : 1; return { ok: part >= .355, part, miss: W.map((_, i) => i).filter(i => !hit[i]) };
  };
  /** Only the words the Mac heard just now (Mind Movie in the right-brain app); null if it could not listen. */
  L.text = async () => { if (!mic || !app()) return null; try { const r = await post({ action: 'hear', data: take() }); return r && r.ok ? r.text || '' : null; } catch (e) { return null; } };
  /** Checks what he read just now against the page. Answers null if the Mac could not listen. */
  L.check = async (text, zh) => { if (!mic || !app()) return null; let r; try { r = await post(zh ? { action: 'hear', lang: 'zh', page: text, data: take() } : { action: 'hear', data: take() }); } catch (e) { return null; } if (zh) return r && r.ok && Array.isArray(r.page) ? L.matchZh(r.page, r.py || []) : null; return r && r.ok ? L.match(text, r.text || '') : null; };
})(window.JM);
