// @ts-check
// Verb activity — pure module, no DOM/storage.
//
// Flow: infinitive vocab first (what does this infinitive mean?).
// Only a right answer unlocks the conjugation matrix for that verb:
// a 3x3 table transposed the usual textbook way — singular left
// column, plural right column; 1st/2nd/3rd person rows under a
// header — covering yo / tú / vos / usted / nosotros / ustedes. Cells
// fill three ways — drag/drop aided chips, text entry, tap-to-speak —
// and each tense (present, preterite, imperfect, future, command,
// conditional, subjunctive) saves and submits separately, so moving
// between tenses or verbs and back never loses answers.
import { normalizeText } from "./speech.js";

export const VERB_PERSONS = ["yo", "tu", "vos", "usted", "nosotros",
  "ustedes"];
export const VERB_PERSON_LABELS = {
  yo: "yo", tu: "tú", vos: "vos", usted: "usted / él / ella",
  nosotros: "nosotros", ustedes: "ustedes / ellos",
};
// English pronoun hint shown inside each unanswered cell, so the
// learner knows whose form to produce without decoding the label.
export const VERB_PERSON_HINTS = {
  yo: "I", tu: "you", vos: "you (vos)", usted: "you / he / she",
  nosotros: "we", ustedes: "you all / they",
};
// 3x3 matrix layout, transposed: singular is the left column, plural
// the right column; rows are 1st/2nd/3rd person under a header row.
// Tú and vos share the 2nd-person singular cell as two inputs;
// usted/él/ella share 3rd singular, ustedes/ellos 3rd plural (and
// ustedes doubles as 2nd plural — no vosotros in this deck).
export const VERB_MATRIX = [
  { label: "1st person", cells: [["yo"], ["nosotros"]] },
  { label: "2nd person", cells: [["tu", "vos"], ["ustedes"]] },
  { label: "3rd person", cells: [["usted"], ["ustedes"]] },
];
export const VERB_TENSES = ["present", "preterite", "imperfect",
  "future", "command", "conditional", "subjunctive"];
export const VERB_TENSE_LABELS = {
  present: "Present", preterite: "Preterite (past)",
  imperfect: "Imperfect (past)", future: "Future (ir a…)",
  command: "Imperative", conditional: "Conditional",
  subjunctive: "Subjunctive",
};
export const VERB_MODES = ["aided", "write", "speak"];
export const VERB_MODE_LABELS = { aided: "Drag / drop aided",
  write: "Text entry", speak: "Tap to speak" };

const ENDINGS = {
  present: { ar: ["o", "as", "ás", "a", "amos", "an"],
    er: ["o", "es", "és", "e", "emos", "en"],
    ir: ["o", "es", "ís", "e", "imos", "en"] },
  preterite: { ar: ["é", "aste", "aste", "ó", "amos", "aron"],
    er: ["í", "iste", "iste", "ió", "imos", "ieron"],
    ir: ["í", "iste", "iste", "ió", "imos", "ieron"] },
  imperfect: { ar: ["aba", "abas", "abas", "aba", "ábamos", "aban"],
    er: ["ía", "ías", "ías", "ía", "íamos", "ían"],
    ir: ["ía", "ías", "ías", "ía", "íamos", "ían"] },
  // Vos subjunctive rides the tú form (que vos sigas / quieras).
  subjunctive: { ar: ["e", "es", "es", "e", "emos", "en"],
    er: ["a", "as", "as", "a", "amos", "an"],
    ir: ["a", "as", "as", "a", "amos", "an"] },
};
const CONDITIONAL = ["ía", "ías", "ías", "ía", "íamos", "ían"];
const IR_A = ["voy", "vas", "vas", "va", "vamos", "van"];
const COMMAND = { ar: ["a", "á", "e"], er: ["e", "é", "a"],
  ir: ["e", "í", "a"] }; // [tu, vos, usted]

