// @ts-check
// CEFR / DELE / SIELE proficiency framework — pure module, no DOM.
// CEFR (Council of Europe) A1-C2 is the common scale. DELE (Instituto
// Cervantes) certifies each CEFR level A1-C2 as a separate exam.
// SIELE (Instituto Cervantes + universities) reports A1-C1 per skill.
// In-app tests/badges are study guides aligned to these bands —
// NOT official certification; only DELE/SIELE exams confer that.
export const BANDS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const BAND_INFO = {
  A1: { name: "Breakthrough", dele: "DELE A1", siele: "SIELE A1",
    vocab: "~500 words", grammar: "present, ser/estar, articles, gender/number",
    canDo: { reading: "signs, menus, simple notices",
      writing: "form fields, short notes about self",
      listening: "slow clear speech on familiar topics",
      speaking: "introductions, simple questions/answers" } },
  A2: { name: "Waystage", dele: "DELE A2", siele: "SIELE A2",
    vocab: "~1,000 words", grammar: "preterite/imperfect, reflexive, comparatives",
    canDo: { reading: "short simple texts, timetables, ads",
      writing: "short messages, past events simply",
      listening: "phrases on travel, shopping, family",
      speaking: "routine travel transactions, simple descriptions" } },
  B1: { name: "Threshold", dele: "DELE B1", siele: "SIELE B1",
    vocab: "~2,000 words", grammar: "future, conditional intro, subjunctive intro, por/para",
    canDo: { reading: "main points of clear standard texts",
      writing: "connected text, opinions with reasons",
      listening: "main points of clear speech, travel situations",
      speaking: "handle most travel situations, narrate experiences" } },
  B2: { name: "Vantage", dele: "DELE B2", siele: "SIELE B2",
    vocab: "~4,000 words", grammar: "subjunctive, conditional perfect, passive, connectors",
    canDo: { reading: "articles/reports, contemporary prose",
      writing: "clear detailed text, argue a viewpoint",
      listening: "extended speech, most TV/news",
      speaking: "fluent interaction, detailed explanation" } },
  C1: { name: "Effective operational proficiency", dele: "DELE C1", siele: "SIELE C1",
    vocab: "~8,000 words", grammar: "full subjunctive, idiom, register shifts",
    canDo: { reading: "long complex factual/literary texts",
      writing: "well-structured detailed text, complex subjects",
      listening: "extended speech, implicit meaning",
      speaking: "fluent spontaneous, precise expression" } },
  C2: { name: "Mastery", dele: "DELE C2", siele: "— (SIELE tops out at C1)",
    vocab: "16,000+ words", grammar: "nuance, irony, regional register",
    canDo: { reading: "virtually everything, abstract/complex",
      writing: "complex letters/reports, fine shades of meaning",
      listening: "any speech, fast native delivery",
      speaking: "precise, nuanced, effortless" } },
};
export const bandIndex = (b) => BANDS.indexOf(b);
// Category -> typical CEFR band where its core vocabulary lands.
export const CATEGORY_BAND = {
  travel: "A1", counting: "A1", colors: "A1", dates: "A1", relations: "A1",
  food: "A1", drinks: "A1", fruits: "A1", vegetables: "A1", animals: "A1",
  body: "A1", feelings: "A2", shopping: "A2", currency: "A2",
  transport: "A2", transportation: "A2", lodging: "A2", weather: "A2",
  directions: "A2", positional: "A2", comparative: "A2", geography: "A2",
  entertainment: "A2", sports: "A2", nature: "A2", mountain: "A2",
  seafood: "A2", buildings: "A2", architecture: "B1", medical: "B1",
  altitude: "B1", mountaineering: "B1", units: "B1", measurements: "B1",
  geometry: "B1", vehicles: "B1", cars: "B1", bicycles: "B1",
  motorcycles: "B1", boats: "B1", water: "B1", dancing: "B1",
  cocktails: "B1", ceviche: "B1", asado: "B1", anatomy: "B1",
  bones: "B2", flora: "B2", fauna: "B2", "sea-animals": "B2",
  "land-animals": "B2", birds: "B2", insects: "B2", manmade: "B2",
  "snow-ice": "B2", clouds: "B2", glaciers: "B2", business: "B2",
  stem: "B2", slang: "C1", cussing: "C1", idioms: "C1",
};
export const categoryBand = (c) => CATEGORY_BAND[c] || "B1";
/** Item band from intrinsic difficulty 1-4 + category band (average, rounded). */
export function itemBand(item, difficulty = 2) {
  const diffBand = [0, 0, 1, 3, 4][Math.max(1, Math.min(4, difficulty))]; // 1->A1 2->A2 3->B2 4->C1
  let idx = Math.round((diffBand + bandIndex(categoryBand(item?.category))) / 2);
  if (["idioms", "slang", "cussing"].includes(item?.category) && difficulty >= 4) idx = 5; // C2 nuance
  return BANDS[Math.max(0, Math.min(5, idx))];
}
/** Pool for a band test: items at band, widening to neighbours if thin. */
export function bandPool(items, band, difficultyOf = () => 2) {
  const tagged = items.map((it) => ({ ...it, band: itemBand(it, difficultyOf(it)) }));
  let pool = tagged.filter((it) => it.band === band);
  if (pool.length < 12) {
    const i = bandIndex(band);
    pool = tagged.filter((it) => Math.abs(bandIndex(it.band) - i) <= 1);
  }
  return pool;
}
export const TEST_SKILLS = ["reading", "listening", "writing", "speaking"];
/** 12 items, 3 per skill, deterministic rotation over the pool. */
export function levelTestItems(pool, band, seed = 0) {
  if (!pool.length) return [];
  const sorted = [...pool].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const start = Math.abs(seed) % sorted.length;
  const picked = [];
  for (let k = 0; k < 12; k++) {
    const it = sorted[(start + k * 7) % sorted.length];
    if (!picked.some((p) => p.id === it.id)) picked.push(it);
  }
  return picked.map((it, k) => ({ ...it, skill: TEST_SKILLS[k % 4], band }));
}
export const PASS_PCT = 80, SKILL_FLOOR = 50;
/** Grade per-skill scores [{skill,score}] (score 0-1 each) for a band. */
export function gradeLevelTest(band, results) {
  const per = {};
  for (const s of TEST_SKILLS) {
    const r = results.filter((x) => x.skill === s);
    per[s] = r.length ? Math.round(r.reduce((a, x) => a + x.score, 0) / r.length * 100) : null;
  }
  const pct = results.length
    ? Math.round(results.reduce((a, x) => a + x.score, 0) / results.length * 100) : 0;
  const passed = pct >= PASS_PCT &&
    TEST_SKILLS.every((s) => per[s] === null || per[s] >= SKILL_FLOOR);
  return { band, pct, perSkill: per, passed,
    badge: passed ? `🏅 ${band} ${BAND_INFO[band].name}` : null };
}
/** Record result into game.cefr; returns {game, result, newBadge, bonus}. */
export function recordCefrResult(game, band, results, now = Date.now()) {
  const g = structuredClone(game || {});
  g.cefr = g.cefr || { best: {}, badges: [] };
  const result = gradeLevelTest(band, results);
  const prev = g.cefr.best[band];
  if (!prev || result.pct > prev.pct)
    g.cefr.best[band] = { pct: result.pct, perSkill: result.perSkill, at: now };
  let newBadge = null, bonus = 0;
  if (result.passed && !g.cefr.badges.includes(band)) {
    g.cefr.badges.push(band); newBadge = result.badge;
    bonus = 50 * (bandIndex(band) + 1);
  } else if (result.passed) bonus = 10;
  return { game: g, result, newBadge, bonus };
}
/** Estimated band from a 0-100 proficiency score + evidence count. */
export function estimateBand(score, attempts = 0) {
  if (attempts < 10) return "—";
  return score < 15 ? "A1" : score < 35 ? "A2" : score < 55 ? "B1"
    : score < 75 ? "B2" : score < 90 ? "C1" : "C2";
}
export const NOT_OFFICIAL =
  "In-app CEFR bands/badges are a study guide aligned to CEFR/DELE/SIELE — " +
  "not official certification. Only DELE (A1–C2) or SIELE (A1–C1) exams confer credentials.";
