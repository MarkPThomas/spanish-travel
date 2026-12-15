// Proficiency profile, ported from ../profile.js (calibrator bank omitted in
// the mobile seed; decay/record/summary kept). Decay on read, never
// destructive: effective = floor + (peak-floor)*2^(-days/halfLife),
// floor = 0.35*peak; half-life vocab 45d, grammar 60d, listening/speaking 30d.
import { AREAS, AREA_HALF_LIFE_DAYS, AREA_LABELS, areasForFormat,
  isHearingPrompt, isSpeakingResponse, type Area } from "./modality";
import type { Card, Grade } from "./types";
export { AREAS, AREA_LABELS };
export const DOMAINS = ["travel","mountain","medical","altitude","transport",
  "lodging","food","slang","grammar","listening","speaking"] as const;
export type Domain = (typeof DOMAINS)[number];
const DAY = 86400000;
export const DECAY = { floorRatio: 0.35, vocabHalfLifeDays: 45,
  halfLifeDays: { grammar: 60, listening: 30, speaking: 30 } as Partial<Record<Domain, number>> };
export const halfLife = (d: Domain): number => DECAY.halfLifeDays[d] ?? DECAY.vocabHalfLifeDays;
export const bandFor = (score: number): string =>
  score < 15 ? "A0-ish (starting)" : score < 35 ? "A1-ish" : score < 55 ? "A2-ish"
  : score < 75 ? "B1-ish" : "B2-ish+";
export interface Entry { peak: number; lastUsedAt: number | null; evidence: number; }
export interface Profile { version: 2; calibratedAt: number | null; createdAt: number;
  domains: Record<Domain, Entry>; areas: Record<Area, Entry>; }
const emptyEntry = (): Entry => ({ peak: 0, lastUsedAt: null, evidence: 0 });
export function emptyProfile(now = Date.now()): Profile {
  return { version: 2, calibratedAt: null, createdAt: now,
    domains: Object.fromEntries(DOMAINS.map((d) => [d, emptyEntry()])) as Record<Domain, Entry>,
    areas: Object.fromEntries(AREAS.map((a) => [a, emptyEntry()])) as Record<Area, Entry> };
}
export function ensureAreas(profile?: Partial<Profile> | null, now = Date.now()): Profile {
  const p: Profile = JSON.parse(JSON.stringify(profile || emptyProfile(now)));
  if (!p.domains) p.domains = emptyProfile(now).domains;
  for (const d of DOMAINS) if (!p.domains[d]) p.domains[d] = emptyEntry();
  if (p.areas && AREAS.every((a) => p.areas[a])) return p;
  const rw = DOMAINS.filter((d) => d !== "listening" && d !== "speaking");
  const mean = rw.reduce((s, d) => s + (p.domains[d]?.peak || 0), 0) / rw.length;
  p.areas = { reading_writing: { peak: Math.round(mean * 10) / 10,
      lastUsedAt: Math.max(0, ...rw.map((d) => p.domains[d]?.lastUsedAt || 0)) || null,
      evidence: rw.reduce((s, d) => s + (p.domains[d]?.evidence || 0), 0) },
    hearing: { ...emptyEntry(), ...(p.domains.listening || {}) },
    speaking: { ...emptyEntry(), ...(p.domains.speaking || {}) } };
  p.version = 2;
  return p;
}
function decayed(entry: Entry | undefined, hl: number, now: number): number {
  if (!entry || !entry.peak) return 0;
  if (!entry.lastUsedAt) return Math.round(entry.peak);
  const days = Math.max(0, (now - entry.lastUsedAt) / DAY);
  const floor = DECAY.floorRatio * entry.peak;
  return Math.round(floor + (entry.peak - floor) * 2 ** (-days / hl));
}
export const effectiveScore = (p: Profile | null | undefined, d: Domain, now = Date.now()): number =>
  decayed(p?.domains?.[d], halfLife(d), now);
export const effectiveAreaScore = (p: Profile | null | undefined, a: Area, now = Date.now()): number =>
  decayed(ensureAreas(p, now).areas[a], AREA_HALF_LIFE_DAYS[a] ?? 45, now);
export const areaScores = (p: Profile | null | undefined, now = Date.now()): Record<Area, number> =>
  Object.fromEntries(AREAS.map((a) => [a, effectiveAreaScore(p, a, now)])) as Record<Area, number>;
function applyGrade(entry: Entry | undefined, hl: number, grade: Grade, now: number): Entry {
  const cur = decayed(entry, hl, now);
  const step = { again: -0.12 * Math.max(cur, 20), hard: 0.03 * (100 - cur),
    good: 0.08 * (100 - cur), easy: 0.12 * (100 - cur) }[grade];
  return { peak: Math.round(Math.min(100, Math.max(0, cur + step)) * 10) / 10,
    lastUsedAt: now, evidence: (entry?.evidence || 0) + 1 };
}
export function recordResult(profile: Profile, domain: Domain, grade: Grade, now = Date.now()): Profile {
  if (!DOMAINS.includes(domain)) return profile;
  const p = ensureAreas(profile, now);
  p.domains[domain] = applyGrade(p.domains[domain], halfLife(domain), grade, now);
  return p;
}
export function domainsForCard(card: Card, format: string): Domain[] {
  const out: Domain[] = [(DOMAINS as readonly string[]).includes(card.category)
    ? card.category as Domain : "travel"];
  if (isHearingPrompt(format) && !out.includes("listening")) out.push("listening");
  if (isSpeakingResponse(format) && !out.includes("speaking")) out.push("speaking");
  return out;
}
export function recordCardResult(profile: Profile, card: Card, format: string,
    grade: Grade, now = Date.now()): Profile {
  let p = ensureAreas(profile, now);
  for (const d of domainsForCard(card, format)) p = recordResult(p, d, grade, now);
  for (const a of areasForFormat(format)) {
    p = ensureAreas(p, now);
    p.areas[a] = applyGrade(p.areas[a], AREA_HALF_LIFE_DAYS[a], grade, now);
  }
  return p;
}
export const profileSummary = (profile: Profile, now = Date.now()) =>
  DOMAINS.map((domain) => { const score = effectiveScore(profile, domain, now);
    const t = profile?.domains?.[domain]?.lastUsedAt;
    return { domain, score, band: bandFor(score),
      daysSinceUse: t ? Math.floor((now - t) / DAY) : null,
      evidence: profile?.domains?.[domain]?.evidence || 0 }; })
  .sort((a, b) => a.score - b.score);
export const areaSummary = (profile: Profile, now = Date.now()) => {
  const p = ensureAreas(profile, now);
  return AREAS.map((area) => { const score = effectiveAreaScore(p, area, now);
    const t = p.areas[area]?.lastUsedAt;
    return { area, label: AREA_LABELS[area], score, band: bandFor(score),
      daysSinceUse: t ? Math.floor((now - t) / DAY) : null,
      evidence: p.areas[area]?.evidence || 0 }; });
};
