import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MIDNIGHT_PASSAGE, PASSAGE_SEGMENTS, VERB_ANALYSES,
  analysisById, paradigmRows } from "../passage.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("segments reproduce the midnight-arrival passage exactly", () => {
  assert.equal(PASSAGE_SEGMENTS.map((s) => s.text).join(""),
    MIDNIGHT_PASSAGE.text);
  assert.match(MIDNIGHT_PASSAGE.text, /después de medianoche/);
  assert.match(MIDNIGHT_PASSAGE.translation, /after midnight/);
});

test("every tappable segment is a verb analysis, surfaces match", () => {
  const tappable = PASSAGE_SEGMENTS.filter((s) => s.verb);
  assert.deepEqual(tappable.map((s) => s.verb),
    ["llega", "esta-esperando", "necesito", "ir", "se-hospeda", "tengo"]);
  for (const seg of tappable)
    assert.equal(analysisById(seg.verb).surface, seg.text);
  // Agreement layer not built in this delta: facturadas is not tappable.
  assert.ok(!tappable.some((s) => /facturadas/.test(s.text)));
});

test("analyses carry infinitive, form, construction, and why", () => {
  const byId = Object.fromEntries(VERB_ANALYSES.map((a) => [a.id, a]));
  assert.equal(byId.llega.infinitive, "llegar");
  assert.match(byId.llega.form, /3rd person singular/);
  assert.equal(byId["esta-esperando"].infinitive, "esperar");
  assert.match(byId["esta-esperando"].form, /progressive/);
  assert.match(byId["esta-esperando"].construction, /gerund/);
  assert.equal(byId.necesito.infinitive, "necesitar");
  assert.match(byId.necesito.form, /yo/);
  assert.match(byId.ir.form, /Infinitive/);
  assert.equal(byId.ir.highlight, null);
  assert.equal(byId["se-hospeda"].infinitive, "hospedarse");
  assert.match(byId["se-hospeda"].construction, /reflexive/);
  assert.equal(byId.tengo.infinitive, "tener");
  assert.match(byId.tengo.construction, /irregular/);
  for (const a of VERB_ANALYSES) {
    assert.ok(a.gloss && a.why && a.paradigmNote, a.id);
    assert.ok(!a.why.includes("(assumed)"), a.id);
  }
});

test("paradigm rows: regular -ar, irregulars, one highlight", () => {
  const llega = paradigmRows(analysisById("llega"));
  assert.deepEqual(llega.map((r) => r.form),
    ["llego", "llegas", "llegás", "llega", "llegamos", "llegan"]);
  assert.deepEqual(llega.filter((r) => r.highlighted).map((r) => r.form),
    ["llega"]);
  const tengo = paradigmRows(analysisById("tengo"));
  assert.deepEqual(tengo.map((r) => r.form),
    ["tengo", "tienes", "tenés", "tiene", "tenemos", "tienen"]);
  assert.deepEqual(tengo.filter((r) => r.highlighted).map((r) => r.person),
    ["yo"]);
  const esperando = paradigmRows(analysisById("esta-esperando"));
  assert.equal(esperando.find((r) => r.highlighted).form, "está");
  const ir = paradigmRows(analysisById("ir"));
  assert.deepEqual(ir.map((r) => r.form),
    ["voy", "vas", "vas", "va", "vamos", "van"]);
  assert.equal(ir.filter((r) => r.highlighted).length, 0);
  for (const a of VERB_ANALYSES) {
    const rows = paradigmRows(a);
    assert.equal(rows.length, 6, a.id);
    assert.equal(rows.filter((r) => r.highlighted).length,
      a.highlight ? 1 : 0, a.id);
  }
});

test("UI wiring: passage + dialogue in Grammar, SW v17 precaches passage.js", () => {
  const html = read("index.html"), app = read("app.js"), sw = read("sw.js");
  for (const id of ["passage-text", "passage-translation", "verb-dialog",
    "verb-dialog-title", "verb-dialog-paradigm", "verb-dialog-close"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /Midnight arrival — tap a verb/);
  assert.match(app, /from "\.\/passage\.js"/);
  assert.match(app, /safe\(renderPassage\);/); assert.match(app, /startSession\(\);/);
  assert.match(app, /openVerbDialogue\(btn\.dataset\.verb\)/);
  assert.match(sw, /spanish-app-v44/);
  assert.ok(sw.includes('"passage.js"'));
  assert.match(sw, /network-first/);
  assert.match(sw, /chrome-extension|unsupported schemes/);
});
