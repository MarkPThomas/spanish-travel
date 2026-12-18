// @ts-check
/**
 * @typedef {'yo'|'tu'|'vos'|'usted'|'nosotros'|'ustedes'} Person
 * @typedef {'present'|'preterite'|'imperfect'|'future'|'command'} Tense
 * @typedef {{en: string[], regular?: boolean,
 *   tables?: Record<string, string[]>}} VerbEntry
 * @typedef {Record<string, any> & {id: string, kind: string, verb: string,
 *   tense: string, person: string, es: string, en: string, prompt: string,
 *   pronunciation: string, category: string, example: string,
 *   country: string, standard: string, variants: any[], note: string}} GrammarCard
 */
// Grammar module — pure, no DOM/storage. Trip-useful subset only:
// present, preterite, imperfect, ir + a + infinitive future, affirmative
// commands; tú / vos (Argentina) / usted; regular -ar/-er/-ir plus the
// irregulars ser, estar, ir, tener, querer, poder. No vosotros (Latin
// America uses ustedes). Drill cards share the deck card shape so they flow
// through the same SRS, interleaving, and format rotation as vocab.
import { normalizeText } from "./speech.js";
import { AIDED_RECALL_CHOICES } from "./session-mode.js";

/** @type {Person[]} */
export const PERSONS = ["yo", "tu", "vos", "usted", "nosotros", "ustedes"];
/** @type {Record<string, string>} */
export const PERSON_LABELS = {
  yo: "yo (I)", tu: "tú (you, informal)", vos: "vos (you, Argentina)",
  usted: "usted / él / ella", nosotros: "nosotros (we)", ustedes: "ustedes / ellos",
};
/** @type {Tense[]} */
export const TENSES = ["present", "preterite", "imperfect", "future", "command"];
/** @type {Record<string, string>} */
export const TENSE_LABELS = {
  present: "Present", preterite: "Preterite (completed past)",
  imperfect: "Imperfect (ongoing / background past)",
  future: "Future (ir + a + infinitive)", command: "Command (affirmative)",
};
/** @type {Record<string, string>} */
export const TENSE_NOTES = {
  present: "Now, habits, facts. ¿Dónde está el refugio? Salimos a las seis.",
  preterite: "One completed event with an end: Llegamos ayer. Subí la cumbre el martes.",
  imperfect: "Background, weather, feelings, repeated past: Hacía frío y nevaba. Estaba cansado.",
  future: "ir + a + infinitive covers nearly all trip futures: Voy a bajar mañana. No future tense needed.",
  command: "tú/vos with peers and guides who use them with you; usted with officials, elders, strangers. Negative commands flip to subjunctive (no subas / no suba) — recognition only for now.",
};
export const ADDRESS_NOTES =
  "Default to usted with officials, elders, hotel/refugio staff, and anyone older; " +
  "mirror tú when a guide or peer uses it with you. In Argentina expect vos from " +
  "everyone informal (vos tenés, vos querés, vení) — answer in vos or tú, both are " +
  "understood; usted still works with officials and elders. In Chile tú is standard " +
  "informal and usted is more common than in Argentina — when unsure, usted.";

// Regular endings per person order [yo, tu, vos, usted, nosotros, ustedes].
/** @type {Record<string, Record<string, string[]>>} */
const ENDINGS = {
  present: {
    ar: ["o", "as", "ás", "a", "amos", "an"],
    er: ["o", "es", "és", "e", "emos", "en"],
    ir: ["o", "es", "ís", "e", "imos", "en"],
  },
  preterite: {
    ar: ["é", "aste", "aste", "ó", "amos", "aron"],
    er: ["í", "iste", "iste", "ió", "imos", "ieron"],
    ir: ["í", "iste", "iste", "ió", "imos", "ieron"],
  },
  imperfect: {
    ar: ["aba", "abas", "abas", "aba", "ábamos", "aban"],
    er: ["ía", "ías", "ías", "ía", "íamos", "ían"],
    ir: ["ía", "ías", "ías", "ía", "íamos", "ían"],
  },
};
// Affirmative commands: [tu, vos, usted]. Regular tú = present usted form,
// vos = infinitive minus -r with final stress, usted = subjunctive stem.
/** @type {Record<string, string[]>} */
const REG_COMMAND = { ar: ["a", "á", "e"], er: ["e", "é", "a"], ir: ["e", "í", "a"] };
/** @type {string[]} */
const IR_A = ["voy", "vas", "vas", "va", "vamos", "van"]; // ir, present

