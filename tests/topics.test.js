import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK, CATEGORIES } from "../deck.js";
import { DOMAINS, domainsForCard, CALIBRATOR_BANK,
  startCalibrator, nextCalibratorItem, answerCalibrator,
  CALIBRATOR_LENGTH } from "../profile.js";
import { ACTIVITY_CATEGORIES } from "../itinerary.js";

// Topical vocab sets (Dec 17, 2026): nouns + verbs by topic.
// Food was already a topical set; colors/counting/weather/dates and
// animals/sports/architecture/mountaineering are new (Dec 17, 2026).
const TOPICS = ["colors", "counting", "weather", "dates",
  "animals", "sports", "architecture", "mountaineering",
  "body", "bones", "vehicles"];
const byCat = (cat) => DECK.filter((c) => c.category === cat);

test("topical sets: 30-card bases (+ verb supplements), in CATEGORIES", () => {
  const sizes = { colors: 30, counting: 35, weather: 31, dates: 33,
    animals: 57, sports: 30, architecture: 31, mountaineering: 69,
    body: 41, bones: 33, vehicles: 34, food: 33 };
  for (const cat of [...TOPICS, "food"]) {
    assert.equal(byCat(cat).length, sizes[cat], `${cat} size`);
    assert.ok(CATEGORIES.includes(cat), `${cat} in CATEGORIES (Browse filter)`);
  }
  assert.equal(DECK.length, 806);
});

// Dec 17, 2026 audit: every general category carries common nouns AND
// at least three explicit infinitive verbs (slang is regional phrases,
// not a topic set). Verb supplements were appended, never swapped in,
// so existing card ids/progress are untouched.
const VERBS = {
  travel: ["viajar", "llegar", "salir"],
  mountain: ["caminar", "acampar", "cruzar"],
  medical: ["toser", "estornudar", "curarse"],
  altitude: ["aclimatarse", "respirar", "subir", "bajar", "descansar"],
  transport: ["facturar el equipaje", "alquilar un coche", "conducir"],
  lodging: ["registrar la entrada", "guardar el equipaje", "pagar con tarjeta"],
  food: ["comer", "beber", "pedir"],
  colors: ["pintar", "teñir", "combinar"],
  counting: ["contar", "sumar", "restar"],
  weather: ["llover", "nevar", "soplar"],
  dates: ["empezar", "terminar", "durar"],
  animals: ["volar", "ladrar", "cazar", "picar", "morder", "rugir"],
  body: ["mover", "flexionar", "agarrar", "tocar"],
  bones: ["fracturarse", "romperse", "dislocarse"],
  vehicles: ["manejar", "frenar", "acelerar", "estacionar", "girar", "chocar"],
  sports: ["ganar", "perder", "correr", "nadar", "esquiar", "entrenar"],
  architecture: ["construir", "diseñar", "restaurar"],
  mountaineering: ["escalar", "asegurar", "rapelar", "encordarse"],
};
test("audit: every general category has nouns and >=3 common verbs", () => {
  for (const [cat, verbs] of Object.entries(VERBS)) {
    const es = byCat(cat).map((c) => c.es);
    for (const v of verbs) assert.ok(es.includes(v), `${cat} missing verb ${v}`);
    const nouns = es.filter((w) => /^(el|la|los|las) /.test(w));
    assert.ok(nouns.length >= 3, `${cat} needs common nouns, has ${nouns.length}`);
  }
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
  assert.match(sw, /spanish-app-v21/);
});

test("animals/sports/architecture/mountaineering cover their cores", () => {
  const es = (cat) => byCat(cat).map((c) => c.es);
  for (const w of ["el perro", "el gato", "la llama", "el cóndor",
                   "la mariposa", "las huellas", "volar", "ladrar"])
    assert.ok(es("animals").includes(w), `animals missing ${w}`);
  for (const w of ["el deporte", "el fútbol", "ganar", "perder", "correr",
                   "nadar", "esquiar", "la bicicleta", "entrenar", "la lesión"])
    assert.ok(es("sports").includes(w), `sports missing ${w}`);
  for (const w of ["la arquitectura", "la iglesia", "la catedral", "la plaza",
                   "la torre", "la cúpula", "la fachada", "colonial",
                   "construir", "el museo"])
    assert.ok(es("architecture").includes(w), `architecture missing ${w}`);
  for (const w of ["el montañismo", "escalar", "la escalada en roca",
                   "asegurar", "el mosquetón", "rapelar", "la fisura",
                   "la arista", "el largo", "dar la vuelta", "encordarse"])
    assert.ok(es("mountaineering").includes(w), `mountaineering missing ${w}`);
  // Mountaineering complements mountain (gear/terrain): no shared es.
  const mountain = new Set(es("mountain"));
  for (const w of es("mountaineering"))
    assert.ok(!mountain.has(w), `${w} duplicated in mountain`);
});

