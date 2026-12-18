// Make It Stick mechanics, ported from ../learn.js: interleaved session
// (due/new/stretch buckets), generation-first checks, hints, calibration.
import { normalizeText } from "./speechText";
import { isDue, isNew, isMature, stageFor } from "./srs";
import { normalizeDialectSettings, effectiveShare, presentationFor, isRegionalCard } from "./dialect";
import { FORMAT_MATRIX, eligibleFormats, formatPool, rateForCard, type AreaScores } from "./modality";
import type { AppSettings, Card, CardState, DialectSettings, Progress, Stage } from "./types";

export interface SessionEntry {
  card: Card; promptCard: Card; dialect: ReturnType<typeof presentationFor>;
  format: string; area: string; difficulty: number; mode: string; modeOrder: number;
  promptChannel: string; support: "aided" | "pure"; stage: Stage;
  bucket: "due" | "new" | "stretch"; stretch: boolean; ttsRate: number;
  options: string[] | null;
}
export interface SessionOpts {
  dialect?: Partial<DialectSettings>; settings?: Partial<AppSettings>;
  areaScores?: AreaScores; matureLimit?: number; sessionSize?: number;
}
const hash = (str: string): number => { let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
// Focus country keeps standard base + that country's regional cards;
// other countries' regional cards wait (their variants still show in Browse).
export function filterForFocus(deck: Card[], dialect: DialectSettings): Card[] {
  if (dialect.focusCountry === "none") return deck;
  return deck.filter((c) => !isRegionalCard(c) || c.country === dialect.focusCountry);
}
function pickDiverse(cards: Card[], limit: number, roundRobin = false): Card[] {
  if (limit <= 0) return [];
  if (roundRobin) {
    const byCat = new Map<string, Card[]>();
    for (const c of cards) byCat.set(c.category, [...(byCat.get(c.category) || []), c]);
    const picked: Card[] = [];
    while (picked.length < limit && byCat.size) {
      for (const [cat, list] of byCat) {
        if (picked.length >= limit) break;
        picked.push(list.shift() as Card);
        if (!list.length) byCat.delete(cat);
      }
    }
    return picked;
  }
  const picked: Card[] = [], rest = [...cards];
  while (picked.length < limit && rest.length) {
    const prev = picked[picked.length - 1];
    let idx = rest.findIndex((c) => !prev || c.category !== prev.category);
    if (idx === -1) idx = 0;
    picked.push(rest.splice(idx, 1)[0]);
  }
  return picked;
}
export function mixBuckets(buckets: { cards: Card[]; weight: number }[]): Card[] {
  const queues = buckets.filter((b) => b.cards.length)
    .map((b) => ({ cards: [...b.cards], stride: 1 / b.weight, next: 1 / b.weight / 2 }));
  const out: Card[] = [];
  while (queues.some((q) => q.cards.length)) {
    queues.sort((a, b) => a.next - b.next);
    const q = queues.find((x) => x.cards.length) as typeof queues[number];
    out.push(q.cards.shift() as Card); q.next += q.stride;
  }
  return out;
}
const interleaveKey = (c: Card): string =>
  c.country && c.country !== "general" ? `${c.category}:${c.country}` : c.category;
export function interleave(cards: Card[]): Card[] {
  const pool = [...cards], out: Card[] = [];
  while (pool.length) {
    const prev = out[out.length - 1];
    let idx = pool.findIndex((c) => !prev || interleaveKey(c) !== interleaveKey(prev));
    if (idx === -1) idx = 0;
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}
export function buildSession(deck: Card[], progress: Progress, now = Date.now(),
    newLimit = 10, opts: SessionOpts = {}): SessionEntry[] {
  const dialect = normalizeDialectSettings(opts.dialect || opts.settings?.dialect);
  const pool = filterForFocus(deck, dialect);
  const due: Card[] = [], fresh: Card[] = [], stretchPoolCards: Card[] = [];
  for (const card of pool) { const st = progress[card.id];
    if (isNew(st)) fresh.push(card);
    else if (isDue(st, now)) due.push(card);
    else if (isMature(st)) stretchPoolCards.push(card); }
  due.sort((a, b) => progress[a.id].due - progress[b.id].due);
  stretchPoolCards.sort((a, b) =>
    (progress[a.id].lastReviewed || 0) - (progress[b.id].lastReviewed || 0)
    || progress[a.id].due - progress[b.id].due);
  const stretch = pickDiverse(stretchPoolCards, opts.matureLimit ?? 5);
  let picked: Card[];
  const share = effectiveShare(dialect);
  if (dialect.focusCountry !== "none" && dialect.drillTarget !== "standard") {
    const regionalFresh = fresh.filter((c) => c.country === dialect.focusCountry);
    const standardFresh = fresh.filter((c) => !isRegionalCard(c));
    const regionalNew = Math.min(regionalFresh.length, Math.round(newLimit * share));
    picked = [...pickDiverse(standardFresh, newLimit - regionalNew, true),
      ...pickDiverse(regionalFresh, regionalNew, true)];
    if (picked.length < newLimit)
      picked.push(...pickDiverse(fresh.filter((c) => !picked.includes(c)),
        newLimit - picked.length, true));
  } else if (dialect.focusCountry !== "none") {
    picked = pickDiverse(fresh.filter((c) => !isRegionalCard(c)), newLimit, true);
  } else picked = pickDiverse(fresh, newLimit, true);
  let buckets = { due, new: picked, stretch };
  if (opts.sessionSize) {
    const size = opts.sessionSize;
    const take = { stretch: Math.min(stretch.length, Math.ceil(size * 0.25)),
      new: Math.min(picked.length, Math.ceil(size * 0.3)), due: 0 };
    take.due = Math.min(due.length, size - take.stretch - take.new);
    for (const name of ["due", "new", "stretch"] as const) {
      const room = size - take.due - take.new - take.stretch;
      if (room > 0) take[name] += Math.min(room, buckets[name].length - take[name]);
    }
    buckets = { due: due.slice(0, take.due), new: picked.slice(0, take.new),
      stretch: stretch.slice(0, take.stretch) };
  }
  const bucketOf = new Map<string, SessionEntry["bucket"]>();
  (Object.entries(buckets) as [SessionEntry["bucket"], Card[]][])
    .forEach(([name, cards]) => cards.forEach((c) => bucketOf.set(c.id, name)));
  const mixed = mixBuckets([{ cards: buckets.due, weight: 3 },
    { cards: buckets.new, weight: 1 }, { cards: buckets.stretch, weight: 1 }]);
  return assignFormats(interleave(mixed), progress, { ...opts, bucketOf });
}
export function sessionComposition(session: SessionEntry[]) {
  const count = (fn: (e: SessionEntry) => boolean) => session.filter(fn).length;
  return { total: session.length, new: count((e) => e.bucket === "new"),
    due: count((e) => e.bucket === "due"), stretch: count((e) => e.bucket === "stretch"),
    aided: count((e) => e.support === "aided"), pure: count((e) => e.support === "pure"),
    regionalTarget: count((e) => e.dialect.target === "regional") };
}
export function stretchPool(state?: CardState, opts: SessionOpts = {}): string[] {
  const hard = eligibleFormats(state, opts.areaScores || null)
    .filter((f) => FORMAT_MATRIX[f].difficulty >= 3);
  const pool: string[] = [];
  for (const f of hard) { pool.push(f); if (FORMAT_MATRIX[f].support === "pure") pool.push(f); }
  return pool.length ? pool : formatPool(state, opts.areaScores || null);
}
export function formatFor(card: Card, state?: CardState,
    opts: SessionOpts & { stretch?: boolean } = {}): string {
  if (!state?.reviews) return "select";
  const raw = opts.stretch ? stretchPool(state, opts) : formatPool(state, opts.areaScores || null);
  const pool = [...raw].sort((a, b) => hash(card.id + a) - hash(card.id + b));
  return pool[(hash(card.id) + state.reviews) % pool.length];
}
// Aided recall always presents five choices: answer + four distractors.
export const AIDED_RECALL_CHOICES = 5;
export function selectOptions(card: Card, pool: Card[], state?: CardState): string[] {
  const correct = card.en.split("/")[0].trim();
  const seen = new Set([normalizeText(correct)]);
  const candidates = [...pool].filter((c) => c.id !== card.id)
    .sort((a, b) => Number(b.category === card.category) - Number(a.category === card.category)
      || hash(card.id + a.id) - hash(card.id + b.id));
  const options = [correct];
  for (const c of candidates) {
    if (options.length >= AIDED_RECALL_CHOICES) break;
    const gloss = c.en.split("/")[0].trim();
    if (seen.has(normalizeText(gloss))) continue;
    seen.add(normalizeText(gloss)); options.push(gloss);
  }
  const seed = hash(card.id) + (state?.reviews || 0);
  return options.sort((a, b) => hash(String(seed) + a) - hash(String(seed) + b));
}
export function assignFormats(cards: Card[], progress: Progress,
    opts: SessionOpts & { bucketOf?: Map<string, SessionEntry["bucket"]> } = {}): SessionEntry[] {
  const hearing = opts.areaScores?.hearing ?? null;
  let prevFormat: string | null = null, prevArea: string | null = null,
    prevSupport: string | null = null;
  return cards.map((card) => {
    const state = progress[card.id];
    const bucket = opts.bucketOf?.get(card.id) || (isNew(state) ? "new" : "due");
    const stretch = bucket === "stretch";
    const rawPool = !state?.reviews ? ["select"]
      : stretch ? stretchPool(state, opts) : formatPool(state, opts.areaScores || null);
    const pool = [...rawPool].sort((a, b) => hash(card.id + a) - hash(card.id + b));
    let format = formatFor(card, state, { ...opts, stretch });
    if (state?.reviews && new Set(pool).size > 1 &&
        (format === prevFormat || FORMAT_MATRIX[format].area === prevArea)) {
      const wantFlip = hash(card.id) % 2 === 0;
      const start = pool.indexOf(format);
      let fallback: string | null = null;
      for (let k = 1; k <= pool.length; k++) {
        const cand = pool[(start + k) % pool.length];
        if (cand === prevFormat || FORMAT_MATRIX[cand].area === prevArea) continue;
        if ((FORMAT_MATRIX[cand].support !== prevSupport) === wantFlip) {
          format = cand; fallback = null; break; }
        fallback ??= cand;
      }
      if (fallback) format = fallback;
    }
    const meta = FORMAT_MATRIX[format];
    prevFormat = format; prevArea = meta.area; prevSupport = meta.support;
    const dialect = presentationFor(card, opts.dialect || opts.settings?.dialect, state);
    const variant = dialect.chips.find((c) => c.isTarget);
    const promptCard: Card = dialect.target === "regional"
      ? { ...card, es: dialect.targetForm,
          pronunciation: variant?.pronunciation || card.pronunciation,
          example: variant?.example || card.example }
      : { ...card, es: dialect.standardForm };
    return { card, promptCard, dialect, format, area: meta.area,
      difficulty: meta.difficulty, mode: meta.mode, modeOrder: meta.modeOrder,
      promptChannel: meta.promptChannel, support: meta.support,
      stage: stageFor(state), bucket, stretch,
      ttsRate: rateForCard(opts.settings, hearing, state),
      options: format === "select" ? selectOptions(card, cards, state) : null };
  });
}
export function clozeFor(card: Card): { prompt: string; answer: string } {
  const example = card.example || "";
  const target = card.es.replace(/[¿?¡!…]/g, "").trim();
  const at = example.toLowerCase().indexOf(target.toLowerCase());
  if (at >= 0) return { prompt: example.slice(0, at) + "_____" + example.slice(at + target.length),
    answer: example.slice(at, at + target.length) };
  const words = normalizeText(target).split(" ").filter((w) => w.length >= 4)
    .sort((a, b) => b.length - a.length);
  for (const w of words) {
    const m = example.match(new RegExp(`\\b${w}\\b`, "i"));
    if (m) return { prompt: example.replace(m[0], "_____"), answer: m[0] };
  }
  return { prompt: `_____  (${card.en})`, answer: card.es };
}
export function checkAttempt(format: string, card: Card, attempt: string):
    { attempted: boolean; correct: boolean } {
  const a = normalizeText(attempt);
  if (!a) return { attempted: false, correct: false };
  const targets = ["select", "es-en", "hear-mean"].includes(format)
    ? card.en.split("/").map(normalizeText)
    : format === "cloze" ? [normalizeText(clozeFor(card).answer)]
    : [normalizeText(card.es)];
  return { attempted: true,
    correct: targets.some((t) => !!t && (a === t || (t.includes(a) && a.length >= 4) || a.includes(t))) };
}
export const answerFor = (card: Card, format: string): string =>
  ["select", "es-en", "hear-mean"].includes(format) ? card.en.split("/")[0].trim()
  : format === "cloze" ? clozeFor(card).answer : card.es;
export const MAX_HINT_LEVEL = 3;
export function hintFor(card: Card, format: string, level: number):
    { level: number; label: string; text: string } | null {
  const answer = answerFor(card, format);
  const words = answer.split(/\s+/).filter(Boolean);
  if (level === 1) return { level, label: "First letter", text: words.map((w) => w[0] + "…").join(" ") };
  if (level === 2) return { level, label: "Shape",
    text: words.map((w) => w[0] + "_".repeat(Math.max(1, w.length - 1))).join(" ") +
      `  (${words.length} word${words.length === 1 ? "" : "s"})` };
  if (level === 3) {
    const at = (card.example || "").toLowerCase().indexOf(card.es.toLowerCase());
    return { level, label: "Context", text: at >= 0
      ? card.example.slice(0, at) + "_____" + card.example.slice(at + card.es.length)
      : `${card.category}${card.country !== "general" ? " · " + card.country : ""} — picture where you'd say it` };
  }
  return null;
}
export function recordCalibration(state: CardState, confidence: number, correct: boolean): CardState {
  const cal = { n: 0, confSum: 0, correct: 0, ...(state.calibration || {}) };
  cal.n += 1; cal.confSum += Math.min(3, Math.max(1, confidence));
  if (correct) cal.correct += 1;
  return { ...state, calibration: cal };
}
export function calibrationSummary(progress: Progress) {
  let n = 0, confSum = 0, correct = 0;
  for (const st of Object.values(progress || {})) {
    if (!st?.calibration) continue;
    n += st.calibration.n; confSum += st.calibration.confSum; correct += st.calibration.correct;
  }
  if (!n) return null;
  const meanConf = confSum / n, accuracy = correct / n;
  const gap = (meanConf - 1) / 2 - accuracy;
  return { n, meanConf: Math.round(meanConf * 100) / 100,
    accuracy: Math.round(accuracy * 100) / 100,
    verdict: Math.abs(gap) <= 0.15 ? "well calibrated"
      : gap > 0 ? "overconfident — trust the schedule, not the feeling"
      : "underconfident — you know more than you think" };
}
export const ELABORATION_PROMPTS = [
  "Link it to something you already know — a similar word, a place, a person.",
  "Write your own sentence you'd actually say on this trip.",
  "Picture the exact situation where you'll need this. Where are you? Who's there?",
  "How does this relate to another card you've seen today?" ];
export const elaborationPrompt = (state?: CardState): string =>
  ELABORATION_PROMPTS[(state?.reviews || 0) % ELABORATION_PROMPTS.length];
