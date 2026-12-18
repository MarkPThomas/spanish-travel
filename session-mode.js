// @ts-check
/**
 * @typedef {{delivery: string, recall: string, response: string}} SessionMode
 * @typedef {{earned: number, possible: number, correct: number,
 *   partial: number, missed: number, streak: number}} ScoreCounter
 */
// Session modes — pure module, no DOM/storage.
//
// The flashcard session is controlled by three orthogonal toggles the
// learner can flip mid-session:
//   delivery  reading | listening   (how the prompt arrives)
//   recall    aided | generation    (Spanish shown/heard -> meaning, or
//                                    meaning given -> produce Spanish)
//   response  choose | write | speak (exactly one answer surface)
// Generation is production from scratch, so it cannot be answered from a
// list: choosing Generation moves a Choose response to Write. Aided
// recall may use any response. Difficulty is the sum of the word's SRS
// stage, the delivery, the recall type, and the response mode, and the
// session score counter awards that many points scaled by how well the
// answer matched (partial credit for near writing/speaking).
import { compareTranscript, normalizeText } from "./speech.js";

export const DELIVERIES = ["reading", "listening"];
export const RECALLS = ["aided", "generation"];
// Mark's rule: whenever aided recall presents a list, it always has
// exactly five choices (the answer plus four distractors).
export const AIDED_RECALL_CHOICES = 5;
export const RESPONSES = ["choose", "write", "speak"];
/** @type {SessionMode} */
export const DEFAULT_SESSION_MODE = { delivery: "reading", recall: "aided", response: "choose" };
export const SESSION_MODE_LABELS = {
  reading: "Reading", listening: "Listening",
  aided: "Aided recall", generation: "Generation",
  choose: "Choose", write: "Write", speak: "Speak",
};

/** @param {Partial<SessionMode>|null|undefined} mode @returns {SessionMode} */
export function normalizeSessionMode(mode) {
  const delivery = DELIVERIES.includes(mode?.delivery || "")
    ? /** @type {string} */ (mode?.delivery) : DEFAULT_SESSION_MODE.delivery;
  const recall = RECALLS.includes(mode?.recall || "")
    ? /** @type {string} */ (mode?.recall) : DEFAULT_SESSION_MODE.recall;
  let response = RESPONSES.includes(mode?.response || "")
    ? /** @type {string} */ (mode?.response) : DEFAULT_SESSION_MODE.response;
  // No list to lean on in generation: production is written or spoken.
  if (recall === "generation" && response === "choose") response = "write";
  return { delivery, recall, response };
}

// Word difficulty comes from the card's SRS stage; each harder delivery,
// recall type, and response adds its step. Total 1 (new word, read,
// aided, choose) to 8 (mature word, heard, generated, spoken).
export const WORD_DIFFICULTY = { new: 1, young: 2, learning: 3, mature: 4 };
export const DELIVERY_DIFFICULTY = { reading: 0, listening: 1 };
export const RECALL_DIFFICULTY = { aided: 0, generation: 1 };
export const RESPONSE_DIFFICULTY = { choose: 0, write: 1, speak: 2 };
export const MAX_DIFFICULTY = 8;

/** @param {string} stage @param {Partial<SessionMode>|null|undefined} mode
 *  @param {number} [boost] extra challenge steps (0-3) the dial adds
 *  when word + mode alone cannot reach the target total: 1 = no
 *  hints, 2 = also no listen/replay, 3 = also exact-only scoring. */
export function difficultyBreakdown(stage, mode, boost = 0) {
  const m = normalizeSessionMode(mode);
  const word = WORD_DIFFICULTY[stage] ?? 1;
  const delivery = DELIVERY_DIFFICULTY[m.delivery];
  const recall = RECALL_DIFFICULTY[m.recall];
  const response = RESPONSE_DIFFICULTY[m.response];
  const b = Math.max(0, Math.min(3, Math.trunc(boost || 0)));
  return { word, delivery, recall, response, boost: b,
    total: word + delivery + recall + response + b,
    max: MAX_DIFFICULTY, mode: m };
}

/** Difficulty contributed by the mode alone (0-4), before word stage.
 *  @param {Partial<SessionMode>|null|undefined} mode */
export function modeDifficulty(mode) {
  const m = normalizeSessionMode(mode);
  return DELIVERY_DIFFICULTY[m.delivery] + RECALL_DIFFICULTY[m.recall] +
    RESPONSE_DIFFICULTY[m.response];
}

