# Red Dust: the guild's hall, the board at the ring, rock under the bridge, and what the words name

Written 1 January by ex-lands-1, for the next build of Red Dust (BUILD-LEFT RD1 to RD4). Plans only: no C#, no words, no new save shape.

**To apply:** `git apply`, then `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs` (spots have moved). Changed by hand: `spots-layout.py` would undo it.

**Needs the kit:** `guildHallRed` (PIECES.md, not built on 1 January) and `dustRings` (asked of structures). Without them the land builds and those two are left out. RD5, the teal banners, is the kit's own (`redland-new`) and needs no plan.

| Line | Place | Now |
|---|---|---|
| RD1 | the merchants' guild | its hall on the free yard south of the caravanserai, 2494/-1183, facing it; the great scales, a banner and crates moved there from 2424/-1270 |
| RD2 | the Kunlun bridge | eleven rocks at its two ends, 1.6 to 3 m high, where the stone ends stood out of the bank |
| RD3 | the Inward Circle | a notice board at the line (not only a hitching rail) and three old wheels in a row; thirteen rocks in the cut bank at the ring's back |
| RD4 | the temple of undelivered letters | all three bags hung under the ground, not one; now they hang on a rail before the temple |
| - | bare spots | reeds at Hollow Reed Camp; a rock in midstream at Twin Ropes; a split boulder as the cleft behind the Red Organ; the map mender's telescope; the melon field's scarecrow at its spot (it stood 14 m away); the watchers' stone and the twelve rings at the dust devils' pan |
| - | spots beside their thing | the passes (at the rack), the hat, the end row, the doorpost at Fordkeeper's Rest (on the shrine) |
| - | five pieces that found no room in the last build | a stall, rubble, a rope drum, barrels and a wood pile, each moved to free ground |

**Not here:** the falling water and the pipes' ribbon (`after-e9-small-sights`); the clay saints (RD9, structures).

**Proven:** `npx vitest run src/steam/checks/namedRedDust.test.ts --maxWorkers=1`: 16 of 16 fail on the old plan and pass on this one. `mapMarks`, `laid`, `ways`, `standing`, `reach`, `room`, `waysDownClear` and `gate` pass with it.

**Not proven:** nothing is built, seen or played. Whether the guild's yard counts as a street is not known: if the report says the hall has no room, add `"paved": 1` to it.

**To look at after the build:** the hall from the yard; both bridge ends from the water (eye 3790/-345 and 3830/-395); the ring's bank from its middle, and that no rock sticks through an awning; that one can sit close enough to the board; the bags on their rail; the rock at Twin Ropes, which stands in 2 m of water and should rise about 1 m over it.
