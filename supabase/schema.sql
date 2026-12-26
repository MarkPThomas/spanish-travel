-- Spanish app databases (v85): SHARED app DB vs PERSONAL user DB.
-- Run once in the Supabase SQL editor. See BACKEND.md / ARCHITECTURE.md.
--
-- SHARED: content every learner reads, only app releases write.
-- The PWA ships this content in the shell/offline packs; these tables
-- are the online source for pack/content downloads + future updates.
create table if not exists shared_lexical_units (
  id text primary key, kind text not null, lemma text not null,
  payload jsonb not null, version int not null default 1,
  updated_at timestamptz not null default now());
create table if not exists shared_categories (
  id text primary key, parent_id text, payload jsonb not null,
  version int not null default 1, updated_at timestamptz not null default now());
create table if not exists shared_relations (
  from_id text not null, to_id text not null, type text not null,
  payload jsonb not null default '{}',
  primary key (from_id, to_id, type));
create table if not exists shared_content (
  id text primary key, kind text not null, payload jsonb not null,
  version int not null default 1, updated_at timestamptz not null default now());
alter table shared_lexical_units enable row level security;
alter table shared_categories enable row level security;
alter table shared_relations enable row level security;
alter table shared_content enable row level security;
-- Public read, no client writes (service role / releases only).
create policy shared_read on shared_lexical_units for select using (true);
create policy shared_read on shared_categories for select using (true);
create policy shared_read on shared_relations for select using (true);
create policy shared_read on shared_content for select using (true);

-- PERSONAL: one row per sync record. Local-first on device; this is
-- the permanent online copy to download from / sync to. Conflict rule
-- is last-write-wins by updated_at per (user, collection, record),
-- tombstone (deleted_at) beats same/older edits; prune tombstones
-- older than 90 days. Collections: progress (per card), profile,
-- settings, game, ingested, customSongs (userdb.js PERSONAL_COLLECTIONS).
create table if not exists user_records (
  user_id text not null,
  collection text not null,
  record_id text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  device_id text not null default '',
  server_received_at timestamptz not null default now(),
  primary key (user_id, collection, record_id));
create index if not exists user_records_pull
  on user_records (user_id, updated_at);
alter table user_records enable row level security;
-- With Supabase Auth, user_id = auth.uid()::text and these policies
-- isolate learners. The v85 Edge Function (APP_TOKEN gate, service
-- role) is the single-user interim; enable Auth before multi-user.
create policy user_records_own on user_records
  for all using (user_id = auth.uid()::text)
  with check (user_id = auth.uid()::text);
-- Tombstone retention (schedule weekly, e.g. pg_cron):
-- delete from user_records
--  where deleted_at is not null and deleted_at < now() - interval '90 days';
