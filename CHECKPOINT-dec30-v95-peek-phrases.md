# Spanish v94/v95 — deploy incident, stamp, peek, phrases (Dec 30, 2026)
- Root cause v93 not live: GitHub Actions runner incident from 20:05 UTC Dec 30; Pages deploys queued/cancelled superseded. Live stayed v90 while main had v93 70f876f.
- v94 pushed 2967cf5: version stamp separate span from net-status (setNet overwrote stamp+button). Pages run 52848714126 queued since ~22:00 UTC, still queued 23:02 UTC, live v90.
- v95 local only (NOT pushed, to avoid cancelling/re-queuing v94 deploy): double-tap peek tooltip (peek.js; verb infinitive/person/tense/English, Ecuador usted/ustedes note, la trucha/lo siento context, no jump buttons, double-tap tooltip closes, phrase scrolls to top + highlight + tooltip beneath, quiz guard: review pre-submit and match/games blocked, after submit/outside quizzes allowed) + phrases two-level picker (Group -> Section with counts).
- Tests 282/282 local v95. Native bundle regenerated v95.
- Next: when Pages deploy lands v94, push v95 files (index.html sw.js app.js styles.css phrases.js peek.js tests/* mobile/src/pwaHtml.ts checkpoint), verify live v95, preview https://markpthomas.github.io/spanish-travel/?preview=1&v=95
