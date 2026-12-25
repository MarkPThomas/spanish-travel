import test from "node:test"; import assert from "node:assert/strict";
import { DECK, CATEGORIES, CATEGORY_GROUPS } from "../deck.js";
import { PHRASES, phrasesFor } from "../phrases.js";
import { GRAPH_NODES, nodeById } from "../graph.js";
import { DOMAINS, CALIBRATOR_BANK } from "../profile.js";
const byCat=(c)=>DECK.filter(x=>x.category===c);
test("cocktails/ceviche/asado: 24 vocab + 5 phrases each, domains+graph",()=>{
  for(const c of ["cocktails","ceviche","asado"]){
    assert.equal(byCat(c).length,24,c); assert.ok(CATEGORIES.includes(c));
    assert.equal(phrasesFor(c).length,5,c);
    assert.ok(DOMAINS.includes(c),c+" domain");
    assert.deepEqual(CALIBRATOR_BANK.filter(i=>i.domain===c).map(i=>i.difficulty).sort(),[1,2,3,4]);
    const nouns=byCat(c).filter(x=>/^(el|la|los|las) /.test(x.es));
    assert.ok(nouns.length>=10,c+" nouns");
  }
  assert.deepEqual(nodeById("cocktails").requires,["drinks"]);
  assert.deepEqual(nodeById("ceviche").requires,["seafood"]);
  assert.deepEqual(nodeById("asado").requires,["food"]);
  const es=DECK.map(x=>x.es);
  for(const w of ["la leche de tigre","el ají limo","la parrilla","el parrillero","la tira de asado","el fernet con coca","la piscola"])
    assert.ok(es.includes(w),w);
  const grouped=CATEGORY_GROUPS.flatMap(g=>g.categories);
  for(const c of ["cocktails","ceviche","asado"]) assert.equal(grouped.filter(x=>x===c).length,1);
});
