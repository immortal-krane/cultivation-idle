# Frostpeak: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Must exist first, for structures

None of these is in the patch, so the land can be built without them; each needs its line there once it is built. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Icicles, frosted panes, wood under the eaves, porches, shutters on the Frostpeak houses | L1964, L1969, L1976 | Five settlements; the most seen of all |
| Outer ice and rock of `iceDen` | L2007 | Whitefang's mouth, now that a room lies behind it |
| `treeSnapped`, `treeBlownDown` | L1975 | The slide by the Wolf Pass; until then it has whole trunks |
| `terraceFoot` | L1953 | The foot of the bell's knoll, steeper after this build |
| `ropePost` (try the expansion's `guideRopePost` with `ropeLength` first) | L1974 | The bell's lane and the pass |
| `iceArch` | L1966 | One place on the high road |
| `jadeBlocks` | L1978 | Coldforge's yard has plain cut blocks until then |

**Must be in Unity's kit before the build:** `cavernIceDen` (built, not synced); from main: `smithyFront`, `cutBlocks`, `snowDriftA`, `snowBlocks`, `trunkLong`, `trunkShort`, `stumpFresh`, `stumpOld`, `rubbleHeap`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), the three home patches and `prep/lairs/lairs-unity.patch`, then [frostpeak-plan.patch](frostpeak-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1207, L1209, L1214.1, L1218 | The bell is reached by the lane that already climbs to it gently, not by the 45% footpath beside it. The lane now ends before the doors, and the bank that hid the bell is level ground | The knoll is flat for 38 m instead of 30, and its sides steeper. The lane no longer climbs to 4185, 2948; from 4228, 2918 it goes by 4174, 2934 round the temple's corner to 4141, 2929. **The temple is held where it stands** (`"near": [4150.34, 2959.93], "to": 0`) |
| L2005, L1973 | Three whole cairns along the high road, then three broken ones close to Whitefang's den | 2757, 2571 to 2936, 2592; then 3008, 2665, 2992, 2671 and 3000, 2687 |
| L1971 | A fire with a bench and a wood pile at nine places | Five settlements, the Wolf Pass, the bell's gate, the east and west gates |
| L1978, F114 | A smithy with anvil and water, and a yard of cut stone with an ore heap and cart | Coldforge: 2829, 2571 and 2761, 2570 |
| L1975 | A slide of snow blocks and thrown trunks beside the road | East of the Wolf Pass, 2663 to 2682, 2573 to 2585 |
| L1949.2, L1962 | 44 drifts against the north and east walls of houses | Frostmarch 20, Pinewatch 8, Coldforge 8, Warmwater 8 |
| L1990.2 | Two cairns where one turns off to the Frozen Sage | 2485, 2557 and 2495, 2554 |
| L1360 | Stumps, felled trunks and a wood pile at both ends of Pinewatch | 1631 to 1644 and 1774 to 1796 east |
| L1335 | No green bushes, ferns or low plants in the wild snow | `"bushes": 0`, beside the plan's `"bare"` |
| L1214.2 | A marker where the lane leaves the town, two lanterns where it comes out before the bell | 4065, 2888; 4176, 2938 and 4173, 2929 |

**Partly:** L1949.2 has drifts at houses, not yet at fences and rocks. What is said at the cairns (L2005) is for a pack.

**Comes with the expansion, so not planned again:** the thunder monastery round the bell, the order of the Winter Seal, Lowthaw, the monkeys' bath, no flowers in snowy yards (F112.2, F112.5, F113.1, F117, F120, L1972, L1980, L1996.1, L2001, L2003, L2004).

## The room behind Whitefang's den

- **The mouth:** `iceDen` at 3036, 2698, 187 m up, facing 155. Its ground is level for 6 m before the door and falls gently after.
- **The way down** is laid by the build itself, from `Leads` in `GreatInsides.cs`. One is taken 1.6 m behind the mouth's middle, about 3035, 2699, and put out 0.9 m before it, about 3036, 2697.
- **Nothing of mine stands on the way in.** The nearest piece is the broken cairn 37 m off.
- **Check:** where the dark begins at the mouth; `-savecheck under`; `-savecheck hunts -lair frostpeak` (refused while Whitefang fights, let in afterwards). The expansion's fourth wall (3184, 2416) and hollow of the Xiong (2816, 2192) are the nearest other places, over 300 m away. The path up was 36% steep for 6 m; read it again.

## Who gives way

The expansion never moves. No piece of mine is within 4 m of one of its buildings or on its roads. The knoll's wider top is on the same level (172 m) as the chant hall beside it. The lower bell house at 4101, 2939 is levelled after the knoll, so it keeps its own floor.

## What the check afterwards must show

1. **The bell, the riskiest part.** The report's "the way up to the bell" at 22% or less, and no long "path to the Bell". Walk the lane round the temple's corner: the lane's middle should pass 4 m or more from it. **The report must say "the Bell of Frostpeak: 4150 E, 2960 N".** `ring-the-bell` hangs the bell there (`Wonders.cs:103`, checked in `FolkTour.cs:208`), and with one spot to try, a lane that touched the footprint would leave no temple at all. If the line is missing, give the lane its old end (4185, 2948) back in place of the three new points, and build again.
2. The stand `bell` in `views/frostpeak.txt` (4171.4, 2931.4) shows the whole temple. The knoll's south side is steeper than before: look at it from the town square.
3. "NO ROOM FOR" in both "set down by the plan" lines. Yards' fences are not in the numbers I worked from, so the smithy and the cut stone may be refused.
4. Every drift has its back to a wall. If the new places have shifted a village's houses, its drifts stand in the open: take out that village's.
5. Ways, roads, villages and cameras with no more faults than before (0 cut short, 0 without a way home).
6. The expansion's own faults, seen before: the way in to the rod terrace too steep at 4314, 3034; the bell quarter cut up to 50 m into the hill.
7. No seat, hunting ground or herb spot moved without being told.

**Still open, no answer on paper:** the hidden warm chamber (L1996.2) needs a cavern of its own.
