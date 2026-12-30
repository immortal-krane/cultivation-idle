# A mine's door in its own rock, and ore in its own colour

Patch: `mine-mouths.patch` (`LandStands.cs` beside `OwnPiece`, and one line each in `FoothillsKits.cs`, `GreatInsides.cs` (`Leads`), `FoothillsVillagePeople.cs` (`YardWork`) and `LandMends.cs` (`WorkAt`)). From structures.
Applies to the tip of `steam-lore` of 28 December, before or after `aged-houses-and-signs.patch`. **Not compiled, not built, not seen:** the models are written and wait for Blender.

- **Rows:** L5571, L5576, L1340, L5572, L5573 (each mine looks like its land from the outside).
- **What it does:** nine lands put `mineMouth_<land>` where they had `mineMouth`: same 13 x 7, same way in, same boxes, same cavern behind. Ore heaps and carts take the land's tone. No plan needs a line; one that has `"pieces"` keeps its own.
  It also mends one thing: at a heap of the land's own (`oreHeapRed`) nobody came to lift ore, for the people looked for the name `oreHeap`.
- **Switch off:** without the models in the kit every land keeps the common ones.
- **Needs:** the kit set `mouths`, and one build of the nine lands (the same build as the others').
- **Look at:** walk into and out of each of the nine; somebody lifting ore at a heap in Red Dust.
