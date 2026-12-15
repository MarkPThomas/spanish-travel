// Dialect layer, ported from ../dialect.js. Base is always standard
// (Castilian) Spanish, Latin-American address (tu/usted, ustedes);
// a focus country layers regional forms at the chosen mixture share.
import type { Card, CardState, DialectSettings, FocusCountry, Variant } from "./types";
export const COUNTRY_LABELS: Record<string, string> =
  { general: "General", EC: "Ecuador", CL: "Chile", AR: "Argentina" };
export const FOCUS_COUNTRIES: FocusCountry[] = ["none", "EC", "CL", "AR"];
export const FOCUS_LABELS: Record<FocusCountry, string> = {
  none: "No focus \u2014 standard only", EC: "Ecuador", CL: "Chile", AR: "Argentina" };
export const MIX_PRESETS = [
  { id: "standard", label: "Standard only", share: 0 },
  { id: "light", label: "Mostly standard", share: 0.15 },
  { id: "balanced", label: "Balanced mix", share: 0.35 },
  { id: "local", label: "Mostly local", share: 0.6 } ] as const;
export const DEFAULT_DIALECT_SETTINGS: DialectSettings = {
  base: "castilian", focusCountry: "none", regionalShare: 0.25,
  variantDisplay: "inline", drillTarget: "mixed" };
export function normalizeDialectSettings(s?: Partial<DialectSettings> | null): DialectSettings {
  const d = { ...DEFAULT_DIALECT_SETTINGS, ...(s || {}) };
  return { base: "castilian",
    focusCountry: FOCUS_COUNTRIES.includes(d.focusCountry) ? d.focusCountry : "none",
    regionalShare: Number.isFinite(Number(d.regionalShare))
      ? Math.min(0.8, Math.max(0, Number(d.regionalShare))) : 0.25,
    variantDisplay: ["inline","separate","hidden"].includes(d.variantDisplay) ? d.variantDisplay : "inline",
    drillTarget: ["mixed","standard","regional"].includes(d.drillTarget) ? d.drillTarget : "mixed" };
}
export function effectiveShare(settings?: Partial<DialectSettings> | null): number {
  const d = normalizeDialectSettings(settings);
  if (d.focusCountry === "none" || d.drillTarget === "standard") return 0;
  if (d.drillTarget === "regional") return Math.max(d.regionalShare, 0.6);
  return d.regionalShare;
}
export const isRegionalCard = (card: Card): boolean =>
  !!card.country && card.country !== "general";
export function variantsFor(card: Card, settings?: Partial<DialectSettings> | null): Variant[] {
  const d = normalizeDialectSettings(settings);
  let variants: Variant[] = [...(card.variants || [])];
  if (isRegionalCard(card)) variants = [{ country: card.country as Variant["country"],
    form: card.es, pronunciation: card.pronunciation || "",
    example: card.example || "", note: card.note || "" }, ...variants];
  if (d.focusCountry !== "none") variants = variants.filter((v) => v.country === d.focusCountry);
  return variants;
}
const hash = (str: string): number => { let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
export interface DrillTarget { target: "standard" | "regional"; form: string; variant: Variant | null; }
export function drillTargetFor(card: Card, settings?: Partial<DialectSettings> | null,
    state?: CardState | null): DrillTarget {
  const d = normalizeDialectSettings(settings);
  const regional = variantsFor(card, d).find((v) => v.country === d.focusCountry) || null;
  if (!regional) return { target: "standard", form: card.standard || card.es, variant: null };
  let regionalTarget = false;
  if (isRegionalCard(card) && card.country === d.focusCountry && d.drillTarget !== "standard")
    regionalTarget = true;
  else if (d.drillTarget === "regional") regionalTarget = true;
  else if (effectiveShare(d) > 0)
    regionalTarget = ((hash(card.id) + (state?.reviews || 0) * 7919) % 1000) / 1000 < effectiveShare(d);
  return regionalTarget
    ? { target: "regional", form: regional.form, variant: regional }
    : { target: "standard", form: card.standard || card.es, variant: regional };
}
export interface Chip { country: string; countryLabel: string; form: string;
  pronunciation: string; example: string; note: string; isTarget: boolean; }
export function presentationFor(card: Card, settings?: Partial<DialectSettings> | null,
    state?: CardState | null) {
  const d = normalizeDialectSettings(settings);
  const target = drillTargetFor(card, d, state);
  const chips: Chip[] = d.variantDisplay === "hidden" ? [] : variantsFor(card, d).map((v) => ({
    country: v.country, countryLabel: COUNTRY_LABELS[v.country] || v.country, form: v.form,
    pronunciation: v.pronunciation || "", example: v.example || "", note: v.note || "",
    isTarget: target.target === "regional" && target.variant?.form === v.form }));
  return { standardForm: card.standard || card.es, standardLabel: "Standard",
    target: target.target, targetForm: target.form,
    targetCountry: target.target === "regional" ? d.focusCountry : null,
    chips, variantDisplay: d.variantDisplay };
}
export function addressGuidance(settings?: Partial<DialectSettings> | null): string {
  const base = "Standard base: t\u00fa with peers, usted with officials, elders, and strangers; ustedes for groups (no vosotros in Latin America).";
  return { none: base + " Set a focus country to layer local address forms.",
    EC: base + " Ecuador: usted is the safe default, widely used even among acquaintances; mirror t\u00fa when a guide or peer uses it with you.",
    CL: base + " Chile: t\u00fa is standard informal, usted more common than in Argentina \u2014 when unsure, usted. Chilean voseo (\u00bfcachai?, ten\u00eds) is recognition only.",
    AR: base + " Argentina: vos replaces t\u00fa informally (vos ten\u00e9s, quer\u00e9s, ven\u00ed) \u2014 expect it from everyone informal; usted still works with officials and elders.",
  }[normalizeDialectSettings(settings).focusCountry];
}
export const ttsLocale = (settings?: Partial<DialectSettings> | null): string =>
  ({ none: "es-ES", EC: "es-EC", CL: "es-CL", AR: "es-AR" })[normalizeDialectSettings(settings).focusCountry];
export function dialectSummary(settings?: Partial<DialectSettings> | null): string {
  const d = normalizeDialectSettings(settings);
  if (d.focusCountry === "none") return "Standard (Castilian) Spanish";
  const pct = Math.round(effectiveShare(d) * 100);
  return `Standard base + ${FOCUS_LABELS[d.focusCountry]} variants` +
    (d.drillTarget === "standard" ? " (shown, not drilled)"
      : ` (~${pct}% of reps drill the local form)`);
}
