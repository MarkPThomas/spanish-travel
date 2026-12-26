// @ts-check
// Games — pure module, no DOM.
// Crossword generated from the deck (by category and/or CEFR band),
// fill-in-the-blanks game rounds, and handwriting grading for both
// stylus-canvas writing and paper-photo OCR. Recognition itself is
// ocr.js (Tesseract/TextDetector) run by app.js on the canvas/photo;
// grading here is accent-tolerant similarity so partial credit is fair.
import { buildFillBlankRound, answerFillBlank, nextFillBlank,
  checkFillBlank } from "./fillblank.js";
import { itemBand, bandIndex } from "./cefr.js";
import { shuffled } from "./match.js";

export { answerFillBlank, nextFillBlank, checkFillBlank };

const ARTICLES = /^(el|la|los|las|un|una|unos|unas)\s+/i;
/** Crossword form: article stripped, accents folded, Ñ kept distinct. */
export function crosswordWord(es) {
  const base = String(es || "").trim().replace(ARTICLES, "");
  if (/\s/.test(base)) return ""; // single words only
  const folded = base.toUpperCase()
    .replace(/[ÁÀÄ]/g, "A").replace(/[ÉÈË]/g, "E")
    .replace(/[ÍÌÏ]/g, "I").replace(/[ÓÒÖ]/g, "O")
    .replace(/[ÚÙÜ]/g, "U")
    .replace(/[^A-ZÑ]/g, "");
  return folded.length >= 3 && folded.length <= 12 ? folded : "";
}

/** Deck pool for a crossword: category and/or CEFR band (band = up to). */
export function crosswordPool(deck, { category = "", band = "",
  difficultyOf = () => 2 } = {}) {
  const seen = new Set(); const out = [];
  for (const card of deck) {
    if (category && card.category !== category) continue;
    if (["slang", "cussing", "idioms"].includes(card.category)) continue;
    const word = crosswordWord(card.es);
    if (!word || seen.has(word)) continue;
    const b = itemBand(card, difficultyOf(card));
    if (band && bandIndex(b) > bandIndex(band)) continue;
    seen.add(word);
    out.push({ id: card.id, word, es: card.es, en: card.en,
      category: card.category, band: b, example: card.example || "" });
  }
  return out;
}

function canPlace(grid, word, row, col, dir) {
  const dr = dir === "down" ? 1 : 0, dc = dir === "across" ? 1 : 0;
  // Cells before/after the word must be empty.
  if (grid.get(`${row - dr},${col - dc}`)) return false;
  if (grid.get(`${row + dr * word.length},${col + dc * word.length}`))
    return false;
  let crosses = 0;
  for (let i = 0; i < word.length; i++) {
    const r = row + dr * i, c = col + dc * i;
    const cur = grid.get(`${r},${c}`);
    if (cur) { if (cur !== word[i]) return false; crosses++; }
    else {
      // No side-adjacency: would create unintended words.
      if (grid.get(`${r + dc},${c + dr}`) || grid.get(`${r - dc},${c - dr}`))
        return false;
    }
  }
  return crosses > 0;
}
function place(grid, entry) {
  const dr = entry.dir === "down" ? 1 : 0, dc = entry.dir === "across" ? 1 : 0;
  for (let i = 0; i < entry.word.length; i++)
    grid.set(`${entry.row + dr * i},${entry.col + dc * i}`, entry.word[i]);
}

/**
 * Generate a crossword from pool items [{word,en,es,category,band}].
 * Greedy crossing placement; deterministic for a given rng.
 * Returns {entries, width, height, cells:{"r,c":letter}} or null.
 */
