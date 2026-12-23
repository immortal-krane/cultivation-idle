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
