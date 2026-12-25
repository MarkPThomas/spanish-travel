import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { VERB_TENSES, VERB_MODES, VERB_MATRIX, VERB_PERSON_HINTS,
  conjugateVerb,
  verbParadigm, verbChips, verbPool, vocabChoices, createVerbState,
  answerVocab, setVerbAnswer, submitVerbTense, verbTenseProgress }
  from "../verb-activity.js";
import { DECK } from "../deck.js";
import { isDoubleTap } from "../learn.js";

const read = (name) =>
  readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const html = read("index.html"), app = read("app.js"), sw = read("sw.js");

test("verb conjugation: regular, stem-change, irregular, reflexive", () => {
  assert.deepEqual(verbParadigm("hablar", "present"),
    { yo: "hablo", tu: "hablas", vos: "hablás", usted: "habla",
      nosotros: "hablamos", ustedes: "hablan" });
  assert.deepEqual(verbParadigm("hablar", "command"),
    { yo: null, tu: "habla", vos: "hablá", usted: "hable",
      nosotros: null, ustedes: null });
  assert.equal(conjugateVerb("tener", "present", "yo"), "tengo");
  assert.equal(conjugateVerb("querer", "present", "vos"), "querés");
  assert.equal(conjugateVerb("pedir", "present", "yo"), "pido");
  assert.equal(conjugateVerb("pedir", "preterite", "usted"), "pidió");
  assert.equal(conjugateVerb("sentirse", "present", "yo"), "me siento");
  assert.equal(conjugateVerb("sentirse", "preterite", "ustedes"),
    "se sintieron");
  assert.equal(conjugateVerb("levantarse", "command", "tu"), "levántate");
  assert.equal(conjugateVerb("levantarse", "command", "vos"), "levantate");
  assert.equal(conjugateVerb("levantarse", "command", "usted"), "levántese");
  assert.equal(conjugateVerb("construir", "present", "yo"), "construyo");
  assert.equal(conjugateVerb("construir", "preterite", "usted"), "construyó");
  assert.equal(conjugateVerb("empezar", "preterite", "yo"), "empecé");
  assert.equal(conjugateVerb("empezar", "subjunctive", "yo"), "empiece");
  assert.equal(conjugateVerb("seguir", "present", "yo"), "sigo");
  assert.equal(conjugateVerb("seguir", "subjunctive", "vos"), "sigas");
  assert.equal(conjugateVerb("crecer", "present", "yo"), "crezco");
  assert.equal(conjugateVerb("leer", "preterite", "tu"), "leíste");
  assert.equal(conjugateVerb("teñir", "preterite", "usted"), "tiñó");
  assert.equal(conjugateVerb("hablar", "future", "yo"), "voy a hablar");
  assert.equal(conjugateVerb("hablar", "conditional", "yo"), "hablaría");
  assert.equal(conjugateVerb("ir", "command", "vos"), "andá");
  assert.equal(conjugateVerb("salir", "command", "usted"), "salga");
  // Every pool verb conjugates in every tense/person cell that exists.
  for (const verb of verbPool(DECK))
    for (const tense of VERB_TENSES)
      for (const [person, form] of
        Object.entries(verbParadigm(verb.es, tense)))
        assert.ok(form === null || form.length > 1,
          `${verb.es} ${tense} ${person}`);
});

test("verb activity: vocab gate unlocks matrix, tenses save/submit separately", () => {
  const pool = verbPool(DECK);
  assert.ok(pool.length > 100);
  assert.equal(pool[0].es, "hablar"); // common verbs first
  assert.ok(!pool.some((v) => ["ayer", "par", "impar"].includes(v.es)));
  assert.ok(!pool.some((v) => v.category === "idioms"));
  const verb = pool[0];
  const choices = vocabChoices(verb, pool);
  assert.equal(choices.length, 5);
  assert.ok(choices.includes(verb.en));
  const state = createVerbState(verb);
  assert.equal(state.vocab.unlocked, false);
  assert.equal(answerVocab(state, verb, "to eat"), false);
  assert.equal(state.vocab.unlocked, false); // wrong: matrix stays locked
  assert.equal(answerVocab(state, verb, verb.en), true);
  assert.equal(state.vocab.unlocked, true);
  // 3x3 matrix transposed: 1st/2nd/3rd person rows x singular (left)
  // / plural (right) columns, all six persons present (tú+vos share
  // 2nd singular).
  assert.deepEqual(VERB_MATRIX.map((row) => row.label),
    ["1st person", "2nd person", "3rd person"]);
  assert.ok(VERB_MATRIX.every((row) => row.cells.length === 2));
  // Singular left column, plural right column.
  assert.deepEqual(VERB_MATRIX.map((row) => row.cells[0]),
    [["yo"], ["tu", "vos"], ["usted"]]);
  assert.deepEqual(VERB_MATRIX.map((row) => row.cells[1]),
    [["nosotros"], ["ustedes"], ["ustedes"]]);
  assert.deepEqual(VERB_MATRIX.flatMap((r) => r.cells.flat()).sort(),
    ["nosotros", "tu", "usted", "ustedes", "ustedes", "vos", "yo"]);
  // Fill present, switch to preterite, fill, switch back: no loss.
  setVerbAnswer(state, "present", "yo", "hablo");
  setVerbAnswer(state, "present", "tu", "hablas");
  setVerbAnswer(state, "preterite", "yo", "hablé");
  assert.equal(state.tenses.present.answers.yo, "hablo");
  assert.equal(state.tenses.preterite.answers.yo, "hablé");
  // Submit present separately; preterite draft untouched.
  setVerbAnswer(state, "present", "vos", "hablas"); // accent miss
  const submitted = submitVerbTense(state, verb, "present");
  assert.equal(submitted.total, 6);
  assert.equal(submitted.correct, 2);
  assert.equal(submitted.results.vos.accentOnly, true);
  assert.equal(submitted.results.vos.answer, "hablás");
  assert.equal(state.tenses.preterite.submitted, null);
  assert.equal(verbTenseProgress(state, "preterite").filled, 1);
  // Editing a submitted cell clears only that verdict.
  setVerbAnswer(state, "present", "vos", "hablás");
  assert.equal(state.tenses.present.submitted.results.vos, undefined);
  assert.ok(state.tenses.present.submitted.results.yo);
  // Aided chips contain every correct form plus distractors.
  const chips = verbChips("hablar", "present").map((c) => c.form);
  for (const form of ["hablo", "hablas", "hablás", "habla", "hablamos",
    "hablan"]) assert.ok(chips.includes(form), form);
  assert.ok(chips.length > 6);
  assert.deepEqual(VERB_MODES, ["aided", "write", "speak"]);
  // Unanswered cells hint whose form to produce, in English.
  assert.deepEqual(VERB_PERSON_HINTS, { yo: "I", tu: "you",
    vos: "you (vos)", usted: "you / he / she", nosotros: "we",
    ustedes: "you all / they" });
});

