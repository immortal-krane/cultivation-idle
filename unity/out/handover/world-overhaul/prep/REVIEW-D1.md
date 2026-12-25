# Round D1: what is read, cleared and in which order it goes on

By `cleanup-1-4`, begun 25 December 2026. The plan and its eight rules: `../ledger/ROUND-D.md`. Cleared means read and tried on a copy of today's main; **nothing here has been seen in the game.** A draft that is not whole goes back to its author.

## The order of putting on

| No. | Draft in `faults/` | From | Changes | Verdict |
| ---: | --- | --- | --- | --- |
| 1 | `mount-driven-off` | prep-code | `Mount.cs`, `MoveTour.cs` | cleared |
| 2 | `mount-clear-of-things` | prep-code | `Mount.cs`, `Rig.cs`, `ActsTour.cs` | cleared |
| 3 | `lanterns-off-the-wall` | prep-code | `DayLight.cs`, `RoomTour.cs` | cleared |
| 4 | `stranger-stands-clear` | prep-code | `FolkTour.cs` | cleared (check only) |
| 5 | `planted-swords` | prep-code | `Wonders.cs`, `FolkTour.cs` | cleared; its three lines wait for the owner to read them |
| 6 | `doors-check-guard` | lands-13-16 | `DoorTour.cs` | cleared (check only) |
| 7 | `folk-check-wait` | lands-13-16 | `FolkTour.cs` | cleared (check only) |
| 8 | `round-the-mount-2` | prep-code | `Crowd.cs` | cleared, see below |

How 1 to 7 were read: `REVIEW-AFTER-C2B.md`.

**Tried together** (`together.cjs`, the drafts in this order): 1 to 8 go on, compile outside Unity as game, editor and pack with 0 errors, and each comes out again alone (25 December, on `1758a1c6`). Shaders are not covered by that.

**8, `round-the-mount-2`** (`5a82cee2`): people keep one side round the waiting mount. Read, and its walk tried again on models of my own.
- Nobody can be held for good: while somebody waits, their leg and way stay as they are, and the body comes up at least 1.1 m/s faster than the side moves. The longest hold was 0.5 s, 0.9 s with walls that come and go.
- The corner rule is right, also when somebody turns home on their way: the side is turned round once, not twice.
- With one stall or wall beside the line some still walk through the mount, on my flat model 11 of 100, today 18. So the life check can still say FAIL in a narrow street: then look where it was before calling it a fault of this draft.

## Gone back to the author
**`cloud-banks`** (prep-13-16; `SkyClouds.cs`, `CloudSea.cs`, `SaveCheck.cs`, new `LastLandsTour`). Read 25 December. The change to the game is right; its check is not whole yet. It goes on after 1 to 7.
- **To mend: the cost is measured in the wrong place.** `From` gives the camera back to the player, so `Cost` times the view from the town, which may hold no bank. The camera has to stay at the east eye (8330, 151, 2896 looking to 9500, 165, 2790) for all three timings, with or without `-shots`.
- **To mend: "thickest at dawn" is not checked.** Banks are counted from 0.02 up, so the count is much the same at noon. Show `climbed` and ask for more at dawn than at noon.
- Right: the sky's own clouds come out as before, line for line, and are drawn first, so a full list drops banks and not them. Puffs fade before the camera. No garbage. Only Cloudpiercer has seas of cloud, so nowhere else changes.
- The cost: the 0.1 ms rule is for the forest edge, where there are none. In Cloudpiercer up to 0.3 ms is accepted if it is measured looking into them; above that, fewer banks (`MostBanks`, or `many`).
- All later drafts of prep-13-16 need its `LastLandsTour.cs`, so it goes on before them.

## Two drafts in one file
Drafts for these files are cut on the ones above, or they will not go on: `FolkTour.cs` (4, 5, 7), `Mount.cs` (1, 2), `Wonders.cs` (5), `Crowd.cs` (8).

## What each draft must bring
Its base (which numbers above it stands on), the line in a check that fails without it, the switch if it costs time, the cost, the place for its picture, and `<name>.words.md` if anybody reads or hears new words. A shader must be compiled by its author, and says so.

## To look at in the first pictures
- **3:** a door lantern in a narrow lane and one in a tight corner, at 20:00. The white patch is gone; the corner one may now be too dim.
- **2:** the mount outside a small house when the game opens in it, and beside a bench or a field.
- **5:** the Sword-Planted Cliff on foot: is "Pull at a sword" offered where one would try it? The sound is the owner's to judge.
- **8:** Cloudrest, the street near (-36, -29), the mount waiting in it. Life check: nobody through it.
- **4:** the stranger at Leviathan Coast, clear of the fish rack.

- **`cloud-banks`, when cleared:** besides its own five views, one from the seat at the edge of the cloud (8852 E, 3094 N) and one from Cloudsaddle's street. A bank's puffs reach down to the ground, some 75 m under its middle, so at dawn they may hide the view that seat is for, or grey the hunting ground under the Long Stair (8576 E, 3012 N).

## To be heard or felt, by no picture
- **1:** driven off while riding, the mount comes along and does not slide back (move check).
