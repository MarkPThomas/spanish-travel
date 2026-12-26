// @ts-check
// Home / history / awards / levels / leaderboard — pure module, no DOM.
// Activity history is the gamify ledger (every awardStudy call: drills,
// phrases, gates, daily, CEFR, node re-tests, karaoke, Talk personas,
// games, handwriting), enriched with score/label/skills in v81; older
// entries simply lack a score and render as "—".
import { ensureGame, AWARDS, allPlans, planProgress, dayKey } from "./gamify.js";
import { graphStatus, dueRetests } from "./graph.js";
import { BANDS } from "./cefr.js";

export const SOURCE_LABELS = {
  study: "📚 Review drill", review: "📚 Review drill", phrases: "💬 Phrases",
  gate: "🚪 Lesson gate", daily: "📅 Daily challenge", cefr: "🏅 CEFR test",
  node: "⏰ Category test / re-test", karaoke: "🎤 Karaoke",
  persona: "🗣️ Talk persona", "persona-remote": "🗣️ Talk (remote AI)",
  "persona-template": "🗣️ Talk open practice", "persona-gate": "🗣️ Talk track gate",
  crossword: "🧩 Crossword", "fill-game": "✏️ Fill in the blanks",
  handwriting: "✍️ Handwriting", "handwriting-photo": "✍️ Handwriting (paper photo)",
  "category-mesh": "🕸️ Category mesh drill", match: "🃏 Match",
};
export const sourceLabel = (s) => SOURCE_LABELS[s] || `• ${s || "study"}`;

