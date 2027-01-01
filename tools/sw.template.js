// Super Solver service worker: keeps the whole app on the iPad so it works offline.
// A new version installs in the background and waits until a grown-up taps "update ready" in settings.
// Written by tools/stamp.py.
const VERSION = '__VERSION__';
const CACHE = 'supersolver-' + VERSION;
const FILES = [
__FILES__
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./'].concat(FILES).map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.indexOf('supersolver-') === 0 && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // This version's own files first: a downloaded pack (ss-pack-...) keeps an older copy of its face.jpg, and caches are searched oldest first.
  const o = { ignoreSearch: true };
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, o)).then((hit) => hit || caches.match(req, o)).then((hit) => hit || fetch(req)));
});
