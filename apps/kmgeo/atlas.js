'use strict';
/* Atlas — explore the world on the globe: continents → countries → capitals and cities, with photos, a guided flight and a find-it game.
 * Content: atlas/data.js (window.ATLAS, built by content-tools/kmgeo/build.py). No points; it only remembers which countries were opened. */
window.Atlas = (function () {
  const D = window.ATLAS, C = {}; D.countries.forEach(c => { C[c.cc] = c; }); Globe.countries(D.countries);
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (t, c, f) => { const b = mk('button', c, t); b.type = 'button'; b.onclick = f; return b; };
  const flag = cc => String.fromCodePoint(...[...cc.toUpperCase()].map(x => 127397 + x.charCodeAt()));
  const KEY = KX.key('kmgeo-atlas-v1'), S = Object.assign({ seen: [] }, KX.ls.get(KEY, {})), save = () => KX.ls.set(KEY, S);
  const G = window.GEO, capName = c => c.cap.replace(/ \(.*/, '');
  const popText = p => p >= 1000 ? `${(p / 1000).toFixed(1)} billion` : p >= 1 ? `${p >= 10 ? Math.round(p) : p} million` : p >= .01 ? `${Math.round(p * 1000)},000` : 'less than 1,000';
  const CT = {
    as: { name: 'Asia', go: { lon: 92, lat: 32, zoom: 1.35 }, pop: '4.8 billion', high: 'Mount Everest, 8,849 m', river: 'Yangtze', wild: 'giant pandas, tigers, elephants', a: 'an Asian',
      text: 'Asia is the biggest continent, and more than half of all people live here. It has the highest mountains, frozen forests in the north and hot rainforests in the south. Singapore is in Asia.' , draw: { paths: ['yangtze', 'mekong'], peaks: ['himalaya'] } },
    af: { name: 'Africa', go: { lon: 18, lat: 3, zoom: 1.5 }, pop: '1.5 billion', high: 'Kilimanjaro, 5,895 m', river: 'Nile', wild: 'lions, elephants, giraffes, zebras',
      text: 'Africa is the second-biggest continent and has more countries than any other. The Sahara Desert covers the north. Lions, elephants and giraffes live on the grassy plains.', draw: { paths: ['nile', 'congo'], areas: [G.SAHARA] } },
    eu: { name: 'Europe', go: { lon: 16, lat: 53, zoom: 2.5 }, pop: '745 million', high: 'Mount Elbrus, 5,642 m', river: 'Volga', wild: 'wolves, red deer, foxes, hedgehogs',
      text: 'Europe is small, but it has many countries close together. You can take a train and be in another country in a few hours. It is known for castles, old cities and the snowy Alps.', draw: { paths: ['danube'], peaks: ['alps'] } },
    na: { name: 'North America', go: { lon: -95, lat: 42, zoom: 1.35 }, pop: '610 million', high: 'Denali, 6,190 m', river: 'Missouri and Mississippi', wild: 'bald eagles, bison, bears, beavers',
      text: 'North America goes from the icy Arctic to the warm Caribbean islands. It has huge forests, deep canyons and five giant lakes, side by side.', draw: { paths: ['mississippi'], peaks: ['rockies'] } },
    sa: { name: 'South America', go: { lon: -60, lat: -18, zoom: 1.5 }, pop: '440 million', high: 'Aconcagua, 6,961 m', river: 'Amazon', wild: 'toucans, llamas, jaguars, sloths',
      text: 'South America has the biggest rainforest and the longest mountain chain on land. Toucans, jaguars and pink river dolphins live here.', draw: { paths: ['amazon'], peaks: ['andes'] } },
    oc: { name: 'Australia and Oceania', go: { lon: 155, lat: -20, zoom: 1.35 }, pop: '46 million', high: 'Puncak Jaya, 4,884 m', river: 'Murray and Darling', wild: 'kangaroos, koalas, sea turtles',
      text: 'Australia is the biggest land here. Thousands of islands are spread over the Pacific Ocean. All of them together are called Oceania.', draw: {} },
    aq: { name: 'Antarctica', go: { lon: 20, lat: -84, zoom: 1.5 }, pop: 'only visiting scientists', high: 'Mount Vinson, 4,892 m', river: 'none, only ice', wild: 'penguins, seals, whales',
      text: 'Antarctica is the coldest, windiest place on Earth, covered by ice up to 4 kilometres thick. It has no countries and no cities. Scientists stay for a few months to study the ice and the animals.', draw: {} },
  };
  const NC = ct => D.countries.filter(c => c.ct === ct).sort((a, b) => a.name.localeCompare(b.name));
  const speech = b => ({ on: false, stop() { if (this.on) { this.on = false; b.textContent = 'Listen'; try { KXVoice.stop(); } catch (e) { /* ignore */ } } } });

  /* ---------- a canvas with a caption that plays one scene or several ---------- */
  function player(box, list) {
    list = [].concat(list); const cv = mk('canvas', 'gcv'), cap = mk('div', 'gcap'), t = mk('span'), dots = mk('div', 'gdots'); cap.append(t); let i = 0, tm = 0, dead = false;
    const g = new Globe(cv, { scroll: true, lon: (list[0].go.lon || 0) - 50, lat: (list[0].go.lat || 0) * .6, zoom: .95 });
    const show = async (n, user) => {
      clearTimeout(tm); i = n; const s = list[n]; t.textContent = s.say || ''; [...dots.children].forEach((d, k) => d.setAttribute('aria-current', String(k === n)));
      const { go, say, ...draw } = s; const far = g.k < .5 !== !!go.flat; if (far) g.set({}); else g.set(draw); const ok = await g.fly({ flat: false, ...go }); if (dead || !cv.isConnected || i !== n) return; if (far) g.set(draw);
      if (ok && !user && n < list.length - 1) tm = setTimeout(() => { if (cv.isConnected) show(n + 1); }, Math.max(2600, (say || '').split(' ').length * 330 + 900));
    };
    if (list.length > 1) { list.forEach((s, n) => { const d = btn(String(n + 1), 'gdot', () => show(n, true)); d.setAttribute('aria-label', `Picture ${n + 1}: ${s.say}`); dots.append(d); }); }
    dots.append(btn('↻', 'gdot re', () => show(0))); dots.lastChild.setAttribute('aria-label', 'Play again'); cap.append(dots); const w = mk('div', 'gbox'); w.append(cv, cap); box.append(w); show(0);
    return { stop() { dead = true; clearTimeout(tm); g.destroy(); }, g };
  }

  /* ---------- the atlas page ---------- */
  let root, g, panel, crumb, now = {}, game = null, tour = 0, sp = null, sm;
  const small = () => D.countries.filter(c => ['va', 'mc', 'sm', 'li', 'ad', 'mt', 'sg', 'bh', 'mv', 'sc', 'mu', 'km', 'cv', 'st', 'ag', 'bb', 'dm', 'gd', 'kn', 'lc', 'vc', 'ki', 'mh', 'fm', 'nr', 'pw', 'ws', 'to', 'tv'].includes(c.cc));
  function mount(el) {
    if (root) return; root = el; sm = small();
    const map = mk('div', 'amap'), cv = mk('canvas', 'gcv'); cv.setAttribute('aria-label', 'Globe. Drag to turn it, tap a country to open it.'); map.append(cv);
    const tools = mk('div', 'atools'); const fl = btn('Flat map', 'atool', () => { const f = g.k > .5; fl.textContent = f ? 'Globe' : 'Flat map'; g.fly({ flat: f, lon: f ? 0 : 40, lat: f ? 0 : 15, zoom: 1 }); });
    tools.append(btn('+', 'atool sq', () => g.fly({ zoom: Math.min(40, g.zoom * 1.7), ms: 350 })), btn('−', 'atool sq', () => g.fly({ zoom: Math.max(.9, g.zoom / 1.7), ms: 350 })), fl); map.append(tools);
    tools.children[0].setAttribute('aria-label', 'Zoom in'); tools.children[1].setAttribute('aria-label', 'Zoom out');
    crumb = mk('div', 'acrumb'); map.append(crumb); panel = mk('div', 'apanel'); el.append(map, panel);
    g = new Globe(cv, { idleSpin: true, lon: 60, lat: 15, onTap: (f, ll) => tap(f, ll) }); g.fixFlat = () => { fl.textContent = g.k > .5 ? 'Flat map' : 'Globe'; };
    fit(); addEventListener('resize', fit); world();
  }
  function fit() { if (innerWidth < 820) { root.style.height = ''; return; } const top = root.getBoundingClientRect().top + scrollY, gr = document.documentElement.classList.contains('kx-blocks') ? 60 : 16; root.style.height = Math.max(480, innerHeight - top - gr) + 'px'; }
  function crumbs(list) { crumb.innerHTML = ''; list.forEach(([t, f], i) => { if (i) crumb.append(mk('i', '', '›')); const b = btn(t, '', f || null); if (!f) { b.disabled = true; b.setAttribute('aria-current', 'page'); } crumb.append(b); }); }
  function quiet() { tour++; if (sp) sp.stop(); sp = null; }
  function listen(text) { const b = btn('Listen', 'btn ghost small', () => { if (my.on) { my.stop(); return; } my.on = true; b.textContent = 'Stop'; KXVoice.speak(text, { lang: 'en-US', rate: .95, onEnd: () => { my.on = false; b.textContent = 'Listen again'; } }); }); const my = speech(b); sp = my; return b; }
  const fly = v => { const p = g.fly({ flat: false, ...v }); setTimeout(g.fixFlat, 2600); return p; };
  function world() {
    quiet(); game = null; now = {}; crumbs([['World']]); panel.innerHTML = ''; panel.scrollTop = 0;
    g.set({ labels: G.CONT, small: sm }); if (g.k > .5) fly({ zoom: 1, spin: 1 }); else g.fly({ ...{ lon: 0, lat: 0, zoom: 1 } });
    panel.append(mk('h2', '', 'Explore the world'), mk('p', 'alead', 'Turn the globe with your finger. Tap a country to visit it, or start with a continent.'));
    const q = mk('input', 'asearch'); q.type = 'search'; q.placeholder = 'Find a country or a city'; q.setAttribute('aria-label', 'Find a country or a city'); const res = mk('div', 'aresults');
    q.oninput = () => { const t = q.value.trim().toLowerCase(); res.innerHTML = ''; if (t.length < 2) return; D.countries.filter(c => c.name.toLowerCase().includes(t) || c.cap.toLowerCase().includes(t) || (c.cities || []).some(x => x[0].toLowerCase().includes(t))).slice(0, 8).forEach(c => res.append(item(c))); if (!res.children.length) res.append(mk('p', 'muted', 'Not found. Check the spelling.')); };
    panel.append(q, res);
    const cs = mk('div', 'aconts'); Object.keys(CT).forEach(k => { const b = btn('', 'acont', () => continent(k)); const s = mk('i'); s.style.background = Globe.COL[k]; const n = NC(k).length; b.append(s, mk('b', '', CT[k].name), mk('small', '', n ? `${n} countries` : 'no countries')); cs.append(b); }); panel.append(cs);
    panel.append(btn('How does it all fit together?', 'btn awide', explain), btn('Find it on the map', 'btn ghost awide', () => startGame()), mk('p', 'aseen', `You have visited ${S.seen.length} of ${D.countries.length} countries.`));
  }
  function item(c) { const b = btn('', 'acountry' + (S.seen.includes(c.cc) ? ' seen' : ''), () => country(c.cc)); b.append(mk('span', 'fl', flag(c.cc)), mk('span', '', c.name)); return b; }
  function facts(rows) { const d = mk('dl', 'afacts'); rows.forEach(([a, b]) => { const r = mk('div'); r.append(mk('dt', '', a), mk('dd', '', b)); d.append(r); }); return d; }
  function continent(k) {
    quiet(); game = null; now = { ct: k }; const c = CT[k], L = NC(k); crumbs([['World', world], [c.name]]); panel.innerHTML = ''; panel.scrollTop = 0;
    g.set({ tint: [k], names: 1, small: sm.filter(x => x.ct === k), paths: [...(c.draw.paths || []).map(G.river), ...(c.draw.peaks || []).map(G.range)], areas: c.draw.areas, pts: k === 'aq' ? [{ at: [0, -90], t: 'South Pole' }] : [] }); fly(c.go);
    const h = mk('h2', '', c.name); panel.append(h, mk('p', 'atext', c.text)); const row = mk('div', 'arow'); row.append(listen(`${c.name}. ${c.text}`)); if (L.length) row.append(btn('Find these countries', 'btn ghost small', () => startGame(k))); panel.append(row);
    panel.append(facts([['Countries', L.length ? String(L.length) : 'None'], ['People', c.pop], ['Highest mountain', c.high], ['Longest river', c.river], ['Animals', c.wild]]));
    if (k === 'aq') photos('aq'); else { panel.append(mk('h3', '', 'Countries')); const b = mk('div', 'agrid'); L.forEach(x => b.append(item(x))); panel.append(b); }
  }
  function photos(cc) {
    const P = D.photos[cc]; if (!P) return; const T = { place: 'A famous place', city: cc === 'aq' ? 'A science base' : 'A city', people: 'People and life', nature: 'Animals and plants' }; const w = mk('div', 'aphotos');
    P.forEach(p => { const f = mk('figure'), im = new Image(); im.alt = p.cap; im.loading = 'lazy'; im.src = `atlas/photos/${cc}-${p.k}.jpg?v=1`; im.onerror = () => f.remove(); const fc = mk('figcaption'); fc.append(mk('b', '', T[p.k]), mk('span', '', p.cap), mk('small', '', `Photo: ${p.by}, ${p.lic}`)); f.append(im, fc); w.append(f); }); panel.append(w);
  }
  const cityPts = c => [{ at: [c.at[1], c.at[0]], t: capName(c), star: 1, hot: 1 }, ...(c.cities || []).map(x => ({ at: [x[2], x[1]], t: x[0] }))];
  async function country(cc, noFly) {
    quiet(); game = null; const my = tour, c = C[cc]; now = { cc, ct: c.ct }; if (!S.seen.includes(cc)) { S.seen.push(cc); save(); }
    crumbs([['World', world], [CT[c.ct].name, () => continent(c.ct)], [c.name]]); panel.innerHTML = ''; panel.scrollTop = 0; if (innerWidth < 820 && root.getBoundingClientRect().top < -60) root.scrollIntoView({ block: 'start', behavior: 'smooth' });
    const h = mk('h2', 'ahead'); h.append(mk('span', 'fl', flag(cc)), document.createTextNode(c.name)); panel.append(h, mk('p', 'atext', c.note));
    const row = mk('div', 'arow'); row.append(listen(`${c.name}. ${c.note}`), btn('Fly there from space', 'btn ghost small', () => fromSpace(cc))); panel.append(row);
    panel.append(facts([['Capital city', c.cap], ['Continent', CT[c.ct].name], ['People', `about ${popText(c.pop)}`], ['Languages', c.lang]])); photos(cc);
    if (cc === 'ru') g.set({ focus: ['ru'], pts: cityPts(c) }); else g.set({ focus: [cc], pts: cityPts(c), names: 1 });
    if (!noFly) { const v = await Globe.view(cc); if (my === tour) fly(v); }
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function steps(list, title, end) {   // a narrated flight: each step = [caption, what to draw, view]
    quiet(); const my = tour; panel.innerHTML = ''; panel.scrollTop = 0; panel.append(mk('h2', '', title)); const ol = mk('ol', 'asteps'); list.forEach(s => { const li = mk('li'); li.append(mk('b', '', s[0]), mk('span', '', s[1])); ol.append(li); }); panel.append(ol, btn('Skip', 'btn ghost small', end));
    for (let i = 0; i < list.length; i++) {
      [...ol.children].forEach((x, k) => { x.className = k < i ? 'ok' : k === i ? 'on' : ''; }); const s = list[i]; let spoken = false; g.set(s[2]);
      const said = new Promise(r => { KXVoice.speak(s[1], { lang: 'en-US', rate: .95, onEnd: r }); }).then(() => { spoken = true; }); sp = { stop() { try { KXVoice.stop(); } catch (e) { /* ignore */ } } };
      await fly(typeof s[3] === 'function' ? await s[3]() : s[3]); if (my !== tour) return; await Promise.race([said, wait(Math.max(2500, s[1].split(' ').length * 480))]); if (!spoken) await Promise.race([said, wait(1500)]); if (my !== tour) return; await wait(600); if (my !== tour) return;
    }
    end();
  }
  function fromSpace(cc) {
    const c = C[cc], ct = CT[c.ct]; crumbs([['World', world], [ct.name, () => continent(c.ct)], [c.name, () => country(cc)]]);
    steps([['Planet', 'This is our planet, Earth.', { labels: G.CONT }, { ...ct.go, zoom: 1 }], ['Continent', `This continent is ${ct.name}.`, { tint: [c.ct], labels: [] }, ct.go], ['Country', `This country is ${c.name}.`, { focus: [cc], names: 1 }, () => Globe.view(cc)],
      ['Capital city', cc === 'nr' ? 'Nauru has no official capital. Its government is in Yaren.' : c.cap.includes(' and ') && cc === 'za' ? 'South Africa has three capital cities. This is one of them, Pretoria.' : `This is ${capName(c)}, ${cc === 'ps' ? 'where the government works' : cc === 'sg' ? 'a city and a country at the same time' : 'the capital city'}.`, { focus: [cc], pts: cityPts(c), pulse: 1 }, async () => { const v = await Globe.view(cc); return { lon: c.at[1], lat: c.at[0], zoom: Math.min(40, v.zoom * 1.6) }; }]], `From space to ${c.name}`, () => country(cc, true));
  }
  function explain() {
    game = null; crumbs([['World', world], ['How it fits together']]); const jp = C.jp;
    steps([['Planet', 'Earth is our planet. It is a giant ball of land and water.', {}, { lon: 100, lat: 10, zoom: 1 }],
      ['Oceans', 'The blue part is salty water. There are five oceans.', { labels: G.OCEAN }, { lon: -30, lat: 5, zoom: 1 }],
      ['Continents', 'The land is in seven giant pieces, called continents. Now they are all on one flat map.', { labels: G.CONT }, { lon: 0, lat: 0, zoom: 1, flat: true }],
      ['Countries', 'Most continents are shared by many countries. Asia has 48. The white lines between them are borders.', { tint: ['as'], names: 1 }, CT.as.go],
      ['One country', 'This is one country, Japan. It has its own flag, its own leaders and its own laws.', { focus: ['jp'] }, () => Globe.view('jp')],
      ['Cities', 'In a country there are many cities. A city is a big, busy place where a lot of people live and work.', { focus: ['jp'], pts: cityPts(jp).slice(1).map(p => ({ ...p, hot: 1 })), pulse: 1 }, { lon: 138, lat: 38, zoom: 7 }],
      ['Capital city', 'One city is the capital. The leaders of the country work there. In Japan it is Tokyo.', { focus: ['jp'], pts: cityPts(jp), pulse: 1 }, { lon: 139.7, lat: 35.7, zoom: 12 }],
      ['Our home', 'And Singapore? It is a city and a country, on the continent of Asia, on planet Earth.', { focus: ['sg'], pts: cityPts(C.sg), names: 1, pulse: 1 }, { lon: 104, lat: 3, zoom: 7 }]], 'How it all fits together', world);
  }
  /* ---------- find it on the map (no points) ---------- */
  const BIG = 'cn in jp id th vn ph my sg kr mn sa ir pk kz tr af mm au nz pg eg za ke ng dz ly ma et mg cd sd ml ao tz na so td gb fr de it es se no fi pl ua ru gr is pt us ca mx cu br ar pe cl co bo ve py ec'.split(' ');
  function startGame(ct) {
    quiet(); const pool = (ct ? NC(ct).filter(c => ct === 'oc' ? !sm.includes(c) || ['fj'].includes(c.cc) : !sm.includes(c)) : BIG.map(k => C[k])).slice().sort(() => Math.random() - .5).slice(0, 8);
    game = { ct, pool, i: 0, ok: 0, tries: 0, lock: false }; crumbs([['World', world], ...(ct ? [[CT[ct].name, () => continent(ct)]] : []), ['Find it']]); ask();
  }
  function ask() {
    const q = game.pool[game.i], c = game.ct; g.set({ tint: c ? [c] : undefined, small: c ? sm.filter(x => x.ct === c) : [] }); if (game.i === 0 || game.tries) fly(c ? CT[c].go : { zoom: 1 }); game.tries = 0; game.lock = false;
    panel.innerHTML = ''; panel.append(mk('p', 'aq', `Question ${game.i + 1} of ${game.pool.length}`), mk('h2', '', `Where is ${q.name}?`), mk('p', 'alead', 'Tap it on the globe. You can turn the globe and zoom in.')); const m = mk('p', 'amsg'); m.setAttribute('aria-live', 'polite'); panel.append(m); game.m = m;
    const row = mk('div', 'arow'); row.append(btn('Hint', 'btn ghost small', () => { m.textContent = `It is in ${CT[q.ct].name}. ${q.note.split('. ')[0].replace(new RegExp(q.name, 'g'), 'This country')}.`; }), btn('Show me', 'btn ghost small', () => found(false))); panel.append(row);
  }
  async function found(ok) {
    if (game.lock) return; const G0 = game, q = G0.pool[G0.i]; G0.lock = true; if (ok && !G0.tries) G0.ok++; g.set({ focus: [q.cc], pts: [{ at: [q.at[1], q.at[0]], t: capName(q), star: 1, hot: 1 }] }); const v = await Globe.view(q.cc); if (game !== G0) return; fly(v);
    G0.m.textContent = ok ? `Yes! That is ${q.name}. Its capital is ${capName(q)}.` : `Here is ${q.name}. Its capital is ${capName(q)}.`; const last = G0.i === G0.pool.length - 1; G0.tries++;
    const row = panel.querySelector('.arow'); row.innerHTML = ''; row.append(btn(last ? 'See my result' : 'Next', 'btn small', () => { if (last) return over(); G0.i++; ask(); }), btn(`Visit ${q.name}`, 'btn ghost small', () => country(q.cc)));
  }
  function over() { const G0 = game; panel.innerHTML = ''; panel.append(mk('h2', '', `${G0.ok} of ${G0.pool.length} right at the first tap`), mk('p', 'alead', G0.ok === G0.pool.length ? 'You really know your map!' : 'Every try helps you remember the map better.')); const row = mk('div', 'arow'); row.append(btn('Play again', 'btn small', () => startGame(G0.ct)), btn('Back to the world', 'btn ghost small', world)); panel.append(row); g.set({ labels: G.CONT }); fly({ zoom: 1, spin: 1 }); }
  function tap(f, ll) {
    if (game && !game.m) return;
    if (game) { if (game.lock) return; const q = game.pool[game.i]; if (f && f.cc === q.cc) return found(true); game.tries++; game.m.textContent = f ? `That is ${f.name}. Try again!` : 'That is the sea. Try again!'; if (game.tries >= 3) found(false); return; }
    if (f && f.cc) return country(f.cc); if (f && f.ct === 'aq') return continent('aq');
    if (ll) { const [lo, la] = ll; const t = f ? f.name : la > 72 ? 'Arctic Ocean' : la < -60 ? 'Southern Ocean' : (lo > 20 && lo < 118 && la < 28 && !(lo > 99 && la > -9)) ? 'Indian Ocean' : (lo > 118 || lo < -100 || (lo < -68 && la < 8) || (lo > 99 && la > -9)) ? 'Pacific Ocean' : lo > -6 && lo < 36 && la > 30 && la < 46 ? 'Mediterranean Sea' : 'Atlantic Ocean'; g.set({ ...g.s, pts: [...(g.s.pts || []).filter(p => !p.tmp), { at: [lo, la], t, tmp: 1, hot: 1, c: '#fff' }] }); }
  }
  return { mount, fit, player, open: cc => country(cc), world, seen: () => S.seen.length, total: D.countries.length, leave() { quiet(); if (g) g.fly({ ms: 1 }); }, get g() { return g; }, dbg: { country, continent, startGame, explain, tap, get game() { return game; } } };
})();
