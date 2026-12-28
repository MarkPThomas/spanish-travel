// Native expo-sqlite removed Dec 28, 2026 (exact-PWA WebView shell;
// PWA storage is store.js). In-memory only, for the dead native screens.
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
const mem = { progress: {} as Progress, kv: {} as Record<string, string> };
const backend: "sqlite" | "memory" = "memory";
export const storageBackend = (): "sqlite" | "memory" => backend;
export function loadProgress(): Progress { return { ...mem.progress }; }
export function saveCardState(cardId: string, state: CardState): void { mem.progress[cardId] = state; }
function kvGet(key: string): string | null { return mem.kv[key] ?? null; }
function kvSet(key: string, value: string): void { mem.kv[key] = value; }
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
export function resetProgress(): void { mem.progress = {}; delete mem.kv.profile; }
