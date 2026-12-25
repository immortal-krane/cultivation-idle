# Round D1: what is read, cleared and in which order it goes on

By `cleanup-1-4`, begun 25 December 2026. The plan and its eight rules: `../ledger/ROUND-D.md`. Cleared means read and tried on a copy of today's main; **nothing here has been seen in the game.** A draft that is not whole goes back to its author.

## The order of putting on

| No. | Draft in `faults/` | From | Changes | Verdict |
| ---: | --- | --- | --- | --- |
| 1 | `mount-driven-off` | prep-code | `Mount.cs`, `MoveTour.cs` | cleared |
| 2 | `mount-clear-of-things` | prep-code | `Mount.cs`, `Rig.cs`, `ActsTour.cs` | cleared |
| 3 | `lanterns-off-the-wall` | prep-code | `DayLight.cs`, `RoomTour.cs` | cleared |
| 4 | `stranger-stands-clear` | prep-code | `FolkTour.cs` | cleared (check only) |
| 5 | `planted-swords` | prep-code | `Wonders.cs`, `FolkTour.cs` | cleared; its three lines wait for the owner to read them |
| 6 | `doors-check-guard` | lands-13-16 | `DoorTour.cs` | cleared (check only) |
| 7 | `folk-check-wait` | lands-13-16 | `FolkTour.cs` | cleared (check only) |
| 8 | `round-the-mount-2` | prep-code | `Crowd.cs` | cleared, see below |
| 9 | `cloud-banks` | prep-13-16 | `SkyClouds.cs`, `CloudSea.cs`, `SaveCheck.cs`, new `LastLandsTour.cs` | cleared; both mends are in |
| 10 | `sky-moods` | prep-13-16 | `Weather.cs`, `Breeze.cs`, `SkyClouds.cs` | cleared; stands on 9 |
| 11 | `summit` | prep-13-16 | new `Summit.cs` | cleared; stands on 9 and 10; one line waits for the owner |
| 12 | `paper-lamps` | prep-13-16 | new `PaperLamps.cs` | cleared; stands on 9 |
| 13 | `pool-lights` | prep-13-16 | new `PoolLights.cs` | cleared; stands on 9 |
| 14 | `pool-mirror` | prep-9-12 | new `StillPool.cs`, `PoolMirror.shader`, `WonderTour.cs`; `Wonders.cs`, `SaveCheck.cs`, `BladeLook.cs` | cleared; its cost decides whether it stays on |
| 15 | `funeral-lights` | prep-9-12 | new `FuneralLights.cs`; `WonderTour.cs` | cleared; stands on 14 |
| 16 | `small-gulls` | prep-9-12 | new `Gulls.cs`; `BirdShape.cs`, `WonderTour.cs` | cleared; stands on 15 |
| 17 | `map-on-paper` | prep-code | `MapScreen.cs`, `MapPlan.cs`, `Compass.cs`, `MapTour.cs`, `SaveKeeper.cs` | cleared |
| 18 | `sit-anywhere` | living-world | new `Rest.cs`; `Rig.cs`, `SaveKeeper.cs`, `Crowd.cs`, `Household.cs`, `Doorway.cs`, `ActsTour.cs` | cleared; two short lines wait for the owner |
| 19 | `mine-below` | living-world | `Acts.cs`, `Underground.cs`, `MineOre.cs`, `HandScenes.cs`, `GatherNode.cs`, `CavernTour.cs` | cleared |
| 20 | `ground-paint` | lands-6-8 | `GroundTerrain`, `FarLand`, `Grass` shaders, `Rock.hlsl`, `LandTint.hlsl`, new `Banks.hlsl`, `GroundHow.cs`; `ViewTour.cs` | cleared to be put on; kept only after its cost is measured |
| 21 | `cave-sights` | living-world | new `Stories.Below.cs`; `Stories.cs`, `Underground.cs`, `CavernTour.cs` | cleared; its 32 lines wait for the owner |
| 22 | `angry-wood` | prep-13-16 | new `AngryWood.cs` | cleared; stands on 9 and 10 |
| 23 | `peak-birds` | prep-13-16 | new `PeakBirds.cs` | cleared; stands on 9 |
| 24 | `far-swords` | prep-13-16 | new `FarSwords.cs` | cleared to be looked at; easily left out |
| 25 | `dusk-walk` | prep-13-16 | new `DuskWalk.cs` | cleared; stands on 9 |
| 26 | `fishing-boats` | prep-9-12 | new `FishingBoats.cs`; `Ferry.cs`, `WonderTour.cs` | cleared; stands on 16; both ways out are unproven |
| 27 | `spring-steam` | lands-6-8 | `Hearths.cs`, `ViewTour.cs` | cleared; stands on 20 |

