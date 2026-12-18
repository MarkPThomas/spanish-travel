// @ts-check
/**
 * Opposites recall: curated antonym pairs for two modes in the Match tab.
 * Pairs mode is aided recall (both Spanish sides visible as strips);
 * hard mode shows one Spanish word and asks for its opposite in Spanish.
 * Neither mode touches SRS intervals.
 */
import { shuffled } from "./match.js";

// [spanishA, englishA, spanishB, englishB, group]
// Surfaces are unique except for deliberate shared opposites such as
// seco, which opposes both mojado (wet) and húmedo (humid / damp).
// Round selection never includes two pairs sharing a surface, so a
// pairs round still has exactly one defensible match for each strip.
const RAW = [
  ["alto", "tall / high", "bajo", "short / low", "size"],
  ["grande", "big", "pequeño", "small", "size"],
  ["largo", "long", "corto", "short (length)", "size"],
  ["ancho", "wide", "estrecho", "narrow", "size"],
  ["grueso", "thick", "delgado", "thin", "size"],
  ["pesado", "heavy", "ligero", "light (weight)", "size"],
  ["profundo", "deep", "superficial", "shallow", "size"],
  ["lleno", "full", "vacío", "empty", "state"],
  ["abierto", "open", "cerrado", "closed", "state"],
  ["encendido", "on / lit", "apagado", "off / out", "state"],
  ["mojado", "wet", "seco", "dry", "state"],
  ["húmedo", "humid / damp", "seco", "dry", "state"],
  ["limpio", "clean", "sucio", "dirty", "state"],
  ["nuevo", "new", "viejo", "old", "state"],
  ["joven", "young", "anciano", "elderly", "state"],
  ["vivo", "alive", "muerto", "dead", "state"],
  ["despierto", "awake", "dormido", "asleep", "state"],
  ["caliente", "hot", "frío", "cold", "temperature"],
  ["congelado", "frozen", "derretido", "melted", "temperature"],
  ["arriba", "above / up", "abajo", "below / down", "position"],
  ["encima", "on top", "debajo", "underneath", "position"],
  ["delante", "in front", "detrás", "behind", "position"],
  ["dentro", "inside", "fuera", "outside", "position"],
  ["cerca", "near", "lejos", "far", "position"],
  ["izquierda", "left", "derecha", "right", "position"],
  ["norte", "north", "sur", "south", "position"],
  ["este", "east", "oeste", "west", "position"],
  ["primero", "first", "último", "last", "order"],
  ["antes", "before", "después", "after", "order"],
  ["temprano", "early", "tarde", "late", "time"],
  ["siempre", "always", "nunca", "never", "time"],
  ["día", "day", "noche", "night", "time"],
  ["mañana", "tomorrow", "ayer", "yesterday", "time"],
  ["amanecer", "dawn", "anochecer", "dusk / nightfall", "time"],
  ["rápido", "fast", "lento", "slow", "speed"],
  ["fuerte", "strong", "débil", "weak", "quality"],
  ["duro", "hard", "blando", "soft", "texture"],
  ["liso", "smooth", "áspero", "rough", "texture"],
  ["afilado", "sharp", "romo", "blunt", "texture"],
  ["redondo", "round", "cuadrado", "square", "shape"],
  ["recto", "straight", "curvo", "curved", "shape"],
  ["claro", "light / clear", "oscuro", "dark", "light"],
  ["blanco", "white", "negro", "black", "light"],
  ["fácil", "easy", "difícil", "difficult", "quality"],
  ["bueno", "good", "malo", "bad", "quality"],
  ["correcto", "correct", "incorrecto", "incorrect", "quality"],
  ["verdadero", "true", "falso", "false", "quality"],
  ["seguro", "safe / sure", "peligroso", "dangerous", "quality"],
  ["caro", "expensive", "barato", "cheap", "quality"],
  ["rico", "rich / tasty", "pobre", "poor", "quality"],
  ["feliz", "happy", "triste", "sad", "feelings"],
  ["tranquilo", "calm", "nervioso", "nervous", "feelings"],
  ["valiente", "brave", "cobarde", "cowardly", "feelings"],
  ["cansado", "tired", "descansado", "rested", "feelings"],
  ["hambriento", "hungry", "saciado", "full / satiated", "feelings"],
  ["sano", "healthy", "enfermo", "sick", "feelings"],
  ["borracho", "drunk", "sobrio", "sober", "feelings"],
  ["entrar", "to enter", "salir", "to leave", "verbs"],
  ["subir", "to go up", "bajar", "to go down", "verbs"],
  ["llegar", "to arrive", "partir", "to depart", "verbs"],
  ["abrir", "to open", "cerrar", "to close", "verbs"],
  ["comprar", "to buy", "vender", "to sell", "verbs"],
  ["ganar", "to win / earn", "perder", "to lose", "verbs"],
  ["dar", "to give", "recibir", "to receive", "verbs"],
  ["preguntar", "to ask", "responder", "to answer", "verbs"],
  ["recordar", "to remember", "olvidar", "to forget", "verbs"],
  ["empezar", "to begin", "terminar", "to finish", "verbs"],
  ["acercarse", "to approach", "alejarse", "to move away", "verbs"],
  ["llenar", "to fill", "vaciar", "to empty", "verbs"],
  ["calentar", "to heat", "enfriar", "to cool", "verbs"],
  ["mojar", "to wet", "secar", "to dry", "verbs"],
  ["todo", "everything / all", "nada", "nothing", "quantity"],
  ["todos", "everyone / all", "nadie", "nobody", "quantity"],
  ["mucho", "much / a lot", "poco", "little / few", "quantity"],
  ["más", "more", "menos", "less / fewer", "quantity"],
  ["sí", "yes", "no", "no", "quantity"],
];

