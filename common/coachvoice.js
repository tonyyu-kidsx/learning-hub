'use strict';
/* The coach's voice: reads an explanation aloud. The speech is made on this computer, a few sentences at the same time, so nothing is sent anywhere.
 * KXTalk.can: this device can do it · prepare(zh): gets ready while the coach is thinking · play(parts, zh, { on(n), state(s, pct), end() }) · stop() */
(function () {
  let over = null; try { over = localStorage.getItem('kx-voice-base'); } catch (e) { }
  const B = new URL(over || 'https://tonyyu-kidsx.github.io/learning-hub-voice/', location.href).href, CACHE = 'kx-voice-1', me = document.currentScript.src;
  const SIZE = { en: [45, 43], zh: [45, 45, 32] }, cores = navigator.hardwareConcurrency || 2;
  // phones and tablets have too little memory for it
  const can = !!(window.Worker && window.caches && window.WebAssembly && (window.AudioContext || window.webkitAudioContext)) && cores >= 4 && !/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent) && !(/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const N = cores >= 8 ? 3 : 2;
  const got = {}, pct = { en: 0, zh: 0 }, watchers = new Set();
  /** The files are downloaded once on each computer (English about 115 MB, Chinese about 150 MB) and kept. */
  function download(l) {
    return got[l] || (got[l] = (async () => {
      const c = await caches.open(CACHE), need = ['kokoro.web.js', 'ort-wasm-simd-threaded.jsep.wasm', 'ort-wasm-simd-threaded.jsep.mjs', `${l}/config.json`, `${l}/tokenizer.json`, `${l}/tokenizer_config.json`, `voices/${l === 'zh' ? 'zf_073' : 'af_heart'}.bin`].concat(l === 'zh' ? ['pinyin.js', 'zh.js'] : []);
      const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error('voice file ' + r.status); return r; };
      const small = Promise.all(need.map(async f => { if (!(await c.match(B + f))) await c.put(B + f, await get(B + f)); }));
      // the model is kept in pieces of 45 MB: Safari and the Mac app cannot keep one file of more than about 100 MB
      const n = SIZE[l].length, all = SIZE[l].reduce((a, b) => a + b, 0) * 1048576; let sum = 0;
      for (let i = 0; i < n; i++) {
        const u = `${B}${l}/m${i}`; if (await c.match(u)) { sum += SIZE[l][i] * 1048576; continue; }
        const rd = (await get(u)).body.getReader(), chunks = []; for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); sum += value.length; pct[l] = Math.min(99, Math.round(sum / all * 100)); watchers.forEach(f => f()); }
        await c.put(u, new Response(new Blob(chunks)));
      }
      await small; pct[l] = 100; watchers.forEach(f => f());
    })().catch(e => { got[l] = null; throw e; }));
  }
  /* ---------- workers: one language at a time, closed after 3 quiet minutes ---------- */
  let pool = null, idle = 0;
  const close = () => { if (pool) { pool.w.forEach(x => { x.W.terminate(); x.dead(); }); pool = null; } };
  const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (now) rest(); else close(); }, 180000); };
  function start(l) {
    if (pool && pool.l === l) return pool; close();
    const mk = () => {
      const W = new Worker(`${me.replace(/[^/]*$/, '')}coachvoice-worker.js?base=${encodeURIComponent(B)}&cache=${CACHE}`, { type: 'module' }), wait = new Map(); let id = 0;
      W.onmessage = e => { const f = wait.get(e.data.id); wait.delete(e.data.id); if (f) f(e.data); };
      const dead = () => { wait.forEach(f => f({ err: 'closed' })); wait.clear(); }; W.onerror = dead;
      return { W, dead, ask: (text, o) => new Promise(r => { const k = ++id; wait.set(k, r); W.postMessage({ id: k, lang: l, text, ...o }); }) };
    };
    const w = Array.from({ length: N }, mk); pool = { l, w, ready: Promise.all(w.map(x => x.ask(''))) }; return pool;
  }
  async function prepare(zh) { if (!can) return; const l = zh ? 'zh' : 'en'; try { await download(l); rest(); await start(l).ready; } catch (e) { } }

  /* ---------- text → sentences ---------- */
  const ORD = { 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth' };
  const enText = s => s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/(\d)[ \u00a0\u2009](?=\d{3}(?!\d))/g, '$1').replace(/\bS\$/g, '$').replace(/\bRM\s*(\d[\d.]*)/g, '$1 ringgit').replace(/kWh\b/g, ' kilowatt hours').replace(/°\s*C\b/g, ' degrees Celsius').replace(/°/g, ' degrees').replace(/\b(cm|m|km)²/g, (m, u) => 'square ' + { cm: 'centimetres', m: 'metres', km: 'kilometres' }[u]).replace(/\b(cm|m)³/g, (m, u) => 'cubic ' + { cm: 'centimetres', m: 'metres' }[u])
    .replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/√\s*/g, 'the square root of ').replace(/½/g, ' one half').replace(/¼/g, ' one quarter').replace(/¾/g, ' three quarters').replace(/π/g, 'pi').replace(/≈/g, ' is about ').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ').replace(/([\w)])\s*<\s*(?=[\w(])/g, '$1 is less than ').replace(/([\w)])\s*>\s*(?=[\w(])/g, '$1 is more than ').replace(/(\d+)\s+(?=\d+\s*\/\s*\d)/g, '$1 and ').replace(/(\d+)\s*\/\s*(\d+)/g, (m, x, y) => y === '2' && x === '1' ? 'one half' : +x < +y && ORD[y] ? `${x} ${ORD[y]}${x === '1' ? '' : 's'}` : `${x} over ${y}`).replace(/\s*[×✕]\s*/g, ' times ').replace(/\s*÷\s*/g, ' divided by ').replace(/\s*=\s*/g, ' equals ').replace(/(\d)\s*\+\s*(?=\d)/g, '$1 plus ').replace(/([\d)])\s*[−–-]\s*(?=\d)/g, '$1 minus ')
    .replace(/(\d)\s*%/g, '$1 percent').replace(/(\d)\s*cm\b/g, '$1 centimetres').replace(/(\d)\s*kg\b/g, '$1 kilograms').replace(/(\d)\s*km\b/g, '$1 kilometres').replace(/(\d)\s*ml\b/gi, '$1 millilitres').replace(/(\d)\s*g\b/g, '$1 grams').replace(/_{2,}/g, ' blank ').replace(/[→⇒]/g, ', then ').replace(/[*#`~^|]/g, ' ').replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, '').replace(/\s+/g, ' ').trim();
  const cut = (s, max) => {      // sentences, long ones cut at commas
    const out = []; for (const x of s.match(/[^.!?。！？\n]+(?:[.!?。！？]+(?=\s|$|[^\d\s])["”’]?|\n|$)|[.!?。！？]+/g) || []) { let t = x.trim(); if (!t) continue; if (out.length && (out[out.length - 1] + t).length < max * .35) { out[out.length - 1] += ' ' + t; continue; }
      while (t.length > max) { const h = t.slice(0, max), k = Math.max(h.lastIndexOf(', '), h.lastIndexOf('; '), h.lastIndexOf('，'), h.lastIndexOf('；')), q = k > max * .3 ? k + 1 : (h.lastIndexOf(' ') > 0 ? h.lastIndexOf(' ') : max); out.push(t.slice(0, q).trim()); t = t.slice(q).trim(); } if (t) out.push(t); }
    return out.filter(t => /[A-Za-z0-9\u4e00-\u9fff]/.test(t)); };

  /* ---------- playing ---------- */
  let AC = null, now = null; const memo = new Map();
  function stop() { const p = now; if (!p) return; now = null; p.off = true; clearInterval(p.tm); if (p.src) { try { p.src.onended = null; p.src.stop(); } catch (e) { } } watchers.delete(p.tell); p.o.state('off'); }
  async function play(parts, zh, o) {
    stop(); if (!can) return; const p = now = { o, off: false }, l = zh ? 'zh' : 'en', alive = () => !p.off;
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => { });
    p.tell = () => { if (alive() && pct[l] < 100) o.state('get', pct[l]); }; watchers.add(p.tell); o.state('wait');
    if (o.alive) p.tm = setInterval(() => { if (!o.alive()) stop(); }, 400);
    try {
      await download(l); if (!alive()) return; o.state('wait'); rest();
      const L = []; parts.forEach((t, n) => cut(zh ? t : enText(t), n ? (zh ? 45 : 170) : (zh ? 20 : 60)).forEach(s => L.push({ n, s })));
      const P = start(l), res = L.map(() => { let r; const q = new Promise(z => r = z); q.r = r; return q; }); let i = 0;
      P.w.forEach(async w => { while (alive() && i < L.length) { const k = i++, key = l + L[k].s; let a = memo.get(key); if (!a) { const r = await w.ask(L[k].s); a = r.err ? null : r.audio; if (a) { memo.set(key, a); if (memo.size > 80) memo.delete(memo.keys().next().value); } } res[k].r(a); } });
      let good = 0; for (let k = 0; k < L.length; k++) {
        const a = await res[k]; if (!alive()) return; if (!a) { if (!good && k > 1) break; continue; } good++; if (!a.length) continue;
        o.state('on'); o.on(L[k].n); const b = AC.createBuffer(1, a.length, 24000); b.getChannelData(0).set(a);
        await new Promise(z => { const s = p.src = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.onended = z; s.start(); }); if (!alive()) return;
        await new Promise(z => setTimeout(z, L[k + 1] && L[k + 1].n !== L[k].n ? 420 : 160)); if (!alive()) return;
      }
      if (!good) throw new Error('no speech'); stop();
    } catch (e) { if (alive()) { stop(); close(); o.state('fail'); } }
  }
  /* ---------- other people's voices (folk.js of the block game): one sentence in a given voice, as sound samples ---------- */
  let turn = 0; const ready = () => pct.en >= 100 && !!(pool && pool.l === 'en' && pool.ok);
  async function warm() { if (!can) return false; try { await download('en'); rest(); const P = start('en'); await P.ready; P.ok = true; return true; } catch (e) { return false; } }
  async function voice(text, o) { if (!can || !await warm()) return null; rest(); const w = pool.w[turn++ % pool.w.length], r = await w.ask(enText(text), o); return r.err || !r.audio || !r.audio.length ? null : r.audio; }
  addEventListener('pagehide', () => { stop(); close(); });
  let auto = true; try { auto = localStorage.getItem('kx-coach-voice') !== 'off'; } catch (e) { }
  window.KXTalk = { can, prepare, play, stop, warm, voice, ready, get auto() { return auto; }, set auto(v) { auto = v; try { localStorage.setItem('kx-coach-voice', v ? 'on' : 'off'); } catch (e) { } }, _: { cut, enText } };
})();
