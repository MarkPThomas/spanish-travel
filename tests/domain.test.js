// Domain model v85: LexicalUnit entity, relations, per-user state
// separation, adapters over legacy shapes, repository index.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLexicalUnit, withUnit, createCategory, createRelation,
  inverseRelation, createLearnerUnitState, learnerView, unitFromCard,
  unitFromPhrase, unitFromClosedItem, unitFromItem, buildUnitRepository,
  foldKey, headword, inferPos, categoriesOf } from "../domain.js";
import { DECK } from "../deck.js";
import { PHRASES } from "../phrases.js";
import { CLOSED_ITEMS } from "../closed.js";
import { norm, guessPos } from "../mesh.js";

test("unit entity: identity, defaults, immutability, validation", () => {
  const u = createLexicalUnit({ id: "x-1", es: "la cumbre", en: "summit",
    category: "mountain" });
  assert.equal(u.kind, "word"); assert.equal(u.lemma, "cumbre");
  assert.equal(u.key, "cumbre"); assert.deepEqual(u.categories, ["mountain"]);
  assert.ok(Object.isFrozen(u));
  const v = withUnit(u, { categories: ["mountain", "geography"] });
  assert.deepEqual(u.categories, ["mountain"]);
  assert.deepEqual(v.categories, ["mountain", "geography"]);
  assert.throws(() => createLexicalUnit({ es: "hola" }), /id required/);
  assert.throws(() => createLexicalUnit({ id: "a", es: "hola", kind: "nope" }),
    /unknown kind/);
});

test("adapters: card/phrase/closed/idiom share one shape, ids preserved", () => {
  const card = unitFromCard(DECK.find((c) => c.es === "viajar"));
  assert.equal(card.kind, "word"); assert.equal(card.pos, "verb");
  const phrase = unitFromPhrase(PHRASES[0]);
  assert.equal(phrase.kind, "phrase"); assert.ok(phrase.reply.es);
  assert.ok(phrase.categories.length >= 1); assert.ok(phrase.tenses.length);
  const closed = unitFromClosedItem(CLOSED_ITEMS[0]);
  assert.equal(closed.kind, "closed"); assert.equal(closed.pattern, "closed");
  const idiom = unitFromCard({ id: "i-1", es: "echar una mano",
    en: "to lend a hand", category: "idioms" });
  assert.equal(idiom.kind, "idiom");
  assert.equal(unitFromItem(PHRASES[0]).id, PHRASES[0].id);
  // Whole seed corpus adapts without loss of identity.
  const units = [...DECK.map(unitFromCard), ...PHRASES.map(unitFromPhrase),
    ...CLOSED_ITEMS.map(unitFromClosedItem)];
  assert.equal(new Set(units.map((u) => u.id)).size, units.length);
});

test("per-user state is separate from the shared unit", () => {
  const u = unitFromCard(DECK[0]);
  const progress = { [u.id]: { reviews: 3, lastReviewed: 123 } };
  const view = learnerView(u, progress, "mark");
  assert.equal(view.unit, u); assert.equal(view.seen, true);
  assert.equal(view.lastTestedAt, 123);
  assert.equal("srs" in u, false);
  const st = createLearnerUnitState({ unitId: u.id,
    skills: { reading: { attempts: 2, correct: 1 } } });
  assert.equal(st.skills.reading.attempts, 2);
  assert.equal(st.skills.speaking.attempts, 0);
});

test("relations + repository: neighbours, category index, coverage", () => {
  const wet = createLexicalUnit({ id: "mojar", es: "mojar", en: "to wet",
    category: "weather", pos: "verb" });
  const wetAdj = createLexicalUnit({ id: "mojado", es: "mojado", en: "wet",
    categories: ["weather", "comparative"], pos: "adjective" });
  const repo = buildUnitRepository([wet, wetAdj],
    [{ from: "mojar", to: "mojado", type: "derives" }]);
  assert.equal(repo.size, 2);
  assert.equal(repo.inCategory("weather").length, 2);
  assert.equal(repo.findByKey("Mojar")[0].id, "mojar");
  assert.equal(repo.neighbors("mojar").outgoing[0].unit.id, "mojado");
  assert.equal(repo.neighbors("mojado").incoming[0].relation.type, "derives");
  assert.equal(inverseRelation(repo.relations[0]).type, "derived-from");
  assert.throws(() => createRelation({ from: "a", to: "a", type: "derives" }));
  assert.equal(repo.coverage().byKind.word, 2);
  const cat = createCategory({ id: "alpinism", prerequisites: ["travel"] });
  assert.deepEqual(cat.prerequisites, ["travel"]);
});

test("mesh/practice delegate to domain primitives (no duplicate logic)", () => {
  assert.equal(norm, foldKey); assert.equal(guessPos, inferPos);
  assert.equal(headword("la cumbre"), "cumbre");
  assert.deepEqual(categoriesOf({ category: "food" }), ["food"]);
  const mesh = readFileSync(new URL("../mesh.js", import.meta.url), "utf8");
  assert.match(mesh, /from "\.\/domain\.js"/);
});

test("UI wiring v85: domain precached, version stamp", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /v85</); assert.match(sw, /spanish-app-v85/);
  assert.match(sw, /"domain\.js"/);
});