// Full irregular tables [yo, tu, vos, usted, nosotros, ustedes];
// command is [tu, vos, usted].
const TABLES = {
  ser: { present: ["soy", "eres", "sos", "es", "somos", "son"],
    preterite: ["fui", "fuiste", "fuiste", "fue", "fuimos", "fueron"],
    imperfect: ["era", "eras", "eras", "era", "éramos", "eran"],
    command: ["sé", "sé", "sea"],
    subjunctive: ["sea", "seas", "seas", "sea", "seamos", "sean"] },
  estar: { present: ["estoy", "estás", "estás", "está", "estamos", "están"],
    preterite: ["estuve", "estuviste", "estuviste", "estuvo", "estuvimos", "estuvieron"],
    imperfect: ["estaba", "estabas", "estabas", "estaba", "estábamos", "estaban"],
    command: ["está", "está", "esté"],
    subjunctive: ["esté", "estés", "estés", "esté", "estemos", "estén"] },
  ir: { present: IR_A,
    preterite: ["fui", "fuiste", "fuiste", "fue", "fuimos", "fueron"],
    imperfect: ["iba", "ibas", "ibas", "iba", "íbamos", "iban"],
    command: ["ve", "andá", "vaya"],
    subjunctive: ["vaya", "vayas", "vayas", "vaya", "vayamos", "vayan"] },
  tener: { present: ["tengo", "tienes", "tenés", "tiene", "tenemos", "tienen"],
    preterite: ["tuve", "tuviste", "tuviste", "tuvo", "tuvimos", "tuvieron"],
    command: ["ten", "tené", "tenga"],
    subjunctive: ["tenga", "tengas", "tengas", "tenga", "tengamos", "tengan"] },
  querer: { present: ["quiero", "quieres", "querés", "quiere", "queremos", "quieren"],
    preterite: ["quise", "quisiste", "quisiste", "quiso", "quisimos", "quisieron"],
    command: ["quiere", "queré", "quiera"],
    subjunctive: ["quiera", "quieras", "quieras", "quiera", "queramos", "quieran"] },
  poder: { present: ["puedo", "puedes", "podés", "puede", "podemos", "pueden"],
    preterite: ["pude", "pudiste", "pudiste", "pudo", "pudimos", "pudieron"],
    command: ["puede", "podé", "pueda"],
    subjunctive: ["pueda", "puedas", "puedas", "pueda", "podamos", "puedan"] },
  decir: { present: ["digo", "dices", "decís", "dice", "decimos", "dicen"],
    preterite: ["dije", "dijiste", "dijiste", "dijo", "dijimos", "dijeron"],
    command: ["di", "decí", "diga"],
    subjunctive: ["diga", "digas", "digas", "diga", "digamos", "digan"] },
  hacer: { present: ["hago", "haces", "hacés", "hace", "hacemos", "hacen"],
    preterite: ["hice", "hiciste", "hiciste", "hizo", "hicimos", "hicieron"],
    command: ["haz", "hacé", "haga"],
    subjunctive: ["haga", "hagas", "hagas", "haga", "hagamos", "hagan"] },
  saber: { present: ["sé", "sabes", "sabés", "sabe", "sabemos", "saben"],
    preterite: ["supe", "supiste", "supiste", "supo", "supimos", "supieron"],
    command: ["sabe", "sabé", "sepa"],
    subjunctive: ["sepa", "sepas", "sepas", "sepa", "sepamos", "sepan"] },
  ver: { present: ["veo", "ves", "ves", "ve", "vemos", "ven"],
    preterite: ["vi", "viste", "viste", "vio", "vimos", "vieron"],
    imperfect: ["veía", "veías", "veías", "veía", "veíamos", "veían"],
    command: ["ve", "ve", "vea"],
    subjunctive: ["vea", "veas", "veas", "vea", "veamos", "vean"] },
  dar: { present: ["doy", "das", "das", "da", "damos", "dan"],
    preterite: ["di", "diste", "diste", "dio", "dimos", "dieron"],
    command: ["da", "da", "dé"],
    subjunctive: ["dé", "des", "des", "dé", "demos", "den"] },
  salir: { present: ["salgo", "sales", "salís", "sale", "salimos", "salen"],
    command: ["sal", "salí", "salga"],
    subjunctive: ["salga", "salgas", "salgas", "salga", "salgamos", "salgan"] },
  venir: { present: ["vengo", "vienes", "venís", "viene", "venimos", "vienen"],
    preterite: ["vine", "viniste", "viniste", "vino", "vinimos", "vinieron"],
    command: ["ven", "vení", "venga"],
    subjunctive: ["venga", "vengas", "vengas", "venga", "vengamos", "vengan"] },
  poner: { present: ["pongo", "pones", "ponés", "pone", "ponemos", "ponen"],
    preterite: ["puse", "pusiste", "pusiste", "puso", "pusimos", "pusieron"],
    command: ["pon", "poné", "ponga"],
    subjunctive: ["ponga", "pongas", "pongas", "ponga", "pongamos", "pongan"] },
  conocer: { present: ["conozco", "conoces", "conocés", "conoce", "conocemos", "conocen"],
    command: ["conoce", "conocé", "conozca"],
    subjunctive: ["conozca", "conozcas", "conozcas", "conozca", "conozcamos", "conozcan"] },
  traer: { present: ["traigo", "traes", "traés", "trae", "traemos", "traen"],
    preterite: ["traje", "trajiste", "trajiste", "trajo", "trajimos", "trajeron"],
    command: ["trae", "traé", "traiga"],
    subjunctive: ["traiga", "traigas", "traigas", "traiga", "traigamos", "traigan"] },
  oir: { present: ["oigo", "oyes", "oís", "oye", "oímos", "oyen"],
    preterite: ["oí", "oíste", "oíste", "oyó", "oímos", "oyeron"],
    command: ["oye", "oí", "oiga"],
    subjunctive: ["oiga", "oigas", "oigas", "oiga", "oigamos", "oigan"] },
  conducir: { present: ["conduzco", "conduces", "conducís", "conduce", "conducimos", "conducen"],
    preterite: ["conduje", "condujiste", "condujiste", "condujo", "condujimos", "condujeron"],
    command: ["conduce", "conducí", "conduzca"],
    subjunctive: ["conduzca", "conduzcas", "conduzcas", "conduzca", "conduzcamos", "conduzcan"] },
  equivaler: { present: ["equivalgo", "equivales", "equivalés", "equivale", "equivalemos", "equivalen"],
    command: ["equivale", "equivalé", "equivalga"],
    subjunctive: ["equivalga", "equivalgas", "equivalgas", "equivalga", "equivalgamos", "equivalgan"] },
  caer: { present: ["caigo", "caes", "caés", "cae", "caemos", "caen"],
    preterite: ["caí", "caíste", "caíste", "cayó", "caímos", "cayeron"],
    command: ["cae", "caé", "caiga"],
    subjunctive: ["caiga", "caigas", "caigas", "caiga", "caigamos", "caigan"] },
};
// Stem changes in present/subjunctive stressed forms (not nosotros;
// vos present keeps the infinitive stem: vos querés, vos podés).
const STEM_CHANGES = {
  "e>ie": ["pensar", "calentar", "empezar", "perder", "descender",
    "sentir", "sentirse", "querer", "tener", "venir", "nevar"],
  "o>ue": ["contar", "volar", "morder", "soltar", "mover", "poder",
    "doler", "llover", "soplar"],
  "e>i": ["pedir", "medir", "competir", "seguir", "perseguir",
    "decir", "servir", "repetir", "vestir", "elegir", "teñir",
    "derretir", "derretirse"],
  "u>ue": ["jugar"],
  "i>ie": ["adquirir"],
};
const stemChangeOf = (verb) => Object.entries(STEM_CHANGES)
  .find(([, verbs]) => verbs.includes(verb))?.[0] || null;
