# Willowmere: canes that stand, one lantern at a time, and a free doorstep (after-e7-willow-to-see)

For World-e8, **with a new build of Willowmere** (31 December, ex-lands-1). `LandSpots.cs` is code of the editor only. The engine need not be built again for it: no spot of the map moves.

| Row | Place | What was wrong | Now |
|---|---|---|---|
| E009.r1, E009.2b | Whistling Canes | all fourteen "canes" were `node_cut_purple_bamboo`, a cut stump, so nobody could see which one stands still | `trees/bamboo`, the land's own tall green bamboo, 5 m high. Eight rock by 4 degrees, five stand still |
| E004.2 | Two Lantern Crossing | the dark lantern stayed beside the burning one | it stands only until both burn (`not:bothLanterns`), and the burning one takes its place, at -2658.63/192.62 |
| E011.1a | Hoofmarsh Stud | the herd lay against the loft house, one buffalo on its doorstep | the middle of the herd is at -352/-1743, on level grass, more than 18 m from the middle of every house |

**The code.** The kit has no standing cane. A row of `changed` or `motions` may now name a plant (`"model": "trees/..."`, and `"high"` in metres, 5 if not said). `Sprout` puts it down as the land's own plants stand. Its material is a copy without wind, neither in the trunk nor in the leaves: the other bamboo of the land stirs in every breeze, and here the still one has to be still. New files at the build: `Assets/World/Materials/Plants/<name> windless.mat`. A name that is no plant is told in the report as before.

No words are changed, no name of a thing, nothing of a save.

**Left out: the lamp at the seventh window (E018.3).** Its post is in the built land (-2691.6/-1418.6, 2.9 m high), its rule is right, and the account of the pictures has the deed done. In both pictures its light falls on the ground and the post is not there. So the post was hidden at that moment, and why cannot be read from the plan. `after-e7-lights-with-their-lamps` will take the light away as well, so the place would be dark. It needs one look in the running game: what `School.Shows("willowmere:townReedLanding", "seventhLamp")` answers.

**Proven, on a copy of the branch:** the new `src/steam/checks/canesAndLanterns.test.ts`, 3 of 3 (on the old plan all 3 fail). With it and the tests of the other patch, the tests that read the plans: 8 files, one worker, 164 passed. The ground was measured in the built land.

**Compiled outside Unity:** `LandSpots.cs` gives no error. The whole library did not come out, for the lists on this PC are older than `FoothillsRooms.cs` (it asks for `Doorway.left`).

**Not proven:** nothing of it has been built or seen. `shared/world/spots/willowmere.json` is changed by hand: if `scripts/spots-layout.py` writes it again, this must be put in again.

**To look at after the build:** `E009.r1-canes-a` and the still canes by day with wind; the crossing at 21 h before and after the deed; the herd at noon. In the report: no `Changed whistlingCanes ...` among the things without a place.
