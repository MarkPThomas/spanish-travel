// @ts-check
/**
 * Domain model (ARCHITECTURE.md §Domain model, v83).
 *
 * Bounded contexts, in DDD terms:
 *   Lexicon   — LexicalUnit entities (word / phrase / idiom / closed-list
 *               item / ingested word), Category entities, Relation edges.
 *   Learner   — per-user state (SRS, proficiency) keyed by unit id.
 *               Learner state NEVER lives on the LexicalUnit: the same
 *               unit is shared by every user, state is not.
 *   Practice  — sessions/drills over units (practice.js, session-mode.js).
 *   Progress  — plans, gates, awards (gamify.js, graph.js, cefr.js).
 *
 * This module is the Lexicon context's pure core: no DOM, no storage,
 * no imports from seed data (deck/phrases/closed adapt INTO it, so the
 * dependency arrow points seed -> domain, never back). Adapters at the
 * bottom translate legacy item shapes; new code should consume units.
 *
 * SOLID notes: single responsibility per factory/index; open/closed —
 * new unit kinds/relation types are data (the const lists), not new
 * branches in consumers; Liskov — every adapter returns the same
 * LexicalUnit shape, so drills treat word/phrase/idiom interchangeably;
 * interface segregation — consumers take the narrow view they need
 * (categoriesOf, learnerView) not the whole entity; dependency
 * inversion — UnitRepository depends on an injected iterable of units,
 * storage/sync adapters implement persistence elsewhere.
 */

/** Kinds of lexical unit. A phrase/idiom is a multiword unit, not a
 *  different species: same identity, categories, relations, learner
 *  state. `closed` = closed-list item (alphabet, counting, days…). */
export const UNIT_KINDS = ["word", "phrase", "idiom", "closed", "ingested"];
/** Linguistic part of speech (words; phrases carry "phrase"). */
export const PARTS_OF_SPEECH = ["noun", "verb", "adjective", "adverb",
  "pronoun", "preposition", "conjunction", "interjection", "phrase", "word"];
/** Typed edges in the lexical graph. Direction: from -> to reads as
 *  "from <type> to" (mojar -derives-> mojado; ceviche -member-of-> seafood
 *  is expressed via categories, not relations). */
export const RELATION_TYPES = ["derives", "derived-from", "synonym",
  "antonym", "collocates-with", "contains", "contained-in", "reply-to",
  "variant-of", "same-family"];
/** Language-learning skills, assessed/challenged separately. */
export const SKILLS = ["reading", "listening", "writing", "speaking"];

const ARTICLES = /^(el|la|los|las|un|una|unos|unas)\s+/i;
/** Accent-folded lookup key, article stripped: "la Cumbre" -> "cumbre".
 *  Canonical implementation; mesh.js re-exports it as `norm`. */
export const foldKey = (s) => String(s || "").toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(ARTICLES, "").replace(/[¿?¡!.,…]/g, "").trim();
/** Display headword with article stripped, accents kept. */
export const headword = (es) => String(es || "").replace(ARTICLES, "").trim();

const uniq = (xs) => [...new Set((xs || []).filter(Boolean))];
const freezeList = (xs) => Object.freeze(uniq(xs));

/**
 * LexicalUnit entity. Identity is `id` (stable across users/sync);
 * everything else is attributes. Immutable: edits produce a new unit
 * (withUnit), so seed data and learner views can't mutate each other.
 * @param {object} fields
 * @returns {Readonly<object>} unit
 */
