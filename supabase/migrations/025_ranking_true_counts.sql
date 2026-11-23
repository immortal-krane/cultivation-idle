-- Ascendant Dao: achievements and kills the game could really have given (2026-11-22).
--
-- Vrekar stood on the ranking with all 186 achievements in a third life, and about a million kills,
-- far past anyone else. Neither was checked beyond "no more than a thousand" and "no more than a
-- billion". Two new checks, the same as src/data/heavenlyRanking.ts (achievementCeiling, killCeiling;
-- a test checks they agree):
--
--   Achievements  no more than the game has (186), less those a life cannot yet have: The Wheel
--                 Turns needs a second life, Never Alone a fourth, Samsara a sixth; and in a first
--                 life, no realm above the one you stand on (a realm never falls within a life).
--                 Over it, the row is not written at all and the old one stays.
--   Kills         no more than 2 for every second played, plus 1,000. The game's quickest is about
--                 one a second (a dungeon's next foe), and a strong cultivator farming takes 5 to 40 a
--                 minute. Over it, held there. Seconds played are a new column, `played`, which the
--                 game sends from now on; they cannot pass the days since the game began (2026-09-24),
--                 nor grow faster than the clock (a quarter over, and an hour, for slack). An older
--                 game that sends no `played` has its kills held to 7,200 an hour since the last window.
--
-- Each is a strike on the record from migration 017, and shows on public.suspicious_ranking(). A
-- player is never told. Rows already over these numbers are not changed: hide them with the block
-- list (migration 016) once you have looked.
--
-- Run this BEFORE the game update that sends `played` goes live: until it runs, the database refuses
-- a row with a column it does not have. Run after 017 and 023. Safe to run more than once.
--
-- To see who is over the new checks today:
--
--   select name, realm, lives, achievements, public.ranking_achievement_ceiling(realm, lives) as most, kills, user_id
--   from public.cultivators where achievements > public.ranking_achievement_ceiling(realm, lives);
--
-- When an achievement is added to the game, the 186 below must change in a new migration (the test
-- in src/engine/heavenlyRanking.test.ts fails until it does), and that migration runs first.

alter table public.cultivators add column if not exists played bigint;
alter table public.cultivators drop constraint if exists cultivators_played_check;
alter table public.cultivators add constraint cultivators_played_check check (played is null or played >= 0);
grant insert (played) on public.cultivators to authenticated;
grant update (played) on public.cultivators to authenticated;

alter table public.ranking_watch add column if not exists kills numeric;
alter table public.ranking_watch add column if not exists played numeric;
update public.ranking_watch w set kills = c.kills
  from public.cultivators c
  where c.user_id = w.user_id and c.slot = w.slot and w.kills is null;

-- The most achievements a cultivator can hold in their `for_lives`-th life, at `for_realm`.
create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 186
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 4 then 1 else 0 end)
    - (case when for_lives < 6 then 1 else 0 end)
    - (case when for_lives <= 1 then greatest(0, 41 - for_realm) else 0 end);
$$;
revoke all on function public.ranking_achievement_ceiling(int, int) from public, anon, authenticated;

-- Migration 017's speed limits, with the two checks above.
create or replace function public.ranking_speed_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  w public.ranking_watch%rowtype;
  hours numeric;
  max_realm int;
  max_power numeric;
  max_wealth numeric;
  max_played numeric;
  max_kills numeric;
  caught text := null;
