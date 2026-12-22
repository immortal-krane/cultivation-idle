# Faults that belong to no single land: ten drafts

Drafted 2026-12-21 and 22 against the working files. Others apply them: see the git log and `git status` for which are in. No change to the save's shape.

Sections 1 to 6 are the first six drafts. Sections 7 to 9 are the three the owner said yes to on 2026-12-21. Section 10 is the shared names, which the owner said yes to on 2026-12-22.

**Checked, 1 to 6:** each patch passes `git apply --check` alone, and all six together. All six together compile with Unity's own compiler (6000.6.7f1, Game and Editor, outputs outside the project): 0 errors, and the same warnings as without them.
**Checked, 7 to 9:** each applies alone, and all nine apply together in two different orders. All nine together compile with Unity's own compiler (outputs outside the project): 0 errors, no new warnings.
**Checked, 10:** see its section.
**Not checked:** nothing has been run or seen in the game. No land was built.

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

## Already closed, or waiting for a rebuild
- **"Found from too far off", 13 places:** no patch. The list in `SECRETS.md` says the opposite: the place to stand was *outside* the finding distance. `Folk.Reach` now also counts standing at the builder's spot. The bell under the ice and the turtle island are found from their shore, about 62 to 64 m off, because nobody can walk to them.
- **No way home:** the uncommitted `FoothillsWays.cs` should cover Azure's 3, Cloudpiercer's 1 and Venom's 7, and probably Mirage's porter, at their next rebuild. **Southern Wilds' porter** (8796 E, -4055 N) may stay: the nearest village is 888 m off in a straight line and the search stops at 1,100 m of walking. Read the `homes:` line after each rebuild before writing more code.

## Found on the way: Pearlhaven has no boat to the divers
The Isles report says "a landing under water: isleDivers". The plan's spot (`[9200.8, -2135.1]`) is about 1 m off the west edge of Pearl Quay, so that landing is never made, and the divers' boat back finds none and turns round.
Suggested for the Isles plan: `"at": [9203.4, -2135.1]`, on the planks. Not in a patch, and not tested; the report line should go at the next rebuild. The same number is in `prep/plans/thousandIsles.json`.

## The three questions, answered
On 2026-12-21 the owner was asked about safe perches, the warning before a blow, and which land the save counts a walker in. The answer: "yes to all three, use your recommendations". They are sections 7, 8 and 9. For the third that means "only finds count on foot": not hunts, and the save's land stays.
