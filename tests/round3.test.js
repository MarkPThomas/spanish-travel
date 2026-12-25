import { test } from "node:test";
import assert from "node:assert/strict";
import { DECK } from "../deck.js";
import { filterByCountry, countryCounts } from "../regional.js";
import { conjugate, paradigm, checkConjugation, GRAMMAR_CARDS } from "../grammar.js";
import { buildSession } from "../learn.js";
import { newCardState, review } from "../srs.js";
import { emptyProfile, effectiveScore, recordResult, domainsForCard,
  startCalibrator, nextCalibratorItem, answerCalibrator,
  checkCalibratorAnswer, profileFromCalibrator, needsRecalibration,
  CALIBRATOR_BANK, CALIBRATOR_LENGTH, DOMAINS } from "../profile.js";
import { assembleLessons, lessonForDate, DEFAULT_ITINERARY } from "../itinerary.js";

const T0 = 1_700_000_000_000, DAY = 86400000;
const ALL = [...DECK, ...GRAMMAR_CARDS];

// --- Country-tagged vocab ---------------------------------------------------
test("country counts: regional + cussing + idioms, soroche/puna retagged", () => {
  assert.deepEqual(countryCounts(DECK), { general: 1932, EC: 57, PE: 56, CL: 56, AR: 57 });
  const slang = DECK.filter((c) => c.category === "slang");
  assert.equal(slang.length, 120);
  assert.equal(slang.filter((c) => c.country === "PE").length, 30);
  for (const c of slang) assert.ok(c.note.length > 10, `${c.id} needs register note`);
  assert.equal(DECK.find((c) => c.es === "el soroche").country, "EC");
  assert.equal(DECK.find((c) => c.es === "la puna").country, "AR");
  // register cautions present where they matter
  assert.match(DECK.find((c) => c.es === "boludo").note, /insult/);
  assert.match(DECK.find((c) => c.es === "huevón").note, /[Vv]ulgar/);
  assert.match(DECK.find((c) => c.es === "ahorita").note, /Ambiguous/);
  // colectivo means different vehicles in CL vs AR — both cards warn
  const colectivos = DECK.filter((c) => c.es === "el colectivo");
  assert.equal(colectivos.length, 2);
  for (const c of colectivos) assert.match(c.note, /⚠/);
});

test("country filter: country + general; general-only; all", () => {
  const ec = filterByCountry(DECK, "EC");
  assert.ok(ec.every((c) => c.country === "EC" || c.country === "general"));
  assert.ok(ec.some((c) => c.es === "chévere"));
  assert.ok(!ec.some((c) => c.es === "boludo"));
  const pe = filterByCountry(DECK, "PE");
  assert.ok(pe.every((c) => c.country === "PE" || c.country === "general"));
  assert.ok(pe.some((c) => c.es === "al toque"));
  assert.ok(!pe.some((c) => c.es === "boludo"));
  assert.ok(filterByCountry(DECK, "general").every((c) => c.country === "general"));
  assert.equal(filterByCountry(DECK, "all").length, DECK.length);
  assert.equal(filterByCountry(DECK).length, DECK.length);
});

test("buildSession respects country filter (incl. vos drills)", () => {
  const ec = buildSession(ALL, {}, T0, 40, { country: "EC" });
  assert.ok(ec.length > 0);
  assert.ok(ec.every(({ card }) => card.country === "EC" || card.country === "general"));
  assert.ok(!ec.some(({ card }) => card.person === "vos"));
  const ar = buildSession(ALL, {}, T0, 120, { country: "AR" });
  assert.ok(ar.some(({ card }) => card.person === "vos"), "vos drills appear for AR");
  assert.ok(ar.every(({ card }) => card.country === "AR" || card.country === "general"));
  const pe = buildSession(ALL, {}, T0, 120, { country: "PE" });
  assert.ok(pe.some(({ card }) => card.country === "PE"), "Peru slang appears for PE");
  assert.ok(pe.every(({ card }) => card.country === "PE" || card.country === "general"));
  assert.ok(!pe.some(({ card }) => card.person === "vos"));
  // interleaving still mixes categories under a filter
  const cats = new Set(ec.map(({ card }) => card.category));
  assert.ok(cats.size >= 5);
});

