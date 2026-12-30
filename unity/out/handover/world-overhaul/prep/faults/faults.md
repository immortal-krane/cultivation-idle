# Faults that belong to no single land: twenty-eight drafts

Drafted 2026-12-21 and 22 against the working files. Others apply them: see the git log and `git status` for which are in. No change to the save's shape.

Sections 1 to 6 are the first six drafts. Sections 7 to 9 are the three the owner said yes to on 2026-12-21. Section 10 is the shared names, which the owner said yes to on 2026-12-22. Sections 11 to 13 are the small faults left in lands 1 to 5. Sections 14 to 21 are the top fixes of `SECOND-LOOK-1-5.md`.

**Checked, 1 to 6:** each patch passes `git apply --check` alone, and all six together. All six together compile with Unity's own compiler (6000.6.7f1, Game and Editor, outputs outside the project): 0 errors, and the same warnings as without them.
**Checked, 7 to 9:** each applies alone, and all nine apply together in two different orders. All nine together compile with Unity's own compiler (outputs outside the project): 0 errors, no new warnings.
**Checked, 10:** see its section.
**Checked, 11 to 13:** each applies over the working files of 2026-12-22. 11 and 12 together compile with Unity's own compiler (outputs outside the project): 0 errors, no new warnings. 13 is still a valid plan file. No dry run and no land build.
**Already in the working files (2026-12-22):** `walks-by-goods` and `arch-trees`, put in by `lands-6-8`. They no longer apply, which is right.
**Checked, 14 to 21:** the six new patches and `emberhook-pine` apply together, in two opposite orders. The Python was run through a small stand-in for Blender (no Blender was allowed), which counts the shapes and draws rough pictures. **No shader compiled, no Blender, no Unity.**
**Compiled, 2026-12-22 12:47:** the seven drafts with C# still to go in (`shop-keepers`, `cave-door`, `stray-crags`, `cave-rock`, `ember-look`, `poor-windows`, `island-breathes`), with Unity's own compiler, on copies outside the project, over the working files of that minute. The first three together, all seven together in two opposite orders, and `cave-rock`, `ember-look` and `island-breathes` each alone: 0 errors, no new warnings. The new shaders (`Cave.shader`, `Fire.shader`) are not covered: only Unity can compile them.
**Memory for such a C# compile, measured:** 0.54 GB at most for one compiler, about 10 to 20 seconds for Core, Game and Editor together. 3.5 GB free is ample; the 5 GB margin is for Blender.
**In the project, built and run in the game (2026-12-22, `67836a68`): 1 to 4 and 6 to 10.** They no longer apply, which is right. All passed but one point of 3: a burst without qi was not tried by its check, which was mended in `3c3a390d` and passed on the lands 9 to 12 pack.
**In the project (2026-12-22, `3c3a390d`): `shop-keepers` and `stray-crags`**, put in by `lands-6-8`. They no longer apply, which is right. Reported from its build of Frostpeak, Kunlun and Mirage with `shop-keepers`: no kept place moved, 0 people walk into something, 0 without a way home. The other lands need their own rebuild for it. `stray-crags` is seen in the lands 9 to 12 pack: the rock over the side hall is gone. `shop-keepers`: the folk check passes there, but no picture shows it.
**Not checked:** 5, 13 to 22, 25 to 30, 40 to 43 and 45: nothing of them has been run or seen in the game (compiling is another matter: see above).
**`walks-by-goods` and `arch-trees`, reported by `lands-6-8` after its first build of lands 6 to 8 (2026-12-22):** `walks-by-goods` works: nobody walks into a thing. Walks with no way round went from 4 to 2 in Frostpeak, 2 to 4 in Kunlun and 0 to 2 in Mirage; a second build may change that. `arch-trees` is not enough alone: pines still stood before two gates. `lands-6-8` has added its own clearing (`ShowFaces`), not yet seen in the game.
**3, a burst without qi:** proven. PASS on the lands 9 to 12 pack (2026-12-22), after the check was mended in `3c3a390d`.

| Patch | Fault | Needs |
| --- | --- | --- |
| `land-on-piers.patch` | A flyer cannot land on a pier | pack |
| `set-down-dry.patch` | A journey can end on the sea bed | pack |
| `burst-qi.patch` | A burst with no qi swings for nothing | pack |
| `cart-in-way.patch` | A roadside cart can block a way | rebuild of any land, then pack |
| `island-breathes.patch` | The turtle island does not move | Isles rebuild, then pack |
| `sect-road-lanterns.patch` | No light on the road to the sect | Azure rebuild, then pack |
| `safe-perch.patch` | Beasts can be shot from where they cannot come | pack |
| `blow-warning.patch` | A beast's blow is hard to see coming | pack (new shader and script) |
| `finds-on-foot.patch` | Places found over a border do not count | engine bundle (`node unity/tools/sync-shared.mjs --fresh`), then pack |
| `namesakes.patch` | Finding a place marks its namesake in another land | pack |
| `walks-by-goods.patch` | People brush goods and lanterns, or start by walking into a house's stone foot | rebuild of each land, then pack |
| `arch-trees.patch` | A bench's tree hides an arch over the road | rebuild of the land, then pack |
| `emberhook-pine.patch` | A green pine in Emberhook | Ember rebuild, then pack |
| `shop-keepers.patch` | Two people keep each open shop, one of them in front of it | rebuild of each land, then pack |
| `shop-counter.patch` | Goods on the counter hide the keeper behind it | shared kit build and the house sets, then pack |
| `cave-rock.patch` | Caves are bare inside | shared kit build and `--set caves`, a land rebuild or `RoomsAgain`, then pack (new shader) |
| `ember-look.patch` | Flat fire; the Colossus, the First Furnace, the glass; gates one walks round | `--set ember` build, Ember rebuild, then pack (new shader) |
| `ember-plan.patch` | The pill sect on bare ash; one gate on every road | with `ember-look`, never without it |
| `poor-windows.patch` | Slagfoot, and every poor house, dark at night | any land rebuild, then pack |
| `cave-door.patch` | A cave's way in looks like a dead end | kit build, land rebuild, pack |
| `pier-lantern.patch` | Pier lanterns float under their arms | `--set mire` build, Blackwind rebuild, pack |
| `stray-crags.patch` | Crags from one land stand in the next, one over a hall in the sect | Pack only |
| `coast-backbone.patch` | The leviathan's back hangs in pieces | `--set coast` build, then pack |
| `seat-view.patch` | A seat cannot ask for a longer clear view | goes in before `coast-plan`; that land's rebuild, pack |
| `coast-plan.patch` | Stoneshelf's road, the green Coast, the seat facing trees | Coast rebuild, pack |
| `plum-blossom.patch` | Plum blossom is big cut flakes | tree build, model sync, rebuild of each land with plums, pack |
| `jungle-gate.patch` | The jungle's border has red town gates | `--set wildwood` build |
| `jungle-gate-plan.patch` | The same: puts the new gate on the four border roads | after `jungle-gate`, never without it; Venom rebuild, pack |
| `mine-ore.patch` | Every mine has the same ore; red ore on red rock | pack only |
| `ore-in-the-rock.patch` | The ore lumps look stuck on the wall | third draft, cleared by cleanup-1-4; pack only |
| `cavern-time.patch` | The caves check does not see a hold-up as a cavern comes in | cleared by cleanup-1-4; alone or with `ore-in-the-rock`; pack only |
| `blade-line.patch` | The ink beside a thin drawn sword is in dashes | **tried and not good, do not use** |
| `blade-bare.patch` | The same: no ink line while the blade is that thin | cleared by cleanup-1-4, for C1; pack only |
| `cave-lines.patch` | Fine lines over the cave walls | pack (shader) |
| `story-spots.patch` | Mo Gang in a wall; "the water is down" said in the water; the beast at "no beast" | pack |
| `story-spots-check.patch` | The story check wades to the Drowned Gate | after `stories-check-reach`, pack |
| `story-seats.patch` | Two story seats face away from what they name | after `seat-view`; Soul Valley and Venom rebuild, then pack |
| `ring-the-bell.patch` | The Bell of Frostpeak can be struck by the player (owner, 2026-12-22) | pack only |
| `mill-in-canal.patch` | The silent mill's wheel stands over dry grass (owner: "the wheel should be in the water") | `--set mills`, Willowmere rebuild, pack. **Not the last round** |
| `insides-great.patch` | Great buildings: several doors, rooms, hallways, upper floors (owner: insides for every building) | After `insides-door` and `restaurant-door`. Compile, pack; then `--set` and a land rebuild for each building drawn. **Not the last round.** Not compiled |

## 1. Landing on a pier: `land-on-piers.patch`
- **Player sees:** coming down over a pier or a low beach, they stop about 1.4 m over the water and never land.
- **Cause (shown by the numbers in the code, not seen):** `Walker.Fly` stops anybody lower than 1.4 m over water. The piers' and Pearl Quay's planks stand about 1.2 to 1.4 m over it.
- **Change:** they may come lower where something dry lies right under them. Open water still refuses, lava always does.
- **Risk:** small. A moored boat can now be landed on too.
- **Check:** fly to Pearl Quay (9205 E, -2136 N), press land over the planks, then over open sea beside it.

## 2. Set down on the sea bed: `set-down-dry.patch`
- **Player sees:** possibly, after a boat, an array or an old save, standing on the bottom of the sea.
- **Cause (likely; never seen):** `Rig` checks for water only when it searches *round* a place, not at the place it was given. Places on posts are written with the height of the ground under them, which is the sea bed. The last-resort landing takes whatever is seen from above, a roof or the bed.
- **Change:** a given spot under more water than one can wade (1.15 m), or by lava, is refused, and the search round it finds dry ground. The last resort searches round the start first; only if that fails does it do as before.
- **Risk:** small to medium, since every journey and every loaded save goes through here. Saves made while wading still open where they were. A cave under a lake is allowed because its roof lies between; try that one.
- **Check:** `SaveCheck`; one boat each way; the array to a place on posts; a save made inside a cave under water, if there is one.

## 3. Burst with too little qi: `burst-qi.patch`
- **Player sees:** a full heavy swing and its wait, then "A burst needs X qi."
- **Cause (proven in the code):** `Hunts.Hand` never reads the `burst.can` the engine already sends.
- **Change:** no swing; "Not enough qi for a burst" shows at once. The engine still judges every burst thrown.
- **Risk:** small. The answer can be a quarter of a second old, so a press just as the qi arrives may be refused once.
- **Check:** burst until the qi is gone, press again, wait for qi, press again.
- **Same gap, left alone:** arts have a `can` too, and it is not read before the cast.

## 4. Cart in a way: `cart-in-way.patch`
- **Player sees:** a village cart standing in the way to an ore spot (once, Thousand Isles, "the way to Spirit Jade").
- **Cause (likely, not proven; that build is gone):** `ClearWays` spares anything within 3.5 m of *either* end of a way. The near end is always the road, where carts stand.
- **Change:** only the far end, the place itself, is spared.
- **Risk:** small. A few more roadside things may go. It uses no dice, so no kept place moves; people's walks may bend differently near a thing that went.
- **Check:** the build report's "things taken out of the ways" line, before and after, then the place check. If the line does not change in a land, the patch did nothing there. An earlier rule tried for this also took nothing out.

## 5. The turtle island breathes: `island-breathes.patch`
- **Player sees:** rings and a breathing sound, but the island is still.
- **Cause (proven):** it is placed as a fixed building, and the `Breathing.cs` that `Wonders.cs` mentions was never written.
- **Change:** the new `Breathing.cs` lifts and sinks it 0.4 m each way every 14 s, in time with the rings. Whoever stands on it is carried, and so is a waiting mount. Unity makes the file's `.meta` on import; commit it too.
- **People and props:** I found none planned on the island. Anything placed there later would not move with it unless made part of it.
- **Risk:** medium. How it feels underfoot is not proven. A save made on it can open up to 0.8 m out, which the set-down allows for. Its shape reaches 4 m under water, so no gap should open at the edge.
- **Check:** watch two breaths from the seat across from it. Then fly on and stand, walk, jump down and save for a full breath each. Look for jitter, sinking feet or a hovering mount.

## 6. Lanterns to the sect: `sect-road-lanterns.patch`
- **Player sees:** a dark road at night. Only the bridges' ends are lit.
- **Cause (proven):** country roads get lanterns at bridges only, and the wayside rule skips the sect's road.
- **Change:** a red post lantern about every 32 m, on alternate sides, from Cloudrest's north gate along the frost road to the fork (about 430 m), then up the sect road (478 m). At most 28.
- **Kept places:** the lanterns are put last, with no dice, and only where there is room, so no kept place, tree or seat moves. A walker's path may bend round a post.
- **Frame budget:** only the nearest 28 lanterns (8 on Lighter) are ever real lights, so there are no extra lights, only up to 28 small posts. Not measured.
- **Check:** the report line "lanterns along the road from the north gate to the sect"; walk it at night; measure the `sect-gate` view (4.6 to 4.8 ms before).

## 7. Safe perches: `safe-perch.patch`
- **Player sees now:** from a rock, bridge or stair a few metres off they can cast at a beast for ever, and it only stares.
- **Change:** a beast that has no way to them and comes no nearer for 3 seconds goes home and is whole again, as when it is outrun. The screen says "... cannot get to you, and goes home whole".
- **It does not give up on:** somebody who circles it, steps round it or stands where it can walk to. Each of those starts the count again. The count also stops while it strikes, is stunned, or a page is open.
- **Farming:** it lets them be until they move to where it can come, or leave. A wound given from the perch heals at once. A single blow strong enough to kill still kills.
- **Packs:** each beast judges for itself. **Terrors:** the same rule. The engine then treats it as a fight left, so half vitality is asked again.
- **Also changes:** beasts can now go round a wall or a cart by one side. Before, they stood in front of it. Without this, a cart would have counted as a perch.
- **Risk:** medium. Beasts find their way by simple steps, so behind a long or hooked wall one may give up on somebody it could in truth reach. The player loses that fight's progress, nothing else. Once it has given up they may also fly off.
- **Check:** `python unity/out/handover/hunts/hunts-check.py -den -perch -shots` (a new part of the hunts check). By hand: cast from a boulder at a wolf, count to three, cast again, climb down. Then the same with a terror.

## 8. A warning before a blow: `blow-warning.patch`
- **Change:** as a beast draws back, a faint ring lies on the ground as far as the blow will land. A line travels out from the beast and meets the ring when the blow falls. A short growl starts with it, lower for heavier beasts. Robbers and other people make the sound of a drawn-back sleeve instead.
- **Same fight:** the wind-up (0.55 s), reach and damage are untouched. The ring reads the beast's own clock and the same reach the blow is judged by: outside the ring means it misses.
- **Reading it:** a pale line between two dark ones, so it is told by shape and not by colour. It lies along slopes, planks and shallow water, and never sinks fully into the dark.
- **Sound:** made by code. Nothing was fetched. Nobody has heard it.
- **New files:** `BlowRings.cs` and `Resources/BlowRing.shader`. Unity makes their `.meta` files on import; commit those too. **The shader has not been compiled:** only Unity can do that, so read the console after import.
- **Risk:** small for the fight, medium for the look. How faint it should be can only be judged by eye. Not measured; it is one small draw for each beast that is drawing back.
- **Check:** `python unity/out/handover/hunts/hunts-check.py -den -shots` now also watches every blow: ring shown, never filling backwards, the right reach, the right length, and blow and ring agreeing. By eye: a wolf at noon on grass, at midnight, on snow in Frostpeak and on a steep slope; stand just outside the ring once.

## 9. Finds on foot in another land: `finds-on-foot.patch`
- **Change:** landmarks, and hidden places a map has marked, count when walked to, whatever land the save says they are in. They give what they always give, once a life. The save's land, hunts, travel, people and secrets stay as they were.
- **Two limits I kept:** their realm must open the land (the text says so already), and nothing counts while the save has them on the road. **Secrets still ask for the journey**, because they pay stones and items.
- **How:** only `src/steam/folk.ts`, which the website never loads. It asks the website's own rule, with the land set for that one call and put back at once. No shared engine file changes and the save gets no new key.
- **Website:** reads such a save as it is. A new test puts one through the website's loader.
- **Risk:** small. A strong cultivator can collect landmarks along a walk without paying for the road.
- **Check:** `npm test -- src/steam/folk.test.ts`. In the game, the folk check now walks over a border to a landmark. By hand: at a high enough realm, walk from the Foothills into the next land, step up to a landmark, then open the map: it still shows the Foothills.
- **Tested:** `folk.test.ts` on a copy, 18 of 18, twelve times running. **Use the patch as it is from 2026-12-22**: the first one had a case that compared two cultivators with different born talents and so failed most of the time. The game code in it is the same.

## 10. One name, two lands: `namesakes.patch`
The owner said "Fix them" on 2026-12-22.
- **Player sees:** finding one pavilion also marked its namesake in another land, opened it for travel, and kept its "found" message from ever showing.
- **Cause:** the save kept a place by its id alone (`SaveKeeper.Known`).
- **Which:** seven in today's sixteen lands, checked again: `pavilionEast` (Cloudpiercer, Isles), `seaPavilion` (Fens, Venom), `cliffPavilion` (Kunlun, Leviathan), `southPavilion` (Leviathan, Southern Wilds), `ridgePagoda` (Leviathan, Mirage), `gorgePavilion` (Soul Valley, Southern Wilds), `northPavilion` (Southern Wilds, Isles).
- **Eleven more are coming.** The plans in `prep/plans/` give the roadside halts the same names: `haltAzure`, `haltCloud`, `haltDust`, `haltEmber`, `haltFrost`, `haltJungle`, `haltKunlun`, `haltMarsh`, `haltMirage`, `haltSea`, `haltSouth`, in two to four lands each. So nothing is a written list of seven: every new find outside the Foothills is saved with its land (`kunlun:cliffPavilion`, the way arrivals already are). **It should be in the game no later than lands 6 to 8.**
- **An old save**, settled once as it opens: a name one land has goes to that land. A shared name goes to each of its lands the save shows they have been in (the journeys made, where the save says they are or stand, or a find only that land has), or to all of them when it shows none.
- **One edge:** journeyed to one land, found the other's on foot, and found nothing else there: the find goes to the land of the journey, and the other must be found again.
- **Readers covered:** the found message, map marks, travel and the "heard of" marks all ask `SaveKeeper.Found`, and so go through `Known`. The builder's check for doubled ids asks `Known` too, so it stops complaining of the seven and still stops on a true double. Stories, wonders and secrets keep their finds in the website's own lists by ids of their own: not touched.
- **Website:** no change, no new key, same save version. It passes the list through and reads no name in it.
- **An older copy of the Steam game** would show the newly named places as not found until it is updated, and keeps their names when it saves.
- **Tested, on copies:** compiles with 0 errors and no new warnings, together with `finds-on-foot.patch`; the two apply in either order. The core checks pass, 359 (348 before): been to one land, both, neither, walked in, saved and opened again. A new case in `roundtrip.test.ts` takes such a save to the website, plays, saves and brings it back to Steam: 9 pass (one skipped, as before, since it reads what a packaged game left).
- **Not run:** the packaged game.
- **Check after the pack:** `python unity/out/handover/map/map-check.py -twins` (its own made-up save): opens an old list, finds Soul Valley's `gorgePavilion` on foot, and opens it all again. Then plain `map-check.py`.
- **Core checks on this PC:** `unity/Core.Tests` asks for .NET 9, which is not installed here. I ran a copy set to `net11.0`.

