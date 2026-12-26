// @ts-check
// Category graph: basic/general -> niche/advanced, prerequisites
// (hard = locked until met, soft = suggested first), completion dates,
// stale re-testing on a non-linear fadeout, refresher plans from weak
// retest parts. Pure module; state lives in game.graph.
import { ensureGame, makeCustomPlan } from "./gamify.js";

export const RETEST_INTERVALS_DAYS = [7, 30, 90, 180, 365];
export const RETEST_LABELS = ["weekly", "monthly", "quarterly", "half-yearly", "annually"];
export const NODE_COMPLETE = { minAttempts: 10, minAccuracy: 0.8 };
const DAY = 86400000;

// level: 0 foundations, 1 everyday, 2 situational, 3 niche/advanced.
// requires: hard prerequisites; suggests: soft (recommended first).
const n = (id, label, level, categories, requires = [], suggests = []) =>
  ({ id, label, level, categories, requires, suggests });
export const GRAPH_NODES = [
  n("counting", "Counting & numbers", 0, ["counting", "units"]),
  n("dates-time", "Days, dates & time", 0, ["dates"], ["counting"]),
  n("colors-shapes", "Colors, shapes & size", 0, ["colors", "geometry"]),
  n("directions", "Directions & position", 0, ["directions"], [], ["counting"]),
  n("positional", "Positional (inside, beside, over there)", 0, ["positional"], [], ["directions"]),
  n("comparative", "Relative & comparative", 1, ["comparative"], [], ["counting", "positional"]),
  n("feelings", "Feelings & body basics", 0, ["feelings", "body"]),
  n("relations", "Relations (family & friends)", 0, ["relations"], [], ["feelings"]),
  n("travel", "Travel essentials", 1, ["travel", "transport"], ["counting"], ["directions"]),
  n("food", "Food & eating", 1, ["food"], ["counting"]),
  n("drinks", "Drinks", 1, ["drinks"], [], ["food"]),
  n("lodging", "Lodging", 1, ["lodging"], ["travel"]),
  n("weather", "Weather", 1, ["weather", "dates"], [], ["dates-time"]),
  n("shopping", "Shopping & transactions", 1, ["shopping"], ["counting"], ["travel"]),
  n("seafood", "Seafood & coastal food", 2, ["seafood"], ["food"]),
  n("cocktails", "Cocktails & alcoholic drinks", 2, ["cocktails"], ["drinks"], ["food"]),
  n("ceviche", "Ceviche & cured seafood", 2, ["ceviche"], ["seafood"], ["drinks"]),
  n("asado", "Argentine asado & parrilla", 2, ["asado"], ["food"], ["drinks"]),
  n("urban", "Urban life (clubs, restaurants, bathroom, library, museums)", 2,
    ["architecture", "manmade", "food", "travel"], ["travel", "shopping"], ["directions"]),
  n("tourism", "Tourism", 2, ["travel", "architecture", "food", "shopping"],
    ["travel", "shopping", "urban", "food"], ["dates-time", "weather"]),
  n("medical", "Medical & health", 2, ["medical", "body", "bones"], ["feelings"]),
  n("animals", "Animals", 1, ["animals", "fauna"], [], ["nature"]),
  n("sea-animals", "Sea animals", 2, ["sea-animals"], ["animals"], ["water"]),
  n("land-animals", "Land animals", 2, ["land-animals"], ["animals"]),
  n("birds", "Birds (air animals)", 2, ["birds"], ["animals"]),
  n("insects", "Bugs & insects (air animals)", 2, ["insects"], ["animals"]),
  n("architecture", "Architecture", 2, ["architecture", "manmade"], [], ["urban"]),
  n("buildings", "Buildings & structures", 2, ["buildings"], ["architecture"], ["urban"]),
  n("nature", "Nature, flora & fauna", 2, ["nature", "flora", "fauna", "animals"], [], ["weather"]),
  n("vehicles", "Vehicles & driving", 2, ["vehicles", "transport"], ["travel"]),
  n("anatomy", "Anatomy & movement", 1, ["anatomy"], [], ["feelings"]),
  n("sports", "Sports (team & athletics)", 2, ["sports"], ["anatomy"], ["feelings"]),
  n("entertainment", "Entertainment (movies, music, TV)", 1, ["entertainment"], [], ["urban"]),
  n("dancing", "Dancing", 2, ["dancing"], ["anatomy", "entertainment"], ["sports"]),
  n("geography", "Geography & landforms", 1, ["geography"], [], ["weather"]),
  n("water", "Water features (bay, beach, rapids, tides)", 2, ["water"], ["geography"], ["weather"]),
  n("transportation", "Transportation (boat, plane, train, metro)", 1, ["transportation", "transport", "vehicles"], ["travel"], ["directions"]),
  n("measurements", "Measurements & units (SI + Imperial)", 1, ["measurements"], ["counting"]),
  n("currency", "Currency & money", 1, ["currency"], ["counting"], ["shopping"]),
  n("stem", "STEM (science, tech, engineering, math)", 2, ["stem"], ["measurements"], ["counting"]),
  n("fruits", "Fruits", 1, ["fruits"], ["food"]),
  n("vegetables", "Vegetables", 1, ["vegetables"], ["food"]),
  n("rock-climbing", "Rock climbing", 2, ["mountaineering", "sports"], []),
  n("mountain", "Mountain basics", 2, ["mountain", "nature"], ["weather"], ["travel"]),
  n("alpinism", "Alpinism / mountaineering", 3,
    ["mountaineering", "mountain", "altitude", "lodging"],
    ["travel", "weather", "mountain"], ["medical", "rock-climbing"]),
  n("altitude-medicine", "Altitude & expedition medicine", 3,
    ["altitude", "medical"], ["alpinism", "medical"]),
  n("cars", "Cars (parts, types, driving)", 2, ["cars"], ["transportation"], ["vehicles"]),
  n("boats", "Boats & sailing", 2, ["boats"], ["transportation"], ["water"]),
  n("bicycles", "Bicycles & cycling", 2, ["bicycles"], ["transportation"], ["sports"]),
  n("motorcycles", "Motorcycles", 2, ["motorcycles"], ["transportation"], ["vehicles"]),
  n("snow-ice", "Snow & ice types", 2, ["snow-ice"], ["weather", "mountain"], ["alpinism"]),
  n("clouds", "Clouds & sky", 2, ["clouds"], ["weather"], ["mountain"]),
  n("glaciers", "Glaciers & crevasses", 3, ["glaciers"], ["mountain", "weather"], ["alpinism", "snow-ice"]),
  n("business", "Business (contracts, meetings, scheduling)", 2, ["business", "shopping"], ["dates-time", "currency"], ["shopping", "counting"]),
  n("register", "Slang, idioms & register", 3, ["slang", "idioms", "cussing"],
    ["urban"], ["tourism"]),
];
export const nodeById = (id) => GRAPH_NODES.find((x) => x.id === id) || null;

