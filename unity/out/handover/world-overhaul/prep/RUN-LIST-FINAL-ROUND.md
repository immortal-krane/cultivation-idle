# The last round, lands 5 to 16: one ordered run list

Written 2026-12-22 evening by `lands-13-16`, on paper while the owner played. **Start nothing until the coordinator says the owner has finished.**
Times are from the logs of 21 and 22 December. *Est.* marks a guess. One pack at the very end, nobody packs before it.

**In short: about 6 hours 20 for steps one to 9 with ten lands, 7 to 8 hours with looking, mending and records.** Without Cloudpiercer, the one land that can wait, about 20 minutes less.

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

## 1. Patches, after step one (10 min, Unity idle)
All in `prep/faults/`. Tried in this order on a throwaway index on 12-22: every one goes on. **Only those marked C have been compiled, in a copy.**

| # | Patch | What the player gets | Needs |
| --- | --- | --- | --- |
| 1 | `leaning-stones` | the Circle's stones are whole | the two `.glb` in step 2 |
| 2 | `coast-backbone` | the leviathan's back is one back | `--set coast` |
| 3 | `jungle-gate` | a bamboo gate under the leaves | `--set wildwood` |
| 4 | `plum-blossom` | plum trees with flowers, not lumps | the plain kit build |
| 5 | `ember-look` (C) | fire, the Colossus, the furnace, the court | `--set ember` |
| 6 | `seat-view` | a seat can keep more trees out of its view | land |
| 7 | `exact-paths` | allows step 3's choice B. Does nothing by itself | land |
| 8 | `long-carts` | no cart lies across a path (Cloudsaddle) | land |
| 9 | `poor-windows-wood` | poor houses glow at night in five lands | land |
| 10 | `rice-water` | rice terraces end in a smooth edge, with less water | land, and see below |
| 11 | `mirage-ride` | Mirage's sand is barer, its border ruins stand clear and are not all one ruin | land |
| 12 | `coast-plan`, `jungle-gate-plan`, `lampwick-lane` | plans | land |

- **`rice-water` is shared code** and unproven. Of the ten lands, all but Ember and the Battlefield have terraces and take it at this rebuild. Dry-run them **with it**; if a kept place moves anywhere, take it out for all and dry-run again. Never swap it between the two Unity runs.
- **Came in while this was written (`887bd37b`), drafted by another session:** `pier-landings` (Coast and Isles plans), `stand-on-planks` (places on piers, shared code), `stories-check-reach` (the story check). Put them after number 12, in that order, then `fens-over-water` and `find-over-water` (`faults.md`, 39): all 19 go on together. `stand-on-planks` needs the same dry-run proof as `rice-water`. Notes: `faults/piers-and-stories.md`. Look at one pier in the game before putting them in.
- Look in `prep/faults/` for anything newer still.

- **Do not apply `ember-plan` or `emberhook-pine`:** both are inside the Ember draft of step 3.
- `pier-lantern` is left out: it needs Blackwind Marsh built too (*est.* +20 min with its checks). Take it only if the coordinator wants that.
- Already in, do not apply: `finds-at-edge`, `bare-bushes`, `wide-models`.
- Then let Unity compile (20 s) and read the console: 0 errors, and nothing about `Fire.shader`, which nobody has compiled.

## 2. Kit, in Blender (about 10 min, *est.*, and 10 min of looking)
1. Copy `inwardCircle.glb` and `weepingStele.glb` from `unity/out/overhaul/n12/mends/` into **both** `art/models/steam/kit/` and `unity/AscendantDaoSteam/Assets/Models/steam/kit/`. `motherTree.glb` is done.
2. One after another, under a minute each: `blender --background --factory-startup --python art/blender/steamkit/build.py -- --set coast`, then `wildwood`, then `ember`. Then the plum tree by the plain build: read the top of `build.py` first, it rebuilds today's kit and is longer.
3. **Look at the pictures now:** the backbone, the bamboo gate, the plum, the Colossus, the furnace, the glass, the pill court. A fault here costs a minute; after the pack it costs an hour and a half.

From here until step 6 is over, nobody packs: Ember's old build with Ember's new kit colours would look wrong.

## 3. Plans and dry runs (about 25 min for ten; 15 with two side by side)
Copy in: `prep/plans/draft-5-14/fallenBattlefield.json` and `emberWastes.json`, over `Assets/World/Regions/`. What they change: `prep/plans/draft-5-14/README.md`.
Dry-run each land (1 to 3.5 min), then `overhaul/n16/cmp.py <land>` and read what moved:

