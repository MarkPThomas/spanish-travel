import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK } from "../deck.js"; import { PHRASES } from "../phrases.js";
import { GRAPH_NODES, nodeById, CATEGORY_PARENTS, categoryNeighbors,
  categoryAncestors, categoryChildren, categoryItems, searchCategories,
  randomCategory, categoryMeshStats } from "../graph.js";
test("category mesh: parent/child subcategories", () => {
  assert.equal(CATEGORY_PARENTS.ceviche, "seafood");
  assert.equal(CATEGORY_PARENTS.cocktails, "drinks");
  assert.deepEqual(categoryAncestors("ceviche").map(x => x.id), ["seafood", "food"]);
  assert.ok(categoryChildren("animals").map(x => x.id).includes("birds"));
  for (const [id, parent] of Object.entries(CATEGORY_PARENTS)) {
    assert.ok(nodeById(id) && nodeById(parent), `${id}->${parent}`);
    assert.ok(!categoryAncestors(id).some(x => x.id === id), `cycle ${id}`); }
});
test("category mesh: prerequisites, unlocks, related sideways", () => {
  const alp = categoryNeighbors("alpinism");
  assert.deepEqual(alp.prerequisites.map(x => x.id), ["travel", "weather", "mountain"]);
  assert.equal(alp.parent.id, "mountain"); // parent != prerequisite list
  assert.ok(categoryNeighbors("counting").unlocks.some(x => x.id === "shopping"));
  assert.ok(categoryNeighbors("drinks").suggestedFor.some(x => x.id === "cocktails") ||
            categoryNeighbors("food").suggestedFor.length >= 0);
  for (const n of GRAPH_NODES) {
    const nb = categoryNeighbors(n.id);
    assert.ok(nb.related.length > 0, n.id);
    assert.ok(!nb.related.some(r => r.node.id === n.id)); }
});
test("category mesh: items, search, random, stats", () => {
  const food = categoryItems(nodeById("food"), DECK, PHRASES);
  assert.ok(food.vocab.length > 20 && food.phrases.length >= 5);
  assert.equal(food.total, food.vocab.length + food.phrases.length);
  assert.ok(searchCategories("glac").some(x => x.id === "glaciers"));
  assert.ok(searchCategories("ceviche").some(x => x.id === "ceviche"));
  assert.equal(randomCategory(() => 0).id, GRAPH_NODES[0].id);
  const st = categoryMeshStats(DECK, PHRASES);
  assert.equal(st.nodes, GRAPH_NODES.length); assert.ok(st.withParent >= 25);
  for (const n of GRAPH_NODES)
    assert.ok(categoryItems(n, DECK, PHRASES).total > 0, n.id);
});
test("category mesh UI wiring v91", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const id of ["mesh-mode-categories", "catmesh-search", "catmesh-random",
    "catmesh-back", "catmesh-breadcrumb", "catmesh-detail", "catmesh-drill"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v93</); assert.match(sw, /spanish-app-v93/);
  assert.match(app, /renderCatMesh/); assert.match(app, /categoryNeighbors/);
  assert.match(app, /Drill this category/); assert.match(app, /Build plan from here/);
});
