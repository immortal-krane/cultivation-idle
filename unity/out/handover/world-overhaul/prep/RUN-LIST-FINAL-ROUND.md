# The last round, lands 5 to 16: one ordered run list

Written 2026-12-22 evening by `lands-13-16`, on paper while the owner played. **Start nothing until the coordinator says the owner has finished.**
Times are from the logs of 21 and 22 December. *Est.* marks a guess. One pack at the very end, nobody packs before it.

**In short: about 7 and a half hours for steps one to 9 with ten lands, 8 and a half to 9 and a half with looking, mending and records.** Without Cloudpiercer, the one land that can wait, about half an hour less.

## What may run side by side
| While this runs | You may also |
| --- | --- |
| Dry runs (paper, about 1 GB each) | run a second dry run in another private copy; look at pictures |
| Blender kit builds | look at pictures, write. One Blender at a time |
| Unity building, joining, checking | look at pictures, read reports, write records. **No Blender** (the build copies the kit as it goes) and **no dry run** if under 3 GB of memory is free |
| The pack | write only. Nothing heavy |
| The packaged game | write, and look at pictures already taken. **One game at a time**, no dry run, no Blender |

Under 1.5 GB of free memory: stop at the next safe point. Edit no script while Unity compiles, builds or packs.

## Step one: open Unity and see that nothing is broken (10 to 15 min, *est.*)
Unity was closed on 2026-12-22 in the evening, at the owner's word, while they play. It closed normally, with no save prompt. **No session opens it.**
1. **The owner** opens the project from Unity Hub, then picks the menu **Ascendant Dao > Connect Claude to this editor**. Edit no script while it opens.
2. The Unity tools answer (`mcp__unityMCP__*`), one editor only.
3. The project compiles: console read, 0 errors. Do this **before any patch goes in**, so an old fault is not taken for a new one.
4. The last build is whole. Fens, Cloudpiercer and Southern Wilds were built and joined 16:04 to 16:49 on 12-22 (`batch/log/batch-n16-round1a.txt`): each has its `Land.asset`, `Heart.unity` and tiles under `Assets/World/Built/`, and the border check still says 386 edges, 0 steps, worst 1.0 cm (half a minute). `git status` shows no built file changed or gone that was there before.
5. If 3 or 4 fails, stop and tell the coordinator. Build nothing on top of it.

Then:
- `git status`: nobody else's edits in the files below. `chain.py` asks for 6 GB of free memory.
- Tell `lands-9-12` you are starting. One session holds the editor for the whole list.

## 1. Patches, in four stages (20 min, Unity idle)
Decided by the coordinator, 2026-12-22. **`lands-13-16` puts in every patch itself.** After each stage: let Unity compile (20 s), read the console, 0 errors, then the next. So a fault can be traced to its stage.
All in `prep/faults/`. This order was tried on a throwaway index on 12-22: all 23 go on, with the three for the granaries (step 1b) 26, with the two for the restaurant 28, and `rice-water` comes out again cleanly. **Only `ember-look` has been compiled, in a copy, and its shader never. Two shaders are new to Unity: `Fire.shader` and `Cave.shader`.**

