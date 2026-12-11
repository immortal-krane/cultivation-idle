-- Ascendant Dao: the Heavenly Ranking's achievement ceiling, from 244 (046) to 247, for three more
-- achievements (2026-12-10; docs/ACHIEVEMENT-AUDIT-STATUS.md): A Worthy Deed, Heaven Came Prepared and
-- Craftsman's Estate.
--
-- None is held back by realm or life here (a ceiling too generous never hides a real player). The
-- rest of 046's ceiling is unchanged.
--
-- Apply after 046, before the build with these achievements goes live. Safe to run more than once.

create or replace function public.ranking_achievement_ceiling(for_realm int, for_lives int)
returns int language sql immutable set search_path = '' as $$
  select 247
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
