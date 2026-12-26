// Opt-in leaderboard — Supabase Edge Function (Deno). Scaffold: needs a
// `leaderboard_entries` table + SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
// secrets (see BACKEND.md). APP_TOKEN gates writes; GET lists top 50.
// No rows are seeded — the board is empty until real users opt in.
import { corsHeaders, checkAuth, rateLimit } from "../_shared/persona-backend.js";
import { validateEntry, cleanEntry, sortRows } from "../_shared/leaderboard.js";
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
    return json({ error: "leaderboard backend not configured", rows: [] }, 503, cors);
  if (req.method === "GET") {
    const res = await rest("leaderboard_entries?select=name,points,streak,awards,at&order=points.desc&limit=50");
    if (!res.ok) return json({ error: `db ${res.status}`, rows: [] }, 502, cors);
    return json({ rows: sortRows(await res.json()) }, 200, cors);
  }
  if (req.method !== "POST") return json({ error: "GET or POST" }, 405, cors);
  const auth = checkAuth(req.headers, env("APP_TOKEN"));
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!rateLimit(hits, ip, { limit: 10 })) return json({ error: "rate limited" }, 429, cors);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad JSON" }, 400, cors); }
  const bad = validateEntry(body);
  if (bad) return json({ error: bad }, 400, cors);
  const entry = cleanEntry(body);
  const res = await rest("leaderboard_entries", { method: "POST",
    headers: { Prefer: "return=representation" }, body: JSON.stringify(entry) });
  if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
  return json({ ok: true, entry }, 200, cors);
});