| Stage | Patches, in order | What the player gets |
| --- | --- | --- |
| **A. Models and plans, no game code** | `leaning-stones` | the Circle's stones are whole |
| | `coast-backbone` | the leviathan's back is one back |
| | `jungle-gate`, `jungle-gate-plan` | a bamboo gate under the leaves |
| | `coast-plan`, `pier-landings` | the Coast's road and colours; one can walk onto 12 piers |
| | `lampwick-lane` | the lane starts beside the house, not in it |
| **B. Small code, each its own part** | `plum-blossom` (now with a line in `FoothillsPlants.cs`) | plum trees with flowers, not lumps, in the rebuilt lands. The other six keep their old plums |
| | `ember-look` | fire, the Colossus, the furnace, the court. Look for `Fire.shader` in the console |
| | `seat-view` | a seat can keep more trees out of its view |
| | `story-seats` (plans; after `seat-view`) | two seats face the Circle and the Mother Tree, as their stories say |
| | `insides-plans` (plans; after `story-seats`; reviewed, goes in with or without step 1b) | the beast tamers get their own hall in Venom; two report lines go |
| | `long-carts` | no cart lies across a path |
| | `poor-windows-wood` | poor houses glow at night in five lands |
| | `mirage-ride` | barer sand, border ruins clear and not all alike |
| | `stories-check-reach` | nothing: the story check flies where it must |
| | `story-spots`, then `story-spots-check` | the beast stays back while one sits at the Mother Tree; "the water is down" is asked on dry ground; Mo Gang is out of the house |
| | `cave-lines` | cave walls without fine stepped lines. Look for `Cave.shader` in the console |
| | `ring-the-bell` (reviewed, no fault found) | one may strike the Bell of Frostpeak, for nothing but its sound |
| | `insides-door` (with step 1b) | the granaries have plank doors, not a hall's lattice |
| | `restaurant-door`, after `insides-door` (with step 1b; **must be in before any land is built**) | Ember's restaurant can be walked into, with a keeper, a cook and guests |
| **C. Places over water, shared** | `stand-on-planks`, `fens-over-water`, `find-over-water` | one stands on planks and floors, not on the sea bed; the shrine's reliquary can be seen and searched |
| **D. Rice water, shared, last** | `rice-water` | terraces end in a smooth edge, with less water |

- **The true order:** stages A, B, C; the kit (step 2); the plans and all ten dry runs (step 3); then stage D, and the eight lands with terraces dry-run again (all but Ember and the Battlefield). Only then step 4.
- **Before stage A,** look at one pier in the packaged game as it is now (5 min): try to walk on from the shore. `pier-landings` was worked out from the ground file, and nobody has seen the fault.
- **`rice-water` comes out for all lands** (`git apply -R`) if it moves any kept place, or if its terraces cannot be walked (the trial in step 5).
- **Do not apply:** `ember-plan` and `emberhook-pine` (inside the Ember draft of step 3); `finds-at-edge`, `bare-bushes`, `wide-models` (in already); `exact-paths` (it would also change four other lands; `faults.md`, 37).
- **Not in this round: `mill-in-canal`.** It needs its own small kit set and Willowmere rebuilt, which comes later with the six lands' granaries.
- **For later:** `pier-lantern`, lanterns that float over the piers. It needs Blackwind Marsh rebuilt.
- **The review is in** (`prep/REVIEW-FINAL-ROUND.md`), and its faults are mended here or in the patches: the plum's name, the reliquary's height, the short run, the plum's build, `cmp.py`, the pier boards, the story check's walking time. All 23 patches and the mends have now had a full read. **No fault is open.** The last one, a tide check that could never pass, was mended in `story-spots-check` (`1c76ad3c`); that mend was read by `lands-13-16`, and all 22 were tried in order again with it. `lowestTide/low` now writes two lines: asked on the shore, and not asked while standing in the water. "LOOK (could not set up)" on the second means it was not tested. **If `stories-check-reach` changes again, try the whole order again.**
- Look in `prep/faults/` for anything newer.

## 1b. A place held for the rooms (before the kit is built)
The owner wants the insides of the buildings finished (`OWNER-DECISIONS.md`, 2026-12-22). **Drafted** by `structures` (`cb948fca`, all steps in `prep/insides.md`): the open granary with steps and a room (`countryStore`, 135 of the 141 shut buildings). The missing sect rooms needed no new rooms, only words in the plans; Ember's are in its draft plan already. **Reviewed and cleared on paper** (`REVIEW-FINAL-ROUND.md`, fourth review), with its one mend in: use `insides-kit.patch` from `6a51374f` or later (`DEEP = -0.65`), not from `cb948fca`. Built in Blender in a private copy and seen. Point 4 below still has to be shown. 77 of the shut granaries stand in the ten lands of this round, 58 in the other six, which get theirs later, together with Willowmere's mill.

**They go in only if all of this is true:**
1. Drafted, and reviewed by `cleanup-1-4`.
2. They look right in the Blender pictures.
3. The outside size and the footprint are the same as today.
4. The dry runs of step 3 show nothing moved.
5. **Added by `lands-13-16`: the six lands left alone stay as they are.** They link today's models. So the open granary and its rooms are models of their own (`countryStoreOpen`, `countryStoreRoom0`, as the other houses have), and `countryStore.glb`, the shared colour sheet and every other shared model come out of the build unchanged. Keep a copy before the build and compare after it; anything else that changed goes back.
6. **Also added:** the granary's floor is 1.3 m up, with a ladder. One must be able to walk up to the door and back down.

