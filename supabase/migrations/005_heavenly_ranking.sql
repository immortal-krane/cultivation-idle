-- Ascendant Dao — the Heavenly Ranking (roadmap stage 9, first release).
--
-- One row per character a player has CHOSEN to put on the ranking: its name, its standing on each
-- board, and the build that fights for it when another player challenges it. Nobody is here until
-- they press "Show me on the Heavenly Ranking", and pressing it again takes the row away. No email,
-- no account detail: the name is the cultivator's own.
--
-- Anyone may read the rows that are not hidden, signed in or not. A signed-in player may write and
-- delete only their own rows, and only the columns the game sends: `hidden` is the owner's alone,
-- set from the dashboard to take a cheat or a bad name off every board.
--
-- The game runs in the player's browser, so a determined cheater can send what they like. The
-- checks below refuse what the game could never send: a realm past the last, a stage past nine,
-- combat power beyond a thousand times what the realm's own numbers make (the same table as
-- src/data/heavenlyRanking.ts, powerCeiling; a test checks they agree), more achievements than
-- exist, a build that is not the one the row claims.
--
-- Safe to run more than once.

create table if not exists public.cultivators (
  user_id       uuid        not null references auth.users (id) on delete cascade,
  slot          smallint    not null check (slot between 0 and 9),
  name          text        not null check (char_length(name) between 1 and 24 and name !~ '[[:cntrl:]]'),
  title         text                 check (title is null or (char_length(title) <= 40 and title !~ '[[:cntrl:]]')),
  race          text        not null check (race in ('human', 'demon', 'divine', 'fox')),
  path          text        not null check (char_length(path) <= 24),
  realm         smallint    not null check (realm between 0 and 17),
  stage         smallint    not null check (stage between 0 and 9),
  standing      integer     generated always as (realm * 10 + stage) stored,
  power         bigint      not null check (power >= 0),
  kills         bigint      not null check (kills between 0 and 1000000000),
  achievements  smallint    not null check (achievements between 0 and 1000),
  wealth        bigint      not null check (wealth >= 0),
  lives         integer     not null check (lives between 1 and 100000),
  build         jsonb       not null check (pg_column_size(build) < 4000),
  hidden        boolean     not null default false,
  updated_at    timestamptz not null default now(),
  primary key (user_id, slot),
  -- The build is the one the row stands for.
  constraint cultivators_build_realm check ((build ->> 'realm')::int = realm),
  -- No more power than the realm could hold (src/data/heavenlyRanking.ts, powerCeiling).
  constraint cultivators_power_ceiling check (power <= (array[
    12247, 34641, 114018, 387298, 1341641, 4472136, 31024184, 116081868, 434741302, 1625089741,
    6088787509, 22760894827, 85090148274, 318304099879, 1192214326369, 4462137006712,
    16682700620703, 62493999711972
  ]::bigint[])[realm + 1])
);

create index if not exists cultivators_standing on public.cultivators (standing desc, power desc) where not hidden;
create index if not exists cultivators_power on public.cultivators (power desc) where not hidden;
create index if not exists cultivators_kills on public.cultivators (kills desc) where not hidden;
create index if not exists cultivators_achievements on public.cultivators (achievements desc) where not hidden;
create index if not exists cultivators_wealth on public.cultivators (wealth desc) where not hidden;

alter table public.cultivators enable row level security;

-- Who may touch which columns. `hidden` is left out of insert and update on purpose: only the
-- owner, from the dashboard, can hide or show a row.
revoke all on public.cultivators from anon, authenticated;
grant select on public.cultivators to anon, authenticated;
grant insert (user_id, slot, name, title, race, path, realm, stage, power, kills, achievements, wealth, lives, build)
  on public.cultivators to authenticated;
grant update (name, title, race, path, realm, stage, power, kills, achievements, wealth, lives, build)
  on public.cultivators to authenticated;
grant delete on public.cultivators to authenticated;

drop policy if exists "cultivators_read" on public.cultivators;
drop policy if exists "cultivators_insert_own" on public.cultivators;
drop policy if exists "cultivators_update_own" on public.cultivators;
drop policy if exists "cultivators_delete_own" on public.cultivators;

-- Everyone sees the rows that are not hidden; a player also sees their own, hidden or not.
create policy "cultivators_read" on public.cultivators
  for select to anon, authenticated
  using (not hidden or (select auth.uid()) = user_id);

create policy "cultivators_insert_own" on public.cultivators
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "cultivators_update_own" on public.cultivators
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "cultivators_delete_own" on public.cultivators
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- The last written stamp is the database's, as on the saves (002, 004).
create or replace function public.cultivators_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.cultivators_set_updated_at() from public;
revoke execute on function public.cultivators_set_updated_at() from anon;
revoke execute on function public.cultivators_set_updated_at() from authenticated;

drop trigger if exists cultivators_set_updated_at on public.cultivators;

create trigger cultivators_set_updated_at
  before insert or update on public.cultivators
  for each row
  execute function public.cultivators_set_updated_at();

-- To hide a cultivator from every board (a cheat, or a name that should not be there), run in the
-- SQL editor, with their name:
--   update public.cultivators set hidden = true where name = 'Their Name';
-- And to show them again, set hidden = false.
