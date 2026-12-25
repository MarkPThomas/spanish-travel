import { test } from "node:test";
import assert from "node:assert/strict";
import { newCardState, review, buildQueue, stats, isDue, isMastered } from "../srs.js";
import { DECK, CATEGORIES } from "../deck.js";
import { normalizeText, compareTranscript } from "../speech.js";
import { exportJSON, importJSON } from "../store.js";

const DAY = 86400000, T0 = 1_700_000_000_000;

test("new card is due immediately", () => {
  assert.equal(isDue(newCardState(T0), T0), true);
  assert.equal(isDue(undefined, T0), true);
});

test("good: intervals 1d, 6d, then ease-scaled", () => {
  let s = review(undefined, "good", T0);
  assert.equal(s.intervalDays, 1); assert.equal(s.due, T0 + DAY); assert.equal(s.reps, 1);
  s = review(s, "good", s.due);
  assert.equal(s.intervalDays, 6);
  s = review(s, "good", s.due);
  assert.equal(s.intervalDays, Math.round(6 * 2.5));
});

test("again: resets reps, counts lapse, relearn soon, ease drops but floors", () => {
  let s = review(review(undefined, "good", T0), "good", T0 + DAY);
  s = review(s, "again", T0 + 7 * DAY);
  assert.equal(s.reps, 0); assert.equal(s.lapses, 1); assert.equal(s.intervalDays, 0);
  assert.ok(s.due - (T0 + 7 * DAY) <= 10 * 60000);
  for (let i = 0; i < 20; i++) s = review(s, "again", T0);
  assert.ok(s.ease >= 1.3);
});

test("hard grows slowly, easy grows fast and raises ease (capped)", () => {
  const base = { ...newCardState(T0), reps: 3, intervalDays: 10, reviews: 3 };
  assert.equal(review(base, "hard", T0).intervalDays, 12);
  const easy = review(base, "easy", T0);
  assert.ok(easy.intervalDays > 10 * 2.5);
  let s = base;
  for (let i = 0; i < 20; i++) s = review(s, "easy", T0);
  assert.ok(s.ease <= 2.8);
});

test("unknown grade throws; review does not mutate input", () => {
  const s = newCardState(T0);
  assert.throws(() => review(s, "perfect", T0));
  review(s, "good", T0);
  assert.equal(s.reps, 0);
});

test("queue: due first (earliest first), then new up to limit", () => {
  const deck = DECK.slice(0, 5);
  const progress = {
    [deck[1].id]: { ...newCardState(T0), reps: 1, reviews: 1, due: T0 - DAY },
    [deck[3].id]: { ...newCardState(T0), reps: 1, reviews: 1, due: T0 - 2 * DAY },
    [deck[4].id]: { ...newCardState(T0), reps: 1, reviews: 1, due: T0 + DAY },
  };
  const q = buildQueue(deck, progress, T0, 1);
  assert.deepEqual(q.map((c) => c.id), [deck[3].id, deck[1].id, deck[0].id]);
});

test("stats counts new/due/learning/mastered/reviews", () => {
  const deck = DECK.slice(0, 4);
  const progress = {
    [deck[1].id]: { ...newCardState(T0), reps: 2, reviews: 2, intervalDays: 6, due: T0 - DAY },
    [deck[2].id]: { ...newCardState(T0), reps: 5, reviews: 5, intervalDays: 30, due: T0 + DAY },
  };
  assert.deepEqual(stats(deck, progress, T0),
    { total: 4, due: 1, new: 2, learning: 1, mastered: 1, reviews: 7 });
  assert.equal(isMastered(progress[deck[2].id]), true);
});

test("deck: 2158 cards, all fields, unique ids, expected categories", () => {
  assert.equal(DECK.length, 2158, `deck size ${DECK.length}`);
  assert.deepEqual(CATEGORIES,
    ["travel", "mountain", "medical", "altitude", "transport", "lodging", "food",
     "colors", "counting", "weather", "dates", "animals", "sports",
     "architecture", "mountaineering", "body", "bones", "vehicles",
     "directions", "geometry", "units", "nature", "manmade", "feelings", "flora", "fauna",
     "shopping", "drinks", "seafood", "cocktails", "ceviche", "asado",
     "geography", "entertainment", "dancing", "anatomy", "stem", "fruits",
     "vegetables", "measurements", "currency", "transportation", "water", "sea-animals", "land-animals", "birds",
     "insects", "buildings", "relations", "positional", "comparative", "cars", "boats", "bicycles", "motorcycles", "snow-ice", "clouds", "glaciers", "business", "slang", "cussing", "idioms"]);
  assert.equal(new Set(DECK.map((c) => c.id)).size, DECK.length);
  for (const c of DECK) {
    for (const f of ["es", "en", "pronunciation", "category", "example"])
      assert.ok(c[f] && c[f].length > 1, `${c.id} missing ${f}`);
    assert.ok(["general", "EC", "PE", "CL", "AR"].includes(c.country), `${c.id} country`);
    assert.equal(typeof c.note, "string", `${c.id} note`);
  }
});

test("speech compare: accents/punctuation normalized, verdicts sane", () => {
  assert.equal(normalizeText("¿Dónde está?"), "donde esta");
  assert.equal(compareTranscript("¿dónde está…?", "donde esta").verdict, "great");
  assert.ok(compareTranscript("necesito un médico", "necesito un medico").score >= 0.9);
  assert.equal(compareTranscript("hola", "zzz qqq").verdict, "no-match");
  assert.equal(compareTranscript("hola", "").score, 0);
});

test("export/import round-trips and rejects garbage", () => {
  const progress = { "travel-1": review(undefined, "good", T0) };
  assert.deepEqual(importJSON(exportJSON(progress)), progress);
  assert.throws(() => importJSON('{"progress":{"x":{"due":"soon"}}}'));
  assert.throws(() => importJSON("not json"));
});
