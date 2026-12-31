# after-e6-snow-falls: snow reads white, ash reads grey, and both fall

**Written on 31 December, rows E368.1a, E368.r1 (Ember) and E147.2a (Frostpeak), from FAULTS.md. NOT PLAYED.** Compile and tests: SET-7.md.

- **What a player saw:** black specks about 3 cm wide that blow level and never fall, on the white side and on the grey side alike.
- **Why:** the ink is drawn from the depth picture, and these motes were solid things that write depth. Anything so small is all line and no colour.
- **The mend:** what is on the wind is now a soft round flake of about 9 cm that writes no depth, so the ink cannot see it. Snow and ash sink at about half a metre a second from 4.4 m up and drift a little. The down at the Roc's Sill keeps flying level, as down does, and only gets the new look. By night each keeps a little light of its own, ash more than snow.
- **Cost:** as many pieces as before (90, 90, 30), with 4 corners each where there were 6, and 2 faces where there were 8. Not measured.
- **Files:** `Resources/Flakes.shader` (new, with its .meta), `Scripts/Core/Motes.cs`, `Scripts/Game/School.Motes.cs`, `unity/Core.Tests/MotesTests.cs` (one new check). **Switch:** `-oldmotes` gives today's look. No land is built for it, no words, nothing in the save.
- **How it knows snow from down:** the row names a colour (`low`). A layout can say `"fall"` in metres a second, or 0, whenever a land is built again.
- **What is proven:** the sums of the fall. The shader's own code passes Windows' shader compiler with stand-ins for Unity's functions; Unity itself has not compiled it.
- **Look at:** the views `warmSnowHermitage-white`, `-grey` and `-both` by day and by night, with and without `-oldmotes`; the Roc's Sill by day. The log must not name a shader that fails.
- **If it is too much or too little:** `FlakeWide` (size) and `0.55f` (how fast) in `School.Motes.cs`.