## 11. People and the things beside them: `walks-by-goods.patch`
Three causes were behind the open lines. The first is already mended in the working files.
1. **At their own barrels (Red Dust's porter, Ember's porter; mended, no patch).** They stood 0.95 m from a pile that reaches 0.75 m out, so the way home did not count the pile as in the way. `Working()` in the working files now stands them 1.04 m off. **Proven:** Red Dust's walk check after its rebuild today says 0 (it was 1). Ember still has the old build. In the old builds of lands 6 to 16, 29 more people brush the barrels on their very first step; the city rule or the villages' own (already committed) covers them, not yet rebuilt.
2. **Ember's merchant (13) and washerwoman (200).** Their planned way was clear. Then `SetRight` (`FoothillsFeet.cs`) repairs walks on the finished ground, and it only sees things with a collider. Barrels have none, and a lantern's is thinner than the check's. **Proven from the built walks:** both legs that brush run between points of the repair's own 0.3 m grid. Soul Valley's merchant (2) is the same.
3. **Ember's person 403.** A house stands on a stone foot 0.35 m wider than its walls all round, but ways are planned by the walls. The first step home can land on that stone, and the repair never moves the first step. **Proven from the built walk and the model:** the step at 5958 E, -553 N lies on the edge of the stone foot. Leviathan's person 129 and Mirage's person 213 (the merchant of Ninewells) show the same mark in their walks.
- **Change:** a repair keeps a body's width from goods and posts, and passes them only where there is no other way. A first step that touches something is moved off it, where the person themselves stands clear. No dice, nobody is moved from their place, no check is touched.
- **Risk:** small. Only walks that were being repaired change. A land's build takes some seconds longer where a walk has no way round.
- **Not covered:** Willowmere's person 583, whose way crosses the corner of a stone foot a few steps later (new since today's rebuild), and Cloudrest's 485. Planning every way by the stone foot would mend the first, but would move many people's ways, so it is not drafted.
- **Needs:** each land's next rebuild. Not worth a rebuild of lands 1 to 4 alone: their walk checks say 0.
- **Check:** in `emberWastes-way-check.txt`, 0 touching (was 3); in `emberWastes-village-check.txt`, Cinderforge 0 walk into something (was 1). In the report's line "walks set right", "with no way round" must not go up (Ember: compare with its report of 2026-12-21).

## 12. Trees that hide an arch: `arch-trees.patch`
- **Player sees:** coming up the rainy road from the south, a red maple covers one leg of the arch.
- **Cause (proven):** it is the shade tree of a roadside bench. The bench is at 7583 E, -367 N, the tree at 7585 E, -368 N, 27 m short of the arch. The wayside rule keeps no distance from arches.
- **Change:** within 40 m of an arch over a road, a bench's tree is a low bare one (3.2 m). Same place, same dice, so nothing else should move in a dry land.
- **Risk:** small. In a green land the bench near an arch loses its leafy tree.
- **Needs:** Ember's rebuild. It helps every later land with "wayside" and arches.
- **Check:** view `w-gate-rainy` (stand 7581 -386, facing 11).

## 13. The pine in Emberhook: `emberhook-pine.patch`
- **Player sees:** one green pine by the street. The two in the notes are the same tree: `w-hook-street` and `w-hook-street2` show it from two sides.
- **Cause (proven):** a hunters' village gets one great old tree, a Huangshan pine, at 6124 E, -1708 N. Ember's plan swaps the other pines away but not that kind.
- **Change:** one more pair in the plan's "swap": it becomes a red maple in the same place. The wild woods keep their few (two stand 90 m or more from the village's middle).
- **Risk:** very small. **Needs:** Ember's rebuild.

## Order of applying, 14 to 22
1. `shop-counter`, `cave-rock` and `cave-door`, then one shared kit build, the eleven house sets and `--set caves`. Neither asks for a new colour name, so the shared sheet should print "SHEET kept as it was". **If it does not, stop:** lands not rebuilt would wear wrong colours.
2. `ember-look`, then `ember-plan`, then `emberhook-pine`, then `--set ember`. The Ember sheet is laid out afresh, so Ember must be rebuilt after it. **Fallen Battlefield borrows Ember's pieces too:** build it after this, or again if it was built before.
3. `shop-keepers` and `poor-windows`: any time before a land's build.
4. Ember's build, the other lands as they come, then a pack.

Look at the Blender pictures before any land build: the Colossus's face and hands, the furnace, the crater.

## 14. The dead tree: no patch needed in Unity
- **Found, and confirmed by `lands-6-8`, who mended it:** it now has 2 parts (859 triangles) where it had 30, so the loose scraps are gone. Counted; nobody has seen it in Unity yet.
- **It should stay mended:** there is now a Steam-only master, `art/models/steam/trees/deadTree.glb`, which `sync-models.mjs` takes first (read, not run). It is not committed yet; it goes in with lands 6 to 8.
- **The web game** very likely has the same scraps, since `art/models/trees/deadTree.glb` still has all 30 parts. A separate web change; nobody has it.
- **Far-off trees** are pictures made at a land's build, so those change at each land's next rebuild.

## 15. Shopkeepers: `shop-keepers.patch` and `shop-counter.patch`
- **Player sees:** the keeper stands in the street, in front of their own counter.
- **Cause (read, and seen in `w-ford-counter.png`):** there are two. Every open shop already has a keeper behind its counter (`Household.cs`), hidden by barrels standing on it. The one in front is a second person from the older code. Moving that one back, as the sheet asks, would put two people behind a wall of goods.
- **Change:** at an open shop the person in front becomes a customer: same spot, same way home, facing the counter, there for part of the day. The counter is kept clear of goods for 0.6 m each side of the keeper. A closed shop keeps its keeper in front, for nothing can stand inside it.
- **Proven:** 8 shop kinds with 3 seeds each, at two distances: no shape added, and only goods on that stretch of counter gone. The people patch draws the same number of dice, so nobody else should move (read).
- **The lands' own houses:** the same check on all 22 of their shops (`hm...ShopLow`, `hm...ShopTall`, 3 seeds each) gives the same result. They use the same counter and the same room.
- **Room behind the counter:** every shop one can go into has it, since they all use one plan: about 0.95 m between the counter and the first rack, with the keeper's spot in the middle of it (read).
- **Coming and going:** the keeper inside is not touched. The customer keeps the way out and home that the person in front had (read). No dry run has been made, so whether anybody or any place moves is **not shown yet**.
- **Unproven:** how it looks, and that the keeper can be spoken to across the counter as before.
- **Watch out:** `Bench.World.cs` finds its counter pictures by looking for a keeper. In a place with no stall it may now find none.

## 16. Fire: in `ember-look.patch`
- **Change:** a new `hotworks.py` with real tongues of flame over a heap of coals, and a new shader (`Fire.shader`) that makes flames lick and coals breathe. Used in the gate beacons, the palace bowls and slots, the smelters, the vents, the Widow's hole and the First Furnace.
- **Far off** it is still a plain colour that glows after dark.
- **Unproven:** the shader has never been compiled, and its brightness is a guess (`_Bright` in `FoothillsFire.cs`). No smoke was added to the smelters.

## 17. The Ash Colossus, the First Furnace, the glass: in `ember-look.patch`
- **Colossus:** a face with closed eyes, brows, nose, lips and long ears; hair; a crossed robe with a sash and folds; hands with fingers; cracks with the glow down between broken lips; layered rock with pale ash where it faces up. What one bumps into is unchanged.
- **First Furnace:** soot and heat-blue on the belly, raised bands, a key pattern, a beast's face between each pair of windows, bars with fire behind, burning logs, and a broken court with eight standing stones round it. The court reaches 13.3 m, 1.3 m past the plan's size on the east and west sides. I left the plan's size alone, since a new size could move the place.
- **Glass:** the blades shine and have pale edges. The big Glass Crater is now a crater: a wall 2.3 m high all round but at the way in, with a hollow inside. It is walked on as it lies. The Glass Field keeps its level floor and both marks exactly, because `Wonders.cs` lights its fire over them.
- **Triangles, near model, before and after:** Colossus 1,542 to 6,738; First Furnace 1,875 to 10,145; Glass Crater 2,266 to 10,232; Glass Field 1,934 to 6,794.
- **Not drafted:** the Colossus's viewing spot, which still cuts off his head from close by.
- **Unproven:** how the shine looks, and walking in and out of the crater.

## 18. Caves: `cave-rock.patch`
- **Cause (proven in the code):** `build.py` gives real surfaces only to materials on its list, and cave rock is not on it. Walls and floor stay one flat colour from the sheet, and each triangle is shaded on its own.
- **Change:** inside caverns only, walls and floor get a new shader (`Cave.shader`): broken blocks, packed earth with pebbles, wet streaks that shine by lamplight, moss where a wall leans back. Kilnrow's red mine is dry. Walls are shaded smoothly. The den's bones get knuckles, and its skulls a muzzle, sockets and curved horns.
- **Unchanged:** the shape of every cave, so nothing in it moves and one bumps into the same rock.
- **Unproven:** the shader has never been compiled. The rock is worked out for every point on screen, so check the frame rate in the mine.

## 19. The Hundred Pills' court, and the gates: `ember-plan.patch` with `ember-look.patch`
- **Court:** black paving in pale bands before the hall, a round in the middle, a low wall to the south with two bowls of fire, a tongue of paving to the hall's steps, and a paved way to the furnace. Set at 6333 E, -1637 N and 6309 E, -1630 N, worked out from where Ember's last build put the three buildings (all at 27 m). **If a rebuild moves the hall, move these too.** They are last in the list, so no earlier place moves for them.
- **Gates:** every gate gets a broken wall and black needles on each side, 16 m out from the middle. Two of the eight become a ruined one, with a tower half down and one beam across: at the edge of the ash, and under the Kunlun cliffs. One can still walk round, further out.
- **Unproven:** whether the wings sit well on sloping ground, whether a tree or house stands in them, and whether the footpath to the hall still runs clear over the court. Read the way check after the dry run.
- **Not drafted:** variety in the halts, the smelters and the grey house sides.

## 20. Slagfoot's windows: `poor-windows.patch`
- **Cause (proven in the code):** only paper windows are lit after dark. A poor house has a barred window with nothing but dark behind it, and Slagfoot is nearly all poor houses.
- **Change:** a small warm light behind the bars, about six tenths as strong as a paper window.
- **Reach:** the shared sheet is used by every land, so poor houses everywhere light up after the next land build and pack. That is wanted, but look at Red Dust and a village in Azure too.
- **Unproven:** the strength of the light.

