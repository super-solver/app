// Super Solver service worker: keeps the whole app on the iPad so it works offline.
// A new version installs in the background and waits until a grown-up taps "update ready" in settings.
// Written by tools/stamp.py.
const VERSION = '79cce106c2';
const CACHE = 'supersolver-' + VERSION;
const FILES = [
 "art/beagle.jpg",
 "art/cat.jpg",
 "art/chicken.jpg",
 "art/clownfish.jpg",
 "art/corgi.jpg",
 "art/cow.jpg",
 "art/crab.jpg",
 "art/dalmatian.jpg",
 "art/dolphin.jpg",
 "art/duck.jpg",
 "art/face-dogs.jpg",
 "art/face-farm.jpg",
 "art/face-pets.jpg",
 "art/face-sea.jpg",
 "art/golden-retriever.jpg",
 "art/goldfish.jpg",
 "art/hamster.jpg",
 "art/horse.jpg",
 "art/octopus.jpg",
 "art/parrot.jpg",
 "art/pig.jpg",
 "art/poodle.jpg",
 "art/puppy.jpg",
 "art/rabbit.jpg",
 "art/sea-turtle.jpg",
 "art/sheep.jpg",
 "art/turtle.jpg",
 "art/whale.jpg",
 "css/app.css",
 "css/art.css",
 "css/screens.css",
 "data/shapes.json",
 "graykit/fonts/fredoka-latin-500-normal.woff2",
 "graykit/fonts/fredoka-latin-600-normal.woff2",
 "graykit/fonts/fredoka-latin-700-normal.woff2",
 "graykit/fonts/jost-latin-500-normal.woff2",
 "graykit/fonts/jost-latin-600-normal.woff2",
 "graykit/fonts/jost-latin-700-normal.woff2",
 "graykit/fonts/nunito-latin-500-normal.woff2",
 "graykit/fonts/nunito-latin-600-normal.woff2",
 "graykit/fonts/nunito-latin-700-normal.woff2",
 "graykit/fonts/nunito-latin-800-normal.woff2",
 "graykit/graykit-components.css",
 "graykit/graykit.css",
 "icons/icon-152.png",
 "icons/icon-167.png",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512-maskable.png",
 "icons/icon-512.png",
 "index.html",
 "js/Main.js",
 "js/app.js",
 "js/backup.js",
 "js/brand.js",
 "js/busy.js",
 "js/dc.js",
 "js/skins.js",
 "js/theme.js",
 "js/vendor/htm.module.js",
 "js/vendor/preact.module.js",
 "js/version.js",
 "manifest.webmanifest",
 "sounds/cozy.m4a",
 "sounds/magic.m4a",
 "sounds/wow.mp3"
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
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
