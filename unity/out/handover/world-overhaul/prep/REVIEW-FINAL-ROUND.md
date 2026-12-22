# Review of the last round's 19 patches

2026-12-22, `cleanup-1-4`. By reading only: patches, live code, models' code, plans and reports. **Nothing was compiled, dry-run, built or seen.** Run list as of `d58cd08f`. Real faults only, worst first.

**Where it stands, after `01ba7f2f`:** faults 1 to 5 are mended in the patches and the run list, and 6 to 10 are mended, written into the list or left out. I read each mend against the code and found nothing wrong. Still only on paper: not compiled, dry-run, built or seen. What follows is the review as it was found.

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

**The four that came in during this review** (`cave-lines`, `story-seats`, `story-spots`, `story-spots-check`): read once, more quickly. No fault found. `story-seats` and the turned `seatShrine` search again within 8 to 12 m, so those seats can shift a few metres; the list already asks the dry run to show they did not.
