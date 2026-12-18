// @ts-check
/**
 * @typedef {'reading_writing'|'hearing'|'speaking'} Area
 * @typedef {Record<string, number>} AreaScores
 * @typedef {{prompt: string, response: string, area: string,
 *   areas: string[], difficulty: number, label: string, mode?: string,
 *   modeOrder?: number, promptChannel?: string, promptLang?: string,
 *   support?: string, generation?: string}} FormatMeta
 * @typedef {{ttsRate: number, autoAdvance: boolean,
 *   sessionMode: import('./session-mode.js').SessionMode,
 *   randomize: import('./session-mode.js').RandomizeModes,
 *   wordDifficultyTarget: number|null}} ModalitySettings
 * @typedef {import('./srs.js').CardState} CardState
 */
// Three-area modality design — pure module, no DOM/storage.
//
// Areas: reading_writing, hearing, speaking. Every drill format is a
// prompt-modality → response-modality cell in the matrix below, with a
// difficulty tier. A card only unlocks harder cells as its SRS stage
// (and, optionally, the learner's proficiency in that area) rises:
//
//   tier 1  read ES  → select EN     (select)      recognition (multiple choice)
//           read ES  → write EN      (es-en)       written recall
//   tier 2  read ES  → write ES      (cloze)       context completion
//           hear ES  → write ES      (listen)      dictation (easier hearing)
//           read ES  → speak ES      (read-speak)  pronunciation (easier speaking)
//   tier 3  read EN  → write ES      (en-es)       written production
//           hear EN  → write ES      (hear-en-write) audio-English prompt
//           hear ES  → write EN      (hear-mean)   comprehension, no transcript
//           read EN  → speak ES      (speak)       spoken production (written prompt)
//   tier 4  hear ES  → speak ES      (hear-speak)  hardest: no text anywhere —
//                                                 hear it, say it back/respond
//           hear EN  → speak ES      (hear-en-speak) interpret aloud
//
// RESPONSE-MODE LADDER (what the learner must produce, easy→hard):
//   1 recognition-select → 2 written recall EN → 3 written production ES
//   → 4 spoken production ES. Prompt channel varies independently:
//   written ES / written EN / audio ES / audio EN (English TTS prompt,
//   Spanish answer). Scaffolded variants (cloze context, dictation,
//   read-aloud text) sit a tier below their unscaffolded mode-mates, so a
//   mode can appear in scaffolded form before it is demanded bare.
//
// SRS stage caps the tier: new ≤1, young ≤2, learning ≤3, mature ≤4.
// Area proficiency ≥55 unlocks one tier early (never for brand-new cards,
// never above 4); low proficiency never demotes below the stage cap, so a
// weak area still gets its stage-appropriate practice. Within the unlocked
// pool, formats rotate per review (learn.js) and consecutive cards avoid
// repeating format/area where the pool allows — modality interleaving on
// top of category interleaving.
//
// TTS speed is part of difficulty: the user's rate setting (0.6–1.0×,
// never above native) is the mature-card ceiling; younger cards are
// spoken slower (stage offset), and optional auto-advance raises the
// ceiling toward native as hearing proficiency rises. See speech.js for
// the labelled levels and clamping.
import { clampRate, DEFAULT_RATE } from "./speech.js";
import { DEFAULT_SESSION_MODE, normalizeSessionMode,
  DEFAULT_RANDOMIZE, normalizeRandomize,
  normalizeWordDifficultyTarget } from "./session-mode.js";
import { STAGES, stageFor } from "./srs.js";
export { STAGES, stageFor };

/** @type {Area[]} */
export const AREAS = ["reading_writing", "hearing", "speaking"];
/** @type {Record<string, string>} */
export const AREA_LABELS = {
  reading_writing: "Reading+Writing",
  hearing: "Hearing",
  speaking: "Speaking",
};
// Decay half-lives per area (days): print skills rust slower than ears/mouth.
/** @type {Record<string, number>} */
export const AREA_HALF_LIFE_DAYS = { reading_writing: 45, hearing: 30, speaking: 30 };

