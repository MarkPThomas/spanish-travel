import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { candidatesFromText, ingestInto, emptyLibrary, drillableCards,
  pendingCards, applySyncAck, guessCategory, cardIdFor, inDeck }
  from "../ingest.js";
import { validateBatch, cleanBatch }
  from "../supabase/functions/_shared/ingested-words.js";

const LYRICS = "La gallina busca el maíz y el zorro corre rápidamente. " +
  "El zorro duerme bajo la luna.";

test("candidates: new words only, lemma + definition, deck/function skipped", () => {
  const c = candidatesFromText(LYRICS,
    { type: "lyrics", label: "Test song", category: "animals" }, 1000);
  const lemmas = c.map((x) => x.lemma);
  assert.ok(lemmas.includes("buscar")); // busca -> buscar, not in deck
  assert.ok(lemmas.includes("rápidamente")); // accent kept
  assert.ok(!lemmas.includes("la") && !lemmas.includes("el"));
  const buscar = c.find((x) => x.lemma === "buscar");
  assert.equal(buscar.definition, "to look for");
  assert.equal(buscar.category, "animals"); // source category wins
  assert.equal(buscar.provenance[0].type, "lyrics");
  assert.equal(buscar.provenance[0].label, "Test song");
  assert.equal(buscar.provenance[0].surface, "busca");
});

test("ingest: dedupe merges provenance/seen, queues sync ops", () => {
  let lib = emptyLibrary();
  let r = ingestInto(lib, candidatesFromText(LYRICS,
    { type: "lyrics", label: "S1", category: "animals" }, 1000), 1000);
  lib = r.library;
  assert.ok(r.added.length >= 2);
  assert.equal(lib.queue.length, lib.cards.length);
  const n = lib.cards.length;
  r = ingestInto(lib, candidatesFromText("Busca y busca otra vez.",
    { type: "ocr", label: "Read passage" }, 2000), 2000);
  lib = r.library;
  assert.equal(lib.cards.filter((c) => c.es === "buscar").length, 1);
  assert.ok(lib.cards.length >= n); // otra/vez may be new, buscar deduped
  const buscar = lib.cards.find((c) => c.es === "buscar");
  assert.ok(buscar.seen >= 3);
  assert.deepEqual(buscar.provenance.map((p) => p.type).sort(),
    ["lyrics", "ocr"]);
  assert.equal(lib.queue.filter((op) => op.id === buscar.id).length, 1);
});

test("pending: unknown definition kept, not drilled, later defined", () => {
  const cand = [{ lemma: "xilófono", surface: "xilófono", kind: "noun",
    definition: "", seen: 1, category: "ingested",
    provenance: [{ type: "ocr", label: "", surface: "xilófono", at: 1 }] }];
  let { library } = ingestInto(emptyLibrary(), cand, 1000);
  assert.equal(pendingCards(library).length, 1);
  assert.equal(drillableCards(library).length, 0);
  ({ library } = ingestInto(library,
    [{ ...cand[0], definition: "xylophone", category: "entertainment" }], 2000));
  assert.equal(drillableCards(library).length, 1);
  assert.equal(drillableCards(library)[0].category, "entertainment");
  assert.equal(cardIdFor("xilófono"), "ingested-xilofono");
});

test("category guess + deck check", () => {
  assert.equal(guessCategory({ kind: "verb", lemma: "buscar" }), "grammar");
  assert.equal(guessCategory({ kind: "noun", lemma: "educación" }), "stem");
  assert.equal(guessCategory({ kind: "noun", lemma: "cosa" }, "food"), "food");
  assert.ok(inDeck("hola"));
});

test("sync ack clears queue + stamps, unacked stay queued", () => {
  let { library } = ingestInto(emptyLibrary(),
    candidatesFromText(LYRICS, { type: "lyrics", label: "S" }, 1000), 1000);
  const first = library.queue[0].id;
  library = applySyncAck(library, [first], 5000);
  assert.ok(!library.queue.some((op) => op.id === first));
  assert.equal(library.cards.find((c) => c.id === first).syncedAt, 5000);
  assert.ok(library.queue.length > 0);
});

test("backend batch validation/cleaning", () => {
  assert.match(validateBatch({}), /words/);
  assert.match(validateBatch({ words: [{ id: "x", es: "hola" }] }), /bad word id/);
  const body = { words: [{ id: "ingested-buscar", es: "buscar",
    en: "to look for", kind: "verb", category: "animals", seen: 2,
    provenance: [{ type: "lyrics", label: "S", surface: "busca", at: 1 }] }] };
  assert.equal(validateBatch(body), null);
  const [w] = cleanBatch(body, 9000);
  assert.equal(w.es, "buscar"); assert.equal(w.updated_at, 9000);
  assert.equal(w.provenance[0].surface, "busca");
});

test("UI wiring v84", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /v84</); assert.match(html, /id="ingested-list"/);
  assert.match(html, /id="ingest-optin"/);
  assert.match(app, /ingestText\(text, \{ type: "ocr"/);
  assert.match(app, /type: "lyrics"/);
  assert.match(app, /drillableCards\(ingestLib\)/);
  assert.match(sw, /spanish-app-v84/); assert.match(sw, /"ingest\.js"/);
});
