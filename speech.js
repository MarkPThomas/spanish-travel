// @ts-check
/**
 * @typedef {{score: number, verdict: string, heard: string}} TranscriptComparison
 * @typedef {{id: string, label: string, rate: number}} RateLevel
 */
// Web Speech: TTS (es voice preferred) + SpeechRecognition (es) with graceful fallback.

/** @param {any} s @returns {string} */
export function normalizeText(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // strip accents
    .replace(/[¿?¡!.,;:()"«»]/g, " ")
    .replace(/\s+/g, " ").trim();
}

/** @param {string} a @param {string} b @returns {number} */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

// Compare a spoken transcript against the target phrase. Returns 0..1 score + verdict.
/** @param {string} target @param {string} transcript
 *  @returns {TranscriptComparison} */
export function compareTranscript(target, transcript) {
  const t = normalizeText(target), h = normalizeText(transcript);
  if (!t || !h) return { score: 0, verdict: "no-match", heard: h };
  const dist = levenshtein(t, h);
  const score = Math.max(0, 1 - dist / Math.max(t.length, h.length));
  const verdict = score >= 0.9 ? "great" : score >= 0.7 ? "close" : score >= 0.45 ? "keep-trying" : "no-match";
  return { score: Math.round(score * 100) / 100, verdict, heard: h };
}

/** @type {() => boolean} */
export const ttsAvailable = () => typeof window !== "undefined" && "speechSynthesis" in window;

// Speech speed is a difficulty dial, capped at native: 0.6x-1.0x, never
// above 1.0 (faster-than-native TTS teaches a rhythm nobody speaks).
export const MIN_RATE = 0.6, MAX_RATE = 1.0, DEFAULT_RATE = 0.75;
/** @type {RateLevel[]} */
export const RATE_LEVELS = [
  { id: "slow", label: "Slow", rate: 0.6 },
  { id: "careful", label: "Careful", rate: 0.75 },
  { id: "natural-minus", label: "Natural\u2212", rate: 0.9 },
  { id: "native", label: "Native", rate: 1.0 },
];
/** @param {number} rate @returns {number} */
export function clampRate(rate) {
  const r = Number(rate);
  if (!Number.isFinite(r)) return DEFAULT_RATE;
  return Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, r)) * 100) / 100;
}
/** @type {(id: string) => number} */
export const rateForLevel = (id) =>
  (RATE_LEVELS.find((l) => l.id === id) || RATE_LEVELS[1]).rate;
// Nearest labelled level for an arbitrary (e.g. stage-offset) rate.
/** @type {(rate: number) => RateLevel} */
export const levelForRate = (rate) => {
  const r = clampRate(rate);
  return RATE_LEVELS.reduce((best, l) =>
    Math.abs(l.rate - r) < Math.abs(best.rate - r) ? l : best, RATE_LEVELS[0]);
};
/** @type {(rate: number) => string} */
export const rateLabel = (rate) => `${levelForRate(rate).label} ${clampRate(rate).toFixed(2)}\u00d7`;

/** @param {string} text @param {string} [lang] @param {number} [rate]
 *  @returns {boolean} */
export function speak(text, lang = "es-ES", rate = DEFAULT_RATE) {
  if (!ttsAvailable()) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = clampRate(rate);
  const voice = window.speechSynthesis.getVoices()
    .find(v => v.lang && v.lang.toLowerCase().startsWith("es"));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
  return true;
}

const Recognition = () =>
  typeof window !== "undefined" &&
  ((/** @type {any} */ (window)).SpeechRecognition ||
   (/** @type {any} */ (window)).webkitSpeechRecognition);

/** @type {() => boolean} */
export const recognitionAvailable = () => !!Recognition();

// Resolves with transcript string; rejects with Error('unsupported'|'no-speech'|...) for fallback UI.
/** @param {string} [lang] @returns {Promise<string>} */
export function listenOnce(lang = "es-ES") {
  const R = Recognition();
  if (!R) return Promise.reject(new Error("unsupported"));
  return new Promise((resolve, reject) => {
    const rec = new R();
    rec.lang = lang; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => resolve(e.results[0][0].transcript);
    rec.onerror = (e) => reject(new Error(e.error || "recognition-error"));
    rec.onend = () => reject(new Error("no-speech"));
    try { rec.start(); } catch (err) { reject(err); }
  });
}
