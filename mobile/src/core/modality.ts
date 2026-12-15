// Modality ladder, ported from ../modality.js: prompt->response matrix,
// stage-capped difficulty tiers, grade weights, TTS rate progression.
// Response ladder: select -> write EN -> write ES -> speak ES; scaffolded
// cells (cloze/listen/read-speak) sit a tier below bare generation.
import { clampRate, DEFAULT_RATE } from "./speechText";
import { stageFor } from "./srs";
import type { AppSettings, CardState, Stage } from "./types";
export { stageFor };
export const AREAS = ["reading_writing", "hearing", "speaking"] as const;
export type Area = (typeof AREAS)[number];
export const AREA_LABELS: Record<Area, string> = {
  reading_writing: "Reading+Writing", hearing: "Hearing", speaking: "Speaking" };
export const AREA_HALF_LIFE_DAYS: Record<Area, number> =
  { reading_writing: 45, hearing: 30, speaking: 30 };
export interface FormatMeta {
  prompt: "reading" | "hearing"; response: "select" | "writing" | "speaking";
  area: Area; areas: Area[]; difficulty: number; label: string;
  mode: string; modeOrder: number; promptChannel: string; promptLang: "es" | "en";
  support: "aided" | "pure";
}
const MODE_OF: Record<string, [string, number]> = {
  select: ["select",1], "es-en": ["write-en",2], "hear-mean": ["write-en",2],
  cloze: ["write-es",3], listen: ["write-es",3], "en-es": ["write-es",3],
  "hear-en-write": ["write-es",3], "read-speak": ["speak-es",4], speak: ["speak-es",4],
  "hear-speak": ["speak-es",4], "hear-en-speak": ["speak-es",4] };
const CHANNEL_OF: Record<string, string> = {
  select: "written-es", "es-en": "written-es", cloze: "written-es",
  "read-speak": "written-es", "en-es": "written-en", speak: "written-en",
  listen: "audio-es", "hear-mean": "audio-es", "hear-speak": "audio-es",
  "hear-en-write": "audio-en", "hear-en-speak": "audio-en" };
const SUPPORT_OF: Record<string, "aided" | "pure"> = {
  select: "aided", "es-en": "aided", cloze: "aided", listen: "aided",
  "read-speak": "aided", "hear-mean": "aided", "hear-speak": "aided",
  "en-es": "pure", speak: "pure", "hear-en-write": "pure", "hear-en-speak": "pure" };
type Raw = [FormatMeta["prompt"], FormatMeta["response"], Area, Area[], number, string];
const RAW: Record<string, Raw> = {
  "select": ["reading","select","reading_writing",["reading_writing"],1,"Read \u2192 select the meaning"],
  "es-en": ["reading","writing","reading_writing",["reading_writing"],1,"Read \u2192 write the meaning"],
  "cloze": ["reading","writing","reading_writing",["reading_writing"],2,"Read \u2192 complete the phrase"],
  "listen": ["hearing","writing","hearing",["hearing"],2,"Hear \u2192 type what you heard"],
  "read-speak": ["reading","speaking","speaking",["speaking"],2,"Read \u2192 say it aloud"],
  "en-es": ["reading","writing","reading_writing",["reading_writing"],3,"Read English \u2192 write Spanish"],
  "hear-mean": ["hearing","writing","hearing",["hearing"],3,"Hear \u2192 write the meaning"],
  "speak": ["reading","speaking","speaking",["speaking"],3,"Read English \u2192 say it in Spanish"],
  "hear-en-write": ["hearing","writing","reading_writing",["reading_writing"],3,"Hear English \u2192 write Spanish"],
  "hear-speak": ["hearing","speaking","speaking",["hearing","speaking"],4,"Hear \u2192 say it back (no text)"],
  "hear-en-speak": ["hearing","speaking","speaking",["speaking"],4,"Hear English \u2192 say it in Spanish"],
};
export const FORMAT_MATRIX: Record<string, FormatMeta> = Object.fromEntries(
  Object.entries(RAW).map(([id, [prompt, response, area, areas, difficulty, label]]) => [id, {
    prompt, response, area, areas, difficulty, label,
    mode: MODE_OF[id][0], modeOrder: MODE_OF[id][1],
    promptChannel: CHANNEL_OF[id],
    promptLang: CHANNEL_OF[id].endsWith("-en") ? "en" as const : "es" as const,
    support: SUPPORT_OF[id] }]));
