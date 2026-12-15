# AI Lessons — design (future) + rule-based v1 (shipped)

## Shipped now: rule-based assembler (`itinerary.js`)
Offline, deterministic. Input: itinerary legs (dates, country, activities),
deck + grammar cards, SRS progress, proficiency profile. Output: one lesson
per day — activity-mapped vocab, country slang near arrival, a grammar arc
(present/commands → ir+a before travel → preterite/imperfect storytelling,
vos in Argentina), weakest decayed domain riding along, mixed review every
3rd day, due cards first. This is the permanent offline fallback; the AI
generator must beat it, not replace the safety net.

## Future: itinerary-aware AI lesson generation
When online, generate a **lesson pack** for the next N days and cache it for
offline use. The app never blocks on the network: no pack → rule-based v1.

### Inputs (all already in the app)
- Proficiency profile: per-domain decayed scores + evidence counts
  (`profile.js`), calibration verdict (over/underconfident).
- Itinerary: legs with dates, country, place, activities; tomorrow's
  concrete plan when known (refugio, bus, pharmacy, guide briefing).
- Country tags + register notes (`regional.js`): target country's slang,
  recognition-only items flagged.
- SRS state: due/weak/leech cards, elaboration notes the learner wrote.
- Recent errors: failed formats (listening vs production), accent misses.

### Output contract (validated before caching)
A pack is JSON lessons in the same shape `itinerary.js` emits, plus
optional generated items: scenario dialogue (refugio check-in, symptom
report), cloze sentences, listening dictation lines for TTS. Every
generated item must carry: country tag, register note if informal,
English gloss, and a source lesson objective. Schema-validate; reject the
whole pack on any malformed item and fall back to v1.

### Offline pack flow
1. Online + pack missing/stale (>3 days or itinerary changed) → request.
2. Validate → store in IndexedDB alongside progress; precache nothing
   (packs are data, not app shell).
3. Offline → serve cached pack; SRS/profile updates keep working; the
   next online sync sends only aggregate performance, not raw notes,
   unless the learner opts in.

### Guardrails
- **Register safety**: generated slang keeps its caution note; vulgar /
  recognition-only items (boludo, huevón, weá…) are never production
  targets. Default address form usted; vos only for Argentina legs.
- **No invented facts**: prices, schedules, medical advice, and route beta
  are never generated — lessons teach language for asking, not answers.
  Medical scenarios teach reporting symptoms, not diagnosing.
- **Difficulty from profile**: new-item ratio and grammar targets derive
  from decayed domain scores; a domain unused 30+ days gets re-entry
  material, not advancement.
- **Make It Stick, not engagement**: retrieval before reveal, interleaving,
  spacing via the existing SRS. No streaks, no praise inflation; the
  calibration summary stays honest.
- **Privacy**: profile/itinerary leave the device only for generation,
  only when online and opted in; elaboration notes stay local by default.
- **Deterministic fallback**: any failure — offline, invalid pack, API
  error — silently uses the rule-based assembler. The learner never sees
  a broken lesson.

### Open decisions (Mark)
- Generation provider / API key handling, and whether packs generate on
  the phone or are pre-built before departure.
- Opt-in scope for sending profile + itinerary.
- Whether generated dialogues get TTS voices per speaker (device-dependent).
