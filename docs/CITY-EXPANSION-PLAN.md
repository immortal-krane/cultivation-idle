# City expansion: town, city, kingdom, empire, world

**Status, checked 2026-12-22:** built and live.

Asked by Adorian (2026-12-03): "I like having a city, we need to expand this city! more levels! ... a
city, a kingdom, an empire, a world!, with requirements of stage and daos." Owner chose it 2026-12-04.
Built the same day (worktree suggestions-and-fixes-306646, uncommitted, save 158, no save change).

Today the town below your Cave Abode (Cave Abode page, from stage 57) grows from a hamlet to a city in
10 levels and pays taxes every day, nothing more.

## Five tiers, thirty levels

| Tier | Levels | To begin it | Taxes | What it adds (kept as it grows) |
| --- | --- | --- | --- | --- |
| Town | 1-10 | (as today) | ×1 | |
| City | 11-15 | Spirit Severing, a Dao at level 3 | ×1.25 | Its markets and schools: skill XP +5% |
| Kingdom | 16-20 | Great Ascension, two Daos at level 5 | ×1.5 | Its levies: attack +5% |
| Empire | 21-25 | True Immortal, three Daos at level 7 | ×2 | Its tribute: more loot (+10%) |
| A world | 26-30 | Immortal Emperor, a Dao at level 9 | ×2.5 | A world of your own: cultivation +10%, Dao insight +5% |

- The gate is asked only at the first level of a tier; within one, spirit stones are all it takes.
- Each level costs what it does today (30 kills of your realm times the next level squared), so a
  world is a long road: about 270,000 kills of your realm from the first city to the thirtieth level.
- Taxes stay 0.5 kills a level a day, times the tier's rate, and still gather for at most 90 days away.
- Every level has its own name (a city-state, a kingdom of many cities … a world of your own), and the
  panel shows the next tier's gate before you reach it.

The mortal thrones (seizing a kingdom by the sword) stay as they are: they are other people's lands.

Changed while building: levels 9 and 10 were "a small city" and "a city", so the panel said "next it
becomes a city" over a city. They are "a great market town" and "a town outgrowing its walls" now, and
the city tier opens with "a small city". No other text named those levels.

## Checks

`src/engine/cityExpansion.test.ts` (4 pass): the tiers' gates block and open at their first level only;
taxes grow by tier; the tier bonuses reach your totals; level 30 is the last. `src/engine/arcs.test.ts`
passes. Seen in the browser at levels 10 and 21 (the test save's town and stones put back after).
