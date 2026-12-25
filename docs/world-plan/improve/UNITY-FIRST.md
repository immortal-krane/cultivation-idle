# The world expansion's first turn in Unity

Written 25 December 2026, for the overhaul's coordinator to read before the editor is opened. The owner allowed Unity "between the overhaul's
turns" (OPEN.md). Editor and Blender open only on the coordinator's word, are closed when the turn is over, and nothing is deployed or merged
into `main`. What to look at in each land is in `BUILD-ORDER.md`; how to try each new system is in `CLIENT.md`. This page is only: how we
begin, how long it takes, and how we go back.

**Read and agreed by the coordinator the same day, with changes that are worked in here. Nothing opens or is copied before it writes that C2b's checks and
frame times are through, and the overhaul may need the editor first.**

## Where it is built

In a project of its own, `.claude/worktrees/world-save/unity/AscendantDaoSteam`. The main folder's project, its built lands and its packs are
not touched. That is also the way back: close the editor, and nothing of the overhaul has changed.

The worktree has the code, plans, model masters and sounds. It lacks what git ignores. **Measured on 25 December, about 55 GB free on C:**

| Missing | How | Size |
| --- | --- | --- |
| `Assets/Models` (with its `.meta` files) | copy from main, then `node unity/tools/sync-models.mjs` for the new ones | 1.4 GB |
| `Assets/World/Bought`, `Assets/Sounds/.../nps-*` | copy from main; never into git | small |
| `Library` | copy from main on the coordinator's word, into `F:\AscendantDao-expansion\Library`, with a junction to it from this project. A small write shows whether it lands on F: | 15.7 GB, on F: |
| `Assets/World/Built` | not copied: the two lands of this turn are built here. All sixteen come to 13.9 GB in main | 1 to 2 GB |
| `StreamingAssets/shared` and `engine` | `node unity/tools/sync-shared.mjs --fresh` | small |
| `Packages/manifest.json` finds the bridge four folders up | a folder link `.claude/worktrees/unity-packages` to `Project/unity-packages` | none |

F: has 402 GB free. **Packs go to `F:\AscendantDao-expansion\Builds`.** Only that one folder is made on F:, and nothing else there is touched. So C: keeps about 38 GB even
with all sixteen lands, and no older pack has to go: the owner said to leave them.

## Before the editor opens: two locks

1. **The owner's own save.** This branch writes saves 171 and 172, and by itself the game opens slot 0 in the folder named after the product.
   So the worktree's product name becomes "Ascendant Dao (expansion test)", in `ProjectSettings.asset` and in `Editor/ProjectSetup.cs`, which would
   set it back. Then play mode and every pack have a folder of their own. **This change is never committed.** Every check gets `-account <test folder>` as well.
   Two things hold it: `Editor/TestCopyLock.cs` stops play mode and packing in this folder while the name or the saves' folder is the game's own, and
   `node unity/tools/test-name-check.mjs` before every commit refuses the test name.
2. **Memory.** One land at a time (Unity fell over at about 13 GB with four). At least 6 GB stays free; under that, the step waits.
   No game check, no Blender and no other editor runs beside it.

## The first small piece

Azure Foothills, because everybody begins there and the world cannot be joined without it, and Willowmere, because it has the Tipsy Heron, Willow Staff
Hall and the goose drover, the places the owner knows best.

| Step | Time |
| --- | --- |
| 1. The copies and the two locks (no editor yet) | 15 to 30 min |
| 2. Open with `ConnectClaude.Run`; import the new models and the 31 voices; 0 errors in the console, or stop here | 20 to 60 min, a guess: never done |
| 3. Blender: **not in this turn.** The character models finish first, and it comes on a word of its own. `NO MODEL YET` is fine for a first look | none |
| 4. `LandBuild.BuildLand("azureFoothills")`, then `"willowmere"`; read each report for `NO MODEL YET`, `NOT PUT DOWN`, `STOPPED` | 7 to 12 min each |
| 5. Join; check the borders, roads and lone places | about 6 min |
| 6. Check the insides, with `LandCheck.Id` set for each land | about 10 min |
| 7. In play mode with a test cultivator: the inn's rooms and cellar, a bout and the posts at the Hall, one page with eight rows, one course, one tide or swim | 45 min |

**Step 1 is done** (25 December, 05:17). The copy of `Library` ended at 05:17:36, and main's editor opened at 05:18:21. Both sides had 37,400 files and
15,742,711,130 bytes, the state after the pack C2b. Unity writes `ArtifactDB` and `SourceAssetDB` through memory, so size and time alone do not prove it.
**So at the first opening** read the log for `corrupt`, `ArtifactDB`, `SourceAssetDB`, `checksum`, and for an import of everything. If one shows: close our
editor, ask the coordinator, and copy `Library` once more while main's editor is closed. Do not mend it.

**About three hours.** It can be left after any step, as each ends saved. A pack of these two lands comes in a second turn, if step 7 is good. Times of
steps 4 to 6 are the overhaul's own, from its lists. Nothing is ever copied into main's `Assets/World/Built`, and main's project is not opened.

**The first pictures**, at full size, beside the same spots in today's game: the Tipsy Heron inside and out, Willow Staff Hall, the goose drover.

**A point to measure, the start of the packed game.** The engine file grew from 5.3 to 12.8 MB. In Node, which has the same V8, it takes 0.4 to 0.7 seconds to load in
place of 0.26, and holds 55 MB in place of 22. In the game itself it is to be measured before and after, on the same pack settings.

**Stop and report** at the first of these: an error in the console that is not ours to mend in ten minutes; a land that builds to `STOPPED`; under
6 GB of memory; under 15 GB of disk; or the coordinator's word.

## After that

1. A pack of the two lands (about 40 min for the whole world, less for two), then the tour of the places (`CLIENT.md`, "The tour") and frame times in quiet.
2. Venom Jungle: the deepest hole, the steepest steps, the swamp.
3. The other thirteen, one or two a turn, in the order of `BUILD-ORDER.md`: about 25 minutes a land with join and checks, so some six hours, and looking on top.
4. The insides, the map, all sixteen joined, one whole pack, every check.

Each turn begins with the newest `main` merged into this branch and its tests run, so that nothing the overhaul mended is lost.
**What cannot be known before step 2:** whether 846 kit models and the new code come in without a fault. It was compiled with Unity's own compiler and never opened.
