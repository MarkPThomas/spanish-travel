// Opposites recall: pairs strips + harder type-the-opposite mode.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OPPOSITES, buildOppositesRound, buildOppositesHardRound,
  checkOpposite, answerOpposite, nextOpposite, oppositesHardScore }
  from "../opposites.js";
import { createMatchState, attemptMatch, isDone } from "../match.js";

const seeded = (seed = 42) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test("curated pairs: Mark's examples present, shared seco stays unambiguous", () => {
  assert.ok(OPPOSITES.length >= 60, `${OPPOSITES.length} pairs`);
  const has = (a, b) => OPPOSITES.some((p) =>
    (p.a === a && p.b === b) || (p.a === b && p.b === a));
  for (const [a, b] of [["alto", "bajo"], ["arriba", "abajo"],
      ["caliente", "frío"], ["cerca", "lejos"], ["izquierda", "derecha"],
      ["mojado", "seco"], ["húmedo", "seco"], ["liso", "áspero"]])
    assert.ok(has(a, b), `${a}/${b}`);
  const surfaces = OPPOSITES.flatMap((p) => [p.a, p.b]);
  const counts = new Map();
  for (const surface of surfaces) counts.set(surface, (counts.get(surface) || 0) + 1);
  assert.equal(counts.get("seco"), 2, "seco opposes both mojado and húmedo");
  assert.ok([...counts].every(([surface, count]) => surface === "seco" || count === 1));
  assert.ok(OPPOSITES.every((p) => p.enA && p.enB && p.group));
});

test("pairs round: Spanish onto Spanish opposite, shuffled off its partner", () => {
  const round = buildOppositesRound({ size: 8, rng: seeded(7) });
  assert.equal(round.pairs.length, 8);
  for (const pair of round.pairs) {
    const src = OPPOSITES.find((p) => p.id === pair.id);
    assert.deepEqual([pair.es, pair.en].sort(), [src.a, src.b].sort());
  }
  assert.ok(round.english.every((p, i) => p.id !== round.spanish[i].id));
  for (let seed = 1; seed <= 100; seed++) {
    const surfaces = buildOppositesRound({ size: 8, rng: seeded(seed) })
      .pairs.flatMap((p) => [p.es, p.en]);
    assert.equal(new Set(surfaces).size, surfaces.length,
      "a pairs round never contains both mojado/seco and húmedo/seco");
  }
  const state = createMatchState(round);
  for (const p of round.pairs) attemptMatch(state, p.id, p.id);
  assert.equal(isDone(state), true);
});

test("hard mode: shown Spanish, answer its opposite; accents/agreement forgiven", () => {
  assert.equal(checkOpposite("frío", "frio"), true);
  assert.equal(checkOpposite("bajo", "baja"), true);
  assert.equal(checkOpposite("bajo", "bajos"), true);
  assert.equal(checkOpposite("derecha", "la derecha"), true);
  assert.equal(checkOpposite("seco", "mojado"), false);
  assert.equal(checkOpposite(["mojado", "húmedo"], "humeda"), true);
  let secoQuestion;
  for (let seed = 1; seed <= 200 && !secoQuestion; seed++)
    secoQuestion = buildOppositesHardRound({ size: 8, rng: seeded(seed) })
      .questions.find((q) => q.prompt === "seco");
  assert.ok(secoQuestion, "seco appears as a hard prompt");
  assert.deepEqual(new Set(secoQuestion.answers), new Set(["mojado", "húmedo"]));
  assert.equal(answerOpposite(
    { questions: [secoQuestion], index: 0, correct: 0, answered: 0, locked: false },
    "húmedo").correct, true);
  assert.equal(checkOpposite("seco", ""), false);
  const state = buildOppositesHardRound({ size: 6, rng: seeded(3) });
  assert.equal(state.questions.length, 6);
  for (const q of state.questions) {
    const src = OPPOSITES.find((p) => p.id === q.id);
    assert.deepEqual([q.prompt, q.answer].sort(), [src.a, src.b].sort());
  }
  const first = state.questions[0];
  assert.equal(answerOpposite(state, first.answer).correct, true);
  // Locked: re-answering cannot change the score.
  assert.equal(answerOpposite(state, "nada").correct, false);
  assert.equal(state.correct, 1);
  nextOpposite(state);
  assert.equal(answerOpposite(state, "zzz").correct, false);
  assert.equal(oppositesHardScore(state), "1/6 correct · 2 answered");
});

test("UI wiring: mode selector, pairs + hard panels, SW v30 precaches opposites.js", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /id="match-mode"/);
  assert.match(html, /value="opposites-pairs"/);
  assert.match(html, /value="opposites-hard"/);
  assert.match(html, /id="opposites-answer"/);
  assert.match(html, /id="btn-opposites-submit"/);
  assert.match(app, /from "\.\/opposites\.js"/);
  assert.match(app, /buildOppositesRound/);
  assert.match(app, /buildOppositesHardRound/);
  assert.match(sw, /spanish-app-v72/);
  assert.match(sw, /"opposites\.js"/);
});
