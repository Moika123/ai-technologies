const CACHE_PREFIX = "ai-technologies-static-";
const CACHE_NAME = `${CACHE_PREFIX}v0.7.71`;
const STATIC_ASSET = /\.(?:css|js|svg|webp|png|webmanifest|bin|ttf)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("Range") ||
      request.cache === "no-store" || request.mode === "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes("/api/")
    || url.pathname.endsWith("/service-worker.js") || !STATIC_ASSET.test(url.pathname)) return;

  event.respondWith((async () => {
    // Storage is optional. Private browsing or a full disk must not break fetch.
    let cache;
    try { cache = await caches.open(CACHE_NAME); } catch {}
    const versioned = url.searchParams.has("v");
    if (cache && versioned) {
      try {
        const cached = await cache.match(request);
        if (cached) return cached;
      } catch {}
    }
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      if (cache) {
        try {
          const cached = await cache.match(request);
          if (cached) return cached;
        } catch {}
      }
      throw error;
    }
    if (cache && response.status === 200 && response.type === "basic" &&
        !/\bno-store\b/i.test(response.headers.get("Cache-Control") || "")) {
      try { await cache.put(request, response.clone()); } catch {}
    }
    return response;
  })());
});
