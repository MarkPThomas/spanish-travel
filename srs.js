// @ts-check
/**
 * @typedef {'again'|'hard'|'good'|'easy'} Grade
 * @typedef {'new'|'young'|'learning'|'mature'} Stage
 * @typedef {Record<string, any> & {reps: number, lapses: number,
 *   ease: number, intervalDays: number, due: number,
 *   lastReviewed: number|null, reviews: number, stage: string,
 *   peakStage: string, lastFormat?: string,
 *   formatCounts?: Record<string, number>, hintsUsed?: number,
 *   stretchReviews?: number,
 *   calibration?: {n: number, confSum: number, correct: number}}} CardState
 * @typedef {Record<string, CardState>} Progress
 * @typedef {{format?: string, hints?: number}} ReviewOpts
 * @typedef {Record<string, any> & {id: string}} QueueCard
 */
// SM-2 lite — pure module, no DOM/storage. Times are epoch ms; intervals in days.
//
// Per-card STAGE persists in the state (stage + peakStage), it is not only
// derived from reps/interval: success can only raise it, a lapse demotes
// exactly one step (mature → learning, not mature → young), so a familiar
// card that slips stays in the harder mix while it relearns instead of
// restarting at recognition. Old states without a stage derive one.
/** @type {Grade[]} */
export const GRADES = ["again", "hard", "good", "easy"];
/** @type {Stage[]} */
export const STAGES = ["new", "young", "learning", "mature"];
/** @type {(stage: Stage) => number} */
export const stageIndex = (stage) => Math.max(0, STAGES.indexOf(stage));
const DAY = 86400000;
const MIN_EASE = 1.3, MAX_EASE = 2.8;

/** @param {number} [now] @returns {CardState} */
export function newCardState(now = Date.now()) {
  return { reps: 0, lapses: 0, ease: 2.5, intervalDays: 0, due: now,
    lastReviewed: null, reviews: 0, stage: "new", peakStage: "new" };
}

// Stage implied by the schedule alone (legacy states, promotion check).
/** @param {CardState|null|undefined} state @returns {Stage} */
export function deriveStage(state) {
  if (!state || !state.reviews) return "new";
  const reps = state.reps || 0, interval = state.intervalDays || 0;
  // Legacy relearning state (no persisted stage): schedule was reset.
  if (state.lapses > 0 && reps === 0 && interval === 0) return "young";
  // Promotion is earned by consecutive reps / interval, not raw review
  // count — otherwise a demoted mature card would bounce straight back.
  if (interval >= 21 || reps >= 6) return "mature";
  if (interval >= 6 || reps >= 3) return "learning";
  return "young";
}
// Persisted stage wins when present; it already encodes lapse demotions
// that the schedule alone would over- or under-state.
/** @param {CardState|null|undefined} state @returns {Stage} */
export function stageFor(state) {
  if (!state || !state.reviews) return "new";
  // A persisted "new" with reviews is stale (state built then reviewed
  // elsewhere) — derive instead of trapping the card at recognition.
  return /** @type {Stage} */ (STAGES.includes(/** @type {Stage} */ (state.stage))
    && state.stage !== "new" ? state.stage : deriveStage(state));
}
/** @type {(a: Stage, b: Stage) => Stage} */
const higherStage = (a, b) => STAGES[Math.max(stageIndex(a), stageIndex(b))];
/** @type {(stage: Stage) => Stage} */
const demoteStage = (stage) =>
  STAGES[Math.max(1, stageIndex(stage) - 1)]; // never back to "new"

/** @param {CardState} s @param {Stage} priorStage @param {string} grade
 *  @returns {CardState} */
function stampStage(s, priorStage, grade) {
  s.stage = grade === "again" ? demoteStage(priorStage)
    : higherStage(priorStage, deriveStage(s));
  s.peakStage = higherStage(/** @type {Stage} */ (s.peakStage || priorStage),
    /** @type {Stage} */ (s.stage));
  return s;
}
/** @param {CardState} s @param {ReviewOpts} [opts] @returns {CardState} */
function recordMode(s, opts = {}) {
  if (opts.format) {
    s.lastFormat = opts.format;
    s.formatCounts = { ...(s.formatCounts || {}) };
    s.formatCounts[opts.format] = (s.formatCounts[opts.format] || 0) + 1;
  }
  if (opts.hints) s.hintsUsed = (s.hintsUsed || 0) + opts.hints;
  return s;
}

// weight: modality grade weight (modality.js gradeWeight, 0.85–1.30).
// Harder-mode success earns a proportionally longer interval; easy-mode
// failure costs proportionally more ease (drop ÷ weight). Default 1 =
// classic SM-2 lite, unchanged for callers that don't pass a mode.
// opts: {format, hints} recorded on the state (mode history / hint use).
/** @param {CardState|null|undefined} state @param {string} grade
 *  @param {number} [now] @param {number} [weight] @param {ReviewOpts} [opts]
 *  @returns {CardState} */
