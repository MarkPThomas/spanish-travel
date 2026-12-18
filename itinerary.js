// @ts-check
/**
 * @typedef {{country: string, place?: string, start: string, end: string,
 *   activities: string[]}} ItineraryLeg
 * @typedef {{date: string, country: string, place: string, title: string,
 *   focus: string[], grammarFocus: string, cardIds: string[],
 *   rationale: string}} Lesson
 * @typedef {import('./deck.js').Card} Card
 * @typedef {import('./srs.js').Progress} Progress
 * @typedef {import('./profile.js').Profile} Profile
 */
// Rule-based itinerary lesson assembler v1 — pure module, no DOM/storage.
// Input: legs [{country, start, end, activities[], place?}] (ISO dates),
// the deck (vocab + grammar cards), SRS progress, proficiency profile.
// Output: one lesson per day {date, country, title, focus, grammarFocus,
// cardIds, rationale}. Rules:
//  - activity → vocab categories (climb → mountain/altitude/medical, …)
//  - country slang enters 2 days before arrival and the first 3 days there
//  - grammar arc: present+commands early, ir+a before travel days,
//    preterite/imperfect mid-trip (telling the story), vos in Argentina
//  - weakest decayed vocab domain rides along as secondary focus
//  - every 3rd day is a mixed review lesson (due cards first)
//  - card picks: due/weak first, mastered last, rotated by date so
//    consecutive days differ; country filter always respected
// This is the offline fallback for the AI generator in AI-LESSONS.md.
import { filterByCountry, COUNTRY_LABELS } from "./regional.js";
import { effectiveScore, DOMAINS } from "./profile.js";
import { isDue, isNew } from "./srs.js";

/** @type {Record<string, string[]>} */
export const ACTIVITY_CATEGORIES = {
  climb: ["mountain", "mountaineering", "altitude", "medical", "weather", "body", "bones", "directions", "units", "nature", "flora", "fauna"],
  hike: ["mountain", "mountaineering", "altitude", "weather", "animals", "directions", "units", "nature", "flora", "fauna"],
  ski: ["mountain", "sports", "transport"],
  bus: ["transport", "travel", "vehicles"],
  flight: ["transport", "travel", "vehicles"],
  drive: ["transport", "travel", "vehicles", "directions", "manmade"],
  hotel: ["lodging", "food", "feelings"],
  refugio: ["lodging", "mountain", "food"],
  city: ["travel", "food", "transport", "architecture", "directions", "geometry", "units", "manmade"],
  market: ["food", "travel", "units"],
  food: ["food"],
  pharmacy: ["medical", "travel", "body", "bones"],
  rest: ["food", "lodging", "feelings"],
  guide: ["mountain", "travel", "feelings"],
};
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const parse = (s) => Date.parse(s + "T12:00:00Z");

