// @ts-check
// Read tab — pure module, no DOM/storage. Two things live here:
//  1. IG_POSTS: the curated Instagram alpine sample posts (Dec 17, 2026,
//     spanish-passages/2026-12-17-instagram-alpine-sources.md). Captions
//     are NOT copied — each entry links to the post; photo/text reuse
//     needs the photographer's permission (credit is not a license),
//     most of all for Agus Buscaglia's private account.
//  2. analyzePassage(): turns pasted/OCR'd Spanish into tappable tokens
//     with a drill-down analysis per token — deck lookup (longest phrase
//     first), known verb forms from grammar.js paradigms, function words,
//     and ending-based analysis. Every word gets one definite choice —
//     known or not — so Mark can correct it rather than strip hedges.
import { DECK } from "./deck.js";
import { VERB_LIST, VERBS, TENSES, TENSE_LABELS, PERSON_LABELS,
  paradigm } from "./grammar.js";

// --- Instagram alpine samples -------------------------------------------
export const IG_AUTHORS = [
  { id: "octavio", handle: "@octavio.s.o", name: "Octavio Salazar Obregon",
    note: "Peruvian IFMGA guide (Andean Peaks). Rich native Spanish, often " +
      "with his own English translation below — ideal diagram material." },
  { id: "estalin", handle: "@e_suarezvalladolid", name: "Estalin Suárez",
    note: "Ecuadorian IFMGA guide (ASEGUIM). Captions are mostly English " +
      "marketing copy, so use these as photo prompts / reverse-translation " +
      "drills for the Ecuador volcanoes; one Spanish caption (Cayambe)." },
  { id: "agus", handle: "@agusbuscaglia_", name: "Agus Buscaglia",
    note: "Argentine photographer / trekking guide / ski instructor in " +
      "Patagonia. Private account — ask her permission before any photo " +
      "or text enters the app. Best vos/dialect material of the three." },
];

// [author, date, url, theme, grammar focus, vocab]
const RAW_POSTS = [
  ["octavio", "2026-12-02", "https://www.instagram.com/p/DgdvP9vGl2Z/",
    "His world through photography; places that call to him",
    "Reflexive/impersonal constructions, present-tense reflection",
    ["recorrer", "encuentro", "despertar"]],
  ["octavio", "2026-11-20", "https://www.instagram.com/p/Df-5Y62EY8Z/",
    "Promise to his son: show him the real Huayhuash; condors, foxes",
    "Preterite narrative, indirect object (le hice una promesa)",
    ["promesa", "compartir", "emoción"]],
  ["octavio", "2026-11-18", "https://www.instagram.com/p/Df5rafmmr_p/",
    "Wishes: may we never lack the urge to try",
    "Subjunctive wishes (que no nos falten / que nunca se nos olvide)",
    ["ganas", "atreverse", "sin palabras"]],
  ["octavio", "2026-10-23", "https://www.instagram.com/p/De15_hZlgIp/",
    "Photography since childhood meets mountains",
    "Present perfect, desde niño",
    ["pasión", "dicha", "capturar", "recuerdo"]],
  ["octavio", "2026-09-26", "https://www.instagram.com/p/Ddv_Hudlq6O/",
    "Stopping under stars; learning to look differently",
    "Basta + infinitive, gerunds",
    ["detenerse", "levantar la mirada", "silencio", "estrella"]],
  ["octavio", "2026-09-24", "https://www.instagram.com/p/DdsGObdGgFg/",
    "First summit experience; where his mountain story began",
    "Preterite vs imperfect life narrative",
    ["cumbre", "aprendizaje", "desafíos"]],
  ["octavio", "2026-08-18", "https://www.instagram.com/p/DcM-k7-Fu8u/",
    "End of Cordillera Blanca season; gratitude",
    "Present progressive (estamos entrando), agradecer",
    ["temporada", "recuerdo", "agradecer"]],
  ["octavio", "2026-07-29", "https://www.instagram.com/p/DbYCsTklqj9/",
    "Fiestas Patrias from the high mountains",
    "Celebratory present, superlatives",
    ["orgullo", "inspirar", "paso"]],
  ["octavio", "2026-07-03", "https://www.instagram.com/p/DaVaS3Ylgyk/",
    "Passion born from a look; transmitting experience through the lens",
    "Desde que, relative clauses",
    ["mirada", "transmitir", "expedición"]],
  ["octavio", "2026-07-01", "https://www.instagram.com/p/DaQP3dIlsNk/",
    "Best part is not always the summit: stop, breathe, silence",
    "Lo mejor de, infinitive chains",
    ["detenerse", "respirar profundo", "inmensidad"]],
  ["octavio", "2026-06-22", "https://www.instagram.com/p/DZ5HXk2FiFK/",
    "Golden hours; sky burns, summits dressed in gold",
    "Reflexive metaphor (se visten)",
    ["horas doradas", "arder", "oro", "espectáculo"]],
  ["octavio", "2026-06-05", "https://www.instagram.com/p/DZM6ZvolnYq/",
    "Sunset from Tocllaraju high camp",
    "Preterite fortune (tuve la fortuna de)",
    ["campo alto", "contemplar", "atardecer", "tonos rojizos"]],
  ["estalin", "2026-06-18", "https://www.instagram.com/reel/DZujSRuThnH/",
    "The Spanish one: equatorial glaciers are experienced, not just seen; Cayambe",
    "Se experimentan (passive/reflexive se), agreement hermosos/salvajes/reales",
    ["glaciares ecuatoriales", "experimentar", "contrata guía certificado"]],
  ["estalin", "2026-12-01", "https://www.instagram.com/p/DgbXMFYDQpC/",
    "Chimborazo summit, farthest from Earth's center",
    "Reverse-translation prompt",
    ["punto más alejado del centro de la Tierra", "cumbre"]],
  ["estalin", "2026-11-27", "https://www.instagram.com/p/DgP5bamlg4X/",
    "Cotopaxi admired and climbed",
    "Subjunctive wish (que comience la aventura)",
    ["admirar", "escalar", "que comience la aventura"]],
  ["estalin", "2026-11-24", "https://www.instagram.com/p/DgJglEljWol/",
    "Iliniza Norte as preparation for bigger peaks",
    "Purpose/preparation phrasing",
    ["preparación", "cumbres que vienen"]],
  ["estalin", "2026-11-22", "https://www.instagram.com/p/DgCpyKRFsl5/",
    "Pasochoa acclimatization kickoff",
    "Acclimatization vocabulary",
    ["aclimatación", "primeros pasos", "sobre el nivel del mar"]],
  ["estalin", "2026-11-06", "https://www.instagram.com/p/Dfaoui1Hezo/",
    "El Corazón, heartbeat toward the high Andes",
    "Metaphor: latido / corazón",
    ["latido", "corazón", "alta montaña"]],
  ["estalin", "2026-10-11", "https://www.instagram.com/p/DeYEneajL--/",
    "Andes as office, mountains as home",
    "Ser/estar identity phrasing",
    ["oficina", "hogar", "amanecer"]],
  ["estalin", "2026-10-10", "https://www.instagram.com/p/DeVH0WmAXjb/",
    "Not conquering the mountain, rising above yourself",
    "Reflexive superarse",
    ["conquistar", "superarse", "inmensidad"]],
  ["estalin", "2026-12-07", "https://www.instagram.com/reel/DgpefhFxeFF/",
    "Cotopaxi focus reel",
    "Mantenerse + adjective, seguir + gerund",
    ["mantenerse enfocado", "seguir adelante"]],
  ["estalin", "2026-12-03", "https://www.instagram.com/reel/DggPOiDzXEe/",
    "Pasochoa acclimatize-and-strengthen reel",
    "Reflexives: tomarse el tiempo, fortalecerse",
    ["tomarse el tiempo", "fortalecerse"]],
  ["estalin", "2026-07-26", "https://www.instagram.com/reel/DbQleSGTz8r/",
    "Phone lost in a narrow ice crevasse; fear",
    "Reflexive asustarse",
    ["grieta", "angosto", "estrecho", "asustarse"]],
  ["estalin", "2026-05-14", "https://www.instagram.com/p/DYVVaXSARmL/",
    "Alpamayo high camp panorama, Cordillera Blanca",
    "Descriptive noun phrases",
    ["campo alto", "gigantes blancos", "alma"]],
  ["agus", "2026-10-23",
    "https://www.instagram.com/p/De1yC9BFOfrIJfwJA8vgGQUh9FoUANmj8sF1nk0/",
    "Skiing Chaltén: long approaches, crevasses, fear, a little cry, then go",
    "Preterite + hay que + infinitive, diminutives",
    ["aproximaciones", "sortear grietas", "lloradita", "gozadera",
     "esquí de travesía", "tránsito en glaciar", "calentita"]],
  ["agus", "2026-09-08",
    "https://www.instagram.com/p/DdC-N5FjKhJ1iVfbAjfy7l6TF3EyD5rJ_kSi-s0/",
    "Filo de las Cabras weekend team; encouraging each other hungry and scared",
    "Reflexive alentarse, team slang",
    ["equipazo", "alentarse", "filo", "rayar"]],
  ["agus", "2025-11-04",
    "https://www.instagram.com/p/DQpgeCoj1qYfSB0Q2PAKt3srtkqBQi6Mn1bfXw0/",
    "September ski season, best cordada",
    "Idiom sacarle el jugo",
    ["sacarle el jugo", "cordada", "la vida es afuera"]],
  ["agus", "2024-04-02",
    "https://www.instagram.com/p/C5Ro-tjp-ZMy0gIcS9U4oKztWQWOV7e3kjOn-g0/",
    "Ñireco–Valle del Horrible traverse with friends, refuge salamandra",
    "Infinitive chains of shared decisions",
    ["travesía", "refugio", "salamandra", "fin de largo"]],
  ["agus", "2024-04-02",
    "https://www.instagram.com/p/C5RrYh3Jk6KstIvc42nilG6rrv6LB9U8Jnre4I0/",
    "Traverse details list: moss, lenga autumn, mallín feet",
    "Descriptive list, Patagonia flora",
    ["musgo", "lenga", "mallín", "flores en altura"]],
  ["agus", "2023-10-24",
    "https://www.instagram.com/p/Cyzgq3Fs3JcrkQPY9OJjr50CoD3C7omjZxuh980/",
    "Volcán Casablanca, skiing wet snow at dusk",
    "Snow-condition slang",
    ["ocaso", "nieve papa", "registrar"]],
  ["agus", "2023-10-01",
    "https://www.instagram.com/p/Cx4F87HJzHNaWw5KacxErOrxwRSfevkY7t6Qxo0/",
    "Women's ski-touring gathering at Refugio Jakob, snowshoes",
    "Event vocabulary",
    ["encuentro", "esquí de travesía", "raquetas"]],
  ["agus", "2023-09-10",
    "https://www.instagram.com/p/CxBJa_FRI4xWkLxLxusJYJJwf_VqPbamH8306U0/",
    "Chopicalqui with a loaded body, last-minute plan",
    "Body/expedition phrasing",
    ["cuerpo cargado", "encarar", "pegue", "planificación"]],
  ["agus", "2023-08-16",
    "https://www.instagram.com/p/CwBPJbUJNn2YIi7J1JdUB7Eemz9CFtZhj2RSNg0/",
    "Ranrapalca/Rima Rima, glacier loss and climate change",
    "Passive cubierto por, disappearance",
    ["cubierto por un glaciar", "desaparecer", "recordatorio"]],
  ["agus", "2023-08-14",
    "https://www.instagram.com/p/Cv8ORWKPH7mtI2YIRDo4OmYQyXSBKJ21ebU66A0/",
    "Yanapaccha south summit, first all-women cordada",
    "Gendered group vocabulary",
    ["cordada femenina", "quebrada", "varones"]],
  ["agus", "2023-08-12",
    "https://www.instagram.com/p/Cv3TfVqpsxwFxKE96w9JalkbI-Veqkr-qqCvls0/",
    "Quebrada Ishinca approach with arriero and burros, base camp food",
    "Approach/logistics vocabulary",
    ["quebrada", "arriero", "burros", "campamento base"]],
  ["agus", "2023-07-11",
    "https://www.instagram.com/p/CulBRZARS0ZQPk6sDp5PHW-rhngisPXlVAa-_c0/",
    "Vallunaraju summit; acclimatizing is hard, vos forms (tenés)",
    "Vos present, symptom list",
    ["aclimatar", "falta el aire", "dolor de cabeza", "náuseas",
     "apetito", "acostumbrarse"]],
];

export const IG_POSTS = RAW_POSTS.map(
  ([author, date, url, theme, focus, vocab]) =>
    ({ author, date, url, theme, focus, vocab }));

// --- Passage analysis ----------------------------------------------------

/** Accent-fold for matching, keeping ñ distinct from n.
 *  @param {string} s @returns {string} */
export function fold(s) {
  return String(s || "").toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "ñ")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .replace(/\s+/g, " ").trim();
}

const ARTICLES = {
  el: "masculine singular", la: "feminine singular",
  los: "masculine plural", las: "feminine plural",
  un: "masculine singular (indefinite)", una: "feminine singular (indefinite)",
  unos: "masculine plural (indefinite)", unas: "feminine plural (indefinite)",
};
const FUNCTION_WORDS = {
  a: "preposition — to/at", al: "a + el — to the", ante: "preposition — before",
  bajo: "preposition — under", con: "preposition — with",
  contra: "preposition — against", de: "preposition — of/from",
  del: "de + el — of/from the", desde: "preposition — from/since",
  durante: "preposition — during", en: "preposition — in/on/at",
  entre: "preposition — between/among", hacia: "preposition — toward",
  hasta: "preposition — until/up to", para: "preposition — for/in order to",
  por: "preposition — for/through/by", según: "preposition — according to",
  sin: "preposition — without", sobre: "preposition — on/about",
  tras: "preposition — after/behind",
  y: "conjunction — and", e: "conjunction — and (before i-)",
  o: "conjunction — or", u: "conjunction — or (before o-)",
  pero: "conjunction — but", porque: "conjunction — because",
  cuando: "conjunction — when", donde: "conjunction — where",
  que: "conjunction/relative — that/which", como: "conjunction — as/like/how",
  si: "conjunction — if", aunque: "conjunction — although",
  yo: "pronoun — I", tú: "pronoun — you (informal)", vos: "pronoun — you (vos, AR)",
  usted: "pronoun — you (formal)", él: "pronoun — he", ella: "pronoun — she",
  nosotros: "pronoun — we", nosotras: "pronoun — we (feminine)",
  ustedes: "pronoun — you all / they (Latin America)",
  ellos: "pronoun — they", ellas: "pronoun — they (feminine)",
  me: "pronoun — me/to me", te: "pronoun — you/to you (informal)",
  se: "reflexive pronoun — himself/herself/themselves",
  nos: "pronoun — us/to us", le: "pronoun — to him/her/you (formal)",
  les: "pronoun — to them/you all", lo: "pronoun — it/him",
  mi: "possessive — my", mis: "possessive — my (plural)",
  tu: "possessive — your (informal)", su: "possessive — his/her/their/your (formal)",
  nuestro: "possessive — our", nuestra: "possessive — our (feminine)",
  este: "demonstrative — this (masculine)", esta: "demonstrative — this (feminine)",
  ese: "demonstrative — that (masculine)", esa: "demonstrative — that (feminine)",
  no: "adverb — no/not", sí: "adverb — yes", muy: "adverb — very",
  más: "adverb — more", menos: "adverb — less", ya: "adverb — already/now",
  también: "adverb — also", tampoco: "adverb — neither/not either",
  siempre: "adverb — always", nunca: "adverb — never",
  hoy: "adverb — today", mañana: "adverb/noun — tomorrow/morning",
  ayer: "adverb — yesterday", ahora: "adverb — now",
  luego: "adverb — later/then", después: "adverb — after/afterwards",
  antes: "adverb — before", aquí: "adverb — here", ahí: "adverb — there",
  allí: "adverb — over there", bien: "adverb — well", mal: "adverb — badly",
  casi: "adverb — almost", solo: "adverb/adjective — only/alone",
  hay: "verb form — there is/are (haber)",
  // Demonstratives, pronouns, quantifiers, question words, and the
  // everyday adverbs/connectors OCR captions are full of. Accented
  // and unaccented homographs are separate entries on purpose:
  // esta (this) vs está (is), mas (but) vs más (more), tu (your)
  // vs tú (you), que (that) vs qué (what).
  esto: "demonstrative — this (neuter)", eso: "demonstrative — that (neuter)",
  aquello: "demonstrative — that over there (neuter)",
  estos: "demonstrative — these (masculine)",
  estas: "demonstrative — these (feminine)",
  esos: "demonstrative — those (masculine)",
  esas: "demonstrative — those (feminine)",
  aquel: "demonstrative — that over there (masculine)",
  aquella: "demonstrative — that over there (feminine)",
  aquellos: "demonstrative — those over there (masculine)",
  aquellas: "demonstrative — those over there (feminine)",
  "mío": "possessive pronoun — mine", "mía": "possessive pronoun — mine (feminine)",
  tuyo: "possessive pronoun — yours (informal)",
  tuya: "possessive pronoun — yours (informal, feminine)",
  suyo: "possessive pronoun — his/hers/theirs/yours (formal)",
  suya: "possessive pronoun — his/hers/theirs/yours (formal, feminine)",
  nuestros: "possessive — our (masculine plural)",
  nuestras: "possessive — our (feminine plural)",
  vuestro: "possessive — your (vosotros, Spain)",
  vuestra: "possessive — your (vosotros, feminine, Spain)",
  sus: "possessive — his/her/their/your (formal, plural)",
  conmigo: "pronoun — with me", contigo: "pronoun — with you (informal)",
  consigo: "pronoun — with himself/herself/themselves",
  "mí": "pronoun — me (after a preposition)",
  "ti": "pronoun — you (after a preposition, informal)",
  "sí": "pronoun/adverb — himself/herself; yes",
  ello: "pronoun — it (neuter)", vosotros: "pronoun — you all (Spain)",
  vosotras: "pronoun — you all (Spain, feminine)",
  os: "pronoun — you all / yourselves (Spain)",
  algo: "pronoun — something", nada: "pronoun — nothing",
  alguien: "pronoun — someone", nadie: "pronoun — nobody",
  alguno: "pronoun/adjective — some / any",
  alguna: "pronoun/adjective — some / any (feminine)",
  algunos: "pronoun/adjective — some (masculine plural)",
  algunas: "pronoun/adjective — some (feminine plural)",
  ninguno: "pronoun/adjective — none / not any",
  ninguna: "pronoun/adjective — none / not any (feminine)",
  cualquiera: "pronoun/adjective — any / whichever",
  cualquier: "adjective — any (before a noun)",
  quien: "relative pronoun — who / whom",
  "quién": "question word — who",
  quienes: "relative pronoun — who / whom (plural)",
  "quiénes": "question word — who (plural)",
  cual: "relative pronoun — which",
  "cuál": "question word — which / what",
  cuales: "relative pronoun — which (plural)",
  "cuáles": "question word — which (plural)",
  "qué": "question word — what",
  "cómo": "question word — how",
  "cuándo": "question word — when",
  "dónde": "question word — where",
  "cuánto": "question word — how much",
  "cuánta": "question word — how much (feminine)",
  "cuántos": "question word — how many",
  "cuántas": "question word — how many (feminine)",
  mas: "conjunction — but (formal/literary)",
  ni: "conjunction — nor / not even", sino: "conjunction — but rather",
  pues: "conjunction/adverb — well / so / since",
  mientras: "conjunction — while", entonces: "adverb — then / so",
  "ojalá": "interjection — hopefully / if only",
  "quizá": "adverb — perhaps / maybe", "quizás": "adverb — perhaps / maybe",
  "además": "adverb — besides / moreover", incluso: "adverb — even / including",
  apenas: "adverb — barely / hardly", "aún": "adverb — still / yet",
  aun: "adverb — even", "todavía": "adverb — still / yet",
  pronto: "adverb — soon / early", despacio: "adverb — slowly",
  deprisa: "adverb — quickly / in a hurry", "así": "adverb — like this / so",
  tan: "adverb — so / as", dentro: "adverb — inside",
  fuera: "adverb — outside", encima: "adverb — on top / above",
  debajo: "adverb — underneath / below", delante: "adverb — in front",
  "detrás": "adverb — behind", alrededor: "adverb — around",
  "acá": "adverb — over here", "allá": "adverb — over there",
  adelante: "adverb — forward / ahead", "atrás": "adverb — back / behind",
  cerca: "adverb — near / close", lejos: "adverb — far",
  arriba: "adverb — up / above", abajo: "adverb — down / below",
  anoche: "adverb — last night", anteayer: "adverb — the day before yesterday",
  "recién": "adverb — recently / just (Latin America)",
  bastante: "adverb/adjective — quite / enough",
  demasiado: "adverb/adjective — too much / too many",
  siquiera: "adverb — at least / even",
};

