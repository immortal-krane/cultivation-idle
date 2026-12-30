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
| 28 | `sway` | second-look-1-5 | new `Sway.shader`, `Sway.cs`, `SwayTour.cs`; `SaveCheck.cs` | cleared |
| 29 | `midges` | second-look-1-5 | `SmallLife.shader`, `SmallLife.cs`, `SmallLifeTour.cs` | cleared |
| 30 | `heat-shimmer` | second-look-1-5 | new `HeatShimmer.shader`, `HeatShimmer.cs`, `HeatTour.cs`; `SaveCheck.cs` | cleared; easily left out if it looks soft |
| 31 | `woods-kept` | prep-code | `Wilds.cs`, `TileStreamer.cs`, `MoveTour.cs` | cleared; what it saves is to be measured |
| 32 | `benches-and-plots` | living-world | `HandBenches.cs`, `Fields.cs`, `Grass.shader`, `ActsTour.cs` | cleared; its line in the grass is to be measured |
| 33 | `nine-wells` | lands-6-8 | `Stories.Book.cs`, `StoryTour.cs` | cleared; its nine lines wait for the owner |
| 34 | `dial-stone` | lands-6-8 | `Stories.Book.cs`, `Stories.cs` | cleared; stands on 33; its line waits for the owner |
| 35 | `water-stirs` | second-look-1-5 | `Water.shader`, new `StirredWater.cs`, `StirTour.cs`; `SaveCheck.cs` | cleared; cut on 27 |
| 36 | `wet-footprints` | second-look-1-5 | `Marks.cs`, `Marks.shader`, `Wonders.cs`, new `PrintsTour.cs`; `SaveCheck.cs` | cleared; cut on 27 |
| 37 | `sand-drift` | lands-6-8 | new `Drift.shader`; `Weather.cs`, `WeatherTour.cs` | cleared; cut on 27; its cost is to be measured |
| 38 | `keys-and-card` | prep-code | `Hud.cs`, `MoveTour.cs`, `Rig.cs`, `SaveKeeper.cs` | cleared as cut again on 18; its few words wait for the owner |
| 39 | `closed-in-the-middle` | prep-6-8 | new `KeepTour.cs`, `keep-check.py`, `lair-save.cjs`; `SaveCheck.cs` | cleared (check only) |
| 40 | `every-lair` | prep-6-8 | `HuntsTour.cs`, new `lairs-check.py` | cleared (check only); its saves come with 39 |
| 41 | `one-journey` | prep-6-8 | `SaveCheck.cs`, its own check | cleared (check only) |
| 42 | `two-hours` | prep-6-8 | `SaveCheck.cs`, its own check | cleared (check only) |
| 43 | `shadow-cost` | prep-6-8 | `ViewTour.cs` | cleared (check only) |
| 44 | `seats-by-ground` | prep-code | `QiSigns.cs`, `Qi.shader`, `SiteTour.cs` | cleared |
| 45 | `echoes` | prep-code | new `Echoes.cs`; `CavernTour.cs`, `RoomTour.cs` | cleared; the owner has to hear it |
| 46 | `named-days` | living-world | `Folk.Day.cs`, `Folk.cs`, `FolkTour.cs`, `Wilds.cs` | cleared; both cuts read |
| 47 | `second-visit` | living-world | `Returns.cs`, `WonderTour.cs` | cleared; stands on 26 and 46 |
| 48 | `herd-young` | living-world | `Herd.Life.cs`, `Herd.Young.cs`, `Herd.cs`, `HerdLifeTour.cs` | cleared, see below |
| 49 | `one-who-learns` | prep-code | `Crowd.cs`, `LifeTour.cs` | cleared; stands on 8 |
| 50 | `far-lantern` | prep-code | new `FarLantern.cs`; `WonderTour.cs` | cleared; stands on 47 |
| 51 | `night-sky` | living-world | new `Heavens.cs`; `Sky.shader`, `WonderTour.cs`, `src/steam/engine.ts` and its test | cleared; stands on 47. **The engine's script has to be built anew with it** |
| 52 | `trades` | living-world | new `Crowd.Trades.cs`; `Crowd.cs`, `LifeTour.cs`, `HandForge.cs`, `HandSound.cs` | cleared; stands on 46 and 49 |

How 1 to 7 were read: `REVIEW-AFTER-C2B.md`.

**Tried together** (`together.cjs`, the drafts in this order): 1 to 8 go on, compile outside Unity as game, editor and pack with 0 errors, and each comes out again alone (25 December, on `1758a1c6`). Shaders are not covered by that.

