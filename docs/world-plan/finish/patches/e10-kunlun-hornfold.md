# e10-kunlun-hornfold: horns on the gatepost, and a fourth step that is whole once it is mended (KU3; E309.play, E309.2c)

**What was wrong:** the gatepost "with horns on it" has none. The wall of the fourth step, which the player mends, became a broken stump after the mending, free in the lane.

**The mend**
- The gatepost is the new piece `hornPost`, at the same place.
- The broken stump (`wallStumpB`) stands there **before** the wall is mended; after it, the new piece `fieldStep`: a straight wall with a bed of earth behind it.
- Both stand on the open ground north of the lane, 5877.5/787, and no longer in it. The spot where one presses moves along, to 5878.3/784.9.

**Needs first:** `hornPost` (made, `kit-for-e10`) and `fieldStep` (asked of structures on 1 January, **not made yet**) in the kit. `kunlunPieces.test.ts` fails until `hornPost` is there. Then Kunlun built, and new plans and a new engine in the pack.

**Files:** `shared/world/spots/kunlun.json`, `src/steam/spots/more/kunlun.ts`, `src/steam/mapShipped.ts`, `src/steam/checks/kunlunPieces.test.ts`. The plan is changed by hand: if `spots-layout.py` writes Kunlun again, put these three in again.

**Tried on a copy** with the piece's row added to the copy's kit: `kunlunPieces` passes. **Not built, not seen.**

**To look at after:** the gatepost from the lane; the step before and after the task "The fourth step".
