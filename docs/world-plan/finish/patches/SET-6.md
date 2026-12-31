# The pack after World-e5: its patches, in order

The list for a script is `set-6.txt`; World-e5's set is in the code since 53dd46de, so it goes straight on the tip. **Afterwards run `node scripts/ship-spots.mjs`, with flour or without:** the practice posts change `src/steam/rooms/shipped.ts`. **All 20 fit there, compiled and tested on 30 December, about 06:00, on 22018a77** (prep-code): Core 37 files, game 422, editor 111, pack 422, 0 errors. Engine tests after `ship-spots`: the whole of `src/steam`, `src/engine/systems/world`, and roads, hunt, wilds, the combat page, lastLands and steamCrafts: 123 files, 3,702 cases pass, 0 fail, 1 skipped (it needs a packaged game's save). **With `after-e5-flour` in and without `after-e5-label-waits`:** 0 errors as well, and 709 cases in the 43 files that cover it pass. Not covered: the shaders (`Air.shader`), the recipes, the project's typecheck, anything in the game.

**A pair, both or neither:** `lair-tree-and-throne-2` first, then `after-e5-tree-hall`. The first lies on main, in `unity/out/handover/world-overhaul/prep/faults/` (22c60488, never the older patch without the 2). Without it nobody gets into the hollow tree, and one let out of the hall would stand inside something solid. If the two models are not made again in Blender, or the Venom Jungle is not built again, the hall stays out as well. The mend may go in without the hall.

| Patch | Wants besides |
| --- | --- |
| lair-tree-and-throne-2 | `hollowTree` and `generalsSeat` made again in Blender; the Venom Jungle and the Fallen Battlefield built again |
| after-e5-tree-hall | the one above; `cavernHollowTree` from the kit |
| after-e5-cells, after-e5-round-room, after-e5-practice-posts, after-e5-cloud-pine | see the note of each; Soul Valley and the Red Dust built again |
| after-e5-small-stories, then after-e5-stories-40-84 | see their notes |
| after-e5-heaven-storm (46739dcb, living-world; row L3411) | nothing built again; C# only, fits before or after the others. **Never compiled.** Play `-savecheck lastlands -shots -account <a FRESH copy of storm-stands> -only storm`; with `-noheavenstorm` on another copy it must FAIL. It makes a great breakthrough up to 10 s longer |
| after-e5-under-the-new-places (1b13a1d8, ex-lands-3) | a check only. **Never compiled.** `after-e5-round-room` changes `CavernTour.cs` too, in other lines: they fit in either order. Play `-savecheck under -only mirageSands:yongsha,mirageSands:waterUnderTheSand` |
| after-e5-jungle-beds | the Venom Jungle built again |
| after-e5-last-lands, after-e5-one-full-stop | the engine built again |

## The six small wordings: all in since 30 December, with the owner's yes

| Wording | How it is kept out |
| --- | --- |
| Small story 24, the belt and the line after it; story 27, the steps | **In since 30 December**, with the owner's words: `after-e5-small-stories` has no `waits = true` any more |
| The texts on Flour and on the Millrace Cake, and "A Millrace cake" at the bench | **In since 30 December**: `after-e5-flour` is in `set-6.txt`, after `after-e5-cloud-pine`. Run `node scripts/ship-spots.mjs`, or no mill grinds flour |
| "Look at the stones" in the round room | **In since 30 December**: `after-e5-label-waits`, which held it back, is off the list. Do not put it on again |

## The way in and out of the tree hall, by the numbers (30 December)

Worked out from the recipe's solid boxes and the row in `Lairs.cs`, for a body 0.78 m wide. Not seen in Blender or in the game.

| | today | with the mend |
| --- | --- | --- |
| Can one walk from outside to the black doorway | no | yes |
| Nearest solid thing to the middle of the way in (5.6 m behind the middle of the tree) | inside one | 0.87 m |
| Nearest solid thing to where one is let out (2.5 m behind it) | inside one | 3.87 m |
| Tightest place on the straight line in, to each side | inside one | 0.87 m (0.39 is needed) |

One let out looks at the open door and can walk straight out. To look at in the game: `-savecheck lairs`, both rounds of "the hall in the hollow tree", and the walk `lair-venomJungle`.

**The models are built** (structures, 30 December): the hollow tree, the general's seat and the two new fences lie in the shared notes folder's `kit-after-e5`; its README says how they go in. Tree and seat: two glbs and their two rows of `kit.json`, no sheet changes. Fences: all 63 `smallstories` files, their sheet and `sets/smallstories.json` together. The recipe is `lair-tree-and-throne-2.patch` as on main at 22c60488; the copy at its first commit left one side's roots uncut. Then the Venom Jungle and the Fallen Battlefield are built again. Not seen in the game.

