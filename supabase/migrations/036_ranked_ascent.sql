-- 036: Ranked Ascent, the seasonal board the server checks (docs/VERIFIED-RANKING-PLAN.md, step 2).
--
-- A season character is made and advanced only by the Edge Function `ranked-ascent`, which replays
-- each segment of play with the game's own engine and the server's clock (src/engine/rankedAscent.ts).
-- So every table here is read-only to players, and some are not readable at all:
--   ranked_seasons     the seasons: anyone may read them.
--   ranked_secrets     each character's seed and full state: nobody but the function until the
--                      season is over (a player who knew the seed could foresee every roll).
--   ranked_characters  each character's revision and state with the seed taken out: its owner reads it.
--   ranked_segments    what each segment id returned, so a retry is answered and never applied twice.
--   ranked_ascent      the board: anyone may read it; written only from the server's replay.
-- No insert, update or delete is granted to anon or authenticated on any of them. The function uses
-- the service role key, which never leaves the server.
--
-- The open boards (cultivators, player_sects) are untouched. A blocked account (ranking_blocked, 016)
-- is kept off this board too.
--
-- Safe to run more than once.

create table if not exists public.ranked_seasons (
  id             text        primary key,
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  -- The game version whose engine replays this season (a season pins it: docs/VERIFIED-RANKING-PLAN.md).
  engine_version text        not null,
  check (ends_at > starts_at)
);

create table if not exists public.ranked_secrets (
  user_id uuid    not null references auth.users (id) on delete cascade,
  season  text    not null references public.ranked_seasons (id) on delete cascade,
  seed    integer not null,
  -- The full state, seed and all, as the last accepted revision left it.
  state   text    not null,
  primary key (user_id, season)
);

create table if not exists public.ranked_characters (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  season     text        not null references public.ranked_seasons (id) on delete cascade,
  revision   integer     not null default 0 check (revision >= 0),
  -- The state the player plays from: the full one with its seed taken out (rankedAscent.ts, forPlayer).
  state      text        not null,
  state_hash text        not null,
  -- The game time the last accepted revision reached (epoch ms): the next segment starts here.
  last_at    bigint      not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, season)
);

create table if not exists public.ranked_segments (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  season      text        not null references public.ranked_seasons (id) on delete cascade,
  segment_id  text        not null check (length(segment_id) between 8 and 64),
  revision    integer     not null,
  result      jsonb       not null,
  accepted_at timestamptz not null default now(),
  primary key (user_id, season, segment_id)
);

create table if not exists public.ranked_ascent (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  season     text        not null references public.ranked_seasons (id) on delete cascade,
  name       text        not null check (length(name) between 1 and 24),
  realm      integer     not null check (realm >= 0),
  stage      integer     not null check (stage >= 0),
  -- The server's time the standing was first reached: ties go to whoever got there first.
  reached_at timestamptz not null default now(),
  revision   integer     not null,
  hidden     boolean     not null default false,
  primary key (user_id, season)
);
create index if not exists ranked_ascent_order on public.ranked_ascent (season, realm desc, stage desc, reached_at);

alter table public.ranked_seasons    enable row level security;
alter table public.ranked_secrets    enable row level security;
alter table public.ranked_characters enable row level security;
alter table public.ranked_segments   enable row level security;
alter table public.ranked_ascent     enable row level security;

revoke all on public.ranked_seasons, public.ranked_secrets, public.ranked_characters, public.ranked_segments, public.ranked_ascent
  from public, anon, authenticated;
grant select on public.ranked_seasons, public.ranked_ascent to anon, authenticated;
grant select on public.ranked_characters, public.ranked_segments to authenticated;

drop policy if exists "seasons are public" on public.ranked_seasons;
create policy "seasons are public" on public.ranked_seasons for select using (true);

drop policy if exists "the board shows those not hidden" on public.ranked_ascent;
create policy "the board shows those not hidden" on public.ranked_ascent for select using (not hidden);

drop policy if exists "a character is read by its owner" on public.ranked_characters;
create policy "a character is read by its owner" on public.ranked_characters for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "segments are read by their owner" on public.ranked_segments;
create policy "segments are read by their owner" on public.ranked_segments for select to authenticated
  using ((select auth.uid()) = user_id);


