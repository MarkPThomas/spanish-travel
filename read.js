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
};

// Common words outside the deck whose definitions the tooltip still
// owes the reader (folded lemma -> [definition, kind]). Deck cards win
// when both exist; conjugated/inflected forms reach these lemmas via
// lemmaCandidates below, so OCR text does not go definitionless just
// because a word is plural, gendered, a participle, or conjugated.
const COMMON_DEFINITIONS = {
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
  fuerza: ["strength / force", "noun"], sueno: ["sleep / dream", "noun"],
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
  semana: ["week", "noun"], ano: ["year", "noun"],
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
  if (/(ar|er|ir)$/.test(first) && !DECK_INDEX.has(first))
    DECK_INDEX.set(first, card);
}
const MAX_PHRASE_WORDS = Math.max(
  ...[...DECK_INDEX.keys()].map((s) => s.split(" ").length));

// Lemma candidates for an inflected surface, most exact first:
// singular/gender variants before verb derivations, so montañas finds
// la montaña (not a phantom verb) and despejada finds despejado.
// Candidates only count when they land on a deck card or a common
// definition — the derivation itself never invents a meaning.
/** @param {string} key folded single word @returns {string[]} */
function lemmaCandidates(key) {
  const out = [];
  const add = (w) => { if (w && w.length >= 2 && !out.includes(w)) out.push(w); };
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
    }
  };
  addVariants(key);
  // Participles and gerunds back to adjective lemma / infinitive.
  for (const base of [key, ...out]) {
    const participle = base.match(/^(.*)(ado|ada|ados|adas|ido|ida|idos|idas)$/);
    if (participle) {
      const [, stem, ending] = participle;
      if (ending.startsWith("a")) { add(stem + "ado"); add(stem + "ar"); }
      else { add(stem + "ido"); add(stem + "er"); add(stem + "ir"); }
    }
    if (/ando$/.test(base)) add(base.slice(0, -4) + "ar");
    if (/iendo$/.test(base)) {
      add(base.slice(0, -5) + "er"); add(base.slice(0, -5) + "ir");
    }
  }
  // Regular conjugation endings back to infinitives (present,
  // preterite, imperfect, subjunctive), reflexive -se included.
  const endings = [
    [/amos$/, ["ar"]], [/emos$/, ["er"]], [/imos$/, ["er", "ir"]],
    [/aban$|abas$|aba$/, ["ar"]], [/ian$|ias$|ia$/, ["er", "ir"]],
    [/aran$|aras$|ara$/, ["ar"]], [/ieran$|ieras$|iera$/, ["er", "ir"]],
    [/aria$|arias$|arian$/, ["ar"]], [/eria$|erias$|erian$/, ["er"]],
    [/iria$|irias$|irian$/, ["ir"]],
    [/aron$/, ["ar"]], [/ieron$/, ["er", "ir"]],
    [/aste$/, ["ar"]], [/iste$/, ["er", "ir"]],
    [/as$/, ["ar"]], [/es$/, ["er", "ir", "ar"]],
    [/a$/, ["ar"]], [/e$/, ["er", "ir", "ar"]],
    [/an$/, ["ar"]], [/en$/, ["er", "ir", "ar"]],
    [/o$/, ["ar", "er", "ir"]], [/i$/, ["er", "ir"]],
  ];
  for (const [re, infinitives] of endings) {
    const m = key.match(re);
    if (!m) continue;
    const stem = key.slice(0, key.length - m[0].length);
    if (stem.length < 2) continue;
    for (const inf of infinitives) { add(stem + inf); add(stem + inf + "se"); }
  }
  return out;
}

/** Deck/common lookup for an inflected word: first candidate that
 *  lands on a card or a common definition wins.
 *  @param {string} key @returns {{lemma: string, card: any,
 *    common: [string, string]|null}|null} */
function lookupLemma(key) {
  for (const candidate of lemmaCandidates(key)) {
    const card = DECK_INDEX.get(candidate) || null;
    const common = COMMON_DEFINITIONS[candidate] || null;
    if (card || common) return { lemma: candidate, card, common };
  }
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
 *  @param {{proper?: boolean}} [opts] */
export function analyzeToken(surface, prevWord = "", opts = {}) {
  const key = fold(surface);
  const lower = surface.toLowerCase();
  // Inflected forms (plurals, gendered adjectives, participles,
  // conjugations) resolve to their lemma's card/definition instead of
  // falling through to ending-only analysis with no meaning.
  const irregularLemma = lower === "sé" ? "saber"
    : key === "ven" ? (fold(prevWord) === "se" ? "ver" : "venir")
    : COMMON_FORMS[key] || null;
  const exactCard = DECK_INDEX.get(key) || null;
  const exactFunction = FUNCTION_WORDS[lower] || null;
  const lemmaHit = !key.includes(" ") && !opts.proper &&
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
  if (["se", "sé", "esta", "este"].includes(lower)) verbForms = [];
  const deckVerb = !verbForms.length && !key.includes(" ")
    ? DECK_VERB_FORMS.get(key) || null : null;
  const article = ARTICLES[key] || null;
  const fn = lower === "sé" ||
      (lower === "este" && ARTICLES[fold(prevWord)])
    ? null
    : FUNCTION_WORDS[lower] ||
      (!verbForms.length ? FUNCTION_WORDS[key] || null : null);
  const ending = !verbForms.length && !deckVerb && !article && !fn &&
      !opts.proper &&
      (!card && !common ||
        /(ando|iendo|ado|ada|ados|adas|ido|ida|idos|idas)$/.test(key))
    ? ENDING_ANALYSES.find(([re]) => re.test(lower))
    : null;
  let kind;
  if (opts.proper) kind = "noun";
  else if (verbForms.length || deckVerb) kind = "verb";
  else if (article || fn) kind = "function";
  // A conjugated form of a common verb is a verb even when a deck
  // noun shares the lemma (amanecimos vs el amanecer).
  else if (common && (!card || (common[1] === "verb" &&
      lemmaHit?.lemma !== key))) kind = common[1];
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
  const definition = opts.proper ? "Proper noun (name)"
    : exactFunction && (!exactCard || ["no", "solo"].includes(key) ||
        (lower === "este" && !ARTICLES[fold(prevWord)]))
      ? exactFunction
    : exactCard?.en ||
      (verbForm ? (verbForm.gloss.startsWith("can")
        ? verbForm.gloss : `to ${verbForm.gloss}`) : null) ||
      common?.[0] || card?.en ||
      fn || (article ? `article — ${article}` : null);
  return {
    surface, kind,
    // A grammar-paradigm verb needs no lemma card beside it (está is
    // estar, not the idiom card that happens to start with estar).
    card: exactCard || deckVerb?.card || (verbForm ? null : card),
    definition, lemma: lemmaHit?.lemma || card?.es ||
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
  const words = [...src.matchAll(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu)]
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
    const proper = span === 1 && /^\p{Lu}/u.test(surface) &&
      prevWord !== "" && !/[.!?…\n]/.test(before);
    segments.push({ text: surface,
      token: analyzeToken(surface, prevWord, { proper }) });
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