// Common words outside the deck whose definitions the tooltip still
// owes the reader (folded lemma -> [definition, kind]). Deck cards win
// when both exist; conjugated/inflected forms reach these lemmas via
// lemmaCandidates below, so OCR text does not go definitionless just
// because a word is plural, gendered, a participle, or conjugated.
const COMMON_DEFINITIONS = {
  maracuya: ["passion fruit", "noun"], ingrediente: ["ingredient", "noun"],
  whisky: ["whisky", "noun"], crocante: ["crunchy", "adjective"],
  humedecer: ["to moisten", "verb"], pizza: ["pizza", "noun"],
  bife: ["steak (Argentina)", "noun"],
  bar: ["bar", "noun"], guitarra: ["guitar", "noun"],
  cantante: ["singer", "noun"], irritado: ["irritated", "adjective"],
  contraer: ["to contract", "verb"], precision: ["precision", "noun"],
  metodo: ["method", "noun"], crema: ["cream", "noun"],
  rallado: ["grated", "adjective"], ciclovia: ["bike lane", "noun"],
  contraiga: ["contract (command)", "verb"], anemona: ["anemone", "noun"],
  snorkel: ["snorkel", "noun"], nectar: ["nectar", "noun"],
  aletear: ["to flap wings", "verb"], miel: ["honey", "noun"],
  tela: ["cloth / web", "noun"], heno: ["hay", "noun"], ingeniero: ["engineer", "noun"], enfrente: ["opposite", "adverb"],
  faltar: ["to be missing / to lack", "verb"],
  esperar: ["to wait / to hope", "verb"],
  necesitar: ["to need", "verb"],
  hospedarse: ["to stay / to lodge", "verb"],
  ver: ["to see", "verb"], decir: ["to say / to tell", "verb"],
  hacer: ["to do / to make", "verb"], saber: ["to know (facts)", "verb"],
  conocer: ["to know / to meet", "verb"], venir: ["to come", "verb"],
  dar: ["to give", "verb"], poner: ["to put / to place", "verb"],
  seguir: ["to follow / to continue", "verb"],
  encontrar: ["to find", "verb"], llamar: ["to call", "verb"],
  pensar: ["to think", "verb"], sentir: ["to feel", "verb"],
  mirar: ["to look at", "verb"], dejar: ["to leave / to let", "verb"],
  tomar: ["to take / to drink", "verb"], trabajar: ["to work", "verb"],
  escribir: ["to write", "verb"], leer: ["to read", "verb"],
  abrir: ["to open", "verb"], cerrar: ["to close", "verb"],
  empezar: ["to begin", "verb"], ayudar: ["to help", "verb"],
  buscar: ["to look for", "verb"], llevar: ["to carry / to wear", "verb"],
  traer: ["to bring", "verb"], quedar: ["to remain / to stay", "verb"],
  pasar: ["to pass / to happen", "verb"], volver: ["to return", "verb"],
  crear: ["to create", "verb"], cubrir: ["to cover", "verb"],
  cubierto: ["covered", "adjective"],
  hermoso: ["beautiful", "adjective"], real: ["real / royal", "adjective"],
  noche: ["night", "noun"], dia: ["day", "noun"],
  vez: ["time / occasion", "noun"], cosa: ["thing", "noun"],
  gente: ["people", "noun"], vida: ["life", "noun"],
  mundo: ["world", "noun"], parte: ["part", "noun"],
  lugar: ["place", "noun"], momento: ["moment", "noun"],
  historia: ["story / history", "noun"], nombre: ["name", "noun"],
  casa: ["house / home", "noun"], luz: ["light", "noun"],
  sol: ["sun", "noun"], luna: ["moon", "noun"],
  cielo: ["sky / heaven", "noun"], tierra: ["earth / land", "noun"],
  fuego: ["fire", "noun"], aire: ["air", "noun"],
  fuerza: ["strength / force", "noun"], "sueño": ["sleep / dream", "noun"],
  silencio: ["silence", "noun"], mirada: ["look / gaze", "noun"],
  recuerdo: ["memory / souvenir", "noun"], paso: ["step / pass", "noun"],
  temporada: ["season", "noun"], orgullo: ["pride", "noun"],
  pasion: ["passion", "noun"], dicha: ["happiness / fortune", "noun"],
  encuentro: ["meeting / encounter", "noun"],
  promesa: ["promise", "noun"], emocion: ["emotion", "noun"],
  // Everyday caption vocabulary (IG posts): without these, real OCR
  // text still went definitionless on common words outside the deck.
  disfrutar: ["to enjoy", "verb"], avanzar: ["to advance / to move forward", "verb"],
  alcanzar: ["to reach / to achieve", "verb"], probar: ["to try / to taste", "verb"],
  amanecer: ["to dawn / to wake up at dawn", "verb"],
  cambiar: ["to change", "verb"], compartir: ["to share", "verb"],
  lograr: ["to achieve / to manage to", "verb"],
  conseguir: ["to get / to achieve", "verb"],
  intentar: ["to try / to attempt", "verb"],
  permitir: ["to allow / to permit", "verb"],
  agradecer: ["to thank / to be grateful for", "verb"],
  felicitar: ["to congratulate", "verb"], tenirse: ["to be dyed / tinged", "verb"],
  "teñir": ["to dye / to tinge", "verb"], sonar: ["to dream / to sound", "verb"],
  despertar: ["to wake up", "verb"], descansar: ["to rest", "verb"],
  caminar: ["to walk", "verb"], subir: ["to go up / to climb", "verb"],
  bajar: ["to go down / to descend", "verb"], llegar: ["to arrive", "verb"],
  salir: ["to leave / to go out", "verb"], entrar: ["to enter", "verb"],
  quedarse: ["to stay / to remain", "verb"], irse: ["to leave / to go away", "verb"],
  jornada: ["day / day's journey", "noun"], experiencia: ["experience", "noun"],
  grupo: ["group", "noun"], vista: ["view / sight", "noun"],
  cordillera: ["mountain range", "noun"], esfuerzo: ["effort", "noun"],
  duda: ["doubt", "noun"], onda: ["wave / vibe", "noun"],
  felicitacion: ["congratulation", "noun"], energia: ["energy", "noun"],
  semana: ["week", "noun"], "año": ["year", "noun"],
  amigo: ["friend", "noun"], amiga: ["friend (female)", "noun"],
  equipo: ["team / equipment", "noun"], salida: ["outing / departure / exit", "noun"],
  travesia: ["crossing / traverse", "noun"], aventura: ["adventure", "noun"],
  desafio: ["challenge", "noun"], logro: ["achievement", "noun"],
  meta: ["goal / finish line", "noun"],
  increible: ["incredible / amazing", "adjective"],
  grande: ["big / great", "adjective"], posible: ["possible", "adjective"],
  inolvidable: ["unforgettable", "adjective"],
  impresionante: ["impressive / stunning", "adjective"],
  bueno: ["good", "adjective"], mejor: ["better / best", "adjective"],
  nuevo: ["new", "adjective"], primero: ["first", "adjective"],
  ultimo: ["last / latest", "adjective"], mismo: ["same", "adjective"],
  propio: ["own", "adjective"], cierto: ["certain / true", "adjective"],
  claro: ["clear / light-colored", "adjective"],
  fuerte: ["strong", "adjective"], dificil: ["difficult", "adjective"],
  facil: ["easy", "adjective"], importante: ["important", "adjective"],
  especial: ["special", "adjective"], perfecto: ["perfect", "adjective"],
  maravilloso: ["wonderful / marvelous", "adjective"],
  espectacular: ["spectacular", "adjective"],
  finalmente: ["finally", "adverb"], completamente: ["completely", "adverb"],
  realmente: ["really / truly", "adverb"], simplemente: ["simply", "adverb"],
  seguramente: ["surely / probably", "adverb"],
  varios: ["several / various", "adjective"],
  cada: ["each / every", "adjective"], todo: ["all / everything", "adjective"],
  otro: ["other / another", "adjective"], mucho: ["much / a lot", "adjective"],
  poco: ["little / few", "adjective"], tanto: ["so much", "adjective"],
  cuanto: ["how much", "adjective"],
};
// Broad everyday lexicon beyond the flashcard deck. OCR text is not
// limited to deck vocabulary: captions and signs use ordinary verbs,
// nouns, adjectives, and adverbs that still owe the reader a
// definition. Keys are folded lemmas; inflected surfaces reach them
// through lemmaCandidates. Deck cards still win when both exist.
const COMMON_GROUPS = [
  ["verb", `
    haber=to have (auxiliary) / there to be; existir=to exist;
    parecer=to seem / to look like; resultar=to turn out / to result;
    volverse=to become; hacerse=to become / to make oneself;
    ponerse=to put on / to become; continuar=to continue;
    permanecer=to remain / to stay; ocurrir=to happen;
    suceder=to happen; sobrar=to be left over / to be more than enough;
    bastar=to be enough; importar=to matter / to import;
    interesar=to interest; gustar=to like / to please;
    encantar=to love / to delight; doler=to hurt / to ache;
    convenir=to be advisable / to suit; valer=to be worth;
    costar=to cost / to be hard; tardar=to take time / to be late;
    demorar=to delay / to take time; creer=to believe / to think;
    entender=to understand; comprender=to understand / to include;
    recordar=to remember / to remind; olvidar=to forget;
    imaginar=to imagine; suponer=to suppose / to assume;
    considerar=to consider; decidir=to decide; elegir=to choose;
    preferir=to prefer; dudar=to doubt; reconocer=to recognize / to admit;
    admitir=to admit / to allow; negar=to deny / to refuse;
    afirmar=to affirm / to state; asegurar=to assure / to secure;
    explicar=to explain; describir=to describe; contar=to count / to tell;
    narrar=to narrate; mencionar=to mention; anunciar=to announce;
    declarar=to declare; responder=to answer / to respond;
    contestar=to answer; preguntar=to ask; pedir=to ask for / to order;
    exigir=to demand / to require; requerir=to require;
    prometer=to promise; ofrecer=to offer; proponer=to propose;
    sugerir=to suggest; recomendar=to recommend; aconsejar=to advise;
    advertir=to warn / to notice; avisar=to notify / to warn;
    informar=to inform; presentar=to present / to introduce;
    saludar=to greet; despedir=to say goodbye / to dismiss;
    invitar=to invite; aceptar=to accept; rechazar=to reject;
    prohibir=to prohibit / to forbid; obligar=to force / to oblige;
    impedir=to prevent; evitar=to avoid; tratar=to try / to treat / to deal with;
    procurar=to try / to ensure; desear=to wish / to desire;
    deber=to owe / must / should; soler=to usually do;
    acostumbrar=to accustom / to usually do; observar=to observe;
    notar=to notice; escuchar=to listen; oir=to hear;
    oler=to smell; amar=to love; odiar=to hate; temer=to fear;
    preocupar=to worry; alegrar=to gladden / to cheer up;
    entristecer=to sadden; enojar=to anger; enfadar=to anger;
    molestar=to bother / to annoy; cansar=to tire; aburrir=to bore;
    sorprender=to surprise; impresionar=to impress;
    regresar=to return / to go back; caer=to fall; levantar=to lift / to raise;
    sentar=to seat / to sit; acostar=to put to bed / to lay down;
    dormir=to sleep; correr=to run; saltar=to jump; volar=to fly;
    conducir=to drive / to lead; atravesar=to cross / to go through;
    rodear=to surround / to go around; acercar=to bring closer;
    alejar=to move away; perseguir=to pursue / to chase;
    escapar=to escape; huir=to flee; retroceder=to go back / to retreat;
    detener=to stop / to detain; parar=to stop; mover=to move;
    girar=to turn / to rotate; doblar=to bend / to fold / to turn;
    partir=to leave / to split; trasladar=to move / to transfer;
    transportar=to transport; cargar=to load / to carry / to charge;
    descargar=to unload / to download; empujar=to push; tirar=to throw / to pull;
    arrastrar=to drag; recoger=to pick up / to collect;
    entregar=to deliver / to hand over; enviar=to send; mandar=to send / to order;
    recibir=to receive; obtener=to obtain; perder=to lose / to miss;
    guardar=to keep / to save / to store; esconder=to hide;
    mostrar=to show; enseñar=to teach / to show; señalar=to point out / to mark;
    apuntar=to point / to note down / to aim; producir=to produce;
    construir=to build; formar=to form / to train; preparar=to prepare;
    organizar=to organize; planear=to plan; planificar=to plan;
    realizar=to carry out / to make; desarrollar=to develop;
    mejorar=to improve; aumentar=to increase; disminuir=to decrease;
    reducir=to reduce; elevar=to raise / to elevate; romper=to break;
    arreglar=to fix / to arrange; reparar=to repair; limpiar=to clean;
    lavar=to wash; secar=to dry; mojar=to wet; calentar=to heat / to warm;
    enfriar=to cool; cocinar=to cook; desayunar=to have breakfast;
    almorzar=to have lunch; cenar=to have dinner; masticar=to chew;
    tragar=to swallow; respirar=to breathe; sudar=to sweat;
    temblar=to tremble / to shake; sangrar=to bleed; curar=to cure / to heal;
    sanar=to heal / to recover; enfermar=to get sick; morir=to die;
    nacer=to be born; crecer=to grow; sobrevivir=to survive;
    matar=to kill; herir=to wound / to hurt; lastimar=to hurt / to injure;
    golpear=to hit / to strike; pegar=to hit / to stick / to glue;
    patear=to kick; morder=to bite; picar=to sting / to chop / to itch;
    cortar=to cut; quemar=to burn; proteger=to protect; cuidar=to care for / to look after;
    defender=to defend; atacar=to attack; luchar=to fight / to struggle;
    pelear=to fight / to quarrel; competir=to compete; entrenar=to train;
    practicar=to practice; jugar=to play; estudiar=to study;
    aprender=to learn; dibujar=to draw; pintar=to paint; cantar=to sing;
    bailar=to dance; poseer=to own / to possess; pertenecer=to belong;
    adquirir=to acquire; comprar=to buy; vender=to sell; pagar=to pay;
    cobrar=to charge / to collect payment; gastar=to spend / to use up;
    ahorrar=to save (money); prestar=to lend; rentar=to rent;
    reservar=to reserve / to book; cancelar=to cancel; confirmar=to confirm;
    firmar=to sign; devolver=to return / to give back;
    intercambiar=to exchange; repartir=to distribute / to share out;
    distribuir=to distribute; reunir=to gather / to collect;
    juntar=to join / to gather; separar=to separate; unir=to unite / to join;
    conectar=to connect; desconectar=to disconnect; encender=to turn on / to light;
    apagar=to turn off / to extinguish; prender=to turn on / to catch;
    funcionar=to work / to function; fallar=to fail / to miss;
    usar=to use; utilizar=to use / to utilize; aprovechar=to take advantage of / to make use of;
    incluir=to include; contener=to contain; consistir=to consist;
    depender=to depend; corresponder=to correspond / to be due;
    representar=to represent; significar=to mean; indicar=to indicate;
    demostrar=to demonstrate / to show; comprobar=to check / to verify;
    verificar=to verify; revisar=to check / to review; examinar=to examine;
    analizar=to analyze; comparar=to compare; medir=to measure;
    calcular=to calculate; multiplicar=to multiply; dividir=to divide;
    agregar=to add; añadir=to add; quitar=to remove / to take away;
    retirar=to withdraw / to remove; colocar=to place / to put;
    situar=to situate / to place; ubicar=to locate / to place;
    instalar=to install; montar=to assemble / to ride / to set up;
    desmontar=to dismantle / to dismount; armar=to assemble / to arm;
    atar=to tie; amarrar=to tie / to moor; soltar=to release / to let go;
    fijar=to fix / to set; coser=to sew; tejer=to weave / to knit;
    bordar=to embroider; granizar=to hail; tronar=to thunder;
    relampaguear=to flash with lightning; anochecer=to get dark / to be at nightfall;
    oscurecer=to darken; aclarar=to clear up / to clarify;
    nublarse=to cloud over; despejarse=to clear (sky); fluir=to flow;
    arder=to burn / to blaze; humear=to smoke; perfumar=to perfume / to scent;
    apoyar=to support; acompañar=to accompany; visitar=to visit;
    casarse=to get married; divorciarse=to get divorced; criar=to raise / to breed;
    educar=to educate / to raise; alimentar=to feed / to nourish;
    vestir=to dress / to wear; desvestir=to undress; bañar=to bathe;
    peinar=to comb; afeitar=to shave; maquillar=to apply makeup;
    levantarse=to get up; sentarse=to sit down; acostarse=to go to bed;
    dormirse=to fall asleep; despertarse=to wake up; marcharse=to leave;
    dirigirse=to head toward / to address; acercarse=to approach;
    alejarse=to move away; detenerse=to stop; moverse=to move;
    preocuparse=to worry; relajarse=to relax; emocionarse=to get excited / to be moved;
    enamorarse=to fall in love; aburrirse=to get bored; enojarse=to get angry;
    enfadarse=to get angry; cansarse=to get tired; enfermarse=to get sick;
    curarse=to heal / to recover; lastimarse=to get hurt; herirse=to get wounded;
    romperse=to break; quemarse=to get burned; mojarse=to get wet;
    secarse=to dry off; calentarse=to warm up; enfriarse=to cool down;
    esconderse=to hide; escaparse=to escape; perderse=to get lost;
    encontrarse=to meet / to be located; reunirse=to meet / to gather;
    acostumbrarse=to get used to; adaptarse=to adapt; prepararse=to get ready;
    organizarse=to get organized; decidirse=to make up one's mind;
    atreverse=to dare; negarse=to refuse; encargarse=to take charge of;
    ocuparse=to take care of / to be busy with; dedicarse=to devote oneself to;
    esforzarse=to make an effort; concentrarse=to concentrate;
    fijarse=to notice / to pay attention; enterarse=to find out;
    acordarse=to remember; olvidarse=to forget; arrepentirse=to regret;
    quejarse=to complain; burlarse=to mock / to make fun of;
    reirse=to laugh; sonreir=to smile; llorar=to cry; gritar=to shout;
    suspirar=to sigh; bostezar=to yawn; caber=to fit;
    traducir=to translate; introducir=to introduce / to insert;
    obedecer=to obey; establecer=to establish; desaparecer=to disappear;
    aparecer=to appear; merecer=to deserve; favorecer=to favor;
    fortalecer=to strengthen; enriquecer=to enrich; comenzar=to begin;
    despertar=to wake up; acertar=to get right / to hit;
    gobernar=to govern; manifestar=to express / to demonstrate;
    atender=to attend to / to serve; encender=to turn on;
    resolver=to solve / to resolve; envolver=to wrap; disolver=to dissolve;
    aprobar=to approve / to pass; rogar=to beg / to plead; colgar=to hang;
    servir=to serve; repetir=to repeat; corregir=to correct;
    despedir=to say goodbye / to fire; reir=to laugh; freir=to fry;
    divertir=to amuse / to entertain; convertir=to convert / to turn into;
    mentir=to lie; arrepentir=to cause regret; sonar=to sound / to ring;
    sonarse=to blow one's nose; cerrar=to close; encerrar=to lock up / to enclose;
    gobernar=to govern; helar=to freeze; nevar=to snow;
    sembrar=to sow / to plant; regar=to water; cosechar=to harvest;
    plantar=to plant; podar=to prune; polinizar=to pollinate;
    crujir=to creak / to crunch; latir=to beat (heart); hervir=to boil;
    derritir=to melt; derretir=to melt; hundir=to sink;
    sostener=to hold / to support; mantener=to maintain / to keep;
    obtener=to obtain; contener=to contain; detener=to stop;
    intervenir=to intervene; prevenir=to prevent; convenir=to suit;
    provenir=to come from; sobrevenir=to happen unexpectedly;
    componer=to compose / to fix; proponer=to propose; suponer=to suppose;
    disponer=to arrange / to have available; exponer=to expose / to present;
    imponer=to impose; oponer=to oppose; posponer=to postpone;
    presuponer=to presuppose; reponer=to replace / to replenish;
    contraer=to contract / to catch; atraer=to attract; distraer=to distract;
    extraer=to extract; sustraer=to subtract / to steal;
    deshacer=to undo; rehacer=to redo; satisfacer=to satisfy;
    predecir=to predict; bendecir=to bless; maldecir=to curse;
    contradecir=to contradict; conducir=to drive; inducir=to induce;
    deducir=to deduce; seducir=to seduce; lucir=to shine / to look good;
    ejercer=to exercise / to practice; vencer=to defeat / to expire;
    convencer=to convince; torcer=to twist / to turn; cocer=to cook / to boil;
    escoger=to choose; recoger=to pick up; proteger=to protect;
    dirigir=to direct / to lead; exigir=to demand; fingir=to pretend;
    surgir=to arise / to emerge; corregir=to correct; elegir=to choose;
    distinguir=to distinguish; extinguir=to extinguish; perseguir=to pursue;
    conseguir=to get; proseguir=to continue; seguir=to follow;
    construir=to build; destruir=to destroy; incluir=to include;
    concluir=to conclude; excluir=to exclude; huir=to flee;
    fluir=to flow; influir=to influence; sustituir=to substitute;
    disminuir=to decrease; contribuir=to contribute; distribuir=to distribute;
    atribuir=to attribute; retribuir=to repay / to reward;
    oir=to hear; caer=to fall; traer=to bring; leer=to read;
    creer=to believe; poseer=to own; proveer=to provide;
    ver=to see; prever=to foresee; entrever=to glimpse;
    dar=to give; andar=to walk / to go; estar=to be (state/place);
    ir=to go; ser=to be (identity); saber=to know; caber=to fit;
    salir=to leave; valer=to be worth; tener=to have; venir=to come;
    decir=to say; hacer=to do / to make; poner=to put; querer=to want;
    poder=to be able to; jugar=to play; oler=to smell;
    adquirir=to acquire; inquirir=to inquire;
  `],
  ["noun", `
    persona=person; hombre=man; mujer=woman; niño=child / boy; niña=child / girl;
    familia=family; madre=mother; padre=father; hijo=son; hija=daughter;
    hermano=brother; hermana=sister; esposo=husband; esposa=wife;
    abuelo=grandfather; abuela=grandmother; nieto=grandson; nieta=granddaughter;
    tio=uncle; tia=aunt; primo=cousin (male); prima=cousin (female);
    sobrino=nephew; sobrina=niece; señor=man / Mr. / sir; señora=woman / Mrs. / ma'am;
    señorita=Miss / young woman; doctor=doctor; doctora=doctor (female);
    profesor=teacher / professor; profesora=teacher / professor (female);
    estudiante=student; alumno=student (male); alumna=student (female);
    maestro=teacher / master; maestra=teacher (female); director=director;
    directora=director (female); jefe=boss / chief; jefa=boss (female);
    trabajador=worker; trabajadora=worker (female); empleado=employee;
    empleada=employee (female); cliente=customer / client; visitante=visitor;
    turista=tourist; viajero=traveler; viajera=traveler (female);
    guia=guide; conductor=driver; conductora=driver (female);
    pasajero=passenger; pasajera=passenger (female); vecino=neighbor;
    vecina=neighbor (female); companero=companion / colleague;
    companera=companion / colleague (female); amigo=friend; amiga=friend (female);
    novio=boyfriend / groom; novia=girlfriend / bride; pareja=partner / couple;
    bebe=baby; adulto=adult; adulta=adult (female); joven=young person;
    anciano=elderly man; anciana=elderly woman; rey=king; reina=queen;
    presidente=president; presidenta=president (female); gobierno=government;
    pais=country; ciudad=city; pueblo=town / village / people;
    capital=capital; provincia=province; region=region; estado=state;
    zona=area / zone; barrio=neighborhood; calle=street; avenida=avenue;
    plaza=square / plaza; parque=park; mercado=market; tienda=shop / store;
    restaurante=restaurant; hotel=hotel; hostal=hostel / inn;
    escuela=school; colegio=school; universidad=university;
    hospital=hospital; farmacia=pharmacy; oficina=office; banco=bank / bench;
    correo=mail / post office; aeropuerto=airport; estacion=station / season;
    puerto=port / harbor; puente=bridge; camino=road / path / way;
    carretera=highway / road; sendero=trail / path; ruta=route;
    frontera=border / frontier; costa=coast; playa=beach; isla=island;
    rio=river; lago=lake; mar=sea; oceano=ocean; montaña=mountain;
    valle=valley; bosque=forest; desierto=desert; campo=countryside / field;
    tierra=land / earth; cielo=sky; sol=sun; luna=moon; estrella=star;
    nube=cloud; lluvia=rain; nieve=snow; viento=wind; tormenta=storm;
    clima=climate / weather; tiempo=time / weather; hora=hour / time;
    minuto=minute; segundo=second; momento=moment; rato=while / short time;
    dia=day; noche=night; mañana=morning / tomorrow; tarde=afternoon / evening;
    semana=week; mes=month; año=year; fecha=date; cumpleaños=birthday;
    primavera=spring; verano=summer; otoño=autumn / fall; invierno=winter;
    temporada=season; siglo=century; historia=history / story;
    pasado=past; presente=present; futuro=future; principio=beginning / principle;
    fin=end; final=end / final; comienzo=beginning; inicio=start / beginning;
    lugar=place; sitio=place / site; espacio=space; punto=point / spot;
    lado=side; parte=part; centro=center; esquina=corner; borde=edge;
    fondo=bottom / background; frente=front / forehead; espalda=back;
    arriba=top; abajo=bottom; interior=interior / inside; exterior=exterior / outside;
    casa=house / home; apartamento=apartment; departamento=apartment / department;
    habitacion=room; cuarto=room / quarter; cocina=kitchen; baño=bathroom;
    dormitorio=bedroom; sala=living room / hall; comedor=dining room;
    puerta=door; ventana=window; pared=wall; techo=roof / ceiling;
    piso=floor / apartment; suelo=floor / ground; escalera=stairs / ladder;
    mesa=table; silla=chair; cama=bed; sofa=sofa; escritorio=desk;
    lampara=lamp; espejo=mirror; llave=key; cerradura=lock;
    telefono=telephone / phone; computadora=computer; ordenador=computer;
    celular=cell phone; camara=camera; foto=photo; fotografia=photograph;
    libro=book; cuaderno=notebook; papel=paper; lapiz=pencil;
    boligrafo=pen; pluma=pen / feather; carta=letter; tarjeta=card;
    documento=document; pasaporte=passport; boleto=ticket; billete=ticket / bill;
    dinero=money; precio=price; costo=cost; cuenta=bill / account;
    dolar=dollar; peso=peso / weight; moneda=coin / currency;
    tarjeta=card; efectivo=cash; descuento=discount; oferta=offer / sale;
    compra=purchase / shopping; venta=sale; alquiler=rent / rental;
    trabajo=work / job; empleo=job / employment; negocio=business;
    empresa=company; industria=industry; agricultura=agriculture;
    comercio=trade / commerce; turismo=tourism; transporte=transport;
    viaje=trip / journey; vuelo=flight; autobus=bus; bus=bus;
    tren=train; coche=car; carro=car; auto=car; bicicleta=bicycle;
    moto=motorcycle; barco=boat / ship; avion=airplane; helicoptero=helicopter;
    equipaje=luggage; maleta=suitcase; mochila=backpack; bolsa=bag;
    caja=box; botella=bottle; vaso=glass; taza=cup; plato=plate / dish;
    cuchara=spoon; tenedor=fork; cuchillo=knife; olla=pot; sarten=frying pan;
    comida=food / meal; desayuno=breakfast; almuerzo=lunch; cena=dinner;
    pan=bread; arroz=rice; carne=meat; pollo=chicken; pescado=fish;
    fruta=fruit; verdura=vegetable; ensalada=salad; sopa=soup;
    queso=cheese; leche=milk; huevo=egg; cafe=coffee; te=tea;
    agua=water; jugo=juice; cerveza=beer; vino=wine; sal=salt;
    azucar=sugar; aceite=oil; mantequilla=butter; salsa=sauce;
    tomate=tomato; papa=potato; cebolla=onion; ajo=garlic;
    manzana=apple; platano=banana / plantain; naranja=orange;
    limon=lemon / lime; uva=grape; pera=pear; fresa=strawberry;
    ropa=clothes; camisa=shirt; camiseta=T-shirt; pantalon=pants;
    vestido=dress; falda=skirt; chaqueta=jacket; abrigo=coat;
    sombrero=hat; gorra=cap; guante=glove; bufanda=scarf;
    zapato=shoe; bota=boot; calcetin=sock; media=sock / stocking;
    lana=wool; algodon=cotton; cuero=leather; seda=silk;
    cuerpo=body; cabeza=head; cara=face; ojo=eye; oreja=ear;
    nariz=nose; boca=mouth; diente=tooth; lengua=tongue / language;
    cuello=neck; hombro=shoulder; brazo=arm; mano=hand; dedo=finger;
    pecho=chest; corazon=heart; estomago=stomach; pierna=leg;
    rodilla=knee; pie=foot; sangre=blood; piel=skin; hueso=bone;
    pelo=hair; cabello=hair; barba=beard; bigote=mustache;
    salud=health; enfermedad=illness; dolor=pain; fiebre=fever;
    tos=cough; hambre=hunger; sed=thirst; sueño=sleep / dream;
    cansancio=tiredness; energia=energy; fuerza=strength / force;
    vida=life; muerte=death; nacimiento=birth; amor=love; odio=hatred;
    miedo=fear; alegria=joy; tristeza=sadness; enojo=anger;
    felicidad=happiness; esperanza=hope; paciencia=patience;
    confianza=trust / confidence; seguridad=safety / security;
    peligro=danger; riesgo=risk; cuidado=care / caution;
    suerte=luck; exito=success; fracaso=failure; logro=achievement;
    meta=goal; objetivo=objective / goal; plan=plan; proyecto=project;
    idea=idea; pensamiento=thought; opinion=opinion; razon=reason / right;
    verdad=truth; mentira=lie; duda=doubt; pregunta=question;
    respuesta=answer; problema=problem; solucion=solution;
    decision=decision; eleccion=choice / election; cambio=change;
    diferencia=difference; relacion=relationship; contacto=contact;
    encuentro=meeting / encounter; reunion=meeting; fiesta=party;
    celebracion=celebration; evento=event; actividad=activity;
    deporte=sport; juego=game; equipo=team / equipment; partido=match / party;
    entrenamiento=training; ejercicio=exercise; competencia=competition;
    carrera=race / career; campeonato=championship; victoria=victory;
    derrota=defeat; premio=prize; medalla=medal; copa=cup / trophy;
    musica=music; cancion=song; pelicula=movie; teatro=theater;
    arte=art; cultura=culture; tradicion=tradition; tradicional=traditional; vacuno=beef; italiano=Italian; napolitana=Neapolitan; jugoso=juicy; maicena=cornstarch; costumbre=custom;
    idioma=language; palabra=word; frase=sentence / phrase;
    nombre=name; apellido=last name; direccion=address / direction;
    numero=number; cantidad=amount / quantity; total=total;
    mitad=half; parte=part; grupo=group; lista=list; orden=order;
    nivel=level; grado=degree / grade; tipo=type; clase=class / kind;
    forma=form / shape / way; manera=way / manner; modo=way / mode;
    caso=case; ejemplo=example; resultado=result; efecto=effect;
    causa=cause; motivo=reason / motive; proposito=purpose;
    condicion=condition; situacion=situation; estado=state / condition;
    calidad=quality; valor=value / courage; importancia=importance;
    necesidad=need; posibilidad=possibility; oportunidad=opportunity;
    experiencia=experience; conocimiento=knowledge; informacion=information;
    noticia=news; mensaje=message; llamada=call; correo=mail;
    carta=letter; nota=note; aviso=notice / warning; señal=sign / signal;
    marca=mark / brand; huella=footprint / trace; rastro=trace / trail;
    camino=path; huella=track; paso=step; huella=footprint;
    vista=view; paisaje=landscape; horizonte=horizon; amanecer=dawn;
    atardecer=sunset; anochecer=dusk / nightfall; luz=light;
    oscuridad=darkness; sombra=shadow / shade; color=color;
    sonido=sound; ruido=noise; silencio=silence; voz=voice;
    olor=smell; sabor=flavor / taste; textura=texture;
    temperatura=temperature; presion=pressure; altura=height / altitude;
    distancia=distance; velocidad=speed; peso=weight; tamaño=size;
    longitud=length; ancho=width; profundidad=depth; superficie=surface;
    volumen=volume; area=area; linea=line; circulo=circle;
    cuadrado=square; triangulo=triangle; angulo=angle;
    material=material; madera=wood; piedra=stone; metal=metal;
    hierro=iron; acero=steel; oro=gold; plata=silver; cobre=copper;
    plastico=plastic; vidrio=glass; cristal=crystal / glass;
    fuego=fire; humo=smoke; ceniza=ash; polvo=dust / powder;
    arena=sand; barro=mud; hielo=ice; vapor=steam / vapor;
    aire=air; oxigeno=oxygen; energia=energy; electricidad=electricity;
    bateria=battery; cable=cable / wire; motor=engine / motor;
    rueda=wheel; freno=brake; puerta=door; ventana=window;
    tienda=tent / shop; carpa=tent; refugio=refuge / shelter;
    campamento=camp; cumbre=summit; cima=summit / peak; pico=peak / beak;
    glaciar=glacier; grieta=crevasse / crack; pared=wall;
    arista=ridge / arete; filo=edge / ridge; ladera=slope;
    pendiente=slope; subida=ascent / climb; bajada=descent;
    descenso=descent; ascenso=ascent; travesia=crossing / traverse;
    expedicion=expedition; aventura=adventure; desafio=challenge;
    esfuerzo=effort; cansancio=tiredness; aclimatacion=acclimatization;
    altitud=altitude; altura=height; pronostico=forecast;
    clima=weather; tormenta=storm; rafaga=gust; trueno=thunder;
    relampago=lightning; granizo=hail; helada=frost; niebla=fog;
    roca=rock; piedra=stone; cueva=cave; cascada=waterfall;
    arroyo=stream; laguna=lagoon / small lake; manantial=spring;
    volcan=volcano; crater=crater; ceniza=ash; lava=lava;
    animal=animal; perro=dog; gato=cat; caballo=horse; vaca=cow;
    oveja=sheep; cabra=goat; cerdo=pig; gallina=hen; gallo=rooster;
    pato=duck; pajaro=bird; aguila=eagle; condor=condor;
    pez=fish; trucha=trout; zorro=fox; puma=puma; oso=bear;
    venado=deer; mono=monkey; serpiente=snake; rana=frog;
    araña=spider; abeja=bee; mariposa=butterfly; mosquito=mosquito;
    planta=plant; arbol=tree; flor=flower; hoja=leaf; rama=branch;
    raiz=root; semilla=seed; hierba=grass / herb; pasto=grass / pasture;
    bosque=forest; selva=jungle; jardin=garden; parque=park;
    ley=law; derecho=right / law; justicia=justice; libertad=freedom;
    paz=peace; guerra=war; ejercito=army; policia=police;
    carcel=jail / prison; crimen=crime; robo=robbery / theft;
    religion=religion; iglesia=church; dios=god; santo=saint / holy;
    espiritu=spirit; alma=soul; mente=mind; cerebro=brain;
    memoria=memory; recuerdo=memory / souvenir; sueño=dream;
    imaginacion=imagination; creatividad=creativity; talento=talent;
    habilidad=ability / skill; capacidad=capacity / ability;
    inteligencia=intelligence; sabiduria=wisdom; educacion=education;
    ciencia=science; tecnologia=technology; medicina=medicine;
    salud=health; nutricion=nutrition; alimentacion=food / nutrition;
    naturaleza=nature; medioambiente=environment; ambiente=environment / atmosphere;
    contaminacion=pollution; reciclaje=recycling; basura=trash;
    proteccion=protection; conservacion=conservation; reserva=reserve;
    patrimonio=heritage; monumento=monument; museo=museum;
    biblioteca=library; teatro=theater; cine=cinema; estadio=stadium;
    mercado=market; feria=fair; festival=festival; desfile=parade;
    procesion=procession; ceremonia=ceremony; ritual=ritual;
    perdon=forgiveness / pardon; disculpa=apology; gracias=thanks;
    favor=favor; ayuda=help; apoyo=support; consejo=advice;
    recomendacion=recommendation; sugerencia=suggestion;
    invitacion=invitation; bienvenida=welcome; despedida=farewell;
    saludo=greeting; abrazo=hug; beso=kiss; sonrisa=smile;
    risa=laughter; llanto=crying; grito=shout / scream;
    suspiro=sigh; bostezo=yawn; estornudo=sneeze; tos=cough;
    hipo=hiccup; ronquido=snore; latido=heartbeat; pulso=pulse;
    respiracion=breathing; aliento=breath; sudor=sweat; lagrima=tear;
    gota=drop; ola=wave; marea=tide; corriente=current;
    orilla=shore / bank; costa=coast; bahia=bay; golfo=gulf;
    estrecho=strait; canal=channel / canal; represa=dam;
    embalse=reservoir; tunel=tunnel; puente=bridge; carretera=road;
    autopista=highway; avenida=avenue; callejon=alley; acera=sidewalk;
    esquina=corner; cruce=crossing; semaforo=traffic light;
    estacionamiento=parking; garaje=garage; taller=workshop;
    fabrica=factory; granja=farm; corral=corral / pen;
    invernadero=greenhouse; cementerio=cemetery; carcel=jail;
    comisaria=police station; municipalidad=municipality / city hall;
    alcaldia=mayor's office / city hall; oficina=office;
    edificio=building; rascacielos=skyscraper; torre=tower;
    castillo=castle; palacio=palace; catedral=cathedral;
    iglesia=church; capilla=chapel; templo=temple; mezquita=mosque;
    sinagoga=synagogue; monasterio=monastery; convento=convent;
    ruina=ruin; fortaleza=fortress; muralla=wall / rampart;
    columna=column; arco=arch; cupula=dome; tejado=roof;
    balcon=balcony; patio=patio / courtyard; fachada=facade;
    escalera=stairs; ascensor=elevator; escalera=ladder;
    pasillo=hallway; entrada=entrance; salida=exit; recepcion=reception;
    alquiler=rent; hipoteca=mortgage; deuda=debt; prestamo=loan;
    interes=interest; impuesto=tax; salario=salary; sueldo=salary;
    ingreso=income; gasto=expense; ahorro=savings; inversion=investment;
    negocio=business; comercio=trade; industria=industry;
    agricultura=agriculture; ganaderia=livestock farming; pesca=fishing;
    mineria=mining; construccion=construction; transporte=transport;
    comunicacion=communication; periodismo=journalism; publicidad=advertising;
    mercadeo=marketing; ventas=sales; compras=purchases;
    servicio=service; producto=product; mercancia=merchandise;
    cliente=customer; proveedor=supplier; distribuidor=distributor;
    fabricante=manufacturer; comerciante=merchant; vendedor=seller;
    comprador=buyer; consumidor=consumer; usuario=user;
    contraseña=password; cuenta=account; registro=record / registration;
    archivo=file / archive; carpeta=folder; programa=program;
    aplicacion=application / app; sistema=system; red=network;
    internet=internet; sitio=site; pagina=page; enlace=link;
    pantalla=screen; teclado=keyboard; raton=mouse; impresora=printer;
    camara=camera; lente=lens; bateria=battery; cargador=charger;
    cable=cable; auricular=headphone / earbud; altavoz=speaker;
    microfono=microphone; grabacion=recording; video=video;
    audio=audio; imagen=image; sonido=sound; texto=text;
    mensaje=message; llamada=call; conversacion=conversation;
    entrevista=interview; reunion=meeting; conferencia=conference;
    presentacion=presentation; discurso=speech; debate=debate;
    discusion=discussion / argument; acuerdo=agreement;
    contrato=contract; firma=signature; sello=stamp / seal;
    certificado=certificate; licencia=license; permiso=permit / permission;
    pasaporte=passport; visa=visa; identificacion=identification;
    documento=document; formulario=form; solicitud=application / request;
    tramite=procedure / paperwork; requisito=requirement;
    condicion=condition; regla=rule; norma=rule / standard;
    ley=law; reglamento=regulation; politica=policy / politics;
    eleccion=election; voto=vote; candidato=candidate;
    partido=party / match; campaña=campaign; protesta=protest;
    huelga=strike; manifestacion=demonstration; marcha=march;
    frontera=border; aduana=customs; migracion=migration;
    refugiado=refugee; refugiada=refugee (female); extranjero=foreigner / abroad;
    extranjera=foreigner (female); ciudadano=citizen; ciudadana=citizen (female);
    poblacion=population; sociedad=society; comunidad=community;
    cultura=culture; tradicion=tradition; costumbre=custom;
    lengua=language / tongue; dialecto=dialect; acento=accent;
    pronunciacion=pronunciation; gramatica=grammar; vocabulario=vocabulary;
    diccionario=dictionary; traduccion=translation; interpretacion=interpretation;
    literatura=literature; poesia=poetry; novela=novel; cuento=story;
    ensayo=essay; articulo=article; periodico=newspaper; revista=magazine;
    noticia=news; reportaje=report; cronica=chronicle; biografia=biography;
    autobiografia=autobiography; memoria=memory / memoir; diario=diary / newspaper;
    agenda=agenda / planner; calendario=calendar; horario=schedule;
    itinerario=itinerary; programa=program; plan=plan; ruta=route;
    mapa=map; brujula=compass; coordenada=coordinate; direccion=direction;
    norte=north; sur=south; este=east; oeste=west;
    noreste=northeast; noroeste=northwest; sureste=southeast; suroeste=southwest;
    izquierda=left; derecha=right; centro=center; esquina=corner;
    distancia=distance; cercania=closeness; lejania=distance / remoteness;
    altura=height; profundidad=depth; anchura=width; longitud=length;
    tamaño=size; peso=weight; volumen=volume; superficie=surface;
    temperatura=temperature; humedad=humidity; presion=pressure;
    velocidad=speed; fuerza=force; energia=energy; potencia=power;
    resistencia=resistance / endurance; equilibrio=balance;
    estabilidad=stability; movimiento=movement; reposo=rest;
    accion=action; actividad=activity; ejercicio=exercise;
    esfuerzo=effort; trabajo=work; descanso=rest; sueño=sleep;
    vigilia=wakefulness / vigil; cansancio=tiredness; fatiga=fatigue;
    agotamiento=exhaustion; recuperacion=recovery; rehabilitacion=rehabilitation;
    lesion=injury; herida=wound; fractura=fracture; esguince=sprain;
    quemadura=burn; congelacion=frostbite / freezing; hipotermia=hypothermia;
    deshidratacion=dehydration; insolacion=sunstroke; mareo=dizziness;
    nausea=nausea; vomito=vomiting; diarrea=diarrhea; estrenimiento=constipation;
    alergia=allergy; infeccion=infection; inflamacion=inflammation;
    hinchazon=swelling; ampolla=blister; moreton=bruise; cicatriz=scar;
    vendaje=bandage; yeso=cast / plaster; ferula=splint; muleta=crutch;
    silla=chair; camilla=stretcher; ambulancia=ambulance; rescate=rescue;
    emergencia=emergency; urgencia=urgency; socorro=help / relief;
    auxilio=help / aid; asistencia=assistance / attendance;
    seguro=insurance / safety; cobertura=coverage; poliza=policy;
    reclamo=claim; indemnizacion=compensation; reembolso=refund;
    garantia=warranty / guarantee; mantenimiento=maintenance;
    reparacion=repair; repuesto=spare part; herramienta=tool;
    equipo=equipment / team; material=material; suministro=supply;
    provision=provision; alimento=food; bebida=drink; combustible=fuel;
    gasolina=gasoline; diesel=diesel; gas=gas; electricidad=electricity;
    agua=water; hielo=ice; nieve=snow; lluvia=rain; granizo=hail;
    viento=wind; tormenta=storm; trueno=thunder; relampago=lightning;
    niebla=fog; nube=cloud; cielo=sky; sol=sun; luna=moon;
    estrella=star; planeta=planet; universo=universe; tierra=earth;
    mundo=world; naturaleza=nature; ambiente=environment;
    paisaje=landscape; horizonte=horizon; amanecer=dawn; atardecer=sunset;
    anochecer=dusk; mediodia=midday / noon; medianoche=midnight;
    madrugada=early morning; mañana=morning; tarde=afternoon; noche=night;
    semana=week; fin=weekend / end; feriado=holiday; vacaciones=vacation;
    viaje=trip; excursion=excursion; paseo=walk / outing; caminata=hike / walk;
    senderismo=hiking; montañismo=mountaineering; escalada=climbing;
    alpinismo=mountaineering; excursionismo=hiking; campismo=camping;
    pesca=fishing; caza=hunting; natacion=swimming; ciclismo=cycling;
    atletismo=athletics; gimnasia=gymnastics; yoga=yoga; meditacion=meditation;
    respiracion=breathing; relajacion=relaxation; concentracion=concentration;
    atencion=attention; memoria=memory; aprendizaje=learning;
    enseñanza=teaching; educacion=education; formacion=training / formation;
    capacitacion=training; practica=practice; teoria=theory;
    investigacion=research; estudio=study; analisis=analysis;
    observacion=observation; experimento=experiment; prueba=test / proof;
    evidencia=evidence; conclusion=conclusion; hipotesis=hypothesis;
    descubrimiento=discovery; invencion=invention; innovacion=innovation;
    desarrollo=development; progreso=progress; avance=advance / progress;
    retroceso=setback / retreat; mejora=improvement; deterioro=deterioration;
    crecimiento=growth; disminucion=decrease; aumento=increase;
    reduccion=reduction; expansion=expansion; contraccion=contraction;
    cambio=change; transformacion=transformation; evolucion=evolution;
    revolucion=revolution; reforma=reform; crisis=crisis;
    conflicto=conflict; disputa=dispute; desacuerdo=disagreement;
    acuerdo=agreement; consenso=consensus; negociacion=negotiation;
    tratado=treaty; alianza=alliance; cooperacion=cooperation;
    competencia=competition; rivalidad=rivalry; enemistad=enmity;
    amistad=friendship; amor=love; carino=affection; respeto=respect;
    admiracion=admiration; orgullo=pride; verguenza=shame;
    culpa=guilt; arrepentimiento=regret; perdon=forgiveness;
    gratitud=gratitude; compasion=compassion; empatia=empathy;
    solidaridad=solidarity; generosidad=generosity; honestidad=honesty;
    sinceridad=sincerity; lealtad=loyalty; fidelidad=fidelity;
    paciencia=patience; perseverancia=perseverance; disciplina=discipline;
    responsabilidad=responsibility; compromiso=commitment;
    dedicacion=dedication; pasion=passion; entusiasmo=enthusiasm;
    motivacion=motivation; inspiracion=inspiration; creatividad=creativity;
    imaginacion=imagination; curiosidad=curiosity; interes=interest;
    aburrimiento=boredom; diversion=fun / entertainment;
    entretenimiento=entertainment; placer=pleasure; alegria=joy;
    felicidad=happiness; tristeza=sadness; melancolia=melancholy;
    nostalgia=nostalgia; soledad=loneliness / solitude; aislamiento=isolation;
    compania=company; presencia=presence; ausencia=absence;
    llegada=arrival; salida=departure / exit; regreso=return;
    vuelta=return / turn; ida=outward trip; viaje=trip;
    destino=destination / destiny; origen=origin; procedencia=origin;
    residencia=residence; domicilio=address / home; vivienda=housing / home;
    alojamiento=lodging; hospedaje=lodging; hostal=hostel;
    hotel=hotel; cabana=cabin; refugio=refuge; campamento=camp;
    tienda=tent / shop; carpa=tent; toldo=awning / tarp;
    saco=bag / sleeping bag; colchon=mattress; almohada=pillow;
    manta=blanket; frazada=blanket; sabana=sheet; toalla=towel;
    jabon=soap; champu=shampoo; cepillo=brush; peine=comb;
    espejo=mirror; tijeras=scissors; navaja=knife / razor;
    linterna=flashlight; vela=candle; fosforo=match; encendedor=lighter;
    fogata=campfire; lena=firewood; carbon=charcoal / coal;
    cocina=kitchen / stove; estufa=stove; horno=oven; refrigerador=refrigerator;
    lavadora=washing machine; secadora=dryer; plancha=iron;
    aspiradora=vacuum cleaner; escoba=broom; trapeador=mop;
    cubeta=bucket; balde=bucket; canasta=basket; caja=box;
    bolsa=bag; mochila=backpack; maleta=suitcase; equipaje=luggage;
    bolso=handbag / bag; cartera=wallet / purse; billetera=wallet;
    monedero=coin purse; llavero=keychain; llave=key; candado=padlock;
    cerradura=lock; cadena=chain; cuerda=rope; soga=rope;
    cable=cable; alambre=wire; clavo=nail; tornillo=screw;
    tuerca=nut; arandela=washer; martillo=hammer; destornillador=screwdriver;
    taladro=drill; sierra=saw; hacha=axe; pala=shovel;
    pico=pick / peak; azada=hoe; rastrillo=rake; carretilla=wheelbarrow;
    escalera=ladder; andamio=scaffold; grua=crane; tractor=tractor;
    camion=truck; camioneta=pickup truck / van; furgoneta=van;
    autobus=bus; microbus=minibus; combi=minibus / van;
    taxi=taxi; motocicleta=motorcycle; bicicleta=bicycle;
    triciclo=tricycle; patineta=skateboard; patines=skates;
    barco=boat; lancha=motorboat; velero=sailboat; canoa=canoe;
    kayak=kayak; balsa=raft; ferry=ferry; crucero=cruise ship;
    avion=airplane; helicoptero=helicopter; globo=balloon / globe;
    cohete=rocket; satelite=satellite; telescopio=telescope;
    microscopio=microscope; lupa=magnifying glass; binoculares=binoculars;
    camara=camera; lente=lens; tripode=tripod; flash=flash;
    fotografia=photograph; retrato=portrait; paisaje=landscape;
    pintura=painting; dibujo=drawing; escultura=sculpture;
    arquitectura=architecture; diseño=design; decoracion=decoration;
    mueble=furniture; sofa=sofa; sillon=armchair; mesa=table;
    escritorio=desk; estanteria=shelf / bookcase; armario=wardrobe;
    closet=closet; cajon=drawer; caja=box; cofre=chest;
    baul=trunk / chest; maleta=suitcase; mochila=backpack;
    reloj=clock / watch; calendario=calendar; agenda=planner;
    mapa=map; brujula=compass; termometro=thermometer;
    barometro=barometer; altimetro=altimeter; anemometro=anemometer;
    pluviometro=rain gauge; sismografo=seismograph;
    terremoto=earthquake; temblor=tremor / earthquake;
    erupcion=eruption; inundacion=flood; sequia=drought;
    incendio=fire; derrumbe=collapse / landslide; avalancha=avalanche;
    deslizamiento=landslide / slip; erosion=erosion; sedimentacion=sedimentation;
    glaciar=glacier; morrena=moraine; crevasa=crevasse; serac=serac;
    penitente=penitente (snow formation); cornisa=cornice;
    arista=ridge; cresta=crest / ridge; filo=edge; pared=wall;
    placa=slab / plaque; bloque=block; roca=rock; piedra=stone;
    grava=gravel; arena=sand; arcilla=clay; lodo=mud;
    polvo=dust; ceniza=ash; humo=smoke; vapor=steam;
    niebla=fog; neblina=mist; rocio=dew; escarcha=frost;
    helada=frost; granizo=hail; aguanieve=sleet; lluvia=rain;
    chubasco=shower; aguacero=downpour; tormenta=storm;
    trueno=thunder; relampago=lightning; rayo=lightning bolt / ray;
    arcoiris=rainbow; aurora=aurora / dawn; crepusculo=twilight;
    amanecer=dawn; atardecer=sunset; anochecer=dusk;
    mediodia=noon; medianoche=midnight; madrugada=early morning;
  `],
  ["adjective", `
    buen=good (before masculine noun); gran=great / big (before noun);
    mal=bad (before masculine noun); primer=first (before masculine noun);
    tercer=third (before masculine noun); algun=some / any (before masculine noun);
    ningun=no / not any (before masculine noun); cualquier=any;
    grande=big / great; pequeño=small; enorme=enormous; inmenso=immense;
    gigante=giant; diminuto=tiny; ancho=wide; estrecho=narrow;
    largo=long; corto=short; alto=tall / high; bajo=low / short;
    profundo=deep; superficial=superficial / shallow; grueso=thick;
    delgado=thin / slim; fino=fine / thin; gordo=fat / thick;
    flaco=skinny; fuerte=strong; debil=weak; duro=hard; blando=soft;
    suave=smooth / soft; aspero=rough; liso=smooth / flat;
    rugoso=rough / wrinkled; brillante=bright / shiny; oscuro=dark;
    claro=clear / light; luminoso=bright / luminous; opaco=opaque / dull;
    transparente=transparent; visible=visible; invisible=invisible;
    bonito=pretty; hermoso=beautiful; bello=beautiful; lindo=pretty / cute;
    feo=ugly; atractivo=attractive; elegante=elegant; simple=simple;
    complejo=complex; complicado=complicated; facil=easy; dificil=difficult;
    posible=possible; imposible=impossible; probable=probable;
    cierto=certain / true; seguro=safe / sure; inseguro=unsafe / unsure;
    peligroso=dangerous; arriesgado=risky; tranquilo=calm / quiet;
    pacifico=peaceful; ruidoso=noisy; silencioso=silent / quiet;
    rapido=fast; lento=slow; urgente=urgent; inmediato=immediate;
    temprano=early; tardio=late; puntual=punctual; frecuente=frequent;
    raro=rare / strange; extraño=strange; normal=normal; comun=common;
    especial=special; particular=particular; general=general;
    especifico=specific; exacto=exact; preciso=precise; correcto=correct;
    incorrecto=incorrect; verdadero=true; falso=false; real=real;
    imaginario=imaginary; natural=natural; artificial=artificial;
    humano=human; animal=animal; vegetal=vegetable / plant;
    mineral=mineral; organico=organic; quimico=chemical;
    fisico=physical; mental=mental; emocional=emotional;
    social=social; cultural=cultural; politico=political;
    economico=economic; historico=historical; geografico=geographical;
    cientifico=scientific; tecnico=technical; tecnologico=technological;
    medico=medical; legal=legal; oficial=official; publico=public;
    privado=private; personal=personal; familiar=familiar / family;
    domestico=domestic; extranjero=foreign; nacional=national;
    internacional=international; local=local; regional=regional;
    mundial=worldwide / world; global=global; urbano=urban;
    rural=rural; andino=Andean; amazonico=Amazonian; costero=coastal;
    volcanico=volcanic; montañoso=mountainous; desertico=desert;
    tropical=tropical; templado=temperate / mild; frio=cold;
    caliente=hot; calido=warm; fresco=cool / fresh; helado=frozen / icy;
    congelado=frozen; humedo=humid / damp; seco=dry; mojado=wet;
    empapado=soaked; soleado=sunny; nublado=cloudy; lluvioso=rainy;
    nevado=snowy; ventoso=windy; tormentoso=stormy; despejado=clear;
    cubierto=covered / overcast; abierto=open; cerrado=closed;
    libre=free; ocupado=busy / occupied; vacio=empty; lleno=full;
    completo=complete; incompleto=incomplete; entero=whole / entire;
    parcial=partial; total=total; absoluto=absolute; relativo=relative;
    nuevo=new; viejo=old; antiguo=ancient / old; moderno=modern;
    joven=young; mayor=older / greater / main; menor=younger / smaller / minor;
    mejor=better / best; peor=worse / worst; superior=superior / upper;
    inferior=inferior / lower; principal=main; secundario=secondary;
    primario=primary; ultimo=last; proximo=next; anterior=previous;
    siguiente=following / next; pasado=past / last; presente=present;
    futuro=future; actual=current; reciente=recent; temprano=early;
    tardio=late; diario=daily; semanal=weekly; mensual=monthly;
    anual=annual; permanente=permanent; temporal=temporary;
    eterno=eternal; infinito=infinite; finito=finite; limitado=limited;
    ilimitado=unlimited; suficiente=enough / sufficient;
    insuficiente=insufficient; necesario=necessary; innecesario=unnecessary;
    obligatorio=mandatory; opcional=optional; voluntario=voluntary;
    importante=important; esencial=essential; fundamental=fundamental;
    basico=basic; avanzado=advanced; elemental=elementary;
    serio=serious; formal=formal; informal=informal; casual=casual;
    elegante=elegant; sencillo=simple / plain; humilde=humble;
    orgulloso=proud; arrogante=arrogant; amable=kind; grosero=rude;
    educado=polite / educated; maleducado=rude / ill-mannered;
    simpatico=nice / likable; antipatico=unpleasant; divertido=fun;
    aburrido=boring / bored; interesante=interesting; emocionante=exciting;
    impresionante=impressive; increible=incredible; asombroso=amazing;
    maravilloso=wonderful; espectacular=spectacular; fantastico=fantastic;
    excelente=excellent; perfecto=perfect; ideal=ideal; magnifico=magnificent;
    esplendido=splendid; fenomenal=phenomenal; extraordinario=extraordinary;
    ordinario=ordinary; vulgar=vulgar / common; corriente=ordinary / current;
    popular=popular; famoso=famous; conocido=known; desconocido=unknown;
    anonimo=anonymous; celebre=famous; ilustre=illustrious;
    feliz=happy; triste=sad; contento=happy / content; alegre=cheerful;
    deprimido=depressed; ansioso=anxious; nervioso=nervous;
    preocupado=worried; relajado=relaxed; tranquilo=calm;
    enojado=angry; enfadado=angry; furioso=furious; molesto=annoyed;
    cansado=tired; agotado=exhausted; dormido=asleep; despierto=awake;
    hambriento=hungry; sediento=thirsty; enfermo=sick; sano=healthy;
    herido=wounded; lesionado=injured; roto=broken; fracturado=fractured;
    hinchado=swollen; mareado=dizzy / nauseated; debil=weak;
    fuerte=strong; resistente=resistant / tough; flexible=flexible;
    rigido=rigid; elastico=elastic; fragil=fragile; solido=solid;
    liquido=liquid; gaseoso=gaseous; denso=dense; ligero=light;
    pesado=heavy; liviano=lightweight; portatil=portable;
    impermeable=waterproof; resistente=resistant; termico=thermal;
    electrico=electric; electronico=electronic; digital=digital;
    automatico=automatic; manual=manual; mecanico=mechanical;
    hidraulico=hydraulic; neumatico=pneumatic / tire;
    solar=solar; lunar=lunar; terrestre=terrestrial / land;
    acuatico=aquatic; marino=marine; fluvial=river; lacustre=lake;
    glacial=glacial; nival=snow; alpino=alpine; andino=Andean;
    patagonico=Patagonian; amazonico=Amazonian; tropical=tropical;
    subtropical=subtropical; arido=arid; humedo=humid; seco=dry;
    fertil=fertile; esteril=sterile; silvestre=wild; salvaje=wild;
    domestico=domestic; manso=tame; feroz=ferocious; venenoso=poisonous;
    toxico=toxic; medicinal=medicinal; comestible=edible;
    potable=drinkable; dulce=sweet; salado=salty; amargo=bitter;
    acido=acidic / sour; picante=spicy; sabroso=tasty; delicioso=delicious;
    rico=rich / tasty; pobre=poor; caro=expensive; barato=cheap;
    gratuito=free; economico=economical / economic; costoso=costly;
    valioso=valuable; precioso=precious / beautiful; inutil=useless;
    util=useful; practico=practical; conveniente=convenient;
    incomodo=uncomfortable; comodo=comfortable; confortable=comfortable;
    acogedor=cozy / welcoming; amplio=spacious / wide; reducido=small / reduced;
    espacioso=spacious; estrecho=narrow; apretado=tight / cramped;
    suelto=loose; flojo=loose / lazy; ajustado=tight / adjusted;
    fijo=fixed; movil=mobile; estable=stable; inestable=unstable;
    seguro=safe; inseguro=unsafe; protegido=protected; expuesto=exposed;
    cubierto=covered; descubierto=uncovered / discovered;
    escondido=hidden; visible=visible; oculto=hidden;
    secreto=secret; publico=public; privado=private; intimo=intimate;
    personal=personal; colectivo=collective; individual=individual;
    comun=common; propio=own; ajeno=someone else's / foreign;
    mismo=same; diferente=different; distinto=distinct / different;
    igual=equal / same; similar=similar; parecido=similar;
    opuesto=opposite; contrario=contrary / opposite; inverso=inverse;
    directo=direct; indirecto=indirect; recto=straight; curvo=curved;
    redondo=round; cuadrado=square; triangular=triangular;
    ovalado=oval; plano=flat; inclinado=inclined / sloped;
    empinado=steep; vertical=vertical; horizontal=horizontal;
    diagonal=diagonal; paralelo=parallel; perpendicular=perpendicular;
    central=central; lateral=lateral / side; frontal=frontal;
    trasero=rear; delantero=front; superior=upper; inferior=lower;
    interno=internal; externo=external; interior=inner; exterior=outer;
    profundo=deep; superficial=shallow; alto=high; bajo=low;
    elevado=elevated; hundido=sunken; sumergido=submerged;
    flotante=floating; aereo=aerial / air; subterraneo=underground;
    peatonal=pedestrian; vehicular=vehicular; ferroviario=railway;
    maritimo=maritime; fluvial=river; lacustre=lake;
    climatico=climatic; atmosferico=atmospheric; meteorologico=meteorological;
    geologico=geological; geografico=geographical; topografico=topographic;
    hidrografico=hydrographic; oceanografico=oceanographic;
    biologico=biological; ecologico=ecological; ambiental=environmental;
    natural=natural; artificial=artificial; sintetico=synthetic;
    organico=organic; inorganico=inorganic; quimico=chemical;
    fisico=physical; mecanico=mechanical; electrico=electric;
    magnetico=magnetic; optico=optical; acustico=acoustic;
    termico=thermal; nuclear=nuclear; atomico=atomic;
    molecular=molecular; celular=cellular; genetico=genetic;
    medico=medical; clinico=clinical; quirurgico=surgical;
    terapeutico=therapeutic; preventivo=preventive; curativo=curative;
    cronico=chronic; agudo=acute; grave=serious / severe;
    leve=mild / slight; severo=severe; mortal=mortal / deadly;
    letal=lethal; contagioso=contagious; infeccioso=infectious;
    alergico=allergic; inmune=immune; vulnerable=vulnerable;
    sensible=sensitive; resistente=resistant; tolerante=tolerant;
    paciente=patient; impaciente=impatient; ansioso=anxious;
    depresivo=depressive; maniaco=manic; psicotico=psychotic;
    neurotico=neurotic; traumatico=traumatic; estresante=stressful;
    relajante=relaxing; estimulante=stimulating; sedante=sedative;
    analgesico=analgesic; antibiotico=antibiotic; antiviral=antiviral;
    antiinflamatorio=anti-inflammatory; diuretico=diuretic;
    laxante=laxative; expectorante=expectorant; descongestionante=decongestant;
    antipiretico=antipyretic; anticonceptivo=contraceptive;
    nutricional=nutritional; dietetico=dietary; calorico=caloric;
    proteico=protein; vitaminico=vitamin; mineral=mineral;
    hidratante=hydrating / moisturizing; deshidratado=dehydrated;
    hambriento=hungry; sediento=thirsty; saciado=satiated;
    lleno=full; vacio=empty; hinchado=swollen / bloated;
    mareado=dizzy; nauseabundo=nauseating; vomitivo=emetic;
    diarreico=diarrheal; estrenido=constipated; flatulento=flatulent;
    sudoroso=sweaty; tembloroso=trembling; palido=pale;
    sonrojado=flushed / blushing; moreno=dark-haired / tanned;
    rubio=blond; pelirrojo=red-haired; calvo=bald; canoso=gray-haired;
    barbudo=bearded; bigotudo=mustached; pecoso=freckled;
    arrugado=wrinkled; liso=smooth; aspero=rough; suave=soft;
    terso=smooth; rugoso=rough; escamoso=scaly; peludo=hairy;
    calvo=bald; lampino=hairless; velludo=hairy; lanudo=woolly;
    sedoso=silky; aterciopelado=velvety; esponjoso=spongy / fluffy;
    mullido=soft / fluffy; acolchado=padded / quilted;
    impermeable=waterproof; transpirable=breathable; termico=thermal;
    aislante=insulating; reflectante=reflective; fluorescente=fluorescent;
    fosforescente=phosphorescent; luminoso=luminous; brillante=bright;
    opaco=opaque; transparente=transparent; translucido=translucent;
    cristalino=crystalline / clear; turbio=cloudy / murky;
    limpio=clean; sucio=dirty; pulcro=neat / clean; aseado=tidy / clean;
    ordenado=orderly / tidy; desordenado=messy / disorderly;
    organizado=organized; desorganizado=disorganized;
    sistematico=systematic; metodico=methodical; riguroso=rigorous;
    estricto=strict; flexible=flexible; tolerante=tolerant;
    comprensivo=understanding; compasivo=compassionate;
    generoso=generous; egoista=selfish; altruista=altruistic;
    solidario=supportive / in solidarity; cooperativo=cooperative;
    competitivo=competitive; ambicioso=ambitious; perseverante=persevering;
    paciente=patient; constante=constant; inconstante=inconstant;
    responsable=responsible; irresponsable=irresponsible;
    puntual=punctual; impuntual=unpunctual; cumplidor=reliable;
    confiable=reliable / trustworthy; honesto=honest; deshonesto=dishonest;
    sincero=sincere; insincero=insincere; leal=loyal; desleal=disloyal;
    fiel=faithful; infiel=unfaithful; valiente=brave; cobarde=cowardly;
    audaz=bold; timido=shy; extrovertido=extroverted; introvertido=introverted;
    sociable=sociable; solitario=solitary; independiente=independent;
    dependiente=dependent; autonomo=autonomous; libre=free;
    cautivo=captive; prisionero=prisoner; esclavo=slave;
    oprimido=oppressed; liberado=liberated; emancipado=emancipated;
  `],
  ["adverb", `
    rapidamente=quickly; lentamente=slowly; despacio=slowly;
    deprisa=quickly; pronto=soon; temprano=early; tarde=late;
    siempre=always; nunca=never; jamas=never; a menudo=often;
    frecuentemente=frequently; raramente=rarely; ocasionalmente=occasionally;
    generalmente=generally; normalmente=normally; habitualmente=usually;
    usualmente=usually; actualmente=currently; recientemente=recently;
    antiguamente=formerly; anteriormente=previously; posteriormente=later;
    finalmente=finally; inicialmente=initially; primeramente=firstly;
    segundamente=secondly; ultimamente=lately; proximamente=soon;
    inmediatamente=immediately; instantaneamente=instantly;
    gradualmente=gradually; progresivamente=progressively;
    repentinamente=suddenly; subitamente=suddenly; bruscamente=abruptly;
    suavemente=gently / softly; cuidadosamente=carefully;
    atentamente=attentively; silenciosamente=silently;
    tranquilamente=calmly; pacientemente=patiently;
    felizmente=happily; tristemente=sadly; alegremente=cheerfully;
    seriamente=seriously; formalmente=formally; informalmente=informally;
    oficialmente=officially; legalmente=legally; ilegalmente=illegally;
    publicamente=publicly; privadamente=privately;
    personalmente=personally; colectivamente=collectively;
    individualmente=individually; conjuntamente=jointly;
    separadamente=separately; independientemente=independently;
    directamente=directly; indirectamente=indirectly;
    exactamente=exactly; precisamente=precisely; aproximadamente=approximately;
    probablemente=probably; posiblemente=possibly; seguramente=surely;
    ciertamente=certainly; definitivamente=definitely;
    absolutamente=absolutely; completamente=completely;
    totalmente=totally; parcialmente=partially; relativamente=relatively;
    especialmente=especially; particularmente=particularly;
    principalmente=mainly; especialmente=especially;
    basicamente=basically; esencialmente=essentially;
    fundamentalmente=fundamentally; realmente=really;
    verdaderamente=truly; simplemente=simply; solamente=only;
    unicamente=only / solely; exclusivamente=exclusively;
    incluso=even; inclusive=including; ademas=besides;
    asimismo=likewise / also; igualmente=equally / likewise;
    tambien=also; tampoco=neither; siquiera=at least;
    apenas=barely; casi=almost; practicamente=practically;
    virtualmente=virtually; literalmente=literally;
    figurativamente=figuratively; metaforicamente=metaphorically;
    ironicamente=ironically; sarcasticamente=sarcastically;
    afortunadamente=fortunately; desafortunadamente=unfortunately;
    lamentablemente=regrettably; felizmente=happily;
    curiosamente=curiously; extramente=strangely;
    sorprendentemente=surprisingly; increiblemente=incredibly;
    asombrosamente=amazingly; maravillosamente=wonderfully;
    perfectamente=perfectly; excelentemente=excellently;
    magnificamente=magnificently; esplendidamente=splendidly;
    fenomenalmente=phenomenally; extraordinariamente=extraordinarily;
    ordinariamente=ordinarily; vulgarmente=vulgarly;
    popularmente=popularly; famosamente=famously;
    conocida=known; desconocida=unknown;
  `],
];
for (const [kind, entries] of COMMON_GROUPS) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const lemma = pair.slice(0, i).trim();
    const definition = pair.slice(i + 1).trim();
    if (lemma && definition && !COMMON_DEFINITIONS[lemma])
      COMMON_DEFINITIONS[lemma] = [definition, kind];
  }
}

