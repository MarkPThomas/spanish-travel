// Pure helpers for the opt-in personal-DB sync Edge Function (v85).
// Records mirror userdb.js: {id, collection, payload, createdAt,
// updatedAt, deletedAt, deviceId}. Server merge is LWW per record;
// tombstone beats same/older edit (same rule as sync.js winner()).
export const COLLECTIONS = ["progress", "profile", "settings", "game",
  "ingested", "customSongs"];
export function validatePush(body) {
  if (!body || typeof body !== "object") return "JSON body required";
  if (!String(body.userId || "").trim()) return "userId required";
  if (!Array.isArray(body.records)) return "records[] required";
  if (body.records.length > 1000) return "max 1000 records per batch";
  for (const r of body.records) {
    if (!r || typeof r !== "object") return "record must be an object";
    if (!COLLECTIONS.includes(r.collection)) return `bad collection ${r.collection}`;
    if (!String(r.id || "")) return "record id required";
    if (!r.updatedAt || Number.isNaN(Date.parse(r.updatedAt)))
      return "record updatedAt required";
    if (JSON.stringify(r.payload ?? {}).length > 200000)
      return "record payload too large";
  }
  return null;
}
const clampFuture = (iso, now) => { // clock skew: >5 min future clamps
  const t = Date.parse(iso);
  return new Date(Math.min(t, now + 5 * 60e3)).toISOString(); };
export const toRow = (userId, r, now = Date.now()) => ({
  user_id: String(userId).slice(0, 100), collection: r.collection,
  record_id: String(r.id).slice(0, 200), payload: r.payload ?? {},
  created_at: r.createdAt || r.updatedAt,
  updated_at: clampFuture(r.updatedAt, now),
  deleted_at: r.deletedAt || null,
  device_id: String(r.deviceId || "").slice(0, 100),
  server_received_at: new Date(now).toISOString() });
export const fromRow = (row) => ({ id: row.record_id,
  collection: row.collection, payload: row.payload,
  createdAt: row.created_at, updatedAt: row.updated_at,
  deletedAt: row.deleted_at, deviceId: row.device_id });
/** Keep only rows that win LWW against existing {collection:record_id:
 *  {updated_at, deleted_at}}; losers are still acked (pull delivers
 *  the newer copy). Returns {rows, acked}. */
export function winningRows(userId, records, existing = {}, now = Date.now()) {
  const rows = [], acked = [];
  for (const r of records) {
    acked.push(`${r.collection}:${r.id}`);
    const row = toRow(userId, r, now);
    const old = existing[`${r.collection}:${r.id}`];
    if (!old) { rows.push(row); continue; }
    const tNew = Date.parse(row.updated_at), tOld = Date.parse(old.updated_at);
    if (tNew > tOld || (tNew === tOld && row.deleted_at && !old.deleted_at))
      rows.push(row);
  }
  return { rows, acked };
}
