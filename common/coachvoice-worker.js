/* Makes speech on this computer (Kokoro voice). Files come from the saved copy that coachvoice.js downloaded. */
const Q = new URL(self.location.href).searchParams, B = Q.get('base'), F = self.fetch.bind(self), saved = self.caches.open(Q.get('cache'));
// the library's own addresses lead to our files; it does not keep a second copy
Object.defineProperty(self, 'caches', { configurable: true, value: { open: async () => ({ match: async () => undefined, put: async () => {} }) } });
/** A voice file; a new one is kept for the next time. */
const file = async n => { const u = `${B}voices/${n}.bin`, c = await saved, hit = await c.match(u); if (hit) return hit.arrayBuffer(); const r = await F(u); if (!r.ok) throw new Error('voice ' + r.status); await c.put(u, r.clone()).catch(() => {}); return r.arrayBuffer(); };
/** 'mix_am_puck_50_af_nova_50': one new voice out of several. */
const mixed = async n => { const P = n.slice(4).split('_'), L = []; for (let i = 0; i + 2 < P.length; i += 3) L.push([await file(`${P[i]}_${P[i + 1]}`), +P[i + 2] / 100]); const o = new Float32Array(L[0][0].byteLength / 4); L.forEach(([b, w]) => { const f = new Float32Array(b); for (let i = 0; i < o.length; i++) o[i] += f[i] * w; }); return o.buffer; };
self.fetch = async (u, o) => {
  let s = String(u && u.url || u), m;
  if ((m = s.match(/voices\/([a-z0-9_]+)\.bin/))) return new Response(await (m[1].startsWith('mix_') ? mixed(m[1]) : file(m[1])));
  else if ((m = s.match(/Kokoro-82M-v1\.(0|1-zh)-ONNX\/resolve\/main\/(.+)$/))) s = B + (m[1] === '0' ? 'en/' : 'zh/') + m[2];
  if ((m = s.match(/\/(en|zh)\/onnx\/model_quantized\.onnx$/))) {      // joined from its pieces
    const c = await saved, P = []; for (let i = 0; ; i++) { const r = await c.match(`${B}${m[1]}/m${i}`); if (!r) break; P.push(new Uint8Array(await r.arrayBuffer())); }
    const n = P.reduce((a, x) => a + x.length, 0), all = new Uint8Array(n); let k = 0; for (const x of P) { all.set(x, k); k += x.length; }
    return new Response(all, { headers: { 'Content-Length': String(n), 'Content-Type': 'application/octet-stream' } });
  }
  if (s.startsWith(B)) { const hit = await (await saved).match(s); if (hit) return hit; }
  return F(s, o);
};
let K, T, zh;
self.onmessage = async e => {
  const { id, lang, text, v, sp } = e.data;
  try {
    if (!K) { K = await import(B + 'kokoro.web.js'); K.env.wasmPaths = B; }
    if (lang === 'zh' && !zh) { for (const f of ['pinyin.js', 'zh.js']) (0, eval)(await (await self.fetch(B + f)).text()); zh = true; }
    if (!T) T = await K.KokoroTTS.from_pretrained(`onnx-community/Kokoro-82M-v1.${lang === 'zh' ? '1-zh' : '0'}-ONNX`, { dtype: 'q8', device: 'wasm' }), T._validate_voice = n => /^(mix_)?b/.test(n) ? 'b' : 'a';
    if (!text) return self.postMessage({ id, ready: true });
    let r;
    if (lang === 'zh') { const s = self.zhSigns(text); if (!/[1-5]/.test(s)) return self.postMessage({ id, audio: new Float32Array(0) }); r = await T.generate_from_ids(T.tokenizer(s, { truncation: true }).input_ids, { voice: 'zf_073', speed: .83 }); }
    else r = await T.generate(text, { voice: v || 'af_heart', speed: sp || .855 });
    let a = r.audio, i = 0, j = a.length - 1; while (i < j && Math.abs(a[i]) < .01) i++; while (j > i && Math.abs(a[j]) < .01) j--;
    a = a.slice(Math.max(0, i - 700), j + 1500); self.postMessage({ id, audio: a }, [a.buffer]);
  } catch (x) { self.postMessage({ id, err: String(x && x.message || x).slice(0, 300) }); }
};
