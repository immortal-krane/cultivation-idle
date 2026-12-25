# Venom Jungle: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east of Cloudrest's square, and south (S) of it.

## Must exist first, for structures

**One thing second-look-1-5 writes must be in first:** the key `"on"` in [land-stands.patch](land-stands.patch) (`hollowTreeCrown` stands on the spot of `hollowTree`; without the key it is told under "NO ROOM FOR").

The rest is not in the patch, and the land can be built without it. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| A hall inside the hollow tree wide enough for the fight | L2421 | The hollow tree |
| The Hanging Garden up in the tree (the owner said yes, after the expansion's tree village) | L2402 | The garden |
| Caps that glow after dark | L2383 | The pools; the expansion has a glowing rain of its own |
| Moss on the shaded side of trunks | L2376 | Every trunk; paint in the kit |
| Shed shells and small stingers | L2419 | The last hundred steps to the hollow tree |

**Must be in Unity's kit before the build:** from main `trunkLong`, `trunkShort`, `treeBlownDown`, `treeSnapped`, `vineHangA`, `vineHangB`, `clothTornRed`, `lanternFallen`, `trapBroken`, `driftwoodB`, `orchidMask`, `orchidSpider`, `hollowTreeCrown`; from the expansion `beastFireBasket`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [venomJungle-plan.patch](venomJungle-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2408 | A lane from the Vine-Eaten Gate north to the expansion's Tomb with Its Door Outside: what the gate's marks point at can now be walked to | 3563, 4927 S to 3562, 4609 S, about 430 m |
| L1359 | Twenty-two fallen trunks, blown down or snapped, beside nine roads, never on them; twigs and young trees on the wood's floor | From 3336 to 6881 east |
| L1418 | Four lamps, four fire baskets and two camp fires in Nineleaf Camp; two baskets each at Mistpen, Fernwater and Saltvine | Nineleaf 4765 to 4838, 5353 to 5426 S |
| L2368 | A crown on the hollow tree, 42 m high, so that it is seen over the wood | 7154, 5058 S |
| L2384 | Nine orchids like a mask or a spider, each alone beside a trail | From 3962 to 6828 east |
| L2364 | No tree between the path and the Hanging Garden, the Mother's Nest, the venom pools or the hollow tree | The last 60 to 100 m before each |

**Partly:** L2384, the orchids are there to be seen; one that can be gathered is code. L1353, vines hang from the decks of seven houses in the trees; none on cliffs, because no road runs close enough under a sheer edge. L2419, torn cloth, bones, a fallen lantern and a broken trap on the way to the hollow tree (6996 to 7122, about 5070 S); shells and stingers wait for the kit. L2392, the smoke baskets and lamps only.

**Already mended, to be closed on paper:** the pink bloom before the tiger (L2366) is in neither the 22 nor the 24 December picture of the Mother Tree. Four people without a way home (L1140): the last village check found none in all four towns, but the land's own older report still names four at Fernwater, so read the new report before closing it.

**Comes with the expansion, so not planned again:** the beasts' kennels and training track (L2396), the poison hut, the leech doctors, the moth market, the tree village and the glowing rain.

## Who gives way

The expansion never moves. My lane stops short of the tomb's stone ring, and the marks by the hollow tree keep off the two expansion lanes that start at 7090, 5070 S. Three trunks were left out for want of level ground.

## What the check afterwards must show

1. **The lane to the tomb, the riskiest part.** It winds over uneven ground (63 m up at most, 51 m in the gully near 3480, 4632 S). Walk and ride it from end to end; see that it does not cut through the houses by the gate. If it does, take out `gateToTomb`; the tomb is still found by the expansion's own means.
2. The tomb: the lane's end does not cross its door, its sealed door or its ring.
3. The vines on the houses in the trees: they hang from the deck's edge, not in the air, and not over the stair. If not, take the vines out of those seven places.
4. The trunks: none on a road, none a horse is caught on. The two longest kinds first.
5. The fight at the hollow tree: Nine-Sting Grandmother has the same room as before. The crown's limbs begin 5.4 m up: the camera must not stick in them, and no tree may grow up through them (`clear` is 8 m now, 5 before).
6. "NO ROOM FOR" in both "set down by the plan" lines.
7. Nineleaf by night: lit, and no fire against a wall.
8. The wood from the air: the views must not read as straight cuts.
9. Ways, roads, villages and cameras with no more faults than before.

**Still open:** the signs of each sect's craft (L1244), the kit and a pack.
