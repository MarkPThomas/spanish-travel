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
// recall may use any response. Difficulty is the WORD alone (its SRS
// stage, 1-4) — the dial never switches anyone into listening or
// speaking, which need headphones/privacy. Harder modes instead add
// point weight on top of the word difficulty. Each of the three mode
// dimensions can be randomized per card with its own dice toggle;
// dice off means the manual toggles govern exactly and nothing
// changes automatically.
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

/** @typedef {{delivery: boolean, recall: boolean, response: boolean}} RandomizeModes */
export const DEFAULT_RANDOMIZE =
  { delivery: false, recall: false, response: false };
/** Legacy settings randomized only listening/speaking; migrate those
 *  toggles onto their dimensions. Explicit new keys win.
 *  @param {Partial<RandomizeModes> & {listening?: boolean,
 *    speaking?: boolean}|null|undefined} r @returns {RandomizeModes} */
export const normalizeRandomize = (r) => ({
  delivery: typeof r?.delivery === "boolean"
    ? r.delivery : r?.listening === true,
  recall: r?.recall === true,
  response: typeof r?.response === "boolean"
    ? r.response : r?.speaking === true });

/** Effective mode for one card. Dice off: the manual mode, exactly.
 *  Each dice randomizes its own dimension once per card: delivery is
 *  reading/listening, recall is aided/generation, and response is an
 *  even pick among the responses valid for the effective recall
 *  (choose/write/speak aided; write/speak generation, since
 *  generation cannot choose from a list). Never rolled by the dial.
 *  @param {Partial<SessionMode>|null|undefined} base
 *  @param {Partial<RandomizeModes>|null|undefined} randomize
 *  @param {() => number} [rng] @returns {SessionMode} */
export function rollSessionMode(base, randomize, rng = Math.random) {
  const m = normalizeSessionMode(base);
  const r = normalizeRandomize(randomize);
  const delivery = r.delivery
    ? (rng() < 0.5 ? "listening" : "reading") : m.delivery;
  const recall = r.recall
    ? (rng() < 0.5 ? "generation" : "aided") : m.recall;
  let response = m.response;
  if (r.response) {
    const valid = recall === "generation" ? ["write", "speak"] : RESPONSES;
    response = valid[Math.min(valid.length - 1,
      Math.max(0, Math.floor(rng() * valid.length)))];
  }
  return normalizeSessionMode({ delivery, recall, response });
}

// Intrinsic lexical difficulty: how hard the WORD itself is, 1-4,
// independent of SRS stage. A mature "hola" is still 1/4 and a brand
// new idiom is still 4/4; stage only says how well it is learned, so
// it must never set the difficulty or the points. The dial target
// selects words by this score; it never relabels the word that
// arrives (choosing 4 used to stamp "hola" as 4/4).
const CATEGORY_BASE = {
  travel: 1, colors: 1, counting: 1, dates: 1, food: 1.1,
  transport: 1.2, lodging: 1.2, directions: 1.2, units: 1.3,
  mountain: 1.5, weather: 1.5, body: 1.5, vehicles: 1.5,
  sports: 1.6, architecture: 1.7, nature: 1.7, manmade: 1.7,
  feelings: 1.7, medical: 1.9, altitude: 1.9, animals: 1.9,
  geometry: 2, mountaineering: 2.1, bones: 2.3, flora: 2.3,
  fauna: 2.3, grammar: 2.1, slang: 2.8, cussing: 3, idioms: 3.2,
};
const BASIC_WORDS = new Set(["hola", "gracias", "si", "no", "adios",
  "por favor", "buenos dias", "buenas tardes", "buenas noches",
  "perdon", "de nada", "bien", "mal", "hoy", "ayer", "manana"]);
const IRREGULAR_VERBS = new Set(["ser", "estar", "ir", "tener",
  "querer", "poder", "decir", "hacer", "saber", "ver", "dar",
  "salir", "venir", "poner", "conocer", "traer", "oir", "caer",
  "seguir", "perseguir", "construir", "fluir", "crecer", "florecer"]);
const STEM_CHANGE_VERBS = new Set(["pedir", "medir", "competir",
  "sentir", "sentirse", "contar", "calentar", "empezar", "volar",
  "morder", "perder", "soltar", "mover", "descender", "derretirse",
  "derretir", "teñir", "tenirse"]);
const GENDER_EXCEPTIONS = new Set(["el agua", "la mano", "el problema",
  "el dia", "el mapa", "la foto", "la moto", "el clima", "el tema",
  "el sistema", "la sal", "la flor", "el color", "el dolor"]);
