import { test } from "node:test";
import assert from "node:assert/strict";
import { AREAS, FORMAT_MATRIX, FORMATS, RESPONSE_MODES, eligibleFormats,
  stageFor, maxDifficulty, areasForFormat, normalizeSettings, effectiveRate,
  suggestedRateForHearing, rateForCard, gradeWeight, stepFormat,
  isHearingPrompt, isAudioPrompt } from "../modality.js";
import { review } from "../srs.js";
import { clampRate, RATE_LEVELS, rateForLevel, levelForRate,
  MIN_RATE, MAX_RATE } from "../speech.js";
import { buildSession, assignFormats, checkAttempt, selectOptions, formatFor } from "../learn.js";
import { emptyProfile, ensureAreas, effectiveAreaScore, recordCardResult,
  areaSummary, areaScores, domainsForCard, startCalibrator,
  nextCalibratorItem, answerCalibrator, profileFromCalibrator,
  CALIBRATOR_BANK } from "../profile.js";
import { exportJSON, importBackup } from "../store.js";
import { DECK } from "../deck.js";

const T0 = 1_700_000_000_000, DAY = 86400000;
const st = (reviews, reps, intervalDays) => ({ reviews, reps, intervalDays, ease: 2.5, due: T0 });

// --- Matrix -------------------------------------------------------------------
test("matrix: 3 areas, prompt/response cells, easy->hard tiers", () => {
  assert.deepEqual(AREAS, ["reading_writing", "hearing", "speaking"]);
  assert.equal(FORMATS.length, 11);
  for (const f of FORMATS) {
    const m = FORMAT_MATRIX[f];
    assert.ok(AREAS.includes(m.area), f);
    assert.ok(["reading", "hearing"].includes(m.prompt), f);
    assert.ok(["select", "writing", "speaking"].includes(m.response), f);
    assert.ok(RESPONSE_MODES.some((r) => r.id === m.mode), f);
    assert.ok(["written-es", "written-en", "audio-es", "audio-en"]
      .includes(m.promptChannel), f);
    assert.ok(m.difficulty >= 1 && m.difficulty <= 4, f);
  }
  // hearing: written response easier than speaking response
  assert.ok(FORMAT_MATRIX.listen.difficulty < FORMAT_MATRIX["hear-speak"].difficulty);
  assert.equal(FORMAT_MATRIX.listen.prompt, "hearing");
  assert.equal(FORMAT_MATRIX.listen.response, "writing");
  assert.equal(FORMAT_MATRIX["hear-speak"].response, "speaking");
  // speaking: written prompt easier than hearing prompt
  assert.ok(FORMAT_MATRIX.speak.difficulty < FORMAT_MATRIX["hear-speak"].difficulty);
  assert.ok(FORMAT_MATRIX["read-speak"].difficulty < FORMAT_MATRIX.speak.difficulty);
  // reading+writing variants exist and order recognition < cloze < production
  assert.ok(FORMAT_MATRIX["es-en"].difficulty < FORMAT_MATRIX.cloze.difficulty);
  assert.ok(FORMAT_MATRIX.cloze.difficulty < FORMAT_MATRIX["en-es"].difficulty);
  // every area has formats; hear-speak feeds hearing+speaking
  for (const a of AREAS) assert.ok(FORMATS.some((f) => FORMAT_MATRIX[f].area === a), a);
  assert.deepEqual(areasForFormat("hear-speak"), ["hearing", "speaking"]);
  assert.deepEqual(areasForFormat("hear-mean"), ["hearing"]);
  // FORMATS sorted easy->hard
  const tiers = FORMATS.map((f) => FORMAT_MATRIX[f].difficulty);
  assert.deepEqual(tiers, [...tiers].sort((a, b) => a - b));
});

