# Azure Foothills: the terrace of the five houses, the pool with the green line, and what the words name

Written 1 January by ex-lands-1, for the next build of the Foothills. Plans only: no C#, no words, no new save shape.

**To apply:** `git apply`, then `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs` (spots have moved). The plan is changed by hand: `spots-layout.py` would undo it.

**Needs the kit:** `sackPosts` and `stallBooks` (asked of structures on 1 January). Without them the land builds and those two stay bare.

| Place | Was | Now |
|---|---|---|
| The Seclusion Terrace (E041) | the five houses were not in the land at all ("no room", the slope is too steep); the steps one builds hung 12 m in the air at one end and lay in the hill at the other | a level terrace at 75 m with four houses and the walled-up fifth in a row, 10.5 m apart, the mat in the fourth; the steps come up on to its edge; the head of the basket lift and its basket stand over the slope |
| Cold Pine Hollow (E028) | the green line lay on dry ground; no face to mine | a pool with the line on its floor; a cut in the rock behind the shed, jade ore beside it; a mossy boulder at the line's end |
| The Withered Bone Gate (E031) | no rib; its light burnt at nothing | three great ribs out of the ground, the light at them |
| The Hunters' town (E046) | the strip of sand with the tracks lay in a field of millet | beside the field |
| Azure's trial peak | the walk of sacks was bare ground | posts with sacks between them |
| Cloudrest's market (E042) | nobody sold books | a stall with books at 61.5/-29 |
| Blue-Bowl Kiln, Yu's Bee Cliff | "spoiled" and "press" beside the thing | at the thing |

**Left out:** shop signs hidden by balconies (`LandStands.cs`, `Signed`; code). The table in `resCommonI` 0.15 m further in (kit). The places the walker stuck at (274/5, 0/-10.7, -603/517, -668/554, -918/-577, -981/-601): one walks round each.

**No fault after all:** the stair of the Abandoned Spur (E040) is in the built land, three flights from 603/1308 to 496/1329. It only needs walking.

**Proven:** `npx vitest run src/steam/checks/namedAzure.test.ts --maxWorkers=1`: 9 of 9 fail on the old plan and pass on this one. With `mapMarks`, `laid`, `ways`, `standing`, `waysDownClear`, `reach`, `room` and `gate`: 120 passed.

**Not proven:** nothing is built, seen or played. The cut behind the eastern house is up to 8 m high; that the slope from the lane's end at 1210/1110 down to the terrace can be walked is reckoned from heights (37 degrees at most).

**To look at after the build:** the terrace from below and from its own floor, and a walk down to it and up the built steps; that the report finds room for all five houses; the pool's rim and the line in it; the ribs at night.
