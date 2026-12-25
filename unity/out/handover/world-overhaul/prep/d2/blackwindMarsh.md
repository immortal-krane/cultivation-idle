# Blackwind Marsh: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Missing kit pieces, for structures

The patch already names the first three. A piece that is not in the kit is reported as "NOT IN THE KIT" and left out; nothing else breaks.

| Name | What it is | Size, metres |
| --- | --- | --- |
| `walkBay` | A roofed bay with a bench beside a boardwalk. Its deck is at height 0, its own posts go 4.6 down, and its **front (the open side) faces the walk**. It also brings **4.1 m of the walk's own rail, 4.25 m in front of its middle**: the length it stands at has no rail on either side, and the water there is deep | 4 wide, 3.2 deep, and the rail |
| `ruinStairSunk` | Old stone stair going down, with a piece of broken wall. Height 0 is half a metre above the water | 4 x 5, from +0.6 to -2 |
| `stockPen` | A stake pen for beasts, empty, its gate standing open | 7 x 6 |

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, then [land-stands.patch](land-stands.patch), then [blackwindMarsh-plan.patch](blackwindMarsh-plan.patch). Every piece with its place and turn is in the second patch.

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1726 | A way of low planks behind tall reeds to the Drowned Shrine. Two plaited reeds are its only sign | From the islet west of the shrine, 2350 W 3619 S, to the rotten walk at 2307 W 3645 S |
| L1684 | 20 mangroves with reeds, eight reed beds, four half-sunk trunks | Open water between Reedmoor, Rushlight and the shrine |
| L1688 | Two roofed bays and a bench on the Long Boardwalk; two gaps in the rotten walk | Bays 2151 W 3291 S and 1802 W 3332 S; bench 2348 W 3277 S; gaps 2401 W 3750 S and 2481 W 3873 S |
| L1700 | The same two gaps. One falls into 0.4 and 0.6 m of water, with dry ground 7 and 3 m away | Only on the way to Old Sunken-Eye |
| L1737 | An empty pen, two broken traps, a rope into the water, two bitten posts | Pen at Eelgrass, 1482 W 3924 S; the rest along the rotten walk |
| L1707 | Broken walls, gate posts, rubble and a stair in the water | Seven pieces round the Drowned Shrine |
| L1708 | A bow, a stern, ribs and a rotten punt in the reeds | 938 W 3384 S, 1738 W 3343 S, 1938 W 3312 S, 1456 W 3781 S |
| L1704 | Three wicker cages by the reed gates, one iron cage on the islet before the Blood Moon. All empty | In the patch |
| L1706 | Three herb trays and baskets | Rushlight, on dry ground, not on a platform |
| L1493, L1301 | 13 small scenes where a road has nothing for a long stretch | The roads out, and the Landing |
| L1328, L1359, L1360, L1362 | Twigs, leaves and stumps under the trees | `"floor": 0.4` |

**Partly:** L1737's story is words for the owner. **Not here:** L1734 needs only a pack.

## Kit pieces that must be there first

- **Only on main:** `cageWicker`, `cageIron`, `wreckBow`, `wreckRibs`, `wreckStern`, `wallStumpA`, `wallStumpB`, `gatePostStump`, `rubbleHeap`, `trapBroken`, `ropeIntoWater`, `postBitten`, `boardwalkGap`, `cartHalfSunk`, `trunkLong`, `trunkShort`, `stumpOld`.
- **Only in the expansion:** `plaitedReeds`, `marshPuntRotten`.

## Who gives way

The expansion never moves. By its places as written, nothing of mine stands within 6.7 m of its houses, people or marks. The nearest is a basket at 998 W 2746 S in Rushlight; take it out if it is in the way. The hidden way uses the expansion's own walk to the islet and only adds the last 50 m.

## What the check afterwards must show

1. The report's lines "set down by the plan", "set down by the plan, in the water" and "reed beds of the plan". "NO ROOM FOR" lists what was left out.
2. **Walk both gaps, and fall in on purpose.** One must get out again without help. If not, take the walk's `swap` out.
3. **Walk the Long Boardwalk past both bays.** That length has no rail of its own: the bay closes one side and its rail the other, and nobody may be able to step off. **Until `walkBay` is in the kit, take `longWalk2`'s `swap` out**, or both sides are open over deep water.
4. The hidden way: no reed on its planks, no step too high at either end, and it cannot be seen from the rotten walk.
5. Wrecks, walls and trunks stand in the water, none floating and none quite under. Their depth is worked out from the ground, not seen.
6. Doors, ways and villages: no more faults than before.
7. Frame time from Reedmoor's pavilion and on the hidden way, against the last build. About 230 clumps of tall reed stand along that way.

**Still open, no answer on paper:** which hall styles the Blood Moon gets (L3882, L1299, question 21).