// Supplemental everyday / outdoor / place lexicon.
for (const [kind, entries] of [
  ["verb", `
    afectar=to affect; aguantar=to endure / to hold on; alumbrar=to light up;
    arruinar=to ruin; brillar=to shine; colmar=to fill / to fulfill;
    dominar=to dominate / to master; equipar=to equip; exagerar=to exaggerate;
    extender=to extend / to spread; honrar=to honor; procesar=to process;
    reflejar=to reflect; rescatar=to rescue; resistir=to resist / to withstand;
    retroceder=to retreat / to go back; sembrar=to sow; separar=to separate;
    soltar=to release; tardar=to take time; temblar=to tremble;
    tocar=to touch / to play (instrument); vender=to sell;
    fregar=to scrub / to bother; pinchar=to puncture / to prick;
    tapar=to cover / to plug; transitar=to travel / to pass through;
    variar=to vary; entretener=to entertain; imprimir=to print;
    inscribir=to register / to enroll; prescribir=to prescribe;
    absolver=to absolve / to acquit; descubrir=to discover;
    satisfacer=to satisfy; componer=to compose / to fix;
    prever=to foresee; freir=to fry; sonreir=to smile; reir=to laugh;
    mantener=to maintain / to keep; detener=to stop / to detain;
    obtener=to obtain; contener=to contain; prevenir=to prevent;
    convenir=to suit / to agree; intervenir=to intervene;
    sostener=to hold / to support; joder=to screw up / to bother;
    guiar=to guide; escalar=to climb; ascender=to ascend;
    descender=to descend; aclimatar=to acclimatize;
    aclimatarse=to acclimatize; hidratar=to hydrate;
    hidratarse=to hydrate oneself; deshidratarse=to become dehydrated;
    congelarse=to freeze; derretirse=to melt; evaporarse=to evaporate;
    condensarse=to condense; precipitar=to precipitate / to rush;
    nevar=to snow; llover=to rain; granizar=to hail;
    tronar=to thunder; relampaguear=to flash with lightning;
    amanecer=to dawn; anochecer=to get dark; oscurecer=to darken;
    aclarar=to clear up; nublarse=to cloud over; despejarse=to clear;
    soplar=to blow; ventear=to be windy; helar=to freeze;
    escarchar=to frost; rociar=to spray / to sprinkle;
    salpicar=to splash; inundar=to flood; erosionar=to erode;
    sedimentar=to sediment; cristalizar=to crystallize;
    fosilizar=to fossilize; petrificar=to petrify;
  `],
  ["noun", `
    alcohol=alcohol; ancla=anchor; anteojo=eyeglass / telescope;
    azulejo=tile; bola=ball; cangrejo=crab; chancho=pig / pork;
    chimichurri=chimichurri sauce; ciervo=deer; crampon=crampon;
    cuadra=city block; estepa=steppe; fundador=founder;
    honra=honor; jaguar=jaguar; limpieza=cleaning / cleanliness;
    macana=blunder / nonsense; medula=marrow / medulla;
    obra=work / construction; pelota=ball; perno=bolt;
    pescador=fisherman; poste=post / pole; quinua=quinoa;
    repisa=shelf / ledge; resina=resin; riego=irrigation / watering;
    señal=sign / signal; tapa=lid / cover; teja=roof tile;
    terreno=land / terrain; traccion=traction; transito=traffic / transit;
    zonda=zonda wind (Argentina); clave=key / code; loco=madman;
    medio=middle / half / means; fin=end; obra=work;
    anteojos=glasses; gafas=glasses; lentes=glasses / lenses;
    sol= sun; luna=moon; estrella=star; planeta=planet;
    ecuador=Ecuador (country); quito=Quito (capital of Ecuador);
    cuenca=Cuenca (city in Ecuador); guayaquil=Guayaquil (city in Ecuador);
    baños=Baños (town in Ecuador); riobamba=Riobamba (city in Ecuador);
    otavalo=Otavalo (town in Ecuador); machachi=Machachi (town in Ecuador);
    papallacta=Papallacta (town in Ecuador); cumbaya=Cumbayá (town in Ecuador);
    cayambe=Cayambe (volcano in Ecuador); cotopaxi=Cotopaxi (volcano in Ecuador);
    chimborazo=Chimborazo (volcano in Ecuador); antisana=Antisana (volcano in Ecuador);
    iliniza=Iliniza (volcano in Ecuador); rumiñahui=Rumiñahui (volcano in Ecuador);
    corazon=Corazón (volcano in Ecuador) / heart;
    pichincha=Pichincha (volcano/province in Ecuador);
    mendoza=Mendoza (city/province in Argentina);
    santiago=Santiago (capital of Chile);
    aconcagua=Aconcagua (highest peak in the Americas);
    patagonia=Patagonia (region in Argentina/Chile);
    andes=Andes (mountain range); peru=Peru (country);
    lima=Lima (capital of Peru); cusco=Cusco (city in Peru);
    cuzco=Cusco (city in Peru); huaraz=Huaraz (city in Peru);
    arequipa=Arequipa (city in Peru); puno=Puno (city in Peru);
    chile=Chile (country); argentina=Argentina (country);
    bolivia=Bolivia (country); colombia=Colombia (country);
    venezuela=Venezuela (country); brasil=Brazil (country);
    uruguay=Uruguay (country); paraguay=Paraguay (country);
    mexico=Mexico (country); españa=Spain (country);
    madrid=Madrid (capital of Spain); barcelona=Barcelona (city in Spain);
    america=America; europa=Europe; asia=Asia; africa=Africa;
    oceania=Oceania; antartida=Antarctica; atlantico=Atlantic;
    pacifico=Pacific; caribe=Caribbean; amazonas=Amazon;
    galapagos=Galápagos Islands; atacama=Atacama Desert;
    alpes=Alps; himalaya=Himalayas; everest=Mount Everest;
    denali=Denali; kilimanjaro=Kilimanjaro; elbrus=Mount Elbrus;
    vinson=Mount Vinson; kosciuszko=Mount Kosciuszko;
    chalten=El Chaltén (town in Patagonia); bariloche=Bariloche (city in Argentina);
    ushuaia=Ushuaia (city in Argentina); calafate=El Calafate (town in Argentina);
    salta=Salta (city in Argentina); cordoba=Córdoba (city in Argentina/Spain);
    rosario=Rosario (city in Argentina); valparaiso=Valparaíso (city in Chile);
    concepcion=Concepción (city in Chile); antofagasta=Antofagasta (city in Chile);
    iquique=Iquique (city in Chile); arica=Arica (city in Chile);
    tacna=Tacna (city in Peru); juliaca=Juliaca (city in Peru);
    ayacucho=Ayacucho (city in Peru); huancayo=Huancayo (city in Peru);
    trujillo=Trujillo (city in Peru); chiclayo=Chiclayo (city in Peru);
    piura=Piura (city in Peru); iquitos=Iquitos (city in Peru);
    tarapoto=Tarapoto (city in Peru); cajamarca=Cajamarca (city in Peru);
    chachapoyas=Chachapoyas (city in Peru); moyobamba=Moyobamba (city in Peru);
    pucallpa=Pucallpa (city in Peru);
  `],
  ["adjective", `
    loco=crazy / mad; clave=key / crucial; postal=postal;
    cardinal=cardinal; español=Spanish; española=Spanish (female);
    quiteño=from Quito; quiteña=from Quito (female);
    mapuche=Mapuche; favorito=favorite; mixto=mixed;
    puro=pure; unico=only / unique; tipico=typical;
    tierno=tender; termal=thermal; sagrado=sacred;
    vivo=alive / lively; revuelto=scrambled / messy;
    pinchado=punctured / flat; empedrado=cobbled / paved with stones;
    equipado=equipped; variado=varied; tapado=covered;
    fundado=founded; honrado=honest / honored; jaguar=jaguar;
    andino=Andean; amazonico=Amazonian; patagonico=Patagonian;
    ecuatoriano=Ecuadorian; ecuatoriana=Ecuadorian (female);
    peruano=Peruvian; peruana=Peruvian (female);
    chileno=Chilean; chilena=Chilean (female);
    argentino=Argentine; argentina=Argentine (female);
    boliviano=Bolivian; boliviana=Bolivian (female);
    colombiano=Colombian; colombiana=Colombian (female);
    venezolano=Venezuelan; venezolana=Venezuelan (female);
    mexicano=Mexican; mexicana=Mexican (female);
    español=Spanish; española=Spanish (female);
  `],
]) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const lemma = pair.slice(0, i).trim();
    const definition = pair.slice(i + 1).trim();
    if (lemma && definition && !COMMON_DEFINITIONS[lemma])
      COMMON_DEFINITIONS[lemma] = [definition, kind];
  }
}


