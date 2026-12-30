// @ts-check
// Double-tap peek — pure lookup, no DOM. Given a word (and the word
// before it, for articles/pronouns), explain it: verb forms resolve to
// infinitive + person/tense + English; deck words resolve to their
// gloss with article/pronoun context (la trucha, lo siento).
import { conjugateVerb, verbPool, VERB_PERSONS, VERB_TENSES,
  VERB_TENSE_LABELS } from "./verb-activity.js";
import { analyzeToken } from "./read.js";

export const normWord = (w) => String(w || "").toLowerCase()
  .replace(/[¿?¡!.,;:()"«»“”'’]/g, "").trim();

const ARTICLES = { el: "the (masculine)", la: "the (feminine)",
  los: "the (masculine plural)", las: "the (feminine plural)",
  un: "a (masculine)", una: "a (feminine)",
  unos: "some (masculine plural)", unas: "some (feminine plural)" };
const PRONOUNS = { lo: "it / him (direct object)", la: "her / it (direct object)",
  los: "them (direct object)", las: "them (direct object)",
  le: "to him/her/you (formal)", les: "to them/you (plural)",
  me: "me / to me", te: "you / to you (informal)", se: "himself/herself/themselves, or impersonal",
  nos: "us / to us" };
// English subject per person; usted/ustedes are the Ecuador defaults
// for formal singular/plural "you".
const SUBJECT = { yo: "I", tu: "you (informal)", vos: "you (vos, Argentina)",
  usted: "you (formal) / he / she", nosotros: "we",
  ustedes: "you (plural/formal) / they" };
const TENSE_EN = { present: (s, b) => `${s} ${b}`,
  preterite: (s, b) => `${s} ${b} (completed past)`,
  imperfect: (s, b) => `${s} was/were ${b}-ing, or used to ${b} (background past)`,
  future: (s, b) => `${s} is/are going to ${b}`,
  conditional: (s, b) => `${s} would ${b}`,
  subjunctive: (s, b) => `that ${s} ${b} (subjunctive)`,
  command: (s, b) => `${b}! (command to ${s})` };

let indexCache = null;
/** Reverse index: conjugated form -> [{infinitive, en, tense, person}] */
export function verbFormIndex(deck) {
  if (indexCache) return indexCache;
  const idx = new Map();
  for (const verb of verbPool(deck)) {
    for (const tense of VERB_TENSES) for (const person of VERB_PERSONS) {
      const form = conjugateVerb(verb.es, tense, person);
      if (!form) continue;
      // Reflexive forms come back "me levanto"; index the verb part too.
      const bare = form.split(" ").pop();
      // Future "voy a comer" must not index bare "comer" as conjugated.
      const keys = tense === "future" ? [normWord(form)]
        : [normWord(form), normWord(bare)];
      for (const key of new Set(keys)) {
        if (!idx.has(key)) idx.set(key, []);
        idx.get(key).push({ infinitive: verb.es, en: verb.en, tense, person });
      }
    }
  }
  indexCache = idx;
  return idx;
}

const baseGloss = (en) => String(en || "").replace(/^to\s+/, "")
  .split("/")[0].split("(")[0].trim();

/** Explain one word. prev = preceding word in the phrase (may be "").
 *  Returns {title, lines[]} or null when unknown. */
export function peekWord(deck, word, prev = "") {
  const w = normWord(word), p = normWord(prev);
  if (!w) return null;
  const lines = [];
  if (p === "lo" && w === "siento") return {
    title: "lo siento — I'm sorry",
    lines: ["lo = it (direct object); siento = I feel (sentir, yo present).",
      "Literally \"I feel it\" — the standard apology."] };
  // Verb form?
  const hits = verbFormIndex(deck).get(w);
  if (hits?.length) {
    // Prefer present tense, then shortest infinitive, dedupe person/tense.
    const seen = new Set(), uniq = [];
    for (const h of [...hits].sort((a, b) =>
      VERB_TENSES.indexOf(a.tense) - VERB_TENSES.indexOf(b.tense)))
      { const k = `${h.infinitive}|${h.tense}|${h.person}`;
        if (!seen.has(k)) { seen.add(k); uniq.push(h); } }
    const first = uniq[0];
    const title = `${w} — ${first.infinitive} (${first.en})`;
    for (const h of uniq.slice(0, 4)) {
      const subj = SUBJECT[h.person];
      lines.push(`${h.person === "usted" ? "usted/él/ella" :
        h.person === "ustedes" ? "ustedes/ellos" : h.person} · ` +
        `${VERB_TENSE_LABELS[h.tense].toLowerCase()} — ` +
        `"${TENSE_EN[h.tense](subj, baseGloss(h.en))}"`);
    }
    if (uniq.some((h) => h.person === "ustedes"))
      lines.push("In Ecuador ustedes is the normal plural \"you\" (no vosotros).");
    if (uniq.some((h) => h.person === "usted"))
      lines.push("usted is the polite default in Ecuador.");
    if (p && PRONOUNS[p] && !ARTICLES[p])
      lines.unshift(`${p} = ${PRONOUNS[p]} — so "${p} ${w}" together.`);
    else if (p === "lo" || p === "la")
      lines.unshift(`${p} here is a pronoun: ${PRONOUNS[p]}.`);
    return { title, lines };
  }
  // Common-verb glossary (read.js) covers verbs outside the deck pool,
  // e.g. preparan -> preparar. Resolve person/tense by conjugating lemma.
  const tok = analyzeToken(w, p);
  if (tok.kind === "verb" && tok.lemma && tok.lemma !== w && tok.definition) {
    const matches = [];
    for (const tense of VERB_TENSES) for (const person of VERB_PERSONS) {
      const form = conjugateVerb(tok.lemma, tense, person);
      if (form && normWord(form.split(" ").pop()) === w && tense !== "future")
        matches.push({ infinitive: tok.lemma, en: tok.definition, tense, person });
    }
    if (matches.length) {
      const out = { title: `${w} — ${tok.lemma} (${tok.definition})`, lines: [] };
      for (const h of matches.slice(0, 4))
        out.lines.push(`${h.person === "usted" ? "usted/él/ella" :
          h.person === "ustedes" ? "ustedes/ellos" : h.person} · ` +
          `${VERB_TENSE_LABELS[h.tense].toLowerCase()} — ` +
          `"${TENSE_EN[h.tense](SUBJECT[h.person], baseGloss(h.en))}"`);
      if (matches.some((h) => h.person === "ustedes"))
        out.lines.push("In Ecuador ustedes is the normal plural \"you\" (no vosotros).");
      if (p && PRONOUNS[p]) out.lines.unshift(`${p} = ${PRONOUNS[p]}.`);
      return out;
    }
  }
  // Deck word / phrase, with article context and plural fallback.
  const cards = deck || [];
  const find = (es) => cards.find((c) => normWord(c.es) === es);
  let card = (p && find(`${p} ${w}`)) || find(w) ||
    find(`la ${w}`) || find(`el ${w}`) ||
    (w.endsWith("s") && (find(w.slice(0, -1)) ||
      find(`la ${w.slice(0, -1)}`) || find(`el ${w.slice(0, -1)}`))) ||
    (w.endsWith("es") && find(w.slice(0, -2)));
  if (card) {
    const title = `${card.es} — ${card.en}`;
    if (p && ARTICLES[p] && normWord(card.es).startsWith(p + " "))
      lines.push(`${p} = ${ARTICLES[p]}; the noun is ${w}.`);
    if (card.category) lines.push(`Category: ${card.category}`);
    if (card.example) lines.push(`Example: ${card.example}`);
    return { title, lines };
  }
  if (ARTICLES[w]) return { title: `${w} — ${ARTICLES[w]}`,
    lines: ["Article; double-tap the noun after it for the word itself."] };
  if (PRONOUNS[w]) return { title: `${w} — ${PRONOUNS[w]}`, lines: [] };
  return null;
}
