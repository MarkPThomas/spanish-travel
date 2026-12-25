import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { emptyGame, recordStudy, skillsForMode, skillProficiency, PLANS,
  makeCustomPlan, planProgress, recordGate, dailyItems, recordDaily,
  notificationDue, dayKey } from "../gamify.js";
const D=86400000, t0=new Date("2026-12-25T12:00:00").getTime();
test("skills separate by mode",()=>{
  assert.deepEqual(skillsForMode("reading","choose"),["reading"]);
  assert.deepEqual(skillsForMode("listening","speak"),["listening","speaking"]);
  assert.deepEqual(skillsForMode("reading","write"),["reading","writing"]);});
test("points, streak bonus, awards",()=>{
  let r=recordStudy(emptyGame(),{points:10,score:1,skills:["reading"],category:"travel",now:t0});
  assert.equal(r.game.streak.current,1); assert.ok(r.game.points>10);
  r=recordStudy(r.game,{points:10,score:1,skills:["writing"],now:t0+D});
  assert.equal(r.game.streak.current,2);
  r=recordStudy(r.game,{points:10,score:0,skills:["speaking"],now:t0+3*D});
  assert.equal(r.game.streak.current,1); assert.equal(r.game.streak.longest,2);
  const prof=skillProficiency(r.game);
  assert.equal(prof.length,4); assert.ok(prof.find(p=>p.skill==="reading").attempts===1);});
test("gate pass advances, fail reviews, repeat anytime",()=>{
  const plan=PLANS[0];
  let r=recordGate(emptyGame(),plan,0,5,8,t0);
  assert.equal(r.passed,false); assert.match(r.message,/review/);
  r=recordGate(r.game,plan,0,7,8,t0);
  assert.equal(r.passed,true); assert.equal(planProgress(r.game,plan).unlocked,1);
  const again=recordGate(r.game,plan,0,8,8,t0);
  assert.equal(again.passed,true); assert.ok(again.bonus>0);});
test("custom plan + daily deterministic + bonus once",()=>{
  const p=makeCustomPlan("Ecuador climbing",["mountaineering","weather"],"speaking",t0);
  assert.equal(p.units.length,2); assert.equal(p.units[0].skill,"speaking");
  const items=Array.from({length:50},(_,i)=>({id:"c"+i}));
  assert.deepEqual(dailyItems(items,"2026-12-25",10),dailyItems(items,"2026-12-25",10));
  assert.notDeepEqual(dailyItems(items,"2026-12-25",10),dailyItems(items,"2026-12-26",10));
  let r=recordDaily(emptyGame(),8,10,t0); assert.ok(r.bonus>0);
  r=recordDaily(r.game,10,10,t0); assert.equal(r.bonus,0);});
test("notification due logic",()=>{
  const now=new Date("2026-12-25T09:00:00");
  assert.equal(notificationDue({enabled:true,time:"08:00",intervalHours:24,lastNotified:null},now),true);
  assert.equal(notificationDue({enabled:false,time:"08:00"},now),false);
  assert.equal(notificationDue({enabled:true,time:"10:00"},now),false);});
test("UI wiring v65",()=>{
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
  const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
  for(const id of ["game-summary","btn-daily","skill-proficiency","lesson-plans",
    "custom-plan-name","notify-enabled","toast"]) assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/v65</); assert.match(app,/recordGate/); assert.match(app,/Notification/);
  assert.match(sw,/spanish-app-v65/); assert.match(sw,/"gamify\.js"/);});
