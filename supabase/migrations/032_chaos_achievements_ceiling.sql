-- Ascendant Dao: two new achievements, so the Heavenly Ranking's achievement ceiling rises by two
-- (roadmap stage 61, Release 3: chaos dungeons).
--
-- "Into the Chaos" (clear a dungeon's chaos version) and "Chaos Walked" (clear every one) can be
-- earned in any life at any realm the dungeons allow, so both go on the base count: 186 becomes 188.
-- The rest of 025's ceiling is unchanged. Without this, a cultivator holding every achievement would
-- be taken for an edited save and hidden from the board.
--
-- Apply before the build with these achievements goes live. Run after 031. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 188
    - (case when for_lives < 2 then 1 else 0 end)
    - (case when for_lives < 4 then 1 else 0 end)
    - (case when for_lives < 6 then 1 else 0 end)
    - (case when for_lives <= 1 then greatest(0, 41 - for_realm) else 0 end);
$$;
revoke all on function public.ranking_achievement_ceiling(int, int) from public, anon, authenticated;
