// @ts-check
/**
 * @typedef {{peak: number, lastUsedAt: number|null,
 *   evidence: number}} ProfileEntry
 * @typedef {Record<string, any> & {version: number,
 *   calibratedAt: number|null, domains: Record<string, ProfileEntry>,
 *   areas: Record<string, ProfileEntry>, createdAt: number}} Profile
 * @typedef {Record<string, any> & {domain: string, difficulty: number,
 *   kind: string, area: string, prompt: string, answer: string,
 *   say: string|null, index?: number}} CalibratorItem
 * @typedef {{asked: number, used: number[], theta: Record<string, number>,
 *   counts: Record<string, number>, target: Record<string, number>,
 *   areaTheta: Record<string, number>,
 *   areaCounts: Record<string, number>}} CalibratorState
 */
// Proficiency profile + placement calibrator — pure module, no DOM/storage.
//
// Domains: the 29 vocab categories (travel…fauna, slang,
// cussing, idioms) + grammar +
// listening + speaking. Each domain holds a 0–100 score.
//
// DECAY MODEL (documented, deliberately simple):
//   effective(t) = floor + (peak − floor) · 2^(−daysSinceUse / halfLife)
//   floor = 0.35 · peak   (a retained core that does not decay away)
//   halfLife: vocab 45 d, grammar 60 d, listening/speaking 30 d
// Rationale: unused vocabulary halves its above-floor excess in ~6 weeks;
// grammar patterns are stickier; listening/speaking fluency rusts fastest.
// Decay is computed on read from {peak, lastUsedAt} — never destructive —
// and any practice first materializes the decayed score, then updates it,
// so returning after a gap starts from where you actually are.
// Scores are a study guide, not a CEFR certification; bands are "-ish".
import { normalizeText } from "./speech.js";
import { AREAS, AREA_LABELS, AREA_HALF_LIFE_DAYS, areasForFormat,
  isHearingPrompt, isSpeakingResponse } from "./modality.js";

export { AREAS, AREA_LABELS };

/** @type {string[]} */
export const DOMAINS = [
  "travel", "mountain", "medical", "altitude", "transport", "lodging",
  "food", "shopping", "drinks", "seafood", "cocktails", "ceviche", "asado", "colors", "counting", "weather", "dates",
  "animals", "sports", "architecture", "mountaineering",
  "body", "bones", "vehicles", "directions", "geometry", "units",
  "nature", "manmade", "feelings", "flora", "fauna", "geography", "entertainment", "dancing", "anatomy", "stem", "fruits", "vegetables", "measurements", "currency", "transportation", "water", "sea-animals", "land-animals", "birds", "insects", "buildings", "relations", "positional", "comparative", "cars", "boats", "bicycles", "motorcycles", "snow-ice", "clouds", "glaciers", "business", "slang", "cussing", "idioms", "grammar", "listening", "speaking",
];
/** @type {Record<string, string>} */
export const DOMAIN_LABELS = Object.fromEntries(
  DOMAINS.map((d) => [d, d[0].toUpperCase() + d.slice(1)]));
const DAY = 86400000;
/** @type {{floorRatio: number, halfLifeDays: Record<string, number>,
 *    vocabHalfLifeDays: number}} */
export const DECAY = {
  floorRatio: 0.35,
  halfLifeDays: { grammar: 60, listening: 30, speaking: 30 }, // vocab: 45
  vocabHalfLifeDays: 45,
};
/** @type {(domain: string) => number} */
export const halfLife = (domain) =>
  DECAY.halfLifeDays[domain] ?? DECAY.vocabHalfLifeDays;

/** @type {(score: number) => string} */
export const bandFor = (score) =>
  score < 15 ? "A0-ish (starting)" : score < 35 ? "A1-ish"
  : score < 55 ? "A2-ish" : score < 75 ? "B1-ish" : "B2-ish+";

/** @type {() => ProfileEntry} */
const emptyEntry = () => ({ peak: 0, lastUsedAt: null, evidence: 0 });
/** @param {number} [now] @returns {Profile} */
export function emptyProfile(now = Date.now()) {
  return {
    version: 2, calibratedAt: null,
    domains: Object.fromEntries(DOMAINS.map((d) => [d, emptyEntry()])),
    // Three modality areas, tracked alongside the 29 vocab domains.
    areas: Object.fromEntries(AREAS.map((a) => [a, emptyEntry()])),
    createdAt: now,
  };
}

// Migration: pre-modality profiles (v1, no areas) derive area levels from
// domains — hearing=listening, speaking=speaking, reading_writing=mean of
// vocab+grammar. Derived once, then areas are tracked in their own right.
/** @param {Profile|null|undefined} profile @param {number} [now]
 *  @returns {Profile} */
export function ensureAreas(profile, now = Date.now()) {
  const p = structuredClone(profile || emptyProfile(now));
  if (!p.domains) p.domains = emptyProfile(now).domains;
  // Backfill domains added after the profile was saved (e.g. the Dec 17
  // topical sets) so summaries/grading never see a missing key.
  for (const d of DOMAINS) if (!p.domains[d]) p.domains[d] = emptyEntry();
  if (p.areas && AREAS.every((a) => p.areas[a])) return p;
  const rw = DOMAINS.filter((d) => d !== "listening" && d !== "speaking");
  // Mean over domains with evidence only: a newly added empty domain must
  // not drag a migrated profile's reading_writing level toward zero.
  const mean = (ds) => {
    const seen = ds.filter((d) => (p.domains[d]?.evidence || 0) > 0);
    const use = seen.length ? seen : ds;
    return use.reduce((sum, d) => sum + (p.domains[d]?.peak || 0), 0) / use.length;
  };
  const latest = (ds) => Math.max(0, ...ds.map((d) => p.domains[d]?.lastUsedAt || 0)) || null;
  const evidence = (ds) => ds.reduce((sum, d) => sum + (p.domains[d]?.evidence || 0), 0);
  p.areas = {
    reading_writing: { peak: Math.round(mean(rw) * 10) / 10,
      lastUsedAt: latest(rw), evidence: evidence(rw) },
    hearing: { ...emptyEntry(), ...(p.domains.listening || {}) },
    speaking: { ...emptyEntry(), ...(p.domains.speaking || {}) },
  };
  p.version = 2;
  return p;
}