/** Newest-first activity entries, optionally filtered by source. */
export function activityLog(game, { limit = 100, source = null } = {}) {
  const g = ensureGame(game);
  return [...(g.ledger || [])]
    .filter((l) => !source || l.source === source)
    .sort((a, b) => b.at - a.at).slice(0, limit)
    .map((l) => ({ at: l.at, date: dayKey(l.at), source: l.source || "study",
      label: l.label || sourceLabel(l.source), category: l.category || null,
      points: l.points || 0,
      scorePct: typeof l.score === "number" ? Math.round(l.score * 100) : null,
      skills: l.skills || [] }));
}
export function historyByDay(game, days = 14, now = Date.now()) {
  const g = ensureGame(game); const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = dayKey(now - i * 86400000);
    const entries = (g.ledger || []).filter((l) => dayKey(l.at) === date);
    const scored = entries.filter((l) => typeof l.score === "number");
    out.push({ date, count: entries.length,
      points: Math.round(entries.reduce((s, l) => s + (l.points || 0), 0) * 10) / 10,
      accuracy: scored.length
        ? Math.round(scored.reduce((s, l) => s + l.score, 0) / scored.length * 100) : null });
  }
  return out;
}
export function historyBySource(game) {
  const g = ensureGame(game); const by = {};
  for (const l of g.ledger || []) {
    const s = l.source || "study";
    by[s] = by[s] || { source: s, label: sourceLabel(s), count: 0, points: 0, scoreSum: 0, scored: 0 };
    by[s].count += 1; by[s].points += l.points || 0;
    if (typeof l.score === "number") { by[s].scoreSum += l.score; by[s].scored += 1; }
  }
  return Object.values(by).map((r) => ({ ...r,
    points: Math.round(r.points * 10) / 10,
    accuracy: r.scored ? Math.round(r.scoreSum / r.scored * 100) : null }))
    .sort((a, b) => b.count - a.count);
}
/** Awards collection: every award, earned (with date) or still to fill in. */
export function awardsCollection(game) {
  const g = ensureGame(game);
  const items = AWARDS.map((a) => ({ id: a.id, label: a.label, hint: a.hint || "",
    earned: g.awards.includes(a.id), earnedAt: g.awardDates?.[a.id] || null }));
  return { items, earned: items.filter((i) => i.earned).length, total: items.length };
}
/** Deterministic word of the day: same all day, new tomorrow. */
export function wordOfDay(items, date = dayKey()) {
  if (!items?.length) return null;
  let h = 2166136261; const s = `wotd-${date}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return items[(h >>> 0) % items.length];
}
/** First incomplete plan unit to continue (custom plans last). */
export function continuePlan(game) {
  const g = ensureGame(game);
  for (const plan of allPlans(g)) {
    const pr = planProgress(g, plan);
    if (!pr.complete) return { plan, unitIndex: pr.unlocked,
      unit: plan.units[pr.unlocked], done: pr.completed.length,
      total: plan.units.length };
  }
  return null;
}
export function homeSummary(game, now = Date.now()) {
  const g = ensureGame(game); const today = dayKey(now);
  const todays = (g.ledger || []).filter((l) => dayKey(l.at) === today);
  return { points: g.points, streak: g.streak.current,
    longestStreak: g.streak.longest, awards: g.awards.length,
    dailyDone: g.daily.date === today && g.daily.done,
    dailyScore: g.daily.date === today ? g.daily.score : null,
    todayCount: todays.length,
    todayPoints: Math.round(todays.reduce((s, l) => s + (l.points || 0), 0) * 10) / 10,
    dueRetests: dueRetests(g, now).map((r) => r.node.label),
    continuePlan: continuePlan(g) };
}
/** Levels unlocked across category graph, CEFR bands, lesson plans. */
export function levelsUnlocked(game, now = Date.now()) {
  const g = ensureGame(game); const rows = graphStatus(g, now);
  const graph = [0, 1, 2, 3].map((level) => {
    const at = rows.filter((r) => r.node.level === level);
    return { level, total: at.length,
      unlocked: at.filter((r) => r.state !== "locked").length,
      complete: at.filter((r) => r.state === "complete").length,
      locked: at.filter((r) => r.state === "locked").length,
      nodes: at.map((r) => ({ id: r.node.id, label: r.node.label, state: r.state,
        completedAt: r.completedAt })) };
  });
  const cefr = BANDS.map((band) => ({ band,
    badge: !!(g.cefr?.badges || []).includes(band),
    best: g.cefr?.best?.[band] || null }));
  const plans = allPlans(g).map((plan) => { const pr = planProgress(g, plan);
    return { id: plan.id, title: plan.title, done: pr.completed.length,
      total: plan.units.length, unlocked: pr.unlocked, complete: pr.complete }; });
  return { graph, cefr, plans };
}
/** Local leaderboard: personal bests only — no invented other users. */
export function personalBests(game) {
  const g = ensureGame(game); const days = historyByDay(g, 3650);
  const active = days.filter((d) => d.count > 0);
  const bestDay = active.reduce((b, d) => (!b || d.points > b.points ? d : b), null);
  const bestAccDay = active.filter((d) => d.count >= 5 && d.accuracy != null)
    .reduce((b, d) => (!b || d.accuracy > b.accuracy ? d : b), null);
  const gates = Object.values(g.plans || {})
    .reduce((s, p) => s + (p.completed || []).length, 0);
  const dailyEntries = (g.ledger || []).filter((l) => l.source === "daily");
  return [
    { label: "⭐ Total points", value: g.points },
    { label: "🔥 Longest streak", value: `${g.streak.longest} days` },
    { label: "📈 Best day (points)", value: bestDay ? `${bestDay.points} pts · ${bestDay.date}` : "—" },
    { label: "🎯 Best accuracy day (≥5 drills)", value: bestAccDay ? `${bestAccDay.accuracy}% · ${bestAccDay.date}` : "—" },
    { label: "📅 Daily challenges logged", value: dailyEntries.length },
    { label: "🚪 Gates passed", value: gates },
    { label: "🏅 CEFR badges", value: (g.cefr?.badges || []).length },
    { label: "🏆 Awards earned", value: `${g.awards.length}/${AWARDS.length}` },
    { label: "📚 Activities logged", value: (g.ledger || []).length },
  ];
}
/** Validate a remote-leaderboard submission (shared client/server shape). */
export function leaderboardEntry(game, name, now = Date.now()) {
  const g = ensureGame(game);
  const clean = String(name || "").trim().slice(0, 40);
  if (!clean) return { error: "display name required" };
  return { name: clean, points: g.points, streak: g.streak.longest,
    awards: g.awards.length, at: now };
}
export function sortLeaderboard(rows) {
  return [...(rows || [])].filter((r) => r && typeof r.points === "number")
    .sort((a, b) => b.points - a.points || (b.streak || 0) - (a.streak || 0))
    .slice(0, 50);
}
