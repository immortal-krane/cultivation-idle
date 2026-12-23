# Review of the last round's 19 patches

2026-12-22, `cleanup-1-4`. By reading only: patches, live code, models' code, plans and reports. **Nothing was compiled, dry-run, built or seen.** Run list as of `d58cd08f`. Real faults only, worst first.

**Where it stands:** all faults found are mended on paper, 11 and 12 in the second review at the end included. After `01ba7f2f`, faults 1 to 5 are mended in the patches and the run list, and 6 to 10 are mended, written into the list or left out. I read each mend against the code and found nothing wrong. Still only on paper: not compiled, dry-run, built or seen. What follows is the review as it was found.

## Mend before the round

### 1. The new plum breaks the plums in every land that is not rebuilt
**Mended in the patch, `e64da539`** (read, not compiled or built): the new tree is its own model, `trees/plumTree`, and only a land built from now on uses it. Lands left as they are keep the old plum. Fault 4 still stands, with the new name.
`plum-blossom`, run list steps 1 and 2.
- **Cause (read in the built files).** A built land points straight at the shared plum mesh, and keeps its own size and place for it (`FoothillsWildsDraw.cs:78-93`; `Built/willowmere/Heart.unity` holds the link and the fixed numbers). The old model is 1 unit high with its middle at 0. The new one is about 5.5 high with its foot at 0, and its mesh has a name where the old one has none.
- **Player sees**, in lands left as they are: near plums gone if the mesh's inner id changes, or about five times too big if it does not. Which of the two is a guess; neither is right. Far off, the old picture stays.
- **Where:** Willowmere plants plums by its plan and Azure Foothills by the code. The other four old lands hold the same link; I did not count their plums. A land of the ten that is dropped has it too.
- **Mend, one of:** leave the plum out of this round; or give the new tree a new name that only rebuilt lands use; or rebuild every land that has plums. Making it 1 unit high would not mend the id.
- **No check catches it:** the run looks only at the ten rebuilt lands. Whatever is chosen, take one near picture of a plum in Willowmere and in Azure.

### 2. The shrine's reliquary can be seen, but still not searched
`find-over-water`, `FoothillsSites.cs:436`; the game's rule is `Folk.cs:270`.
- **Cause (read).** The game offers a find only when its written place (`at`) is within 2.5 m of the player's height. The patch moves the model and the spot to stand, but `at` stays on the lake bed at -2.33 m. On the shrine's floor the player is at about 0.87 m: 3.2 m apart.
- **Player:** stands before the reliquary and is offered nothing. The Fens story that ends on finding it (`Stories.Book.cs:331`) cannot end.
- **Mend:** in `PutSites`, a `secret` with a `floor` gets the floor's height for `at` as well as for `stand`. Leave landmarks as they are.
- **Caught only** by the Fens story check in step 9, after the pack. Look earlier: in the built `Heart.unity`, `fenUrn`'s `at` and `stand` must be within 2.5 m in height.

### 3. The short run puts `rice-water` in without its trial
Run list, "If the time is less", 3.5 h row.
- It builds the Coast and the Fens, which both have terraces, but not the Isles, where the trial is.
- **Mend:** in that row leave out stage D, or build the Coast first and hold the trial there (10181 E, 1118 N).

### 4. The plum step names the wrong build
Run list step 2.2. "The plain build" of `build.py` does not make trees, and rebuilds the whole kit.
- **Right (`faults.md` 29):** `blender --background --factory-startup --python art/blender/steamkit/trees.py -- plumTree`, then `node unity/tools/sync-models.mjs`. The second is missing from the list. Without it Unity keeps the old tree, and nothing says so.
- Only if the plum stays in at all (fault 1).

### 5. `cmp.py` stops on five of the ten lands
Run list step 3; `unity/out/overhaul/n16/cmp.py:5,13`.
- It opens `checks-before/<land>-report.txt` without asking if it is there. There is none for Venom Jungle, Soul Valley, Thousand Isles, Leviathan Coast or Mirage Sands, so the proof that no kept place moved cannot run for them.
- The five that are there date from 15:54, before the builds of 16:04, so they show those changes again.
- **Mend:** before the first dry run, copy today's reports and checks of all ten lands into `checks-before/`.