/** @param {ProfileEntry|null|undefined} entry
 *  @param {number} halfLifeDays @param {number} now @returns {number} */
function decayed(entry, halfLifeDays, now) {
  if (!entry || !entry.peak) return 0;
  if (!entry.lastUsedAt) return Math.round(entry.peak);
  const days = Math.max(0, (now - entry.lastUsedAt) / DAY);
  const floor = DECAY.floorRatio * entry.peak;
  return Math.round(floor + (entry.peak - floor) * 2 ** (-days / halfLifeDays));
}
/** @type {(profile: Profile|null|undefined, domain: string,
 *    now?: number) => number} */
export const effectiveScore = (profile, domain, now = Date.now()) =>
  decayed(profile?.domains?.[domain], halfLife(domain), now);
// Area decay: same model, area half-lives (RW 45 d, hearing/speaking 30 d).
/** @type {(profile: Profile|null|undefined, area: string,
 *    now?: number) => number} */
export const effectiveAreaScore = (profile, area, now = Date.now()) =>
  decayed(ensureAreas(profile, now).areas[area], AREA_HALF_LIFE_DAYS[area] ?? 45, now);
/** @type {(profile: Profile|null|undefined, now?: number)
 *    => Record<string, number>} */
export const areaScores = (profile, now = Date.now()) =>
  Object.fromEntries(AREAS.map((a) => [a, effectiveAreaScore(profile, a, now)]));

/** @type {(profile: Profile|null|undefined, domain: string,
 *    now?: number) => number|null} */
export const daysSinceUse = (profile, domain, now = Date.now()) => {
  const t = profile?.domains?.[domain]?.lastUsedAt;
  return t ? Math.floor((now - t) / DAY) : null;
};

// One graded result. grade: again|hard|good|easy (or boolean correct).
// Moves the decayed score toward 100 on success (bigger step when low),
// down on failure; sets peak = new score and restarts the decay clock.
/** @param {ProfileEntry|null|undefined} entry
 *  @param {number} halfLifeDays @param {string|boolean} grade
 *  @param {number} now @returns {ProfileEntry} */
function applyGrade(entry, halfLifeDays, grade, now) {
  const cur = decayed(entry, halfLifeDays, now);
  const step = { again: -0.12 * Math.max(cur, 20), hard: 0.03 * (100 - cur),
    good: 0.08 * (100 - cur), easy: 0.12 * (100 - cur) }[grade]
    ?? (grade ? 0.08 * (100 - cur) : -0.12 * Math.max(cur, 20));
  return { peak: Math.round(Math.min(100, Math.max(0, cur + step)) * 10) / 10,
    lastUsedAt: now, evidence: (entry?.evidence || 0) + 1 };
}
/** @param {Profile} profile @param {string} domain
 *  @param {string|boolean} grade @param {number} [now]
 *  @returns {Profile} */
export function recordResult(profile, domain, grade, now = Date.now()) {
  if (!DOMAINS.includes(domain)) return profile;
  const p = ensureAreas(profile, now);
  p.domains[domain] = applyGrade(p.domains[domain], halfLife(domain), grade, now);
  return p;
}
/** @param {Profile} profile @param {string} area
 *  @param {string|boolean} grade @param {number} [now]
 *  @returns {Profile} */
export function recordAreaResult(profile, area, grade, now = Date.now()) {
  if (!AREAS.includes(/** @type {any} */ (area))) return profile;
  const p = ensureAreas(profile, now);
  p.areas[area] = applyGrade(p.areas[area], AREA_HALF_LIFE_DAYS[area], grade, now);
  return p;
}

// Which domains a graded card feeds: its category (vocab or grammar),
// plus listening/speaking when the format's prompt/response exercised them
// (hear-speak feeds both). Areas come from the modality matrix.
/** @param {Record<string, any>} card @param {string} format
 *  @returns {string[]} */
export function domainsForCard(card, format) {
  const out = [DOMAINS.includes(card.category) ? card.category : "travel"];
  if (isHearingPrompt(format) && !out.includes("listening")) out.push("listening");
  if (isSpeakingResponse(format) && !out.includes("speaking")) out.push("speaking");
  return out;
}
export { areasForFormat };

// Grade a reviewed card once: category/modality domains + modality areas.
/** @param {Profile} profile @param {Record<string, any>} card
 *  @param {string} format @param {string|boolean} grade
 *  @param {number} [now] @returns {Profile} */
export function recordCardResult(profile, card, format, grade, now = Date.now()) {
  let p = ensureAreas(profile, now);
  for (const d of domainsForCard(card, format)) p = recordResult(p, d, grade, now);
  for (const a of areasForFormat(format)) p = recordAreaResult(p, a, grade, now);
  return p;
}

/** @type {(profile: Profile|null|undefined, now?: number)
 *    => Array<{domain: string, score: number, band: string,
 *      daysSinceUse: number|null, evidence: number}>} */
