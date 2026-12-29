# The planked walk on Kunlun's rim, without a rope in the air (L2071)

For World-e5. Changes only `kunlun.json`. Takes up `kunlun-hung-walk` again, whose `HungWalks`, colonnade and bench are in World-e4.

- **Seen in the trial of 29 December** (`unity/out/trial88/hung-kunlun.jpg`): the hand rope and iron pins of `cliffWalk` are made for a wall of rock. On the rim there is level grass behind the planks, so they hung in the air.
- **What it does:** a second piece, `cliffWalkOpen`, is the same walk without that rope and its pins. The rope on the side of the drop stays. It hangs at the same place and height as in the trial (9290 E, 882 N to 9266.7 E, 886.1 N, deck 203.3).
- **The walk behind the Westwind Bell** (7894 E, 1105 N) takes the open piece too. The slope there is gentle, so the rope can have no wall there either. That is reasoned from the ground, no picture was taken.
- **Kit first:** `cliffWalkOpen` (set `steeps`) must be in the kit before Kunlun is built, or both walks are missing and the report says `NOT IN THE KIT`. The code is in `art/blender/steamkit/steeps.py` on main; structures builds it once World-e4 stands. If it does not come in time, leave this patch out.
- **Needs:** the one kit piece, then Kunlun built. No code, no save, no words.
- **Off:** take the `"hang"` line out and put `cliffWalk` back at the bell, then build Kunlun.
- **What it does not do:** it is a walk along the rim with the drop on one side and meadow on the other, not a passage across a rock face. L2071 is `partial` with it, not `done`.
- **Look at:** pictures 1, 2 and 7 of the trial again, and the bell's walk from its land side: nothing in the air. The report says `hung on a cliff: 2`.
- **Proven:** the patch goes on the tip, the plan reads as JSON, the piece's code reads without errors. **Not proven:** the piece is not built, nothing is laid out or seen.
