-- Ascendant Dao: the Heavenly Ranking's achievement ceiling, from 234 (044) to 241, for seven more
-- achievements from the audit's waiting list (2026-12-10; docs/ACHIEVEMENT-AUDIT-STATUS.md): Root
-- Reborn, Five Returned to One, An Atlas of Roots, A Form of Your Own, Lamps in the Firmament, Three
-- Roads One Life and Three Ways to Get There.
--
-- None is held back by realm or life here (a ceiling too generous never hides a real player). The
-- rest of 044's ceiling is unchanged.
--
-- Apply after 044, before the build with these achievements goes live. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 241
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 4 then 1 else 0 end)
    - (case when for_lives < 5 then 1 else 0 end)
    - (case when for_lives < 6 then 1 else 0 end)
    - (case when for_lives <= 1 then greatest(0, 41 - for_realm) else 0 end)
    - (case when for_lives <= 1 and for_realm < 2 then 3 else 0 end)
    - (case when for_lives <= 1 and for_realm < 3 then 2 else 0 end)
    - (case when for_lives <= 1 and for_realm < 9 then 1 else 0 end)
    - (case when for_lives <= 1 and for_realm < 6 then 1 else 0 end)
    - (case when for_lives <= 1 and for_realm < 4 then 1 else 0 end)
    - (case when for_lives <= 1 and for_realm < 4 then 1 else 0 end);
$$;
revoke all on function public.ranking_achievement_ceiling(int, int) from public, anon, authenticated;
