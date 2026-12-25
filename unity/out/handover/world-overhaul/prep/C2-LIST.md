# C2: what goes in, and what to look at

Short list, 24 December, by lands-13-16. The steps and times are in `RUN-LIST-AFTER-LANDS.md`, "C2" and "The doors"; where they differ, this page is newer: the doors were planned for C1 and are now C2's.

## Before the pack
1. **The doors are already in main** (`f2b8c1a6`). Compile, 0 errors. `node unity/tools/sync-shared.mjs --fresh`, or they do not open.
2. Life 4, animals (`living-world/4-animals`), cleared. Fights 6 before it, only on the owner's yes. Fights 2 only after the owner has read the words. Neither is written yet.
3. Land mends 1, 2, 3, 4, 5 and 7, cleared: Azure, Blackwind and the Coast are built again. 8 (`8-far-water-edges`) needs no land, only the pack.
4. The shelter check: leave a sitter out until they stand clear of the bench. A draft first, read by cleanup-1-4.
5. After the last land build: `node unity/tools/shelter-roads.mjs`, then the same with `--check`.
6. At least 6 GB of memory free, no copy of our game open, room on the disk.

## To look at in the pack
- **Far water**, the same spots and heights as in C1, noon and dusk: `willow-west-high`, `north-coast-high`, `coast-sea-high`, `fens-wide`; and low down by a lake and the sea.
- **The doors:** `doors-check.py --exe <pack> -shots`; then `story-check.py <name> qi` and folk, on the mortal save and the one in Qi Refining. By hand: doctor, auction, unions, merchants, festivals, the watch, the map's five filters, a story begun by a guard.
- **The waiting mount** from behind and from the side, nobody before it: is there a crease at the root of its tail?
- **By hand from C1:** sliding along a steep bank, slowing down low over a full street.
- What C1 left in `KNOWN-ISSUES.md`.

## Traps
- `rooms` always with `-each` or `-only`: without them it goes through all 967 doors, over four hours.
- Never start our game while Fortnite is open.

## Small things, nobody has asked for them
- The use key does nothing in the moment one is hit. It could be kept until the flinch is over.
