# F3: the order of main's Unity turn

Written 27 December by lands-13-16, without Unity. **Nothing here is applied or built yet.** Unity opens only after the expansion says its own is closed. Pause at once if the owner plays.

## The lands, in this order

| | Land | Why now | What must not change |
| --- | --- | --- | --- |
| 1 | Venom Jungle | bark on the Mother Tree and the hollow tree | 157 buildings, 139 doors |
| 2 | Southern Wilds | bark on the Elder and the Watcher's tree; the hunters' hoard can be seen | 122 buildings, 92 doors |
| 3 | Azure Foothills | the way to the east gate's guardroom is open; the forge's light | 1349 buildings, 1064 doors |
| 4 | Mirage Sands | ridges at the lake, green trees at two edges; the watcher's jar can be seen | 331 buildings, 262 doors |
| 5 | Fallen Battlefield | the sword that did not rust stands where one searches | 81 buildings, 89 doors |
| 6 | Blackwind Marsh | the shrine's offering jar likewise (28 m off today) | 156 buildings, 119 doors |

5 and 6 are my own proposal: about 10 minutes of building each, for a find that cannot be found by sight. They are the first to be left out if time is short. Kunlun, Red Dust and the Coast have the same fault but their finds can be seen from where one stands or nearly so: with their next build.

**Not in this turn:** the plans in `prep/d2` (they need `land-stands.patch`, which does not fit main, and code for `"after"`); the hunting grounds of beasts that swim; the Frog Pools; the Cloud Pine; bare shores; the Hanging Garden's rock wall.

## What is taken from steam-lore

It is not merged. Nothing here touches the save (170 stays).

| Piece | Whole or part | How |
| --- | --- | --- |
| `art/blender/steamkit/bridges.py`, the "quay" lines; `art/models/steam/kit/kit.json`, the one entry of `bridge_avenueEW` | part | `f3/bridge-quay.patch` |
| `art/models/steam/kit/bridge_avenueEW.glb` | whole file | `git show steam-lore:<path>` into place, 601,860 bytes |
| `LandGorge.cs`: `RidgesNow`, and `EvenStart` only as its helper, never for laying a mound | part | `f3/ridges-now.patch`; called in `FoothillsPlaces.cs` after the planned places, as main has no `lanesDue` |
| `FoothillsKits.cs` one line, `FoothillsLight.cs` two lines, for the coals alone, not the forge's red lanterns | part of `0fdc7650` | `f3/forge-light.patch` |
| `Hearths.cs`, the nine lands | left out | in main only Frostpeak, Azure and Ember have a hot spring, a kiln or a smelter, and those three are looked through already |
| `unity/tools/houses-today.py` | whole, its two folders changed | `f3/houses-today.py` |

The bark (`73db63b0`) is main's own and in the kit already; the build copies it into Unity.

**Main's own small patches for the builder:** `f3/finds-squares` (one line), `f3/mirage-trees` (two lists of trees in the plan), `prep/d2/shelters-true-roofs` (up to four more rain shelters a land).

### Read from the code and the data today
- **Why seven finds cannot be seen.** The builder sorts what stands near a spot once a build, and its last step sorts it again. The next land built in the same Unity then looks among the land before it. The report shows it: Venom Jungle was built first in its batch and set its finds right; Mirage and the Wilds came later and did not. Likely for all seven, proven only by the build.
- **The ridges** can only be at one mound in the game, the oasis (its middle lies on a half metre). No other land changes by that patch.
- **The 167 models that came into the kit since** change no house: five are houses, none has an open version, and the builder takes only houses one can enter.
- **Earth through shelter floors: cause not found.** The code levels that ground. Measure the ground against the floor at venomJungle_8 (6841 E, -5116 N) in Unity before the build, and mend only what is measured.

## The steps

