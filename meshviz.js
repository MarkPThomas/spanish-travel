// Mesh graph visualization (v78): related-words graph with skill heat.
// Pure logic (no DOM): heat from SRS state, decayed by time since last
// review relative to interval; deterministic layouts for the three zoom
// levels (categories -> hierarchy -> words); canvas pan/zoom transforms
// and hit-testing. Rendering lives in app.js. Offline: all data local.
import { stageFor, stageIndex } from "./srs.js";
import { GRAPH_NODES, CATEGORY_PARENTS, categoryChildren, nodeById } from "./graph.js";

const DAY = 86400000;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Personal stats + heat for one SRS state.
 * heat in [-1,+1]: earned skill (stage/reps/accuracy) decayed when the
 * card is overdue — a mature card left untested cools through zero to
 * negative. Uncovered (never reviewed) => covered:false, heat:null.
 * fill in [0,1]: how full the node disc is drawn (coverage/strength). */
export function wordHeat(state, now = Date.now()) {
  if (!state || !state.reviews)
    return { covered: false, heat: null, fill: 0, accuracy: null,
      lastTested: null, stage: "new", reviews: 0, lapses: 0,
      intervalDays: 0, due: null, overdueDays: 0 };
  const reviews = state.reviews, lapses = state.lapses || 0;
  const accuracy = clamp(1 - lapses / reviews, 0, 1);
  const stage = stageFor(state);
  const earned = clamp(stageIndex(stage) / 3 * 0.55
    + Math.min(state.reps || 0, 6) / 6 * 0.25 + accuracy * 0.20, 0, 1);
  const interval = Math.max(state.intervalDays || 0, 0);
  const last = state.lastReviewed || null;
  const daysSince = last ? Math.max(0, (now - last) / DAY) : 0;
  const overdueDays = Math.max(0, daysSince - Math.max(interval, 1));
  // Decay: half-life scales with interval (min 3d); long-overdue -> cold.
  const freshness = Math.exp(-overdueDays / Math.max(interval, 3) * 0.9);
  const heat = clamp((earned * 2 - 1) * freshness - (1 - freshness) * 0.85, -1, 1);
  return { covered: true, heat: Math.round(heat * 100) / 100,
    fill: Math.round(clamp(0.25 + earned * 0.75, 0, 1) * 100) / 100,
    accuracy: Math.round(accuracy * 100), lastTested: last, stage,
    reviews, lapses, intervalDays: interval,
    due: state.due || null, overdueDays: Math.round(overdueDays * 10) / 10,
    ease: state.ease ?? null };
}

/** Heat colour: -1 cold blue -> 0 teal/green -> +1 hot red.
 * Uncovered = hollow grey (handled by renderer via covered flag). */
export function heatColor(heat, alpha = 1) {
  if (heat === null || heat === undefined) return `rgba(148,163,184,${alpha})`;
  const stops = [[-1, [37, 99, 235]], [-0.5, [8, 145, 178]], [0, [22, 163, 74]],
    [0.5, [234, 179, 8]], [1, [220, 38, 38]]];
  const h = clamp(heat, -1, 1);
  for (let i = 1; i < stops.length; i++) {
    if (h <= stops[i][0]) {
      const [h0, c0] = stops[i - 1], [h1, c1] = stops[i];
      const t = (h - h0) / (h1 - h0);
      const c = c0.map((v, j) => Math.round(v + (c1[j] - v) * t));
      return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
    }
  }
  return `rgba(220,38,38,${alpha})`;
}
export const heatLabel = (heat) => heat === null ? "not covered yet"
  : heat >= 0.6 ? "hot — strong & fresh" : heat >= 0.2 ? "warm — solid"
  : heat >= -0.2 ? "cooling — due soon" : heat >= -0.6 ? "cold — decayed"
  : "frozen — long overdue / weak";

