// @ts-check
// Next competitive gaps (v88, see COMPETITIVE.md) — pure, no DOM.
// ConjuGato contrast quizzes · Ella conjugation steps · Pimsleur
// hands-free audio · Dreaming input-hours · LingQ Read word-status
// shading · Quizlet timed Match.
import { conjugateVerb, VERB_TENSE_LABELS, VERB_PERSON_LABELS }
  from "./verb-activity.js";
import { shuffled } from "./match.js";

/* ---------- Contrast quizzes ---------- */
// Each item: sentence with ___, two contrasted forms, rule why.
const item = (prompt, answer, other, en, why) =>
  ({ prompt, answer, options: [answer, other], en, why });
export const CONTRAST_SETS = [
  { id: "ser-estar", label: "ser vs estar", rule:
      "ser = identity/origin/time/material; estar = location, state, result, progressive.",
    items: [
      item("La cumbre ___ muy alta.", "es", "está", "The summit is very high.", "Inherent trait → ser."),
      item("El refugio ___ a 4.600 metros.", "está", "es", "The refuge is at 4,600 m.", "Location → estar."),
      item("Nosotros ___ de California.", "somos", "estamos", "We are from California.", "Origin → ser."),
      item("Serhiy ___ cansado después de Cayambe.", "está", "es", "Serhiy is tired after Cayambe.", "Temporary state → estar."),
      item("Hoy ___ sábado.", "es", "está", "Today is Saturday.", "Time/date → ser."),
      item("La sopa ___ caliente.", "está", "es", "The soup is (currently) hot.", "Current state → estar; es caliente = spicy by nature."),
      item("El guía ___ ecuatoriano.", "es", "está", "The guide is Ecuadorian.", "Identity/nationality → ser."),
      item("___ lloviendo en Papallacta.", "Está", "Es", "It is raining in Papallacta.", "Progressive/weather state → estar."),
      item("La reunión ___ en el refugio.", "es", "está", "The meeting is at the refuge.", "Event location → ser (exception)."),
      item("Estoy ___ listo para salir.", "listo", "listo", "I am ready to leave.", "estar listo = ready; ser listo = clever."),
    ].filter((q) => q.options[0] !== q.options[1]) },
  { id: "por-para", label: "por vs para", rule:
      "para = purpose, destination, deadline, recipient; por = cause, exchange, duration, through/along, per.",
    items: [
      item("Salimos ___ la cumbre a la una.", "para", "por", "We leave for the summit at one.", "Destination → para."),
      item("Gracias ___ tu ayuda.", "por", "para", "Thanks for your help.", "Cause/gratitude → por."),
      item("Este regalo es ___ ti.", "para", "por", "This gift is for you.", "Recipient → para."),
      item("Caminamos ___ el valle.", "por", "para", "We walk through/along the valley.", "Through/along → por."),
      item("La tarea es ___ mañana.", "para", "por", "The homework is for tomorrow.", "Deadline → para."),
      item("Pagué veinte dólares ___ la cena.", "por", "para", "I paid twenty dollars for dinner.", "Exchange/price → por."),
      item("Estudio español ___ viajar.", "para", "por", "I study Spanish in order to travel.", "Purpose + infinitive → para."),
      item("Dormimos ___ ocho horas.", "por", "para", "We slept for eight hours.", "Duration → por."),
      item("___ mí, el café está bien.", "Para", "Por", "In my opinion, the coffee is fine.", "Opinion → para mí."),
      item("Lo hice ___ ti, porque estabas enfermo.", "por", "para", "I did it because of/for your sake.", "Cause/on behalf → por."),
    ] },
  { id: "past", label: "preterite vs imperfect", rule:
      "Preterite = completed, bounded events; imperfect = background, habit, ongoing, time/weather in past.",
    items: [
      item("Ayer ___ (llegar) al refugio a las tres.", "llegamos", "llegábamos", "Yesterday we arrived at 3.", "Bounded completed event → preterite."),
      item("Cuando era niño, ___ (jugar) afuera.", "jugaba", "jugué", "When I was a kid, I used to play outside.", "Habit → imperfect."),
      item("___ (hacer) sol cuando salimos.", "Hacía", "Hizo", "It was sunny when we left.", "Weather background → imperfect."),
      item("De repente, ___ (empezar) a nevar.", "empezó", "empezaba", "Suddenly it started to snow.", "Sudden bounded change → preterite."),
      item("Eran las dos cuando ___ (despertar).", "desperté", "despertaba", "It was two when I woke up.", "Time imperfect; interrupting event preterite."),
      item("Siempre ___ (comer) en ese restaurante.", "comíamos", "comimos", "We always used to eat there.", "Repeated habit → imperfect."),
      item("El año pasado ___ (viajar) a Perú.", "viajé", "viajaba", "Last year I traveled to Peru.", "Completed trip → preterite."),
      item("Mientras ___ (caminar), cantábamos.", "caminábamos", "caminamos", "While we were walking, we sang.", "Ongoing background → imperfect."),
    ] },
  { id: "saber-conocer", label: "saber vs conocer", rule:
      "saber = facts / how to do; conocer = be familiar with people/places.",
    items: [
      item("No ___ dónde está el baño.", "sé", "conozco", "I don't know where the bathroom is.", "Fact → saber."),
      item("¿___ a Serhiy?", "Conoces", "Sabes", "Do you know Serhiy?", "Person → conocer."),
      item("Ella ___ esquiar muy bien.", "sabe", "conoce", "She knows how to ski well.", "Know how → saber + infinitive."),
      item("Nosotros ___ Quito.", "conocemos", "sabemos", "We know Quito (been there).", "Place familiarity → conocer."),
      item("¿___ qué hora es?", "Sabes", "Conoces", "Do you know what time it is?", "Fact → saber."),
      item("Quiero ___ Ecuador.", "conocer", "saber", "I want to get to know Ecuador.", "Meet/experience → conocer."),
    ] },
  { id: "pedir-preguntar", label: "pedir vs preguntar", rule:
      "pedir = ask for a thing / order; preguntar = ask a question.",
    items: [
      item("Quiero ___ la cuenta, por favor.", "pedir", "preguntar", "I want to ask for the bill.", "Ask for thing → pedir."),
      item("Voy a ___ dónde queda el hotel.", "preguntar", "pedir", "I'll ask where the hotel is.", "Ask question → preguntar."),
      item("Ella ___ un café con leche.", "pidió", "preguntó", "She ordered a latte.", "Order → pedir."),
      item("El guía ___ si estábamos listos.", "preguntó", "pidió", "The guide asked if we were ready.", "Question → preguntar."),
      item("¿Puedes ___ ayuda?", "pedir", "preguntar", "Can you ask for help?", "Ask for help → pedir."),
      item("No tengas miedo de ___.", "preguntar", "pedir", "Don't be afraid to ask (questions).", "Questions → preguntar."),
    ] },
];
export const contrastSet = (id) =>
  CONTRAST_SETS.find((s) => s.id === id) || CONTRAST_SETS[0];