/** @type {ItineraryLeg[]} */
export const DEFAULT_ITINERARY = [
  { country: "EC", place: "Ecuador — Quito, acclimatization, volcanoes",
    start: "2026-12-17", end: "2027-01-05", activities: ["climb", "guide", "city"] },
  { country: "CL", place: "Santiago (transit)",
    start: "2027-01-06", end: "2027-01-06", activities: ["flight", "city"] },
  { country: "AR", place: "Mendoza + Aconcagua",
    start: "2027-01-07", end: "2027-01-13", activities: ["climb", "refugio", "food"] },
  { country: "CL", place: "Portillo + Santiago",
    start: "2027-01-14", end: "2027-01-23", activities: ["ski", "hotel", "city"] },
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

/** @param {Card[]} pool @param {Progress} progress @param {string} date
 *  @param {number} cap @returns {string[]} */
function pickCards(pool, progress, date, cap) {
  const tier = (c) => {
    const st = progress[c.id];
    if (st && !isNew(st) && isDue(st, parse(date))) return 0; // due first
    if (isNew(st)) return 1;
    if (st.intervalDays >= 21) return 3; // mastered last
    return 2;
  };
  return [...pool]
    .sort((a, b) => tier(a) - tier(b)
      || hash(a.id + date) - hash(b.id + date))
    .slice(0, cap).map((c) => c.id);
}

/** @param {ItineraryLeg[]} itinerary @param {Card[]} deck
 *  @param {Progress} [progress] @param {Profile|null} [profile]
 *  @param {{cardsPerLesson?: number, now?: number}} [opts]
 *  @returns {Lesson[]} */
export function assembleLessons(itinerary, deck, progress = {}, profile = null,
  { cardsPerLesson = 12, now = Date.now() } = {}) {
  const lessons = [];
  const vocabDomains = DOMAINS.filter((d) =>
    !["grammar", "listening", "speaking", "slang"].includes(d));
  const weakest = profile
    ? [...vocabDomains].sort((a, b) =>
        effectiveScore(profile, a, now) - effectiveScore(profile, b, now))[0]
    : null;
  const tripStart = Math.min(...itinerary.map((l) => parse(l.start)));

  itinerary.forEach((leg, legIdx) => {
    const next = itinerary[legIdx + 1];
    for (let t = parse(leg.start); t <= parse(leg.end); t += DAY) {
      const date = iso(t);
      const dayIndex = Math.round((t - tripStart) / DAY);
      const dayInLeg = Math.round((t - parse(leg.start)) / DAY);
      const daysToNextLeg = next ? Math.round((parse(next.start) - t) / DAY) : Infinity;
      const reviewDay = dayIndex > 0 && dayIndex % 3 === 2;

      const focus = [...new Set(leg.activities
        .flatMap((a) => ACTIVITY_CATEGORIES[a] || ["travel"]))];
      const slangCountry = dayInLeg < 3 ? leg.country
        : daysToNextLeg <= 2 && next ? next.country : null;
      if (slangCountry && !focus.includes("slang")) focus.push("slang");
      if (weakest && !focus.includes(weakest)) focus.push(weakest);

      const grammarFocus = leg.country === "AR" && dayInLeg < 3
        ? "vos forms (tenés, querés, vení) + commands"
        : daysToNextLeg <= 1 ? "ir + a future (travel tomorrow)"
        : dayIndex < 4 ? "present tense + usted commands"
        : reviewDay ? "mixed: preterite vs imperfect"
        : dayIndex % 2 ? "preterite (what happened)" : "imperfect (background, weather)";

      const inCountry = filterByCountry(deck, leg.country);
      const vocabPool = inCountry.filter((c) => c.category !== "grammar"
        && (reviewDay || (focus.includes(c.category)
          && (c.category !== "slang" || c.country === slangCountry))));
      const grammarPool = inCountry.filter((c) => c.category === "grammar"
        && (leg.country === "AR" || c.country === "general")
        && (grammarFocus.startsWith("vos") ? c.person === "vos" || c.tense === "command"
          : grammarFocus.startsWith("ir + a") ? c.tense === "future"
          : grammarFocus.startsWith("present") ? c.tense === "present" || c.tense === "command"
          : grammarFocus.startsWith("preterite") ? c.tense === "preterite"
          : grammarFocus.startsWith("imperfect") ? c.tense === "imperfect"
          : true));
      const grammarCap = Math.min(3, cardsPerLesson);
      const cardIds = [
        ...pickCards(vocabPool, progress, date, cardsPerLesson - grammarCap),
        ...pickCards(grammarPool, progress, date, grammarCap),
      ];

      lessons.push({
        date, country: leg.country, place: leg.place || COUNTRY_LABELS[leg.country],
        title: reviewDay
          ? `Mixed review — ${COUNTRY_LABELS[leg.country]}`
          : `${COUNTRY_LABELS[leg.country]}: ${focus.slice(0, 3).join(" + ")}`,
        focus, grammarFocus, cardIds,
        rationale: [
          reviewDay ? "every-3rd-day mixed review, due cards first"
            : `${leg.activities.join("/")} → ${focus.slice(0, 3).join(", ")}`,
          slangCountry ? `${COUNTRY_LABELS[slangCountry]} slang (${dayInLeg < 3 ? "just arrived" : "arriving soon"})` : null,
          weakest ? `weakest domain ${weakest} rides along` : null,
          `grammar: ${grammarFocus}`,
        ].filter(Boolean).join("; "),
      });
    }
  });
  return lessons.sort((a, b) => a.date.localeCompare(b.date));
}

/** @type {(lessons: Lesson[], dateISO: string) => Lesson|null} */
export const lessonForDate = (lessons, dateISO) =>
  lessons.find((l) => l.date === dateISO)
  || lessons.find((l) => l.date > dateISO)
  || lessons[lessons.length - 1] || null;
