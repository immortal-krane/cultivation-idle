-- Ascendant Dao: room at the top of the Heavenly Ranking (2026-11-02).
--
-- The most combat power the ranking accepts at a realm was a thousand times the realm's plain
-- strength, and the strongest real Dao Ancestors passed it (70.8 trillion against a ceiling of
-- 62.5): the game sent them in at the ceiling, so the top of the board was a tie, and their builds
-- read as impossible, so nobody could weigh them up or challenge them. The ceiling is now ten
-- thousand times (src/data/heavenlyRanking.ts, POWER_CEILING_MULT), the same table on both sides (a
-- test checks they agree). A forged build claiming a million at Qi Refining is still refused.
--
-- Run this BEFORE the game update that raises the ceiling goes live: until it is run, a cultivator
-- past the old ceiling would be refused rather than sent in at it.
--
-- Safe to run more than once, and while players are online: existing rows keep their values.

alter table public.cultivators drop constraint if exists cultivators_power_ceiling;
alter table public.cultivators add constraint cultivators_power_ceiling check (power <= (array[
    1.22e5, 3.46e5, 1.14e6, 3.87e6, 1.34e7, 4.47e7,
    3.10e8, 1.16e9, 4.35e9, 1.63e10, 6.09e10, 2.28e11,
    8.51e11, 3.18e12, 1.19e13, 4.46e13, 1.67e14, 6.25e14,
    2.34e15, 8.75e15, 3.27e16, 1.22e17, 4.58e17, 1.71e18,
    6.42e18, 2.40e19, 8.98e19, 3.36e20, 1.26e21, 4.71e21,
    1.76e22, 6.59e22, 2.46e23, 9.22e23, 3.45e24, 1.29e25
]::numeric[])[realm + 1]);