// Deterministic hash jitter so layouts are stable between visits.
export function hash01(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

/** Aggregate heat/coverage for a set of card states. */
export function aggregateHeat(states, now = Date.now()) {
  const heats = states.map((s) => wordHeat(s, now));
  const covered = heats.filter((h) => h.covered);
  return { total: states.length, covered: covered.length,
    coverage: states.length ? covered.length / states.length : 0,
    heat: covered.length
      ? Math.round(covered.reduce((a, h) => a + h.heat, 0) / covered.length * 100) / 100
      : null,
    fill: states.length ? covered.length / states.length : 0 };
}

/** Zoom level from scale: semantic zoom category -> hierarchy -> words. */
export const ZOOM_LEVELS = ["categories", "hierarchy", "words"];
export function zoomLevelForScale(scale) {
  return scale < 0.85 ? "categories" : scale < 1.9 ? "hierarchy" : "words";
}
export const scaleForLevel = (level) =>
  level === "categories" ? 0.62 : level === "hierarchy" ? 1.25 : 2.6;

/** Level 0: category graph nodes laid out by level columns.
 * Edges: parent (hierarchy) + prerequisite. Node heat/coverage from the
 * deck cards in the node's category tags. */
export function categoryGraph(deck, progress, now = Date.now()) {
  const byCat = new Map();
  for (const c of deck) {
    if (!byCat.has(c.category)) byCat.set(c.category, []);
    byCat.get(c.category).push(progress[c.id]);
  }
  const perLevel = new Map();
  const nodes = GRAPH_NODES.map((g) => {
    const idx = perLevel.get(g.level) || 0; perLevel.set(g.level, idx + 1);
    const states = g.categories.flatMap((c) => byCat.get(c) || []);
    const agg = aggregateHeat(states, now);
    return { id: `cat:${g.id}`, kind: "category", catId: g.id,
      label: g.label, level: g.level, x: g.level * 340,
      y: idx * 92 + (hash01(g.id) - 0.5) * 26, r: 17 + Math.min(13, agg.total / 9),
      ...agg };
  });
  const pos = new Map(nodes.map((n) => [n.catId, n]));
  const edges = [];
  for (const g of GRAPH_NODES) {
    const parent = CATEGORY_PARENTS[g.id];
    if (parent && pos.has(parent))
      edges.push({ a: `cat:${parent}`, b: `cat:${g.id}`, kind: "parent" });
    for (const r of g.requires)
      if (pos.has(r)) edges.push({ a: `cat:${r}`, b: `cat:${g.id}`, kind: "requires" });
  }
  return { nodes, edges };
}

/** Level 1: hierarchy around a focus category — ancestors, the node,
 * subcategories, prerequisites/unlocks, laid out in rings by relation. */
export function hierarchyGraph(focusId, deck, progress, now = Date.now()) {
  const all = categoryGraph(deck, progress, now);
  const byId = new Map(all.nodes.map((n) => [n.catId, n]));
  const focus = nodeById(focusId) || GRAPH_NODES[0];
  const ring = (ids, radius, a0) => ids.map((id, i) => {
    const n = byId.get(id); if (!n) return null;
    const a = a0 + (ids.length > 1 ? (i / (ids.length - 1) - 0.5) * 2.2 : 0);
    return { ...n, x: Math.cos(a) * radius, y: Math.sin(a) * radius };
  }).filter(Boolean);
  const ancestors = []; let cur = CATEGORY_PARENTS[focus.id];
  while (cur) { ancestors.push(cur); cur = CATEGORY_PARENTS[cur]; }
  const children = categoryChildren(focus.id).map((c) => c.id);
  const unlocks = GRAPH_NODES.filter((g) => g.requires.includes(focus.id)).map((g) => g.id);
  const nodes = [{ ...byId.get(focus.id), x: 0, y: 0, r: 26 },
    ...ring(ancestors, 240, -Math.PI / 2),
    ...ring(children, 300, Math.PI / 2),
    ...ring(focus.requires, 300, Math.PI),
    ...ring([...new Set([...unlocks, ...focus.suggests])], 300, 0)];
  const seen = new Set(), uniq = nodes.filter((n) =>
    seen.has(n.id) ? false : (seen.add(n.id), true));
  const ids = new Set(uniq.map((n) => n.id));
  return { nodes: uniq,
    edges: all.edges.filter((e) => ids.has(e.a) && ids.has(e.b)) };
}

/** Level 2: words of a category (deck cards in its tags) + mesh
 * neighbours just outside it. Edges: mesh derivation parent->child.
 * Layout: deterministic phyllotaxis spiral, related words pulled near
 * their parent by a few relaxation passes over mesh edges. */
export function wordGraph(catId, deck, progress, mesh, now = Date.now(), limit = 220) {
  const g = nodeById(catId);
  const cats = new Set(g ? g.categories : [catId]);
  const cards = deck.filter((c) => cats.has(c.category)).slice(0, limit);
  const cardByKey = new Map();
  // mesh key = normalised headword; match card by mesh node category+es
  const nodes = [], nodeByKey = new Map();
  cards.forEach((c, i) => {
    const a = i * 2.39996, rad = 26 * Math.sqrt(i + 1);
    const h = wordHeat(progress[c.id], now);
    const node = { id: `word:${c.id}`, kind: "word", cardId: c.id,
      label: c.es, en: c.en, category: c.category,
      x: Math.cos(a) * rad, y: Math.sin(a) * rad,
      r: 9 + (h.covered ? 4 : 0), ...h };
    nodes.push(node); cardByKey.set(c.id, node);
  });
  // index mesh nodes by es label for edge lookup
  if (mesh) for (const n of mesh.values()) nodeByKey.set(n.es.toLowerCase(), n);
  const byLabel = new Map(nodes.map((n) => [n.label.toLowerCase(), n]));
  const edges = [], seenEdge = new Set();
  if (mesh) for (const n of mesh.values()) {
    const from = byLabel.get(n.es.toLowerCase()); if (!from) continue;
    for (const ch of n.children) {
      const child = mesh.get(ch.key); if (!child) continue;
      const to = byLabel.get(child.es.toLowerCase());
      if (to && to !== from) {
        const k = `${from.id}>${to.id}`;
        if (!seenEdge.has(k)) { seenEdge.add(k);
          edges.push({ a: from.id, b: to.id, kind: "derives", relation: ch.relation }); }
      } else if (!to) {
        // neighbour outside category: faint satellite node
        const id = `word:mesh:${child.key}`;
        if (!nodes.some((x) => x.id === id) && nodes.length < limit + 60) {
          const a = hash01(child.key) * Math.PI * 2;
          nodes.push({ id, kind: "word", meshKey: child.key, label: child.es,
            en: child.en, category: child.category || "", outside: true,
            x: from.x + Math.cos(a) * 120, y: from.y + Math.sin(a) * 120,
            r: 8, covered: false, heat: null, fill: 0, accuracy: null,
            lastTested: null, stage: "new", reviews: 0, lapses: 0,
            intervalDays: 0, due: null, overdueDays: 0 });
        }
        const k = `${from.id}>${id}`;
        if (!seenEdge.has(k)) { seenEdge.add(k);
          edges.push({ a: from.id, b: id, kind: "derives", relation: ch.relation }); }
      }
    }
  }
  // relaxation: pull edge endpoints toward ~90px separation
  const pos = new Map(nodes.map((n) => [n.id, n]));
  for (let pass = 0; pass < 24; pass++)
    for (const e of edges) {
      const a = pos.get(e.a), b = pos.get(e.b); if (!a || !b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - 95) / d * 0.04;
      a.x += dx * f; a.y += dy * f; b.x -= dx * f; b.y -= dy * f;
    }
  return { nodes, edges };
}

/** Pan/zoom transform helpers (world <-> screen). */
export const toScreen = (t, x, y) => ({ x: x * t.scale + t.tx, y: y * t.scale + t.ty });
export const toWorld = (t, x, y) => ({ x: (x - t.tx) / t.scale, y: (y - t.ty) / t.scale });
export function zoomAt(t, sx, sy, factor) {
  const scale = clamp(t.scale * factor, 0.25, 5);
  const w = toWorld(t, sx, sy);
  return { scale, tx: sx - w.x * scale, ty: sy - w.y * scale };
}
export function fitTransform(nodes, width, height, pad = 50) {
  if (!nodes.length) return { scale: 1, tx: width / 2, ty: height / 2 };
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = clamp(Math.min((width - pad * 2) / Math.max(maxX - minX, 1),
    (height - pad * 2) / Math.max(maxY - minY, 1)), 0.2, 2.8);
  return { scale, tx: width / 2 - (minX + maxX) / 2 * scale,
    ty: height / 2 - (minY + maxY) / 2 * scale };
}
/** Nearest node within its radius (+slack) of a screen point, or null. */
export function hitTest(nodes, t, sx, sy, slack = 6) {
  let best = null, bestD = Infinity;
  for (const n of nodes) {
    const p = toScreen(t, n.x, n.y);
    const d = Math.hypot(p.x - sx, p.y - sy);
    if (d <= Math.max(n.r * t.scale, 10) + slack && d < bestD) { best = n; bestD = d; }
  }
  return best;
}
