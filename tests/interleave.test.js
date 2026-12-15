import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSession, sessionComposition, mixBuckets, hintFor,
  answerFor, stretchPool, formatFor } from "../learn.js";
import { newCardState, review, applyStretchResult, stageFor, isMature } from "../srs.js";
import { FORMAT_MATRIX, formatPool, preferredFormats, SUPPORT_OF,
  hintFactor, effectiveGradeWeight, gradeWeight } from "../modality.js";
import { DECK } from "../deck.js";

const T0 = 1_700_000_000_000, DAY = 86400000;
const mature = (over = {}) => ({ ...newCardState(T0), reviews: 9, reps: 7,
  intervalDays: 45, ease: 2.6, stage: "mature", peakStage: "mature",
  lastReviewed: T0 - 20 * DAY, due: T0 + 25 * DAY, ...over });

test("stage persists: success raises, lapse demotes one step only", () => {
  let st = review(undefined, "good", T0);
  assert.equal(st.stage, "young");
  st = review(mature(), "again", T0);
  assert.equal(st.stage, "learning");        // not back to young/recognition
  assert.equal(st.peakStage, "mature");
  assert.equal(stageFor(st), "learning");    // persisted wins over reset schedule
  st = review(st, "good", T0 + DAY);
  assert.equal(st.stage, "learning");        // relearns at mid difficulty
  // legacy state without stage still derives
  assert.equal(stageFor({ reviews: 9, reps: 7, intervalDays: 45 }), "mature");
  assert.equal(stageFor({ reviews: 9, reps: 0, intervalDays: 0, lapses: 1 }), "young");
  // mode history recorded
  const rec = review(mature(), "good", T0, 1.3, { format: "hear-speak", hints: 1 });
  assert.equal(rec.lastFormat, "hear-speak");
  assert.equal(rec.formatCounts["hear-speak"], 1);
  assert.equal(rec.hintsUsed, 1);
});

test("stretch: mature not-due cards re-enter at hard/pure modes", () => {
  const progress = {};
  for (const c of DECK.slice(0, 20)) progress[c.id] = mature();
  const session = buildSession(DECK, progress, T0, 0, { matureLimit: 6 });
  const comp = sessionComposition(session);
  assert.equal(comp.stretch, 6);
  assert.equal(comp.due, 0);
  for (const e of session) {
    assert.equal(e.bucket, "stretch");
    assert.equal(e.stage, "mature");
    assert.ok(e.difficulty >= 3, `${e.format} tier ${e.difficulty}`);
  }
  assert.ok(comp.pure >= comp.aided, `pure ${comp.pure} vs aided ${comp.aided}`);
  // stretch pool itself: tier>=3, pure weighted double
  const pool = stretchPool(mature());
  assert.ok(pool.every(f => FORMAT_MATRIX[f].difficulty >= 3));
  assert.equal(pool.filter(f => f === "en-es").length, 2);
  assert.equal(pool.filter(f => f === "hear-speak").length, 1);
  // matureLimit 0 disables; due mature cards are due, not stretch
  assert.equal(buildSession(DECK, progress, T0, 0, { matureLimit: 0 }).length, 0);
  const dueProgress = { [DECK[0].id]: mature({ due: T0 - DAY }) };
  const dueSession = buildSession(DECK, dueProgress, T0, 0);
  assert.equal(dueSession[0].bucket, "due");
});

test("stretch grading: success keeps schedule, failure is a real lapse", () => {
  const before = mature();
  const ok = applyStretchResult(before, "good", T0, 1.3, { format: "speak" });
  assert.equal(ok.due, before.due);
  assert.equal(ok.intervalDays, before.intervalDays);
  assert.equal(ok.reps, before.reps);
  assert.equal(ok.stretchReviews, 1);
  assert.equal(ok.stage, "mature");
  const bad = applyStretchResult(before, "again", T0, 1.3);
  assert.equal(bad.lapses, before.lapses + 1);
  assert.equal(bad.stage, "learning");
  assert.ok(bad.due <= T0 + 11 * 60000);
  assert.equal(isMature(bad), false);
});

