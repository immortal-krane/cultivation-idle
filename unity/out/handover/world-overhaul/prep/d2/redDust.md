# Red Dust Crossroads: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Missing kit pieces, for structures

**All are built now, on main, but for the mine mouths.** The patch names the rest. A piece that is not in the kit is reported as "NOT IN THE KIT" and left out; nothing else breaks.

| Name | What it is | Size, metres |
| --- | --- | --- |
| `oreHeapRed` | The ore heap, in cinnabar red. It also replaces every common ore heap in this land | As `oreHeap` |
| `oreCartRed` | The ore cart with red ore, used the same way | As `oreCart` |
| `brickStack` | Fired bricks in a stack | 2.4 x 1.4 |
| `lotsBoard` | A board with the auction's lots, where the `noticeBoard` was | 2.9 x 1 |
| `loadingRamp` | A plank ramp up to a dock (L1785) | 4 x 2.4 |
| `hatchCustoms`, room `cavernCustoms` | A passage of 27 m from a hatch to a fall of rock, half way the counting room, its door open (L1813.2, L1813.3) | 1.3 x 2 |
| The mine mouths | In red rock instead of grey. Not in the patch | As now |

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, then [land-stands.patch](land-stands.patch), then [rooms.patch](rooms.patch) (the ways into the new rooms, once for all lands), then [redDust-plan.patch](redDust-plan.patch). Every piece with its place and turn is in the plan patch.

**The patch sets `"spots": ["all"]`**, without which none of the expansion's places are built here. If the expansion has set it by then, leave that line out.

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L1780 | Each gate has a post with its trade's banner and that trade's goods | Grain toward the Foothills, ore toward Frostpeak, cloth toward Kunlun, salt toward Ember, brick toward the Battlefield, cinnabar toward Blackwind |
| L1770, L1493, L1301 | Along each road out, small scenes, most with that trade | 25 places; the old salt road has broken carts, a gate stump and bones |
| L1826 | A stronghold: broken ring of stakes, fire, two tents, stolen goods, a banner | The gutted tower, 3503 E 1992 S. Open to the north-west |
| L1796 | A night bazaar of seven stalls, open until 22:00 | The west avenue, 2190 to 2246 E, 1073 to 1112 S |
| L1788 | Two money changers with scales and a barred window | 2133 E 1036 S and 2472 E 1056 S |
| L1801 | A board, a crate and two loaded carts before the auction house | Round 2371 E 1080 S |
| L1785 | Goods, barrels and a clerk's table before the western stores, and a loading ramp against each store's side | Round 2115 E 1058 S and 2114 E 1249 S; ramps 2121 E 1055 S and 2120 E 1257 S |
| L1813.2, L1813.3 | A hatch in the old customs house, and the passage with the counting room | In the ruined counting house, behind the counter's end |
| L5388 | No lotus in the desert river | `"lotus": 0` |
| L5394 | No pink blossom inside the walls | `woods.city` |
| L5375 | Fallen stones under both ends of the Kunlun bridge hide the wedge | Four heaps, at 3821 E 364 S and 3788 E 380 S |
| L2129 | Cloths hung over three lanes | 2195 E 1163 S, 2372 E 1032 S, 2256 E 1038 S |

**Partly:** the bazaar's hours after 22:00 and people seated at the auction are pack code. L1826's bandits by day, L1791's two guards and L1803's walkers are people, not pieces. L1797's performers are too, so I set nothing down for them.

## Kit pieces that must be there first

- **Only on main:** the six `tradePost` pieces, `moneyFront`, `streetShade`, `cartBroken`, `cartOverturned`, `cartHalfSunk`, `trunkShort`, `gatePostStump`, `rubbleHeap`.
- **Only in the expansion:** `saltHeaps`, `petitionTable`, `clothLengths`.

## Who gives way

The expansion never moves. By its places as written, nothing of mine stands within 13.6 m of its houses, people or marks, or on one of its lanes. The nearest is the stall at 2228 E 1107 S, near a mark of its Red Dust City; take the stall out if it is in the way.

## What the check afterwards must show

1. The report's lines "set down by the plan". "NO ROOM FOR" lists what was left out. The city's lanterns and carts are not in the ground data I had, so expect a few there.
2. Each gate from the road outside: the banner's trade can be read before one is through. Posts and stalls face the road (**their turn is worked out, not seen**).
3. The bandits' fight at the tower: nobody caught on the stakes, and the way in is clear.
4. The cloths hang over the lane and stop nobody, on foot or riding.
5. The bridge's two ends from the river bank. **Rubble may not hide the whole wedge**; then the bridge's own end needs a mend.
6. The bazaar at 21:00, and the same avenue at noon: it must not look shut up.
7. The hatch: go down and up again, and no rubble lies on it. The ramps: their dock touches the store's wall, and a cart could come up from the open end.
8. Doors, ways and villages: no more faults than before. Some townspeople stand elsewhere, since the stalls bring keepers.
9. Frame time on the west avenue, against the last build.

**A question for the coordinator:** the expansion lets one search any cave. By the code, the new rooms count as caves too, so each may offer one more thing to find. If nobody wants that, it needs a line of code.

**Partly closed:** L1813.2 asked for a way out through the outer wall, and L1813.3 for a door that opens only from below. The passage as built ends at a fall of rock, and its door stands open.