// format id → matrix cell. `area` is the primary area the grade feeds;
// `areas` lists every area exercised (hear-speak trains hearing+speaking).
/** @type {Array<{id: string, order: number, label: string}>} */
export const RESPONSE_MODES = [
  { id: "select", order: 1, label: "Recognition — select the answer" },
  { id: "write-en", order: 2, label: "Written recall — English" },
  { id: "write-es", order: 3, label: "Written production — Spanish" },
  { id: "speak-es", order: 4, label: "Spoken production — Spanish" },
];
/** @type {(id: string|undefined)
 *    => {id: string, order: number, label: string}|undefined} */
export const modeMeta = (id) => RESPONSE_MODES.find((m) => m.id === id);
/** @type {Record<string, string>} */
const MODE_OF = { select: "select", "es-en": "write-en", "hear-mean": "write-en",
  cloze: "write-es", listen: "write-es", "en-es": "write-es",
  "hear-en-write": "write-es", "read-speak": "speak-es", speak: "speak-es",
  "hear-speak": "speak-es", "hear-en-speak": "speak-es" };
// Prompt channel: written-es | written-en | audio-es | audio-en.
/** @type {Record<string, string>} */
const CHANNEL_OF = { select: "written-es", "es-en": "written-es",
  cloze: "written-es", "read-speak": "written-es", "en-es": "written-en",
  speak: "written-en", listen: "audio-es", "hear-mean": "audio-es",
  "hear-speak": "audio-es", "hear-en-write": "audio-en",
  "hear-en-speak": "audio-en" };

// Aided recall vs pure generation — explicit axis, independent of tier.
// Aided: the Spanish form (or options/context) is in front of you and you
// recognize/complete/echo it. Pure: only the meaning/prompt is given and
// the Spanish must be generated from scratch. Familiar cards migrate
// aided → pure; hints (learn.js hintFor) temporarily move a pure card
// back toward aided, at a grade-weight cost.
/** @type {Record<string, string>} */
export const SUPPORT_OF = { select: "aided", "es-en": "aided",
  cloze: "aided", listen: "aided", "read-speak": "aided",
  "hear-mean": "aided", "hear-speak": "aided", "en-es": "pure",
  speak: "pure", "hear-en-write": "pure", "hear-en-speak": "pure" };
/** @type {Record<string, string>} */
export const SUPPORT_LABELS = { aided: "Aided recall", pure: "Pure generation" };

/** @type {Record<string, FormatMeta>} */
export const FORMAT_MATRIX = {
  "select":     { prompt: "reading", response: "select",   area: "reading_writing", areas: ["reading_writing"], difficulty: 1, label: "Read → select the meaning" },
  "es-en":      { prompt: "reading", response: "writing",  area: "reading_writing", areas: ["reading_writing"], difficulty: 1, label: "Read → write the meaning" },
  "cloze":      { prompt: "reading", response: "writing",  area: "reading_writing", areas: ["reading_writing"], difficulty: 2, label: "Read → complete the phrase" },
  "listen":     { prompt: "hearing", response: "writing",  area: "hearing",         areas: ["hearing"],         difficulty: 2, label: "Hear → type what you heard" },
  "read-speak": { prompt: "reading", response: "speaking", area: "speaking",        areas: ["speaking"],        difficulty: 2, label: "Read → say it aloud" },
  "en-es":      { prompt: "reading", response: "writing",  area: "reading_writing", areas: ["reading_writing"], difficulty: 3, label: "Read English → write Spanish" },
  "hear-mean":  { prompt: "hearing", response: "writing",  area: "hearing",         areas: ["hearing"],         difficulty: 3, label: "Hear → write the meaning" },
  "speak":      { prompt: "reading", response: "speaking", area: "speaking",        areas: ["speaking"],        difficulty: 3, label: "Read English → say it in Spanish" },
  "hear-en-write": { prompt: "hearing", response: "writing", area: "reading_writing", areas: ["reading_writing"], difficulty: 3, label: "Hear English → write Spanish" },
  "hear-speak": { prompt: "hearing", response: "speaking", area: "speaking",        areas: ["hearing", "speaking"], difficulty: 4, label: "Hear → say it back (no text)" },
  "hear-en-speak": { prompt: "hearing", response: "speaking", area: "speaking",     areas: ["speaking"],        difficulty: 4, label: "Hear English → say it in Spanish" },
};
for (const [id, meta] of Object.entries(FORMAT_MATRIX)) {
  meta.mode = MODE_OF[id];
  meta.modeOrder = modeMeta(meta.mode).order;
  meta.promptChannel = CHANNEL_OF[id];
  meta.promptLang = meta.promptChannel.endsWith("-en") ? "en" : "es";
  meta.support = SUPPORT_OF[id];
  meta.generation = meta.support;
}
// Canonical easy→hard order (tier, then matrix reading order).
/** @type {string[]} */
export const FORMATS = Object.keys(FORMAT_MATRIX)
  .sort((a, b) => FORMAT_MATRIX[a].difficulty - FORMAT_MATRIX[b].difficulty);
