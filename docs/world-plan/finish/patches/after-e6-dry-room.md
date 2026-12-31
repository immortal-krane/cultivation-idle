# The dry room of the Roofs Below puts one out at its lamp

**Fault (World-e6, 31 December, `unity/out/e6/new-caves`):** the line at which one leaves a cavern runs across its whole width. In the dry room the lamp, the oil and the board one blows on stand beside the door, past that line. Whoever walks to them is outside, in the water. Found by `-savecheck under -only willowmere:roofsBelow`.

**Mend:** where something stands beside the door and past the line, only the two metres before the door itself let one out. Looked for in all 56 caverns of the kit: no other has a thing there, so nothing changes for them. Code only (`Underground.cs`), no save, no words, no model.

**Played in the test copy, 31 December, 01:50 (`unity/out/e6/new-dry-room`):** in, past all 35 places, and out; the lamp in the window is reached. Before: 4 places, then outside.

**To see after the pack:** the same check says PASS for the Roofs Below; one lights the lamp and stays inside; one goes out at the door as before.

**The Tomb of the Ninth Serpent is another matter.** Its spot `smallest` (0/1.0) lies before the door itself, past the line at 1.7. Moving the line past it was tried in the test copy (`unity/out/e6/new-doors`) and **shut one in**: the wall stops one short of it. So the spot has to move into the room (about 0/2.2, turned to `python1`): asked of structures, with the five models of `kit-twelfth`. Until then `-savecheck under` says FAIL there; in play the smallest can be greeted from inside the line.