export function generateCrossword(pool, { size = 10, rng = Math.random } = {}) {
  // Prefer mid-length words: long-first made sparse 20x20 grids.
  const items = shuffled(pool.filter((p) => p.word), rng)
    .sort((a, b) => Math.abs(a.word.length - 6) - Math.abs(b.word.length - 6));
  if (items.length < 3) return null;
  const grid = new Map(); const placed = [];
  const first = { ...items[0], row: 0, col: 0, dir: "across" };
  place(grid, first); placed.push(first);
  const rest = items.slice(1);
  for (let pass = 0; pass < 3 && placed.length < size; pass++) {
    for (const item of rest) {
      if (placed.length >= size) break;
      if (placed.some((p) => p.word === item.word)) continue;
      // Best placement: most crossings, then smallest bounding box.
      let best = null;
      for (const p of placed)
        for (let i = 0; i < item.word.length; i++)
          for (let j = 0; j < p.word.length; j++) {
            if (item.word[i] !== p.word[j]) continue;
            const dir = p.dir === "across" ? "down" : "across";
            const pr = p.row + (p.dir === "down" ? j : 0);
            const pc = p.col + (p.dir === "across" ? j : 0);
            const row = dir === "down" ? pr - i : pr;
            const col = dir === "across" ? pc - i : pc;
            if (!canPlace(grid, item.word, row, col, dir)) continue;
            let crosses = 0;
            for (let k = 0; k < item.word.length; k++)
              if (grid.get(`${row + (dir === "down" ? k : 0)},${col + (dir === "across" ? k : 0)}`)) crosses++;
            const rs = [...grid.keys()].map((k) => k.split(",").map(Number));
            const area = (Math.max(row + (dir === "down" ? item.word.length : 1),
                ...rs.map((r) => r[0] + 1)) - Math.min(row, ...rs.map((r) => r[0])))
              * (Math.max(col + (dir === "across" ? item.word.length : 1),
                ...rs.map((r) => r[1] + 1)) - Math.min(col, ...rs.map((r) => r[1])));
            const score = crosses * 1000 - area + rng();
            if (!best || score > best.score)
              best = { score, e: { ...item, row, col, dir } };
          }
      if (best) { place(grid, best.e); placed.push(best.e); }
    }
  }
  if (placed.length < 3) return null;
  const rows = placed.flatMap((e) =>
    [e.row, e.row + (e.dir === "down" ? e.word.length - 1 : 0)]);
  const cols = placed.flatMap((e) =>
    [e.col, e.col + (e.dir === "across" ? e.word.length - 1 : 0)]);
  const minR = Math.min(...rows), minC = Math.min(...cols);
  const entries = placed.map((e) =>
    ({ ...e, row: e.row - minR, col: e.col - minC }));
  // Standard numbering: row-major over entry starts.
  const starts = [...new Set(entries.map((e) => `${e.row},${e.col}`))]
    .sort((a, b) => { const [ar, ac] = a.split(",").map(Number);
      const [br, bc] = b.split(",").map(Number); return ar - br || ac - bc; });
  for (const e of entries) e.n = starts.indexOf(`${e.row},${e.col}`) + 1;
  entries.sort((a, b) => a.n - b.n || (a.dir === "across" ? -1 : 1));
  const cells = {};
  for (const e of entries) {
    const dr = e.dir === "down" ? 1 : 0, dc = e.dir === "across" ? 1 : 0;
    for (let i = 0; i < e.word.length; i++)
      cells[`${e.row + dr * i},${e.col + dc * i}`] = e.word[i];
  }
  return { entries, cells,
    width: Math.max(...cols) - minC + 1,
    height: Math.max(...rows) - minR + 1 };
}

/** Grade fills {"r,c":letter} against the puzzle. */
export function checkCrossword(puzzle, fills = {}) {
  const keys = Object.keys(puzzle.cells);
  let correct = 0, filled = 0;
  for (const k of keys) {
    const got = crosswordWord(fills[k] || "") || String(fills[k] || "")
      .toUpperCase().replace(/[ÁÀÄ]/g, "A").replace(/[ÉÈË]/g, "E")
      .replace(/[ÍÌÏ]/g, "I").replace(/[ÓÒÖ]/g, "O")
      .replace(/[ÚÙÜ]/g, "U");
    if (got) filled++;
    if (got === puzzle.cells[k]) correct++;
  }
  const pct = keys.length ? Math.round(correct / keys.length * 100) : 0;
  return { correct, filled, total: keys.length, pct,
    complete: correct === keys.length };
}
export const crosswordPoints = (check, entryCount) =>
  Math.round(entryCount * 5 * (check.pct / 100)) +
  (check.complete ? 25 : 0);

