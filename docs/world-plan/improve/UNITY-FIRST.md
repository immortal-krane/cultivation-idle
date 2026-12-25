# The world expansion's first turn in Unity

Written 25 December 2026, for the overhaul's coordinator to read before the editor is opened. The owner allowed Unity "between the overhaul's
turns" (OPEN.md). Editor and Blender open only on the coordinator's word, are closed when the turn is over, and nothing is deployed or merged
into `main`. What to look at in each land is in `BUILD-ORDER.md`; how to try each new system is in `CLIENT.md`. This page is only: how we
begin, how long it takes, and how we go back.

## Where it is built

In a project of its own, `.claude/worktrees/world-save/unity/AscendantDaoSteam`. The main folder's project, its built lands and its packs are
not touched. That is also the way back: close the editor, and nothing of the overhaul has changed.

The worktree has the code, plans, model masters and sounds. It lacks what git ignores. **Measured on 25 December, about 55 GB free on C:**

| Missing | How | Size |
| --- | --- | --- |
| `Assets/Models` (with its `.meta` files) | copy from main, then `node unity/tools/sync-models.mjs` for the new ones | 1.4 GB |
| `Assets/World/Bought`, `Assets/Sounds/.../nps-*` | copy from main; never into git | small |
| `Library` | copy from main **while main's editor is closed**: it saves importing over 4,000 models anew | 15.7 GB |
| `Assets/World/Built` | not copied: the two lands of this turn are built here. All sixteen come to 13.9 GB in main | 1 to 2 GB |
| `StreamingAssets/shared` and `engine` | `node unity/tools/sync-shared.mjs --fresh` | small |
| `Packages/manifest.json` finds the bridge four folders up | a folder link `.claude/worktrees/unity-packages` to `Project/unity-packages` | none |

After this turn about 30 GB is free. **All sixteen lands and a pack (4.6 GB) here would leave about 12 GB.** Before that, some of the older packs in
`unity/Builds` should go. They are the overhaul's: they or the owner decide, not this session.

## Before the editor opens: two locks

1. **The owner's own save.** This branch writes saves 171 and 172, and by itself the game opens slot 0 in the folder named after the product.
   So the worktree's product name becomes "Ascendant Dao (expansion test)", in `ProjectSettings.asset` and in `Editor/ProjectSetup.cs`, which would
   set it back. Then play mode and every pack have a folder of their own. **This change is never committed.** Every check gets `-account <test folder>` as well.
2. **Memory.** One land at a time (Unity fell over at about 13 GB with four). At least 6 GB stays free; under that, the step waits.
   No game check, no Blender and no other editor runs beside it.

## The first small piece

Azure Foothills, because everybody begins there and the world cannot be joined without it, and Willowmere, because it has the Tipsy Heron, Willow Staff
Hall and the goose drover, the places the owner knows best.

| Step | Time |
| --- | --- |
| 1. The copies and the two locks (no editor yet) | 15 to 30 min |
| 2. Open with `ConnectClaude.Run`; import the new models and the 31 voices; 0 errors in the console, or stop here | 20 to 60 min, a guess: never done |
| 3. Blender, only if the word covers it: the sets `undergrounds`, `underworks`, `dustthings`, `farthings`, `junglethings` | 20 to 40 min |
| 4. `LandBuild.BuildLand("azureFoothills")`, then `"willowmere"`; read each report for `NO MODEL YET`, `NOT PUT DOWN`, `STOPPED` | 7 to 12 min each |
| 5. Join; check the borders, roads and lone places | about 6 min |
| 6. Check the insides, with `LandCheck.Id` set for each land | about 10 min |
| 7. In play mode with a test cultivator: the inn's rooms and cellar, a bout and the posts at the Hall, one page with eight rows, one course, one tide or swim | 45 min |

**About three hours.** It can be left after any step, as each ends saved. A pack of these two lands comes in a second turn, if step 7 is good. Times of
steps 4 to 6 are the overhaul's own, from its lists.

**Stop and report** at the first of these: an error in the console that is not ours to mend in ten minutes; a land that builds to `STOPPED`; under
6 GB of memory; under 15 GB of disk; or the coordinator's word.

## After that

1. A pack of the two lands (about 40 min for the whole world, less for two), then the tour of the places (`CLIENT.md`, "The tour") and frame times in quiet.
2. Venom Jungle: the deepest hole, the steepest steps, the swamp.
3. The other thirteen, one or two a turn, in the order of `BUILD-ORDER.md`: about 25 minutes a land with join and checks, so some six hours, and looking on top.
4. The insides, the map, all sixteen joined, one whole pack, every check.

Each turn begins with the newest `main` merged into this branch and its tests run, so that nothing the overhaul mended is lost.
**What cannot be known before step 2:** whether 846 kit models and the new code come in without a fault. It was compiled with Unity's own compiler and never opened.
