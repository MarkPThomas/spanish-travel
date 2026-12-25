import test from "node:test"; import assert from "node:assert/strict";
import { DECK, CATEGORIES, CATEGORY_GROUPS } from "../deck.js";
import { phrasesFor, PHRASE_CATEGORY_TAGS } from "../phrases.js";
import { nodeById } from "../graph.js";
import { DOMAINS, CALIBRATOR_BANK } from "../profile.js";
test("v72 business: 24 vocab + 5 phrases, prereqs dates-time+currency, shopping tag",()=>{
  assert.equal(DECK.filter(x=>x.category==="business").length,24);
  assert.equal(phrasesFor("business").length,5);
  assert.ok(CATEGORIES.includes("business")); assert.ok(DOMAINS.includes("business"));
  assert.deepEqual(CALIBRATOR_BANK.filter(i=>i.domain==="business").map(i=>i.difficulty).sort(),[1,2,3,4]);
  assert.deepEqual(nodeById("business").requires,["dates-time","currency"]);
  assert.ok(PHRASE_CATEGORY_TAGS.business.includes("shopping"));
  const es=DECK.map(x=>x.es);
  for(const w of ["la firma","el contrato","firmar el contrato","programar una reunión"]) assert.ok(es.includes(w),w);
  assert.equal(CATEGORY_GROUPS.flatMap(g=>g.categories).filter(x=>x==="business").length,1);
});