/** @type {Record<string, string>} */
export const FORMAT_LABELS = Object.fromEntries(
  FORMATS.map((f) => [f, FORMAT_MATRIX[f].label]));
/** @type {(format: string) => FormatMeta} */
export const formatMeta = (format) => FORMAT_MATRIX[format] || FORMAT_MATRIX["es-en"];
/** @type {(format: string) => string[]} */
export const areasForFormat = (format) => [...formatMeta(format).areas];
// Spanish-hearing prompt (feeds Hearing area/domain). Audio-English
// prompts are audio, but they don't train Spanish listening.
/** @type {(format: string) => boolean} */
export const isHearingPrompt = (format) =>
  formatMeta(format).prompt === "hearing" && formatMeta(format).promptLang === "es";
/** @type {(format: string) => boolean} */
export const isAudioPrompt = (format) => formatMeta(format).prompt === "hearing";
/** @type {(format: string) => boolean} */
export const isSpeakingResponse = (format) => formatMeta(format).response === "speaking";

// --- SRS stage ---------------------------------------------------------------
// Stage lives in srs.js and persists on the card state (success raises,
// lapse demotes one step — mature slips to learning, not young).
/** @type {Record<string, number>} */
export const STAGE_MAX_DIFFICULTY = { new: 1, young: 2, learning: 3, mature: 4 };
export const PROFICIENCY_UNLOCK_SCORE = 55;

/** @param {string} stage @param {number|null} [areaScore]
 *  @returns {number} */
export function maxDifficulty(stage, areaScore = null) {
  let cap = STAGE_MAX_DIFFICULTY[stage] ?? 1;
  if (stage !== "new" && areaScore !== null && areaScore >= PROFICIENCY_UNLOCK_SCORE)
    cap = Math.min(4, cap + 1); // strong area unlocks one tier early
  return cap;
}

// Formats a card may use right now, easy→hard. areaScores:
// {reading_writing, hearing, speaking} 0–100 (optional).
/** @param {CardState|null|undefined} state
 *  @param {AreaScores|null} [areaScores] @returns {string[]} */
export function eligibleFormats(state, areaScores = null) {
  const stage = stageFor(state);
  return FORMATS.filter((f) => {
    const meta = FORMAT_MATRIX[f];
    const score = areaScores ? areaScores[meta.area] ?? null : null;
    return meta.difficulty <= maxDifficulty(stage, score);
  });
}

// Weighted rotation pool: as a card matures its formats do not merely
// unlock harder cells, the mix itself shifts up — mature cards mostly
// draw tier 3–4 (pure generation heavy) with an occasional tier-2 aided
// rep, and recognition-select drops out entirely. Young cards still get
// aided reps; learning cards straddle. Deterministic rotation over this
// list happens in learn.js formatFor.
/** @type {Record<string, Record<number, number>>} */
const TIER_WEIGHTS = { new: {1:1}, young: {1:2, 2:3},
  learning: {1:1, 2:2, 3:3}, mature: {2:1, 3:3, 4:3} };
/** @param {CardState|null|undefined} state
 *  @param {AreaScores|null} [areaScores] @returns {string[]} */
export function formatPool(state, areaScores = null) {
  const weights = TIER_WEIGHTS[stageFor(state)];
  const pool = [];
  for (const f of eligibleFormats(state, areaScores)) {
    const w = weights[FORMAT_MATRIX[f].difficulty] || 0;
    for (let i = 0; i < w; i++) pool.push(f);
  }
  return pool.length ? pool : eligibleFormats(state, areaScores);
}
/** @type {(state: CardState|null|undefined,
 *    areaScores?: AreaScores|null) => string[]} */
