import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crosswordWord, crosswordPool, generateCrossword, checkCrossword,
  crosswordPoints, buildFillGame, fillGamePoints, answerFillBlank,
  gradeHandwriting, handwritingPoints, handwritingPrompt, inkStats }
  from "../games.js";
import { DECK, CATEGORIES } from "../deck.js";
import { lexicalDifficulty } from "../session-mode.js";
const seeded = (seed = 42) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

test("crosswordWord: article stripped, accents folded, Ñ kept", () => {
  assert.equal(crosswordWord("el refugio"), "REFUGIO");
  assert.equal(crosswordWord("la montaña"), "MONTAÑA");
  assert.equal(crosswordWord("¿cuánto cuesta?"), "");
  assert.equal(crosswordWord("sí"), ""); });

test("crossword by category + CEFR: entries cross consistently", () => {
  for (const opts of [{ category: "food" }, { category: "travel" },
      { band: "A1" }, { band: "B2" }, {}]) {
    const pool = crosswordPool(DECK, { ...opts, difficultyOf: lexicalDifficulty });
    const pz = generateCrossword(pool, { size: 10, rng: seeded() });
    assert.ok(pz && pz.entries.length >= 5, JSON.stringify(opts));
    for (const e of pz.entries) {
      assert.ok(e.en && e.n >= 1);
      if (opts.category) assert.equal(e.category, opts.category);
      const dr = e.dir === "down" ? 1 : 0, dc = e.dir === "across" ? 1 : 0;
      for (let i = 0; i < e.word.length; i++)
        assert.equal(pz.cells[`${e.row + dr * i},${e.col + dc * i}`], e.word[i]);
    }
    const full = checkCrossword(pz, pz.cells);
    assert.equal(full.complete, true); assert.equal(full.pct, 100);
    assert.ok(crosswordPoints(full, pz.entries.length) > 25);
    assert.equal(checkCrossword(pz, {}).correct, 0);
  } });

test("fill game: easy 5 choices, hard write, points", () => {
  const easy = buildFillGame(DECK, { category: "food", band: "A2",
    mode: "easy", rng: seeded(), difficultyOf: lexicalDifficulty });
  assert.ok(easy.questions.length >= 4);
  for (const q of easy.questions) assert.equal(q.options.length, 5);
  const r = answerFillBlank(easy, easy.questions[0].answer);
  assert.equal(r.correct, true); assert.equal(fillGamePoints(true, "easy"), 5);
  assert.equal(fillGamePoints(true, "hard"), 10);
  assert.equal(fillGamePoints(false, "hard"), 0); });

test("handwriting grade: OCR text, paper page, Ñ distinct, partial", () => {
  assert.equal(gradeHandwriting("el refugio", "foto\nREFUGIO\n").exact, true);
  assert.equal(gradeHandwriting("montaña", "montana").exact, false);
  assert.ok(gradeHandwriting("montaña", "montana").score >= 0.8);
  assert.equal(gradeHandwriting("gracias", "").score, 0);
  assert.equal(handwritingPoints({ exact: true, score: 1 }), 15);
  const prompt = handwritingPrompt(DECK, { category: "food",
    rng: seeded(), difficultyOf: lexicalDifficulty });
  assert.equal(prompt.category, "food"); assert.ok(prompt.es && prompt.en);
  assert.equal(inkStats([[{ x: 0, y: 0 }, { x: 30, y: 40 }]]).hasInk, false);
  assert.equal(inkStats([Array.from({ length: 10 },
    (_, i) => ({ x: i * 5, y: i, pressure: 0.7 }))]).hasInk, true); });

test("UI wiring v91: Games tab, canvas stylus, paper OCR", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /data-view="games"/); assert.match(html, /id="view-games"/);
  assert.match(html, /id="crossword-grid"/); assert.match(html, /id="hand-canvas"/);
  assert.match(html, /id="hand-photo"[^>]*capture="environment"/);
  assert.match(html, /v93</);
  assert.match(app, /generateCrossword/); assert.match(app, /pointerdown/);
  assert.match(app, /gradeHandUi\(text, "handwriting-paper"\)/);
  assert.match(app, /source: "crossword"/); assert.match(app, /source: "fill-game"/);
  assert.match(sw, /spanish-app-v93/); assert.match(sw, /"games\.js"/); });
