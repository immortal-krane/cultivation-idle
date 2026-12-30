# G1: the order of main's Unity turn

Written 28 December, 03:50, by lands-13-16, without Unity. **Nothing is applied or packed yet.** What goes in and why stands in `NEXT-PACK.md`; this is only the order of the hands. It starts when F3 is judged sound and the coordinator says so. Pause at once if the owner plays.

**In:** the 31 drafts of `NEXT-PACK.md`, part 3. **Out:** the eight whose words the owner has not read (`second-act`, `page-open`, `known-keys`, `bare-screen`, `harbour-bell`, `seat-ground`, `look-into-jars`, `bell-lines`), every land build, every kit build, `steam-lore`. The save stays at 170.

**Checked on 28 December, 03:40:** nothing under the drafts' files changed since they were tried together (`28231a37`), and none of those files has open edits. No draft carries a `.mat`, bought or kit file (`apply.py check`).

1. No Unity, no game, no Blender that works; 6 GB of memory free, C: over 11 GB (37 today). No `Temp/__Backupscenes` in the project.
2. `python out/overhaul/g1/apply.py check`, then `go` (from `unity/`): one commit for each draft, titles in `titles.txt`. It stops at the first that does not fit; `go <name>` goes on from there. A draft that makes trouble for more than ten minutes stays out and goes back to its author.
3. `node unity/tools/town-roads.mjs --check` and `node unity/tools/road-lines.mjs --check`. The tools come in with `town-walkers` and `road-ruts`, so this cannot be done before step 2. On FAIL run it without `--check`.
4. `node unity/tools/sync-shared.mjs --fresh`, then `node unity/tools/shelter-roads.mjs --check`.
   From the pack after G1 on, also `node unity/tools/kit-links.mjs` (structures, `f16c7ef6`; a minute, no Unity, only reads), once no land is being built. It must end with PASS; until the expansion's lands are in main one FAIL is known, the kerb of the Fens' Pool of Lights. LOST, OTHER or SHAPE: send the lines to structures.
5. Open main's Unity (the line in `f3/TURN.md`, log to `F:/AscendantDao-packs/g1-work/unity.log`), wait for `[Claude] connected`, read the console: 0 errors. On a Safe Mode, licence or upgrade question: click nothing, tell the coordinator.
6. Pack, as one call: `EditorApplication.delayCall += () => AscendantDao.EditorTools.BuildPlayer.WorldTo("F:/AscendantDao-packs/World-g1");` A new folder, never `Builds/World`. About 30 minutes (F3: 1784 s).
7. In the log: `[Build] world Succeeded`, 0 errors, no "Shader error". Then `node unity/out/handover/world-overhaul/prep/faults/joined.cjs F:/AscendantDao-packs/World-g1/AscendantDao_Data/data.unity3d`: 2359 scenes, 3145 joined, torn none.
8. Close Unity (`delayCall` Exit 0), see that its process is gone, tell the coordinator, push.
9. Checks, pictures and costs by `NEXT-PACK.md`, parts 3 to 5. A run over 20 minutes with `-only` is played in pieces.

## G1 is packed, 28 December, 05:40

`F:/AscendantDao-packs/World-g1`: 4416 MB, 2123 s, 0 errors, no shader error; 2359 scenes, 3145 joined meshes, none torn. Save version 170. All 31 drafts are in, one commit each (`5cc93c0a` to `9450a91a`); the three road files passed their checks. Unity was closed afterwards. Not yet seen in the game: the first round is `g1/play.sh`, its results go to F: through `out/overhaul/g1-play`.
