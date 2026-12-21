// ═════════════════════════════════════════════════════════════════
// 1CONVITE — PWA SERVICE WORKER v4.0 (Network-First Seguro)
// Habilita instalação nativa PWA (Android Chrome / Desktop) sem
// travar atualizações em cache antigo.
// ═════════════════════════════════════════════════════════════════

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      return cached || new Response('', { status: 503, statusText: 'Offline' });
    })
  );
});
