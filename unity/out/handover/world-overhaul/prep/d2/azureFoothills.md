# Azure Foothills: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's 60 new kit pieces, then [land-stands.patch](land-stands.patch) (the builder, for all lands), then [rooms.patch](rooms.patch) (the ways into the new rooms, once for all lands), then [azureFoothills-plan.patch](azureFoothills-plan.patch) (`foothills.json`). Every piece with its place, size and turn is in the plan patch, one line each. The patches fit `steam-lore` as it lay on 25 December, not today's main.

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1530 | Ten night stalls, open until 22:00 | Lantern Row, round 62 to 117 E, 25 to 66 S |
| L1507 | Four open smithies, charcoal, iron and water by the lane. Forges and armourers in the houses there | 201 W 91 S, 184 W 46 S, 189 W 110 S, 167 W 81 S |
| L1506 | Herb trays before the shops of one lane. Its herb shops become pharmacies, a pill shop and a doctor | `cityLane220`, 31 to 132 E, 57 to 69 N |
| L1551 | A cave behind the lower fall, with the row of river stones | Its mouth is in the west corner of the pool, beside the falling water: 709 E 664 N, looking east. One wades to it |
| L1532 | Two yards with a well, a bench and pots behind the market | 60 E 54 S and 81 W 36 S |
| L1534, F029 | Two stages with a boat, two road shrines, racks | Stages at 270 E 46 S and 201 E 142 S; shrines at 260 E 82 S and 226 E 126 S |
| L1510 | A stage, a boat, a bench and washing hooks at three homes | Riverside, 551 W 175 S, 568 W 260 S, 507 W 109 S |
| L1509 | Two tea awnings (each brings its seller), a table, a bench | Lotus Pond Ward, 147 to 160 E, 134 S |
| L1515 | A board for the lots, carts, crates, two stone lanterns | Before the auction house, 30 W 49 N |
| L1489 | Carts, benches and a trough inside three gates | East, south and north gate |
| L1493, L1301 | Eight small scenes where a road has nothing for 140 m or more | Two each on the Willowmere, Red Dust and Soul Valley roads, one from the hunters to Riverside, one from Riverside to the farms |
| L1495 | No tree between the seat and either fall | From 708 E 597 N, 9 and 10 m to each side |
| L1556, L1559, L1555 | Bones and trunks at two bends to Greymane; a sign for cairn, urn and fisherman's box; a bag, sticks and shoes on the cliff path | In the patch |
| L1328, L1359, L1360, L1362 | Twigs, leaves, stumps, mushrooms and young trees in the woods; fallen trunks by the ways | `"floor": 1` |

Partly: **L1530**'s keepers from 18 to 23 are pack code. **L1515**'s two guards are people, not pieces. **L1532** gets no find: a new one means a new reward. **L1555**'s lines are words for the owner. **L1509** has one table, and the teahouse stays on the square.

**Comes with the expansion or is already mended, so not planned again:** the plants at the borders (L1310), the dark rice banks (L5443), the roads round new places, the finds off the paths.

## Kit pieces that must be there first

- **Built, only on main:** `smithyFront`, `trunkShort`, `trunkLong`, `mushroomsLog`, `mushroomsFloor`, `stumpOld`, `stumpFresh`, the three `litter` pieces, `rootRingA`, `cartBroken`.
- **Only in the expansion:** `lakeBoat`, `washHooks`, `bentRod`, `courierBag`, `walkingSticks`, `bootPair`.
- **Built since, only on main, and in the patch now:** `fallMouth` with the room `cavernFall`, and `lotsBoard` (it stands where the `noticeBoard` was).
- **Built, but still without a line, as they were not in the coordinator's table:** two roof colours a ward (L1491, a patch of its own in `kit-d2/roofs`), the glowing coals of the sect's forge (L3224) and the hermit's traces (L1546, inside his cave).

## Who gives way

The expansion never moves. All 105 pieces and boats stand clear of its houses, people and marks. The nearest are the bench at 569 W 254 S (2.4 m from two of Riverside's marks) and the tray at 31 E 69 N (4.8 m from a street mark). If either is in the way, take the bench or tray out.

## What the check afterwards must show

0. **The mouth by the fall, the riskiest piece here.** The cliff is about 10 m high there and the mouth's own rocks only 4 m. The builder cuts a cleft 2 to 3 m wide and 3.6 m deep for it, so a dark slot stays open above the rocks. Look at it from the pool and from the top. Walk in and out, and fall in from above. If the slot looks wrong, move the mouth to 709.5 E 652.5 N, same turn: the hill there is as high as the rocks, but the falling water is 15 m away.
1. The report's lines "set down by the plan", and "cavernFall lies behind the cave behind the fall". "NO ROOM FOR" lists what was left out. Street lanterns, trees and carts are not in the ground data I had, so expect a few.
2. The herb lane's line in the report: at least three herb shops. If fewer, change the road to `cityLane110`.
3. Doors, ways and villages: no more faults than before. Look again at the two people with no way home at 173 W 174 and 179 S, the 12 ways with no room (L1130) and the house at 109 E 69 S (L0036).
4. Pictures: each smithy and stage from its front (**their turn is worked out, not seen**), Lantern Row at 21:00, both falls from the seat, a wood at 10 m.
5. Frame time in the market and in a thick wood, against the last build. Six sown kinds are new (37 of 40 before the far pictures double).
6. Some townspeople stand elsewhere than before, since ten stalls bring new keepers. No house moves.

**A question for the coordinator:** the expansion lets one search any cave. By the code, the new rooms count as caves too, so each may offer one more thing to find. If nobody wants that, it needs a line of code.

**Still open, no answer on paper:** three bare road stretches (819 to 953 E on the Red Dust road, 1236 to 1280 W on the Soul Valley road, 240 to 308 W on the Blackwind road), mist at the falls (L1384), light shafts (L1411), stretched pebbles and forest ground (L1327, L1334), the bare bank of lane l1 (L3858).
