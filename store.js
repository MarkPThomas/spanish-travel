// @ts-check
/**
 * @typedef {import('./srs.js').Progress} Progress
 * @typedef {import('./profile.js').Profile} Profile
 * @typedef {Record<string, any>} AppSettings
 * @typedef {{progress: Progress, profile: Profile|null,
 *   settings: AppSettings|null, sync: any}} BackupBundle
 */
// Progress storage: IndexedDB, falling back to localStorage, then memory.
// Progress shape: { [cardId]: srsState }; profile shape: see profile.js.
const DB_NAME = "spanish-app", STORE = "kv", KEY = "progress-v1",
  PROFILE_KEY = "profile-v1", SETTINGS_KEY = "settings-v1";
/** @type {Record<string, any>} */
const memory = {};

/** @returns {Promise<IDBDatabase>} */
function idb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no-indexeddb"));
    const req = indexedDB.open(DB_NAME, 1);
    // Never let a blocked/stalled IDB open hang init on a blank card:
    // time out and fall through to localStorage/memory.
    const timer = setTimeout(() => reject(new Error("indexeddb-timeout")), 1500);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => { clearTimeout(timer); resolve(req.result); };
    req.onerror = () => { clearTimeout(timer); reject(req.error); };
    req.onblocked = () => { clearTimeout(timer); reject(new Error("indexeddb-blocked")); };
  });
}
/** @param {string} [key] @returns {Promise<any>} */
async function idbGet(key = KEY) {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
/** @param {any} value @param {string} [key] @returns {Promise<any>} */
async function idbPut(value, key = KEY) {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
  });
}

/** @param {string} key @returns {Promise<any>} */
async function loadKey(key) {
  try { const v = await idbGet(key); if (v) return v; } catch { /* fall through */ }
  try { const v = localStorage.getItem(key); if (v) return JSON.parse(v); } catch { /* fall through */ }
  return memory[key] || null;
}
/** @param {string} key @param {any} value @returns {Promise<string>} */
async function saveKey(key, value) {
  memory[key] = value;
  try { await idbPut(value, key); return "indexeddb"; } catch { /* fall through */ }
  try { localStorage.setItem(key, JSON.stringify(value)); return "localstorage"; } catch { return "memory"; }
}

/** @type {() => Promise<Progress>} */
export const loadProgress = async () => (await loadKey(KEY)) || {};
/** @type {(progress: Progress) => Promise<string>} */
export const saveProgress = (progress) => saveKey(KEY, progress);
/** @type {() => Promise<Profile|null>} */
export const loadProfile = () => loadKey(PROFILE_KEY);
/** @type {(profile: Profile) => Promise<string>} */
export const saveProfile = (profile) => saveKey(PROFILE_KEY, profile);
// Settings: {ttsRate, autoAdvance} — normalized/clamped in modality.js.
/** @type {() => Promise<AppSettings|null>} */
export const loadSettings = () => loadKey(SETTINGS_KEY);
/** @type {(settings: AppSettings) => Promise<string>} */
export const saveSettings = (settings) => saveKey(SETTINGS_KEY, settings);

/** @param {Progress} progress @param {Profile|null} [profile]
 *  @param {AppSettings|null} [settings] @param {any} [sync]
 *  @returns {string} */
export function exportJSON(progress, profile = null, settings = null, sync = null) {
  return JSON.stringify({ app: "spanish-app", version: 4, exportedAt: new Date().toISOString(), progress, profile, settings, sync }, null, 2);
}

/** @param {string} text @returns {Progress} */
export function importJSON(text) {
  const data = JSON.parse(text);
  const progress = data && data.progress ? data.progress : data;
  if (!progress || typeof progress !== "object" || Array.isArray(progress))
    throw new Error("invalid progress file");
  for (const [id, st] of Object.entries(progress)) {
    if (!st || typeof st !== "object" || typeof st.due !== "number" || typeof st.ease !== "number")
      throw new Error(`invalid state for ${id}`);
  }
  return progress;
}

// v1 files have no profile; v2 adds profile; v3 adds settings (TTS rate).
/** @param {string} text @returns {BackupBundle} */
export function importBackup(text) {
  const data = JSON.parse(text);
  return { progress: importJSON(text),
    profile: data && data.profile ? data.profile : null,
    settings: data && data.settings ? data.settings : null,
    sync: data && data.sync ? data.sync : null };
}
