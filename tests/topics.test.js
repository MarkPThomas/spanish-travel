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
  "body", "bones", "vehicles", "directions", "geometry", "units",
  "nature", "manmade", "feelings", "flora", "fauna"];
const byCat = (cat) => DECK.filter((c) => c.category === cat);

test("topical sets: 30-card bases (+ verb supplements), in CATEGORIES", () => {
  const sizes = { colors: 30, counting: 38, weather: 47, dates: 36,
    animals: 60, sports: 33, architecture: 31, mountaineering: 71,
    body: 44, bones: 36, vehicles: 37, directions: 38, geometry: 41,
    units: 45, nature: 51, manmade: 49, feelings: 62, flora: 59, fauna: 63,
    food: 36 };
  for (const cat of [...TOPICS, "food"]) {
    assert.equal(byCat(cat).length, sizes[cat], `${cat} size`);
    assert.ok(CATEGORIES.includes(cat), `${cat} in CATEGORIES (Browse filter)`);
  }
  assert.equal(DECK.length, 1322);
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
  directions: ["doblar", "seguir", "acercarse", "alejarse", "orientarse"],
  geometry: ["medir", "dibujar", "cortar", "formar"],
  units: ["pesar", "convertir", "calcular", "equivaler"],
  nature: ["fluir", "erosionar", "inundar", "secarse", "desembocar"],
  manmade: ["pavimentar", "iluminar", "enviar"],
  feelings: ["sentirse", "enojarse", "preocuparse", "relajarse",
             "llorar", "reír", "extrañar"],
  flora: ["crecer", "florecer", "brotar", "germinar", "marchitarse",
          "podar", "regar", "plantar", "sembrar", "cosechar"],
  fauna: ["habitar", "alimentarse", "reproducirse", "migrar", "hibernar",
          "anidar", "pastar", "acechar", "esconderse", "adaptarse",
          "extinguirse"],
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
  assert.match(sw, /spanish-app-v55/);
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
  assert.equal(cards.length, 48);
  assert.ok(CATEGORIES.includes("cussing"));
  for (const cc of ["EC", "PE", "CL", "AR"]) {
    const mine = cards.filter((c) => c.country === cc);
    assert.equal(mine.length, 12, `${cc} cussing size`);
    const nouns = mine.filter((c) => /^(el|la|los|las) /.test(c.es));
    assert.ok(nouns.length >= 3, `${cc} cussing nouns`);
  }
  const es = cards.map((c) => c.es);
  for (const v of ["joder", "cagar", "maldecir", "huevar", "cagarla",
                   "culiar", "putear", "boludear", "mear", "garcar",
                   "fregar", "webear", "carajear", "fregarse", "cojudear"])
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

test("idioms: 36, general + EC/PE/CL/AR, verb and noun idioms", () => {
  const cards = byCat("idioms");
  assert.equal(cards.length, 36);
  assert.ok(CATEGORIES.includes("idioms"));
  const counts = {};
  for (const c of cards) counts[c.country] = (counts[c.country] || 0) + 1;
  assert.deepEqual(counts, { general: 12, EC: 6, PE: 6, CL: 6, AR: 6 });
  const es = cards.map((c) => c.es);
  for (const w of ["meter la pata", "costar un ojo de la cara",
                   "estar hecho polvo", "echar una mano", "pan comido",
                   "hacer la vaca", "estar pato", "pasarlo chancho",
                   "estar al horno", "no dar más", "romper las bolas",
                   "meter floro", "estar templado", "la hora peruana"])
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
  assert.equal(CALIBRATOR_LENGTH, 35);
});

// Dec 17, 2026 adjective audit: every general category carries common
// nouns, verbs, AND at least three explicit adjectives (water / to wet /
// wet is the model word family). Supplements were appended, never
// swapped in, so existing card ids/progress are untouched.
const ADJECTIVES = {
  travel: ["listo", "ocupado", "libre"],
  mountain: ["empinado", "nevado", "rocoso"],
  medical: ["grave", "leve", "hinchado"],
  altitude: ["alto", "aclimatado", "mareado"],
  transport: ["cancelado", "directo", "puntual", "lleno"],
  lodging: ["tranquilo", "ruidoso", "limpio", "cómodo", "vacío"],
  food: ["picante", "dulce", "salado"],
  colors: ["rojo", "azul", "claro", "oscuro", "brillante"],
  counting: ["primero", "segundo", "par", "impar", "doble"],
  weather: ["despejado", "húmedo", "seco", "mojado", "caliente", "frío",
            "templado", "fresco", "helado", "congelado"],
  dates: ["próximo", "pasado", "diario"],
  animals: ["salvaje", "manso", "peligroso"],
  sports: ["rápido", "fuerte", "lesionado"],
  architecture: ["colonial", "antiguo", "moderno"],
  mountaineering: ["angosto", "calentita", "técnico", "expuesto"],
  body: ["derecho", "izquierdo", "dolorido"],
  bones: ["roto", "duro", "flexible"],
  vehicles: ["nuevo", "viejo", "eléctrico"],
  directions: ["superior", "inferior", "central", "lateral"],
  geometry: ["redondo", "triangular", "plano", "liso", "áspero", "suave",
             "blando", "puntiagudo", "afilado", "grueso", "delgado",
             "estrecho", "profundo", "hueco"],
  units: ["pesado", "ligero", "cercano", "lejano", "exacto",
          "aproximado", "métrico", "imperial"],
  nature: ["natural", "silvestre", "árido", "fértil", "costero",
           "volcánico", "montañoso", "remoto"],
  manmade: ["artificial", "urbano", "público", "privado",
            "subterráneo", "peatonal", "mecánico"],
  feelings: ["feliz", "triste", "contento", "enojado", "cansado",
             "agotado", "borracho", "celoso", "nervioso", "preocupado"],
  flora: ["frondoso", "florido", "marchito", "espinoso", "perenne",
          "aromático", "tóxico", "medicinal"],
  fauna: ["nocturno", "migratorio", "acuático", "terrestre", "arborícola",
          "venenoso", "domesticado", "protegido"],
};
test("audit: every general category has >=3 explicit adjectives", () => {
  for (const [cat, adjs] of Object.entries(ADJECTIVES)) {
    const es = byCat(cat).map((c) => c.es);
    for (const a of adjs) assert.ok(es.includes(a), `${cat} missing adjective ${a}`);
  }
  // The model family: noun + verb + adjective.
  assert.ok(byCat("food").some((c) => c.es === "el agua"), "el agua (noun)");
  assert.ok(byCat("weather").some((c) => c.es === "mojar"), "mojar (verb)");
  assert.ok(byCat("weather").some((c) => c.es === "mojado"), "mojado (adjective)");
});

test("directions/geometry cover position, compass, shape, texture cores", () => {
  const es = (cat) => byCat(cat).map((c) => c.es);
  for (const w of ["el norte", "el sur", "el este", "el oeste",
                   "la izquierda", "la derecha", "la brújula", "arriba",
                   "abajo", "encima de", "debajo de", "delante de",
                   "detrás de", "al lado de", "entre", "dentro de",
                   "fuera de", "hacia", "doblar", "orientarse"])
    assert.ok(es("directions").includes(w), `directions missing ${w}`);
  for (const w of ["la forma", "la textura", "el círculo", "el triángulo",
                   "el cuadrado", "el rectángulo", "la línea", "la curva",
                   "el ángulo", "el cubo", "la esfera", "el cono",
                   "la pirámide", "redondo", "plano", "liso", "áspero",
                   "medir", "dibujar"])
    assert.ok(es("geometry").includes(w), `geometry missing ${w}`);
  // Weather temperature expansion: adjectives, nouns, and verbs.
  for (const w of ["caliente", "frío", "templado", "fresco", "helado",
                   "congelado", "el termómetro", "la sensación térmica",
                   "calentar", "enfriar", "congelarse", "derretirse",
                   "mojar", "sudar", "tiritar"])
    assert.ok(es("weather").includes(w), `weather missing ${w}`);
  // New sets ride matching lessons.
  assert.ok(ACTIVITY_CATEGORIES.hike.includes("directions"));
  assert.ok(ACTIVITY_CATEGORIES.city.includes("directions"));
  assert.ok(ACTIVITY_CATEGORIES.city.includes("geometry"));
});

test("units cover distance, liters, weight, Fahrenheit, close/far/heavy", () => {
  const es = byCat("units").map((c) => c.es);
  for (const w of ["la unidad", "la medida", "la distancia", "la milla",
                   "el kilómetro", "un metro", "el centímetro", "la pulgada",
                   "un pie", "la yarda", "el litro", "el mililitro",
                   "el galón", "el peso", "el kilo", "el gramo", "la libra",
                   "la onza", "el grado Fahrenheit", "el grado Celsius",
                   "sobre cero", "pesado", "ligero", "cercano", "lejano",
                   "pesar", "convertir", "calcular"])
    assert.ok(es.includes(w), `units missing ${w}`);
  // Close/far/heavy/hot family already in deck, not duplicated here.
  assert.ok(byCat("transport").some((c) => c.es === "cerca"));
  assert.ok(byCat("transport").some((c) => c.es === "lejos"));
  assert.ok(byCat("weather").some((c) => c.es === "caliente"));
  assert.ok(byCat("weather").some((c) => c.es === "hace calor"));
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("units"));
  assert.ok(ACTIVITY_CATEGORIES.market.includes("units"));
});

test("nature/manmade cover landscape and built-environment cores", () => {
  const es = (cat) => byCat(cat).map((c) => c.es);
  for (const w of ["el océano", "el mar", "la playa", "la costa",
                   "la isla", "el lago", "el río", "la cascada",
                   "el desierto", "el valle", "la llanura", "la meseta",
                   "la colina", "la cima", "el volcán", "el acantilado",
                   "la cueva", "el bosque", "la selva", "el cañón",
                   "la ladera", "la orilla", "el paisaje", "natural",
                   "árido", "fluir", "desembocar"])
    assert.ok(es("nature").includes(w), `nature missing ${w}`);
  for (const w of ["la senda", "el camino", "la oficina de correos",
                   "el buzón", "el poste de luz", "la escalera mecánica",
                   "la acera", "el semáforo", "el cruce peatonal",
                   "la avenida", "el parque", "la fuente", "el túnel",
                   "la represa", "el faro", "el muelle", "el puerto",
                   "la gasolinera", "el mercado", "la escuela",
                   "la biblioteca", "artificial", "urbano", "público",
                   "peatonal", "pavimentar", "iluminar", "enviar"])
    assert.ok(es("manmade").includes(w), `manmade missing ${w}`);
  // Trail/road/building already taught in earlier sets, not duplicated.
  assert.ok(byCat("mountain").some((c) => c.es === "el sendero"));
  assert.ok(byCat("transport").some((c) => c.es === "la carretera"));
  assert.ok(byCat("architecture").some((c) => c.es === "el edificio"));
  // Both are proficiency domains with calibrator coverage, and ride
  // matching lessons (nature on climb/hike, manmade on city/drive).
  for (const cat of ["nature", "manmade"]) {
    assert.ok(DOMAINS.includes(cat), `${cat} in DOMAINS`);
    const items = CALIBRATOR_BANK.filter((i) => i.domain === cat);
    assert.deepEqual(items.map((i) => i.difficulty).sort(), [1, 2, 3, 4]);
  }
  assert.ok(ACTIVITY_CATEGORIES.climb.includes("nature"));
  assert.ok(ACTIVITY_CATEGORIES.hike.includes("nature"));
  assert.ok(ACTIVITY_CATEGORIES.city.includes("manmade"));
  assert.ok(ACTIVITY_CATEGORIES.drive.includes("manmade"));
});

test("feelings cover emotions and states cores", () => {
  const es = byCat("feelings").map((c) => c.es);
  for (const w of ["la emoción", "el sentimiento", "la felicidad",
                   "la tristeza", "la alegría", "el enojo", "el miedo",
                   "la vergüenza", "los celos", "la ansiedad",
                   "el estrés", "la calma", "la esperanza",
                   "el cansancio", "feliz", "triste", "contento",
                   "enojado", "cansado", "agotado", "borracho", "celoso",
                   "nervioso", "preocupado", "relajado", "orgulloso",
                   "enamorado", "hambriento", "sediento", "enfermo",
                   "asustado", "aburrido", "emocionado", "sentirse",
                   "enojarse", "preocuparse", "relajarse", "llorar",
                   "reír", "sonreír", "extrañar"])
    assert.ok(es.includes(w), `feelings missing ${w}`);
  assert.ok(DOMAINS.includes("feelings"), "feelings in DOMAINS");
  const items = CALIBRATOR_BANK.filter((i) => i.domain === "feelings");
  assert.deepEqual(items.map((i) => i.difficulty).sort(), [1, 2, 3, 4]);
  assert.ok(ACTIVITY_CATEGORIES.rest.includes("feelings"));
  assert.ok(ACTIVITY_CATEGORIES.guide.includes("feelings"));
});

test("flora/fauna cover plant and wildlife cores without duplicating sets", () => {
  const es = (cat) => byCat(cat).map((c) => c.es);
  for (const w of ["la flora", "la planta", "la vegetación", "el árbol",
                   "el arbusto", "la hierba", "el pasto", "la flor",
                   "la hoja", "la rama", "el tronco", "la raíz",
                   "la corteza", "la semilla", "el brote", "el pétalo",
                   "el polen", "la espina", "el follaje", "la enredadera",
                   "el helecho", "el cactus", "la palmera", "el pino",
                   "la araucaria", "el ñire", "el alerce", "la orquídea",
                   "el frailejón", "la paja brava", "el ichu", "la alga",
                   "el liquen", "frondoso", "florido", "marchito",
                   "espinoso", "perenne", "crecer", "florecer", "brotar",
                   "germinar", "marchitarse", "regar", "plantar",
                   "sembrar", "cosechar"])
    assert.ok(es("flora").includes(w), `flora missing ${w}`);
  for (const w of ["la fauna", "la especie", "el mamífero", "el ave",
                   "el reptil", "el anfibio", "el insecto", "el arácnido",
                   "el depredador", "la presa", "el herbívoro",
                   "el carnívoro", "el omnívoro", "la manada", "el rebaño",
                   "la bandada", "el enjambre", "la madriguera", "el nido",
                   "la guarida", "el hábitat", "la cría", "el macho",
                   "la hembra", "la garra", "las plumas", "las escamas",
                   "el pelaje", "los cuernos", "las astas", "la aleta",
                   "el caparazón", "el aguijón", "el colmillo",
                   "la vizcacha", "el huemul", "el pudú", "el flamenco",
                   "la gaviota", "el loro", "la tarántula", "la luciérnaga",
                   "nocturno", "migratorio", "acuático", "terrestre",
                   "venenoso", "protegido", "habitar", "alimentarse",
                   "reproducirse", "migrar", "hibernar", "anidar", "pastar",
                   "acechar", "esconderse", "adaptarse", "extinguirse"])
    assert.ok(es("fauna").includes(w), `fauna missing ${w}`);
  // Earlier sets keep their surfaces: alpine flora in mountaineering,
  // common species in animals, and the Chile el pico trap in cussing.
  for (const w of ["el musgo", "la lenga", "el hongo"])
    assert.ok(es("mountaineering").includes(w) && !es("flora").includes(w),
      `${w} stays in mountaineering only`);
  for (const w of ["el perro", "el cóndor", "la llama", "la vicuña"])
    assert.ok(es("animals").includes(w) && !es("fauna").includes(w),
      `${w} stays in animals only`);
  assert.ok(!es("fauna").includes("el pico"), "el pico trap stays cussing-only");
  // Both are proficiency domains with calibrator coverage, and ride
  // climb/hike lessons where Mark will actually see them.
  for (const cat of ["flora", "fauna"]) {
    assert.ok(DOMAINS.includes(cat), `${cat} in DOMAINS`);
    const items = CALIBRATOR_BANK.filter((i) => i.domain === cat);
    assert.deepEqual(items.map((i) => i.difficulty).sort(), [1, 2, 3, 4]);
    assert.ok(ACTIVITY_CATEGORIES.climb.includes(cat), `${cat} on climb`);
    assert.ok(ACTIVITY_CATEGORIES.hike.includes(cat), `${cat} on hike`);
  }
});