export const FORMATS = Object.keys(FORMAT_MATRIX)
  .sort((a, b) => FORMAT_MATRIX[a].difficulty - FORMAT_MATRIX[b].difficulty);
export const FORMAT_LABELS: Record<string, string> =
  Object.fromEntries(FORMATS.map((f) => [f, FORMAT_MATRIX[f].label]));
export const formatMeta = (f: string): FormatMeta => FORMAT_MATRIX[f] || FORMAT_MATRIX["es-en"];
export const areasForFormat = (f: string): Area[] => [...formatMeta(f).areas];
export const isHearingPrompt = (f: string): boolean =>
  formatMeta(f).prompt === "hearing" && formatMeta(f).promptLang === "es";
export const isAudioPrompt = (f: string): boolean => formatMeta(f).prompt === "hearing";
export const isSpeakingResponse = (f: string): boolean => formatMeta(f).response === "speaking";
export const STAGE_MAX_DIFFICULTY: Record<Stage, number> =
  { new: 1, young: 2, learning: 3, mature: 4 };
export const PROFICIENCY_UNLOCK_SCORE = 55;
export type AreaScores = Partial<Record<Area, number>> | null;
export function maxDifficulty(stage: Stage, areaScore: number | null = null): number {
  let cap = STAGE_MAX_DIFFICULTY[stage] ?? 1;
  if (stage !== "new" && areaScore !== null && areaScore >= PROFICIENCY_UNLOCK_SCORE)
    cap = Math.min(4, cap + 1);
  return cap;
}
export function eligibleFormats(state?: CardState, areaScores: AreaScores = null): string[] {
  const stage = stageFor(state);
  return FORMATS.filter((f) => FORMAT_MATRIX[f].difficulty <=
    maxDifficulty(stage, areaScores ? areaScores[FORMAT_MATRIX[f].area] ?? null : null));
}
const TIER_WEIGHTS: Record<Stage, Record<number, number>> = {
  new: {1:1}, young: {1:2,2:3}, learning: {1:1,2:2,3:3}, mature: {2:1,3:3,4:3} };
export function formatPool(state?: CardState, areaScores: AreaScores = null): string[] {
  const weights = TIER_WEIGHTS[stageFor(state)]; const pool: string[] = [];
  for (const f of eligibleFormats(state, areaScores))
    for (let i = 0; i < (weights[FORMAT_MATRIX[f].difficulty] || 0); i++) pool.push(f);
  return pool.length ? pool : eligibleFormats(state, areaScores);
}
export const gradeWeight = (f: string): number =>
  Math.round((0.85 + 0.15 * (formatMeta(f).difficulty - 1)) * 100) / 100;
export const hintFactor = (hints = 0): number =>
  Math.max(0.6, Math.round(0.85 ** Math.max(0, hints) * 100) / 100);
export const effectiveGradeWeight = (f: string, hints = 0): number =>
  Math.round(gradeWeight(f) * hintFactor(hints) * 100) / 100;
export function stepFormat(format: string, direction: number): string {
  const j = Math.min(FORMATS.length - 1, Math.max(0, FORMATS.indexOf(format) + Math.sign(direction)));
  return FORMATS[j];
}
// TTS: user rate is the mature ceiling (0.6-1.0, never above native);
// younger cards spoken slower; auto-advance raises ceiling with hearing.
export function normalizeSettings(s?: Partial<AppSettings> | null): { ttsRate: number; autoAdvance: boolean } {
  return { ttsRate: clampRate(s?.ttsRate ?? DEFAULT_RATE), autoAdvance: s?.autoAdvance !== false };
}
export const suggestedRateForHearing = (score: number | null | undefined): number =>
  score == null ? DEFAULT_RATE : score >= 75 ? 1.0 : score >= 55 ? 0.9 : score >= 35 ? 0.75 : 0.6;
export function effectiveRate(settings?: Partial<AppSettings> | null, hearing: number | null = null): number {
  const s = normalizeSettings(settings);
  return s.autoAdvance ? clampRate(Math.max(s.ttsRate, suggestedRateForHearing(hearing))) : s.ttsRate;
}
export const STAGE_RATE_OFFSET: Record<Stage, number> =
  { new: 0.15, young: 0.10, learning: 0.05, mature: 0 };
export function rateForCard(settings: Partial<AppSettings> | null | undefined,
    hearing: number | null, state?: CardState): number {
  return clampRate(effectiveRate(settings, hearing) - (STAGE_RATE_OFFSET[stageFor(state)] ?? 0));
}
