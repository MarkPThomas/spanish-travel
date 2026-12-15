// SM-2 lite, ported from ../srs.js. Stage persists (lapse demotes one step,
// mature -> learning, never back to new); weight = modality grade weight.
import type { Card, CardState, Grade, Progress, Stage } from "./types";
export const GRADES: Grade[] = ["again", "hard", "good", "easy"];
export const STAGES: Stage[] = ["new", "young", "learning", "mature"];
export const stageIndex = (s: Stage): number => Math.max(0, STAGES.indexOf(s));
const DAY = 86400000, MIN_EASE = 1.3, MAX_EASE = 2.8;
export function newCardState(now = Date.now()): CardState {
  return { reps: 0, lapses: 0, ease: 2.5, intervalDays: 0, due: now,
    lastReviewed: null, reviews: 0, stage: "new", peakStage: "new" };
}
export function deriveStage(state?: CardState | null): Stage {
  if (!state || !state.reviews) return "new";
  if (state.lapses > 0 && state.reps === 0 && state.intervalDays === 0) return "young";
  if (state.intervalDays >= 21 || state.reps >= 6) return "mature";
  if (state.intervalDays >= 6 || state.reps >= 3) return "learning";
  return "young";
}
export function stageFor(state?: CardState | null): Stage {
  if (!state || !state.reviews) return "new";
  return STAGES.includes(state.stage) && state.stage !== "new" ? state.stage : deriveStage(state);
}
const higher = (a: Stage, b: Stage): Stage => STAGES[Math.max(stageIndex(a), stageIndex(b))];
const demote = (s: Stage): Stage => STAGES[Math.max(1, stageIndex(s) - 1)];
function stamp(s: CardState, prior: Stage, grade: Grade): CardState {
  s.stage = grade === "again" ? demote(prior) : higher(prior, deriveStage(s));
  s.peakStage = higher(s.peakStage || prior, s.stage);
  return s;
}
function recordMode(s: CardState, opts: { format?: string; hints?: number }): void {
  if (opts.format) { s.lastFormat = opts.format;
    s.formatCounts = { ...(s.formatCounts || {}) };
    s.formatCounts[opts.format] = (s.formatCounts[opts.format] || 0) + 1; }
  if (opts.hints) s.hintsUsed = (s.hintsUsed || 0) + opts.hints;
}
export function review(state: CardState | undefined, grade: Grade, now = Date.now(),
    weight = 1, opts: { format?: string; hints?: number } = {}): CardState {
  const w = Math.min(1.5, Math.max(0.5, Number(weight) || 1));
  if (!GRADES.includes(grade)) throw new Error(`unknown grade: ${grade}`);
  const prior = stageFor(state);
  const s: CardState = { ...newCardState(now), ...(state || {}) };
  s.reviews += 1; s.lastReviewed = now; recordMode(s, opts);
  if (grade === "again") {
    s.reps = 0; s.lapses += 1; s.intervalDays = 0;
    s.ease = Math.max(MIN_EASE, s.ease - 0.2 / w);
    s.due = now + 10 * 60000;
    return stamp(s, prior, grade);
  }
  const prev = s.intervalDays; s.reps += 1;
  if (grade === "hard") { s.ease = Math.max(MIN_EASE, s.ease - 0.15);
    s.intervalDays = s.reps === 1 ? 1 : Math.max(1, Math.round(prev * 1.2)); }
  else if (grade === "good") {
    s.intervalDays = s.reps === 1 ? 1 : s.reps === 2 ? 6 : Math.round(prev * s.ease); }
  else { s.ease = Math.min(MAX_EASE, s.ease + 0.15);
    s.intervalDays = s.reps === 1 ? 4 : Math.round(prev * s.ease * 1.3); }
  s.intervalDays = Math.max(1, Math.round(s.intervalDays * w));
  s.due = now + s.intervalDays * DAY;
  return stamp(s, prior, grade);
}
// Mature card pulled in early: success is practice only (schedule untouched),
// failure is a real lapse through review().
export function applyStretchResult(state: CardState | undefined, grade: Grade,
    now = Date.now(), weight = 1, opts: { format?: string; hints?: number } = {}): CardState {
  if (grade === "again") return review(state, grade, now, weight, opts);
  const s: CardState = { ...newCardState(now), ...(state || {}) };
  s.reviews += 1; s.stretchReviews = (s.stretchReviews || 0) + 1;
  s.lastReviewed = now; recordMode(s, opts);
  s.stage = higher(stageFor(state), "learning");
  s.peakStage = higher(s.peakStage || s.stage, s.stage);
  return s;
}
export const isDue = (s?: CardState, now = Date.now()): boolean => !s || s.due <= now;
export const isNew = (s?: CardState): boolean => !s || s.reviews === 0;
export const isMastered = (s?: CardState): boolean => !!s && s.intervalDays >= 21;
export const isMature = (s?: CardState): boolean => stageFor(s) === "mature";
export function buildQueue(deck: Card[], progress: Progress, now = Date.now(), newLimit = 20): Card[] {
  const due: Card[] = [], fresh: Card[] = [];
  for (const c of deck) { const st = progress[c.id];
    if (isNew(st)) fresh.push(c); else if (isDue(st, now)) due.push(c); }
  due.sort((a, b) => progress[a.id].due - progress[b.id].due);
  return [...due, ...fresh.slice(0, newLimit)];
}
export function stats(deck: Card[], progress: Progress, now = Date.now()) {
  let due = 0, fresh = 0, learning = 0, mastered = 0, reviews = 0;
  const stages: Record<Stage, number> = { new: 0, young: 0, learning: 0, mature: 0 };
  for (const c of deck) { const st = progress[c.id]; stages[stageFor(st)]++;
    if (isNew(st)) { fresh++; continue; }
    reviews += st.reviews;
    if (isDue(st, now)) due++;
    if (isMastered(st)) mastered++; else learning++; }
  return { total: deck.length, due, new: fresh, learning, mastered, reviews, stages };
}