const foldWord = (s) => String(s || "").toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/ñ/g, "n").trim();
/** Continuous intrinsic score behind the 1-4 bucket.
 *  @param {any} card @returns {number} */
export function lexicalDifficultyScore(card) {
  const es = String(card?.es || card || "");
  const folded = foldWord(es);
  if (BASIC_WORDS.has(folded)) return 1;
  let score = CATEGORY_BASE[card?.category] ?? 1.8;
  const words = folded.split(/\s+/).filter(Boolean);
  const letters = folded.replace(/[^a-zñ]/g, "");
  // Phrases and long words are intrinsically harder to produce.
  score += Math.min(1.2, Math.max(0, words.length - 1) * 0.45);
  if (letters.length <= 4) score -= 0.3;
  else if (letters.length >= 12) score += 0.9;
  else if (letters.length >= 9) score += 0.6;
  else if (letters.length >= 7) score += 0.3;
  const syllables = (folded.match(/[aeiou]+/g) || []).length;
  if (syllables >= 5) score += 0.3;
  // Marked sounds/spellings: accents, ñ, ll, rr, ch, silent h, j/g, qu.
  const marked = (es.toLowerCase().match(/[áéíóúñ]/g) || []).length +
    (folded.match(/ll|rr|ch/g) || []).length;
  score += Math.min(0.45, marked * 0.15);
  if (/^h/.test(folded) || /j|qu|gue|gui/.test(folded)) score += 0.15;
  // Cognates are easier: hotel, taxi, color, doctor, hospital.
  const enMain = foldWord(String(card?.en || "")
    .replace(/^the |^to /, "").split(/[\s/(),]/)[0]);
  const esMain = words.find((w) => !["el", "la", "los", "las", "un",
    "una"].includes(w)) || "";
  if (enMain.length >= 4 && esMain.length >= 4) {
    let same = 0;
    for (let i = 0; i < Math.min(enMain.length, esMain.length); i++)
      if (enMain[i] === esMain[i]) same++;
    if (same / Math.max(enMain.length, esMain.length) >= 0.7)
      score -= 0.5;
  }
  // Regional/slang register and variants add real-world difficulty.
  if (card?.country && card.country !== "general") score += 0.5;
  if (card?.variants?.length) score += 0.2;
  const infinitive = words[0] || "";
  if (IRREGULAR_VERBS.has(infinitive)) score += 0.6;
  else if (STEM_CHANGE_VERBS.has(infinitive)) score += 0.4;
  if (/(arse|erse|irse)$/.test(infinitive)) score += 0.3;
  if (/(cion|dad|tad|tud|miento)$/.test(esMain)) score += 0.4;
  if (GENDER_EXCEPTIONS.has(folded)) score += 0.5;
  // Grammar drills: tense/person intrinsic load, not SRS stage.
  if (card?.kind === "grammar") {
    score += { present: 0, command: 0.2, future: 0.3,
      preterite: 0.5, imperfect: 0.6 }[card.tense] ?? 0.3;
    if (card.person === "vos") score += 0.3;
    if (IRREGULAR_VERBS.has(card.verb)) score += 0.4;
  }
  return Math.max(1, Math.min(4, score));
}
/** Intrinsic word difficulty 1-4. Never SRS stage, never dial target.
 *  @param {any} card @returns {number} */
export const lexicalDifficulty = (card) =>
  Math.max(1, Math.min(4, Math.round(lexicalDifficultyScore(card))));

// Delivery/recall/response are mode point weights, not difficulty:
// points on offer = intrinsic word difficulty + mode weight (1-8),
// so harder modes pay more without the dial forcing anyone into them.
export const DELIVERY_WEIGHT = { reading: 0, listening: 1 };
export const RECALL_WEIGHT = { aided: 0, generation: 1 };
export const RESPONSE_WEIGHT = { choose: 0, write: 1, speak: 2 };
export const MAX_DIFFICULTY = 4;
export const MAX_POINTS = 8;
// Back-compat aliases (weights, not difficulty).
export const DELIVERY_DIFFICULTY = DELIVERY_WEIGHT;
export const RECALL_DIFFICULTY = RECALL_WEIGHT;
export const RESPONSE_DIFFICULTY = RESPONSE_WEIGHT;

/** Persisted dial target (1-4), or null when the learner has not set
 *  one. It sticks across cards and sessions like the mode toggles —
 *  clearing it on advance made the value reset to 1 on the next word.
 *  @param {unknown} value @returns {number|null} */
export function normalizeWordDifficultyTarget(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 1 && n <= MAX_DIFFICULTY ? n : null;
}

