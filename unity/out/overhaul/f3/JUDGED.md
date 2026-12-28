# F3's checks, judged (lands-13-16)
The expansion's Unity was open beside all of these. Pictures here were seen by me, on small sheets unless "close up" is said.

## Round one, 27 December, 18:19 to 19:26 (`play.log`), no exception in any run
| Run | Result | What it is |
|---|---|---|
| bush | 5 PASS; in a second run the low bush 94% drawn, limit 96% | the check's limit, known since F2; whole by eye there. Played again in round two |
| swimmers | the leviathan stands in 1.1 m of water. FAIL: Old Whiskers, the Golden Carp (Willowmere) hangs over grass | **a real fault, old.** Log: no water one can come to within 60 m of (1610, 765). Its place must be moved in Willowmere's next land build. The reef shark was not tried: the save has not made the journey |
| pond | 4 PASS | the foam loop is gone, the coast's surf is there |
| rain | 5 PASS | pictures not looked at yet |
| film | ran | snow stays on its boughs over 3 s of gale. The sway itself is slight in still pictures |
| sand | ran | prints on the dunes, faint and right (close up); none on the oasis grass |
| nothing | FAIL names noSuchPart | as meant |
| dial | 4 PASS | |
| below | FAIL: from the mine to Willowmere by the map | **the check's own**, by the code: the map takes no Enter for 0.2 s after a card opens, the check presses at once. The map stood open all the while. So leaving a mine by the map is NOT TRIED. Mend: wait 0.3 s before Enter |
| below-again, dusk-again | tried nothing | my start script gave each half its own folder; mended, played again in round two |
| dusk | 10 PASS; FAIL: a traveller followed for half a round passed one village, the check wants two | nobody vanished, nobody jumped. Likely the check: half of that round has only the one. "Going in at a door between five and eight" was not seen, so not tried |
| buttons | 5 FAIL, all the same: 0.8 between a name's tails and its small print, the check wants 2 | reads well on the furnace's page. tail-room fell a little short; for prep-code |
| travel (-cases) | 14 PASS; FAIL: no herb of twelve in Willowmere could be gathered after the journey | **not explained.** `acts` in round two gathers in the Foothills; if that passes, look at Willowmere by itself |
| perch | 46 PASS, 0 wrong | |
| den (Leviathan Coast) | 6 PASS, 0 wrong | |

## Round two, 27 December, first part 19:30 to 20:46 (`play2.log`), no exception in any run
The owner's pause cut `each-with` off at 21:00; it and all after it is played again from 22:05 (`play2b.log`, folder `each-with-whole`). The expansion's Unity is open beside it or may be.

| Run | Result | What it is |
|---|---|---|
| travel (-cases), round one's herb | **explained: the check's own fault** | The test cultivator's life has not done the three qi cycles that open Herb Gathering, so every herb rightly says "Not yet". Shown by asking the engine with the same save, at home and after the array to Willowmere (22:10). `acts-check.py` opens the skill in its save, this check did not. Mended in `journey-check.py`; NOT PLAYED AGAIN yet, so gathering after a journey is still unproven. Nothing for prep-code |
| acts | 30 PASS, 0 wrong of 28 | herb, ore, wood, fish, every craft, also in four other lands. Seen by me on `look/r2-acts.jpg`. In 7 of its 19 pictures the tiger hides the hands: the check sets a camera of its own beside them (StrokeShot.cs) where the beast stands; the player sees from behind. For prep-code: send the beast off, or try the other side |
| below-again | 2 PASS | |
| dusk-again | FAIL: 87 of 1,700 at home who should be at work | **likely the check's own.** The clock had not moved (18.5 left, 18.6 opened), so that first guess of mine was wrong. The picture shows rain on opening, and Crowd.cs sends whoever has a near home indoors in rain (`Indoors`, `RainedOff`); the check does not reckon with rain. A fresh pair is played; mend for prep-code: leave out whom `Shelters` names |
| bush-again | the low bush 95%, limit 96% | the check's limit, as before |
| dryfish | 3 FAIL | as meant |
| cam (46 doors, twice each way) | see below | |

**The camera at the 46 doors.** The two runs of each way agree with each other.

| | new way, both runs | old way (`-lateview`), both runs |
|---|---|---|
| countryStore, 18 doors: fail | 0, 0 | 17, 17 |
| countryStore: gone from the picture on the way in | 0, 0 | 18, 18 |
| shopPoorB, 28 doors: fail | 0, 0 | 18, 18 |
| shopPoorB: gone from the picture on the way in | 21, 21 | 20, 20 |
| shopPoorB: stairs and way out (only for looking at): gone | 70, 70 | 49, 50 |

