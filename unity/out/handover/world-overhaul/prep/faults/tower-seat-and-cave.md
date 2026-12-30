# What the night's walks through World-e4 found in the Azure Foothills (30 December 2026)

Read from the logs, pictures, models and road lists. Nothing was started. **Nothing here should stop World-e5.** Both patches are for the pack after it, and both want the **Foothills built again**; SET-6 does not build them yet.

## `tower-and-seat.patch` (four editor files)

`git apply --ignore-whitespace`. Fits main and steam-lore; the whole editor code compiles with it outside Unity. **Not built, not seen, not played.**

- **The drum tower in the middle of Cloudrest.** Twelve solid blocks fill its south arch: steps for the door of the tower's room, which stands on a deck 8.6 m up, were laid from the street. They go; the stair on the north side, by which one really goes up, stays. The gateway's floor also stands 0.72 m over the street in the south and 0.44 m in the east and west, and one steps 0.3 m. Each of those arches gets steps. Today only the north arch lets one in, and there is no way through: one walks round.
- **The seat by Twin Falls.** A spruce of the sect stands 3.6 m before it and hides the falls. The sect's trees are planted before the seat is chosen, and nobody felled them. Now a seat's view is cleared of them too. In the Foothills of World-e4 two more trees in that view would go (12 and 38 m off) and none at any other seat. Doors and fishing places are left as they are.

Look at, once built: `walk-falls` goes through the tower with no stop; the build's report says how many trees were felled; the view `w2C-falls`.

## `cave-mouths-dark.patch` (two kit recipes)

The mouth behind the lower fall looks walled up because it nearly is: a block meant to stand behind the hole reaches 0.3 m in front of its dark back wall, and it wears the cliff's pale rock. It moves back by 0.55 m. The Ember, bone and other mouths of the same recipe (`rock_mouth` in `delves.py`) have the same block and get the same mend; theirs is dark rock, so nobody noticed.

Tried on the finished models by moving the block: every look into the middle of `fallMouth` then ends on the dark wall. **Not** made in Blender. It wants `fallMouth` made again for the Foothills, and the mouths of `delves.py` (`mouthJaw`, `mouthFurnace` and their sisters) with the lands that use them.

## An estate has no gate (a choice, no patch)

The noble estates of the ward (45 to 75 E, 130 to 180 N) have a hall in the gap of the front wall and no gatehouse. From the street one sees a wall. `FoothillsCity.cs`, the case "noble", leaves a gap of 10 m. The rich gate of the other yards (`compoundGateRich`) would do, with the hall set back behind it. That moves the hall into the front yard, so it wants somebody who can see the plan of the plot.

## Where the walkers stopped, and why

| Walk | Whose fault |
| --- | --- |
| falls, hermit, sect at the drum tower (0 E, -4 to -11 N; 11 E, 0 N) | **the game**: above |
| sect, all other stops | the walk. **Its road was from 17 December: these stops lie up to 204 m from any road of today** |
| hermit, north gate | the walk cut the corner of the gate; the falls walk went through the same gate |
| hermit, the end | the last leg goes over the stone table and a bank of 0.8 m, 6 m before a plain, open mouth |
| den, out | the walk missed the end of the footbridge by cutting its corner; on the way back it crossed the bridge |
| den, back (689 E, 641 N) | caught once on the rocky edge of the path and got on by itself |
| mill | the last leg goes straight over the canal; the builder's own check walks to the mill and back |
| bell | the last 42 m are a straight line up a bank; the builder's own check walks to the seat under the bell and back |
| halls, marsh, causeway | a bank of 1.3 m; a straight line through a house, a fish rack and shallow water; the outside of a bridge's rail |

Clean both ways: well, hundred, oasis. Nobody fell through the ground, and the camera never went under it.

The Foothills write their roads to `roads.txt`, not `azureFoothills-roads.txt`, and the route maker took an old file of the second name for `routes.txt`. It reads the right one now, and `routes.txt` is made again from the lists of World-e4. `walk-e4.txt` was right already.
