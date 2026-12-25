# What a day's jobs pay

25 December 2026, for the overhaul's coordinator and the owner. Everything the Steam world's places give, with every layer in.
Worked out by `npx vitest run scripts/steam-pay.test.ts --mode pay`; the limits are held by `src/steam/checks/economy.test.ts`.

**In short: no land stands out, and no pay was changed.** Doing jobs earns 7% of what hunting earns in the same time in the Azure Foothills, 4% in
Willowmere, and 3% or less everywhere else. **One gift was too large late in the game and is smaller now: insight** (below).

## By land

A "kill" is what an ordinary beast of that land leaves on average. A day is one of the walk's days, 24 minutes.

| Land | Jobs that come back | First layer, in kills | Everything, in kills | Dearest job, in kills | Minutes for all jobs | Minutes of hunting for the same stones | Minutes for 25 kills | Jobs against hunting, by the minute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| azureFoothills | 18 | 8.0 | 17.5 | 2.5 | 27 | 1.8 | 3 | 7% |
| blackwindMarsh | 19 | 2.5 | 4.0 | 0.4 | 36 | 1.0 | 6 | 3% |
| cloudpiercer | 16 | 0.0 | 0.0 | 0.0 | 38 | 0.0 | 11 | 0.06% |
| emberWastes | 21 | 0.7 | 1.8 | 0.2 | 42 | 1.0 | 14 | 2% |
| fallenBattlefield | 11 | 0.0 | 0.1 | 0.0 | 31 | 0.1 | 42 | 0.44% |
| frostpeak | 16 | 0.2 | 0.4 | 0.0 | 48 | 0.2 | 14 | 0.45% |
| ghostlightFens | 11 | 0.1 | 0.1 | 0.0 | 34 | 0.1 | 20 | 0.35% |
| kunlun | 11 | 0.4 | 0.7 | 0.1 | 32 | 0.4 | 14 | 1% |
| leviathanCoast | 11 | 0.1 | 0.1 | 0.0 | 14 | 0.1 | 36 | 1% |
| mirageSands | 11 | 0.6 | 0.9 | 0.1 | 26 | 0.4 | 12 | 2% |
| redDust | 14 | 2.6 | 3.1 | 0.4 | 38 | 0.6 | 5 | 1% |
| soulValley | 16 | 1.9 | 3.0 | 0.4 | 37 | 0.8 | 7 | 2% |
| southernWilds | 14 | 0.0 | 0.0 | 0.0 | 25 | 0.0 | 11 | 0.05% |
| thousandIsles | 9 | 0.1 | 0.2 | 0.0 | 22 | 0.1 | 19 | 0.58% |
| venomJungle | 25 | 1.5 | 1.8 | 0.1 | 58 | 0.9 | 12 | 2% |
| willowmere | 12 | 12.0 | 12.0 | 1.5 | 30 | 1.2 | 2 | 4% |

- **Minutes for all jobs** are the least it can take: running, never reading, never waiting for an hour of the day, never failing. Flying makes the road shorter. Even
  with no road at all the jobs in Azure take 6 minutes and give what 1.8 minutes of hunting give.
- **Hunting** is the fights a minute of `docs/BALANCE_REPORT.md`, at that land's own strength. Hunting by hand in the Steam game has not been measured.
- **Every job is under 3 kills**, the dearest being Cold Pine Hollow's needles at 2.5. No job anywhere pays more than 20 stones, so in the later lands the pay is
  as good as nothing.
- Azure goes from 8.0 to 17.5 kills with the second layer. The test for its first layer still says 12; everything together is held under 25.
- **Deliveries** are apart: they pay for the goods, half as much again and three kills at most, and all of them share the three requests a land's board has in a week.

## Going round several lands

All 235 jobs in all sixteen lands, one after the other, come to about 1,600 stones in nine hours of running without the ways between the lands. In the
foothills that is what 26 minutes of hunting give, and in the Southern Wilds it is less than one kill. The pacing reports count days in qi, not in stones, so stones
can only be held against hunting; none of these jobs gives qi or a realm.

## Karma, insight, lessons

| What | How often | At most |
| --- | --- | --- |
| Body lesson | one on a real day, wherever it is taken | ten minutes of ordinary tempering |
| Lesson in a profession | one on a real day for each profession | a twentieth of a level |
| Karma | once ever at a place | 30 in all, over a whole life and the next ones |
| Insight | once ever at a place | a tenth of a level, **and now never more than an hour of one's own contemplation** |

Why the last one changed: many places teach the same Dao, Water 22 and Wind 20. A tenth of a level is little for a beginner. Kept for the eighth level it was three hours of
contemplation from each place, and nine for a Dao that is full and gives on to another. Water's 22 places would have been days of it in an afternoon. For beginners nothing changes.
The landmarks of the main game also give a tenth of a level, once each; they were there before and are not touched.

## For the owner

In the later lands a day's jobs pay less than one kill. *I would leave it: people go there for what happens, and nobody should work for the pay.*
