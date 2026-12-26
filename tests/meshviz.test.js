import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK } from "../deck.js";
import { buildMesh } from "../mesh.js";
import { wordHeat, heatColor, heatLabel, aggregateHeat, categoryGraph,
  hierarchyGraph, wordGraph, zoomLevelForScale, scaleForLevel, zoomAt,
  fitTransform, hitTest, toScreen, toWorld } from "../meshviz.js";
const DAY = 86400000, NOW = Date.UTC(2026, 11, 26);
const mature = { reps: 6, lapses: 0, ease: 2.6, intervalDays: 30,
  due: NOW + 20 * DAY, lastReviewed: NOW - 10 * DAY, reviews: 8,
  stage: "mature", peakStage: "mature" };

test("heat: uncovered hollow, fresh mature hot, decay cools below zero", () => {
  const un = wordHeat(null, NOW);
  assert.equal(un.covered, false); assert.equal(un.heat, null); assert.equal(un.fill, 0);
  const hot = wordHeat(mature, NOW);
  assert.ok(hot.heat > 0.6, hot.heat); assert.equal(hot.accuracy, 100);
  assert.ok(hot.fill > 0.9); assert.equal(hot.lastTested, mature.lastReviewed);
  const stale = wordHeat({ ...mature, lastReviewed: NOW - 400 * DAY,
    due: NOW - 370 * DAY }, NOW);
  assert.ok(stale.heat < 0, stale.heat); assert.ok(stale.overdueDays > 300);
  const weak = wordHeat({ reps: 0, lapses: 3, ease: 1.4, intervalDays: 0,
    due: NOW, lastReviewed: NOW - DAY, reviews: 4, stage: "young" }, NOW);
  assert.ok(weak.heat < hot.heat); assert.equal(weak.accuracy, 25);
  // monotonic decay with time
  const heats = [0, 30, 90, 200].map((d) =>
    wordHeat({ ...mature, lastReviewed: NOW - d * DAY }, NOW).heat);
  assert.ok(heats.every((h, i) => i === 0 || h <= heats[i - 1]), heats.join());
  assert.match(heatColor(-1), /37,99,235/); assert.match(heatColor(1), /220,38,38/);
  assert.match(heatLabel(null), /not covered/); assert.match(heatLabel(-0.9), /frozen/);
});

test("aggregate + category/hierarchy/word graphs with edges", () => {
  const progress = {};
  DECK.filter((c) => c.category === "food").slice(0, 10)
    .forEach((c) => progress[c.id] = mature);
  const agg = aggregateHeat([mature, null, null], NOW);
  assert.equal(agg.covered, 1); assert.ok(Math.abs(agg.coverage - 1 / 3) < 1e-9);
  const cats = categoryGraph(DECK, progress, NOW);
  assert.ok(cats.nodes.length >= 50);
  assert.ok(cats.edges.some((e) => e.kind === "parent"));
  assert.ok(cats.edges.some((e) => e.kind === "requires"));
  assert.ok(cats.nodes.every((n) => n.fill >= 0 && n.fill <= 1));
  // deterministic layout
  assert.deepEqual(categoryGraph(DECK, progress, NOW).nodes.map((n) => [n.x, n.y]),
    cats.nodes.map((n) => [n.x, n.y]));
  const hier = hierarchyGraph("ceviche", DECK, progress, NOW);
  const labels = hier.nodes.map((n) => n.catId);
  assert.ok(labels.includes("ceviche") && labels.includes("seafood")
    && labels.includes("food"), labels.join());
  const words = wordGraph("food", DECK, progress, buildMesh(DECK), NOW);
  assert.ok(words.nodes.length > 20);
  assert.ok(words.nodes.some((n) => n.covered && n.heat > 0.6));
  assert.ok(words.nodes.some((n) => !n.covered && n.heat === null));
  assert.ok(words.edges.every((e) =>
    words.nodes.some((n) => n.id === e.a) && words.nodes.some((n) => n.id === e.b)));
});

test("semantic zoom, pan/zoom transform, fit, hit test", () => {
  assert.equal(zoomLevelForScale(0.5), "categories");
  assert.equal(zoomLevelForScale(1.2), "hierarchy");
  assert.equal(zoomLevelForScale(3), "words");
  for (const l of ["categories", "hierarchy", "words"])
    assert.equal(zoomLevelForScale(scaleForLevel(l)), l);
  const t = { scale: 1, tx: 10, ty: 20 };
  const w = toWorld(t, 110, 220); assert.deepEqual(toScreen(t, w.x, w.y), { x: 110, y: 220 });
  const z = zoomAt(t, 110, 220, 2); // point under cursor stays put
  assert.deepEqual(toWorld(z, 110, 220), w);
  const nodes = [{ id: "a", x: 0, y: 0, r: 10 }, { id: "b", x: 200, y: 0, r: 10 }];
  const fit = fitTransform(nodes, 600, 440);
  assert.equal(hitTest(nodes, fit, ...Object.values(toScreen(fit, 200, 0))).id, "b");
  assert.equal(hitTest(nodes, fit, 0, 0), null);
});

test("graph UI wiring v86: canvas, levels, detail stats, offline precache", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /id="mesh-mode-graph"/); assert.match(html, /id="graph-canvas"/);
  assert.match(html, /data-graph-level="words"/); assert.match(html, /v86</);
  assert.match(app, /openGraph/); assert.match(app, /maybeSemanticZoom/);
  assert.match(app, /last tested/); assert.match(app, /Drill neighbours/);
  assert.match(app, /pointermove/); assert.match(app, /pinch|_pinchD/);
  assert.match(sw, /spanish-app-v86/); assert.match(sw, /"meshviz\.js"/);
});
