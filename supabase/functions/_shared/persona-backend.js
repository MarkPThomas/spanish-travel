// Pure helpers for the persona-chat Edge Function (unit-tested in Node).
export const PROVIDERS = ["anthropic", "openai"];
export const corsHeaders = (origin, allowed) => ({
  "Access-Control-Allow-Origin":
    allowed === "*" || origin === allowed ? (origin || allowed) : allowed,
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-app-token, content-type",
  "Vary": "Origin",
});
export function checkAuth(headers, expected) {
  if (!expected) return { ok: false, status: 503, error: "APP_TOKEN not configured" };
  const got = (headers.get("authorization") || "").replace(/^Bearer\s+/i, "")
    || headers.get("x-app-token") || "";
  // constant-time-ish compare
  let diff = got.length ^ expected.length;
  for (let i = 0; i < Math.max(got.length, expected.length); i++)
    diff |= (got.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  return diff === 0 ? { ok: true } : { ok: false, status: 401, error: "bad app token" };
}
export function rateLimit(store, key, { limit = 30, windowMs = 60000, now = Date.now() } = {}) {
  const hits = (store.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) { store.set(key, hits); return false; }
  hits.push(now); store.set(key, hits); return true;
}
export function validateRequest(body) {
  if (!body || typeof body !== "object") return "JSON body required";
  if (body.ping) return null;
  if (!String(body.message || "").trim()) return "message required";
  if (String(body.message).length > 2000) return "message too long";
  if (body.provider && !PROVIDERS.includes(body.provider)) return "unknown provider";
  if (body.history && !Array.isArray(body.history)) return "history must be an array";
  return null;
}
export function systemPrompt(b) {
  const clean = (s, d) => String(s || d).replace(/[^\w áéíóúñü-]/gi, "").slice(0, 60);
  return `You are a ${clean(b.personaLabel || b.persona, "conversation partner")} ` +
    `in ${clean(b.country, "EC")} (${clean(b.locale, "es-EC")}, address form ` +
    `${clean(b.addressForm, "usted")}), ${clean(b.personality, "layperson")} register. ` +
    `Speak Spanish at learner level, correct gently, keep replies under 3 sentences. ` +
    `Respond with JSON only: {"reply": "...", "replyEn": "...", ` +
    `"correction": "...", "score": 0.0-1.0} where score grades the learner's Spanish.`;
}
export const chatMessages = (b) => [
  ...(Array.isArray(b.history) ? b.history : []).slice(-12)
    .filter((h) => h && ["user", "assistant"].includes(h.role) && h.content)
    .map((h) => ({ role: h.role, content: String(h.content).slice(0, 1000) })),
  { role: "user", content: String(b.message).slice(0, 2000) },
];
export function providerRequest(provider, b, { anthropicModel, openaiModel } = {}) {
  if (provider === "openai") return {
    url: "https://api.openai.com/v1/chat/completions",
    body: { model: openaiModel || "gpt-4o-mini", max_tokens: 400,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: systemPrompt(b) }, ...chatMessages(b)] },
  };
  return {
    url: "https://api.anthropic.com/v1/messages",
    body: { model: anthropicModel || "claude-sonnet-4-5", max_tokens: 400,
      system: systemPrompt(b), messages: chatMessages(b) },
  };
}
export function extractText(provider, data) {
  if (provider === "openai") return data?.choices?.[0]?.message?.content || "";
  return (data?.content || []).filter((c) => c.type === "text")
    .map((c) => c.text).join("");
}
export function parseModelReply(text) {
  try {
    const j = JSON.parse(String(text).replace(/^```(?:json)?|```$/gm, "").trim());
    if (j.reply) return { reply: String(j.reply), replyEn: String(j.replyEn || ""),
      correction: String(j.correction || ""),
      score: Number.isFinite(+j.score) ? Math.max(0, Math.min(1, +j.score)) : null };
  } catch { /* fall through to plain text */ }
  return String(text || "").trim()
    ? { reply: String(text).trim(), replyEn: "", correction: "", score: null } : null;
}
