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

Nothing has begun. A land must be built again before anything new stands in it. Then: seen in the editor, tried in a packed game, and written into `seen.json`, from which alone the checklist takes "seen".

## Before it goes into `main`

Saves 171 and 172 have to be live on the website first. No deploy and no merge without the owner.
