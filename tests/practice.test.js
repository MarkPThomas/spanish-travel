import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { orderQueue, rollPractice, mixedCategoryPool, choicesFor } from "../practice.js";
import { PHRASES } from "../phrases.js";
import { DECK } from "../deck.js";
const it=(id,type,category)=>({id,type,category,es:id,en:"en-"+id});
test("focused blocks, interleaved mixes, ramp blocks then mixes",()=>{
  const items=[it("a1","vocab","food"),it("b1","phrase","travel"),it("a2","vocab","food"),it("b2","phrase","travel"),it("a3","vocab","food"),it("b3","phrase","travel")];
  assert.deepEqual(orderQueue(items,"focused").map(x=>x.id),["a1","a2","a3","b1","b2","b3"]);
  const mix=orderQueue(items,"interleaved");
  for(let i=1;i<mix.length;i++) assert.notEqual(mix[i].category,mix[i-1].category);
  assert.equal(orderQueue(items,"ramp").length,6);
  assert.equal(rollPractice("focused",false),"focused");
  assert.ok(["focused","interleaved","ramp"].includes(rollPractice("focused",true,()=>0.9)));});
test("categories orthogonal: counting/food pools mix types",()=>{
  const food=mixedCategoryPool("food",{cards:DECK,phrases:PHRASES});
  assert.ok(food.some(x=>x.type==="vocab")&&food.some(x=>x.type==="phrase"));
  const mtn=mixedCategoryPool("mountaineering",{cards:DECK,phrases:PHRASES});
  assert.ok(mtn.filter(x=>x.type==="phrase").length>=15);
  for(const x of food.slice(0,20)){const o=choicesFor(x,food,()=>0.3);
    assert.equal(o.length,5);assert.ok(o.includes(x.en));}});
test("UI wiring practice rows both tabs, SW v72",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  assert.equal((html.match(/data-practice=/g)||[]).length,6);
  assert.match(html,/id="phrase-group"/); assert.match(sw,/spanish-app-v95/);
  assert.match(sw,/"practice\.js"/);});
