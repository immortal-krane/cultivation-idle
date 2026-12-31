# Red Dust: the way down is free, and the orchard has trees (after-e7-dust-ways-free)

For World-e8, **with a new build of Red Dust** (31 December, ex-lands-1). Only the plan: no code, no new model, no new build of the engine.

- **The heap on the hatch of the Dry Aqueduct.** It was not strewn by chance. The land's own plan laid a `rubbleHeap` at 1240.4/-1196.6, two metres before the steps. It lies now at 1233.6/-1197.6, on free level ground beside the way.
- **Every land.** The new test reads the plan of every land and every way down in it, and asks that nothing the plan lays stands in the first six metres, four wide. Only this one failed. It holds for what is written in a plan. What the builder strews by itself was free at the other hatches in World-e7, and no rule in the code was added for it.
- **Arrow Orchard.** The words speak of an orchard of red trees and of the oldest, as thick as three people; nothing stood there. Now 30 `trees/redTwisted`, the land's own kind, stand in rows on both sides of the lane, 5 to 6.5 m high, and the oldest, 14 m, behind the cairn, where one leans against it. The strip where nothing grows, the lane, every spot and mark, and the place of the late tree are kept free.
- **The water of the mended channel (`cityFountain`).** It fell into a basin in the open field, 2 m before the wall. It falls now down the wall of the aqueduct, at 1199.15/-1191.8.

No words are changed, nothing of a save.

**Left out, for it was not sure:** a proper fountain (the kit has none: `emptyBasin` is dry, `lotusBasins` are flower bowls), and L5375, the end of the long bridge. For that row the four heaps are in the plan already; it wants one picture.

**Proven, on a copy of the branch:** the new `src/steam/checks/waysDownClear.test.ts`: on the old plan the three cases of this patch fail, with it all pass. The tests that read the plans, together with those of `after-e7-willow-to-see`: 8 files, one worker, 164 passed. The new spots were measured in the built land: level, dry, no wall and no trunk.

**Not proven:** nothing of it has been built or seen. A tree that finds no room is left out by the builder and named in its report. `shared/world/spots/redDust.json` is changed by hand: if `scripts/spots-layout.py` writes it again, this must be put in again.

**To look at after the build:** `under-redDust-dryAqueduct-mouth` again, walked straight at the steps; Arrow Orchard from the lane and at the oldest tree; the water at the wall after the last deed.
