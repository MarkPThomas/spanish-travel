# Spanish Travel — native app (Expo / React Native / TypeScript)

Native shell for Mark's travel Spanish (Ecuador / Chile / Argentina),
built on the PWA's pure core in the parent folder. Standard (Castilian)
base with EC/CL/AR regional variants layered at a chosen mixture share,
Make It Stick mechanics (interleaving, generation-first, confidence
calibration), modality ladder (select → write EN → write ES → speak ES),
TTS rate 0.60–1.00× (native cap, never above).

**No APK has been built.** This is a scaffold: source, config, and a
node-tested core. Building requires Mark's Expo account (below).

## What's here

- `src/core/` — TypeScript port of the PWA pure modules: `srs.ts`
  (SM-2 lite, persisted stage, lapse demotion, stretch), `modality.ts`
  (format matrix, tier caps, grade weights, TTS rate progression),
  `dialect.ts` (focus country, mixture share, variant chips, address
  guidance), `profile.ts` (11 domains + 3 areas, decay model; the PWA
  calibrator bank is not ported yet), `learn.ts` (interleaved
  due/new/stretch session, hints, calibration), `speechText.ts`
  (normalization, rate clamp), `deck.ts` (100-card seed subset of the
  PWA's 300: 62 general + 13 EC + 12 CL + 13 AR, variants preserved).
- `src/storage/db.ts` — offline progress in expo-sqlite (one row per
  card state + settings/profile KV). Falls back to in-memory only if
  SQLite is unavailable, and the UI says which backend is active.
- `src/speech/tts.ts` — expo-speech adapter, rate clamped 0.60–1.00.
- `src/speech/recognition.ts` — honest stub (see below).
- Screens: Review (interleaved queue, type-to-generate, confidence,
  hints, reveal, Again/Hard/Good/Easy, TTS prompt + rate control,
  dialect chips), Browse, Stats/profile, Settings (focus country,
  mixture %, TTS rate).

## Speech recognition: module choice + current state

Chosen module: **`expo-speech-recognition`** (community module by
jamsch; config plugin over Android `SpeechRecognizer` / iOS
`SFSpeechRecognizer`, on-device where the OS supports it). Expo has no
first-party recognizer.

It is **not bundled in this scaffold** and is not faked: the module
contains native code, so it only runs in an EAS development build —
never in Expo Go. `listenOnce()` currently returns
`{status: "unavailable"}` and speaking drills fall back to *say it
aloud, type what you said, self-grade*. `RECORD_AUDIO` is already
declared in `app.json` so the dev build is ready. To enable it:

```sh
npx expo install expo-speech-recognition
# add "expo-speech-recognition" to plugins in app.json, then rebuild the dev client
eas build --profile development --platform android
```

## Install / run — honestly

Prereqs: Node 20+, and **Mark must log in to his own Expo account**
(`npx eas login`) — builds are tied to that account; nobody else can
build under it. First time only, link the project (fills in the real
EAS project ID, replacing `REPLACE_AFTER_EAS_INIT` in `app.json`):

```sh
cd mobile
npm install
npx eas init
```

### 1. Expo Go (quick look, limited)

```sh
npx expo start   # scan the QR code with Expo Go on Android
```

Works: review/browse/stats/settings, TTS, SQLite progress.
Does **not** work: speech recognition (native module, see above), and
anything requiring custom native code. Expo Go is a preview shell, not
the trip build.

### 2. EAS development build (the real on-device test)

```sh
eas build --profile development --platform android
```

Produces an installable APK (dev client). Download it from the EAS
build page and sideload it (allow "install unknown apps" for your
browser/files app). Then `npx expo start --dev-client` for live JS
reloads. This is also the build that can later include
expo-speech-recognition.

### 3. Preview / production APK (standalone, sideload)

```sh
eas build --profile preview --platform android     # internal APK
eas build --profile production --platform android  # versioned APK
```

Both profiles emit APKs (not AABs) because this is a personal
sideload app, no Play Store. If it ever goes to Play, switch
production `buildType` to `app-bundle` in `eas.json`. Sideloading:
download the APK, open it, allow unknown-app installs when prompted.
Updates are manual — install the newer APK over the old one; SQLite
progress survives (same package `com.markpthomas.spanishtravel`).

Free-tier EAS builds queue and can be slow; a local build
(`eas build --local`) needs the Android SDK/JDK installed instead.

## Verify

```sh
npm run test:core   # compiles src/core with tsc, runs node sanity tests
npm run typecheck   # tsc --noEmit over the whole app (needs npm install)
```

## Known gaps vs the PWA

- Seed deck is 100 of 300 cards; grammar conjugation cards and the
  calibrator bank are not ported yet.
- No sync/import from PWA progress yet (export bundle is the planned
  bridge — see `../NATIVE.md` / `../SYNC.md`).
- Speech recognition stubbed as described above.
- No app icon asset yet (adaptive icon background only).