/** @param {any} card deck/grammar card (or bare Spanish string)
 *  @param {Partial<SessionMode>|null|undefined} mode
 *  Word difficulty is intrinsic to the card: SRS stage and the dial
 *  target never relabel it, so "hola" is 1/4 even when mature or
 *  when the learner dragged the dial to 4. */
export function difficultyBreakdown(card, mode) {
  const m = normalizeSessionMode(mode);
  const word = lexicalDifficulty(card);
  const delivery = DELIVERY_WEIGHT[m.delivery];
  const recall = RECALL_WEIGHT[m.recall];
  const response = RESPONSE_WEIGHT[m.response];
  const modeWeight = delivery + recall + response;
  return { word, difficulty: word, delivery, recall, response, modeWeight,
    points: word + modeWeight, total: word, max: MAX_DIFFICULTY,
    maxPoints: MAX_POINTS, mode: m };
}

/** Point weight contributed by the mode alone (0-4).
 *  @param {Partial<SessionMode>|null|undefined} mode */
export function modeWeight(mode) {
  const m = normalizeSessionMode(mode);
  return DELIVERY_WEIGHT[m.delivery] + RECALL_WEIGHT[m.recall] +
    RESPONSE_WEIGHT[m.response];
}
export const modeDifficulty = modeWeight;

// Dual-needle dial drag: the black needle stays on the current
// question; dragging a finger left-to-right across the dial moves the
// blue future needle harder, right-to-left moves it easier. The future
// needle follows the drag continuously (animated), then snaps to the
// nearest whole difficulty step and sticks when the press ends.
// Sensitivity: 21px per step puts the full word range (1 to 4, three
// steps) in a 63px swipe — inside the center-to-edge distance of the
// 138px dial, so either extreme is reachable in one drag.
export const DIFFICULTY_DRAG_STEP_PX = 21;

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
/** Achievable next-word difficulties: always the full 1-4 word scale;
 *  the plan picks the closest queued word when a stage is absent.
 *  @param {any[]} entries @returns {{min: number, max: number}|null} */
export function difficultyRange(entries) {
  if (!entries?.length) return null;
  return { min: 1, max: MAX_DIFFICULTY };
}

/** Plan the next question for a target WORD difficulty (1-4): bring
 *  the queued entry whose intrinsic lexical difficulty is closest
 *  forward. SRS stage plays no part: a mature "hola" (1/4) never
 *  satisfies a target of 4, and a new idiom (4/4) does. The mode is
 *  never touched — delivery/recall/response change only by their
 *  manual toggles or dice, never by dragging difficulty.
 *  @param {{stage?: string, card?: any}[]} entries
 *  @param {number} target
 *  @returns {{index: number, total: number, stage: string,
 *    target: number, exact: boolean}|null} */
export function planNextDifficulty(entries, target) {
  if (!entries?.length) return null;
  const wanted = Math.max(1, Math.min(MAX_DIFFICULTY,
    Math.round(Number(target) || 1)));
  let best = null;
  entries.forEach((entry, index) => {
    const total = lexicalDifficulty(entry.card);
    // Tie-break on the continuous score toward the dragged direction.
    const score = lexicalDifficultyScore(entry.card);
    const tie = wanted > total ? -score
      : wanted < total ? score : Math.abs(score - wanted);
    const rank = [Math.abs(total - wanted), tie, index];
    if (!best || rank[0] < best.rank[0] ||
        (rank[0] === best.rank[0] && (rank[1] < best.rank[1] ||
          (rank[1] === best.rank[1] && rank[2] < best.rank[2]))))
      best = { index, total, stage: entry.stage || "", rank };
  });
  return best && { index: best.index, total: best.total,
    stage: best.stage, target: wanted, exact: best.total === wanted };
}

/** Dial label: once the learner drags, the value shown is the TARGET
 *  they selected — never the closest queued word. (Bug: the label
 *  read "Next 1/4" no matter how far the blue needle was dragged,
 *  because it displayed the plan's closest word instead of the
 *  dragged target; the preview line names that closest word.)
 *  @param {number} currentTotal @param {number|null} pending
 *  @param {{total: number}|null} plan @returns {string} */
export function nextDifficultyLabel(currentTotal, pending, plan) {
  if (!plan) return `Word ${currentTotal}/4 · Next —`;
  if (pending === null || pending === undefined)
    return `Word ${currentTotal}/4 · Next ${plan.total}/4`;
  const selected = Math.max(1, Math.min(MAX_DIFFICULTY,
    snapDifficultyPending(pending)));
  return `Word ${currentTotal}/4 · Next target ${selected}/4`;
}

