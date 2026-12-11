-- Ascendant Dao: the Heavenly Ranking's achievement ceiling, from 226 (043) to 234, for the last eight
-- achievements of the achievement audit the game can count (2026-12-10; docs/ACHIEVEMENT-AUDIT-STATUS.md).
--
-- Hands Still Remember needs a craft carried into a new life: a first life is one lower. Harder by
-- Choice needs the Vow of the Hunted Life, sworn from the fifth life: lives before it are one lower.
-- Every Shore needs every region of the map, the last opening at Nascent Soul (realm 4): a first life
-- below it is one lower. The other five count at any realm. The rest of 043's ceiling is unchanged.
--
-- Apply before the build with these achievements goes live. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 234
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
