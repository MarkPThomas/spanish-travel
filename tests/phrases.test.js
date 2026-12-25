import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PHRASES, PHRASE_CATEGORIES, phrasesFor, phraseChoices } from "../phrases.js";
test("95 phrases, core 15 + new 5 per category, replies + difficulty",()=>{
  assert.equal(PHRASES.length,95);
  for(const c of PHRASE_CATEGORIES) assert.equal(phrasesFor(c).length,["shopping","drinks","seafood","animals","cocktails","ceviche","asado"].includes(c)?5:15,c);
  assert.equal(new Set(PHRASES.map(p=>p.id)).size,95);
  for(const p of PHRASES){ assert.ok(p.es&&p.en&&p.replyEs&&p.replyEn&&p.situation,p.id);
    assert.ok(p.difficulty>=1&&p.difficulty<=4); }});
test("choose-5 always, includes answer, unique",()=>{
  for(const p of PHRASES){ const o=phraseChoices(p,()=>0.42);
    assert.equal(o.length,5); assert.ok(o.includes(p.en)); assert.equal(new Set(o).size,5); }});
test("UI wiring: Phrases tab, mode rows, SW v66 precache",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  assert.match(html,/data-view="phrases"/); assert.match(html,/id="view-phrases"/);
  assert.match(html,/data-phrase-mode="recall"/); assert.match(html,/v66</);
  assert.ok(html.indexOf('id="phrase-instruction"')<html.indexOf('id="phrase-prompt"'));
  assert.ok(html.indexOf('id="phrase-prompt"')<html.indexOf('data-phrase-mode'));
  assert.match(app,/scoreAttempt\(\{targets,attempt,response,recall\}\)/);
  assert.match(app,/progress\[phraseCurrent\.id\]=review/);
  assert.match(sw,/spanish-app-v66/); assert.match(sw,/"phrases\.js"/);});
