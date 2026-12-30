/* DeepDive offline cache: pre-cache the app shell so the first load can work offline. */
const CACHE = 'deepdive-v72';
const CACHE_PREFIX = 'deepdive-';
const CORE = [
  './',
  './index.html',
  './privacy.html',
  './app-v19.css',
  './app-v19.js',
  './layout-v24.css',
  './layout-v24.js',
  './install-v25.js',
  './locale-paths-es.js',
  './locale-es-complete.js',
  './path-state.js',
  './verse-search.js',
  './verse-search-es.js',
  './search-context.js',
  './topic-web.js',
  './tutorials.js',
  './delight-v44.js',
  './study-tools.js',
  './come-follow-me.js',
  './savior-study-es.js',
  './savior-study.js',
  './spiritual-idiolects.js',
  './daily-drop.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];
/* The 9 MB PDF is cached after the app shell. If its download fails (for
   example on a weak connection), the app still installs, and the next online
   visit tries again. */
const EXTRA = ['./book-of-mormon.pdf'];
/* Cache only the app's own shell files. The origin can be shared with other
   sites (for example GitHub Pages projects), so other paths stay out of it. */
const APP_PATHS = new Set([...CORE, ...EXTRA].map(p => new URL(p, self.location.href).pathname));
function cacheable(url) {
  return url.origin === self.location.origin && APP_PATHS.has(url.pathname);
}
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE).then(() => Promise.all(EXTRA.map(u => c.add(u).catch(() => {})))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const net = fetch(e.request, { cache: 'no-cache' });
  if (cacheable(u) && !e.request.headers.has('range')) {
    e.waitUntil(
      net.then(r => {
        /* Cache only full (200) answers. A partial (206) reply to a PDF range
           request must not replace the full cached PDF. */
        if (!r || !r.ok || !(r.status === 200)) return;
        const copy = r.clone();
        return caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      }).catch(() => {})
    );
  }
  e.respondWith(
    net
      /* Offline: use the exact cached copy, or the pre-cached file without its ?v= query. */
      .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })))
  );
});
