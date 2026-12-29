# The stones in the mine yards of dry, burnt and cold lands wear no moss (L5572)

`Editor/LandStones.cs` (new), and one or two lines each in `FoothillsPlants.cs`, `FoothillsVillages.cs` (`MineYard`) and `FoothillsWays.cs`. Goes on after `set-4.txt`, before or after `plaster-marks`.

- **Why:** the stone that replaced the mossy boulders (`nature/rock3`) has moss painted over its own foot: more than half of its picture is green.
- **What it does:** in the yards of Red Dust (both mines), Ember, the Battlefield, Kunlun and Frostpeak the same stones stand on the same spots at the same size, by the same dice, in a dry copy of that picture: the moss is turned to stone, in the colour of the rock the land's mine is cut into. The copy is made by the builder from the picture we have, once, into `World/Materials/Plants/rock3-tex0 dry.png`; each land gets its own material in its folder `Stones`.
- **Not touched:** the usual stone everywhere else, also elsewhere in these five lands, and the yards of green lands. Nothing in the kit, no save, no words.
- **Needs:** a build of the five lands (all of them are in tonight's round). No kit, no Blender.
- **Off:** take a land out of `mineRock` in `LandStones.cs` and build it.
- **Look at:** `under-<land>-mine-mouth` of the five and `under-redDust-mineKilnrow-mouth`. In the report `THE DRY STONES HAVE NO PICTURE TO DRY` must not appear.
- **Proven:** compiles with the whole of set 4 and `plaster-marks` (game and editor, 0 errors). `dry-mine-stones.jpg`: above the stone as it is, below as it will be, in the order of the lands above, drawn outside Unity from the real model and picture. **Not proven:** not built, not seen in the game.
