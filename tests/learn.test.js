import { test } from "node:test";
import assert from "node:assert/strict";
import { interleave, mixNewAndDue, formatFor, assignFormats, buildSession,
  clozeFor, checkAttempt, recordCalibration, calibrationSummary, FORMATS } from "../learn.js";
import { newCardState, review } from "../srs.js";
import { DECK } from "../deck.js";

const T0 = 1_700_000_000_000, DAY = 86400000;
const card = (id, category) => ({ id, category, es: id, en: id, example: id });

test("interleave: no same-category runs when alternatives exist", () => {
  const cards = [card("a1","a"),card("a2","a"),card("a3","a"),card("b1","b"),card("c1","c")];
  const out = interleave(cards);
  assert.equal(out.length, 5);
  for (let i = 1; i < out.length; i++) assert.notEqual(out[i].category, out[i-1].category);
  // unavoidable run still returns everything
  assert.equal(interleave([card("a1","a"),card("a2","a")]).length, 2);
});

test("mixNewAndDue: new spread through due, none lost", () => {
  const due = Array.from({length:9},(_,i)=>card("d"+i,"x"));
  const fresh = [card("n1","y"),card("n2","y"),card("n3","y")];
  const out = mixNewAndDue(due, fresh);
  assert.equal(out.length, 12);
  assert.ok(out.findIndex(c=>c.id==="n1") < 6, "first new card appears early, not in end block");
  assert.deepEqual(mixNewAndDue([], fresh), fresh);
});

test("format rotation: new gentle, ladder unlocks, mature mix shifts hard", () => {
  const c = DECK[0];
  assert.equal(formatFor(c, undefined), "select"); // ladder bottom first
  // young card (1 review): only tier<=2 formats, never hear-speak
  for (let r = 1; r <= 4; r++)
    assert.ok(["select", "es-en", "cloze", "listen", "read-speak"]
      .includes(formatFor(c, { reviews: r, reps: 1, intervalDays: 1 })));
  // mature card: mix shifts up — tier 3-4 dominate, recognition-select
  // and written-EN drop out, occasional tier-2 aided rep remains
  const seen = [];
  for (let r = 10; r < 40; r++)
    seen.push(formatFor(c, { reviews: r, reps: 8, intervalDays: 30 }));
  assert.ok(!seen.includes("select") && !seen.includes("es-en"));
  const hard = seen.filter(f => ["en-es","speak","hear-mean","hear-en-write",
    "hear-speak","hear-en-speak"].includes(f)).length;
  assert.ok(hard / seen.length >= 0.75, `hard share ${hard}/${seen.length}`);
  assert.ok(new Set(seen).size >= 6, "still flips modality, not one format");
});

test("assignFormats: consecutive formats differ for reviewed cards", () => {
  const cards = DECK.slice(0, 12);
  const progress = Object.fromEntries(cards.map(c =>
    [c.id, { ...newCardState(T0), reviews: 3, reps: 3 }]));
  const out = assignFormats(cards, progress);
  for (let i = 1; i < out.length; i++) assert.notEqual(out[i].format, out[i-1].format);
});

test("buildSession: interleaved categories, new capped, formats tagged", () => {
  const progress = {};
  for (const c of DECK.slice(0, 30)) // 30 travel cards due
    progress[c.id] = { ...newCardState(T0), reviews: 2, reps: 2, due: T0 - DAY };
  const session = buildSession(DECK, progress, T0, 10);
  assert.equal(session.length, 40);
  assert.ok(session.every(s => FORMATS.includes(s.format)));
  let runs = 0;
  for (let i = 1; i < session.length; i++)
    if (session[i].card.category === session[i-1].card.category) runs++;
  // 30 single-category due + 10 separators => >=19 adjacencies;
  // fresh travel verb supplements add one more legitimately.
  assert.ok(runs <= 21, `same-category adjacencies ${runs} (due block is single-category)`);
  const cats = new Set(session.map(s => s.card.category));
  assert.ok(cats.size >= 5, "new cards drawn across categories");
});

test("cloze blanks target in example; checkAttempt loose-matches", () => {
  const c = DECK.find(x => x.es === "gracias");
  const cloze = clozeFor(c);
  assert.ok(cloze.prompt.includes("_____"));
  assert.equal(checkAttempt("cloze", c, cloze.answer).correct, true);
  assert.equal(checkAttempt("en-es", c, "GRACIAS").correct, true);
  assert.equal(checkAttempt("es-en", c, "thank you").correct, true);
  assert.equal(checkAttempt("en-es", c, "adios").correct, false);
  assert.equal(checkAttempt("en-es", c, "").attempted, false);
});

test("calibration aggregates and verdicts", () => {
  let st = recordCalibration(undefined, 3, false);
  st = recordCalibration(st, 3, false);
  const over = calibrationSummary({ a: st });
  assert.equal(over.accuracy, 0);
  assert.match(over.verdict, /overconfident/);
  let st2 = recordCalibration(undefined, 2, true);
  st2 = recordCalibration(st2, 2, false);
  assert.match(calibrationSummary({ a: st2 }).verdict, /well calibrated/);
  assert.equal(calibrationSummary({}), null);
  // note/calibration survive an SRS review (spread in review())
  const kept = review({ ...st, note: "mi asociación" }, "good", T0);
  assert.equal(kept.note, "mi asociación");
  assert.equal(kept.calibration.n, 2);
});
