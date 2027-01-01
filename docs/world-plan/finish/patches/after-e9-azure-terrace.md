# Azure Foothills: the terrace of the five houses, the pool with the green line, what the words name, and the city's yard, poor lane and healers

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

**Mended on 1 January, take this file and not the first one:** the first version wrote its standing pieces into `Regions/azureFoothills.json`. The builder reads this land from `Regions/foothills.json`, so none of them would have been built. They are in the right file now, and a test watches it.

**Second part (AZ6 to AZ8).**

| Line | Was | Now |
|---|---|---|
| AZ6, the yard of the Cauldron Ward (L1513) | four halls round a bare yard, nobody in it | three furnaces in the middle with fuel, wood and an ash barrow, drying racks at the sides, three places where herbs are dried and a tea table. The builder itself puts people at trays and table: eight or nine, by day |
| AZ6, the poor lane (L1512) | plastered houses only | six thatched huts in two rows with an earth lane between, outside the west gate (-308/-8), three of them worn, with beds, wood, a haystack and a wash tub. Inside the walls there is no free ground for it |
| AZ7, herb shops side by side (L1506) | four shops under the gourd do stand in a row on the west avenue (-138, 11 to 51 north), and nothing showed it | four herb trays with their people, racks and jars before them and across the street |
| AZ8, bank by the east lane (L3858) | bare grass | four kitchen beds, a rack of dyed cloth, a bench and trees on the flat; trees and bushes down the slope |
| AZ8, Greymane's den, the falls, the streets (L3866) | lawn round the den | prints in the mud, large bones, torn cloth, dead trees; a shut umbrella and sticks by the seat at the falls; brooms and a half unloaded cart on the west avenue |

**Left out:** shop signs hidden by balconies (`LandStands.cs`, `Signed`; code). The table in `resCommonI` 0.15 m further in (kit). The places the walker stuck at (274/5, 0/-10.7, -603/517, -668/554, -918/-577, -981/-601): one walks round each.

**No fault after all:** the stair of the Abandoned Spur (E040) is in the built land, three flights from 603/1308 to 496/1329. It only needs walking.

**Proven:** `npx vitest run src/steam/checks/namedAzure.test.ts --maxWorkers=1`: 14 of 14 fail on the old plan and pass on this one. With it everything in `src/steam/checks`, `mapMarks`, `places`, `gate` and `faults` pass (666).

**Not proven:** nothing is built, seen or played. The cut behind the eastern house is up to 8 m high; that the slope from the lane's end at 1210/1110 down to the terrace can be walked is reckoned from heights (37 degrees at most).

**To look at after the build:** the terrace from below and from its own floor, and a walk down to it and up the built steps; that the report finds room for all five houses; the pool's rim and the line in it; the ribs at night.

Of the second part: the yard from -198/141 looking north at 11 h, with people; the lane of huts from -290/-8 looking west; the west avenue from -142/5 looking north; the east lane at 198/10; the den from 797/655. In the report: that all six huts found room.
