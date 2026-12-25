// Fill in the blank: easy options + hard write-from-scratch.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK, CATEGORIES } from "../deck.js";
import { buildFillBlankRound, answerFillBlank, nextFillBlank,
  checkFillBlank, fillBlankScore } from "../fillblank.js";

const seeded = (seed = 42) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const GENERAL = CATEGORIES.filter((c) =>
  !["slang", "cussing", "idioms"].includes(c));

test("easy: sentence blank with five unique options incl. the answer", () => {
  const state = buildFillBlankRound(DECK,
    { size: 8, mode: "easy", rng: seeded(7) });
  assert.equal(state.questions.length, 8);
  for (const q of state.questions) {
    assert.match(q.prompt, /_____/);
    assert.ok(!q.prompt.startsWith("_____  ("),
      "no English-cue fallback prompts");
    assert.equal(q.sentence, q.prompt.replace("_____", q.answer));
    assert.equal(q.options.length, 5);
    assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 5);
    assert.ok(q.options.includes(q.answer));
    // Capitalization matches the answer, so case cannot give it away.
    const cap = /^[A-ZÁÉÍÓÚÑ]/.test(q.answer);
    assert.ok(q.options.every((o) => /^[A-ZÁÉÍÓÚÑ]/.test(o) === cap));
  }
  const first = state.questions[0];
  assert.equal(answerFillBlank(state, first.answer).correct, true);
  // Locked: re-answering cannot change the score.
  assert.equal(answerFillBlank(state, "nada").correct, false);
  assert.equal(state.correct, 1);
  nextFillBlank(state);
  const wrong = state.questions[1].options.find((o) =>
    o !== state.questions[1].answer);
  assert.equal(answerFillBlank(state, wrong).correct, false);
  assert.equal(fillBlankScore(state), "1/8 correct · 2 answered");
});

test("hard: write from scratch; accents/article/agreement forgiven", () => {
  assert.equal(checkFillBlank("miércoles", "miercoles"), true);
  assert.equal(checkFillBlank("la almohada", "almohada"), true);
  assert.equal(checkFillBlank("empinado", "empinada"), true);
  assert.equal(checkFillBlank("empinado", "empinados"), true);
  assert.equal(checkFillBlank("seco", "mojado"), false);
  assert.equal(checkFillBlank("seco", ""), false);
  const state = buildFillBlankRound(DECK,
    { category: "weather", size: 6, mode: "hard", rng: seeded(3) });
  assert.equal(state.questions.length, 6);
  assert.ok(state.questions.every((q) => q.category === "weather"));
  assert.equal(answerFillBlank(state, state.questions[0].answer).correct,
    true);
});

test("every general vocab set can field a full 8-question round", () => {
  for (const category of GENERAL) {
    const state = buildFillBlankRound(DECK,
      { category, size: 8, mode: "easy", rng: seeded(11) });
    assert.equal(state.questions.length, 8, category);
    assert.ok(state.questions.every((q) => q.category === category));
    assert.ok(state.questions.every((q) => q.options.length === 5), category);
  }
});

test("UI wiring: easy/hard modes, options + typed answer, SW v60", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /value="fill-easy"/);
  assert.match(html, /value="fill-hard"/);
  assert.match(html, /id="fill-options"/);
  assert.match(html, /id="fill-answer"/);
  assert.match(html, /id="btn-fill-submit"/);
  assert.match(app, /from "\.\/fillblank\.js"/);
  assert.match(app, /buildFillBlankRound/);
  assert.match(app, /answerFillBlank/);
  assert.match(sw, /spanish-app-v60/);
  assert.match(sw, /"fillblank\.js"/);
});

test("easy: double-tap/click on the same option auto-submits", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  // Same 500 ms same-option rule as flashcards (learn.js isDoubleTap).
  assert.match(app,
    /const submit = isDoubleTap\(lastFillTap, button\.dataset\.fillOption, now\);/);
  assert.match(app, /lastFillTap = submit \? null\s+: \{ option: button\.dataset\.fillOption, at: now \};\s+renderFillBlank\(\);\s+if \(submit\) submitFillBlank\(\{ autoAdvance: true \}\);/);
  // Tap tracking resets per round and per question, so a fast tap on the
  // next question's same-text option cannot submit it unseen.
  assert.match(app, /fillBlankChoice = ""; lastFillTap = null;\s+renderFillBlank\(\);/);
  assert.match(app, /nextFillBlank\(fillBlankState\); fillBlankChoice = ""; lastFillTap = null;/);
  assert.match(app, /tap to select, double-tap to submit and move on after a second/);
  assert.match(css,
    /\.fill-options button\{touch-action:manipulation;user-select:none;-webkit-user-select:none;/);
});

test("double-tap result shows ~1s, then next question auto-loads", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  // Only the double-tap fast path opts in; Submit answer / Enter keep
  // the result up until Next is tapped.
  assert.match(app, /function submitFillBlank\(\{ autoAdvance = false \} = \{\}\)/);
  assert.equal((app.match(/submitFillBlank\(\{ autoAdvance: true \}\)/g) || [])
    .length, 1);
  assert.match(app, /\$\("#btn-fill-submit"\)\.addEventListener\("click", submitFillBlank\);/);
  // Result (feedback + correct/wrong option styling) renders first,
  // then a 1000 ms timer advances — like the vocab-card result pause.
  assert.match(app, /if \(autoAdvance\) \{[\s\S]*?fillBlankAdvanceTimer = setTimeout\(\(\) => \{[\s\S]*?advanceFillBlank\(\);[\s\S]*?\}, 1000\);/);
  // Stale-timer guard: same state, still locked, same question index.
  assert.match(app, /fillBlankState === submittedState && fillBlankState\.locked &&\s+fillBlankState\.index === submittedIndex/);
  // Manual Next, Listen, and any new round/mode/category/size change
  // (all routed through newMatchRound) cancel the pending advance.
  assert.match(app, /\$\("#btn-fill-next"\)\.addEventListener\("click", advanceFillBlank\);/);
  assert.match(app, /function advanceFillBlank\(\) \{\s+clearFillBlankAdvance\(\);/);
  assert.match(app, /\$\("#btn-fill-listen"\)\.addEventListener\("click", \(\) => \{\s+clearFillBlankAdvance\(\);/);
  assert.match(app, /function newMatchRound\(\) \{\s+clearFillBlankAdvance\(\);/);
});