test("body/bones/vehicles + expanded animals cover their cores", () => {
  const es = (cat) => byCat(cat).map((c) => c.es);
  for (const w of ["el cuerpo", "la cabeza", "el ojo", "la mano", "el dedo",
                   "la rodilla", "el tobillo", "el pie", "el corazón",
                   "el pulmón", "la sangre", "mover", "agarrar"])
    assert.ok(es("body").includes(w), `body missing ${w}`);
  for (const w of ["el hueso", "el cráneo", "la columna vertebral",
                   "las costillas", "la clavícula", "el fémur", "la tibia",
                   "la rótula", "la fractura", "fracturarse", "romperse"])
    assert.ok(es("bones").includes(w), `bones missing ${w}`);
  for (const w of ["el vehículo", "el coche", "el camión", "el tren",
                   "el avión", "el barco", "la moto", "el teleférico",
                   "la rueda", "el freno", "manejar", "frenar", "estacionar"])
    assert.ok(es("vehicles").includes(w), `vehicles missing ${w}`);
  // Animals expansion: farm/water/Andean additions appended after the
  // original 31, so existing card ids/progress are untouched.
  assert.equal(byCat("animals")[30].es, "cazar");
  for (const w of ["el cerdo", "la cabra", "el colibrí", "la ballena",
                   "el pingüino", "el murciélago", "la vicuña", "el guanaco",
                   "picar", "morder", "rugir"])
    assert.ok(es("animals").includes(w), `animals expansion missing ${w}`);
  // Body/bones/vehicles ride matching lessons.
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("body"));
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("bones"));
  assert.ok(ACTIVITY_CATEGORIES.pharmacy.includes("bones"));
  assert.ok(ACTIVITY_CATEGORIES.drive.includes("vehicles"));
  assert.ok(ACTIVITY_CATEGORIES.flight.includes("vehicles"));
});

test("new topics ride along on matching itinerary lessons", () => {
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("mountaineering"));
  assert.ok(ACTIVITY_CATEGORIES.hike.includes("mountaineering"));
  assert.ok(ACTIVITY_CATEGORIES.hike.includes("animals"));
  assert.ok(ACTIVITY_CATEGORIES.ski.includes("sports"));
  assert.ok(ACTIVITY_CATEGORIES.city.includes("architecture"));
});


// Cussing + idioms (Dec 17, 2026): country-tagged register/phrase sets.
test("cussing: 12 per country, nouns and verbs, register notes", () => {
  const cards = byCat("cussing");
  assert.equal(cards.length, 36);
  assert.ok(CATEGORIES.includes("cussing"));
  for (const cc of ["EC", "CL", "AR"]) {
    const mine = cards.filter((c) => c.country === cc);
    assert.equal(mine.length, 12, `${cc} cussing size`);
    const nouns = mine.filter((c) => /^(el|la|los|las) /.test(c.es));
    assert.ok(nouns.length >= 3, `${cc} cussing nouns`);
  }
  const es = cards.map((c) => c.es);
  for (const v of ["joder", "cagar", "maldecir", "huevar", "cagarla",
                   "culiar", "putear", "boludear", "mear", "garcar"])
    assert.ok(es.includes(v), `cussing missing verb ${v}`);
  for (const c of cards) {
    assert.ok(c.note.length > 10, `${c.id} needs register note`);
    assert.ok(c.standard && c.standard !== c.es, `${c.id} standard paraphrase`);
    assert.ok(c.example.length > c.es.length, `${c.id} example sentence`);
  }
  // No cussing surface duplicates another card.
  const esCount = {};
  for (const c of DECK) esCount[c.es] = (esCount[c.es] || 0) + 1;
  for (const c of cards) assert.equal(esCount[c.es], 1, `${c.es} duplicated`);
});

test("idioms: 30, general + EC/CL/AR, verb and noun idioms", () => {
  const cards = byCat("idioms");
  assert.equal(cards.length, 30);
  assert.ok(CATEGORIES.includes("idioms"));
  const counts = {};
  for (const c of cards) counts[c.country] = (counts[c.country] || 0) + 1;
  assert.deepEqual(counts, { general: 12, EC: 6, CL: 6, AR: 6 });
  const es = cards.map((c) => c.es);
  for (const w of ["meter la pata", "costar un ojo de la cara",
                   "estar hecho polvo", "echar una mano", "pan comido",
                   "hacer la vaca", "estar pato", "pasarlo chancho",
                   "estar al horno", "no dar más", "romper las bolas"])
    assert.ok(es.includes(w), `idioms missing ${w}`);
  for (const c of cards) {
    assert.ok(c.note.length > 5, `${c.id} needs usage note`);
    assert.ok(c.standard && c.standard !== c.es, `${c.id} standard paraphrase`);
  }
});

test("cussing/idioms are proficiency domains with calibrator coverage", () => {
  for (const cat of ["cussing", "idioms"]) {
    assert.ok(DOMAINS.includes(cat), `${cat} in DOMAINS`);
    assert.deepEqual(domainsForCard({ category: cat }, "es-en"), [cat]);
    const items = CALIBRATOR_BANK.filter((i) => i.domain === cat);
    assert.deepEqual(items.map((i) => i.difficulty).sort(), [1, 2, 3, 4]);
  }
  assert.equal(CALIBRATOR_LENGTH, 27);
});