// Dual-needle dial drag: the black needle stays on the current
// question; dragging a finger left-to-right across the dial moves the
// blue future needle harder, right-to-left moves it easier. The future
// needle follows the drag continuously (animated), then snaps to the
// nearest whole difficulty step and sticks when the press ends.
// Sensitivity: 9px per step puts the full 1-to-8 target range in a
// 63px swipe — inside the center-to-edge distance of the 138px dial,
// so either extreme is reachable in one drag from where the finger
// naturally lands.
export const DIFFICULTY_DRAG_STEP_PX = 9;

/** Fractional pending step while dragging, clamped to the mode range.
 *  @param {number} startPending @param {number} deltaX
 *  @param {number} minPending @param {number} maxPending
 *  @param {number} [stepPx] @returns {number} */
export function difficultyDragPending(startPending, deltaX, minPending,
    maxPending, stepPx = DIFFICULTY_DRAG_STEP_PX) {
  const raw = (Number(startPending) || 0) +
    (Number(deltaX) || 0) / Math.max(1, stepPx);
  return Math.max(minPending, Math.min(maxPending, raw));
}

/** Whole difficulty step the future needle sticks at on release.
 *  @param {number} pending @returns {number} */
export const snapDifficultyPending = (pending) =>
  Math.round(Number(pending) || 0);
const ALL_MODES = DELIVERIES.flatMap((delivery) =>
  RECALLS.flatMap((recall) => RESPONSES.map((response) =>
    normalizeSessionMode({ delivery, recall, response }))))
  .filter((m, i, all) => all.findIndex((x) =>
    x.delivery === m.delivery && x.recall === m.recall &&
    x.response === m.response) === i);
/** Step the mode easier/harder by `delta` difficulty points for the
 *  NEXT question, changing as few toggles as possible (response first,
 *  then recall, then delivery). Clamped to the 0-4 mode range, so the
 *  current question and its score are never touched by queuing this.
 *  @param {Partial<SessionMode>|null|undefined} mode @param {number} delta
 *  @returns {SessionMode} */
export function adjustSessionMode(mode, delta) {
  const base = normalizeSessionMode(mode);
  const target = Math.max(0, Math.min(4,
    modeDifficulty(base) + Math.trunc(delta || 0)));
  const cost = (m) => (m.response !== base.response ? 1 : 0) +
    (m.recall !== base.recall ? 2 : 0) +
    (m.delivery !== base.delivery ? 3 : 0);
  return ALL_MODES.filter((m) => modeDifficulty(m) === target)
    .sort((a, b) => cost(a) - cost(b))[0] || base;
}

/** Achievable next-question totals from a pool of queued entries.
 *  Word stage contributes 1-4, mode 0-4, and boost 0-3 fills any
 *  remaining gap, so the dial can always reach 8 (a new word at the
 *  hardest mode + boost 3) instead of stopping at 5.
 *  @param {{stage: string}[]} entries @returns {{min: number, max: number}|null} */
export function difficultyRange(entries) {
  if (!entries?.length) return null;
  const words = entries.map((e) => WORD_DIFFICULTY[e.stage] ?? 1);
  return { min: Math.min(...words), max: MAX_DIFFICULTY };
}

/** Plan the next question for a target total difficulty (1-8): pick
 *  the queued entry + session mode whose word stage + mode lands on
 *  (or closest to) the target. This is what lets the blue needle go
 *  past 5 — dragging harder brings a harder-stage word forward
 *  instead of only hardening the mode on an arbitrary new word.
 *  Exact total first, then earliest queued entry, then fewest mode
 *  changes from the current toggles.
 *  @param {{stage: string}[]} entries
 *  @param {Partial<SessionMode>|null|undefined} baseMode
 *  @param {number} target
 *  @returns {{index: number, mode: SessionMode, total: number,
 *    stage: string, boost: number}|null} */
export function planNextDifficulty(entries, baseMode, target) {
  if (!entries?.length) return null;
  const base = normalizeSessionMode(baseMode);
  const wanted = Math.max(1, Math.min(MAX_DIFFICULTY,
    Math.round(Number(target) || 1)));
  const modeCost = (m) => (m.response !== base.response ? 1 : 0) +
    (m.recall !== base.recall ? 2 : 0) +
    (m.delivery !== base.delivery ? 3 : 0);
  let best = null;
  entries.forEach((entry, index) => {
    for (const mode of ALL_MODES) {
      for (let boost = 0; boost <= 3; boost++) {
        const total = difficultyBreakdown(entry.stage, mode, boost).total;
        if (total > MAX_DIFFICULTY) continue;
        // Exact total first; prefer no boost (harder word/mode first),
        // then earliest queued entry, then fewest mode changes.
        const rank = [Math.abs(total - wanted), boost, index, modeCost(mode)];
        if (!best || rank.some((v, i) => v !== best.rank[i] &&
            rank.slice(0, i).every((u, j) => u === best.rank[j]) &&
            v < best.rank[i]))
          best = { index, mode, total, stage: entry.stage, boost, rank };
      }
    }
  });
  return best && { index: best.index, mode: best.mode,
    total: best.total, stage: best.stage, boost: best.boost };
}

