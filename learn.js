// @ts-check
/**
 * @typedef {import('./deck.js').Card} Card
 * @typedef {import('./srs.js').CardState} CardState
 * @typedef {import('./srs.js').Progress} Progress
 * @typedef {Record<string, any>} SessionOpts
 * @typedef {{card: Card, promptCard: Card, dialect: any, format: string,
 *   area: string, difficulty: number, mode: string, modeOrder: number,
 *   promptChannel: string, support: string, generation: string,
 *   stage: string, bucket: string, stretch: boolean, ttsRate: number,
 *   options: string[]|null}} SessionEntry
 */
// Make It Stick learning mechanics — pure module, no DOM/storage.
// Retrieval practice, interleaving, generation, elaboration, calibration.
import { normalizeText } from "./speech.js";
import { isDue, isNew, isMature, stageFor as srsStage } from "./srs.js";
import { filterByCountry } from "./regional.js";
import { normalizeDialectSettings, effectiveShare, presentationFor, isRegionalCard } from "./dialect.js";
import { FORMATS, FORMAT_LABELS, FORMAT_MATRIX, eligibleFormats,
  formatPool, stageFor, rateForCard, normalizeSettings } from "./modality.js";
import { AIDED_RECALL_CHOICES } from "./session-mode.js";
import { orderQueue, normalizePractice } from "./practice.js";

export { FORMATS, FORMAT_LABELS };

// Full session queue — three buckets interleaved together, so deeper in
// the app a session flips between brand-new aided recall, learning cards
// at mid modes, and mature cards re-entering at hard/pure modes:
//   due     — scheduled cards (new excluded), earliest first
//   new     — first exposures, capped, round-robin across categories
//   stretch — mature cards NOT yet due, pulled back into the mix at
//             tier 3-4 / pure-generation modes (stalest first). Success
//             there is practice only (srs.applyStretchResult leaves the
//             schedule untouched); failure is a real lapse.
// opts: country filter, category (restrict the whole session to one
// flashcard category; empty = mixed across categories), areaScores/
// settings (modality ladder + TTS rate),
// matureLimit (stretch cap, default 5), sessionSize (optional total cap;
// quotas reserve ~25% stretch / ~30% new, rest due, leftovers fill
// due → new → stretch). Entries: {card, format, area, difficulty, mode,
// modeOrder, promptChannel, support, stage, bucket, stretch, ttsRate}.
/** @param {Card[]} deck @param {Progress} progress
 *  @param {number} [now] @param {number} [newLimit]
 *  @param {SessionOpts|string} [opts] @returns {SessionEntry[]} */