export const profileSummary = (profile, now = Date.now()) =>
  DOMAINS.map((domain) => {
    const score = effectiveScore(profile, domain, now);
    return { domain, score, band: bandFor(score),
      daysSinceUse: daysSinceUse(profile, domain, now),
      evidence: profile?.domains?.[domain]?.evidence || 0 };
  }).sort((a, b) => a.score - b.score);

/** @type {(profile: Profile|null|undefined, now?: number)
 *    => Array<{area: string, label: string, score: number, band: string,
 *      daysSinceUse: number|null, evidence: number}>} */
export const areaSummary = (profile, now = Date.now()) => {
  const p = ensureAreas(profile, now);
  return AREAS.map((area) => {
    const score = effectiveAreaScore(p, area, now);
    const t = p.areas[area]?.lastUsedAt;
    return { area, label: AREA_LABELS[area], score, band: bandFor(score),
      daysSinceUse: t ? Math.floor((now - t) / DAY) : null,
      evidence: p.areas[area]?.evidence || 0 };
  });
};

/** @type {(profile: Profile|null|undefined, now?: number,
 *    gapDays?: number) => boolean} */
export const needsRecalibration = (profile, now = Date.now(), gapDays = 21) =>
  !profile?.calibratedAt || (now - profile.calibratedAt) / DAY >= gapDays;

// --- Calibrator -------------------------------------------------------------
// 27 adaptive items across all 24 domains. Per domain an ability θ starts
// at 0; item difficulty 1–4 maps to b = (d − 2.5)·0.9; after each answer
// θ += 0.9·(correct − P(correct)) (Elo/logistic update) and the next item
// in that domain steps difficulty up on success, down on failure.
// Domain score = clamp(50 + 25θ). Domains are visited round-robin,
// grammar/listening/speaking first, so 27 items cover everything ≥1×
// with a second item for each priority domain.
// Every item is tagged with its modality area: type=reading_writing,
// listen=hearing, speak=speaking, so placement sets area levels too.
/** @type {Record<string, string>} */
const KIND_AREA = { type: "reading_writing", listen: "hearing", speak: "speaking" };
/** @type {(domain: string, difficulty: number, kind: string,
 *    prompt: string, answer: string, say?: string|null)
 *    => CalibratorItem} */
const item = (domain, difficulty, kind, prompt, answer, say = null) =>
  ({ domain, difficulty, kind, area: KIND_AREA[kind], prompt, answer, say });
