import { test } from "node:test";
import assert from "node:assert/strict";
import { DECK } from "../deck.js";
import { GRAMMAR_CARDS } from "../grammar.js";
import { buildSession, sessionComposition } from "../learn.js";
import { normalizeDialectSettings, effectiveShare, variantsFor,
  drillTargetFor, presentationFor, addressGuidance, personsForFocus,
  ttsLocale, dialectSummary, DEFAULT_DIALECT_SETTINGS } from "../dialect.js";

const ALL = [...DECK, ...GRAMMAR_CARDS];
const T0 = Date.UTC(2026, 11, 15);
const byEs = (es) => DECK.find((c) => c.es === es);

test("dialect settings normalize: base always castilian, share clamped", () => {
  assert.deepEqual(normalizeDialectSettings(null), DEFAULT_DIALECT_SETTINGS);
  const d = normalizeDialectSettings({ base: "catalan", focusCountry: "XX",
    regionalShare: 5, variantDisplay: "bogus", drillTarget: "bogus" });
  assert.equal(d.base, "castilian");
  assert.equal(d.focusCountry, "none");
  assert.equal(d.regionalShare, 0.8);
  assert.equal(d.variantDisplay, "inline");
  assert.equal(d.drillTarget, "mixed");
  assert.equal(effectiveShare({ focusCountry: "none", regionalShare: 0.5 }), 0);
  assert.equal(effectiveShare({ focusCountry: "CL", drillTarget: "standard" }), 0);
  assert.ok(effectiveShare({ focusCountry: "CL", drillTarget: "regional", regionalShare: 0.1 }) >= 0.6);
});

test("every card carries standard form; regional cards have equivalents", () => {
  for (const c of ALL) {
    assert.ok(c.standard, `${c.id} standard`);
    assert.ok(Array.isArray(c.variants), `${c.id} variants`);
  }
  assert.equal(byEs("la micro").standard, "el autobús");
  assert.equal(byEs("la palta").standard, "el aguacate");
  assert.equal(byEs("el colectivo").standard, "taxi compartido"); // CL card first
  const bus = byEs("el autobús");
  assert.equal(bus.standard, "el autobús");
  assert.deepEqual(bus.variants.map((v) => v.country).sort(), ["AR", "AR", "CL", "EC", "PE", "PE"]);
  assert.ok(DECK.filter((c) => c.variants.length).length >= 25);
});

test("variants filtered to focus country; all shown with no focus", () => {
  const bus = byEs("el autobús");
  assert.deepEqual(variantsFor(bus, { focusCountry: "CL" }).map((v) => v.form), ["la micro"]);
  assert.equal(variantsFor(bus, { focusCountry: "none" }).length, 6);
  assert.deepEqual(variantsFor(bus, { focusCountry: "PE" }).map((v) => v.form), ["la combi", "el cúster"]);
  const micro = byEs("la micro");
  assert.deepEqual(variantsFor(micro, { focusCountry: "CL" }).map((v) => v.form), ["la micro"]);
  assert.equal(variantsFor(micro, { focusCountry: "AR" }).length, 0);
});

test("presentation: standard primary, chips carry country name + note", () => {
  const pres = presentationFor(byEs("el autobús"),
    { focusCountry: "CL", regionalShare: 0.25, variantDisplay: "inline" });
  assert.equal(pres.standardForm, "el autobús");
  assert.equal(pres.chips.length, 1);
  assert.equal(pres.chips[0].countryLabel, "Chile");
  assert.equal(pres.chips[0].form, "la micro");
  assert.match(pres.chips[0].ariaLabel, /Chile variant: la micro/);
  assert.ok(pres.chips[0].note.length > 0);
  const hidden = presentationFor(byEs("el autobús"),
    { focusCountry: "CL", variantDisplay: "hidden" });
  assert.equal(hidden.chips.length, 0);
  const separate = presentationFor(byEs("el autobús"),
    { focusCountry: "CL", variantDisplay: "separate" });
  assert.equal(separate.variantDisplay, "separate");
});

