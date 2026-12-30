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

**C2b is checked and pushed (25 December): see the top of `TEST-RESULTS.md`; nothing on this page is left to do.**

**The mends are in (24 December, 23:29): twenty, one commit each, `407d7868` to `5d45cde7`, all cleared by cleanup-1-4 (`prep/REVIEW-C2B.md`). Do not apply them again.** Unity has them with 0 errors; the shared tests they touch pass (80). They came in one more pack, **C2b** (`unity/Builds/World`, 25 December 00:49, from `c912a064`, which also has the mend of the Keeper of Legacies, `b95fbb35`; 0 errors, torn: none). Its round is running: `unity/out/overhaul/c2b/run.log`. The quick double press is mended: tried there, nothing is given up. What follows is what they mend; "steps would go in" and "is asked to" below are done, except what `REVIEW-C2B.md` keeps back.
- **Played on C2 itself** (`unity/Builds/World-c2`, kept): the doors check broke off half way, mended in the first commit; doors with townspeople 131 PASS, 1 FAIL to be repeated; map, four Qi Refining stories, animals and shelters without a fault.
- **For the next pack:** `faults/doors-check-guard.patch`, one line of the doors check: it stared at the empty place of a guard, where the crowd brings nobody in, and so never tried the double press. Until it is in, `doors-check.py` on C2b says "FAIL a guard stands in the town"; that is the check, not the game.
- **For the list:** the sun's glitter on the open sea, seen from 250 m up, breaks into large squares (`Water.shader`, the small waves' noise); the same in C1. Pictures: `unity/out/overhaul/c2/water/wilds-south-high.png`, `jungle-south-high.png`.
- **Where animals can drink:** the check tells one to try Willowmere, but no hunting ground there has water in reach. Nor does any other: Blackwind's toads and pythons swim and do not drink, so no animal will be seen drinking anywhere (`Monsters.cs`). In the Fens there is water, but its lights, corpses and leeches neither drink nor lie down, so "none lies down" says FAIL there and is no fault. Counted over all 32 grounds in `unity/out/overhaul/c2/water-probe.txt`: seven have water within 30 m.
- **The one that needs the pack:** on a page of the doors a quick second press of A or Enter answers the next page unread, as each page puts the focus on its first button (`Folk.cs`, `Open`). It can give up a request, or choose the bloodline for the whole life. The doors' author is asked to write the mends as patches, with a double press in the doors check.
- Three small ones and a risk beside it, same page (`prep/reviews/doors-unity.md`): the map's filters run off the screen at large text; a page closed just after a press opens again; Tab does not close "What is yours"; one error in any page stops cultivation for that visit.
- **Animals:** a ground that wakes before its land is loaded can lose its drinking places until one goes 215 m off (`Herd.Life.cs`, `LookForWater`; one line, sketched in `prep/reviews/animals-and-lands.md`). In C2's animal checks a LOOK line about drinking is therefore read as a possible fault, not passed over.
- Never start `-savecheck doors` without `-account`; `doors-check.py` gives its own.
- The doors promise a "founder's trial" when an old sect submits, but Steam has no page for it (`src/steam/doorOwnSect.ts:907`, `:946`). Small mend: take the promise out of both lines and say on the arts page that inheritances are not here yet. A page for them is new work, for the owner to decide.
- Leaving a sect tells less than the website of what it costs (`src/steam/doorSect.ts:127`, `leavePage`); the words are ready in the engine (`leavingCosts`).
- Both found by reading, in `prep/reviews/doors-pages.md`; checked in the code by me, not seen in the game. No fault found there in saves, prices or double rewards.

- **Movement**, seven small faults, found by reading (`prep/reviews/movement.md`, steps and sketched mends there) and checked in the code by me; none seen in the game, none tried. None holds back the push.
  - Would go in, as each is a line or two that stands alone: 1, a controller turns the view by the frame rate (44 degrees a second at 20 frames, 132 at 60, 440 at 200; the one most worth mending); 2, the mount stays unseen after one gets off with the camera pressed close; 3, driven off while riding, the mount stays at the fight; 7, an error without the shared files.
  - Would go in only with a look at what they touch: 4, stuck in water of 1.15 to 1.5 m on a flat bed after getting off (it changes where everybody may wade, so the moves check and the waters again); 5, E works while the picture is dark (`frozen` also holds during one's own swing); 6, F twice in shallow water (the moves check calls `Fly()` twice in the air).
  - Play after the pack that carries them: the moves check and the gaits, and by hand the controller, which no check covers.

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
