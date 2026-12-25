import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AIDED_RECALL_CHOICES, normalizeSessionMode, normalizeRandomize,
  rollSessionMode, difficultyBreakdown, lexicalDifficulty,
  modeWeight, difficultyRange,
  planNextDifficulty, nextDifficultyLabel, normalizeWordDifficultyTarget,
  difficultyDragPending,
  snapDifficultyPending, DIFFICULTY_DRAG_STEP_PX,
  difficultyText, formatForSessionMode, scoreAttempt, emptyScore,
  applyScore, scoreText, recordModeResult, modeAnalyticsSummary,
  modeLessonAdvice }
  from "../session-mode.js";
import { normalizeSettings } from "../modality.js";
import { DECK } from "../deck.js";
import { selectOptions } from "../learn.js";
import { GRAMMAR_CARDS, grammarOptions } from "../grammar.js";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const html = read("index.html"), app = read("app.js"), css = read("styles.css");
const sw = read("sw.js");

test("session mode toggles normalize; generation cannot choose from a list", () => {
  assert.deepEqual(normalizeSessionMode(null),
    { delivery: "reading", recall: "aided", response: "choose" });
  assert.deepEqual(normalizeSessionMode(
    { delivery: "listening", recall: "generation", response: "choose" }),
    { delivery: "listening", recall: "generation", response: "write" });
  assert.deepEqual(normalizeSessionMode(
    { delivery: "bogus", recall: "generation", response: "speak" }),
    { delivery: "reading", recall: "generation", response: "speak" });
  // Persisted with the rest of settings, so the mode survives reloads.
  assert.deepEqual(normalizeSettings({ sessionMode:
    { delivery: "listening", recall: "aided", response: "speak" } }).sessionMode,
    { delivery: "listening", recall: "aided", response: "speak" });
});

test("aided recall lists always have five choices", () => {
  assert.equal(AIDED_RECALL_CHOICES, 5);
  // Vocab flashcards draw distractors from the full deck in the UI, so a
  // small session/category cannot shrink the list below five.
  for (const card of DECK) {
    const options = selectOptions(card, DECK, undefined);
    assert.equal(options.length, 5, card.id);
    assert.equal(new Set(options).size, 5, card.id);
    assert.ok(options.includes(card.en.split("/")[0].trim()), card.id);
  }
  assert.match(app, /selectOptions\(card, ALL_CARDS, progress\[card\.id\]\)/);
  // Grammar drills too, including commands (only three command persons)
  // and paradigms whose distinct forms repeat.
  for (const card of GRAMMAR_CARDS) {
    const options = grammarOptions(card);
    assert.equal(options.length, 5, card.id);
    assert.equal(new Set(options).size, 5, card.id);
    assert.ok(options.includes(card.es), card.id);
    assert.deepEqual(grammarOptions(card), options, card.id);
  }
});

test("difficulty is intrinsic lexical (1-4), never SRS stage; modes add points", () => {
  const hola = DECK.find((c) => c.es === "hola");
  const idiom = DECK.find((c) => c.es === "meter la pata");
  // Regression (Mark, Dec 18): "hola" showed 4/4. Difficulty was SRS
  // stage plus a dial-target stamp on arrival. It is now intrinsic
  // to the word: hola is 1/4 however mature it is or wherever the
  // dial sits, and a brand-new idiom is 4/4.
  assert.equal(lexicalDifficulty(hola), 1);
  assert.equal(lexicalDifficulty(idiom), 4);
  assert.equal(lexicalDifficulty(DECK.find((c) => c.es === "gracias")), 1);
  assert.ok(lexicalDifficulty(DECK.find((c) => c.es === "la cumbre")) >= 2);
  assert.ok(lexicalDifficulty(
    DECK.find((c) => c.es === "facturar el equipaje")) >= 3);
  const easy = difficultyBreakdown(hola,
    { delivery: "reading", recall: "aided", response: "choose" });
  assert.deepEqual([easy.word, easy.difficulty, easy.modeWeight, easy.points],
    [1, 1, 0, 1]);
  const hard = difficultyBreakdown(idiom,
    { delivery: "listening", recall: "generation", response: "speak" });
  // Harder modes only pay more points; word difficulty is the word's.
  assert.deepEqual([hard.word, hard.difficulty, hard.modeWeight, hard.points],
    [4, 4, 4, 8]);
  assert.equal(difficultyBreakdown(hola,
    { delivery: "listening", recall: "generation", response: "speak" }).difficulty, 1);
  // Whole deck spans the scale (dial targets are reachable).
  const dist = [1, 2, 3, 4].map((n) =>
    DECK.filter((c) => lexicalDifficulty(c) === n).length);
  assert.ok(dist.every((n) => n > 50), `distribution ${dist}`);
  assert.equal(difficultyText(hard),
    "Word difficulty 4/4 · 8 pts (mode weight +4: Listening +1 · " +
    "Generation +1 · Speak +2)");
  assert.equal(modeWeight(
    { delivery: "listening", recall: "generation", response: "speak" }), 4);
});

