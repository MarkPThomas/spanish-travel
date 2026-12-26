import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkAuth, rateLimit, validateRequest, providerRequest,
  extractText, parseModelReply, corsHeaders }
  from "../supabase/functions/_shared/persona-backend.js";
import { remoteRequest } from "../personas.js";
const H = (o) => ({ get: (k) => o[k.toLowerCase()] || null });

test("auth token check, no token configured = 503", () => {
  assert.equal(checkAuth(H({}), "").status, 503);
  assert.equal(checkAuth(H({ authorization: "Bearer nope" }), "s3cret").status, 401);
  assert.ok(checkAuth(H({ authorization: "Bearer s3cret" }), "s3cret").ok);
  assert.ok(checkAuth(H({ "x-app-token": "s3cret" }), "s3cret").ok);
});
test("rate limit window", () => {
  const s = new Map();
  assert.ok(rateLimit(s, "ip", { limit: 2, now: 0 }));
  assert.ok(rateLimit(s, "ip", { limit: 2, now: 1 }));
  assert.ok(!rateLimit(s, "ip", { limit: 2, now: 2 }));
  assert.ok(rateLimit(s, "ip", { limit: 2, now: 70000 }));
});
test("validation + provider payloads (Claude + OpenAI), no keys in payload", () => {
  assert.equal(validateRequest({ message: "hola" }), null);
  assert.ok(validateRequest({})); assert.ok(validateRequest({ message: "x", provider: "evil" }));
  const b = { persona: "climber", personality: "formal", country: "EC",
    history: [{ role: "user", content: "hola" }], message: "¿Salimos?" };
  const a = providerRequest("anthropic", b), o = providerRequest("openai", b);
  assert.match(a.url, /anthropic\.com/); assert.ok(a.body.system.includes("JSON"));
  assert.match(o.url, /openai\.com/); assert.equal(o.body.messages[0].role, "system");
  assert.ok(!JSON.stringify([a, o]).match(/api[_-]?key|sk-/i));
  assert.equal(extractText("anthropic", { content: [{ type: "text", text: "hi" }] }), "hi");
  assert.equal(extractText("openai", { choices: [{ message: { content: "hi" } }] }), "hi");
  assert.deepEqual(parseModelReply('{"reply":"Sí","score":2}'),
    { reply: "Sí", replyEn: "", correction: "", score: 1 });
  assert.equal(parseModelReply("plain").reply, "plain");
  assert.equal(corsHeaders("https://markpthomas.github.io",
    "https://markpthomas.github.io")["Access-Control-Allow-Origin"],
    "https://markpthomas.github.io");
});
test("app contract: provider choice, backend URL, token, test connection v86", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const fn = readFileSync(new URL("../supabase/functions/persona-chat/index.ts", import.meta.url), "utf8");
  const doc = readFileSync(new URL("../BACKEND.md", import.meta.url), "utf8");
  for (const id of ["ai-provider", "ai-endpoint", "ai-token", "btn-ai-test"])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /v86</); assert.match(sw, /spanish-app-v86/);
  assert.match(app, /spanish-ai-provider/); assert.match(app, /btn-ai-test/);
  assert.match(fn, /ANTHROPIC_API_KEY/); assert.match(fn, /OPENAI_API_KEY/);
  assert.match(fn, /APP_TOKEN/); assert.match(doc, /supabase functions deploy persona-chat/);
  assert.equal(remoteRequest({ personaId: "climber", personality: "formal",
    country: "EC", message: "hola", provider: "openai" }).provider, "openai");
  assert.equal(remoteRequest({ personaId: "climber", personality: "formal",
    country: "EC", message: "hola", provider: "evil" }).provider, "anthropic");
});
