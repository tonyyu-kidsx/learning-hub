/* Makes speech on this computer (Kokoro voice). Files come from the saved copy that coachvoice.js downloaded. */
const Q = new URL(self.location.href).searchParams, B = Q.get('base'), F = self.fetch.bind(self), saved = self.caches.open(Q.get('cache'));
// the library's own addresses lead to our files; it does not keep a second copy
Object.defineProperty(self, 'caches', { configurable: true, value: { open: async () => ({ match: async () => undefined, put: async () => {} }) } });
self.fetch = async (u, o) => {
  let s = String(u && u.url || u), m;
  if ((m = s.match(/voices\/([a-z0-9_]+)\.bin/))) s = B + 'voices/' + m[1] + '.bin';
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
  const { id, lang, text } = e.data;
  try {
    if (!K) { K = await import(B + 'kokoro.web.js'); K.env.wasmPaths = B; }
    if (lang === 'zh' && !zh) { for (const f of ['pinyin.js', 'zh.js']) (0, eval)(await (await self.fetch(B + f)).text()); zh = true; }
    if (!T) T = await K.KokoroTTS.from_pretrained(`onnx-community/Kokoro-82M-v1.${lang === 'zh' ? '1-zh' : '0'}-ONNX`, { dtype: 'q8', device: 'wasm' });
    if (!text) return self.postMessage({ id, ready: true });
    let r;
    if (lang === 'zh') { const s = self.zhSigns(text); if (!/[1-5]/.test(s)) return self.postMessage({ id, audio: new Float32Array(0) }); r = await T.generate_from_ids(T.tokenizer(s, { truncation: true }).input_ids, { voice: 'zf_073', speed: .83 }); }
    else r = await T.generate(text, { voice: 'af_heart', speed: .855 });
    let a = r.audio, i = 0, j = a.length - 1; while (i < j && Math.abs(a[i]) < .01) i++; while (j > i && Math.abs(a[j]) < .01) j--;
    a = a.slice(Math.max(0, i - 700), j + 1500); self.postMessage({ id, audio: a }, [a.buffer]);
  } catch (x) { self.postMessage({ id, err: String(x && x.message || x).slice(0, 300) }); }
};
