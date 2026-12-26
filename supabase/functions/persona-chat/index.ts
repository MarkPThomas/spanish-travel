// Persona chat proxy — Supabase Edge Function (Deno).
// Model API keys live ONLY as Supabase secrets (ANTHROPIC_API_KEY /
// OPENAI_API_KEY); the PWA sends an app token, never a model key.
// Deploy: see BACKEND.md. Contract matches personas.js remoteRequest().
import { corsHeaders, checkAuth, rateLimit, validateRequest,
  providerRequest, extractText, parseModelReply } from "../_shared/persona-backend.js";

const env = (k: string) => Deno.env.get(k) || "";
const hits = new Map<string, number[]>();
const json = (body: unknown, status: number, cors: Record<string, string>) =>
  new Response(JSON.stringify(body), { status,
    headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get("origin") || "",
    env("ALLOWED_ORIGIN") || "https://markpthomas.github.io");
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const configured = { anthropic: !!env("ANTHROPIC_API_KEY"),
    openai: !!env("OPENAI_API_KEY") };
  if (req.method === "GET") // health / test-connection (no secrets leaked)
    return json({ ok: true, service: "persona-chat", providers: configured }, 200, cors);
  if (req.method !== "POST") return json({ error: "POST only" }, 405, cors);

  const auth = checkAuth(req.headers, env("APP_TOKEN"));
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!rateLimit(hits, ip, { limit: +(env("RATE_LIMIT_PER_MIN") || 30) }))
    return json({ error: "rate limited" }, 429, cors);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad JSON" }, 400, cors); }
  const bad = validateRequest(body);
  if (bad) return json({ error: bad }, 400, cors);
  const provider = String(body.provider || env("DEFAULT_PROVIDER") || "anthropic");
  if (body.ping) return json({ ok: true, provider, configured: !!configured[provider as keyof typeof configured] }, 200, cors);
  const key = provider === "openai" ? env("OPENAI_API_KEY") : env("ANTHROPIC_API_KEY");
  if (!key) return json({ error: `${provider} key not configured on server` }, 503, cors);

  const { url, body: payload } = providerRequest(provider, body, {
    anthropicModel: env("ANTHROPIC_MODEL") || undefined,
    openaiModel: env("OPENAI_MODEL") || undefined });
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (provider === "openai") headers.Authorization = `Bearer ${key}`;
  else { headers["x-api-key"] = key; headers["anthropic-version"] = "2023-06-01"; }
  try {
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(payload) });
    if (!res.ok) return json({ error: `provider ${res.status}` }, 502, cors);
    const parsed = parseModelReply(extractText(provider, await res.json()));
    if (!parsed) return json({ error: "empty model reply" }, 502, cors);
    return json({ ...parsed, provider }, 200, cors);
  } catch { return json({ error: "provider unreachable" }, 502, cors); }
});
