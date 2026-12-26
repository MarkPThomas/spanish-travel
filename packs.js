// Offline packs (Mark, Dec 26): modular downloads for capabilities,
// lessons, categories and word sets, with explicit storage management.
//
// Division (see ARCHITECTURE.md §Offline / online, PWA / native):
//  - Core shell (HTML/CSS/JS + seed deck) is precached by sw.js and
//    replaced atomically per version. It is small (~1.2 MB) and must
//    never be removable piecemeal — a half-shell is a broken app.
//  - Packs are optional, user-chosen content/capability bundles stored
//    in a persistent Cache Storage bucket that survives app updates.
//    Downloading a pack is an explicit offline guarantee for that
//    slice; removing it frees space and never touches progress.
//  - Runtime cache (sw.js) covers temporary offline: same-origin GET
//    misses, stale-while-revalidate, capped + trimmed.
//  - Online-only: remote AI personas, leaderboard/ingest sync, lyric
//    lookup links. Everything else degrades to embedded/offline.
//
// This module is pure logic + injected platform adapters (caches,
// fetch, storage estimate) so it unit-tests in Node and ports to the
// native shell (expo-file-system / SQLite behind the same port).

export const PACK_CACHE = "spanish-packs-v1";
export const RUNTIME_CACHE = "spanish-runtime-v1";
export const PACKS_KEY = "spanish-packs-v1";
export const PACK_VERSION = 1;

export const PACK_KINDS = ["capability", "lesson", "category", "words"];
export const PACK_KIND_LABELS = {
  capability: "Capabilities", lesson: "Lesson plans",
  category: "Categories", words: "Word sets",
};

// Cache extents: what each bucket is for, how long it lives, and
// whether the user/SW may evict it. Single source for UI + docs.
export const CACHE_EXTENTS = [
  { id: "shell", label: "App shell + seed content", cache: "spanish-app-vNN",
    strategy: "precache, cache-first", lifetime: "until next app version",
    evictable: "replaced atomically on update; never user-removable" },
  { id: "packs", label: "Downloaded offline packs", cache: PACK_CACHE,
    strategy: "explicit download, cache-first", lifetime: "until user removes",
    evictable: "user only, per pack, in the pack manager" },
  { id: "ocr", label: "OCR engine + Spanish data", cache: "spanish-ocr-v1",
    strategy: "runtime-cache on first online use", lifetime: "persistent",
    evictable: "user only (capability pack below)" },
  { id: "runtime", label: "Temporary offline (recent pages/assets)",
    cache: RUNTIME_CACHE, strategy: "stale-while-revalidate, capped",
    lifetime: "trimmed to cap; safe to clear anytime",
    evictable: "SW trims; user can clear in pack manager" },
  { id: "progress", label: "Progress / SRS / profile / ingested words",
    cache: "IndexedDB + localStorage", strategy: "local-first writes",
    lifetime: "until user exports/clears browser data",
    evictable: "never by cache management; export backup first" },
];