export function createLexicalUnit(fields = {}) {
  const { id, kind = "word", es, en = "" } = fields;
  if (!id || typeof id !== "string") throw new Error("LexicalUnit: id required");
  if (!es || typeof es !== "string") throw new Error(`LexicalUnit ${id}: es required`);
  if (!UNIT_KINDS.includes(kind)) throw new Error(`LexicalUnit ${id}: unknown kind ${kind}`);
  const categories = freezeList(fields.categories?.length
    ? fields.categories : [fields.category]);
  return Object.freeze({
    id, kind, es, en,
    lemma: fields.lemma || headword(es),
    key: foldKey(fields.lemma || es),
    pos: PARTS_OF_SPEECH.includes(fields.pos) ? fields.pos
      : (kind === "phrase" || kind === "idiom" ? "phrase" : "word"),
    categories,
    category: categories[0] || "",
    pronunciation: fields.pronunciation || "",
    example: fields.example || "",
    situation: fields.situation || "",
    reply: fields.replyEs || fields.replyEn
      ? Object.freeze({ es: fields.replyEs || "", en: fields.replyEn || "" }) : null,
    difficulty: Math.min(4, Math.max(1, fields.difficulty || 1)),
    pattern: fields.pattern || (kind === "closed" ? "closed" : "open"),
    use: fields.use || "open",
    register: fields.register || "",
    country: fields.country || "general",
    standard: fields.standard || es,
    variants: Object.freeze([...(fields.variants || [])]),
    tenses: freezeList(fields.tenses || (fields.tense ? [fields.tense] : [])),
    provenance: Object.freeze([...(fields.provenance || [])]),
    pending: !!fields.pending,
  });
}
/** Immutable update: returns a new unit, original untouched. */
export const withUnit = (unit, patch) => createLexicalUnit({ ...unit, ...patch,
  replyEs: patch.replyEs ?? unit.reply?.es, replyEn: patch.replyEn ?? unit.reply?.en });

/** Categories are orthogonal tags across kinds/sections (never encoded
 *  in tab structure). Narrow view for practice/session consumers. */
export const categoriesOf = (item) => item?.categories?.length
  ? item.categories : [item?.category].filter(Boolean);
export const inCategory = (item, cat) => !cat || categoriesOf(item).includes(cat);

/** Category entity: a named node in the category graph. Membership is
 *  by tag on units; hierarchy/prerequisites live in graph.js. */
export function createCategory({ id, label = "", parent = null,
  prerequisites = [], suggested = [], custom = false } = {}) {
  if (!id) throw new Error("Category: id required");
  return Object.freeze({ id, label: label || id, parent,
    prerequisites: freezeList(prerequisites),
    suggested: freezeList(suggested), custom: !!custom });
}

/** Typed relation edge between two units (by id). */
export function createRelation({ from, to, type, note = "" } = {}) {
  if (!from || !to || from === to) throw new Error("Relation: distinct from/to required");
  if (!RELATION_TYPES.includes(type)) throw new Error(`Relation: unknown type ${type}`);
  return Object.freeze({ from, to, type, note });
}
const INVERSE = { derives: "derived-from", "derived-from": "derives",
  antonym: "antonym", synonym: "synonym", contains: "contained-in",
  "contained-in": "contains", "variant-of": "variant-of",
  "collocates-with": "collocates-with", "same-family": "same-family",
  "reply-to": "reply-to" };
export const inverseRelation = (r) =>
  createRelation({ from: r.to, to: r.from, type: INVERSE[r.type] || r.type, note: r.note });

/**
 * Per-user learner state for one unit — separate aggregate from the
 * unit itself. `srs` is the srs.js CardState; skills carry per-skill
 * evidence so reading/writing/listening/speaking stay separable.
 */
export function createLearnerUnitState({ userId = "local", unitId, srs = null,
  skills = {}, lastTestedAt = null, notes = "" } = {}) {
  if (!unitId) throw new Error("LearnerUnitState: unitId required");
  const skillState = {};
  for (const s of SKILLS) skillState[s] = Object.freeze(
    { attempts: 0, correct: 0, ...(skills[s] || {}) });
  return Object.freeze({ userId, unitId, srs,
    skills: Object.freeze(skillState), lastTestedAt, notes });
}
/** Read model joining a shared unit with one user's state. The unit
 *  object is referenced, never copied or mutated. */
export function learnerView(unit, progress = {}, userId = "local") {
  const srs = progress[unit.id] || null;
  return Object.freeze({ unit, userId, srs,
    seen: !!srs?.reviews, lastTestedAt: srs?.lastReviewed ?? null });
}

/** Infer POS for legacy cards that predate explicit `pos` (mesh.js
 *  guessPos delegates here so there is one heuristic, not two). */
