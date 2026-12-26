import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CONTRAST_SETS, buildContrastRound, answerContrast, nextContrast,
  contrastPoints, conjugationSteps, handsFreeQueue, handsFreeScript,
  addInputMinutes, inputSummary, wordStatus, statusCounts,
  formatTime, timedMatchResult, updateBestTime } from "../gaps.js";

test("contrast sets cover ser/estar por/para past saber pedir", () => {
  assert.deepEqual(CONTRAST_SETS.map((s) => s.id),
    ["ser-estar", "por-para", "past", "saber-conocer", "pedir-preguntar"]);
  for (const s of CONTRAST_SETS) {
    assert.ok(s.items.length >= 6, s.id);
    for (const q of s.items) {
      assert.match(q.prompt, /___/); assert.ok(q.options.includes(q.answer));
      assert.equal(new Set(q.options).size, 2); assert.ok(q.why && q.en);
    }
  }
  const r = buildContrastRound("por-para", { rng: () => 0.5 });
  const q = r.questions[0];
  assert.equal(answerContrast(r, q.answer).correct, true);
  nextContrast(r); assert.equal(r.index, 1);
  r.correct = r.questions.length;
  assert.ok(contrastPoints(r) >= 50);
});
test("conjugation steps breakdown", () => {
  const r = conjugationSteps("hablar", "present", "yo");
  assert.equal(r.form, "hablo"); assert.equal(r.stem, "habl");
  assert.equal(r.ending, "o"); assert.equal(r.steps.length, 5);
  assert.equal(conjugationSteps("tener", "present", "yo").form, "tengo");
  assert.match(conjugationSteps("ir", "future", "yo").form, /voy a ir/);
});
test("hands-free script + input hours", () => {
  const q = handsFreeQueue([{ id: "a", es: "la cumbre", en: "the summit" }]);
  const script = handsFreeScript(q[0]);
  assert.deepEqual(script.map((s) => s.phase),
    ["prompt", "answer", "repeat-cue", "confirm"]);
  let log = addInputMinutes(null, { kind: "video", minutes: 90, at: 1000 });
  log = addInputMinutes(log, { kind: "bogus", minutes: 30, at: 2000 });
  const s = inputSummary(log, 3000);
  assert.equal(s.totalHours, 2); assert.equal(s.byKind.video, 120);
  assert.equal(s.nextLevelHours, 50);
});
test("word status shading + timed match", () => {
  assert.equal(wordStatus(null), 0);
  assert.equal(wordStatus({ reviews: 1 }), 1);
  assert.equal(wordStatus({ reviews: 5, intervalDays: 10 }), 2);
  assert.equal(wordStatus({ reviews: 9, stage: "mature" }), 3);
  const segs = [{ token: { card: { id: "a" } } }, { token: {} }, {}];
  assert.deepEqual(statusCounts(segs, { a: { reviews: 9, stage: "mature" } }),
    [1, 0, 0, 1]);
  assert.equal(formatTime(65000), "1:05");
  const r = timedMatchResult({ pairs: 6, mistakes: 1, elapsedMs: 30000 });
  assert.ok(r.points > 50);
  const u = updateBestTime({}, r); assert.equal(u.isBest, true);
  assert.equal(updateBestTime(u.best, { ...r, elapsedMs: 40000 }).isBest, false);
});
test("UI wiring v87", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const id of ["contrast-set", "steps-verb", "btn-handsfree",
    "input-hours", "match-timed", "read-status-legend"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v87</); assert.match(sw, /spanish-app-v87/);
  assert.match(sw, /"gaps\.js"/);
  assert.match(app, /buildContrastRound/); assert.match(app, /handsFreeScript/);
  assert.match(app, /statusForSegment/); assert.match(app, /timedMatchResult/);
});