## The lands this pack builds again: six, not sixteen (30 December)

| Land | Why |
| --- | --- |
| Red Dust | `after-e5-cells`: the way down to the cells |
| Soul Valley | `after-e5-round-room`: the stair under the Inward Circle; the Stone of the Last Word is seen with it (`lastWordCuts`) |
| Venom Jungle | the hollow tree one can walk into; `after-e5-jungle-beds`: two houses, the awning |
| Fallen Battlefield | the general's seat one can climb |
| Southern Wilds | **the same model `hollowTree` is the Root Sage's Tree**, 9497 E, 4647 S, facing 62. A land keeps the solid parts of the model it was built with, so without a build it would show the new tree and stop one as the old did. Whatever is done inside that tree is looked at first |
| Blackwind Marsh | `after-e5-no-lone-walk` only. `moonGateWalk1` is named nowhere else, and no thing, person or mark of the land lies within 7 m of it |

**The 84 small stories build nothing.** Their things and people are made as the player comes near, from the kit's pieces, and the pieces go into the pack with any land's build (`HouseDeal.cs`). The Cloud Pine shows in each land the next time that land is built for another reason; until then the old tree stands. Practice posts, tree hall, storm, mist, checks and words need no land.

**Time**, reckoned from World-e5 (five lands in 71 minutes, 10 to 20 each; the whole 02:55 to 05:02): six lands about 1 h 30, the join and the borders 12 minutes, starts and checks 15, the pack 31: **about 2 h 30**. With the kit copied in, patches and tests before it, three hours. Without the Marsh a quarter of an hour less. Then 25 minutes of quiet to measure.

**World-e6: tonight, 30 December** (the coordinator, morning). All six lands. The set closes at 20:00: compiled as a whole, the whole Steam test folder green; what is not ready stays out. It starts only on the coordinator's word in the evening, for the owner may be playing. The six small wordings go in only with the owner's yes before 20:00. A failing patch comes out by name after half an hour. Measured afterwards, in quiet: the cheaper mist, the night mist at the Soul Valley's river, the storm, the camera in a room (`look-cost`).

**The Root Sage's Tree gets a model of its own**, `sageTree`: the hollow tree without black doorway, green lamp and stings, for its words say "The fold is a door. Nobody made it." and the doorway would lead nowhere. Recipe: `sage-tree.patch` on main in `prep/faults` (ba31c1e3), after `lair-tree-and-throne-2`, and in `set-6.txt`; **built** by structures on 30 December, the model and its row for `kit.json` lie in the notes folder's `kit-after-e5`. `after-e5-sage-tree.patch` puts it in the plan of the Southern Wilds. **That second patch is NOT in `set-6.txt`:** it goes in only once `sageTree` lies in the kit, or the tree is missing. If it does not come by 20:00, the Wilds are built with `hollowTree`: nobody gets stuck.

**The kit is in** (30 December): everything of `kit-after-e5` lies in `art/models/steam/kit` and `trees/cloudPine.glb`; 2,777 models, three rows changed (hollowTree, generalsSeat, cavern_fallenBattlefield), none gone. A second copy is in `F:/AscendantDao-expansion/keep/kit-after-e5`. Tonight still: `sync-models.mjs` for the pine. **World-e5 was packed with the kit before this** (95cc57c1): a small mend of World-e5 alone would take the new kit with it.

**`after-e5-mine-way`: the check walks round the block in Kunlun's quarry** (30 December). In World-e5 all three visits to the Ramstone diggings failed with "no ore taken" and a fall of up to 200 m. The check's own point (-3.5, 45.2) lies inside the great block that reaches from -4 to -1 and from 43 to 46. The walker stopped against it, the check then set them down by hand inside the stone, where there is no floor, and they fell. By the plans no floor is missing, so a player should not fall there; that is read from the plans and the log, not seen. The point is now (-5.2, 45.2), and no other point of that way lies inside a block unless it was walked. **The black iron is still not proven:** play `mines-kunlun` (three visits) again in World-e6.

