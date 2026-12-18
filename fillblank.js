// @ts-check
/**
 * Fill-in-the-blank challenges built from deck example sentences.
 * Easy mode is aided recall, so it always offers five Spanish options;
 * hard mode asks for the missing
 * word or phrase from scratch. Neither mode touches SRS intervals.
 */
import { clozeFor } from "./learn.js";
import { shuffled } from "./match.js";
import { normalizeText } from "./speech.js";
import { AIDED_RECALL_CHOICES } from "./session-mode.js";

const EXCLUDED = new Set(["slang", "cussing", "idioms"]);
const ARTICLES = new Set(["el", "la", "los", "las", "un", "una", "unos", "unas"]);

const fold = (s) => normalizeText(s).replace(/[¿?¡!.,;:()"“”]/g, "")
  .replace(/\s+/g, " ").trim();

function shape(answer) {
  const words = fold(answer).split(" ").filter(Boolean);
  const last = words.at(-1) || "";
  let ending = "other";
  if (/(ar|er|ir|arse|erse|irse)$/.test(last)) ending = "infinitive";
  else if (/o$/.test(last)) ending = "o";
  else if (/a$/.test(last)) ending = "a";
  else if (/os$/.test(last)) ending = "os";
  else if (/as$/.test(last)) ending = "as";
  else if (/e$/.test(last)) ending = "e";
  return {
    article: ARTICLES.has(words[0]) ? words[0] : "",
    words: words.length,
    ending,
    length: fold(answer).length,
  };
}

function shapeScore(want, candidate) {
  const got = shape(candidate);
  return (got.article === want.article ? 4 : 0)
    + (got.words === want.words ? 3 : 0)
    + (got.ending === want.ending ? 3 : 0)
    - Math.min(2, Math.abs(got.length - want.length) / 8);
}

/**
 * A card is usable only when its example really contains the blanked
 * answer. clozeFor's English-cue fallback is a flashcard prompt, not a
 * sentence with a blank, so it is excluded here.
 */
function candidatePool(pool) {
  return pool.flatMap((other) => {
    if (EXCLUDED.has(other.category) || !other.example) return [];
    const cloze = clozeFor(other);
    return cloze.prompt.startsWith("_____  (") ? []
      : [{ card: other, answer: cloze.answer }];
  });
}

export function fillBlankQuestion(card, pool, rng = Math.random,
  candidates = candidatePool(pool)) {
  if (!card?.example || EXCLUDED.has(card.category)) return null;
  const cloze = clozeFor(card);
  if (!cloze.prompt.includes("_____") || cloze.prompt.startsWith("_____  ("))
    return null;
  const answerKey = fold(cloze.answer);
  if (!answerKey || fold(cloze.prompt).includes(answerKey)) return null;

  const promptKey = fold(cloze.prompt);
  const seen = new Set([answerKey]);
  const options = [];
  for (const { card: other, answer: candidateAnswer } of candidates) {
    if (other.id === card.id) continue;
    const rawOption = candidateAnswer.trim();
    // Match the answer's capitalization so case is not a giveaway.
    const option = /^[A-ZÁÉÍÓÚÑ]/.test(cloze.answer)
      ? rawOption.charAt(0).toUpperCase() + rawOption.slice(1)
      : rawOption.charAt(0).toLowerCase() + rawOption.slice(1);
    const key = fold(option);
    if (!key || seen.has(key) || promptKey.includes(key)) continue;
    seen.add(key);
    options.push({
      option,
      score: (other.category === card.category ? 10 : 0)
        + shapeScore(shape(cloze.answer), option)
        + rng(),
    });
  }
  options.sort((a, b) => b.score - a.score);
  if (options.length < AIDED_RECALL_CHOICES - 1) return null;
  return {
    id: card.id,
    category: card.category,
    prompt: cloze.prompt,
    answer: cloze.answer,
    sentence: cloze.prompt.replace("_____", cloze.answer),
    es: card.es,
    en: card.en,
    options: shuffled([cloze.answer,
      ...options.slice(0, AIDED_RECALL_CHOICES - 1).map((c) => c.option)], rng),
  };
}

/** Build one easy or hard round, optionally restricted to a vocab set. */
export function buildFillBlankRound(deck, {
  category = "", size = 6, mode = "easy", rng = Math.random,
} = {}) {
  const eligible = deck.filter((card) =>
    !EXCLUDED.has(card.category) && (!category || card.category === category));
  const questions = [];
  const candidates = candidatePool(deck);
  const usedAnswers = new Set();
  for (const card of shuffled(eligible, rng)) {
    if (questions.length >= size) break;
    const question = fillBlankQuestion(card, deck, rng, candidates);
    if (!question || usedAnswers.has(fold(question.answer))) continue;
    usedAnswers.add(fold(question.answer));
    questions.push(question);
  }
  return { mode, questions, index: 0, correct: 0, answered: 0, locked: false };
}

/**
 * Typed answers ignore accents/punctuation. An omitted article and
 * gender/number variants of an -o adjective are accepted, matching the
 * tolerance used by opposites hard mode.
 */
export function checkFillBlank(answer, typed) {
  const want = fold(answer);
  let got = fold(typed);
  if (!got) return false;
  if (got === want) return true;
  const wantWords = want.split(" ");
  if (ARTICLES.has(wantWords[0]) && got === wantWords.slice(1).join(" "))
    return true;
  if (ARTICLES.has(got.split(" ")[0])
      && got.split(" ").slice(1).join(" ") === want) return true;
  const last = wantWords.at(-1);
  if (last?.endsWith("o")) {
    const stem = last.slice(0, -1);
    const prefix = wantWords.slice(0, -1).join(" ");
    return ["a", "os", "as"].some((ending) =>
      got === [prefix, stem + ending].filter(Boolean).join(" "));
  }
  return false;
}

/** Answer and lock the current question until nextFillBlank(). */
export function answerFillBlank(state, response) {
  const question = state.questions[state.index];
  if (!question || state.locked || !String(response || "").trim())
    return { correct: false, done: !question, question };
  const correct = state.mode === "easy"
    ? fold(response) === fold(question.answer)
    : checkFillBlank(question.answer, response);
  state.locked = true;
  state.answered += 1;
  if (correct) state.correct += 1;
  return {
    correct,
    done: state.index >= state.questions.length - 1,
    question,
  };
}

export function nextFillBlank(state) {
  state.index += 1;
  state.locked = false;
  return state.questions[state.index] || null;
}

export function fillBlankScore(state) {
  return `${state.correct}/${state.questions.length} correct`
    + (state.answered ? ` · ${state.answered} answered` : "");
}
