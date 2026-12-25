# C2: what goes in, and what to look at

Short list, 24 December, by lands-13-16. The steps and times are in `RUN-LIST-AFTER-LANDS.md`, "C2" and "The doors"; where they differ, this page is newer: the doors were planned for C1 and are now C2's.

## Where it stands (24 December, 19:50)
**In the code, not yet opened in Unity and not seen in the game:** the doors (`f2b8c1a6`), life 4 (`819ba8a9`), land mends 8 (`22e822bf`), 7 (`eafc1457`), 1 (`8cca8b08`), 2 (`969a2904`), 3 (`bbad323f`), 4 (`9ff26280`), 5 (`4110d577`). Do not apply them again.
- Together they compile outside Unity, game, editor and pack, 0 errors; each comes out again alone (`together.cjs`, ALL PASS). Shaders are not covered by that.
- Dry runs of the three lands before and after: no kept place moved, gone or new (75, 69, 64); bridges, stairs and borders the same, so Blender has nothing to build. Azure 34 of 167 houses brought to their street, the Coast 31 of 109. One new steep bank, 2.2 m at 9961 E, 408 N, as foretold.
- `sync-shared.mjs --fresh` has run: save version 170, the shared content unchanged. Run it again if `src/` changes.
- The shelter check's false alarm at the bench is mended too (`faults/shelter-check-seat`, read and cleared by cleanup-1-4). **Not in:** fights 2 and 6 and the home, as the owner has not said yes.

## Before the pack
1. Open Unity, 0 errors. Run `unity/out/overhaul/c2/lands.cs` as one call: Azure, Blackwind, the Coast, the join and their checks (log: `lands.log` beside it).
2. "Check the insides"; for the house at 109 E, 69 S read the four tries.
3. `node unity/tools/shelter-roads.mjs`, then the same with `--check`.
4. At least 6 GB of memory free, no copy of our game open, room on the disk. `World` is kept as `World-c1` (not fully checked). Pack, then `joined.cjs`.
5. `unity/out/overhaul/c2/run.sh` plays the whole round, one game at a time, never beside Fortnite. It holds what C1 still owed. Not in it, as only C1 changed them and they passed there: movement, gaits, caves, flying, town life, the feel of blows. Then `frames.sh`, only in quiet and after the coordinator's word.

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