/** Node mastery from category proficiency evidence in game.categories. */
export function nodeMastery(game, node) {
  const g = ensureGame(game); let attempts = 0, scoreSum = 0;
  for (const c of node.categories) { const e = g.categories[c];
    if (e) { attempts += e.attempts; scoreSum += e.scoreSum; } }
  const accuracy = attempts ? scoreSum / attempts : 0;
  return { attempts, accuracy: Math.round(accuracy * 100),
    complete: attempts >= NODE_COMPLETE.minAttempts && accuracy >= NODE_COMPLETE.minAccuracy };
}
export function ensureGraph(game) {
  const g = ensureGame(game);
  g.graph = { completedAt: {}, retests: {}, ...(g.graph || {}) };
  g.graph.completedAt = g.graph.completedAt || {};
  g.graph.retests = g.graph.retests || {};
  return g;
}
/** Stamp completion dates for newly-complete nodes; schedule first retest. */
export function updateGraph(game, now = Date.now()) {
  const g = ensureGraph(structuredClone(game)); const newly = [];
  for (const node of GRAPH_NODES) {
    if (!g.graph.completedAt[node.id] && nodeMastery(g, node).complete) {
      g.graph.completedAt[node.id] = now; newly.push(node.id);
      g.graph.retests[node.id] = { stage: 0, lastAt: now, lastScore: null,
        dueAt: now + RETEST_INTERVALS_DAYS[0] * DAY };
    }
  }
  return { game: g, newly };
}
export function nodeStatus(game, node, now = Date.now()) {
  const g = ensureGraph(game); const m = nodeMastery(g, node);
  const met = (id) => !!g.graph.completedAt[id] ||
    (nodeById(id) && nodeMastery(g, nodeById(id)).complete);
  const hardMissing = node.requires.filter((id) => !met(id));
  const softMissing = node.suggests.filter((id) => !met(id));
  const completedAt = g.graph.completedAt[node.id] || null;
  const retest = g.graph.retests[node.id] || null;
  return { ...m, completedAt,
    state: completedAt ? "complete" : hardMissing.length ? "locked"
      : softMissing.length ? "suggested" : "unlocked",
    hardMissing, softMissing, retest,
    retestDue: !!(retest && retest.dueAt <= now) };
}
export const graphStatus = (game, now = Date.now()) =>
  GRAPH_NODES.map((node) => ({ node, ...nodeStatus(game, node, now) }));
