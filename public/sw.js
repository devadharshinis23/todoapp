const CACHE = "offline-tasks-v2";

// JOB 1: INSTALL - save every file the app needs
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const html = await (await fetch("/index.html", { cache: "reload" })).text();
      const assets = [
        ...new Set(
          [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
        ),
      ];
      await cache.addAll([
        "/",
        "/index.html",
        "/manifest.json",
        "/icon-192.png",
        "/icon-512.png",
        ...assets,
      ]);
    })()
  );
  self.skipWaiting();
});

// JOB 2: ACTIVATE - delete old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

// JOB 3: FETCH - saved copy first, then network
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => {
          // Only page loads fall back to index.html, never CSS or JS
          if (req.mode === "navigate") return caches.match("/index.html");
          return Response.error();
        });
    })
  );
});
