// Match game: index-card strips, Spanish onto English, aided recall.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK, CATEGORIES } from "../deck.js";
import { isMatchable, buildRound, createMatchState, attemptMatch,
  isDone, matchScore } from "../match.js";

// Deterministic rng so rounds are reproducible.
const seeded = (seed = 42) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test("strict vocab only: no phrases, questions, slang/cussing/idioms, or glossed pairs", () => {
  assert.equal(isMatchable({ es: "el refugio", en: "the refuge",
    category: "mountain", country: "general" }), true);
  assert.equal(isMatchable({ es: "¿dónde está…?", en: "where is…?",
    category: "travel", country: "general" }), false);
  assert.equal(isMatchable({ es: "buenas noches",
    en: "good evening / good night", category: "travel",
    country: "general" }), false);
  assert.equal(isMatchable({ es: "boludo", en: "dude",
    category: "slang", country: "AR" }), false);
  assert.equal(isMatchable({ es: "la mierda", en: "shit",
    category: "cussing", country: "AR" }), false);
  assert.equal(isMatchable({ es: "pan comido", en: "a piece of cake",
    category: "idioms", country: "general" }), false);
  assert.equal(isMatchable({ es: "hablar", en: "to speak",
    category: "grammar", country: "general" }), false);
  // Every general category can field a full round of strict vocab.
  for (const c of CATEGORIES.filter((c) => !["slang", "cussing", "idioms"].includes(c))) {
    const round = buildRound(DECK, { category: c, size: 8, rng: seeded() });
    assert.equal(round.pairs.length, 8, c);
    assert.ok(round.pairs.every((p) => p.category === c), c);
  }
});

test("round: unique pairs, English shuffled off its Spanish partner", () => {
  const round = buildRound(DECK, { size: 6, rng: seeded(7) });
  assert.equal(round.pairs.length, 6);
  assert.equal(new Set(round.pairs.map((p) => p.es.toLowerCase())).size, 6);
  assert.equal(new Set(round.pairs.map((p) => p.en.toLowerCase())).size, 6);
  assert.deepEqual(round.english.map((p) => p.id).sort(),
    round.spanish.map((p) => p.id).sort());
  assert.ok(round.english.every((p, i) => p.id !== round.spanish[i].id),
    "no English strip sits opposite its match");
});

test("pairing: correct locks, wrong counts a mistake and stays in play", () => {
  const state = createMatchState(buildRound(DECK, { size: 5, rng: seeded(3) }));
  const [a, b] = state.round.pairs;
  assert.deepEqual(attemptMatch(state, a.id, b.id),
    { correct: false, done: false, already: false });
  assert.equal(state.mistakes, 1);
  assert.equal(state.matched.size, 0);
  assert.equal(attemptMatch(state, a.id, a.id).correct, true);
  // Matched strips are locked: re-pairing them is a no-op, no mistake.
  assert.equal(attemptMatch(state, a.id, b.id).already, true);
  assert.equal(state.mistakes, 1);
  assert.equal(matchScore(state), "1/5 matched · 1 mistake");
  for (const p of state.round.pairs.slice(1)) attemptMatch(state, p.id, p.id);
  assert.equal(isDone(state), true);
  assert.equal(matchScore(state), "5/5 matched · 1 mistake");
});

test("UI wiring: Match tab, drag + tap-tap strips, SW v17 precaches match.js", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /data-view="match"/);
  assert.match(html, /id="view-match"/);
  assert.match(html, /id="match-category"/);
  assert.match(html, /id="btn-match-new"/);
  assert.match(app, /from "\.\/match\.js"/);
  assert.match(app, /"review", "phrases", "match", "games", "browse"/);
  assert.match(app, /pointerdown/); // drag the strip
  assert.match(app, /elementFromPoint/); // drop target
  assert.match(app, /matchState\.selected/); // tap-tap path
  assert.match(css, /\.strip\{/);
  assert.match(css, /touch-action:none/);
  assert.match(sw, /spanish-app-v91/);
  assert.match(sw, /"match\.js"/);
});