// en: [base, third-person, past] for drill glosses.
/** @type {Record<string, VerbEntry>} */
export const VERBS = {
  hablar: { en: ["speak", "speaks", "spoke"], regular: true },
  comer: { en: ["eat", "eats", "ate"], regular: true },
  vivir: { en: ["live", "lives", "lived"], regular: true },
  ser: { en: ["be (identity)", "is", "was"], tables: {
    present: ["soy", "eres", "sos", "es", "somos", "son"],
    preterite: ["fui", "fuiste", "fuiste", "fue", "fuimos", "fueron"],
    imperfect: ["era", "eras", "eras", "era", "éramos", "eran"],
    command: ["sé", "sé", "sea"] } },
  estar: { en: ["be (state/place)", "is", "was"], tables: {
    present: ["estoy", "estás", "estás", "está", "estamos", "están"],
    preterite: ["estuve", "estuviste", "estuviste", "estuvo", "estuvimos", "estuvieron"],
    imperfect: ["estaba", "estabas", "estabas", "estaba", "estábamos", "estaban"],
    command: ["está", "está", "esté"] } },
  ir: { en: ["go", "goes", "went"], tables: {
    present: IR_A,
    preterite: ["fui", "fuiste", "fuiste", "fue", "fuimos", "fueron"],
    imperfect: ["iba", "ibas", "ibas", "iba", "íbamos", "iban"],
    command: ["ve", "andá", "vaya"] } },
  tener: { en: ["have", "has", "had"], tables: {
    present: ["tengo", "tienes", "tenés", "tiene", "tenemos", "tienen"],
    preterite: ["tuve", "tuviste", "tuviste", "tuvo", "tuvimos", "tuvieron"],
    imperfect: ["tenía", "tenías", "tenías", "tenía", "teníamos", "tenían"],
    command: ["ten", "tené", "tenga"] } },
  querer: { en: ["want", "wants", "wanted"], tables: {
    present: ["quiero", "quieres", "querés", "quiere", "queremos", "quieren"],
    preterite: ["quise", "quisiste", "quisiste", "quiso", "quisimos", "quisieron"],
    imperfect: ["quería", "querías", "querías", "quería", "queríamos", "querían"],
    command: ["quiere", "queré", "quiera"] } },
  poder: { en: ["can / be able to", "can", "could"], tables: {
    present: ["puedo", "puedes", "podés", "puede", "podemos", "pueden"],
    preterite: ["pude", "pudiste", "pudiste", "pudo", "pudimos", "pudieron"],
    imperfect: ["podía", "podías", "podías", "podía", "podíamos", "podían"],
    command: ["puede", "podé", "pueda"] } },
};
/** @type {string[]} */
export const VERB_LIST = Object.keys(VERBS);

// Verb index: regular vs irregular, each split by infinitive ending.
// Derived from VERBS so a verb can never land in the wrong group or be
// dropped from the index when the verb set grows.
/** @type {string[]} */
export const VERB_ENDINGS = ["ar", "er", "ir"];
/** @param {string} verb @returns {string} */
export function verbGroupLabel(verb) {
  const v = VERBS[verb];
  if (!v) throw new Error(`unknown verb: ${verb}`);
  return `${v.regular ? "Regular" : "Irregular"} -${verb.slice(-2)}`;
}
/** @type {Array<{id: string, label: string, regular: boolean,
 *   ending: string, verbs: string[]}>} */
