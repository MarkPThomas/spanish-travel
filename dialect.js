// @ts-check
/**
 * @typedef {'none'|'EC'|'PE'|'CL'|'AR'} FocusCountry
 * @typedef {{base: string, focusCountry: string, regionalShare: number,
 *   variantDisplay: string, drillTarget: string}} DialectSettings
 * @typedef {import('./deck.js').Card} Card
 * @typedef {import('./srs.js').CardState} CardState
 * @typedef {{country: string, form: string, pronunciation: string,
 *   example: string, note: string}} CardVariant
 * @typedef {{target: string, form: string,
 *   variant: CardVariant|null}} DrillTarget
 * @typedef {CardVariant & {countryLabel: string, isTarget: boolean,
 *   ariaLabel: string}} VariantChip
 * @typedef {{standardForm: string, standardLabel: string, target: string,
 *   targetForm: string, targetCountry: string|null, chips: VariantChip[],
 *   variantDisplay: string}} Presentation
 */
// Dialect settings + standard/regional presentation — pure, no DOM/storage.
//
// Base is always standard (Castilian / castellano) Spanish: neutral forms
// understood everywhere, Latin-American address system (tú/usted, ustedes;
// no vosotros). A focus country layers its regional forms on top — shown
// as tagged variants beside the standard, and mixed into drills at the
// chosen share. Example mixture: focus Chile, share 25% → most reps drill
// the proper form that also works in Chile, about a quarter drill the
// Chile-specific form, and the other is always shown for contrast.
//
// Terminology note: "Castilian" (castellano) is standard Spanish itself.
// Catalan (català) is a separate language — this app does not teach it.
import { COUNTRY_LABELS } from "./regional.js";

/** @type {FocusCountry[]} */
export const FOCUS_COUNTRIES = ["none", "EC", "PE", "CL", "AR"];
/** @type {Record<string, string>} */
export const FOCUS_LABELS = {
  none: "No focus — standard only", EC: "Ecuador", PE: "Peru", CL: "Chile", AR: "Argentina",
};
// Mixture presets: share of drill reps that target the regional form
// (and of new cards introduced as regional). Slider allows 0–80%.
/** @type {Array<{id: string, label: string, share: number}>} */
export const MIX_PRESETS = [
  { id: "standard", label: "Standard only", share: 0 },
  { id: "light", label: "Mostly standard", share: 0.15 },
  { id: "balanced", label: "Balanced mix", share: 0.35 },
  { id: "local", label: "Mostly local", share: 0.6 },
];
/** @type {string[]} */
export const VARIANT_DISPLAYS = ["inline", "separate", "hidden"];
/** @type {string[]} */
export const DRILL_TARGETS = ["mixed", "standard", "regional"];

/** @type {DialectSettings} */
export const DEFAULT_DIALECT_SETTINGS = {
  base: "castilian",        // always standard; not user-changeable
  focusCountry: "none",
  regionalShare: 0.25,      // mixture ratio when focus country is set
  variantDisplay: "inline", // inline chips | separate block | hidden
  drillTarget: "mixed",     // mixed (by share) | standard | regional
};

/** @param {Partial<DialectSettings>|null|undefined} [s]
 *  @returns {DialectSettings} */
export function normalizeDialectSettings(s) {
  const d = { ...DEFAULT_DIALECT_SETTINGS, ...(s || {}) };
  return {
    base: "castilian",
    focusCountry: FOCUS_COUNTRIES.includes(/** @type {FocusCountry} */ (d.focusCountry)) ? d.focusCountry : "none",
    regionalShare: Number.isFinite(Number(d.regionalShare))
      ? Math.min(0.8, Math.max(0, Number(d.regionalShare))) : 0.25,
    variantDisplay: VARIANT_DISPLAYS.includes(d.variantDisplay) ? d.variantDisplay : "inline",
    drillTarget: DRILL_TARGETS.includes(d.drillTarget) ? d.drillTarget : "mixed",
  };
}

// Effective regional share: no focus country (or standard-only target)
// means regional forms are shown for recognition but not drilled.
/** @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @returns {number} */
export function effectiveShare(settings) {
  const d = normalizeDialectSettings(settings);
  if (d.focusCountry === "none" || d.drillTarget === "standard") return 0;
  if (d.drillTarget === "regional") return Math.max(d.regionalShare, 0.6);
  return d.regionalShare;
}

/** @type {(card: Card) => boolean} */
export const isRegionalCard = (card) =>
  !!card.country && card.country !== "general";

// Variants relevant under the settings: focus country first (only that
// country when a focus is set — other countries' forms are noise there),
// all variants when no focus. Regional cards present themselves as the
// variant of their standard equivalent.
/** @param {Card} card
 *  @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @returns {CardVariant[]} */
export function variantsFor(card, settings) {
  const d = normalizeDialectSettings(settings);
  let variants = [...(card.variants || [])];
  if (isRegionalCard(card)) {
    variants = [{ country: card.country, form: card.es,
      pronunciation: card.pronunciation || "", example: card.example || "",
      note: card.note || "" }, ...variants];
  }
  if (d.focusCountry !== "none")
    variants = variants.filter((v) => v.country === d.focusCountry);
  return variants;
}

