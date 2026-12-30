# F2 judged (played from F:/AscendantDao-packs/World-f2; the first log line of each run names the exe)

## What its patches touch (27 Dec, 07:33 to 07:43), beside the expansion's Unity
- **whole-bush: works.** Before the player a bush is gone (the old way 37% of it stood, cut open), beside the player whole. Seen by me (`f1/look/f2-first.jpg`). Low before the player 95% drawn, FAIL by a hair; the second run 96%, pass. Played once more.
- **bark-mend: works.** A trunk before the player stays whole; 12.8 off the open view, cut the old way 30.8.
- **downpour: works.** Violent rain and the dust storm read as such beside the old way; light and ordinary rain unchanged by the numbers. Cost to be measured in quiet.
- **button-room: half.** The room over and under the words is right and "For breakthroughs and storms" is whole. **New and ugly: the two lines on a button touch** (`f1/look/f2-buttons-close.jpg`). The check passes it. Sent to prep-code. The forge does not open for this cultivator: its page is not tried.
- **camera-turn: not judged.** The run with one door of each kind fails 1 or 2 of the two shops with it, 1 without the height, 1 without the turn: too few to tell. Every door is played last (`f1/f2-rooms.sh`), as F1's 33 of 46.
- map 31 pass, 0 wrong. With a gamepad: not seen, no gamepad on this PC; a check for it is on the next list. With keys each filter button is on one line (seen by me).

## The usual checks (27 Dec, 07:48 to 09:33), by the logs, beside the expansion's Unity
- weather 18, moves 48, gaits 16, shelter 15, doors 53: all pass, no exceptions. The same numbers as F1.
- lastlands 78 pass, 4 FAIL: pool and wood twice as on E1 and F1; the bush low before the player 95% drawn, the hair already named. F1's bark and lair FAILs are gone, so both mends hold. The water pictures found a clear place this time.
- **rooms-each 330 pass, 17 FAIL, F1 347 and 10. All 17 are the camera too near for 0.2 to 0.5 s.** Of F1's ten, six doors come back (countryStore, farmHouseA at -32 E, farmHouseC, resRichA, sectHallSideGreen, hmSoulHouseA) and four are gone (farmHouseA at -1 E, resRichC, shopPoorB, wtDustHouseA). Eleven are new: farmHouseB, minerA, minerC, resPoorB, cabinC, summitHall, wtEarthCottage, hmFrostCottage, hmSoulCottage, hmSoulLongHouse, crossTower.
  - Over the same 155 doors the camera comes under 1 m at 34, on F1 at 19; nearest 1.51 m on average, F1 1.53. In the failing runs the view is up by 33 to 42 degrees, so the room is being looked for and not found.
  - **camera-turn does not mend what it was made for, and may make it a little worse.** Whether the turn or the height does it is told by `f1/f2-rooms.sh` (every door of the two small shops with both, without the height, without the turn), which waits its turn.

## Pictures of the usual checks
By a Sonnet helper on small sheets, stills only (`f1/look/F2-QUIET.md`): all of look-views, lastlands, weather, moves, shelter and the map; 21 of 62 door pictures, 28 of 82 gaits, 138 of 366 rooms. By me: the flagged ones only (`f1/look/f2-flags.jpg`). **Nothing new and wrong.**
- The dust storm is thicker than F1's, as meant, and one still sees the way.
- The low bush stands whole before the player: the 95% is no fault to the eye.
- The hard zigzag of foam at Tidewatch Pier is the old line of foam that follows a stone block's outline a little way out (the same round the stone base in `look-views/coral-above`). F1's picture there is from another spot. An old fault of the water's look, in every land; not F2's.
- coral-stand is the check's own place on the sea floor, as on F1.
- (A line here said the divers huts had 18 pass and 0 wrong. False: 3 FAIL as well, read past by me. See below.)

## The far rooms (27 Dec, 09:33 to 10:53), with the right start
- **Divers huts: 18 pass, 3 FAIL.** The same room in all three huts (inside 1): the camera too near for 0.4 s, nearest 0.7 m, against the hut itself (COL_41 and the camera shape). The rest passes.
- Camps: 53, 13 and 11 pass, 0 FAIL, plain tents, red tents and pavilions, each named in a PASS line. So the first "0 wrong" that tried nothing is now a real one.
- Pictures, by me: all nine daytime ones of the divers huts, nine of the camps (`f1/look/f2-camps.jpg`). The rooms are whole, furnished and lit, with people in them. Small: a dotted row of pinholes along some tent and pavilion seams. The other camp pictures were not looked at.

