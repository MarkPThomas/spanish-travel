// @ts-check
// Competitive quick wins (v86, see COMPETITIVE.md) — pure, no DOM.
// Duolingo: streak freeze + weekly quest. Memrise: difficult words.
// LingQ: known-word counter. Duolingo/Babbel: explain-my-answer tip.
const dayKey = (t = Date.now()) => { const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

/** Freeze earned every 7 streak days, bank max 2 (Duolingo-style). */
export const MAX_FREEZES = 2;
export function freezesEarned(streakCurrent) {
  return Math.min(MAX_FREEZES, Math.floor((streakCurrent || 0) / 7));
}
/**
 * Apply streak transition with freeze: a one-day gap consumes a banked
 * freeze and keeps the streak; longer gaps reset. Pure helper used by
 * gamify.recordStudy.
 */
export function streakTransition(streak, now = Date.now()) {
  const today = dayKey(now);
  const s = { current: 0, longest: 0, lastDay: null, days: [], freezes: 0,
    freezesUsed: 0, ...(streak || {}) };
  if (s.lastDay === today) return { streak: s, froze: false, isNewDay: false };
  const yesterday = dayKey(now - 86400000);
  const twoDaysAgo = dayKey(now - 2 * 86400000);
  let froze = false;
  if (s.lastDay === yesterday) s.current += 1;
  else if (s.lastDay === twoDaysAgo && s.freezes > 0) {
    s.freezes -= 1; s.freezesUsed = (s.freezesUsed || 0) + 1;
    s.current += 1; froze = true;
    if (!s.days.includes(yesterday)) s.days.push(yesterday); // frozen day
  } else s.current = 1;
  s.longest = Math.max(s.longest, s.current);
  s.lastDay = today;
  if (!s.days.includes(today)) s.days.push(today);
  // Earn a freeze at each 7-day milestone, capped.
  if (s.current % 7 === 0) s.freezes = Math.min(MAX_FREEZES, s.freezes + 1);
  return { streak: s, froze, isNewDay: true };
}

/** Weekly quest: deterministic target from ledger this Mon–Sun week. */
export function weeklyQuest(game, now = Date.now()) {
  const d = new Date(now); const dow = (d.getDay() + 6) % 7; // Mon=0
  const monday = dayKey(now - dow * 86400000);
  const entries = (game?.ledger || []).filter((l) => dayKey(l.at) >= monday);
  const points = Math.round(entries.reduce((s, l) => s + (l.points || 0), 0));
  const days = new Set(entries.map((l) => dayKey(l.at))).size;
  const skills = new Set(entries.flatMap((l) => l.skills || []));
  const quests = [
    { id: "points", label: "Earn 300 points this week", done: points, target: 300 },
    { id: "days", label: "Study 5 days this week", done: days, target: 5 },
    { id: "skills", label: "Practice all 4 skills this week", done: skills.size, target: 4 },
  ].map((q) => ({ ...q, complete: q.done >= q.target,
    pct: Math.min(100, Math.round(q.done / q.target * 100)) }));
  return { weekOf: monday, quests, complete: quests.every((q) => q.complete) };
}

/** LingQ-style known words: mature/learning cards count as known. */
export function knownWords(cards, progress) {
  let known = 0, learning = 0, seen = 0;
  for (const c of cards || []) {
    const st = progress?.[c.id]; if (!st?.reviews) continue;
    seen += 1;
    if (st.stage === "mature" || (st.intervalDays || 0) >= 21) known += 1;
    else learning += 1;
  }
  return { known, learning, seen, total: (cards || []).length };
}

/** Memrise-style difficult words: most lapses / lowest ease first. */
export function difficultWords(cards, progress, limit = 10) {
  const byId = Object.fromEntries((cards || []).map((c) => [c.id, c]));
  return Object.entries(progress || {})
    .filter(([id, st]) => byId[id] && st.reviews > 0 &&
      ((st.lapses || 0) >= 2 || (st.ease || 2.5) < 2.0))
    .map(([id, st]) => ({ card: byId[id], lapses: st.lapses || 0,
      ease: st.ease || 2.5, reviews: st.reviews,
      score: (st.lapses || 0) * 2 + (2.5 - (st.ease || 2.5)) }))
    .sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Explain-my-answer: grammar tip from item attributes, no AI needed. */
export function explainAnswer(item, given = "") {
  if (!item) return "";
  const tips = [];
  if (item.gender) tips.push(`Gender: ${item.gender === "f" ? "feminine (la/una)" : "masculine (el/un)"}.`);
  if (item.pos === "verb" || item.infinitive)
    tips.push(`Verb: ${item.infinitive || item.es} — check tense/person ending.`);
  if (/[áéíóúñ]/.test(item.es || ""))
    tips.push("Watch the accent/ñ — it changes meaning and stress.");
  if (item.category) tips.push(`Category: ${item.category}.`);
  if (given && item.es && given.trim().toLowerCase() !== item.es.toLowerCase())
    tips.push(`You wrote “${given.trim()}”; answer: “${item.es}” (${item.en || ""}).`);
  return tips.join(" ");
}