## 21. Willowmere's quays: `quay-stone.patch`; the brown bar: no patch
**Willowmere's landing, and the green slab at the canal's mouth.** One cause, shown in numbers against the foretold ground (2026-12-22); not looked at in the editor.
- **Cause:** `QuayTile` in `LandWater.cs` takes the ground's height behind the quay every 2 m, evens it out twelve times, and lays the stone 8 cm over that line. The ground under the stone is never pressed down to match.
- **The landing:** the ground stands up to 20 cm over the stone there, on both sides of the canal.
- **The slab** (by 1660 W, -1207 N): `DigCanal` makes the bank up to 7.0 m, right to the corner. The quay's line, though, takes in the canal's bed (3.1 m) where the canal opens into the ring. So the stone sinks towards the mouth and the bank stands up to 1.6 m over it. The last 12 m have no stone at all. The west mouth, by 2028 W, is built the same way.
- **All of Willowmere's quays:** 3,394 of 28,600 points tried have ground over the stone, 1,414 of them by more than 15 cm.
- **Also seen in the numbers:** the ring's quay leaves gaps 2 to 8 m long, because the test for "another water comes in here" catches the canal's own edge. Not yet seen in a picture.
- **Check in the editor:** hide the terrain at both places. The green should go, with whole paving under it at the landing and stone running down into the water at the mouth.
- **Fix, drafted 2026-12-23: `quay-stone.patch`** (`LandWater.cs`, and one line in `FoothillsBuilder.cs`).
  - The ground is pressed down under the stone, but only in the ground the tiles are made with. The builder's own ground stays as it was, so what is placed by it stays put.
  - The stone lies between the ground at its back and the highest ground under it (it was the back only). Each run is evened out by itself, so a canal's bed no longer pulls it down at a mouth.
  - "Another water comes in here" is asked from 2.2 m out, which closes the false gaps. The back face goes 1 m down, was 0.6.
  - Not pressed: under a road (it crosses to its bridge on its own ground) and within 1 m of a house, wall or fence (the town's houses end at their floor, so a gap would open under them).
- **Checked with the real builder in a private copy** (`batch/x-quay`, today's files with and without the patch): it compiles. Kept places, houses, roads, bridges, water and the builder's ground are the same, byte for byte; so is the report, but for seconds.
  | | before | after |
  |---|---|---|
  | points of stone with ground over them | 6,338 of 54,840 | 782 of 56,840 |
  | of these by more than 15 cm | 2,451 | 110 |
  | the most | 1.91 m | 0.37 m |
  | most the stone stands over the ground behind it | 0.57 m | 0.74 m |
  Of the 110 left, 89 are where a road crosses the quay, 21 beside the water mill (by 2052 W, -1086 N).
- **Other lands: unchanged.** Only Willowmere's plan has canals; without them the new code gives the old ground back at once.
- **Needs:** a Willowmere rebuild (B2). No kit build. Comes out alone; goes on before or after `rock-specks`.
- **Unproven:** not built or seen. The dry run leaves out the town's props: by numbers, a thing set on the old ground by the landing now hangs over the stone by 4 cm or less at 95 spots in 100, and 14 cm at the worst. Along all the quays 2 in 100 spots are over 10 cm. Unity's report will have one new line, "quays: the ground pressed down...". Look at `land-willow`, `land-willow-air`, both canal mouths, and walk each bridge's two ends.

**The brown bar on the river to Frostpeak.** Cause not found; no patch. Measured 2026-12-23 on the built meshes at 1024 N, 3222 to 3251 E:
- **It is not the strip under the border** (the cause guessed here before). Its top lies on the river's bed, up to 1.6 m under the water. It meets the water only at the two shores.
- **It is not a gap or step between the two lands' water.** Both sheets reach the border with no holes and match to 1 cm, here and on all 18 borders that share water. (The dry runs show a 14 cm step here. The built land does not have it.)
- By the picture the bar lies at about the water's own height. No water, seam, far-ground, tree or small-thing mesh of the two tiles stands there.
- **The dotted line across the grass at borders** is another fault, and there the strip is still the likely cause: on land its top is level with the ground. To try: its top 3 cm lower on land. Switch off "Seam" first and see if the line goes. The lands on both sides need a rebuild.
- **Next, in the editor:** load both tiles, stand at `x-dust-frost`, and switch off one thing at a time: Seam, Water of each land, the coarse ground, then the sky's mirror in the water (`_WaterMirror`).

## 22. A cave's way in looks like a dead end: `cave-door.patch`
- **Player sees:** at the back of the Wolf's Den, a flat near-black wall with grass along its foot.
- **Cause (read, and it matches the picture):** the back of the cave is one flat sheet the same colour as the walls round it. The grass is kept off only as far back as the building's foot, 3.9 m, but the cave floor runs back 6.1 m. The ground under it lies 12 cm down, so blades come through.
- **Fix:** the back is now a rough arch of paler rock, a little over a man's height, with a stone at either side and real black past it. The mine's passage also ends in black. No grass grows through a cave's floor.
- **Which:** the Wolf's Den, the Spring Cave, the Hermit's Cave and every mine mouth, Kilnrow's too. The Mirage tomb is built in other code and was not looked at. `cave-rock.patch` does not cover this: it is about the caverns below.
- **Needs:** a shared kit build, then a rebuild of each land with a cave, then a pack. No new colour name, so today's sheet should stay as it is (read). One dark colour on it gets darker; only the caves and mines wear it.
- **Order:** after `cave-rock.patch`, in the same kit build. It applies with or without it.
- **Checked:** applies; the Python compiles; drawn in the stand-in before and after, and it reads as an opening. The bones and other things left in the caves use their old dice. The grass is left out where blades are planted, not in the shared mask, which also says where trees may stand.
- **Compiled:** 0 errors. **Unproven:** how it looks in the game's light; the seam where the cave meets the crag.

## 23. The falls are a flat white sheet: no patch
- **Player sees:** by day, one white sheet with a hard line across its top. Better at night.
- **Likely causes (read, `Water.shader`):**
  1. The foam drawn along a shore appears where the water is thin over what lies behind it. A fall hangs close in front of its rock, so the whole sheet counts as shore.
  2. White water is lit at full sun and then some, so it burns out. That fits its being better at night.
  3. The threads never drop below 22% white, and are mostly far above it.
  4. The hard line is where the sheet turns upright: the shader changes from streaks to threads within a few degrees.
- **What a fix takes:** no shore foam on an upright sheet; dimmer white there; more dark water between the threads; a wider change at the lip. Beyond the shader, spray and a pool of foam at the foot. A shader change needs only a pack.
- **Why not drafted:** small, but not sure. The strengths have to be set by eye in Unity, by day and at night, and every land's falls share this shader. Take `falls-west-foot`, `falls-east-foot` and `n2-falls` before and after.
- **Seen in the game (`lands-6-8`'s pictures, 2026-12-22):** the west fall is a flat white sheet with a hard line at its lip; the east one shows its threads better.
- **The grey slab:** not a separate stone. It is a wedge of the cliff showing through a gap in the east fall's sheet, almost from the lip to the pool. The west fall also has torn green spikes of ground beside it. Both are the ground's shape, not the shader, and nobody has drafted them.

## 24. New views: `../views/second-look.txt`
In the usual form, for `-savecheck views`. **Run once by `lands-6-8`**; the notes are in `unity/out/overhaul/g6a/extra-look.md`. Three were aimed badly and are aimed again (marked * in the file); those have not been run since.
| Views | Look for |
| --- | --- |
| `reed-pier-*` | feet on the boards, not in the water; rails, boats and houses on their posts |
| `river-night-*` | whether the river reads as water in the dark |
| `falls-*` | section 23; the slab |
| `rain-*` | rain as streaks, not bars; none under roofs; wet ground |
| `den-door*` | section 22. The player may be attacked there |

**Inside the caves:** a view cannot be set there, since each one starts from what is overhead. Use the check that walks underground (`-savecheck under`).

## 25. Lanterns float over the piers: `pier-lantern.patch`
- **Player sees:** on Reedmoor's piers and the Blood Moon's walks, the lantern hangs in the air under its arm (`reed-pier-south.png`).
- **Cause (read):** `boardwalk` in `mire.py` hangs the lantern at 2.2 m, but the arm is at 2.6 m.
- **Fix:** hang it at 2.58 m. It then also clears people's heads: its foot was at 1.5 m and is now at 1.9 m.
- **Needs:** `--set mire` build, a Blackwind rebuild, a pack. No new colour. **Checked:** applies, and the Python compiles. **Unproven:** not seen in Blender or the game.

## 26. One land's crags stand in the next: `stray-crags.patch`
- **Player sees:** a mossy rock, about 10 m wide, that seems to block the sect's second stair. It is not on the stair: it hangs over the roof of a side hall at 657 E 701 N, its foot 12 m above the ground, and hides the stair from the air. The stair itself is clear.
- **Cause (read, and found in the built scene):** it belongs to the Red Dust (`redDust/Heart.unity`). `Spires` in `FoothillsWilds.cs` scatters crags over a land's whole rectangle, and the rectangles overlap. The game hides a land's trees on a neighbour's ground (`LeaveNeighbours` in `Wilds.cs`), but not its crags.
- **How many:** 262 of 2,640 in the built scenes, from 13 of the 16 lands (the Foothills, the Fens and the Venom Jungle have none astray). 35 stand on Azure's ground. Set against the foretold ground, 31 of the 262 hang 2 m or more clear and 51 are wholly buried. Most of the rest look like ordinary rocks.
- **Others in the sect:** 612 E 723 N (partly inside a side hall), 762 E 776 N (buried under a hall), 870 E 932 N, 870 E 966 N and 845 E 868 N (hanging near dormitories). One stands on a road at 133 E 380 S.
- **Fix:** the same rule hides the crags too. Nothing moves, and each land keeps its own. Kunlun hides the most needles near its borders (60 of 159), so look at its edges with Cloudpiercer and the Ember Wastes.
- **Needs:** a pack. No land rebuild. **Checked:** applies and compiles. **Unproven:** not seen in the game. Take `fly-sect` again: the rock should be gone.

## 27. The leviathan's back hangs in pieces: `coast-backbone.patch`
- **Player sees:** the great skeleton's back bones float with sky between them (`bones.png`). The tail has the same gaps.
- **Cause (read, and it matches the picture):** each bone is 1.24 m long and they stand about 2.6 m apart.
- **Fix:** each bone is as long as its place, a hand short of the next, with dried gristle in the gaps. The ribs, the hung cloths and what one can walk into are unchanged.
- **Needs:** `--set coast` build, then a pack. No new colour. It can go with `pier-lantern.patch` (another set).
- **Checked:** applies; the Python compiles; drawn in the stand-in before and after, and the back and the tail read as one. Near model 5,790 to 6,078 shapes. **Unproven:** not seen in Blender or the game.
- **Left as it is:** about 18 m between the back's end and the skull, and 16 m to the tail, have no bones at all.

## 28. Three faults of the Coast's land: `seat-view.patch`, then `coast-plan.patch`
Both are for the Coast's next rebuild. The plan patch changes only `Regions/leviathanCoast.json` (not its copy in `prep/plans/`), and nothing about the pier. The plan is safe without `seat-view`: the seat's view is then kept clear for 50 m only. The sums below use the last dry run's ground, not a new dry run.

**Stoneshelf's road stands over a house.**
- **Cause (from the dry run's numbers):** the Kunlun road crosses a hill 71 m high right before the village at 42 m. It cannot fall that fast, so it is still at 50 m by the first houses and is banked up nearly 4 m past them.
- **Fix:** seven `mounds` lay the hill back along the road, as was done on the harbour's north road. The road's ground reaches 42.6 m before the houses. Steepest over 24 m: 17%, which is the road's limit.
- **Houses:** only two buildings' ground moves, by 0.3 m (one of them the mine mouth).
- **The slot:** the lookout trail ran through this same hill, so the lookout moves to 9550 E 424 N: 71 m high, about 165 m of trail and 1.4 m at the deepest cut by my sums, with a view slightly wider than today's. The old one had a slot 5.4 m deep.
- **Look at:** `stone-st1`; the report's lines for the Kunlun road and the lookout trail; people in Stoneshelf. `stoneshelf-slot` must be aimed again.

**The land is too green away from the shore.**
- **Fix:** greyer, shorter grass (`787c5c`, `blades` 0.45), and `bare` 0.5, so ferns, low plants and flowers grow only where a patch asks for more grass: the north farms, Saltgrass, the gold plateau, and just about at Gullwatch. Green bushes stay; `"bushes": 0` would take them too. The border keeps wild bushes and drops the low plants.
- **Judge by eye:** the colour is a choice between the greys already used at the villages. If it is now too bare, put `bare` back to 0.2 first.

**The seat facing the bones faces a wood.**
- **Cause (read):** the seat could be anywhere within 160 m and turned to the longest view, which was not the bones.
- **Fix:** it goes to a knoll at 10612 E 914 N, side on to the skeleton and about 140 m off, faces it (`face`), and keeps trees out for 125 m (`view`, new). By the sums the ground hides none of it, and there is an easy way up from the beach road.
- **Risk:** moving one kept place can move others placed after it. Compare the kept places after the dry run. `seat-bones` must be aimed again.
- **Checked:** both apply; the plan is still a valid file. **`seat-view` is not compiled** (one line of C#).

## 29. Plum blossom is big cut flakes: `plum-blossom.patch`
- **Player sees:** a black trunk with a few dozen red and white shards the size of a head (`plum-st1.png`).
- **Cause:** it is still the website's old solid model, 1,250 shapes in all. There is nothing in it to tune.
- **Fix:** a plum of the Steam game's own in `trees.py`, beside the willow: crooked boughs, upright twigs, 575 small open flowers. The website keeps its old tree.
- **Mended 2026-12-22 after `cleanup-1-4`'s review:** the new tree is its own model, `trees/plumTree`. Every built land links the old `plumBlossom` mesh, with a size written down for it; under the old name, lands not rebuilt would have lost their near plums or drawn them about five times too big. Now they keep the old tree, mesh and materials, until their own rebuild. Plans still say `plumBlossom`; `PlantOf` in `FoothillsPlants.cs` turns it into the new one.
- **Needs:** `blender --background --factory-startup --python art/blender/steamkit/trees.py -- plumTree`, `node unity/tools/sync-models.mjs`, **both before any land build** (else the report says `missing plant model trees/plumTree` and that land has no plums), a compile, then a rebuild of each land with plums (the far picture is baked per land), then a pack.
- **Cost:** 4,041 shapes near by, against 1,250 now and 5,154 for the willow. It is drawn so only within 62 m. **Measure the frame time in Soul Valley**, where it is the commonest tree.
- **Checked:** applies; the Python compiles; drawn in the stand-in, where it reads as a tree in flower. **Unproven:** the baked colours, and the far picture.

## 30. The jungle's border has red town gates: `jungle-gate.patch`, then `jungle-gate-plan.patch`
- **Cause (read):** the plan asks for `reedGate`, which is a red memorial gate made for Blackwind. It is left alone, since Blackwind and the Fens use it.
- **Fix:** a new `bambooGate`: lashed bamboo, a thatched cap, creepers. About 8 m between the posts and nearly 5 m clear. It goes on the four border roads. The two gates inside the jungle, at the camp and on the Mother's road, stay red.
- **Needs:** `--set wildwood` build, a Venom rebuild, a pack. No new colour, so the Southern Wilds' pieces should keep theirs (read).
- **Checked:** both apply; the Python compiles; drawn in the stand-in. 4,708 / 1,388 / 100 shapes. **Unproven:** not seen in Blender or the game.

## 31. Order for 27 to 30
All six apply together, in the order of the table, with `pier-lantern` too. Kit and tree builds first, then the lands, then one pack. Nothing here was compiled, dry-run or built: the owner was playing.

## 32. Rice water ends in saw teeth: `rice-water.patch`
- **Player sees:** from the air, the edge of every rice terrace's water is a row of teeth.
- **Cause (proven from the built meshes):** the water is laid as whole 1 m squares, one for each ground point below the bank. The ground itself jumps from floor to bank between two such points. So the edge follows the squares.
- **Why the last mend did nothing:** it made the ground's far-off detail sharper (`heightmapPixelError` 1, and it did reach the built tiles). The teeth are in the shape of the ground and water, so sharper detail only draws them faithfully. The line can stay; its comment gives a wrong cause.
- **Change (`FoothillsFields.cs` only):** each terrace now slopes for about a metre where the water meets it, and the water runs on under the ground, which draws the edge. No water is left beside a drop: the bank is made up there first.
- **Tried, on a small made-up hillside in Python, not in the game:** corners sharper than 30 degrees along the edge fall from 43% to under 1% on a common slope (1 in 4), and from 46% to 5% on a steep one (1 in 3). At 1 in 2.5, where terraces are very narrow, 27% stay (was 47%).
- **Cost:** less water. The open water falls from about 83% to 50% of a common slope, and from 77% to 39% of a steep one. The rest is wider grass bank. If that looks too thin, lower `Crest` first.
- **Not moved, by reading:** the ground is reshaped only inside the terraces and their rim, the marks that keep other things off are the same, and the patch itself throws no shared dice. The land's kept-place check must still say so.
- **Corrected after the review: people do move.** Field hands are picked from the list of wet squares, which is now shorter, with the same dice that then place yard and stall people (`FoothillsVillagePeople.cs:77-83`). No kept place or save hangs on them. Read each land's people checks as new.
- **Needs a rebuild of each land that has terraces, then a pack:** Azure Foothills, Red Dust (2), Frostpeak, Kunlun (Hornfold's), Mirage (2), Leviathan Coast, Soul Valley, Venom Jungle, Thousand Isles (2), Blackwind Marsh, Ghostlight Fens, Cloudpiercer, Southern Wilds. None in Ember, Willowmere or the Battlefield. Shared code: a land not rebuilt keeps its old water and nothing breaks, so let each take it at its next rebuild.
- **Checked:** applies, alone and with every other waiting patch. **Not compiled, not built, not seen.**
- **Look at after:** `k-hornfold` and `m-town-air`, and one terrace on foot: the water must not hang over a bank, and the two paths up must still be easy to run.
- **Not covered:** level rice (Willowmere) and the square steps of the sea shore at `sandChest`. Both have a one-metre edge too; only read, not drafted.

## 33. What should ride with Mirage's next rebuild: `mirage-ride.patch`
**Trees strewn evenly over the sand.** Counted in the third build: the clearing works in the middle of the dunes (11 trees a hectare) but fades out at their edges, and the sand and ash between the two dune fields were never in it (26 a hectare, as many as the green country).
- **Change:** one patch over all the open sand, the dunes' own `clumps` from 0.62 to 0.78, and the green patches and the towns' own ground say `"clumps": 0`, which now means "keep your trees". The last part is a small change in `LandPatches.cs`; no other plan says 0, so no other land changes by it.
- **Reckoned from the built trees:** dunes 11 to about 2 a hectare, other sand and ash 26 to about 5, green country stays at about 25. The noise was copied into Python and is about 3% off the game's.
- **If too bare:** lower 0.72 (all open sand) and 0.78 (dunes).

**Trees before the border columns.** The cleared line of sight was 13 m wide and the ruin is 20 m, and before its front only 18 m was cleared.
- **Change (`FoothillsWilds.cs`):** as wide as the ruin, and 32 m deep as at a gate. Only places marked `"seen"`, which are Mirage's five halts. By the built trees this takes the willow before `haltField` and three to four trees before `haltWilds`; trees well to the side stay as a frame.

**One ruin nine times.** Four of the nine become sandstone arches the kit already has (`redArch`, `redArches`, from Red Dust): `columnsB`, `columnsD`, `haltWilds`, `haltJungle`. The two halts stand on grass, and the arches have no yellow sand heap. Their names say "arch" now; ids, sizes and spots are the same, and a place is put by its size, not its model.

**The waystone before the Watcher's crown** moves to her other end.

- **Not moved, by reading:** trees are taken out last, after everything is placed. **Prove it:** a dry run must show all 66 kept places where they were.
- **Risk:** Mirage draws Red Dust's texture sheet too, a little more memory. The arches are redder than the columns.
- **Checked:** applies, alone and with `rice-water` and every other waiting patch; the plan is still valid JSON. **Not compiled, not dry run, not built, not seen.** The older copy in `prep/plans/mirageSands.json` is not changed.
- **Look at after:** `dunes`, `tomb`, `columns` and all five `b-` pairs.
- **Left out, needs the kit:** the hard-edged sand round the buried caravan; clothes near skin colour.

## 34. For a later rebuild of Frostpeak and Kunlun: a list, nothing drafted but the rice
No rebuild is planned for them.
- **Frostpeak:** `rice-water.patch` (the terraces at 3751 E, 1310 N). The Blank Stele's path has no marker stone: no spot in the path's first metres passed the tests for room and level ground, so it needs a spot written in the plan. `frostUrn` lies in a dense wood, 332 m from a road; its text says snow and the ground there is bare, so clear some trees and either lay snow or change the words (`src/data/explore.ts`, shared with the website).
- **Kunlun:** `rice-water.patch` (Hornfold's terraces). A pine still hides one post of the cliff gate, seen from 7702 E, -138 N facing 221.
- **Waiting for the owner:** may players strike the Bell of Frostpeak?

## 35. A cart lies across a path: `long-carts.patch`
- **Player sees:** coming back from the clearing on the Long Stair, one is stopped by a sack cart in Cloudsaddle (8547 E, 2904 N).
- **Cause (measured in the built scene):** the rule that clears paths takes a thing for round, 1.1 m at most. The cart is 2.9 m long and lies across: the path passes 0.33 m from it, and a walker needs 0.35 m.
- **Fix:** a long thing is measured as it really lies, and taken away if it touches. **Needs:** a land rebuild. **Checked:** applies. **Unproven:** not compiled.

## 36. Lampwick's south lane starts inside a house: `lampwick-lane.patch`
- **Cause:** the lane's first point is under the poor house at (-2177, -5153).
- **Fix:** it starts beside the house, at (-2176, -5146.5). An earlier idea, (-2188, -5153.8), is wrong: that is 1.7 m under water. **Needs:** a dry run, then the Fens. **Unproven.**

## 37. Paths to places set by hand: `exact-paths.patch`
- **Corrected after the review: it does change other lands.** Ten places in Mirage, the Wilds, the Isles and the Jungle already carry `"path"`, unread today; each could get a new trail, and kept places there could move. **Do not put it in as it is.** It needs a word of its own, for example `"trail"`, here and in `fallenBattlefield-paths.json`.
- A place the plan sets exactly now also takes `"path"`, as the others do. Changes nothing until a plan asks. For choice B in `../plans/draft-5-14/README.md`. Applies; not compiled.

## 38. Poor houses dark at night in five lands: `poor-windows-wood.patch`
- **Player sees:** in Soul Valley, the Coast, the Isles, the Battlefield and the Fens, the poor houses' barred windows stay black (SECOND-LOOK-9-12, 2).
- **Cause (read):** the list of glowing windows knows `kitBars`, not the coloured ones (`hmBars...`).
- **Fix:** it knows both, and draws its pictures anew. **Checked:** applies; on the five real house pictures the coloured windows light by the same third as the plain ones. **Needs:** each land rebuilt. **Unproven:** not compiled, not seen.

## 39. The Fens' places over water: `fens-over-water.patch`, `find-over-water.patch`
Both go on after `stand-on-planks` and `lampwick-lane`.
- **Will fail in the next pack:** the Sunken Shrine, the Pool of Lights and the Bridge of Lanterns have their place to stand written on the lake bed (-2.3, -2.0 and -1.5 m; read in the built scene). Same cause as Tidewatch Pier, `piers-and-stories.md`.
- **Fix, heights measured on the models:** shrine 4.6 m out, floor 0.82. Pool's stone ring, 0.25. The bridge is looked at from the end of the causeway that stops, 21.5 m out, floor 1.0; the old spot was at its very edge.
- **Nobody could see the shrine's reliquary:** its model stands on the lake bed, under the shrine's floor (`find_fenUrn` at -2.33 m). Now it stands on the floor, by whoever searches. Its search spot takes the shrine's floor as well. **Mended after the review:** the find's own height is the floor's too. The game goes by that height, and with it left on the lake bed the reliquary could be seen but never searched.
- **"The seat facing the white arches"** looks 125 degrees away from them. The shrine is 291 m off and nothing rises between. Held where it is, turned to the shrine.
- **On foot one could not reach the shrine:** the causeway ends 15 m before its steps, over water 2.3 m deep. A short causeway now comes down to the first step.
- **Checked:** both apply with all the other waiting patches. **Not compiled, not dry-run, not built, not seen.**
- **Proof:** dry run, no other kept place moved; `sites` 0 wrong for the Fens; walk to the shrine and the pool; a picture of the reliquary on its floor.

## 40. Fine stepped lines over the cave walls: `cave-lines.patch`
- **Cause, worked out by numbers, not seen:** the damp streaks. `Cave.shader` slides them along the wall by the way the wall faces, times the distance from the world's middle. So the least turn of the wall moves the streaks by metres. In one metre of wall that turns 25 degrees: 40 wet and dry edges at 1,100 m out, 757 at 9,500 m. With the draft: 0.
- **The reviewer's guess was half right.** The large coordinates are the trouble, the 4.5 cm step is not: its rounding error is 0.0003 (1,100 m) to 0.004 (9,500 m) on a slope held to 1.6. A few single points at 9,500 m do jump (worst 1.4); left alone.
- **Mend:** the streaks go by the place only. Share of wall that is wet stays the same (0.263, now 0.256).
- **Needs:** a pack. **Only Unity can compile it.** Proof: `under-mine-3-ore` again, and one cave far out.
- **Same sum, no fault seen yet:** icefalls (`Ice.shader:58`) and lava falls (`Lava.shader:66`). Look at a picture of each before drafting.

## 41. Where a story's words and the view disagree: `story-spots.patch`, `story-spots-check.patch`, `story-seats.patch`
All four are faults of the game. In the third the check made it look worse. No words are changed; the three lines are only in the Unity game, not in `src/` or `shared/`.

| Story | Cause (read and measured) | Mend |
| --- | --- | --- |
| "Twelve stones" | The seat is 34 m from the Circle and faces 175 degrees away from it | `story-seats`: the seat faces the Circle. It is looked for again by its new view, so it may shift by up to about 8 m; harmless |
| "No beast" | The seat faces 85 degrees away from the Mother Tree, into the wood; and nothing sends the beast off | `story-seats`: faces the tree, trees kept out of the view. `story-spots`: while one sits there the beast lies back 14 m behind |
| "The water is down" | There is no tide. It was asked within 32 m, in the water too; the check also walks up to the gate | `story-spots`: asked only on dry ground, within 40 m (the nearest is 28 m off). `story-spots-check`: the check wades out first, where it must not be asked, then goes back to the gate's own stand on the shore, where it must |
| Mo Gang | Their spot, written by hand, is inside a house of Frostpeak built since | `story-spots`: 6 m west, onto the lane, over 2 m from any house |

- **Order:** `seat-view` before `story-seats` (without it the word `view` does nothing); `stories-check-reach` before `story-spots-check`, which does not apply without it.
- **Needs:** `story-spots` and its check, a pack. `story-seats`, a rebuild of Soul Valley and Venom Jungle, then a pack.
- **If Frostpeak is rebuilt,** see that no house lands on Mo Gang's new spot (4077.8 E, 2922.0 N).
- **Checked:** these and `cave-lines` apply with the 18 patches of the run list, in its order, on a throwaway index; both plans are valid. **Not compiled, not dry-run, not built, not seen.**
- **Mended 2026-12-22 after `cleanup-1-4`'s review:** the check's first form looked for dry ground by the gate's height, which is the sea bed's (-6.0 m), so it could never have passed. The stand is at 0.07 m, over water at 0.05 m.
- **Proof:** a dry run with `seatMother` where it is now and `seatCircle` within 8 m, and no "no room for" line naming either; the four pictures again; the beast behind the player at the Mother Tree and back at their side on rising.
- **Same kind of fault, not drafted:** other seats named for a thing also face away from it: `seatShrine` (Fens, 126 degrees off the Sunken Shrine), `seatRibs` (Coast, 120 off the jaw; `coast-plan` may cover it).

## 42. The Bell of Frostpeak, struck by hand: `ring-the-bell.patch`
**Can join the last pack: it needs only the pack, no rebuild of Frostpeak.**
- **What the player gets:** on the upper terrace, within 8 m of the bell's middle, the foot of the screen offers the use key. One stroke, the bell's own sound from the hours (made by code already), and a pale ring of light over the floor. No reward, nothing saved.
- **Limits:** 6.5 seconds between strokes, the pace of the hours. Not while the hours are striking. On foot only: not riding, flying, on a boat, with a drawn sword, or with somebody else to talk to. While the note sounds the key is taken and does nothing, so a second press does not call the beast.
- **New words for the owner, one line:** "Ring the bell".
- **What does not move:** the pine trunk hangs still. It is part of the bell's model; swinging it needs a kit build and a Frostpeak rebuild.
- **The `ring` verb:** `Stories` takes any verb, but shows words once and makes no sound, and chain C2 as drafted rings nothing. So this is a small part of its own in `Wonders.cs`: any wonder may say `Ask`, `Ready` and `Struck`, and C2 can use it for its bells later.
- **Checked:** applies after the 22 patches of the run list, in order. **Not compiled, not run.** `FolkTour.cs` gains a check: offered, one stroke for a press, none for a second one at once, offered again after.
- **Look at:** whether the ring of light lies well on the floor. If Frostpeak is ever rebuilt and the bell moves, its spot in `Wonders.cs` must follow (as it must today for the hours).

## 43. Willowmere's mill has its wheel in the canal: `mill-in-canal.patch`
**Not in the last round.** See section 44 for what goes with it.
- **Today:** the canal runs about 10 m from the mill, but the door faces it, and the wheel is on the other side over grass.
- **Change:** the mill turns about and moves 7 m to the canal's edge. By the last dry run's ground: from 1611 W, 996 S to 1618 W, 994 S; house on level bank at 6.1 to 6.3 m; under the wheel 1.7 m of open water; the wheel dips 0.9 m into it.
- **The lane:** it already comes from the land side, so it now ends at the door, 7 m further on.
- **How:** a plan word, `"wheelIn"`. The old search runs as before and throws the same dice; only then is the mill turned and moved. If the bank is crooked, the water too narrow or something is in the way, it stays where it was and the report says so.
- **A model of its own:** `canalMill` in a new small set (`mills.py`), with a low axle and one pier in the water. The old model is shared by today's Willowmere and is left alone. `--set mills` is a minute; the plain kit build is not needed.
- **Kept places:** the mill is one itself (`hpMillersWheel`), and those 7 m are the owner's wish. No other should move, but places found after it look at the ground near it, so **only a dry run can prove that**.
- **Checked:** applies after everything else; the Python compiles; drawn in the stand-in; the place worked out in Python from the ground file. **Not compiled, not dry-run, not built, not seen.**
- **Proof:** the report's line "moved ... its wheel dips" (0.5 to 1.4 m); kept places compared; a picture from the far bank and one at the door; walk the lane to the door. See that no moored boat touches the wheel, and that one can walk round the house: it now stands across the canal's paving.

**Words that will no longer be true. Nothing is changed; the owner chooses.**
- *Shared with the website* (`src/data/hiddenPlaces.ts`): "A mill whose wheel turns without water." The rest of the text can stay. Ready lines:
    1. "A mill whose wheel turns in still water." (fits best: the canal does not flow)
    2. "A mill whose wheel turns, though the canal has no current."
- *Only in the Steam game* (`Stories.Book.cs`, "What the Mill Grinds"): "The wheel turns over dry grass. Wherever the river went, the brook to the west still runs." Ready lines:
    1. "The wheel turns, and the water under it lies still. The brook to the west still runs."
    2. "Still water, and the wheel goes round in it. The brook to the west still runs."
- If line 1 or 2 for the website is chosen, it is also true enough there, where the mill is only told of.

## 44. One later rebuild of Willowmere: what waits for it
| What | State |
| --- | --- |
| The mill's wheel in the canal | drafted, section 43 |
| Ground through the paving of the landing, and along all the quays | `quay-stone.patch`, section 21; Willowmere rebuild |
| The green slab at the canal's mouth | same cause, section 21, not drafted |
| Plum trees with flowers | comes by itself with the rebuild, once `plum-blossom` is in (section 29) |

## 45. Great buildings one can go into: `insides-great.patch`
The owner wants an inside for every building, with hallways in the larger ones. What the kit must give is in `../insides-great-kit.md`; what stands in the way is in `../insides-what-stands-there.md`.

**What I expected was mostly wrong.** Landmarks, palaces and city gates do go through the door code today. Only the gates over the roads, boats, camp tents and wheelhouses do not. The real trouble was what that code did with them: one door, in the front wall only; one box for the whole inside; no caves behind; a crash of the build where the kit has no door.

**What the draft does,** for a building whose open model has `insides`:
- **Rooms and hallways:** several insides, each with its own room, doors, hours and people. A wing can hang on a hallway, with no door outside.
- **Doors** on any side, each opening for itself, or openings nothing shuts.
- **Upper floors** count as inside, by as many boxes as needed.
- **Camera:** indoors by being in the building, not only by a low ceiling.
- **Riders:** set down at each door and inside, but not when riding by or through under a gate.
- **People:** nobody pops up before your eyes in a wing. Lamps burn only in the wings near you.
- **Nothing is put before the doors,** also where the building is over 20 m from middle to door. Ground is cleared only under its floors, not under the whole plot.
- **The inside check** goes through every door and wing, over terraces, and into every floor. The tour of the packaged game goes in by the front doors, and says how many wings it leaves to the check.
- **Gates over the roads** open too. **The Buried Court** gets chambers behind its arch once the kit has `cavernCourt`.

**Without `insides`** a building takes the old way, and the build comes out as it does today. One thing is new for all: an open model with no door is drawn closed and reported, where the build used to stop.

**Reviewed by `cleanup-1-4`** (`../REVIEW-INSIDES.md`, part 2): **cleared on paper** as of `cde4540a` (part 5), after eleven mends. Since then the first line of the inside check also ends with "n buildings WRONG", each building once, ordinary houses too. Houses that were WRONG all along may show there for the first time: list them, loosen nothing. The Buried Court stays as it is today until the kit has `cavernCourt`. The tour of the packaged game now walks every flight of stairs, set down at each one's foot, and says how many.

**Checked:** it applies after everything in the run list, then `insides-door` and `restaurant-door`; on paper, the Furnace Palace's three wings from `insides.py` fit it: every place stands inside its own wing, and no stair passes through a gap between them; brackets balance; no name is used twice.
**Not checked:** not compiled, not built, not seen. The new code runs for the first time when the first great building is in the kit. The check of a 45 m palace may take minutes.
**When the owner allows it, in this order:** compile; a dry run with no `insides` in the kit, which must give the same buildings, props and plants as before; then "Check the insides" **and** the tour of the packaged game on the first great building, before a second goes in (the tour starts at the foot of each flight, so neither is enough alone). Note how long the check takes on the palace.
**Still to measure:** `cutOffReach` for `farPagoda0`, `farPagoda2`, `farPagoda4` and `diversHouse2`.
**Added after the review:** `cityWallTower`, `cityCornerTower` and `redCornerTower` are said to stand apart by the code itself, because a wall tower is no place of a plan. One must still get half the tower's width from its middle, so its own room is walked. A gate in the wall is not excused. Not compiled; wants a look from `cleanup-1-4`.
**Not covered:** boats. Neighbours' eaves are not cut out of a great building, as they are for row houses.

**The order to put everything in, with times:** `../RUN-LIST-FINAL-ROUND.md`.

## Already closed, or waiting for a rebuild
- **"Found from too far off", 13 places:** no patch. The list in `SECRETS.md` says the opposite: the place to stand was *outside* the finding distance. `Folk.Reach` now also counts standing at the builder's spot. The bell under the ice and the turtle island are found from their shore, about 62 to 64 m off, because nobody can walk to them.
- **No way home:** the uncommitted `FoothillsWays.cs` should cover Azure's 3, Cloudpiercer's 1 and Venom's 7, and probably Mirage's porter, at their next rebuild. **Southern Wilds' porter** (8796 E, -4055 N) may stay: the nearest village is 888 m off in a straight line and the search stops at 1,100 m of walking. Read the `homes:` line after each rebuild before writing more code.
- **Willowmere's fenced yards:** `cleanup-1-4` has mended them (`"yardEarth": 0.6`, `WornYards()`). Today's build report: 57 yards, 10413 of 12384 square metres worn to earth. I have not seen a picture.
- **The melon cart in the way (Thousand Isles):** in the working files (section 4), waiting for the Isles' rebuild.

## Found on the way: Pearlhaven has no boat to the divers
The Isles report says "a landing under water: isleDivers". The plan's spot (`[9200.8, -2135.1]`) is about 1 m off the west edge of Pearl Quay, so that landing is never made, and the divers' boat back finds none and turns round.
Suggested for the Isles plan: `"at": [9203.4, -2135.1]`, on the planks. Not in a patch, and not tested; the report line should go at the next rebuild. The same number is in `prep/plans/thousandIsles.json`.

## The three questions, answered
On 2026-12-21 the owner was asked about safe perches, the warning before a blow, and which land the save counts a walker in. The answer: "yes to all three, use your recommendations". They are sections 7, 8 and 9. For the third that means "only finds count on foot": not hunts, and the save's land stays.

## Standing in front, not behind: `stand-in-front.patch` (drafted and measured 2026-12-23)
Sixteen landmarks and lairs are come to from straight behind, because `StandClear` takes the nearest free spot in any direction. A house's front step counts on its front side only, so the front is free a few centimetres later than the back, and the back wins.
With the patch, where today's answer is more than 135 degrees round, it looks again up to 10 m further out: the front first (to 45 degrees), then the sides (to 90). If neither has room, one stands behind as now.

**Measured in a private copy, all nine lands** (`batch/x-front`): the old code there gives exactly the answers in Unity's own reports. With the patch, 13 places move to straight in front (0 degrees), each half a metre further out than it is behind today. No other place in those lands moves.

| Land | Place | Behind today | In front, with the patch | Stands at (east, north) |
| --- | --- | --- | --- | --- |
| fallenBattlefield | the Fallen God | 38.5 m | 39 m | 1737.6, -3861.9 |
| frostpeak | Whitefang of the High Pass (lair) | 6 | 6.5 | 3038.6, 2691.8 |
| ghostlightFens | the Bride of the Lanterns (lair) | 9 | 9.5 | -905.0, -6449.5 |
| kunlun | the Gate of the Fallen Sect | 7.5 | 8 | 7989.7, 959.2 |
| kunlun | the Sword-Planted Cliff | 6.5 | 7 | 7651.1, 1016.0 |
| kunlun | the Hollow Swordsman (lair) | 17 | 17.5 | 7993.1, 1076.2 |
| mirageSands | the Half-Buried Gate | 11.5 | 12 | 5511.0, -3682.7 |
| mirageSands | the Queen's Watcher | 17.5 | 18 | 7473.8, -3136.9 |
| mirageSands | the Caravan That Arrived | 7.5 | 8 | 5066.9, -2664.0 |
| mirageSands | the Thirst That Walks (lair, the noon tomb) | 11.5 | 12 | 5410.2, -3397.8 |
| redDust | the Old Customs House | 7 | 7.5 | 3205.4, -1079.1 |
| soulValley | the Weeping Magistrate (lair) | 7.5 | 8 | -3156.2, 2145.8 |
| southernWilds | the Beast Ancestor's Idol | 6 | 6.5 | 8095.1, -5563.2 |
| southernWilds | the Elder of All Trees | 22.5 | stays: a great tree | 9556.1, -5258.2 |
| venomJungle | the Mother Tree | 23.5 | stays: a great tree | 4395.9, -5678.1 |
| venomJungle | the Hanging Garden | 12.5 | stays: a great tree | 6798.3, -5662.8 |

- **Lands to rebuild, eight:** fallenBattlefield, frostpeak, ghostlightFens, kunlun, mirageSands, redDust, soulValley, southernWilds. Venom Jungle needs none for this, and the other seven lands have no place more than 135 degrees round. A land not rebuilt stays as it is.
- Places and ids are not changed, only where one stands. The five lairs' terrors move with it, as a terror waits where one stands (`Hunts.Den`).
- It touches `FoothillsSites.cs` only, and goes on after `caves-and-crafts/crafts-elsewhere`, the only other waiting patch on that file. It compiles in the private copy; not compiled in Unity, and nothing is seen in the game.
- After each rebuild: the land's report says "0 degrees round: what is nearer lies behind it" for its places; every kept place can be walked to; the five terrors stand in front of their lairs and can be fought there; the key for a place is offered in front.
- Look twice at Whitefang, the Sword-Planted Cliff and the Beast Ancestor's Idol: the ground falls about 1 m in the 2 or 3 m past where one stands.
- To run again: `bash batch/x-front/lands.sh <land>`, then `python batch/x-front/read.py`.
- Not part of this: the Drowned Shrine in Blackwind Marsh is come to from 135 degrees round, 29 m off. The draft leaves it.

## The ink off bare ground: `ink-off-bare-ground.patch` (drafted 2026-12-23)
The thin black "cables" on open ground are the ink outline. `Ink.shader`, pass "Lines", draws a line wherever the distance jumps, and cannot tell a dune's crest from a wall. Seen in existing pictures: `halfGate` (sand), `bones` (dark beach), `terraceW` (snow), `green-edge` (dry grass).

**What the patch does.** The ground marks itself as it is drawn, and a new small step (`InkLines.cs`) lays that mark out as a picture for the ink to look at. A line goes only where all nine points round it are bare ground, or sky, or more than 150 m off. If a house, rock, tree or person is among them, the line is as today, where it meets the ground too.
Cliffs keep their line in two cases: the near side is steeper than about 40 to 53 degrees, or one looks at least 10 to 17 degrees down over a drop of 5 to 10 m.

**The one number:** `_GroundInk` in `Assets/Settings/Ink.mat`. 0 (the draft): none on bare ground. 1: as today, and the extra step is not run. Between: fainter. The game started with `-groundink` draws the ink as today, so one pack gives both sets of pictures.

**Needs a pack only**, no land rebuilt. It touches `Ink.shader`, `GroundTerrain.shader`, `Ink.mat`, both `URP-*-Renderer.asset`, `LandMist.cs`, `Bench.Try.cs`, and adds `InkLines.cs`. No other waiting patch touches these files. The grass trial, not yet written as a patch, also changes `GroundTerrain.shader`, in another place.

**What it costs a frame: not measured.** Added: one picture of the screen's size, one byte a sample (about 8 MB at 1920 x 1080 with High's four samples, and 2 MB for its resolved copy), filled by two full-screen triangles; and about 15 more look-ups at the few points that have a line. The world is not drawn a second time. Against that, the ground is now drawn after the houses and trees instead of before, so ground hidden behind them is no longer worked out. *My guess:* a tenth or two of a millisecond at most, perhaps a gain in towns.

**Checked, without Unity**
- The C# of the game and of the editor compiles against the project's own libraries, and every pass of `Ink.shader` compiles with Windows' own shader compiler and URP's real files. `GroundTerrain.shader` was not compiled: only its drawing order and one stencil line change.
- The rule was copied into a script and tried on made-up ground, `ink-off-bare-ground/sim.py`; today left, patch right in `made-up-ground.png`. Amount of line left on the ground: dunes 0 of 1022, low bank 2 of 1386, hills 3 of 900, snow bank 3 of 1465. Cliff from below 735 of 818, cliff looked over 1637 of 1650. The lines of the house and the rock are unchanged in all.
- The script proves the rule, not the drawing: the mark and the new step have never run.

**Where it can go wrong**
- The ground's place in the drawing order changes for every land. Look for flicker where flat things lie almost level with the ground: floors, paving, ice, lava, the strips along borders.
- If the step fails, ALL outlines go, or none do. That shows in the first picture.
- Hills lose their line against the sky too. This is meant, or the line would stop where the sky begins; it may look too soft in green lands. If so, try 0.3 before 1.
- Ground made of a model, not of the land's tiles, keeps its lines. If the line across the road at `green-edge` stays, it is the strip along the border.
- A cliff's lip seen from far back, at a flat angle, loses its line.

**Proof after the pack** (`views/ink.txt`)
1. `bash unity/out/handover/game.sh overhaul/ink-new -savecheck views -views <full path>/prep/views/ink.txt`, then the same into `overhaul/ink-old` with `-groundink` at the end.
2. Sand `halfGate`, `yard`, `dunes`; dark beach `bones`, `jaw`; snow `terraceW`, `pavilionFalls`; grass `green-edge`, `green-edge2`, `woods`, `roadside`; city `market-west`, `market-stalls`, `fly-town`; cliffs `cliffPavilion`, `gate`, `swords`. The lines on open ground gone; every line on houses, trees, rocks and people, and at their feet, the same in both.
3. Both drawing levels, High and Lighter: they have separate renderer files.
4. Frame time: the bench once plain, once with `-groundink`, once with `-try noink`, in Cloudrest and on open sand, nothing else running. This shows the cost of the new step only; for the changed drawing order, compare with the pack before.
5. Flicker too must be compared with the pack before: `-groundink` brings back the ink, not the old drawing order.
6. The owner sees both sets, above all the green hills against the sky.

Cleared by reading by `cleanup-1-4` (`REVIEW-INK.md`), for a pack of its own.

## Cloudrest's five shut houses: `cloudrest-five.patch` (drafted 2026-12-23)
**For the player:** five houses in Cloudrest that are scenery today can be gone into. The measuring behind it is in `../insides-cloudrest-five.md`.

**What it does.** The list `TooTight` in `FoothillsKits.cs` goes. In its place a small list, `Tights`, gives four doors room: `resPoorC` mirrored; `shopPoorB` turned to face south and moved 1.6 m north; `resRichC` turned to face west and moved 1.4 m east; the last 2.8 m of the yard wall before `shopCommonA` cut away. `resCommonI` only needed its line gone.
**One change from the notes:** the houses are turned and moved after every house has been chosen, not by `face` before. So the same models stand there and beside them, with nothing to hold by hand.

**Needs** Azure Foothills built again (B2). It touches `FoothillsKits.cs` only and does nothing in other lands. **It goes on after `insides-great`**, and not without it; before or after `stairs-gates` is the same.

**Checked, without Unity:** it compiles, and the land was worked out twice in a dry run, with and without it, both with `insides-great` and `stairs-gates` in:
- on foot from the streets **636 of 636 doors, before 631 of 632**. The dry run leaves out the inns and the teahouse, whose models it cannot read, so Unity's count is higher: 643 of 643;
- of all the houses only these five differ. The kept places read the same;
- two stone tables and some garden plants stand elsewhere, and gateways in the yard walls round `shopPoorB` and `resRichC` fall elsewhere. `shopPoorB` now has a gateway in the wall before its door.

**Not checked:** the player's own body at the doors, how the houses look, and the townspeople, whom the dry run does not place.

**Proof after the build**
1. The land's report says "its door given room" four times, and neither "NOT FOUND" nor "NO YARD WALL".
2. "Check the insides": 643 of 643 in Cloudrest, and these five "ok".
3. Look at `resRichC` from the lane: its eaves against the neighbour's to the east (about 0.2 m between the stone bases), and its steps (about 1 m to the wall). At `shopCommonA`: the cut end of the wall.
4. 0 people without a way home; one townsperson's day used to end in `shopPoorB`.

**If one looks wrong:** take its line out of `Tights` and set the house shut again. Taking the line out alone leaves the house open with its door in the way. In `FromTheStreets`, `k.closed = false;` becomes `k.closed = (k.f.c + new Vector2(73, 179)).sqrMagnitude < 2f;` with that house's place.

## Story lines each have their turn: `lines-in-turn.patch` (drafted 2026-12-23)
**What was seen.** In `n16c-general` "You laid him down" was hidden at once by the line about the unrusted sword. That run had `-stories` on, which let a line be replaced after **one second** so that the check goes faster. In play the second line already waited until the first could be read. But three things did go wrong in play too:
- a word of the game's own ("... falls", "You arrive at ..."), or a line the player asked for with the use key, covered a story's line for good;
- lines still waiting were dropped when the player crossed into another land;
- lines came in the order they were noticed, not by what matters.

**What it does**
- One line at a time, for as long as it takes to read. The time stops while a page is open.
- The game's own words may still cover a line, as they can be urgent, and so may an answer the player asked for. The line then comes back for the time it had left, at least 3 seconds. A new line waits until such words are gone.
- First the end of a tale, then what a find is, then what somebody says, then the rest. Within one tale the order stays.
- Over a border, a waiting line about a find, or something somebody said, is still told. One about where the player stands is dropped before it has begun, and comes again at that place. None is told twice in a sitting, as before.
- Two tales that end together do not cover each other's name.

**Needs a pack only.** `Stories.cs`, `Hud.cs` (one small addition), `StoryTour.cs`, `stories/story-check.py`. Nothing is saved, so the save's shape is the same. It goes on after part A. No patch waiting for A5 touches these files, so its order there does not matter. The story chains keep their words and conditions; people who run from danger and the sounds on speech are not touched.

**Checked:** it goes on today's files, the check's script reads without error, and the game's code of part A compiles with it, outside Unity. **Never run.**

**How the story check proves it**
1. `python unity/out/handover/stories/story-check.py a5-turns turns -- -shots`, about 3 minutes. Lines last as long as in play. The save has met Wei Zhaoyan and laid the Swordsman down, so both lines are due at the same word. It must say PASS that: the end of the tale speaks first; the other waits; another word covers it and it comes back; the second is told after the first has ended, and in the Southern Wilds, where the player has gone meanwhile; no line waits any more; every line that began was told to its end; none twice. Look at `story-turns-1.png` and `-2.png`.
2. The usual run of the four chain lands and `fallenBattlefield slain`: no story may fail that passed before. Lines there last 1.2 seconds but still take turns. New lines at the end say that none still waits, was begun and lost, or was told twice. `generalStands/night` already fails with `slain` today, so it does not count.
3. By hand: finish a story, and open a page or press at a secret while its line is up.

**Can go wrong:** a line meant for one moment ("The lamp goes out") can come some seconds late when another line is up.

## Hints that point the right way on Steam: `steam-hints.patch` (drafted 2026-12-23)
**The owner:** "Steam only". No file of the website's text is touched, and nothing is saved.

**What it does.** A new small file, `src/steam/words.ts`, holds the few wrong lines and what Steam says instead. The change is made as a line is told: in what townsfolk say (`folk.ts`), in what is found at a secret (`folk.ts`) and in the Chronicle's last lines (`engine.ts`). The save keeps the website's words. Three side-story lines are changed in `Stories.Book.cs`.

**Hidden places,** from the middle of the town, by the reports as they stand on 2026-12-23 (ten lands were built after `HINTS-CHECK.md` was written; no place changed its direction):

| Place | Where it is | Steam says |
| --- | --- | --- |
| Hermit's Empty Cave | west of the sect's entrance, 370 m | West of the sect, where the cloud sits lowest. |
| Shrine in the Reeds | 198 degrees, 414 m | South into the reeds, where the frogs go quiet. |
| Glass Field | 204, 1.5 km | South-west and far, where the sand was melted into a mirror. |
| Bell Under the Ice | 142, 235 m | South-east, down in the old ice, where the wind rings. |
| Stone of the Last Word | 90, 1.5 km | East, on the slope the mourners do not climb. |
| Hanging Garden | 97, 2 km | East and far, under the tallest canopy. Look up. |
| Miller's Silent Wheel | 44, 330 m | North-east of the town, past where the willows end. |
| Debtors' Well | 233, 416 m | South-west of the walls, where the city throws what it does not want. |
| First Step | 83, 1.2 km | East, the highest ledge of the ruins, toward the sky. |
| Caravan That Arrived | 309, 1.9 km | North-west, under the dune that never moves. |
| Island That Breathes | 156, 1.4 km | South-east and far, the smallest island, which is not always there. |
| Well Into the Sky | 60, 530 m | North-east, on the saddle, where the clouds are below you. |
| Watcher's Platform | 288, 840 m | West, the oldest tree the hunters will not cut. |

The other three (Drowned Gate, Banner, Bridge of Lanterns) are right and stay.
**Two differ from `HINTS-CHECK.md`,** as every line now names the nearest of the eight winds: the Glass Field is nearer south-west than south, and the Caravan, called right there with "West", is nearer north-west.

**The other lines**
- Azure, the herbalist: "the cliffs north-west of town". Blackwind: "The Palace on the water". Red Dust: "keeps the salt road safe": the Toll Fort stands on the road the game calls the old salt road.
- Secrets: the smugglers watched "the roads" from a hill, the robber's bundle lies "in the reeds at the water's edge", the climber went up the cliffs "their own way".
- Side stories: the lamp is "a little north-west of here" (97 m from Mu Chengfeng); the well is past "the south-west gate"; the two banners no longer claim to be seen at once (one is 2.7 km from the seat).
- The Toll King's description (`combat.ts:1030`) is not changed: the Steam game never shows it.
- The other side-story lines that name a direction were read again against today's reports and are right.

**The player sees the hidden places' lines only later.** The Steam game has no way yet to read an old map: nothing in `src/steam` calls it, and lines from a map read on the website are old by the time Steam opens and are not put on the screen. The new words are ready for when it can. The townsfolk, secret and story lines show at once.

**Needs** the shared code packed again (`sync-shared.mjs --fresh`) and a pack. No land built for it. It goes on today's files with plain `git apply`, in any order among the patches of B1 to B3. `home-1-engine.patch`, which is left out of this round, also changes `engine.ts`: not tried together.

**Checked, on a copy of the code:** `npm test -- src/steam/words.test.ts`: 2 passed. `npm test -- src/steam/folk.test.ts -t "the townsfolk of every land|opens a secret once"`: 2 passed. With one direction made wrong on purpose, the first case fails. `Stories.Book.cs` has only words changed; not compiled. **Not seen in the game.**
- The first case pins the website's sixteen hints and asks that each changed townsfolk and secret line is still in the shared text, so a change there is noticed.
- **Eased after the review:** a hint fails only when its place lies more than 30 degrees from the wind it names (all are within 22.5 today). Three places stand near the line between two winds, and moving one 20 to 51 m would have stopped a release though the hint stayed true. The Caravan's old "West" (39) still fails.
- It holds each direction against the places of 22 December and, on a PC with `unity/out/<land>-report.txt`, against the newest report too.

**Look again after a build:** run `npm test -- src/steam/words.test.ts` after B1, B2 and B3: it reads the new reports by itself. No waiting plan turns a hidden place to another side; the mill moves about 7 m. By hand only: the smugglers' hill and the Toll Fort after B1; Hua Lian, the Palace and the lamp's line after B2; the robber's bundle, the two banners and the climber after B3.

## Each mine shows its own ore: `mine-ore.patch` (drafted 2026-12-23, fault 8 of `SECOND-LOOK-A1-A5.md`)
**Cause.** The lands share one mine model, made with the Foothills' orange copper, red-brown iron and green jade in its walls. Part A gave each land its own rock, but the ore stayed. The right colour alone would not be enough: by the mine's lamps cinnabar is hardly lighter than red rock (1.4 to 1).

**What the player sees.** Each seam is an ore that the game gives in that land (`src/data/explore.ts`), in the colours it already has when one works it (`HandColours.cs`). It lies in a bed of pale or dark stone that shows all round it, some faces catch the light, ores with a light of their own glow a little, and crystals stand out in points. So cinnabar on red rock is told by its pale bed, not by its red.

| Mine | First gallery (what it is named for), and the carts | Second gallery | Deep seam |
| --- | --- | --- | --- |
| Foothills | Spirit Copper | Cold Iron | Spirit Jade |
| Red Dust, cinnabar diggings | Spirit Cinnabar, pale bed | Cold Iron, pale bed | Spirit Jade |
| Ember, scorch-iron diggings | Scorch Iron, dark bed, glows | Earth Marrow Crystal | Black Meteoric Iron, pale bed |
| Mirage, sun-gold cuttings | Divine Sun Gold | Spirit Cinnabar | Scorch Iron |
| Frostpeak, Coldforge | Frost Jade | Thunder Crystal | Eternal Frost Iron |
| Cloudpiercer, Starsilver mine | Starsilver | Eternal Frost Iron | Thunder Crystal |
| Leviathan Coast, dragonvein cuttings | Dragonvein Jade | Golden Essence Ore | Minor Spirit Vein |
| Kunlun, Ramstone diggings * | Black Meteoric Iron | Violet Gold Ore | Starsilver |
| Soul Valley, Gorgehead * | Spirit Jade | Earth Marrow Crystal | Spirit Jade |
| Battlefield, black-iron trenches * | Black Meteoric Iron | Golden Essence Ore | Starfall Core Iron |

\* In the A5 pictures these three still show the shared mine. Their own models are made: once they are in a pack, Gorgehead has jade in every seam and the trenches black iron, each in the new bed; Ramstone is a quarry of plain building stone and is left as it is made. Kilnrow's own mine has potters' clay, no ore, and is not touched; until it is in, Kilnrow shows Red Dust's three.

**Needs a pack only:** no kit build, no land build, no plan changed, nothing saved. It holds up nothing in B1 and can go into any pack. One new file, `MineOre.cs`, a few lines in `Underground.cs` and one in `CavernTour.cs`. **To take it out:** `git apply -R`. No other waiting patch of this round changes the same lines.

**How.** As a mine comes in, the game finds the lumps of ore in its model (pieces of 56 faces and 30 corners), takes them out of a copy of the mesh and puts the new seams there. The copy is made once per mine shape, about 3 MB. If the mesh could not be read in the pack, the mine stays as it is today and the check below fails.

**Checked, on paper:** the rule finds all the ore and nothing else in the five mine models (cleanup-1-4 found that by faces alone it also took the rim of the old shield in the Battlefield's mine; mended by counting corners too): 26, 26, 26, 26 and 18 lumps at the shared mine's five seams and 27 in its carts and heaps. `mine-ore-1.png` is a plain sketch of the real model by its lamps (left before, middle and right after; rows Red Dust, Cloudpiercer, Ember, Mirage, Frostpeak), drawn by `mine-ore-draw.py`. It has no real shaders. The patch goes on today's files. **Not compiled, not run, not seen in the game.**

**After the pack**
1. The tour of the caves, with pictures: each mine's line now ends "with cinnabar, iron, spirit jade" and so on, and it says FAIL where the seams did not change. Compare the longest frames with A5's (up to 62 ms).
2. Look at `under-redDust-mine-1-ore`, `-3-ore`, `under-emberWastes-mine-1-ore`, `under-cloudpiercer-mine-1-ore`, `under-frostpeak-mine-1-ore`: the ore clear at a glance, its bed sitting in the wall and not hanging before it, crystals not in the player's way.

## Feet on the flying sword: `feet-on-sword.patch` (drafted 2026-12-23)
Fault 3 of `SECOND-LOOK-A1-A5.md`. Two causes, both measured:
- **Too high, 8 to 9 cm.** The sword was hung by the top of its hilt, and the blade is far flatter, so the steel lay 5 cm under where they stand. The boots' own small gap, which the ground takes away and the air does not, is the rest.
- **Beside it.** The standing clip has the feet 60 cm apart and turned. Side on, the front foot's middle was 12 cm (man) and 15 cm (woman) off the blade's middle, and the blade is 12 cm wide.

With the patch the top of the steel is where they stand. Each boot is set down on it with its middle over the blade's; the hips go along and the knees bend to suit. It leans and banks with the blade. No new clip, and none is changed.

**Measured on paper on both of today's bodies, blade level:** soles within 0.3 cm of the steel, middles on the blade's middle, knees 54 to 55 degrees, legs not stretched. The feet still reach past the blade at heel and toe, as on any narrow board. The man's rear boot ends 2 cm before the guard.

`SwordFlight.cs`, and one more line in `-savecheck gaits` (`GaitTour.cs`): "both feet on the blade", at most 2 cm over or in it and 3 cm beside its middle.

**Look at after a pack:** `gaits-male-flight-*` and `gaits-female-flight-*`; a fast turn; and the landing, where the hilt's lower half may dip into the ground (less than before).

## The thin sword in one piece: `thin-blade.patch` (drafted 2026-12-23)
Fault 5. The jian's blade is 7.5 mm thick. Edge on, at the check's distance, that is under one point of the picture: it is caught in some points and missed in others, and the ink draws a small square round each one caught. Where the blade is two points wide, the ink covers the steel and it turns black.

With the patch a drawn blade is never thinner on the picture than a point and a half (at most 12 times its own thickness), and its steel is laid on once more after the ink. So the line goes round the blade and not over it. Close to, or from its flat side, it keeps its shape. The model, the hits, the ink's shader and its settings are untouched.

New file `BladeLook.cs`, and one line in `Walker.cs`. Two small draws while the sword is out, none while it is in its scabbard. The flying sword gets the same.

**Tried on paper only:** a small copy of the game's drawing (4 samples a point, the nearest depth, the ink's own sums) shows the row of squares without the patch and one light line with it, at 6 turns and slopes and 2 distances.

**Not covered:** swords carried by other people and by foes; only the player's own.

**Look at after a pack:** `gaits-*-way-back-0` to `-3`, the sword before the sky and at night, and the lighter setting, which has no edge smoothing.

**Both:** each goes on today's files alone, in either order, and comes out alone. They touch no file in common. No land or kit build, only a pack. Compiled in a private copy, each alone and both together: 0 errors. **Not seen in Unity or the game.**

**The other motion strips of part A** (`unity/out/overhaul/a1/gaits`, looked at 2026-12-23): walk, run, fall and landing, the way back after a cut, and speaking look right on both bodies, with no broken limb. The tiger hides most of the man's walk and stands under the woman in her fall and flight: send it away in this check.

## The checks no longer obey the mouse: `checks-hold-camera.patch` (drafted 2026-12-23)
Row 11 of the run list. A mouse moved in any window turned and tipped the view while a check took its pictures, because most checks also listen when the game is not in front. One mend for every `-savecheck` run: `SaveCheck.cs` sets the camera's own `handsOff` as it starts, before the first picture is drawn. The seventeen tours all start from there.

- **Ordinary play is not touched:** that script only exists when the game is started with `-savecheck`.
- **No check turns the view by the mouse or the wheel.** Read in all of them: the mouse they play themselves only presses its buttons. The checks set the turn and the tilt by number, which still works.
- **The tilt needs no putting back:** the mouse has no moment to change it first, so it starts at its usual 16 degrees.
- **Not covered:** a real click or key still reaches a check (a blow, a menu). So the mouse may be moved in another window, but nobody clicks in the game's window or types while a check runs.

One file, `SaveCheck.cs`, two lines. Goes on before or after `mine-ore`, `thin-blade` and `feet-on-sword`. Only a pack. Compiled in a private copy: 0 errors. **Not seen in the game.**
**Proof after the pack:** the mine pictures (`-savecheck under`), taken while the mouse is moved about, look straight ahead.

## Four faults seen in the pictures of A1 to A5 (rows 1, 4, 6 and 7 of `SECOND-LOOK-A1-A5.md`, drafted 2026-12-23)
Four patches, worst first. Each goes on alone, comes out alone, and goes on in any order with the other three (all 24 orders tried). Together they also go on after `checks-hold-camera`, `thin-blade`, `feet-on-sword` and `mine-ore`, and the game's code of all eight compiles outside Unity. **A pack only, no land built again, nothing saved. None has been seen in the game, and no frame has been timed.**

### 1. A fight inside a tree: `window-through-leaves.patch`
**A player meets this too.** Leaves have no shape, so nothing stops the camera from backing into a crown. The only help was that the woods leave out a tree when the eye is near the middle of its crown.

**For the player:** leaves and trunks are cut open between the eye and the cultivator, and towards the nearest beast that is on them. What would press against the lens, within about 1.1 m, is not drawn. Grass and bushes lower than 0.9 m stay, and so do all shadows. The cut has a ragged edge that stays with the leaf. It does nothing to houses.

**The check:** `Seen.cs` draws the player all white and then all black, small, in one moment, and counts where the two differ. So leaves, walls and beasts all count as hiding them. The words on the screen do not.
- Hunts: `fight` fails unless 40% of the player and 25% of the beast can be seen in one moment within 3 s. `fallen` and the perches need 40% of the player; `burst` and `art`, which are taken at a set moment, 30%.
- Folk: every person's picture and `meet` need 40% of the player.
- These shares are my choice, not measured. If a good picture fails, read the number it gives before changing one.

**Frame cost, not measured.** Each corner of a plant or a kit wall: 48 more steps for the graphics card (148 to 196). Nothing more for each dot of the near trees. For the flat far trees, 50 more steps a dot. `-nowindow` turns it off: time the same wood with and without.

**Files:** `FollowCamera.cs`, `HuntsTour.cs`, `FolkTour.cs`, `Snowy.shader`, `WildFar.shader`; new `Seen.cs` and `Through.hlsl` (Unity writes their `.meta`: commit them).
**Compiled:** the C#, and both shaders with Windows' own shader compiler.
**Can go wrong:** a trunk close to the eye shows a hole with its hollow inside. While running through a wood, holes open and close. The check asks Unity to draw the picture again in the middle of a frame: if the trees were missing from that second picture, it would pass wrongly. **So first run the hunts check once with `-nowindow`: at the old spot `fight` must FAIL.** If it passes there, do not trust the check.
**Proof:** that run, then the usual hunts and folk checks with `-shots`; look at `hunts-fight`, `-art`, `-burst`, `-fallen`, `folk-meet`, `folk-muChengfeng`, `hunts-perch-greyWolf`.

### 4. Black lines on grass crests: `ink-off-knolls.patch`
**In the game itself,** and my own rule's doing: it keeps a line where one looks down over a drop of 5 to 10 m, and a knoll has such a drop too. Asking for a steeper drop would not help: seen from above, both look the same past the edge. What differs is the ground before it. At a cliff's lip it is still seen from above; on a knoll it rolls away until the eye only grazes it. The line now asks for the first.

**Tried on made-up ground with the land's 1 m grid** (`ink-off-bare-ground/knolls.py`; amount of line, today and new): cliffs 467 to 458, 460 to 432, 412 to 412; four knolls, from gentle to tight, 398, 404, 408 and 412, all to 0.
**Frame cost, not measured:** 11 more steps (313 to 324), used only at dots that have a line on bare ground.
**File:** `Ink.shader`, compiled with Windows' shader compiler.
**Can go wrong:** if the edge in a picture is a sharp terrace and not a round crest, its line stays. A cliff whose lip is well rounded loses some of its line.
**Proof:** `story-beforeStorm-wait`, `story-hunterBack-ferry`, `sand-halfGate`, `cliff-gate`, `grass-green-edge2` again; `cliffPavilion` and `swords` must keep their lines.

### 6. The tiger stands in people, door frames and the player: `tiger-keeps-clear.patch` (third draft)
The third draft makes the mends `cleanup-1-4` asked for: the check can fail, getting off under an awning keeps the floor it found, and it steps aside once for each craft or talk.

The first draft changed `Companion.cs`, which only the old street scene uses; `cleanup-1-4` caught it. **In the open world the tiger does not follow.** It is a `Mount`: `Rig` stands it beside the player where they are set down and after a flight, and `Mount.Leave` where they get off. It looked for room with a person's shape, 28 cm, or not at all. The beast is 2.6 m long and 2 m broad over its wings (measured in its model).

**For the player:**
- Set down, landed or dismounted, the tiger stands where all of it has room: a level floor under both ends, no deep water, no wall between, nobody in its body or wings. Thirteen places are tried, all within 3.4 m, so the mount key (4 m) still reaches. Set down or landed, it is also tried turned sideways. Where nothing fits, it is as today.
- Left standing, it stays put as before. It walks a few steps to a clear place in two cases only: somebody or the player has stood in it for half a second, or a craft or a talk begins with it in the middle of the picture (looked at in the first three seconds, one walk for each). It never walks through a wall. If there is nowhere else, it stays.

It still does not follow. That would be a new feature, not this mend.

**The check:** the folk and craft checks each end with one line. It fails if the beast stood in somebody or something for three seconds in all while there was another place for it, and says how often there was none. A walk does not set the count back, only five seconds clear of everybody. **Shown to fail:** the count and the line, taken from the patched file, were run outside Unity. They fail for a beast that walks from one person into the next and for one that never gets out; they pass for people brushing by, for one step aside every ten seconds and for a lane with nowhere else. That proves the count, not that the beast moves right in the game.
**Frame cost, not measured:** four looks a second for bodies in it while it stands within 6 m of the player; up to some 90 small searches in the one frame in which it picks a new place.
**Files:** `Mount.cs`, `Rig.cs`, `FolkTour.cs`, `ActsTour.cs`. A pack only; nothing saved. Goes on in any order with the other three. It is made on today's `Rig.cs`, which has the door code in. `home-2-unity`, not in this round, also changes `Rig.cs` and no longer goes on by itself, with or without this. Compiled together with the other waiting quick mends. **Not seen in the game.**
**Can go wrong:** a wall thinner than the search, or people walking up while it moves, can still touch it for a moment. In a narrow lane it may have nowhere, and stays where it is. Somebody walking through it makes it step aside, which may look restless in a busy market.
**Proof:** `hpFurnace-hand0`, `rain-reedmoor`, `market-night`, `folk-tuobaYe`. By hand: get off beside a wall and in a lane, land in a market, start a craft with the tiger close, and mount again each time.

### 7. The player hides whoever they speak with: `seen-when-speaking.patch` (second draft)
**The owner said yes to the turning view** (`OWNER-DECISIONS.md`, 2026-12-23), as long as it never fights the player's own mouse and never turns in a fight. The second draft makes sure of both, as `cleanup-1-4` asked:
- **The mouse.** The first draft let go only for a quick hand. Now it adds up how far the hand has come since the turn began, before the sensitivity: 12 counts of the mouse and the view is theirs. A knock that shakes the mouse by a few counts does nothing.
- **A fight.** While a beast is on the player no turn begins, and one under way stops. It is not made up for afterwards.
- **The menu** says "Calm camera", without "in flight", as it stops this turn too.

**Partly the check, partly the game.** The check puts eye, player and person exactly in line, but a player who walks straight up to somebody has the same view.

**For the player:** when somebody speaks, the view goes round once, in about half a second, to the side with more room, until it is 36 degrees off the line. A hand on the mouse or the stick stops it, and so does a step. It stays where it is afterwards. If both can be seen already, or there is a wall on both sides, it does not move. **With the calm camera on it never does,** so those players may still have to turn it by hand.
It does this for people with a name, elders, the traveller and townsfolk. Story scenes are not touched.

**The check:** people who say nothing in it are looked at from one side. For those who speak, the game must do it: the check fails if one of them ends up behind the player's back though there was room.
**A slow hand, two checks:**
- Outside Unity, with the class taken from the patched file: a hand of 100 counts a second stops the turn after 0.13 s at 30 to 240 frames a second and at every sensitivity; one of 30 counts after 0.4 s; a knock of up to 8 counts never. The old rule never let go in 9 of the same 12 cases.
- In the folk check: one elder is spoken to twice, the second time with real mouse events at 100 counts a second. It fails if the turn is not over within half a second, and also if no elder could be tried. The fight has no check of its own: read only.

**Frame cost:** next to nothing: one comparison a frame, and two camera searches when somebody begins to speak.
**Files:** `FollowCamera.cs`, `Folk.cs`, `FolkTour.cs`, `Menus.cs`, `Settings.cs` (a comment). **Goes on after `window-through-leaves`, and comes off before it.** In any order with the other waiting drafts tried (`ink-off-knolls`, `tiger-keeps-clear`, `weather-at-once`). Compiled with them on today's files. **Not seen in the game.** It works with `checks-hold-camera` in, which stops only the mouse.
**Can go wrong:** somebody who moves the mouse all the time while talking will hardly ever see the view go round: that is meant. Nobody touches the mouse during the folk check, or its slow hand is not slow.
**By hand:** speak with somebody and move the mouse very slowly; speak and do nothing; read the menu's line.
**Proof:** the folk check with `-shots`: `folk-peiRuolan`, Yan Hongluan, Hua Mian, Wen Shuyi, Xuan Ji.

## The old weather does not travel along: `weather-at-once.patch` (drafted 2026-12-23)
Row 12 of the run list. The weather is told by the website's rule for each land, but the game only ever turned one into the next over 40 s, however one came there. So an array or a ferry took snow along into Red Dust.

**For the player:** after an array, a ferry, a walked road that ends elsewhere, or a save come back to, the new land's own weather stands at once, behind the curtain. Over a border on foot, astride or in the air it changes softly, as today.

**How it tells a jump:** the player was set down more than 30 m from where they were (`Walker.Teleport`) and the land changed within three frames. All these ways go through that one place.

**A second cause, mended too:** the engine's word on the weather did not say which land it was for. Right after a jump the last word is still the old land's, and it would have been taken at once in place of the new one. Now the land goes with it, and a new land is asked about right away and not up to a quarter of a second later.

**What follows it:**
- Mist, wind, wet stones, birds, fireflies and butterflies read the weather itself: nothing to change in them.
- The clouds in the sky took 20 s: now at once.
- The sound of rain and wind took 1 to 2 s: now a fraction of a second, but not cut off.
- People: whoever the rain drives in is already gone when one arrives in rain, and not just setting off. After a jump into the dry they walk out by themselves, as after any rain.

**Files:** `Weather.cs`, `EngineHost.cs`, `Walker.cs`, `Crowd.cs`, `SkyClouds.cs`, `Soundscape.cs`, `WeatherTour.cs`. No shader, no save change, nothing more to draw. A pack only. `-weather` and `violent:` are as before.

**The check:** two new lines at the end of `-savecheck weather`. Snow over the Foothills, let go: after 2 s it must still fall (the soft change). Then a jump to Red Dust: its own weather in full as soon as one stands there, and no snow. **Tried on paper** with the same sums: today's rule fails it, the mended one passes, and so does it fail if the land is not named or if one walks.
**Compiled** with all the other waiting drafts, 0 errors; comes out alone. **Never run in the game.**

**Can go wrong:** at a game's start in the rain the stones are now wet at once, and people indoors at once. The colour of a land's own haze still turns over some seconds after a jump: that is the land's air and not its weather, and is left as it was.
**Look at after a pack:** the check's two lines and `weather-jump.png`. By hand: an array out of rain or snow, listening; a ferry; and once over a border on foot in bad weather, which must stay soft.

## Upper floors nobody can climb to: `tall-houses.patch`, `tall-houses-dust.patch` (kit) and `room-check-start.patch` (the check) (drafted 2026-12-23)
Found from Red Dust's 30 WRONG houses in B1. Worked out on paper from the built scenes' own solid boxes, by RoomCheck's rules. **Not built in Blender, not compiled, not run in Unity.**

**For the player:** in the narrow two-storeyed village houses one can go in, but not up. 104 such houses stand in the lands as built now: Willowmere 27, Mirage 25, Thousand Isles 19, Ghostlight Fens 11, Ember 5, Fallen Battlefield 4, Red Dust 3, Blackwind 3, Kunlun 3, Leviathan Coast 2, Southern Wilds 2. And 9 tall shops: Mirage 5, Venom Jungle 2, Fallen Battlefield 1, Kunlun 1.

**Two causes, both in the model:**
- They all stand at 0.88 of their depth. The front room's table then leaves 0.69 m before the altar on the way to the stair, and a body needs 0.74 m. The table goes 0.27 m further back (`rooms.py`, only in homes with a stair).
- In seven of the tall houses and six of the tall shops the stair stands on the door's side, while the room is laid out for the other side. Whether the door comes left or right is drawn from the name, and nobody looked. Their stair changes sides (`watertown.py`, `landhomes/homes.py`), and the kit's build now stops if it is ever wrong again (`kits.py`).

**Tried:** the mended recipes built with stand-ins and walked at the sizes that stand in the lands (a sample where there are many). `wtDustTallHouse` and `wtLoftHouse` went from failing to every place reached. `wtTallHouse`, `resCommonG`, `resCommonB`, `shopPoorB`, `wtDustShopTall` came out as before. The lands' own `hm*` houses are the same sizes and layout as the dust ones, but were **not** built with the mend themselves.

**What it changes:** only `...Open` and `...Room` models. Closed models and outsides stay. The seats at that table move 0.27 m with it.
**Red Dust and Ember:** the stair one sees in `wtDustTallHouse` is drawn with the room, the stair one stands on is the land's own copy. With the new kit and the rooms made again, but the land not built again, one would see the stair on one side and walk on it on the other. So that part is a patch of its own, **`tall-houses-dust.patch`** (`watertown.py`, and the guard in `kits.py`, which would stop a build without it). It goes in **only when Red Dust and Ember are both built in the same go**, not with Ember alone (B3a). `tall-houses.patch` holds the rest and can go in for B2, each `hm*` set just before its own land is built.
**To build:** the shared kit's two-storeyed homes, and with `landhomes/build_land.py` and `install.py` the eleven lands' own sets. Willowmere, Blackwind, Ember and Red Dust need only the shared kit.

**A land's own set, step by step (Kunlun, for B2).** From the repo's folder in Git Bash, no Unity building and no other kit build running:
1. `git apply unity/out/handover/world-overhaul/prep/faults/tall-houses.patch` (once, before the shared kit is built).
2. Build the shared kit as always, and let it end. It writes `kit.json`, and so does step 5: never both at once.
3. `sh art/blender/landhomes/all.sh kunlun` (Blender; writes only to `art/blender/out/homes-kunlun/`). It must print a `LANDBUILD kunlun` line and no Error. It prints ALLDONE even when a build failed.
4. `python unity/out/handover/world-overhaul/prep/faults/tall-houses-check.py kunlun`. Both `hmKunlunTallHouseOpen` and `hmKunlunShopTallOpen` must say ok. On a WRONG, stop.
5. `python art/blender/landhomes/install.py kunlun`. It must print `joined steamKit_homesKunlun 41 models`.
6. Then the dry run and the land. For Frostpeak the same with `frostpeak`.

**What may differ in the kit afterwards:** `hmKunlunTallHouse` and `hmKunlunShopTall`, only their `Open` and `Room0`, `Room1`; `sets/homesKunlun.json`; Kunlun's rows in `kit.json`. The closed models must not. All 41 files and the sheet `steamKit_homesKunlun.png` are written anew, so compare shapes and not dates: step 4 does that and names whatever else changed. The set in the kit is of 21 December and `homes.py`, `rooms.py` and `kits.py` were changed after that, so something may be named there that is not this patch's: look at it before step 5. If the sheet looks different, look at the houses in the pack.

**The check (`room-check-start.patch`):** eleven houses (ten `resPoorC`, one `shopPoorA`) are WRONG only because the check begins on top of a neighbour's stone foot. If it gets not one step indoors it now begins nearer the door or half a step aside; that one gets out into the open is still asked for. On paper all eleven then reach 6 of 6 places and 12 m out. And a place that is missed is looked for again on a grid of 0.05 m. That is for seven more in Red Dust, squeezed to 0.83 to 0.87 of their **width**: `resCommonG` 2297, 2354 and 2407 E, `resCommonI` 2221 and 2232 E, `shopPoorB` twice at 2309 E. On paper the finer grid reaches every place in all seven; the table's mend does nothing for them. No limit is loosened. It goes on top of lands-13-16's uncommitted `RoomCheck.cs` of 13:40.

**Walked in the game (lands-13-16, 2026-12-23, A5's pack):** all 30, in, to one place or up the stair, and out. 27 pass, the four not settled below among them; only the three `wtDustTallHouse` fail, 1.5 to 1.6 m up the stair. So the fault is older than B1.

**Left as it is, will still say WRONG:** stretched houses, where a bed or seat is just past the check's fixed 1.6 or 1.25 m: three inns and `resCommonG` at 2327 and 2372 E in Red Dust, and the seven wide `wtTallHouse` of Willowmere (6) and Blackwind (1). Four more there are not settled: `resCommonE` 2083, `resCommonI` 2057, `resCommonG` 2226 (the walking body sticks on one way, on paper all is reached) and `resCommonI` 2607.

## The dark hall in Kilnrow's mine (run list 14) `mine-lamps.patch`
**Is one lamp enough? No.** I worked out how much light falls on each thing from the lamps' places and the game's own formula; it fits B1's pictures well (a lit brick top: 109 worked out, 113 in the picture). One lamp by the back wall mends only the two brick stacks there.

| Light that falls on it | Now | One lamp | This patch |
| --- | --- | --- | --- |
| The two stacks at the back, front | 0.10, 0.13 | 0.22, 0.33 | 0.21, 0.30 |
| The burnt bricks at the right, top | 0.14 | 0.14 | 0.34 |
| Jars in the middle of the vault | 0.04 | 0.04 | 0.17 to 0.35 |
| The player's back at the hall's mouth | 0.00 | 0.00 | 0.72 |

**What it does** (`caves.py`, only in `kilnrow`):
- a lamp in front of the back bricks, 1.1 m beside the miner, not over them;
- a lamp in the middle of the vault, between two that hung 11 m apart;
- a small lantern set down against the wall where the way comes into the hall. It is what lights the player's back;
- the hall's right lamp hangs 1.8 m nearer the burnt bricks.

**Clear of things:** the undersides of the hanging ones are 2.0 to 2.1 m over the floor (the player is 1.8). The one set down stands where the roof is only 1.7 m high, so nobody walks there, and it is under the camera. No ore, bricks or jar within 2 m of any. Lanterns stop nobody, here as before.

**Tried:** built with stand-ins, no Blender. Triangles 26,948 before, as in the kit, and 27,464 after. The rock, all 28 solid boxes and all 8 places are the same to the number.

**Not mended:** where the player stands with their back to a wall and the lamp in front, their back stays dark (pictures 5 and 6), as in every mine. The grey cast on dark bricks and jars is most likely the day sky mirrored in them, and it stays: run list 13 as drafted (`960ffb30`) changes only the caves' water. So this patch can go in with or without 13.

**Steps for lands-13-16** (no land build):
1. `git apply unity/out/handover/world-overhaul/prep/faults/mine-lamps.patch`. It keeps the three lines already changed in `caves.py`.
2. Build the kit with `--set caves`. It writes `kit.json` too, so never at the same time as another kit build or an `install.py`. The set holds four mines (Kilnrow, Kunlun, the Battlefield, Soul Valley) and writes all four again. Only `cavern_kilnrow` may differ in shape; no new colour, so the sheet `steamKit_caves.png` should stay as it is.
3. `sync-models.mjs`, then "Ascendant Dao / World / Make the rooms again", then the pack.

**Proof:** `-savecheck under -shots`. `under-redDust-mineKilnrow-3-stand` (the player's back has colour, the burnt bricks are red), `-4-stand` (both stacks at the back plain to see, a lantern above them, not over the miner) and `-6-stand` (the jars' own colours). The line for the Kilnrow diggings must still say PASS, 7 places, and a frame about as long as before (3.2 ms in B1): three more lights.

## The water in the caves shines pale blue (fault 13): `dark-cave-water.patch` (drafted 2026-12-23)
**Seen in pictures:** Soul Valley's stream (`b1/under/under-soulValley-mine-0-arrive`: about 84, 103, 127 in a mine lit by one lamp). The Spring Cave's pool does the same, larger (`a5/under/under-springCave-1-meditate` and `-3-pool`): a flat blue sheet in the dark.

**Cause, from the code and those pictures:** the caves' water wears the ponds' material (`own_pondWater`: Unity's Lit, smoothness 0.9), and Lit mirrors the scene's day sky wherever a thing lies. `DayLight.Apply` darkens light and haze underground, never that mirror.

**Not done the way the run list says** (`RenderSettings.reflectionIntensity` to 0 with `deep`), for two reasons:
- It is not certain to work. In our URP that number is multiplied in only for materials with their reflections switched off (`UniversalRenderPipeline.cs` 2545). For the rest a value from inside Unity is used, and whether the number is in it cannot be read.
- If it works, it darkens carts, rails, timber and tools as well, just when Kilnrow's mine is called too dark (fault 14).

**The mend:** as a cavern comes in, its water alone gets a dark material (`Resources/CaveWater.shader`, put on by `CaveWater.cs`): the pond's own colour, the lamps glinting in it, a little of the lit rock at a flat angle, hardly a ripple, no sky. The ponds' material is not changed, so water outside stays as it is.

**Files:** new `Scripts/Game/CaveWater.cs` and `Resources/CaveWater.shader`, both with their `.meta`; one call in `Underground.cs`; one line in `CavernTour.cs`. No kit, no rooms, no land: a pack only. Nothing in the save.

**The proof:** `-savecheck under -shots`.
1. First once with `-skywater`, which leaves the water as it was: every cavern with water must say FAIL, "its water mirrors the day's sky" (Soul Valley's mine, the shared mine wherever it is used, the Spring Cave, the Hermit's Cave).
2. Then without: none may say it. The line proves only that the material was changed. **How it looks is for the eye:** `under-soulValley-mine-0-arrive` (no pale patch behind the lamp), `under-springCave-1-meditate` and `-3-pool` (dark water with the lamps in it, not a black hole).
3. Any pond outside, as before.
4. Unity's console after the import: no error in `CaveWater.shader`.

**Tried:** `together.cjs` with the seven other drafts still waiting (`ink-off-knolls`, `seen-when-speaking`, `tiger-keeps-clear`, `weather-at-once`, `cloudrest-five`, `grass-trial`, `3-land-beyond`): ALL PASS, and it comes out alone. The shader compiles outside Unity, all passes, with and without lamps. **Not seen in the game, no frame timed.** If it is too dark or too bright: the `0.12` in the shader.

**On the way:** `seen-when-speaking.patch` no longer went on, as a line beside its own in `Settings.cs` has changed since. It is made anew for today's files. The lines it changes are the same as those cleared in `b0adfb50`.

## The town gates (KNOWN-ISSUES, "Part B1") `city-gates.patch`
Four faults named by a sub-agent, each looked for in B1's pictures and in the code. Three are real, one is not.

| | Real? | Why | Mend |
| --- | --- | --- | --- |
| The arch's pale stones stop in mid-wall | yes, `b1/gates/gate-south-out`, `-side` | the band begins where the arch springs, 2.4 m up; the pale foot of the wall ends at 1.1 m | its stones go on down to the foot, with a broader one where the arch springs |
| The name board is blank | yes, the same two | the picture is an empty board, meant for a name that nothing ever put there | dark lacquer in a gilt frame, a gilt sun between gilt lozenges, no words. One model stands in more than one city, so a name would need a model for each or text laid on by Unity |
| White slivers beside the side towers | yes, `gate-south-out`, both sides | the towers' parapet stands 1 m further out than the middle's, and the slot between is open: one sees the hall's plaster through it | a short piece of parapet closes each of the four slots |
| The lantern in the Red Gate stays grey at dusk | **no** | it glows. In all three dusk pictures it hangs behind the dark panel with the player's name, which dims whatever lies behind it: the lantern reads 117, 102, 80, a lit window behind the same panel in another house 119, 114, 87, and that window 250, 239, 186 just below it | none |

**Where they stand:** Cloudrest (`cityGateGrand`), Red Dust City and Cinderforge (`redGate`). No other town has such a gate.

**Kit and a pack only. No land has to be built again for this.** A built land shows the kit's own gate model, and the solid boxes it keeps are the same to the number. The new pieces wear only colours the gates have already, in the same order, at every distance; otherwise a built land would paint them wrongly.
- **Cloudrest, built in B2 with the present gates:** gets the new look from B3a's kit and pack, as it stands.
- **Red Dust and Ember:** both are built again in B3a in any case. That matters: `redGate` is on the set's own sheet (`redland`), which is laid out afresh at every build and may shift. Mirage Sands wears that sheet too (toll fort, red arches, caravanserai, awnings), and is built in B3a as well. No other land does.
- **Stays as it is:** the gates' far model (beyond some hundred metres), which has no board, band or slot worth seeing.

**Tried:** all four models (`cityGateGrand`, `redGate`, each closed and open) built with stand-ins at all three distances, before and after, and looked at. Near model 18,024 to 18,604 triangles, middle 9,294 to 9,730, far one the same. No Blender, no Unity.

**Steps for lands-13-16, in B3a:**
1. After B2's pack, before B3a's kit build: `git apply unity/out/handover/world-overhaul/prep/faults/city-gates.patch`.
2. The shared kit. It must print `SHEET kept as it was`: if not, stop, for the lands already built would wear the old places on a new sheet.
3. The kit with `--set redland`, before Mirage, Ember and Red Dust are built: Mirage comes first of the three. Never two kit builds at once.
4. Mirage, Ember and Red Dust as planned; Azure is not built. Then the pack.
If Mirage, Ember or Red Dust is dropped from B3a, and `materials` in `sets/redland.json` differs from before: put back the old `redland` files and leave the red gates for later. Cloudrest's gates can still go in.

**Proof:** the same views as `b1/gates`: `gate-south-out` (arch down to the foot, the gilt board, no white beside the towers), `gate-south-side` and `gate-north-in`. And one of Cloudrest's gates from the road, to see that a land not built again has them with the right colours. By hand: along the top of a gate's wall, past the four new corners.

## The thin sword's line without dashes: `blade-line.patch` (drafted 2026-12-24)
**Tried in the pack of 24 December, 08:54, and not good:** edge-on the line is still in dashes, on both players. The paper trial below promised a whole line and was wrong again. Why, found later: the line was made wider along the blade's own two sides and not across the picture, so some 24 degrees off edge-on it gained almost nothing and the old dashes stayed. Followed by `blade-bare.patch` (last section).

**Seen** in B2's pack: `gaits-female-way-back-0` and `gaits-male-way-back-0`. The blade is one light line, the ink beside it is broken.

**Cause.** The picture has four samples a point, and the ink is given the farthest of the four (Unity's `CopyDepthPass.hlsl`). A line a point and a half thick covers a whole point only here and there, and only there does the ink see it. The paper trial of `thin-blade` took the nearest of the four, so it promised a whole line. With the farthest it shows the same dashes as the game.

**Change.** The blade brings its own line: drawn once more in the ink's colour, a point wider all round, right behind the steel. One file, `BladeLook.cs`; one more small draw while the sword is out. It uses `SeenFlat.shader`, which is already in the pack. The flying sword gets the line too.

**Needs a pack only.** Tried on paper (`blade-line.png`: columns 1 and 3 as now, 2 and 4 with the patch): a whole line at 6 turns and slopes and 2 distances. Compiled in a private copy with Unity's compiler: 0 errors. **Not seen in the game.**
**Proof after the pack:** the two pictures above; also `gaits-*-flight-3` (the line must not lie over the boots), and one with `-lighter`.

## Ore let into the rock: `ore-in-the-rock.patch` (drafted 2026-12-24)
**Seen** in B2's pack: `under-cloudpiercer-mine-1-ore` and `-2-ore`, `under-frostpeak-mine-1-ore`, `under-mirageSands-mine-2-ore`. The colours are right, but the seams look stuck on.

**Cause.** The lumps are half sunk already (measured on the shared mine: most stand out 0 to 30 cm). What sticks out is the bed, a wider copy of each lump that stands before the wall like a slab. And the ink draws no line for so small a step.

**Change.** The bed becomes a patch that lies on the rock and follows it, its edge turned in. A lump stands out by at most 8 cm and a third of its width. A thin dark line runs where it comes out of the rock. Colours, crystals, carts and heaps stay as they are. One file, `MineOre.cs`.

**The first draft came out for its cost** (`b1cd430f`): 210 to 290 ms in the editor for the shared mine, as one walks up to the mouth. For every lump it asked thousands of the rock's faces, some 230 times over. It was in the pack of 08:54 on 24 December.

**Now, third draft, 24 December.** The rock before each seam is felt out once, onto a net of 5 cm squares, and kept with the mine's shape. Each lump then only reads the net. Nothing is spread over frames, so nothing can pop in. Nothing is worked out in the build either: **a pack only**, no land and no kit.

Timed outside Unity: the real C# on the real mine models, in Unity's own Mono, with small stand-ins for Unity's types. Milliseconds for the whole of `MineOre.Dress`, once warm:

| Mine | Code in the game now | First draft | Now | More than in the game |
| --- | --- | --- | --- | --- |
| Shared mine | 13 to 18 | 353 to 371 | 25 to 32 | about 13 |
| Soul Valley, Gorgehead | 7 to 11 | 170 to 179 | 13 to 18 | about 7 |
| Battlefield, trenches | 8 to 10 | 161 to 168 | 15 to 17 | about 6 |

The very first mine after a start takes longer, as the code itself is made ready: 41 to 45 ms with the code in the game now, 55 with this. So the goal of under 50 ms more is met here. It all falls in one frame, as the ore does today. **Not timed in Unity or in the game.**

**Beds and lines, found by cleanup-1-4 in the first draft; the second had it too.** Each lump's bed and line lay a little further out than the last one's, up to 5 cm by the end, so later beds covered earlier lines. Measuring it showed more: about 4 in 10 points of the visible line lay under a bed, mostly the lump's own. Now all beds lie 8 to 17 mm off the rock and every line 20 mm, and a lump's bed begins at the edge of its line. Measured straight on in the three mines, 9 of 3,006, 7 of 923 and 24 of 1,069 points of the line are still covered, and no line sinks into the rock. The line is thinner than in the first draft.

`ore-in-the-rock.png` shows what the C# makes, without the game's shaders. Top: Cloudpiercer now, first draft, this draft. Then this draft alone: two more seams of Cloudpiercer, two of Gorgehead, two of the trenches. Compiled with Unity's compiler in a private copy: 0 errors. (`ore-in-the-rock-draw.py` belongs to the first draft.) Kilnrow's clay is not touched.

**Cleared by cleanup-1-4, 24 December** (by reading and its own sums on the three models), with `cavern-time.patch`. Its own run of the trial: shared mine 25 to 28 ms against 13 to 15. One thing to look for: a slanted sliver of bed or line where the rock steps, at a few spots in the shared mine. After the review only the patch's line ends changed, so that it touches its own lines and not the whole file; the code it leaves is the same.

**The first draft's look, seen in the pack of 08:54:** good, the ore lies in the rock. Left to better: a few flat lumps lie bare, with no bed, and a few small lumps have their line over the ore. The sketches show the bare lumps in the third draft too.

**To measure:** the time of `MineOre.Dress` in the editor, as for the first draft; and in the pack "set up in" from `cavern-time.patch`.
**Proof after the pack:** the four pictures above, and `under-fallenBattlefield-mine-1-ore` and `under-soulValley-mine-1-ore`. Look for a bed that flickers or dips into the rock.

**Both:** `blade-line` is in since `a59d8416`. `ore-in-the-rock` goes on the files as they are since `b1cd430f`.

## The caves check times a cavern coming in: `cavern-time.patch` (drafted 2026-12-24)
`-savecheck under` times frames only once one is down there, so it could not see the ore's hold-up. Asked for by cleanup-1-4. The game now notes how long a cavern took to set up (`Underground.Took`), and the check adds "set up in N ms" to each line. It times the work itself and not the longest frame, as the land is still loading round it at that moment. It only reports: it fails nothing. To compare, put it in a pack without `ore-in-the-rock` first, or read the shared mine's lines against the caves that are no mines.

**Needs a pack only.** `Underground.cs` and `CavernTour.cs`. Applies alone and with `ore-in-the-rock`. Compiled in a private copy: 0 errors. Not run.

## No line while the sword is thin: `blade-bare.patch` (drafted 2026-12-24)
**The last try at this fault** (the coordinator): if its pictures fail too, it stays as a known small fault.

**Change.** While the blade is less than 2.5 points wide on the picture, it is drawn only after the ink, which then does not see it and draws nothing round it: a plain pale line. From 2.5 points on, all is as in the game now. The hilt keeps its line always. One file, `BladeLook.cs`. A flying sword copied from a drawn one at such a moment gets its own steel back.

**On paper** (`blade-bare.png`; columns B2, the 08:54 pack, this patch; then the same again for a blade lying across the view). The trial now holds the blade as in `way-back-0`, pointing mostly away, and shows dashes for both packs, as their pictures do. With the patch no dark point is left along the blade at 0, 24 and 32 degrees off edge-on. It leaves out the last smoothing of the picture and the sword's true light.

**Needs a pack only.** Compiled in a private copy: 0 errors. Applies with `ore-in-the-rock` and `cavern-time`. **Not seen in the game.**
**Look for, after the pack:** `gaits-*-way-back-0` to `-2` (one calm pale line, still easy to see on pale ground), `-7` and the flight pictures (as before); the line coming and going as the sword turns; the sword's shadow while it is thin; and a thin blade against low mist at dawn, where it could be lost.
**Cleared by cleanup-1-4, 24 December,** by reading only. If the line is seen to blink with the sword held still, let it come back only from about 2.8 points and go at 2.5.

# Round D1, `living-world`

## Sitting on any stool or bench: `sit-anywhere.patch` (drafted 2026-12-25, L3268)
**What the player gets.** Stop beside a free stool or bench, press the use key, and they sit: tea tables in the street, stone benches, stools and benches in houses, inns and halls, the bench of a road shelter. Walking, or the key again, gets them up. It pays nothing and tells the engine nothing; whatever they were doing goes on. Seats to cultivate at are untouched and have the key first.

**How.** New file `Rest.cs`. It needs no list from the builder and no new world: each kind of seat is solid in a box of its own size. In `kit.json` a box of 0.34 x 0.34 x 0.50 is always a stool (1,469 of them) and one 0.30 deep and 0.46 high always a bench. The players have **no sitting clip** (only the townsfolk have), so the legs are bent by code after the resting clip, as in the saddle. The body stays standing beside the seat; only the figure goes over and sits.

**Limits, known.** The key speaks to a person first, so beside somebody at a full table one is asked to talk, not to sit. A seat somebody has is not offered; who comes to their own place while the player sits there gets it, and the player stands up. By a seat the key sits down and no longer calls the mount: a step away it does. Kunlun's and other seats of odd sizes (logs, rocks, chairs of the great) are not in it.

**The expansion (`steam-lore`).** It has no sitting of this kind: its `Acts.Sit` settles to cultivate, kneeling. Its lines and these do not touch in `Acts.cs`. When it is merged, its "Sit down and cultivate" on a stool can be shown by `Rest` too; until then the two stand side by side.

**Files.** `Rest.cs` new; one line each in `Rig.cs` (the key, last before the mount) and `SaveKeeper.cs` (the foot of the screen); a question "is anybody here" in `Crowd.cs`, `Household.cs`, `Doorway.cs`; the check in `ActsTour.cs`. **Base:** today's main; goes on after numbers 1 to 7 of `REVIEW-D1.md` as well. No save, no world build: a pack only.
**Check.** `-savecheck acts -only rest`: a stool of the teahouse and a stone bench: hips on the seat, both feet on the floor, the work goes on, up again without mounting. With `-noseats` both lines must say FAIL.
**Cost.** A look round four times a second, only while they stand still; nothing kept from frame to frame. **Not measured:** compare with `-noseats`.
**Pictures.** `acts-rest-stool-0` to `-2`, `acts-rest-stone-0` to `-2`. Look for: robe through the seat, knees through the table, hands off the thighs, the step across from the body to the seat.

## Mining the ore underground: `mine-below.patch` (drafted 2026-12-25, L3220)
**What the player gets.** In the mines of the lands the seams can be worked by hand like the rocks above, with the land's own ore.

**No new income, and why.** A seam has no id of its own: it goes by the id of a vein of the same ore that the land already has above ground (`spot_<land>_<n>`). To the engine they are one vein, so level, time and yield are the same, and the hand's find is had once in three days **up there or down here, not both**. All seams of one ore in a mine are the same vein. The engine is not changed. Its own test covers it: `places.test.ts`, "one find, however often one comes back to it".

**Left out.** Kunlun's quarry stone and Kilnrow's clay are no ore. One seam of the Battlefield's mine has a miner standing at it. A land with no such vein above gets no seam.

**Also mended for it.** A rock standing straight over a mine was taken for the seam below it, as `GatherNode.By` did not look at height.

**Files.** `Acts.cs`, `Underground.cs`, `MineOre.cs`, `HandScenes.cs`, `GatherNode.cs`, `CavernTour.cs`. **Base:** today's main, with or without the others. No new words, no save, a pack only. Nothing is done each frame that was not before.
**Check.** `-savecheck under`: at each seam one is asked to mine it, by the id of a real vein of that ore; where the level allows it is begun and laid down again; and one is not asked at what is no ore. Without the change every mine says FAIL. The account needs mining open, or only the asking is tried.
**Pictures.** `under-*-mine-*-dig`. Look for: the pick meets the wall, the seam's lumps lie on the rock.

**Both:** apply alone and together, 0 errors with Unity's compiler (game, as in the editor and as packed; the editor's own code was not compiled). **Not run and not seen in the game.**

## Things to look at in the caves: `cave-sights.patch` (drafted 2026-12-25, L3015)
**What the player gets.** In each of the nine caverns there are three to five things the use key looks at or reads: the hoist over the boarded shaft, the wall with a line for every year, the gap the lamps stand before. A short line says what is there. No tale, no find, no pay, nothing kept; on the next way down they are asked again.

**How.** `Stories` gets a second book, `Stories.Below.cs`, by cavern and by the cavern's own plan. A cavern's things are asked as a story's are. Mining, sitting to cultivate, hunting and a drawn sword have the key first. The words name neither ore nor rock where a mine is shared by several lands.

**Files.** `Stories.Below.cs` new; small lines in `Stories.cs`, `Underground.cs` (the cavern's name), and the check in `CavernTour.cs`. **Base:** today's main; goes on before or after `mine-below` and `sit-anywhere`. No save, no world build: a pack only.
**Check.** `-savecheck under`: each thing is asked from beside it, gives its words, and is not asked again at once; under three in a cavern is a fault. With `-noreads` every cavern must say FAIL. It makes the run about four minutes longer.
**Cost.** Up to five distances four times a second, underground only. Not measured.
**Pictures.** `under-*-read-<thing>`. Look for: is the thing named really there in front of them, and do the words fit it. The words were written from the plans the caverns are built by, not from the game.
**Words.** `cave-sights.words.md`, 32 of them.
**Tried.** Alone, with the two above, and on top of numbers 1 to 7: 0 errors with Unity's compiler (game only). Each point has free floor round it by the kit's own boxes (the carved rock itself not checked). **Not run and not seen in the game.**
**Seen beside it, not mended.** `Stories.Look` measures flat, so a surface place's own beat can also be asked by somebody straight below it.

## The trough, the puppet and the plots: `benches-and-plots.patch` (drafted 2026-12-25, L3227, L3228, L3229)
**What was wrong.** In the old pictures (`unity/out/actscheck`) the player crouches at Beast Peak on bare paving, and stands at an empty table for the puppet. The bowl and the puppet are made by the game, but both are small and lie straight before the player, so from behind the player's own body hides them; and between two puppets the table is empty. The two plots by the river stand in knee-high wild grass.

**What the player gets.** A wooden trough beyond the bowl, 1.7 m wide, so it shows on both sides of them; it fills as feed is made. On the puppet table a half-made puppet sits to the right with one arm missing, and the parts still to be fitted lie to the left and go one by one. Round the player's own beds no wild grass grows.

**How.** The trough and the puppet are drawn by code as the other bench things are, only while the player works there, and stop nobody. The grass is sunk by `Grass.shader` in one circle round the beds, which `Fields.cs` sets when the beds come in and takes away when they go: that holds for the far grass and the near grass alike, and changes no land data.

**Files.** `HandBenches.cs`, `Fields.cs`, `Grass.shader`, and the checks in `ActsTour.cs`. **Base:** today's main; goes on with the three above, and its shader line stands clear of the one in `ground-paint`. No new words, no save, no world build: a pack only.
**Check.** `-savecheck acts`: the bench lines for beastTaming and puppetry, and the field. It asks whether the trough and the puppet are there and stand out beside the player, and whether the beds lie in the circle. The check's code is part of the patch; to see it fail, leave `Trough()`, the `propped` lines or `Weed()` out. That the grass is really gone only a picture shows.
**Cost.** One comparison for each point of grass everywhere, and one distance more while the beds are there. **Not measured:** the forest edge before and after.
**Pictures.** `acts-bench_beastTaming-hand1`, `acts-bench_puppetry-hand0` to `-hand4`, `acts-field-0-hand0`. Look for: the trough standing in the yard's gate posts, the puppet's legs through the table, a hand through it.
**Tried.** Alone, with the three above, and on top of numbers 1 to 7: 0 errors with Unity's compiler (game only). `Grass.shader` compiles with Windows' own shader compiler and URP's real files, three variants, `ground-paint` in it too; Unity itself has not compiled it. `land-mends/shader-check.py` passes it as well, with these lines alone. **Read Unity's console after the import.** It has no switch: its cost at the forest edge can only be compared with the pack before. It goes on after numbers 1 to 27 of `REVIEW-D1.md` as well. **Nothing was run or seen in the game.**
**Left.** Beasts eating at the trough and fields elsewhere are the expansion's, as the ledger says.

## The named people through the day: `named-days.patch` (drafted 2026-12-25, L3143)
**What the player gets.** The named people (the wanderers and the rivals, not the sects' elders, whose hours the engine gives) no longer stand on one spot all day. From six to half past nine they are a few steps to one side, by day at their own place, from four to eight a few steps to the other, then at their own place again, and from nine at night they kneel there and cultivate until half past five. They walk between; whoever comes up to them on the way is waited for, and a kneeling one gets up.

**Smaller than the row asks, and why.** The further places are never more than 5.6 m from their own, so they are always where the map and everybody says they are. They are looked for on the ground when it comes in: level, dry, a straight free way, clear of doors, of work places and of the townsfolk's paths. Places across a town would each have to be picked and looked at in the game; that is a thing for D2, if the owner wants it. Where nothing fits, they stay.

**Files.** `Folk.Day.cs` new; five lines in `Folk.cs`; the check in `FolkTour.cs`. **Base:** today's main; goes on with the four above and on numbers 1 to 7. No new words, no save, no world build: a pack only.
**Check.** `-savecheck folk`, the lines "goes ... m from their own place": on foot or unseen, on the ground, under 6 m, and back by ten; at least half of them must have such a day. With `-nodays` that last line must FAIL. It makes the run some minutes longer.
**Cost.** One ray a frame for each that walks, some seconds twice or so a day; the search is done once for each, in the frame they come in, up to 72 tries. **Not measured:** that frame, against `-nodays`.
**Pictures.** `folk-day-<name>` (or as `FolkTour` names its shots: `day-<name>`). Look for: feet that slide while walking, somebody facing a wall, somebody kneeling in the air.
**Tried.** Alone, with the four above, and after numbers 1 to 27 with `benches-and-plots`: 0 errors with Unity's compiler (game only). **Not run and not seen in the game.**

## A second visit: `second-visit.patch` (drafted 2026-12-25, L2912)
**What the player gets.** Whoever comes back to a secret or a hidden place they have found sees a few flat stones standing on one another beside it, which were not there before. It holds for all 48 secrets and the 16 hidden places.

**Why stones and not a line for each.** Forty-eight new lines would be neither few nor free of new lore (rules 2 and 4 of `ROUND-D.md`). Stones say "I have been here" without a word. If the owner wants lines, they can be added place by place in `Stories.Book.cs`.

**How.** New file `Returns.cs`. Whether a place is found is asked of the engine once, when they come within 90 m. What is found on this visit gets its stones on the next, once they have been 115 m away. Nothing is paid, told or saved. The stones stop nobody.

**Files.** `Returns.cs` new; its check in `WonderTour.cs`. **Base:** numbers 1 to 27 of `REVIEW-D1.md`, for the check stands on number 26. No new words, no save, no world build: a pack only.
**Check.** `-savecheck wonders -only return`: in the Foothills, no stones on the visit a place is found, stones on the next. With `-noreturns` the "has its stones" lines must FAIL.
**Cost.** One look through the land's places a second, and at most a few small things to draw. **Not measured.**
**Pictures.** `wonder-return-<place>`. Look for: stones in the way of the path, on a roof or a floor where they look odd, or hidden in high grass.
**Tried.** After numbers 1 to 27, `benches-and-plots` and `named-days`: 0 errors with Unity's compiler (game only). **Not run and not seen in the game.**

## Night animals, a small one behind its parent, and giving way: `herd-young.patch` (drafted 2026-12-25, L3161, L3163, L3165)
**What the player gets.** (1) Nine kinds are about by night and mostly lie down by day: jackal, mirage fox, corpse spider, canopy weaver, shadow tiger, centipede, sand viper and both scorpions. (2) A boar, ram or tusker sometimes (4 in 10) has a small one of its own model. Come nearer, and the grown one turns to you and stands between. If the grown one falls, the small one runs off and is gone once out of sight. (3) A beast the engine calls "far weaker than you" walks out of your way, before you are near enough for it to come or run.

**What stays.** How many can be hunted, from how far off they come or run, their speed, blows, worth and leavings. The small one is not in `Herd.all`: no blow finds it, none comes from it, it is worth nothing. One asleep by day wakes from as far off as one awake.
**What does change a little.** One that gives way moves at 1.2 m a second (walking is 2.4) for 3.5 seconds, then not for 25: at most some 4 m further to walk to a far weaker beast. A grown one with a small one already faces you when the fight begins. Kinds that sleep by day creep up on grazers by day less often.

**How.** New file `Herd.Young.cs`; few lines in `Herd.cs` and `Herd.Life.cs`. Switch: `-plainherd`. No new model (the small one is the same body at half its size), no clip, no words, no save, no world build: a pack only.
**Left out.** Geese and buffalo have no small ones while the owner's answer about calm ones is open. People and lords have no part in any of it.
**Base.** Today's main alone, or after numbers 1 to 37 with `named-days` and `second-visit`: 0 errors either way with Unity's compiler (game only).
**Check.** `-savecheck herdlife -testcultivator -land southernWilds`: one ground there has a kind for each of the three. The lines marked (young), (night) and (way) must FAIL with `-plainherd`. It now takes about ten minutes longer. Also `-savecheck hunts`, for the fights.
**Pictures.** `herdlife-5-between`, `herdlife-6-asleep-at-noon`. Look for: the small one inside the grown one, or its half-size coat looking wrong.
**Cost.** One more beast on some grounds. **Not measured**; compare with `-plainherd`. **Not run and not seen in the game.**

### Mended after the review: `named-days` and `second-visit` (2026-12-25)
- **Trees far off.** Both now ask the wilds' own lists. New `Wilds.Grown` in `Wilds.cs` (it comes with `named-days`): whether a trunk or a stone stands on a straight way, however far off the cultivator is. A morning or evening place, the way to it, and the stones beside a found place all keep clear of them.
- **No answer.** `second-visit` asks the engine again every five seconds while none has come, but not within 20 m of the place, so that a find made on this very visit still gets no stones.
- **Order.** After numbers 1 to 40: `named-days`, then `second-visit` (it needs `Wilds.Grown`), then `herd-young`: 0 errors after each with Unity's compiler (game only). Not run and not seen in the game.
- **Looked for more than once** (`named-days`). The places are looked for only once every tile within 8.6 m of their own place is in. What was not found is looked for again when they next come in, three times in all.
- **Throwaway account only** for `-savecheck wonders -only return`: it finds secrets for good. The head of `WonderTour.cs` now says so.

## Star showers and the autumn moon: `night-sky.patch` (drafted 2026-12-25, L3186)
**What the player gets.** On about one night in nine, when it is clear, stars fall between about ten and three. At the Mid-Autumn Festival the moon is great all night: nearly twice as wide, pale gold, with its dim seas and a ring of light. Looks only: nothing is said, paid or saved.

**How.** New `Heavens.cs` settles once a night what kind of night it is, and gives the sky two numbers (`_Shower`, `_GreatMoon`); `Sky.shader` draws both. Cloud and mist hide the falling stars as they hide the others. The festival is the engine's own (the real calendar, 15 September in 2027), so `src/steam/engine.ts` now tells it in `sky` as `feast`. **The engine's packed script has to be built anew with it**; with an old one there are falling stars but no great moon, and the check says so. Switch: `-noheavens`.

**Base.** Numbers 1 to 40, then `named-days`, `second-visit` (its check stands on that one's). 0 errors with Unity's compiler (game only). `Sky.shader` passes `land-mends/shader-check.py`; Unity's console is still to be read after the import.
**Check.** Vitest, one case, in a copy: `npx vitest run src/steam/engine.test.ts -t "the sky"`: 2 passed; the new one fails without the change. In the game `-savecheck wonders -only sky`; with `-noheavens` it must FAIL.
**Pictures.** `wonder-sky-1-moon-as-ever`, `wonder-sky-2-great-moon`, `wonder-sky-3-falling-00` to `-11`: a falling star has to be seen in one of the twelve.
**Cost.** On most nights and by day two comparisons a point of sky. Under falling stars **not measured**: the check writes a TIME line.
**Not run and not seen in the game.**

## Hammering, arranging goods, guards changing over: `trades.patch` (drafted 2026-12-25, L1521, L1523, L1527)
**What the player gets.** (1) The disciple who already stands at the anvil of the sect's forge beats the iron: seven blows, then a pause, with a hammer in hand and the ring of it from there. (2) Every minute or so a keeper with nobody to serve bends to the goods at their side, lifts something and turns back. (3) At six in the morning and at six in the evening the two guards of a gate walk to each other's post, and half way stop for a word.

**With the motions there are.** The hammer blow is the first cut of the disciples' sword form. On the clip itself (worked out from the model's file, not seen) the hand goes straight up over the head and comes down in front in a third of a second; a hammer's head ends 0.95 m up and 0.74 m ahead, so they stand 0.76 m from the anvil. The player's own hammer is used. Ordinary townsfolk have no such clip, so **Kilnrow and Ember's smiths do not hammer**: that waits for the owner's clip.
**Guards.** The checklist speaks of a second guard who comes and a first who goes home. That needs new people and ways home in the world build; here the two change places instead. It happens only where the ground between them is even and clear, and only when both are drawn.

**What stays.** Nobody new comes and nobody goes. Whoever steps up to a keeper or the smith is turned to and served as ever; a guard on the way waits when somebody stands before them.
**How.** New `Crowd.Trades.cs`; few lines in `Crowd.cs`; `Hammer` and `Clip` may now be used from outside in `HandForge.cs` and `HandSound.cs`. Switch: `-notrades`. No words, no save, no world build.
**Base.** Numbers 1 to 51: 0 errors with Unity's compiler (game only).
**Check.** `-savecheck life` with a save in the Foothills: the lines marked (trades); with `-notrades` they must FAIL. One line holds the smith to 0.76 m from the anvil (0.15 either way) and facing it. **Mended after the review:** a lost line break had put the step to the anvil inside a comment; and a guard who waits on the way is solid again.
**Pictures.** `life-forge-0` to `-5` (does the hammer come down on the anvil, and lie right in the hand?), `life-goods-down`, `life-goods-lift`, `life-guards-meet`, `life-guards-after`. If the blow looks like a sword cut, leave out `Beat` and keep the rest.
**Cost.** For those drawn only; **not measured**. **Not run and not seen in the game.**

## People and beasts with something to do: nine drafts for the pack after F3 (2026-12-27, group 3 of `ledger/NOBODY-HAS.md`)
**For all nine.** Base: main at `5ad4ca4b`. Each applies there alone, and all in the order below; 0 errors after each, game and pack scripts (outside Unity; editor scripts are not touched). No save, reward, damage, price or pace, no model, clip or picture, and **no new words**. Pack only, no land build. On `steam-lore` all but `guards-way-round` apply as they are. **None was run or seen in the game, and no cost was measured.** Order: `beings` first, since every one but `draws-larger` and `guards-way-round` compiles only with it; the rest in any order.

**0. `beings.patch`.** Shared helpers in `Beings.cs`, nothing to see: figures brought in and let go, who is out of sight, the ground under them.

**1. `pens.patch` (L1226, part of L1244).** Three tame beasts in the beast yard of Azure Peak (ram, crane, rabbit) and three in the Myriad Beast sect's kennels (boar, ram, fox). They stand, feed, lie down; one stands at the trough, which the kit's yard already has. They sleep at night, and get up and look at whoever comes close. Not hunted, cannot be struck, give nothing.
- Check `-savecheck lastlands -only pens`; off with `-emptypens` (then FAIL). Pictures `lastlands-pens-<land>-feed`, `-lie`, `-near`. Look for: one standing in the straw, the shelter or the trough.
- They come only out of sight or from 48 m off, so whoever wakes beside the yard sees them after turning away once.

**2. `town-walkers.patch` (L3125, L3499).** Between towns less than a day's walk apart, one leaves each in the morning and comes into the other by the hour's own reckoning. Three more once the land's terror is slain: two together and one alone. They keep to the road, go round what stands on it, step past the player or wait, and stop for a fight.
- **Seven lands have such a pair (11 ways).** The rest have none by their plans: Blackwind Marsh, Cloudpiercer, Fallen Battlefield, Azure Foothills, Ghostlight Fens, Kunlun, Mirage Sands, Southern Wilds and Venom Jungle.
- `Resources/TownRoads.txt` is made by `node unity/tools/town-roads.mjs`. **It must be made again after every land build that moves a road, before the pack**; `--check` says whether it is still right.
- Check `-only walkers`; off with `-nowalkers`. Pictures `lastlands-walkers-<land>` and `-past`. Look for: feet in the road, one walking through a post.
- Not done: nobody goes in at a door. At the end they stand until nobody looks.

**3. `divers-at-work.patch` (L2465).** By the pearl divers' house, morning and afternoon, two in the water: they breathe, tip over, go to the bed and come up some way off, with rings; a third watches from the deck. Not in a storm. Not to be mixed up with `divers-walk.patch` (boards).
- Check `-only divers`; off with `-nodivers`. Pictures `lastlands-divers-breath`, `-over`, `-below`. **Judge the picture first:** there is no swimming clip, the whole body is turned and "Walk" moves the legs. If it looks like a doll, leave it out.
- If the bed there is less than 1.9 m down, there are no divers and the log says so.

**4. `guards-way-round.patch` (L1527).** Where two guards cannot walk straight past each other, they now try a bow of 1, 2 or 3 m out in front of the gate, at the same pace. The check looks at up to eight pairs instead of only the first.
- Check `-savecheck life`, lines (trades); off with `-notrades`. Pictures `life-guards-meet`, `life-guards-after`.
- **Clashes with `steam-lore`** in `Crowd.Trades.cs` and `LifeTour.cs`: there `Posts` is `Gates`, `met` is `worded`, `Posted` is `AtGate`. To be put in by hand when main goes into it.

**5. `herd-apart.patch` (L3456).** Beasts of one ground no longer stand in each other: where two touch, the lighter gives way at 1.1 m a second at most. One that draws back, strikes, rushes, sleeps or is stunned is never moved; one that comes for you is moved only sideways of its way to you.
- Check `-only apart`, then `-savecheck hunts` for the fights; off with `-throughherd`. Pictures `lastlands-apart-<ground>-one` and `-two`.
- What may change a little: two that chase you come side by side instead of as one.

**6. `draws-larger.patch` (L3446).** The snake, the crocodile, the scorpion and the ape draw back further and change their height more. When the blow comes and how far it reaches stay. Three tip as far as before; the crocodile now lifts its head (10 degrees up instead of 3 down).
- On paper, over every body as built: at most 0.31 m of an end in the ground and 5.6 % of its height down in one frame, both as before (limits 0.35 m and 8 %).
- Check `-savecheck hunts`: one new line, which fails with the old numbers. Pictures `hunts-kind-Rear-back`, `-Gape-back`, `-Lift-back`, `-Stamp-back`. No switch: it costs nothing.

**7. `dawn-bow.patch` (L2510).** Before sunrise two stand at the end of Pearl Quay, look over to the island and go down low before it, then get up. Gone by seven. Nothing is said.
- **It is the crouch, not a bow:** ordinary folk have no kneeling and no bowing clip. If it reads as picking something up, it waits for a clip from the owner.
- Check `-only bow`; off with `-nobow`. Pictures `lastlands-bow-down`, `-up`.

**8. `arts-at-nothing.patch` (L3454).** With nobody within ten metres the engine is asked before the movement: an art that needs somebody says so at once in the words it has today; one that mends or strengthens is done, and then they move for it. With an animal between five and ten metres it stays as it was.
- What changes a little: such a mending comes about half a second sooner, and only with nothing near.
- Check `-only atnothing`; off with `-artsatnothing`. Picture `lastlands-atnothing`.

**Back to the ledger.** L3005 (wolves in the den: hunts would have to learn the cavern floor), L2474 (the junks are fixed buildings with solid parts), the rest of L1244 (kit build), L2855.1 (the angry wood: first a picture into the wood, to see what is missing). L3241: the code already turns whoever forges to the anvil (`HandSpots.cs:45`); a picture must say whether the row is still true.

**Mended after the review (2026-12-27).** `beings`, `pens`, `draws-larger`, `dawn-bow` and `arts-at-nothing` were cleared as they are; `guards-way-round` too, with a comment put back in its place. All nine still apply in order; 0 errors with the mends in. Still not run in the game.
- **`herd-apart`:** a beast that is moved aside goes up or down with the ground at once, also when it only stands. `-only apart` now says how far off the ground each is (0.1 m at the most).
- **`town-walkers`:** close before somebody they no longer go on; they step aside where there is room, or stand. Nobody ever goes faster than on foot, also while T hurries the day; whoever falls 20 m behind the hour is gone once nobody looks. The check steps in close before one, and lets the hours run.
- **`divers-at-work`:** at the surface they turn round slowly instead of in one frame. The check measures it.
- **Look at in the pictures:** the pair on the road going round one post (they may come close to each other), and a standing beast that is moved aside with still legs. On a slow machine the line for Rear in `-savecheck hunts` can fail by a hair for the length of the frame, not the pose.

## A second act at eleven secrets: `second-act.patch` (2026-12-27, L2909)
**What the player gets.** Where a secret's own words and its model ask for it, one first digs it out, lifts what lies on it, works a stone loose, or stands still for four seconds and listens. Then comes the search with today's words and today's pay. Five are dug, four lifted, one loosened, one listened at. The other 37 stay at one press; the sea chest keeps its third try.
**What stays.** The engine is asked nothing new; pay, saves and what counts as found are untouched. It takes one to four seconds more, once in a life. Whoever walks off in the middle begins again.
**How.** New `SecondAct.cs`; two lines in `Folk.cs`. The motions are the player's own: kneeling for digging and loosening, the lift, standing. A little earth, snow or sand flies up; sounds the game has. The find looks the same until it is searched: there is no model of it half dug out. With the sword drawn they do not kneel.
**New words:** eleven lines, `second-act.words.md`. **They wait for the owner's yes.**
**Base.** After `beings` and `arts-at-nothing` (its check uses a key press from there). Goes on after the nine above, and prep-code's eleven go on after it; 0 errors with the nine, game and pack scripts. Not compiled together with the eleven. On `steam-lore` the two lines in `Folk.cs` go in by hand: after `said = true;`, and after `if (!B(told, "key")) return false;`.
**Check.** `-savecheck lastlands -only secondact`, **with a throwaway account: it finds secrets for good.** Off with `-onepress` (then FAIL). `FolkTour` and `StoryTour` press once more where a secret asks for it.
**Pictures.** `lastlands-secondact-<secret>-asks`, `-does`, `-found`. Look for: kneeling beside the thing and not in it.
**Cost.** Nothing until one stands at such a secret; **not measured. Not run and not seen in the game.**

**L2898, the hidden masters: not drafted, for the expansion has them.** On `steam-lore` all six stand at their own places with a figure we have, and each opens the website's own page (`src/steam/spots/lands/*.ts`, `serves: ['master']`). Made here as well, there would be two of each.

**All nine cleared (2026-12-27)**, `herd-apart`, `town-walkers` and `divers-at-work` after their mends. The walkers' check now says LOOK when somebody was gone too soon to be judged. `second-act` is still to be read.

**`second-act` cleared (2026-12-27)**, with the story check now doing the first act at every secret it needs. **It is not to be packed before the owner has said yes to its eleven lines.** In the pictures: does the long kneel read as digging? While one listens, the key line may still say "ride" beside one's beast.

## More for people and beasts to do: four drafts (2026-12-27, end of `ledger/NOBODY-HAS.md`)
**For all four.** They go on after `beings`, in any order among themselves; tried after the nine and before prep-code's eleven, and with `second-act`. 0 errors with the nine and `second-act`, and with each of the four taken off from the end; not compiled together with the eleven. No save, reward, damage, price or pace, no new model, clip or picture, **no new words**. Pack only. Shapes are made by code (`HandMesh`). **None was run or seen in the game, and no cost was measured.** Checks: `-savecheck lastlands -only <part> -shots`; with the switch off each must say FAIL.

**The crowd's cost.** `bystanders` is the only one that brings people: one scene at a time, two to five of them. In a town the crowd draws as many fewer (`Crowd.Lent`), and it brings nobody while nine from `beings` and the rest stand somewhere already. The other three bring no person. All sleep when one is far off.

| Patch | What the player sees | Switch, part, pictures | Judge first | Rows |
|---|---|---|---|---|
| `bystanders` | **Show:** before an eating house, 16 to 20 h, most days: a bout with staves on a mat, a bowl for coins, three who watch; no music. **Shrine:** two stand before a land's holy place on some mornings (seven lands), incense before them; standing only. **Road:** once the terror is slain, two with their loads rest and talk where the way to its lair begins. **Pills:** an elder and a disciple before a pill hall by day; every four to seven minutes a puff of coloured smoke over the door, and the disciple hears about it | `-nobystanders`, `bystanders`, `-show`, `-show-bout`, `-pills`, `-pills-puff`, `-shrine`, `-road` | the staff in the hand; whether the mat lies flat; is the puff smoke or steam? | L1797, L3127, L3182, L3501, L3502 |
| `own-things` | 19 of the named have something of their own beside them, taken from what the game says of them already: a zither, gu jars, nine spears, a ledger on its crate. By day 17 of them turn to it now and then and go down to it; whoever comes up has their eye as before | `-nothings`, `belongings`, `belongings-<who>` | things in the ground or in their feet; hands that miss what lies there | L3144, L3145 |
| `dark-back` | As the water by a lair draws back, a long dark back goes across, highest just before the boil begins, and goes down as it boils up: the Coast's is 17 m long and 6.8 broad, the Isles' a shell. It asks for deep water along its whole way first, and is left out where there is no room. The water, the rumble and the silent birds were there already | `-noback`, `darkback`, `darkback-<land>` | does it read as a living thing? The Coast first. The log says where there was no way for it | L2253 |
| `clever-beast` | Southern Wilds, the road by the Elder: tracks cross it, cross back, and the third time come back along it. Whoever has looked at all three and goes back finds a tiger by the first, watching. It goes when one comes near | `-noclever`, `clever`, `clever-track-1` to `-3`, `-watches`, `-goes` | are the prints seen on the road at all? Does the tiger pop up at 70 m, or vanish at 60? | L2848 |

**All four CLEAR on paper (cleanup-1-4, 2026-12-27).** Mended after the reading: the back reckons the water as `Water.shader` draws it, is hidden at both ends and keeps to deep water; the mat comes and goes unseen; tracks are laid again print by print; the checks measure the thing itself and FAIL when they saw nothing. Each of the four also compiles alone on the row before them.

**To know.** People of the show stay when the street takes fright. The elders have no belongings yet: they stand in furnished halls. A tiger that watches looks like one that can be hunted, and it cannot. On Lighter the Wilds have no prints, so nothing leads to it. Nothing says in words that there is anything to find.

**On `steam-lore`:** `dark-back` and `clever-beast` go on as they are. By hand: in `bystanders` the line `int cap = ...` in `Crowd.cs`; in `own-things` one line in `Folk.cs` (`Draw`) and one in `Folk.Day.cs` (`Idle`). It has its own people at some landmarks: look whether two groups stand at one shrine.

**Not drafted; the owner would have to decide:**
- L3005, L3023 (fights below ground): may beasts live and fight in the caverns? It means teaching herds the cavern floor, and what happens to somebody beaten down there. A pack of its own.
- L3174 (a caravan attacked): may there be a fight on a road, and what does helping pay? Without one there would only be stopped wagons.
- L3127, the bow: a bow or kneeling clip for ordinary people; till then they stand.
- L1797, music and tumbling: a sound and clips of the owner's.
