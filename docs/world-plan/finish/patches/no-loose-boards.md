# No loose lengths of boardwalk on the Blood Moon's dry ground

For the next build of Blackwind Marsh. Found by reading; not compiled and not built.

- **What was seen:** at The Gate over the Water red rails with lamps stand in the mud, their boards buried (`unity/out/e4/walk-e4/blackwindMarsh-w3-gate.png`).
- **Why:** `shared/world/sect-districts.json` counts lengths of red boardwalk among a district's buildings: `boardwalkRedLamp` 8 at the Gate, `boardwalkRed` 12 in the Outer Quarter (`moonPiles`). The layout lays walks as lines ("walks"), not as single pieces, so `Owe` (LandSpots.cs) finds none of them and takes all twenty for houses still owed. `DistrictHouses` then puts them up one by one on open, level ground, by dice. The report of 29 December says so too: `country: boardwalkRed: 12`, `country: boardwalkRedLamp: 8`.
- **What it does:** `Owe` passes over whatever begins with "boardwalk". One line. The walks themselves are laid by `Boardwalks` as before.
- **Nothing else moves by it:** both kinds stand last in their district's list, and each district throws its own dice, so its houses stay where they are. What is set after the houses, such as plants, may now also grow where the lengths stood. No other district, town or order counts boardwalk among its buildings.
- **Not changed:** the islet stays as high as it is, so people and the landing are reached with dry feet as today. The houses on piles, and the boats at their stairs, still stand over dry ground there; for water under them the islet has to be laid out anew, which is a layout, not a mend.
- **Files:** `Assets/Editor/LandSpots.cs`. Needs Blackwind Marsh built. No kit, no save, no words.
- **Off:** take the line out and build the Marsh again.
- **Look at:** the report has no line `country: boardwalkRed` or `country: boardwalkRedLamp`, and "The sects' districts, beyond their layouts" says 20 buildings fewer put up; the walk-e4 pictures `blackwindMarsh-w3-gate` and `blackwindMarsh-w23-rails` again; the Outer Quarter round -2740 E, -3270 N; the red walk north-west of the Gate (-2527 E, -3109 N to -2552 E, -3089 N) is still there.
- **Rows:** none hangs on it.
