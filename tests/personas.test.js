import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PERSONAS, PERSONALITIES, COUNTRIES, styledLine, scoreReply,
  feedbackFor, startTrack, currentNode, advanceTrack, personaPoints,
  templateTurn, validRemoteEndpoint, remoteRequest, parseRemoteReply }
  from "../personas.js";
import { PHRASES } from "../phrases.js";

test("personas, personalities, countries cover Mark's spec", () => {
  assert.deepEqual(PERSONAS.map(p => p.id),
    ["climber", "tour-guide", "refugio-host", "vendor", "waiter", "driver", "fellow-traveler"]);
  assert.deepEqual(PERSONALITIES.map(p => p.id),
    ["formal", "technical", "layperson", "relaxed"]);
  assert.deepEqual(COUNTRIES.map(c => c.id), ["EC", "PE", "CL", "AR", "ES"]);
  assert.equal(COUNTRIES.find(c => c.id === "AR").address, "vos");
  assert.equal(COUNTRIES.find(c => c.id === "EC").locale, "es-EC");
  for (const p of PERSONAS) for (const u of p.track) for (const n of u.nodes) {
    assert.ok(n.say && n.en && n.hint && n.good, p.id);
    assert.equal(n.choices.length, 5, p.id);
    assert.equal(n.choices.filter(c => c.ok).length, 1, p.id);
  }
});
test("personality + country transforms", () => {
  assert.match(styledLine("¿Quiere salir?", { personality: "relaxed", country: "AR" }), /querés/);
  assert.match(styledLine("Vamos ahora.", { personality: "relaxed", country: "CL" }), /po/);
  assert.match(styledLine("Salimos mañana.", { personality: "formal", country: "EC" }), /^Con permiso/);
  assert.match(styledLine("Viento después del amanecer.", { personality: "technical" }), /km\/h/);
  assert.equal(styledLine("Hola.", { personality: "layperson" }), "Hola.");
});
test("embedded scoring + track state machine + gate score", () => {
  const node = currentNode(startTrack("climber"));
  assert.ok(scoreReply(node, "A las once de la noche, por favor").score >= 0.7);
  assert.ok(scoreReply(node, "pizza").score < 0.35);
  assert.match(feedbackFor(node, 1), /Perfecto/);
  assert.match(feedbackFor(node, 0), /Otra vez/);
  let s = startTrack("waiter");
  while (!s.done) s = advanceTrack(s, 1);
  assert.equal(s.unitScore, 1);
  assert.ok(personaPoints(1, { mic: true }) > personaPoints(1));
});
test("template turns generated from phrases deck", () => {
  const t = templateTurn(PHRASES[0], { country: "EC" });
  assert.ok(t.say && t.hint.includes(PHRASES[0].es));
  assert.equal(templateTurn(null), null);
});
test("remote hook: https endpoint only, no key, request/parse shape", () => {
  assert.ok(validRemoteEndpoint("https://backend.example/chat"));
  assert.ok(!validRemoteEndpoint("http://backend.example/chat"));
  assert.ok(!validRemoteEndpoint("https://user:pass@backend.example/chat"));
  assert.ok(!validRemoteEndpoint(""));
  const r = remoteRequest({ personaId: "climber", personality: "formal",
    country: "AR", history: [{ role: "user", content: "hola" }], message: "¿Salimos?" });
  assert.equal(r.locale, "es-AR"); assert.equal(r.addressForm, "vos");
  assert.ok(!JSON.stringify(r).match(/api[_-]?key/i));
  assert.deepEqual(parseRemoteReply({ reply: "Sí.", score: 2 }),
    { reply: "Sí.", replyEn: "", correction: "", score: 1 });
  assert.equal(parseRemoteReply({}), null);
});
test("talk UI wiring v90", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const id of ["view-talk", "persona-select", "personality-select",
    "persona-country", "ai-embedded", "ai-remote", "ai-endpoint",
    "persona-chat", "persona-choices", "persona-input",
    "btn-persona-send", "btn-persona-mic"])
    assert.match(html, new RegExp(`id="${id}"`));
  assert.match(html, /v90</); assert.match(sw, /spanish-app-v90/);
  assert.match(sw, /"personas\.js"/);
  assert.match(app, /scoreReply/); assert.match(app, /remoteRequest/);
  assert.match(app, /source: "persona"/);
  assert.ok(!app.match(/sk-[A-Za-z0-9]/));
});
