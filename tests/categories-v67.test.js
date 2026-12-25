import test from "node:test"; import assert from "node:assert/strict";
import { DECK, CATEGORIES, CATEGORY_GROUPS } from "../deck.js";
import { phrasesFor } from "../phrases.js";
import { nodeById } from "../graph.js";
import { DOMAINS, CALIBRATOR_BANK } from "../profile.js";
const NEW=["geography","entertainment","dancing","anatomy","stem","fruits","vegetables","measurements","currency","transportation","water","sea-animals","land-animals","birds","insects","buildings","relations","positional","comparative"];
test("v71 categories: 24 vocab + 5 phrases, domains, graph prereqs",()=>{
  for(const c of NEW){ assert.equal(DECK.filter(x=>x.category===c).length,24,c);
    assert.equal(phrasesFor(c).length,5,c); assert.ok(CATEGORIES.includes(c));
    assert.ok(DOMAINS.includes(c),c);
    assert.deepEqual(CALIBRATOR_BANK.filter(i=>i.domain===c).map(i=>i.difficulty).sort(),[1,2,3,4],c);
    if(!["positional","comparative"].includes(c)) assert.ok(DECK.filter(x=>x.category===c&&/^(el|la|los|las) /.test(x.es)).length>=10,c+" nouns"); }
  assert.equal(DECK.filter(x=>x.category==="sports").length,45);
  assert.equal(phrasesFor("sports").length,5);
  assert.deepEqual(nodeById("sports").requires,["anatomy"]);
  assert.deepEqual(nodeById("dancing").requires,["anatomy","entertainment"]);
  assert.deepEqual(nodeById("measurements").requires,["counting"]);
  assert.deepEqual(nodeById("currency").requires,["counting"]);
  assert.deepEqual(nodeById("fruits").requires,["food"]);
  assert.deepEqual(nodeById("vegetables").requires,["food"]);
  assert.deepEqual(nodeById("water").requires,["geography"]);
  assert.deepEqual(nodeById("transportation").requires,["travel"]);
  for(const c of ["sea-animals","land-animals","birds","insects"]) assert.deepEqual(nodeById(c).requires,["animals"],c);
  assert.deepEqual(nodeById("buildings").requires,["architecture"]);
  const es=DECK.map(x=>x.es);
  for(const w of ["el litoral","la cueca","la columna vertebral","el peso chileno","el grado Fahrenheit","la maracuyá","el fréjol","el mototaxi del pueblo","las vías del tren","la bahía tranquila","los rápidos"]) assert.ok(es.includes(w),w);
  const grouped=CATEGORY_GROUPS.flatMap(g=>g.categories);
  for(const c of NEW) assert.equal(grouped.filter(x=>x===c).length,1,c);
});