function changedStem(stem, change) {
  const [from, to] = change.split(">");
  const i = stem.lastIndexOf(from);
  return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + 1);
}
// -ir stem changers also shift in preterite usted/ustedes (pidió,
// sintió) and subjunctive nosotros (pidamos, sintamos).
const preteriteShift = (verb) => {
  const change = stemChangeOf(verb);
  if (!change || !verb.endsWith("ir")) return null;
  return change === "e>ie" ? "e>i" : change === "o>ue" ? "o>u" : change;
};
const REFLEXIVE = { yo: "me", tu: "te", vos: "te", usted: "se",
  nosotros: "nos", ustedes: "se" };
// levanta -> levánta (+te = levántate); siente -> siénte (+te).
const accentPenultimate = (word) => {
  const map = { a: "á", e: "é", i: "í", o: "ó", u: "ú" };
  const groups = [...word.matchAll(/[aeiou]+/g)];
  if (!groups.length) return word;
  // Diphthong stress stays: sienta -> siénta (+se = siéntese).
  const group = groups[0][0].length > 1 && groups.length <= 3
    ? groups[0] : groups[Math.max(0, groups.length - 2)];
  const i = group.index + group[0].length - 1;
  return word.slice(0, i) + map[word[i]] + word.slice(i + 1);
};
const stripAccents = (word) => word.normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