export function buildSession(deck, progress, now = Date.now(), newLimit = 10, opts = {}) {
  const o = typeof opts === "string" ? { country: opts } : opts;
  // Dialect focus layers one country's regional forms over the standard
  // base; an explicit legacy country filter still wins when supplied.
  const dialect = normalizeDialectSettings(o.dialect || o.settings?.dialect);
  const country = o.country && o.country !== "all" ? o.country
    : dialect.focusCountry !== "none" ? dialect.focusCountry : o.country;
  const pool = filterByCountry(deck, country)
    .filter((c) => !o.category || c.category === o.category);
  const due = [], fresh = [], stretchPool = [];
  for (const card of pool) {
    const st = progress[card.id];
    if (isNew(st)) fresh.push(card);
    else if (isDue(st, now)) due.push(card);
    else if (isMature(st)) stretchPool.push(card);
  }
  due.sort((a, b) => progress[a.id].due - progress[b.id].due);
  // Stalest mature first (longest since practiced), category-diverse pick.
  stretchPool.sort((a, b) =>
    (progress[a.id].lastReviewed || 0) - (progress[b.id].lastReviewed || 0)
    || progress[a.id].due - progress[b.id].due);
  const matureLimit = o.matureLimit ?? o.stretchLimit ?? 5;
  const stretch = pickDiverse(stretchPool, matureLimit);
  // New cards drawn round-robin across categories, not one block of travel.
  // Mixture ratio: about `regionalShare` of new introductions are regional
  // cards for the focus country; the rest are standard base. (Due/stretch
  // cards are never dropped for ratio — SRS integrity first; the ratio
  // also steers drill targeting per card in assignFormats.)
  let picked;
  const share = effectiveShare(dialect);
  if (dialect.focusCountry !== "none" && dialect.drillTarget !== "standard") {
    const regionalFresh = fresh.filter((c) => c.country === dialect.focusCountry);
    const standardFresh = fresh.filter((c) => !isRegionalCard(c));
    const regionalNew = Math.min(regionalFresh.length, Math.round(newLimit * share));
    picked = [...pickDiverse(standardFresh, newLimit - regionalNew, true),
      ...pickDiverse(regionalFresh, regionalNew, true)];
    if (picked.length < newLimit) {
      const rest = fresh.filter((c) => !picked.includes(c));
      picked.push(...pickDiverse(rest, newLimit - picked.length, true));
    }
  } else if (dialect.focusCountry !== "none" && dialect.drillTarget === "standard") {
    // Standard-only drilling: regional cards wait; variants still show.
    picked = pickDiverse(fresh.filter((c) => !isRegionalCard(c)), newLimit, true);
  } else {
    picked = pickDiverse(fresh, newLimit, true);
  }
  let buckets = { due, new: picked, stretch };
  if (o.sessionSize) buckets = capBuckets(buckets, o.sessionSize);
  const bucketOf = new Map();
  for (const [name, cards] of Object.entries(buckets))
    for (const c of cards) bucketOf.set(c.id, name);
  const mixed = mixBuckets([
    { cards: buckets.due, weight: 3 },
    { cards: buckets.new, weight: 1 },
    { cards: buckets.stretch, weight: 1 },
  ]);
  // Practice structure: focused = blocked by category, interleaved =
  // mixed (default), ramp = blocked third then interleaved.
  const practice = normalizePractice(o.practice);
  const ordered = practice === "interleaved" ? interleave(mixed)
    : orderQueue(mixed, practice);
  return assignFormats(ordered, progress, { ...o, bucketOf });
}

// Category-diverse selection: round-robin across categories (fresh) or
// greedy skip-same-category (stretch, preserving staleness order).
/** @param {any[]} cards @param {number} limit
 *  @param {boolean} [roundRobin] @returns {any[]} */
function pickDiverse(cards, limit, roundRobin = false) {
  if (limit <= 0) return [];
  if (roundRobin) {
    const byCat = new Map();
    // Grammar first: conjugation drills (incl. vos) must surface in a
    // session even as the deck grows past one round-robin round.
    for (const c of [...cards].sort((a,b)=>["grammar","slang"].includes(b.category)-["grammar","slang"].includes(a.category)))
      byCat.set(c.category, [...(byCat.get(c.category) || []), c]);
    const picked = [];
    while (picked.length < limit && byCat.size) {
      for (const [cat, list] of byCat) {
        if (picked.length >= limit) break;
        picked.push(list.shift());
        if (!list.length) byCat.delete(cat);
      }
    }
    return picked;
  }
  const picked = [], rest = [...cards];
  while (picked.length < limit && rest.length) {
    const prev = picked[picked.length - 1];
    let idx = rest.findIndex((c) => !prev || c.category !== prev.category);
    if (idx === -1) idx = 0;
    picked.push(rest.splice(idx, 1)[0]);
  }
  return picked;
}

function capBuckets({ due, new: fresh, stretch }, size) {
  const take = {
    stretch: Math.min(stretch.length, Math.ceil(size * 0.25)),
    new: Math.min(fresh.length, Math.ceil(size * 0.3)),
    due: 0,
  };
  take.due = Math.min(due.length, size - take.stretch - take.new);
  // Fill any leftover slots due → new → stretch.
  for (const name of ["due", "new", "stretch"]) {
    const avail = { due, new: fresh, stretch }[name].length;
    const room = size - take.due - take.new - take.stretch;
    if (room > 0) take[name] += Math.min(room, avail - take[name]);
  }
  return { due: due.slice(0, take.due), new: fresh.slice(0, take.new),
    stretch: stretch.slice(0, take.stretch) };
}

