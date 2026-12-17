import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK, CATEGORIES } from "../deck.js";
import { DOMAINS, domainsForCard, CALIBRATOR_BANK,
  startCalibrator, nextCalibratorItem, answerCalibrator,
  CALIBRATOR_LENGTH } from "../profile.js";
import { ACTIVITY_CATEGORIES } from "../itinerary.js";

// Topical vocab sets (Dec 17, 2026): nouns + verbs by topic.
// Food was already a topical set; colors/counting/weather/dates are new.
const TOPICS = ["colors", "counting", "weather", "dates"];
const byCat = (cat) => DECK.filter((c) => c.category === cat);

test("topical sets: 30 cards each, food included, all in CATEGORIES", () => {
  for (const cat of [...TOPICS, "food"]) {
    assert.equal(byCat(cat).length, 30, `${cat} should have 30 cards`);
    assert.ok(CATEGORIES.includes(cat), `${cat} in CATEGORIES (Browse filter)`);
  }
  assert.equal(DECK.length, 420);
});

test("topical cards are complete, unique, and general Spanish", () => {
  const ids = new Set(DECK.map((c) => c.id));
  assert.equal(ids.size, DECK.length, "unique card ids");
  // No topical es duplicates another card (el colectivo x2 slang is the
  // one pre-existing, deliberate duplicate).
  const esCount = {};
  for (const c of DECK) esCount[c.es] = (esCount[c.es] || 0) + 1;
  for (const cat of TOPICS) for (const c of byCat(cat)) {
    assert.equal(esCount[c.es], 1, `${c.es} duplicated in deck`);
    assert.equal(c.country, "general");
    assert.equal(c.standard, c.es);
    for (const f of ["es", "en", "pronunciation", "example"])
      assert.ok(c[f] && c[f].length > 1, `${c.id} missing ${f}`);
    assert.ok(c.example.length > c.es.length, `${c.id} example is a sentence`);
  }
});

test("counting runs cero..veintiuno plus tens, cien, mil, ordinals, contar", () => {
  const es = byCat("counting").map((c) => c.es);
  assert.deepEqual(es.slice(0, 22), [
    "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete",
    "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
    "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte",
    "veintiuno",
  ]);
  for (const w of ["treinta", "cuarenta", "cincuenta", "cien", "mil",
                   "primero", "segundo", "contar"])
    assert.ok(es.includes(w), `counting missing ${w}`);
  // uno -> un before a masculine noun is taught on the card itself.
  assert.match(byCat("counting").find((c) => c.es === "uno").en, /un before/);
});

test("colors cover the basics plus agreement-friendly adjectives and verbs", () => {
  const es = byCat("colors").map((c) => c.es);
  for (const w of ["rojo", "azul", "verde", "amarillo", "naranja", "morado",
                   "rosado", "marrón", "negro", "blanco", "gris", "celeste",
                   "claro", "oscuro", "pintar", "teñir", "combinar"])
    assert.ok(es.includes(w), `colors missing ${w}`);
});

test("weather mixes nouns, hace/está phrases, and rain/snow verbs", () => {
  const es = byCat("weather").map((c) => c.es);
  for (const w of ["el tiempo", "hace sol", "hace calor", "hace viento",
                   "está nublado", "la lluvia", "llover", "está lloviendo",
                   "va a llover", "nevar", "la niebla", "despejado",
                   "bajo cero", "mojado", "seco"])
    assert.ok(es.includes(w), `weather missing ${w}`);
});

test("dates cover all 7 days and 12 months (lowercase, as written)", () => {
  const es = byCat("dates").map((c) => c.es);
  assert.deepEqual(es.slice(0, 7), ["lunes", "martes", "miércoles",
    "jueves", "viernes", "sábado", "domingo"]);
  assert.deepEqual(es.slice(7, 19), ["enero", "febrero", "marzo", "abril",
    "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
    "noviembre", "diciembre"]);
  for (const w of ["la fecha", "la semana", "el mes", "el año",
                   "el fin de semana", "la medianoche", "temprano", "tarde"])
    assert.ok(es.includes(w), `dates missing ${w}`);
});

test("new topics are proficiency domains, not folded into travel", () => {
  for (const cat of TOPICS) {
    assert.ok(DOMAINS.includes(cat), `${cat} in DOMAINS`);
    assert.deepEqual(domainsForCard({ category: cat }, "es-en"), [cat]);
    // Calibrator bank covers each new domain at difficulties 1-4.
    const items = CALIBRATOR_BANK.filter((i) => i.domain === cat);
    assert.deepEqual(items.map((i) => i.difficulty).sort(), [1, 2, 3, 4]);
  }
  // A full placement still completes in CALIBRATOR_LENGTH items and
  // visits every domain at least once.
  let s = startCalibrator();
  for (let n = 0; n < CALIBRATOR_LENGTH; n++) {
    const it = nextCalibratorItem(s);
    assert.ok(it, `calibrator item ${n + 1} exists`);
    s = answerCalibrator(s, it, n % 2 === 0);
  }
  assert.equal(nextCalibratorItem(s), null);
  for (const d of DOMAINS)
    assert.ok(s.counts[d] >= 1, `calibrator visited ${d}`);
});

test("weather rides along on climb/hike lessons; SW bumped for the deck", () => {
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("weather"));
  assert.ok(ACTIVITY_CATEGORIES.hike.includes("weather"));
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(sw, /spanish-app-v8/);
});
