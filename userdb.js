// @ts-check
// Permanent user storage (v85): shared app DB vs personal DB.
//
// SHARED (read-only to users, versioned with the app / packs):
//   lexical units, categories + graph, phrases, closed sets, songs,
//   personas, CEFR bands. Shipped in the shell/packs; a server copy
//   (supabase/schema.sql: shared_*) is only a download source for
//   packs/content updates — never written by a learner.
// PERSONAL (per user, local-first, syncs): everything below. On device
//   it lives in IndexedDB/localStorage; online it is one row per record
//   in `user_records`, keyed (user_id, collection, record_id), payload
//   jsonb, LWW by updated_at, tombstones for deletes (90-day retention).
//   Sync is opt-in; offline changes queue in the outbox (sync.js) and
//   push on reconnect; pull merges LWW/tombstone (sync.js winner()).
import { envelope, mergeCollections, pruneTombstones, tombstone } from "./sync.js";

export const SHARED_DB = Object.freeze([
  { table: "shared_lexical_units", what: "words/phrases/idioms (LexicalUnit)", write: "app releases only" },
  { table: "shared_categories", what: "categories, hierarchy, prerequisites", write: "app releases only" },
  { table: "shared_relations", what: "derivation/synonym/antonym edges", write: "app releases only" },
  { table: "shared_content", what: "closed sets, songs, personas, CEFR bands, lesson plans", write: "app releases only" },
]);
// Personal collections: progress is per-card (fine-grained LWW so two
// devices reviewing different cards never clobber); the rest are
// singleton documents (id = collection name) or per-item where natural.
export const PERSONAL_COLLECTIONS = Object.freeze([
  "progress",   // id = cardId, payload = SRS state
  "profile",    // singleton: areas/calibrator
  "settings",   // singleton: tts/dialect/modes (no tokens — see below)
  "game",       // singleton: points/streaks/awards/plans/history
  "ingested",   // id = word id, payload = ingested word + provenance
  "customSongs",// id = song id
]);
// Never synced: backend URLs/tokens, pack downloads, caches, OCR jobs.
export const NEVER_SYNCED = Object.freeze(
  ["ai-token", "sync-token", "leaderboard-token", "packs", "caches", "ocr-jobs"]);

const stable = (v) => JSON.stringify(v ?? null);
const cleanSettings = (s) => { if (!s || typeof s !== "object") return s ?? null;
  const { token, appToken, syncToken, ...rest } = s; return rest; };

/** Snapshot = {progress:{cardId:state}, profile, settings, game,
 *  ingested:{words:[...]}|[...], customSongs:[...]} (app shapes). */
export function recordsFromSnapshot(snap = {}, { deviceId = "unknown-device",
    now = new Date().toISOString(), prev = null } = {}) {
  const cols = { progress: [], profile: [], settings: [], game: [],
    ingested: [], customSongs: [] };
  const push = (collection, id, payload) => cols[collection].push(
    envelope({ id, payload }, { deviceId, now, collection }));
  for (const [id, st] of Object.entries(snap.progress || {})) push("progress", id, st);
  if (snap.profile) push("profile", "profile", snap.profile);
  if (snap.settings) push("settings", "settings", cleanSettings(snap.settings));
  if (snap.game) push("game", "game", snap.game);
  const words = Array.isArray(snap.ingested) ? snap.ingested : snap.ingested?.words || [];
  for (const w of words) if (w?.id) push("ingested", w.id, w);
  for (const s of snap.customSongs || []) if (s?.id) push("customSongs", s.id, s);
  if (!prev) return cols;
  // Diff vs previous snapshot: only changed records queue; ids that
  // vanished (progress reset, word/song removed) become tombstones.
  const before = recordsFromSnapshot(prev, { deviceId, now });
  const out = {};
  for (const c of PERSONAL_COLLECTIONS) {
    const oldById = new Map(before[c].map(r => [r.id, r]));
    out[c] = cols[c].filter(r => stable(oldById.get(r.id)?.payload) !== stable(r.payload));
    const live = new Set(cols[c].map(r => r.id));
    for (const r of before[c]) if (!live.has(r.id))
      out[c].push(envelope(tombstone(r, { deviceId, now }), { deviceId, now, collection: c }));
  }
  return out;
}

