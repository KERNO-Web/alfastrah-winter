/* Кэш демо: картинки, шрифты и сборка со второго раза открываются без сети. Версию подставляет сборка, поэтому новая выкладка видна сразу. */
const NAME = 'winter-1798222780904', KEEP = /\/(art|fonts|brand|assets)\//;
const load = async (req) => {
  const cache = await caches.open(NAME), had = await cache.match(req, { ignoreVary: true });
  if (had) return had;
  const res = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
  if (res.ok) cache.put(req, res.clone()).catch(() => {});
  return res;
};
self.addEventListener('install', () => self.skipWaiting());
// общий адрес с витриной: чужие кэши не трогаем
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('winter-') && k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (e.request.method === 'GET' && u.origin === location.origin && KEEP.test(u.pathname)) e.respondWith(load(e.request)); });
// страница свободна: по одной докачиваем картинки соседних экранов
self.addEventListener('message', (e) => { if (Array.isArray(e.data)) e.waitUntil((async () => { for (const url of e.data) try { await load(new Request(url)); } catch { return; } })()); });
