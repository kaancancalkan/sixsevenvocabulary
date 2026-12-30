const CACHE_NAME = "roblox-67-vocab-v4";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./data/vocab-a1.js",
  "./data/vocab-a2.js",
  "./data/vocab-b1.js",
  "./data/curriculum.js",
  "./js/i18n-sound.js",
  "./js/vocab-data.js",
  "./js/shop-quests.js",
  "./js/game.js",
  "./js/flashcards-library.js",
  "./js/firebase-config.js",
  "./js/firebase-sync.js",
  "./js/app.js"
];

function isCodeOrDocumentRequest(request, url) {
  if (request.mode === "navigate") return true;
  const p = url.pathname;
  return (
    p.endsWith("/") ||
    p.endsWith(".html") ||
    p.endsWith(".js") ||
    p.endsWith(".mjs") ||
    p.endsWith(".css") ||
    p.endsWith(".json") ||
    p.endsWith(".webmanifest")
  );
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.allSettled(
        CORE_ASSETS.map(asset =>
          fetch(new Request(asset, { cache: "no-cache" })).then(resp => {
            if (resp && resp.ok) return cache.put(asset, resp);
          })
        )
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isCodeOrDocumentRequest(request, url)) {
    // Network-first bypassing stale HTTP disk cache, falling back to Cache Storage offline
    event.respondWith(
      fetch(new Request(request, { cache: "no-cache" }))
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(c => c.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (request.mode === "navigate") {
            const fallbackDoc = (await caches.match("./index.html")) || (await caches.match("./"));
            if (fallbackDoc) return fallbackDoc;
          }
          return Response.error();
        })
    );
    return;
  }

  // Static media / icons: network-first with offline cache fallback
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
