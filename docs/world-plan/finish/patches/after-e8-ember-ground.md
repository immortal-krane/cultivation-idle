# Ember: the wanderers' camp out of the vegetable beds, steps at the Hermitage and at the Baths (World-e9)

- **Files:** `shared/world/spots/emberWastes.json`, `scripts/spots-layout/emberWastes.json`, `play-places.json`, `play-places-hand.json`, and the test `src/steam/checks/emberGround.test.ts`. **Ember has to be built.** It goes on after the other patches of `set-9.txt`. No code, no new words, no new save shape.
- The layout is changed by hand, as at Frostpeak: if `spots-layout.py` writes Ember again, the three flights must be put back.

| Where | In World-e8 | With the patch |
|---|---|---|
| **The Ashen Wanderers' stop by the river** | 4632/138, in Cooling Ford's fenced beds: 39 of its 85 pieces, people and places to walk stand in a fence or another thing | 4851/142, turned 330: none of the 85 is in the way of anything, the ground at most 11 degrees. 70 m from the river, 87 m from their stop at the ford |
| **The Warm Snow Hermitage** | the lower floor (168.5 m) and the upper (180.5 m) are parted by banks of over 40 degrees. Up to 40 degrees, 10 of its 33 spots are not reached from the lane, the bell, the grey snow and the cliff hut among them | `warmSnowHermitageSteps2`: five flights, 12 m up, from 6909/-32 to 6894.6/-51.9 |
| **The Twin Basin Baths, below** | the built steps end at 166.5 m, under a bank up to the floor at 171.5 m. The game's own walk snagged beside it (5445.6/297.1) | `twinBasinBathsSteps12` goes straight on from them, two flights |
| **The Twin Basin Baths, between the basins** | a bank of 50 to 76 degrees, 4 m high. The walk snagged there (5420.7/286.3) but came up | `twinBasinBathsSteps13`, through the gap between the retaining wall and the lower pool |

- **The lanes stay.** From the road to the Hermitage's yard there is a way that is nowhere over 39 degrees, with 1.4 m of room. The check's two ways now follow lane, yard and steps.
- **How it was found:** reckoned over Ember as it was built on 29 December. Off the steps, no metre of the two new ways is over 40 degrees or has anything solid in it.
- **Not proven:** nothing is built or walked yet. The player may come up a bank steeper than 40 degrees where a step is under 30 cm; the walk at the Baths did. So "not reached" at the Hermitage is reckoned, not played. Trees are sown anew in a build and nothing keeps them off a camp's stop. The gap at the Baths leaves 0.93 m from the middle of the steps to the wall and to the pool: the steps are 0.9 m to each side, so it is a close fit.
- **Not looked at:** how one comes from 176 m to the houses above it at the Baths (185 and 193 m).
- **Tests, on a copy with all twelve patches of the list and this one:** emberGround, emberWalls, laid, ways, standing, lampNamesWay: 39 of 39. `ways-clear.mjs emberWastes`: 0 wrong, as before.
- **After the build:** walk `warmSnowHermitage` and `twinBasinBaths` (no snag), then `views-e9-ember.txt`.
- **The lava needs no patch:** `OffLava()` in `LandLava.cs` has been in since 29 December, and the last build took out 348 plants. Only the picture is missing; it is in the same list of views.
