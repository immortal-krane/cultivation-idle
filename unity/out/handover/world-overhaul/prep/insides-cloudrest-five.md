# Cloudrest's five shut houses, on paper

For Azure Foothills' **next rebuild, not this round.** Nothing here is built, compiled or walked in the game.

**Drafted 2026-12-23:** `faults/cloudrest-five.patch`; see its section at the end of `faults/faults.md`. It turns and moves the houses after they are chosen, so "What the builder needs" below is done in a simpler way.

**How it was worked out:** every solid box and the height of the ground were read from the built city, 14 to 16 m round each house. A body 0.7 m wide was then walked over them, from a neighbour's door that is known to be reached to the spot before the shut one. Slopes over 40 degrees stop it. Metres are E and N, as in the reports.

| House | Why it is shut today | The way to open it | Walked on paper |
| --- | --- | --- | --- |
| `resPoorC` 151 E, 49 N | Its door is at the west end of the front, with the next house's corner right before it (0.5 m) | **Mirror it.** The door is then at the east end, at a yard 5 m wide. It neither turns nor moves | reached, also by a body 1 m wide |
| `resCommonI` 238 E, -149 N | It is only on the list `TooTight`. When the list was made another house stood here (`shopCommonA`), with a bank before the door | **Strike its line off the list.** The ground is level for 1.7 m before the door now | reached, also by a body 1 m wide |
| `shopPoorB` 215 E, 138 N | Its door is in a lane whose ends are 0.7 m wide | **Turn it about, to face south, and move it 1.6 m north.** There are then about 1.9 m between its porch and the south wall, and about 1 m behind it | reached; a body up to 0.84 m wide gets there |
| `resRichC` 73 E, 179 N | Its door is in a lane 1.6 m wide, closed at both ends by the neighbours (0.6 m) | **Turn it about, to face west, and move it 1.4 m east.** The lane before it is then about 2 m wide and open at both ends | reached, also by a body 1 m wide |
| `shopCommonA` -238 E, -30 N | Its yard has no gateway, and the yard's north wall ends right in front of the door | **Cut the last 2.8 m off that wall**, from 245.35 W to the shop. It neither turns nor moves | reached; a body up to 0.9 m wide gets there |

So two are turned and moved, one is mirrored, and two stay as they stand.

**Kept places, seats and stories:** none of the land's 75 kept places, seats and story spots is within 25 m of any of the five, and nobody's daily way comes within 8 m. Nobody's day ends at four of them. One townsperson's day ends inside `shopPoorB`; the builder picks that spot again at every rebuild, so look that they still get home.

## What the builder needs
The houses are chosen and turned in `FoothillsKits.cs`. All of it fits in one small list by position, read where `TooTight` is read now, and then the four lines of `TooTight` go. **They must really go:** the list shuts whatever stands within 1.41 m of a point, and `resRichC` moves only 1.4 m:
- **mirrored:** `KitPick.mirror` turned round for `resPoorC`;
- **turned:** `face` of the footprint set to the other side, for `resRichC` and `shopPoorB`. Set it before `Fit`, so the same kind of house is picked. For both, check first that the front lies along the footprint's own x; `face` can only turn it that way;
- **moved:** the footprint's middle, before anything else reads it (gateways, grass, people);
- **the wall:** `Gateway` with its middle at 244.25 W in the yard's north wall. The piece left over is under 0.6 m, and `Gateway` drops it.

Moving a footprint changes the numbers `Fit` uses for its small random choice and for mirroring. **Hold the model and the mirroring** of the two moved houses, or another house may stand there.

## To look at after the rebuild
- "Check the insides": 643 of 643 doors, with the list `TooTight` empty.
- The eaves of `resRichC` against the neighbour's to the east: only about 0.2 m is left between their stone bases, and the eaves will meet.
- The steps of `resRichC`: about 1 m is left between their foot and the wall. One comes in from the side.
- The short west part of the yard wall at `shopCommonA`: that its cut end looks finished.

If a turned house looks wrong in its row, leave that one shut. The other three do not depend on it.