How 1 to 7 were read: `REVIEW-AFTER-C2B.md`.

**Tried together** (`together.cjs`, the drafts in this order): 1 to 8 go on, compile outside Unity as game, editor and pack with 0 errors, and each comes out again alone (25 December, on `1758a1c6`). Shaders are not covered by that.

**1 to 27 together:** they go on in this order and compile outside Unity as game, editor and pack with 0 errors (25 December). Taking each out alone was tried for 1 to 8 only; from 9 on, what a draft stands on is in its row.

**To measure before they are kept** (same pack, with and without the switch):
- **20** at the forest edge: `-ground 0` against none. Over 0.1 ms: leave the rock (first number) off, or send it back.
- **14** at the Pool Without a Reflection, on High: the TIME line of `-savecheck wonders -only pool`. The whole country is drawn a second time there, with the mist and the ink. Over about 2 ms: a nearer end of sight for the second eye. Everywhere else it is shut.
- **9 and 10** in Cloudpiercer looking into the banks: up to 0.3 ms.
- **12, 13, 15, 16, 18** each print or have a switch (`-nopaperlamps`, `-nopoollights`, `-noroadlights`, `-nogulls`, `-noseats`). By day and in other lands each is one short question a frame.

**8, `round-the-mount-2`** (`5a82cee2`): people keep one side round the waiting mount. Read, and its walk tried again on models of my own.
- Nobody can be held for good: while somebody waits, their leg and way stay as they are, and the body comes up at least 1.1 m/s faster than the side moves. The longest hold was 0.5 s, 0.9 s with walls that come and go.
- The corner rule is right, also when somebody turns home on their way: the side is turned round once, not twice.
- With one stall or wall beside the line some still walk through the mount, on my flat model 11 of 100, today 18. So the life check can still say FAIL in a narrow street: then look where it was before calling it a fault of this draft.

**How 9 to 27 were read** (25 December; none seen in the game)
- **9:** the camera now stays where the banks are for all three timings, and dawn has to be thicker than noon. No fault left.
- **10:** at rest (nothing opens or darkens) the sky, the wind and the light come out exactly as today. `Weather.cs` belongs to lands-6-8: their next draft is cut on this one.
- **11:** its six bends are the plan's own (`longStair` in `cloudpiercer.json`), and each flight between two bends is straight, so the steered walk can take it straight. What paper cannot tell: the gates stand at the bends, and a post may be in the way of the turn. If the check stops there, the check is to be mended, not the stair. Flying, riding or being set down counts as not climbed.
- **12, 13:** lamps only where the water is open; nothing asked, given or saved.
- **14:** the mirror's mathematics, the hiding of the cultivator and the putting back of everything after it are right; Unity's own code was read to be sure the hiding comes before anything is picked for drawing. Its check fails with `-nopool`.
- **15:** stands by the list of roads; a light with no dry, open ground is left out. **16:** 29 cm, inside the owner's yes to small birds; street birds keep their shape.
- **17:** the place on the compass is kept in a small file beside the save (`goal-slotN.txt`), never in it, and is cleared for a new cultivator. `steam-lore` changes `MapScreen.cs` and `Compass.cs` too: to be laid together by hand when that is merged.
- **18:** pays nothing, and what they were doing goes on. The figure is put back every frame, so nothing adds up. **For the player:** close beside a free stool the use key now sits down and no longer calls the mount; one step away it does.
- **19:** no new gain: a seam goes by the id of a vein the land already has above, so level, time, yield and the find in three days are one and the same.
- **20:** at `-ground 0` every line comes out as it was. No land has dry ground low enough to be taken for a wet shore, by the plans' heights. Cave walls change too.

- **21:** speaks only when nothing else has the key; pays, finds and keeps nothing. Its words fit the plans the caverns are built by; whether the thing is before them is for the pictures.
- **22:** only the sky, the wind and leaves; the fight is as it was. **23:** no prey, one draw.
- **24:** the figures are the crowd's own. The third timing of its check has no crossing in it: compare the first two. The first crossing makes two bodies in one frame.
- **25:** no prey, nothing paid. Made at once, three tuskers in one frame: look for a hitch. Far off one may walk through a tree.
- **26:** where each boat is follows from the hour, so nothing is saved. If the log says something stands in the way, only the numbers of the way have to move.
- **27:** the springs share the limit of 48 smokes, so beside a spring a few house smokes far off may be missing.