export const VERB_GROUPS = [true, false].flatMap((regular) =>
  VERB_ENDINGS.map((ending) => ({
    id: `${regular ? "regular" : "irregular"}-${ending}`,
    label: `${regular ? "Regular" : "Irregular"} -${ending}`,
    regular,
    ending,
    verbs: VERB_LIST.filter((verb) =>
      Boolean(VERBS[verb].regular) === regular && verb.endsWith(ending)),
  })));
/** @type {string[]} */
const COMMAND_PERSONS = ["tu", "vos", "usted"];

/** @param {string} verb @param {string} tense @param {string} person
 *  @returns {string} */
export function conjugate(verb, tense, person) {
  const v = VERBS[verb];
  if (!v) throw new Error(`unknown verb: ${verb}`);
  if (tense === "future") return `${IR_A[PERSONS.indexOf(/** @type {Person} */ (person))]} a ${verb}`;
  if (tense === "command") {
    const i = COMMAND_PERSONS.indexOf(/** @type {Person} */ (person));
    if (i === -1) throw new Error(`no command form for ${person}`);
    if (v.tables) return v.tables.command[i];
    return verb.slice(0, -2) + REG_COMMAND[verb.slice(-2)][i];
  }
  const i = PERSONS.indexOf(/** @type {Person} */ (person));
  if (i === -1 || !ENDINGS[tense]) throw new Error(`unknown tense/person: ${tense}/${person}`);
  if (v.tables) return v.tables[tense][i];
  return verb.slice(0, -2) + ENDINGS[tense][verb.slice(-2)][i];
}

/** @type {(verb: string, tense: string)
 *    => Array<{person: string, form: string}>} */
export const paradigm = (verb, tense) =>
  (tense === "command" ? COMMAND_PERSONS : PERSONS)
    .map((person) => ({ person, form: conjugate(verb, tense, person) }));

/**
 * Five aided-recall choices for a conjugation drill: the correct form
 * plus four distractors. Same verb/tense other persons come first; when
 * a paradigm has too few distinct forms (commands have only three
 * persons, some imperfect forms repeat), fill from the same verb in
 * other tenses, then other verbs in the same tense/person. Deterministic
 * per card so re-renders don't reshuffle.
 * @param {GrammarCard} card @param {string} [correct]
 * @returns {string[]}
 */
export function grammarOptions(card, correct = card.es) {
  const tiers = [
    paradigm(card.verb, card.tense).map((r) => r.form),
    TENSES.filter((tense) => tense !== card.tense)
      .flatMap((tense) => {
        try { return [conjugate(card.verb, tense, card.person)]; }
        catch { return []; }
      }),
    VERB_LIST.filter((verb) => verb !== card.verb)
      .flatMap((verb) => {
        try { return [conjugate(verb, card.tense, card.person)]; }
        catch { return []; }
      }),
    TENSES.flatMap((tense) => paradigm(card.verb, tense).map((r) => r.form)),
  ];
  const seed = [...card.id].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const seen = new Set([correct]);
  const distractors = [];
  for (const tier of tiers) {
    const forms = [...new Set(tier)].filter((form) => !seen.has(form));
    const rotated = forms.length
      ? forms.slice(seed % forms.length).concat(forms.slice(0, seed % forms.length))
      : [];
    for (const form of rotated) {
      if (distractors.length >= AIDED_RECALL_CHOICES - 1) break;
      seen.add(form);
      distractors.push(form);
    }
    if (distractors.length >= AIDED_RECALL_CHOICES - 1) break;
  }
  return [correct, ...distractors]
    .sort((a, b) => ((seed + a.length * 7) % AIDED_RECALL_CHOICES)
      - ((seed + b.length * 7) % AIDED_RECALL_CHOICES));
}

// Accents carry meaning here (habla vs hablá, esta vs está), so a match
// that only works after stripping accents is flagged, not silently passed.
/** @param {string} verb @param {string} tense @param {string} person
 *  @param {string} attempt
 *  @returns {{attempted: boolean, correct: boolean,
 *    accentOnly: boolean, answer: string}} */