test("stage ladder: new<=1 young<=2 learning<=3 mature all; lapse demotes", () => {
  assert.equal(stageFor(undefined), "new");
  assert.equal(stageFor(st(1, 1, 1)), "young");
  assert.equal(stageFor(st(4, 3, 6)), "learning");
  assert.equal(stageFor(st(8, 6, 21)), "mature");
  assert.equal(stageFor({ ...st(9, 0, 0), lapses: 2 }), "young"); // Again reset
  assert.deepEqual(eligibleFormats(undefined), ["select", "es-en"]);
  assert.deepEqual(eligibleFormats(st(1, 1, 1)),
    ["select", "es-en", "cloze", "listen", "read-speak"]);
  const learning = eligibleFormats(st(4, 3, 6));
  assert.ok(learning.includes("en-es") && learning.includes("speak")
    && learning.includes("hear-mean") && !learning.includes("hear-speak"));
  assert.deepEqual(eligibleFormats(st(8, 6, 21)), FORMATS);
  // pools only grow as stage rises
  const pools = [undefined, st(1,1,1), st(4,3,6), st(8,6,21)]
    .map((s) => eligibleFormats(s));
  for (let i = 1; i < pools.length; i++)
    assert.ok(pools[i-1].every((f) => pools[i].includes(f)));
});

test("proficiency unlocks one tier early, never for new, never above 4", () => {
  const strong = { reading_writing: 80, hearing: 80, speaking: 80 };
  assert.equal(maxDifficulty("young", 80), 3);
  assert.equal(maxDifficulty("young", 20), 2);
  assert.equal(maxDifficulty("new", 100), 1);
  assert.equal(maxDifficulty("mature", 100), 4);
  assert.ok(eligibleFormats(st(1,1,1), strong).includes("speak"));
  assert.ok(!eligibleFormats(st(1,1,1), strong).includes("hear-speak"));
  assert.deepEqual(eligibleFormats(undefined, strong), ["select", "es-en"]);
  // per-area: strong hearing only unlocks hearing formats early
  const pool = eligibleFormats(st(4,3,6),
    { reading_writing: 10, hearing: 90, speaking: 10 });
  assert.ok(pool.includes("hear-speak") === false); // speaking area caps it
  assert.ok(pool.includes("hear-mean"));
});

test("session entries carry area/stage/rate; modality interleaving", () => {
  const progress = {};
  for (const c of DECK.slice(0, 40)) progress[c.id] = { ...st(8, 6, 30), due: T0 - DAY };
  const session = buildSession(DECK, progress, T0, 0,
    { settings: { ttsRate: 0.9, autoAdvance: false },
      areaScores: { reading_writing: 50, hearing: 50, speaking: 50 } });
  assert.ok(session.length >= 40);
  for (const e of session.slice(0, 40)) {
    assert.equal(e.area, FORMAT_MATRIX[e.format].area);
    assert.equal(e.stage, "mature");
    assert.equal(e.ttsRate, 0.9); // mature = user ceiling, auto off
  }
  const areas = new Set(session.map((e) => e.area));
  assert.equal(areas.size, 3, "all three areas in a mature session");
  let sameArea = 0;
  for (let i = 1; i < session.length; i++)
    if (session[i].area === session[i-1].area) sameArea++;
  assert.ok(sameArea <= 2, `same-area adjacencies ${sameArea}`);
  // new-card session: all gentle reading_writing at slow rate
  const fresh = assignFormats(DECK.slice(0, 5), {},
    { settings: { ttsRate: 1.0, autoAdvance: false } });
  assert.ok(fresh.every((e) => e.format === "select" && e.modeOrder === 1
    && e.ttsRate === 0.85 && e.options.length === 5
    && e.options.includes(e.card.en.split("/")[0].trim())));
});

test("checkAttempt: new formats target the right language", () => {
  const c = DECK.find((x) => x.es === "gracias");
  assert.equal(checkAttempt("hear-mean", c, "thank you").correct, true);
  assert.equal(checkAttempt("hear-mean", c, "gracias").correct, false);
  assert.equal(checkAttempt("hear-speak", c, "gracias").correct, true);
  assert.equal(checkAttempt("read-speak", c, "gracias").correct, true);
  assert.equal(checkAttempt("listen", c, "gracias").correct, true);
  assert.equal(checkAttempt("select", c, "thank you").correct, true);
  assert.equal(checkAttempt("hear-en-write", c, "gracias").correct, true);
  assert.equal(checkAttempt("hear-en-speak", c, "gracias").correct, true);
});

