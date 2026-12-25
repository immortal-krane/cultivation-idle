# Five mends for the pack after C2b (25 December)

By prep-code. Drafts against main as it is after C2b. **Nothing here has been seen in the game.** Each applies alone; they compile outside Unity all together and with any one left out. No save changes shape, no check is loosened.

| Draft | Finding | Files |
| --- | --- | --- |
| `faults/mount-clear-of-things.patch` | second look, 4 | Mount.cs, Rig.cs (two words), ActsTour.cs |
| `faults/lanterns-off-the-wall.patch` | second look, 8 | DayLight.cs, RoomTour.cs |
| `faults/stranger-stands-clear.patch` (check only) | second look, 13 | FolkTour.cs |
| `faults/mount-driven-off.patch` | `reviews/movement.md`, 3 | Mount.cs, MoveTour.cs |
| `faults/planted-swords.patch` | F131.3, L2079, L4873 | Wonders.cs, FolkTour.cs |

## 1. The tiger in counters, plots and the player
**The finding names the wrong file.** The tiger is the mount (`Mount.cs`). `Companion.cs` is only used by the old town scene; no companion walks in the Steam game (F260). The mount never walks into a room by itself: it is *put* there when the player is set down (game opened in a house, sent home), and where no clear place was found, it was put 2.4 m aside whatever stood there.
- **Before:** in a small house it stands through counter and keeper; its tail and wings go through the player at a bench; it stands on the second plot.
- **After:** set down in a small house, the player finds it waiting outside beside the door, not in the way in, and within reach when they leave. Elsewhere it takes the nearest clear place within 12 m. Tail and wings count while the player works or speaks. The field's beds count as taken ground.
- **Check:** ActsTour, at every craft and both beds: it stands in nothing, on no bed, in no small house, and tail and wings clear of the player.
- **Unproven:** a great hall has room for it, so it may still stand in one beside the player. The tail's and wings' lengths are read off a picture. If there is nothing clear within 12 m the old fallback still stands.

## 2. Door lanterns
**It is the outdoor light, `DayLight.cs`, not the room lamps:** in the picture the glare lies on the outer wall, round each lantern. A lantern hangs about 0.35 m from the wall and light grows with the square of nearness, so the wall gets about 40 (5 / 0.35²).
- **Before:** white patches round door lanterns at dusk.
- **After:** the light itself (not the lantern) stands up to a metre out from a wall, and gives it 3.5 at most. A post is not taken for a wall. Rooms are untouched. The street before the door gets a little less light (3.5 of 5) from those lanterns.
- **Check:** RoomTour at 20:00: no wall near the door gets more than 9 from one lantern.
- **Unproven:** how it looks. If a wall is still too bright or too dull, `OnWall` is the one number to turn.

## 3. The stranger in the fish rack
**Already cured by the rebuilt Coast.** The picture is from C1 (24 December 15:25); the tile was built again at 20:23. In today's tile the nearest rack is 5.8 m from his place and the nearest thing of any kind 3.9 m. So his place is not moved, and `Folk.cs` is not touched.
- **Check:** FolkTour fails if anything solid is within 0.6 m of him; for the others it only says so.
- **Unproven:** a new picture. It is wanted from the next run.

## 4. The mount left at the fight
- **Before:** driven off while riding, the mount is set down beside the player and then slides back to where they got off.
- **After:** it stays with them.
- **Check:** MoveTour rides, is sent 14 m on, and a second later the mount is within 5 m.

## 5. Pulling at a sword of the Sword-Planted Cliff
`OWNER-DECISIONS.md` says nothing against it.
- **Before:** the swords are only looked at.
- **After:** on foot at the cliff's foot, "Pull at a sword". It does not come out: one short line (three in turn), a quiet ring of steel. No reward, nothing in the save.
- **Not the chest's code:** the third-press chest belongs to a secret that is found and saved. This uses the wonders' use key, as the Bell of Frostpeak does, which saves nothing.
- **Check:** FolkTour, as for the bell: offered, one pull a press, none for a second press at once.
- **Unproven:** the sound, and whether the strip offered (4.4 to 7.4 m before the cliff's middle, 21 m wide) feels right. The sword itself does not move: it is part of the cliff's model.
- The three lines are new small words, not story.

## Cut again after the reading (`REVIEW-AFTER-C2B.md`)
- **Mount:** the fallback ends the getting-off as well, so it does not slide back; it is never put in a doorway or on a stair; the check gives it three seconds to be clear before it judges.
- **Lanterns:** in a lane the light stands half way between the walls, and its strength is reckoned from the nearest wall where it ends up. So a lantern in a tight corner is dim: half a metre from the second wall it gives under a fifth of its light. Look at one in the first pictures.
