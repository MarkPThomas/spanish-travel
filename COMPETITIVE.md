# Competitive Audit — Spanish App

Dec 26, 2026. Apps considered: Duolingo, Babbel, Rosetta Stone, Busuu,
Memrise, Anki, Quizlet, LingQ, Pimsleur, Drops, Mondly, Clozemaster,
Language Reactor, HelloTalk/Tandem, Speechling, FluentU, Mango, italki,
SpanishDict, ConjuGato, Ella Verbs, Kwiziq, Dreaming Spanish.
UX passes for mobile/web later in Figma (Mark) — this is contents,
mechanics, games, gamification, UX patterns only.

## What each does best (steal-worthy)

| App | Best at | Gap vs us |
|---|---|---|
| Duolingo | Habit loop: streaks+freezes, leagues, quests, mistake explanations, stories, AI roleplay/video call | No freeze/quest/league; explain-my-answer thin |
| Babbel | Conversation dialogues, grammar-in-context, review manager, live classes | Grammar tips not attached to every item |
| Rosetta Stone | Immersion/no-translation, TruAccent pronunciation scoring, image prompts | No image delivery yet (reserved axis); accent score coarse |
| Busuu | CEFR courses, native-speaker community corrections, study plan w/ ETA, certificates | No human correction; no ETA |
| Memrise | Native-speaker video clips, difficult-words list, AI buddies | No native video; difficult list = quick win |
| Anki | FSRS scheduling, decks/add-ons, cloze, image occlusion, stats | SM-2 not FSRS; no image occlusion |
| Quizlet | Learn mode, Match gravity game, sets/classes, diagrams | Timed match variant |
| LingQ | Import anything, known-word counter, word status 1–4, reading stats | Known-words = quick win; status shading in Read |
| Pimsleur | Audio-first hands-free, graduated recall, driving mode | No hands-free/auto-advance audio lesson |
| Drops | 5-min visual vocab, swipe mechanics, topic drops | Session length presets; swipe answer |
| Mondly | AR/VR, chatbot, daily lessons, phrasebook | — (AR skip) |
| Clozemaster | Cloze in authentic sentences, frequency bands, listening cloze | Sentence bank scale; frequency ordering |
| Language Reactor | Dual subtitles Netflix/YouTube, hover lookup, line repeat, Anki export | Video subtitle mode for own files |
| HelloTalk/Tandem | Human language exchange, corrections in chat, moments | Human layer (backend/social, later) |
| Speechling | Record→native coach feedback, sentence shadowing library | Shadowing mode; coach = human layer |
| FluentU | Real video clips, clickable captions, quizzes from clips | Clip library licensing |
| Mango | Conversation + culture notes, voice comparison, placement | Culture notes per phrase |
| italki | 1:1 tutors, community, placement | Tutor marketplace (skip; link out) |
| SpanishDict | Dictionary/conjugation reference, drills by tense/pronoun, vocab lists | Reference depth (mesh partly covers) |
| ConjuGato | Fast conjugation drills, filters (tense/pronoun/regularity/frequency), ser/estar, por/para, gender quizzes | Contrast quizzes (ser/estar, por/para) |
| Ella Verbs | Step-by-step conjugation building, 50 levels/19 tenses, weak-pattern SRS | "Show the steps" ending breakdown |
| Kwiziq | Grammar brainmap, diagnostic kwizzes, personalised study plan | Brainmap ≈ category graph (have); diagnostics per grammar point |
| Dreaming Spanish | Graded comprehensible-input video, hours tracker, levels | Input-hours tracker; graded passage library scale |

## Gaps ranked

Quick wins (implemented v86): streak freeze (Duolingo), difficult-words
list (Memrise), known-word counter (LingQ), weekly quest (Duolingo),
explain-my-answer tip (Duolingo/Babbel).

Implemented v87: contrast quizzes ser/estar·por/para·preterite/imperfect·
saber/conocer·pedir/preguntar (ConjuGato); conjugation steps (Ella);
hands-free audio lesson (Pimsleur); input-hours tracker (Dreaming);
word-status shading in Read (LingQ); timed Match (Quizlet).

Next: session presets 5/10/20 min
(Drops); study-plan ETA (Busuu); culture notes (Mango); shadowing
(Speechling); subtitle mode for own video (Language Reactor/FluentU);
FSRS option (Anki); image delivery (Rosetta/Drops).

Later/skip: human corrections/exchange/tutors (Busuu/HelloTalk/italki —
social+moderation), native video library (Memrise/FluentU — licensing),
AR (Mondly), leagues with real users (needs backend accounts; local
leaderboard exists), hearts/energy paywall mechanics (anti-pattern,
reject), ads/subscription gating (reject for this app).

## Differentiators — what we have that they don't

- **Cross-cutting axes everywhere**: recall × prompt × response ×
  category × tense × practice-structure, dice-randomizable per axis.
  Competitors fix mode per exercise type.
- **Category graph/mesh**: prerequisites, unlocks, completion dates,
  retest fadeout (weekly→annual), walkable parent/sub/related, heat
  graph zoom category→hierarchy→words. Kwiziq brainmap is closest,
  grammar-only.
- **Dictionary mesh**: etymology/derivation walk up/down/sideways +
  drill family. SpanishDict is lookup, not walkable graph.
- **Closed vs open + functional/mechanical** content patterns with
  real completion denominators.
- **Mountaineering/travel depth**: glaciers, snow/ice, refugio,
  alpinism prerequisites, Ecuador/Chile/Argentina dialect + vos/usted,
  country food (ceviche/asado/cocktails). No competitor has this.
- **OCR photo → diagram → lazy ingest**: screenshot any Spanish,
  tap-word analysis, new words auto-join SRS + sync. LingQ imports
  text, not photos with grammar diagramming.
- **Karaoke**: bouncing-ball lyrics, own MP3 + tap-sync, mic scoring.
- **Handwriting**: stylus canvas + paper-photo OCR grading.
- **Personas × personality × country** offline, remote Claude/Codex
  backend opt-in with own keys.
- **Offline-first modular packs**, no account, no ads, no energy cap,
  progress local-first + opt-in sync, shared vs personal DB split.
- **CEFR/DELE/SIELE mapping** per skill/category with level tests,
  without pretending certification.
- **Four skills assessed separately** + category proficiency +
  lesson-plan gates ≥80%, custom plans from graph goals.
