-- Ascendant Dao: a ranking of players' sects, and bouts between them (2026-11-06).
--
-- One row per sect whose founder is on the Heavenly Ranking: the sect's name, what it can field, how
-- well known it is. Nobody is here who has not pressed "Show me on the Heavenly Ranking", and
-- leaving the ranking takes the row away. No email, no account detail.
--
-- A bout is fought in the challenger's own browser against the numbers here, and changes nothing on
-- the other player's side, so this table is only ever written by the sect's own founder. As on
-- `cultivators`, `hidden` is the owner's alone, set from the dashboard.
--
-- Run this whenever you like: until it is run the game's Sects tab says the board is not open yet,
-- and everything else carries on. Safe to run more than once.

create table if not exists public.player_sects (
  user_id     uuid        not null references auth.users (id) on delete cascade,
  slot        smallint    not null check (slot between 0 and 9),
  name        text        not null check (char_length(name) between 1 and 40 and name !~ '[[:cntrl:]]'),
  founder     text        not null check (char_length(founder) between 1 and 24 and founder !~ '[[:cntrl:]]'),
  realm       smallint    not null check (realm between 0 and 41),
  might       numeric     not null check (might >= 0 and might < 1e32),
  reputation  integer     not null check (reputation between 0 and 10000000),
  disciples   integer     not null check (disciples between 0 and 1000000),
  conquered   integer     not null check (conquered between 0 and 3000),
  hidden      boolean     not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, slot)
);

create index if not exists player_sects_might on public.player_sects (might desc) where not hidden;

alter table public.player_sects enable row level security;

revoke all on public.player_sects from anon, authenticated;
grant select on public.player_sects to anon, authenticated;
grant insert (user_id, slot, name, founder, realm, might, reputation, disciples, conquered) on public.player_sects to authenticated;
grant update (name, founder, realm, might, reputation, disciples, conquered) on public.player_sects to authenticated;
grant delete on public.player_sects to authenticated;

drop policy if exists "player_sects_read" on public.player_sects;
drop policy if exists "player_sects_insert_own" on public.player_sects;
drop policy if exists "player_sects_update_own" on public.player_sects;
drop policy if exists "player_sects_delete_own" on public.player_sects;

create policy "player_sects_read" on public.player_sects
  for select to anon, authenticated
  using (not hidden or (select auth.uid()) = user_id);

create policy "player_sects_insert_own" on public.player_sects
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "player_sects_update_own" on public.player_sects
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "player_sects_delete_own" on public.player_sects
  for delete to authenticated
  using ((select auth.uid()) = user_id);
