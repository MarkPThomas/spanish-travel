# Native path — optional modules beyond the PWA

Start PWA; add native only where the browser can't reach. No refactor yet —
this is the map so today's code stays portable.

## Shared pure core (portable as-is)

ES modules, no DOM/storage; run unchanged in React Native (Hermes) and
unit-test in Node. For Jetpack Compose they are a spec to port, not reuse.

| File | Core logic |
|---|---|
| `srs.js` | SM-2 lite, per-card stage/peakStage, lapse demotion |
| `learn.js` | Interleaved queue, session composition, hints, calibration |
| `modality.js` | Reading+writing / hearing / speaking formats, difficulty tiers |
| `profile.js` | 11-domain proficiency, decay, calibrator scoring |
| `deck.js`, `regional.js`, `grammar.js` | 300 vocab + EC/CL/AR slang + 93 conjugation cards (data + drills) |
| `itinerary.js` | Rule-based daily lesson assembler |

Not portable: `app.js` (DOM UI), `store.js` (IndexedDB), `sw.js`,
`index.html`/`styles.css`. `speech.js` splits: `normalizeText`/matching
is pure; TTS/recognition calls are the adapter below.

## Platform adapters (one interface, three implementations)

Core code calls these; PWA/RN/JPC each supply an implementation.
Keep signatures async, plain-data in/out, no platform types leaking in.

```ts
interface Storage {           // PWA: IndexedDB · RN: expo-sqlite · JPC: Room
  getAll(collection): Promise<Record[]>
  put(collection, record): Promise<void>   // UUID + updatedAt + tombstone
  exportBundle(): Promise<string>; importBundle(json): Promise<void>
}
interface Speech {            // the native prize for this app
  speak(text, {rate}): Promise<void>       // rate 0.60–1.00, never > native
  listen(lang): Promise<string|null>       // transcript; null = unavailable
  voices(lang): Promise<Voice[]>           // per-country es-EC/CL/AR if present
}
  // PWA: Web Speech (recognition usually needs network on Android)
  // RN: expo-speech + on-device recognizer module · JPC: TextToSpeech +
  //     SpeechRecognizer with offline language packs
interface Notify { schedule(id, atMs, title, body); cancel(id) }
  // daily session reminder; PWA: in-app only
interface Sync { push(records); pull(sinceMs) }  // see SYNC-DESIGN.md; Supabase REST, fetch-only
interface LessonPacks { fetchPack(itinerary): Promise<Pack> }
  // future AI-assembled lessons (AI-LESSONS.md); download online, use offline
```

## React Native path (preferred)

- **Expo first** (managed workflow): `expo-sqlite`, `expo-speech`,
  `expo-notifications`, `expo-file-system`. EAS Build for a sideloadable
  APK; no Play Store required.
- **Speech recognition** is the gap: Expo has no first-party recognizer;
  use a community module with a config plugin (on-device where Android
  supports it), falling back to today's online Web Speech behaviour.
- **Bare RN** only if that module forces it.
- **New Architecture**: default in current RN; custom native code as
  TurboModules (typed JS↔native), Fabric for UI. Avoid old bridge modules.
- **Code sharing**: monorepo — `packages/core` (the pure modules above,
  converted to TypeScript once), `apps/pwa`, `apps/mobile`. Same tests
  run against core for both. This is the main reason RN beats JPC here.

## Jetpack Compose path

Kotlin + Compose, Room, platform TTS/SpeechRecognizer (best offline
Spanish packs), WorkManager. Best Android-native speech story. Cost:
**every pure module ported to Kotlin and maintained twice** (SRS,
interleaving, profile, modality ≈ 1,300 lines + tests), or core kept in
JS via an embedded engine (ugly). Choose only if Android-only forever
and offline recognition quality dominates.

## Decision matrix

| Need | PWA | RN/Expo | JPC |
|---|---|---|---|
| Offline SRS/interleaving/profile | ✅ today | ✅ | ✅ |
| TTS with speed dial | ✅ | ✅ expo-speech | ✅ |
| Offline speech recognition | ❌ usually online | ⚠️ community module | ✅ offline packs |
| Per-country voices | ⚠️ browser-dependent | ⚠️ device-dependent | ✅ best control |
| Reliable daily reminder | ⚠️ in-app only | ✅ notifications | ✅ |
| Share logic with PWA | — | ✅ same core | ❌ port |
| iOS later | ✅ | ✅ | ❌ |
| Build/maintain cost | lowest | medium | highest (×2 logic) |

## Migration triggers (any one justifies RN shell)

1. Speaking drills wanted offline (refuge/tent, no signal).
2. Daily reminder must fire with app closed.
3. AI lesson packs need background download/sync.
4. PWA install/update friction on the phone becomes a real annoyance.

Until then: PWA stays the product. When triggered, build the RN shell
around the same core — UI rewrite only, progress migrates via export bundle.

## What stays PWA regardless

Deck/grammar authoring, lesson-plan tuning, calibrator review,
quick fixes mid-trip (no app-store review, instant deploy), desktop use.

## Offline packs (v84)

Pack catalog/state/download logic is `packs.js` (pure, injected
caches/fetch adapters). Native implements the same port over
expo-file-system/SQLite; pack ids, catalog shape and removal semantics
unchanged. Background download of packs is a native-shell trigger;
PWA downloads are explicit, in-app, per pack.
