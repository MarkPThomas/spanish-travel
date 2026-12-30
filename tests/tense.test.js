import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TENSE_FOCUS, tensesForFocus } from "../verb-activity.js";
import { PHRASES, tenseOfPhrase, phrasesByTense } from "../phrases.js";
test("tense focus groupings",()=>{
  assert.deepEqual(tensesForFocus("past"),["preterite","imperfect"]);
  assert.deepEqual(tensesForFocus("future"),["future"]);
  assert.deepEqual(tensesForFocus("imperative"),["command"]);
  assert.equal(tensesForFocus("all").length,7);
  assert.equal(tensesForFocus("bogus").length,7);});
test("phrases tagged by tense",()=>{
  assert.equal(tenseOfPhrase("Va a mejorar el clima."),"future");
  assert.equal(tenseOfPhrase("Dormí muy mal anoche."),"past");
  for(const p of PHRASES) assert.ok(p.tense&&p.tenses.includes(p.tense),p.id);
  assert.ok(phrasesByTense("present").length>=50);});
test("UI wiring tense focus, SW v72",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  assert.match(html,/id="verb-tense-focus"/); assert.match(html,/id="phrase-group"/);
  assert.match(html,/v95</); assert.match(sw,/spanish-app-v95/);});
