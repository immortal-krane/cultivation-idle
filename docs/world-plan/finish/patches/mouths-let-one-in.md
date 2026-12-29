# Mouths that let one in, a check that walks right, and boxes that are not inside out

Goes on after `set-1`, and on the expansion's checkout as it lay on 29 December. Compiled outside Unity (game and editor, 0 errors). **Not run in the game.**

## The five mouths of `under.log`

| Mouth | At fault | Why | Mend |
| --- | --- | --- | --- |
| Grotto Door | **the mouth** | the hill comes down into it: one stands against earth 3 m in, the dark begins at 4.3 m | the dark moves out to where the ground rises |
| The Throat | **the mouth** | the same, 3 m in | the same |
| Court of Small Foxes | **the mouth** | the same, 0.8 m in | the same |
| The wreck's holds | the check | it set the walker down 7 m before a door in a ship's side, over water. A player comes by boat and along the planks | the check sets down where one comes out, if there is nothing to stand on further off |
| Leopard's Three Doors | the hour, most likely | the leopardess lies in the doorway at 10:00 (seen in the picture) and is solid; by her plan she goes from door to door | the check waits, and moves the clock on, up to six hours. It writes the hour at which it got in |

The account was at fault for none of them.

## What it changes

- `MouthGround.cs` (new), `Underground.cs`: when one comes within 14 m of a mouth, the ground in the middle of the way in is looked at once. If the land stands more than 0.45 m high before the dark begins, the dark and the spot where one comes out move forward. Every other mouth stays as it is. This helps any mouth with the same fault, not only these three. Off: `-deepmouths`.
- `CavernTour.cs`: the two checks above.
- `RoomDress.cs`, `UpperDress.cs`: a piece in a mirrored house is turned round before its box wakes (row 3 of `FIRST-PLAY.md`).
- `LandStands.cs`: the same for the shop doors on mirrored buildings (`doorSmith`, `doorWeaver`, `doorJoiner`, `doorPotter`). **Only in lands built after this patch.** Lands not built again keep these warnings.

## What to look at

1. `under` once more. The log says `[Underground] the hill stands in ...` for the three mouths, and all five let one in. A mouth that is named there and was not on the list had the same fault.
2. One walks out of the three without being taken in again at once: the way out moved with the way in.
3. In the picture of each, how much of the hill shows inside the mouth. It can still look like earth and not like a dark hole. To mend that the ground behind has to be cut, with the layout tool and a land build: after Thursday.
4. Azure's round: no `BoxCollider does not support negative scale` with `/Room/` in its path, and none with `On the buildings` in a land built after this.
5. If the leopard's door still lets nobody in at any hour, the cause is another one: tell lands-c.
