# after-e5-level-ground: nobody stands on the rock wall at Verdigris Cut

By ex-lands-2, 30 December, for World-e6. **The Venom Jungle needs a new build** (it gets one anyway). No C#, no engine build, no new words, nothing in the save. Ids, looks, hours and work are as they were.

## Who stood on the wall

FAULTS.md names Dun Yishi and the child. Both do come on to steep ground, but **the two in the picture are most likely two others without names**: a townswoman and a boy, whose spots lie on 69 and 73 degrees. All are mended.

| Who | When | Was | Steep | Now | Steep | Looks |
| --- | --- | --- | --- | --- | --- | --- |
| A townswoman (the one in brown) | 6.5 to 19.9 | 4102.67/-4643.67 | 69 | 4102.5/-4635.5 | 0 | 112 |
| A boy (the one in white) | 7.5 to 19.1 | 4106.35/-4645.64 | 73 | 4104.8/-4636.1 | 0 | 128 |
| Dun Xiaolü, evening | 17.3 to 21.5 | 4109.95/-4645.13 | 57 | 4107.4/-4637.2 | 0 | 122 |
| Dun Yishi, the far end of the walk, and three without names who turn there too | by day | 4127.5/-4658.95 | 45 | 4128.1/-4654.8 | 1 | they walk |

- They stand in the yard before the smelter, 8 to 10 m from where they were, and look towards the head of the log steps by which the player comes up (4145/-4661).
- Dun Yishi and the porter who walks the same way go round the bank between the two yards by one more point (4121.3/-4652.8). The steepest on the way is 20 degrees; it was 45.

## The whole day of the two whom FAULTS.md names

| Who | Hours | Where | Steep |
| --- | --- | --- | --- |
| Dun Yishi | 5.5 to 21.5, one slow round | 4116.5/-4644.45 (at 5.5 h), 4119.5/-4647.95 (about 8 and 21.5), 4121.3/-4652.8 (about 11 and 18.7), 4128.1/-4654.8 (about 14.8) | 8, 0, 19, 1 |
| Dun Yishi | the night | asleep in the first house | indoors |
| Dun Xiaolü | 6.5 to 17.3 | 4106.02/-4638.67, as before | 7 |
| Dun Xiaolü | 17.3 to 21.5 | 4107.4/-4637.2 | 0 |
| Dun Xiaolü | the night | asleep in the third house | indoors |

- **Dun Yishi can be reached and spoken to on the whole of the round.** All 120 points measured along it can be walked to from the log steps, over ground of at most 38 degrees; none is in a house, and the nearest ore heap is 1.8 m away. By the code (`School.cs`, `Beside` and `Along`) one speaks to a person from less than 2.7 m and at most 1.6 m higher or lower, and they stop and turn when somebody stands still within 2.4 m. Read, not played.
- **The round goes once in the day**, 29 m in 16 hours, so Dun Yishi is on the bank between the yards for hours: at most 20 degrees. The old end was reached at about 14.7 h, on the 45 degrees.
- **Why the picture shows others:** the game itself moves a named person who is put on more than about 45 degrees to a level spot within 4 m, if there is one (`School.Beside`). For the nameless it does not. So the child, on 57, was probably moved already; the new spot no longer depends on that.

## The same fault elsewhere in the land

All 652 spots of the land's new places were measured. Three more who **stand** on over 45 degrees had level ground within 5 m, and are mended too. They keep the way they looked, but for the townswoman, who is turned to her jar.

| Who | Was | Steep | Now | Steep |
| --- | --- | --- | --- | --- |
| Ninth Jar House: a townswoman at work on a jar | 5670.66/-6117.57 | 76 | 5672.8/-6117.05, the upper side of the same jar | 1 |
| The last dry bed: Sadik, evening | 5154.6/-4463.57 | 48 | 5150.4/-4461.6 | 0 |
| The beast camp: Cook Meng Tu, evening | 4462.8/-5056.15 | 72 | 4468/-5055, at the foot of the cliff | 1 |

**Found and left** (each wants a new way or a look first, not a moved point):

- **Walks over a wall:** the servant Lei Xiaohu at the beast camp (up to 64 degrees, over the cliff); a youth at the Leech Doctors (crowd 9, up to 73); a townswoman at the Ninth Jar House (crowd 6, up to 79); He Zhong's evening walk at the last dry bed (up to 54).
- **Watcher Gong Bai at the beast perch** stands on 32 and 40 degrees; the whole slope there is like that.
- **Between 25 and 40 degrees:** single spots at the Ninth Jar House, Ropewater, the last dry bed, the Leech Doctors, High Loosetop, the Moth Market and the beast track.
- **At the Cut, one townswoman's walk (crowd 6)** still crosses the bank between the two yards, 39 degrees for a step or two. Both its ends are level.
- The marks and things of the Cut on 42 to 63 degrees (`mistakes`, `mould`, `gate`) are not touched.

## Proven, and not

- **Measured** on the ground built for World-e4, the newest there is on this PC. The new spots are clear of houses, ore heaps and carts, and at least 1.5 m from anybody who stands at the Cut at the same hour. Each can be walked to over ground of at most 38 degrees: at the Cut from the head of the log steps, elsewhere from a spot where others of the place walk or work.
- **Test:** `src/steam/checks/standing.test.ts`, with the heights of the four spots beside it (`standing.ground.json`). On the old data 5 of its 6 cases fail and name the people above; on the new data all 6 pass. Types of the file checked: no errors.
- **It goes on after all of `set-6.txt` as it stands** (34 patches, `after-e5-jungle-beds` among them), tried by git alone, and on the tip by itself. It does not touch what `after-e5-jungle-beds` moves.
- **Not built, not seen in the game.** Trees and stones that the builder strews are not in the reckoning. It keeps trees off the spots of people with names, not off those of the nameless.
- If the ground at one of the four places is changed, the heights in `standing.ground.json` have to be read again. If `scripts/spots-layout.py` writes this land's file anew, these points must be put in again.

## Look at

- `inside-venom`, view `verdigrisCut-a-day`, once more: nobody on the wall; the townswoman and the boy in the yard before the smelter.
- The same at 18 h: Dun Xiaolü there as well.
- Cook Meng Tu at 18 h at the foot of the cliff, and Sadik at 18 h in the yard.
