# Kunlun: what one presses can be seen (after-e6-kunlun-to-press)

For World-e7, **only together with a new build of Kunlun** (31 December, ex-lands-2). It goes on after all of `set-7.txt`; it goes on the tip without set 7 too. Without the build of the land do not put it in: the map would point at the pen's new place while the rams still stand in the house.

**What was wrong**, seen in `unity/out/e6/aim-kunlun` and in the built land: at nine places one pressed a key over bare ground, five rams stood in the rooms of the long house, the mended road was a stack of blocks behind a fence, and the wall of the fourth step was a rack of stones.

| Place | Thing | Was | Now |
|---|---|---|---|
| Unsworn House | `errand` 9070.32/1231.39 | nothing | `bookOnStand` |
| | `list` 9079.74/1215.99 | nothing | `wtNoticeBoard`, a small board |
| | `jar` 9062.35/1220.83 | nothing | `slotJar`, brown, 0.6 m, shut |
| | `hall` 9078.37/1229.15 | nothing | `footBoards`, worn hollow by feet, and `chairOnBoards` 2 m before them |
| The Struck Table | `robes` 4937.39/1192.47 | nothing | fourteen `foldedRobe` in two rows, each with its stone on top |
| Hornfold | `horns` 5880.68/781.76 | nothing | `gatePostStump` at 5879.8/781, 1.2 m beside the spot, for the bed stands on the spot |
| | `fourthWall` | `cutStoneShelf`, a rack | `wallStumpB`, 0.8 m high and 3 m long |
| Underfall | `spray` 5650.48/1700.59 | nothing | `benchCut`, a wooden bench |
| | `spout` 5650.48/1699.59 | nothing | `springRunnel`, water over stone |
| Seafoot | `brake` 9039.71/623.02 | nothing | `driftwoodB`, a worn log |
| | `mendedRoad` | `cutBlocks` behind the fence | four `slabWalk` flat in the open street, 9043.9 from 616 to 623.5 |
| The Iron Wool Clan | the five rams 5816.96/1281.42 | in the long house | in the yard between the long house, the barn and two houses, 5826.2/1284.8 |
| | `pen`, `messenger`, `bales` | behind the long house | with the rams, 5829.4/1283.8, 5824.2/1281.4, 5831.4/1284.2; a trough by the first |

No words are changed. A save remembers that a thing was used, by its name, and never where it lies; no name is changed. All models are in the kit.

**Known, and left:** the gatepost has no horns, for the kit has none. The bales have no heap. The yard has no fence of its own and slopes by up to 19 degrees. The brake is a log and not a stick. `shared/world/spots/kunlun.json` is changed by hand: if `scripts/spots-layout.py` writes it again, this must be put in again.

**Proven, on a copy with all of set 7:** the new `src/steam/checks/kunlunPieces.test.ts`, 13 of 13 (on the old plan 13 of 13 fail); the tests that read the plans, 25 files with one worker, all passed (both patches on); `ways-clear.mjs kunlun`: 17 ways with a name and 7 without, 0 wrong. `mapShipped.ts` is written by `ship-map.mjs`, so the engine is built again, as for `after-e6-ways-clear`.

**Not proven:** nothing of it has been built or seen. `ways-clear` reads the land as it is built now, so the new pieces were measured against the ways apart: the nearest way passes the jar at 0.7 m.

**To look at after the build:** `node docs/world-plan/finish/aim.mjs kunlun`, then E294.1a, E295.play, E302.play, E309.play, E309.2c, E310.play, E311.play and E311.1. And in the build's report: no line that one of the new pieces stands in a wall or on a road.
