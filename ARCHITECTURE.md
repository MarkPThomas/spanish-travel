# Spanish App — Architecture & Build Strategy

Dec 25, 2026. Strategy document only; no UI built from it yet.
Companions: `LESSON-PLAN.md` (learning principles), `AI-LESSONS.md`,
`SYNC.md`. This doc is the map for returning to work in bits: what the
sections are, what cuts across all of them, what to reuse, what to build
in what order.

## Where we are (v59)

Tabs: Review (flashcards), Match (pairs / opposites / fill-blank),
Browse, Grammar (verb conjugation matrix + tables), Read (passage/OCR
diagramming), Profile. Deck ≈1,322 cards across ~30 themed categories
(grouped: Body & health / Everyday life / Language & register /
Outdoors & mountains), each category carrying nouns + verbs +
adjectives. Offline-first PWA, SM-2 SRS, TTS/STT, dynamic scoring.

The gap Mark named Dec 25: everything is word-sized (vocab) or
analysis-sized (Read/translation). Missing are the two utterance-sized
sections — **short common phrases** and **longer speech** — drilled,
not just read.

## The four cross-cutting concerns (explicit, everywhere)

Every drill in every section is a point in this space. New sections
must not invent their own mode system; they plug into these axes.

1. **Recall style** — `aided` (Spanish present, recognize/choose) vs
   `generative` (meaning/situation given, produce Spanish from scratch).
   Already `RECALLS` in `session-mode.js`. Generative cannot be
   answered from a list (choosing it moves Choose→Write) — keep that
   invariant for phrases/speech too, with one exception below
   (response-selection in dialogues, §Phrases).
2. **Prompt style** — `reading` (written) vs `listening` (TTS audio, no
   transcript). Already `DELIVERIES`. **Images later**: reserve
   `image` as a third delivery value now in the type/docs so prompt
   rendering is a switch, not a rewrite; do not build it yet.
   Prompt language (ES prompt → EN answer vs EN prompt → ES answer)
   already exists in `modality.js` formats; keep it a format property,
   not a fifth user toggle.
3. **Response style** — `choose` (selection/matching, always exactly
   **5 choices** when aided) vs `write` (typing) vs `speak` (STT).
   Already `RESPONSES`. Matching (Match tab) is choose-at-board-scale.