test("drill targeting: regional cards drill local form, standard mode overrides", () => {
  const micro = byEs("la micro");
  assert.equal(drillTargetFor(micro, { focusCountry: "CL" }).target, "regional");
  assert.equal(drillTargetFor(micro, { focusCountry: "CL" }).form, "la micro");
  const std = drillTargetFor(micro, { focusCountry: "CL", drillTarget: "standard" });
  assert.equal(std.target, "standard");
  assert.equal(std.form, "el autobús");
  // General card with variant: share steers, deterministic per review count.
  const bus = byEs("el autobús");
  assert.equal(drillTargetFor(bus, { focusCountry: "CL", regionalShare: 0 }).target, "standard");
  assert.equal(drillTargetFor(bus, { focusCountry: "CL", drillTarget: "regional" }).form, "la micro");
  assert.equal(drillTargetFor(bus, { focusCountry: "none" }).target, "standard");
});

test("mixture ratio steers new-card composition (Chile example)", () => {
  const mix = (share) => sessionComposition(buildSession(ALL, {}, T0, 20,
    { dialect: { focusCountry: "CL", regionalShare: share } }));
  assert.equal(mix(0).regionalTarget, 0);
  assert.equal(mix(0.25).regionalTarget, 5);
  assert.ok(mix(0.6).regionalTarget >= 10);
  const s = buildSession(ALL, {}, T0, 20,
    { dialect: { focusCountry: "CL", regionalShare: 0.25 } });
  assert.ok(s.every((e) => e.card.country === "CL" || e.card.country === "general"));
  assert.ok(s.every((e) => e.promptCard && e.dialect));
  const regional = s.filter((e) => e.dialect.target === "regional");
  assert.ok(regional.every((e) => e.promptCard.es === e.dialect.targetForm));
});

test("standard-only target: no regional reps, variants still presentable", () => {
  const s = buildSession(ALL, {}, T0, 20,
    { dialect: { focusCountry: "AR", drillTarget: "standard" } });
  assert.equal(sessionComposition(s).regionalTarget, 0);
  assert.ok(s.every((e) => e.card.country === "general"));
  const pres = presentationFor(byEs("el autobús"),
    { focusCountry: "AR", drillTarget: "standard" });
  assert.ok(pres.chips.length >= 1); // shown for recognition
});

test("vos is Argentina layer over tú standard base", () => {
  const tu = GRAMMAR_CARDS.find((c) => c.id === "grammar-tener-present-tu");
  const vos = GRAMMAR_CARDS.find((c) => c.id === "grammar-tener-present-vos");
  assert.equal(tu.standard, "tienes");
  assert.deepEqual(tu.variants.map((v) => [v.country, v.form]), [["AR", "tenés"]]);
  assert.equal(vos.standard, "tienes");
  assert.equal(drillTargetFor(tu, { focusCountry: "AR", drillTarget: "regional" }).form, "tenés");
  assert.equal(drillTargetFor(tu, { focusCountry: "CL", drillTarget: "regional" }).target, "standard");
  assert.ok(personsForFocus({ focusCountry: "AR" }).includes("vos"));
  assert.ok(!personsForFocus({ focusCountry: "CL" }).includes("vos"));
  assert.match(addressGuidance({ focusCountry: "AR" }), /vos replaces tú/);
  assert.match(addressGuidance({ focusCountry: "CL" }), /usted/);
  assert.match(addressGuidance({ focusCountry: "EC" }), /usted is the safe default/);
  assert.match(addressGuidance({ focusCountry: "PE" }), /Peru: tú with peers/);
});

test("tts locale + summary follow focus", () => {
  assert.equal(ttsLocale({ focusCountry: "CL" }), "es-CL");
  assert.equal(ttsLocale({ focusCountry: "PE" }), "es-PE");
  assert.equal(ttsLocale({ focusCountry: "none" }), "es-ES");
  assert.match(dialectSummary({ focusCountry: "none" }), /Standard \(Castilian\)/);
  assert.match(dialectSummary({ focusCountry: "CL", regionalShare: 0.25 }), /Chile variants.*25%/);
  assert.match(dialectSummary({ focusCountry: "PE", regionalShare: 0.25 }), /Peru variants.*25%/);
});
