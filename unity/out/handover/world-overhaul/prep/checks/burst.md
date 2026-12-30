# `-burst`: a row of pictures at each turn of the way in (30 December 2026)

`burst.patch`: `RoomTour.cs` only, on top of `look-cost`. For World-e6. Line for the set, after `look-cost`: `main:unity/out/handover/world-overhaul/prep/checks/burst`.
The three together (`look-cost`, `camera-post-in-room`, `burst`) go on the tip of steam-lore. **Not compiled, not played.**

**What it does.** Only with `-burst` and only in the houses named by `-only` (without `-only` it says FAIL and takes none). At every turn of 30 degrees and more on the way in it takes a
picture each 1/12 s, from 0.3 s before the turn to **0.9 s after it**. I made it longer than the 0.5 s asked for: by the reckoning the view is tight from about 0.25 to 0.65 s after the turn.
About 15 pictures a turn. Every frame counts as 1/60 s while it runs, so a slow picture does not change the walk or the view. `-shots` is not needed.

**What it writes.** `room-<house>-<number>-turn<turn>-<picture>.png`, and `savecheck-rooms-burst.txt`: for each picture the time from the turn, how far the camera is from the head, whether
the cultivator is drawn, how far the view looks past the jamb and down, and where they stand in the house. One line a house in the usual file: PASS when every turn has been met, else FAIL.

## What to play

Each is `-savecheck rooms -burst` with:

| House | `-from` | `-only` | Turns |
| --- | --- | --- | --- |
| `resRichC`, one that failed before the mend | `2533,-1064` | `"resRichC at 2533 E"` | 2; look at the second |
| the same, one that was always good | `2572,-987` | `"resRichC at 2572 E"` | 2 |
| `wtLoftHouse`, both (Willowmere) | `-1961,-1225` | `"wtLoftHouse at -1961 E,wtLoftHouse at -1981 E"` | 1 each |
| `wtDustTallHouse`, the first | `1683,-681` | `"wtDustTallHouse at 1683 E"` | 1 |
| `wtDustTallHouse`, the second | `3541,-1029` | `"wtDustTallHouse at 3541 E"` | 1 |
| `crossTower` | `2320,-1152` | `"crossTower at 2320 E"` | 4 in inside 0, 2 in inside 2 |

- The places are those of the old run (`unity/out/overhaul/f3-play`, `each-with-*` and `each-late-*`). Willowmere has been built again since: if a house has moved, the run says
  "no door of that name came in"; then `-only wtLoftHouse` finds it.
- **Before:** the four tall houses were too near for 0.6 to 0.7 s, against `Room/Solid`, so they may be the same fault. The tower failed in **inside 2** on its way in (0.3 s, against the tower's own wall `COL_174`).
- **The tower's stairs are not in the pictures.** They are walked after the way in, and stand as a LOOK line: too near for 10.5 to 13.5 s in all, gone from the picture 20 to 23 times. That is by far the worst of
  these, and this switch does not show it.
- With `-lateview` beside it the old view can be compared, picture by picture.