// Weighted even spread of buckets through the queue (stride scheduling):
// with weights 3:1:1 a stretch card lands roughly every fifth slot
// instead of a mature block at the end.
/** @param {Array<{cards: any[], weight: number}>} buckets
 *  @returns {any[]} */
export function mixBuckets(buckets) {
  const queues = buckets.filter((b) => b.cards.length)
    .map((b) => ({ cards: [...b.cards], stride: 1 / b.weight, next: 1 / b.weight / 2 }));
  const out = [];
  while (queues.some((q) => q.cards.length)) {
    queues.sort((a, b) => a.next - b.next);
    const q = queues.find((x) => x.cards.length);
    out.push(q.cards.shift());
    q.next += q.stride;
  }
  return out;
}

// What a session is made of — for UI copy and tests.
/** @param {SessionEntry[]} session */
export function sessionComposition(session) {
  const count = (fn) => session.filter(fn).length;
  return {
    total: session.length,
    new: count((e) => e.bucket === "new"),
    due: count((e) => e.bucket === "due"),
    stretch: count((e) => e.bucket === "stretch"),
    mature: count((e) => e.stage === "mature"),
    aided: count((e) => e.support === "aided"),
    pure: count((e) => e.support === "pure"),
    regionalTarget: count((e) => e.dialect?.target === "regional"),
    standardTarget: count((e) => e.dialect?.target !== "regional"),
    areas: Object.fromEntries(["reading_writing", "hearing", "speaking"]
      .map((a) => [a, count((e) => e.area === a)])),
  };
}

/** @type {string[]} */
export const ELABORATION_PROMPTS = [
  "Link it to something you already know — a similar word, a place, a person.",
  "Write your own sentence you'd actually say on this trip.",
  "Picture the exact situation where you'll need this. Where are you? Who's there?",
  "How does this relate to another card you've seen today?",
];

// --- Interleaving -----------------------------------------------------------
// Greedy reorder: never place two same-category cards back to back when an
// alternative remains; otherwise keep original (due-priority) order as much
// as possible by always taking the earliest eligible card.
// Interleave key: category, refined by country for country-specific cards
// so Ecuador slang and Argentina slang (or vos drills) don't run together.
/** @type {(c: any) => string} */
const interleaveKey = (c) =>
  c.country && c.country !== "general" ? `${c.category}:${c.country}` : c.category;

