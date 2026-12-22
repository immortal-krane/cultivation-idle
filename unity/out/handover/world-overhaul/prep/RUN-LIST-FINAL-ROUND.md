# The last round, lands 5 to 16: one ordered run list

Written 2026-12-22 evening by `lands-13-16`, on paper while the owner played. **Start nothing until the coordinator says the owner has finished.**
Times are from the logs of 21 and 22 December. *Est.* marks a guess. One pack at the very end, nobody packs before it.

**In short: about 7 hours for steps one to 9 with ten lands, 8 to 9 hours with looking, mending and records.** Without Cloudpiercer, the one land that can wait, about 20 minutes less.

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
All in `prep/faults/`. This order was tried on a throwaway index on 12-22: all 22 go on, and `rice-water` comes out again cleanly. **Only `ember-look` has been compiled, in a copy, and its shader never. Two shaders are new to Unity: `Fire.shader` and `Cave.shader`.**

| Stage | Patches, in order | What the player gets |
| --- | --- | --- |
| **A. Models and plans, no game code** | `leaning-stones` | the Circle's stones are whole |
| | `coast-backbone` | the leviathan's back is one back |
| | `jungle-gate`, `jungle-gate-plan` | a bamboo gate under the leaves |
| | `plum-blossom` | plum trees with flowers, not lumps |
| | `coast-plan`, `pier-landings` | the Coast's road and colours; one can walk onto 12 piers |
| | `lampwick-lane` | the lane starts beside the house, not in it |
| **B. Small code, each its own part** | `ember-look` | fire, the Colossus, the furnace, the court. Look for `Fire.shader` in the console |
| | `seat-view` | a seat can keep more trees out of its view |
| | `story-seats` (plans; after `seat-view`) | two seats face the Circle and the Mother Tree, as their stories say |
| | `long-carts` | no cart lies across a path |
| | `poor-windows-wood` | poor houses glow at night in five lands |
| | `mirage-ride` | barer sand, border ruins clear and not all alike |
| | `stories-check-reach` | nothing: the story check flies where it must |
| | `story-spots`, then `story-spots-check` | the beast stays back while one sits at the Mother Tree; "the water is down" is asked on dry ground; Mo Gang is out of the house |
| | `cave-lines` | cave walls without fine stepped lines. Look for `Cave.shader` in the console |
| **C. Places over water, shared** | `stand-on-planks`, `fens-over-water`, `find-over-water` | one stands on planks and floors, not on the sea bed; the shrine's reliquary can be seen |
| **D. Rice water, shared, last** | `rice-water` | terraces end in a smooth edge, with less water |

- **The true order:** stages A, B, C; the kit (step 2); the plans and all ten dry runs (step 3); then stage D, and the eight lands with terraces dry-run again (all but Ember and the Battlefield). Only then step 4.
- **Before stage A,** look at one pier in the packaged game as it is now (5 min): try to walk on from the shore. `pier-landings` was worked out from the ground file, and nobody has seen the fault.
- **`rice-water` comes out for all lands** (`git apply -R`) if it moves any kept place, or if its terraces cannot be walked (the trial in step 5).
- **Do not apply:** `ember-plan` and `emberhook-pine` (inside the Ember draft of step 3); `finds-at-edge`, `bare-bushes`, `wide-models` (in already); `exact-paths` (only with choice B).
- **For later:** `pier-lantern`, lanterns that float over the piers. It needs Blackwind Marsh rebuilt.
- **Before stage A, read `prep/REVIEW-FINAL-ROUND.md`:** `cleanup-1-4` is checking the patches on paper. Not there yet when this was written. Its real faults change this list. Look in `prep/faults/` for anything newer, too.

