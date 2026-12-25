import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLOSED_SETS, CLOSED_ITEMS, setCompletion, completionText } from "../closed.js";
test("closed sets complete denominators",()=>{
  const n=Object.fromEntries(CLOSED_SETS.map(s=>[s.id,s.items.length]));
  assert.deepEqual(n,{alphabet:27,accents:15,counting:33,ordinal:10,days:7,months:12,time:12});
  assert.equal(new Set(CLOSED_ITEMS.map(i=>i.id)).size,CLOSED_ITEMS.length);
  for(const i of CLOSED_ITEMS){assert.equal(i.pattern,"closed");assert.ok(i.es&&i.en&&i.categories.length);}});
test("completion % mature/total",()=>{
  const days=CLOSED_SETS.find(s=>s.id==="days");
  const prog={}; prog[days.items[0].id]={reviews:5,stage:"mature"};
  prog[days.items[1].id]={reviews:1,stage:"young"};
  const c=setCompletion(days,prog);
  assert.deepEqual([c.total,c.seen,c.mature,c.pct],[7,2,1,14]);
  assert.match(completionText(days,prog),/1\/7 mature \(14%\)/);});
test("UI wiring closed sets, SW v65",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  assert.match(html,/id="closed-sets"/); assert.match(html,/v65</);
  assert.match(sw,/spanish-app-v65/); assert.match(sw,/"closed\.js"/);});
