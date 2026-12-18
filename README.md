# Español de Montaña — Travel Spanish PWA

Offline-first Spanish flashcards for Mark's Ecuador / Peru / Argentina / Chile
mountaineering trip (Dec 2026 – Jan 2027). Vanilla JS, **no build step, no CDN** —
every asset is local, so it works with zero signal in the mountains.

## Run it

```sh
npm run serve          # python3 -m http.server 8000
# open http://localhost:8000  (service workers need http(s) or localhost)
npm test               # node --test tests/*.test.js
```

On the Samsung phone: serve/host the folder over HTTPS (or sideload later),
open in Chrome → ⋮ → *Add to Home screen*. After first load it runs fully offline.

## What's here

| File | Role |
|---|---|
| `index.html` / `styles.css` / `app.js` | UI: Review (mixed or one flashcard category from an alphabetical category hierarchy; instructions above the card, score counter beside the dual-needle word-difficulty dial on each card (difficulty is the word's intrinsic lexical difficulty 1–4, never its SRS stage (mature “hola” is still 1/4); blue needle targets the next word by that score (label shows the dragged target; a closer-difficulty card outside the queue is pulled in when one exists; the target never relabels the arriving word) and never switches the mode, which changes only by manual toggle or 🎲 dice randomization per card; harder modes add point weight instead), and the three session-mode groups beneath the card (delivery/recall/response, each row with its right-aligned category name first, then its 🎲 dice in one aligned column, then the mode buttons) — full black needle for the current question, blue needle for the next, dragged left/right across the dial and sticking on release; double-tap/click a list choice to auto-submit), Match, Browse/Search, Grammar, Read, Profile |
| `deck.js` + `regional.js` | 1322 vocab cards: 1128 general-country (26 general categories — travel/mountain/medical/altitude/transport/lodging/food/colors/counting/weather/dates/animals/sports/architecture/mountaineering/body/bones/vehicles/directions/geometry/units/nature/manmade/feelings/flora/fauna — each with common nouns, verbs, and at least three adjectives; weather expanded with temperature words, directions positional/compass, geometry shape/texture, units distance/liters/weight/Fahrenheit, nature natural features, manmade built environment, feelings emotions/states, flora plants/plant parts, fauna wildlife classes/behavior; soroche→EC/PE, puna→AR) + 120 country slang/lingo (30 each EC/PE/CL/AR) + 48 cussing (12 each EC/PE/CL/AR, nouns and verbs, register notes — recognition first) + 36 idioms (12 general + 6 each EC/PE/CL/AR), all with usage/register notes. Every card country-tagged general/EC/PE/CL/AR, carries its standard (Castilian) form, and regional variants where they exist |
| `dialect.js` | Dialect settings (pure): standard base always, focus country EC/PE/CL/AR/none, mixture ratio (regional share of reps/new cards), variant display inline/separate/hidden, drill target mixed/standard/regional, presentation model (standard primary + ◆ country-tagged variant chips), tú/vos/usted guidance per country, TTS locale |
| `grammar.js` | Present/preterite/imperfect/ir+a future/commands, tú/vos/usted, verbs grouped regular vs irregular, each split -ar/-er/-ir (hablar/comer/vivir; estar; ser/tener/querer/poder; ir), shown as a tappable index + grouped selector in Grammar; 93 conjugation drill cards (vos = AR-tagged) in the same SRS/interleaving |
| `verb-activity.js` | Verb activity (pure): infinitive vocab gate (meaning right unlocks), then a 3×3 conjugation matrix (1st/2nd/3rd person × singular/plural, tú+vos in 2nd singular) for 150 general deck/common verbs; present/preterite/imperfect/future/command/conditional/subjunctive with stem-change/irregular/reflexive engine; cells fill by drag/drop aided chips, text entry, or tap-to-speak; each tense saves (autosave + Save draft) and submits separately, answers persist per verb/tense across navigation |
| `profile.js` | Per-domain proficiency (29 vocab + grammar/listening/speaking) **and** per-area proficiency (Reading+Writing / Hearing / Speaking), exponential decay to a 35% floor (half-lives 45/60/30 d domains; 45/30/30 d areas), 35-item adaptive placement calibrator with area-tagged items setting both |
| `itinerary.js` + `AI-LESSONS.md` | Rule-based daily lesson assembler from itinerary legs (activity vocab, slang near arrival, grammar arc, weakest domain); AI pack generation design + guardrails |
| `srs.js` | SM-2 lite, pure module (Again/Hard/Good/Easy; ease 1.3–2.8; Again relearns in ~10 min, then expanding intervals 1 d → 6 d → ease-scaled); per-card persisted stage/peakStage (lapse demotes one step), mode history, stretch-practice grading (success leaves schedule untouched) |
| `modality.js` | Three-area modality matrix (11 prompt→response formats, tiers 1–4) for profile/SRS weighting, SRS-stage difficulty ladder + proficiency unlock, TTS rate progression (stage offsets, auto-advance), persisted settings incl. session mode |
| `session-mode.js` | Learner-controlled session modes (pure): delivery reading/listening × recall aided/generation × response choose/write/speak toggles (generation cannot choose from a list; exactly one answer surface; aided-recall lists always have five choices), difficulty = intrinsic lexical difficulty alone (1–4; category/length/phrase/cognate/regional/irregularity, never SRS stage or dial target), mode point weight delivery+recall+response (points 1–8), a 🎲 dice for each dimension randomizes delivery/recall/response per card (response picks among responses valid for the effective recall; off = never auto-switch), mode analytics by delivery/recall/response/combo for profile + lesson advice, dynamic scoring with partial credit for near writing/speaking and a session score counter — no self-grade step |
| `learn.js` | Make It Stick mechanics, pure module: interleaving (category + modality + aided/pure), three-bucket session composition (due : new : mature-stretch ≈ 3:1:1, mature not-due cards re-enter at tier 3–4 pure modes), stage-weighted format rotation, hints (first letter → shape → context, grade-discounted), cloze, generation check, calibration |
| `LESSON-PLAN.md` | Principles → features, 10–15 min session structure, weekly trip rhythm, drill vs. mixed |
| `NATIVE.md` | Optional React Native / Jetpack Compose path: portable pure core, platform adapters (offline speech, notifications), decision matrix, migration triggers |
| `store.js` | Progress in IndexedDB → localStorage → memory fallback; JSON export/import |
| `speech.js` | Web Speech TTS (Spanish voice) at adjustable rate — Slow 0.60× / Careful 0.75× / Natural− 0.90× / Native 1.00×, clamped, never above native — + SpeechRecognition (`es-ES`) pronunciation check; graceful fallback where unsupported |
| `read.js` | Read tab (pure): 36 curated Instagram alpine sample posts (12 each @octavio.s.o / @e_suarezvalladolid / @agusbuscaglia_, linked not copied, permission-first) + passage analyzer turning pasted/OCR'd Spanish into tappable tokens whose tooltip leads with the definition (deck phrase lookup plus broad common-word lexicon and morphological lemma lookup (stem changes, future/conditional/subjunctive/vos, irregular preterites/gerunds/participles, attached clitics, OCR ñ loss, numbers, diminutives/superlatives/-mente, place names, English-caption fallback), so plural/gendered/participle/conjugated forms resolve to their lemma's meaning; deck-example corpus coverage regression asserts every token defined; verb infinitive/tense/person, noun gender, function words, definite ending analysis known or not). Screenshot OCR: see `ocr.js` |
| `ocr.js` | Screenshot OCR, proper per browser/device (paste is not a fallback for unselectable IG text): TextDetector fast path where exposed (flag-gated in Chrome, absent Safari/Firefox), otherwise Tesseract.js WASM with Spanish `spa` data lazy-loaded from pinned CDN on first use then SW/IndexedDB-cached for offline; dark-mode screenshots inverted, small ones upscaled. Submit/paste/drop, plus manifest `share_target` so the installed PWA receives screenshots shared from Instagram/Photos (SW stashes + redirects). Native twin: ML Kit in `mobile/src/ocr.ts` |
| `sw.js` / `manifest.webmanifest` | Offline precache + installable PWA |

Features (Make It Stick design — see LESSON-PLAN.md): interleaved sessions
(categories mixed; due + new + mature-stretch buckets in one queue) under
compact session-mode toggles above the card — delivery Reading/Listening,
recall Aided/Generation, response Choose/Write/Speak — flippable
mid-session, with exactly one answer surface at a time (no typed entry
alongside visible options; generation is written or spoken, never chosen
from a list). Answers are scored dynamically against the target with
partial credit for near writing/speaking, a session score counter
(points = word difficulty 1–4 + mode weight, shown
on the dial's full black needle with its breakdown; dragging a finger
left-to-right across the dial moves the shorter blue future needle
harder, right-to-left easier — it sweeps animated with the drag, then
snaps to a whole step and sticks when the press ends, queueing that
mode step for the next question only, with a preview of its mode/total), exact list answers auto-advance, spoken
answers submit when heard, and the derived grade feeds the SRS — no
"how hard was that?" step. 💡 hints discount the score. TTS speed
adjustable 0.6–1.0× with optional auto-advance as Hearing improves,
per-card elaboration note, failed cards re-queued later in the session,
session-end reflection + final score, dialect focus + mixture ratio (standard Castilian base, regional variants as ◆ country-tagged chips with tap/hover usage notes, drill targeting by share; browse country filter separate), grammar reference
tables, Match tab (index-card strips: drag/tap-tap Spanish onto English;
Opposites pairs mode — Spanish strip onto its Spanish opposite — and
hard mode — type the opposite of a shown Spanish word; Fill in the
blank easy — choose the missing Spanish word/phrase from five options
(double-tap an option to submit; the result shows for a second, then
the next question loads automatically) —
and hard — write it from scratch, both from deck example sentences and
filterable by vocab set; aided/pure recall, no SRS change), decayed domain+area proficiency profile + placement calibrator, itinerary
trip lessons, 🔊 TTS, 🎤 mic pronunciation check, progress stats,
deck browse/search, export/import JSON (progress + profile + settings).

Notes:
- Speech recognition on Android Chrome generally needs network; the UI says so
  and falls back to listen-and-repeat. TTS depends on an installed Spanish voice.
- Food deck deliberately avoids beans/tomatoes.
- Regional traps flagged on-card: *colectivo* = shared taxi (CL) vs bus
  (AR); *ahorita* is elastic; *boludo/huevón* recognition-only.

## Roadmap

1. **Vocab (now)** — seed deck + SRS review loop; grow deck from trip encounters
   (add-card UI, per-category new-card limits, leech handling).
2. **Phrases** — sentence-pattern drills (¿Dónde está…? / Quiero… / Me duele…);
   grammar drills + usted/vos shipped, patterns still to add.
3. **Listening** — dictation + adjustable speed shipped (modality matrix);
   next: number & price listening (altitudes, times, money).
4. **Speaking** — hear→speak shadowing shipped; next: mic-check everywhere,
   scenario role-plays: refugio check-in,
   bus station, pharmacy, guide briefing, altitude-symptom report.
5. **Sync (later)** — offline-first, sync-when-online: progress is already a
   single JSON-able object (`store.js`), so a backend only needs last-write-wins
   per card keyed by `lastReviewed`. No repo/backend created yet — pending Mark's call.

## Sync
Fully offline by default. `sync.js` is sync-ready (envelope, outbox, LWW/tombstone merge, local-only adapter, config-gated Supabase stub); cloud backend deferred. See [SYNC.md](SYNC.md).
