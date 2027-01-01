# after-e9-crater-vents: the crater takes part in the Cinder Widow's fight

**Written 1 January. Compiled outside Unity with no errors. NOT PLAYED.** Line EM8, rows L1919 and L4639 (its first). The owner's yes: QUESTIONS.md, part 2, "the same damage a minute", "vents at the Widow's crater".

- **What a player meets:** four vents round her lair. Five seconds after the last, the nearest one (never the same twice running) begins to glow. It glows two seconds, with the same ring on the ground that tells a blow, then bursts in fire. Step out of the ring, 2.4 m, and nothing happens.
- **No more damage than now:** whoever is caught is struck as by her, by the engine's own figures, and the whole of her time between two blows is added to her wait. No vent bursts while she draws back or runs. So a vent can take the place of a blow of hers, never add one.
- **Files:** new `CraterVents.cs`, `BlowRings.cs` (the ring can now tell something that is no beast), new `LastLandsTour.Vents.cs`. No land build, no words, no new sound, nothing saved. **Switch:** `-novents`.
- **Cost:** in her fight up to five small draws, one light and the ring. Elsewhere one look in half a second. Not measured.
- **Check:** `-only vents -shots` on a throwaway account that the Widow may be fought on; with `-novents` it must say FAIL. If she is not in, it says NOT TRIED, and that is no pass.
- **Look at:** `vents-glow`, `vents-burst`: is the glow seen by day on the red ground, do the vents stand on the crater's floor and not on its wall, is the fire too large?