-- A blocked account stays hidden on this board however its row is written.
create or replace function public.ranked_keep_blocked_hidden()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.ranking_blocked b where b.user_id = new.user_id) then
    new.hidden := true;
  end if;
  return new;
end;
$$;
revoke all on function public.ranked_keep_blocked_hidden() from public, anon, authenticated;

drop trigger if exists ranked_ascent_blocked on public.ranked_ascent;
create trigger ranked_ascent_blocked before insert or update on public.ranked_ascent
  for each row execute function public.ranked_keep_blocked_hidden();

-- ranked_secrets has one policy: until a season ends nobody but the service role reads it. After it
-- ends, its seeds and states are shown, so anyone can replay a climb for themselves.
drop policy if exists "seeds of a finished season are public" on public.ranked_secrets;
create policy "seeds of a finished season are public" on public.ranked_secrets for select
  using (exists (select 1 from public.ranked_seasons s where s.id = season and s.ends_at < now()));
grant select on public.ranked_secrets to anon, authenticated;

-- The function's writes, each in one transaction and only for the service role. `ranked_begin` makes a
-- character once (a second call changes nothing). `ranked_accept` stores a replayed segment only if it
-- was built on the revision still stored (a second tab's segment finds it moved on and is refused),
-- answers a segment id it has seen with what it stored then, and keeps the board's reached_at from the
-- first time a standing was reached.
create or replace function public.ranked_begin(
  p_user uuid, p_season text, p_seed integer, p_full text, p_player text, p_hash text, p_last_at bigint,
  p_name text, p_realm integer, p_stage integer
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.ranked_secrets (user_id, season, seed, state) values (p_user, p_season, p_seed, p_full)
    on conflict (user_id, season) do nothing;
  if not found then
    return false;
  end if;
  insert into public.ranked_characters (user_id, season, revision, state, state_hash, last_at)
    values (p_user, p_season, 0, p_player, p_hash, p_last_at);
  insert into public.ranked_ascent (user_id, season, name, realm, stage, revision)
    values (p_user, p_season, p_name, p_realm, p_stage, 0);
  return true;
end;
$$;

create or replace function public.ranked_accept(
  p_user uuid, p_season text, p_segment text, p_base integer, p_full text, p_player text, p_hash text,
  p_last_at bigint, p_realm integer, p_stage integer, p_result jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  seen jsonb;
begin
  select result into seen from public.ranked_segments where user_id = p_user and season = p_season and segment_id = p_segment;
  if seen is not null then
    return seen || jsonb_build_object('repeat', true);
  end if;
  update public.ranked_characters
    set revision = p_base + 1, state = p_player, state_hash = p_hash, last_at = p_last_at, updated_at = now()
    where user_id = p_user and season = p_season and revision = p_base;
  if not found then
    return jsonb_build_object('conflict', true);
  end if;
  update public.ranked_secrets set state = p_full where user_id = p_user and season = p_season;
  insert into public.ranked_segments (user_id, season, segment_id, revision, result)
    values (p_user, p_season, p_segment, p_base + 1, p_result);
  update public.ranked_ascent
    set reached_at = case when (p_realm, p_stage) > (realm, stage) then now() else reached_at end,
        realm = greatest(realm, p_realm),
        stage = case when (p_realm, p_stage) > (realm, stage) then p_stage else stage end,
        revision = p_base + 1
    where user_id = p_user and season = p_season;
  return p_result;
end;
$$;

revoke all on function public.ranked_begin(uuid, text, integer, text, text, text, bigint, text, integer, integer) from public, anon, authenticated;
revoke all on function public.ranked_accept(uuid, text, text, integer, text, text, text, bigint, integer, integer, jsonb) from public, anon, authenticated;
grant execute on function public.ranked_begin(uuid, text, integer, text, text, text, bigint, text, integer, integer) to service_role;
grant execute on function public.ranked_accept(uuid, text, text, integer, text, text, text, bigint, integer, integer, jsonb) to service_role;
