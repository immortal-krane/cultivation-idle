# Willowmere: what the words name is there

Written 1 January by ex-lands-1, for the next build of Willowmere. Plans and one row of `more/willowmere.ts`; no C#, no new save shape.

**To apply:** `git apply`, then `node scripts/ship-spots.mjs` and `node scripts/ship-map.mjs` (one new row that comes by a deed, and spots that moved). The plan is changed by hand: `spots-layout.py` would undo it.

**Needs the kit:** `drainMouth`, `settlingBasins`, `featherWhite` (asked of structures on 1 January). Without them the land builds, the report says NOT IN THE KIT, and those three stay bare. All other pieces are in the kit.

| Place | Was | Now |
|---|---|---|
| Thornapple Hideout | the kiln's spot lay beside the kiln; no pens, no drain | the spot is at the lime kiln, which has its door; a pen and two fences; a drain's mouth |
| Hoofmarsh Stud | "horses" and "saddle" on open ground, no hay; the buffalo one raised was never to be seen | both at the hitching rail; a hay loft; one's own buffalo stands on straw once it is grown |
| Whistling Canes | a wall to listen at that was not there | a stretch of wall, the stool at it, the still cane beside it |
| Goose-Blue Clay Pits | shed and basins were bare ground | the spot is at the shed; three basins, one below the other |
| The camphor that remembers | no tin | a tin between the roots |
| Low Water | no dyke | a stump of it |
| Goose Drover at night | no gate, no white feather | a small gate with fence on both sides, the feather on it |

**Left out:** the stepped shore of Hoofmarsh's wallow (the water is cut on a one-metre grid, `DigHoles`; code). A field fence at Crimson Bloodvine, -2594/-1592 and -2611/-1601: one walks round it. The whisker shrine is bare rock by its own words.

**Proven:** `npx vitest run src/steam/checks/namedWillowmere.test.ts --maxWorkers=1`: 13 of 13 fail on the old plan, 13 pass on this one. With `laid`, `ways`, `standing`, `reach`, `room`, `canesAndLanterns` and `gate`: 95 passed.

**Not proven:** nothing is built, seen or played. **To look at after the build:** every row of the table, above all that the wall at the canes and the gate have not been pushed aside for want of room, and that the feather sits on its post.