// Grammar-paradigm and remaining everyday lemmas.
for (const [kind, entries] of [
  ["verb", `
    hablar=to speak; comer=to eat; vivir=to live; marcar=to mark / to dial;
    orientar=to orient / to guide; relajar=to relax; estirar=to stretch;
    equivocar=to mistake; equivocarse=to be mistaken; meter=to put in / to insert;
    dominar=to dominate; alumbrar=to light up; brillar=to shine;
  `],
  ["noun", `cimarra=skipping class (Chile); tinto=red wine / black coffee;`],
  ["adjective", `tinto=red (wine) / dark;`],
]) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const lemma = pair.slice(0, i).trim();
    const definition = pair.slice(i + 1).trim();
    if (lemma && definition && !COMMON_DEFINITIONS[lemma])
      COMMON_DEFINITIONS[lemma] = [definition, kind];
  }
}


for (const [kind, entries] of [
  ["adjective", `regular=regular; irregular=irregular;`],
  ["adverb", `despacito=slowly / gently; ahorita=right now / in a little while;`],
]) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const lemma = pair.slice(0, i).trim();
    const definition = pair.slice(i + 1).trim();
    if (lemma && definition && !COMMON_DEFINITIONS[lemma])
      COMMON_DEFINITIONS[lemma] = [definition, kind];
  }
}


