-- Ascendant Dao — the realms past Dao Ancestor (roadmap, 2026-10-30).
--
-- The ladder now runs to thirty-six realms (src/data/realms.ts, BEYOND), and two checks stopped at
-- the eighteenth. Past realm 21 a cultivator's combat power and wealth also run beyond what a bigint
-- holds (about nine quintillion), so those two columns become numeric, which holds any size.
--
-- The power ceiling is the same table as src/data/heavenlyRanking.ts, powerCeiling, now to three
-- figures and a power of ten so both sides write the same numbers (a test checks they agree).
--
-- Safe to run more than once, and while players are online: existing rows keep their values.

alter table public.cultivators drop constraint if exists cultivators_power_ceiling;
alter table public.cultivators drop constraint if exists cultivators_realm_check;
alter table public.cultivators alter column power type numeric, alter column wealth type numeric;
alter table public.cultivators add constraint cultivators_realm_check check (realm between 0 and 35);
alter table public.cultivators add constraint cultivators_power_ceiling check (power <= (array[
    1.22e4, 3.46e4, 1.14e5, 3.87e5, 1.34e6, 4.47e6,
    3.10e7, 1.16e8, 4.35e8, 1.63e9, 6.09e9, 2.28e10,
    8.51e10, 3.18e11, 1.19e12, 4.46e12, 1.67e13, 6.25e13,
    2.34e14, 8.75e14, 3.27e15, 1.22e16, 4.58e16, 1.71e17,
    6.42e17, 2.40e18, 8.98e18, 3.36e19, 1.26e20, 4.71e20,
    1.76e21, 6.59e21, 2.46e22, 9.22e22, 3.45e23, 1.29e24
]::numeric[])[realm + 1]);

alter table public.play_stats drop constraint if exists play_stats_realm_check;
alter table public.play_stats add constraint play_stats_realm_check check (realm between 0 and 35);
