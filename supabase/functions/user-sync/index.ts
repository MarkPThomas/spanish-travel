// Personal-DB sync — Supabase Edge Function (Deno), v85 scaffold.
// Permanent online user storage: POST {userId, records[]} pushes the
// offline outbox (LWW/tombstone merge server-side, acked keys returned);
// GET ?userId=&since= pulls records changed since an ISO time (omit
// `since` for a full download to a new device). APP_TOKEN gates both
// directions (single-user interim; multi-user = Supabase Auth + RLS,
// see supabase/schema.sql). Nothing is sent until the user opts in.
import { corsHeaders, checkAuth, rateLimit } from "../_shared/persona-backend.js";
import { validatePush, winningRows, fromRow } from "../_shared/user-sync.js";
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
    return json({ error: "user-sync backend not configured" }, 503, cors);
  const auth = checkAuth(req.headers, env("APP_TOKEN"));
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  if (!rateLimit(hits, ip, { limit: 60 }))
    return json({ error: "rate limited" }, 429, cors);
  const url = new URL(req.url);
  if (req.method === "GET") {
    const userId = url.searchParams.get("userId") || "";
    if (!userId) return json({ error: "userId required" }, 400, cors);
    const since = url.searchParams.get("since");
    const q = `user_records?user_id=eq.${encodeURIComponent(userId)}` +
      (since ? `&updated_at=gt.${encodeURIComponent(since)}` : "") +
      "&order=updated_at.asc&limit=5000";
    const res = await rest(q);
    if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
    const rows = await res.json();
    return json({ records: rows.map(fromRow),
      serverTime: new Date().toISOString() }, 200, cors);
  }
  if (req.method !== "POST") return json({ error: "GET or POST" }, 405, cors);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return json({ error: "bad JSON" }, 400, cors); }
  const bad = validatePush(body);
  if (bad) return json({ error: bad }, 400, cors);
  const userId = String(body.userId);
  const records = body.records as Record<string, unknown>[];
  // Fetch current versions of just these records for the LWW check.
  const ids = [...new Set(records.map((r) => String(r.id)))];
  const existing: Record<string, { updated_at: string; deleted_at: string | null }> = {};
  if (ids.length) {
    const q = `user_records?user_id=eq.${encodeURIComponent(userId)}` +
      `&record_id=in.(${ids.map((i) => `"${i.replace(/"/g, "")}"`).join(",")})` +
      "&select=collection,record_id,updated_at,deleted_at";
    const res = await rest(q);
    if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
    for (const row of await res.json())
      existing[`${row.collection}:${row.record_id}`] = row;
  }
  const { rows, acked } = winningRows(userId, records, existing);
  if (rows.length) {
    const res = await rest("user_records?on_conflict=user_id,collection,record_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows) });
    if (!res.ok) return json({ error: `db ${res.status}` }, 502, cors);
  }
  return json({ ok: true, acked, stored: rows.length,
    serverTime: new Date().toISOString() }, 200, cors);
});