export function snapshotFromRecords(cols = {}) {
  const live = (c) => (cols[c] || []).filter(r => !r.deletedAt);
  const one = (c) => live(c)[0]?.payload ?? null;
  return {
    progress: Object.fromEntries(live("progress").map(r => [r.id, r.payload])),
    profile: one("profile"), settings: one("settings"), game: one("game"),
    ingested: live("ingested").map(r => r.payload),
    customSongs: live("customSongs").map(r => r.payload),
  };
}
export const countRecords = (cols = {}) =>
  PERSONAL_COLLECTIONS.reduce((n, c) => n + (cols[c]?.length || 0), 0);
export const flatten = (cols = {}) =>
  PERSONAL_COLLECTIONS.flatMap(c => cols[c] || []);
export const groupRecords = (records = []) => {
  const cols = Object.fromEntries(PERSONAL_COLLECTIONS.map(c => [c, []]));
  for (const r of records) if (cols[r.collection]) cols[r.collection].push(r);
  return cols;
};
/** Merge two collection sets LWW/tombstone + prune old tombstones. */
export function mergeUserCollections(local = {}, remote = {}, opts = {}) {
  const merged = mergeCollections(local, remote);
  for (const c of Object.keys(merged)) merged[c] = pruneTombstones(merged[c], opts);
  return merged;
}

// --- Opt-in config + Edge Function adapter (user-sync) ---
export const USERDB_KEY = "spanish-userdb-v1";
export function normalizeSyncConfig(raw) {
  const c = raw && typeof raw === "object" ? raw : {};
  return { enabled: !!c.enabled, url: String(c.url || "").trim(),
    token: String(c.token || ""), userId: String(c.userId || "").trim(),
    lastSyncAt: c.lastSyncAt || null, lastSnapshot: c.lastSnapshot || null };
}
export const syncConfigured = (c) =>
  !!(c?.enabled && /^https:\/\//.test(c.url || "") && c.token && c.userId);

/** Adapter matching sync.js SyncAdapter: POST push / GET pull against
 *  supabase/functions/user-sync. Token = APP_TOKEN abuse gate; userId
 *  scopes rows (real multi-user auth = Supabase Auth + RLS, schema.sql). */
export class UserDbAdapter {
  constructor(config = {}, fetchImpl = globalThis.fetch) {
    this.name = "user-db"; this.config = normalizeSyncConfig(config);
    this.fetchImpl = fetchImpl; this.enabled = syncConfigured(this.config);
  }
  headers() { return { Authorization: `Bearer ${this.config.token}`,
    "Content-Type": "application/json" }; }
  async push(records) {
    if (!this.enabled || !records.length) return { acked: [] };
    const res = await this.fetchImpl(this.config.url, { method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ userId: this.config.userId, records }) });
    if (!res.ok) throw new Error(`user-sync push ${res.status}`);
    const data = await res.json();
    // Ack only what the server accepted (LWW losers are acked too: the
    // newer server copy arrives on pull; re-pushing them never wins).
    return { acked: data.acked || [] };
  }
  async pull(sinceIso = null) {
    if (!this.enabled) return [];
    const q = new URLSearchParams({ userId: this.config.userId,
      ...(sinceIso ? { since: sinceIso } : {}) });
    const res = await this.fetchImpl(`${this.config.url}?${q}`,
      { headers: this.headers() });
    if (!res.ok) throw new Error(`user-sync pull ${res.status}`);
    return (await res.json()).records || [];
  }
  status() { return this.enabled
    ? { mode: "user-db", online: true, label: "Cloud sync (personal DB)" }
    : { mode: "local-only", online: false,
        label: "Offline · local-only (cloud sync off)" }; }
}

// Export/import bundle (no backend needed): records incl. tombstones.
export const makeUserBundle = (cols, engine = null) => ({
  app: "spanish-app", userDbVersion: 1, exportedAt: new Date().toISOString(),
  collections: cols, sync: engine ? engine.exportState() : null });
export function parseUserBundle(data) {
  const d = typeof data === "string" ? JSON.parse(data) : data;
  if (!d || typeof d !== "object") throw new Error("invalid user bundle");
  return { collections: groupRecords(flatten(d.collections || {})),
    sync: d.sync || null };
}
