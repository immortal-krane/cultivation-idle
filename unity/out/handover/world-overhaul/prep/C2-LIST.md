# C2: what goes in, and what to look at

Short list, 24 December, by lands-13-16. The steps and times are in `RUN-LIST-AFTER-LANDS.md`, "C2" and "The doors"; where they differ, this page is newer: the doors were planned for C1 and are now C2's.

## Where it stands, 24 December, 22:45
The owner paused the work at about 21:23 and let it go on at about 22:40, past 2:00 if need be. **The pack is made and whole; none of it is checked in the game yet.** Unity is closed. Nothing is pushed (origin/main is `62c5d4bc`).

**Done**
- Unity compiled C2, 0 errors. Azure, Blackwind and the Coast built and joined, 0 errors; borders 0 over 2 cm; no way or road cut short, nobody without a way home, no blocked front. Log: `out/overhaul/c2/lands.log`.
- Insides, one land at a time (`LandCheck.Id`): Azure 8 wrong (9 before; the east gate now ok), Blackwind 14 and the Coast 3, both as before. The house at 109 E, 69 S: all four tries stick on its own stone foot (`resCommonE`, COL_0).
- Shelter roads PASS; the shared files were made fresh by the pack itself.
- On C1's pack (`World-c1`): the later lands' rooms, 21 runs, one FAIL as in B3b (no room to mount at `hmWildsCottage`); the two terror stories (their two waiting lines pass; the one FAIL in each is the line for a living terror); the two view runs; all 81 doors of the short rooms check pass, its last lines (riding, night) not played, as the run was stopped on purpose.
- **The Wilds story:** 6 of 21 wrong at 19:50, beside Unity's heaviest step (608 s); played again at 20:50: 0 wrong of 20 (179 s). Why the first one failed is a guess (key presses lost in slow frames), so it is played once more.

**Next, in this order**
1. `out/overhaul/c2/run.sh`, some 3 hours: what is new first, then the Wilds story once more, the walks C1 still owed (Willowmere and Kunlun), the fight again, the rest. It starts by itself when Fortnite closes, and stops and waits when it opens.
2. Mends, gathered and read by cleanup-1-4, so that at most one more pack is needed.
3. Frame times (`c2/frames.sh`), 25 minutes, in quiet, after the coordinator's word.
4. Pictures: seen by me so far on C1: stories, lighter, half of calm, 2 of 8 sheets of rooms. Then a sub-agent, records, and the push of C1, the doors and C2 together.

**The pack:** made at 22:03, in `unity/Builds/World`. Succeeded, 4,361 MB in 40 minutes, 0 errors; 2,359 scenes, 3,164 joined meshes, torn: none. Made from `8e564762`. It has never been started.

## What went in (24 December, 19:50, before Unity was opened)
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