// --- TTS rate -------------------------------------------------------------------
test("rate levels labelled, clamped 0.6-1.0, never above native", () => {
  assert.deepEqual(RATE_LEVELS.map((l) => [l.label, l.rate]),
    [["Slow", 0.6], ["Careful", 0.75], ["Natural−", 0.9], ["Native", 1.0]]);
  assert.equal(clampRate(1.5), MAX_RATE);
  assert.equal(clampRate(0.2), MIN_RATE);
  assert.equal(clampRate("fast"), 0.75);
  assert.equal(clampRate(0.85), 0.85);
  assert.equal(rateForLevel("native"), 1.0);
  assert.equal(rateForLevel("bogus"), 0.75);
  assert.equal(levelForRate(0.62).id, "slow");
  assert.equal(levelForRate(0.97).id, "native");
  const mode = { delivery: "reading", recall: "aided", response: "choose" };
  assert.deepEqual(normalizeSettings({ ttsRate: 2, autoAdvance: false }),
    { ttsRate: 1.0, autoAdvance: false, sessionMode: mode,
      randomize: { delivery: false, recall: false, response: false },
      wordDifficultyTarget: null });
  assert.deepEqual(normalizeSettings(null),
    { ttsRate: 0.75, autoAdvance: true, sessionMode: mode,
      randomize: { delivery: false, recall: false, response: false },
      wordDifficultyTarget: null });
});

test("auto-advance raises ceiling with hearing, never lowers user setting", () => {
  assert.equal(suggestedRateForHearing(10), 0.6);
  assert.equal(suggestedRateForHearing(40), 0.75);
  assert.equal(suggestedRateForHearing(60), 0.9);
  assert.equal(suggestedRateForHearing(90), 1.0);
  const auto = { ttsRate: 0.6, autoAdvance: true };
  assert.equal(effectiveRate(auto, 10), 0.6);
  assert.equal(effectiveRate(auto, 60), 0.9);
  assert.equal(effectiveRate(auto, 90), 1.0);
  assert.equal(effectiveRate({ ttsRate: 1.0, autoAdvance: true }, 0), 1.0);
  assert.equal(effectiveRate({ ttsRate: 0.6, autoAdvance: false }, 100), 0.6);
});

test("per-card rate: young slower, mature at ceiling, floor 0.6", () => {
  const s = { ttsRate: 1.0, autoAdvance: false };
  assert.equal(rateForCard(s, 0, undefined), 0.85);
  assert.equal(rateForCard(s, 0, st(1,1,1)), 0.9);
  assert.equal(rateForCard(s, 0, st(4,3,6)), 0.95);
  assert.equal(rateForCard(s, 0, st(8,6,30)), 1.0);
  assert.equal(rateForCard(s, 0, "young"), 0.9); // stage string accepted
  const slow = { ttsRate: 0.6, autoAdvance: false };
  assert.equal(rateForCard(slow, 0, undefined), 0.6); // floor, not 0.45
  // progression monotonic in stage
  const rates = [undefined, st(1,1,1), st(4,3,6), st(8,6,30)]
    .map((x) => rateForCard(s, 0, x));
  assert.deepEqual(rates, [...rates].sort((a, b) => a - b));
});

// --- Area profile -----------------------------------------------------------------
test("area profile: record, decay half-lives, summary", () => {
  let p = emptyProfile(T0);
  assert.deepEqual(Object.keys(p.areas), AREAS);
  p.areas.reading_writing = { peak: 80, lastUsedAt: T0, evidence: 5 };
  p.areas.hearing = { peak: 80, lastUsedAt: T0, evidence: 5 };
  assert.equal(effectiveAreaScore(p, "hearing", T0), 80);
  // hearing half-life 30d: floor 28 + 52/2 = 54; RW (45d) decays slower
  assert.equal(effectiveAreaScore(p, "hearing", T0 + 30 * DAY), 54);
  assert.ok(effectiveAreaScore(p, "reading_writing", T0 + 30 * DAY) > 54);
  const year = effectiveAreaScore(p, "hearing", T0 + 365 * DAY);
  assert.ok(year >= 28 && year <= 30);
  const summary = areaSummary(p, T0);
  assert.deepEqual(summary.map((r) => r.label),
    ["Reading+Writing", "Hearing", "Speaking"]);
  assert.deepEqual(Object.keys(areaScores(p, T0)), AREAS);
});

