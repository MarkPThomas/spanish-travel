import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BANDS, BAND_INFO, CATEGORY_BAND, categoryBand, itemBand, bandPool,
  levelTestItems, gradeLevelTest, recordCefrResult, estimateBand, NOT_OFFICIAL } from "../cefr.js";
import { DECK, CATEGORIES } from "../deck.js";
import { PHRASES } from "../phrases.js";
import { lexicalDifficulty } from "../session-mode.js";
test("CEFR A1-C2, DELE each level, SIELE to C1", () => {
  assert.deepEqual(BANDS, ["A1","A2","B1","B2","C1","C2"]);
  for (const b of BANDS) { assert.match(BAND_INFO[b].dele, /DELE/);
    for (const s of ["reading","writing","listening","speaking"]) assert.ok(BAND_INFO[b].canDo[s]); }
  assert.match(BAND_INFO.C2.siele, /tops out at C1/);
  assert.match(NOT_OFFICIAL, /not official certification/); });
test("every deck category mapped to a band; every band has a pool", () => {
  for (const c of CATEGORIES) assert.ok(CATEGORY_BAND[c], c);
  const items = [...DECK, ...PHRASES];
  for (const b of BANDS) assert.ok(bandPool(items, b, lexicalDifficulty).length >= 12, b); });
test("level test: 12 items, 3 per skill", () => {
  const pool = bandPool([...DECK, ...PHRASES], "B1", lexicalDifficulty);
  const items = levelTestItems(pool, "B1", 42);
  assert.equal(items.length, 12);
  for (const s of ["reading","listening","writing","speaking"])
    assert.equal(items.filter(i => i.skill === s).length, 3); });
test("grading: 80% + skill floor, badge + bonus once", () => {
  const good = ["reading","listening","writing","speaking"].flatMap(s =>
    [1,1,0.5].map(score => ({ skill: s, score })));
  const r = gradeLevelTest("A2", good); assert.equal(r.passed, true); assert.match(r.badge, /A2/);
  const weak = good.map(x => x.skill === "speaking" ? { ...x, score: 0 } : x);
  assert.equal(gradeLevelTest("A2", weak).passed, false);
  let g = {}; const first = recordCefrResult(g, "A2", good, 1000);
  assert.ok(first.newBadge && first.bonus === 100);
  const again = recordCefrResult(first.game, "A2", good, 2000);
  assert.equal(again.newBadge, null); assert.equal(again.bonus, 10);
  assert.equal(again.game.cefr.best.A2.pct, first.result.pct); });
test("estimateBand needs evidence", () => {
  assert.equal(estimateBand(90, 3), "—"); assert.equal(estimateBand(10, 50), "A1");
  assert.equal(estimateBand(95, 50), "C2"); assert.equal(categoryBand("idioms"), "C1");
  assert.equal(itemBand({ category: "idioms" }, 4), "C2"); });
test("UI wiring v91", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /id="cefr-levels"/); assert.match(html, /not official certification/);
  assert.match(html, /v93</); assert.match(app, /recordCefrResult/); assert.match(app, /data-cefr/);
  assert.match(sw, /spanish-app-v93/); assert.match(sw, /"cefr\.js"/); });
