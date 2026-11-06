-- Ascendant Dao: the Path Beyond the Dao (2026-11-06).
--
-- Six more realms past the Nameless One, Void Walker to True Eternity (src/data/realms.ts, BEYOND), so
-- the checks on a cultivator's realm stretch from 35 to 41 and the power ceiling gains six more
-- figures, the same table as src/data/heavenlyRanking.ts (a test checks they agree). True Eternity's
-- endless ladder gets a column of its own, with a board on the Heavenly Ranking.
--
-- Run this BEFORE the game update goes live: until it is run, the game's ranking would ask for a
-- column that is not there, and a cultivator past the Nameless One would be refused.
--
-- Safe to run more than once, and while players are online: existing rows keep their values.

alter table public.cultivators drop constraint if exists cultivators_realm_check;
alter table public.cultivators add constraint cultivators_realm_check check (realm between 0 and 41);

alter table public.cultivators drop constraint if exists cultivators_power_ceiling;
alter table public.cultivators add constraint cultivators_power_ceiling check (power <= (array[
    1.22e5, 3.46e5, 1.14e6, 3.87e6, 1.34e7, 4.47e7,
    3.10e8, 1.16e9, 4.35e9, 1.63e10, 6.09e10, 2.28e11,
    8.51e11, 3.18e12, 1.19e13, 4.46e13, 1.67e14, 6.25e14,
    2.34e15, 8.75e15, 3.27e16, 1.22e17, 4.58e17, 1.71e18,
    6.42e18, 2.40e19, 8.98e19, 3.36e20, 1.26e21, 4.71e21,
    1.76e22, 6.59e22, 2.46e23, 9.22e23, 3.45e24, 1.29e25,
    4.83e25, 1.81e26, 6.76e26, 2.53e27, 9.47e27, 3.54e28
]::numeric[])[realm + 1]);

alter table public.play_stats drop constraint if exists play_stats_realm_check;
alter table public.play_stats add constraint play_stats_realm_check check (realm between 0 and 41);

alter table public.cultivators add column if not exists eternity integer not null default 0;
alter table public.cultivators drop constraint if exists cultivators_eternity_check;
alter table public.cultivators add constraint cultivators_eternity_check check (eternity between 0 and 1000000);

grant insert (eternity) on public.cultivators to authenticated;
grant update (eternity) on public.cultivators to authenticated;

create index if not exists cultivators_eternity_idx on public.cultivators (eternity desc) where not hidden;
