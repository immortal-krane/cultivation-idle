# The bounty office's wall of notices, and hunters' things in the log cabins (AZ12, AZ13)

Apply after `e10-bath-basin` (the two change neighbouring lines of `HouseKinds.cs`).

- **Bounty office:** the long `noticeWall` stands where the small `noticeBoard` did. Where the wall is not in the kit, or the room has no free wall of 3.2 m, the small board stays.
- **Hunter village:** in every log cabin (the rooms called `cabin...`) bows and traps hang on whatever wall the home's own things leave. They are looked at only: no new word to read, no work, and they never take the place of something one can use.

Found with the sizes of PIECES.md, before the pieces are made (`node unity/tools/house-kinds.mjs`, which now checks the five cabin rooms):

| Room | What hangs there |
| --- | --- |
| cabinA (both) | bow rack, trap wall |
| cabinB | bow rack |
| cabinC (both) | hide frame, bow rack, trap wall |

The pelt rack (2.9 m) finds no free wall in any cabin. At 1.9 m it would stand in cabin C. Until then the hide frame, which the kit has, shows the pelts there.

Needs `noticeWall`, `bowRack` and `trapWall` in the kit. Without them nothing breaks: the rooms are as they were. `unity/Core.Tests/UpperTests.cs` asks that every model of the lists is in the kit, so it fails until `peltRack`, `bowRack` and `trapWall` are made.

Checked: Core and the game scripts compile with the whole last pack on. Not seen in the game.
