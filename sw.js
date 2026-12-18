// Offline-first: precache the app shell; network-first at runtime so a
// refresh always gets the latest preview, cache is the offline fallback.
// (Cache-first stranded the altitude app on stale shells, Dec 17 2026.)
const CACHE = "spanish-app-v31";
const ASSETS = ["./", "index.html", "app.js", "srs.js", "deck.js", "store.js", "sync.js", "sync-ui.js",
  "speech.js", "modality.js", "learn.js", "regional.js", "grammar.js",
  "profile.js", "itinerary.js", "dialect.js", "passage.js", "match.js", "opposites.js", "fillblank.js", "read.js", "session-mode.js", "styles.css", "manifest.webmanifest", "icons/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Never intercept extension or cross-origin requests: Cache.put rejects
  // unsupported schemes (chrome-extension) as uncaught rejections.
  if (!/^https?:$/.test(url.protocol) || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request)
      .then((hit) => hit || caches.match("index.html")))
  );
});
