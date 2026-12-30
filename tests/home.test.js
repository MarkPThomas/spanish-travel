import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyGame, recordStudy, recordDaily, recordGate, PLANS } from "../gamify.js";
import { activityLog, historyByDay, historyBySource, awardsCollection,
  wordOfDay, continuePlan, homeSummary, levelsUnlocked, personalBests,
  leaderboardEntry, sortLeaderboard } from "../home.js";
import { validateEntry, cleanEntry, sortRows }
  from "../supabase/functions/_shared/leaderboard.js";
const D = 86400000, t0 = new Date("2026-12-26T12:00:00").getTime();
function seeded() {
  let r = recordStudy(emptyGame(), { points: 10, score: 1, skills: ["reading"],
    category: "travel", source: "review", label: "📚 hola", now: t0 });
  r = recordStudy(r.game, { points: 5, score: 0.5, skills: ["speaking"],
    source: "karaoke", now: t0 + 1000 });
  r = recordDaily(r.game, 8, 10, t0 + 2000);
  return recordGate(r.game, PLANS[0], 0, 7, 8, t0 + 3000).game;
}
test("history log: all sources, newest first, scores/dates", () => {
  const g = seeded(); const log = activityLog(g);
  assert.equal(log.length, 4);
  assert.equal(log[0].source, "gate");
  assert.ok(log.some((l) => l.source === "karaoke" && l.scorePct === 50));
  assert.ok(log.some((l) => l.source === "daily"));
  assert.equal(activityLog(g, { source: "review" }).length, 1);
  assert.equal(historyByDay(g, 7, t0)[6].count, log.length);
  assert.ok(historyBySource(g).find((r) => r.source === "review").accuracy === 100);
});
test("awards collection fills in with dates + hints", () => {
  const coll = awardsCollection(seeded());
  assert.ok(coll.total >= 20); assert.ok(coll.earned >= 2);
  const first = coll.items.find((i) => i.id === "first-daily");
  assert.equal(first.earned, true); assert.ok(first.earnedAt >= t0);
  assert.ok(coll.items.some((i) => !i.earned && i.hint));
});
test("word of day deterministic; continue plan; home summary", () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ id: "c" + i }));
  assert.deepEqual(wordOfDay(items, "2026-12-26"), wordOfDay(items, "2026-12-26"));
  assert.notDeepEqual(wordOfDay(items, "2026-12-26"), wordOfDay(items, "2026-12-27"));
  const g = seeded(); const cont = continuePlan(g);
  assert.equal(cont.plan.id, "foundations"); assert.equal(cont.unitIndex, 1);
  const sum = homeSummary(g, t0);
  assert.equal(sum.dailyDone, true); assert.equal(sum.todayCount, 4);
  assert.ok(Array.isArray(sum.dueRetests));
});
test("levels unlocked: graph levels, CEFR, plans", () => {
  const lv = levelsUnlocked(seeded(), t0);
  assert.equal(lv.graph.length, 4);
  assert.ok(lv.graph[0].unlocked > 0);
  assert.equal(lv.cefr.length, 6);
  assert.ok(lv.plans.find((p) => p.id === "foundations").done === 1);
});
test("leaderboard: personal bests, entry validation, no fake rows", () => {
  const g = seeded();
  assert.ok(personalBests(g).find((r) => /Total points/.test(r.label)).value > 0);
  assert.equal(leaderboardEntry(g, "  ").error, "display name required");
  const e = leaderboardEntry(g, " Mark ", t0);
  assert.equal(e.name, "Mark"); assert.ok(e.points > 0);
  assert.deepEqual(sortLeaderboard([]), []);
  assert.equal(sortLeaderboard([{ name: "b", points: 5 }, { name: "a", points: 9 }])[0].name, "a");
  assert.match(validateEntry({ name: "", points: 1, streak: 0, awards: 0 }), /name/);
  assert.equal(validateEntry(e), null);
  assert.equal(cleanEntry(e, t0).at, t0);
  assert.equal(sortRows([{ points: 1, streak: 9 }, { points: 2, streak: 0 }])[0].points, 2);
});
test("UI wiring v91: Home tab first, history/awards/levels/leaderboard", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.ok(html.indexOf('data-view="home"') < html.indexOf('data-view="review"'));
  for (const id of ["view-home", "home-summary", "word-of-day", "home-continue",
    "history-log", "history-filter", "awards-collection", "levels-unlocked",
    "personal-bests", "lb-optin", "leaderboard-rows"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v94</); assert.match(app, /renderHome/);
  assert.match(app, /leaderboardEntry/);
  assert.match(sw, /spanish-app-v94/); assert.match(sw, /"home\.js"/);
});