for (const [kind, entries] of [
  ["verb", `completar=to complete; conquistar=to conquer / to win over;
    abandonar=to abandon / to leave;`],
  ["noun", `humildad=humility; guardaparque=park ranger;`],
  ["adverb", `afuera=outside; adentro=inside;`],
]) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const lemma = pair.slice(0, i).trim();
    const definition = pair.slice(i + 1).trim();
    if (lemma && definition && !COMMON_DEFINITIONS[lemma])
      COMMON_DEFINITIONS[lemma] = [definition, kind];
  }
}

// Irregular forms whose lemma no ending rule recovers (folded form ->
// lemma). "ven" is handled in analyzeToken: se ven = are seen (ver),
// bare ven = come (venir). Accented sé (saber) is matched exactly so
// unaccented se stays the reflexive pronoun.
const COMMON_FORMS = {
  veo: "ver", ves: "ver", ve: "ver", vemos: "ver",
  digo: "decir", dices: "decir", dice: "decir", decimos: "decir",
  dicen: "decir", hago: "hacer", haces: "hacer", hace: "hacer",
  hacemos: "hacer", hacen: "hacer", hice: "hacer", hiciste: "hacer",
  hizo: "hacer", hicimos: "hacer", hicieron: "hacer",
  sigo: "seguir", sigues: "seguir", sigue: "seguir",
  seguimos: "seguir", siguen: "seguir", siguio: "seguir",
  siguieron: "seguir", volvi: "volver", volviste: "volver",
  volvio: "volver", volvimos: "volver", volvieron: "volver",
  "tiño": "teñir", "tiñeron": "teñir",
  sabes: "saber", sabe: "saber",
  sabemos: "saber", saben: "saber", vengo: "venir", vienes: "venir",
  viene: "venir", venimos: "venir", vienen: "venir",
};

