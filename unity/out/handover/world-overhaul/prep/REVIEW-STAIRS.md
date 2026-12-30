# Review: the stairs that need mending (`dbd1f64f`)

By `cleanup-1-4`, 2026-12-23. By reading, and by measuring the built lands' files. Nothing built, compiled or run.

**Verdict: all cleared but the gates.** The gates' own mend is right, but it must not go in without mend 1 below.

## Mend first
**1. Thirteen of the 85 gates could no longer be entered from their street.** I measured the ground before and behind every gate as built (`node .../prep/stairs/gates.cjs`).
- Behind, the ground is level with the gate. In front, the street often lies lower: a lot is levelled as a whole, and `Doorsteps` in `FoothillsKits.cs` passes gates by, since they are no `Open` building.
- Today that does no harm, for nothing there is solid. With solid steps, the lowest is 0.14 to 0.15 m above the gate's foot, so a street more than about 0.15 m lower makes a first step of over 0.3 m.
- Azure 4 (1.28 m at 171 east, -100 north; the others 0.34 to 0.39), Red Dust 6 (0.17 to 0.55), Ember 3 (0.16 to 0.39). The two smallest are at the edge of what can be measured.
- *Way out:* let gates through to the last part of `Doorsteps`, "where the street runs lower, more steps go down to it", and to that part only. Start them where the kit's steps end (0.95 m out for the plain gate, 1.55 m for the rich), and begin at a drop of 0.13 m, not 0.17. This is Unity code, for the three lands' rebuild. If kit and lands go in together, no gate is ever shut.
- `try_stairs.py` walks on level ground only, so it could not show this.

**2. The shared kit is one for all lands, but solid boxes are kept in each land.** If the shared kit is built in B1 and the game packed before B2, Frostpeak shows the bell's burners in their new places, while the old burner's box still stands unseen in the middle of the stair. The mills and Azure's gates would only look new and stay as they are to walk on. *Way out:* put `bellTemple` in the kit with B2, or say so in the notes of a pack made between.

## The three questions
1. **Does anything count on the gate's floor being open?** Not that I found.
   - Villagers already walk at the floor's height (`DoorOf`, `FoothillsWays.cs`), not through it. Going out at the back they slope from the floor's old edge to the yard, so they will float up to some 0.4 m over the new steps of a rich gate. Small; the way out is to start that slope where the new steps begin.
   - A save made in a gate: `Rig.Stand` looks for the floor from 1 m above, finds the new one and stands one on it.
   - Lanterns and water vats stand clear of the floor.
   - The threshold (0.2 m) is still only drawn. One's feet pass through it, as today.
2. **`frost._flight` without `bare`:** the same, line by line: same corners, same boxes, for every user. With `bare=4` the cheeks keep their slope.
3. **`bloodHall`:** right. Twelve steps of 0.20 m over the same 4 m; the lowest is 0.20 m.

## The rest
- `bellTemple`: 1.4 m between the end of the cheeks and the rail, enough to turn off. The burners stand clear of stair and rail.
- `saltTower`, `firstFurnace`, the mills: right.
- **The sets are right:** `frost.py` and `willow.py` are in the shared kit; `redland`, `mire` and `ember` are sets.
- **The patch goes on** after `insides-parts`, `pier-lantern` and `caverns-kit`, and `mill-in-canal` goes on after it.

## The gates' missing mend, `stairs-gates.patch` (`7abe3ce7`), 2026-12-23
**Cleared by reading.** With it, all stair mends are cleared. The two patches go in together or not at all. Not compiled or run.
- **Tried on the measured ground:** I walked a body 0.35 m round up to all 85 gates, with the numbers from both patches (now in `stairs/gates.cjs`). With the new kit alone, 21 gates have a step over 0.3 m; my first count of 13 left out the body's width. With this patch: none, and no step is over 0.18 m.
- **What the reports should say:** steps at 24 gates: Azure 8, Red Dust 11, Ember 5. Not 4, 6 and 3.
- Houses and shops get the same steps as before: only the code was moved.
- **To look at:** Azure's gate at 171 east, -100 north gets 8 steps, 2.4 m out into its lane.
- **Villagers and gates, as today, not made worse:** yes, `TooHigh` keeps them out of all 18 rich gates, and of 33 of the 67 plain ones too, for a gate is drawn up to 8% taller than its model and any small drop does the rest. Nobody lives in those courtyards. Now that gates have steps, the limit could be higher for them: a wish for later, and not part of this.

## All stairs checked (`bb3a1147`), 2026-12-23
Read by `cleanup-1-4`; the count was not run again. **No new fault, and the two patches stay as cleared.** The five groups add up to the 5,444 flights. Two small things for the author:
- **The body on paper is a little smaller than the player.** `reach.py` walks one 0.3 m round that needs 1.72 m of height; the player is 0.35 m round, with a skin of 0.04, and 1.8 m high. A way 0.6 to 0.78 m wide would pass on paper and stop one in the game. Longer flights were walked at 0.35 m before. *Way out:* walk the 436 once more at 0.4 m round and 1.8 m high, and look only at those that then fail.
- **The eight rows name ten models, not eleven,** and 102 of them stand in the lands, not about 110.

**The larger body is walked since (`6e1b0588`):** 422 of 436 pass. 13 of the rest are a board at the foot of a wall and no stair; the last is the Cloud Pagoda's upper stair, where by numbers the player's round head passes with 0.19 m to spare. No new fault. Walk that stair in the game.

The things for the game are in the run list.
