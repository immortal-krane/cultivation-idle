# Beds for the last people of the Venom Jungle, for the pack after World-e5

`shared/world/spots/venomJungle.json` and one count in `Assets/Editor/FoothillsWays.cs`. **The Venom Jungle needs a new build.** No new words ("a house" and "a cottage" stand in many places), nothing in the save. Nobody is taken out, and nobody with a name, a task or a story is moved. Row L1140.

**One stays without a way home, on purpose:** the townswoman at the herb trays by Old Hundred Poisons' hut (6833 E, 6832 S; there from 8 to 16). She has no name in the game. The hermit lives alone, and a house for her would end that. Decided by the expansion session on 30 December. She leaves out of sight, and the report goes on naming her. She is the one known exception.

## Who they are

The report of World-e4 (`unity/out/venomJungle-report.txt`, 29 December, 17:06) counts 17. It names 15:

| Who | Where | Why |
| --- | --- | --- |
| Seven tea sellers and their seven guests | the Moth Market, about 6237 to 6260 E, 5950 to 5981 S | The market has twelve stalls and no house. The nearest houses are at the Ninth Jar House, some 1,600 by the builder's reckoning |
| A townswoman who buys at the herb trays | 6833 E, 6832 S | The only roof there is Old Hundred Poisons' stilt house, a kind that does not count as a home, and he lives there alone |

**The other two are most likely a fault in the count.** Two more tea sellers were shut in and taken out. Whoever they were talking to went with them, but was still counted as without a way home. All 15 have no name and no story.

**A longer look is no mend.** A day has 24 minutes and people walk some 75 m in an hour of the game: the way to the Ninth Jar House would take them about half a day each way.

## What is new

| Entry | Piece | Middle (east, south) | Front towards | Ground under it falls | From those it is for |
| --- | --- | --- | --- | --- | --- |
| `mothMarket12` | `hmJungleHouseA` | 6340, 6005 | 150 | 0.2 m | 93 m from the market's middle; the way counts 188 |
| `mothMarket13` | `hmJungleCottage` | 6359, 5988 | 180 | 0.4 m | 105 m; 206 |

- **The market stays dark.** The expansion said no to lit cottages beside it on 29 December (`beds-by-the-two-markets`). These two lie behind a rise: from twelve spots among the stalls the ground hides them up to the ridge of the roof. The white moth's path and the way to Ironwood come from the north; the houses lie to the south-east.
- **One awning goes a metre east** (6244 to 6245 E, 5958 S), its level floor with it. It stood so close to the next that its seller had one step of open ground. Reckoned with the builder's own rules, which gave the same one step as the report, the seller now gets out.
- **The other shut-in seller (6259 E, 5969 S) is not mended.** My reckoning finds a way out there, so something I do not see stands in it.
- **The count** now takes everybody who is still in the land without a way home, and names them; nobody is skipped. It is the same in every land.

## State

Measured on the ground built for World-e4 (335 places of the report agree with it, half of them to within 0.22 m). The trees are not in the reckoning; the builder strews them after the houses. It goes on after all eleven of `set-6.txt`, in that order, tried by git alone on 30 December, and touches no file of the other `after-e5` patches. **Not compiled, not built, not seen.** The same mend took Pickers' Row in the Fallen Battlefield from 9 to 0 in World-e4.

If `scripts/spots-layout.py` ever writes this land's file anew, the two entries and the moved awning must be put in again.

## Look at

- In the report: "with no way home" at 1, and the line under it names the townswoman at 6833 E, 6832 S and nobody else; "a house" and "a cottage" at the two spots, without "STANDS IN" or "too steep"; who is still under "taken out".
- At 22 h from the middle of the market towards the south-east: no lit window. At 4 h the sellers and guests walk that way.

**Seen on the way, not changed:** each tea awning has two paper lanterns and a stove with a fire in its model, at a market where nobody may strike a light.