// --- Grammar ----------------------------------------------------------------
test("conjugation: regular patterns incl. vos", () => {
  assert.equal(conjugate("hablar", "present", "tu"), "hablas");
  assert.equal(conjugate("hablar", "present", "vos"), "hablás");
  assert.equal(conjugate("comer", "present", "vos"), "comés");
  assert.equal(conjugate("vivir", "present", "vos"), "vivís");
  assert.equal(conjugate("hablar", "preterite", "yo"), "hablé");
  assert.equal(conjugate("comer", "preterite", "usted"), "comió");
  assert.equal(conjugate("vivir", "imperfect", "nosotros"), "vivíamos");
  assert.equal(conjugate("hablar", "command", "tu"), "habla");
  assert.equal(conjugate("hablar", "command", "vos"), "hablá");
  assert.equal(conjugate("hablar", "command", "usted"), "hable");
  assert.equal(conjugate("comer", "command", "usted"), "coma");
});

test("conjugation: irregulars, ir+a future, commands", () => {
  assert.equal(conjugate("ser", "present", "vos"), "sos");
  assert.equal(conjugate("estar", "present", "yo"), "estoy");
  assert.equal(conjugate("ir", "preterite", "yo"), "fui");
  assert.equal(conjugate("tener", "present", "vos"), "tenés");
  assert.equal(conjugate("querer", "present", "yo"), "quiero");
  assert.equal(conjugate("poder", "preterite", "usted"), "pudo");
  assert.equal(conjugate("tener", "imperfect", "yo"), "tenía");
  assert.equal(conjugate("hablar", "future", "yo"), "voy a hablar");
  assert.equal(conjugate("ir", "future", "vos"), "vas a ir");
  assert.equal(conjugate("tener", "command", "tu"), "ten");
  assert.equal(conjugate("tener", "command", "vos"), "tené");
  assert.equal(conjugate("ir", "command", "vos"), "andá");
  assert.equal(paradigm("ser", "present").length, 6);
  assert.equal(paradigm("ser", "command").length, 3);
  assert.throws(() => conjugate("ser", "command", "yo"));
  assert.throws(() => conjugate("xyz", "present", "yo"));
});

test("checkConjugation: accents count", () => {
  assert.equal(checkConjugation("hablar", "command", "vos", "hablá").correct, true);
  const accent = checkConjugation("hablar", "command", "vos", "habla");
  assert.equal(accent.correct, false);
  assert.equal(accent.accentOnly, true);
  assert.equal(checkConjugation("tener", "present", "yo", "tienes").correct, false);
  assert.equal(checkConjugation("tener", "present", "yo", "").attempted, false);
});

test("grammar drill cards: shape, SRS-compatible, interleaved in session", () => {
  assert.equal(GRAMMAR_CARDS.length, 93);
  assert.equal(new Set(GRAMMAR_CARDS.map((c) => c.id)).size, 93);
  for (const c of GRAMMAR_CARDS) {
    assert.equal(c.category, "grammar");
    assert.equal(c.es, conjugate(c.verb, c.tense, c.person));
    assert.ok(c.prompt.includes(c.verb));
    assert.equal(c.country, c.person === "vos" ? "AR" : "general");
  }
  const st = review(undefined, "good", T0); // same SRS as vocab
  assert.equal(st.intervalDays, 1);
  const session = buildSession(ALL, {}, T0, 30);
  assert.ok(session.some(({ card }) => card.category === "grammar"));
  assert.ok(session.some(({ card }) => card.category === "slang"));
});