/** Conjugate one verb. Reflexive infinitives (levantarse) carry their
 *  pronoun; commands attach it (levántate / levantate / levántese).
 *  @param {string} infinitive @param {string} tense @param {string} person
 *  @returns {string|null} null when the cell does not exist (commands
 *  have no yo/nosotros). */
export function conjugateVerb(infinitive, tense, person) {
  const raw = String(infinitive || "").toLowerCase().trim();
  const reflexive = /(arse|erse|irse)$/.test(raw);
  const verb = reflexive ? raw.slice(0, -2) : raw;
  const ending = verb.slice(-2);
  if (!["ar", "er", "ir"].includes(ending)) return null;
  const i = VERB_PERSONS.indexOf(person);
  if (i < 0 || !VERB_TENSES.includes(tense)) return null;
  const stem = verb.slice(0, -2);
  const change = stemChangeOf(raw) || stemChangeOf(verb);
  let form;
  if (tense === "future") {
    form = `${IR_A[i]} a ${raw}`;
    return reflexive ? form.replace(` a ${raw}`,
      ` a ${REFLEXIVE[person]} ${verb}`) : form;
  }
  if (tense === "command") {
    const ci = ["tu", "vos", "usted"].indexOf(person);
    if (ci < 0) return null;
    form = TABLES[verb]?.command?.[ci];
    if (!form) {
      const base = person === "vos" ? stem
        : change && person !== "vos" ? changedStem(stem, change) : stem;
      // -go/-zco verbs command from the yo stem for usted (salga).
      const yoStem = TABLES[verb]?.present?.[0]?.replace(/o$/, "");
      form = (person === "usted" && yoStem ? yoStem : base) +
        COMMAND[ending][ci];
      if (person === "tu" && TABLES[verb]?.present)
        form = TABLES[verb].present[3]; // tú command = usted present
    }
    if (reflexive) {
      const pronoun = REFLEXIVE[person];
      form = person === "vos" ? stripAccents(form) + pronoun
        : accentPenultimate(form) + pronoun;
    }
    return form;
  }
  if (tense === "conditional") form = verb + CONDITIONAL[i];
  else if (TABLES[verb]?.[tense]) form = TABLES[verb][tense][i];
  else if (tense === "present" || tense === "subjunctive") {
    const stressed = ["yo", "tu", "usted", "ustedes"].includes(person) ||
      (tense === "subjunctive" && person === "vos") ||
      (tense === "subjunctive" && person === "nosotros" &&
        verb.endsWith("ir") && change);
    let base = stem;
    if (change && stressed)
      base = changedStem(stem, tense === "subjunctive" &&
        person === "nosotros" ? preteriteShift(verb) || change : change);
    if (tense === "subjunctive" && TABLES[verb]?.present?.[0] &&
        !TABLES[verb].subjunctive)
      base = TABLES[verb].present[0].replace(/o$/, "");
    // -uir verbs insert y in stressed present (construyo/construye),
    // but seguir/perseguir are -guir stem changers (sigo/sigue).
    if (tense === "present" && /uir$/.test(verb) &&
        !/guir$/.test(verb) && stressed && person !== "vos")
      form = stem + "y" + ENDINGS.present[ending][i];
    else if (tense === "subjunctive" && /uir$/.test(verb) &&
        !/guir$/.test(verb))
      form = stem + "y" + ENDINGS.subjunctive[ending][i];
    else if (["esquiar", "enviar", "confiar", "guiar"].includes(verb) &&
        stressed && person !== "vos" &&
        (tense === "present" || tense === "subjunctive"))
      form = stem.replace(/i$/, "í") + ENDINGS[tense][ending][i];
    else form = base + ENDINGS[tense][ending][i];
    // Orthographic yo/subjunctive: buscar->busque, llegar->llegue,
    // empezar->empiece, seguir->sigo/siga, conocer->conozco (table).
    if (tense === "subjunctive" || person === "yo") {
      if (/car$/.test(verb)) form = form.replace(/c(e|es|en|emos)$/, "qu$1");
      if (/gar$/.test(verb)) form = form.replace(/g(e|es|en|emos)$/, "gu$1");
      if (/zar$/.test(verb)) form = form.replace(/z(e|es|en|emos)$/, "c$1");
      form = form.replace(/gu(o|a|as|an|amos)$/, "g$1")
        .replace(/g(o|a|as|an|amos)$/, (m, e) =>
          /ger$|gir$/.test(verb) ? "j" + e : m);
      if (/[aeiou](cer|cir)$/.test(verb) && verb !== "hacer")
        form = form.replace(/c(o|a|as|an|amos)$/, "zc$1");
    }
  } else if (tense === "preterite") {
    let base = stem;
    const shift = preteriteShift(raw) || preteriteShift(verb);
    if (shift && ["usted", "ustedes"].includes(person))
      base = changedStem(stem, shift);
    form = base + ENDINGS.preterite[ending][i];
    if (person === "yo" && ending === "ar") // busqué, llegué, empecé
      form = form.replace(/cé$/, "qué").replace(/gé$/, "gué")
        .replace(/zé$/, "cé");
    if (/[aeo](er|ir)$/.test(verb) && !/guir$/.test(verb))
      form = form.replace(/iste$/, "íste").replace(/imos$/, "ímos");
    if (["usted", "ustedes"].includes(person) &&
        (/[aeo]er$/.test(verb) || (/uir$/.test(verb) && !/guir$/.test(verb))))
      form = form.replace(/ió$/, "yó").replace(/ieron$/, "yeron");
    if (verb.includes("ñ")) // tiñó, not tiñió
      form = form.replace(/ñió$/, "ñó").replace(/ñieron$/, "ñeron");
  } else form = stem + ENDINGS[tense][ending][i]; // imperfect
  return reflexive ? `${REFLEXIVE[person]} ${form}` : form;
}