The first part of the rule is met by far (0 against 35). On the way in they go from the picture 21 times against 38 over both houses; in shopPoorB alone it is 21 against 20, one door (12 E, 141 S). Read strictly, house by house, that one door counts against the new way in shopPoorB. Not decided before `each` and `past` are in.

Round one's rain pictures are looked at now (`look/r1-rain.jpg`): light, heavy and violent rain and dust each look different, the soft setting is plainly thinner. Good.

## Round two, the rest, 27 December 22:05 to 28 December 04:21 (`play2b.log` to `play2e.log`), no exception in any run

`each-with-whole` was stopped twice near its end by the guard of `quiet.py`; its second try and two short runs for the last kinds make it whole. `each-late` was played in groups of about ten minutes (`each-groups.py`). Doors compared by script, door by door.

| What | New camera | `-lateview` |
| --- | --- | --- |
| `each`: 155 doors of all kinds of room, fail | 5 | 8 |
| `each`: gone from the picture on the way in | 6 | 8 |
| the row of 12 shops (`-past -only shop`), there and back: the view comes down | 6 times, 12 degrees at the most | never |
| the same: too near, of 122 s | 16.3 s | 21.4 s |
| the same: gone from the picture | 21 | 21 |

(One corner tower of Red Dust, 2141 E, -973 N, was played only with the new camera, where it passes.)

**camera-ahead stays.** 0 of 46 doors fail against 35, no kind of room fails only with it, and `each` is better, not worse. Two things against it, neither enough to take it out: one door of shopPoorB (12 E, 141 S) where the cultivator goes from the picture once more than before, and the view dips now and then along a row of shops. `-past -only shopPoorB` tried nothing (two shops are no row).
The five that fail with both cameras: two wtLoftHouse in Willowmere, two wtDustTallHouse, one stair of the crossTower: 0.3 to 0.6 s too near. Small and old. One riding line failed only in a `-lateview` run (resCommonE).

- **map:** 28 of 28 right.
- **Dusk:** 10 pass and one FAIL, the traveller who passes one village on half a round: the check asks for two. **dusk-again passes on the fresh pair** (1645 of 1700 as they were left); so its fail in the first round came from that evening, likely the rain.
- **Herbs in Willowmere:** gathered; `travel -cases` 15 pass.
- **doors:** 59 pass. The second PC's 41 fails are that PC's own.

**Pictures (g-rest, map).** First look by prep-6-8 (`look/r3.md`), what it flagged seen by me.
- Trees cut open before the camera (`look/r3-dykes-f2-f3.jpg`): the same on F2 and F3 from the same places, so not new. Bark within 45 cm of the lens is cut on purpose.
- Willowmere's mill wheel stands over dry ground: true, old, in the land. `mill-race.patch` is written for the expansion, not built. The rice terraces are good.
- Aimed again (`look/r3-again.jpg`): the Banner is whole in the picture, its cut pole is meant. Prints in snow: one faint print is seen, as before; round one's own prints pictures judge them. The moat's banks are crusted rock, good; the companion stood on the lava there, where the check had put the cultivator at its edge.
- Not proven: Azure's court and poor quarter seen on foot, and the rain under a roof (one faint streak in two pictures).

**So far nothing new is wrong with F3.** Still to come: the frame times in the quiet window, and the rest of the second PC's list.

## Frame times, 28 December, 04:23 to 04:52, quiet PC (`cost.sh`, `cost.log`, `node ft.cjs t`, `node ft.cjs f`)

1600 by 900, High. Each time is read to 0.1 ms. Pairs 2 and 3 of the trees are left out: another session's program ran on one core then; three new pairs were played after.
- **Swaying trees against `-stilltrees`:** four places at a forest's edge, four pairs: 3.72 and 3.72 ms in the middle, no place differs. Under the limit of 0.1 ms. `-stilltrees` cannot show what the bigger shader itself costs; that is in the next line.
- **F3 against F2:** 29 places, three runs each: 4.72 and 4.63 ms, **0.09 ms more** for all 16 patches and six lands together; 99 of 100 frames under 5.68 and 5.63. The most is 0.2 ms (Cloudrest's market by night and from the west, the sect gate). F3 was the slower in all three rounds, so it is small but real.

**Verdict: F3 is sound.** Before it goes into `Builds/World`: the rest of the second PC's list, or a judgement on what is missing, and F2 copied to F: (a copy stands there as `World-f2`; compare it before anything is overwritten).