1. Read `Reference/Mistakes.md`. No game or other Unity open, 5 GB of memory free, C: 11 GB or more (20 today).
2. On paper first: the five builder patches and the bridge, one commit each; `bridge_avenueEW.glb` goes with `kit.json`, by name, the only kit model to stage. `git apply --check` passed for all of them today, and the five builder patches compile outside Unity together and with each one taken out (`together.cjs`, ALL PASS). Read by cleanup-1-4 on 27 December: all six clear, after two mends (the forge's lanterns keep their light where it is; the Sun Pagoda counts as a true roof).
3. Open main's Unity, 0 errors. Measure the shelter floor.
4. `f3/lands.cs` as one call: six lands, one join, borders, checks. *Est.* from the last clock: 10 + 8 + 16 + 10 + 9 + 10 minutes, the join 10, checks 25: about 1 h 40. Log: `f3/lands.log`.
5. Compare, per land: `python out/overhaul/f3/houses-today.py <land>` (none gone, none of another kind), `count.py` against `before.json`, people and ways against the table below. "Check the insides" with `LandCheck.Id` set for each land.
6. Look: the Mother Tree, the hollow tree, the Elder and the Watcher's tree at 5 and 40 m; the finds; the lake's far shore (6484 E, -3441 N); the quay from bridge to door; the forge at night; each new shelter. **Report to the coordinator: lands rebuilt.**
7. The 13 game patches in F-ORDER's order, one commit each, 0 errors after each. With them the optional folder for `BuildPlayer.World()`. New ones (trees that do not sway, the Banner's rags) only once cleanup-1-4 has cleared them.
   **prep-code's three**, trees-bend, sand-prints and desks-every, are cleared: after map-pad and before checks-mended. All 22, the six land drafts first, go on in order on a copy of today's working files (27 December). Apply them to the files, never with `--cached`: there three fail for their line endings and for `acts-check.py`, which git does not hold (`git add -f` it). In the build log look for "Shader error" first (Snowy, WildFar, Marks, Stir.hlsl). Then measure trees-bend at a forest's edge with and without `-stilltrees`, in quiet: over 0.1 ms goes to the coordinator. trees-bend changes 33 plant materials: if it no longer fits after the land builds, put it on without its .mat parts (`git apply --exclude='*.mat'`), then `node prep/faults/trees-bend-mats.cjs`, and refresh Unity. It leaves `bush Leaves_TwistedTree.mat` alone, whose older change stays on disk and out of git.
8. `node unity/tools/sync-shared.mjs --fresh`, then `node unity/tools/shelter-roads.mjs`, then the same with `--check`.
9. Pack to `F:/AscendantDao-packs/World-f3`, a new folder; 6 GB of memory free. `joined.cjs`: torn none. **Report: F3 is packed.**
10. The checks named in `f2/NEXT-PACK.md` and `F-ORDER.md`.

**The 13, checked together on `99d7be44` today, each on top of the one before: all apply, and none touches a file somebody has open changes in.** tried-nothing, ground-stays, lair-check-ends, tail-room, swimmers-in-water, travel-cases, hits-no-renew, marsh-no-surf, words-dark-enough, camera-plain, camera-ahead, map-pad, checks-mended.

## Today, before any build

| | Venom | Wilds | Azure | Mirage | Battlefield | Blackwind |
| --- | --- | --- | --- | --- | --- | --- |
| Buildings, by kind and spot | 157 | 122 | 1349 | 331 | 81 | 156 |
| Doors one can open | 139 | 92 | 1064 | 262 | 89 | 119 |
| People in the villages | 278 | 227 | 399 | 319 | 157 | 239 |
| People in the town | 130 | 62 | 1031 | 245 | 81 | 80 |
| With a door of their own | 379 | 260 | 1581 | 526 | 204 | 305 |
| With no way home | 4 | 0 | 1 | 0 | 0 | 0 |
| Rain shelters | 12 | 12 | 11 | 10 | 12 | 12 |
| Finds | 3 | 3 | 3, not in its tiles | 3 | 3 | 3 |
| Roads and ways cut short | 0 | 0 | 0 | 0 | 0 | 0 |

People may move a little where a shelter or a find is new, and each new shelter brings one to three walkers. A house, a door or a kept place may not. **In Mirage compare the kept places too** (seats, herbs, plots, shelters): they are chosen after the ridges are evened, so one near the oasis could move. The nearest known is the plot at 6563 E, -3417 N.

**The way back:** all six lands as they are, with their reports, checks and the joined world, lie in `F:/AscendantDao-packs/lands-before-f3` (every file counted, none missing). To go back means copying them over and joining again.

## Found in the turn

- **Earth through the shelters' floors, 27 December, 15:10.** Measured in Unity: in 15 of 24 shelters (6 of Venom's 12, 9 of Red Dust's 12) the ground stands above the floor, by up to 24 cm at venomJungle_8. Reserving a spot marks its ground as taken and `Level` leaves taken ground alone, so it was never levelled. Mend: `f3/shelter-floor.patch`. The lands not rebuilt now get it with their next build.
- **The same slip, left as it is:** the plots of land one can own and the kings' clearings (`FoothillsSites.cs`, the other two `Level` after `Reserve`). To be measured before anybody mends it.

