// @ts-check
/**
 * Matching game: two sets of index-card strips, Spanish on one side and
 * English on the other; drag (or tap-tap) each Spanish strip onto its
 * translation. Aided recall — seeing all the answers at once — so it
 * deliberately does not touch SRS progress/intervals.
 *
 * Pure logic only; app.js owns rendering and pointer handling.
 */

const norm = (s) => String(s).toLowerCase().trim().replace(/\s+/g, " ");

/**
 * Strict vocab only: single words/short terms, no phrases or questions,
 * no slash-alternatives or parenthetical glosses that would make a pair
 * ambiguous, and no regional slang/cussing/idioms (phrases, register traps).
 * @param {{es: string, en: string, category: string, country?: string}} card
 */
export function isMatchable(card) {
  if (!card || ["slang", "cussing", "idioms", "grammar"].includes(card.category))
    return false;
  if (card.country && card.country !== "general") return false;
  const es = card.es || "", en = card.en || "";
  if (/[¿?¡!…]/.test(es) || /[/()]/.test(en)) return false;
  if (es.split(/\s+/).length > 3 || en.split(/\s+/).length > 4) return false;
  return es.length > 0 && en.length > 0;
}

/** Fisher–Yates with injectable rng (tests pin it). */
export function shuffled(items, rng = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Build one round: `size` pairs from a category (or all vocab), Spanish
 * strips in one order, English strips shuffled so no English strip sits
 * opposite its Spanish partner when that can be avoided.
 * Duplicate Spanish or English surfaces are dropped so every pair has
 * exactly one right answer.
 */
export function buildRound(cards, { category = "", size = 6, rng = Math.random } = {}) {
  const pool = [];
  const seenEs = new Set(), seenEn = new Set();
  for (const card of shuffled(cards.filter(isMatchable), rng)) {
    if (category && card.category !== category) continue;
    const es = norm(card.es), en = norm(card.en);
    if (seenEs.has(es) || seenEn.has(en)) continue;
    seenEs.add(es); seenEn.add(en);
    pool.push(card);
    if (pool.length >= size) break;
  }
  const pairs = pool.map((c) => ({ id: c.id, es: c.es, en: c.en,
    category: c.category }));
  let english = shuffled(pairs, rng);
  // Re-roll a few times to avoid any strip landing opposite its match.
  for (let tries = 0; tries < 12 &&
       english.some((p, i) => p.id === pairs[i].id); tries++)
    english = shuffled(pairs, rng);
  return { pairs, spanish: pairs, english };
}

/** Fresh game state for a round. */
export function createMatchState(round) {
  return { round, matched: new Set(), mistakes: 0, attempts: 0,
    selected: null };
}

/**
 * Try to pair Spanish strip `esId` onto English strip `enId`.
 * Returns {correct, done, already}. Wrong pairs count a mistake and
 * stay in play; matched pairs lock.
 */
export function attemptMatch(state, esId, enId) {
  if (state.matched.has(esId) || state.matched.has(enId))
    return { correct: false, done: isDone(state), already: true };
  state.attempts += 1;
  const correct = esId === enId;
  if (correct) state.matched.add(esId);
  else state.mistakes += 1;
  state.selected = null;
  return { correct, done: isDone(state), already: false };
}

export const isDone = (state) =>
  state.round.pairs.length > 0 &&
  state.matched.size === state.round.pairs.length;

/** Score line for the round, e.g. "4/6 matched · 2 mistakes". */
export function matchScore(state) {
  const total = state.round.pairs.length;
  const base = `${state.matched.size}/${total} matched`;
  if (!state.mistakes) return base;
  return `${base} · ${state.mistakes} mistake${state.mistakes === 1 ? "" : "s"}`;
}