/** @type {CalibratorItem[]} */
export const CALIBRATOR_BANK = [
  item("travel", 1, "type", "Say in Spanish: hello", "hola"),
  item("travel", 2, "type", "Say in Spanish: how much does it cost?", "cuanto cuesta"),
  item("travel", 3, "type", "Say in Spanish: I don't understand", "no entiendo"),
  item("travel", 4, "type", "Say in Spanish: can you repeat that more slowly?", "puede repetir mas despacio"),
  item("mountain", 1, "type", "Say in Spanish: the mountain", "la montana"),
  item("mountain", 2, "type", "Say in Spanish: the summit", "la cumbre"),
  item("mountain", 3, "type", "Say in Spanish: the crevasse", "la grieta"),
  item("mountain", 4, "type", "Say in Spanish: the headlamp", "la linterna frontal"),
  item("medical", 1, "type", "Say in Spanish: the pharmacy", "la farmacia"),
  item("medical", 2, "type", "Say in Spanish: I need a doctor", "necesito un medico"),
  item("medical", 3, "type", "Say in Spanish: my head hurts", "me duele la cabeza"),
  item("medical", 4, "type", "Say in Spanish: I have a fever and a cough", "tengo fiebre y tos"),
  item("altitude", 1, "type", "Say in Spanish: altitude sickness (Ecuador)", "soroche"),
  item("altitude", 2, "type", "Say in Spanish: what elevation are we at?", "a que altura estamos"),
  item("altitude", 3, "type", "Say in Spanish: acclimatization", "la aclimatacion"),
  item("altitude", 4, "type", "Say in Spanish: my oxygen saturation is low", "mi saturacion de oxigeno es baja"),
  item("transport", 1, "type", "Say in Spanish: the bus", "el bus"),
  item("transport", 2, "type", "Say in Spanish: the ticket", "el boleto"),
  item("transport", 3, "type", "Say in Spanish: what time does it leave?", "a que hora sale"),
  item("transport", 4, "type", "Say in Spanish: a one-way ticket to Mendoza", "un boleto de ida a mendoza"),
  item("lodging", 1, "type", "Say in Spanish: the room", "la habitacion"),
  item("lodging", 2, "type", "Say in Spanish: I have a reservation", "tengo una reserva"),
  item("lodging", 3, "type", "Say in Spanish: is breakfast included?", "el desayuno esta incluido"),
  item("lodging", 4, "type", "Say in Spanish: can I leave my backpack here?", "puedo dejar mi mochila aqui"),
  item("food", 1, "type", "Say in Spanish: water, please", "agua por favor"),
  item("food", 2, "type", "Say in Spanish: the check, please", "la cuenta por favor"),
  item("food", 3, "type", "Say in Spanish: I'm hungry", "tengo hambre"),
  item("food", 4, "type", "Say in Spanish: without tomato, please", "sin tomate por favor"),
  item("colors", 1, "type", "Say in Spanish: red", "rojo"),
  item("colors", 2, "type", "Say in Spanish: the blue sky", "el cielo azul"),
  item("colors", 3, "type", "Say in Spanish: a yellow tent", "una tienda amarilla"),
  item("colors", 4, "type", "Say in Spanish: what color is your jacket?", "de que color es tu chaqueta"),
  item("counting", 1, "type", "Say in Spanish: five", "cinco"),
  item("counting", 2, "type", "Say in Spanish: fifteen", "quince"),
  item("counting", 3, "type", "Say in Spanish: twenty-one", "veintiuno"),
  item("counting", 4, "type", "Say in Spanish: five thousand meters", "cinco mil metros"),
  item("weather", 1, "type", "Say in Spanish: it's sunny", "hace sol"),
  item("weather", 2, "type", "Say in Spanish: it's raining", "esta lloviendo"),
  item("weather", 3, "type", "Say in Spanish: the fog", "la niebla"),
  item("weather", 4, "type", "Say in Spanish: it's going to snow tonight", "va a nevar esta noche"),
  item("dates", 1, "type", "Say in Spanish: Monday", "lunes"),
  item("dates", 2, "type", "Say in Spanish: January", "enero"),
  item("dates", 3, "type", "Say in Spanish: the weekend", "el fin de semana"),
  item("dates", 4, "type", "Say in Spanish: what's today's date?", "que fecha es hoy"),
  item("animals", 1, "type", "Say in Spanish: the dog", "el perro"),
  item("animals", 2, "type", "Say in Spanish: the condor", "el condor"),
  item("animals", 3, "type", "Say in Spanish: the butterfly", "la mariposa"),
  item("animals", 4, "type", "Say in Spanish: we saw tracks in the snow", "vimos huellas en la nieve"),
  item("sports", 1, "type", "Say in Spanish: soccer", "el futbol"),
  item("sports", 2, "type", "Say in Spanish: to run", "correr"),
  item("sports", 3, "type", "Say in Spanish: the training", "el entrenamiento"),
  item("sports", 4, "type", "Say in Spanish: we won the game", "ganamos el partido"),
  item("architecture", 1, "type", "Say in Spanish: the church", "la iglesia"),
  item("architecture", 2, "type", "Say in Spanish: the tower", "la torre"),
  item("architecture", 3, "type", "Say in Spanish: the facade", "la fachada"),
  item("architecture", 4, "type", "Say in Spanish: the colonial neighborhood", "el barrio colonial"),
  item("mountaineering", 1, "type", "Say in Spanish: to climb", "escalar"),
  item("mountaineering", 2, "type", "Say in Spanish: the carabiner", "el mosqueton"),
  item("mountaineering", 3, "type", "Say in Spanish: the crack", "la fisura"),
  item("mountaineering", 4, "type", "Say in Spanish: we have to turn around", "hay que dar la vuelta"),
  item("body", 1, "type", "Say in Spanish: the head", "la cabeza"),
  item("body", 2, "type", "Say in Spanish: the knee", "la rodilla"),
  item("body", 3, "type", "Say in Spanish: the heart", "el corazon"),
  item("body", 4, "type", "Say in Spanish: I can't move my fingers", "no puedo mover los dedos"),
  item("bones", 1, "type", "Say in Spanish: the bone", "el hueso"),
  item("bones", 2, "type", "Say in Spanish: the ribs", "las costillas"),
  item("bones", 3, "type", "Say in Spanish: the fracture", "la fractura"),
  item("bones", 4, "type", "Say in Spanish: he broke his collarbone", "se rompio la clavicula"),
  item("vehicles", 1, "type", "Say in Spanish: the car", "el coche"),
  item("vehicles", 2, "type", "Say in Spanish: the train", "el tren"),
  item("vehicles", 3, "type", "Say in Spanish: the cable car", "el teleferico"),
  item("vehicles", 4, "type", "Say in Spanish: drive slowly on the mountain road", "maneja despacio en la carretera de montana"),
  item("directions", 1, "type", "Say in Spanish: north", "el norte"),
  item("directions", 2, "type", "Say in Spanish: to the left", "a la izquierda"),
  item("directions", 3, "type", "Say in Spanish: behind the rock", "detras de la roca"),
  item("directions", 4, "type", "Say in Spanish: the compass points north", "la brujula apunta al norte"),
  item("geometry", 1, "type", "Say in Spanish: the circle", "el circulo"),
  item("geometry", 2, "type", "Say in Spanish: round", "redondo"),
  item("geometry", 3, "type", "Say in Spanish: smooth ice", "hielo liso"),
  item("geometry", 4, "type", "Say in Spanish: the volcano is a perfect cone", "el volcan es un cono perfecto"),
  item("units", 1, "type", "Say in Spanish: the mile", "la milla"),
  item("units", 2, "type", "Say in Spanish: two liters of water", "dos litros de agua"),
  item("units", 3, "type", "Say in Spanish: the backpack is heavy", "la mochila es pesada"),
  item("units", 4, "type", "Say in Spanish: thirty-two degrees Fahrenheit is zero Celsius", "treinta y dos grados fahrenheit son cero celsius"),
  item("nature", 1, "type", "Say in Spanish: the ocean", "el oceano"),
  item("nature", 2, "type", "Say in Spanish: the valley", "el valle"),
  item("nature", 3, "type", "Say in Spanish: the waterfall", "la cascada"),
  item("nature", 4, "type", "Say in Spanish: the river flows into the ocean", "el rio desemboca en el oceano"),
  item("manmade", 1, "type", "Say in Spanish: the post office", "la oficina de correos"),
  item("manmade", 2, "type", "Say in Spanish: the traffic light", "el semaforo"),
  item("manmade", 3, "type", "Say in Spanish: the escalator", "la escalera mecanica"),
  item("manmade", 4, "type", "Say in Spanish: I am going to mail a postcard", "voy a enviar una postal"),
  item("feelings", 1, "type", "Say in Spanish: happy", "feliz"),
  item("feelings", 2, "type", "Say in Spanish: I am tired", "estoy cansado"),
  item("feelings", 3, "type", "Say in Spanish: he is jealous and angry", "esta celoso y enojado"),
  item("feelings", 4, "type", "Say in Spanish: how do you feel today?", "como te sientes hoy"),
  item("flora", 1, "type", "Say in Spanish: the tree", "el arbol"),
  item("flora", 2, "type", "Say in Spanish: the leaf", "la hoja"),
  item("flora", 3, "type", "Say in Spanish: the seed", "la semilla"),
  item("flora", 4, "type", "Say in Spanish: the plants grow after the rain", "las plantas crecen despues de la lluvia"),
  item("fauna", 1, "type", "Say in Spanish: the wildlife", "la fauna"),
  item("fauna", 2, "type", "Say in Spanish: the nest", "el nido"),
  item("fauna", 3, "type", "Say in Spanish: the predator", "el depredador"),
  item("fauna", 4, "type", "Say in Spanish: the condor is a protected species", "el condor es una especie protegida"),
  item("slang", 1, "type", "In Ecuador, 'chévere' means… (one English word)", "great"),
  item("slang", 2, "type", "In Chile, 'una luca' is how many pesos? (number)", "1000"),
  item("slang", 3, "type", "In Argentina, 'el laburo' means… (one English word)", "work"),
  item("slang", 4, "type", "In Chile, 'el colectivo' is a shared… (one English word)", "taxi"),
  item("cussing", 1, "type", "In Ecuador, 'una huevada' is… (one English word)", "bullshit"),
  item("cussing", 2, "type", "In Chile, 'el pico' can mean a peak or… (one English word)", "dick"),
  item("cussing", 3, "type", "In Argentina, 'una boludez' is… (one English word)", "bullshit"),
  item("cussing", 4, "type", "Argentina's classic damn-it exclamation: 'la concha de la…'", "lora"),
  item("idioms", 1, "type", "Idiom: 'meter la pata' means to… (two English words)", "screw up"),
  item("idioms", 2, "type", "Idiom: something that 'cuesta un ojo de la cara' is very…", "expensive"),
  item("idioms", 3, "type", "In Argentina, 'estar al horno' means to be in…", "trouble"),
  item("idioms", 4, "type", "In Chile, 'quedar marcando ocupado' means to be left…", "hanging"),
  item("grammar", 1, "type", "Conjugate: tener, yo, present", "tengo"),
  item("grammar", 2, "type", "Conjugate: querer, tú, present", "quieres"),
  item("grammar", 3, "type", "Conjugate: ir, yo, preterite", "fui"),
  item("grammar", 4, "type", "Conjugate: tener, vos, present (Argentina)", "tenes"),
  item("listening", 1, "listen", "Listen, then type what you heard", "gracias", "Gracias."),
  item("listening", 2, "listen", "Listen, then type what you heard", "donde esta el refugio", "¿Dónde está el refugio?"),
  item("listening", 3, "listen", "Listen, then type what you heard", "salimos a las seis de la manana", "Salimos a las seis de la mañana."),
  item("listening", 4, "listen", "Listen, then type what you heard", "el viento es muy fuerte en la cumbre", "El viento es muy fuerte en la cumbre."),
  item("speaking", 1, "speak", "Say aloud: hello, good morning", "hola buenos dias"),
  item("speaking", 2, "speak", "Say aloud: I need help, please", "necesito ayuda por favor"),
  item("speaking", 3, "speak", "Say aloud: my head hurts, I need to go down", "me duele la cabeza necesito bajar"),
  item("speaking", 4, "speak", "Say aloud: tomorrow we are going to climb the mountain", "manana vamos a subir la montana"),
  item("shopping", 1, "type", "Say in Spanish: how much does this cost?", "cuanto cuesta esto"),
  item("shopping", 2, "type", "Say in Spanish: I pay in cash", "pago en efectivo"),
  item("shopping", 3, "type", "Say in Spanish: can I try it on?", "puedo probarmelo"),
  item("shopping", 4, "type", "Say in Spanish: discount if I pay cash?", "descuento si pago en efectivo"),
  item("drinks", 1, "type", "Say in Spanish: a cold beer", "una cerveza fria"),
  item("drinks", 2, "type", "Say in Spanish: still water, please", "agua sin gas por favor"),
  item("drinks", 3, "type", "Say in Spanish: what fresh juices do you have?", "que jugos naturales tienen"),
  item("drinks", 4, "type", "Say in Spanish: another coffee, please", "otro cafe por favor"),
  item("seafood", 1, "type", "Say in Spanish: shrimp ceviche", "ceviche de camaron"),
  item("seafood", 2, "type", "Say in Spanish: is the fish fresh?", "el pescado es fresco"),
  item("seafood", 3, "type", "Say in Spanish: grilled trout", "trucha a la plancha"),
  item("seafood", 4, "type", "Say in Spanish: no shellfish for me", "sin mariscos para mi"),
  item("cocktails", 1, "type", "Say in Spanish: a pisco sour, please", "un pisco sour por favor"),
  item("cocktails", 2, "type", "Say in Spanish: with lots of ice", "con mucho hielo"),
  item("cocktails", 3, "type", "Say in Spanish: something alcohol-free", "algo sin alcohol"),
  item("cocktails", 4, "type", "Say in Spanish: make it less strong", "menos fuerte por favor"),
  item("ceviche", 1, "type", "Say in Spanish: fish ceviche", "ceviche de pescado"),
  item("ceviche", 2, "type", "Say in Spanish: very spicy", "bien picante"),
  item("ceviche", 3, "type", "Say in Spanish: what does the ceviche contain?", "que lleva el ceviche"),
  item("ceviche", 4, "type", "Say in Spanish: mixed ceviche to share", "ceviche mixto para compartir"),
  item("asado", 1, "type", "Say in Spanish: the grill", "la parrilla"),
  item("asado", 2, "type", "Say in Spanish: steak medium", "bife a punto"),
  item("asado", 3, "type", "Say in Spanish: what cuts do you have?", "que cortes tienen"),
  item("asado", 4, "type", "Say in Spanish: compliments to the grill cook", "felicitaciones al parrillero"),
  item("geography", 1, "type", "Say in Spanish: the valley", "el valle"),
  item("geography", 2, "type", "Say in Spanish: the coast", "la costa"),
  item("geography", 3, "type", "Say in Spanish: the canyon is deep", "el canon es profundo"),
  item("geography", 4, "type", "Say in Spanish: the river flows into the ocean", "el rio desemboca en el oceano"),
  item("entertainment", 1, "type", "Say in Spanish: the movie", "la pelicula"),
  item("entertainment", 2, "type", "Say in Spanish: live music", "musica en vivo"),
  item("entertainment", 3, "type", "Say in Spanish: with subtitles", "con subtitulos"),
  item("entertainment", 4, "type", "Say in Spanish: what series do you recommend?", "que serie me recomienda"),
  item("dancing", 1, "type", "Say in Spanish: to dance", "bailar"),
  item("dancing", 2, "type", "Say in Spanish: follow the rhythm", "seguir el ritmo"),
  item("dancing", 3, "type", "Say in Spanish: dance partner", "pareja de baile"),
  item("dancing", 4, "type", "Say in Spanish: I'm a beginner, teach me", "soy principiante enseneme"),
  item("anatomy", 1, "type", "Say in Spanish: the muscle", "el musculo"),
  item("anatomy", 2, "type", "Say in Spanish: swollen ankle", "tobillo hinchado"),
  item("anatomy", 3, "type", "Say in Spanish: bend the knee", "flexionar la rodilla"),
  item("anatomy", 4, "type", "Say in Spanish: the spine", "la columna vertebral"),
  item("stem", 1, "type", "Say in Spanish: science", "la ciencia"),
  item("stem", 2, "type", "Say in Spanish: the data", "el dato"),
  item("stem", 3, "type", "Say in Spanish: calculate the distance", "calcular la distancia"),
  item("stem", 4, "type", "Say in Spanish: the graph shows altitude", "la grafica muestra la altura"),
  item("fruits", 1, "type", "Say in Spanish: the apple", "la manzana"),
  item("fruits", 2, "type", "Say in Spanish: ripe mango", "mango maduro"),
  item("fruits", 3, "type", "Say in Spanish: passion fruit juice", "jugo de maracuya"),
  item("fruits", 4, "type", "Say in Spanish: in-season fruit", "fruta de temporada"),
  item("vegetables", 1, "type", "Say in Spanish: the potato", "la papa"),
  item("vegetables", 2, "type", "Say in Spanish: fresh vegetables", "verdura fresca"),
  item("vegetables", 3, "type", "Say in Spanish: without tomato or beans", "sin tomate y sin frejol"),
  item("vegetables", 4, "type", "Say in Spanish: from the garden", "de la huerta"),
  item("measurements", 1, "type", "Say in Spanish: one kilometer", "un kilometro"),
  item("measurements", 2, "type", "Say in Spanish: how much does it weigh?", "cuanto pesa"),
  item("measurements", 3, "type", "Say in Spanish: ten degrees Celsius", "diez grados celsius"),
  item("measurements", 4, "type", "Say in Spanish: convert the units", "convertir las unidades"),
  item("currency", 1, "type", "Say in Spanish: the dollar", "el dolar"),
  item("currency", 2, "type", "Say in Spanish: pay in cash", "pagar en efectivo"),
  item("currency", 3, "type", "Say in Spanish: exchange rate", "tipo de cambio"),
  item("currency", 4, "type", "Say in Spanish: small bills please", "billetes pequenos por favor"),
  item("transportation", 1, "type", "Say in Spanish: the train", "el tren"),
  item("transportation", 2, "type", "Say in Spanish: take the subway", "tomar el metro"),
  item("transportation", 3, "type", "Say in Spanish: round trip ticket", "boleto de ida y vuelta"),
  item("transportation", 4, "type", "Say in Spanish: the train tracks", "las vias del tren"),
  item("water", 1, "type", "Say in Spanish: the beach", "la playa"),
  item("water", 2, "type", "Say in Spanish: high tide", "marea alta"),
  item("water", 3, "type", "Say in Spanish: the river current", "la corriente del rio"),
  item("water", 4, "type", "Say in Spanish: safe to swim?", "segura para nadar"),
  item("sea-animals", 1, "type", "Say in Spanish: the whale", "la ballena"),
  item("sea-animals", 2, "type", "Say in Spanish: sea turtle", "tortuga marina"),
  item("sea-animals", 3, "type", "Say in Spanish: jellyfish sting", "picadura de medusa"),
  item("sea-animals", 4, "type", "Say in Spanish: saltwater fish", "pez de agua salada"),
  item("land-animals", 1, "type", "Say in Spanish: the llama", "la llama"),
  item("land-animals", 2, "type", "Say in Spanish: alpaca wool", "lana de alpaca"),
  item("land-animals", 3, "type", "Say in Spanish: spectacled bear", "oso de anteojos"),
  item("land-animals", 4, "type", "Say in Spanish: protected by law", "protegido por ley"),
  item("birds", 1, "type", "Say in Spanish: the condor", "el condor"),
  item("birds", 2, "type", "Say in Spanish: hummingbird", "el colibri"),
  item("birds", 3, "type", "Say in Spanish: fly in a flock", "volar en bandada"),
  item("birds", 4, "type", "Say in Spanish: nocturnal owl", "buho nocturno"),
  item("insects", 1, "type", "Say in Spanish: the bee", "la abeja"),
  item("insects", 2, "type", "Say in Spanish: mosquito bite", "picadura de mosquito"),
  item("insects", 3, "type", "Say in Spanish: bees pollinate flowers", "las abejas polinizan las flores"),
  item("insects", 4, "type", "Say in Spanish: brightly colored butterfly", "mariposa de colores vivos"),
  item("buildings", 1, "type", "Say in Spanish: the building", "el edificio"),
  item("buildings", 2, "type", "Say in Spanish: two-story house", "casa de dos pisos"),
  item("buildings", 3, "type", "Say in Spanish: suspension bridge", "puente colgante"),
  item("buildings", 4, "type", "Say in Spanish: well preserved ruins", "ruinas bien conservadas"),
  item("relations", 1, "type", "Say in Spanish: the family", "la familia"),
  item("relations", 2, "type", "Say in Spanish: my brother", "mi hermano"),
  item("relations", 3, "type", "Say in Spanish: close friend", "amigo cercano"),
  item("relations", 4, "type", "Say in Spanish: I miss my family", "extrano a mi familia"),
  item("positional", 1, "type", "Say in Spanish: here", "aqui"),
  item("positional", 2, "type", "Say in Spanish: inside or outside", "dentro o fuera"),
  item("positional", 3, "type", "Say in Spanish: beside the door", "al lado de la puerta"),
  item("positional", 4, "type", "Say in Spanish: beneath the bridge", "debajo del puente"),
  item("comparative", 1, "type", "Say in Spanish: better than", "mejor que"),
  item("comparative", 2, "type", "Say in Spanish: larger than", "mas grande que"),
  item("comparative", 3, "type", "Say in Spanish: colder than yesterday", "mas frio que ayer"),
  item("comparative", 4, "type", "Say in Spanish: the best of all", "el mejor de todos"),
  item("cars", 1, "type", "Say in Spanish: the engine", "el motor"),
  item("cars", 2, "type", "Say in Spanish: flat tire", "neumatico pinchado"),
  item("cars", 3, "type", "Say in Spanish: seat belt", "cinturon de seguridad"),
  item("cars", 4, "type", "Say in Spanish: we need a 4x4 for the refuge", "necesitamos un todoterreno para el refugio"),
  item("boats", 1, "type", "Say in Spanish: the boat", "el barco"),
  item("boats", 2, "type", "Say in Spanish: life jacket", "chaleco salvavidas"),
  item("boats", 3, "type", "Say in Spanish: anchor in the bay", "anclar en la bahia"),
  item("boats", 4, "type", "Say in Spanish: what time does it depart", "a que hora zarpa"),
  item("bicycles", 1, "type", "Say in Spanish: the bicycle", "la bicicleta"),
  item("bicycles", 2, "type", "Say in Spanish: mountain bike", "bicicleta de montana"),
  item("bicycles", 3, "type", "Say in Spanish: I got a flat", "pinche la rueda"),
  item("bicycles", 4, "type", "Say in Spanish: is the helmet included", "el casco esta incluido"),
  item("motorcycles", 1, "type", "Say in Spanish: the motorcycle", "la motocicleta"),
  item("motorcycles", 2, "type", "Say in Spanish: the clutch", "el embrague"),
  item("motorcycles", 3, "type", "Say in Spanish: dirt bike", "moto de cross"),
  item("motorcycles", 4, "type", "Say in Spanish: it skidded on gravel", "derrapo en la grava"),
  item("snow-ice", 1, "type", "Say in Spanish: powder snow", "nieve polvo"),
  item("snow-ice", 2, "type", "Say in Spanish: wind slab", "placa de viento"),
  item("snow-ice", 3, "type", "Say in Spanish: rime covers the tent", "la escarcha cubre la tienda"),
  item("snow-ice", 4, "type", "Say in Spanish: careful, slippery ice", "cuidado hielo resbaladizo"),
  item("clouds", 1, "type", "Say in Spanish: the cloud", "la nube"),
  item("clouds", 2, "type", "Say in Spanish: sea of clouds", "mar de nubes"),
  item("clouds", 3, "type", "Say in Spanish: will it clear up", "se va a despejar"),
  item("clouds", 4, "type", "Say in Spanish: lenticular means strong wind", "lenticular indica viento fuerte"),
  item("glaciers", 1, "type", "Say in Spanish: the crevasse", "la grieta"),
  item("glaciers", 2, "type", "Say in Spanish: the bergschrund", "la rimaya"),
  item("glaciers", 3, "type", "Say in Spanish: rope up before the glacier", "encordarse antes del glaciar"),
  item("glaciers", 4, "type", "Say in Spanish: the couloir is steep", "el corredor es empinado"),
  item("business", 1, "type", "Say in Spanish: the signature", "la firma"),
  item("business", 2, "type", "Say in Spanish: sign the contract", "firmar el contrato"),
  item("business", 3, "type", "Say in Spanish: schedule a meeting Monday", "programar una reunion el lunes"),
  item("business", 4, "type", "Say in Spanish: reschedule the appointment", "reprogramar la cita")
];
export const CALIBRATOR_LENGTH = 71;
/** @type {string[]} */
const VISIT_ORDER = ["grammar", "listening", "speaking",
  "travel", "mountain", "medical", "altitude", "transport", "lodging", "food",
  "colors", "counting", "weather", "dates",
  "animals", "sports", "architecture", "mountaineering",
  "body", "bones", "vehicles", "directions", "geometry", "units",
  "nature", "manmade", "feelings", "flora", "fauna", "geography", "entertainment", "dancing", "anatomy", "stem", "fruits", "vegetables", "measurements", "currency", "transportation", "water", "sea-animals", "land-animals", "birds", "insects", "buildings", "relations", "positional", "comparative", "cars", "boats", "bicycles", "motorcycles", "snow-ice", "clouds", "glaciers", "business", "shopping", "drinks", "seafood", "cocktails", "ceviche", "asado",
  "slang", "cussing", "idioms"];