## The block tests, twice in three lands (27 Dec, 10:53 to 10:59), by the logs, FAIL lines counted
- First run 26 pass, 1 FAIL; second 28 pass, 0 FAIL. Fallen Battlefield and Leviathan Coast pass both times, so their FAILs on F1 were chance; the check did not break at the Coast this time.
- Venom Jungle fails once and passes once: Nine-Sting Grandmother could not get round the 5 m wall, went home and roamed, so the block after it had nobody to give up. The kind known from E1. **Chance, old, not F2's.**
- The Coast's log was not kept, so whether its ground went to sleep was not read. ground-stays and lair-check-ends stay in the next pack.

## The small shops at every door (27 Dec, 10:59 to 11:36): camera-turn and camera-high are judged
shopPoorB and countryStore, 46 doors, one run each, beside the expansion's Unity. Every FAIL is the camera too near.

| | fails of 46 | hidden in all | nearest on average |
|---|---|---|---|
| F1 | 33 | 7.3 s | 0.73 m |
| F2, both on | 34 | 8.0 s | 0.74 m |
| F2, -nohigh | 34 | 8.1 s | 0.72 m |
| F2, -noturn | 27 | 6.7 s | 0.73 m |

- **No gain from either. Both come off.** With the turn 7 doors fail that pass without it, none the other way; but F1 without it had 33, so one run differs from the next by some 6, and "worse" is not proven.
- bush once more: 4 pass, the low one 95% again (three times of four; limit 96). Whole by eye.

## Costs in quiet (27 Dec, 11:49 to 12:15): F2 costs no more than F1
Same PC, same hour, no Unity, no Blender, nobody at the keys; F2 (F:) and F1 (C:, the same kind of disk) by turns, three runs each, a cold one thrown away (`f1/f2-cost.sh`, `f1/f2-ft-table.txt`).
- 29 places: middle picture 4.59 ms, F1 4.62; 99 of 100 under 5.48, F1 5.53. No place more than 0.1 ms slower. Worst pictures alike (30 to 32 ms at the market stalls on both).
- The violent rain costs 0.1 to 0.2 ms at the most, the violent dust nothing that can be measured.
- Not measured: walking and turning in a small room. No check times that, and the camera's turn comes off.

## A crash, on F1 (27 Dec, 12:08)
The third F1 run ended in a crash (0xc0000005 in UnityPlayer.dll, offset 0x75efa0) about 100 s in, while Unity picked what to draw (ScriptableRenderContext.Cull), by the log at or just before the fourteenth place, right after the far jump from Soul Valley to the Coast's salt pans. Memory was 19 GB free. The same run again came to its end. The crash of 22 Dec was in another spot of UnityPlayer. **Cause not found.** F2 has not crashed, but nothing in it was made against this. The jump is played 160 times more (`f1/jump.sh`). Windows keeps only two crash reports of the game, 22 and 27 Dec, so no other run crashed unseen. Report kept: F:/AscendantDao-packs/f1-crash-27-dec.
quiet.py says "exceptions 0" for a crashed run: read the exit code too.
- **The jump again (12:19 to 12:39), 80 times on F2 and 80 on F1, beside the expansion's Unity: no crash.** So the crash is rare and not tied to that jump alone; its cause stays unknown. For KNOWN-ISSUES. Every later run's exit code is to be read (3221225477 is a crash).

## The ledger's picture run (27 Dec, 12:39 to 14:04), by the logs; its pictures are judged by the Frostpeak prep session
Eleven parts, 1267 pictures, all to their end, no crash, no exceptions. 3 FAIL: "a hunter crept up 0 times" in the Southern Wilds (word for word as on F1), the teahouse stove (known), riding at hmCloudHouseF 7733 E 2817 N "could not mount (a door)" (the check stands too near a door; not tried on F1, the same line is known from hmWildsCottage).
Judged by the Frostpeak prep session, 27 Dec: nothing stops F2. New against F1 only the touching lines on every craft page (the forge opens with the acts cultivator). 50 of the 226 acts pictures are F1's, copied along; six places were not photographed on F2 (named in TEST-RESULTS.md). What it saw besides is in KNOWN-ISSUES.md.

**F2's verdict: sound. In Builds/World since 27 Dec 14:12, the same file by file; F1 kept on F: as World-f1.**