**`after-e5-four-checks`** (living-world, 30 December) is last in the list: three mended checks, the game itself is not touched. It compiles with the whole set as well: all 21 patches on dc7ba5d9, 30 December 07:02 (prep-code): Core 37 files, game 424, editor 111, pack 424, 0 errors. The engine tests were not run again: no test reads these files, and nothing else in the code changed since the run on 20 patches. Played today in a copy of World-e5. Two tests of mine come into the tree beside it: `LastLandsTour.HuntAgain.cs` (the same fight before and after a fall, blow by blow) and `LastLandsTour.MineRoad.cs` (what is underfoot on the way to a mine).

**`camera-post-in-room`** (main, `prep/faults`, 3aac0afd, by prep-6-8) stands after `look-cost`: in a room a post no longer pulls the view nearer than 1.3 m. It changes `FollowCamera.cs`, so the game itself. It compiles over World-e5's code with `look-cost` (0 errors, by me) and is played today in the copy of World-e5: the same list of Red Dust as with the old mend on and off. At most one house may fail, 2302 E, -853 N. **If the play is worse than before, it comes out again before 19:00.**

**`after-e5-rest-first`** (living-world, 0793e151) is last in the list, after `after-e5-four-checks`: two checks only. It compiles over World-e5's code with the camera mends (0 errors, by me). `camera-post-in-room` stays: one house of nineteen fails, as foretold (SECOND-PLAY.md).

**`burst`** (main, `prep/checks`, 75ad5e75, by prep-6-8) stands after `camera-post-in-room`: a switch of the room tour that takes pictures through each turn on the way in. A check only. It compiles over World-e5's code with the others (0 errors, by me). The set is 24 patches.

**`after-e5-stair-shots`** is last in the list, after `burst`: `-stairshots` in the room tour takes two pictures a second on each flight inside a great building and says for each flight how long the camera is too near, up and down. A check only; it compiles over World-e5's code (0 errors) and is played today at the cross tower. The set is 25 patches.

**`after-e5-mine-way` has a second line** (30 December, 08:40): the walk to the Soul Valley's mine starts at -1519 E, 2276 N, straight before the mouth. Walked in the copy of World-e5: there at once, no drop, the steepest ground 18 degrees, round nothing. A check only.

**`after-e5-drum-feet`** (living-world, 2e125b65) is last in the list: the drum is measured with the walker's own feet off. A check only; compiles over World-e5's code with the others (0 errors, by me). The set is 26 patches.

**`after-e5-new-words-lent`** (prep-code) is in the list, 27 patches. Played in the copy of World-e5 (`newwords-2`): 50 pass, all fourteen that ask about a borrowed thing and the counter among them. One fail, by the account and not the game: "Hire the furnace for a day" is only for a stranger to the town, and this account is made known there; with the stranger of `newwords` it passed. The account is given three tasks, so this shows that the words come, not that a player gets there.

