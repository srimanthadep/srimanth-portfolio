const CACHE = "srimanth-portfolio-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("srimanth-portfolio-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const home = request.mode === "navigate" && url.pathname === "/";
  const asset = url.pathname.startsWith("/assets/");
  if (!home && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (asset) {
      const fromCache = await cache.match(request);
      if (fromCache) return fromCache;
    }
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch {
      return (await cache.match(request)) ?? Response.error();
    }
  })());
});