## Only if choice B is used

### 6. `exact-paths` does change other lands
`LandPlaces.cs`, `Exactly`. Its note says "changes nothing until a plan asks". Ten places already ask, and are ignored today:
- Mirage: `queensWatcher`, `kingsDial`, `buriedCaravan`. Wilds: `elderOfTrees`, `stoneRing`, `watchersTree`. Isles: `lighthouseStele`. Venom: `mothersNest`, `hangingGarden`, `hollowTree`.
- **What goes wrong:** each may get a new trail cut to it. Seats, herbs and finds are chosen by their distance from a road, so kept places in four lands can move, also at a much later rebuild.
- The run list rightly leaves it out. **If it ever goes in,** give it a word of its own (for example `"trail"`) and use that in `fallenBattlefield-paths.json`. A clean dry run of the Battlefield alone does not clear it.

## Smaller

7. **`rice-water` deals the villagers afresh.** `faults.md` 32 says no shared dice are thrown. The field hands pick from the list of wet squares (`FoothillsVillagePeople.cs:77-83`), which is now shorter, and the same dice then place yard and stall people. No kept place or save hangs on them. Read each land's people checks as new, not against the old ones.
8. **New boards lie level with the old at 11 piers.** `pier-landings` overlaps each wooden pier by 1.5 m at exactly the same height, so the boards may flicker there. Likely, not seen. Lower those landings' `deck` by 0.02. Pearl Quay is not affected. **Mended in the patch, `590b4a17`.**
9. **"The Unpainted Boards" may still fail its check, though mended.** The check walks for 6 s at 2.4 m/s, 14.4 m at best (`StoryTour.cs:123`), and has 13 m to go. If it fails, try it by hand before blaming the pier. **Mended in `590b4a17`:** the check now walks for 9 s.
10. **Not in step 9:** the checks for hunts, people, caves and perches, and opening an older save. Ten lands are rebuilt, and these ran on the last pack. The burst without enough qi (`faults-check.py`) is also still unproven. Add them, or write down that they were not run.

## The five questions
1. **Kept places, dice, saves.** No patch touches the save. `pier-landings`, `fens-over-water` and `coast-plan` add ways or change ground, so they can move kept places in their own lands; only the dry run can say. `rice-water` changes heights only inside terraces, which can still sway a seat chosen for its view: dry-run Azure, Red Dust, Blackwind, Frostpeak and Kunlun too when they are next rebuilt.
2. **Stuck, in water, falling.** `rice-water`: the middle of both paths keeps today's height rule, and every wet square beside lower ground is banked up first. I found no way for water to hang. `stand-on-planks`: works only where a plan says `"floor"`, four places in all (Tidewatch Pier, the shrine, the pool, the Bridge of Lanterns). Every other pier, boardwalk and bridge stays exactly as it is.
3. **Order.** No two patches fight over the same lines in the listed order. `find-over-water` needs `stand-on-planks`, and the list has that right.
4. **Causes.** They hold by reading, except `find-over-water`, which cures half (fault 2). Still guesses, and their notes say so: that a flyer is offered the wreck's step, and that the tamer's story then plays. That nobody can walk onto the piers is measured, not seen; the list has a look first.
5. **Steps:** faults 1, 3, 4, 5 and 10.

`seat-view`, `poor-windows-wood`, `long-carts`, `leaning-stones`, `coast-backbone`, `jungle-gate` and its plan, `lampwick-lane` and `mirage-ride`: no fault found. `ember-look`: its C# and shader looked through, no fault found; its models' shapes were not checked.

## Second review: the four late patches, and the mends (as of `1b32d155`)

Also by reading only, with numbers taken from the built lands. One real fault, in a check. This replaces the quick read.