export function buildContrastRound(setId = "ser-estar",
    { size = 8, rng = Math.random } = {}) {
  const set = contrastSet(setId);
  const questions = shuffled(set.items, rng).slice(0, size)
    .map((q) => ({ ...q, options: shuffled(q.options, rng), setId: set.id }));
  return { setId: set.id, label: set.label, rule: set.rule,
    questions, index: 0, correct: 0, locked: false };
}
export function answerContrast(state, choice) {
  const q = state.questions[state.index];
  if (!q || state.locked) return { correct: false, question: q, done: !q };
  const correct = choice === q.answer;
  if (correct) state.correct += 1;
  state.locked = true;
  return { correct, question: q,
    done: state.index >= state.questions.length - 1 };
}
export function nextContrast(state) {
  state.index += 1; state.locked = false; return state;
}
export const contrastScore = (state) =>
  `${state.correct}/${state.questions.length} correct`;
export const contrastPoints = (state) =>
  state.correct * 5 +
  (state.questions.length && state.correct === state.questions.length ? 10 : 0);

/* ---------- Conjugation steps (Ella-style breakdown) ---------- */
const GROUP = { ar: "-ar", er: "-er", ir: "-ir" };
export function conjugationSteps(infinitive, tense = "present",
    person = "yo") {
  const inf = String(infinitive || "").toLowerCase().trim();
  const base = inf.endsWith("se") ? inf.slice(0, -2) : inf;
  const group = ["ar", "er", "ir"].find((g) => base.endsWith(g)) || "";
  const stem = group ? base.slice(0, -2) : base;
  const form = conjugateVerb(inf, tense, person);
  // Split form into shared stem part + ending for display.
  let shared = 0;
  while (shared < stem.length && shared < form.length &&
         stem[shared] === form[shared]) shared += 1;
  const ending = form.slice(shared);
  const regularStem = shared === stem.length;
  const steps = [
    { label: "Infinitive", value: inf,
      note: group ? `${GROUP[group]} verb` : "verb" },
    { label: "Stem", value: stem || "—",
      note: `drop -${group || "?"} from ${base}` },
    { label: "Tense + person",
      value: `${VERB_TENSE_LABELS[tense] || tense} · ${VERB_PERSON_LABELS[person] || person}`,
      note: tense === "future" ? "ir a + infinitive" :
        tense === "command" ? "command form" : "pick the ending for this cell" },
    { label: "Ending", value: ending ? `-${ending}` : "—",
      note: regularStem ? "regular stem kept" :
        `stem changes: ${stem}- → ${form.slice(0, shared)}- (irregular/stem-changing)` },
    { label: "Form", value: form,
      note: `${form.slice(0, shared)} + ${ending || "∅"}` },
  ];
  return { infinitive: inf, tense, person, form, stem, group, ending,
    irregular: !regularStem, steps };
}

