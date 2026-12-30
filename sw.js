// Offline-first: precache the app shell in a versioned cache and serve
// it cache-first, so load is instant on slow/absent signal. Updates
// arrive via the SW lifecycle: app.js registers with
// updateViaCache:"none", checks on load/focus/visibility, and reloads
// once on controllerchange — a new version precaches (reload) under its
// own cache name, activates, and the page reloads into it. Network-first
// (v41-v55) revalidated ~25 assets / 665KB on every load with no
// timeout, which on plane Wi-Fi stalled blank and looked broken
// (Dec 18 2026).
const CACHE = "spanish-app-v95";
const ASSETS = ["./", "index.html", "app.js", "srs.js", "deck.js", "store.js", "sync.js", "sync-ui.js",
  "speech.js", "modality.js", "learn.js", "regional.js", "grammar.js",
  "profile.js", "itinerary.js", "dialect.js", "passage.js", "match.js", "opposites.js", "fillblank.js", "read.js", "ocr.js", "session-mode.js", "verb-activity.js", "peek.js", "phrases.js", "practice.js", "closed.js", "gamify.js", "graph.js", "mesh.js", "meshviz.js", "songs.js", "personas.js", "cefr.js", "games.js", "home.js", "competitive.js", "gaps.js", "ingest.js", "domain.js", "packs.js", "userdb.js", "styles.css", "manifest.webmanifest", "icons/icon.svg"];
// Screenshot shared into the installed PWA (manifest share_target).
const SHARE_CACHE = "spanish-shared-v1";
// Pending OCR screenshot (ocr.js): preserved across updates so an
// interrupted OCR can resume after the update reload.
const OCR_JOB_CACHE = "spanish-ocr-job-v1";
const SHARE_KEY = "shared-screenshot";
// Tesseract.js OCR engine + Spanish traineddata (ocr.js): runtime-cache
// these pinned CDN assets on first online use so screenshot OCR then
// works offline. No other cross-origin request is intercepted.
// Persistent across app updates: deleting this on activate (it used to
// live in the versioned shell cache) wiped the downloaded OCR engine.
const OCR_CACHE = "spanish-ocr-v1";
const OCR_HOSTS = ["cdn.jsdelivr.net", "tessdata.projectnaptha.com"];
// Downloaded offline packs (packs.js): user-chosen, persistent across
// app updates, removed only per-pack in the pack manager.
const PACK_CACHE = "spanish-packs-v1";
// Temporary-offline runtime cache: same-origin GET misses land here
// stale-while-revalidate, capped so it can never grow unbounded or
// crowd out packs/progress. Safe to clear anytime (pack manager).
const RUNTIME_CACHE = "spanish-runtime-v1";
const RUNTIME_CAP = 60;
async function trimRuntime(cache) {
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - RUNTIME_CAP)))
    await cache.delete(k);
}
const isOcrAsset = (url) => OCR_HOSTS.includes(url.hostname) &&
  /tesseract|traineddata/.test(url.pathname);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys
      .filter((k) => k !== CACHE && k !== SHARE_CACHE && k !== OCR_CACHE && k !== OCR_JOB_CACHE &&
      k !== PACK_CACHE && k !== RUNTIME_CACHE)
      .map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Share target: Instagram/Photos shares a screenshot into the
  // installed PWA as a multipart POST. A page can't read a POST body,
  // so stash the image and 303-redirect to the app, which OCRs it.
  if (e.request.method === "POST" && url.origin === self.location.origin &&
      url.pathname.endsWith("/share-target")) {
    e.respondWith((async () => {
      try {
        const form = await e.request.formData();
        const file = form.get("screenshot");
        if (file && file.size) {
          const cache = await caches.open(SHARE_CACHE);
          await cache.put(SHARE_KEY, new Response(file,
            { headers: { "Content-Type": file.type || "image/png" } }));
        }
      } catch { /* malformed share: just open the app */ }
      return Response.redirect(
        new URL("./?shared=1", self.registration.scope), 303);
    })());
    return;
  }
  if (e.request.method !== "GET") return;
  // Never intercept extension/unsupported schemes (chrome-extension):
  // Cache.put rejects them as uncaught rejections.
  if (!/^https?:$/.test(url.protocol)) return;
  if (url.origin !== self.location.origin) {
    // OCR engine assets only: cache-first (pinned versions), so the
    // first online OCR makes later screenshots work offline.
    if (!isOcrAsset(url)) return;
    e.respondWith(caches.open(OCR_CACHE).then(async (cache) => {
      const hit = await cache.match(e.request.url);
      if (hit) return hit;
      // No-cors script/importScripts loads: let the browser fetch
      // directly online rather than returning an opaque SW response
      // (which can break worker scripts). CORS fetches (language
      // data, page warm-up) are cached here for offline use.
      if (e.request.mode === "no-cors") return fetch(e.request);
      const res = await fetch(e.request);
      if (res.ok) await cache.put(e.request.url, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }
  // Cache-first within this version's precache (ignoreSearch so
  // /?preview=1&v=NN navigations hit the precached index). Downloaded
  // packs are cache-first too. A miss goes stale-while-revalidate via
  // the capped runtime cache (temporary offline), never the shell
  // cache, so runtime entries can't masquerade as precached shell.
  e.respondWith((async () => {
    const shell = await caches.open(CACHE);
    const hit = await shell.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const packs = await caches.open(PACK_CACHE);
    const packHit = await packs.match(e.request, { ignoreSearch: true });
    if (packHit) return packHit;
    const runtime = await caches.open(RUNTIME_CACHE);
    const stale = await runtime.match(e.request);
    const network = fetch(e.request).then(async (res) => {
      if (res.ok) {
        await runtime.put(e.request, res.clone()).catch(() => {});
        await trimRuntime(runtime).catch(() => {});
      }
      return res;
    });
    if (stale) { e.waitUntil(network.catch(() => {})); return stale; }
    return network.catch(() => shell.match("index.html"));
  })());
});
