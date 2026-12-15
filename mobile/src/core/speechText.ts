// Pure text/rate helpers ported from ../speech.js. Platform TTS/recognition
// live in src/speech/ adapters; nothing here touches a device API.
export function normalizeText(s: string): string {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()"']/g, " ").replace(/\s+/g, " ").trim();
}
export function compareTranscript(target: string, transcript: string): { correct: boolean; score: number } {
  const t = normalizeText(target).split(" ").filter(Boolean);
  const a = new Set(normalizeText(transcript).split(" ").filter(Boolean));
  if (!t.length) return { correct: false, score: 0 };
  const hit = t.filter((w) => a.has(w)).length;
  const score = hit / t.length;
  return { correct: score >= 0.7, score: Math.round(score * 100) / 100 };
}
// TTS rate: 0.60 slow practice .. 1.00 native. Never above native.
export const MIN_RATE = 0.6, MAX_RATE = 1.0, DEFAULT_RATE = 0.75;
export const RATE_LEVELS = [
  { id: "slow", label: "Slow", rate: 0.6 }, { id: "practice", label: "Practice", rate: 0.75 },
  { id: "natural-minus", label: "Natural\u2212", rate: 0.9 }, { id: "native", label: "Native", rate: 1.0 },
] as const;
export function clampRate(rate: number): number {
  const r = Number(rate);
  return Number.isFinite(r) ? Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, r)) * 100) / 100 : DEFAULT_RATE;
}
export const rateLabel = (rate: number): string => {
  const r = clampRate(rate);
  const lvl = RATE_LEVELS.reduce((b, l) => Math.abs(l.rate - r) < Math.abs(b.rate - r) ? l : b, RATE_LEVELS[0]);
  return `${lvl.label} ${r.toFixed(2)}\u00d7`;
};