test("recordCardResult feeds domains + areas once, by format", () => {
  let p = emptyProfile(T0);
  p = recordCardResult(p, { category: "food" }, "hear-speak", "good", T0);
  assert.equal(p.areas.hearing.evidence, 1);
  assert.equal(p.areas.speaking.evidence, 1);
  assert.equal(p.areas.reading_writing.evidence, 0);
  assert.equal(p.domains.food.evidence, 1);
  assert.equal(p.domains.listening.evidence, 1);
  assert.equal(p.domains.speaking.evidence, 1);
  p = recordCardResult(p, { category: "travel" }, "es-en", "good", T0);
  assert.equal(p.areas.reading_writing.evidence, 1);
  assert.deepEqual(domainsForCard({ category: "grammar" }, "hear-speak"),
    ["grammar", "listening", "speaking"]);
  assert.deepEqual(domainsForCard({ category: "food" }, "read-speak"),
    ["food", "speaking"]);
  assert.deepEqual(domainsForCard({ category: "food" }, "hear-mean"),
    ["food", "listening"]);
});

test("v1 profile migration derives areas from domains", () => {
  const v1 = emptyProfile(T0);
  delete v1.areas; v1.version = 1;
  v1.domains.listening = { peak: 66, lastUsedAt: T0, evidence: 3 };
  v1.domains.speaking = { peak: 44, lastUsedAt: T0, evidence: 2 };
  for (const d of ["travel","mountain","medical","altitude","transport",
    "lodging","food","slang","grammar"])
    v1.domains[d] = { peak: 90, lastUsedAt: T0, evidence: 1 };
  const p = ensureAreas(v1, T0);
  assert.equal(p.areas.hearing.peak, 66);
  assert.equal(p.areas.speaking.peak, 44);
  assert.equal(p.areas.reading_writing.peak, 90);
  assert.equal(p.version, 2);
  // idempotent: existing areas untouched
  assert.deepEqual(ensureAreas(p, T0).areas, p.areas);
});

// --- Calibrator areas -------------------------------------------------------------
test("calibrator items tagged by area; placement sets area levels", () => {
  for (const it of CALIBRATOR_BANK) {
    assert.ok(AREAS.includes(it.area), it.prompt);
    assert.equal(it.area, it.kind === "listen" ? "hearing"
      : it.kind === "speak" ? "speaking" : "reading_writing");
  }
  const run = (fn) => {
    let s = startCalibrator(); const items = [];
    for (let it = nextCalibratorItem(s); it; it = nextCalibratorItem(s)) {
      items.push(it); s = answerCalibrator(s, it, fn(it));
    }
    return { s, items };
  };
  const all = run(() => true);
  for (const a of AREAS) assert.ok(all.s.areaCounts[a] >= 2, `${a} covered`);
  assert.ok(all.items.every((i) => AREAS.includes(i.area)));
  const pAll = profileFromCalibrator(all.s, T0);
  const pNone = profileFromCalibrator(run(() => false).s, T0);
  for (const a of AREAS) {
    assert.ok(pAll.areas[a].peak > pNone.areas[a].peak, a);
    assert.ok(pAll.areas[a].peak <= 100 && pNone.areas[a].peak >= 0, a);
    assert.equal(pAll.areas[a].evidence, all.s.areaCounts[a], a);
  }
  // hearing-only success lifts hearing above speaking
  const hearOnly = profileFromCalibrator(
    run((it) => it.area === "hearing").s, T0);
  assert.ok(hearOnly.areas.hearing.peak > hearOnly.areas.speaking.peak);
});

// --- Settings persistence shape -----------------------------------------------------
test("export/import v3 carries settings; v2 file still imports", () => {
  const progress = { a: { due: T0, ease: 2.5 } };
  const settings = { ttsRate: 0.9, autoAdvance: false };
  const backup = importBackup(exportJSON(progress, emptyProfile(T0), settings));
  assert.deepEqual(backup.settings, settings);
  assert.ok(backup.profile.areas);
  const v2 = JSON.stringify({ app: "spanish-app", version: 2, progress,
    profile: emptyProfile(T0) });
  assert.equal(importBackup(v2).settings, null);
});

