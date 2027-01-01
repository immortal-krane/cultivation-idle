# e10-stages-above-water: six landing stages stand clear of the water

**Wrong:** the top of `landingStage` is its own zero, and a thing on posts is set at the level of the water. So its boards lie 1 cm over the water and only the rails are seen. At the Gate over the Water (Blackwind Marsh) this is probably the "red rails whose boards are buried" of FAULTS.md; the picture is no longer on this PC.

**Mend:** `"up"` 0.45 m (0.4 at Quarrel's End Ford) on six stages: the Gate over the Water, the Convent of Written Names, Quarrel's End Ford (two), Lowcloud Landing (two). Their posts reach 4.2 m down; after the lift they still reach the bottom, for it lies at most 3.4 m under the water by the stages. Who stands on one (Xia, at the Gate) looks for the floor underfoot while the game runs.

**Measured:** built deck 0.05 over a level of 0.04; at the ford 0.33 over 0.32.

**Needs:** the four lands and the engine's plans built anew (`shared/world/spots`, four files). No new piece. On top of the other e10 patches; they touch no same line.

**Not mended:** the same stage without `up` stands in the Red Dust, the Venom Jungle, the Leviathan Coast and the Thousand Isles too. Those are the other sessions' lands.

**Checked:** applies on the scratch copy after the eleven others; `npx vitest run src/steam/checks --maxWorkers=4`, 535 of 535. Not built, not seen. **Look at:** whether one gets up from the bank. At the Gate 2 to 3 m of deep water lie between bank and stage, as before.
