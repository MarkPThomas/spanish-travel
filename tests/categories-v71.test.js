import test from "node:test"; import assert from "node:assert/strict";
import { DECK, CATEGORIES, CATEGORY_GROUPS } from "../deck.js";
import { phrasesFor } from "../phrases.js";
import { nodeById } from "../graph.js";
import { DOMAINS, CALIBRATOR_BANK } from "../profile.js";
const NEW=["cars","boats","bicycles","motorcycles","snow-ice","clouds","glaciers"];
test("v72 detailed categories: 24 vocab + 5 phrases, domains, graph prereqs",()=>{
  for(const c of NEW){ assert.equal(DECK.filter(x=>x.category===c).length,24,c);
    assert.equal(phrasesFor(c).length,5,c); assert.ok(CATEGORIES.includes(c));
    assert.ok(DOMAINS.includes(c),c);
    assert.deepEqual(CALIBRATOR_BANK.filter(i=>i.domain===c).map(i=>i.difficulty).sort(),[1,2,3,4],c);
    assert.ok(DECK.filter(x=>x.category===c&&/^(el|la|los|las) /.test(x.es)).length>=10,c+" nouns"); }
  for(const c of ["cars","boats","bicycles","motorcycles"]) assert.deepEqual(nodeById(c).requires,["transportation"],c);
  assert.deepEqual(nodeById("snow-ice").requires,["weather","mountain"]);
  assert.deepEqual(nodeById("clouds").requires,["weather"]);
  assert.deepEqual(nodeById("glaciers").requires,["mountain","weather"]);
  const es=DECK.map(x=>x.es);
  for(const w of ["la neviza","la nieve polvo","la escarcha","la rimaya","el corredor","el gendarme de roca","la nube lenticular","el todoterreno","la ciclovía","la moto de cross","el chaleco salvavidas"]) assert.ok(es.includes(w),w);
  const grouped=CATEGORY_GROUPS.flatMap(g=>g.categories);
  for(const c of NEW) assert.equal(grouped.filter(x=>x===c).length,1,c);
});