// Irregular paradigms in bulk: form=lemma. Ending rules cannot
// recover hubo (haber), hecho (hacer), diciendo (decir), or
// mantén (mantener), and OCR captions use them constantly.
for (const entries of [`
  he=haber; has=haber; ha=haber; hemos=haber; han=haber;
  habia=haber; habias=haber; habiamos=haber; habian=haber;
  hubo=haber; hubiste=haber; hubimos=haber; hubieron=haber;
  haya=haber; hayas=haber; hayamos=haber; hayan=haber;
  hubiera=haber; hubieras=haber; hubieramos=haber; hubieran=haber;
  habiendo=haber; habido=haber;
  doy=dar; das=dar; da=dar; damos=dar; dan=dar;
  di=dar; diste=dar; dio=dar; dimos=dar; dieron=dar;
  des=dar; demos=dar; den=dar; dando=dar; dado=dar;
  vi=ver; viste=ver; vio=ver; vimos=ver; vieron=ver;
  vea=ver; veas=ver; veamos=ver; vean=ver; viendo=ver; visto=ver;
  voy=ir; vas=ir; va=ir; vamos=ir; van=ir;
  fui=ser; fuiste=ser; fue=ser; fuimos=ser; fueron=ser;
  era=ser; eras=ser; eramos=ser; eran=ser;
  sea=ser; seas=ser; seamos=ser; sean=ser; yendo=ir; ido=ir;
  soy=ser; eres=ser; es=ser; somos=ser; son=ser;
  estoy=estar; estan=estar; estuve=estar; estuviste=estar;
  estuvo=estar; estuvimos=estar; estuvieron=estar;
  estes=estar; estemos=estar; esten=estar; estando=estar; estado=estar;
  tengo=tener; tienes=tener; tiene=tener; tenemos=tener; tienen=tener;
  tuve=tener; tuviste=tener; tuvo=tener; tuvimos=tener; tuvieron=tener;
  tenga=tener; tengas=tener; tengamos=tener; tengan=tener;
  teniendo=tener; tenido=tener; ten=tener;
  vengo=venir; vienes=venir; viene=venir; venimos=venir; vienen=venir;
  vine=venir; viniste=venir; vino=venir; vinimos=venir; vinieron=venir;
  venga=venir; vengas=venir; vengamos=venir; vengan=venir;
  viniendo=venir; venido=venir;
  pongo=poner; pones=poner; pone=poner; ponemos=poner; ponen=poner;
  puse=poner; pusiste=poner; puso=poner; pusimos=poner; pusieron=poner;
  ponga=poner; pongas=poner; pongamos=poner; pongan=poner;
  poniendo=poner; puesto=poner; pon=poner;
  salgo=salir; sales=salir; sale=salir; salimos=salir; salen=salir;
  salga=salir; salgas=salir; salgamos=salir; salgan=salir;
  saliendo=salir; salido=salir; sal=salir;
  valgo=valer; vales=valer; vale=valer; valemos=valer; valen=valer;
  valga=valer; valgas=valer; valgamos=valer; valgan=valer;
  valiendo=valer; valido=valer;
  quepo=caber; cabes=caber; cabe=caber; cabemos=caber; caben=caber;
  cupe=caber; cupiste=caber; cupo=caber; cupimos=caber; cupieron=caber;
  quepa=caber; quepas=caber; quepamos=caber; quepan=caber;
  cabiendo=caber; cabido=caber;
  supe=saber; supiste=saber; supo=saber; supimos=saber; supieron=saber;
  sepa=saber; sepas=saber; sepamos=saber; sepan=saber;
  sabiendo=saber; sabido=saber;
  quiero=querer; quieres=querer; quiere=querer; queremos=querer; quieren=querer;
  quise=querer; quisiste=querer; quiso=querer; quisimos=querer; quisieron=querer;
  quiera=querer; quieras=querer; queramos=querer; quieran=querer;
  queriendo=querer; querido=querer;
  puedo=poder; puedes=poder; puede=poder; podemos=poder; pueden=poder;
  pude=poder; pudiste=poder; pudo=poder; pudimos=poder; pudieron=poder;
  pueda=poder; puedas=poder; podamos=poder; puedan=poder;
  pudiendo=poder; podido=poder;
  dije=decir; dijiste=decir; dijo=decir; dijimos=decir; dijeron=decir;
  diga=decir; digas=decir; digamos=decir; digan=decir;
  diciendo=decir; dicho=decir;
  haga=hacer; hagas=hacer; hagamos=hacer; hagan=hacer;
  haciendo=hacer; hecho=hacer; haz=hacer;
  traigo=traer; traes=traer; trae=traer; traemos=traer; traen=traer;
  traje=traer; trajiste=traer; trajo=traer; trajimos=traer; trajeron=traer;
  traiga=traer; traigas=traer; traigamos=traer; traigan=traer;
  trayendo=traer; traido=traer;
  conduzco=conducir; conduces=conducir; conduce=conducir;
  conducimos=conducir; conducen=conducir; conduje=conducir;
  condujiste=conducir; condujo=conducir; condujimos=conducir;
  condujeron=conducir; conduzca=conducir; conduciendo=conducir;
  conducido=conducir;
  produzco=producir; produje=producir; produjiste=producir;
  produjo=producir; produjimos=producir; produjeron=producir;
  produzca=producir; produciendo=producir; producido=producir;
  traduzco=traducir; traduje=traducir; tradujiste=traducir;
  tradujo=traducir; tradujimos=traducir; tradujeron=traducir;
  traduzca=traducir; traduciendo=traducir; traducido=traducir;
  conozco=conocer; conozca=conocer; parezco=parecer; parezca=parecer;
  crezco=crecer; crezca=crecer; nazco=nacer; nazca=nacer;
  obedezco=obedecer; obedezca=obedecer; reconozco=reconocer;
  reconozca=reconocer; agradezco=agradecer; agradezca=agradecer;
  establezco=establecer; establezca=establecer;
  desaparezco=desaparecer; desaparezca=desaparecer;
  aparezco=aparecer; aparezca=aparecer; permanezco=permanecer;
  permanezca=permanecer; merezco=merecer; merezca=merecer;
  ofrezco=ofrecer; ofrezca=ofrecer;
  oigo=oir; oyes=oir; oye=oir; oimos=oir; oyen=oir;
  oi=oir; oiste=oir; oyo=oir; oyeron=oir;
  oiga=oir; oigas=oir; oigamos=oir; oigan=oir; oyendo=oir; oido=oir;
  caigo=caer; caes=caer; cae=caer; caemos=caer; caen=caer;
  cai=caer; caiste=caer; cayo=caer; caimos=caer; cayeron=caer;
  caiga=caer; caigas=caer; caigamos=caer; caigan=caer;
  cayendo=caer; caido=caer;
  leyendo=leer; leido=leer; creyendo=creer; creido=creer;
  poseyendo=poseer; poseido=poseer; proveyendo=proveer; proveido=proveer;
  durmiendo=dormir; dormido=dormir; muriendo=morir; muerto=morir;
  pidiendo=pedir; pedido=pedir; siguiendo=seguir; seguido=seguir;
  consiguiendo=conseguir; conseguido=conseguir;
  repitiendo=repetir; repetido=repetir; sirviendo=servir; servido=servir;
  vistiendo=vestir; vestido=vestir; midiendo=medir; medido=medir;
  eligiendo=elegir; elegido=elegir; corrigiendo=corregir; corregido=corregir;
  compitiendo=competir; competido=competir; impidiendo=impedir; impedido=impedir;
  despidiendo=despedir; despedido=despedir; riendo=reir; reido=reir;
  sonriendo=sonreir; sonreido=sonreir; friendo=freir; frito=freir;
  sintiendo=sentir; sentido=sentir; prefiriendo=preferir; preferido=preferir;
  sugiriendo=sugerir; sugerido=sugerir; divirtiendo=divertir; divertido=divertir;
  convirtiendo=convertir; convertido=convertir; hiriendo=herir; herido=herir;
  mintiendo=mentir; mentido=mentir; arrepintiendo=arrepentir;
  arrepentido=arrepentir; tinendo=teñir; tenido2=teñir;
  escrito=escribir; abierto=abrir; vuelto=volver; roto=romper;
  resuelto=resolver; descubierto=descubrir; impreso=imprimir;
  satisfecho=satisfacer; compuesto=componer; propuesto=proponer;
  supuesto=suponer; previsto=prever; descrito=describir;
  inscrito=inscribir; prescrito=prescribir; provisto=proveer;
  devuelto=devolver; envuelto=envolver; disuelto=disolver;
  absuelto=absolver; cubierto=cubrir; descubierto=descubrir;
  anduve=andar; anduviste=andar; anduvo=andar; anduvimos=andar;
  anduvieron=andar; andando=andar; andado=andar;
  manten=mantener; deten=detener; obten=obtener; sosten=sostener;
  conten=contener; entreten=entretener; preven=prevenir;
  conven=convenir; interven=intervenir;
`]) {
  for (const pair of entries.split(";")) {
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const form = pair.slice(0, i).trim();
    const lemma = pair.slice(i + 1).trim();
    if (form && lemma && !COMMON_FORMS[form]) COMMON_FORMS[form] = lemma;
  }
}
// teñir gerund/participle keep their ñ (fold preserves it).
COMMON_FORMS["tiñendo"] = "teñir";
COMMON_FORMS["teñido"] = "teñir";
delete COMMON_FORMS.tinendo;
delete COMMON_FORMS.tenido2;

// Deck phrase index: folded surface -> card. Longest phrase wins at
// tokenize time, so "campamento base" beats "campamento".
function cleanSurfaces(card) {
  const raw = [card.es, card.standard,
    ...(card.variants || []).map((v) => v.form)];
  const out = new Set();
  for (const s of raw) {
    if (!s) continue;
    for (const alt of String(s).split("/")) {
      const cleaned = fold(alt.replace(/\([^)]*\)/g, " ")
        .replace(/…|\.\.\./g, " "));
      if (!cleaned) continue;
      out.add(cleaned);
      const bare = cleaned.replace(/^(el|la|los|las|un|una|unos|unas)\s+/, "");
      if (bare && bare !== cleaned) out.add(bare);
    }
  }
  return [...out];
}
const DECK_INDEX = new Map();
for (const card of DECK) {
  for (const surface of cleanSurfaces(card))
    if (!DECK_INDEX.has(surface)) DECK_INDEX.set(surface, card);
  // Verb-phrase cards (facturar el equipaje) also answer to their
  // infinitive alone, so facturadas can find its definition.
  const first = fold(card.es).split(" ")[0];
  if (card.category !== "idioms" && /(ar|er|ir)$/.test(first) &&
      !DECK_INDEX.has(first))
    DECK_INDEX.set(first, card);
}
const MAX_PHRASE_WORDS = Math.max(
  ...[...DECK_INDEX.keys()].map((s) => s.split(" ").length));

// Lemma candidates for an inflected surface, most exact first:
// singular/gender variants before verb derivations, so montañas finds
// la montaña (not a phantom verb) and despejada finds despejado.
// Candidates only count when they land on a deck card or a common
// definition — the derivation itself never invents a meaning.
//
// Morphology covered: plurals/gender, participles, gerunds, present /
// preterite / imperfect / future / conditional / subjunctive endings,
// stem changes (pienso->pensar, duermo->dormir, pido->pedir,
// tiñe->teñir, huele->oler), orthographic alternations
// (busqué->buscar, llegué->llegar, empecé->empezar, conozco->conocer,
// elijo->elegir, sigo->seguir, construye->construir), vos forms,
// reflexive infinitives, attached clitic pronouns
// (levantarme, pásame, diciéndole, conocerle), and OCR ñ loss
// (montana->montaña, nino->niño, senor->señor).
const FUTURE_STEMS = {
  tendr: "tener", vendr: "venir", pondr: "poner", saldr: "salir",
  valdr: "valer", cabr: "caber", dir: "decir", har: "hacer",
  podr: "poder", querr: "querer", sabr: "saber", habr: "haber",
  mantendr: "mantener", detendr: "detener", obtendr: "obtener",
  sostendr: "sostener", contendr: "contener", entretendr: "entretener",
  prevendr: "prevenir", convendr: "convenir", intervendr: "intervenir",
  compondr: "componer", propondr: "proponer", supondr: "suponer",
  dispondr: "disponer", expondr: "exponer", impondr: "imponer",
  opondr: "oponer", pospondr: "posponer", repondr: "reponer",
};
const CLITICS = ["melas", "melos", "mela", "melo", "telas", "telos",
  "tela", "telo", "selas", "selos", "sela", "selo", "noslas", "noslos",
  "nosla", "noslo", "oslas", "oslos", "osla", "oslo",
  "me", "te", "se", "nos", "os", "le", "les", "lo", "la", "los", "las"];

/** Stem-change / orthographic variants of a candidate infinitive.
 *  Only variants that land on a known lemma ever count.
 *  @param {string} w @returns {string[]} */
function stemVariants(w) {
  const out = [];
  const add = (v) => { if (v && v !== w && !out.includes(v)) out.push(v); };
  const transforms = [
    [/ie/g, "e"], [/ue/g, "o"], [/ue/g, "u"], [/i/g, "e"],
    [/u/g, "o"], [/e/g, "i"], [/zc/g, "c"], [/c/g, "z"], [/j/g, "g"],
    [/gu/g, "g"], [/qu/g, "c"], [/uy/g, "u"], [/y/g, "i"],
    [/y/g, ""], [/n/g, "ñ"], [/ñ/g, "n"],
  ];
  const apply = (word, re, rep) => {
    const matches = [...word.matchAll(re)];
    for (const m of matches)
      add(word.slice(0, m.index) + rep + word.slice(m.index + m[0].length));
    if (matches.length > 1) add(word.replace(re, rep));
  };
  for (const [re, rep] of transforms) apply(w, re, rep);
  // Initial h is silent and OCR-fragile: huele -> oler, hacer -> acer.
  if (w.startsWith("h")) add(w.slice(1));
  else add("h" + w);
  // Two-step changes: sigo -> seguir (i->e), construye -> construir
  // (uy->u), huele -> oler (ue->o then drop h), tiñe -> teñir.
  for (const v of [...out])
    for (const [re, rep] of transforms) apply(v, re, rep);
  return out;
}

/** @param {string} key folded single word @param {number} [depth]
 *  @returns {string[]} */
function lemmaCandidates(key, depth = 0) {
  const out = [];
  const add = (w) => { if (w && w.length >= 2 && !out.includes(w)) out.push(w); };
  const addWithVariants = (w) => {
    add(w);
    for (const v of stemVariants(w)) add(v);
  };
  const addVariants = (w) => {
    add(w);
    if (/ces$/.test(w)) add(w.slice(0, -3) + "z");
    if (/es$/.test(w)) add(w.slice(0, -2));
    if (/s$/.test(w)) add(w.slice(0, -1));
    for (const base of [...out]) {
      if (/as$/.test(base)) { add(base.slice(0, -2) + "o"); add(base.slice(0, -1)); }
      else if (/os$/.test(base)) { add(base.slice(0, -2) + "o"); add(base.slice(0, -2) + "a"); }
      else if (/a$/.test(base)) add(base.slice(0, -1) + "o");
      else if (/o$/.test(base)) add(base.slice(0, -1) + "a");
      else if (/e$/.test(base)) { add(base.slice(0, -1) + "o"); add(base.slice(0, -1) + "a"); }
    }
    // OCR ñ loss / spurious ñ.
    for (const base of [...out]) {
      for (let i = 0; i < base.length; i++) {
        if (base[i] === "n") add(base.slice(0, i) + "ñ" + base.slice(i + 1));
        if (base[i] === "ñ") add(base.slice(0, i) + "n" + base.slice(i + 1));
      }
    }
  };
  addVariants(key);
  // Reflexive infinitive -> base verb (levantarse -> levantar).
  if (/(arse|erse|irse)$/.test(key)) add(key.slice(0, -2));
  // Attached clitic pronouns: levantarme, pásame, diciéndole,
  // conocerle, ponte, dame, lléveme, estírate, golpearlo, verte.
  if (depth < 2) {
    const imperative = { di: "decir", da: "dar", pon: "poner",
      ten: "tener", ven: "venir", sal: "salir", haz: "hacer",
      ve: "ir", manten: "mantener", deten: "detener",
      obten: "obtener", sosten: "sostener", conten: "contener" };
    for (const clitic of CLITICS) {
      if (!key.endsWith(clitic) || key.length - clitic.length < 2) continue;
      const base = key.slice(0, -clitic.length);
      if (imperative[base]) { add(imperative[base]); continue; }
      // Only strip when the remainder is an infinitive, a gerund, or
      // an imperative-looking form (pasa, lleve, estira). Verb-only
      // candidates: pásame must reach pasar, not the noun paso, and
      // huele must not strip -le into huir.
      if (/(ar|er|ir)$/.test(base)) addWithVariants(base);
      else if (/(ando|iendo|yendo)$/.test(base)) {
        for (const c of lemmaCandidates(base, depth + 1))
          if (/(ar|er|ir)$/.test(c)) add(c);
      } else if (base.length >= 4 && /[aei]$/.test(base)) {
        for (const inf of ["ar", "er", "ir"])
          addWithVariants(base.slice(0, -1) + inf);
        if (COMMON_FORMS[base]) add(COMMON_FORMS[base]);
      }
    }
  }
  // Participles and gerunds back to adjective lemma / infinitive.
  for (const base of [key, ...out]) {
    const participle = base.match(/^(.*)(ado|ada|ados|adas|ido|ida|idos|idas)$/);
    if (participle && participle[1].length >= 2) {
      const [, stem, ending] = participle;
      if (ending.startsWith("a")) {
        addWithVariants(stem + "ado"); addWithVariants(stem + "ar");
      } else {
        addWithVariants(stem + "ido"); addWithVariants(stem + "er");
        addWithVariants(stem + "ir");
      }
    }
    if (/ando$/.test(base)) addWithVariants(base.slice(0, -4) + "ar");
    if (/iendo$/.test(base)) {
      addWithVariants(base.slice(0, -5) + "er");
      addWithVariants(base.slice(0, -5) + "ir");
    }
    if (/yendo$/.test(base)) {
      addWithVariants(base.slice(0, -5) + "er");
      addWithVariants(base.slice(0, -5) + "ir");
    }
  }
  // Future / conditional: infinitive + ending (hablaré, comería),
  // plus irregular future stems (tendrá, diría, haré, podrá).
  const future = key.match(/^(.+?(?:ar|er|ir))(e|as|a|emos|eis|an|ia|ias|iamos|iais|ian)$/);
  if (future) add(future[1]);
  const futureStem = key.match(/^(.+?)(e|as|a|emos|eis|an|ia|ias|iamos|iais|ian)$/);
  if (futureStem && FUTURE_STEMS[futureStem[1]])
    add(FUTURE_STEMS[futureStem[1]]);
  // Conjugation endings back to infinitives: present, preterite,
  // imperfect, present/imperfect subjunctive, vos, reflexive -se.
  // -a/-as/-an/-amos also reach -er/-ir subjunctives (coma, viva,
  // comamos); -e/-es/-en/-emos also reach -ar subjunctives
  // (hable, hables, hablemos).
  const endings = [
    [/amos$/, ["ar", "er", "ir"]], [/emos$/, ["er", "ar"]],
    [/imos$/, ["er", "ir"]], [/ais$/, ["ar", "er", "ir"]],
    [/eis$/, ["er", "ir", "ar"]], [/is$/, ["ir", "er", "ar"]],
    [/aban$|abas$|aba$/, ["ar"]], [/ian$|ias$|ia$/, ["er", "ir"]],
    [/aran$|aras$|ara$|ase$|ases$|asen$/, ["ar"]],
    [/ieran$|ieras$|iera$|iese$|ieses$|iesen$/, ["er", "ir"]],
    [/aria$|arias$|arian$/, ["ar"]], [/eria$|erias$|erian$/, ["er"]],
    [/iria$|irias$|irian$/, ["ir"]],
    [/aron$/, ["ar"]], [/ieron$|yeron$|io$|yo$/, ["er", "ir"]],
    [/aste$|asteis$/, ["ar"]], [/iste$|isteis$/, ["er", "ir"]],
    [/as$/, ["ar", "er", "ir"]], [/es$/, ["er", "ir", "ar"]],
    [/a$/, ["ar", "er", "ir"]], [/e$/, ["er", "ir", "ar"]],
    [/an$/, ["ar", "er", "ir"]], [/en$/, ["er", "ir", "ar"]],
    [/o$/, ["ar", "er", "ir"]], [/i$/, ["er", "ir", "ar"]],
  ];
  for (const [re, infinitives] of endings) {
    const m = key.match(re);
    if (!m) continue;
    const stem = key.slice(0, key.length - m[0].length);
    if (stem.length < 2) continue;
    for (const inf of infinitives) {
      addWithVariants(stem + inf);
      add(stem + inf + "se");
    }
  }
  return out;
}