/** Fill-in-the-blanks game round, optionally category/CEFR restricted. */
export function buildFillGame(deck, { category = "", band = "",
  mode = "easy", size = 8, rng = Math.random,
  difficultyOf = () => 2 } = {}) {
  let pool = deck;
  if (band) {
    const inBand = deck.filter((c) =>
      bandIndex(itemBand(c, difficultyOf(c))) <= bandIndex(band));
    if (inBand.length >= 30) pool = inBand;
  }
  const round = buildFillBlankRound(pool, { category, size, mode, rng });
  return { ...round, kind: "fill", category, band };
}
export const fillGamePoints = (correct, mode) =>
  correct ? (mode === "hard" ? 10 : 5) : 0;

// ---- Handwriting (stylus canvas + paper photo OCR) ----
const foldText = (s) => String(s || "").toLowerCase()
  .replace(/ñ/g, "\uE000").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/\uE000/g, "ñ")
  .replace(/[^a-zñ\s]/g, " ").replace(/\s+/g, " ").trim();
function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 },
    (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/**
 * Grade recognized handwriting (canvas OCR or paper-photo OCR) against
 * the target word/phrase. Accent-tolerant; best line/token window wins,
 * since OCR of a page returns extra text.
 */
export function gradeHandwriting(expected, recognized) {
  const want = foldText(String(expected).replace(ARTICLES, ""));
  const gotAll = foldText(recognized);
  if (!want) return { score: 0, exact: false, recognized: gotAll };
  if (!gotAll) return { score: 0, exact: false, recognized: "" };
  const wantWords = want.split(" ").length;
  const tokens = gotAll.split(" ");
  let best = 0;
  for (let i = 0; i < tokens.length; i++) {
    const cand = tokens.slice(i, i + wantWords).join(" ");
    const sim = 1 - levenshtein(want, cand) /
      Math.max(want.length, cand.length, 1);
    best = Math.max(best, sim);
  }
  const whole = 1 - levenshtein(want, gotAll) /
    Math.max(want.length, gotAll.length, 1);
  const score = Math.max(best, whole);
  return { score: Math.round(score * 100) / 100,
    exact: score >= 0.99, recognized: gotAll };
}
export const handwritingPoints = (grade) =>
  grade.exact ? 15 : grade.score >= 0.8 ? 10 : grade.score >= 0.5 ? 5 : 0;

/** Pick a handwriting prompt (single word or short phrase) from deck. */
export function handwritingPrompt(deck, { category = "", band = "",
  rng = Math.random, difficultyOf = () => 2 } = {}) {
  const pool = deck.filter((c) =>
    (!category || c.category === category) &&
    !["slang", "cussing", "idioms"].includes(c.category) &&
    crosswordWord(c.es) &&
    (!band || bandIndex(itemBand(c, difficultyOf(c))) <= bandIndex(band)));
  if (!pool.length) return null;
  const card = pool[Math.floor(rng() * pool.length)];
  return { id: card.id, es: card.es, en: card.en,
    category: card.category, example: card.example || "",
    band: itemBand(card, difficultyOf(card)) };
}

/** Ink stats for stylus strokes [[{x,y,pressure?}]] — effort check. */
export function inkStats(strokes = []) {
  let points = 0, length = 0, maxPressure = 0;
  for (const stroke of strokes) {
    points += stroke.length;
    for (let i = 0; i < stroke.length; i++) {
      maxPressure = Math.max(maxPressure, stroke[i].pressure || 0);
      if (i) length += Math.hypot(stroke[i].x - stroke[i - 1].x,
        stroke[i].y - stroke[i - 1].y);
    }
  }
  return { strokes: strokes.length, points,
    length: Math.round(length), maxPressure,
    hasInk: points >= 5 && length >= 20 };
}