export function inferPos(card) {
  if (card?.pos && PARTS_OF_SPEECH.includes(card.pos)) return card.pos;
  const h = foldKey(card?.es);
  if (/(ar|er|ir|arse|erse|irse)$/.test(h) && /^to /.test(card?.en || "")) return "verb";
  if (/mente$/.test(h)) return "adverb";
  if (ARTICLES.test(card?.es || "")) return "noun";
  if (/(oso|osa|ado|ada|ido|ida|ible|able|ante|iente)$/.test(h)) return "adjective";
  return "word";
}

/* ---- Adapters: legacy seed shapes -> LexicalUnit (anti-corruption
 * layer). Each preserves id/categories so progress keyed by id and
 * category sessions are unchanged. ---- */
export const unitFromCard = (card) => createLexicalUnit({
  ...card, kind: card.category === "idioms" ? "idiom"
    : card.ingested ? "ingested" : "word",
  pos: inferPos(card), register: card.note || "" });
export const unitFromPhrase = (p) => createLexicalUnit({ ...p, kind: "phrase" });
export const unitFromClosedItem = (it) => createLexicalUnit({ ...it, kind: "closed" });
export const unitFromIngested = (c) => createLexicalUnit({
  ...c, kind: "ingested", lemma: c.es, pos: c.kind || "word" });
/** Any legacy drill item -> unit, by its `type` tag. */
export function unitFromItem(item) {
  if (item?.kind && UNIT_KINDS.includes(item.kind) && item.key) return item;
  if (item?.type === "phrase") return unitFromPhrase(item);
  if (item?.type === "closed") return unitFromClosedItem(item);
  return unitFromCard(item);
}

/**
 * In-memory repository/index over units + relations. Persistence and
 * sync are adapters elsewhere (store.js, sync.js, ingest.js queue);
 * this depends only on injected iterables.
 */
export class UnitRepository {
  constructor(units = [], relations = []) {
    this.byId = new Map(); this.byKey = new Map(); this.byCategory = new Map();
    for (const u of units) this.add(u);
    this.relations = [];
    this.outgoing = new Map(); this.incoming = new Map();
    for (const r of relations) this.addRelation(r);
  }
  add(unit) {
    const u = unit.key ? unit : createLexicalUnit(unit);
    this.byId.set(u.id, u);
    if (!this.byKey.has(u.key)) this.byKey.set(u.key, []);
    this.byKey.get(u.key).push(u);
    for (const c of u.categories) {
      if (!this.byCategory.has(c)) this.byCategory.set(c, []);
      this.byCategory.get(c).push(u);
    }
    return u;
  }
  addRelation(relation) {
    const r = createRelation(relation);
    this.relations.push(r);
    for (const [map, k] of [[this.outgoing, r.from], [this.incoming, r.to]]) {
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(r);
    }
    return r;
  }
  get(id) { return this.byId.get(id) || null; }
  findByKey(es) { return this.byKey.get(foldKey(es)) || []; }
  inCategory(cat) { return cat ? (this.byCategory.get(cat) || []) : this.all(); }
  all() { return [...this.byId.values()]; }
  get size() { return this.byId.size; }
  /** Neighbours of a unit: outgoing + incoming edges, resolved. */
  neighbors(id) {
    const resolve = (edges, pick) => edges.map((r) =>
      ({ relation: r, unit: this.get(pick(r)) })).filter((x) => x.unit);
    return { unit: this.get(id),
      outgoing: resolve(this.outgoing.get(id) || [], (r) => r.to),
      incoming: resolve(this.incoming.get(id) || [], (r) => r.from) };
  }
  /** Coverage audit: counts by kind/category, units missing a gloss. */
  coverage() {
    const byKind = {}, missingGloss = [];
    for (const u of this.byId.values()) {
      byKind[u.kind] = (byKind[u.kind] || 0) + 1;
      if (!u.en && !u.pending) missingGloss.push(u.id);
    }
    return { total: this.size, byKind,
      categories: this.byCategory.size, relations: this.relations.length,
      missingGloss };
  }
}
export const buildUnitRepository = (units, relations) =>
  new UnitRepository(units, relations);
