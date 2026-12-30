# Nothing of a trade is put on the stair

**For:** World-e7, before Thursday 15:00. Program only: no land, no room model and no save is touched.

**What was wrong.** The stove in the Mourners' Inn and the board in the needle house are in no room plan. The game puts them in when the house is entered (`HouseKinds.Find`: what a trade has and its room lacks, against a free bit of wall). It looked at the room's boxes only, and a stair is a slope of the house, not a box. So it could not see one. It is not two houses: of 114 rooms with a stair, 94 can get something on or right before it, depending on the trade.

**What it does.** `RoomThings` hands over the slopes of the house's stairs, and `Find` keeps off them, off what is under them, and 0.7 m off either end where a flight begins or ends on that floor. Only what finds no other place may stand beneath a flight that is well over one's head.

**Tried outside Unity**, with the game's own finder on the kit's rooms:

| | before | after |
| --- | --- | --- |
| Mourners' Inn, stove | -0.0/-5.3, on the stair | 1.8/-5.3 |
| Needle house, board | -0.0/-3.4, on the stair | no place, so none |
| every trade in every room with a stair (22,230) | 7,434 on a stair | 0 |

`unity/Core.Tests/UpperTests.cs` has three new cases; its 12 cases without the kit pass. The part in `RoomThings.cs` compiles against Unity 6000.6.7f1's own libraries, by itself and not with the whole game. **Not played.**

**What goes missing, please know it:**

- The needle houses have no notice board any more: there is no other wall long enough. Its page goes with it there. They gain a shelf.
- Of the 74 houses that a trade was dealt to in the lands' reports, one loses a thing: the tea table of `thousandIsles:daoPavilion` (the lake pagoda). Its question post stays.
- Things in other houses with a stair may stand a metre or two from where they stood.
- `HouseDeal.Fits` (the builder's report) is not told of stairs, so its "NO PLACE" can miss these two.

**To see it:** walk the two houses again, up and down: -3209/2154 and -3130/2843.

## The third room, `resCommonI` at -2676/1991: not mended

No post stands there. The walk goes to the seat between the table and the front wall (`resCommonIRoom3`), and that gap is 0.63 m: the stool begins 0.63 m from the wall (`COL_4`), and a body is about 0.74 m wide. Somebody sits on the stool. The picture `room-resCommonI-34-stopped.png` shows it, with the table's own line on the screen, so a player lacks nothing. It is the room model: table and stools 0.15 m further into the room, in Blender, when that room is next built. The neighbours that are walked without a stop probably have another of the four rooms; the log does not name it.