export const formatBytes = (n) => {
  if (!Number.isFinite(n) || n < 0) return "—";
  if (n < 1024) return `${Math.round(n)} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
};

export const byteLength = (text) =>
  new TextEncoder().encode(String(text ?? "")).length;

// A pack: {id, kind, title, detail, items, bytes, assets[], payloadKey}
// payloadKey names the generated JSON slice stored for content packs;
// capability packs instead list asset URLs fetched into the pack cache
// (or, for OCR, warmed into its own persistent cache by ocr.js).
export function makePack({ id, kind, title, detail = "", items = 0,
  bytes = 0, assets = [], payloadKey = null, cache = PACK_CACHE }) {
  if (!id || !PACK_KINDS.includes(kind)) throw new Error(`bad pack ${id}/${kind}`);
  return { id, kind, title, detail, items, bytes, assets, payloadKey, cache,
    version: PACK_VERSION };
}

// Catalog from live app data (injected, so no seed imports here):
// categories with their card/phrase slices, lesson plans, word sets,
// and capability bundles. Sizes are measured from the actual JSON
// payload that will be stored, not guessed.
export function buildCatalog({ categories = [], plans = [], closedSets = [],
  ingested = [], capabilities = [] } = {}) {
  const packs = [];
  for (const c of capabilities) packs.push(makePack({ kind: "capability", ...c }));
  for (const plan of plans) {
    const cats = [...new Set(plan.units.flatMap((u) => u.categories || []))];
    packs.push(makePack({ id: `lesson-${plan.id}`, kind: "lesson",
      title: plan.title, items: plan.units.length,
      detail: `${plan.units.length} units · ${cats.join(", ")}`,
      payloadKey: `lesson:${plan.id}`,
      bytes: byteLength(JSON.stringify(plan)) +
        categories.filter((c) => cats.includes(c.id))
          .reduce((s, c) => s + byteLength(JSON.stringify(c.payload)), 0) }));
  }
  for (const c of categories) {
    packs.push(makePack({ id: `category-${c.id}`, kind: "category",
      title: c.label || c.id, items: c.items,
      detail: `${c.items} words/phrases`,
      payloadKey: `category:${c.id}`,
      bytes: byteLength(JSON.stringify(c.payload)) }));
  }
  for (const s of closedSets) {
    packs.push(makePack({ id: `words-closed-${s.id}`, kind: "words",
      title: `${s.title} (closed set)`, items: s.items.length,
      detail: `${s.items.length} items, completable`,
      payloadKey: `closed:${s.id}`,
      bytes: byteLength(JSON.stringify(s)) }));
  }
  packs.push(makePack({ id: "words-ingested", kind: "words",
    title: "My ingested words", items: ingested.length,
    detail: `${ingested.length} words from OCR/lyrics`,
    payloadKey: "ingested",
    bytes: byteLength(JSON.stringify(ingested)) }));
  return packs;
}

export const emptyPackState = () => ({ installed: {} });
export function normalizePackState(raw) {
  const s = raw && typeof raw === "object" ? raw : {};
  return { installed: s.installed && typeof s.installed === "object"
    ? s.installed : {} };
}
export const isInstalled = (state, id) =>
  !!normalizePackState(state).installed[id];
export function recordInstalled(state, pack, bytes, now = Date.now()) {
  const s = normalizePackState(state);
  return { installed: { ...s.installed, [pack.id]:
    { at: now, bytes, version: pack.version } } };
}
export function recordRemoved(state, id) {
  const s = normalizePackState(state);
  const installed = { ...s.installed }; delete installed[id];
  return { installed };
}
export const installedBytes = (state) =>
  Object.values(normalizePackState(state).installed)
    .reduce((sum, r) => sum + (r.bytes || 0), 0);

// Synthetic cache key for a pack payload (same-origin path that the SW
// never precaches; only the pack manager reads/writes it).
export const packKey = (pack) =>
  `packs/${encodeURIComponent(pack.id)}.json`;

// Download a pack: fetch its assets and/or store its generated payload
// into the pack cache. Returns actual bytes stored. Adapters injected
// for tests/native. payloadFor(pack) returns the JSON-able slice.
export async function installPack(pack, { caches, fetchFn, payloadFor } = {}) {
  const cache = await caches.open(pack.cache || PACK_CACHE);
  let bytes = 0;
  for (const url of pack.assets || []) {
    const res = await fetchFn(url);
    if (!res?.ok) throw new Error(`download failed: ${url}`);
    const buf = await res.clone().arrayBuffer();
    bytes += buf.byteLength;
    await cache.put(url, res);
  }
  if (pack.payloadKey) {
    const body = JSON.stringify({ pack: pack.id, version: pack.version,
      downloadedAt: new Date().toISOString(),
      payload: payloadFor ? payloadFor(pack) : null });
    bytes += byteLength(body);
    await cache.put(packKey(pack), new Response(body,
      { headers: { "Content-Type": "application/json" } }));
  }
  if (!pack.assets?.length && !pack.payloadKey)
    throw new Error(`pack ${pack.id} has nothing to download`);
  return bytes;
}

export async function removePack(pack, { caches } = {}) {
  const cache = await caches.open(pack.cache || PACK_CACHE);
  let removed = 0;
  for (const url of pack.assets || [])
    if (await cache.delete(url)) removed++;
  if (pack.payloadKey && await cache.delete(packKey(pack))) removed++;
  return removed;
}

// Verify state against reality: a pack counts installed only if its
// payload/asset is actually in the cache (browser may evict under
// storage pressure — never claim offline coverage we don't have).
export async function verifyInstalled(packs, state, { caches } = {}) {
  const s = normalizePackState(state);
  const out = {};
  for (const pack of packs) {
    if (!s.installed[pack.id]) continue;
    const cache = await caches.open(pack.cache || PACK_CACHE);
    const key = pack.payloadKey ? packKey(pack) : pack.assets?.[0];
    if (key && await cache.match(key)) out[pack.id] = s.installed[pack.id];
  }
  return { installed: out };
}

export async function cacheUsage({ caches } = {}) {
  const rows = [];
  for (const name of await caches.keys()) {
    const cache = await caches.open(name);
    let bytes = 0, entries = 0;
    for (const req of await cache.keys()) {
      entries++;
      const res = await cache.match(req);
      if (res) bytes += (await res.clone().arrayBuffer()).byteLength;
    }
    rows.push({ name, entries, bytes });
  }
  return rows.sort((a, b) => b.bytes - a.bytes);
}

export const storageSummary = ({ usage, quota, persisted } = {}) => ({
  usage: usage ?? null, quota: quota ?? null,
  pct: usage != null && quota ? Math.round((usage / quota) * 100) : null,
  persisted: !!persisted,
  text: usage == null ? "Storage estimate unavailable in this browser."
    : `${formatBytes(usage)} used${quota ? ` of ${formatBytes(quota)}` : ""}` +
      `${persisted ? " · persistent (browser won't evict)" : " · not persistent yet"}`,
});