**1 to 27 together:** they go on in this order and compile outside Unity as game, editor and pack with 0 errors (25 December). Taking each out alone was tried for 1 to 8 only; from 9 on, what a draft stands on is in its row.

**1 to 40 together:** the same, in this order, 0 errors (25 December); so do the three held stories and `named-days` on top of them.

**1 to 45 together:** the same, 0 errors (25 December). With `far-lantern` and `one-who-learns` in it too: also 0 errors.

**1 to 50 together:** the same, 0 errors (25 December); the three held stories still go on after them.

**1 to 52 together:** the same, 0 errors (25 December). The change in `engine.ts` is not covered by that; its author ran its one test case.

**To measure before they are kept** (same pack, with and without the switch):
- **20** at the forest edge: `-ground 0` against none. Over 0.1 ms: leave the rock (first number) off, or send it back.
- **14** at the Pool Without a Reflection, on High: the TIME line of `-savecheck wonders -only pool`. The whole country is drawn a second time there, with the mist and the ink. Over about 2 ms: a nearer end of sight for the second eye. Everywhere else it is shut.
- **9 and 10** in Cloudpiercer looking into the banks: up to 0.3 ms.
- **12, 13, 15, 16, 18** each print or have a switch (`-nopaperlamps`, `-nopoollights`, `-noroadlights`, `-nogulls`, `-noseats`). By day and in other lands each is one short question a frame.

- **28, 30, 35** print TIME with and without in their own checks (`sway`, `heat`, `stir`), **29** in `smalllife`.
- **31** at the forest edge views: `-wildseach` against none. Look also at the longest picture while flying: the near trees are gathered anew every 8 m.
- **32** at the forest edge, with and without the pack's change: one comparison for each point of grass. No switch.
- **37** at Red Dust and in the Mirage Sands, clear and in a storm: `-nodrift` against none. It draws 1,500 soft quads and asks 32 rays a frame.
- **46:** the frame in which a named person comes in (up to 72 tries). **48:** a full ground with and without `-plainherd`.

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

**How 28 to 37 were read** (25 December; none seen in the game)
- **28:** the parts that hang get their own material back; copies are used again. No more than 40 pieces swing at once, taken as they come and not the nearest first: by the spacing of the posts that is enough. A string whose two ends hang at unlike heights also moves a little at its lower end.
- **29:** where no still water is about, the fireflies and butterflies take their places at half the pace, as the search goes turn by turn.
- **30:** the lava is drawn before the picture is kept, so it is in it; steam and water are drawn after. Off on Lighter and with the calm camera.
- **31:** the list reaches 8 m further than any tree is drawn, and is gathered anew after 8 m, so none can be missing. The places are thrown away with the list. The tiles' loop gives the same distances as before.
- **32:** the circle is taken away when the beds go. It clears the grass at every height above the spot, which nobody will see.
- **33, 34:** no find, no pay, no note at the end. Within 5 m of a well the use key drinks before it talks, once; then talk has it again. The points hold only for the lands as built today.
- **35:** only a look and a sound. Whoever wades, the terror and its fight know nothing of it.
- **36:** nine marks of the 32 that are kept for such things; one that was written over is laid again within 4 s.
- **37:** follows the wind as felt (10), and `-nodrift` now leaves all of it out. After a jump of over 20 m, or a pause in which one walked that far, the whole map of what is overhead is asked in one frame (4,096 rays): look for a hitch there.

- **38:** the line of keys now also says "get up" on a seat (18).
- **39, 40:** wake only with `-savecheck`, on saves they make themselves. Without `-lair` the hunts check does what it did. Half a fight is not kept over a restart: 39 holds the game to what it does today, it does not judge it.
- **41 to 43:** cut again on 40. 42 now fails on more than 100 MB an hour in the middle land, and says so when two stays are too near to judge by.
- **44:** the ground is looked at once, before the first mote. At a seat its check reads the ground and not what is drawn, so it passes with `-plainqi` too: the pictures `site-<seat>-signs` have to show the difference. Nobody has counted beforehand whether the Foothills' seats have the 3 kinds the check wants.
- **45:** only in caves and great halls, nine rays twice a second. The checks read the numbers and hear nothing.
- **46, 47:** trees and stones are now asked of `Wilds` itself (`Wilds.Grown`, comes with 46), however far off. The search of 46 waits until every tile round the person is in, and is tried again at the next coming in, three times in all (`9e9ffe2e`).
- **48:** the small one is not in `Herd.all`, so no blow finds it and it is worth nothing. The lines that make a beast come or run are asked first and are untouched. **What changes for a hunter:** a far weaker beast walks off at 1.2 m/s for 3.5 s, so up to 4 m further to go, once in 25 s.
- **49:** the learner loses count only at the fourth cut of the form, so never stands for more than one beat; its check counts that. The old check of the sword class is untouched.
- **50:** out of its hours it asks for the hour and no more. It asks the lists of trees along the whole line, but bare trunks and low bushes can still stand in the way: look at `wonder-far-*`. Nobody has shown beforehand that two of the three lands have a height that will do. Its light and one more figure are to be measured with `-nofarlantern`.
- **51:** looks only. What kind of night it is, is settled once at dusk. With an old engine script there are falling stars but no great moon, and the check says so. The festival goes by the real calendar. To measure: the TIME line of `-savecheck wonders -only sky`.
- **52:** the smith's step to the anvil is back, and the check now holds them to it (0.76 m, and facing it). The blow is the first sword cut: only the pictures `life-forge-0` to `-5` can say whether it looks like hammering. If not, `Beat` can be left out and the rest kept. To measure in a full town with and without `-notrades`.