/** @returns {CalibratorState} */
export function startCalibrator() {
  return {
    asked: 0, used: [],
    theta: Object.fromEntries(DOMAINS.map((d) => [d, 0])),
    counts: Object.fromEntries(DOMAINS.map((d) => [d, 0])),
    target: Object.fromEntries(DOMAINS.map((d) => [d, 2])),
    areaTheta: Object.fromEntries(AREAS.map((a) => [a, 0])),
    areaCounts: Object.fromEntries(AREAS.map((a) => [a, 0])),
  };
}

// Next adaptive item, or null when the placement is complete.
/** @param {CalibratorState} state @param {CalibratorItem[]} [bank]
 *  @returns {CalibratorItem|null} */
export function nextCalibratorItem(state, bank = CALIBRATOR_BANK) {
  if (state.asked >= CALIBRATOR_LENGTH) return null;
  const domain = VISIT_ORDER
    .filter((d) => bank.some((it, i) => it.domain === d && !state.used.includes(i)))
    .sort((a, b) => state.counts[a] - state.counts[b]
      || VISIT_ORDER.indexOf(a) - VISIT_ORDER.indexOf(b))[0];
  if (!domain) return null;
  const candidates = bank.map((it, i) => ({ it, i }))
    .filter(({ it, i }) => it.domain === domain && !state.used.includes(i))
    .sort((x, y) => Math.abs(x.it.difficulty - state.target[domain])
      - Math.abs(y.it.difficulty - state.target[domain]));
  return { ...candidates[0].it, index: candidates[0].i };
}