**How** (5 min; the models are made already):
1. Apply `insides-kit`, then `restaurant-kit` (as of `6ab24e13` or later), so that a later kit build has them too.
2. The built models lie in `art/blender/out/_insides/out`, made by `cleanup-1-4` from exactly those two patches. Pictures: `prep/structures/granary-built.jpg` and `restaurant-built.jpg`, seen at full size by `cleanup-1-4` and by `lands-13-16`. So no first build and no picture step here.
3. `python unity/out/handover/world-overhaul/prep/insides-take.py art/blender/out/_insides/out`, then the same with `--do`. It must name **four** models. Tried without `--do` on 12-22: right. Then see by `git status` that no other shared model changed. Unity copies the new files itself at the next build.
4. **Build a copy afresh** (`insides.md`, step 2; about 4 min) only if that folder is gone, or if `granary.py`, `eatery.py`, `rooms.py` or `country.py` has changed since, other than by these two patches. The log must say "SHEET kept as it was"; the number of colours after it is no fault.
5. Do not stage `art/blender/out/_insides`; delete it when all is well, that one folder by its full name.
If the granary has to come out, `insides-door` comes out too. `insides-plans` stays, as it does not hang on the granary.

**Staying shut:** five houses in Cloudrest whose doors nobody can reach.

**Ember's restaurant** (decided by the coordinator, 2026-12-22): it keeps its place and its name, and does not become an inn. **Drafted** by `structures` (`86f748e6`; steps in `prep/insides.md`, last part): a restaurant of the kit's own with a room, on the same plot of 18 by 14 m. **Cleared** (`b944763f`, fifth review), with its two mends in. It goes in with the granary, under the same six conditions. Leaving it out breaks nothing.
- `restaurant-door` at stage B after `insides-door`; `restaurant-kit` after `insides-kit`. **Both or neither:** with the models in the kit and no `restaurant-door`, the builder stops.
- After Ember is built: no "still scenery in the city: restaurant 1", and "Check the insides" says `ok` for `restaurant`. In the game: walk in, sit, cook at the free range, see the keeper and the cook, walk out, and go up and down the outer steps by hand, as the check hardly does. Look for flicker round the door posts and the paper slips on the back wall. "The city's restaurant" must be found at the same spot, and a **copy** of a save that had found it must still know it.
- It also changes `Household.cs`, which every teahouse uses: look into one teahouse, its keeper must be as before.

**Proof after the land builds:** the report's lines "insides: ... can be gone into" no longer list `countryStore`; none says "no room for". The menu **"Check the insides"** says `ok` for each `countryStore`; a `WRONG` one probably stands on a steep slope, so write down which. **Not "Check again the insides found wrong":** it skips every hall and granary, because of the bracket in their titles. See that no granary stands within about 2.7 m of a road, as a rider passing there is set down, and that no villager walks through the new steps, which are solid. In the game: walk up into one, turn round, walk out and down, and watch the camera, as the room is the smallest there is.