export function review(state, grade, now = Date.now(), weight = 1, opts = {}) {
  const w = Math.min(1.5, Math.max(0.5, Number(weight) || 1));
  if (!GRADES.includes(/** @type {Grade} */ (grade))) throw new Error(`unknown grade: ${grade}`);
  const priorStage = stageFor(state);
  const s = { ...newCardState(now), ...(state || {}) };
  s.reviews += 1;
  s.lastReviewed = now;
  recordMode(s, opts);
  if (grade === "again") {
    s.reps = 0; s.lapses += 1; s.intervalDays = 0;
    s.ease = Math.max(MIN_EASE, s.ease - 0.2 / w);
    s.due = now + 10 * 60000; // relearn in ~10 minutes
    return stampStage(s, priorStage, grade);
  }
  const prevInterval = s.intervalDays;
  s.reps += 1;
  if (grade === "hard") {
    s.ease = Math.max(MIN_EASE, s.ease - 0.15);
    s.intervalDays = s.reps === 1 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
  } else if (grade === "good") {
    s.intervalDays = s.reps === 1 ? 1 : s.reps === 2 ? 6 : Math.round(prevInterval * s.ease);
  } else { // easy
    s.ease = Math.min(MAX_EASE, s.ease + 0.15);
    s.intervalDays = s.reps === 1 ? 4 : Math.round(prevInterval * s.ease * 1.3);
  }
  s.intervalDays = Math.max(1, Math.round(s.intervalDays * w));
  s.due = now + s.intervalDays * DAY;
  return stampStage(s, priorStage, grade);
}

// Stretch practice: a mature card pulled into today's mixed session before
// its due date, at a harder mode. Success is practice, not a schedule
// event — due/interval/reps/ease are untouched, so mature cards can stay
// in the mix without their intervals ballooning. Failure is real evidence
// and goes through review(): lapse, demote one stage, relearn soon.
/** @param {CardState|null|undefined} state @param {string} grade
 *  @param {number} [now] @param {number} [weight] @param {ReviewOpts} [opts]
 *  @returns {CardState} */
export function applyStretchResult(state, grade, now = Date.now(), weight = 1, opts = {}) {
  if (grade === "again") return review(state, grade, now, weight, opts);
  if (!GRADES.includes(/** @type {Grade} */ (grade))) throw new Error(`unknown grade: ${grade}`);
  const s = { ...newCardState(now), ...(state || {}) };
  s.reviews += 1;
  s.stretchReviews = (s.stretchReviews || 0) + 1;
  s.lastReviewed = now;
  recordMode(s, opts);
  s.stage = higherStage(stageFor(state), "learning");
  s.peakStage = higherStage(/** @type {Stage} */ (s.peakStage || s.stage),
    /** @type {Stage} */ (s.stage));
  return s;
}

/** @type {(state: CardState|null|undefined, now?: number) => boolean} */
export const isDue = (state, now = Date.now()) => !state || state.due <= now;
/** @type {(state: CardState|null|undefined) => boolean} */
export const isNew = (state) => !state || state.reviews === 0;
/** @type {(state: CardState|null|undefined) => boolean} */
export const isMastered = (state) => !!state && state.intervalDays >= 21;
// Mature = persisted/derived stage, not just a long interval: a mature
// card that lapsed once (learning) is not stretch material yet.
/** @type {(state: CardState|null|undefined) => boolean} */
export const isMature = (state) => stageFor(state) === "mature";

// Due cards first (earliest due first), then new cards, in deck order.
/** @param {QueueCard[]} deck @param {Progress} progress
 *  @param {number} [now] @param {number} [newLimit]
 *  @returns {QueueCard[]} */
export function buildQueue(deck, progress, now = Date.now(), newLimit = 20) {
  const due = [], fresh = [];
  for (const card of deck) {
    const st = progress[card.id];
    if (isNew(st)) fresh.push(card);
    else if (isDue(st, now)) due.push(card);
  }
  due.sort((a, b) => progress[a.id].due - progress[b.id].due);
  return [...due, ...fresh.slice(0, newLimit)];
}

/** @param {QueueCard[]} deck @param {Progress} progress
 *  @param {number} [now]
 *  @returns {{total: number, due: number, new: number, learning: number,
 *    mastered: number, reviews: number}} */
export function stats(deck, progress, now = Date.now()) {
  let due = 0, fresh = 0, learning = 0, mastered = 0, reviews = 0;
  for (const card of deck) {
    const st = progress[card.id];
    if (isNew(st)) { fresh++; continue; }
    reviews += st.reviews;
    if (isDue(st, now)) due++;
    if (isMastered(st)) mastered++; else learning++;
  }
  return { total: deck.length, due, new: fresh, learning, mastered, reviews };
}
