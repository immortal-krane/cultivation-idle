-- Ascendant Dao: the wealth ranking keeps up with late-game fortunes (2026-11-17).
--
-- Migration 018 set each realm's ceiling at 2e12 * 3.6^realm. Stones earned grow faster than that from
-- realm to realm (a monster's purse grows about 4.7 times a realm), so by the Immortal realms the board
-- pinned nearly everybody at the ceiling again: an Immortal King with 1.5 sextillion showed 122.7
-- quintillion, the same as another Immortal King, and a Heaven Immortal and a Golden Immortal sat on
-- their realms' ceilings too (Discord, 2026-11-15). The ceiling is now 2e16 * 4.7^realm, the same as
-- wealthCeiling in src/data/heavenlyRanking.ts: far over any real purse, and a fortune like the 1e200
-- that started all this is still far outside it. Migration 017's speed limits still apply.
--
-- Run this BEFORE the game update that raises the ceiling goes live: until it runs, the database refuses
-- a row over the old ceiling. Safe to run more than once.

alter table public.cultivators drop constraint if exists cultivators_wealth_ceiling;
alter table public.cultivators add constraint cultivators_wealth_ceiling
  check (wealth <= 20000000000000000 * power(4.7::numeric, realm::numeric));

-- The owner's list of rows that look wrong, with the new ceiling.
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