## Gone back to the author
Nothing at the moment.

## Held for the owner
**`watchers-book`** (prep-13-16): mended (`412f8e85`), goes on after 37. An earlier line of the tale comes back now. Its pages are new lore.

**`sect-last-day`** (lands-6-8, `Stories.Book.cs`): read, goes on after 37. It tells the day and not the reason. New lore.

**`false-map`** (prep-9-12, `Stories.Book.cs`): read again as cut on 25 December, goes on after 40. Its last line now makes sense to whoever finds the chest first too. New lore, so it stays out until the owner has said yes.

## Two drafts in one file
Drafts for these files are cut on the ones above, or they will not go on: `FolkTour.cs` (4, 5, 7), `Mount.cs` (1, 2), `Wonders.cs` (5, 14, 36), `Crowd.cs` (8, 18), `SaveCheck.cs` (9, 14, 28, 30, 35, 36, 39), `SkyClouds.cs` (9, 10), `Weather.cs` (10, 37), `WonderTour.cs` (14, 15, 16, 26), `SaveKeeper.cs` (17, 18, 38), `Underground.cs` (19, 21), `Stories.cs` (21, 34), `Stories.Book.cs` (33, 34), `Grass.shader` (20, 32), `MoveTour.cs` (1, 31), `Hearths.cs` (27), `Ferry.cs` (26), `Rig.cs` (2, 18), `ActsTour.cs` (2, 18, 32), `CavernTour.cs` (19, 21), `Acts.cs` (19), `ViewTour.cs` (20, 27).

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

- **28:** `sway-*`: nothing jumps when a piece begins to swing, and a string stays on its posts.
- **29:** can the midges be seen at all? **30:** does the air tremble, or only look soft?
- **32:** the trough through the yard's gate posts, a hand through the puppet; no grass on the beds.
- **33, 34:** a well before them at every one of the nine; `noonTomb-stone`: the slab lies in the shadow.
- **35:** the shallow bank while the water is drawn back. **36:** all eight prints on the stone.
- **37:** wisps over the crests, none through a roofed room.

## Words for the owner to read
`summit.words.md` (1), `sit-anywhere.words.md` (2), `cave-sights.words.md` (32); `keys-and-card.words.md` (3); the wells (9) and the dial (1) in `lands-6-8.words.md`; for drafts not cleared or held: `sect-last-day` (4), `watchers-book`, `false-map`; and `planted-swords.words.md` (3).

## To be heard or felt, by no picture
- **11:** the bell on the summit, three strokes.
- **1:** driven off while riding, the mount comes along and does not slide back (move check).

## After the round
**1 to 52 are in main** (25 December, `42480e4f` to `ba256bbf`): drafts from here on are cut on today's main.

**The home, the hall first** (structures, `home-and-sound/`, as cut in `9b973a50`): read again and cleared. `home-1-engine`, `home-1b-button`, `home-2-unity` go on in that order on `9b973a50` and compile together as game, editor and pack with 0 errors. The engine's tests were run by the author (37 of 37), not by me. Nothing seen in the game.
- An error in arranging is undone and said; asking alone changes nothing. No save changes its shape: it writes the website's own `abode.placed`.
- What came with this round knows the hall: no seat is offered in it, no cave drip or sea, no cave echo, no birds, boats or lanterns while one is down there.
- The engine's script has to be built anew (`sync-shared.mjs --fresh`), the hall built in the kit, and then "Make the cave abode", or "Go home" only says that the hall could not be opened.
- **For the picture (`hall.jpg`):** the pale patches on the floor and the stains on the walls repeat in plain sight. The owner sees the picture before the hall goes into a pack.