export const dueRetests = (game, now = Date.now()) =>
  graphStatus(game, now).filter((r) => r.retestDue);

/** Topological prerequisite chain for a goal (wide->deep plan order). */
export function planChain(goalId, includeSoft = true) {
  const seen = new Set(), order = [];
  const visit = (id) => { if (seen.has(id)) return; seen.add(id);
    const node = nodeById(id); if (!node) return;
    for (const r of node.requires) visit(r);
    if (includeSoft) for (const s of node.suggests) visit(s);
    order.push(node); };
  visit(goalId); return order;
}
/** Organic lesson plan for a goal node, prerequisites first. */
export function planForGoal(goalId, skill = "reading", now = Date.now()) {
  const chain = planChain(goalId); const goal = nodeById(goalId);
  const plan = makeCustomPlan(`${goal ? goal.label : goalId} path`,
    chain.flatMap((x) => x.categories), skill, now);
  plan.units = chain.map((x) => ({ title: x.label, skill,
    categories: x.categories, gateItems: 8, nodeId: x.id }));
  return plan;
}
/** Grade a retest: pass advances fadeout stage; fail -> refresher plan
 *  from the node's weakest categories + back to weekly. */
export function recordRetest(game, nodeId, score, total, now = Date.now()) {
  let g = ensureGraph(structuredClone(game));
  const node = nodeById(nodeId); const pct = total ? score / total : 0;
  const passed = pct >= 0.8;
  const prev = g.graph.retests[nodeId] || { stage: 0 };
  const stage = passed ? Math.min(RETEST_INTERVALS_DAYS.length - 1, prev.stage + 1) : 0;
  g.graph.retests[nodeId] = { stage, lastAt: now,
    lastScore: Math.round(pct * 100),
    dueAt: now + RETEST_INTERVALS_DAYS[stage] * DAY };
  let refresher = null;
  if (!passed && node) {
    const weak = [...node.categories].sort((a, b) => {
      const acc = (c) => g.categories[c]?.attempts
        ? g.categories[c].scoreSum / g.categories[c].attempts : 0;
      return acc(a) - acc(b); });
    refresher = makeCustomPlan(`Refresher: ${node.label}`, weak, "reading", now);
    g.customPlans = [...(g.customPlans || []), refresher];
  }
  return { game: g, passed, pct: Math.round(pct * 100), stage,
    nextLabel: RETEST_LABELS[stage], refresher };
}

// ---- Category mesh walk (v74): same up/down/sideways exploration as
// the dictionary mesh, over category nodes. Parent = true subcategory
// (cocktails under drinks), distinct from prerequisites (alpinism
// requires travel/weather/mountain — none is its parent).
export const CATEGORY_PARENTS = {
  seafood: "food", cocktails: "drinks", ceviche: "seafood", asado: "food",
  fruits: "food", vegetables: "food", drinks: "food",
  lodging: "travel", tourism: "travel", urban: "travel",
  "sea-animals": "animals", "land-animals": "animals",
  birds: "animals", insects: "animals",
  buildings: "architecture", water: "geography",
  vehicles: "transportation", cars: "transportation", boats: "transportation",
  bicycles: "transportation", motorcycles: "transportation",
  "snow-ice": "mountain", glaciers: "mountain", clouds: "weather",
  alpinism: "mountain", "altitude-medicine": "alpinism",
  "rock-climbing": "mountain", dancing: "entertainment",
  currency: "shopping", business: "shopping",
};
export const categoryParent = (id) => CATEGORY_PARENTS[id] || null;
export const categoryChildren = (id) =>
  GRAPH_NODES.filter((x) => CATEGORY_PARENTS[x.id] === id);
