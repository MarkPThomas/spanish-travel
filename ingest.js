// @ts-check
// Lazy ingestion: words met in photo OCR / passages / song lyrics that
// are not already in the library are captured for future use — lemma,
// definition from the Read lexicon/morphology, guessed category,
// provenance — as SRS cards that join Review. Unknown-definition words
// are kept as pending entries (not drilled) until a definition exists,
// so OCR garble never becomes a flashcard with a made-up meaning.
// Local-first: library + offline sync queue in localStorage; sync to
// the online DB is opt-in via supabase/functions/ingested-words.
import { analyzePassage, fold } from "./read.js";
import { DECK } from "./deck.js";

export const INGEST_KEY = "spanish-ingested-v1";
export const emptyLibrary = () => ({ cards: [], queue: [],
  sync: { enabled: false, url: "", token: "" } });

const deckKeys = () => {
  const s = new Set();
  for (const c of DECK) { s.add(fold(c.es)); s.add(fold(c.standard || c.es)); }
  return s;
};
let DECK_KEYS = null;
export const inDeck = (lemma) =>
  (DECK_KEYS ||= deckKeys()).has(fold(lemma || ""));

const STOP_KINDS = new Set(["function"]);
/** Candidate new words from text. Skips deck words (by lemma), function
 *  words, proper nouns/hashtags/acronyms, and 1-2 letter fragments.
 *  @param {string} text @param {{type:string,label?:string,category?:string}} source
 *  @param {number} [now] */
export function candidatesFromText(text, source, now = Date.now()) {
  const out = new Map();
  for (const seg of analyzePassage(text || "")) {
    const t = seg.token; if (!t) continue;
    if (STOP_KINDS.has(t.kind) || t.proper || t.article) continue;
    let lemma = (t.lemma || seg.text || "").trim().toLowerCase();
    // Morphology lemmas are accent-folded (rapidamente); keep the
    // accented surface when it is the same word.
    if (fold(lemma) === fold(seg.text)) lemma = seg.text.toLowerCase();
    if (!lemma || lemma.includes(" ") || fold(lemma).length < 3) continue;
    if (/^\p{Lu}{2,}$/u.test(seg.text)) continue;
    if (t.card || inDeck(lemma)) continue; // already in library
    const key = fold(lemma);
    const prev = out.get(key);
    const prov = { type: source?.type || "read", label: source?.label || "",
      surface: seg.text, at: now };
    if (prev) { prev.seen++; continue; }
    out.set(key, { lemma, surface: seg.text, kind: t.kind,
      definition: t.definition || "", seen: 1,
      category: guessCategory(t, source?.category),
      provenance: [prov] });
  }
  return [...out.values()];
}

const KIND_CATEGORY = { verb: "grammar", adverb: "positional" };
/** Category guess: source category (song) wins, then kind, then a
 *  suffix heuristic, else "ingested" holding category. */
export function guessCategory(token, sourceCategory) {
  if (sourceCategory) return sourceCategory;
  if (KIND_CATEGORY[token?.kind]) return KIND_CATEGORY[token.kind];
  const w = fold(token?.lemma || token?.surface || "");
  if (/(cion|sion|dad|tad|eza|ura|miento|ancia|encia)$/.test(w)) return "stem";
  if (/(oso|osa|ble|ivo|iva|ante|iente)$/.test(w)) return "comparative";
  return "ingested";
}

export const cardIdFor = (lemma) => `ingested-${fold(lemma).replace(/\s+/g, "-")}`;
/** SRS-ready card in deck shape. Pending (no definition) cards carry
 *  en:"" and pending:true — excluded from drills until defined. */
export function makeIngestedCard(cand, now = Date.now()) {
  return { id: cardIdFor(cand.lemma), es: cand.lemma,
    en: cand.definition || "", pronunciation: "", example: "",
    category: cand.category || "ingested", country: "general", note: "",
    standard: cand.lemma, variants: [], ingested: true,
    kind: cand.kind || "noun", pending: !cand.definition,
    seen: cand.seen || 1, firstSeenAt: now, lastSeenAt: now,
    provenance: cand.provenance || [], syncedAt: null };
}

/** Merge candidates into library: dedupe by folded lemma (deck or
 *  existing), merge provenance/seen, fill a missing definition/category
 *  from a later sighting, queue every change for sync.
 *  @returns {{library:any, added:any[], updated:any[]}} */
export function ingestInto(library, candidates, now = Date.now()) {
  const lib = normalizeLibrary(library);
  const byKey = new Map(lib.cards.map((c) => [fold(c.es), c]));
  const added = [], updated = [];
  for (const cand of candidates || []) {
    if (inDeck(cand.lemma)) continue;
    const existing = byKey.get(fold(cand.lemma));
    if (!existing) {
      const card = makeIngestedCard(cand, now);
      lib.cards.push(card); byKey.set(fold(card.es), card);
      added.push(card); queueOp(lib, card, now); continue;
    }
    existing.seen = (existing.seen || 1) + (cand.seen || 1);
    existing.lastSeenAt = now;
    for (const p of cand.provenance || [])
      if (!existing.provenance.some((q) =>
        q.type === p.type && q.label === p.label && q.surface === p.surface))
        existing.provenance.push(p);
    if (!existing.en && cand.definition) {
      existing.en = cand.definition; existing.pending = false; }
    if (existing.category === "ingested" && cand.category &&
        cand.category !== "ingested") existing.category = cand.category;
    updated.push(existing); queueOp(lib, existing, now);
  }
  return { library: lib, added, updated };
}

function queueOp(lib, card, now) {
  lib.queue = lib.queue.filter((op) => op.id !== card.id);
  lib.queue.push({ id: card.id, op: "upsert", at: now, card: syncPayload(card) });
}
/** Wire shape for the online DB (no local-only fields). */
export function syncPayload(card) {
  return { id: card.id, es: card.es, en: card.en || "", kind: card.kind || "",
    category: card.category || "ingested", pending: !!card.pending,
    seen: card.seen || 1, first_seen_at: card.firstSeenAt || null,
    last_seen_at: card.lastSeenAt || null,
    provenance: card.provenance || [] };
}
export function normalizeLibrary(lib) {
  const base = emptyLibrary();
  if (!lib || typeof lib !== "object") return base;
  return { cards: Array.isArray(lib.cards) ? lib.cards : [],
    queue: Array.isArray(lib.queue) ? lib.queue : [],
    sync: { ...base.sync, ...(lib.sync || {}) } };
}
/** Cards ready to drill (defined only). */
export const drillableCards = (lib) =>
  normalizeLibrary(lib).cards.filter((c) => c.en && !c.pending);
export const pendingCards = (lib) =>
  normalizeLibrary(lib).cards.filter((c) => !c.en || c.pending);

/** Apply a sync response: drop acked ops, stamp syncedAt. Unacked ops
 *  stay queued (offline/retry). */
export function applySyncAck(library, ackedIds, now = Date.now()) {
  const lib = normalizeLibrary(library);
  const acked = new Set(ackedIds || []);
  lib.queue = lib.queue.filter((op) => !acked.has(op.id));
  for (const c of lib.cards) if (acked.has(c.id)) c.syncedAt = now;
  return lib;
}
export const validSyncUrl = (url) => /^https:\/\//.test(String(url || ""));
