import { test } from "node:test"; import assert from "node:assert";
import { readFileSync } from "node:fs";
import { SHARED_DB, PERSONAL_COLLECTIONS, NEVER_SYNCED, recordsFromSnapshot,
  snapshotFromRecords, mergeUserCollections, countRecords, flatten,
  normalizeSyncConfig, syncConfigured, UserDbAdapter, makeUserBundle,
  parseUserBundle } from "../userdb.js";
import { SyncEngine, Outbox, memoryStorage } from "../sync.js";
import { validatePush, winningRows, fromRow } from
  "../supabase/functions/_shared/user-sync.js";
const snap = { progress: { a: { due: 1, ease: 2.5 }, b: { due: 2, ease: 2.4 } },
  profile: { areas: {} }, settings: { ttsRate: 0.9, token: "secret" },
  game: { points: 10 }, ingested: [{ id: "ingested-x", es: "x" }],
  customSongs: [{ id: "song-1", title: "T" }] };
test("shared vs personal division; tokens never sync", () => {
  assert.ok(SHARED_DB.every(t => t.table.startsWith("shared_")));
  assert.deepEqual([...PERSONAL_COLLECTIONS],
    ["progress", "profile", "settings", "game", "ingested", "customSongs"]);
  assert.ok(NEVER_SYNCED.includes("sync-token"));
  const cols = recordsFromSnapshot(snap, { deviceId: "d1" });
  assert.equal(cols.progress.length, 2); // per-card records
  assert.equal(cols.settings[0].payload.token, undefined); });
test("snapshot <-> records round-trip", () => {
  const cols = recordsFromSnapshot(snap, { deviceId: "d1" });
  const back = snapshotFromRecords(cols);
  assert.deepEqual(back.progress, snap.progress);
  assert.equal(back.game.points, 10);
  assert.equal(back.ingested[0].id, "ingested-x"); });
test("diff queues only changes; vanished ids tombstone", () => {
  const next = { ...snap, progress: { a: { due: 9, ease: 2.5 } },
    game: { points: 20 } };
  const changed = recordsFromSnapshot(next, { deviceId: "d1", prev: snap });
  assert.equal(countRecords(changed), 3); // a, b-tombstone, game
  assert.ok(changed.progress.find(r => r.id === "b").deletedAt);
  assert.equal(changed.profile.length, 0); });
test("merge LWW + tombstone across devices", () => {
  const t = (iso, payload, extra = {}) => ({ id: "a", collection: "progress",
    payload, createdAt: iso, updatedAt: iso, deletedAt: null,
    deviceId: "d1", ...extra });
  const local = { progress: [t("2026-12-26T10:00:00Z", { due: 1 })] };
  const remote = { progress: [t("2026-12-26T11:00:00Z", { due: 2 })] };
  assert.equal(snapshotFromRecords(
    mergeUserCollections(local, remote)).progress.a.due, 2);
  const del = { progress: [t("2026-12-26T12:00:00Z", {},
    { deletedAt: "2026-12-26T12:00:00Z" })] };
  assert.deepEqual(snapshotFromRecords(
    mergeUserCollections(remote, del)).progress, {}); });
test("opt-in config gate", () => {
  assert.equal(syncConfigured(normalizeSyncConfig(null)), false);
  assert.equal(syncConfigured(normalizeSyncConfig(
    { enabled: true, url: "http://x", token: "t", userId: "u" })), false);
  assert.equal(syncConfigured(normalizeSyncConfig(
    { enabled: true, url: "https://x", token: "t", userId: "u" })), true); });
test("adapter push/pull contract; engine outbox offline -> sync", async () => {
  const calls = []; let server = [];
  const fetchImpl = async (url, opts = {}) => { calls.push([url, opts]);
    if (opts.method === "POST") { const body = JSON.parse(opts.body);
      server = body.records;
      return { ok: true, json: async () => ({
        acked: body.records.map(r => `${r.collection}:${r.id}`) }) }; }
    return { ok: true, json: async () => ({ records: server }) }; };
  const adapter = new UserDbAdapter({ enabled: true,
    url: "https://p.supabase.co/functions/v1/user-sync", token: "tok",
    userId: "mark" }, fetchImpl);
  const engine = new SyncEngine({ adapter,
    outbox: new Outbox(memoryStorage()), deviceId: "phone" });
  await engine.init();
  const cols = recordsFromSnapshot(snap, { deviceId: "phone" });
  await engine.outbox.enqueueMany(flatten(cols)); // queued while offline
  assert.ok(engine.outbox.pending > 0);
  const res = await engine.syncCollections(cols);
  assert.equal(engine.outbox.pending, 0); assert.ok(res.pushed > 0);
  assert.match(calls[0][1].headers.Authorization, /Bearer tok/);
  assert.equal(JSON.parse(calls[0][1].body).userId, "mark"); });
test("export/import bundle round-trip incl tombstones", () => {
  const cols = recordsFromSnapshot(snap, { deviceId: "d1" });
  const back = parseUserBundle(JSON.stringify(makeUserBundle(cols)));
  assert.equal(countRecords(back.collections), countRecords(cols)); });
test("server validate + LWW winningRows + clock clamp", () => {
  assert.match(validatePush({ userId: "u", records:
    [{ id: "x", collection: "nope", updatedAt: "2026-01-01T00:00:00Z" }] }),
    /bad collection/);
  const now = Date.parse("2026-12-26T12:00:00Z");
  const rec = (iso, extra = {}) => ({ id: "a", collection: "progress",
    payload: { due: 1 }, createdAt: iso, updatedAt: iso, deletedAt: null,
    deviceId: "d1", ...extra });
  const existing = { "progress:a": { updated_at: "2026-12-26T11:00:00Z",
    deleted_at: null } };
  assert.equal(winningRows("u", [rec("2026-12-26T10:00:00Z")],
    existing, now).rows.length, 0); // older loses, still acked
  const win = winningRows("u", [rec("2026-12-26T13:00:00Z")], existing, now);
  assert.equal(win.rows.length, 1); assert.deepEqual(win.acked, ["progress:a"]);
  assert.equal(win.rows[0].updated_at, "2026-12-26T12:05:00.000Z"); // clamped
  assert.equal(fromRow(win.rows[0]).collection, "progress"); });
test("UI wiring v90: sync section, precache, schema, stamp", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const schema = readFileSync(new URL("../supabase/schema.sql",
    import.meta.url), "utf8");
  assert.match(html, /id="userdb-optin"/); assert.match(html, /v90</);
  assert.match(app, /queuePersonalChanges/); assert.match(app, /syncPersonalDb/);
  assert.match(sw, /spanish-app-v90/); assert.match(sw, /"userdb\.js"/);
  assert.match(schema, /create table if not exists user_records/);
  assert.match(schema, /shared_lexical_units/);
  assert.match(schema, /row level security/); });