test("verb activity UI wiring: gate, matrix, drag/drop, speak, persistence", () => {
  assert.match(html, /id="verb-activity"/);
  assert.match(html, /id="verb-vocab-choices"/);
  assert.match(html, /id="verb-matrix"/);
  assert.match(html, /id="verb-chips"/);
  assert.match(html, /id="verb-save"/);
  assert.match(html, /id="verb-submit"/);
  assert.match(html, /id="verb-prev"/);
  assert.match(html, /id="verb-next"/);
  assert.match(app, /spanish-verb-activity-v1/);
  assert.match(app, /answerVocab\(state, verb, attempt\)/);
  assert.match(app, /verb-matrix-wrap"\)\.hidden = !state\.vocab\.unlocked/);
  assert.match(app, /draggable="true"/);
  assert.match(app, /addEventListener\("dragstart"/);
  assert.match(app, /addEventListener\("drop"/);
  assert.match(app, /data-verb-chip/); // tap chip then tap cell too
  assert.match(app, /data-verb-input/); // text entry
  assert.match(app, /data-verb-speak/); // tap to speak
  assert.match(app, /\$\{hint\} — drop here/); // aided hint
  assert.match(app, /\$\{hint\} — tap to speak/); // speak hint
  assert.match(app, /placeholder="\$\{hint\}"/); // text-entry hint
  assert.match(app, /listenOnce\(ttsLocale\(settings\.dialect\)\)/);
  assert.match(app, /submitVerbTense\(currentVerbState\(\), currentVerb\(\), verbActivity\.tense\)/);
  assert.match(app, /safe\(renderVerbActivity\)/);
  assert.match(app,
    /<th><\/th><th>Singular<\/th><th>Plural<\/th>/); // singular left
  assert.doesNotMatch(app,
    /<th>1st person<\/th><th>2nd person<\/th><th>3rd person<\/th>/);
  assert.match(sw, /verb-activity\.js/);
  assert.match(sw, /spanish-app-v65/);
});

test("verb definition: single tap selects, submit or double-tap checks", () => {
  // Same fast path as flashcards/fill-blank: same choice within 500 ms.
  assert.equal(isDoubleTap({ option: "to speak", at: 1000 },
    "to speak", 1500), true);
  assert.equal(isDoubleTap({ option: "to speak", at: 1000 },
    "to speak", 1501), false); // slow repeat only keeps selection
  assert.equal(isDoubleTap({ option: "to speak", at: 1000 },
    "to eat", 1100), false); // different choice only changes selection
  // Single tap selects/highlights and counts no try: the click handler
  // checks only on double-tap, never unconditionally.
  assert.match(app, /isDoubleTap\(lastVerbVocabTap, btn\.dataset\.vocabChoice, now\)/);
  assert.match(app, /selectedVerbVocabChoice = btn\.dataset\.vocabChoice/);
  assert.match(app, /if \(submit\) checkVerbVocab\(btn\.dataset\.vocabChoice\)/);
  assert.doesNotMatch(app,
    /if \(btn\) checkVerbVocab\(btn\.dataset\.vocabChoice\);/);
  // Submit answer checks the selected choice (typed meaning wins when
  // present; typing clears the selection, selecting clears the typing).
  assert.match(html, />Submit answer<\/button>/);
  assert.match(html, /Tap the answer; double-tap to submit/);
  assert.match(app, /selectedVerbVocabChoice\)\);/);
  assert.match(app, /class="\$\{choice === selectedVerbVocabChoice \? "active"/);
  const css = read("styles.css");
  assert.match(css, /#verb-vocab-choices button\.active/);
  assert.match(css, /#verb-vocab-choices button\{touch-action:manipulation/);
});