- **Fallen Battlefield, choice B:** also try `fallenBattlefield-paths.json`, footpaths to five wonders. Keep it only if no story place, seat or find moves far. If in doubt, take the plain one.
- **Ember:** the west gate at (4935, -882); `hpHall` within 1 m of where it was, or the pill court stands wrong.
- **Fens:** Lampwick's south lane starts at (-2176, -5146.5). Only the places to stand at the shrine and the Bridge of Lanterns may move, 1.4 and 1.6 m. A new short causeway reaches the shrine's steps.
- **Soul Valley, Venom Jungle, Thousand Isles, Leviathan Coast:** `lands-9-12`'s plans, never dry-run. It should read its own results.
- **Mirage Sands:** `mirage-ride` with its plan. All 66 kept places must stay where they were. Too bare: lower its two `clumps` numbers, 0.72 and 0.78.
- **Southern Wilds:** no plan change. The find fix moved nothing on 12-22; `rice-water` came after that, so run it again.

A plan that fails goes back (`git checkout` of that one file, only if it is yours) and is built as it was, or is left out.

## 4. Bridges (`python batch/chain.py before <lands>`, 4.5 min for three lands, *est.* 12 for nine)
Give it every land of the list. It writes the Unity script; copy the shape of `chain/unity-n16-round1a.cs` (own log, no pack).

## 5. Unity, first run: `lands-9-12`'s four (about 50 min)
| Land | Build |
| --- | --- |
| Venom Jungle | 11.1 |
| Soul Valley | 8.4 |
| Thousand Isles | 6.2 |
| Leviathan Coast (**needed**: on foot nobody can get onto its piers) | 6.2 |
| Join, borders | 4.4 to 7, then 0.5 |
| Checks | 13 for the four |

Read the checks. Mend and rebuild now, not after the pack. Commit.

## 6. Unity, second run: Ember and the Battlefield together (about 1 h 20)
| Land | Build |
| --- | --- |
| **Ember Wastes** | 8.2 |
| **Fallen Battlefield**, straight after | 9, *est.* (6 in older notes) |
| Southern Wilds (its hidden find) | 8.8 |
| Mirage Sands (its hidden find, barer sand) | 6.6 |
| The Fens (**needed**: without it three places fail the check) | 9.0 |
| Cloudpiercer (cart; may be left out) | 8.4 |
| Join, borders | 7, then 0.6 |
| Checks | 21 for the six |

Both runs can be one script, which saves one join (7 min) but gives no stop between them.

**Must hold:** borders 0 steps over 2 cm. People 0 walk into something. Paths 0 cut short in Cloudpiercer and Wilds, and Lampwick's lane clear in the Fens. Ember's gate stands west of Slagfoot. The Colossus "is stood on itself, 14.0 m out front". Open the built scenes and find the moved things **by name**: gate, cart, find models, seats' directions. **On foot or from the built mesh:** no rice water hangs over a bank, and the paths up the terraces still run. Commit and push.

## 7. Before-pictures (10 min)
78 views of the old lands from the owner's copy, `unity/Builds/World-owner-2026-12-22`. Read only, made-up `-account` folder. Can also be done first of all, while nothing else runs.

## 8. The one pack (about 35 min)
1. Anything else that needs only a pack must be in now. Known and not drafted: the fine stepped lines on cave walls (`Cave.shader`, SECOND-LOOK-1-5, evening part). Ask the coordinator.
2. Look for an AscendantDao process no session started. If there is one, wait and tell the coordinator.
3. Copy `unity/Builds/World` beside itself (4.2 GB; 116 GB free). Never touch `World-owner-2026-12-22`.
4. Pack: 1820 s last time.

## 9. The packaged game, one at a time (about 2 h 10 for ten lands)
| Check | Time |
| --- | --- |
| Kept places, `sites` | 1.5 a land: 15 |
| Border and town walks | 1.6 each, 37 of them: 60 |
| Pictures and sheets | 4 to 5.5 a land: 47 |
| Stories of 13 to 16, `story-check.py c1 <land>` | *est.* 10 to 20; no time on record |

`python batch/chain.py after <lands>` runs the first three. The pictures can go first (`--only views,sheets`), so somebody looks while the walks run.
If time is short, border walks can wait where neither land on that road was rebuilt with new ground. With `rice-water` in, every terraced land has new ground.
Look first at: Mirage `dunes`, `tomb`, `columns`, the five `b-` pairs, `m-town-air` (rice); one terrace on foot.

## 10. Look, mend, record (1 to 2 h)
Every picture at full size by the session itself, then blind sub-agents, kept apart in the notes. If the single stories pass: chains C2 and C3. **Not C4.** Then `regions/`, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`, `SESSION-HANDOVER.md`, the notes. Commit and push. Nothing is deployed.

## If the time is less
| Time | Do |
| --- | --- |
| 6 h, and an hour of looking | leave out Cloudpiercer |
| 3.5 h | Ember, the Battlefield, the Fens, the Coast; pack; `sites` and pictures; walks later |
| 1.5 h | step one to step 4 only. Safe to stop after any of them |
