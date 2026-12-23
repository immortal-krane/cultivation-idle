# Review: `faults/steam-hints.patch` (`1e4799ba`)

By `cleanup-1-4`, 2026-12-23. By reading, and by measuring the build reports again. I ran no test: "2 passed" and "2 passed" are the author's, on a copy.

**Verdict: cleared for B1.** One mend is advised and does not hold it up. If B1's pack has begun, it goes with B2.

## The four doubts
1. **Glass Field "South-west", the Caravan "North-west": agreed.** The Caravan is at 309 degrees, 6 from north-west and 39 from west. The Glass Field is at 204.4, between south and south-west and a hair nearer the second; either would do.
2. **No old map can be read in the Steam game: true.** Only `followRoad` marks a hidden place, and nothing in `src/steam` or the game's C# calls it. The other two places that would tell of one (`nextFieldClue`, `travelPurpose`) are not called either. Lines already in the Chronicle when the game opens are not put on the screen. So these thirteen lines are not seen today, but for the townsfolk's, the secrets' and the stories' the change shows at once. **When map reading is drafted for Steam, its answer (`followRoad` returns the line itself) must go through `steamWords` too.**
3. **"The salt road": right.** The Toll Fort stands on the road the land's plan calls the old salt road, and the terror's own tale uses that name. **The banners' line: right**, and the same as `HINTS-CHECK.md` proposed.
4. **`folk.test.ts` is not weakened:** the owner changed what Steam should say, and every other line is still held to the website's words.

## Also measured
- Hua Lian: 302 degrees from the town, north-west. The lamp: 305 degrees and 97 m from Mu Chengfeng, north-west. The Blood Moon's hall stands at -2 m, on the water. Red Dust has a south-west gate.
- All sixteen places in the reports are where the test says.
- The save keeps the website's words; no website text is touched.

## Advised: the test is stricter than the words
It asks for the nearest of eight winds to the metre. Three places lie almost on the line between two:

| Place | Degrees to the next wind | A move of |
| --- | --- | --- |
| Drowned Gate | 1.1 | 20 m |
| Island That Breathes | 1.4 | 34 m |
| Glass Field | 1.9 | 51 m |

A rebuild that moves one that far makes the test fail though the hint is still true. The test is in the normal suite, so on this PC it would also stop a website release. Better: fail when the place is more than 30 degrees from the named wind. The Caravan's old "West" (39) would still be caught. Until then, a failure on one of these three means: look at the angle first.

## Where it goes
It goes on today's files, and `home-1-engine` still fits after it. Of the waiting patches only that one touches the same files.
1. Plain `git apply`; Unity compiles, 0 errors (`Stories.Book.cs` was not compiled).
2. `npm test -- src/steam/words.test.ts`, then `npm test -- src/steam/folk.test.ts -t "the townsfolk of every land|opens a secret once"`: 2 passed each.
3. `node unity/tools/sync-shared.mjs --fresh`, **before the pack**, or the game keeps the old words.
4. After the builds of B1, B2 and B3: `words.test.ts` again. By hand, the places the author lists at the end of the section in `faults.md`.

It can be taken out alone (then sync again).

## Eased (`279c05fe`)
The test now fails only when a place lies more than 30 degrees from the wind its hint names. Read: the turn is counted right across north, and a hint without a wind fails. The author ran it with this PC's reports, Red Dust's newest among them: 2 passed; with the Caravan's old "West" it fails. The patch still goes on. **Stays cleared; use this version.** For later: when reading old maps is drafted, `followRoad`'s line must go through `steamWords`.