/** Deck/common lookup for an inflected word: first candidate that
 *  lands on a card, a common definition, or an irregular-form lemma
 *  wins.
 *  @param {string} key @returns {{lemma: string, card: any,
 *    common: [string, string]|null}|null} */
function lookupLemma(key) {
  for (const candidate of lemmaCandidates(key)) {
    const card = DECK_INDEX.get(candidate) || null;
    const common = COMMON_DEFINITIONS[candidate] || null;
    if (card || common) return { lemma: candidate, card, common };
    const irregular = COMMON_FORMS[candidate];
    if (irregular) {
      const lemmaCard = DECK_INDEX.get(irregular) || null;
      const lemmaCommon = COMMON_DEFINITIONS[irregular] || null;
      if (lemmaCard || lemmaCommon)
        return { lemma: irregular, card: lemmaCard, common: lemmaCommon };
    }
  }
  return null;
}

// Derived definitions: numbers, -mente adverbs, superlatives,
// diminutives/augmentatives, and negating/repeating prefixes. The
// base must be a known lemma, so casita, altísimo, orgullosamente,
// desconocido, and rehacer define themselves from casa, alto,
// orgulloso, conocido, and hacer instead of going blank.
const NUMBER_WORDS = {
  cero: 0, uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4,
  cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15,
  dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiuno: 21, veintiuna: 21, veintidos: 22,
  veintitres: 23, veinticuatro: 24, veinticinco: 25,
  veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60,
  setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100,
  doscientos: 200, doscientas: 200, trescientos: 300,
  trescientas: 300, cuatrocientos: 400, cuatrocientas: 400,
  quinientos: 500, quinientas: 500, seiscientos: 600,
  seiscientas: 600, setecientos: 700, setecientas: 700,
  ochocientos: 800, ochocientas: 800, novecientos: 900,
  novecientas: 900, mil: 1000, millon: 1000000, millones: 1000000,
};
const ORDINAL_WORDS = {
  primero: "first", segundo: "second", tercero: "third",
  cuarto: "fourth", quinto: "fifth", sexto: "sixth",
  septimo: "seventh", octavo: "eighth", noveno: "ninth",
  decimo: "tenth", undecimo: "eleventh", duodecimo: "twelfth",
  vigesimo: "twentieth", trigesimo: "thirtieth",
  cuadragesimo: "fortieth", quincuagesimo: "fiftieth",
  sexagesimo: "sixtieth", septuagesimo: "seventieth",
  octogesimo: "eightieth", nonagesimo: "ninetieth",
  centesimo: "hundredth", milesimo: "thousandth",
  penultimo: "penultimate / second-to-last",
  antepenultimo: "antepenultimate / third-to-last",
};
const ABBREVIATIONS = {
  sr: "Mr. / sir (señor)", sra: "Mrs. / ma'am (señora)",
  srta: "Miss (señorita)", dr: "doctor (male)", dra: "doctor (female)",
  ing: "engineer", lic: "graduate / attorney", prof: "professor / teacher",
  ud: "you (formal, usted)", uds: "you all (ustedes)",
  etc: "etcetera", ej: "example", pag: "page", num: "number",
  tel: "telephone", dir: "address / director", av: "avenue",
  sta: "saint (female) / Santa", sto: "saint (male) / Santo",
  gral: "general", cia: "company", ltda: "limited company",
  ong: "non-governmental organization", onu: "United Nations",
  oms: "World Health Organization", unesco: "UNESCO",
  unicef: "UNICEF", fmi: "International Monetary Fund",
  eeuu: "United States", usa: "United States",
  gps: "GPS", wifi: "Wi-Fi", usb: "USB", led: "LED", tv: "television",
  msnm: "meters above sea level", snm: "above sea level",
  aprox: "approximately", max: "maximum", min: "minimum",
  aseguim: "Ecuadorian Association of Mountain Guides",
  ifmga: "International Federation of Mountain Guides Associations",
  uiagm: "International Federation of Mountain Guides Associations",
  uiaa: "International Climbing and Mountaineering Federation",
  aac: "American Alpine Club",
  fasa: "Argentine Ski and Mountaineering Federation",
  feach: "Chilean Mountaineering Federation",
  inamhi: "Ecuadorian weather institute (INAMHI)",
  igm: "Military Geographic Institute",
};
// English caption words (IG posts are often bilingual): Spanish gloss
// as the definition. Only a fallback — Spanish lookup always wins,
// so homographs like no, solo, once, pie, red, pan, son stay Spanish.
const ENGLISH_DEFINITIONS = {
  the: ["function", "the (el/la)"], and: ["function", "and (y)"],
  of: ["function", "of (de)"], to: ["function", "to (a/para)"],
  in: ["function", "in (en)"], for: ["function", "for (para/por)"],
  with: ["function", "with (con)"], on: ["function", "on (en/sobre)"],
  at: ["function", "at (en/a)"], from: ["function", "from (de/desde)"],
  by: ["function", "by (por)"], an: ["function", "a/an (un/una)"],
  this: ["function", "this (este/esta)"], that: ["function", "that (ese/esa)"],
  these: ["function", "these (estos/estas)"],
  those: ["function", "those (esos/esas)"],
  we: ["function", "we (nosotros)"], you: ["function", "you (tú/usted)"],
  they: ["function", "they (ellos/ellas)"], our: ["function", "our (nuestro)"],
  your: ["function", "your (tu/su)"], their: ["function", "their (su)"],
  is: ["verb", "is (es/está)"], are: ["verb", "are (son/están)"],
  was: ["verb", "was (era/estaba)"], were: ["verb", "were (eran/estaban)"],
  be: ["verb", "to be (ser/estar)"], been: ["verb", "been (sido/estado)"],
  summit: ["noun", "summit (cumbre)"], mountain: ["noun", "mountain (montaña)"],
  mountains: ["noun", "mountains (montañas)"], team: ["noun", "team (equipo)"],
  guide: ["noun", "guide (guía)"], guides: ["noun", "guides (guías)"],
  climbing: ["noun", "climbing (escalada)"], climb: ["verb", "to climb (escalar/subir)"],
  expedition: ["noun", "expedition (expedición)"],
  adventure: ["noun", "adventure (aventura)"],
  beautiful: ["adjective", "beautiful (hermoso)"],
  amazing: ["adjective", "amazing (increíble)"],
  incredible: ["adjective", "incredible (increíble)"],
  journey: ["noun", "journey (viaje/travesía)"],
  experience: ["noun", "experience (experiencia)"],
  thanks: ["noun", "thanks (gracias)"], thank: ["verb", "to thank (agradecer)"],
  congratulations: ["noun", "congratulations (felicitaciones)"],
  sunrise: ["noun", "sunrise (amanecer)"], sunset: ["noun", "sunset (atardecer)"],
  glacier: ["noun", "glacier (glaciar)"], peak: ["noun", "peak (cima/pico)"],
  peaks: ["noun", "peaks (cimas)"], route: ["noun", "route (ruta/vía)"],
  camp: ["noun", "camp (campamento)"], base: ["noun", "base (base)"],
  high: ["adjective", "high (alto)"], altitude: ["noun", "altitude (altitud)"],
  acclimatization: ["noun", "acclimatization (aclimatación)"],
  weather: ["noun", "weather (clima/tiempo)"], snow: ["noun", "snow (nieve)"],
  wind: ["noun", "wind (viento)"], view: ["noun", "view (vista)"],
  views: ["noun", "views (vistas)"], day: ["noun", "day (día)"],
  days: ["noun", "days (días)"], morning: ["noun", "morning (mañana)"],
  night: ["noun", "night (noche)"], first: ["adjective", "first (primero)"],
  last: ["adjective", "last (último)"], new: ["adjective", "new (nuevo)"],
  great: ["adjective", "great (gran/genial)"], best: ["adjective", "best (mejor)"],
  good: ["adjective", "good (bueno)"], strong: ["adjective", "strong (fuerte)"],
  safe: ["adjective", "safe (seguro)"], safety: ["noun", "safety (seguridad)"],
  training: ["noun", "training (entrenamiento)"],
  ski: ["noun", "ski (esquí)"], skiing: ["noun", "skiing (esquí)"],
  trekking: ["noun", "trekking (senderismo)"], hiking: ["noun", "hiking (senderismo)"],
  nature: ["noun", "nature (naturaleza)"], landscape: ["noun", "landscape (paisaje)"],
  photo: ["noun", "photo (foto)"], photography: ["noun", "photography (fotografía)"],
  winter: ["noun", "winter (invierno)"], summer: ["noun", "summer (verano)"],
  season: ["noun", "season (temporada)"], group: ["noun", "group (grupo)"],
  friends: ["noun", "friends (amigos)"], family: ["noun", "family (familia)"],
  life: ["noun", "life (vida)"], love: ["noun", "love (amor)"],
  passion: ["noun", "passion (pasión)"], dream: ["noun", "dream (sueño)"],
  dreams: ["noun", "dreams (sueños)"], goal: ["noun", "goal (meta)"],
  challenge: ["noun", "challenge (desafío)"], effort: ["noun", "effort (esfuerzo)"],
  hard: ["adjective", "hard (duro/difícil)"], work: ["noun", "work (trabajo)"],
  together: ["adverb", "together (juntos)"], back: ["adverb", "back (de vuelta)"],
  home: ["noun", "home (casa/hogar)"], world: ["noun", "world (mundo)"],
  earth: ["noun", "earth (tierra)"], sky: ["noun", "sky (cielo)"],
  sun: ["noun", "sun (sol)"], moon: ["noun", "moon (luna)"],
  stars: ["noun", "stars (estrellas)"], silence: ["noun", "silence (silencio)"],
  memory: ["noun", "memory (recuerdo)"], story: ["noun", "story (historia)"],
  moment: ["noun", "moment (momento)"], moments: ["noun", "moments (momentos)"],
  always: ["adverb", "always (siempre)"], never: ["adverb", "never (nunca)"],
  every: ["adjective", "every (cada)"], each: ["adjective", "each (cada)"],
  all: ["adjective", "all (todo)"], more: ["adverb", "more (más)"],
  most: ["adverb", "most (más/la mayoría)"], very: ["adverb", "very (muy)"],
  just: ["adverb", "just (solo/recién)"], now: ["adverb", "now (ahora)"],
  today: ["adverb", "today (hoy)"], tomorrow: ["adverb", "tomorrow (mañana)"],
  yesterday: ["adverb", "yesterday (ayer)"], here: ["adverb", "here (aquí)"],
  there: ["adverb", "there (ahí/allí)"], where: ["adverb", "where (dónde)"],
  when: ["adverb", "when (cuándo)"], how: ["adverb", "how (cómo)"],
  what: ["function", "what (qué)"], who: ["function", "who (quién)"],
  why: ["adverb", "why (por qué)"], clients: ["noun", "clients (clientes)"],
  client: ["noun", "client (cliente)"], booking: ["noun", "booking (reserva)"],
  bookings: ["noun", "bookings (reservas)"], contact: ["noun", "contact (contacto)"],
  info: ["noun", "information (información)"], information: ["noun", "information (información)"],
  available: ["adjective", "available (disponible)"],
  dates: ["noun", "dates (fechas)"], date: ["noun", "date (fecha)"],
  price: ["noun", "price (precio)"], prices: ["noun", "prices (precios)"],
  included: ["adjective", "included (incluido)"],
  includes: ["verb", "includes (incluye)"], including: ["function", "including (incluyendo)"],
  equipment: ["noun", "equipment (equipo)"], food: ["noun", "food (comida)"],
  transport: ["noun", "transport (transporte)"],
  accommodation: ["noun", "accommodation (alojamiento)"],
  hotel: ["noun", "hotel (hotel)"], refuge: ["noun", "refuge (refugio)"],
  tent: ["noun", "tent (carpa/tienda)"], rope: ["noun", "rope (cuerda)"],
  crampons: ["noun", "crampons (crampones)"], axe: ["noun", "axe (piolet/hacha)"],
  boots: ["noun", "boots (botas)"], jacket: ["noun", "jacket (chaqueta)"],
  gloves: ["noun", "gloves (guantes)"], helmet: ["noun", "helmet (casco)"],
  harness: ["noun", "harness (arnés)"], backpack: ["noun", "backpack (mochila)"],
  water: ["noun", "water (agua)"], river: ["noun", "river (río)"],
  lake: ["noun", "lake (lago)"], forest: ["noun", "forest (bosque)"],
  valley: ["noun", "valley (valle)"], volcano: ["noun", "volcano (volcán)"],
  crater: ["noun", "crater (cráter)"], ridge: ["noun", "ridge (arista)"],
  slope: ["noun", "slope (ladera/pendiente)"], trail: ["noun", "trail (sendero)"],
  path: ["noun", "path (camino/sendero)"], road: ["noun", "road (carretera/camino)"],
  city: ["noun", "city (ciudad)"], town: ["noun", "town (pueblo)"],
  village: ["noun", "village (pueblo/aldea)"], country: ["noun", "country (país)"],
  people: ["noun", "people (gente)"], person: ["noun", "person (persona)"],
  man: ["noun", "man (hombre)"], woman: ["noun", "woman (mujer)"],
  men: ["noun", "men (hombres)"], women: ["noun", "women (mujeres)"],
  child: ["noun", "child (niño)"], children: ["noun", "children (niños)"],
  friend: ["noun", "friend (amigo)"], partner: ["noun", "partner (pareja/compañero)"],
  partners: ["noun", "partners (compañeros)"], climber: ["noun", "climber (escalador)"],
  climbers: ["noun", "climbers (escaladores)"],
  mountaineer: ["noun", "mountaineer (montañista)"],
  mountaineers: ["noun", "mountaineers (montañistas)"],
  height: ["noun", "height (altura)"],
  meters: ["noun", "meters (metros)"], metres: ["noun", "metres (metros)"],
  feet: ["noun", "feet (pies)"], kilometers: ["noun", "kilometers (kilómetros)"],
  kilometres: ["noun", "kilometres (kilómetros)"],
  hours: ["noun", "hours (horas)"], hour: ["noun", "hour (hora)"],
  minutes: ["noun", "minutes (minutos)"], minute: ["noun", "minute (minuto)"],
  seconds: ["noun", "seconds (segundos)"], second: ["noun", "second (segundo)"],
  week: ["noun", "week (semana)"], weeks: ["noun", "weeks (semanas)"],
  month: ["noun", "month (mes)"], months: ["noun", "months (meses)"],
  year: ["noun", "year (año)"], years: ["noun", "years (años)"],
  time: ["noun", "time (tiempo/hora)"], place: ["noun", "place (lugar)"],
  places: ["noun", "places (lugares)"], thing: ["noun", "thing (cosa)"],
  things: ["noun", "things (cosas)"], way: ["noun", "way (camino/manera)"],
  ways: ["noun", "ways (maneras)"], part: ["noun", "part (parte)"],
  parts: ["noun", "parts (partes)"], point: ["noun", "point (punto)"],
  points: ["noun", "points (puntos)"], level: ["noun", "level (nivel)"],
  levels: ["noun", "levels (niveles)"], kind: ["noun", "kind (tipo)"],
  type: ["noun", "type (tipo)"], form: ["noun", "form (forma)"],
  forms: ["noun", "forms (formas)"], case: ["noun", "case (caso)"],
  cases: ["noun", "cases (casos)"], fact: ["noun", "fact (hecho)"],
  facts: ["noun", "facts (hechos)"], result: ["noun", "result (resultado)"],
  results: ["noun", "results (resultados)"], change: ["noun", "change (cambio)"],
  changes: ["noun", "changes (cambios)"], difference: ["noun", "difference (diferencia)"],
  reason: ["noun", "reason (razón/motivo)"], reasons: ["noun", "reasons (razones)"],
  question: ["noun", "question (pregunta)"], questions: ["noun", "questions (preguntas)"],
  answer: ["noun", "answer (respuesta)"], answers: ["noun", "answers (respuestas)"],
  problem: ["noun", "problem (problema)"], problems: ["noun", "problems (problemas)"],
  idea: ["noun", "idea (idea)"], ideas: ["noun", "ideas (ideas)"],
  plan: ["noun", "plan (plan)"], plans: ["noun", "plans (planes)"],
  project: ["noun", "project (proyecto)"], projects: ["noun", "projects (proyectos)"],
};

Object.assign(ENGLISH_DEFINITIONS, {
  strength: ["noun", "strength (fuerza)"],
  light: ["noun", "light (luz)"],
  over: ["function", "over (sobre/por encima de)"],
  made: ["verb", "made (hizo/hecho)"],
  unforgettable: ["adjective", "unforgettable (inolvidable)"],
  everyone: ["function", "everyone (todos)"],
  joined: ["verb", "joined (se unió/participó)"],
  trusted: ["verb", "trusted (confió)"],
  process: ["noun", "process (proceso)"],
  open: ["adjective", "open (abierto)"],
  next: ["adjective", "next (próximo/siguiente)"],
  first: ["adjective", "first (primero)"],
});

