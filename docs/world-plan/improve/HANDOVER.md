# The 472 improvements: where it stands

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

## Paused by the owner, 25 December, about 18:40

**Closed:** our Unity (stopped by its process id while it joined the world), no Blender, no tests, no waiting script.
**Azure Foothills is built** (18:07, from `350655a0`): 1,346 of today's 1,349 houses stand as today, none is of another kind, no lane runs under a house, the steepest is at the limit of 20%. The world was being joined, so `Assets/World/Built/World` is half written: join it again before anything else.
**Pick up here:**
1. Open Unity. Its queue (`EditorApplication.delayCall`) stops while the editor stands in the background after a build: start each step by a direct call, not by `delayCall`, and look at the date of a check file before reading it. The check files in `unity/out` are still those of 25 December, 11:49 to 12:27.
2. `BuildWorld()`, `LandCheck.Borders()`, `LandCheck.All("azureFoothills", ...)`, `RoomCheck.Run()`.
3. Three buildings of today stand elsewhere, 20 to 46 m off: the farmhouse at 909/155 with its barn at 920/147, and the store of the mining village at 1051/284. No new place stands on their spots. The cause is not known; compare the ground's height there first.
4. The four insides. Three of them (farmHouseC -105/-680, inn 102/13, shopPoorB 131/75) were wrong in the overhaul's own checks too. Guess, not tried: narrower plots squeeze the furniture.
5. Azure's pictures, then Willowmere with Reed Landing, then stop for the coordinator's look.