// The form a drill should target for this card under the settings.
// Deterministic per card+review count so re-renders don't flip, and the
// share is honored across a deck rather than per card. Regional target
// requires an actual regional form for the focus country.
/** @param {Card} card
 *  @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @param {CardState|null} [state] @returns {DrillTarget} */
export function drillTargetFor(card, settings, state = null) {
  const d = normalizeDialectSettings(settings);
  const variants = variantsFor(card, d);
  const regional = variants.find((v) => v.country === d.focusCountry) || null;
  if (!regional) return { target: "standard", form: card.standard || card.es, variant: null };
  const share = effectiveShare(d);
  let regionalTarget = false;
  // A regional card drills its own local form (standard shown as the
  // contrast); the share steers general cards that have a variant.
  if (isRegionalCard(card) && card.country === d.focusCountry
      && d.drillTarget !== "standard") regionalTarget = true;
  else if (d.drillTarget === "regional") regionalTarget = true;
  else if (share > 0) {
    const seed = hash(card.id) + (state?.reviews || 0) * 7919;
    regionalTarget = (seed % 1000) / 1000 < share;
  }
  return regionalTarget
    ? { target: "regional", form: regional.form, variant: regional }
    : { target: "standard", form: card.standard || card.es, variant: regional };
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

// Presentation model for rendering: standard primary (regular styling),
// regional variants as chips carrying country tag + form + usage note.
// Color is decorative only — the country name is always in the chip text.
/** @param {Card} card
 *  @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @param {CardState|null} [state] @returns {Presentation} */
export function presentationFor(card, settings, state = null) {
  const d = normalizeDialectSettings(settings);
  const target = drillTargetFor(card, d, state);
  const chips = d.variantDisplay === "hidden" ? [] : variantsFor(card, d).map((v) => ({
    country: v.country,
    countryLabel: COUNTRY_LABELS[v.country] || v.country,
    form: v.form,
    pronunciation: v.pronunciation || "",
    example: v.example || "",
    note: v.note || "",
    isTarget: target.target === "regional" && target.variant?.form === v.form,
    ariaLabel: `${COUNTRY_LABELS[v.country] || v.country} variant: ${v.form}` +
      (v.note ? `. ${v.note}` : ""),
  }));
  return {
    standardForm: card.standard || card.es,
    standardLabel: "Standard",
    target: target.target,
    targetForm: target.form,
    targetCountry: target.target === "regional" ? d.focusCountry : null,
    chips,
    variantDisplay: d.variantDisplay,
  };
}

// Address (tú / vos / usted) guidance per focus country. Standard base
// teaches tú (informal) + usted (formal); vos is the Argentina layer.
/** @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @returns {string} */
export function addressGuidance(settings) {
  const d = normalizeDialectSettings(settings);
  const base = "Standard base: tú with peers, usted with officials, elders, " +
    "and strangers; ustedes for groups (no vosotros in Latin America).";
  return {
    none: base + " Set a focus country to layer local address forms.",
    EC: base + " Ecuador: usted is the safe default and widely used even " +
      "among acquaintances; mirror tú when a guide or peer uses it with you.",
    PE: base + " Peru: tú with peers and guides, usted with officials, " +
      "elders, and strangers; diminutives and softeners (ahorita, nomás, " +
      "ya pe) make requests sound friendly.",
    CL: base + " Chile: tú is standard informal, usted more common than in " +
      "Argentina — when unsure, usted. You may hear Chilean voseo " +
      "(¿cachai?, tenís) — recognition only; answer in tú/usted.",
    AR: base + " Argentina: vos replaces tú informally (vos tenés, querés, " +
      "vení, andá) — expect it from everyone informal; usted still works " +
      "with officials and elders. Tú is understood everywhere.",
  }[d.focusCountry];
}

// Which persons grammar drills should include under the settings:
// vos drills only with Argentina focus (or no focus, for recognition);
// tú + usted always (standard base).
/** @param {Partial<DialectSettings>|null|undefined} [settings]
 *  @returns {string[]} */
export function personsForFocus(settings) {
  const d = normalizeDialectSettings(settings);
  return d.focusCountry === "AR" || d.focusCountry === "none"
    ? ["yo", "tu", "vos", "usted", "nosotros", "ustedes"]
    : ["yo", "tu", "usted", "nosotros", "ustedes"];
}

// TTS locale hint per focus country; browsers fall back to any Spanish
// voice when the exact locale is not installed.
/** @type {(settings?: Partial<DialectSettings>|null) => string} */
export const ttsLocale = (settings) => ({
  none: "es-ES", EC: "es-EC", PE: "es-PE", CL: "es-CL", AR: "es-AR",
}[normalizeDialectSettings(settings).focusCountry]);

/** @type {(settings?: Partial<DialectSettings>|null) => string} */
export const dialectSummary = (settings) => {
  const d = normalizeDialectSettings(settings);
  if (d.focusCountry === "none") return "Standard (Castilian) Spanish";
  const pct = Math.round(effectiveShare(d) * 100);
  return `Standard base + ${FOCUS_LABELS[d.focusCountry]} variants` +
    (d.drillTarget === "standard" ? " (shown, not drilled)"
      : ` (~${pct}% of reps drill the local form)`);
};
