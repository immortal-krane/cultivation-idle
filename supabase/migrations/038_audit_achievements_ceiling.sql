-- Ascendant Dao: the Heavenly Ranking's achievement ceiling, from 188 (032) to 214, for the 26
-- achievements of the achievement audit (2026-12-06; docs/ACHIEVEMENT-AUDIT-STATUS.md).
--
-- Treasures Under Heaven, The Twenty Found and First Beneath Heaven are Heavenly Ranking treasures, which
-- no one holds below Foundation (realm 2): a first life below it is three lower. Bells of the Gauntlet
-- and Bring Them Home need the Arena, open from Core Formation (realm 3): a first life below it is two
-- lower. A Dao Made Whole needs a Dao's fifth idea, open at Earth Immortal (realm 9): a first life below
-- it is one lower. The other twenty count at any realm (a ceiling too generous never hides a real
-- player). The rest of 032's ceiling is unchanged.
--
-- 037 is the season's ranked marks (worktree roadmap-session-status-a87b91); this does not touch them.
-- Apply before the build with these achievements goes live. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 214
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 4 then 1 else 0 end)
    - (case when for_lives < 6 then 1 else 0 end)
    - (case when for_lives <= 1 then greatest(0, 41 - for_realm) else 0 end)
    - (case when for_lives <= 1 and for_realm < 2 then 3 else 0 end)
    - (case when for_lives <= 1 and for_realm < 3 then 2 else 0 end)
    - (case when for_lives <= 1 and for_realm < 9 then 1 else 0 end);
$$;
revoke all on function public.ranking_achievement_ceiling(int, int) from public, anon, authenticated;