/** @param {string} key @returns {{definition: string, kind: string,
 *    lemma: string}|null} */
function derivedDefinition(key) {
  if (key in NUMBER_WORDS)
    return { definition: `number — ${NUMBER_WORDS[key]}`,
      kind: "noun", lemma: key };
  const ordinalBase = key.replace(/(a|as|os)$/, "o");
  if (ORDINAL_WORDS[key] || ORDINAL_WORDS[ordinalBase])
    return { definition: `ordinal — ${ORDINAL_WORDS[key] ||
      ORDINAL_WORDS[ordinalBase]}`, kind: "adjective",
      lemma: ORDINAL_WORDS[key] ? key : ordinalBase };
  if (ABBREVIATIONS[key])
    return { definition: ABBREVIATIONS[key], kind: "noun", lemma: key };
  const baseHit = (base) => lookupLemma(base);
  const baseDefinition = (hit) => hit?.card?.en || hit?.common?.[0] || null;
  // -mente adverbs from a known adjective: orgullosamente, felizmente.
  if (/mente$/.test(key) && key.length > 6) {
    const stem = key.slice(0, -5);
    for (const base of [stem, stem.replace(/a$/, "o"), stem + "o",
        stem + "a", stem + "e"]) {
      const hit = baseHit(base);
      const def = baseDefinition(hit);
      if (def) return { definition: `adverb from ${hit.lemma} — ${def}`,
        kind: "adverb", lemma: hit.lemma };
    }
  }
  // Superlatives: altísimo, grandísima, buenísimo, lejísimos.
  const superlative = key.match(/^(.*)(isimo|isima|isimos|isimas)$/);
  if (superlative && superlative[1].length >= 2) {
    const stem = superlative[1];
    for (const base of [stem + "o", stem + "a", stem + "e", stem,
        stem + "z", stem + "os", stem.replace(/c$/, "z"),
        stem.replace(/qu$/, "c") + "o",
        stem.replace(/qu$/, "c") + "a"]) {
      const hit = baseHit(base);
      const def = baseDefinition(hit);
      if (def) return { definition: `very / extremely — ${def}`,
        kind: "adjective", lemma: hit.lemma };
    }
  }
  // Diminutives / augmentatives: casita, perrito, momentito,
  // despacito, chiquito, ahorita, poquito, casona, perrote, golazo.
  const diminutive = key.match(
    /^(.*)(ecito|ecita|ecitos|ecitas|cito|cita|citos|citas|ito|ita|itos|itas|illo|illa|illos|illas|ico|ica|icos|icas)$/);
  if (diminutive && diminutive[1].length >= 2) {
    const stem = diminutive[1];
    const feminine = /(ita|itas|illa|illas|ica|icas|cita|citas|ecita|ecitas)$/
      .test(key);
    const bases = feminine
      ? [stem + "a", stem + "as", stem + "o", stem + "e", stem,
          stem + "ia", stem.replace(/qu$/, "c") + "a"]
      : [stem + "o", stem + "os", stem + "a", stem + "e", stem,
          stem + "io", stem.replace(/qu$/, "c") + "o"];
    for (const base of bases) {
      const hit = baseHit(base);
      const def = baseDefinition(hit);
      if (def) return {
        definition: `little / dear form of ${hit.lemma} — ${def}`,
        kind: hit.common?.[1] || "noun", lemma: hit.lemma };
    }
  }
  const augmentative = key.match(/^(.*)(azo|aza|azos|azas|ote|ota|otes|otas|on|ona|ones|onas)$/);
  if (augmentative && augmentative[1].length >= 3) {
    const stem = augmentative[1];
    for (const base of [stem + "o", stem + "a", stem + "e", stem]) {
      const hit = baseHit(base);
      const def = baseDefinition(hit);
      if (def) return {
        definition: `big / intense form of ${hit.lemma} — ${def}`,
        kind: hit.common?.[1] || "noun", lemma: hit.lemma };
    }
  }
  // Prefixes: desconocido, imposible, irregular, rehacer, releer.
  for (const [prefix, gloss] of [["des", "not / undoing"],
      ["in", "not"], ["im", "not"], ["ir", "not"], ["re", "again"]]) {
    if (!key.startsWith(prefix) || key.length - prefix.length < 4)
      continue;
    const hit = baseHit(key.slice(prefix.length));
    const def = baseDefinition(hit);
    if (def) return { definition: `${gloss} — ${def}`,
      kind: hit.common?.[1] || "adjective", lemma: hit.lemma };
  }
  const english = ENGLISH_DEFINITIONS[key];
  if (english)
    return { definition: `English — ${english[1]}`,
      kind: english[0], lemma: key };
  return null;
}

// Known verb forms from the grammar paradigms: folded form -> analyses.
const VERB_FORMS = new Map();
for (const verb of VERB_LIST) {
  const add = (form, tense, person) => {
    const key = fold(form);
    if (!key || key.includes(" ")) return; // ir+a future is two tokens
    const entry = { infinitive: verb, gloss: VERBS[verb].en[0],
      tense, tenseLabel: TENSE_LABELS[tense], person,
      personLabel: PERSON_LABELS[person] };
    VERB_FORMS.set(key, [...(VERB_FORMS.get(key) || []), entry]);
  };
  add(verb, "infinitive", null);
  for (const tense of TENSES)
    for (const { person, form } of paradigm(verb, tense))
      add(form, tense, person);
}

// Conjugated forms of deck infinitives (regular endings). The reader
// commits to this choice; grammar-paradigm forms above win.
const DECK_VERB_FORMS = new Map();
{
  const persons = ["yo", "tu", "vos", "usted", "nosotros", "ustedes"];
  const endings = {
    present: { ar: ["o", "as", "ás", "a", "amos", "an"],
      er: ["o", "es", "és", "e", "emos", "en"],
      ir: ["o", "es", "ís", "e", "imos", "en"] },
    preterite: { ar: ["é", "aste", "aste", "ó", "amos", "aron"],
      er: ["í", "iste", "iste", "ió", "imos", "ieron"],
      ir: ["í", "iste", "iste", "ió", "imos", "ieron"] },
    imperfect: { ar: ["aba", "abas", "abas", "aba", "ábamos", "aban"],
      er: ["ía", "ías", "ías", "ía", "íamos", "ían"],
      ir: ["ía", "ías", "ías", "ía", "íamos", "ían"] },
  };
  for (const card of DECK) {
    const inf = fold(card.es).split(" ")[0];
    const base = inf.replace(/se$/, "");
    const ending = base.slice(-2);
    if (!["ar", "er", "ir"].includes(ending) || card.es.includes(" "))
      continue;
    const stem = base.slice(0, -2);
    const add = (form, tenseLabel, person) => {
      const key = fold(form);
      if (!DECK_VERB_FORMS.has(key))
        DECK_VERB_FORMS.set(key, { infinitive: card.es, card, tenseLabel,
          personLabel: person ? PERSON_LABELS[person] : null });
    };
    for (const [tense, byEnding] of Object.entries(endings))
      byEnding[ending].forEach((e, i) =>
        add(stem + e, TENSE_LABELS[tense], persons[i]));
    add(stem + (ending === "ar" ? "ando" : "iendo"), "Gerund", null);
    add(stem + (ending === "ar" ? "ado" : "ido"), "Past participle", null);
  }
}

// Ending analysis for words outside the deck/paradigm sets. One definite
// choice per word, known or not: [pattern, analysis, kind].
const ENDING_ANALYSES = [
  [/ando$/, "Gerund (-ando) — “-ing”, from an -ar verb", "verb"],
  [/iendo$/, "Gerund (-iendo) — “-ing”, from an -er/-ir verb", "verb"],
  [/(ada|adas|ado|ados)$/, "Past participle — from an -ar verb", "adjective"],
  [/(ida|idas|ido|idos)$/, "Past participle — from an -er/-ir verb", "adjective"],
  [/(ar|er|ir)$/, "Infinitive — dictionary form of a verb", "verb"],
  [/é$/, "Preterite yo form of an -ar verb (hablé = I spoke)", "verb"],
  [/í$/, "Preterite yo form of an -er/-ir verb (viví = I lived)", "verb"],
  [/ó$/, "Preterite él/ella/usted form of an -ar verb (habló = he/she spoke)", "verb"],
  [/ió$/, "Preterite él/ella/usted form of an -er/-ir verb", "verb"],
  [/amos$/, "Nosotros form, present -ar (hablamos = we speak)", "verb"],
  [/aban$/, "Imperfect ustedes/ellos form of an -ar verb (hablaban)", "verb"],
  [/ía$/, "Imperfect yo/él form of an -er/-ir verb (vivía)", "verb"],
  [/o$/, "Present yo form (hablo = I speak)", "verb"],
  [/as$/, "Present tú form of an -ar verb (hablas = you speak)", "verb"],
  [/es$/, "Present tú form of an -er/-ir verb (comes/vives)", "verb"],
  [/a$/, "Present él/ella/usted form of an -ar verb (habla = he/she speaks)", "verb"],
  [/e$/, "Present él/ella/usted form of an -er/-ir verb (come/vive)", "verb"],
  [/an$/, "Present ustedes/ellos form of an -ar verb (hablan)", "verb"],
  [/en$/, "Present ustedes/ellos form of an -er/-ir verb (comen)", "verb"],
  [/(ción|sión|dad|tad|tud)$/, "Feminine noun", "noun"],
  [/s$/, "Plural noun", "noun"],
  [/.$/, "Noun", "noun"],
];

function genderNumber(word, prevWord) {
  const article = prevWord && ARTICLES[fold(prevWord)];
  if (article) return article;
  if (/as$/.test(word)) return "feminine plural";
  if (/os$/.test(word)) return "masculine plural";
  if (/a$/.test(word)) return "feminine singular";
  if (/o$/.test(word)) return "masculine singular";
  if (/ción$|sión$|dad$|tad$|tud$/.test(word))
    return "feminine singular";
  if (/s$/.test(word)) return "plural";
  return null;
}

/** Analyze one token (word or matched phrase) in context. Always one
 *  definite choice, known or not.
 *  @param {string} surface @param {string} [prevWord]
 *  @param {{proper?: boolean, hashtag?: boolean}} [opts] */
export function analyzeToken(surface, prevWord = "", opts = {}) {
  const key = surface.includes(".") && !surface.includes(" ")
    ? fold(surface).replace(/ /g, "") : fold(surface);
  const lower = surface.toLowerCase();
  // Inflected forms (plurals, gendered adjectives, participles,
  // conjugations) resolve to their lemma's card/definition instead of
  // falling through to ending-only analysis with no meaning.
  const irregularLemma = lower === "sé" ? "saber"
    : key === "ven" ? (fold(prevWord) === "se" ? "ver" : "venir")
    : COMMON_FORMS[key] || null;
  const exactCard = DECK_INDEX.get(key) || null;
  const exactFunction = FUNCTION_WORDS[lower] || null;
  const lemmaHit = !key.includes(" ") &&
      !(exactFunction && !exactCard)
    ? (irregularLemma
        ? { lemma: irregularLemma,
            card: DECK_INDEX.get(irregularLemma) || null,
            common: COMMON_DEFINITIONS[irregularLemma] || null }
        : lookupLemma(key))
    : null;
  const card = exactCard || lemmaHit?.card || null;
  const common = lemmaHit?.common || null;
  let verbForms = VERB_FORMS.get(key) || [];
  // Accents decide: unaccented se is the reflexive pronoun (not sé,
  // ser command), sé is saber, esta/este are demonstratives while
  // está/esté are estar. Folded paradigm lookup must not blur them.
  if (["se", "sé", "esta", "este"].includes(lower) ||
      (exactFunction && !exactCard)) verbForms = [];
  const deckVerb = !verbForms.length && !key.includes(" ") &&
      !(exactFunction && !exactCard)
    ? DECK_VERB_FORMS.get(key) || null : null;
  const article = ARTICLES[key] || null;
  const fn = lower === "sé" ||
      (lower === "este" && ARTICLES[fold(prevWord)])
    ? null
    : FUNCTION_WORDS[lower] ||
      (!verbForms.length ? FUNCTION_WORDS[key] || null : null);
  const hyphenParts = surface.includes("-")
    ? surface.split("-").filter(Boolean) : [];
  const derived = !card && !common && !verbForms.length && !deckVerb &&
      !article && !fn
    ? (hyphenParts.length > 1
        ? (() => {
            const parts = hyphenParts.map((part) => analyzeToken(part));
            return parts.every((part) => part.definition)
              ? { definition: parts.map((part) => part.definition)
                    .join(" + "),
                  kind: "phrase", lemma: surface }
              : null;
          })()
        : derivedDefinition(key))
    : null;
  const ending = !verbForms.length && !deckVerb && !article && !fn &&
      !derived &&
      (!card && !common ||
        /(ando|iendo|ado|ada|ados|adas|ido|ida|idos|idas)$/.test(key))
    ? ENDING_ANALYSES.find(([re]) => re.test(lower))
    : null;
  let kind;
  if (opts.proper) kind = "noun";
  else if (verbForms.length || deckVerb) kind = "verb";
  else if (article || fn ||
      (lemmaHit && FUNCTION_WORDS[lemmaHit.lemma])) kind = "function";
  // A conjugated form of a common verb is a verb even when a deck
  // noun shares the lemma (amanecimos vs el amanecer).
  else if (common && (!card || (common[1] === "verb" &&
      lemmaHit?.lemma !== key))) kind = common[1];
  else if (derived) kind = derived.kind;
  else if (card) {
    // Deck verbs are stored as infinitives; article-led cards are nouns.
    const cardKey = fold(card.es);
    if (/^(hace|esta|hay)\s/.test(cardKey)) kind = "phrase";
    else if (/(ar|er|ir)$/.test(cardKey.split(" ")[0]) &&
        !/^(el|la|los|las)\s/.test(cardKey))
      // A participle of a verb card reads as an adjective in place
      // (maletas facturadas); the definition still comes from the card.
      kind = /(ado|ada|ados|adas|ido|ida|idos|idas)$/.test(key)
        ? "adjective" : "verb";
    else if (key.includes(" ")) kind = "phrase";
    else if (/^(el|la|los|las|un|una|unos|unas)\s/.test(cardKey) ||
        /^the\s/.test(card.en)) kind = "noun";
    else if (/(o|a|e)$/.test(cardKey) &&
        !["counting", "dates"].includes(card.category)) kind = "adjective";
    else kind = "noun";
  } else kind = ending[2];
  const verbForm = verbForms[0] || null;
  // The definition the tooltip leads with: every known word carries
  // one, whatever surface form OCR produced.
  const preferCommon = common && card &&
    ["slang", "cussing"].includes(card.category) &&
    lemmaHit?.lemma === key;
  const definition = preferCommon ? common[0]
    : exactFunction && (!exactCard || ["no", "solo"].includes(key) ||
        (lower === "este" && !ARTICLES[fold(prevWord)]))
      ? exactFunction
    : exactCard?.en ||
      (verbForm ? (verbForm.gloss.startsWith("can")
        ? verbForm.gloss : `to ${verbForm.gloss}`) : null) ||
      (common?.[1] === "verb" && lemmaHit?.lemma !== key
        ? common[0] : card?.en || common?.[0]) ||
      derived?.definition ||
      fn || (article ? `article — ${article}` : null) ||
      (opts.hashtag ? "Hashtag / name" : null) ||
      (opts.proper ? "Proper noun (name)" : null) ||
      (/^\p{Lu}{2,}$/u.test(surface) ? "Acronym / name" : null);
  return {
    surface, kind,
    // A grammar-paradigm verb needs no lemma card beside it (está is
    // estar, not the idiom card that happens to start with estar).
    card: preferCommon ? null
      : exactCard || deckVerb?.card || (verbForm ? null : card),
    definition, lemma: lemmaHit?.lemma || derived?.lemma || card?.es ||
      verbForm?.infinitive || deckVerb?.infinitive || null,
    // One definite verb choice even when paradigms overlap (fui: ser).
    verbForm, deckVerb, article,
    functionNote: fn, proper: Boolean(opts.proper),
    genderNumber: !opts.proper &&
        (kind === "adjective" ||
          (kind === "noun" || kind === "phrase") &&
          (!card || /^(el|la|los|las|un|una|unos|unas)\s/.test(fold(card.es))))
      ? genderNumber(key.split(" ").at(-1), prevWord) : null,
    endingAnalysis: ending ? ending[1] : null,
  };
}

/** Split passage text into renderable segments: matched deck phrases and
 *  single words are tappable tokens; punctuation/whitespace pass through.
 *  Joining segment texts reproduces the input exactly.
 *  @param {string} text
 *  @returns {Array<{text: string, token?: ReturnType<typeof analyzeToken>}>} */
export function analyzePassage(text) {
  const src = String(text || "");
  // Word spans with offsets, so phrase matching can span single spaces.
  const words = [...src.matchAll(/[\p{L}\p{M}]+(?:['’.-][\p{L}\p{M}]+)*/gu)]
    .map((m) => ({ text: m[0], start: m.index, end: m.index + m[0].length }));
  const segments = [];
  let cursor = 0, prevWord = "";
  for (let i = 0; i < words.length;) {
    // Longest deck phrase starting here (words joined by single spaces).
    let span = 1;
    for (let n = Math.min(MAX_PHRASE_WORDS, words.length - i); n > 1; n--) {
      const slice = words.slice(i, i + n);
      const joined = slice.map((w) => fold(w.text)).join(" ");
      const contiguous = slice.every((w, j) => j === 0 ||
        src.slice(slice[j - 1].end, w.start) === " ");
      if (contiguous && DECK_INDEX.has(joined)) { span = n; break; }
    }
    const first = words[i], last = words[i + span - 1];
    if (first.start > cursor)
      segments.push({ text: src.slice(cursor, first.start) });
    const surface = src.slice(first.start, last.end);
    const before = src.slice(cursor, first.start);
    const hashtag = span === 1 && /[#@]$/.test(before);
    const proper = hashtag || (span === 1 &&
      /^\p{Lu}/u.test(surface) &&
      prevWord !== "" && !/[.!?…\n]/.test(before));
    segments.push({ text: surface,
      token: analyzeToken(surface, prevWord, { proper, hashtag }) });
    prevWord = last.text;
    cursor = last.end;
    i += span;
  }
  if (cursor < src.length) segments.push({ text: src.slice(cursor) });
  return segments;
}

/** Tooltip placement for a tapped passage word: always above the word
 *  (never below it, so the text after the word stays visible and the
 *  page never scrolls down to a detail card). Horizontally centered on
 *  the word, clamped inside the viewport; the arrow keeps pointing at
 *  the word even when the box is clamped. Coordinates are document
 *  (page) coordinates for an absolutely-positioned tooltip, so it
 *  scrolls with the passage. If the word is too close to the top of
 *  the viewport for the box to fit above it, scrollDeltaY is the small
 *  upward scroll that makes room instead of flipping below.
 *  @param {{left:number,top:number,width:number,height:number}} token
 *    token rect in viewport coordinates
 *  @param {{width:number,height:number}} tip tooltip size
 *  @param {{width:number,scrollX:number,scrollY:number}} view
 *  @returns {{left:number,top:number,arrowX:number,scrollDeltaY:number}} */
export function tooltipAbove(token, tip, view, gap = 10, margin = 8) {
  const centerX = token.left + token.width / 2;
  const maxLeft = Math.max(margin, view.width - tip.width - margin);
  const left = Math.min(Math.max(centerX - tip.width / 2, margin), maxLeft);
  const arrowX = Math.min(Math.max(centerX - left, 16),
    Math.max(16, tip.width - 16));
  const topViewport = token.top - gap - tip.height;
  const scrollDeltaY = topViewport < margin ? topViewport - margin : 0;
  return {
    left: left + view.scrollX,
    // After scrolling by scrollDeltaY the word moves down by that much,
    // so in document coordinates the box top is unchanged.
    top: topViewport + view.scrollY,
    arrowX, scrollDeltaY,
  };
}
