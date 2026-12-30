import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DECK } from "../deck.js";
import { peekWord } from "../peek.js";

test("peek: preparan resolves to preparar ustedes/ellos present", () => {
  const info = peekWord(DECK, "preparan", "");
  assert.match(info.title, /preparar \(to prepare\)/);
  assert.match(info.lines.join(" "), /ustedes\/ellos · present/);
  assert.match(info.lines.join(" "), /you \(plural\/formal\) \/ they prepare/);
  assert.match(info.lines.join(" "), /Ecuador ustedes/);
});
test("peek: article context la trucha, pronoun lo siento", () => {
  assert.match(peekWord(DECK, "trucha", "la").title, /la trucha — the trout/);
  assert.match(peekWord(DECK, "trucha", "la").lines.join(" "),
    /la = the \(feminine\)/);
  const s = peekWord(DECK, "siento", "lo");
  assert.match(s.title, /lo siento — I'm sorry/);
  assert.match(s.lines.join(" "), /lo = it/);
});
test("peek: infinitive is not a conjugated form; unknown is null", () => {
  assert.match(peekWord(DECK, "comer", "").title, /comer — to eat/);
  assert.equal(peekWord(DECK, "xyzzy", ""), null);
});
test("peek wiring: tooltip only, quiz guard, stamp v95", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(app, /peekWord\(DECK/);
  assert.match(app, /#view-review.*!currentResult/s);
  assert.match(app, /scrollIntoView\(\{ block: "start"/);
  assert.doesNotMatch(app, /peek.*Grammar.*Mesh.*Browse/s);
  assert.match(html, /id="app-version">v95</);
  assert.match(html, /<span id="net-status">/);
  assert.match(sw, /spanish-app-v95/);
  assert.match(sw, /"peek\.js"/);
});
import { PHRASE_GROUPS, phraseSubcategories, PHRASES } from "../phrases.js";
test("phrase picker hierarchy: groups -> precise sections with counts", () => {
  assert.ok(PHRASE_GROUPS.length >= 6);
  const food = phraseSubcategories("food");
  assert.ok(food.some((s) => s.value === "set:ceviche" && /\(5\)/.test(s.label)));
  assert.ok(food.length <= 8);
  assert.match(phraseSubcategories("all")[0].label, new RegExp(`\\(${PHRASES.length}\\)`));
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /id="phrase-group"/);
  assert.match(html, /id="phrase-category"/);
});
