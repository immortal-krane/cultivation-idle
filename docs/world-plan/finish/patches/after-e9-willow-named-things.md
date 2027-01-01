# Willowmere: what the words name is there, dykes to walk on, rice by the long roads, two temples

Written 1 January by ex-lands-1, for the next build of Willowmere. Plans, one row of `more/willowmere.ts`, and from the second part (also 1 January; WI1 and WI2) two files of the editor: `LandWater.cs` and one line of `FoothillsLayout.cs`. The engine need not be built again for it. No new save shape.

**To apply:** `git apply`, then `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs` (one new row that comes by a deed, and spots that moved). The plan is changed by hand: `spots-layout.py` would undo it.

**Needs the kit:** `drainMouth`, `settlingBasins`, `featherWhite` (asked of structures on 1 January). Without them the land builds, the report says NOT IN THE KIT, and those three stay bare. `villageTemple` (PIECES.md, WI2) is needed too. All other pieces are in the kit.

| Place | Was | Now |
|---|---|---|
| Thornapple Hideout | the kiln's spot lay beside the kiln; no pens, no drain | the spot is at the lime kiln, which has its door; a pen and two fences; a drain's mouth |
| Hoofmarsh Stud | "horses" and "saddle" on open ground, no hay; the buffalo one raised was never to be seen | both at the hitching rail; a hay loft; one's own buffalo stands on straw once it is grown |
| Whistling Canes | a wall to listen at that was not there | a stretch of wall, the stool at it, the still cane beside it |
| Goose-Blue Clay Pits | shed and basins were bare ground | the spot is at the shed; three basins, one below the other |
| The camphor that remembers | no tin | a tin between the roots |
| Low Water | no dyke | a stump of it |
| Goose Drover at night | no gate, no white feather | a small gate with fence on both sides, the feather on it |

**Second part.**

| Line | Was | Now |
|---|---|---|
| WI1, dykes (L1624) | the fields of Paddyford did have banks between them, 1.5 m wide, but only 20 cm over the water: from eye height a flat meadow with water in it | every second bank is a dyke, 45 cm over the water, of trodden earth; it slopes into the field (27 degrees), so that one walks up it out of the water, and it runs out into the meadow at its ends. No rice on its side. No field has moved |
| WI1, long roads (L1599) | long stretches of meadow | eight pieces of rice, four fields each with a dyke through the middle, two pieces by each of four roads: to the Foothills, the Soul Valley, Blackwind and the lake; three racks and sheaves at each |
| WI2 (L1625) | a wayside shrine between two houses | two village temples standing free, 13 to 16 m from the road and facing it: on the road from Cloudrest to Blackwind (-483/-1180) and by Goosewater (-1984/-1979) |

**How:** a row of `paddies` may say `"dyke": 0.25` (metres above the other banks) and `"late": true`. The late ones are laid last of all (`LateFlats`), after houses, lanes and seats, with dice of their own, so that nothing of today moves for them. A field that finds no room is left out, and the report says so: "rice by the road: 4 of 4 fields at ...".

**Left out:** the stepped shore of Hoofmarsh's wallow (the water is cut on a one-metre grid, `DigHoles`; prep-code has it, WI4). A field fence at Crimson Bloodvine, -2594/-1592 and -2611/-1601: one walks round it. The whisker shrine is bare rock by its own words.

**Proven:** `npx vitest run src/steam/checks/namedWillowmere.test.ts --maxWorkers=1`: 17 of 17 fail on the old plan, 17 pass on this one. With `laid`, `ways`, `standing`, `reach`, `room`, `canesAndLanterns` and `gate`, `mapMarks`: all pass. The whole editor library was compiled outside Unity with the two C# files: no error.

**Not proven:** nothing is built, seen or played. **To look at after the build:** every row of the table, above all that the wall at the canes and the gate have not been pushed aside for want of room, and that the feather sits on its post.

Of the second part: the report's eight lines "rice by the road" (4 of 4 each); Paddyford from -1180/-1660 at eye height looking 117, and a walk along one dyke from end to end and out of the water; the road view -1978/-510; the temple from -460/-1150.
