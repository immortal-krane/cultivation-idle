# after-e5-miao-way: Copyist He Miao walks before the hall, not through its stair

By ex-lands-1, 30 December, for tonight's Soul Valley if there is room. **Spots only: no C#, no words, nothing in the save.** It fits the tip of `steam-lore`, and `after-e5-upper-gallery` fits beside it.

**The fault:** at the Lamp Names (`soulValley:lampNames`, `miao`) the walk began in the middle of the hall's front stair and crossed it, 3.5 m of way, up to 1.26 m deep. The layout tool knows the hall's base, but not the stair, which stands out 3.7 m further. Farther on, the walk also went 0.69 m deep through a corner of the second lamp gallery, and up and down banks of more than 60 degrees.

**The way now:** to and fro before the hall, from -3582.64 E, 2547.17 N to -3563.97 E, 2529.51 N. That is 25.7 m on level ground, 1.6 m beyond the foot of the stair. The hours, the bed, the words and the task stay. The pace is nearly the same (231 m in the day in place of 240).

**The price:** the copyist no longer goes up to the galleries. Up the steps is no way out: a walker is kept on the ground and would sink into them again.

| File | What |
| --- | --- |
| `shared/world/spots/soulValley.json` | the 28 points, as many as before |
| `scripts/spots-layout/soulValley.json` | the same as `moved` pairs, so that a new layout keeps them |
| `src/steam/mapShipped.ts` | the copyist's mark on the map (the engine has to be built for it) |
| `src/steam/checks/lampNamesWay.test.ts` | new: 1.5 m from the hall and from its stair |

**Run, in a copy:** `npx vitest run src/steam/checks/lampNamesWay.test.ts src/steam/checks/laid.test.ts src/steam/mapMarks.test.ts`: 35 pass. The new case fails on the old way. Measured against World-e5's built Soul Valley: nothing solid within 1.5 m of the whole way. **Not type-checked, not played, not seen.**

## With `after-e6-ways-clear`

That patch (living-world, World-e7) mends the ways of all sixteen lands, so no second patch for the other walks is made here. If this one goes in first, its lines for `miao` in `soulValley.json` and in `WaysMended.txt` have to go: run its mender again on the plans with this patch in, as its note says. The game leaves this way alone in any case, since it is 9 m shorter than the old one its list looks for.

Its plans were read here with a scanner written apart from it (the ground and the solid boxes of World-e5's lands):

- The large faults are gone in all sixteen lands: nobody is left more than 0.7 m deep in anything.
- **Miao's way there still begins in the stair:** from -3571 E, 2539.5 N the first 2 m go through the lowest step, feet up to 0.30 m deep, and the turning point is in the middle of the stair.
- **Why:** it takes a floor less than 0.45 m up as one that is walked on. In the game the ground wins, since `School.Level` takes what lies nearest to the height asked for, and a walker asks for 0. So feet sink into every step or board lower than that.
- **To look at, people with a name:** the elder at `blackwindMarsh:novicesStilts`, 5.5 m of way in the boards, up to 0.68 m. Through a bench or a camp fire of 0.47 m: `ruan` (`emberWastes:pillGate`), `long` (`frostpeak:lowthaw`), `da` (`redDust:lastCoolWell`) and `suyun` (`soulValley:wickhouse`).