### 11. The new check for the lowest tide can never pass
**Mended in the patch, `1c76ad3c`** (read, not compiled or run): it wades out and must not be asked there, then stands on the shore and must be asked. If it never gets its feet wet it says LOOK, not PASS. What follows is the fault as it was found.
`story-spots-check`, the search for dry ground (`hit.point.y > s.at.y + 2f`).
- **Cause (read in the built Coast).** The search skips any ground more than 2 m above the gate's own written height. That height is the sea bed's, -5.96 m (`Built/leviathanCoast/Heart.unity`, `hpDrownedGate`). So only ground below -3.96 m would do, and all of that is under water.
- **What goes wrong:** it always says "NO dry ground before hpDrownedGate" and fails. Nothing is wrong for the player: a false alarm after the pack, on a story that works.
- **Mend:** stand at the gate's own `stand` and do not walk up. It is on the shore, 28 m off and inside the 40 m. Its height is 0.067, so the game's own rule (`dry`, no more than 0.1 m of water) counts it as dry. If the search is kept, measure against `s.stand.y`, and start it at the stand's height.

### 12. Smaller: "the seat stays" is not certain for two seats
**Mended in the run list, `1912ee45`.**
`story-seats` (`seatCircle`) and `fens-over-water` (`seatShrine`). Both are searched for again within 8 m, and the choice goes by the view, which now points another way (`LandPlaces.cs:248-256`). So each may shift by up to about 8 m. That does no harm to a story or a save.
- **Mend in the run list, not the patch:** accept up to 8 m, and see that no "no room for" line names a seat. A narrower search is worse: if it found no way to its one spot, it would throw the dice again and move the places after it.
- `seatMother` is chosen without regard to the view, so it stays unless no way reaches it from its new back side.

### Do the check patches pass by testing less?
No.
- **9 s of walking, not 6:** the check itself was wrong. A player has no time limit there, and one held up on the way still fails.
- **"Flown over" at the wreck:** only for that one step, by the owner's decision, tried on foot first and written in the result. It is set down over the wreck, so the flight out from the shore is not tested.
- **A need in another land:** it goes there and searches as a player would. If that fails it says so, and the step still fails.
- **The lowest tide:** the rule in the game changed, so the check had to. Since `1c76ad3c` it also tries that somebody standing in the water is *not* asked, so it now tests more than before.

### The rest, found sound
- **`story-seats`:** Soul Valley and Venom Jungle are both among the ten lands. The number of dice thrown stays the same as long as each seat finds a place. The cleared view over the Circle covers the thirteenth stone, but that stone is placed from the Circle, not by search, so it stays. Trees and clearings close by may change; the dry run shows the clearings.
- **`story-spots`:** touches no save and needs only the pack. Mo Gang's old spot is inside a house (0.0 m, by the built walls). The new one is 3.2 m from the nearest wall or fence, but at the edge of the path to the bell hall, so villagers may brush by. The beast's waiting ends on rising, on leaving the land and at the end of the game; only one beast is ever out.
- **`cave-lines`:** the cause fits the code, and the new sum does not grow with the distance from the world's middle. The floor is unchanged, and nothing else used the line taken out. `Ice.shader:58` and `Lava.shader:66` hold the same old sum, as the note says: look at one icefall and one lava fall far out in the pictures of this pack.
- **Mends read again:** `590b4a17` (all 11 landings are 2 cm lower, Pearl Quay as it was), `e64da539` (the plum) and `1b47e716` (only fits the 9 s). No fault found.

## Third review: `ring-the-bell` (as of `869d937f`)

By reading only, with places taken from the built Frostpeak. Not compiled, not run. **No fault found: it may go in at stage B.**

- **Does it swallow another prompt?** No. Boats, hunts, crafts and stories are asked before it. Folk comes after it, but the press looks again at that moment whether Folk, a story, a craft or a hunt is asking, and leaves the key to them.
- **Does it swallow mounting?** Only where the bell is offered: on foot, sword away, on the upper terrace, within 8 m of the bell's middle. There the key rings and never calls the beast. A rider's key still dismounts. Everywhere else no wonder answers `Ask`, so the key does what it did.
- **Is it ever hidden by somebody else's line?** Not found. In the built land no kept place, person or path point lies within 14 m of the bell, and people talk from 2.7 m.
- **Its line at the foot of the screen:** drawn last in the frame, and only when nobody else is asking. It is cleared only if the line is still its own.
- **The place:** the built bell stands at -4150.34, 171.96, -2959.93, so the upper floor is at 179.16. The patch reckons with 179.2 and allows 1.7 m; the lower terrace is 3.6 m down, so it is not offered there. The rim hangs 3.7 m over the floor, so one can stand beneath it.
- **The ring of light** grows to 11 m and the terrace is 11.2 m to its edge, so it stays on the floor. Whether it looks right needs the picture.
- **The hours** still strike as before, and by hand it waits until they are done. Nothing is saved or paid.
- **The check** tests what a player does: offered, one stroke, none at once, offered again. It does not try the key while riding, or the beast called from the lower terrace: try both by hand once.
- It applies to today's scripts on its own, too.

