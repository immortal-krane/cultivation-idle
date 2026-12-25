# Frostpeak: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Must exist first, for structures

All built (sets three to six) and now in the patch, but for two:

- `ropePost` (L1974): never built. Try the expansion's `guideRopePost` with `ropeLength` first, on the bell's lane and the pass.
- `frostDressLong`: built, no line. The only long houses of ours stand in Snowmelt and at 361, 1738, both under the snow line (72 m), and it brings snow on the thatch.

**One key they lean on.** The twelve dressed houses and Whitefang's ice stand on the spot of a piece that is there already, and [land-stands.patch](land-stands.patch) refuses that without the key `"on"`. Their lines say `"on": "<that piece>"`: take the nearest piece of that name (within 6 m, or as far as `"within"` says), with its place, height, turn, stretch and mirror, level no ground and look for no room. The key is in (25 December; compiled, not run in Unity). After the build read the line "set down by the plan, on buildings that stand": it names each piece that found none.

**Must be in Unity's kit before the build:** `cavernIceDen` (built, not synced); from main: `smithyFront`, `cutBlocks`, `snowDriftA`, `snowBlocks`, `trunkLong`, `trunkShort`, `stumpFresh`, `stumpOld`, `rubbleHeap`, `frostDressA`, `frostDressB`, `frostDressD`, `iceDenFront`, `terraceFoot`, `iceArch`, `jadeBlocks`, `treeSnapped`, `treeBlownDown`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), the three home patches and `prep/lairs/lairs-unity.patch`, then [frostpeak-plan.patch](frostpeak-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1207, L1209, L1214.1, L1218 | The bell is reached by the lane that already climbs to it gently, not by the 45% footpath beside it. The lane now ends before the doors, and the bank that hid the bell is level ground | The knoll is flat for 38 m instead of 30, and its sides steeper. The lane no longer climbs to 4185, 2948; from 4228, 2918 it goes by 4174, 2934 round the temple's corner to 4141, 2929. **The temple is held where it stands** (`"near": [4150.34, 2959.93], "to": 0`) |
| L1964, L1969, L1976 | Twelve houses in winter dress: ice on the eaves, wood under the gable, and on all but the B houses a storm porch and shutters | Pinewatch 3 of 11, Coldforge 3 of 14, Warmwater 2 of 10, four lone farms. No two of a kind side by side |
| L2007 | A frozen fall and blades of ice about Whitefang's mouth | On `iceDen`, 3036, 2698 |
| L1966 | An arch of old ice one can walk over, on the frozen river | 4275, 2613, 23 m from the Red Dust road; 14 m from bank to bank |
| L1953 (its stone foot) | A wall of great blocks, 24 m long, in the steep bank under the bell | 4137, 2916 to 4122, 2923, over the town |
| L2005, L1973 | Three whole cairns along the high road, then three broken ones close to Whitefang's den | 2757, 2571 to 2936, 2592; then 3008, 2665, 2992, 2671 and 3000, 2687 |
| L1971 | A fire with a bench and a wood pile at nine places | Five settlements, the Wolf Pass, the bell's gate, the east and west gates |
| L1978, F114 | A smithy with anvil and water, and a yard of cut stone with two lots of jade blocks, an ore heap and cart | Coldforge: 2829, 2571 and 2761, 2570 |
| L1975 | A slide of snow blocks, thrown trunks, two snapped trees and one blown down, all fallen one way | East of the Wolf Pass, 2661 to 2690, 2573 to 2591 |
| L1949.2, L1962 | 44 drifts against the north and east walls of houses | Frostmarch 20, Pinewatch 8, Coldforge 8, Warmwater 8 |
| L1990.2 | Two cairns where one turns off to the Frozen Sage | 2485, 2557 and 2495, 2554 |
| L1360 | Stumps, felled trunks and a wood pile at both ends of Pinewatch | 1631 to 1644 and 1774 to 1796 east |
| L1335 | No green bushes, ferns or low plants in the wild snow | `"bushes": 0`, beside the plan's `"bare"` |
| L1214.2 | A marker where the lane leaves the town, two lanterns where it comes out before the bell | 4065, 2888; 4176, 2938 and 4173, 2929 |

**Partly:** L1953 also asks for better paint on steep rock (a pack). L1969's frosted panes are only what the ice and shutters give; the window paper is unchanged. L1949.2 has drifts at houses, not yet at fences and rocks. What is said at the cairns (L2005) is for a pack.

**Comes with the expansion, so not planned again:** the thunder monastery round the bell, the order of the Winter Seal, Lowthaw, the monkeys' bath, no flowers in snowy yards (F112.2, F112.5, F113.1, F117, F120, L1972, L1980, L1996.1, L2001, L2003, L2004).

## The room behind Whitefang's den

- **The mouth:** `iceDen` at 3036, 2698, 187 m up, facing 155. Its ground is level for 6 m before the door and falls gently after.
- **The way down** is laid by the build itself, from `Leads` in `GreatInsides.cs`. One is taken 1.6 m behind the mouth's middle, about 3035, 2699, and put out 0.9 m before it, about 3036, 2697.
- **Only the new ice stands near the way in.** `iceDenFront` leaves the mouth and the way to it open: its pillars begin 3.2 m to each side of the middle. The ground is level as far as its blades reach. The nearest other piece is the broken cairn 37 m off.
- **Check:** walk in and out between the ice pillars; where the dark begins at the mouth; `-savecheck under`; `-savecheck hunts -lair frostpeak` (refused while Whitefang fights, let in afterwards). The expansion's fourth wall (3184, 2416) and hollow of the Xiong (2816, 2192) are the nearest other places, over 300 m away. The path up was 36% steep for 6 m; read it again.

## Who gives way

The expansion never moves. No piece of mine is within 4 m of one of its buildings or on its roads. The knoll's wider top is on the same level (172 m) as the chant hall beside it. The lower bell house at 4101, 2939 is levelled after the knoll, so it keeps its own floor.

## What the check afterwards must show

1. **The bell, the riskiest part.** The report's "the way up to the bell" at 22% or less, and no long "path to the Bell". Walk the lane round the temple's corner: the lane's middle should pass 4 m or more from it. **The report must say "the Bell of Frostpeak: 4150 E, 2960 N".** `ring-the-bell` hangs the bell there (`Wonders.cs:103`, checked in `FolkTour.cs:208`), and with one spot to try, a lane that touched the footprint would leave no temple at all. If the line is missing, give the lane its old end (4185, 2948) back in place of the three new points, and build again.
2. The stand `bell` in `views/frostpeak.txt` (4171.4, 2931.4) shows the whole temple. The knoll's south side is steeper than before: look at it from the town square.
3. "NO ROOM FOR" in both "set down by the plan" lines. Yards' fences are not in the numbers I worked from, so the smithy and the cut stone may be refused.
4. Every drift has its back to a wall. If the new places have shifted a village's houses, its drifts stand in the open: take out that village's.
5. Ways, roads, villages and cameras with no more faults than before (0 cut short, 0 without a way home).
6. **The new pieces.** Each dressed house: its door opens, the snow lies on its own roof, no porch in a street. The arch: on from both banks and over. The wall under the bell: the bank meets its top, no gap between lengths, no house corner in it. It is reckoned from the new knoll, not seen; if it stands free of the bank, take out its three lines.
7. The expansion's own faults, seen before: the way in to the rod terrace too steep at 4314, 3034; the bell quarter cut up to 50 m into the hill.
8. No seat, hunting ground or herb spot moved without being told.

**Still open, no answer on paper:** the hidden warm chamber (L1996.2) needs a cavern of its own.