## 2. Kit, in Blender (about 10 min, *est.*, and 20 min of looking)
1. Copy `inwardCircle.glb` and `weepingStele.glb` from `unity/out/overhaul/n12/mends/` into **both** `art/models/steam/kit/` and `unity/AscendantDaoSteam/Assets/Models/steam/kit/`. `motherTree.glb` is done.
2. One after another, under a minute each: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set coast`, then `wildwood`, then `ember`. Then the plum tree by the plain build: read the top of `build.py` first, it rebuilds today's kit and is longer.
3. **Look at every picture now, at full size, from more than one side:** the backbone, the bamboo gate, the plum, the Colossus, the furnace, the glass, the pill court. A fault here costs a minute; after the pack it costs an hour and a half.
4. **Stop here if the Colossus, the pill court or the backbone looks wrong.** Mend the model, or tell the coordinator. Build no land with it.

From here until step 6 is over, nobody packs: Ember's old build with Ember's new kit colours would look wrong.

## 3. Plans and dry runs (25 min for ten lands, then 20 for the eight with terraces; two side by side saves about a third)
Copy in: `prep/plans/draft-5-14/fallenBattlefield.json` and `emberWastes.json`, over `Assets/World/Regions/`. What they change: `prep/plans/draft-5-14/README.md`.
Dry-run each land (1 to 3.5 min), then `overhaul/n16/cmp.py <land>` and read what moved:

- **Fallen Battlefield: the plain plan.** Choice B, `fallenBattlefield-paths.json` with `exact-paths`, is skipped unless there is time for its own dry run and that is clearly clean: no story place, seat, find or war piece moved.
- **Ember:** the west gate at (4935, -882); `hpHall` within 1 m of where it was, or the pill court stands wrong.
- **Fens:** Lampwick's south lane starts at (-2176, -5146.5). Only the places to stand at the shrine and the Bridge of Lanterns may move, 1.4 and 1.6 m. A new short causeway reaches the shrine's steps. `seatShrine` stays at (-3420, -5300) and turns to the shrine.
- **Soul Valley, Venom Jungle, Thousand Isles, Leviathan Coast:** `lands-9-12`'s plans, never dry-run. It should read its own results. Two seats must stay where they are and only turn: (-2807.2, 2212.6) in the Valley, (4479.8, -5622.8) in the Jungle.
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

**Must hold:** borders 0 steps over 2 cm. People 0 walk into something. Paths 0 cut short in Cloudpiercer and Wilds, and Lampwick's lane clear in the Fens. Ember's gate stands west of Slagfoot. The Colossus "is stood on itself, 14.0 m out front". Open the built scenes and find the moved things **by name**: gate, cart, find models, seats' directions. **On foot or from the built mesh:** no rice water hangs over a bank, and the paths up the terraces still run. Commit and push.

## 7. Before-pictures (10 min)
78 views of the old lands from the owner's copy, `unity/Builds/World-owner-2026-12-22`. Read only, made-up `-account` folder. Can also be done first of all, while nothing else runs.

## 8. The one pack (about 35 min)
1. Anything else that needs only a pack must be in now. `cave-lines` and `story-spots` need only the pack, and went in at stage B.
2. Look for an AscendantDao process no session started. If there is one, wait and tell the coordinator.
3. Copy `unity/Builds/World` beside itself (4.2 GB; 116 GB free). Never touch `World-owner-2026-12-22`.
4. Pack: 1820 s last time.

## 9. The packaged game, one at a time (about 2 h 30 for ten lands)
In this order, so faults show early:

| | Check | Time |
| --- | --- | --- |
| 1 | Kept places, `sites` | 1.5 a land: 15 |
| 2 | Stories: `story-check.py c1 <land>` for 13 to 16, then the Coast, the Isles, the Jungle, the Valley and Frostpeak (Mo Gang) | *est.* 20 to 30; no time on record |
| 3 | Pictures and sheets | 4 to 5.5 a land: 47 |
| 4 | Border and town walks | 1.6 each, 37 of them: 60. Look at the pictures meanwhile |

`python batch/chain.py after <lands> --only sites`, then `--only views,sheets`, then `--only walks`.
Look first at: Mirage `dunes`, `tomb`, `columns`, the five `b-` pairs, `m-town-air` (rice); `under-mine-3-ore` and one cave far out (cave walls); then on foot one terrace, Tidewatch Pier, and the way to the Sunken Shrine.
If time is short, walks are what can wait.

## 10. Look, mend, record (1 to 2 h)
Every picture at full size by the session itself, then blind sub-agents, kept apart in the notes. **Story chains C2 and C3 wait for a later pack.** Their patch may go in only after the single stories have passed, and that is known only after this pack. If something else forces a second pack, and the single stories passed, they ride with it. **Not C4.** Then `regions/`, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`, `SESSION-HANDOVER.md`, the notes. Commit and push. Nothing is deployed.

## If the time is less
| Time | Do |
| --- | --- |
| 6.5 h, and an hour of looking | leave out Cloudpiercer |
| 3.5 h | Ember, the Battlefield, the Fens, the Coast; pack; `sites` and pictures; walks later |
| 1.5 h | step one to step 4 only. Safe to stop after any of them |
