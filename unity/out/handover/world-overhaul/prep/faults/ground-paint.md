# D1: the ground's paint (`ground-paint.patch`)

Drafted 25 December 2026 by lands-6-8. Answers L1329 (steep banks), L1385 (wet rock at the water) and L1322 (the Battlefield's one red).

**It works on the lands as they are built.** Everything is worked out as the ground is drawn: a pack, no rebuild. No save, reward or price is touched, and there are no new words.

| What | Before | With it |
| --- | --- | --- |
| Rock near you | broad, soft bands beside every joint, and a padded look between them | thin joints, a finer grain, each small block a shade of its own. Beyond about 45 m the joints are as they were |
| Steep earth and rock | the road's picture and its bumps drawn out into streaks down the bank | the picture is laid on from the side, and the bumps from above are left out |
| The shore | dry down to the water | rock dark and shiny to about 0.95 m above the sea, sand and earth to about 0.35 m, with a ragged edge |
| The Battlefield | one red for a kilometre | patches of straw and ash, some 30 to 80 m across, the same in the ground, the grass and the far land |

**What causes the smear.** Two things, and the larger is not the picture. The rock's joints were measured over 18 cm, so each became a band 18 cm broad. The road's bumps, laid on from above, also reached the rock.

**The switch** is `-ground`: `0` is as before, `1,0,0` only rock and banks, `0,1,0` only the shore, `0,0,1` only the red country.

**The check** is `-ground test` with the views: the same moment is drawn with it and without it, and each view's line says PASS and how much of the picture changes, or FAIL below 0.5%. Without the patch there is no such line. Give it only views where the ground should differ:
- rock and banks: `pavilionW`, `stele`, `terraceE` in Frostpeak
- shore: `coastBones`, `towerBeach` on the Leviathan Coast
- red: `wide`, `country1` on the Battlefield

**Cost.** Not measured. The compiled ground shader grows from 2,223 to 2,546 instructions and from 22 to 24 texture reads, much of it skipped where it does not apply (flat ground, above the shore, land that is not red). My guess is under 0.1 ms at the forest edge. Measure it there with `-ground 0` and without, on the same pack, before keeping it.

**Checked.** It goes on today's main. The game's code compiles with Unity's own compiler for the editor and for the pack, 0 errors. The ground, far land, grass, cave and water shaders compile outside Unity.
**Seen** only in `ground-paint.jpg` (before above, after below): the real rock, colour and shore code on a made-up bank, drawn in software. The far land, the grass blades and the ground shader as a whole have not been seen, nor anything in the game.

**To look at in the first pictures**
- Cave walls use the same rock code, so they change too, by the first number.
- Rivers and lakes above sea level get no wet edge: the shader does not know their height. That would need a rebuild.
- The red country's trees keep their red.
- Rock from 15 to 60 m while walking: the finer grain must not shimmer.
- In the editor outside play the switch is 0, so pictures taken there show the old ground.