export const preferredFormats = (state, areaScores = null) =>
  [...new Set(formatPool(state, areaScores))];

// --- SRS grade weighting by mode -------------------------------------------
// Success in a harder mode is stronger evidence than success in an easier
// one, so it earns a longer interval; failure in an easy mode is stronger
// negative evidence, so it costs more ease. Weight by difficulty tier:
//   tier 1 (select/write-EN recognition) 0.85 · tier 2 1.00 ·
//   tier 3 (written ES / spoken w/ written prompt) 1.15 · tier 4 1.30
// srs.review applies: success interval × weight; Again ease-drop ÷ weight.
/** @type {(format: string) => number} */
export const gradeWeight = (format) =>
  Math.round((0.85 + 0.15 * (formatMeta(format).difficulty - 1)) * 100) / 100;
// Each hint taken moves pure generation toward aided recall, so it
// discounts the evidence: ×0.85 per hint, floored at ×0.60.
/** @type {(hints?: number) => number} */
export const hintFactor = (hints = 0) =>
  Math.max(0.6, Math.round(0.85 ** Math.max(0, hints) * 100) / 100);
/** @type {(format: string, hints?: number) => number} */
export const effectiveGradeWeight = (format, hints = 0) =>
  Math.round(gradeWeight(format) * hintFactor(hints) * 100) / 100;

// Manual override: step one format easier/harder in the canonical
// easy→hard order, regardless of the stage cap (the learner may always
// ask for more or less). Returns the same format at either end.
/** @param {string} format @param {number} direction @returns {string} */
export function stepFormat(format, direction) {
  const i = FORMATS.indexOf(format);
  const j = Math.min(FORMATS.length - 1, Math.max(0, i + Math.sign(direction)));
  return FORMATS[j];
}

// --- TTS rate progression ------------------------------------------------------
// Settings: {ttsRate (user ceiling), autoAdvance (bool)}. Effective ceiling
// = user rate, raised (never lowered) toward native by hearing proficiency
// when auto-advance is on. Per-card rate subtracts a stage offset so
// new/young cards are heard slower than mature ones; clamped 0.6–1.0×.
/** @type {ModalitySettings} */
export const DEFAULT_SETTINGS = { ttsRate: DEFAULT_RATE, autoAdvance: true,
  sessionMode: { ...DEFAULT_SESSION_MODE },
  randomize: { ...DEFAULT_RANDOMIZE }, wordDifficultyTarget: null };
/** @type {(s?: Partial<ModalitySettings>|null) => ModalitySettings} */
export const normalizeSettings = (s) => ({
  ttsRate: clampRate(s?.ttsRate ?? DEFAULT_RATE),
  autoAdvance: s?.autoAdvance !== false,
  sessionMode: normalizeSessionMode(s?.sessionMode),
  randomize: normalizeRandomize(s?.randomize),
  wordDifficultyTarget: normalizeWordDifficultyTarget(s?.wordDifficultyTarget),
});
/** @param {number|null|undefined} score @returns {number} */
export function suggestedRateForHearing(score) {
  if (score === null || score === undefined) return DEFAULT_RATE;
  return score >= 75 ? 1.0 : score >= 55 ? 0.9 : score >= 35 ? 0.75 : 0.6;
}
/** @param {Partial<ModalitySettings>|null|undefined} settings
 *  @param {number|null} [hearingScore] @returns {number} */
export function effectiveRate(settings, hearingScore = null) {
  const s = normalizeSettings(settings);
  if (!s.autoAdvance) return s.ttsRate;
  return clampRate(Math.max(s.ttsRate, suggestedRateForHearing(hearingScore)));
}
/** @type {Record<string, number>} */
export const STAGE_RATE_OFFSET = { new: 0.15, young: 0.10, learning: 0.05, mature: 0 };
/** @param {Partial<ModalitySettings>|null|undefined} settings
 *  @param {number|null} hearingScore
 *  @param {CardState|string|null|undefined} state @returns {number} */
export function rateForCard(settings, hearingScore, state) {
  const stage = typeof state === "string" ? state : stageFor(state);
  return clampRate(effectiveRate(settings, hearingScore)
    - (STAGE_RATE_OFFSET[stage] ?? 0));
}