/** Ancestor chain, nearest parent first (cycle-safe). */
export function categoryAncestors(id) {
  const out = [], seen = new Set([id]); let cur = CATEGORY_PARENTS[id];
  while (cur && !seen.has(cur)) { seen.add(cur); out.push(nodeById(cur));
    cur = CATEGORY_PARENTS[cur]; }
  return out.filter(Boolean);
}
/** Related = sideways: shared deck-category tags, shared prerequisites,
 *  or same parent (siblings), scored by overlap. Excludes nodes already
 *  shown as parent/child/prerequisite/suggested/unlocks. */
export function categoryNeighbors(id) {
  const node = nodeById(id); if (!node) return null;
  const parent = categoryParent(id) ? nodeById(categoryParent(id)) : null;
  const children = categoryChildren(id);
  const prerequisites = node.requires.map(nodeById).filter(Boolean);
  const suggested = node.suggests.map(nodeById).filter(Boolean);
  const unlocks = GRAPH_NODES.filter((x) => x.requires.includes(id));
  const suggestedFor = GRAPH_NODES.filter((x) => x.suggests.includes(id));
  const shown = new Set([id, parent?.id, ...children.map((x) => x.id),
    ...prerequisites.map((x) => x.id), ...suggested.map((x) => x.id),
    ...unlocks.map((x) => x.id), ...suggestedFor.map((x) => x.id)]);
  const related = GRAPH_NODES.filter((x) => !shown.has(x.id)).map((x) => {
    const sharedTags = x.categories.filter((c) => node.categories.includes(c));
    const sharedReq = x.requires.filter((r) => node.requires.includes(r));
    const sibling = parent && CATEGORY_PARENTS[x.id] === parent.id;
    const score = sharedTags.length * 3 + sharedReq.length + (sibling ? 2 : 0);
    const why = [...sharedTags.map((c) => `shares ${c}`),
      ...(sibling ? [`also under ${parent.label}`] : []),
      ...sharedReq.map((r) => `also needs ${nodeById(r)?.label || r}`)];
    return { node: x, score, why };
  }).filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.node.level - b.node.level)
    .slice(0, 10);
  if (!related.length) related.push(...GRAPH_NODES
    .filter((x) => !shown.has(x.id) && x.level === node.level).slice(0, 6)
    .map((x) => ({ node: x, score: 0, why: [`same level ${node.level}`] })));
  return { node, parent, ancestors: categoryAncestors(id), children,
    prerequisites, suggested, unlocks, suggestedFor, related };
}
/** Items in a category node: vocab cards + phrases (orthogonal tags). */
export function categoryItems(node, deck = [], phrases = []) {
  const cats = new Set(node.categories);
  const vocab = deck.filter((c) => cats.has(c.category));
  const ph = phrases.filter((p) => cats.has(p.category) ||
    (p.categories || []).some((c) => cats.has(c)));
  return { vocab, phrases: ph, total: vocab.length + ph.length };
}
export function searchCategories(q, limit = 24) {
  const s = String(q || "").toLowerCase().trim(); if (!s) return [];
  return GRAPH_NODES.filter((x) => x.id.includes(s) ||
    x.label.toLowerCase().includes(s) ||
    x.categories.some((c) => c.includes(s))).slice(0, limit);
}
export const randomCategory = (rng = Math.random) =>
  GRAPH_NODES[Math.floor(rng() * GRAPH_NODES.length)];
export function categoryMeshStats(deck = [], phrases = []) {
  return { nodes: GRAPH_NODES.length,
    withParent: Object.keys(CATEGORY_PARENTS).length,
    roots: GRAPH_NODES.filter((x) => !CATEGORY_PARENTS[x.id]).length,
    items: GRAPH_NODES.reduce((sum, x) =>
      sum + categoryItems(x, deck, phrases).total, 0) };
}