## PAUSED by the owner, 27 December, 15:54

- **Built and saved in main** (tiles, Land.asset, Heart.unity, report): venomJungle 15:17, southernWilds 15:25, azureFoothills 15:36, mirageSands 15:44, fallenBattlefield 15:53. All with the seven land patches, shelter-floor too.
- **Cut off:** blackwindMarsh, 30 seconds after its start. Its old tiles were already cleared and no new one was written: its folder in main is empty. Build it again. The old one lies whole in `F:/AscendantDao-packs/lands-before-f3/blackwindMarsh`.
- **Not run:** the join (`Built/World` is still that of 24 December and does not fit the five new lands), border check, land checks, sheets. **Pack nothing from main before the join.** `Builds/World` (F2) is whole and can be played.
- None of the 16 game patches is in. The new land files are not committed.
- Unity was stopped by its process, not closed. No `Temp/__Backupscenes` was there at 15:54; look again before opening, and move it aside if there is one.

**To go on, only when the coordinator says so:**

1. No Unity, no game, enough memory; `Temp/__Backupscenes` moved aside if it exists.
2. Open: `"/c/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor/Unity.exe" -projectPath 'C:\Users\keife\Project\cultivation-idle\unity\AscendantDaoSteam' -executeMethod AscendantDao.EditorTools.ConnectClaude.Run -logFile 'F:\AscendantDao-packs\f3-work\unity-2.log'` in the background, wait for `[Claude] connected`.
3. Send the whole of `out/overhaul/f3/lands.cs` once through `mcp__UnityMCP__execute_code` (codedom, safety_checks false), unchanged: it skips the five lands built since 15:00, builds blackwindMarsh, then joins, checks the borders and all six lands and presses the sheets. About 50 minutes by the times so far.
4. Watch: `bash out/overhaul/f1/watch.sh <unity>/out/overhaul/f3/lands.log "LANDS DONE"`.
5. Then as above: compare with `before.json`, measure the shelters' floors (front edge first), look at the lands, report.

## The lands are rebuilt, 27 December, 17:42

- All six built, joined at 17:19 (8.4 min), borders 386 edges with 0 steps over 2 cm (worst 1.0 cm). Every village, way, place, road and camera check: 0 cut short, 0 people blocked (`f3/lands.log`).
- **Houses:** 157, 122, 1349, 331, 81 and 156, every one the same kind on the same spot. Doors and people as before; kept places the same in number, only shelters grew (69 to 92, on every land).
- **Shelter floors:** all 92 measured, the ground is 0.03 to 0.06 m up, the floor at 0.16: earth above it nowhere (`f3/shelters.txt`).
- **Finds** now stand where one searches: the hunters' hoard, the watcher's jar, the sword that did not rust. **Not mended: the shrine's offering jar in Blackwind.** I had written that the same line would do it; it does not. The shrine stands in open water and its model gives no floor to stand on, as the ledger already said. Azure's three finds are in its tiles now.
- **Seen by me** in the editor by day (`f3/look/a.jpg`, `b.jpg`): bark on the Mother Tree, the hollow tree and the Elder; the four finds of the Wilds, Venom, Mirage and the Battlefield; the oasis's far shore without ridges; the quay from the bridge; the forge; five shelters. Not yet seen: the Watcher's tree, the forge at night, the walk to the guardroom's door. They are looked at in the packed game.
- **Old, found while looking:** outside Azure's east gate a straight step of about 1.5 m runs up the hill at 285 to 300 E, 2 N. Measured: the same in the copy from before the build.

## F3 is packed, 27 December, 18:17

`F:/AscendantDao-packs/World-f3`: 4413 MB, 1784 s, 0 errors, no shader error; 2359 scenes, 3145 joined meshes, none torn. Save version 170. In it the six lands and all 16 game patches (one commit each), and `BuildPlayer.WorldTo(folder)` for a pack of its own folder.
- `shelter-roads.mjs` refused Blackwind's new shelter 12: it stands by trodden ground that is no road of the land. The tool now leaves a shelter without walkers when the build's own report puts it over 16 m from a road, and says so; anything else still fails. 183 shelters.
- Played with `f3/play.sh` (log `f3/play.log`, results on F: through `out/overhaul/f3-play`). Then: the camera in small rooms by F-ORDER's rule, `rooms -each`, `map -pad` (hands off the mouse), and in a quiet window the frame times, trees first.
