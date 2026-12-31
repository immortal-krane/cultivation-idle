# The Venom Jungle: lamps on the bridges, posts round the track, halls told apart (after-e6-jungle-lamps-and-halls)

For World-e7, **only together with a new build of the Venom Jungle** (31 December, ex-lands-2). It goes on after all of `set-7.txt`, and on the tip without set 7. `after-e6-ember-on-the-wall` is not needed for it and stays out. If the land is not built, leave this patch out: the map would point at the Strangler Court's new spots.

| Place | What | Was | Now |
|---|---|---|---|
| High Loosetop | `lampsOnBridges` | one piece of boardwalk on the ground, beside the bridges | ten small oil lamps (`oilLampLit`) along the edges of the three bridges that go out from the meeting deck |
| | `garlands` | a lantern in the air under the trees | two red post lanterns at the heads of two of these bridges |
| | `secondBasket`, `rainButt`, `schoolRail` | on the ground, 13 m under the decks | on the decks: the basket by the lift, the butt at the meeting deck's edge, the rail at the head of the bridge to the school |
| Ropewater | `ropeTurned` | inside a shop, 10 m from the bell | on the bank at 3055/-4956.8, its end running to the ferry's tower |
| Old Hundred Poisons' hut | the townswoman at 6833/-6832 | no way home | a cottage (`hmJungleCottage`) at 6743/-6829, 90 m to the west; 95 m on foot. This takes back the decision of 30 December in `after-e5-jungle-beds.md`, as the coordinator asked |
| The Beast Track | the way round | nothing to see | seven `raceTurnPost` (4 m, striped, ribbons), one by each turn, none in a way |
| The Strangler Court | `washHouse`, `gateTower`, `outerCourt`, `kitchens`, `musicHall`, `uncleHall` | six within 7 m, or on top of the throne | each before a hall of its own, the gate tower at the western watchtower, the outer court in the open; no two nearer than 7 m |
| | the kitchens | nothing | `ashRing`, a cold hearth, by the mark `smallHearth` |

No words are changed. A save knows these things by name and never by place; no name is changed. No task's mark is moved. All models are in the kit.

**Left as it is:** the seven rings of the track, for the kit has no hoop a beast could go through: `hangingRings` are for hands, 0.3 m wide. The other halls of the Court have no telling piece: the kit's basins have flowers in them, and its hearth has live coals, against the words. The mark `musicStep` (2206.4/-4630.1) lies on ground of 69 degrees; it can be reached to within a metre. The four painted kings, by the words on one wall, lie round the whole Court.

`shared/world/spots/venomJungle.json` is changed by hand: if `scripts/spots-layout.py` writes it again, this must be put in again. `mapShipped.ts` is written by `ship-map.mjs`, so the engine is built again. No C#.

**Proven, on a copy with all of set 7 and the Ember patch:** the new `src/steam/checks/junglePieces.test.ts`, 7 of 7; the tests that read the plans, 26 files and 2,515 tests with one worker, all passed; `ways-clear.mjs venomJungle` with these plans: 13 ways with a name and 29 without, 0 wrong. By the game's own walking rules every new spot of the Court, each turn of the track and the cottage can be reached on foot. The lamps' heights are reckoned from the bridge's own curve and the built ground.

**Not proven:** nothing of it has been built or seen. The ways were walked through the land as it is built now; the seven posts are measured apart, at least 1.3 m from every way there.

**To look at after the build:** in the report, "with no way home" at 0, and no "too steep" or "STANDS IN" at the new pieces. In the pictures: E233.1 on the night of the bridges (each lamp on a board, none in the air), E234.1c, E223.1a, E204.1a.