/* ---------- Hands-free audio (Pimsleur-style graduated recall) ---------- */
export function handsFreeQueue(items, { size = 10 } = {}) {
  return (items || []).filter((c) => c?.es && c?.en).slice(0, size)
    .map((c) => ({ id: c.id || c.es, es: c.es, en: c.en,
      category: c.category || "" }));
}
/** Script for one item: prompt EN, think pause, answer ES, repeat. */
export function handsFreeScript(item, { thinkMs = 4000 } = {}) {
  if (!item) return [];
  return [
    { say: `How do you say: ${item.en}?`, lang: "en-US", pauseMs: thinkMs,
      phase: "prompt" },
    { say: item.es, lang: "es", pauseMs: 2500, phase: "answer" },
    { say: "Repeat.", lang: "en-US", pauseMs: 3000, phase: "repeat-cue" },
    { say: item.es, lang: "es", pauseMs: 1500, phase: "confirm" },
  ];
}
export const handsFreeMinutes = (items, thinkMs = 4000) =>
  Math.max(1, Math.round(items.length *
    (thinkMs + 2500 + 3000 + 1500 + 4000) / 60000));

/* ---------- Input-hours tracker (Dreaming Spanish-style) ---------- */
export const INPUT_KINDS = ["video", "podcast", "reading", "listening",
  "conversation", "hands-free", "songs"];
export const INPUT_LEVELS = [0, 50, 150, 300, 600, 1000, 1500];
export function emptyInputLog() { return { entries: [] }; }
export function addInputMinutes(log, { kind = "video", minutes = 0,
    at = Date.now() } = {}) {
  const entries = [...(log?.entries || [])];
  const mins = Math.max(0, Math.round(Number(minutes) || 0));
  if (mins > 0) entries.push({ kind: INPUT_KINDS.includes(kind) ? kind : "video",
    minutes: mins, at });
  return { entries: entries.slice(-2000) };
}
export function inputSummary(log, now = Date.now()) {
  const entries = log?.entries || [];
  const totalMin = entries.reduce((s, e) => s + (e.minutes || 0), 0);
  const weekMin = entries.filter((e) => e.at >= now - 7 * 86400000)
    .reduce((s, e) => s + (e.minutes || 0), 0);
  const hours = totalMin / 60;
  const level = INPUT_LEVELS.filter((h) => hours >= h).length; // 1..7
  const next = INPUT_LEVELS.find((h) => hours < h) ?? null;
  const byKind = {};
  for (const e of entries) byKind[e.kind] = (byKind[e.kind] || 0) + e.minutes;
  return { totalMinutes: totalMin, totalHours: Math.round(hours * 10) / 10,
    weekMinutes: weekMin, level, nextLevelHours: next,
    hoursToNext: next == null ? 0 : Math.round((next - hours) * 10) / 10,
    byKind };
}

/* ---------- Read word-status shading (LingQ 1–4) ---------- */
// 0 unknown (not in deck / never seen), 1 new, 2 learning, 3 known.
export function wordStatus(progressEntry, inDeck = true) {
  if (!inDeck || !progressEntry?.reviews) return 0;
  if (progressEntry.stage === "mature" ||
      (progressEntry.intervalDays || 0) >= 21) return 3;
  if ((progressEntry.reviews || 0) >= 3 ||
      (progressEntry.intervalDays || 0) >= 7) return 2;
  return 1;
}
export const WORD_STATUS_LABELS = ["unknown", "new", "learning", "known"];
export function statusForSegment(seg, progress = {}) {
  const card = seg?.token?.card;
  if (!card) return 0;
  return wordStatus(progress[card.id], true);
}
export function statusCounts(segments, progress = {}) {
  const counts = [0, 0, 0, 0];
  for (const seg of segments || []) if (seg.token)
    counts[statusForSegment(seg, progress)] += 1;
  return counts;
}

/* ---------- Timed Match (Quizlet) ---------- */
export function formatTime(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export function timedMatchResult({ pairs = 0, mistakes = 0,
    elapsedMs = 0 } = {}) {
  const seconds = Math.max(1, elapsedMs / 1000);
  const points = Math.max(0, Math.round(
    pairs * 10 - mistakes * 2 + Math.max(0, 60 - seconds) / 2));
  return { pairs, mistakes, elapsedMs, time: formatTime(elapsedMs),
    points };
}
export function updateBestTime(best, result) {
  const key = String(result.pairs);
  const prev = best?.[key];
  const isBest = !prev || result.elapsedMs < prev.elapsedMs;
  return { best: { ...(best || {}),
      [key]: isBest ? { elapsedMs: result.elapsedMs,
        mistakes: result.mistakes, at: Date.now() } : prev },
    isBest };
}