## Gone back to the author
- **`watchers-book`** (prep-13-16). Its line in `Stories.cs` is too wide: in every story, pressing the key while an earlier line of the same story is still being read would lose that line for good; today it comes back. It should drop a line only where that line was itself asked with the key (`telling.beat.verb.Length > 0` as well). The pages are new lore: they wait for the owner's yes too.
- **`sand-drift`** (lands-6-8). Read: right as written, but it does not go on after number 10, which changes the same lines of `Weather.cs`. To be cut again on 27, using the wind as it is felt there. Its look has been seen by nobody, and the thicker storm air has no switch.
- **`keys-and-card`** (prep-code). Read: right, and `Say` calling `HelpWorld` cannot go round in a circle. It does not go on after number 18, which changes the line beside it in `SaveKeeper.cs`. To be cut again on 27.

## Held for the owner
**`false-map`** (prep-9-12, `Stories.Book.cs`): read, goes on after 27. New lore, so it stays out until the owner has said yes. Whoever finds the chest without having heard the tale still gets its last line.

**Cannot stand as they are cut:** `water-stirs` (second-look-1-5, not yet sent to be read) and number 9 both add a line at the same place in `SaveCheck.cs`. Both can stay; `water-stirs` has to be cut again on top of 27.

## Two drafts in one file
Drafts for these files are cut on the ones above, or they will not go on: `FolkTour.cs` (4, 5, 7), `Mount.cs` (1, 2), `Wonders.cs` (5, 14), `Crowd.cs` (8, 18), `SaveCheck.cs` (9, 14), `SkyClouds.cs` (9, 10), `Weather.cs` (10), `WonderTour.cs` (14, 15, 16, 26), `SaveKeeper.cs` (17, 18), `Underground.cs` (19, 21), `Stories.cs` (21), `Hearths.cs` (27), `Ferry.cs` (26), `Rig.cs` (2, 18), `ActsTour.cs` (2, 18), `CavernTour.cs` (19, 21), `Acts.cs` (19), `ViewTour.cs` (20, 27).

## What each draft must bring
Its base (which numbers above it stands on), the line in a check that fails without it, the switch if it costs time, the cost, the place for its picture, and `<name>.words.md` if anybody reads or hears new words. A shader must be compiled by its author, and says so.

## To look at in the first pictures
- **3:** a door lantern in a narrow lane and one in a tight corner, at 20:00. The white patch is gone; the corner one may now be too dim.
- **2:** the mount outside a small house when the game opens in it, and beside a bench or a field.
- **5:** the Sword-Planted Cliff on foot: is "Pull at a sword" offered where one would try it? The sound is the owner's to judge.
- **8:** Cloudrest, the street near (-36, -29), the mount waiting in it. Life check: nobody through it.
- **4:** the stranger at Leviathan Coast, clear of the fish rack.

- **9:** besides its own five views, one from the seat at the edge of the cloud (8852 E, 3094 N) and one from Cloudsaddle's street. A bank's puffs reach down to the ground, some 75 m under its middle, so at dawn they may hide the view that seat is for, or grey the hunting ground under the Long Stair (8576 E, 3012 N).

- **11:** the top of the Long Stair: is the cloud really below, as the line says?
- **12, 13:** Lampwick's water and the Pool of Lights after dark: with the fen's own lights there, not too many at once.
- **14:** the edge of the pool, and that nobody's shadow is left in it.
- **15:** a few lights ahead on the road, none beside the cultivator.
- **16:** the harbours at ten in the morning: no gull through a mast or a sailing boat (boats that move are not looked at).
- **17:** the map near, far, and with a place chosen: no name under the help or the filters.
- **18:** `acts-rest-*`: robe through the seat, knees through the table, hands on the thighs.
- **19:** `under-*-dig`: the pick meets the wall.
- **20:** the views named in `ground-paint.md`, one cave wall, and rock from 15 to 60 m while walking (no shimmer).
- **21:** `under-*-read-*`: the thing named is really there.
- **22:** the stump with the beast awake. **24:** do the far figures look alive, or like dolls?
- **26:** `wonder-boats-*`: through the Sea Gate, and nobody sunk in the boat.
- **27:** Warmwater in a strong wind: the steam stays over the pool.

## Words for the owner to read
`summit.words.md` (1), `sit-anywhere.words.md` (2), `cave-sights.words.md` (32); for drafts not cleared or held: `watchers-book`, `keys-and-card`, `false-map`; and the three lines of `planted-swords` (its sheet is still to come from prep-code).

## To be heard or felt, by no picture
- **11:** the bell on the summit, three strokes.
- **1:** driven off while riding, the mount comes along and does not slide back (move check).
