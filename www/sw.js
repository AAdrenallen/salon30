// The name carries a hash of the files: tools/check.js --stamp rewrites it, so each release is one whole, matching set.
const VERSION = '49951de405';
// One origin can host several copies (site and preview): each folder owns only its caches.
const MINE = `salon30|${new URL(self.registration.scope).pathname}|`;
const ASSETS = ['./', './index.html', './content.js', './more.js', './exam.js', './sources.js', './emoji.js', './art.js', './scenes.js','./map.js','./guess.js','./salon.js', './micro.js', './near.js', './career.js', './find.js', './pdf.min.js', './pdf.worker.min.js', './app.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './emoji.webp', './fonts/fredoka.woff2', './fonts/nunito.woff2'];

self.addEventListener('install', event => {
  // skip the browser's HTTP cache, or a release could mix old and new files
  event.waitUntil(caches.open(MINE + VERSION).then(c => c.addAll(ASSETS.map(a => new Request(a, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith(MINE) && k !== MINE + VERSION) || /^salon30-v\d+$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Cache first: opens at once, even offline. New versions arrive through a new service worker.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(MINE + VERSION).then(c => c.match(req, {ignoreSearch: true})).then(hit => hit || fetch(req)));
});