/** @type {(it: CalibratorItem, attempt: string) => boolean} */
export const checkCalibratorAnswer = (it, attempt) => {
  const a = normalizeText(attempt);
  if (!a) return false;
  const t = normalizeText(it.answer);
  return a === t || (t.includes(a) && a.length >= 4) || a.includes(t);
};

/** @param {CalibratorState} state @param {CalibratorItem} it
 *  @param {boolean} correct @returns {CalibratorState} */
export function answerCalibrator(state, it, correct) {
  const s = structuredClone(state);
  const b = (it.difficulty - 2.5) * 0.9;
  const expected = 1 / (1 + Math.exp(-(s.theta[it.domain] - b)));
  s.theta[it.domain] += 0.9 * ((correct ? 1 : 0) - expected);
  s.counts[it.domain] += 1;
  // Area ability from the same answer, damped (reading_writing sees many
  // items; a smaller step keeps its theta on the same scale).
  const area = it.area || KIND_AREA[it.kind] || "reading_writing";
  if (s.areaTheta) {
    const expA = 1 / (1 + Math.exp(-(s.areaTheta[area] - b)));
    s.areaTheta[area] += 0.45 * ((correct ? 1 : 0) - expA);
    s.areaCounts[area] += 1;
  }
  s.asked += 1;
  s.used.push(it.index);
  s.target[it.domain] = Math.min(4, Math.max(1,
    s.target[it.domain] + (correct ? 1 : -1)));
  return s;
}

