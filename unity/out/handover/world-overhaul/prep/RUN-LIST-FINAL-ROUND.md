# The last round, lands 5 to 16: one ordered run list

Written 2026-12-22 evening by `lands-13-16`, on paper while the owner played. **Start nothing until the coordinator says the owner has finished.**
Times are from the logs of 21 and 22 December. *Est.* marks a guess. One pack at the very end, nobody packs before it.

**In short: about 6 hours 10 for steps 0 to 9 with ten lands, 7 to 8 hours with looking, mending and records.** Without the three least needed lands (Leviathan Coast, the Fens, Cloudpiercer), about 1 hour 10 less.

## What may run side by side
| While this runs | You may also |
| --- | --- |
| Dry runs (paper, about 1 GB each) | run a second dry run in another private copy; look at pictures |
| Blender kit builds | look at pictures, write. One Blender at a time |
| Unity building, joining, checking | look at pictures, read reports, write records. **No Blender** (the build copies the kit as it goes) and **no dry run** if under 3 GB of memory is free |
| The pack | write only. Nothing heavy |
| The packaged game | write, and look at pictures already taken. **One game at a time**, no dry run, no Blender |

Under 1.5 GB of free memory: stop at the next safe point. Edit no script while Unity compiles, builds or packs.

## 0. Before anything (5 min)
- Unity answers (`mcp__unityMCP__*`; on 12-22 at 17:30 it refused calls). If not, the owner clicks **Ascendant Dao > Connect Claude to this editor**. Never start a second editor.
- `git status`: nobody else's edits in the files below. Free memory over 6 GB is what `chain.py` asks for.
- Tell `lands-9-12` you are starting. One session holds the editor for the whole list.

## 1. Patches (10 min, Unity idle)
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
| 10 | `coast-plan`, `jungle-gate-plan`, `lampwick-lane` | plans | land |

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
- **Fens:** Lampwick's south lane starts at (-2176, -5146.5). No kept place should move.
- **Soul Valley, Venom Jungle, Thousand Isles, Leviathan Coast:** `lands-9-12`'s plans, never dry-run. It should read its own results.
- **Mirage Sands, Southern Wilds:** no plan change. Tried on 12-22: nothing moves but the find's model.

A plan that fails goes back (`git checkout` of that one file, only if it is yours) and is built as it was, or is left out.

## 4. Bridges (`python batch/chain.py before <lands>`, 4.5 min for three lands, *est.* 12 for nine)
Give it every land of the list. It writes the Unity script; copy the shape of `chain/unity-n16-round1a.cs` (own log, no pack).

## 5. Unity, first run: `lands-9-12`'s four (about 50 min)
| Land | Build |
| --- | --- |
| Venom Jungle | 11.1 |
| Soul Valley | 8.4 |
| Thousand Isles | 6.2 |
| Leviathan Coast (may be left out) | 6.2 |
| Join, borders | 4.4 to 7, then 0.5 |
| Checks | 13 for the four |

Read the checks. Mend and rebuild now, not after the pack. Commit.

## 6. Unity, second run: Ember and the Battlefield together (about 1 h 20)
| Land | Build |
| --- | --- |
| **Ember Wastes** | 8.2 |
| **Fallen Battlefield**, straight after | 9, *est.* (6 in older notes) |
| Southern Wilds (its hidden find) | 8.8 |
| Mirage Sands (its hidden find) | 6.6 |
| The Fens (lane, windows; may be left out) | 9.0 |
| Cloudpiercer (cart; may be left out) | 8.4 |
| Join, borders | 7, then 0.6 |
| Checks | 21 for the six |

Both runs can be one script, which saves one join (7 min) but gives no stop between them.

**Must hold:** borders 0 steps over 2 cm. People 0 walk into something. Paths 0 cut short in Cloudpiercer and Wilds, and Lampwick's lane clear in the Fens. Ember's gate stands west of Slagfoot. The Colossus "is stood on itself, 14.0 m out front". Open the built scenes and find the moved things **by name**: gate, cart, find models, seats' directions. Commit and push.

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
If time is short: Mirage and Wilds changed one model each, so their walks can wait.

## 10. Look, mend, record (1 to 2 h)
Every picture at full size by the session itself, then blind sub-agents, kept apart in the notes. If the single stories pass: chains C2 and C3. **Not C4.** Then `regions/`, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`, `SESSION-HANDOVER.md`, the notes. Commit and push. Nothing is deployed.

## If the time is less
| Time | Do |
| --- | --- |
| 5 h, and an hour of looking | leave out the Coast, the Fens and Cloudpiercer |
| 3.5 h | Ember, the Battlefield, Soul Valley, Jungle; pack; `sites` and pictures; walks later |
| 1.5 h | steps 0 to 4 only. Safe to stop after any of them |
