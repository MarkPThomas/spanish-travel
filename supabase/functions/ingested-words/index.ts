// Opt-in ingested-words sync — Supabase Edge Function (Deno). Scaffold:
// needs an `ingested_words` table + SUPABASE_URL /
// SUPABASE_SERVICE_ROLE_KEY secrets (see BACKEND.md). APP_TOKEN gates
// both directions. POST upserts a batch {words:[...]} and acks ids;
// GET returns the stored words (restore on a new device). Nothing is
// sent by the app until the user opts in; offline queue lives in-app.
import { corsHeaders, checkAuth, rateLimit } from "../_shared/persona-backend.js";
import { validateBatch, cleanBatch } from "../_shared/ingested-words.js";
const env = (k: string) => Deno.env.get(k) || "";
const hits = new Map<string, number[]>();
const json = (body: unknown, status: number, cors: Record<string, string>) =>
  new Response(JSON.stringify(body), { status,
    headers: { ...cors, "Content-Type": "application/json" } });
const rest = (path: string, init: RequestInit = {}) =>
  fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, { ...init, headers: {
    apikey: env("SUPABASE_SERVICE_ROLE_KEY"),
    Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`,
    "Content-Type": "application/json", ...(init.headers || {}) } });

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get("origin") || "",
    env("ALLOWED_ORIGIN") || "https://markpthomas.github.io");
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (!env("SUPABASE_URL") || !env("SUPABASE_SERVICE_ROLE_KEY"))
    return json({ error: "ingested-words backend not configured" }, 503, cors);
  const auth = checkAuth(req.headers, env("APP_TOKEN"));
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!rateLimit(hits, ip, { limit: 30 }))
    return json({ error: "rate limited" }, 429, cors);
  if (req.method === "GET") {
    const res = await rest(
      "ingested_words?select=*&order=last_seen_at.desc&limit=1000");
    if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
    return json({ words: await res.json() }, 200, cors);
  }
  if (req.method !== "POST") return json({ error: "GET or POST" }, 405, cors);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return json({ error: "bad JSON" }, 400, cors); }
  const bad = validateBatch(body);
  if (bad) return json({ error: bad }, 400, cors);
  const words = cleanBatch(body);
  const res = await rest("ingested_words?on_conflict=id", { method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify(words) });
  if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
  return json({ ok: true, acked: words.map((w) => w.id) }, 200, cors);
});
