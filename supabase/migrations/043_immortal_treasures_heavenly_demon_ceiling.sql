-- Ascendant Dao: the Heavenly Ranking's achievement ceiling, from 224 (038) to 226, for two
-- achievements from players' suggestions (2026-12-10).
--
-- Treasures Under Immortal holds every place of the Immortal Ranking, none found below Void
-- Refinement (realm 6): a first life below it is one lower. Heavenly Demon needs a Demon at Nascent
-- Soul (realm 4): a first life below it is one lower again. The rest of 038's ceiling is unchanged.
--
-- Apply before the build with these achievements goes live. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 226
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 4 then 1 else 0 end)
    - (case when for_lives < 6 then 1 else 0 end)
    - (case when for_lives <= 1 then greatest(0, 41 - for_realm) else 0 end)
    - (case when for_lives <= 1 and for_realm < 2 then 3 else 0 end)
    - (case when for_lives <= 1 and for_realm < 3 then 2 else 0 end)
    - (case when for_lives <= 1 and for_realm < 9 then 1 else 0 end)
    - (case when for_lives <= 1 and for_realm < 6 then 1 else 0 end)
    - (case when for_lives <= 1 and for_realm < 4 then 1 else 0 end);
$$;
revoke all on function public.ranking_achievement_ceiling(int, int) from public, anon, authenticated;
