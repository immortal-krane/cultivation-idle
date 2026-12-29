# Every wall its own marks (L5604, L5605)

Against `6555ac9f`, for World-e5. It fits beside `set-4`: no patch there touches the same files.

- **Why it was so:** the plaster picture is 3 m wide and lay side by side, so the same cracks and spots came back every 3 m, on every wall. It also does not meet itself at its edges, its normal map least of all: those were the dead straight lines above the doors.
- **What is new:** a shader for plaster only (`Shaders/Plaster.shader`, `Plaster.hlsl`). About every 1.8 m a wall takes another piece of the same picture, some turned left to right. Which piece goes by the house's place, the wall and the place on the wall, so twins differ, and so do the two sides of a wall. The pieces run into each other over 20 cm, and the picture's edges are never shown.
- **No kit and no land built again, no new picture.** All lands share the plaster's materials. `Editor/PlasterWalls.cs` gives them the shader, and the pack calls it by itself (one line in `BuildPlayer.WorldTo`). One line in `FoothillsKits.cs` keeps it so when a land is built. The materials in `Assets/World/Materials/MaterialMaker/plaster` change with it: commit them.
- **Files:** those two shaders, `PlasterWalls.cs` and `Scripts/Game/PlasterMarks.cs` are new; one line each in `BuildPlayer.cs` and `FoothillsKits.cs`.
- **Off:** in the game `-sameplaster`. For good: menu *Ascendant Dao / World / Plaster: as it was*, and take the line out of `BuildPlayer.cs`.
- **Cost:** no more memory for pictures, one more shader to compile. A point on a wall looks into three pictures 1.39 times on average instead of once (counted), and the shader is about a fifth longer (1077 against 896 instructions with sun, lamps and shadows). Frame time is **not measured**: compare in a room and in a town street with and without `-sameplaster`.
- **Look at:** `rooms-each/room-shopCommonB-62-up-night`, `room-resCommonG-37-in`, `room-sectDormGreen-78-in` (marks), `room-shopRichB-75-in`, `room-shopPoorC-71-in` (straight lines), `rooms-wilds/room-hmWildsHall-2-in` (twins); one street by day. A pink wall means the shader did not compile. `[Plaster]` in the pack's log says how many materials it changed.
- **Known:** where two pieces meet, a peeled spot can end in a soft edge.
- **Proven:** all four passes compile with the Direct3D compiler against the project's own URP; both C# files compile against Unity's libraries. `plaster-marks.jpg`: left as it is, right with the patch, three houses, worked out by the same sums outside Unity. **Not proven:** nothing was run in Unity or the game.
