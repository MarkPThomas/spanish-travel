// @ts-check
/**
 * @typedef {{id: string, surface: string, infinitive: string, gloss: string,
 *   form: string, construction: string, why: string,
 *   highlight: string|null, paradigmVerb: string,
 *   paradigmNote: string}} VerbAnalysis
 * @typedef {{text: string, verb?: string}} Segment
 */
// Passage verb layer — pure, no DOM/storage. One curated passage (the
// midnight-arrival script) with a hand-checked analysis per verb; tapping a
// verb opens its conjugation dialogue. This is the verb layer only:
// noun/adjective agreement (maletas facturadas) is a later layer, so
// participles used as adjectives are not tappable here. Analyses are
// curated data, not a parser — a general analyzer needs the online AI
// route (see STATUS.md pinned Spanish passage/photo analysis).
import { PERSONS, PERSON_LABELS, paradigm } from "./grammar.js";

export const MIDNIGHT_PASSAGE = {
  title: "Midnight arrival",
  text: "Buenas noches. Mi vuelo desde Miami llega a Quito después de " +
    "medianoche. ¿Me está esperando el conductor de Lonely Summits? " +
    "Necesito ir al hotel donde se hospeda Serhiy. Tengo dos maletas " +
    "facturadas.",
  translation: "Good evening. My flight from Miami arrives in Quito after " +
    "midnight. Is the Lonely Summits driver waiting for me? I need to go " +
    "to the hotel where Serhiy is staying. I have two checked bags.",
};

/** @type {VerbAnalysis[]} */
export const VERB_ANALYSES = [
  {
    id: "llega", surface: "llega", infinitive: "llegar", gloss: "to arrive",
    form: "Present indicative · él/ella/usted (3rd person singular)",
    construction: "lleg- + -a — regular -ar present ending",
    why: "The subject is mi vuelo (it), so 3rd person singular. Present " +
      "tense for a scheduled arrival, like English “arrives at midnight.”",
    highlight: "usted", paradigmVerb: "llegar",
    paradigmNote: "Regular -ar present: stem lleg- + -o, -as, -a, -amos, -an.",
  },
  {
    id: "esta-esperando", surface: "está esperando", infinitive: "esperar",
    gloss: "to wait (for)",
    form: "Present progressive · él/ella/usted (3rd person singular)",
    construction: "está (estar, present) + esperando (gerund of esperar)",
    why: "Estar + gerund = happening right now: “is waiting.” The subject " +
      "is el conductor (he), and me in front is “for me.” The gerund " +
      "esperando never changes — only está conjugates.",
    highlight: "usted", paradigmVerb: "estar",
    paradigmNote: "Conjugate estar; add esperando unchanged: estoy " +
      "esperando, estás esperando, está esperando…",
  },
  {
    id: "necesito", surface: "Necesito", infinitive: "necesitar",
    gloss: "to need",
    form: "Present indicative · yo (1st person singular)",
    construction: "necesit- + -o — regular -ar present ending",
    why: "Yo form ends in -o, so no pronoun needed: necesito alone says " +
      "“I need.” What follows (ir) stays in the infinitive.",
    highlight: "yo", paradigmVerb: "necesitar",
    paradigmNote: "Regular -ar present: stem necesit- + -o, -as, -a, " +
      "-amos, -an.",
  },
  {
    id: "ir", surface: "ir", infinitive: "ir", gloss: "to go",
    form: "Infinitive — not conjugated",
    construction: "necesito + ir (infinitive)",
    why: "After necesito, the second verb stays in its dictionary form: " +
      "“I need to go.” Only the first verb carries person and tense. " +
      "Al = a + el, “to the.”",
    highlight: null, paradigmVerb: "ir",
    paradigmNote: "Ir on its own is fully irregular (voy, vas, va…), but " +
      "here it never conjugates — necesito does that work.",
  },
  {
    id: "se-hospeda", surface: "se hospeda", infinitive: "hospedarse",
    gloss: "to stay / lodge (reflexive)",
    form: "Present indicative · él/ella/usted (3rd person singular)",
    construction: "se (reflexive pronoun) + hosped- + -a",
    why: "Hospedarse is reflexive: se marks that Serhiy is lodging " +
      "himself there. The subject is Serhiy (he), so hospeda, and donde " +
      "se hospeda = “where he is staying.”",
    highlight: "usted", paradigmVerb: "hospedar",
    paradigmNote: "Regular -ar present of hospedar, with se/te/me in " +
      "front: me hospedo, te hospedas, se hospeda…",
  },
  {
    id: "tengo", surface: "Tengo", infinitive: "tener", gloss: "to have",
    form: "Present indicative · yo (1st person singular)",
    construction: "teng- + -o — irregular yo form (-go verb)",
    why: "Tener is irregular in the yo form: tengo, not *teno. The -go " +
      "pattern recurs (salgo, vengo, digo). Dos maletas facturadas is " +
      "what you have — feminine plural on both words.",
    highlight: "yo", paradigmVerb: "tener",
    paradigmNote: "Irregular present: tengo, tienes, tiene, tenemos, " +
      "tienen — stem change e→ie except nosotros, plus -go in yo.",
  },
];

/** Passage split for rendering: plain text runs and tappable verbs.
 *  Joining every segment's text reproduces MIDNIGHT_PASSAGE.text exactly.
 *  @type {Segment[]} */
export const PASSAGE_SEGMENTS = [
  { text: "Buenas noches. Mi vuelo desde Miami " },
  { text: "llega", verb: "llega" },
  { text: " a Quito después de medianoche. ¿Me " },
  { text: "está esperando", verb: "esta-esperando" },
  { text: " el conductor de Lonely Summits? " },
  { text: "Necesito", verb: "necesito" },
  { text: " " },
  { text: "ir", verb: "ir" },
  { text: " al hotel donde " },
  { text: "se hospeda", verb: "se-hospeda" },
  { text: " Serhiy. " },
  { text: "Tengo", verb: "tengo" },
  { text: " dos maletas facturadas." },
];

/** @param {string} id @returns {VerbAnalysis} */
export function analysisById(id) {
  const a = VERB_ANALYSES.find((v) => v.id === id);
  if (!a) throw new Error(`unknown verb analysis: ${id}`);
  return a;
}

// Regular -ar present for passage verbs that are not drill verbs in
// grammar.js (adding them there would mint new SRS drill cards — outside
// this delta). Irregulars reuse grammar.js paradigm().
const AR_PRESENT = ["o", "as", "ás", "a", "amos", "an"]; // PERSONS order

/** Present-tense paradigm rows for a verb analysis, with the passage form
 *  flagged. @param {VerbAnalysis} a
 *  @returns {Array<{person: string, label: string, form: string,
 *    highlighted: boolean}>} */
export function paradigmRows(a) {
  let forms;
  try {
    forms = paradigm(a.paradigmVerb, "present");
  } catch {
    const stem = a.paradigmVerb.replace(/ar$/, "");
    forms = PERSONS.map((person, i) => ({ person, form: stem + AR_PRESENT[i] }));
  }
  return forms.map(({ person, form }) => ({
    person,
    label: PERSON_LABELS[person],
    form,
    highlighted: person === a.highlight,
  }));
}
