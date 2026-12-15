// Offline progress in expo-sqlite. One row per card state + a kv table for
// settings/profile, JSON payloads so the pure-core shapes port unchanged.
// If SQLite is unavailable (e.g. a web preview), falls back to in-memory
// for the session and says so via storageBackend() — never silently fakes
// persistence.
import * as SQLite from "expo-sqlite";
import type { AppSettings, CardState, Progress } from "../core/types";
import { DEFAULT_DIALECT_SETTINGS, normalizeDialectSettings } from "../core/dialect";
import { clampRate, DEFAULT_RATE } from "../core/speechText";
import { emptyProfile, ensureAreas, type Profile } from "../core/profile";

export const DEFAULT_SETTINGS: AppSettings = {
  ttsRate: DEFAULT_RATE, autoAdvance: true, dialect: { ...DEFAULT_DIALECT_SETTINGS } };
export function normalizeAppSettings(s?: Partial<AppSettings> | null): AppSettings {
  return { ttsRate: clampRate(s?.ttsRate ?? DEFAULT_RATE),
    autoAdvance: s?.autoAdvance !== false,
    dialect: normalizeDialectSettings(s?.dialect) };
}
let db: SQLite.SQLiteDatabase | null = null;
let backend: "sqlite" | "memory" = "memory";
const mem = { progress: {} as Progress, kv: {} as Record<string, string> };
function open(): SQLite.SQLiteDatabase | null {
  if (db) return db;
  try {
    db = SQLite.openDatabaseSync("spanish-travel.db");
    db.execSync(`CREATE TABLE IF NOT EXISTS progress (
        card_id TEXT PRIMARY KEY, state_json TEXT NOT NULL, updated_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
    backend = "sqlite";
  } catch { db = null; backend = "memory"; }
  return db;
}
export const storageBackend = (): "sqlite" | "memory" => { open(); return backend; };
export function loadProgress(): Progress {
  const d = open(); if (!d) return { ...mem.progress };
  const rows = d.getAllSync<{ card_id: string; state_json: string }>(
    "SELECT card_id, state_json FROM progress");
  const out: Progress = {};
  for (const r of rows) { try { out[r.card_id] = JSON.parse(r.state_json); } catch { /* skip corrupt row */ } }
  return out;
}
export function saveCardState(cardId: string, state: CardState): void {
  const d = open();
  if (!d) { mem.progress[cardId] = state; return; }
  d.runSync("INSERT OR REPLACE INTO progress (card_id, state_json, updated_at) VALUES (?, ?, ?)",
    [cardId, JSON.stringify(state), Date.now()]);
}
function kvGet(key: string): string | null {
  const d = open(); if (!d) return mem.kv[key] ?? null;
  return d.getFirstSync<{ value: string }>("SELECT value FROM kv WHERE key = ?", [key])?.value ?? null;
}
function kvSet(key: string, value: string): void {
  const d = open();
  if (!d) { mem.kv[key] = value; return; }
  d.runSync("INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)", [key, value]);
}
export function loadSettings(): AppSettings {
  try { return normalizeAppSettings(JSON.parse(kvGet("settings") || "null")); }
  catch { return { ...DEFAULT_SETTINGS }; }
}
export const saveSettings = (s: AppSettings): void => kvSet("settings", JSON.stringify(s));
export function loadProfile(): Profile {
  try { const raw = kvGet("profile"); return raw ? ensureAreas(JSON.parse(raw)) : emptyProfile(); }
  catch { return emptyProfile(); }
}
export const saveProfile = (p: Profile): void => kvSet("profile", JSON.stringify(p));
export function resetProgress(): void {
  const d = open();
  if (!d) { mem.progress = {}; delete mem.kv.profile; return; }
  d.execSync("DELETE FROM progress; DELETE FROM kv WHERE key = 'profile';");
}
