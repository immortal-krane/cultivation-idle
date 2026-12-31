# Soul Valley: what one presses can be seen (after-e6-soul-to-see)

For World-e7, **only together with a new build of the Soul Valley** (31 December, ex-lands-1). It goes on last, after all of `set-7.txt`. Without the build do not put it in: the map would point at the cold kiln's new place while its lamp still lies on the slope.

**What was wrong**, seen in `unity/out/e6/aim-soulValley`: bare ground where one presses a key, a night market in the dark, and three lamps where nobody looks for them.

| Row | Place | Now |
|---|---|---|
| E085.r1 | Hall of Small Names | six `nameBoards` along the front of the hall, three on each side of the door, 216 names; `benchCut` at the bench |
| E113.r1, shelf only | Court of Names | a plank (`benchCut`) with four small oil lamps on it, two burning |
| E115.r1 | Lampwrights | `walkerLegs`, the legs on their trestle, 1.5 m before Ou Muqing; `fineBench` before Kou Xiaoman |
| E117.r2 | Trial Ground | `stoneBench` at -3553/2714.5, outside the mirror hall and turned to it. The spot `waitBench` moves there, for it lay on the steps of the ring |
| E101.r1, vat only | Palewater | `pulpVat`, the learners' vat with its screen, and the board by the press house. The drying racks stand there already |
| E108.r1 | Array Works | `drawingBoard` beside Pan Yi, who turns to it by day |
| E095.r1, lamp only | Soul Kilns | the spot `coldKiln` and its lamp move from the slope into the mouth of the nearest kiln, -2732.2/3049.4 and -2733.3/3046.4 |
| E100.r2 | The Lip | the lamp lies on the lane below, -4207/3040.4, 28 m away and 4 m lower. Reckoned: nothing of the ground and no trunk is between |
| E102.r1 | Borrowers' Market | a small lamp by each of the twelve mats, from 18 to 23 |
| E111.r2 | Lamp Road | a light 1.6 m up that wanders by 2.2 m, from 20 to 5; the same kind as the fox lights |
| E124.r1, jars only | Plumbank | `plumJarRow` at the jars |

No words are changed. A save remembers a thing by its name and never where it lies; no name is changed. All models are in the kit.

**Left out, for it was not sure** (all stay in FAULTS.md): the tray of finds (E113.r1: its spot is on a stair, and the kit has no such tray), the turf over the pit (E088.r1: no turf in the kit), the four steps of the larder (E121.r1), the plum trees (E124.r1), the pond's fences (E126.r1: the fences are not in the plan). The painter's lanterns (E122.r1) need nothing: two lantern posts stand 2 and 3 m from the spot in the built land, just outside the picture. The signs of E121.r1 were seen from behind: only a new picture.

**Proven, on a copy with all of set 7:** the new `src/steam/checks/soulPieces.test.ts`, 16 of 16 (on the old plan all 16 fail); the tests that read the plans, 26 files with one worker, 2476 passed. Measured in the built land: each piece stands on level ground and clear of walls, trunks and people's ways. The boards stand close against the hall.

**Not proven:** nothing of it has been built or seen. `shared/world/spots/soulValley.json` is changed by hand, as Kunlun's: if `scripts/spots-layout.py` writes it again, this must be put in again. `mapShipped.ts` changes, so the engine is built again.

**To look at after the build:** the views of these rows in `views-aim-soulValley.txt`. The eyes for E117.r2, E095.r1 (lamp) and E100.r2 have to be aimed anew, for those things have moved. In the build's report: no line that a new piece stands in a wall or on a road.
