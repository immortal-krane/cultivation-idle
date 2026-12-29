# The Foothills mine has its name on its board (L5393)

- **File:** `Scripts/Game/Underground.cs`. **Script only, not compiled.** Nothing to import, no land build.
- **Why it was blank:** `LandSigns.cs` letters gates, halls, places and shops as a land is built; a mine is none of these.
- **What is new:** the plain mine mouth (`mineMouth`) writes its own title on its board when it has a real name: "Foothills Mine". Pits and diggings without a name of their own stay bare, and the mouths made for a land have no board. No new words: the game already says "The Foothills mine found."
- **Look at:** `under-mine-mouth`, from within 34 m. The letters must lie on the wood, neither in it nor before it.
- **Off:** take the patch out again.