4. **Categories/themes** — feelings, food, travel, mountains, climbing…
   Already `CATEGORIES`/`CATEGORY_GROUPS` in `deck.js`, alphabetical
   hierarchy. **A category is an orthogonal tag, not tied to a
   section or item type** (Mark, Dec 25): the same category cuts
   across vocab (any POS), phrases, and speech/passages. Counting is
   the clearest example — number nouns (*tres, tercero*), counting
   phrases (*¿cuánto cuesta?, somos cuatro*), and a passage with
   prices/times all carry `counting`; likewise `weather` spans
   adjectives (*nublado*), phrases (*va a nevar*), and a weather-report
   passage, and `climbing` spans nouns, verbs, refugio phrases, and
   guide-briefing speech. So: items carry `categories[]` tags
   independent of their type/section; a category session can mix item
   types (or filter to one type), and category progress/coverage
   aggregates across types. Never encode category in the section/tab
   structure. **New: user-created custom categories.** A category is a
   named set of prompt ids (any section: card, phrase, passage) the
   user assembles to customize study ("Refugio small talk", "Bus
   station"). Stored locally (IndexedDB via `store.js`), sync-ready
   (UUID + tombstone per `SYNC.md`), usable as a session filter
   anywhere the built-in category picker appears. Built-in categories
   stay read-only seed data; custom ones never mutate the deck.

Dice randomization per axis, mode analytics, and point weights
(delivery +1, generative +1, write +1, speak +2) already exist in
`session-mode.js` and apply unchanged to new sections. Difficulty is
intrinsic to the item (never SRS stage, never the dial) — phrases and
passages need their own intrinsic score (length, idiom load, tense
range, speed for listening) feeding the same 1–4 scale.

### Standing UI rules (all sections, no exceptions)

Instructions above the card; mode rows below the card, category
right-aligned → 🎲 dice → mode buttons, dice on one vertical axis;
score beside difficulty dial; no nested scrolling (fold/expand in
place); exactly one answer surface (choose XOR write XOR speak);
double-tap same choice auto-submits; aided lists always 5; no auto
listening/speaking without dice (headphones/privacy); offline-first —
everything below must work in a tent.


## Content patterns — another cross-cutting dimension (Mark, Dec 25)

Orthogonal to recall/prompt/response/category: **what shape is the
content set?** Two sub-axes, tag every item/set with both:

1. **Closed vs open-ended lists.** Closed = finite, enumerable,
   completable: alphabet, pronunciation (incl. written accents /
   stress rules), counting (cardinal + ordinal), days of week, months,
   verb persons, question words. Open = unbounded: vocab themes,
   phrases, passages, idioms — there is always more.
2. **Functional/mechanical vs open-ended use.** Functional =
   formulaic production with a right answer computable from a rule or
   clock/calendar: telling time of day, dates, counting/arithmetic,
   weather reports, prices, directions/distance, conjugation.
   Open-ended use = free expression: conversation, retelling, opinion,
   feelings — many acceptable answers, scored by coverage/appropriateness.

Implications:

- **Completion/mastery semantics differ, show them differently.**
  Closed sets get a real denominator: "23/27 letters", "12/12 months",
  100% completable, mastery = every item mature in SRS. Open sets get
  coverage, never a fake % of infinity: "214 phrases seen, 96 mature",
  coverage vs a named target corpus if one exists. Progress UI, streaks
  and gamification hooks must not treat the two alike.
- **Sequencing.** Closed/functional sets are prerequisites and
  early wins: alphabet+pronunciation/accents first (unlocks reading
  aloud everything else), counting/days/months/time early (travel
  utility from day one), then open themes interleaved. Mechanical
  drills can be generated procedurally (random time, random price,
  random date) — infinite reps from a closed rule, no authoring cost;
  schedule them as warm-ups interleaved with open material, not as
  SRS items to memorize.
- **Content authoring.** Closed lists: author once, exhaustively,
  regression-assert completeness (like OCR definitions 0-missing).
  Functional: author generators + templates with slots (time, weather,
  quantity), not fixed items. Open: author/harvest continuously,
  corrections and real conversation feed it. Categories/themes (§4)
  tag across all of it — a closed set like counting is also a
  category whose phrases/passages live alongside its list items.
- **Scoring.** Closed/functional: exact answer exists — strict
  scoring, speed can count. Open: partial credit / key-vocab coverage
  (existing `scoreAttempt` + retell variant), accent-only errors
  distinguished in pronunciation sets specifically.
- **Phrases/Speech placement.** Phrases are open content with
  functional pockets (time, weather, counting phrases are templates —
  later slice: slot-fill variants of one phrase). Speech passages are
  open; weather-report passages are the functional end. Tag phrase/
  passage items `pattern: closed|open`, `use: functional|open` when
  the data pass (build step 1) touches them; no UI change in the
  Phrases first slice beyond the tag existing in the data model.

## Practice structure — blocked vs interleaved (Mark, Dec 25)

Another cross-cutting dimension, from *Make It Stick*: **how items
are ordered within and across sessions**. Two poles:

- **Focused/blocked repetitive practice** — one thing at a time,
  repeated: one category, one POS, one tense, one phrase set, one
  mode combination, drilled in a block. Feels fluent fast; good for
  first encoding, form/mechanics (conjugation cells, pronunciation,
  gender endings), and confidence. Risk: illusions of mastery —
  blocked success does not predict retrieval when the cue/context
  changes, because the learner never has to *choose* which tool
  applies.
- **Interleaved practice** — mixed: categories, POS, tenses, item
  types (vocab/phrase/passage), and mode combinations shuffled so
  each item requires discrimination ("which tense? which register?
  noun or verb?") before production. Feels harder, scores lower
  in-session, retains and transfers better. The dice randomization
  already in `session-mode.js` is interleaving at the mode-axis
  level; this dimension extends it to content.

This dimension operates at **two levels**, both designed, neither
hard-coded into sections:

1. **Session mode (within/across sections).** A session-level
   control, peer to recall/prompt/response: `blocked` (single
   category/type/mode, repeats allowed) vs `interleaved` (mixed
   queue drawn across the selected categories/types/modes) vs
   `mixed ramp` (block to introduce, then interleave to consolidate
   — the default arc for new material). Applies within a section
   (interleave verb tenses in Grammar; interleave phrase categories)
   and across sections (one queue mixing vocab cards, phrases, and
   passage sentences under a shared category — possible because
   categories are orthogonal tags and items share the prompt-engine
   shape). SRS due-queue (`learn.js`) is already a natural
   interleaver; blocked mode is the deliberate override for focused
   repair ("my preterite endings", "refugio phrases before tomorrow").
2. **Lesson plan / syllabus sequencing (across days/weeks).** The
   ordering layer above sessions: what to introduce when, in what
   order, when to advance, and how earlier material returns.
   Principles: introduce blocked (encode the new set/form), then
   interleave with prior sets (discriminate + retrieve), then space
   (SRS intervals, retrieval after delay, not massed re-reading).
   **Mastery gates**: advance on interleaved/generative evidence,
   not blocked/aided score — e.g. a closed set (months, counting)
   is "done" when produced generatively, mixed with other sets,
   after a delay; an open theme advances by coverage + mature-item
   count, never 100% (see Content patterns). Syllabus is data, not
   code: ordered units referencing categories/sets/types + gate
   criteria, so lesson plans can be authored, customized, and
   AI-generated (`AI-LESSONS.md`) without touching the engine.
   Analytics (mode/category/POS error rates) feed the syllabus:
   weak discrimination pairs (ser/estar, preterite/imperfect,
   el/la) get deliberately interleaved contrast blocks.

Implications:

- **Queue builder is the seam.** One function takes (item pool from
  category/type filters, practice structure, mode axes/dice, SRS
  due state) and emits the session queue; sections never order
  their own items. Blocked = pool narrowed + repeats; interleaved =
  pool widened + shuffle with no same-type runs; ramp = phased pool.
- **Scoring honesty.** In-session score will drop under
  interleaving by design; progress/gamification must compare like
  with like (blocked score vs interleaved score labelled, mastery
  credited from interleaved/generative/delayed retrieval). Do not
  let the UI punish the harder, better mode.
- **Retrieval over re-exposure.** Both poles are retrieval practice
  (produce, then feedback), never re-reading lists; blocked repeats
  should still vary prompt/response axis so repetition is retrieval,
  not echoing. Spacing lives in SRS; interleaving lives in the
  queue; the syllabus schedules both.
- **Build placement.** Session-mode toggle + queue builder land with
  the prompt-engine extraction (build step 2) since every section
  consumes the queue; syllabus data model + gates come after
  Phrases/custom categories exist to sequence (after step 4), first
  as a static default path over closed sets → core themes.

## New section A — Phrases (short common phrases + responses)

Unit: a **phrase item** — situation prompt, Spanish phrase, English,
optional common response(s), category, register/country tags like
cards. Example: prompt "Ask if the refuge has water" → *¿Hay agua en
el refugio?* → likely reply *Sí, hay una canilla afuera* ("Yes,
there's a tap outside"), which itself becomes the next prompt.

The response chain is the point: phrases are drilled as
**mini-dialogues**, not isolated sentences. All mode combinations:

| Recall | Prompt | Response | Drill |
|---|---|---|---|
| aided | reading | choose | ES phrase → pick meaning (5) |
| aided | listening | choose | hear phrase → pick meaning / pick apt reply (5) |
| aided | reading/listening | write/speak | hear/read ES → type/say the reply |
| generative | reading | write/speak | EN situation → produce ES phrase |
| generative | listening | speak | hear EN situation (or ES question) → answer aloud in ES |
| generative | listening | choose* | hear ES question → choose apt reply (5) |

\*The one deliberate exception to "generative can't choose": choosing
*which reply fits* is generative judgment, not recognition of a shown
answer. Keep it labelled distinctly (e.g. "Reply") so the invariant
stays honest elsewhere.

Seed content: harvest first from what exists — travel-category cards
that are already phrases (*¿puede repetir?*, *necesito ayuda*),
example sentences in `deck.js`, itinerary phrases. Then author
dialogue sets per category (refugio, bus, restaurant, guide, medical).
Corrections from real conversation become phrase items (existing rule).

## New section B — Speech (longer passages)

Unit: a **passage item** — 3–10 sentences of connected Spanish
(narrative, guide briefing, weather report, story), with sentence
segmentation, translation, vocab links into the deck, category.
Sources: Read-tab passages already analyzed (Octavio native text
first), AI-generated lessons (`AI-LESSONS.md`), user-pasted text.

Drills are the same axes at passage scale, chunked so no nested scroll
and one answer surface at a time:

- **Listening comprehension**: hear passage (TTS, rate ≤ native) →
  choose answer to a question (5) / type summary / speak retelling.
- **Dictation**: hear one sentence → type it (partial credit per word,
  existing `scoreAttempt`).
- **Shadowing / read-aloud**: read sentence → speak it, STT compare.
- **Cloze passage**: generative fill-blank across a paragraph
  (extends `fillblank.js`).
- **Retell**: read/hear passage → speak/type it back in own words;
  scored on key-vocab coverage, not exact match.
- **Sentence ordering** (choose/matching at passage scale): shuffled
  sentences → tap into order. This is Match's engine reused.

Passage difficulty: length, sentence complexity, vocab deck-coverage %,
TTS rate. SRS applies per passage and per extracted sentence; missed
words feed back as vocab cards (analytics → lessons loop already
designed).

## Vocabulary breakdowns — 2 today, 4 wanted

Today there are really **two** first-class breakdowns: **verbs**
(Grammar tab: 150-verb conjugation matrix, tense tabs, drag/type/speak
cells) and **everything else** (Review deck, where nouns/adjectives/
adverbs are mixed into themed categories; part of speech is only
inferred in the Read lexicon, not a deck field). Mark's question:
should it be four — verbs, nouns, adjectives, adverbs? Yes, as
**views/filters over one deck**, not four decks:

1. **Verbs** — exists; refine: link matrix ↔ deck card ↔ phrases using
   the verb; irregular/stem-change drills as their own queue.
2. **Nouns** — needs: explicit `pos` + gender/article on every card
   (data pass), gender drills (el/la choose-5), pluralization.
3. **Adjectives** — needs: `pos` pass, agreement drills (gender/number
   endings in phrase context — the deferred agreement arcs belong
   here), opposites already exist.
4. **Adverbs** — thinnest today (scattered: *muy, ya, siempre, bien*…);
   needs: seed set per category (time/manner/place/degree),
   adjective→adverb (-mente) formation drills, placement in phrases.

Prerequisite for 2–4: one data pass adding `pos` (and noun gender) to
deck tuples, regression-asserted like the OCR-definition pass
(0 unclassified). Then a POS filter beside the category picker in
Review/Browse — same session engine, no new tab needed initially.

## Refactor / reuse map

Build once, layer sections on top:

- **Prompt engine** (extract from `app.js` Review rendering): given an
  item + mode (recall × delivery × response), render prompt, one
  answer surface, score, feedback. Vocab card, phrase, and passage
  sentence are all items with `prompt/answer/accept[]/category/
  difficulty`. This is the key refactor; today Review, Match,
  fill-blank, opposites, verb-activity each hand-roll it.
- **Mode matrix**: `session-mode.js` (toggles, dice, weights,
  analytics) + `modality.js` (format tiers) — reuse as-is; add
  `image` delivery value reserved, phrase/passage formats as new
  matrix cells.
- **Scoring**: `scoreAttempt` partial credit — reuse for phrase typing,
  dictation, retell (key-vocab variant).
- **SRS**: `srs.js` per item id — phrases/passages/custom-category
  items get ids in the same store; interleaving in `learn.js`
  generalizes from cards to items.
- **Speech**: `speech.js` TTS/STT + rate ladder — reuse; passage
  listening adds sentence-by-sentence replay.
- **Categories**: picker component + hierarchy — reuse; custom
  categories join the same picker.
- **Read/passage analysis**: `read.js`/`passage.js` diagramming feeds
  Speech items; OCR definitions already 0-missing.

## Build order (phased, each bit returnable)

1. **Data pass**: `pos` + noun gender on deck; phrase items harvested
   from existing phrase-cards/examples into `phrases.js` seed.
   (No UI change; tests assert coverage.)
2. **Prompt engine extraction**: Review runs on it, behavior identical
   (regression tests first). Unlocks everything below.
3. **Phrases tab, aided+generative × reading × choose/write** — first
   slice (below). Listening/speak added next, same engine.
4. **Custom categories**: create/name/add items from Browse + any
   drill's "add to…" ; session filter. (Small, high personalization.)
5. **POS views**: noun gender + adjective agreement + adverb seed/drills
   as Review filters.
6. **Speech tab**: passage item + listening comprehension + dictation,
   then shadowing/retell/ordering. Seed from Octavio/Read passages.
7. **Image delivery** (when wanted): prompt-style third value.

**First slice recommendation**: steps 1+3 minimal — harvest ~60 phrase
items across travel/refugio/food/guide with replies, Phrases tab on
the existing mode rows (reading only, choose-5 + write), SRS + score
wired. It proves the item/engine shape on real content before the
full engine extraction is generalized to Speech.

## Verbs two directions + tense groupings (Mark, Dec 25)

Verbs are approached **two ways**: (1) per-verb, all tenses/forms
(existing matrix), and (2) **tense-focused** — one tense grouping
across many verbs (only future, only past = preterite+imperfect,
only imperative…). Tense is another orthogonal tag/filter, peer to
category: `TENSE_FOCUS` in `verb-activity.js` (all/present/past/
future/imperative/conditional/subjunctive); focused mode restricts
tense tabs and keeps the tense as you move verb to verb.

Tense groupings also apply to **phrases/speech**: longer phrases
naturally contain verbs and are open-ended; short/common phrases are
somewhat closed lists. Both carry `tense`/`tenses[]` tags
(`tenseOfPhrase` in `phrases.js`, phrase + likely reply) so a
tense-focused session can mix conjugation cells, phrases, and later
passage sentences — same orthogonal-tag rule as categories.

## Gamification & personalization (Mark, Dec 25 — built v64, `gamify.js`)

- **Proficiency tracked per category and per skill separately**:
  reading / writing / listening / speaking each assessed + challenged
  on their own (`skillProficiency`, accuracy shrunk by evidence);
  every drill feeds the skill(s) its delivery×response exercises
  (`skillsForMode`); category status aggregates accuracy/attempts.
- **Lesson plans**: common progressions (Foundations, Ecuador
  climbing trip, Four-skills ladder) gradually raising proficiency,
  units tagged by skill + categories; **custom plans** buildable
  (name + categories + skill, e.g. "Ecuador, climbing trip").
- **Testing gates**: each unit ends in a graded gate quiz shaped by
  the unit's skill; **≥80% to advance**, else review + retry; repeat
  any unit anytime; first pass 50 pts, repeat pass 10.
- **Daily challenge**: deterministic 10-item mixed quiz (same all
  day), bonus points, streak credit.
- **Points** from ad hoc study (Review/Phrases earned points), daily
  challenge, and gates; **streaks** tracked with daily bonus points
  and awards (streak 3/7/14/30, points 100/500/1000, first gate,
  first daily, plan complete). State in localStorage
  `spanish-gamify-v1`, sync-ready shape.
- **Notifications**: settings (on/off, time, interval). PWA/browser:
  in-page toast + Notification API (service-worker `showNotification`)
  while open/installed. **Native hook**: closed-app phone
  notifications require the native shell's OS scheduler
  (expo-notifications) reading the same `notify` settings — not
  claimed in PWA UI copy.

## Category graph, prerequisites & re-testing (Mark, Dec 25 — built v65, `graph.js`)

Categories form a **graph, basic/general → niche/advanced** (levels
0 foundations, 1 everyday, 2 situational, 3 niche). Each node maps to
deck categories and declares **hard prerequisites** (locked until met)
and **soft suggestions** (recommended first). Examples: alpinism
requires travel + weather + mountain basics; rock climbing has no
prereqs; tourism requires travel, shopping (itself requiring
counting), urban (clubs/restaurants/bathroom/library/museums), food.
A node completes at ≥10 category attempts averaging ≥80% (gate/test
quizzes feed the same evidence); **completion date is stamped**
(`game.graph.completedAt`).

Plans grow organically from the graph: **Build plan** on any node
topologically sorts its prerequisite chain (wide or deep, general or
targeted) into a lesson plan with gates. Achievement = node states
🔒/💡/▶️/✅ by level.

**Recycling / stale re-testing**: completed nodes come due on a
non-linear fadeout — **weekly → monthly → quarterly → half-yearly →
annually** (`RETEST_INTERVALS_DAYS`). Passing a re-test (≥80%)
advances the stage; failing generates a **refresher plan** from the
node's weakest categories and resets to weekly. Due re-tests surface
at the top of the graph in Profile.

## Food subcategories (Mark, Dec 25 — built v66)

Drinks → **cocktails** (alcoholic/cocktails: pisco sour, piscola,
terremoto, fernet con coca…), **ceviche** (raw seafood cured in lime
juice with red onion, cilantro, ají, salt; leche de tigre marinade;
camote/choclo/cancha sides, chifles in Ecuador; tiradito related), and
Argentine **asado** (parrilla grill, parrillero, cortes: tira de asado,
vacío, entraña, bife de chorizo, ojo de bife; chimichurri, brasas).
Each: 24 vocab + 5 phrases, proficiency domain + calibrator items,
graph node level 2 (cocktails←drinks, ceviche←seafood, asado←food).
Note: *sapo* = toad — not the BBQ word.

## Dictionary mesh (Mark, Dec 25 — built v73, `mesh.js`)

Explore through words: **51 curated word families** with root +
etymology (moj-: mojar→mojado, humedad→húmedo→humedecer, secar→seco→
sequía; trabajar→trabajo/trabajador; viajar→viaje/viajero; escalar→
escalador/escalada…) plus **morphological derivation over the deck**
(-mente adverbs, -ción/-miento nouns, -dor agents, participles→
adjectives, -oso/-dad/-eza/-ble/-ero). 1,567 nodes, 296 connected.
Mesh tab: search or 🎲 random family, tap to walk **↑ derived from /
↓ derives / ↔ siblings**, breadcrumb + back, definitions/POS/example,
🔊, and **Drill this family** (choose-5 from family). Family members
not yet in deck are nodes too — the mesh is a dictionary layer above
the deck, and a harvest list for future cards.

## Category mesh (Mark, Dec 25 — built v74, `graph.js`)

Same walk as the dictionary mesh, over the 55 category-graph nodes:
Mesh tab **Words | Categories** toggle. Parent = true subcategory
(30 mapped: ceviche→seafood→food, cocktails→drinks, birds→animals,
cars→transportation…), distinct from prerequisites (alpinism requires
travel/weather/mountain; its parent is mountain). Node view: level,
state (🔒/💡/▶️/✅), proficiency %, attempts, completion date, re-test
stage/due; ↑ parent + ancestors, ↓ subcategories, prerequisites,
suggested first, unlocks, suggested for, ↔ related (shared deck tags /
shared prerequisites / same parent, same-level fallback, with why).
Items in category = vocab + phrases via orthogonal tags, sample listed.
**Drill this category** choose-5 feeding proficiency/points;
**Build plan from here** = prerequisite-chain gated plan. Search,
🎲 random category, breadcrumb + back — mirroring the word mesh.

## Song lyrics & karaoke (Mark, Dec 26 — built v75, `songs.js`)

Songs tab: **bouncing ball** over the current word (or section
highlight), synced to a timing clock; line timings explicit, word
timings proportional to word length. Built-in library is
**traditional/public-domain only** (Los pollitos, Arroz con leche,
De colores, Cielito lindo 1882, La cucaracha, Guantanamera/Martí,
Las mañanitas, A la rorró) with EN translation toggle — no licensed
audio or copyrighted lyrics ship. **With vocals** = device TTS vocal
track line-by-line + generated WebAudio backing tones; **karaoke (no
vocals)** = backing only, user carries it (headphones + mic).
**Karaoke testing**: continuous SpeechRecognition scored on lyric
words actually produced (recall + precision, missed words listed),
hide-lyrics mode, typed fallback; points via gamify (listening +
speaking with vocals, speaking + 1.5× bonus without).
**Own song**: submit an MP3/audio file (e.g. when no free online version is available) + paste lyrics, **tap-sync** line starts
while it plays, saved locally (audio stays on device, object URL per
session). **Lyric lookup links out** to Genius / Musixmatch / Letras
search for the selected song (approved Dec 26) — lyrics are looked up
there, not copied in.

## AI personas — embedded vs remote (Mark, Dec 26 — built v76, `personas.js`)

**Talk tab.** Personas = lesson tracks + conversation roles: climbing
guide, tour guide, refugio host, market vendor, waiter, taxi/bus
driver, fellow traveler. Personalities = register: formal
(usted/polite formulas), technical (terms/numbers/conditions),
layperson (plain/short), relaxed/slang. Country axis EC/PE/CL/AR/ES
sets address form (usted / tú / vos / vosotros recognition), TTS
locale, and slang transforms (AR querés/tenés, CL …, po, ES vale) —
personality × country compose over any persona line.

**Embedded (default, offline):** scripted dialogue trees per persona
(unit → nodes), each node: persona line ES+EN spoken via TTS,
choose-a-reply aided mode (5 choices) or generative typed/mic reply
keyword-scored with hint + in-character feedback, ≥80% unit gate
(+25 pts), then open practice generated as template turns from the
phrases deck for that persona's category. Points + listening/
speaking (mic) / writing (typed) / reading (choice) proficiency via
gamify. No network, no account, no key — works at a refuge.

**Remote (opt-in):** user-configured HTTPS endpoint only, saved on
device. App POSTs {persona, personality, country, locale,
addressForm, system, history≤12, message}, expects {reply, replyEn,
correction, score}. **No model API key in the PWA, ever** — the
user's backend holds it (same rule as sync/AI lessons). Endpoint
must be https with no embedded credentials; unreachable/invalid
remote falls back to embedded with an honest status line, never a
fake "AI" claim for scripted replies.

**Backend (v77, deploy-ready, `BACKEND.md`):** Supabase Edge Function
`supabase/functions/persona-chat/` proxies Claude (Anthropic) and
Codex/OpenAI; keys are Supabase secrets only (`ANTHROPIC_API_KEY`,
`OPENAI_API_KEY`), plus `APP_TOKEN` abuse gate, per-IP rate limit, CORS
to the Pages origin, health GET for Test connection. App settings:
provider choice, backend URL, app token. Mark deploys with his own
API accounts — subscriptions are not API keys; no key in repo/chat/PWA.

## Mesh graph heat map (Mark, Dec 26 — built v78, `meshviz.js`)

Mesh tab **Graph 🌡️**: canvas graph of related words/categories.
Nodes are hollow grey until covered, then fill bottom-up by strength;
colour is skill heat −1..+1 (blue cold/decayed → green 0 → red
hot/strong & fresh). Heat = earned skill (SRS stage/reps/accuracy)
decayed by time overdue relative to interval — a mature card left
untested cools through zero to negative. Pan by drag, pinch/scroll
zoom with semantic levels **categories → hierarchy → words** (also
level buttons; double-tap a category drills in). Tap a node:
definition/etymology, personal stats (last tested, accuracy,
reviews/lapses, stage, interval, due/overdue), neighbours, drill
neighbours or walk in the Words/Categories mesh. Deterministic
layouts, all local/offline, `meshviz.js` precached.

## CEFR / DELE / SIELE proficiency (Mark, Dec 26 — built v79, `cefr.js`)

Yes — official framework exists and now guides the app. **CEFR**
(Council of Europe) A1–C2 is the common scale with can-do descriptors
per skill (reading/writing/listening/speaking). **DELE** (Instituto
Cervantes) certifies each level A1–C2 as a separate exam. **SIELE**
(Instituto Cervantes + universities) reports A1–C1, per skill.
Profile tab shows all six bands: name, DELE/SIELE equivalent, vocab
target, grammar scope, can-do per skill, best in-app test + date,
badge state, and estimated band per skill from drill proficiency.
Deck mapping: every category tagged a typical CEFR band
(`CATEGORY_BAND`: travel/counting/food A1 … business/stem/glaciers B2,
slang/idioms C1); item band = intrinsic lexical difficulty × category
band, idiom/slang difficulty-4 = C2 nuance. **Level tests**: 12 items
at the band, 3 per skill (reading choose / listening choose / writing
type / speaking mic-or-type), pass = ≥80% overall + ≥50% each skill,
badge 🏅 + points (50×band index first pass, 10 repeat), repeat
anytime. **Honest limit, stated in UI**: in-app bands/badges are a
study guide aligned to CEFR/DELE/SIELE, not official certification —
only DELE/SIELE exams confer credentials.

## Games: crossword, fill-in-blanks, handwriting (Mark, Dec 26 — built v80, `games.js`)

Games tab, category + CEFR-band (up to) filters shared across games.
**Crossword**: generated from deck single words (article stripped,
accents folded, Ñ distinct), greedy best-crossing placement, English
clues with length/category/band, check with per-cell marking, reveal a
letter, points at ≥80%/complete (+25 completion), reading+writing
proficiency. **Fill in the blanks**: game rounds reusing
`fillblank.js` (easy = aided choose-5, hard = write it), 5/10 pts,
reading (+writing hard). **Handwriting**: prompt word (hear it 🔊),
tablet stylus/finger/mouse canvas with pointer pressure line width;
recognition attempt reuses `ocr.js` on the canvas image; fallback =
write on paper, submit photo (`capture="environment"`), same OCR.
Grading accent-tolerant similarity (Ñ distinct), best token window so
page OCR works, partial credit 5/10/15 pts, writing proficiency.
Honest limit: OCR engines are trained on print, so handwriting needs
big clear letters; reveal-and-copy is the repair path.

## Home, history, awards, levels, leaderboard (Mark, Dec 26 — built v81, `home.js`)

**Home tab first**: points/streak/awards/today summary, daily challenge
(status + start), deterministic word of the day (same all day, 🔊,
example/category), continue-plan (first incomplete unit → its gate),
due re-tests. **History/activity log**: the gamify ledger is now the
full activity record — every `awardStudy` source (review, phrases,
gates, daily, CEFR, category re-tests, karaoke, Talk personas, games,
handwriting, mesh drills) logs date/time, label, category, score %,
skills and points (cap raised 500→2,000; pre-v81 entries lack scores
and show "—"). Last-7-days strip + per-source totals/accuracy +
source filter, newest first. **Awards collection**: all awards shown
as a fill-in grid (earned + date earned, or hint for what's left);
award set expanded (streak 60/100, points 2,500/5,000, gates 5/10,
daily 7/30, categories-10, four-skills, first karaoke/Talk/game) with
`awardDates` stamped at grant. **Levels unlocked**: category-graph
levels 0–3 (unlocked/complete/locked counts + node states/dates),
CEFR badges/best tests, lesson-plan unit progress. **Leaderboard**:
local personal bests (total points, longest streak, best day,
best-accuracy day, dailies, gates, badges, awards) — no invented
users — plus opt-in remote board scaffold
(`supabase/functions/leaderboard/`, table + secrets in `BACKEND.md`):
off by default, nothing sent until opt-in + submit, token-gated
writes, empty board until real submissions.

## Lazy ingestion (Mark, Dec 26 — built v82, `ingest.js`)

Words met in photo OCR/passages (Read) or song lyrics (Songs select /
own-song save) that are not already in the deck are captured lazily:
lemma via Read morphology, definition from the lexicon, category
guessed (source category → kind → suffix → `ingested`), provenance
(type/label/surface/time) kept, deduped by folded lemma with
seen-count/provenance merging. Defined words join Review as SRS cards
immediately; unknown-definition words stay pending (never drilled with
a guessed meaning) until a later sighting defines them. Local-first
(`spanish-ingested-v1`); online DB sync is opt-in with an offline
queue (`supabase/functions/ingested-words/`, upsert by id, ack clears
queue — see BACKEND.md).

## Domain model & code audit (Mark, Dec 26 — v83, `domain.js`)

**Each word is an entity; phrases, idioms and other word "units" are
the same entity kind.** `domain.js` is the Lexicon bounded context's
pure core (no DOM/storage/seed imports — dependency arrow points
seed → domain):

- **LexicalUnit** — identity `id` (stable across users/sync, progress
  keyed by it unchanged); attributes: `kind`
  (word/phrase/idiom/closed/ingested), lemma + folded lookup `key`,
  part of speech, orthogonal `categories[]`, pronunciation, example,
  situation + common reply (mini-dialogue), intrinsic difficulty,
  closed/open pattern + functional/open use, register, country +
  standard form + regional variants, tense tags, provenance, pending.
  Immutable; `withUnit` edits by replacement.
- **Category** — named graph node (parent, hard prerequisites, soft
  suggestions, custom flag); membership is a tag on units, never tab
  structure. Hierarchy/prereq logic stays in `graph.js`.
- **Relation** — typed directed edge (derives/derived-from, synonym,
  antonym, collocates-with, contains, reply-to, variant-of,
  same-family) with inverses; the dictionary mesh and category mesh
  are views over relations + categories, not separate models.
- **LearnerUnitState / learnerView** — per-user state (SRS CardState,
  per-skill reading/listening/writing/speaking evidence, last tested)
  is a separate aggregate keyed by unit id. It never lives on the
  shared unit, so multi-user/sync cannot leak one learner's state
  into the lexicon.
- **Adapters** (anti-corruption layer): `unitFromCard/Phrase/
  ClosedItem/Ingested/Item` translate legacy seed shapes into units,
  preserving ids/categories. **UnitRepository** indexes units by
  id/key/category and relations by endpoint; persistence/sync remain
  adapters (`store.js`, `sync.js`, ingest queue) — repository depends
  only on injected iterables.

Bounded contexts: **Lexicon** (`domain.js`, seed data, mesh),
**Learner** (`srs.js`, `profile.js`, per-user state), **Practice**
(`practice.js`, `session-mode.js`, drills/games/songs/personas),
**Progress** (`gamify.js`, `graph.js`, `cefr.js`, plans/gates/awards),
**Ingestion** (`ingest.js`, `ocr.js`, `read.js` analysis).

### Audit findings (SOLID / Clean Code) & refactor order

Good already: most feature modules are pure (no DOM/storage) with
unit tests; SRS/scoring/mode axes are single-sourced; seed data is
separate from logic. Violations, worst first:

1. **`app.js` god module** (3,499 lines, ~120 functions, 30 direct
   `localStorage` touches): UI rendering + wiring + persistence +
   business rules for every tab. SRP violation; the main regression
   risk. Refactor incrementally per tab into view modules behind a
   small shell, persistence via `store.js` only — one tab per version,
   behavior unchanged, tests green each step. Do not big-bang it.
2. **`read.js` mixed concerns** (2,518 lines): lexicon data +
   morphology + passage analysis in one file. Split data
   (`lexicon-data.js`) from analysis when next touched.
3. **Duplicated primitives** — fixed in v83: accent-folding/headword/
   POS inference existed in `mesh.js`, category membership in
   `practice.js`; both now delegate to `domain.js` (one heuristic,
   re-exported under historical names). Remaining: `fold` in
   `read.js` (different semantics — keeps articles; rename on touch).
4. **Legacy item shapes** (`category` singular vs `categories[]`,
   `type` vs `kind`, reply fields flattened): consumers should take
   units via adapters; migrate drill pools tab by tab, deleting each
   legacy shape as its last consumer moves (Liskov: one unit shape).
5. **Stringly-typed axes** (recall/prompt/response/kind/relation):
   const lists in `session-mode.js`/`domain.js` are the source of
   truth; new values are data additions, not consumer branches
   (open/closed). JSDoc typedefs + `tsconfig` check the seams.
6. **Persistence scattered**: `store.js` (IndexedDB), gamify/ingest/
   ocr localStorage keys, sync outbox. Acceptable local-first, but
   new state goes through one repository port per aggregate.

v83 delta (behavior unchanged): `domain.js` + tests, mesh/practice
delegation, precache. Next slices in order: (a) drill pools consume
units, (b) app.js tab extraction, (c) read.js data split.

## Offline / online, PWA / native division (Mark, Dec 26 — built v84, `packs.js`)

Quality-code division of what lives where, and modular downloads:

| Layer | Where | Offline? | Eviction |
|---|---|---|---|
| Core shell + seed deck (~1.2 MB JS/HTML/CSS) | SW precache `spanish-app-vNN` | always, cache-first | replaced atomically per version; never user-removable (a half-shell is a broken app) |
| **Offline packs** (capabilities / lesson plans / categories / word sets) | Cache Storage `spanish-packs-v1` | explicit download = guarantee | user only, per pack, in Profile → Offline packs |
| OCR engine + Spanish traineddata (several MB) | `spanish-ocr-v1` | after capability-pack download / first online use | user only |
| Temporary offline (recent same-origin GETs) | `spanish-runtime-v1`, stale-while-revalidate, capped 60 entries, trimmed | best-effort | SW trims; user can clear anytime; never masquerades as shell |
| Progress / SRS / profile / ingested words | IndexedDB + localStorage, local-first | always | never by cache management; export backup first |
| Remote AI personas, leaderboard, ingest sync, lyric lookup | backend / external sites | **online-only**, honest fallback to embedded/offline | n/a |

**Pack manager** (Profile): catalog built from live data — capability
bundles (OCR, Read, Talk-embedded, Songs, Games, Mesh, Grammar),
lesson-plan packs (plan + its categories' cards/phrases), per-category
packs (cards + phrases, measured JSON size), word sets (closed sets,
my ingested words). Download stores assets/payload in the pack cache
and records bytes/date; Remove frees exactly that. Installed state is
**verified against Cache Storage** on render — if the browser evicted
under storage pressure, the pack stops claiming offline coverage.
Storage UI shows `navigator.storage.estimate()` usage/quota,
persistent-storage request (installed PWA helps), and per-cache
entries/bytes. Removing packs/runtime never touches progress.

**PWA vs native**: PWA is the product (installable, instant updates,
SW packs above). Native shell (Expo, `NATIVE.md`) only where browser
can't reach: closed-app notifications, offline speech recognition,
background pack download/sync, stylus pressure fidelity. The pack
catalog/state logic (`packs.js`) is pure with injected
caches/fetch/estimate adapters — native implements the same port over
expo-file-system/SQLite, catalog and ids unchanged. Speech/TTS/STT,
storage, notify and sync are likewise adapter ports; domain/practice/
progress cores are shared.

**Cache extent rules**: shell = versioned + atomic; packs = explicit +
persistent + user-evicted; runtime = capped + disposable; progress =
local-first + never cache-evicted. Next code-split step when seed
content outgrows the shell: move `deck.js`/`read.js` data behind the
category/capability pack payloads (already the stored shape) and lazy-
load, so first install shrinks and packs become the only copy.

## Permanent user storage: shared DB vs personal DB (Mark, Dec 26 — built v85, `userdb.js`)

| | Shared app DB | Personal DB |
|---|---|---|
| Contents | lexical units, categories/graph, relations, closed sets, songs, personas, CEFR, lesson plans | progress (per card), profile, settings, game (points/streaks/awards/plans/history), ingested words, custom songs |
| Written by | app releases only; learners read-only | the learner, local-first on device |
| Online copy | `shared_*` tables = pack/content download source | `user_records` (one row per record) = permanent copy to download/sync |
| Offline | shell precache + offline packs (v84) | IndexedDB/localStorage always; changes queue in persisted outbox |
| Conflicts | versioned releases, no merge | LWW per record by `updatedAt`, tombstone beats same/older edit, newer edit resurrects, deviceId tiebreak, 90-day tombstone retention, server clamps >5-min-future clocks |

**Sync flow** (opt-in, Profile → Permanent storage & sync): snapshot
diff vs stored records queues only changed records (+ tombstones for
vanished ids) in the IndexedDB outbox — on hide/online/manual, so
offline progress is captured even if the app closes. Push POSTs the
outbox to `supabase/functions/user-sync` (server re-checks LWW, acks
`collection:id` keys; losers ack too, pull delivers the winner), pull
GETs `?userId=&since=lastSyncAt` (omit `since` = full download to a
new device), merge per collection, apply snapshot. Export/import JSON
carries the same records incl. tombstones and merges LWW on import —
full portability with no backend. **Never synced**: backend tokens,
pack downloads, caches, OCR jobs. Schema + RLS in
`supabase/schema.sql`; APP_TOKEN + userId is the single-user interim,
Supabase Auth (`user_id = auth.uid()`) before multi-user. Leaderboard
and ingested-words functions remain separate opt-in surfaces; ingested
words also ride the personal DB as a collection.
