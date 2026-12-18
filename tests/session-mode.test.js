import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AIDED_RECALL_CHOICES, normalizeSessionMode, difficultyBreakdown,
  modeDifficulty, adjustSessionMode, difficultyRange,
  planNextDifficulty, difficultyDragPending,
  snapDifficultyPending, DIFFICULTY_DRAG_STEP_PX,
  difficultyText, formatForSessionMode, scoreAttempt, emptyScore,
  applyScore, scoreText }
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

test("difficulty = word stage + delivery + recall + response (1-8)", () => {
  const easy = difficultyBreakdown("new",
    { delivery: "reading", recall: "aided", response: "choose" });
  assert.deepEqual([easy.word, easy.delivery, easy.recall, easy.response, easy.total],
    [1, 0, 0, 0, 1]);
  const hard = difficultyBreakdown("mature",
    { delivery: "listening", recall: "generation", response: "speak" });
  assert.deepEqual([hard.word, hard.delivery, hard.recall, hard.response, hard.total],
    [4, 1, 1, 2, 8]);
  assert.equal(difficultyText(hard),
    "Word 4 · Listening +1 · Generation +1 · Speak +2");
  assert.equal(difficultyBreakdown("young",
    { delivery: "listening", recall: "aided", response: "write" }).total, 4);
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

test("UI wiring: compact toggles beneath card, score beside difficulty, SW v42", () => {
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
  assert.match(css, /\.session-modes\{display:flex;flex-wrap:wrap/);
  assert.match(css, /\.mode-group button\[aria-pressed="true"\]/);
  // Exactly one of options / typed entry / mic is ever shown.
  assert.match(app, /optsEl\.hidden = mode\.response !== "choose";/);
  assert.match(app, /\$\("#attempt-wrap"\)\.hidden = mode\.response !== "write";/);
  assert.match(app, /\$\("#btn-mic"\)\.hidden = mode\.response !== "speak";/);
  assert.match(html, /id="attempt-wrap" hidden/);
  assert.match(html, /id="btn-mic" hidden/);
  // Generation disables Choose; toggling re-renders the live challenge.
  assert.match(app, /btn\.disabled = btn\.dataset\.sessionMode === "response" &&/);
  assert.match(app, /if \(current && !currentResult\) renderCard\(\);/);
  // Spoken answers submit when heard; exact list answers auto-advance.
  assert.match(app, /spokenAttempt = await listenOnce\(/);
  assert.match(app, /autoAdvanceTimer = setTimeout\(advanceAfterResult, 1100\);/);
  assert.doesNotMatch(html, /data-grade|How did you do/);
  assert.match(sw, /spanish-app-v42/);
  assert.match(sw, /"session-mode\.js"/);
});

test("next-question difficulty: step mode easier/harder, clamped", () => {
  const easy = { delivery: "reading", recall: "aided", response: "choose" };
  assert.equal(modeDifficulty(easy), 0);
  assert.equal(modeDifficulty(
    { delivery: "listening", recall: "generation", response: "speak" }), 4);
  // Harder steps change response first, then recall, then delivery.
  assert.deepEqual(adjustSessionMode(easy, 1),
    { delivery: "reading", recall: "aided", response: "write" });
  assert.deepEqual(adjustSessionMode(easy, 4),
    { delivery: "listening", recall: "generation", response: "speak" });
  assert.deepEqual(adjustSessionMode(easy, 99),
    adjustSessionMode(easy, 4)); // clamped at the top
  assert.deepEqual(adjustSessionMode(easy, -1), easy); // clamped at bottom
  assert.deepEqual(adjustSessionMode(
    { delivery: "listening", recall: "generation", response: "speak" }, -4),
    easy);
  for (let d = -4; d <= 4; d++)
    assert.equal(modeDifficulty(adjustSessionMode(easy, d)),
      Math.max(0, Math.min(4, d)));
  // Drag math: left-to-right increases, right-to-left decreases,
  // fractional while pressing, clamped, snaps whole on release.
  assert.equal(difficultyDragPending(0, DIFFICULTY_DRAG_STEP_PX, 0, 4), 1);
  assert.equal(difficultyDragPending(2, -DIFFICULTY_DRAG_STEP_PX, -2, 2), 1);
  assert.equal(difficultyDragPending(0, DIFFICULTY_DRAG_STEP_PX / 2, 0, 4), 0.5);
  assert.equal(difficultyDragPending(0, 9999, 0, 4), 4);
  assert.equal(difficultyDragPending(0, -9999, -2, 4), -2);
  // Sensitivity: the full 1-to-8 target range fits in a 63px swipe,
  // within the center-to-edge distance of the 138px dial.
  assert.ok(DIFFICULTY_DRAG_STEP_PX * 7 <= 64,
    `full range ${DIFFICULTY_DRAG_STEP_PX * 7}px exceeds one swipe`);
  assert.equal(difficultyDragPending(1, 63, 1, 8), 8); // min -> max
  assert.equal(difficultyDragPending(8, -63, 1, 8), 1); // max -> min
  // Mark: dial only went to 5 of 8. Cause: mode alone caps at +4 on a
  // new word (stage 1). The dial now targets the total and plans a
  // harder-stage queued word + mode, so 6-8 are reachable when the
  // queue holds a harder word; boost steps fill the rest so even an
  // all-new queue reaches 8 instead of stopping at 5.
  const queue = [{ stage: "new" }, { stage: "young" },
    { stage: "learning" }, { stage: "mature" }];
  assert.deepEqual(difficultyRange(queue), { min: 1, max: 8 });
  assert.deepEqual(difficultyRange([{ stage: "new" }]), { min: 1, max: 8 });
  for (let target = 1; target <= 8; target++) {
    const plan = planNextDifficulty(queue, easy, target);
    assert.equal(plan.total, target, `target ${target}`);
    assert.equal(difficultyBreakdown(plan.stage, plan.mode).total, target);
  }
  assert.equal(planNextDifficulty(queue, easy, 8).index, 3);
  assert.equal(planNextDifficulty(queue, easy, 1).index, 0);
  const boosted = planNextDifficulty([{ stage: "new" }], easy, 8);
  assert.equal(boosted.total, 8);
  assert.equal(boosted.boost, 3); // new 1 + hardest mode 4 + boost 3
  assert.equal(difficultyBreakdown("new", boosted.mode, boosted.boost).total, 8);
  assert.equal(planNextDifficulty(queue, easy, 8).boost, 0);
  assert.match(app, /session\[0\]\.difficultyBoost = plan\.boost/);
  assert.match(app, /exactOnly: \(current\.difficultyBoost \|\| 0\) >= 3/);
  assert.equal(snapDifficultyPending(1.6), 2);
  assert.equal(snapDifficultyPending(-0.4), -0);
  // Dual needles in UI: full black current + blue future, dragged
  // across the dial; no Easier/Same/Harder buttons remain. Queuing
  // does not re-render the live card; applying happens on advance.
  assert.match(html, /id="difficulty-label">Current 1\/8 · Next 1\/8</);
  assert.match(html, /id="difficulty-needle"[^>]*y2="15"/);
  assert.match(html, /id="future-difficulty-needle"[^>]*y2="25"/);
  assert.match(html, /Drag the difficulty dial\s+← easier · harder →/);
  assert.match(html, /id="difficulty-dial"[^>]*role="slider"/);
  assert.doesNotMatch(html, /btn-next-(easier|same|harder)/);
  assert.match(app, /addEventListener\("pointerdown"/);
  assert.match(app, /difficultyDragPending\(/);
  assert.match(app, /e\.clientX - difficultyDrag\.startX/);
  assert.match(app, /addEventListener\("pointerup", endDrag\)/);
  assert.match(app, /pendingNextDifficulty = snapDifficultyPending\(pendingNextDifficulty\);/);
  assert.doesNotMatch(app, /pointermove"[\s\S]{0,400}renderCard\(\)/);
  assert.match(app, /planNextDifficulty\(session, settings\.sessionMode,/);
  assert.match(app, /session\.unshift\(session\.splice\(plan\.index, 1\)\[0\]\)/);
  assert.match(app, /difficultyRange\(nextEntries\(\)\)/);
  assert.match(css, /#difficulty-needle\{stroke:#000/);
  assert.match(css, /#future-difficulty-needle\{stroke:#2563eb/);
  assert.match(css, /\.difficulty-dial\{[^}]*touch-action:none/);
  assert.match(css, /#future-difficulty-needle\{[^}]*transition:transform/);
  assert.match(css, /\.difficulty-dial\.dragging #future-difficulty-needle/);
});
