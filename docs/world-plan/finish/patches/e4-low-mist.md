# Mist lying low over water (L1710)

`Shaders/Air.shader` (`LowMist`), `Scripts/Game/DayLight.cs`, new check `LastLandsTour.LowMist.cs`. C# compiled outside Unity, 0 errors, and the shader with Windows' own compiler; **not run in the game**. No land build, nothing saved, no words. Off switch: `-nolowmist`.

Round sunrise on clear days, and longer on misty ones, a bank under a metre deep lies over water within about 100 m, in patches that drift. By reckoning it covers a third to over half of what is seen flat across the water, and next to nothing looking down. It uses the map of the waters that is there already, so it is absent where that is switched off (`banks`).

**To play:** `-only lowmist -shots`: pictures with and without, its cost, and gone at noon. Look for a hard edge at the bank or where the 100 m end. **The cost is not known yet**: over 0.1 ms, leave it out.