export const OPPOSITES = RAW.map(([a, enA, b, enB, group], i) => ({
  id: `opp-${i}`, a, enA, b, enB, group,
}));

function choosePairs(size, rng) {
  const chosen = [];
  const usedSurfaces = new Set();
  for (const pair of shuffled(OPPOSITES, rng)) {
    if (usedSurfaces.has(pair.a) || usedSurfaces.has(pair.b)) continue;
    chosen.push(pair);
    usedSurfaces.add(pair.a);
    usedSurfaces.add(pair.b);
    if (chosen.length >= size) break;
  }
  return chosen;
}

/** Pairs round in the same shape match.js state expects: es strip -> opposite strip. */
export function buildOppositesRound({ size = 6, rng = Math.random } = {}) {
  const chosen = choosePairs(size, rng);
  // Randomize which side is the prompt strip so both directions get practiced.
  const pairs = chosen.map((p) => rng() < 0.5
    ? { id: p.id, es: p.a, en: p.b, category: p.group }
    : { id: p.id, es: p.b, en: p.a, category: p.group });
  let english = shuffled(pairs, rng);
  for (let tries = 0; tries < 12 &&
       english.some((p, i) => p.id === pairs[i].id); tries++)
    english = shuffled(pairs, rng);
  return { pairs, spanish: pairs, english };
}

function validOpposites(prompt) {
  const valid = [];
  for (const p of OPPOSITES) {
    const candidate = p.a === prompt ? { answer: p.b, answerEn: p.enB }
      : p.b === prompt ? { answer: p.a, answerEn: p.enA } : null;
    if (candidate && !valid.some((v) => v.answer === candidate.answer))
      valid.push(candidate);
  }
  return valid;
}

/** Hard round: one Spanish prompt, type its Spanish opposite. */
export function buildOppositesHardRound({ size = 6, rng = Math.random } = {}) {
  const questions = choosePairs(size, rng).map((p) => {
    const q = rng() < 0.5
      ? { id: p.id, prompt: p.a, promptEn: p.enA, answer: p.b, answerEn: p.enB, group: p.group }
      : { id: p.id, prompt: p.b, promptEn: p.enB, answer: p.a, answerEn: p.enA, group: p.group };
    const valid = validOpposites(q.prompt);
    return { ...q, answers: valid.map((v) => v.answer),
      answerEns: valid.map((v) => v.answerEn) };
  });
  return { questions, index: 0, correct: 0, answered: 0, locked: false };
}

const fold = (s) => String(s).toLowerCase().trim()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/^(el|la|los|las|un|una)\s+/, "").replace(/\s+/g, " ");

/**
 * Accept the exact opposite, accent-free typing, and gender/number
 * agreement variants of -o adjectives (alta, altos, altas for alto).
 */
export function checkOpposite(answer, typed) {
  const got = fold(typed);
  if (!got) return false;
  return (Array.isArray(answer) ? answer : [answer]).some((candidate) => {
    const want = fold(candidate);
    if (got === want) return true;
    if (!want.endsWith("o")) return false;
    const stem = want.slice(0, -1);
    return [stem + "a", stem + "os", stem + "as"].includes(got);
  });
}

/** Answer the current hard question; locks it until nextOpposite(). */
export function answerOpposite(state, typed) {
  const q = state.questions[state.index];
  if (!q || state.locked) return { correct: false, done: !q, question: q };
  const correct = checkOpposite(q.answers || q.answer, typed);
  state.locked = true;
  state.answered += 1;
  if (correct) state.correct += 1;
  return { correct, done: state.index >= state.questions.length - 1, question: q };
}

export function nextOpposite(state) {
  state.index += 1;
  state.locked = false;
  return state.questions[state.index] || null;
}

export function oppositesHardScore(state) {
  return `${state.correct}/${state.questions.length} correct` +
    (state.answered ? ` · ${state.answered} answered` : "");
}
