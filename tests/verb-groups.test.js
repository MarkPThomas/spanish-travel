// Verb groups: regular vs irregular, each split by -ar/-er/-ir ending.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { VERBS, VERB_LIST, VERB_GROUPS, verbGroupLabel } from "../grammar.js";

test("groups are regular/irregular x -ar/-er/-ir, in that order", () => {
  assert.deepEqual(VERB_GROUPS.map((g) => g.label), [
    "Regular -ar", "Regular -er", "Regular -ir",
    "Irregular -ar", "Irregular -er", "Irregular -ir",
  ]);
  assert.deepEqual(VERB_GROUPS.map((g) => g.verbs), [
    ["hablar"], ["comer"], ["vivir"],
    ["estar"], ["ser", "tener", "querer", "poder"], ["ir"],
  ]);
});

test("every verb is in exactly one group, matching its regularity+ending", () => {
  const grouped = VERB_GROUPS.flatMap((g) => g.verbs);
  assert.deepEqual([...grouped].sort(), [...VERB_LIST].sort());
  assert.equal(new Set(grouped).size, grouped.length);
  for (const g of VERB_GROUPS)
    for (const verb of g.verbs) {
      assert.equal(Boolean(VERBS[verb].regular), g.regular, verb);
      assert.ok(verb.endsWith(g.ending), verb);
      assert.equal(verbGroupLabel(verb), g.label, verb);
    }
  assert.throws(() => verbGroupLabel("bailar"), /unknown verb/);
});

test("UI wiring: grouped index + optgroup selector + group badge, SW v17", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(html, /id="verb-groups"/);
  assert.match(app, /VERB_GROUPS/);
  assert.match(app, /<optgroup label="\$\{group\.label\}">/);
  assert.match(app, /data-verb="\$\{v\}"/);
  assert.match(app, /verbGroupLabel\(verb\)/);
  assert.match(sw, /spanish-app-v47/);
});