test("session composition mixes new + learning-due + mature-stretch", () => {
  const progress = {};
  DECK.slice(0, 12).forEach(c => progress[c.id] =
    { ...newCardState(T0), reviews: 4, reps: 3, intervalDays: 6,
      stage: "learning", due: T0 - DAY, lastReviewed: T0 - 7 * DAY });
  DECK.slice(30, 42).forEach(c => progress[c.id] = mature());
  const session = buildSession(DECK, progress, T0, 6, { matureLimit: 5 });
  const comp = sessionComposition(session);
  assert.deepEqual([comp.due, comp.new, comp.stretch], [12, 6, 5]);
  assert.equal(comp.total, 23);
  assert.ok(comp.aided > 0 && comp.pure > 0, "aided and pure both present");
  // stretch spread through the queue, not an end block
  const stretchAt = session.map((e, i) => e.bucket === "stretch" ? i : -1)
    .filter(i => i >= 0);
  assert.ok(stretchAt[0] < session.length / 2, `first stretch at ${stretchAt[0]}`);
  assert.ok(stretchAt.at(-1) > session.length / 2);
  // new cards are aided recognition; stretch harder than new on average
  const avg = (list) => list.reduce((a, e) => a + e.difficulty, 0) / list.length;
  assert.ok(session.filter(e => e.bucket === "new")
    .every(e => e.format === "select" && e.support === "aided"));
  assert.ok(avg(session.filter(e => e.bucket === "stretch")) >
            avg(session.filter(e => e.bucket === "due")));
  // sessionSize cap keeps all three buckets represented
  const capped = sessionComposition(buildSession(DECK, progress, T0, 6,
    { matureLimit: 5, sessionSize: 12 }));
  assert.equal(capped.total, 12);
  assert.ok(capped.new > 0 && capped.due > 0 && capped.stretch > 0, JSON.stringify(capped));
});

test("mixBuckets spreads weighted buckets evenly", () => {
  const mk = (p, n) => Array.from({ length: n }, (_, i) => p + i);
  const out = mixBuckets([{ cards: mk("d", 9), weight: 3 },
    { cards: mk("n", 3), weight: 1 }, { cards: mk("s", 3), weight: 1 }]);
  assert.equal(out.length, 15);
  assert.ok(out.findIndex(x => x.startsWith("s")) <= 4);
  assert.ok(out.findIndex(x => x.startsWith("n")) <= 4);
  assert.deepEqual(mixBuckets([]), []);
});

test("aided vs pure axis + hints discount grade weight", () => {
  for (const [f, support] of Object.entries(SUPPORT_OF))
    assert.equal(FORMAT_MATRIX[f].support, support, f);
  assert.equal(SUPPORT_OF.select, "aided");
  assert.equal(SUPPORT_OF["en-es"], "pure");
  assert.equal(SUPPORT_OF.speak, "pure");
  assert.equal(SUPPORT_OF["hear-en-speak"], "pure");
  assert.equal(hintFactor(0), 1);
  assert.equal(hintFactor(1), 0.85);
  assert.equal(hintFactor(9), 0.6);
  assert.ok(effectiveGradeWeight("speak", 2) < gradeWeight("speak"));
  const card = DECK.find(c => c.es === "gracias");
  assert.equal(answerFor(card, "en-es"), "gracias");
  assert.equal(answerFor(card, "es-en"), "thank you");
  assert.match(hintFor(card, "en-es", 1).text, /^g…/);
  assert.match(hintFor(card, "en-es", 2).text, /^g______/);
  assert.ok(hintFor(card, "en-es", 3).text.length > 0);
  assert.equal(hintFor(card, "en-es", 4), null);
  // hints never leak the full answer at level 1-2
  assert.ok(!hintFor(card, "en-es", 2).text.includes("gracias"));
});

test("format pool hardens with stage; flipping aided/pure in session", () => {
  const young = preferredFormats({ reviews: 1, reps: 1, intervalDays: 1 });
  assert.ok(young.includes("select"));
  const mat = preferredFormats(mature());
  assert.ok(!mat.includes("select") && !mat.includes("es-en"));
  assert.ok(mat.includes("hear-speak") && mat.includes("speak"));
  assert.ok(formatPool(mature()).filter(f => FORMAT_MATRIX[f].support === "pure").length >
            formatPool(mature()).filter(f => FORMAT_MATRIX[f].support === "aided").length);
  // a deep session flips support/area often, not long aided runs
  const progress = {};
  DECK.slice(0, 30).forEach(c => progress[c.id] = mature({ due: T0 - DAY }));
  const session = buildSession(DECK, progress, T0, 0, { matureLimit: 0 });
  let flips = 0;
  for (let i = 1; i < session.length; i++)
    if (session[i].support !== session[i - 1].support) flips++;
  assert.ok(flips >= 5, `support flips ${flips}`);
  assert.equal(new Set(session.map(e => e.area)).size, 3);
});
