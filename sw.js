/* J&J Learning Space service worker — makes the site installable, fast and usable offline.
 * Pages and files open straight from the saved copy (no waiting on the network), and the saved copy is
 * refreshed in the background for next time. Every release has its own cache name (CACHE below is stamped
 * by mac/release.sh), so a new release starts a clean cache; the Update button also re-downloads everything.
 * Only this site's own files are cached; the database (supabase.co) is never cached. */
const CACHE = 'jj-shell-20270102.202812';
const CORE = [
  './', 'index.html', 'manifest.webmanifest',
  'common/pwa.js', 'common/config.js', 'common/api.js', 'common/nav.js', 'common/celebrate.js', 'common/voice.js', 'common/blocks.js', 'common/kx.css',
  'apps/pinyin/', 'apps/pinyin/pinyin.js', 'apps/pinyin/words.js',
  'apps/rightbrain/', 'apps/rightbrain/app.js', 'apps/rightbrain/movie.js', 'apps/rightbrain/ring.js', 'common/mandala.js', 'common/appver.js', 'apps/rightbrain/style.css',
  'apps/reading/', 'apps/reading/reading.js', 'apps/reading/reading.css', 'apps/reading/lessons/index.js', 'apps/reading/lessons-p1/index.js',
  'apps/cnreading/', 'apps/cnreading/cnreading.js', 'apps/cnreading/pics/shadow-flower.svg', 'apps/cnreading/cnreading.css', 'apps/cnreading/lessons/index.js',
  'apps/jcomp/', 'apps/jcomp/jcomp.js', 'apps/jcomp/jcomp.css', 'apps/jcomp/lessons/index.js',
  'apps/rbteen/', 'apps/rbteen/rbteen.js', 'apps/rbteen/rbteen.css',
  'apps/jg2/', 'apps/jg2/jg2.js', 'apps/jg2/jg2.css', 'apps/jg2/topics/index.js',
  'apps/joshcomp/', 'apps/joshcomp/joshcomp.js', 'apps/joshcomp/joshcomp.css', 'apps/joshcomp/lessons/index.js',
  'common/rest.js', 'common/schoollist.js', 'common/newyear.js', 'common/place.js', 'common/dad.js', 'common/mum.js', 'common/reach.js', 'common/jill.js', 'common/feedback.js', 'common/care.js', 'common/askteacher.js', 'common/stay.js', 'common/wave.js', 'common/xihome.js', 'common/levelup.js', 'common/must.js', 'common/trace.js', 'common/bro.js', 'common/attn.js', 'common/scenes.js', 'common/scenes-sci.js', 'common/book.js', 'common/book.css', 'common/tx.js', 'common/speed.js', 'common/brainart.js', 'common/brainlines.js', 'common/brainplus.js', 'common/homeorder.js', 'common/feast.js', 'common/quiz.js', 'common/coach.js', 'common/coachvoice.js', 'common/coachvoice-worker.js', 'common/brainmusic.js', 'common/bgmusic.js', 'common/blocks.css', 'apps/focus/', 'apps/focus/focus.js', 'apps/focus/focus.css', 'apps/focus/lessons/index.js', 'apps/journal/', 'apps/journal/journal.js', 'apps/journal/journal.css', 'apps/vcall/', 'apps/vcall/vcall.js', 'apps/vcall/vcall.css', 'apps/vcall/stickers.js', 'apps/vcall/chat.js', 'apps/vcall/chat.css',
  'apps/kmgeo/', 'apps/kmgeo/kmgeo.js', 'apps/kmgeo/kmgeo.css', 'apps/kmgeo/lessons/index.js', 'apps/kmgeo/globe.js', 'apps/kmgeo/scenes.js', 'apps/kmgeo/atlas.js', 'apps/kmgeo/atlas/data.js', 'apps/kmgeo/atlas/world110.json',
  'apps/babastory/', 'apps/babastory/babastory.js', 'apps/babastory/babastory.css', 'apps/babastory/stories/index.js',
  'apps/jlibrary/', 'apps/jlibrary/jlibrary.js', 'apps/jlibrary/jlibrary.css', 'apps/jlibrary/books/index.js',
  'apps/horrible/', 'apps/horrible/horrible.js', 'apps/horrible/horrible.css', 'apps/horrible/books/index.js',
  'common/writing.js', 'common/mrjack.js', 'apps/engstar/', 'apps/engstar/engstar.js', 'apps/engstar/engstar.css', 'apps/engstar/bank.js', 'apps/engstar/writing.js', 'apps/engstar/art.js', 'apps/engstar/fixbank.js', 'apps/engstar/fix.js',
  'apps/jwrite/', 'apps/jwrite/jwrite.js', 'apps/jwrite/jwrite.css', 'apps/jwrite/tasks.js',
  'apps/kmexam/', 'apps/kmexam/kmexam.js', 'apps/kmexam/kmexam.css', 'apps/kmexam/papers/index.js',
  'apps/minecraft/', 'apps/minecraft/minecraft.js', 'apps/minecraft/minecraft.css',
  'apps/blockplanet/', 'apps/blockplanet/blockplanet.css', 'apps/blockplanet/data.js', 'apps/blockplanet/beasts.js', 'apps/blockplanet/swift.js', 'apps/blockplanet/addons.js', 'apps/blockplanet/monsters.js', 'apps/blockplanet/folk.js', 'apps/blockplanet/decks.js', 'apps/blockplanet/deal.js', 'apps/blockplanet/tries.js', 'apps/blockplanet/aloud.js', 'apps/blockplanet/cntales.js', 'apps/blockplanet/cnpy.js', 'apps/blockplanet/tex.js', 'apps/blockplanet/world.js', 'apps/blockplanet/render.js', 'apps/blockplanet/sound.js', 'apps/blockplanet/life.js', 'apps/blockplanet/town.js', 'apps/blockplanet/play.js', 'apps/blockplanet/feel.js', 'apps/blockplanet/pal.js', 'apps/blockplanet/diner.js', 'apps/blockplanet/tales.js', 'apps/blockplanet/tales2.js', 'apps/blockplanet/story.js', 'apps/blockplanet/ask.js', 'apps/blockplanet/nap.js', 'apps/blockplanet/dragon.js', 'apps/blockplanet/brave.js', 'apps/blockplanet/church.js', 'apps/blockplanet/saff.js', 'apps/blockplanet/work.js', 'apps/blockplanet/money.js', 'apps/blockplanet/lab.js', 'apps/blockplanet/trail.js', 'apps/blockplanet/think.js', 'apps/blockplanet/friends.js', 'apps/blockplanet/soul.js', 'apps/blockplanet/quest.js', 'apps/blockplanet/bits.js', 'apps/blockplanet/ride3d.js', 'apps/blockplanet/park.js', 'apps/blockplanet/view3d.js', 'apps/blockplanet/sea3d.js', 'apps/blockplanet/scenic.js', 'apps/blockplanet/walk3d.js', 'apps/blockplanet/cities.js', 'apps/blockplanet/abroad.js', 'apps/blockplanet/changi.js', 'apps/blockplanet/plane.js', 'apps/blockplanet/safari.js', 'apps/blockplanet/trip.js', 'apps/blockplanet/homes.js', 'apps/blockplanet/build.js', 'apps/blockplanet/pets.js', 'apps/blockplanet/cat.js', 'apps/blockplanet/drake.js', 'apps/blockplanet/skyhouse.js', 'apps/blockplanet/hotel.js', 'apps/blockplanet/fair.js', 'apps/blockplanet/desk.js', 'apps/blockplanet/pass.js','apps/blockplanet/mentors.js','apps/blockplanet/steven.js', 'apps/blockplanet/hang.js', 'apps/blockplanet/natalk.js', 'apps/blockplanet/tours.js', 'apps/blockplanet/guide.js', 'apps/blockplanet/portal.js', 'apps/blockplanet/gear.js', 'apps/blockplanet/adv.js', 'apps/blockplanet/vault.js', 'apps/blockplanet/tan.js', 'apps/blockplanet/sunday.js', 'apps/blockplanet/cineopen.js', 'apps/blockplanet/cinema.js', 'apps/blockplanet/meet.js', 'apps/blockplanet/chat.js', 'apps/blockplanet/save.js', 'apps/blockplanet/duo.js', 'apps/blockplanet/join.js', 'apps/blockplanet/words.js', 'apps/blockplanet/learn.js', 'apps/blockplanet/block.ttf', 'apps/blockplanet/game.js',
  'icons/doudizhu.svg', 'apps/doudizhu/', 'apps/doudizhu/core.js', 'apps/doudizhu/art.js', 'apps/doudizhu/sound.js', 'apps/doudizhu/doudizhu.js', 'apps/doudizhu/doudizhu.css',
  'icons/social.svg', 'apps/social/', 'apps/social/scenes.js', 'apps/social/faces.js', 'apps/social/social.js', 'apps/social/social.css',
  'icons/patience.svg', 'apps/patience/', 'apps/patience/patience.js', 'apps/patience/flowers.js', 'apps/patience/patience.css',
  'common/school.js', 'common/dock.js', 'common/school.css', 'icons/sls.svg', 'icons/gclass.svg', 'apps/sls/', 'apps/gclass/', 'icons/browser.svg', 'apps/browser/browser.js', 'apps/browser/',
  'icons/huawen.svg', 'apps/huawen/', 'apps/huawen/lessons.js', 'apps/huawen/shapes.js', 'apps/huawen/huawen.js', 'apps/huawen/huawen.css',
  'icons/cnwrite.svg', 'apps/cnwrite/', 'apps/cnwrite/lessons.js', 'apps/cnwrite/words.js', 'apps/cnwrite/shapes.js', 'apps/cnwrite/shape.js', 'apps/cnwrite/ink.js', 'apps/cnwrite/cnwrite.js', 'apps/cnwrite/cnwrite.css',
  'icons/abacus.svg', 'apps/abacus/', 'apps/abacus/core.js', 'apps/abacus/teach.js', 'apps/abacus/abacus.js', 'apps/abacus/abacus.css',
  'icons/cube.svg', 'apps/cube/', 'apps/cube/cube.js', 'apps/cube/cube.css', 'apps/cube/core.js', 'apps/cube/view.js', 'apps/cube/scan.js', 'apps/cube/lessons.js',
  'icons/typing.svg', 'apps/typing/', 'apps/typing/typing.js', 'apps/typing/typing.css', 'apps/typing/levels.js', 'apps/typing/hands.js', 'apps/typing/sound.js',
  'apps/chess/', 'apps/chess/chess.js', 'apps/chess/chess.css', 'apps/chess/board.js', 'apps/chess/cast.js', 'apps/chess/faces.js', 'apps/chess/cast.css', 'apps/chess/sfx.js', 'apps/chess/jill.js', 'apps/chess/xigua.js', 'apps/chess/engine.js', 'apps/chess/worker.js', 'apps/chess/lessons.js', 'apps/chess/puzzles.js',
  'apps/beatleap/', 'apps/beatleap/beatleap.js', 'apps/beatleap/beatleap.css', 'apps/beatleap/sim.js', 'apps/beatleap/levels.js', 'apps/beatleap/master.js', 'apps/beatleap/draw.js', 'apps/beatleap/glow.js',
  'apps/blockdrop/', 'apps/blockdrop/blockdrop.js', 'apps/blockdrop/blockdrop.css',
  'apps/bible/', 'apps/bible/bible.js', 'apps/bible/bible.css', 'apps/bible/chapters/index.js',
  'apps/jbible/', 'apps/jbible/jbible.js', 'apps/jbible/jbible.css', 'apps/jbible/stories/index.js',
  'apps/mathmine/', 'apps/mathmine/mathmine.js', 'apps/mathmine/mathmine.css',
  'icons/joshua-minecraft.svg', 'icons/jacob-ride.svg', 'icons/login-shelf.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('jj-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* A call or a chat message from the family while J&J is closed (function call-push). Each push rings once; while the call lasts it comes again every few seconds. */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* empty */ } if (!d.title) d = { title: 'J&J Learning Space', body: '', url: './', kind: '', id: '' };
  const ring = d.kind === 'ring', chat = d.kind === 'chat';
  e.waitUntil((async () => {
    if ((ring || chat) && /Android|Windows/.test(self.navigator.userAgent) && (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).some(w => w.visibilityState === 'visible')) return;   // the open page rings itself
    await self.registration.showNotification(d.title, { body: d.body, tag: chat ? 'chat-' + d.thread : 'call-' + d.id, renotify: true, requireInteraction: ring, icon: 'icons/icon-192.png', vibrate: ring ? [500, 250, 500, 250, 500, 250, 900] : [200], data: { url: d.url, thread: chat ? d.thread : '' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL((e.notification.data || {}).url || './', self.registration.scope).href;
  const thread = (e.notification.data || {}).thread;
  /** An open page goes to the chat by itself (it may be in a call or a question); no answer in 1.2 s = it is opened from here. */
  const ask = w => new Promise(done => { const c = new MessageChannel(), t = setTimeout(() => done(false), 1200); c.port1.onmessage = () => { clearTimeout(t); done(true); }; w.postMessage({ t: 'open-chat', thread }, [c.port2]); });
  e.waitUntil((async () => {
    for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) { try { await w.focus(); if (thread && await ask(w)) return; const n = await w.navigate(url); if (n) return; } catch (x) { /* a new window then */ } }
    await self.clients.openWindow(url);
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // database, fonts, downloads: straight to the network
  if (url.pathname.endsWith('/version.json')) return;        // always fresh
  if (url.pathname.startsWith('/learning-hub-voice/')) return;   // the coach's voice files: coachvoice.js keeps its own copy
  if (url.pathname.endsWith('.apk')) return;                 // the Android app file: always the newest one
  if (url.pathname.endsWith('.m4a')) return;                 // story audio: the browser streams it (range requests)
  // the parents' page must be the newest one: network first, the saved copy only without a connection (or after 5 seconds)
  if (req.mode === 'navigate' && /\/parent\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE), saved = () => cache.match(req, { ignoreSearch: true });
      const net = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(url.origin + url.pathname, res.clone()); return res; });
      const slow = new Promise(r => setTimeout(r, 5000)).then(saved);
      try { return await Promise.race([net, slow.then(x => x || net)]); } catch (err) { return (await saved()) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // the Update button asks for a real download (cache: 'reload'): skip the saved copy then
    const hit = req.cache === 'reload' || req.cache === 'no-store' ? null : await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    const fresh = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    });
    if (hit) { e.waitUntil(fresh.catch(() => null)); return hit; }   // saved copy now, refresh quietly
    try { return await fresh; } catch (err) {
      const any = await cache.match(req, { ignoreSearch: true });
      if (any) return any;
      if (req.mode === 'navigate') return (await cache.match('./')) || Response.error();
      throw err;
    }
  })());
});
