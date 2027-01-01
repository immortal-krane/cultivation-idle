# The Soul Valley: the funeral road, a pool of its own, plum trees, signs on the gates, and what the words name

Written 1 January by ex-lands-1, for the next build of the Soul Valley (BUILD-LEFT SV1 to SV5, SV7, SV8). Plans, one model's name in `more/soulValley.ts`, and one word in the editor's `FoothillsSites.cs` (`slabPool` among the things that have no roof). No new words, no new save shape.

**To apply:** `git apply`, then `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs` (spots have moved). Changed by hand: `spots-layout.py` would undo it.

**Needs the kit. Do not build before `slabPool` is BUILT:** without it the Pool Without a Reflection would be missing altogether. Also named: `turfPatch`, `findsTray`, `saucerSlate`, the four `gateSign…`, `lowWallDry` (all on PIECES.md) and `larderMouth` (asked of structures on 1 January).

| Line | Place | Now |
|---|---|---|
| SV1 | the Pool Without a Reflection | `slabPool`, and no longer the same pool as three others |
| SV2 | the funeral road (from the Foothills) | lanterns, paper on sticks and kneeling stones in pairs at both edges, every 26 m over its 1,910 m, set by the road's line as it was built |
| SV3 | tray, saucer, gates, hollow, pit, larder | the tray on a table in the court; slate, saucer and a lantern at the listener's; a sign low by the left hinge of each of the four gates; fourteen door stones out in the dip; boards over the pit, and turf on them once it is closed (before, it lay five metres away); steps down to the larder |
| SV4 | Plumbank | eleven plum trees on the bank north of the market, and the spot among them; a second row of jars back to back with the first |
| SV5 | Lantern Rest | the pond lay across the fences of two houses; it is behind the houses now, on free grass at -2677/1939, with its lamps, its bank and its marks |
| SV7 | the Master's Tower | a low wall on the rim behind it, over a drop of twenty metres |
| SV8 | the odd lamp | 8 m away from the cottage door it drifted past, its light with it. The mark `lastLamp`, where a walk of the lamp road ends, stays where it was |
| - | bare spots | a stove at the homestead; the wick racks; at Nettle Glen the alder, the basin, the orchids round the dip, the pot; the bench by the well house; the cell's cushion and lamp; at the Old Ground the step, the pegs, the tree, the line of stones |

**Mu Tou (SV8):** in the plan he stands north of the flag rack and looks south, at it. Nothing was changed. If a picture still shows his back to it, the person is turned in the game, not in the plan.

**Left out:** the ladder's rungs (SV6) and the sword grave's smooth sheet (structures); the walks that stuck at -3476/2404, -3580/2506 and -3397/2711; six cups one by one (SV11: new words, the owner first).

**Proven:** `npx vitest run src/steam/checks/namedSoulValley.test.ts --maxWorkers=1`: 24 of 24 fail on the old plan and pass on this one. `mapMarks`, `laid`, `ways`, `standing`, `reach`, `room`, `waysDownClear`, `canesAndLanterns` and `gate` pass with it, and since the mend of 1 January (the light had stayed behind at the old spot) `soulPieces`, `lampNamesWay` and the rest of `src/steam/checks`. The C# word was not compiled.

**Not proven:** nothing is built, seen or played. `larderMouth` stands on the ground: one sees steps, one does not go down.

**To look at after the build:** the funeral road from eye height at -1366/1160 and by night; the pool; the pond with its lamps in the evening, all at one height; the four signs, and that none stands in the opening; the plum bank from the market; the report's list of what found no room.
