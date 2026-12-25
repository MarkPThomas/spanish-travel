import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { IG_AUTHORS, IG_POSTS, analyzePassage, analyzeToken, fold,
  tooltipAbove }
  from "../read.js";
import { buildSession } from "../learn.js";
import { DECK } from "../deck.js";
import { GRAMMAR_CARDS } from "../grammar.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const T0 = 1_700_000_000_000;

test("IG samples: 12 posts each, corrected handles, linked not copied", () => {
  assert.equal(IG_POSTS.length, 36);
  for (const a of IG_AUTHORS)
    assert.equal(IG_POSTS.filter((p) => p.author === a.id).length, 12, a.id);
  assert.deepEqual(IG_AUTHORS.map((a) => a.handle),
    ["@octavio.s.o", "@e_suarezvalladolid", "@agusbuscaglia_"]);
  assert.match(IG_AUTHORS[1].note, /Ecuadorian/);
  assert.match(IG_AUTHORS[2].note, /permission/);
  const urls = IG_POSTS.map((p) => p.url);
  assert.equal(new Set(urls).size, 36);
  for (const p of IG_POSTS) {
    assert.match(p.url, /^https:\/\/www\.instagram\.com\/(p|reel)\//);
    assert.ok(p.theme && p.focus && p.vocab.length >= 2, p.url);
    assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("analyzePassage reproduces input exactly, longest phrase wins", () => {
  const text = "Buenas noches. Dormimos en el campamento base, " +
    "¿vale? ¡La cumbre!";
  const segs = analyzePassage(text);
  assert.equal(segs.map((s) => s.text).join(""), text);
  const tokens = segs.filter((s) => s.token).map((s) => s.text);
  assert.ok(tokens.includes("Buenas noches"));
  assert.ok(tokens.includes("el campamento base"));
  assert.ok(!tokens.includes("campamento"), "phrase beats single word");
});

test("drill-down: known verb, deck verb form, noun gender, function word", () => {
  const tengo = analyzeToken("tengo");
  assert.equal(tengo.kind, "verb");
  assert.equal(tengo.verbForm.infinitive, "tener");
  assert.equal(tengo.verbForm.person, "yo");
  const llega = analyzeToken("llega");
  assert.equal(llega.kind, "verb");
  assert.equal(llega.deckVerb.infinitive, "llegar");
  assert.match(llega.deckVerb.personLabel, /él/);
  const cumbre = analyzeToken("cumbre", "la");
  assert.equal(cumbre.kind, "noun");
  assert.equal(cumbre.card.en, "the summit");
  assert.equal(cumbre.genderNumber, "feminine singular");
  assert.equal(analyzeToken("la").article, "feminine singular");
  assert.match(analyzeToken("porque").functionNote, /because/);
  // Definite choice, known or not: no possible/guess hedging anywhere.
  const facturadas = analyzeToken("facturadas");
  assert.equal(facturadas.kind, "adjective");
  assert.match(facturadas.endingAnalysis, /Past participle/);
  assert.equal(facturadas.genderNumber, "feminine plural");
  const quito = analyzePassage("Llega a Quito mañana.")
    .find((seg) => seg.text === "Quito").token;
  assert.equal(quito.kind, "noun");
  assert.equal(quito.proper, true);
  assert.equal(analyzeToken("fui").verbForm.infinitive, "ser",
    "one definite choice when paradigms overlap");
  const readJs = read("read.js"), appJs = read("app.js");
  for (const hedge of ["possible form", "Ending guess", "not in deck yet",
    "(by ending)", "is likely"])
    assert.ok(!readJs.includes(hedge) && !appJs.includes(hedge), hedge);
  assert.equal(fold("¿Dónde está el niño?"), "donde esta el niño");
});

test("tooltip definitions restored for inflected OCR forms", () => {
  // Plural/gendered/participle/conjugated surfaces resolve to their
  // lemma's definition instead of ending-only grammar with no meaning.
  const cases = [
    ["montañas", "noun", "the mountain"],
    ["grietas", "noun", "the crevasse"],
    ["maletas", "noun", "the suitcase"],
    ["vientos", "noun", "the wind"],
    ["despejada", "adjective", "clear (sky)"],
    ["hermosos", "adjective", "beautiful"],
    ["salvajes", "adjective", "wild"],
    ["reales", "adjective", "real / royal"],
    ["fuertes", "adjective", "strong"],
    ["facturadas", "adjective", "to check luggage"],
    ["cubiertas", "adjective", "covered"],
    ["falten", "verb", "to be missing / to lack"],
    ["esperando", "verb", "to wait / to hope"],
    ["necesito", "verb", "to need"],
    ["hospeda", "verb", "to stay / to lodge"],
    ["noche", "noun", "night"],
    ["cumbre", "noun", "the summit"],
    ["tengo", "verb", "to have"],
    ["está", "verb", "to be (state/place)"],
    ["están", "verb", "to be (state/place)"],
    // Everyday caption words outside the deck (Dec 18: definitions
    // still mostly missing on real OCR text).
    ["jornada", "noun", "day / day's journey"],
    ["increíble", "adjective", "incredible / amazing"],
    ["grandes", "adjective", "big / great"],
    ["disfrutando", "verb", "to enjoy"],
    ["hicieron", "verb", "to do / to make"],
    ["experiencia", "noun", "experience"],
    ["cambiara", "verb", "to change"],
    ["siguió", "verb", "to follow / to continue"],
    ["tiñó", "verb", "to dye / to tinge"],
    ["amanecimos", "verb", "to dawn / to wake up at dawn"],
    ["felicitaciones", "noun", "congratulation"],
    ["mejores", "adjective", "better / best"],
  ];
  for (const [word, kind, definition] of cases) {
    const token = analyzeToken(word);
    assert.equal(token.kind, kind, word);
    assert.equal(token.definition, definition, word);
  }
  // Every token in the sample OCR passages carries a definition.
  for (const text of [
    "Que no nos falten las ganas de subir. La cumbre está despejada " +
      "y el glaciar tiene grietas, pero la cordada llega al " +
      "campamento base antes del atardecer.",
    "Los glaciares ecuatoriales son hermosos, salvajes y reales. " +
      "Se experimentan, no solo se ven.",
    "¿Me está esperando el conductor? Necesito ir al hotel donde " +
      "se hospeda Serhiy. Tengo dos maletas facturadas.",
    "Las montañas están cubiertas de nieve y los vientos son " +
      "fuertes durante la noche.",
    // Realistic IG-caption Spanish, not deck-curated text.
    "Una jornada increíble en la montaña, compartiendo con grandes " +
      "amigos y disfrutando de cada momento. Gracias a todos los que " +
      "hicieron posible esta experiencia inolvidable.",
    "Felicitaciones a todo el equipo por el esfuerzo, la paciencia " +
      "y la buena onda durante la travesía. Sin duda, una de las " +
      "mejores salidas del año.",
  ]) {
    const tokens = analyzePassage(text).filter((s) => s.token);
    assert.ok(tokens.length > 5, text);
    assert.deepEqual(tokens.filter((s) => !s.token.definition)
      .map((s) => s.text), [], text);
  }
  // Accents decide function vs verb; se ven is ver, bare ven is venir.
  assert.equal(analyzeToken("se").kind, "function");
  assert.match(analyzeToken("se").definition, /reflexive/);
  assert.equal(analyzeToken("sé").definition, "to know (facts)");
  assert.equal(analyzeToken("esta").kind, "function");
  assert.equal(analyzeToken("este").kind, "function");
  assert.equal(analyzeToken("este", "el").definition, "east");
  assert.equal(analyzeToken("ven", "se").definition, "to see");
  assert.equal(analyzeToken("ven").definition, "to come");
  assert.match(analyzeToken("nos").definition, /us\/to us/);
  assert.match(analyzeToken("la").definition, /article/);
  // Tooltip leads with the definition, not buried grammar/category.
  const app = read("app.js");
  assert.match(app, /<strong>Definition:<\/strong>/);
  assert.ok(app.indexOf("Definition:</strong>") <
    app.indexOf("Category: ${esc(c.category)}"));
});

test("OCR definitions: broad lexicon + morphology, corpus fully defined", () => {
  const cases = [
    // Function words / demonstratives / pronouns / question words.
    ["esto", "function", /this/], ["eso", "function", /that/],
    ["estas", "function", /these/], ["esos", "function", /those/],
    ["aquella", "function", /that over there/],
    ["mío", "function", /mine/], ["conmigo", "function", /with me/],
    ["algo", "function", /something/], ["nada", "function", /nothing/],
    ["alguien", "function", /someone/], ["nadie", "function", /nobody/],
    ["cualquiera", "function", /any/], ["quién", "function", /who/],
    ["cuál", "function", /which/], ["así", "function", /like this/],
    ["todavía", "function", /still/], ["despacio", "function", /slowly/],
    ["dentro", "function", /inside/], ["encima", "function", /on top/],
    ["ojalá", "function", /hopefully/], ["quizás", "function", /perhaps/],
    ["además", "function", /besides/], ["sus", "function", /their/],
    // Stem changes and orthographic alternations.
    ["duele", "verb", /hurt/], ["empieza", "verb", /begin/],
    ["calienta", "verb", /heat/], ["cuesta", "verb", /cost/],
    ["huele", "verb", /smell/], ["mide", "verb", /measure/],
    ["compite", "verb", /compete/], ["pide", "verb", /ask for/],
    ["repite", "verb", /repeat/], ["sonríe", "verb", /smile/],
    ["tiñe", "verb", /dye/], ["construye", "verb", /build/],
    ["construyeron", "verb", /build/], ["cayó", "verb", /fall/],
    ["leyeron", "verb", /read/], ["busqué", "verb", /look for/],
    ["llegué", "verb", /arrive/], ["empecé", "verb", /begin/],
    ["conozco", "verb", /know/], ["elijo", "verb", /choose/],
    ["sigo", "verb", /follow/],
    // Future, conditional, subjunctive, vos.
    ["hablaré", "verb", /speak/], ["comerá", "verb", /eat/],
    ["vivirá", "verb", /live/], ["hablaría", "verb", /speak/],
    ["comería", "verb", /eat/], ["tendrá", "verb", /have/],
    ["diría", "verb", /say/], ["podrá", "verb", /able/],
    ["coma", "verb", /eat/], ["hable", "verb", /speak/],
    ["hables", "verb", /speak/], ["comamos", "verb", /eat/],
    ["haga", "verb", /do/], ["diga", "verb", /say/],
    ["sepa", "verb", /know/], ["salga", "verb", /leave/],
    ["venga", "verb", /come/], ["ponga", "verb", /put/],
    ["traiga", "verb", /bring/], ["oiga", "verb", /hear/],
    ["tenés", "verb", /have/], ["querés", "verb", /want/],
    ["andá", "verb", /go/], ["mirá", "verb", /look/],
    // Irregular preterites, gerunds, participles, imperatives.
    ["hubo", "verb", /have|there/], ["dije", "verb", /say/],
    ["traje", "verb", /bring/], ["conduje", "verb", /drive/],
    ["anduve", "verb", /walk/], ["supe", "verb", /know/],
    ["vine", "verb", /come/], ["diciendo", "verb", /say/],
    ["viniendo", "verb", /come/], ["pudiendo", "verb", /able/],
    ["durmiendo", "verb", /sleep/], ["pidiendo", "verb", /ask for/],
    ["siguiendo", "verb", /follow/], ["leyendo", "verb", /read/],
    ["oyendo", "verb", /hear/], ["cayendo", "verb", /fall/],
    ["trayendo", "verb", /bring/], ["yendo", "verb", /go/],
    ["hecho", "verb", /do/], ["puesto", "verb", /put/],
    ["escrito", "verb", /write/], ["abierto", "verb", /open/],
    ["vuelto", "verb", /return/], ["muerto", "verb", /die/],
    ["resuelto", "verb", /solve/], ["descubierto", "verb", /discover/],
    ["mantén", "verb", /maintain/],
    // Attached clitic pronouns.
    ["ponte", "verb", /put/], ["pásame", "verb", /pass/],
    ["dame", "verb", /give/], ["dime", "verb", /say/],
    ["lléveme", "verb", /carry/], ["estírate", "verb", /stretch/],
    ["levantarme", "verb", /lift/], ["conocerle", "verb", /know/],
    ["diciéndole", "verb", /say/], ["golpearlo", "verb", /hit/],
    ["verte", "verb", /see/], ["aclimatarnos", "verb", /acclimatize/],
    ["orientarme", "verb", /orient/], ["relajarme", "verb", /relax/],
    // OCR ñ loss.
    ["montana", "noun", /mountain/], ["nino", "noun", /child/],
    ["senor", "noun", /man/], ["manana", "function", /tomorrow|morning/],
    // Numbers, diminutives, superlatives, -mente, prefixes.
    ["sesenta", "noun", /60/], ["veintitrés", "noun", /23/],
    ["doscientos", "noun", /200/], ["ochenta", "noun", /80/],
    ["quinientos", "noun", /500/], ["trescientos", "noun", /300/],
    ["veintiocho", "noun", /28/], ["casita", "noun", /little.*casa/],
    ["perrito", "noun", /little.*perro/],
    ["momentito", "noun", /little.*momento/],
    ["despacito", "adverb", /slowly/],
    ["chiquito", "noun", /little.*chico/],
    ["altísimo", "adjective", /very/],
    ["grandísima", "adjective", /very/],
    ["buenísimo", "adjective", /very/],
    ["riquísima", "adjective", /very/],
    ["orgullosamente", "adverb", /orgulloso/],
    ["desconocido", "adjective", /unknown/],
    ["imposible", "adjective", /impossible/],
    ["irregular", "adjective", /irregular/],
    ["rehacer", "verb", /redo/], ["releer", "verb", /again/],
    // Everyday lemmas outside the deck + places + English fallback.
    ["persona", "noun", /person/], ["hombre", "noun", /man/],
    ["mujer", "noun", /woman/], ["familia", "noun", /family/],
    ["madre", "noun", /mother/], ["pueblo", "noun", /town/],
    ["tienda", "noun", /shop|tent/], ["hora", "noun", /hour/],
    ["clima", "noun", /weather/], ["primavera", "noun", /spring/],
    ["otoño", "noun", /autumn/], ["invierno", "noun", /winter/],
    ["verano", "noun", /summer/], ["humildad", "noun", /humility/],
    ["guardaparque", "noun", /park ranger/],
    ["ecuador", "noun", /Ecuador/], ["quito", "noun", /Quito/],
    ["summit", "noun", /English.*cumbre/],
    ["mountains", "noun", /English.*montañas/],
    ["climbing", "noun", /English.*escalada/],
    ["unforgettable", "adjective", /English.*inolvidable/],
    ["ASEGUIM", "noun", /Mountain Guides/],
  ];
  for (const [word, kind, definition] of cases) {
    const token = analyzeToken(word);
    assert.equal(token.kind, kind, word);
    assert.match(token.definition || "", definition, word);
  }
  // False-positive guards: neutral words are not slang/idiom cards,
  // and huele is oler, not huir via a phantom clitic.
  assert.equal(analyzeToken("casa").definition, "house / home");
  assert.equal(analyzeToken("estar").definition, "to be (state/place)");
  assert.equal(analyzeToken("huele").lemma, "oler");
  assert.equal(analyzeToken("pásame").lemma, "pasar");
  // Every token in every deck example sentence carries a definition:
  // the app's own corpus was 621/5889 definitionless before this round.
  const corpus = analyzePassage(DECK.map((c) => c.example || "").join(" "))
    .filter((s) => s.token);
  assert.ok(corpus.length > 5000);
  assert.deepEqual(corpus.filter((s) => !s.token.definition)
    .map((s) => s.text), []);
  // Realistic bilingual caption text, not deck-curated.
  for (const text of [
    "Una jornada increíble en la cordillera, compartiendo con grandes " +
      "amigos y disfrutando de cada momento. Salimos de madrugada, " +
      "caminamos despacito por la morrena y llegamos a la cumbre " +
      "cuando el sol tiñó las montañas de oro.",
    "Después de varios días de aclimatación, el grupo alcanzó el " +
      "campamento alto. Hubo viento fuerte, nieve dura y " +
      "temperaturas bajo cero, pero la vista desde arriba fue " +
      "espectacular. Mañana intentaremos la cumbre si el pronóstico " +
      "mejora; si no, bajaremos al refugio.",
    "Qué lindo volver a estos lugares que nos enseñan paciencia, " +
      "humildad y respeto por la montaña. Cada paso cuenta, cada " +
      "respiración importa y cada compañero suma.",
    "The strength of the team, the silence of the mountains and " +
      "the first light over the glacier made this summit " +
      "unforgettable. Congratulations to everyone who joined.",
    "Estábamos cansadísimos, pero contentos. La casita del refugio " +
      "estaba calentita, la sopa estaba riquísima y afuera nevaba " +
      "despacito. Hoy toca descansar, hidratarse y dormir temprano.",
  ]) {
    const tokens = analyzePassage(text).filter((s) => s.token);
    assert.deepEqual(tokens.filter((s) => !s.token.definition)
      .map((s) => s.text), [], text);
  }
  // Hashtags/handles define as names instead of going blank.
  const tagged = analyzePassage("Llega a Quito #mountainlife @octavio.s.o")
    .filter((s) => s.token);
  assert.deepEqual(tagged.filter((s) => !s.token.definition)
    .map((s) => s.text), []);
});

test("flashcard category mode: session stays in the chosen category", () => {
  const all = [...DECK, ...GRAMMAR_CARDS];
  for (const category of ["colors", "mountaineering", "cussing", "grammar"]) {
    const session = buildSession(all, {}, T0, 10, { category });
    assert.ok(session.length > 0, category);
    assert.ok(session.every((e) => e.card.category === category), category);
  }
  const mixed = buildSession(all, {}, T0, 10, { category: "" });
  assert.ok(new Set(mixed.map((e) => e.card.category)).size > 1,
    "empty category stays mixed");
});

test("UI wiring: category picker, Read tab OCR + IG, SW v17 precaches read.js", () => {
  const html = read("index.html"), app = read("app.js"), sw = read("sw.js");
  for (const id of ["review-category", "btn-new-session", "view-read",
    "ocr-file", "ocr-preview", "ocr-status", "read-text",
    "btn-read-analyze", "read-output", "read-detail", "ig-author",
    "ig-posts"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /data-view="read"/);
  assert.match(html, /Submit screenshot/);
  assert.match(html, /Instagram alpine samples/);
  assert.match(app, /from "\.\/read\.js"/);
  assert.match(app, /category: reviewCategory/);
  assert.match(app, /from "\.\/ocr\.js"/);
  assert.match(app, /analyzePassage\(text\)/);
  assert.match(app, /safe\(renderIgPosts\);/);
  assert.match(sw, /spanish-app-v73/);
  assert.ok(sw.includes('"read.js"'));
});

test("word detail is a tooltip always above the word, no scroll-away", () => {
  const view = { width: 390, scrollX: 0, scrollY: 600 };
  const tip = { width: 340, height: 180 };
  // Mid-passage word: box sits above it, arrow centered on the word.
  const mid = tooltipAbove({ left: 170, top: 400, width: 50, height: 24 },
    tip, view);
  assert.equal(mid.top + tip.height, 400 + 600 - 10, "box bottom above word");
  assert.equal(mid.scrollDeltaY, 0);
  assert.equal(mid.left + mid.arrowX, 195, "arrow points at word center");
  // Word at the left edge: box clamps in, arrow still points at it.
  const edge = tooltipAbove({ left: 4, top: 400, width: 40, height: 24 },
    tip, view);
  assert.equal(edge.left, 8);
  assert.equal(edge.left + edge.arrowX, 24);
  // Word near viewport top: never flips below — small scroll makes room.
  const top = tooltipAbove({ left: 170, top: 60, width: 50, height: 24 },
    tip, view);
  assert.ok(top.scrollDeltaY < 0, "scrolls up just enough");
  assert.equal(top.top + tip.height, 60 + 600 - 10, "still above the word");
  const html = read("index.html"), app = read("app.js"), css = read("styles.css");
  assert.match(html, /id="read-detail" class="read-detail" role="dialog"/);
  assert.doesNotMatch(app, /read-detail"\)\.scrollIntoView/);
  assert.match(app, /tooltipAbove\(btn\.getBoundingClientRect\(\)/);
  assert.match(css, /\.read-detail\{position:absolute/);
  assert.match(css, /\.read-detail::after/);
  // Interactive passage text a tad smaller than the old 1.25rem.
  assert.match(css, /\.passage\{font-size:1\.125rem;line-height:1\.65\}/);
});