export function checkConjugation(verb, tense, person, attempt) {
  const answer = conjugate(verb, tense, person);
  const a = String(attempt || "").trim().toLowerCase();
  if (!a) return { attempted: false, correct: false, accentOnly: false, answer };
  const exact = a === answer.toLowerCase();
  const loose = normalizeText(a) === normalizeText(answer);
  return { attempted: true, correct: exact, accentOnly: loose && !exact, answer };
}

/** @type {Record<string, string>} */
const EN_SUBJECT = { yo: "I", tu: "you", vos: "you (vos)", usted: "you/he/she", nosotros: "we", ustedes: "you all/they" };
/** @param {string} verb @param {string} tense @param {string} person
 *  @returns {string} */
function gloss(verb, tense, person) {
  const [base, third, past] = VERBS[verb].en;
  const subj = EN_SUBJECT[person];
  if (tense === "command") return `${base}! (${person})`;
  if (tense === "future") return `${subj} ${person === "yo" ? "am" : person === "usted" ? "is" : "are"} going to ${base}`;
  if (tense === "preterite") return `${subj} ${past}`;
  if (tense === "imperfect") return `${subj} used to ${base} / was ${base === "be (identity)" || base === "be (state/place)" ? "being" : base + "ing"}`;
  return `${subj} ${person === "usted" ? third : base}`;
}

// Curated drill set (~93 cards), not every cell: irregulars get present
// yo/tú/vos/usted, preterite+imperfect yo/usted, future yo/vos, commands
// tú/vos; regulars get the pattern cells. vos cards are tagged AR so the
// country filter keeps them out of Ecuador/Chile sessions.
/** @type {string[][]} */
const IRREG_CELLS = [
  ["present", "yo"], ["present", "tu"], ["present", "vos"], ["present", "usted"],
  ["preterite", "yo"], ["preterite", "usted"],
  ["imperfect", "yo"], ["imperfect", "usted"],
  ["future", "yo"], ["future", "vos"],
  ["command", "tu"], ["command", "vos"],
];
/** @type {string[][]} */
const REG_CELLS = [
  ["present", "tu"], ["present", "vos"], ["preterite", "yo"],
  ["imperfect", "nosotros"], ["future", "tu"],
  ["command", "vos"], ["command", "usted"],
];

/** @param {string} verb @param {string} tense @param {string} person
 *  @returns {GrammarCard} */
function drillCard(verb, tense, person) {
  const form = conjugate(verb, tense, person);
  const subject = person === "tu" ? "tú" : person;
  return {
    id: `grammar-${verb}-${tense}-${person}`,
    kind: "grammar", verb, tense, person,
    es: form,
    en: gloss(verb, tense, person),
    prompt: `${verb} — ${PERSON_LABELS[person]}, ${TENSE_LABELS[tense].toLowerCase()}`,
    pronunciation: "",
    category: "grammar",
    example: tense === "command" ? `¡${form[0].toUpperCase() + form.slice(1)}!` : `${subject[0].toUpperCase() + subject.slice(1)} ${form}.`,
    country: person === "vos" ? "AR" : "general",
    // Dialect layer: standard base is tú; vos is the Argentina variant.
    standard: person === "vos" ? conjugate(verb, tense, "tu") : form,
    variants: person === "tu"
      ? [{ country: "AR", form: conjugate(verb, tense, "vos"), pronunciation: "",
           example: `Vos ${conjugate(verb, tense, "vos")}.`,
           note: "Vos form (informal) in Argentina; tú is understood everywhere." }]
      : person === "vos"
      ? [{ country: "AR", form, pronunciation: "", example: `Vos ${form}.`,
           note: "Vos form (informal) in Argentina; standard tú form shown as base." }]
      : [],
    note: tense === "command" && verb === "ir" && person === "vos"
      ? "Argentina uses andá (from andar), not a form of ir."
      : tense === "command" && verb === "poder"
        ? "Rarely used as a command — recognition only."
        : "",
  };
}

/** @type {GrammarCard[]} */
export const GRAMMAR_CARDS = VERB_LIST.flatMap((verb) =>
  (VERBS[verb].regular ? REG_CELLS : IRREG_CELLS)
    .map(([tense, person]) => drillCard(verb, tense, person)));
