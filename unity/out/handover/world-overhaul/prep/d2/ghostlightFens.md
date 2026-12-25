# Ghostlight Fens: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square. Free ground was read from the dry run of 24 December (`batch/x-b3b`), the expansion's places from `steam-lore` at `db5312a9`.

## Must exist first, for structures

None of these is in the patch, so the land can be built without them. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| `lightIsland` and `riseSlab`, and code that shows the island on some nights | L2577 | The island the Bridge of Lanterns leads to (the owner said yes). It belongs in the open water past the bridge's end at -3560, -5360. Until then the bridge ends as it does now |
| `candleRack` | L2557 | Drying candles beside Tallow End's vats |

**Must be in Unity's kit before the build:** the pool's new kerb (built on main); `clothTornRed`, `lanternFallen` (built on main); `drownedHouseA/B/C`, `pulpVat`, `paperRopes`, `paperLampRow`, `vatRow` (they come with the expansion).

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [ghostlightFens-plan.patch](ghostlightFens-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2540, L2544, L2552, L2553 | Silver and pale straw grass in place of one flat green, and thick reeds in the water by the ways and shores. The four settlements and the bride's island keep their colours | Whole land. Reeds: eleven beds, and along the walks to the lantern tree, the shrine and the drowned shrines |
| L2560 | Four drowned houses with their roofs out of the water, on the way from Paleford to the shrines | -1645, -4881; -1866, -5420; -2380, -5460; -2577, -5630 |
| L2561, L2598.1 | Torn red cloth and fallen lanterns along the bride's road and lane, more of them near her hall | From -706, -6147 to the hall at -905, -6455 |
| L2556 | A yard where lantern paper is made: vat, drying ropes, frames laid out | South of Paleford, -1340, -4700 |
| L1359, L1360 | Trunks, stumps and mushrooms by the roads; litter in the woods | Seven places; `floor` 0.5 |

**Partly:** L2557 (the vats stand, the candles wait for `candleRack`); L2542 (reeds on both sides of the pool so it is something by day, clear of the new kerb and of the causeway; its lamps stay as they are).

**The white edge on the shore (known from D1).** Not proven. The likely cause is the pale `rock` colour on the bank that shows when the water draws back, so the patch makes `rock` dark wet silt, and the bank by the sea darker earth. If the edge is still there afterwards, it is the water's own foam line, and that is a shader matter, not this plan's.

## Who gives way

Nothing of the expansion moves. The nearest new piece is 66 m from one of its buildings and 19 m from its lanes.

## What the check afterwards must show, the riskiest first

1. **The pale grass.** By day, in rain and at dusk it must read as marsh grass, not as snow or sand. Look at country1, country2, seat-arches and causeway-air.
2. The shore with the water drawn back: is the white edge gone?
3. The drowned houses: the roof and some wall above the water, no floor hanging in the air, and no boat passing through them. The pieces were made for the sea's floor, so weed up to 1.2 m long stands straight up from the roofs: does that look wrong in the air?
4. Reeds do not hide the way along the walks, and none grow through the pool's kerb.
5. The report says nothing of `NO ROOM FOR` or `NOT IN THE KIT`.

**If the riskiest part fails:** put back the five old `grass` colours in `look`. Everything else stands without them.

## Still open

L2577 and L2557 as above.
