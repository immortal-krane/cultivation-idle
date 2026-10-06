-- Ascendant Dao — anonymous play statistics.
--
-- To see where players stop climbing. Once a day each device that allows it sends one row: the
-- realm reached, which life it is, and hours played. No id of any kind, no name, no email, no
-- account. Nothing ties two rows together, so no player can be followed from one day to the next;
-- what the rows show is how many players are at each realm, and how long they have been playing.
-- (A lasting id kept on the device would let you follow players, but storing one for statistics
-- needs a consent prompt for players in the EU, so the game does not keep one.)
--
-- Anyone may add a row; nobody may read, change or delete one through the public API. The owner
-- reads them in the Supabase dashboard. The checks keep a row to what the game would send.
--
-- Safe to run more than once.

create table if not exists public.play_stats (
  id          bigint generated always as identity primary key,
  day         date        not null default current_date,
  realm       smallint    not null check (realm between 0 and 17),
  life        smallint    not null check (life between 1 and 10000),
  hours       real        not null check (hours >= 0 and hours <= 1000000),
  created_at  timestamptz not null default now()
);

alter table public.play_stats enable row level security;

revoke all on public.play_stats from anon, authenticated;
grant insert (realm, life, hours) on public.play_stats to anon, authenticated;

drop policy if exists "play_stats_insert" on public.play_stats;

create policy "play_stats_insert" on public.play_stats
  for insert to anon, authenticated
  with check (day = current_date);

-- Players at each realm over the last 30 days, and how long they had played. Run in the SQL editor.
--   select realm, count(*) as days_played, round(avg(hours)::numeric, 1) as avg_hours
--   from public.play_stats
--   where day > current_date - 30
--   group by realm order by realm;
