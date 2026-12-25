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

How 1 to 7 were read: `REVIEW-AFTER-C2B.md`.

**Tried together** (`together.cjs`, the drafts in this order): 1 to 7 go on, compile outside Unity as game, editor and pack with 0 errors, and each comes out again alone (25 December, on `1758a1c6`). Shaders are not covered by that.

## Gone back to the author
Nothing yet.

## Two drafts in one file
Drafts for these files are cut on the ones above, or they will not go on: `FolkTour.cs` (4, 5, 7), `Mount.cs` (1, 2), `Wonders.cs` (5).

## What each draft must bring
Its base (which numbers above it stands on), the line in a check that fails without it, the switch if it costs time, the cost, the place for its picture, and `<name>.words.md` if anybody reads or hears new words. A shader must be compiled by its author, and says so.

## To look at in the first pictures
- **3:** a door lantern in a narrow lane and one in a tight corner, at 20:00. The white patch is gone; the corner one may now be too dim.
- **2:** the mount outside a small house when the game opens in it, and beside a bench or a field.
- **5:** the Sword-Planted Cliff on foot: is "Pull at a sword" offered where one would try it? The sound is the owner's to judge.
- **4:** the stranger at Leviathan Coast, clear of the fish rack.

## To be heard or felt, by no picture
- **1:** driven off while riding, the mount comes along and does not slide back (move check).
