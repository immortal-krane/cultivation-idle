# The waiting pack-only drafts, tried together
For `lands-13-16`, by living-world, 2026-12-23, 10:06. Tried in a copy outside the repo, with Unity's own compiler and its last lists. **Unity, the game and the working files were not touched. Nothing here has been seen in the game, and no frame has been timed.**

**All go on in this order with plain `git apply`:** game, editor code and packed game compile with 0 errors. Each comes out alone (`git apply -R`) and the rest still compiles. With all taken out, the files are byte for byte as before.

Three sets were tried, each in full: **B1's (1 to 7)**, **B2's without 9 and 10**, and **all thirteen**.

| | Draft, as of | Files (`Scripts/Game`, unless said) | Cleared | C# | What must be seen |
| --- | --- | --- | --- | --- | --- |
| | **B1's pack, if it has not begun; else B2's** | | | | |
| 1 | `faults/steam-hints` `279c05fe` | `Stories.Book.cs`; `src/steam`: `engine.ts`, `folk.ts`, `words.ts`, two tests | yes | 0 errors; **website code and tests not run here** | `npm test -- src/steam/words.test.ts` (2 passed), then **`node unity/tools/sync-shared.mjs --fresh` before the pack** |
| 2 | `faults/checks-hold-camera` `7910e847` | `SaveCheck.cs` | yes | 0 errors | Mine pictures look straight ahead while the mouse is moved. Not after 4 |
| 3 | `living-world/smoke-seen` `3e330550` | `Hearths.cs`; `Resources/Smoke.shader` | yes | 0 errors; **shader compiled by nobody** | `views/smoke.txt` twice, the second time with `-nosmoke`; noon first |
| 4 | `faults/mine-ore` `ff9e8b8d` | `MineOre.cs` (new), `Underground.cs`, `CavernTour.cs` | yes | 0 errors | `-savecheck under -shots`: each mine names its ores; Ember first; the longest frame at a mouth |
| 5 | `faults/feet-on-sword` `b8edda5d` | `SwordFlight.cs`, `GaitTour.cs` | yes | 0 errors | `-savecheck gaits -shots`: "both feet on the blade" for both bodies; the landing |
| 6 | `faults/thin-blade` `b8edda5d` | `BladeLook.cs` (new), `Walker.cs` | yes | 0 errors | `gaits-*-way-back-0` to `-3`, once at night, once on the lighter setting |
| 7 | `faults/window-through-leaves` `8d6d0911` | `Seen.cs` (new), `FollowCamera.cs`, `HuntsTour.cs`, `FolkTour.cs`; `Shaders`: `Through.hlsl` (new), `Snowy`, `WildFar` | yes | 0 errors; shaders by the author only, outside Unity | **First hunts with `-nowindow`: `fight` must FAIL.** Then hunts and folk with `-shots`. Time one wood with and without. Commit the `.meta` files Unity writes |
| | **B2's pack only** | | | | |
| 8 | `faults/ink-off-knolls` `8d6d0911` | `Shaders/Ink.shader` | yes | no C# in it; shader by the author only, outside Unity | `views/ink.txt`; `cliffPavilion`, `swords` and a cliff with a sloping top keep their line |
| 9 | `faults/seen-when-speaking` `960ffb30` (off before `window-through-leaves`) | `FollowCamera.cs`, `Folk.cs`, `FolkTour.cs`, `Menus.cs`, `Settings.cs` | yes, and the owner said yes | 0 errors | Folk with `-shots`: `folk-peiRuolan`; the lines "a slow hand on the mouse" and "whoever speaks is not hidden" |
| 10 | `faults/tiger-keeps-clear` `640c898d` | `Mount.cs`, `Rig.cs`, `ActsTour.cs`, `FolkTour.cs` | yes | 0 errors | Folk and craft checks, one line each; `market-night`, `folk-tuobaYe`; get off beside a wall and mount again |
| 14 | `faults/weather-at-once` `70429af5` (goes on here, after 10; needs B1's clouds in) | `Weather.cs`, `EngineHost.cs`, `Walker.cs`, `Crowd.cs`, `SkyClouds.cs`, `Soundscape.cs`, `WeatherTour.cs` | yes, for B2 | 0 errors, no shader in it | `-savecheck weather -shots`: its last two lines and `weather-jump.png`. An array out of rain, listening |
| 11 | `faults/cloudrest-five` `72168972` | `Editor/FoothillsKits.cs` | for the dry run | 0 errors | As the run list says, part B2 |
| 12 | `faults/grass-trial` `514ad763` | `LandBuild.cs`, `TurfTrial.cs`, `Turf.cs`, `ViewTour.cs`; `GroundTerrain.shader`; `turf.mjs`; `.gitignore` | yes | 0 errors; **shader compiled by nobody**; bought pictures not part of this | As the run list says, part B2 |
| 13 | `sky-and-beyond/3-land-beyond` `a1cdcf2d` | `FoothillsFar.cs`, `LandBeyond.cs` (new) | yes | 0 errors | Checks 4 and 5; the frame at the northern edge |
| 15 | `faults/dark-cave-water` `960ffb30` (B2's pack if that has not begun, else B3a's) | `CaveWater.cs` (new), `Underground.cs`, `CavernTour.cs`; `Resources/CaveWater.shader` (new) | yes | 0 errors, by its author with the seven others still waiting; shader by the author only, outside Unity | `-savecheck under -skywater` must FAIL where there is water; then without, with `-shots`: Soul Valley's stream, the Spring Cave's pool |

**Added later the same day: 14.** Tried in full with B1's seven, and with all the others: 0 errors, each comes out alone.

**Shaders cannot be proven this way.** After the import of 3, 7, 8, 12 and 15, read Unity's console: a shader error shows there and not in the compile. A wrong shader is taken out with its own draft alone.

**Not in the table:** `faults/mother-lanterns` changes only a Blender script. It has nothing to compile and goes with the Mother Tree's build in B3a.

**If a draft's commit is no longer the one above, or a script has changed, run it again.** It takes about 3 minutes and waits when under 5 GB of memory is free. The folder must be new and outside the repo; name the drafts in the order they go on:

`node unity/out/handover/world-overhaul/prep/together.cjs <folder> faults/steam-hints faults/checks-hold-camera living-world/smoke-seen ...`

It first tries a copy broken on purpose, which must fail. The last line must say ALL PASS.
