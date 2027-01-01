# The 472 improvements: where it stands

**1 January 2027, 05:45: World-e9 is packed and passed its smoke check.** `F:/AscendantDao-expansion/Builds/World-e9`; Marsh, Wilds, Ember and Frostpeak built anew, the other twelve lands as in World-e8, fifteen patches of `patches/SET-9.md`. Seen in the packed game: it starts, twelve views of the four lands, a save of version 172 and one of 166 open (the old one is written back as 172), no exception. Nothing else of it was tried; no row is closed for it. World-e8 and World-e9 stay as the way back. **Next:** nothing until the coordinator's word. Then the newest patches onto `patches/set-10.txt` (fifty-two on it now; e10-straw-hosts, e10-kunlun-pale-steps, e10-smugglers-and-herb-cave, e10-ember-soot, e10-bath-basin and the five that prep-code compiles are not yet), the pieces, the trial of the three all-land patches on the Azure Foothills, and the last pack: all sixteen lands in one night.

**Waiting for Unity, 27 December 2026, evening.** Main has it first (its pack F3); lands-13-16 says when it is free. main is merged in up to `c425effd` and the merge was checked line by line: nothing of main's is lost. Five more lands are ready on paper, not built. What to look at and the order, Blackwind Marsh first: [NEXT-FIVE.md](NEXT-FIVE.md). A layout trial goes before **every** land's build in this turn, not only the new ones, and is compared with main's reports **after** F3: main builds Venom Jungle, the Southern Wilds, Azure and Mirage again for it, so "today" changes there. A house, door or kept place of today that moves stops that land until it is mended.

Branch `steam-lore`, 25 December 2026. What was asked: `ASKED.md`. How it is built: `HOW.md`. Entry by entry: `CHECKLIST.md`. What is open: `OPEN.md`.

**The owner approved all places, days, rumours and insides on 25 December**, and allowed Unity between the overhaul's turns. The editor and Blender
open only when the overhaul's coordinator says so. How the first turn goes: `UNITY-FIRST.md`.

## Written and checked outside Unity

- The systems (`src/data/steamWorks.ts`, `src/engine/systems/world/`, `src/steam/works/`): courses, small games by hand, opponents, libraries, orders, supply, loans, beds of earth, kept animals, friends, grounds to sit at, eyes, contests, rides, rooms, baths, moving places, eight more crafts.
- All 16 lands (`src/steam/spots/more/`), 53 kinds of house (`src/steam/rooms/`), 47 days and the rumours (`src/steam/living/`), the lasting changes. All of it ships: 392 places, 1,832 activities.
- What section 12 of `ASKED.md` wants tested: `src/steam/checks/`, a file for each group.
- The client's code (`CLIENT.md`, `PEOPLE.md`, `HOUSES.md`, `MAP.md`, `SOUND.md`). It compiles with Unity's own compiler. **Nobody has seen or heard any of it.**
- The layouts (`scripts/spots-layout.py`, `shared/world/spots/`, `LAYOUT-FIXES.md`) and the kit's pieces (`MODELS.md`).

What ships is written by `ship-spots.mjs`, then `ship-map.mjs`, then the engine is packed (`build-steam-engine.mjs`). Words written after the yes of 25 December need a yes of their own.

## Built, and to be made again in Blender

Ten caverns and several pieces were changed in code after they were last built: the sets `undergrounds`, `underworks`, `dustthings`, `farthings`, `junglethings`. The Tomb of the Ninth Serpent has new spots for its pythons.

## In Unity

**First turn, 25 December (closed about 12:40).** Willowmere and Azure Foothills were built with all their places and played in the editor with a test
cultivator: Willowmere 66 passed, Azure 122 passed, none failed, nine to look at (`OPEN.md`). **Not tried:** a bout at Willow Staff Hall, a course, a tide or a swim, the
cost of a frame in a packed game. No packed game has been made.

**After it, without Unity:** main (`54879c06`) was merged into this branch, with the overhaul's kit and code. Then the overhaul's `land-stands` and
`rooms` patches and the plans of Azure and Willowmere were put on. It compiles as editor and as pack. **Neither land has been built with this yet.**
The next step in Unity is those two, one by one, after telling the coordinator. What to look at is in `prep/d2/` on main (ditches and the cave behind the fall first).
Put no more land plans on before those two have been looked at.

## Before it goes into `main`

Saves 171 and 172 have to be live on the website first. No deploy and no merge without the owner.

## Where it stopped, 26 December, 07:45

