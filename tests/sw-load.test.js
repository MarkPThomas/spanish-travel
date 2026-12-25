import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// Dec 18 2026: on plane Wi-Fi the app looked broken/blank. Cause was
// the network-first SW revalidating every asset with no timeout.
// Load must be cache-first within the versioned precache; updates
// arrive via SW install + controllerchange reload.
test("SW serves shell cache-first, updates via lifecycle, SW v67", () => {
  const sw = read("sw.js"), app = read("app.js"), html = read("index.html");
  assert.match(sw, /spanish-app-v67/);
  assert.match(html, /id="app-version">v67</);
  // Cache lookup precedes network in the same-origin fetch handler.
  const handler = sw.slice(sw.indexOf("Cache-first within"));
  assert.ok(handler.indexOf("caches.match") < handler.indexOf("fetch(e.request)"));
  assert.match(handler, /ignoreSearch: true/);
  assert.doesNotMatch(sw, /fetch\(e\.request, \{ cache: "no-cache" \}\)/);
  // Update path intact: uncached SW check + reload on takeover.
  assert.match(app, /updateViaCache: "none"/);
  assert.match(app, /controllerchange/);
  // Slow load reads as loading, not broken.
  assert.match(html, /id="card-es" class="es">Loading…</);
});

test("IndexedDB open cannot hang init on a blank card", () => {
  const store = read("store.js");
  assert.match(store, /indexeddb-timeout/);
  assert.match(store, /onblocked/);
});