// --- Proficiency profile + decay ---------------------------------------------
test("decay: half-life, floor, domain rates, no decay on day 0", () => {
  let p = emptyProfile(T0);
  p.domains.travel = { peak: 80, lastUsedAt: T0, evidence: 5 };
  p.domains.grammar = { peak: 80, lastUsedAt: T0, evidence: 5 };
  p.domains.listening = { peak: 80, lastUsedAt: T0, evidence: 5 };
  assert.equal(effectiveScore(p, "travel", T0), 80);
  // vocab half-life 45d: floor 28 + (80-28)/2 = 54
  assert.equal(effectiveScore(p, "travel", T0 + 45 * DAY), 54);
  // grammar (60d) decays slower than listening (30d) at 45d
  assert.ok(effectiveScore(p, "grammar", T0 + 45 * DAY)
    > effectiveScore(p, "listening", T0 + 45 * DAY));
  // long gap approaches but never crosses the 35% floor
  const year = effectiveScore(p, "travel", T0 + 365 * DAY);
  assert.ok(year >= 28 && year <= 30, `floor approach ${year}`);
  assert.equal(effectiveScore(p, "food", T0), 0); // untouched domain
});

test("recordResult: materializes decay, moves score, resets clock", () => {
  let p = emptyProfile(T0);
  p.domains.mountain = { peak: 80, lastUsedAt: T0, evidence: 1 };
  const later = T0 + 45 * DAY; // decayed to 54
  p = recordResult(p, "mountain", "good", later);
  assert.ok(p.domains.mountain.peak > 54 && p.domains.mountain.peak < 80);
  assert.equal(p.domains.mountain.lastUsedAt, later);
  assert.equal(effectiveScore(p, "mountain", later), Math.round(p.domains.mountain.peak));
  const failed = recordResult(p, "mountain", "again", later);
  assert.ok(failed.domains.mountain.peak < p.domains.mountain.peak);
  assert.equal(recordResult(p, "nope", "good", later), p); // unknown domain ignored
  assert.deepEqual(domainsForCard({ category: "grammar" }, "listen"), ["grammar", "listening"]);
  assert.deepEqual(domainsForCard({ category: "food" }, "speak"), ["food", "speaking"]);
  assert.deepEqual(domainsForCard({ category: "slang" }, "es-en"), ["slang"]);
});

// --- Calibrator ---------------------------------------------------------------
function runCalibrator(answerFn) {
  let s = startCalibrator();
  const items = [];
  for (let it = nextCalibratorItem(s); it; it = nextCalibratorItem(s)) {
    items.push(it);
    s = answerCalibrator(s, it, answerFn(it));
  }
  return { state: s, items };
}

test("calibrator: 71 items, all domains covered, adaptive difficulty", () => {
  const { state, items } = runCalibrator(() => true);
  assert.equal(items.length, CALIBRATOR_LENGTH);
  assert.equal(new Set(items.map((i) => i.index)).size, CALIBRATOR_LENGTH);
  for (const d of DOMAINS) assert.ok(state.counts[d] >= 1, `${d} covered`);
  assert.ok(state.counts.grammar >= 2 && state.counts.listening >= 2
    && state.counts.speaking >= 2, "priority domains get a second item");
  // all-correct: second visit to a domain is harder than the first
  const grammarItems = items.filter((i) => i.domain === "grammar");
  assert.ok(grammarItems[1].difficulty > grammarItems[0].difficulty);
  const wrong = runCalibrator(() => false);
  const wrongGrammar = wrong.items.filter((i) => i.domain === "grammar");
  assert.ok(wrongGrammar[1].difficulty < wrongGrammar[0].difficulty);
  assert.equal(CALIBRATOR_BANK.length, 260);
});

