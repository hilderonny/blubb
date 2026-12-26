// Offline-Cache. Bei jeder neuen Fassung die Versionsnummer erhöhen.
const CACHE = 'blubb-2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/game.js', 'js/art.js', 'js/physics.js', 'js/sound.js', 'js/pwa.js',
  'fonts/grandstander.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('blubb-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request).catch(async err => { if (e.request.mode === 'navigate') return c.match('index.html'); throw err; })));
});
