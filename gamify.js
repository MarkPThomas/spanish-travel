// @ts-check
// Personalization + gamification — pure module, no DOM/storage.
// Skills tracked separately: reading, writing, listening, speaking.
// Points from ad hoc study, daily challenge, lesson-plan gates.
// Streaks rewarded; awards for streak/points/gate/daily milestones.
// Lesson plans: common progressions per skill + custom plans; each unit
// ends in a graded testing gate (>=80% to advance, repeat anytime).
export const SKILLS = ["reading", "writing", "listening", "speaking"];
export const SKILL_LABELS = { reading: "Reading", writing: "Writing",
  listening: "Listening", speaking: "Speaking" };
export const GATE_PASS = 0.8;
const dayKey = (t = Date.now()) => { const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
export { dayKey };
const hash = (s) => { let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0; };

/** Skills exercised by a delivery×response mode. */
export function skillsForMode(delivery = "reading", response = "choose") {
  const s = new Set();
  s.add(delivery === "listening" ? "listening" : "reading");
  if (response === "write") s.add("writing");
  if (response === "speak") s.add("speaking");
  return [...s];
}
const emptySkill = () => ({ attempts: 0, scoreSum: 0, lastAt: null });
export function emptyGame() {
  return { version: 1, points: 0, ledger: [],
    streak: { current: 0, longest: 0, lastDay: null, days: [] },
    awards: [], awardDates: {},
    skills: Object.fromEntries(SKILLS.map((s) => [s, emptySkill()])),
    categories: {}, plans: {}, customPlans: [],
    daily: { date: null, done: false, score: null },
    notify: { enabled: false, time: "08:00", intervalHours: 24, lastNotified: null } };
}
export function ensureGame(g) {
  const base = emptyGame(); if (!g || typeof g !== "object") return base;
  const out = { ...base, ...g,
    streak: { ...base.streak, ...(g.streak || {}) },
    skills: { ...base.skills, ...(g.skills || {}) },
    notify: { ...base.notify, ...(g.notify || {}) },
    daily: { ...base.daily, ...(g.daily || {}) },
    awardDates: { ...(g.awardDates || {}) } };
  for (const s of SKILLS) out.skills[s] = { ...emptySkill(), ...(out.skills[s] || {}) };
  return out;
}
export const AWARDS = [
  { id: "streak-3", hint: "Study 3 days in a row", label: "🔥 3-day streak", test: (g) => g.streak.longest >= 3 },
  { id: "streak-7", label: "🔥 7-day streak", test: (g) => g.streak.longest >= 7 },
  { id: "streak-14", label: "🔥 14-day streak", test: (g) => g.streak.longest >= 14 },
  { id: "streak-30", label: "🏆 30-day streak", test: (g) => g.streak.longest >= 30 },
  { id: "points-100", hint: "Amass 100 points", label: "⭐ 100 points", test: (g) => g.points >= 100 },
  { id: "points-500", label: "⭐ 500 points", test: (g) => g.points >= 500 },
  { id: "points-1000", label: "🌟 1,000 points", test: (g) => g.points >= 1000 },
  { id: "first-gate", hint: "Pass a lesson-plan gate", label: "🚪 First gate passed", test: (g) =>
      Object.values(g.plans).some((p) => (p.completed || []).length > 0) },
  { id: "first-daily", hint: "Finish a daily challenge", label: "📅 First daily challenge", test: (g) =>
      g.ledger.some((l) => l.source === "daily") },
  { id: "plan-done", label: "🎓 Lesson plan completed", hint: "Finish every unit gate in a plan", test: (g) =>
      allPlans(g).some((p) => planProgress(g, p).complete) },
  { id: "streak-60", label: "🔥 60-day streak", hint: "Study 60 days in a row", test: (g) => g.streak.longest >= 60 },
  { id: "streak-100", label: "🏆 100-day streak", hint: "Study 100 days in a row", test: (g) => g.streak.longest >= 100 },
  { id: "points-2500", label: "🌟 2,500 points", hint: "Amass 2,500 points", test: (g) => g.points >= 2500 },
  { id: "points-5000", label: "💎 5,000 points", hint: "Amass 5,000 points", test: (g) => g.points >= 5000 },
  { id: "gates-5", label: "🚪 5 gates passed", hint: "Pass 5 lesson-plan gates", test: (g) =>
      Object.values(g.plans).reduce((s2, p) => s2 + (p.completed || []).length, 0) >= 5 },
  { id: "gates-10", label: "🚪 10 gates passed", hint: "Pass 10 lesson-plan gates", test: (g) =>
      Object.values(g.plans).reduce((s2, p) => s2 + (p.completed || []).length, 0) >= 10 },
  { id: "daily-7", label: "📅 7 daily challenges", hint: "Log 7 daily challenges", test: (g) =>
      g.ledger.filter((l) => l.source === "daily").length >= 7 },
  { id: "daily-30", label: "📅 30 daily challenges", hint: "Log 30 daily challenges", test: (g) =>
      g.ledger.filter((l) => l.source === "daily").length >= 30 },
  { id: "categories-10", label: "🗂️ 10 categories practiced", hint: "Drill in 10 categories", test: (g) =>
      Object.keys(g.categories).length >= 10 },
  { id: "four-skills", label: "🎧 Four skills practiced", hint: "Reading, writing, listening and speaking", test: (g) =>
      SKILLS.every((sk) => g.skills[sk].attempts > 0) },
  { id: "karaoke-first", label: "🎤 First karaoke", hint: "Sing a song in Songs", test: (g) =>
      g.ledger.some((l) => l.source === "karaoke") },
  { id: "talk-first", label: "🗣️ First conversation", hint: "Talk with a persona", test: (g) =>
      g.ledger.some((l) => String(l.source).startsWith("persona")) },
  { id: "games-first", label: "🧩 First game", hint: "Crossword, fill-blanks or handwriting", test: (g) =>
      g.ledger.some((l) => ["crossword", "fill-game", "handwriting", "handwriting-photo"].includes(l.source)) },
];
function grantAwards(g, now = Date.now()) {
  const fresh = []; g.awardDates = g.awardDates || {};
  for (const a of AWARDS) if (!g.awards.includes(a.id) && a.test(g)) {
    g.awards.push(a.id); g.awardDates[a.id] = now; fresh.push(a); }
  return fresh;
}
/** Record study: points, skills, category, streak. Returns {game, newAwards, streakBonus}. */
export function recordStudy(game, { points = 0, score = 0, skills = [], category = null,
    source = "study", label = null, now = Date.now() } = {}) {
  const g = ensureGame(structuredClone(game));
  const today = dayKey(now); let streakBonus = 0;
  if (g.streak.lastDay !== today) {
    const yesterday = dayKey(now - 86400000);
    g.streak.current = g.streak.lastDay === yesterday ? g.streak.current + 1 : 1;
    g.streak.longest = Math.max(g.streak.longest, g.streak.current);
    g.streak.lastDay = today;
    if (!g.streak.days.includes(today)) g.streak.days.push(today);
    streakBonus = Math.min(25, g.streak.current * 5); // daily streak reward
  }
  const earned = Math.round((points + streakBonus) * 10) / 10;
  g.points = Math.round((g.points + earned) * 10) / 10;
  g.ledger.push({ at: now, source, points: earned, category,
    score: typeof score === "number" ? score : null, label, skills: [...skills] });
  if (g.ledger.length > 2000) g.ledger = g.ledger.slice(-2000);
  for (const s of skills) if (g.skills[s]) {
    g.skills[s].attempts += 1; g.skills[s].scoreSum += score; g.skills[s].lastAt = now; }
  if (category) { const c = g.categories[category] ||
    (g.categories[category] = { attempts: 0, scoreSum: 0, lastAt: null });
    c.attempts += 1; c.scoreSum += score; c.lastAt = now; }
  return { game: g, newAwards: grantAwards(g, now), streakBonus, earned };
}
/** 0-100 proficiency per skill: accuracy shrunk by evidence (few attempts = low confidence). */
export function skillProficiency(game) {
  const g = ensureGame(game);
  return SKILLS.map((s) => { const e = g.skills[s];
    const acc = e.attempts ? e.scoreSum / e.attempts : 0;
    const confidence = e.attempts / (e.attempts + 20);
    const score = Math.round(acc * confidence * 100);
    return { skill: s, label: SKILL_LABELS[s], attempts: e.attempts,
      accuracy: Math.round(acc * 100), score,
      band: score < 15 ? "A0-ish" : score < 35 ? "A1-ish" : score < 55 ? "A2-ish"
        : score < 75 ? "B1-ish" : "B2-ish+", lastAt: e.lastAt }; });
}
export function categoryStatus(game) {
  const g = ensureGame(game);
  return Object.entries(g.categories).map(([category, e]) => ({
    category, attempts: e.attempts,
    accuracy: e.attempts ? Math.round(e.scoreSum / e.attempts * 100) : 0,
    lastAt: e.lastAt })).sort((a, b) => a.accuracy - b.accuracy);
}
// ---- Lesson plans -------------------------------------------------------
const unit = (title, skill, categories, gateItems = 8) =>
  ({ title, skill, categories, gateItems });
export const PLANS = [
  { id: "foundations", title: "Foundations", custom: false, units: [
    unit("Counting, days & time", "reading", ["counting", "dates"]),
    unit("Travel essentials", "reading", ["travel", "transport"]),
    unit("Food, drinks & seafood", "writing", ["food", "drinks", "seafood", "cocktails", "ceviche", "asado"]),
    unit("Shopping, currency & measurements", "speaking", ["shopping", "currency", "measurements", "counting"]),
    unit("Fruits, vegetables & geography", "reading", ["fruits", "vegetables", "geography"]),
    unit("Anatomy, sports, dance & entertainment", "listening", ["anatomy", "sports", "dancing", "entertainment"]),
    unit("Directions & weather", "listening", ["directions", "weather"]),
    unit("Say it out loud", "speaking", ["travel", "food", "feelings"])] },
  { id: "ecuador-climbing", title: "Ecuador climbing trip", custom: false, units: [
    unit("Mountain & refugio", "reading", ["mountaineering", "mountain", "lodging"]),
    unit("Weather & altitude", "listening", ["weather", "altitude", "medical"]),
    unit("Guide talk", "speaking", ["mountaineering", "travel", "feelings"]),
    unit("Food, town & transport", "writing", ["food", "transport", "travel"])] },
  { id: "skills-ladder", title: "Four-skills ladder", custom: false, units: [
    unit("Reading I", "reading", ["travel", "food", "nature"]),
    unit("Writing I", "writing", ["travel", "food", "nature"]),
    unit("Listening I", "listening", ["travel", "food", "weather"]),
    unit("Speaking I", "speaking", ["travel", "feelings", "food"]),
    unit("Reading II", "reading", ["mountaineering", "architecture", "idioms"]),
    unit("Speaking II", "speaking", ["mountaineering", "idioms", "slang"])] },
];
export function makeCustomPlan(name, categories, skill = "reading", now = Date.now()) {
  const cats = [...new Set((categories || []).filter(Boolean))];
  return { id: `custom-${hash(name + now).toString(36)}`,
    title: (name || "Custom plan").trim() || "Custom plan", custom: true,
    units: cats.length ? cats.map((c) => unit(c, skill, [c])) :
      [unit("Mixed review", skill, ["travel"])] };
}
export const allPlans = (game) => [...PLANS, ...(ensureGame(game).customPlans || [])];
export function planProgress(game, plan) {
  const g = ensureGame(game); const st = g.plans[plan.id] || { completed: [], best: {} };
  const completed = st.completed || [];
  return { completed, best: st.best || {},
    unlocked: Math.min(plan.units.length - 1, completed.length),
    complete: completed.length >= plan.units.length };
}
/** Grade a gate; pass >=80% advances + points/award, fail = review more. Repeat anytime. */
export function recordGate(game, plan, unitIndex, score, total, now = Date.now()) {
  const g = ensureGame(structuredClone(game));
  const pct = total ? score / total : 0; const passed = pct >= GATE_PASS;
  const st = g.plans[plan.id] || (g.plans[plan.id] = { completed: [], best: {} });
  st.best[unitIndex] = Math.max(st.best[unitIndex] || 0, Math.round(pct * 100));
  const firstPass = passed && !st.completed.includes(unitIndex);
  if (firstPass) st.completed = [...st.completed, unitIndex].sort((a, b) => a - b);
  const bonus = passed ? (firstPass ? 50 : 10) : 0;
  const r = recordStudy(g, { points: bonus, score: pct,
    skills: [plan.units[unitIndex]?.skill || "reading"],
    category: plan.units[unitIndex]?.categories?.[0] || null,
    source: "gate", now });
  return { game: r.game, passed, pct: Math.round(pct * 100), bonus,
    newAwards: r.newAwards,
    message: passed ? (firstPass ? "Gate passed — next unit unlocked." :
        "Gate passed again — points for the repeat.")
      : `Gate not passed (${Math.round(pct * 100)}% < 80%) — review this unit and retry.` };
}
// ---- Daily challenge ----------------------------------------------------
/** Deterministic daily set: same items all day, new set tomorrow. */
export function dailyItems(items, date = dayKey(), n = 10) {
  return [...items].sort((a, b) =>
    hash(date + a.id) - hash(date + b.id)).slice(0, n);
}
export function recordDaily(game, score, total, now = Date.now()) {
  const g = ensureGame(structuredClone(game)); const today = dayKey(now);
  const already = g.daily.date === today && g.daily.done;
  g.daily = { date: today, done: true, score: total ? Math.round(score / total * 100) : 0 };
  const bonus = already ? 0 : 30 + Math.round((total ? score / total : 0) * 20);
  const r = recordStudy(g, { points: bonus, score: total ? score / total : 0,
    skills: SKILLS, source: "daily", now });
  return { game: r.game, bonus, already, newAwards: r.newAwards };
}
// ---- Notifications ------------------------------------------------------
// PWA: Notification API + in-page toast while open. Native app: hook is
// documented in ARCHITECTURE.md; scheduling must use the OS scheduler
// (expo-notifications) — the PWA cannot wake a closed phone app, and the
// UI must not claim otherwise.
export function notificationDue(notify, now = new Date()) {
  if (!notify?.enabled) return false;
  const [h, m] = (notify.time || "08:00").split(":").map(Number);
  const due = new Date(now); due.setHours(h || 0, m || 0, 0, 0);
  if (now < due) return false;
  if (!notify.lastNotified) return true;
  return now - notify.lastNotified >= (notify.intervalHours || 24) * 3600000;
}
