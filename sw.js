/* DeepDive offline cache: pre-cache the app shell so the first load can work offline. */
const CACHE = 'deepdive-v38';
const CORE = [
  './',
  './index.html',
  './app-v19.css',
  './app-v19.js',
  './layout-v24.css',
  './layout-v24.js',
  './install-v25.js',
  './locale-paths-es.js',
  './locale-es-complete.js',
  './path-state.js',
  './verse-search.js',
  './search-context.js',
  './topic-web.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return r;
      })
      /* Offline: use the exact cached copy, or the pre-cached file without its ?v= query. */
      .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })))
  );
});
