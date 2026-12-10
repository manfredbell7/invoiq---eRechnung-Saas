// invoiq Service Worker — Network-First für App-Code, Cache-First für statische Dateien.
// Version bei Bedarf erhöhen; alte Caches werden beim Aktivieren gelöscht.
const CACHE = 'invoiq-v4';
const PRECACHE = ['/', '/offline.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

const put = (req, res) => {
  if (res && res.status === 200 && res.type === 'basic') {
    const clone = res.clone();
    caches.open(CACHE).then((c) => c.put(req, clone));
  }
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // API, fremde Origins und Nicht-GET: nie cachen (Rechnungs- und Kundendaten bleiben aus dem Cache)
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/v1/') || url.pathname.startsWith('/api/')) return;

  // Seitenaufrufe: Netzwerk zuerst, offline die zuletzt geladene App oder die Offline-Seite
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => put('/', res))
        .catch(() => caches.match('/').then((c) => c || caches.match('/offline.html')))
    );
    return;
  }

  // JS/CSS: Netzwerk zuerst, damit neue Deploys sofort ankommen
  if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) {
    e.respondWith(fetch(req).then((res) => put(req, res)).catch(() => caches.match(req)));
    return;
  }

  // Bilder, Fonts, Icons: Cache zuerst
  e.respondWith(caches.match(req).then((c) => c || fetch(req).then((res) => put(req, res))));
});