/** All cells for one tense: {person: form|null}.
 *  @param {string} infinitive @param {string} tense */
export const verbParadigm = (infinitive, tense) =>
  Object.fromEntries(VERB_PERSONS.map((person) =>
    [person, conjugateVerb(infinitive, tense, person)]));

/** Aided chips for one tense: the correct forms (duplicates kept as
 *  separate chips when cells share a form) plus distractors from the
 *  same verb in other tenses, shuffled deterministically.
 *  @param {string} infinitive @param {string} tense @param {number} [seed] */
export function verbChips(infinitive, tense, seed = 7) {
  const correct = VERB_PERSONS.map((p) => conjugateVerb(infinitive, tense, p))
    .filter(Boolean);
  const distractors = [...new Set(VERB_TENSES.filter((t) => t !== tense)
    .flatMap((t) => VERB_PERSONS.map((p) =>
      conjugateVerb(infinitive, t, p))).filter(Boolean))]
    .filter((form) => !correct.includes(form)).slice(0, 4);
  const chips = [...correct, ...distractors]
    .map((form, index) => ({ id: `${index}-${form}`, form }));
  let s = seed;
  for (let i = chips.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [chips[i], chips[j]] = [chips[j], chips[i]];
  }
  return chips;
}

const COMMON_FIRST = ["hablar", "comer", "vivir", "ser", "estar", "ir",
  "tener", "querer", "poder", "decir", "hacer", "saber", "ver", "dar",
  "salir", "venir", "poner", "conocer", "pedir", "seguir"];
const GRAMMAR_GLOSSES = { hablar: "to speak", comer: "to eat",
  vivir: "to live", ser: "to be (identity)", estar: "to be (state/place)",
  ir: "to go", tener: "to have", querer: "to want",
  poder: "to be able to / can", decir: "to say / to tell",
  hacer: "to do / to make", saber: "to know (facts)", ver: "to see",
  dar: "to give", salir: "to leave / go out", venir: "to come",
  poner: "to put", conocer: "to know (people/places)" };
/** Verb pool for the activity: common verbs first, then every general
 *  deck infinitive (no phrases, slang, cussing, or idioms).
 *  @param {any[]} deck @returns {Array<{id: string, es: string, en: string,
 *    category: string, example: string}>} */
export function verbPool(deck) {
  const byInfinitive = new Map();
  for (const [es, en] of Object.entries(GRAMMAR_GLOSSES))
    byInfinitive.set(es, { id: `verb-${es}`, es, en,
      category: "grammar", example: "" });
  for (const card of deck || []) {
    const es = String(card.es || "").trim();
    if (!/^[a-záéíóúñ]+(ar|er|ir)(se)?$/.test(es)) continue;
    if (["slang", "cussing", "idioms"].includes(card.category)) continue;
    if (["ayer", "par", "impar"].includes(es)) continue; // not verbs
    if (!byInfinitive.has(es))
      byInfinitive.set(es, { id: card.id, es, en: card.en,
        category: card.category, example: card.example || "" });
  }
  return [...byInfinitive.values()].sort((a, b) => {
    const ai = COMMON_FIRST.indexOf(a.es), bi = COMMON_FIRST.indexOf(b.es);
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
  });
}