// Placement result → profile. Unasked domains (bank gaps) inherit the mean
// vocab θ discounted by 0.3; evidence resets to the items actually answered.
/** @param {CalibratorState} state @param {number} [now]
 *  @returns {Profile} */
export function profileFromCalibrator(state, now = Date.now()) {
  const p = emptyProfile(now);
  p.calibratedAt = now;
  const vocab = DOMAINS.filter((d) => !["grammar", "listening", "speaking"].includes(d));
  const meanVocab = vocab.reduce((sum, d) => sum + state.theta[d], 0) / vocab.length;
  const toScore = (theta) => Math.round(Math.min(100, Math.max(0, 50 + 25 * theta)));
  for (const d of DOMAINS) {
    const theta = state.counts[d] ? state.theta[d] : meanVocab - 0.3;
    p.domains[d] = { peak: toScore(theta), lastUsedAt: now, evidence: state.counts[d] };
  }
  // Area levels from area-tagged items; fall back to the matching domain
  // theta for calibrator states saved before area tagging.
  const fallback = { reading_writing: meanVocab,
    hearing: state.theta.listening, speaking: state.theta.speaking };
  for (const a of AREAS) {
    const theta = state.areaCounts?.[a] ? state.areaTheta[a] : fallback[a];
    p.areas[a] = { peak: toScore(theta), lastUsedAt: now,
      evidence: state.areaCounts?.[a] || 0 };
  }
  return p;
}