/** @param {any[]} cards @returns {any[]} */
export function interleave(cards) {
  const pool = [...cards];
  const out = [];
  while (pool.length) {
    const prev = out[out.length - 1];
    let idx = pool.findIndex((c) => !prev || interleaveKey(c) !== interleaveKey(prev));
    if (idx === -1) idx = 0; // only same-category cards left — unavoidable run
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

// Legacy two-bucket mix (buildSession now uses mixBuckets with stretch):
// mix new cards through the due queue instead of a block at the end:
// roughly 1 new per 3 due, new cards spread evenly.
/** @param {any[]} due @param {any[]} fresh @returns {any[]} */
export function mixNewAndDue(due, fresh) {
  if (!fresh.length) return [...due];
  if (!due.length) return [...fresh];
  const out = [];
  const step = Math.max(1, Math.floor(due.length / fresh.length));
  let f = 0;
  due.forEach((card, i) => {
    out.push(card);
    if ((i + 1) % step === 0 && f < fresh.length) out.push(fresh[f++]);
  });
  while (f < fresh.length) out.push(fresh[f++]);
  return out;
}

// --- Format rotation (modality ladder) --------------------------------------
// Deterministic per card+review count within the formats the card has
// unlocked (modality.js: stage caps tier, strong area unlocks early), so a
// card cycles its pool across reviews and harder cells enter as it
// matures. Consecutive cards avoid repeating format, then area, where the
// pool allows — modality interleaving alongside category interleaving.
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}
/** @param {Card} card @param {CardState|null|undefined} state
 *  @param {SessionOpts} [opts] @returns {string} */
export function formatFor(card, state, opts = {}) {
  // First exposure is the bottom of the response-mode ladder:
  // recognition-select. Then rotation over the stage-weighted pool
  // (modality.formatPool), so the mix itself hardens as the card matures.
  if (!state?.reviews) return "select";
  const raw = opts.stretch ? stretchPool(state, opts) : formatPool(state, opts.areaScores || null);
  // Per-card shuffle of the weighted pool, so rotation and the
  // adjacency-advance in assignFormats land on varied formats instead
  // of always the next cell in matrix order.
  const pool = [...raw].sort((a, b) => hash(card.id + a) - hash(card.id + b));
  return pool[(hash(card.id) + state.reviews) % pool.length];
}

// Stretch reps are hard on purpose: tier 3-4 only, pure generation
// weighted double — a mature card earns its place in the mix by being
// generated bare (hear it / read English → produce Spanish), with an
// occasional aided hear→speak echo for modality variety.
/** @param {CardState|null|undefined} state @param {SessionOpts} [opts]
 *  @returns {string[]} */
export function stretchPool(state, opts = {}) {
  const hard = eligibleFormats(state, opts.areaScores || null)
    .filter((f) => FORMAT_MATRIX[f].difficulty >= 3);
  const pool = [];
  for (const f of hard) {
    pool.push(f);
    if (FORMAT_MATRIX[f].support === "pure") pool.push(f);
  }
  return pool.length ? pool : formatPool(state, opts.areaScores || null);
}

// Multiple-choice options for aided recognition-select: always five
// choices — the correct English gloss plus four distractors, same
// category preferred, deterministic per card+review so re-renders don't
// reshuffle. Callers pass the full deck so a small session/category can
// never shrink the list; fewer only if the supplied pool itself is tiny.
/** @param {Card} card @param {Card[]} pool
 *  @param {CardState|null|undefined} state @returns {string[]} */
export function selectOptions(card, pool, state) {
  const correct = card.en.split("/")[0].trim();
  const seen = new Set([normalizeText(correct)]);
  const candidates = [...pool]
    .filter((c) => c.id !== card.id)
    .sort((a, b) => (/** @type {any} */ (b.category === card.category))
      - (/** @type {any} */ (a.category === card.category))
      || hash(card.id + a.id) - hash(card.id + b.id));
  const options = [correct];
  for (const c of candidates) {
    if (options.length >= AIDED_RECALL_CHOICES) break;
    const gloss = c.en.split("/")[0].trim();
    if (seen.has(normalizeText(gloss))) continue;
    seen.add(normalizeText(gloss));
    options.push(gloss);
  }
  const seed = hash(card.id) + (state?.reviews || 0);
  return options.sort((a, b) => hash(seed + a) - hash(seed + b));
}

// Fast list-choice submission: tapping/clicking the same option twice in
// quick succession submits it, so a confident answer needs no trip to the
// Submit button. A slower repeat tap merely keeps/changes the selection.
/** @typedef {{option: string, at: number}} OptionTap */
export const DOUBLE_TAP_MS = 500;
/** @param {OptionTap|null|undefined} previous @param {string} option
 *  @param {number} now @returns {boolean} */
export function isDoubleTap(previous, option, now) {
  return !!previous && previous.option === option &&
    now >= previous.at && now - previous.at <= DOUBLE_TAP_MS;
}
/** @param {Card[]} cards @param {Progress} progress
 *  @param {SessionOpts} [opts] @returns {SessionEntry[]} */
export function assignFormats(cards, progress, opts = {}) {
  const settings = normalizeSettings(opts.settings);
  const hearing = opts.areaScores?.hearing ?? null;
  let prevFormat = null, prevArea = null, prevSupport = null;
  return cards.map((card) => {
    const state = progress[card.id];
    const bucket = opts.bucketOf?.get(card.id)
      || (isNew(state) ? "new" : "due");
    const stretch = bucket === "stretch";
    const rawPool = !state?.reviews ? ["select"]
      : stretch ? stretchPool(state, opts)
      : formatPool(state, opts.areaScores || null);
    const pool = [...rawPool].sort((a, b) => hash(card.id + a) - hash(card.id + b));
    let format = formatFor(card, state, { ...opts, stretch });
    if (state?.reviews > 0 && new Set(pool).size > 1 && (format === prevFormat
        || FORMAT_MATRIX[format].area === prevArea)) {
      // Advance within the pool: different format and area, and flip
      // aided ↔ pure about half the time (per-card parity) — always
      // demanding both flips would funnel every post-recognition rep
      // into the single pure-speaking cell.
      const wantFlip = hash(card.id) % 2 === 0;
      const start = pool.indexOf(format);
      let fallback = null;
      for (let k = 1; k <= pool.length; k++) {
        const cand = pool[(start + k) % pool.length];
        if (cand === prevFormat || FORMAT_MATRIX[cand].area === prevArea) continue;
        if ((FORMAT_MATRIX[cand].support !== prevSupport) === wantFlip) {
          format = cand; fallback = null; break;
        }
        fallback ??= cand;
      }
      if (fallback) format = fallback;
    }
    const meta = FORMAT_MATRIX[format];
    prevFormat = format; prevArea = meta.area; prevSupport = meta.support;
    // Dialect targeting: drill the standard form or the focus-country
    // variant per settings/share; promptCard carries the targeted form
    // so prompts, TTS, hints, cloze, and answer checks all follow it,
    // while `card` keeps the standard base + variants for display.
    const dialect = presentationFor(card, opts.dialect || opts.settings?.dialect, state);
    const variant = dialect.chips.find((c) => c.isTarget);
    const promptCard = dialect.target === "regional"
      ? { ...card, es: dialect.targetForm,
          pronunciation: variant?.pronunciation || card.pronunciation,
          example: variant?.example || card.example }
      : { ...card, es: dialect.standardForm };
    return { card, promptCard, dialect, format, area: meta.area, difficulty: meta.difficulty,
      mode: meta.mode, modeOrder: meta.modeOrder,
      promptChannel: meta.promptChannel, support: meta.support,
      generation: meta.support, stage: stageFor(state), bucket, stretch,
      ttsRate: rateForCard(settings, hearing, state),
      options: format === "select" ? selectOptions(card, cards, state) : null };
  });
}

// --- Cloze ------------------------------------------------------------------
// Blank the target phrase in the example sentence; fall back to blanking
// the longest content word of the Spanish phrase inside the example, else
// blank the whole phrase with the English as cue.
/** @param {Card} card @returns {{prompt: string, answer: string}} */
export function clozeFor(card) {
  const example = card.example || "";
  const target = card.es.replace(/[¿?¡!…]/g, "").trim();
  const lower = example.toLowerCase();
  const at = lower.indexOf(target.toLowerCase());
  if (at >= 0) {
    return {
      prompt: example.slice(0, at) + "_____" + example.slice(at + target.length),
      answer: example.slice(at, at + target.length),
    };
  }
  const words = normalizeText(target).split(" ").filter((w) => w.length >= 4)
    .sort((a, b) => b.length - a.length);
  for (const w of words) {
    const m = example.match(new RegExp(`\\b${w}\\b`, "i"));
    if (m) return { prompt: example.replace(m[0], "_____"), answer: m[0] };
  }
  return { prompt: `_____  (${card.en})`, answer: card.es };
}

// --- Generation check -------------------------------------------------------
// Loose check of a typed attempt (accents/punctuation ignored). For es-en
// the English gloss may list alternatives separated by " / ".
/** @param {string} format @param {Card} card @param {string} attempt
 *  @returns {{attempted: boolean, correct: boolean}} */
export function checkAttempt(format, card, attempt) {
  const a = normalizeText(attempt);
  if (!a) return { attempted: false, correct: false };
  let targets;
  if (format === "select" || format === "es-en" || format === "hear-mean")
    targets = card.en.split("/").map((s) => normalizeText(s));
  else if (format === "cloze") targets = [normalizeText(clozeFor(card).answer)];
  else targets = [normalizeText(card.es)];
  const correct = targets.some((t) => t && (a === t || t.includes(a) && a.length >= 4 || a.includes(t)));
  return { attempted: true, correct };
}

// --- Hints: aided recall on demand ------------------------------------------
// Pure generation is the default for familiar cards; a hint temporarily
// moves the rep back toward aided recall (first letter → shape → context)
// and discounts its grade weight (modality.effectiveGradeWeight). Levels
// escalate; asking is always allowed, it just earns less interval.
/** @param {Card} card @param {string} format @returns {string} */
export function answerFor(card, format) {
  return ["select", "es-en", "hear-mean"].includes(format)
    ? card.en.split("/")[0].trim()
    : format === "cloze" ? clozeFor(card).answer : card.es;
}
/** @param {Card} card @param {string} format @param {number} level
 *  @returns {{level: number, label: string, text: string}|null} */
export function hintFor(card, format, level) {
  const answer = answerFor(card, format);
  const words = answer.split(/\s+/).filter(Boolean);
  if (level === 1) return { level, label: "First letter",
    text: words.map((w) => w[0] + "…").join(" ") };
  if (level === 2) return { level, label: "Shape",
    text: words.map((w) => w[0] + "_".repeat(Math.max(1, w.length - 1))).join(" ")
      + `  (${words.length} word${words.length === 1 ? "" : "s"})` };
  if (level === 3) {
    const example = card.example || "";
    const at = example.toLowerCase().indexOf(card.es.toLowerCase());
    const text = at >= 0
      ? example.slice(0, at) + "_____" + example.slice(at + card.es.length)
      : `${card.category}${card.country && card.country !== "general" ? " · " + card.country : ""} — picture where you'd say it`;
    return { level, label: "Context", text };
  }
  return null;
}
export const MAX_HINT_LEVEL = 3;

// --- Calibration ------------------------------------------------------------
// Confidence 1=guessing, 2=fairly sure, 3=certain, recorded before reveal;
// outcome from the grade. Aggregates kept on the card state.
/** @param {CardState|null|undefined} state @param {number} confidence
 *  @param {boolean} correct @returns {CardState} */
export function recordCalibration(state, confidence, correct) {
  /** @type {any} */ const s = { ...(state || {}) };
  const cal = { n: 0, confSum: 0, correct: 0, ...(s.calibration || {}) };
  cal.n += 1;
  cal.confSum += Math.min(3, Math.max(1, confidence));
  if (correct) cal.correct += 1;
  s.calibration = cal;
  return s;
}
/** @param {Progress} progress
 *  @returns {{n: number, meanConf: number, accuracy: number,
 *    verdict: string}|null} */
export function calibrationSummary(progress) {
  let n = 0, confSum = 0, correct = 0;
  for (const st of Object.values(progress || {})) {
    if (!st?.calibration) continue;
    n += st.calibration.n; confSum += st.calibration.confSum; correct += st.calibration.correct;
  }
  if (!n) return null;
  const meanConf = confSum / n;               // 1..3
  const accuracy = correct / n;               // 0..1
  const implied = (meanConf - 1) / 2;         // map 1..3 → 0..1 for comparison
  const gap = implied - accuracy;
  const verdict = Math.abs(gap) <= 0.15 ? "well calibrated"
    : gap > 0 ? "overconfident — trust the schedule, not the feeling"
    : "underconfident — you know more than you think";
  return { n, meanConf: Math.round(meanConf * 100) / 100, accuracy: Math.round(accuracy * 100) / 100, verdict };
}

// Elaboration prompt rotates by review count so the same card gets a
// different relating angle each time it returns.
/** @type {(state: CardState|null|undefined) => string} */
export const elaborationPrompt = (state) =>
  ELABORATION_PROMPTS[(state?.reviews || 0) % ELABORATION_PROMPTS.length];
