// Sync status hook (separate from app.js): local-only until cloud configured.
import { SyncEngine, Outbox, indexedDbStorage } from './sync.js';
export const syncEngine = new SyncEngine({ outbox: new Outbox(indexedDbStorage('spanish-app-sync')) });
syncEngine.init().then(() => { const el = document.querySelector('#sync-status');
  if (el) el.textContent = 'Sync: ' + syncEngine.status().label; }).catch(() => {});
