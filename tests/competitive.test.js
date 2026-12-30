import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { streakTransition, weeklyQuest, knownWords, difficultWords,
  explainAnswer, MAX_FREEZES } from "../competitive.js";
import { emptyGame, recordStudy } from "../gamify.js";
const DAY = 86400000, T = new Date(2026, 11, 26, 12).getTime();
test("streak freeze covers one missed day, earns at 7", () => {
  let s = { current: 6, longest: 6, lastDay: "2026-12-25", days: [], freezes: 0 };
  let r = streakTransition(s, T); assert.equal(r.streak.current, 7);
  assert.equal(r.streak.freezes, 1);
  r = streakTransition({ ...r.streak, lastDay: "2026-12-24" }, T);
  assert.equal(r.froze, true); assert.equal(r.streak.current, 8);
  assert.equal(r.streak.freezes, 0);
  r = streakTransition({ current: 9, longest: 9, lastDay: "2026-12-20",
    days: [], freezes: MAX_FREEZES }, T);
  assert.equal(r.streak.current, 1); // long gap resets despite freezes
});
test("recordStudy uses freeze", () => {
  const g = emptyGame(); g.streak = { current: 5, longest: 5,
    lastDay: "2026-12-24", days: [], freezes: 1, freezesUsed: 0 };
  const r = recordStudy(g, { points: 10, score: 1, now: T });
  assert.equal(r.game.streak.current, 6); assert.equal(r.game.streak.freezes, 0);
});
test("weekly quest, known + difficult words, explain", () => {
  const g = emptyGame();
  g.ledger = [{ at: T, points: 350, skills: ["reading","writing","listening","speaking"] }];
  const q = weeklyQuest(g, T); assert.ok(q.quests[0].complete);
  assert.ok(q.quests[2].complete);
  const cards = [{ id: "a", es: "casa", en: "house" },
    { id: "b", es: "perro", en: "dog" }, { id: "c", es: "gato", en: "cat" }];
  const prog = { a: { reviews: 9, stage: "mature", intervalDays: 30, lapses: 0, ease: 2.5 },
    b: { reviews: 5, stage: "young", intervalDays: 2, lapses: 4, ease: 1.6 } };
  assert.deepEqual(knownWords(cards, prog), { known: 1, learning: 1, seen: 2, total: 3 });
  assert.equal(difficultWords(cards, prog)[0].card.id, "b");
  assert.match(explainAnswer({ es: "niño", en: "boy", gender: "m" }, "nino"), /masculine/);
});
test("UI wiring v91 + COMPETITIVE.md differentiators", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const doc = readFileSync(new URL("../COMPETITIVE.md", import.meta.url), "utf8");
  assert.match(html, /id="weekly-quest"/); assert.match(html, /v94</);
  assert.match(app, /difficultWords/); assert.match(sw, /spanish-app-v94/);
  assert.match(sw, /"competitive\.js"/);
  for (const name of ["Duolingo","Dreaming Spanish","Kwiziq","italki"])
    assert.match(doc, new RegExp(name));
  assert.match(doc, /Differentiators/);
});
