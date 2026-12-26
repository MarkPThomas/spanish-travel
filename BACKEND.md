# Remote AI backend — deploy guide

Serverless proxy (`supabase/functions/persona-chat/`) so Talk personas can
use a real model. **Model API keys live only as Supabase secrets** — never
in this repo, the PWA, or chat. The app sends an app token (abuse gate)
plus `{provider, persona, personality, country, history, message}` and
gets `{reply, replyEn, correction, score}`.

Note: a Claude or ChatGPT/Codex *subscription* is not API access. You need
API keys from the Anthropic Console (console.anthropic.com) and/or the
OpenAI platform (platform.openai.com), billed per use.

## Secrets (names only — set values yourself)

| Secret | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Claude key (server only) |
| `OPENAI_API_KEY` | OpenAI/Codex key (server only) |
| `APP_TOKEN` | Random string you invent; paste same value into app Settings → App token |
| `DEFAULT_PROVIDER` | Optional: `anthropic` (default) or `openai` |
| `ANTHROPIC_MODEL` | Optional model override (default `claude-sonnet-4-5`) |
| `OPENAI_MODEL` | Optional model override (default `gpt-4o-mini`) |
| `ALLOWED_ORIGIN` | Optional CORS origin (default `https://markpthomas.github.io`) |
| `RATE_LIMIT_PER_MIN` | Optional per-IP cap (default 30) |

## Deploy (Supabase CLI)

```sh
supabase login
supabase link --project-ref <your-project-ref>
supabase secrets set ANTHROPIC_API_KEY=... OPENAI_API_KEY=... APP_TOKEN=<random>
supabase functions deploy persona-chat --no-verify-jwt
```

`--no-verify-jwt` because the static PWA has no Supabase auth session; the
function does its own `APP_TOKEN` check, rate limiting, and CORS.
`supabase/config.toml` already sets `verify_jwt = false`.

Endpoint: `https://<project-ref>.supabase.co/functions/v1/persona-chat`

## Wire the app

Talk tab → Remote backend: pick provider (Claude / Codex-OpenAI), paste the
endpoint URL + your `APP_TOKEN`, Save backend, then **Test connection**
(GET health check; reports whether that provider's key is configured,
without exposing it). Switch to 🌐 Remote AI and chat. Unreachable or
unconfigured backend falls back to the embedded offline engine.

## Check by hand

```sh
curl https://<project-ref>.supabase.co/functions/v1/persona-chat
curl -X POST https://<project-ref>.supabase.co/functions/v1/persona-chat \
  -H "Authorization: Bearer <APP_TOKEN>" -H "Content-Type: application/json" \
  -d '{"provider":"anthropic","persona":"climber","personality":"formal","country":"EC","history":[],"message":"¿A qué hora salimos?"}'
```

Rotate `APP_TOKEN` (and update the app) if it leaks; it only gates this
proxy. Model keys never leave Supabase.

## Leaderboard (opt-in, v81)

`supabase/functions/leaderboard/` — empty until real users opt in and
submit; no seeded/fake rows. Create the table, set secrets, deploy:

```sql
create table leaderboard_entries (
  id bigint generated always as identity primary key,
  name text not null, points numeric not null,
  streak int not null default 0, awards int not null default 0,
  at bigint not null);
```

```sh
supabase secrets set SUPABASE_URL=https://<ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service-role-key> APP_TOKEN=<same as persona-chat>
supabase functions deploy leaderboard --no-verify-jwt
```

App: Home → Remote leaderboard (opt-in) → display name + endpoint
`https://<ref>.supabase.co/functions/v1/leaderboard` + app token.
GET lists top 50; POST (token-gated, rate-limited) submits
`{name, points, streak, awards}`.

## Ingested words sync (opt-in, v82)

`supabase/functions/ingested-words/` — the user's lazily-ingested
vocabulary (photo OCR / song lyrics) synced to an online DB. Off by
default in the app; words queue offline and POST `{words:[...]}` when
opted in + reachable; response `{acked:[ids]}` clears the queue. GET
(token-gated) returns stored words for restore. Create the table:

```sql
create table ingested_words (
  id text primary key, es text not null, en text not null default '',
  kind text not null default '', category text not null default 'ingested',
  pending boolean not null default false, seen int not null default 1,
  first_seen_at bigint, last_seen_at bigint,
  provenance jsonb not null default '[]', updated_at bigint);
```

```sh
supabase secrets set SUPABASE_URL=https://<ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service-role-key> APP_TOKEN=<same as persona-chat>
supabase functions deploy ingested-words --no-verify-jwt
```

App: Read → Ingested words → Sync (opt-in) → endpoint
`https://<ref>.supabase.co/functions/v1/ingested-words` + app token.

## Personal DB sync (opt-in, v85)

Permanent online user storage, separate from shared app content.
Run `supabase/schema.sql` once (shared_* read-only tables +
`user_records` with RLS), then:

```sh
supabase secrets set SUPABASE_URL=https://<ref>.supabase.co \
  SUPABASE_SERVICE_ROLE_KEY=<service-role-key> APP_TOKEN=<same as persona-chat>
supabase functions deploy user-sync --no-verify-jwt
```

App: Profile → Permanent storage & sync → opt in, endpoint
`https://<ref>.supabase.co/functions/v1/user-sync`, app token, user ID
(auto-generated if blank — use the same ID on every device).
**Sync now** pushes the offline outbox + pulls changes since last
sync; **Download from cloud** pulls everything and merges
last-write-wins per record (deletes = tombstones, kept 90 days).
Nothing is sent until opt-in; tokens/packs/caches never sync.
Multi-user later: Supabase Auth + the RLS policy in schema.sql
replaces the APP_TOKEN/userId interim.
