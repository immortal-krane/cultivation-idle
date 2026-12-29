# e5-hunters-dare (living-world, for World-e5)

**The fault was the game's.** A hunter went for nothing heavier than itself by more than a twentieth. Reckoned from the
models' own sizes for every hunting ground (Beast.Weight): tiger 1.15 and great spider 1.20 against the ancient tusker's 1.64;
snow leopard 0.92 against the cloud crane's 1.03. So only the Azure Foothills' Lower Terraces ever had a hunt in the whole game.

**For the player:** at the Cloud-Sea Ledges the leopard creeps up on a crane, rushes and misses, as wolves do with rabbits.
At the Hunters' Trails the tiger or the spider creeps up on a tusker; the tusker turns on it and stands, and the hunter runs.
They sleep by day there, so it is seen from about 18:00 to 7:00. Nothing is wounded, nothing else of the hunt changes.

- **Files:** `Herd.Life.cs` (`Hunted`, `Begins`, `Lives`), check `HerdLifeTour.cs`.
- **Off:** `-nostandsto` (the old rule).
- **The check** had a fault too: it looked at noon, when tiger and spider sleep. It looks at 18:30 now, and a ground where hunter and grazer meet and nobody ever hunts is a FAIL, no longer a LOOK.
- **Play:** `-savecheck herdlife -testcultivator -land southernWilds -shots`, the same with `-land cloudpiercer`, and with `-land azureFoothills` (must be as before). Then `-land southernWilds -nostandsto`: it must say FAIL "no hunter there goes for any grazer".
- **Look at:** `herdlife-1-creeps.png`, `herdlife-2-stands.png` (Wilds: the tusker faces the hunter, their bodies do not touch), `herdlife-2-rushes.png` (Cloudpiercer).
- **Rests on nothing else.** No land build, nothing saved, no words. Compiled outside Unity (0 errors); not run, not seen in the game.