/** Five meaning choices for the infinitive vocab gate.
 *  @param {any} verb @param {any[]} pool */
export function vocabChoices(verb, pool) {
  const seed = [...verb.es].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  const others = pool.filter((v) => v.es !== verb.es && v.en !== verb.en);
  const picks = [];
  for (let k = 0; picks.length < 4 && k < others.length; k++) {
    const candidate = others[(seed + k * 17) % others.length];
    if (!picks.includes(candidate.en)) picks.push(candidate.en);
  }
  return [verb.en, ...picks].sort((a, b) =>
    ((seed + a.length * 7) % 5) - ((seed + b.length * 7) % 5));
}

/** Fresh per-verb activity state. Answers and submissions are kept
 *  per tense, so switching tense/verb and back loses nothing.
 *  @param {any} verb */
export function createVerbState(verb) {
  return { verbId: verb.id, es: verb.es,
    vocab: { attempt: "", correct: false, unlocked: false, tries: 0 },
    tenses: Object.fromEntries(VERB_TENSES.map((tense) => [tense,
      { answers: {}, submitted: null, savedAt: null }])) };
}
/** @param {any} state @param {any} verb @param {string} attempt */
export function answerVocab(state, verb, attempt) {
  const correct = normalizeText(attempt) === normalizeText(verb.en) ||
    normalizeText(attempt) ===
      normalizeText(String(verb.en).replace(/^to /, ""));
  state.vocab.attempt = attempt;
  state.vocab.tries += 1;
  state.vocab.correct = correct;
  if (correct) state.vocab.unlocked = true; // stays unlocked
  return correct;
}
/** Save one cell answer (draft). Editing a submitted cell clears its
 *  submitted verdict but keeps every other cell/tense intact.
 *  @param {any} state @param {string} tense @param {string} person
 *  @param {string} value */
export function setVerbAnswer(state, tense, person, value) {
  const slot = state.tenses[tense];
  if (!slot) return state;
  slot.answers[person] = value;
  slot.savedAt = Date.now();
  if (slot.submitted?.results?.[person] &&
      slot.submitted.results[person].attempt !== value)
    delete slot.submitted.results[person];
  return state;
}
/** Submit one tense separately: per-cell verdicts + score. Other
 *  tenses' drafts and submissions are untouched.
 *  @param {any} state @param {any} verb @param {string} tense */
export function submitVerbTense(state, verb, tense) {
  const slot = state.tenses[tense];
  const results = {};
  let correct = 0, total = 0;
  for (const person of VERB_PERSONS) {
    const answer = conjugateVerb(verb.es, tense, person);
    if (!answer) continue;
    total += 1;
    const attempt = String(slot.answers[person] || "").trim();
    const exact = attempt.toLowerCase() === answer.toLowerCase();
    const accentOnly = !exact &&
      normalizeText(attempt) === normalizeText(answer);
    if (exact) correct += 1;
    results[person] = { attempt, answer, correct: exact, accentOnly };
  }
  slot.submitted = { results, correct, total, at: Date.now() };
  slot.savedAt = Date.now();
  return slot.submitted;
}
/** @param {any} state @param {string} tense */
export function verbTenseProgress(state, tense) {
  const slot = state?.tenses?.[tense];
  const filled = slot ? Object.values(slot.answers)
    .filter((v) => String(v || "").trim()).length : 0;
  return { filled, submitted: slot?.submitted || null,
    savedAt: slot?.savedAt || null };
}

// Tense-focused practice (Mark Dec 25): verbs approached two ways —
// all tenses/forms per verb, or one tense grouping across verbs.
export const TENSE_FOCUS = {
  all: { label: "All tenses", tenses: VERB_TENSES },
  present: { label: "Present only", tenses: ["present"] },
  past: { label: "Past (preterite + imperfect)", tenses: ["preterite", "imperfect"] },
  future: { label: "Future only", tenses: ["future"] },
  imperative: { label: "Imperative only", tenses: ["command"] },
  conditional: { label: "Conditional only", tenses: ["conditional"] },
  subjunctive: { label: "Subjunctive only", tenses: ["subjunctive"] },
};
export const tensesForFocus = (focus) =>
  (TENSE_FOCUS[focus] || TENSE_FOCUS.all).tenses;
