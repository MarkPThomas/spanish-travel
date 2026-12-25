import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyGame } from "../gamify.js";
import { GRAPH_NODES, nodeById, nodeStatus, updateGraph, planChain,
  planForGoal, recordRetest, dueRetests, RETEST_INTERVALS_DAYS } from "../graph.js";
const D=86400000, t0=new Date("2026-12-25T12:00:00").getTime();
const master=(g,cats)=>{ for(const c of cats) g.categories[c]={attempts:20,scoreSum:18,lastAt:t0}; return g; };
test("graph shape: examples from Mark",()=>{
  assert.deepEqual(nodeById("alpinism").requires,["travel","weather","mountain"]);
  assert.deepEqual(nodeById("rock-climbing").requires,[]);
  for(const r of ["travel","shopping","urban","food"]) assert.ok(nodeById("tourism").requires.includes(r));
  assert.ok(nodeById("shopping").requires.includes("counting"));
  for(const n of GRAPH_NODES) for(const r of [...n.requires,...n.suggests])
    assert.ok(nodeById(r), `${n.id} -> ${r}`); });
test("locked/suggested/unlocked + completion date",()=>{
  let g=emptyGame();
  assert.equal(nodeStatus(g,nodeById("alpinism")).state,"locked");
  assert.equal(nodeStatus(g,nodeById("rock-climbing")).state,"unlocked");
  assert.equal(nodeStatus(g,nodeById("drinks")).state,"suggested");
  g=master(g,["counting","units"]);
  const up=updateGraph(g,t0); g=up.game;
  assert.ok(up.newly.includes("counting"));
  assert.equal(nodeStatus(g,nodeById("counting")).completedAt,t0);
  assert.equal(nodeStatus(g,nodeById("shopping")).state,"suggested"); });
test("plan chain prerequisites first, organic plan",()=>{
  const chain=planChain("alpinism").map(x=>x.id);
  assert.ok(chain.indexOf("travel")<chain.indexOf("alpinism"));
  assert.ok(chain.indexOf("weather")<chain.indexOf("mountain"));
  assert.equal(chain.at(-1),"alpinism");
  const plan=planForGoal("tourism","speaking",t0);
  assert.equal(plan.units.at(-1).title,"Tourism");
  assert.ok(plan.units.length>=5); });
test("retest fadeout + refresher on weak retest",()=>{
  assert.deepEqual(RETEST_INTERVALS_DAYS,[7,30,90,180,365]);
  let g=master(emptyGame(),["counting","units"]);
  g=updateGraph(g,t0).game;
  assert.equal(dueRetests(g,t0+6*D).length,0);
  assert.equal(dueRetests(g,t0+7*D).length,1);
  let r=recordRetest(g,"counting",9,10,t0+7*D); g=r.game;
  assert.equal(r.passed,true); assert.equal(r.nextLabel,"monthly");
  assert.equal(dueRetests(g,t0+36*D).length,0);
  r=recordRetest(g,"counting",4,10,t0+37*D); g=r.game;
  assert.equal(r.passed,false); assert.ok(r.refresher);
  assert.match(r.refresher.title,/Refresher/);
  assert.equal(g.customPlans.at(-1).title,r.refresher.title);
  assert.equal(r.nextLabel,"weekly"); });
test("UI wiring v67",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  for(const id of ["category-graph","due-retests"]) assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/v67</); assert.match(app,/planForGoal/); assert.match(app,/recordRetest/);
  assert.match(sw,/spanish-app-v67/); assert.match(sw,/"graph\.js"/); });