## Fourth review: the open granary (`cb948fca`, `insides.md`)

By reading and arithmetic only: nothing built, compiled or run. **Cleared for step 1b once mend 13 is in.** Everything else is sound or is a thing to look at.

### 13. The step inside the door is too close under the lintel
`granary.py`, `DEEP = -0.9`.
- **Cause (worked out from the walker's own size: 1.8 m, radius 0.35, skin 0.04, step 0.3).** The 20 cm step stops the body when its middle is 0.20 m past the lintel's inner face, so its head is still partly under the lintel. There it can rise 0.18 m, and it needs 0.16. That leaves about 2 cm. The search copied from the room check does not see this: it looks at places to stand, not at the rise between them.
- **What could go wrong:** the player sticks on the step in all 135 granaries, or bumps the lintel when running out. Not proven: by the sum it just passes.
- **Mend:** `DEEP = -0.65`. The body is then clear of the lintel before it meets the step (0.45 m past it) and can rise the full 0.3. The room's floor follows the number by itself, and no furniture stands there. The door leaves gain 25 cm too (question 3).
- **Proof:** "Check the insides" walks a real body in and out, so it will show either way.

### The four questions
1. **The ramp, 38.5 degrees against 40: enough.** The slope collider is made from exact corners. The builder makes the granary at 4 by 4 m and never stretches it (`Raise`, `NamedPick`; a `land` model's height is always 1), so the angle stays. The game's walker and the check's have the same 40. Doorway raises it to 50 only inside, which the ramp does not need.
2. **The sill 20 cm under the floor: nothing breaks.** `Inside` looks 0.4 m over the feet, so sill and floor both count. "Shut" fills the doorway from sill to lintel. The door opens from 3.2 m, which takes in the foot of the steps. The room check looks for the place at the true floor's height. `FloorOf` gives people's paths the sill's height, 20 cm low, but nobody lives there.
3. **The leaves: right.** Each is 0.55 m, hung on its own side, and both swing inward. At 84 degrees the tip is 5 cm short of the raised floor today, 30 cm after mend 13. At the hinge a leaf may cut some 5 mm into the cheek board, hidden by the post. The other halls' leaves come out as before.
4. **The order of rows in `kit.json`: not relied on.** Models are found by name. Where the builder does pick from the list, it takes only houses, shops and stalls, and the two new rows are neither. Rooms go by the number in their name. The next whole build will write the rows a little earlier in the file, with no effect.

### Also checked
- **The private build is private.** `build.py` run from the copy finds the repo for its shared parts, but writes to `_granary/out`, never to `art/models`.
- **Two files are called `granary.py`** (`art/blender/granary.py` is the web game's). `build.py` looks in its own folder first, so it takes the right one. Anything new that imports these parts must keep that order.
- All three patches go onto today's files by themselves. The three words name rooms that are in the kit: `beastHall`, `dorm`, `scriptures`.
- Nobody is put in the room: it has no bed, seat or named place.

### To know at the check
- **Use "Check the insides", not "Check again the insides found wrong".** The second cuts the name at the first bracket, and a hall's or granary's title has one, so it would skip them all. An old fault, not this draft's.
- **A rider passing within about 2.7 m of a granary is set down,** as at any house one can enter. New for granaries; see that none stands that close to a road.
- **The steps are solid, the ladder was not.** See that nobody of the village walks through them.

## Fifth review: Ember's restaurant (`86f748e6`, `insides.md`)

The code was read; no Unity, nothing compiled or walked. The model was then built in Blender at the owner's word (see "Built" below).

### 14. People walk through the open door leaves
`eatery.py`, `room()`, `way`: its second point is 1.0 m past the wall.
- **Cause:** the leaves are 1.48 m wide and swing inward, so their tips stand 1.57 m past the front of the wall, at 1.32 m to each side. A guest turns aside at 1.0 m. The way to the left tables crosses the last 30 cm of the leaf, the way to the right table the last 12. The teahouse's people turn at a point where their line clears the leaf.
- **It is only to look at.** A leaf stops nobody, so the player and the checks pass either way.
- **Mend:** `WALL + 1.0` becomes `WALL + 2.3`. All lines then pass the tips by 0.35 m or more, and no table or stool stands near the new point.

### 15. The door posts flicker where the rail meets them
`eatery.py`, `restaurant()`: the rail's front face stands 1.2 mm before the red post's, on a patch of 15 by 14 cm each side of the door. The brown sill also shows through the post's foot.
- **Mend:** the post's front from `yw - 0.12` to `yw - 0.15`, the lintel's from `yw - 0.13` to `yw - 0.16`.

### The four questions
1. **The size: right.** The old model measures 10.19 by 9.10 m, so on 18 by 14 it is drawn at 1.538, and the new one at 0.9995. If the builder ever turned the front to the plot's short side, it would come out at 0.89, even in all directions, with a doorway of 2.75 m: still sound. `HeightOf`, which would stop on a missing kit variant, is not reached. Its walls are found through `within`, so the plot's 18 m is never taken for the house's width.
2. **The people: right.** The teahouse's counter already asks for `teaMaster` and its range for nobody, so it gets the same people from the same draws. The cook has a place of their own (`own`), which is asked before the seats are counted out. `Workplace` skips the first range because it asks for somebody, and takes the second. Both looks are in Ember's crowd.
3. **Starting on the porch: does no harm, but the steps are then hardly checked.** The search does go down the steps, as it must get 12 m away from the house. No body walks them there and back, though. `RoomTour` starts on the top step. The steps are 18 cm high and 28 cm deep, which the walker climbs. Try them once by hand.
4. **Flicker and touching: only fault 15.** The kitchen wall's end is inside its post, and no beam meets it. The paper slips stand 4 mm before a wall post: look at them from across the room.

### To know at the check
- Its title has a bracket, as the teahouse's has, so "Check again the insides found wrong" skips it. Use "Check the insides".
- The weather and craft tours take the first or nearest teahouse, and a restaurant now counts as one. Both places they stand at are free in it.
- `restaurant-door` must be in before any land is built with the new models in the kit, as `insides.md` says.
- The two kit patches and the two door patches go onto today's files in the order given.

## Built in Blender and judged (2026-12-22, 19:13)

| Building | Verdict |
| --- | --- |
| Raised granary, `countryStore` | **cleared** |
| Ember's restaurant, `restaurant` | **cleared**, with mends 14 and 15, which are in `restaurant-kit.patch` since `6ab24e13` |

- **Pictures:** `structures/restaurant-built.jpg`, `structures/granary-built.jpg`. Building, room and open door leaves together, at a walker's eye height. The colours of wood, wall and tile are flat stand-ins: Unity's own materials are not in them.
- **The copy:** `art/blender/out/_insides/out`. Built from `insides-kit` and `restaurant-kit` as they now stand. Its `eatery.py` differs from the patch's only by a comment. The real kit was not written.
- **`insides-take.py`, tried without `--do`:** the sheet lies as it did, the closed granary is unchanged, four models named. The build log says "SHEET kept as it was; 377 colours would have moved", so the second half of that line is not 0. The kept sheet is what counts.
- **Seen, restaurant:** the front wall meets the tiles, the chimney comes out behind the ridge, dishes stand on the tables, the curtains hang behind the lanterns, the leaves open clear of tables and stools. Lanterns hang 2.3 m over the floor.
- **Seen, granary:** steps meet sill and stone, no gap at the let-down floor, the cats' hole is dark, sacks and bins stand on the floor, the ladder meets the hatch. The lamp hangs over the bins, not where one walks.
- **Not seen:** flicker (a still picture cannot show it), the real walker, the game's camera, Unity's materials, the people. Those stay with step 5 of `insides.md`.
- `build.py`'s own room picture shows only the granary's ceiling. To see inside a room, use pictures like these.