test("dice randomize all three modes per card; off never auto-switches", () => {
  const base = { delivery: "reading", recall: "aided", response: "choose" };
  assert.deepEqual(normalizeRandomize(null),
    { delivery: false, recall: false, response: false });
  assert.deepEqual(normalizeSettings({ randomize: { recall: true } }).randomize,
    { delivery: false, recall: true, response: false });
  // Legacy listening/speaking dice migrate onto delivery/response;
  // explicit new keys win over the legacy ones.
  assert.deepEqual(normalizeRandomize({ listening: true, speaking: true }),
    { delivery: true, recall: false, response: true });
  assert.deepEqual(normalizeRandomize(
    { listening: true, delivery: false, speaking: true, response: false }),
    { delivery: false, recall: false, response: false });
  // Dice off: manual mode exactly, whatever the rng says.
  assert.deepEqual(rollSessionMode(base, null, () => 0), base);
  assert.deepEqual(rollSessionMode(
    { delivery: "listening", recall: "generation", response: "speak" },
    { delivery: false, recall: false, response: false }, () => 0.99),
    { delivery: "listening", recall: "generation", response: "speak" });
  // Delivery dice: coin flip reading/listening, other modes untouched.
  assert.deepEqual(rollSessionMode(base, { delivery: true }, () => 0.1),
    { delivery: "listening", recall: "aided", response: "choose" });
  assert.equal(rollSessionMode(base, { delivery: true }, () => 0.9).delivery,
    "reading");
  // Recall dice: coin flip aided/generation. Rolling generation with
  // a manual Choose response lands on Write (no list in generation).
  assert.deepEqual(rollSessionMode(base, { recall: true }, () => 0.1),
    { delivery: "reading", recall: "generation", response: "write" });
  assert.deepEqual(rollSessionMode(base, { recall: true }, () => 0.9), base);
  // Response dice: even pick among valid responses — choose/write/
  // speak aided, write/speak only in generation.
  for (const [roll, expected] of [[0, "choose"], [0.34, "write"],
      [0.67, "speak"], [0.99, "speak"]])
    assert.equal(rollSessionMode(base, { response: true },
      () => roll).response, expected);
  const generation = { delivery: "reading", recall: "generation",
    response: "write" };
  assert.equal(rollSessionMode(generation, { response: true },
    () => 0).response, "write");
  assert.equal(rollSessionMode(generation, { response: true },
    () => 0.99).response, "speak");
  // All three dice together roll independently in row order; a
  // generation roll constrains the response roll to write/speak.
  const rolls = [0.1, 0.1, 0.99];
  assert.deepEqual(rollSessionMode(base,
    { delivery: true, recall: true, response: true },
    () => rolls.shift()),
    { delivery: "listening", recall: "generation", response: "speak" });
  // UI: one dice per mode row, after the right-aligned category
  // name and before the mode buttons, persisted, rolled once per
  // card in nextCard; a manual
  // click never overrides a rolled dimension on the live card, and
  // dial advance never sets the mode.
  for (const dim of ["delivery", "recall", "response"]) {
    const dice = html.indexOf(`data-randomize="${dim}"`);
    const label = html.indexOf(`<span>${dim[0].toUpperCase()}${dim.slice(1)}</span>`);
    const firstMode = html.indexOf(`data-session-mode="${dim}"`);
    assert.ok(label > -1 && label < dice && dice < firstMode, dim);
  }
  assert.equal((html.match(/data-randomize=/g) || []).length, 3); // review dice; phrases has its own
  assert.doesNotMatch(html, /data-randomize="(listening|speaking)"/);
  assert.match(app, /rollSessionMode\(settings\.sessionMode,/);
  assert.match(app, /if \(!randomize\[btn\.dataset\.sessionMode\]\)/);
  assert.doesNotMatch(app, /updateSettings\(\{ sessionMode: plan\.mode \}\)/);
  assert.doesNotMatch(app, /difficultyBoost/);
});

test("mode analytics tally use/accuracy for profile + lessons", () => {
  let a = recordModeResult(null,
    { delivery: "reading", recall: "aided", response: "choose" },
    { score: 1, outcome: "correct" }, 1, 1000);
  a = recordModeResult(a,
    { delivery: "listening", recall: "generation", response: "speak" },
    { score: 0, outcome: "missed" }, 8, 2000);
  a = recordModeResult(a,
    { delivery: "listening", recall: "generation", response: "speak" },
    { score: 0.5, outcome: "partial" }, 8, 3000);
  assert.equal(a.total, 3);
  assert.equal(a.combo["listening/generation/speak"].attempts, 2);
  const rows = modeAnalyticsSummary(a);
  const listening = rows.find((r) => r.value === "listening");
  assert.deepEqual([listening.attempts, listening.accuracy,
    listening.earned, listening.possible], [2, 25, 4, 16]);
  assert.ok(rows.some((r) => r.value === "write" && r.attempts === 0));
  assert.match(modeLessonAdvice(a), /Not tried yet:.*Write/);
  assert.match(modeLessonAdvice(null), /No mode analytics yet/);
  // Wired: recorded on answer, shown in Profile, fed to lessons.
  assert.match(app, /recordModeResult\(\s+profile\.modeAnalytics, mode, result, points\)/);
  assert.match(html, /id="mode-analytics"/);
  assert.match(app, /modeAnalyticsSummary\(profile\.modeAnalytics\)/);
  assert.match(app, /Mode plan: \$\{modeLessonAdvice\(profile\.modeAnalytics\)\}/);
});

test("mode maps to a drill format for profile/SRS weighting", () => {
  assert.equal(formatForSessionMode(
    { delivery: "reading", recall: "aided", response: "choose" }), "select");
  assert.equal(formatForSessionMode(
    { delivery: "listening", recall: "aided", response: "write" }), "hear-mean");
  assert.equal(formatForSessionMode(
    { delivery: "reading", recall: "generation", response: "write" }), "en-es");
  assert.equal(formatForSessionMode(
    { delivery: "listening", recall: "generation", response: "speak" }),
    "hear-en-speak");
});

test("dynamic scoring: exact, partial writing/speaking, missed, hints", () => {
  const choose = scoreAttempt({ targets: ["water"], attempt: "water",
    response: "choose", recall: "aided" });
  assert.deepEqual([choose.score, choose.outcome, choose.grade], [1, "correct", "good"]);
  assert.equal(scoreAttempt({ targets: ["water"], attempt: "fire",
    response: "choose", recall: "aided" }).grade, "again");
  // Writing from scratch: near spelling earns partial credit, not full.
  const near = scoreAttempt({ targets: ["la cumbre"], attempt: "la cumbre".replace("cumbre", "cumbri"),
    response: "write", recall: "generation" });
  assert.equal(near.outcome, "partial");
  assert.ok(near.score >= 0.45 && near.score < 0.95);
  assert.ok(["hard", "good"].includes(near.grade));
  // Speaking: mostly-right transcript is partial; exact is easy-grade.
  const spoken = scoreAttempt({ targets: ["el refugio"], attempt: "el refugio",
    response: "speak", recall: "generation" });
  assert.deepEqual([spoken.score, spoken.grade], [1, "easy"]);
  const accent = scoreAttempt({ targets: ["hablá"], attempt: "habla",
    response: "write", recall: "generation", accentOnly: true });
  assert.deepEqual([accent.score, accent.outcome], [0.75, "partial"]);
  assert.equal(scoreAttempt({ targets: ["water"], attempt: "",
    response: "write", recall: "aided" }).attempted, false);
  assert.equal(scoreAttempt({ targets: ["water"], attempt: "water",
    response: "write", recall: "aided", hints: 1 }).score, 0.9);
  assert.equal(scoreAttempt({ targets: ["water"], attempt: "banana",
    response: "write", recall: "aided" }).score, 0);
});

test("score counter accumulates points, outcomes, and streak", () => {
  let c = emptyScore();
  c = applyScore(c, 1, 4);
  c = applyScore(c, 0.75, 6);
  c = applyScore(c, 0, 8);
  assert.deepEqual(c, { earned: 8.5, possible: 18, correct: 1,
    partial: 1, missed: 1, streak: 0 });
  c = applyScore(c, 1, 2);
  c = applyScore(c, 1, 2);
  assert.equal(scoreText(c), "Score 12.5/22 · 3✓ 1◐ 1✗ · streak 2");
});

test("UI wiring: compact toggles beneath card, score beside difficulty, SW v67", () => {
  for (const [group, values] of [["delivery", ["reading", "listening"]],
      ["recall", ["aided", "generation"]],
      ["response", ["choose", "write", "speak"]]])
    for (const v of values)
      assert.match(html, new RegExp(
        `data-session-mode="${group}" data-value="${v}"`));
  assert.ok(html.indexOf('</article>') < html.indexOf('class="session-modes"'));
  assert.ok(html.indexOf('id="difficulty-dial"') <
    html.indexOf('id="session-score"'));
  assert.ok(html.indexOf('id="session-score"') <
    html.indexOf('id="challenge"'));
  assert.match(css, /\.session-modes\{display:grid/);
  // Rows are right-aligned category name, then dice in one fixed
  // column (vertical axis), then the mode buttons.
  assert.match(css,
    /\.mode-group\{display:grid;grid-template-columns:4\.4em 2\.5rem max-content/);
  assert.match(css, /\.mode-group \.dice-toggle\{width:2\.5rem/);
  assert.match(css, /\.mode-group>span\{text-align:right/);
  assert.match(css, /\.mode-options\{display:flex/);
  assert.match(css, /\.mode-group button\[aria-pressed="true"\]/);
  // Exactly one of options / typed entry / mic is ever shown.
  assert.match(app, /optsEl\.hidden = mode\.response !== "choose";/);
  assert.match(app, /\$\("#attempt-wrap"\)\.hidden = mode\.response !== "write";/);
  assert.match(app, /\$\("#btn-mic"\)\.hidden = mode\.response !== "speak";/);
  assert.match(html, /id="attempt-wrap" hidden/);
  assert.match(html, /id="btn-mic" hidden/);
  // Generation disables Choose; toggling re-renders the live challenge.
  assert.match(app, /btn\.disabled = btn\.dataset\.sessionMode === "response" &&/);
  assert.match(app, /if \(current && !currentResult\) \{/);
  // Spoken answers submit when heard; exact list answers auto-advance.
  assert.match(app, /spokenAttempt = await listenOnce\(/);
  assert.match(app, /autoAdvanceTimer = setTimeout\(advanceAfterResult, 1100\);/);
  assert.doesNotMatch(html, /data-grade|How did you do/);
  assert.match(sw, /spanish-app-v67/);
  assert.match(sw, /"session-mode\.js"/);
});

test("next-word difficulty: dial picks word only, never the mode", () => {
  // Drag math: left-to-right harder word, right-to-left easier,
  // fractional while pressing, clamped, snaps whole on release.
  assert.equal(difficultyDragPending(1, DIFFICULTY_DRAG_STEP_PX, 1, 4), 2);
  assert.equal(difficultyDragPending(3, -DIFFICULTY_DRAG_STEP_PX, 1, 4), 2);
  assert.equal(difficultyDragPending(1, DIFFICULTY_DRAG_STEP_PX / 2, 1, 4), 1.5);
  assert.equal(difficultyDragPending(1, 9999, 1, 4), 4);
  assert.equal(difficultyDragPending(4, -9999, 1, 4), 1);
  // Full word range 1->4 in one 63px swipe.
  assert.ok(DIFFICULTY_DRAG_STEP_PX * 3 <= 64);
  assert.equal(difficultyDragPending(1, 63, 1, 4), 4);
  assert.equal(difficultyDragPending(4, -63, 1, 4), 1);
  // Queue ranked by intrinsic difficulty; SRS stage is ignored, so a
  // mature hola never satisfies target 4 and a new idiom does.
  const byEs = (es) => DECK.find((c) => c.es === es);
  const queue = [
    { stage: "mature", card: byEs("hola") },
    { stage: "new", card: byEs("la cumbre") },
    { stage: "new", card: byEs("aclimatarse") },
    { stage: "new", card: byEs("meter la pata") }];
  assert.deepEqual(difficultyRange(queue), { min: 1, max: 4 });
  for (let target = 1; target <= 4; target++) {
    const plan = planNextDifficulty(queue, target);
    assert.equal(plan.total, target, `target ${target}`);
    assert.equal(plan.index, target - 1);
    assert.equal(plan.mode, undefined); // mode never planned by dial
  }
  assert.equal(planNextDifficulty(
    [{ stage: "mature", card: byEs("hola") }], 4).total, 1);
  // Regression (Mark, Dec 18): dragging harder moved the blue needle
  // but the value stayed at 1, because the label showed the closest
  // queued word instead of the dragged target.
  const allNew = [{ stage: "new", card: byEs("hola") },
    { stage: "new", card: byEs("el campamento base") },
    { stage: "new", card: byEs("gracias") }];
  const hardPlan = planNextDifficulty(allNew, 4);
  assert.equal(hardPlan.target, 4);
  assert.equal(hardPlan.exact, hardPlan.total === 4);
  assert.equal(hardPlan.index, 1); // lexically hardest word forward
  assert.equal(nextDifficultyLabel(1, 4, hardPlan),
    "Word 1/4 · Next target 4/4");
  assert.equal(nextDifficultyLabel(1, 2.6, hardPlan),
    "Word 1/4 · Next target 3/4");
  assert.equal(nextDifficultyLabel(1, null, hardPlan),
    `Word 1/4 · Next ${hardPlan.total}/4`);
  // Target persists across cards/sessions, but never stamps the
  // arriving word: hola stays 1/4 with the dial at 4.
  assert.equal(normalizeWordDifficultyTarget(4), 4);
  assert.equal(normalizeWordDifficultyTarget(9), null);
  assert.equal(normalizeWordDifficultyTarget(null), null);
  assert.equal(normalizeSettings({ wordDifficultyTarget: 3 })
    .wordDifficultyTarget, 3);
  assert.equal(difficultyBreakdown(byEs("hola"),
    { delivery: "reading", recall: "aided", response: "choose" }).word, 1);
  assert.doesNotMatch(app, /targetDifficulty/);
  assert.doesNotMatch(app, /pendingNextDifficulty = null;/); // never cleared
  assert.match(app, /wordDifficultyTarget: pendingNextDifficulty/);
  // Regression (Mark, Dec 18): chose 4, next word went to 2, next reset
  // to 1. Target now also persists synchronously in localStorage and
  // is restored at module init / on advance, so an SW-update reload
  // or an unlanded async settings save cannot reset it; and the
  // pull-in search widens to the whole deck so a real 4 arrives.
  assert.match(app, /spanish-word-difficulty-target/);
  assert.match(app, /let pendingNextDifficulty = storedDifficultyTarget\(\);/);
  assert.match(app, /localStorage\.setItem\(DIFFICULTY_TARGET_KEY/);
  assert.match(app, /pendingNextDifficulty = storedDifficultyTarget\(\) \?\?/);
  assert.match(app, /ALL_CARDS\.filter\(\(c\) => !inSession\.has\(c\.id\)\)/);
  assert.equal(nextDifficultyLabel(2, 4, { total: 1 }),
    "Word 2/4 · Next target 4/4"); // next never resets to 1
  assert.match(app, /difficultyBreakdown\(current\.card, mode\)/);
  assert.match(app, /nextDifficultyLabel\(currentTotal, pendingNextDifficulty, plan\)/);
  assert.match(app, /closest queued word \$\{nextTotal\}\/4/);
  assert.match(app, /externalDifficultyCandidate\(target, plan\)/);
  assert.match(app, /session\.unshift\(externalDifficultyEntry\(external\)\)/);
  assert.equal(snapDifficultyPending(1.6), 2);
  // Dual needles: black current word + blue next word, dragged.
  assert.match(html, /id="difficulty-label">Word 1\/4 · Next 1\/4</);
  assert.match(html, /id="difficulty-needle"[^>]*y2="15"/);
  assert.match(html, /id="future-difficulty-needle"[^>]*y2="25"/);
  assert.match(html, /Drag the word-difficulty/);
  assert.match(html, /id="difficulty-dial"[^>]*role="slider"/);
  assert.doesNotMatch(html, /btn-next-(easier|same|harder)/);
  assert.match(app, /addEventListener\("pointerdown"/);
  assert.match(app, /difficultyDragPending\(/);
  assert.match(app, /e\.clientX - difficultyDrag\.startX/);
  assert.match(app, /addEventListener\("pointerup", endDrag\)/);
  assert.match(app, /pendingNextDifficulty = snapDifficultyPending\(pendingNextDifficulty\);/);
  assert.doesNotMatch(app, /pointermove"[\s\S]{0,400}renderCard\(\)/);
  assert.match(app, /planNextDifficulty\(session, target\)/);
  assert.match(app, /session\.unshift\(session\.splice\(plan\.index, 1\)\[0\]\)/);
  assert.match(app, /difficultyRange\(nextEntries\(\)\)/);
  assert.match(css, /#difficulty-needle\{stroke:#000/);
  assert.match(css, /#future-difficulty-needle\{stroke:#2563eb/);
  assert.match(css, /\.difficulty-dial\{[^}]*touch-action:none/);
  assert.match(css, /#future-difficulty-needle\{[^}]*transition:transform/);
  assert.match(css, /\.difficulty-dial\.dragging #future-difficulty-needle/);
});
