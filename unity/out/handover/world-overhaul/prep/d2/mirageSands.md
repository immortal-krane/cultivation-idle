# Mirage Sands: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it.

## Must exist first, for structures

All built and now in the patch.

**One key they lean on.** The four pillared walks stand on the spot of a piece that is there already, and [land-stands.patch](land-stands.patch) refuses that without the key `"on"`. Their lines say `"on": "<that piece>"`: take the nearest piece of that name (within 6 m, or as far as `"within"` says), with its place, height, turn, stretch and mirror, level no ground and look for no room. The key is in (25 December; compiled, not run in Unity). After the build read the line "set down by the plan, on buildings that stand": it names each piece that found none.

**Must be in Unity's kit before the build:** `cavernNoonTomb` (built, not synced); from main `streetShade`, `cartBroken`, `cartOverturned`, `cartHalfSunk`, `wallStumpA`, `wallStumpB`, `gatePostStump`, `pavingBroken`, `pillarBroken`, `wtBleachedHouse`, `wtBleachedCottage`, `waterDome`, `mudTower`, `ridgeSandA`, `ridgeSandB`, `saltPan`, `saltShed`, `yardWalk`, `bridleInSand`; from the expansion `walnutBell`, `cartWheelRoll`, `saltHeaps`, `brineTubPan`. For the expansion itself: `cavern_sandReadersTower`, as its build order says.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), the three home patches and `prep/lairs/lairs-unity.patch`, then [mirageSands-plan.patch](mirageSands-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2122, L2123 | Five stretches of dunes twice as high, with a steep lee side, in step with the low ones round them | Middles 5740, 2720 S; 5200, 2880 S; 7520, 3400 S; 7540, 2460 S; 4400, 3400 S. 155 to 205 m each way |
| L2166 | A small valley sunk in a red hill, with one narrow way in, found by following four way stones, each seen from the one before but the last, which is seen from the brow | Valley 4692, 2880 S, 36 m wide, floor at 27 m. Stones at 4984, 2712 S; 4954, 2802 S; on the crest 4784, 2874 S; 4737, 2866 S |
| L2129 | Seven cloths over two streets of Ninewells | Lamp Street 4, Dyers' Street 3. Bazaar Street is 7 m wide, too wide for the piece |
| L2147 | One broken cart, one overturned, two half sunk, strewn along the way the caravan came; no tree behind them | 5024 to 5049, 2638 to 2655 S |
| L2130 | A pillared walk each side of the arch, which closes the ring of galleries | Both our caravan yards: Palm Gate and Saltferry. The expansion's yard at 7775, 2400 S is left alone |
| L2132 | A domed water store in each of the five villages | Palm Gate 6310, 3566 S; Potter's Shade 6728, 3568 S; Glasswind 5999, 2234 S; Saltferry 7977, 2840 S; Green Edge 6180, 3990 S. Ninewells has its wells |
| L2135 | A mud watchtower at two villages | Glasswind 6023, 2211 S; Saltferry 8004, 2797 S |
| L2127 | Two salt pans, a boiling shed, two heaps and a brine tub | By the shore at Saltferry, 8031 to 8038, 2808 to 2822 S |
| L2114 | Six groups of wall tops, gate posts, paving, a column and roof ridges (eight ridges, none at the fourth group), in line from the Buried Court to the Half-Buried Gate and to the sundial | 5942, 3090 S; 5805, 3273 S; 5640, 3492 S; 6283, 2866 S; 6556, 2752 S; 6838, 2645 S |
| L2128 | Five way stones from the window in the rock to the caravan | 5515, 2407 S to 5171, 2598 S |
| L2126 | A dry bed 130 m long, 1.3 m deep, pale, with stones in it, down from the hills toward the oasis | 6630, 3306 S to 6643, 3426 S |
| L2141 | The green drawn in round the water | The oasis patch: 290 by 262 m instead of 330 by 300 |
| L2112 | Eight groups of four stones at the dune feet | By the Ember, tomb, Saltferry and coast ways |
| L2149 | A bell, a bridle and a wheel, each alone in the sand | 5384, 2480 S; 5298, 2528 S; 5217, 2573 S |
| L1446 | Two houses bleached by the sun | Glasswind 5992, 2260 S; Saltferry 7996, 2802 S |

**Partly:** ruts (L2128) and cracks in the mud (L2126) are paint, for a pack. The valley promises no find; what may lie there is the owner's to say.

**Already mended, to be closed on paper:** the ways home (L1151.4): the last village check found nobody without one in all six places. The caravan yards (F138.5): one stands at Palm Gate, one at Saltferry.

**Comes with the expansion, so not planned again:** the city under the sand (Yongsha), the second oasis, the water under the sand, the dune that runs, the cool cellar, the diggers' camp, the sand reader's tower, the raft at Saltferry.

## The room in the noon tomb

- **The mouth:** `tombMouth` at 5408, 3386 S, 37 m up, facing 170, on level ground for 12 m before the door.
- **The way down** is laid by the build itself, from `Leads` in `GreatInsides.cs`. One is taken 0.2 m behind the mouth's middle and put out 2.4 m before it, about 5408, 3388 S.
- **Nothing of mine stands on the way in.** The nearest stones are 94 m down the path. The expansion's track to the Court of Small Foxes starts 16 m from the mouth, at 5410, 3402 S: see that it does not cross the doorway.
- **Check:** `-savecheck under` (refused at 11:00 and 13:30, in at noon, out at 13:30); `-savecheck hunts -lair mirageSands`, tried at noon; where the dark begins. The expansion's water under the sand (5900, 3300 S) is about 500 m away, so the two caverns do not meet.

## Who gives way

The expansion never moves. Each stretch of high dunes ends at least 20 m short of every road, house, kept place and new place; the valley lies 157 m or more from them all; the dry bed's own hollows end 38 m from the nearest road. Wells, crags and the court stay in the plan as they are.

## What the check afterwards must show

1. **The dunes and the valley, the riskiest part.** "Ground over 40 degrees" was 0.6% of the land and should stay under 2%. Walk down a lee side and up again. Walk into the valley and out by the same gap: nobody may be caught inside. If the gap cannot be walked, take out the valley's four mounds, its four stones and its set.
2. The dry bed: eleven hollows must read as one bed, not as a row of bowls, and the pale strip must show (it may be too narrow for the ground's colours). If not, take out its mounds and patch.
3. The cloths: a cart and a rider pass under them, and no post stands in a doorway.
4. **The new pieces.** The pillared walks: backs to the front wall, the arch free, beasts and people still pass. Domes and towers: no door against a wall, none in a lane. The pans lie level and above the sea.
5. "NO ROOM FOR" in both "set down by the plan" lines.
6. The bleached houses: a door that opens, or none that looks as if it would.
7. The green edge from the Lake Walk, and Ninewells' gardens, which lie near it.
8. **The nine wells and the sundial read again from the new report.** `nine-wells` and `dial-stone` name them by where they stand now, and a well may move.
9. The three pits at the diggers' camp and the sand reader's tower, as the expansion's build order asks.
10. Ways, roads, villages and cameras with no more faults than before.

**Still open:** the camels in place of the heaps (L2145) wait for the owner's models.