**`after-e5-lent-work`** (prep-code) and **`after-e5-lent-play`** (the check that plays it, and a trader's counter) are in the list, 29 patches. Played in the copy of World-e5 from the page to the thing in the bag, with a save and a second opening, at eight of the seventeen: mining at Cinnabar Cut and the Iron Line, wood at High Loosetop and Driftrow, farming at Second Planting, fishing at Fernwater and Greeneye, where the compass leads to a bank and two minnows are caught. At Tidewatch the compass leads to the black sand, whose sea wants Fishing 50 like the ordinary spot. Work ends when they walk away, and the land's own vein or tree is bare afterwards, so there is no second source. Not reached by the check: Dun at Verdigris Cut. The others rest on the shared code and `benchOpens.test.ts`. "Fish it, by feel" at the Sunken Stream stays open.
**`after-e5-lent-play` needs `after-e5-lent-work`**: if that one comes out, this one comes out with it.

**`after-e5-upper-gallery`** (ex-lands-1) is the thirtieth. The gallery at Cinnabar Cut is asked for before the village's own mine, 1476.1 E, -1589.1 N. All 30 go on one after another without a clash (tried on an index of its own). It wants Red Dust built and the engine built. Not run yet: types and `mapMarks.test.ts`; they belong to the last compile. After the build `redDust-report.txt` must say "the mine: 1472 E, -1586 N", else the gallery moves with it. Then `lentplay` for `redDust:townCinnabarCut.gallery`, and a walk into the mine and out.

**`after-e5-lone-traders`** (prep-code) is the thirty-first. Played on 30 December in the copy of World-e5 with its own engine, one trader in each land: Innkeeper Bao sold a floor lantern (53, purse 5,000 to 4,947), Ke Fugui an iron hoe (110, purse 5,000 to 4,890). Thing and purse were the same in the save and after a second opening. The asking tours of both lands: no counter shut, no fail. It wants the engine built.

**`after-e5-shore-below`** (prep-code) is the thirty-second. Played on 30 December in the copy of World-e5 (`lent-shore`): from the Green Eye's ledge the compass shows the lake below, they walk down on foot, "Fish here" takes the key, two minnows, kept after a second opening. Fernwater's jetty and Tidewatch's pier are led to the same banks as before. It uses the compass's own words. Needs `after-e5-lent-work` and `after-e5-lent-play`; comes out alone. Not measured: whether the search makes the frame of the press long.

**`after-e5-bank-names`** (prep-code) and **`after-e5-head-look`** (the check that reads it; needs `after-e5-shore-below`) are the thirty-third and thirty-fourth. Played on 30 December (`unity/out/e5/heads`): "The Green Eye", "The bank at Fernwater" and "The lakeside bank" head the list, and with ": Spirit Worms" the page of a bait; the forge is headed as before. A stove was not opened: the check asked for a bench the Foothills do not have by that name. The press at the ledge makes no hitch: the longest frame in the two seconds after it was 17 ms.

**`after-e5-level-ground`** (ex-lands-2, asked for by the coordinator) is the thirty-fifth: at Verdigris Cut nobody stands on the rock wall any more, and three more people of the Venom Jungle with the same fault stand level. Spots and one test only; it needs the land built, no engine. All 35 go on in order. After the build: `verdigrisCut-a-day` again, once at 18 h, and `lentplay` for `venomJungle:verdigrisCut.dun`, whom the bench check could not reach.

**The owner said yes to the six small wordings** (30 December, passed on by the coordinator): `after-e5-flour` is on the list after `after-e5-cloud-pine`, and `after-e5-label-waits` is off it. The belt (story 24) and "forty steps" (story 27) come from ex-lands-1. Still 35 on the list; `ship-spots` afterwards. To play in World-e6: stories 24 and 27, Flour and the Millrace Cake at the bench, "Look at the stones" in the round room.

**Added 30 December, 17:35:** `after-e5-crowded-hall` (the freeze at the Lamp Names), then `after-e6-feet-film`, `after-e6-walk-by-turns` (**switched off**, settled about 17:40: talk, sleep, a hurried hour and a save opened again are proven for four people; the feet still slide about 0.5 m a second by the measure, and Miao's and Pan's ways go through something solid. `-turns` puts it on for a check) and `after-e6-turns-play` (checks only). 39 on the list.

**The list closed on 30 December, 18:42, with 41 patches.** The mend of the freeze was played in the World-e5 test copy: the Lamp Names at 10, 18:30 and 23 o'clock, the other 42 places of the Soul Valley at noon (no freeze, median 2.3 to 4.8 ms), the hall walked in, up and down its stairs and out (19 people at home by day, nobody at 22:30), and a save opened there.

**The last run, 30 December, 18:42 to 18:51 (prep-code): good, all 41 patches on e2b8f7a0, tree a75c21388f0644a36bab5e0f8b8bedcf916cad3b.** Compiled with 0 errors: Core 37 files, game 431, editor 111, pack 431. Types: only the two known errors about `supabase/` files that the test copy does not hold. Core.Tests: 802 passed, 0 failed (.NET 11, in that copy). Steam tests (all of `src/steam` and `src/engine/systems/world`, flour, roads, hunt, wilds, combatPage, lastLands, steamCrafts): 131 files, 3,923 passed, 1 failed, 1 skipped (it needs a save written by the packed game). `ship-map` leaves `mapShipped.ts` as committed. The one that failed is `journeys.test.ts`, "C. a sect", because it rolls its root: held at each of the six grades it failed with heavenly and passed with variant, earth, human, mixed and pseudo (one run each); read afterwards, a root that suits water alone breaks its step 10 too, whatever the grade. No patch causes it; `after-e6-journey-root` holds the whole birth, for World-e7, not run yet. The walkers' patches are in, and walking by turns is switched off. **For the build:** the patches, then `node scripts/ship-spots.mjs`, then pack the engine again; the Venom Jungle is built again after `after-e5-level-ground`.

**State of the build, 30 December, 20:15 (paused, the owner is playing):** built: Red Dust, Soul Valley, Venom Jungle, Fallen Battlefield. The Blackwind Marsh was stopped in the middle and is built anew. Left, in this order: Blackwind Marsh, Southern Wilds, Red Dust and Soul Valley once more (the ways down to the cells and to the round room were refused and have `"up": 0` now), join, borders, the checks before a pack, the pack `World-e6`. Before going on: remove `unity/out/keep/stop-queue`.