**Azure Foothills and Willowmere are built and checked in Unity's editor.** Results, and what is still open, are at the end of `OPEN.md`; the check files are in `unity/out` and copies in `unity/out/keep`. Our Unity is closed.
**Next:** the coordinator looks at the pictures (`unity/out/after-willow`, `after-4`, `after-unworn`) before a third land. No third land is begun.
**How a land is built:** one direct call that does `BuildLands`, `BuildWorld`, `LandCheck.Borders`, `LandCheck.All` and `RoomCheck.Run` one after another, with a `[Mark]` in the log after each. A second call sent while one runs is dropped without a word. A place's size belongs in `scripts/spots-layout/<land>.json`; the file in `shared/world/spots` is written from it. After a land's first build, look in its report for "no model": new bridges are measured then, and need the kit built once and the land built again.

## Where it stopped, 26 December, morning

**The coordinator accepted both lands as the pattern, with mends.** They are written and compile (`LandMends.cs`; the list is at the end of `OPEN.md`), **and none has been seen in Unity.** Unity belongs to lands-13-16 until it writes that it is free.
**Then, in one turn:** build Azure and Willowmere again, read `unity/out/<land>-mends-check.txt` (new buildings 0; sheer shores), count people against today, play Azure's checks again, look at the drover's geese, the hollow, the mill cellar, the stages and resCommonE at 109/-69. Then Venom Jungle and Ghostlight Fens: first build, new bridges measured, the kit once, second build, checks, pictures. After those two stop again. For `light-isle`: `-savecheck wonders -only isle`.

## Paused by the owner, 26 December, 18:50

**Nothing of this session runs.** Unity was stopped by force at 18:50, four minutes into the build of Venom Jungle. No Blender was running: the kit was finished and is committed whole.

**Not whole: `Assets/World/Built/venomJungle`** (no tiles in it now). Build it again before anything opens the world. Ghostlight Fens, Azure and Willowmere were not touched: they stand as built on the 26th at 16:23, 14:16 and 15:11, without what is new below. `Assets/World/Built` is in no commit.

**True of the last whole builds:** every house of today stands in all four lands (Venom Jungle 157 of 157, Ghostlight Fens 143 of 143). Azure and Willowmere: all checks clean.

**In the code and the kit, seen in no land yet:** the two bridges, main's forge, goods and jars, fire in the mouths of forges and furnaces, farm doors a mount gets up to, still trunks of green pines and round-leaf trees.

**Next, in this order, only after the owner says go on:**
1. Open Unity (`-land venomJungle`), look for compile errors, then one call: build Venom Jungle, Ghostlight Fens, Azure, Willowmere, then the world, borders, all checks and the rooms of each.
2. `houses-today.py` for all four; people and rows against today.
3. Play all four. Pictures by `prep/d2/<land>.md`; the anvil from where one works, the bricks, the hall's banner at dusk; the quay at Cloudrest's east gate, walked from the bridge to the guardroom's door (270 E, 0 N) and back.
4. Closer look: the willow hollow's front, the mill cellar, Nine Paddle Landing.
5. Then stop and send the coordinator results and pictures. Mirage Sands and Thousand Isles are ready on paper (`BUILD-ORDER.md`) and wait for that look.

## 27 December, 04:00: four lands are done in the editor

Azure Foothills, Willowmere, Venom Jungle and Ghostlight Fens are built, checked, joined and played (`OPEN.md`, "The first four lands"). Unity is closed. **The coordinator looks at them before the next two are begun:** Mirage Sands, then the Thousand Isles (`cliffStair` is measured in a first build, then `sectspans.py`, then a second). My `Library`, `node_modules` and `Assets/World/Built` lie on F: by junction (`F:/AscendantDao-expansion`). The play tour takes several lands: `-land a,b,c`. A view may say `floor=<height>` for a spot under a roof.

## 27 December, morning: mended on paper, Unity closed

The coordinator's four points are written (`OPEN.md`, "After the coordinator's look"), and Mirage Sands and Thousand Isles are ready for a first build (`NEXT-TWO.md`, with the order and the time). Unity stays closed until the coordinator writes.
Then: build Venom Jungle, the Fens and Willowmere again with the walls, and the two new lands. New tools for checking a land before it is built: `docs/world-plan/improve/tools/`; run `seams.mjs` first.

## Do not pack before the Southern Wilds are built new (27 December)

The giant trees' bark of main (`73db63b0`) is in the kit here. The sheet `steamKit_wildwood.png` is laid out anew with it, so every land that uses the set must be built after it: **Venom Jungle** (this turn) and **the Southern Wilds** (not built new here yet). Until the Southern Wilds are built, their trees, stockades and pools show wrong colours, and no pack may be made from this project.

**A land's layout can be tried without building it:** `FoothillsBuilder.TryLayout("<land>", "<file>")` in the editor (2½ minutes, writes nothing else), then `python unity/tools/tried-today.py <land> <file>`: which of today's houses are not on their spot. Whatever changes the ground before the villages stand can move houses kilometres off. New mounds, shelves and dunes of a plan therefore carry `"after": true`, and shores, ridges and heaped islets are done after the houses in every land with `"newFloors": "after"`.