// --- Response-mode ladder ---------------------------------------------------------
test("ladder: select -> write EN -> write ES -> speak ES; channels vary", () => {
  assert.deepEqual(RESPONSE_MODES.map((m) => m.id),
    ["select", "write-en", "write-es", "speak-es"]);
  assert.deepEqual(RESPONSE_MODES.map((m) => m.order), [1, 2, 3, 4]);
  const mode = (f) => FORMAT_MATRIX[f].modeOrder;
  assert.equal(mode("select"), 1);
  assert.equal(mode("es-en"), 2); assert.equal(mode("hear-mean"), 2);
  assert.equal(mode("en-es"), 3); assert.equal(mode("hear-en-write"), 3);
  assert.equal(mode("speak"), 4); assert.equal(mode("hear-speak"), 4);
  assert.equal(mode("hear-en-speak"), 4);
  // all four prompt channels present
  assert.deepEqual(new Set(FORMATS.map((f) => FORMAT_MATRIX[f].promptChannel)),
    new Set(["written-es", "written-en", "audio-es", "audio-en"]));
  // audio-English prompts don't feed Spanish hearing
  assert.equal(isAudioPrompt("hear-en-write"), true);
  assert.equal(isHearingPrompt("hear-en-write"), false);
  assert.equal(isHearingPrompt("hear-speak"), true);
  assert.deepEqual(areasForFormat("hear-en-write"), ["reading_writing"]);
  assert.deepEqual(domainsForCard({ category: "food" }, "hear-en-write"), ["food"]);
  // first exposure bottom of ladder; mode ceiling rises with stage
  assert.equal(formatFor(DECK[0], undefined), "select");
  const maxMode = (state) => Math.max(...eligibleFormats(state)
    .map((f) => FORMAT_MATRIX[f].modeOrder));
  assert.equal(maxMode(undefined), 2);       // select + written EN
  assert.ok(maxMode(st(4,3,6)) >= 3);       // written ES bare by learning
  assert.equal(maxMode(st(8,6,30)), 4);     // spoken production mature
});

test("selectOptions: aided recall always five choices, deterministic", () => {
  const card = DECK.find((c) => c.es === "gracias");
  const opts = selectOptions(card, DECK, undefined);
  assert.equal(opts.length, 5);
  assert.ok(opts.includes("thank you"));
  assert.equal(new Set(opts).size, 5);
  assert.deepEqual(selectOptions(card, DECK, undefined), opts);
  const travel = new Set(DECK.filter((c) => c.category === "travel")
    .map((c) => c.en.split("/")[0].trim()));
  assert.ok(opts.every((o) => travel.has(o)), "distractors same category");
  assert.ok(selectOptions(card, [card], undefined).length === 1); // tiny pool
});

test("manual override steps easier/harder, clamped at ladder ends", () => {
  assert.equal(stepFormat("select", -1), "select");
  assert.equal(stepFormat("select", 1), "es-en");
  assert.equal(stepFormat("es-en", -1), "select");
  assert.equal(stepFormat(FORMATS[FORMATS.length - 1], 1),
    FORMATS[FORMATS.length - 1]);
  // walking harder visits formats in non-decreasing difficulty + mode
  let f = "select"; const seen = [f];
  while (stepFormat(f, 1) !== f) { f = stepFormat(f, 1); seen.push(f); }
  assert.deepEqual(seen, FORMATS);
});

test("SRS grade weights: harder success longer, easy failure costs more", () => {
  assert.equal(gradeWeight("select"), 0.85);
  assert.equal(gradeWeight("cloze"), 1.0);
  assert.equal(gradeWeight("en-es"), 1.15);
  assert.equal(gradeWeight("hear-speak"), 1.3);
  const base = { reps: 3, reviews: 4, intervalDays: 10, ease: 2.5, due: T0, lapses: 0 };
  const easyMode = review(base, "good", T0, gradeWeight("select"));
  const plain = review(base, "good", T0);
  const hardMode = review(base, "good", T0, gradeWeight("hear-speak"));
  assert.ok(easyMode.intervalDays < plain.intervalDays
    && plain.intervalDays < hardMode.intervalDays,
    `${easyMode.intervalDays} < ${plain.intervalDays} < ${hardMode.intervalDays}`);
  const failEasy = review(base, "again", T0, gradeWeight("select"));
  const failHard = review(base, "again", T0, gradeWeight("hear-speak"));
  assert.ok(failEasy.ease < failHard.ease, "easy-mode failure penalized more");
  assert.equal(review(base, "good", T0, 99).intervalDays,
    review(base, "good", T0, 1.5).intervalDays); // weight clamped
});