test("calibrator scoring: all-correct > mixed > all-wrong; sets profile", () => {
  const all = profileFromCalibrator(runCalibrator(() => true).state, T0);
  const none = profileFromCalibrator(runCalibrator(() => false).state, T0);
  const mixed = profileFromCalibrator(
    runCalibrator((it) => it.difficulty <= 2).state, T0);
  const mean = (p) => DOMAINS.reduce((s, d) => s + p.domains[d].peak, 0) / DOMAINS.length;
  assert.ok(mean(all) > mean(mixed) && mean(mixed) > mean(none));
  for (const d of DOMAINS) {
    // single-visit domains can tie all vs mixed (same one item answered right)
    assert.ok(all.domains[d].peak >= mixed.domains[d].peak, d);
    assert.ok(mixed.domains[d].peak > none.domains[d].peak, d);
    assert.ok(all.domains[d].peak <= 100 && none.domains[d].peak >= 0, d);
  }
  assert.ok(all.domains.grammar.peak > mixed.domains.grammar.peak);
  assert.equal(all.calibratedAt, T0);
  assert.equal(needsRecalibration(all, T0 + 10 * DAY), false);
  assert.equal(needsRecalibration(all, T0 + 30 * DAY), true);
  assert.equal(needsRecalibration(emptyProfile(T0), T0), true);
  const it = CALIBRATOR_BANK.find((i) => i.domain === "grammar" && i.difficulty === 1);
  assert.equal(checkCalibratorAnswer(it, "TENGO"), true);
  assert.equal(checkCalibratorAnswer(it, "tienes"), false);
});

// --- Itinerary assembler -------------------------------------------------------
test("itinerary: daily lessons, country order, slang near arrival, vos in AR", () => {
  const lessons = assembleLessons(DEFAULT_ITINERARY, ALL, {}, emptyProfile(T0),
    { now: T0 });
  assert.equal(lessons[0].date, "2026-12-17");
  assert.equal(lessons[lessons.length - 1].date, "2027-01-23");
  assert.equal(lessons.length, 38);
  const byId = Object.fromEntries(ALL.map((c) => [c.id, c]));
  for (const l of lessons) {
    assert.ok(l.cardIds.length >= 10 && l.cardIds.length <= 12, l.date);
    for (const id of l.cardIds) {
      const c = byId[id];
      assert.ok(c.country === l.country || c.country === "general",
        `${l.date} ${id} country ${c.country}`);
    }
    // exactly the grammar slice is grammar, capped at 3
    assert.ok(l.cardIds.filter((id) => byId[id].category === "grammar").length <= 3);
  }
  const firstEC = lessons[0];
  assert.ok(firstEC.focus.includes("slang") && firstEC.focus.includes("mountain"));
  assert.ok(firstEC.cardIds.some((id) => byId[id].category === "slang"
    && byId[id].country === "EC"));
  const firstAR = lessons.find((l) => l.country === "AR");
  assert.match(firstAR.grammarFocus, /vos/);
  assert.ok(firstAR.cardIds.some((id) => byId[id].person === "vos"));
  // no vos drills in Ecuador lessons
  assert.ok(lessons.filter((l) => l.country === "EC")
    .every((l) => l.cardIds.every((id) => byId[id].person !== "vos")));
  // review day every 3rd day; lessonForDate picks next upcoming
  assert.match(lessons[2].title, /Mixed review/);
  assert.equal(lessonForDate(lessons, "2026-12-01").date, "2026-12-17");
  assert.equal(lessonForDate(lessons, "2027-01-10").date, "2027-01-10");
});

test("itinerary: weakest domain rides along; due cards picked first", () => {
  let p = emptyProfile(T0);
  for (const d of DOMAINS) p.domains[d] = { peak: 70, lastUsedAt: T0, evidence: 3 };
  p.domains.medical = { peak: 10, lastUsedAt: T0, evidence: 3 };
  const lessons = assembleLessons(
    [{ country: "CL", start: "2027-01-14", end: "2027-01-14", activities: ["ski"] }],
    ALL, {}, p, { now: T0 });
  assert.ok(lessons[0].focus.includes("medical"));
  assert.match(lessons[0].rationale, /weakest domain medical/);

  const dueCard = DECK.find((c) => c.category === "mountain");
  const progress = { [dueCard.id]:
    { ...newCardState(T0), reviews: 2, reps: 2, intervalDays: 6, due: T0 - DAY } };
  const withDue = assembleLessons(
    [{ country: "EC", start: "2026-12-20", end: "2026-12-20", activities: ["climb"] }],
    ALL, progress, null, { now: T0 });
  assert.ok(withDue[0].cardIds.includes(dueCard.id), "due card selected");
});
