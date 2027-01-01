# Landing stages, the Nine Hundredth Step, Ember's doors

Three patches from ex-lands-2, 1 January. No C#. Nothing is built or seen.

| Patch | Mends | Measured on the land as built | Goes on after |
|---|---|---|---|
| `e10-stages-three-lands` | Eight landing stages (Jungle 4, Coast 1, Isles 3) stand 0.45 m higher, so their boards show and not only the rails (G40) | boards at 0.05 over water at 0.04; at the Green Eye 33.05 over 33.00. Posts reach 4.2 m down, the bed lies at most 3.2 m down | nothing |
| `e10-frostpeak-last-step-clear` | Four ready-made stairs that stood side by side by the hut at the Nine Hundredth Step, and climbed into the air, are gone. The steps that lead there stay: they are pieces of their own, laid on the ground | the four go from 140 to 165 m, over ground of 146 to 157 m | nothing |
| `e10-ember-night-doors` | The three cinder gates into the crater of Cinderforge (west door, north door, south pass) may shut by night. The four arches on the land's edge stay open, and the old one at the edge of the ash | not measured: whether the leaves have room beside the arch | `after-e9-night-gates` and its leaves; without them it does nothing |

**Left as it is:** the stage at the Salt Frog Farm (5865/-6720) stands on the dry bank, not in water. Fernwater's spot stands on a stage the village builder made itself, 0.9 m over the water: its height stays.

**Test:** `npx vitest run src/steam/checks/stagesClear.test.ts`. All of `src/steam/checks` was run on a scratch copy: what failed there needs `hornPost` or `docs/BALANCE_REPORT.md`, which that copy does not have.

**If `spots-layout.py` is run again:** the stages need their `up` put back; the stairs are out of its layout file and of `places.json`.

**Look at:** each stage from the bank, and whether one gets up on it: Ropewater 3052/-5026, Green Eye 3388/-5880, Kind Serpent 2403/-6626, the Street Behind the Gate 10739/622, Unlit Steps 8274/-960, Quiet Oar 8223/-1545, Pearl Stair 9710/-2854. The Nine Hundredth Step from -200/1895 to the north-west. Ember's west door 5700/-576 at 21 h and 23 h.

**Not written:** the far mouth of the smugglers' cave on the Coast (CO7). Its cavern is not made, and where its first mouth stands is not settled; a mouth put down now would lead nowhere. It is one line once the cavern has its point `mouth2`.
