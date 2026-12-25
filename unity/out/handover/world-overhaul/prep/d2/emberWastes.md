# Ember Wastes: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Missing kit pieces, for structures

**All are built now, on main, but for the scorch-iron cavern.** The patch names them. A piece that is not in the kit is reported as "NOT IN THE KIT" and left out; nothing else breaks. **`ashDrift` matters most:** without it the burnt ground and the edge of the ash are half empty.

| Name | What it is | Size, metres |
| --- | --- | --- |
| `ashDrift` | A low drift of grey ash, thin at the edge | 5 x 3, 0.5 high |
| `lavaCrack` | A crack in the ground with a dull glow, flat enough to step over | 6 x 1.4 |
| `slagHeap` | A heap of black slag | 3.4 x 3, 1.8 high |
| `oreHeapRust` | The ore heap, in rust brown. It also replaces every common ore heap in this land | As `oreHeap` |
| `mouthFurnace`, room `cavernColdFurnace` | A low vault with a dead furnace and one crack of glow (L1906) | 7.4 x 9.8 |
| The scorch-iron cavern | Held back: a new mine, waits for the owner (L1908). Not in the patch | As Kilnrow's |

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, then [land-stands.patch](land-stands.patch), then [rooms.patch](rooms.patch) (the ways into the new rooms, once for all lands), then [emberWastes-plan.patch](emberWastes-plan.patch). Every piece with its place and turn is in the plan patch.

**The patch sets `"spots": ["all"]`**, without which none of the expansion's places are built here. If the expansion has set it by then, leave that line out.

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1884 | Two rings of the city by trade: smiths and armourers, then makers | `cityRound0` and `cityRound1`, in the houses already there. The city keeps the last house of any trade it has |
| L1872 | Five open smithies | Four in Cinderforge, one at Slagfoot, 5044 E 882 S |
| L1873, L4820 | Three channels of glowing slag, each from the smelter's own gutter into a basin. They belong to the smelter's `about` list, so they move and turn with it | West and south smelter, and Slagfoot |
| L1871 | Four coal bays | The three smelters and Slagfoot |
| L1906 | A way in between the Ash Colossus's knees to the cold furnace | Right before his lap. The middle one of the five stakes there moves 2 m aside, to stand by the way in |
| L1874 | Five slag heaps | Slagfoot and the mine mouth |
| L1869 | A basket lift at a 19 m drop | The crater's side by the south smelter, 6180 E 716 S |
| L4820, L1877 | A warm spring with a bench and hooks for clothes | By Cooling Ford, 4650 E 180 N |
| L1860 | The ash ends in steps: burnt trunks and ash, then a few red shoots, then young trees | The Kunlun road, and the road by Cooling Ford |
| L1856 | Burnt trunks, ash and cracks | The road to the glass country and the path to the glass field |
| L1493, L1301 | 13 small scenes where a road has nothing for a long stretch | The rim lane had nothing for 1278 m; it gets three |

**Partly:** L1908 waits for the owner. The third trade street, glass, is not in the patch. **Not here:** L1904 needs only a pack. **Comes with the expansion:** the drying sheds (L1891). **With structures already:** glowing coals in the furnaces (L1224, L5555, L1416).

## Kit pieces that must be there first

- **Only on main:** `coalBay`, `slagChannel`, `slagBasin`, `smithyFront`, `trunkBurnt`, `cartBroken`, `cartOverturned`.
- **Only in the expansion:** `basketLiftHead`, `washHooks`.

## Who gives way

The expansion never moves. By its places as written, nothing I give a place stands within 5.3 m of its houses, people or marks, or on one of its lanes. The slag channel at Slagfoot hangs on the smelter and passes about 1.7 m from a mark before its mouth. The nearest is the coal bay at 5111 E 891 S, near a mark of its Slagfoot; take the bay out if it is in the way.

## What the check afterwards must show

1. The report's lines "set down by the plan" and the two rings' lines. "NO ROOM FOR" lists what was left out. Expect a few in the city, whose lanterns and carts are not in the ground data I had.
2. Each slag channel: it starts at the side of the smelter's gutter and the glow runs **into** the basin, with no gap at either end. Their turn is worked out, not seen. Look at one from close by: the gutter's stone edge is 0.4 m high where the channel begins, so the slag may seem to come through a wall. The basin at the crater's edge is tight against the footpath; if it has no room the report says so.
3. The lift hangs over the drop, not over the ground.
4. The warm spring lies level: no edge in the air, no grass through the water. The report's "levelled under" line gives the worst place: over about 1.5 m, move the piece.
5. Walk the last 200 m of ash toward Kunlun. The steps must read as recovery, not as a row of props. If they do read as a row, take out every second one.
6. The way in at the Colossus: its rocks meet his lap with no gap behind, no stone of his shows inside the hole, and the path ends before it. The path lies about 0.3 m lower than the sill. Walk in and out.
7. Doors, ways and villages: no more faults than before.
8. Frame time in Cinderforge and at Slagfoot, against the last build: the channels glow.

**A question for the coordinator:** the expansion lets one search any cave. By the code, the new rooms count as caves too, so each may offer one more thing to find. If nobody wants that, it needs a line of code.

**Still open, no answer on paper:** the view point of L1280. I did not find where it is set.