/** @param {ReturnType<typeof difficultyBreakdown>} d @returns {string} */
export const difficultyText = (d) =>
  `Word difficulty ${d.word}/4 · ${d.points} pts ` +
  `(mode weight +${d.modeWeight}: ${SESSION_MODE_LABELS[d.mode.delivery]} ` +
  `+${d.delivery} · ${SESSION_MODE_LABELS[d.mode.recall]} +${d.recall} · ` +
  `${SESSION_MODE_LABELS[d.mode.response]} +${d.response})`;

// --- Mode analytics --------------------------------------------------------
// Every answered card is tallied by delivery, recall, response, and
// the full combo, so the profile (and lesson planning) can see which
// modes are used, neglected, or weak — e.g. listening never attempted
// without headphones, or speaking lagging reading.
const emptyModeStat = () => ({ attempts: 0, correct: 0, partial: 0,
  missed: 0, scoreSum: 0, earned: 0, possible: 0, lastUsedAt: null });
export const emptyModeAnalytics = () => ({ delivery: {}, recall: {},
  response: {}, combo: {}, total: 0 });
const bumpStat = (bucket, key, result, points, now) => {
  const st = bucket[key] || (bucket[key] = emptyModeStat());
  st.attempts += 1;
  st[result.outcome] = (st[result.outcome] || 0) + 1;
  st.scoreSum = round2(st.scoreSum + result.score);
  st.earned = round2(st.earned + result.score * points);
  st.possible += points;
  st.lastUsedAt = now;
};
/** @param {any} analytics @param {Partial<SessionMode>} mode
 *  @param {{score: number, outcome: string}} result @param {number} points
 *  @param {number} [now] @returns {any} new analytics (input untouched) */
export function recordModeResult(analytics, mode, result, points, now = Date.now()) {
  const a = structuredClone(analytics || emptyModeAnalytics());
  for (const dim of ["delivery", "recall", "response", "combo"])
    if (!a[dim]) a[dim] = {};
  const m = normalizeSessionMode(mode);
  bumpStat(a.delivery, m.delivery, result, points, now);
  bumpStat(a.recall, m.recall, result, points, now);
  bumpStat(a.response, m.response, result, points, now);
  bumpStat(a.combo, `${m.delivery}/${m.recall}/${m.response}`, result, points, now);
  a.total = (a.total || 0) + 1;
  return a;
}
/** Rows for profile display: one per mode value, weakest first within
 *  each dimension; unused modes included so neglect is visible.
 *  @param {any} analytics */
export function modeAnalyticsSummary(analytics) {
  const a = analytics || emptyModeAnalytics();
  const dims = [["delivery", DELIVERIES], ["recall", RECALLS],
    ["response", RESPONSES]];
  return dims.flatMap(([dim, values]) => values.map((value) => {
    const st = a[dim]?.[value] || emptyModeStat();
    return { dimension: dim, value, label: SESSION_MODE_LABELS[value],
      attempts: st.attempts, correct: st.correct, partial: st.partial,
      missed: st.missed,
      accuracy: st.attempts ? Math.round(100 * st.scoreSum / st.attempts) : null,
      earned: st.earned, possible: st.possible, lastUsedAt: st.lastUsedAt };
  }).sort((x, y) => (x.accuracy ?? -1) - (y.accuracy ?? -1)));
}
/** Lesson-planning advice from mode analytics: name neglected and
 *  weak modes so trip lessons can schedule them when the setting
 *  allows (headphones/privacy for listening/speaking).
 *  @param {any} analytics @returns {string} */
export function modeLessonAdvice(analytics) {
  const rows = modeAnalyticsSummary(analytics);
  if (!rows.some((r) => r.attempts))
    return "No mode analytics yet — answer a few cards and this will " +
      "track which delivery/recall/response modes you use and how they go.";
  const neglected = rows.filter((r) => !r.attempts).map((r) => r.label);
  const weak = rows.filter((r) => r.attempts >= 3 && r.accuracy < 60)
    .map((r) => `${r.label} (${r.accuracy}%)`);
  const parts = [];
  if (neglected.length)
    parts.push(`Not tried yet: ${neglected.join(", ")} — schedule when ` +
      "the setting allows (headphones/privacy for listening/speaking), " +
      "or turn on its 🎲 dice to mix it in.");
  if (weak.length)
    parts.push(`Weakest modes: ${weak.join(", ")} — lessons should ` +
      "weight these until they catch up.");
  return parts.join(" ") ||
    "All modes in use and none lagging — keep the mix as is.";
}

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
