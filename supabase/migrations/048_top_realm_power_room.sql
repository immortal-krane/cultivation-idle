-- Ascendant Dao: more room on the Combat Power board for the top realms (2026-12-12).
--
-- Players passed the ceiling at Boundless Transcendent: two were shown tied at 922.0Sx, one of them
-- really at 3.0Sp. Boundless Transcendent and every realm above it now have a hundred times more room
-- (True Eternity already had it, 041); realms below keep their own. The same table as
-- src/data/heavenlyRanking.ts (powerCeiling, TOP_REALM_CEILING_ROOM), and a test checks they agree.
--
-- Applied to the live database 2026-12-12. Run this BEFORE the game update goes live: until it runs, the database refuses a cultivator of
-- these realms over the old ceiling. Safe to run more than once, and while players are online.

alter table public.cultivators drop constraint if exists cultivators_power_ceiling;
alter table public.cultivators add constraint cultivators_power_ceiling check (power <= (array[
    1.22e5, 3.46e5, 1.14e6, 3.87e6, 1.34e7, 4.47e7,
    3.10e8, 1.16e9, 4.35e9, 1.63e10, 6.09e10, 2.28e11,
    8.51e11, 3.18e12, 1.19e13, 4.46e13, 1.67e14, 6.25e14,
    2.34e15, 8.75e15, 3.27e16, 1.22e17, 4.58e17, 1.71e18,
    6.42e18, 2.40e19, 8.98e19, 3.36e20, 1.26e21, 4.71e21,
    1.76e22, 6.59e22, 2.46e23, 9.22e25, 3.45e26, 1.29e27,
    4.83e27, 1.81e28, 6.76e28, 2.53e29, 9.47e29, 3.54e30
]::numeric[])[realm + 1]);

-- The same table for the owner's "power at the limit" list (017).
create or replace function public.ranking_power_ceiling(for_realm int)
returns numeric language sql immutable set search_path = '' as $$
  select (array[
    1.22e5, 3.46e5, 1.14e6, 3.87e6, 1.34e7, 4.47e7,
    3.10e8, 1.16e9, 4.35e9, 1.63e10, 6.09e10, 2.28e11,
    8.51e11, 3.18e12, 1.19e13, 4.46e13, 1.67e14, 6.25e14,
    2.34e15, 8.75e15, 3.27e16, 1.22e17, 4.58e17, 1.71e18,
    6.42e18, 2.40e19, 8.98e19, 3.36e20, 1.26e21, 4.71e21,
    1.76e22, 6.59e22, 2.46e23, 9.22e25, 3.45e26, 1.29e27,
    4.83e27, 1.81e28, 6.76e28, 2.53e29, 9.47e29, 3.54e30
  ]::numeric[])[for_realm + 1];
$$;
revoke all on function public.ranking_power_ceiling(int) from public, anon, authenticated;