## 2. Kit, in Blender (about 10 min, *est.*, and 20 min of looking)
1. Copy `inwardCircle.glb` and `weepingStele.glb` from `unity/out/overhaul/n12/mends/` into **both** `art/models/steam/kit/` and `unity/AscendantDaoSteam/Assets/Models/steam/kit/`. `motherTree.glb` is done.
2. One after another, under a minute each: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set coast`, then `wildwood`, then `ember`. Then the plum, which has its own script: `blender --background --factory-startup --python art/blender/steamkit/trees.py -- plumTree`.
3. `node unity/tools/sync-models.mjs`, **before any land is built**. Without it a land gets no plums at all, and its report says `missing plant model trees/plumTree`. See that `Assets/Models/trees/plumTree.gltf` is there and `plumBlossom.gltf` has not changed. Let Unity take them in.
4. **Look at every picture now, at full size, from more than one side:** the backbone, the bamboo gate, the plum, the Colossus, the furnace, the glass, the pill court. A fault here costs a minute; after the pack it costs an hour and a half.
5. **Stop here if the Colossus, the pill court or the backbone looks wrong.** Mend the model, or tell the coordinator. Build no land with it.

From here until step 6 is over, nobody packs: Ember's old build with Ember's new kit colours would look wrong.

## 3. Plans and dry runs (25 min for ten lands, then 20 for the eight with terraces; two side by side saves about a third)
Copy in: `prep/plans/draft-5-14/fallenBattlefield.json` and `emberWastes.json`, over `Assets/World/Regions/`. What they change: `prep/plans/draft-5-14/README.md`.
**First, before any dry run,** keep today's reports of all ten lands: from `unity/out`, copy each land's `<land>-*.txt` into `overhaul/n16/checks-final/`. A copy was made on 12-22 at about 18:00; it is good as long as nothing was built or dry-run since.
Dry-run each land (1 to 3.5 min), then from `unity/out`: `python overhaul/n16/cmp.py --from checks-final <land>`, and read what moved. Without `--from` it uses an older set that lacks five of the ten lands. "NO REPORT FROM BEFORE" means nothing is proven.
`rice-water` leaves fewer wet squares, so field hands and some yard and stall people stand elsewhere. Read the people checks as new, not against the old ones.
What to look for:

- **Fallen Battlefield: the plain plan.** Choice B, the footpaths, is out of this round: its patch would also change four other lands, so a clean dry run of the Battlefield alone proves too little.
- **Ember:** the west gate at (4935, -882); `hpHall` within 1 m of where it was, or the pill court stands wrong.
- **Fens:** Lampwick's south lane starts at (-2176, -5146.5). Only the places to stand at the shrine and the Bridge of Lanterns may move, 1.4 and 1.6 m. A new short causeway reaches the shrine's steps. `seatShrine` turns to the shrine and may shift by up to 8 m from (-3420, -5300); no "no room for" line may name it.
- **Soul Valley, Venom Jungle, Thousand Isles, Leviathan Coast:** `lands-9-12`'s plans, never dry-run. It should read its own results. `seatMother` should stay at (4479.8, -5622.8). `seatCircle`, now at (-2807.2, 2212.6), may shift by up to 8 m, as it is chosen again by its new view. No "no room for" line may name a seat.
- **Mirage Sands:** `mirage-ride` with its plan. All 66 kept places must stay where they were. Too bare: lower its two `clumps` numbers, 0.72 and 0.78.
- **Southern Wilds:** no plan change. The find fix moved nothing on 12-22; the patches since then must not either.

A plan that fails goes back (`git checkout` of that one file, only if it is yours) and is built as it was, or is left out.

## 4. Bridges (`python batch/chain.py before <lands>`, 4.5 min for three lands, *est.* 12 for nine)
Give it every land of the list. It writes the Unity script; copy the shape of `chain/unity-n16-round1a.cs` (own log, no pack).

## 5. Unity, first run: `lands-9-12`'s four (about 50 min)
| Land | Build |
| --- | --- |
| **Thousand Isles, first: the trial for `rice-water`** (two terraces) | 6.2 |
| Venom Jungle | 11.1 |
| Soul Valley | 8.4 |
| Leviathan Coast (**needed**: on foot nobody can get onto its piers) | 6.2 |
| Join, borders | 4.4 to 7, then 0.5 |
| Checks | 13 for the four |

**The trial:** after the Isles are built, stop. Read the built ground of both terraces: water nowhere over a bank, and both paths up no steeper or higher in a step than a walker can take. If not, take `rice-water` out and build the Isles again (6 min lost). Then the rest.
Read the checks. Mend and rebuild now, not after the pack. Commit.

## 6. Unity, second run: Ember and the Battlefield together (about 1 h 20)
| Land | Build |
| --- | --- |
| **Ember Wastes** | 8.2 |
| **Fallen Battlefield**, straight after | 9, *est.* (6 in older notes) |
| Southern Wilds (its hidden find) | 8.8 |
| Mirage Sands (its hidden find, barer sand) | 6.6 |
| The Fens (**needed**: without it three places fail the check) | 9.0 |
| Cloudpiercer (cart). In the round; **the first to drop if time runs short** | 8.4 |
| Join, borders | 7, then 0.6 |
| Checks | 21 for the six |

**Its own script, not joined to the first,** so there is a stop between them. Order: Cloudpiercer last, as it is the first thing to drop.

**Must hold:** borders 0 steps over 2 cm. People 0 walk into something. Paths 0 cut short in Cloudpiercer and Wilds, and Lampwick's lane clear in the Fens. Ember's gate stands west of Slagfoot. In the Fens' `Heart.unity`, `fenUrn`'s `at` and `stand` are at the same height, about 0.87: the game offers a find only within 2.5 m of one's own height. The Colossus "is stood on itself, 14.0 m out front". Open the built scenes and find the moved things **by name**: gate, cart, find models, seats' directions. **On foot or from the built mesh:** no rice water hangs over a bank, and the paths up the terraces still run. Commit and push.

## 7. Before-pictures (10 min)
78 views of the old lands from the owner's copy, `unity/Builds/World-owner-2026-12-22`. Read only, made-up `-account` folder. Can also be done first of all, while nothing else runs.

## 8. The one pack (about 35 min)
1. **The Bell of Frostpeak** is drafted (`ring-the-bell`, `869d937f`; `faults.md`, 42) and went in at stage B: only a compile and this pack, no rebuild of Frostpeak, nothing saved.
   Anything else that needs only a pack must be in now. `cave-lines` and `story-spots` need only the pack, and went in at stage B.
2. Look for an AscendantDao process no session started. If there is one, wait and tell the coordinator.
3. Copy `unity/Builds/World` beside itself (4.2 GB; 116 GB free). Never touch `World-owner-2026-12-22`.
4. Pack: 1820 s last time.

## 9. The packaged game, one at a time (about 3 h for ten lands)
In this order, so faults show early:

| | Check | Time |
| --- | --- | --- |
| 1 | Kept places, `sites` | 1.5 a land: 15 |
| 2 | Stories: `story-check.py c1 <land>` for 13 to 16, then the Coast, the Isles, the Jungle, the Valley and Frostpeak (Mo Gang) | *est.* 20 to 30; no time on record |
| 3 | Pictures and sheets | 4 to 5.5 a land: 47 |
| 4 | Border and town walks | 1.6 each, 37 of them: 60. Look at the pictures meanwhile |
| 5 | `folk/folk-check.py -shots` (two new lines for the bell, and the picture `frostpeak-bell`: does its ring of light lie well on the floor?), `hunts/hunts-check.py`, the same with `-den`, `hunts/faults-check.py` (the burst without enough qi, never proven), caves and perches as on the last pack (`TEST-RESULTS.md`), and an older save opened from a copy | *est.* 30; no times on record |

A check of row 5 that is not run is written down as not run.
`python batch/chain.py after <lands> --only sites`, then `--only views,sheets`, then `--only walks`.
Look first at: Mirage `dunes`, `tomb`, `columns`, the five `b-` pairs, `m-town-air` (rice); `under-mine-3-ore` and one cave far out (cave walls); one icefall in Frostpeak and one lava fall in Ember Wastes, for the same fine lines (`Ice.shader:58`, `Lava.shader:66`; no mend drafted); then on foot one terrace, Tidewatch Pier, and at the Bell of Frostpeak the use key while riding past it (it must still dismount) and calling the beast from the lower terrace; and the way to the Sunken Shrine, where the reliquary must be offered and searched. One near picture of a plum in Willowmere and one in Azure Foothills: they must look as before.
If time is short, walks are what can wait.

## 10. Look, mend, record (1 to 2 h)
Every picture at full size by the session itself, then blind sub-agents, kept apart in the notes. **Story chains C2 and C3 wait for a later pack.** Their patch may go in only after the single stories have passed, and that is known only after this pack. If something else forces a second pack, and the single stories passed, they ride with it. **Not C4.** Then `regions/`, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`, `SESSION-HANDOVER.md`, the notes. Commit and push. Nothing is deployed.

## If the time is less
| Time | Do |
| --- | --- |
| 7 h, and an hour of looking | leave out Cloudpiercer |
| 3.5 h | Ember, the Battlefield, the Fens, the Coast; **no stage D**, as its trial land is not built; pack; `sites` and pictures; walks and row 5 later |
| 1.5 h | step one to step 4 only. Safe to stop after any of them |
