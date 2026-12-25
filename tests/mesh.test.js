import test from "node:test"; import assert from "node:assert/strict";
import { DECK } from "../deck.js";
import { buildMesh, neighbors, familyOf, searchMesh, meshStats, norm, FAMILIES } from "../mesh.js";
const M = buildMesh(DECK);
test("mesh: families, etymology, walk up/down", () => {
  assert.ok(FAMILIES.length >= 50);
  const mojado = neighbors(M, norm("mojado"));
  assert.ok(mojado.parents.some(p => p.key === "mojar"));
  assert.ok(mojado.node.etymology.includes("mollis"));
  assert.ok(familyOf(M, norm("mojado")).some(n => n.key === norm("húmedo")));
  const trabajar = neighbors(M, "trabajar");
  assert.ok(trabajar.children.some(c => c.key === "trabajador"));
  assert.ok(trabajar.children.some(c => c.key === "trabajo"));
  const viaje = neighbors(M, "viaje");
  assert.ok(viaje.parents.some(p => p.key === "viajar"));
});
test("mesh: morphological derivation over deck + stats/search", () => {
  const st = meshStats(M);
  assert.ok(st.nodes > 1400 && st.connected > 250, JSON.stringify(st));
  assert.ok(searchMesh(M, "mojad").some(n => n.key === "mojado"));
  // every curated member is a node; edges resolve
  for (const [, , members] of FAMILIES) for (const [es] of members)
    assert.ok(M.has(norm(es)), es);
});
