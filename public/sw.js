// Retire the previous cache-first worker for returning visitors.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await caches.delete('srimanth-portfolio-v1');
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