begin
  -- Achievements past what this life and realm can hold: not written at all.
  if new.achievements > public.ranking_achievement_ceiling(new.realm, new.lives) then
    insert into public.ranking_watch as rw (user_id, slot, realm, power, wealth, kills, played, strikes, last_strike, last_strike_at)
      values (new.user_id, new.slot, new.realm, new.power, new.wealth, new.kills, new.played, 1,
        'achievements ' || new.achievements || ' in life ' || new.lives, now())
      on conflict (user_id, slot) do update set strikes = rw.strikes + 1, last_strike = excluded.last_strike, last_strike_at = now();
    return null;
  end if;

  -- Seconds played: never more than the game has existed.
  if new.played is not null then
    max_played := extract(epoch from now() - timestamptz '2026-09-24 00:00:00+00');
    if new.played > max_played then
      new.played := floor(max_played);
      caught := 'time played';
    end if;
  end if;

  select * into w from public.ranking_watch where user_id = new.user_id and slot = new.slot for update;
  if w.user_id is null then
    -- The first row an account writes is taken as it comes (017), within the ceilings.
    if new.played is not null and new.kills > 1000 + 2 * new.played then
      new.kills := floor(1000 + 2 * new.played);
      caught := coalesce(caught || ' and ', '') || 'kills';
    end if;
    insert into public.ranking_watch (user_id, slot, realm, power, wealth, kills, played, strikes, last_strike, last_strike_at)
      values (new.user_id, new.slot, new.realm, new.power, new.wealth, new.kills, new.played,
        case when caught is null then 0 else 1 end, caught, case when caught is null then null else now() end);
    return new;
  end if;

  hours := extract(epoch from now() - w.at)::numeric / 3600;
  max_realm := w.realm + (case when w.realm < 6 then 3 else 1 end) + floor(hours / 6)::int;
  if new.realm > max_realm then
    -- Not written at all: the row's saved build has to stay at the same realm as the row.
    update public.ranking_watch set strikes = strikes + 1, last_strike = 'realm ' || w.realm || ' to ' || new.realm, last_strike_at = now()
      where user_id = new.user_id and slot = new.slot;
    return null;
  end if;

  max_power := greatest(w.power, 1000) * 1000 * (1 + floor(hours));
  max_wealth := greatest(w.wealth, 1000000) * 1000 * (1 + floor(hours));
  if new.power > max_power then
    new.power := floor(max_power);
    caught := coalesce(caught || ' and ', '') || 'power';
  end if;
  if new.wealth > max_wealth then
    new.wealth := floor(max_wealth);
    caught := coalesce(caught || ' and ', '') || 'wealth';
  end if;

  -- Time played grows no faster than the clock, with a quarter and an hour to spare.
  if new.played is not null and w.played is not null then
    max_played := w.played + 1.25 * hours * 3600 + 3600;
    if new.played > max_played then
      new.played := floor(max_played);
      caught := coalesce(caught || ' and ', '') || 'time played';
    end if;
  end if;

  -- Kills: two a second played, or, from a game that does not say, 7,200 an hour since the window.
  if new.played is not null then
    max_kills := 1000 + 2 * new.played;
  elsif w.kills is not null then
    max_kills := w.kills + 7200 * (1 + floor(hours));
  end if;
  if max_kills is not null and new.kills > max_kills then
    new.kills := floor(max_kills);
    caught := coalesce(caught || ' and ', '') || 'kills';
  end if;

  if caught is not null then
    update public.ranking_watch set strikes = strikes + 1, last_strike = caught, last_strike_at = now()
      where user_id = new.user_id and slot = new.slot;
  end if;

  if hours >= 1 then
    update public.ranking_watch set at = now(), realm = new.realm, power = new.power, wealth = new.wealth, kills = new.kills, played = new.played
      where user_id = new.user_id and slot = new.slot;
  else
    -- A record from before this migration learns its kills and time played on the first write.
    update public.ranking_watch set kills = coalesce(kills, new.kills), played = coalesce(played, new.played)
      where user_id = new.user_id and slot = new.slot;
  end if;
  return new;
end;
$$;
revoke all on function public.ranking_speed_limit() from public, anon, authenticated;

drop trigger if exists cultivators_speed_limit on public.cultivators;
create trigger cultivators_speed_limit before insert or update on public.cultivators
  for each row execute function public.ranking_speed_limit();

-- The owner's list of rows that look wrong, with the new checks.
create or replace function public.suspicious_ranking()
returns table (name text, realm smallint, power text, wealth text, kills bigint, achievements smallint, lives int, account_age_days int, speed_strikes int, reasons text[], user_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select * from (
    select c.name, c.realm, c.power::text, c.wealth::text, c.kills, c.achievements, c.lives,
      floor(extract(epoch from now() - u.created_at) / 86400)::int,
      coalesce(w.strikes, 0),
      array_remove(array[
        case when c.power >= 0.98 * public.ranking_power_ceiling(c.realm) then 'power at the limit' end,
        case when c.wealth >= 0.9 * 20000000000000000 * power(4.7::numeric, c.realm::numeric) then 'wealth at the limit' end,
        case when c.realm >= 6 and c.kills < 200 * c.realm then 'high realm, few kills' end,
        case when c.realm >= 6 and c.achievements < 20 then 'high realm, few achievements' end,
        case when c.realm >= 6 and now() - u.created_at < make_interval(days => c.realm) then 'high realm on a young account' end,
        case when c.achievements > public.ranking_achievement_ceiling(c.realm, c.lives)
          then 'achievements ' || c.achievements || ', most for life ' || c.lives || ' is ' || public.ranking_achievement_ceiling(c.realm, c.lives) end,
        case when c.played is not null and c.kills > 1000 + 0.25 * c.played
          then 'kills ' || round(c.kills / greatest(c.played / 3600.0, 0.1)) || ' an hour played' end,
        case when c.played is null and c.kills > 250000 then 'many kills, time played unknown' end,
        case when coalesce(w.strikes, 0) > 0 then 'went over a speed limit: ' || w.last_strike end
      ], null) as reasons,
      c.user_id
    from public.cultivators c
    join auth.users u on u.id = c.user_id
    left join public.ranking_watch w on w.user_id = c.user_id and w.slot = c.slot
    where not c.hidden
  ) t
  where cardinality(t.reasons) > 0
  order by cardinality(t.reasons) desc, t.wealth::numeric desc;
$$;
revoke all on function public.suspicious_ranking() from public, anon, authenticated;
