import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PACK_CACHE, RUNTIME_CACHE, CACHE_EXTENTS, formatBytes,
  buildCatalog, normalizePackState, recordInstalled, recordRemoved,
  installedBytes, installPack, removePack, verifyInstalled, cacheUsage,
  storageSummary, packKey } from "../packs.js";
import { DECK, CATEGORIES } from "../deck.js";
import { PHRASES } from "../phrases.js";
import { PLANS } from "../gamify.js";
import { CLOSED_SETS } from "../closed.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// Minimal Cache Storage fake (Map-backed), enough for pack ops.
function fakeCaches() {
  const stores = new Map();
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    const key = (r) => typeof r === "string" ? r : r.url;
    return {
      put: async (r, res) => m.set(key(r), res),
      match: async (r) => m.get(key(r)),
      delete: async (r) => m.delete(key(r)),
      keys: async () => [...m.keys()].map((url) => ({ url })),
    };
  };
  return { open, keys: async () => [...stores.keys()],
    delete: async (n) => stores.delete(n) };
}

test("catalog: capabilities, lessons, categories, word sets with real sizes", () => {
  const categories = CATEGORIES.map((id) => {
    const cards = DECK.filter((c) => c.category === id);
    const phrases = PHRASES.filter((p) => p.category === id);
    return { id, label: id, items: cards.length + phrases.length,
      payload: { cards, phrases } };
  }).filter((c) => c.items > 0);
  const packs = buildCatalog({ categories, plans: PLANS,
    closedSets: CLOSED_SETS, ingested: [{ id: "x" }],
    capabilities: [{ id: "capability-ocr", title: "OCR", bytes: 10 }] });
  const kinds = new Set(packs.map((p) => p.kind));
  assert.deepEqual([...kinds].sort(),
    ["capability", "category", "lesson", "words"]);
  assert.ok(packs.some((p) => p.id === "lesson-ecuador-climbing"));
  assert.ok(packs.some((p) => p.id === "category-food" && p.bytes > 1000));
  assert.ok(packs.some((p) => p.id === "words-ingested" && p.items === 1));
  assert.equal(new Set(packs.map((p) => p.id)).size, packs.length);
});

test("install/remove/verify against Cache Storage; eviction is honest", async () => {
  const caches = fakeCaches();
  const pack = buildCatalog({ categories: [{ id: "food", label: "food",
    items: 2, payload: { cards: [{ es: "el pan" }] } }] })
    .find((p) => p.id === "category-food");
  const bytes = await installPack(pack, { caches,
    fetchFn: async () => { throw new Error("no assets expected"); },
    payloadFor: () => ({ cards: [{ es: "el pan" }] }) });
  assert.ok(bytes > 0);
  let state = recordInstalled(normalizePackState(null), pack, bytes);
  assert.equal(installedBytes(state), bytes);
  state = await verifyInstalled([pack], state, { caches });
  assert.ok(state.installed[pack.id], "verified present");
  // Simulate browser eviction: payload gone -> no longer claimed.
  const cache = await caches.open(PACK_CACHE);
  await cache.delete(packKey(pack));
  state = await verifyInstalled([pack], state, { caches });
  assert.equal(state.installed[pack.id], undefined);
  // Reinstall then remove.
  await installPack(pack, { caches, payloadFor: () => ({}) });
  assert.equal(await removePack(pack, { caches }), 1);
  assert.equal(installedBytes(recordRemoved(state, pack.id)), 0);
});

test("capability asset packs fetch into pack cache; failure installs nothing", async () => {
  const caches = fakeCaches();
  const [pack] = buildCatalog({ capabilities: [{ id: "capability-games",
    title: "Games", assets: ["games.js"], bytes: 5 }] });
  const bytes = await installPack(pack, { caches,
    fetchFn: async () => new Response("12345") });
  assert.equal(bytes, 5);
  await assert.rejects(installPack(pack, { caches,
    fetchFn: async () => new Response("no", { status: 404 }) }),
    /download failed/);
});

test("cache extents + storage summary cover shell/packs/runtime/progress", () => {
  const ids = CACHE_EXTENTS.map((c) => c.id);
  for (const id of ["shell", "packs", "ocr", "runtime", "progress"])
    assert.ok(ids.includes(id), id);
  assert.equal(formatBytes(1536), "1.5 KB");
  assert.match(storageSummary({ usage: 2048, quota: 4096, persisted: true }).text,
    /persistent/);
});

test("UI wiring v85: pack manager, SW pack/runtime caches survive updates", () => {
  const html = read("index.html"), app = read("app.js"), sw = read("sw.js");
  assert.match(html, /id="app-version">v85</);
  assert.match(html, /id="packs-list"/);
  assert.match(html, /id="btn-storage-persist"/);
  assert.match(app, /renderPacks/);
  assert.match(app, /data-pack-install/);
  assert.match(sw, /spanish-app-v85/);
  assert.match(sw, /"packs\.js"/);
  assert.match(sw, /PACK_CACHE/);
  assert.match(sw, /RUNTIME_CACHE/);
  assert.match(sw, /RUNTIME_CAP/);
  // Activate must not delete pack/runtime/OCR caches.
  const activate = sw.slice(sw.indexOf("activate"), sw.indexOf("fetch"));
  assert.match(activate, /k !== PACK_CACHE/);
  assert.match(activate, /k !== RUNTIME_CACHE/);
  assert.match(activate, /k !== OCR_CACHE/);
});
