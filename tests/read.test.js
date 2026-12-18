import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IG_AUTHORS, IG_POSTS, analyzePassage, analyzeToken, fold }
  from "../read.js";
import { buildSession } from "../learn.js";
import { DECK } from "../deck.js";
import { GRAMMAR_CARDS } from "../grammar.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const T0 = 1_700_000_000_000;

test("IG samples: 12 posts each, corrected handles, linked not copied", () => {
  assert.equal(IG_POSTS.length, 36);
  for (const a of IG_AUTHORS)
    assert.equal(IG_POSTS.filter((p) => p.author === a.id).length, 12, a.id);
  assert.deepEqual(IG_AUTHORS.map((a) => a.handle),
    ["@octavio.s.o", "@e_suarezvalladolid", "@agusbuscaglia_"]);
  assert.match(IG_AUTHORS[1].note, /Ecuadorian/);
  assert.match(IG_AUTHORS[2].note, /permission/);
  const urls = IG_POSTS.map((p) => p.url);
  assert.equal(new Set(urls).size, 36);
  for (const p of IG_POSTS) {
    assert.match(p.url, /^https:\/\/www\.instagram\.com\/(p|reel)\//);
    assert.ok(p.theme && p.focus && p.vocab.length >= 2, p.url);
    assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("analyzePassage reproduces input exactly, longest phrase wins", () => {
  const text = "Buenas noches. Dormimos en el campamento base, " +
    "¿vale? ¡La cumbre!";
  const segs = analyzePassage(text);
  assert.equal(segs.map((s) => s.text).join(""), text);
  const tokens = segs.filter((s) => s.token).map((s) => s.text);
  assert.ok(tokens.includes("Buenas noches"));
  assert.ok(tokens.includes("el campamento base"));
  assert.ok(!tokens.includes("campamento"), "phrase beats single word");
});

test("drill-down: known verb, deck verb form, noun gender, function word", () => {
  const tengo = analyzeToken("tengo");
  assert.equal(tengo.kind, "verb");
  assert.equal(tengo.verbForms[0].infinitive, "tener");
  assert.equal(tengo.verbForms[0].person, "yo");
  const llega = analyzeToken("llega");
  assert.equal(llega.kind, "verb");
  assert.equal(llega.possibleVerb.infinitive, "llegar");
  assert.match(llega.possibleVerb.personLabel, /él/);
  const cumbre = analyzeToken("cumbre", "la");
  assert.equal(cumbre.kind, "noun");
  assert.equal(cumbre.card.en, "the summit");
  assert.equal(cumbre.genderNumber, "feminine singular");
  assert.equal(analyzeToken("la").article, "feminine singular");
  assert.match(analyzeToken("porque").functionNote, /because/);
  const unknown = analyzeToken("facturadas");
  assert.equal(unknown.kind, "unknown");
  assert.ok(unknown.guess, "ending guess labelled, not certain");
  assert.equal(fold("¿Dónde está el niño?"), "donde esta el niño");
});

test("flashcard category mode: session stays in the chosen category", () => {
  const all = [...DECK, ...GRAMMAR_CARDS];
  for (const category of ["colors", "mountaineering", "cussing", "grammar"]) {
    const session = buildSession(all, {}, T0, 10, { category });
    assert.ok(session.length > 0, category);
    assert.ok(session.every((e) => e.card.category === category), category);
  }
  const mixed = buildSession(all, {}, T0, 10, { category: "" });
  assert.ok(new Set(mixed.map((e) => e.card.category)).size > 1,
    "empty category stays mixed");
});

test("UI wiring: category picker, Read tab OCR + IG, SW v15 precaches read.js", () => {
  const html = read("index.html"), app = read("app.js"), sw = read("sw.js");
  for (const id of ["review-category", "btn-new-session", "view-read",
    "ocr-file", "ocr-preview", "ocr-status", "read-text",
    "btn-read-analyze", "read-output", "read-detail", "ig-author",
    "ig-posts"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /data-view="read"/);
  assert.match(html, /Submit screenshot/);
  assert.match(html, /Instagram alpine samples/);
  assert.match(app, /from "\.\/read\.js"/);
  assert.match(app, /category: reviewCategory/);
  assert.match(app, /TextDetector/);
  assert.match(app, /analyzePassage\(text\)/);
  assert.match(app, /renderIgPosts\(\);/);
  assert.match(sw, /spanish-app-v15/);
  assert.ok(sw.includes('"read.js"'));
});
