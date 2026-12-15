// Node sanity test for the pure TS core. Run: npm run test:core
// (compiles src/core to /tmp/spanish-core-test with tsc, then runs this).
import assert from "node:assert";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const srs = require("/tmp/spanish-core-test/srs.js");
const learn = require("/tmp/spanish-core-test/learn.js");
const dialect = require("/tmp/spanish-core-test/dialect.js");
const profile = require("/tmp/spanish-core-test/profile.js");
const modality = require("/tmp/spanish-core-test/modality.js");
const speech = require("/tmp/spanish-core-test/speechText.js");
const { SEED_DECK } = require("/tmp/spanish-core-test/deck.js");

assert.ok(SEED_DECK.length >= 60, `seed deck ${SEED_DECK.length}`);
for (const co of ["EC", "CL", "AR"])
  assert.ok(SEED_DECK.filter((c) => c.country === co).length >= 10, `${co} cards`);
assert.ok(SEED_DECK.some((c) => c.variants.length >= 2), "variant-rich cards");

// SRS: good x3 grows interval, again lapses + demotes one stage only.
let s = srs.review(undefined, "good", 0);
assert.equal(s.intervalDays, 1); assert.equal(s.stage, "young");
s = srs.review(s, "good", 0); assert.equal(s.intervalDays, 6);
s = srs.review(s, "easy", 0); assert.ok(s.intervalDays >= 21, "mature interval");
assert.equal(s.stage, "mature");
const lapsed = srs.review(s, "again", 0);
assert.equal(lapsed.stage, "learning"); assert.equal(lapsed.reps, 0);
assert.equal(lapsed.due, 10 * 60000);
// Stretch success leaves schedule untouched.
const stretch = srs.applyStretchResult(s, "good", 999);
assert.equal(stretch.due, s.due); assert.equal(stretch.intervalDays, s.intervalDays);

// Dialect: focus CL at 25% -> effective share, chips filtered to CL.
const settings = { focusCountry: "CL", regionalShare: 0.25 };
assert.equal(dialect.effectiveShare(settings), 0.25);
assert.equal(dialect.effectiveShare({ focusCountry: "none" }), 0);
const si = SEED_DECK.find((c) => c.id === "travel-9");
if (si) { const chips = dialect.presentationFor(si, settings).chips;
  assert.ok(chips.every((c) => c.country === "CL")); }
assert.equal(dialect.ttsLocale({ focusCountry: "AR" }), "es-AR");

// Session: interleaved, capped, formats assigned, new cards start at select.
const session = learn.buildSession(SEED_DECK, {}, 1700000000000, 10,
  { settings: { ttsRate: 0.75, dialect: settings }, sessionSize: 20 });
assert.ok(session.length > 0 && session.length <= 20);
assert.ok(session.every((e) => e.format === "select"), "new = recognition first");
const cats = session.map((e) => e.card.category);
assert.ok(cats.some((c, i) => i && c !== cats[i - 1]), "not one category block");
assert.ok(session.every((e) => e.ttsRate >= 0.6 && e.ttsRate <= 1.0), "rate capped");

// Generation check + hints + calibration.
assert.equal(learn.checkAttempt("en-es", SEED_DECK[0], "hola").correct, true);
assert.ok(learn.hintFor(SEED_DECK[0], "en-es", 1).text.startsWith("h"));
assert.equal(learn.calibrationSummary({}), null);

// Profile: record raises domain, decay lowers it later, areas tracked.
const T0 = 1700000000000;
let p = profile.recordCardResult(profile.emptyProfile(T0),
  SEED_DECK.find((c) => c.category === "mountain"), "listen", "good", T0);
assert.ok(profile.effectiveScore(p, "mountain", T0) > 0);
assert.ok(profile.effectiveScore(p, "listening", T0) > 0);
assert.ok(profile.effectiveScore(p, "mountain", T0 + 90 * 86400000) <
  profile.effectiveScore(p, "mountain", T0), "decays");
assert.equal(profile.profileSummary(p).length, 11);

// Modality + rate caps.
assert.ok(modality.gradeWeight("hear-speak") > modality.gradeWeight("select"));
assert.equal(speech.clampRate(1.4), 1.0); assert.equal(speech.clampRate(0.2), 0.6);
assert.equal(speech.normalizeText("¿Dónde está?"), "donde esta");
console.log(`core sanity OK: ${SEED_DECK.length} seed cards, session ${session.length}`);
