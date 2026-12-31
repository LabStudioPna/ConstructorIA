/* ConstructorIA PWA Service Worker v3.0 — Offline-First Site Mode & Zero-Logs Privacy
   Caches static app shell for offline construction-site use; NEVER caches webhooks, AI responses, or auth tokens. */
const CACHE_NAME = 'constructoria-fisco-light-v12';
const STATIC_ASSETS = [
  './',
  './index.html',
  './agente-constructor.html',
  './fisco-style-mobile.css',
  './fisco-style-mobile.js',
  './saas-gate.js',
  './guia-completa.html',
  './terminos.html',
  './constructor-design.css',
  './agente-constructor.css',
  './constructor-app.js',
  './indice-seed.js',
  './cifras-reference.js',
  './bot-widget.js',
  './tracker.js',
  './manifest.json',
  './hero-obra.jpg',
  './favicon.svg',
  './favicon.ico',
  './icon.svg',
  './icon-192.png',
  './icon-192-maskable.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(STATIC_ASSETS.map((u) => cache.add(u).catch(() => {}))).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isDocOrCode =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js');

  if (isDocOrCode) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./agente-constructor.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
