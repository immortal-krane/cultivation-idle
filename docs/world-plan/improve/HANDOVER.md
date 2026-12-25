# The 472 improvements: where it stands

Branch `steam-lore`, 24 December 2026, evening. What was asked: `ASKED.md`. How it is built: `HOW.md`. Entry by entry: `CHECKLIST.md`. What is open: `OPEN.md`.

**The owner said: pause before going into Unity.** Everything outside Unity first, then stop and ask.

## Written and checked outside Unity

- The systems (`src/data/steamWorks.ts`, `src/engine/systems/world/`, `src/steam/works/`): courses, small games by hand, opponents, libraries, orders, supply, loans, beds of earth, kept animals, friends, grounds to sit at, eyes, contests, rides, rooms, baths, moving places, eight more crafts.
- All 16 lands (`src/steam/spots/more/`), 53 kinds of house (`src/steam/rooms/`), 47 days and the rumours (`src/steam/living/`), the twelve lasting changes.
- The client's code (`CLIENT.md`, `PEOPLE.md`, `HOUSES.md`, `MAP.md`, `SOUND.md`): it compiles outside Unity. Nobody has seen or heard any of it.

All of it is drafts. The game knows only what is in the `APPROVED*` lists of `src/steam/spots/list.ts`: two places, nothing of the second layer, no kind of house. After a yes: `ship-spots.mjs`, `ship-map.mjs`, then the engine is packed again.

## Next, outside Unity

1. Layouts (`scripts/spots-layout.py`, `shared/world/spots/`): the ways in and missing pieces are being mended (`LAYOUT-FIXES.md`). Then everything of the second layer gets its spot: new people and things, marks of courses 4 m apart, `arrive`, `stops`, `kept`, `changed` (`CLIENT.md`, "What the layout may have").
2. Models: collect `needsModel` of all records, check each against the kit, make the rest in Blender by code; join the sets that wait into `kit.json`; the beds' `way=` (`PEOPLE.md`).
3. Thin out what is too alike (eyes to judge by).
4. The tests of section 12 of `ASKED.md` that nothing covers yet: what one land asks and another gives, hours over midnight, saving and loading in the middle, being away, nothing doubled, no money made, every mark on the map.
5. The tests, types and C# once more; reading page; a first short batch for the owner; then ask about Unity.

## In Unity, later

The order is in the five client documents. The editor is used by one session at a time; ask the overhaul's coordinator first. A land must be built again before anything new stands in it. Saves 171 and 172 must be live on the website before this branch goes into main.