/** @param {ReturnType<typeof difficultyBreakdown>} d @returns {string} */
export const difficultyText = (d) =>
  `Word ${d.word} · ${SESSION_MODE_LABELS[d.mode.delivery]} +${d.delivery} · ` +
  `${SESSION_MODE_LABELS[d.mode.recall]} +${d.recall} · ` +
  `${SESSION_MODE_LABELS[d.mode.response]} +${d.response}` +
  (d.boost ? ` · Boost +${d.boost}` : "");

// Closest existing drill format, for profile areas/domains and the SRS
// grade weight. The session-mode label shown to the learner is built
// from the toggles themselves, not from this mapping.
/** @param {Partial<SessionMode>|null|undefined} mode @returns {string} */
export function formatForSessionMode(mode) {
  const m = normalizeSessionMode(mode);
  if (m.recall === "generation")
    return m.delivery === "listening"
      ? (m.response === "speak" ? "hear-en-speak" : "hear-en-write")
      : (m.response === "speak" ? "speak" : "en-es");
  if (m.delivery === "listening")
    return m.response === "speak" ? "hear-speak" : "hear-mean";
  return m.response === "choose" ? "select"
    : m.response === "speak" ? "read-speak" : "es-en";
}

// --- Dynamic scoring -------------------------------------------------------
// No "how hard was that?" self-grade: the answer itself is scored.
// Choose is exact-or-not. Writing/speaking from scratch earn partial
// credit for a near match (similarity to the best target), so a typo or
// a mostly-right spoken form counts for something without counting as
// known. Hints shave the score. The derived SRS grade follows the score.
const round2 = (/** @type {number} */ n) => Math.round(n * 100) / 100;

/** @param {{targets: string[], attempt: string, response?: string,
 *   recall?: string, hints?: number, accentOnly?: boolean}} args
 *  @returns {{attempted: boolean, score: number, outcome: string,
 *    grade: string, exact: boolean}} */
export function scoreAttempt({ targets, attempt, response = "write",
  recall = "aided", hints = 0, accentOnly = false, exactOnly = false }) {
  const a = normalizeText(attempt);
  if (!a) return { attempted: false, score: 0, outcome: "missed",
    grade: "again", exact: false };
  const clean = (targets || []).map((t) => normalizeText(t)).filter(Boolean);
  const exact = clean.includes(a);
  let score = 0;
  if (exact) score = accentOnly ? 0.75 : 1;
  else if (response !== "choose") {
    for (const t of clean) {
      const contained = (t.includes(a) && a.length >= 4) || a.includes(t);
      const similar = compareTranscript(t, a).score;
      score = Math.max(score, contained ? Math.max(0.85, similar) : similar);
    }
    if (score < 0.45) score = 0; // unrelated answer: no partial credit
    else score = Math.min(score, 0.94); // near is partial, never full
  }
  if (exactOnly) score = exact && !accentOnly ? 1 : 0;
  score = round2(Math.max(0, score - 0.1 * Math.max(0, hints)));
  const outcome = score >= 0.95 ? "correct" : score >= 0.45 ? "partial" : "missed";
  const grade = score >= 0.95
    ? (recall === "generation" || response !== "choose" ? "easy" : "good")
    : score >= 0.7 ? "good" : score >= 0.45 ? "hard" : "again";
  return { attempted: true, score, outcome, grade, exact: exact && !accentOnly };
}

/** @returns {ScoreCounter} */
export const emptyScore = () => ({ earned: 0, possible: 0, correct: 0,
  partial: 0, missed: 0, streak: 0 });

/** @param {ScoreCounter} counter @param {number} score 0..1
 *  @param {number} points difficulty points on offer
 *  @returns {ScoreCounter} */
export function applyScore(counter, score, points) {
  const c = { ...emptyScore(), ...(counter || {}) };
  const outcome = score >= 0.95 ? "correct" : score >= 0.45 ? "partial" : "missed";
  c.earned = round2(c.earned + score * points);
  c.possible += points;
  c[outcome] += 1;
  c.streak = outcome === "missed" ? 0 : c.streak + 1;
  return c;
}

/** @param {ScoreCounter} counter @returns {string} */
export const scoreText = (counter) => {
  const c = { ...emptyScore(), ...(counter || {}) };
  const earned = Number.isInteger(c.earned) ? String(c.earned) : c.earned.toFixed(1);
  return `Score ${earned}/${c.possible} · ${c.correct}✓ ${c.partial}◐ ${c.missed}✗` +
    (c.streak > 1 ? ` · streak ${c.streak}` : "");
};
