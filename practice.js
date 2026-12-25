// Practice structure (ARCHITECTURE.md): focused/blocked vs interleaved
// vs ramp, and categories as orthogonal tags across item types.
// Pure module, no DOM/storage.
export const PRACTICE_STRUCTURES = ["focused", "interleaved", "ramp"];
export const PRACTICE_LABELS = { focused: "Focused", interleaved: "Interleaved", ramp: "Ramp" };
export const normalizePractice = (v) =>
  PRACTICE_STRUCTURES.includes(v) ? v : "interleaved";
// Dice rolls structure per session (not per card: structure is how the
// queue is ordered). Dice off = manual toggle governs exactly.
export function rollPractice(manual, dice, rng = Math.random) {
  if (!dice) return normalizePractice(manual);
  return PRACTICE_STRUCTURES[Math.floor(rng() * PRACTICE_STRUCTURES.length)];
}
const keyOf = (item) => item.type ? `${item.type}:${item.category}` : item.category;
// Order a queue by structure. Focused: grouped blocks by type:category
// (stable within block). Interleaved: greedy, no same key back-to-back
// when an alternative remains. Ramp: first third blocked (encode),
// rest interleaved (discriminate).
export function orderQueue(items, structure = "interleaved") {
  const s = normalizePractice(structure);
  if (s === "focused") {
    const groups = new Map();
    for (const it of items) groups.set(keyOf(it), [...(groups.get(keyOf(it)) || []), it]);
    return [...groups.values()].flat();
  }
  if (s === "ramp" && items.length > 3) {
    const cut = Math.ceil(items.length / 3);
    return [...orderQueue(items.slice(0, cut), "focused"),
      ...orderQueue(items.slice(cut), "interleaved")];
  }
  const pool = [...items], out = [];
  while (pool.length) {
    const prev = out[out.length - 1];
    let idx = pool.findIndex((c) => !prev || keyOf(c) !== keyOf(prev));
    if (idx === -1) idx = 0;
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}
// Categories are orthogonal tags: an item carries categories[] whatever
// its type/section. Legacy items fall back to their single category.
export const categoriesOf = (item) =>
  item.categories?.length ? item.categories : [item.category].filter(Boolean);
export const inCategory = (item, cat) => !cat || categoriesOf(item).includes(cat);
// Mixed-type pool for one category: vocab cards + phrases + closed-list
// items, normalized to one drill shape {id,type,category,categories,es,en,
// situation,replyEs,replyEn,difficulty}.
export function mixedCategoryPool(cat, { cards = [], phrases = [], closed = [] } = {}) {
  const norm = (it, type) => ({
    id: it.id, type, category: it.category, categories: categoriesOf(it),
    es: it.es, en: it.en, situation: it.situation || it.en,
    replyEs: it.replyEs || it.example || "", replyEn: it.replyEn || "",
    difficulty: it.difficulty || 1,
  });
  return [
    ...cards.filter((c) => inCategory(c, cat)).map((c) => norm(c, "vocab")),
    ...phrases.filter((p) => inCategory(p, cat)).map((p) => norm(p, "phrase")),
    ...closed.filter((c) => inCategory(c, cat)).map((c) => norm(c, "closed")),
  ];
}
// Aided choose-5 from any pool: answer + 4 unique distractors,
// same-category first.
export function choicesFor(item, pool, rng = Math.random) {
  const rest = pool.filter((p) => p.id !== item.id);
  const ordered = [...rest.filter((p) => p.category === item.category),
    ...rest.filter((p) => p.category !== item.category)];
  const picks = [], seen = new Set([item.en]);
  while (picks.length < 4 && ordered.length) {
    const c = ordered.splice(Math.floor(rng() * ordered.length), 1)[0];
    if (!seen.has(c.en)) { seen.add(c.en); picks.push(c.en); }
  }
  const opts = [item.en, ...picks];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}
