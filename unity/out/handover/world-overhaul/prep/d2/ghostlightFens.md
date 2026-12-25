# Ghostlight Fens: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square. Free ground was read from the dry run of 24 December (`batch/x-b3b`), the expansion's places from `steam-lore` at `db5312a9`.

## Must exist first, for structures

Nothing is missing any more: `lightIsland`, `riseSlab` and `candleRack` are in the kit and in the patch.

**Must be in Unity's kit before the build:** the pool's new kerb (built on main); `clothTornRed`, `lanternFallen`, `lightIsland`, `riseSlab`, `candleRack` (built on main); `drownedHouseA/B/C`, `pulpVat`, `paperRopes`, `paperLampRow`, `vatRow` (they come with the expansion).

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [light-isle.patch](light-isle.patch) (the code that raises and sinks the island), then [ghostlightFens-plan.patch](ghostlightFens-plan.patch). When main and the expansion are one, also [light-isle-check.patch](light-isle-check.patch) (the check; it needs main's `WonderTour.cs`). Without `light-isle.patch` the slabs would lie there always, a stride apart, and nobody could cross them. The plan patch also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2540, L2544, L2552, L2553 | Silver and pale straw grass in place of one flat green, and thick reeds in the water by the ways and shores. The four settlements and the bride's island keep their colours | Whole land. Reeds: eleven beds, and along the walks to the lantern tree, the shrine and the drowned shrines |
| L2560 | Four drowned houses with their roofs out of the water, on the way from Paleford to the shrines | -1645, -4881; -1866, -5420; -2380, -5460; -2577, -5630 |
| L2577 | An island the Bridge of Lanterns leads to on some nights. On about one night in three, from nine until four, pale slabs rise one after the other: from the end of the causeway through the gap in the bridge to the bank behind it, and on to a bare rock with a worn floor. Nothing is found there, and no words | 41 slabs from -3543, -5352; the rock at -3626, -5389 |
| L2557 | Three racks of drying candles beside Tallow End's vats | Near -185, -5326 |
| L2561, L2598.1 | Torn red cloth and fallen lanterns along the bride's road and lane, more of them near her hall | From -706, -6147 to the hall at -905, -6455 |
| L2556 | A yard where lantern paper is made: vat, drying ropes, frames laid out | South of Paleford, -1340, -4700 |
| L1359, L1360 | Trunks, stumps and mushrooms by the roads; litter in the woods | Seven places; `floor` 0.5 |

**Partly:** L2542 (reeds on both sides of the pool so it is something by day, clear of the new kerb and of the causeway; its lamps stay as they are).

**The white edge on the shore (known from D1).** Not proven. The likely cause is the pale `rock` colour on the bank that shows when the water draws back, so the patch makes `rock` dark wet silt, and the bank by the sea darker earth. If the edge is still there afterwards, it is the water's own foam line, and that is a shader matter, not this plan's.

## The island that comes and goes

- **Nobody is left in the water.** While somebody stands on a slab or the rock, or their beast waits there, or they are on foot on the bank behind the bridge (no other way leads back from it), everything stays up, by day too. It goes when they are back or have flown off. Who is set down there, from a save or after a lost fight, finds it up at once; so does a beast left there while its rider was far away. The shore south of the rock does not count, and one can stand at the end of the causeway and watch it go.
- Nothing rises under anybody: a slab waits until the water over it is free.
- The night is chosen by the game's own day, once at dusk. Nothing is saved and nothing is paid.
- The bridge lies across the way, not along it, so the slabs go through its gap. That was read from the dry run.

## Who gives way

Nothing of the expansion moves. The nearest new piece is 66 m from one of its buildings and 11 m from its lanes.

## What the check afterwards must show, the riskiest first

1. **The island.** Run the game with `-savecheck wonders -only isle`. It sets the night itself: nothing by day or on another night, all of it on its own night; it walks there and back, turns the clock to morning while standing on the rock, sets down there again by day on the rock and on the bank, leaves the beast on the rock while going far away, and looks that nobody ends in the water. The code compiles; the check has never been run. Look at its pictures too: do the three steps down from the causeway look like steps, and does the rising look calm?
2. **The pale grass.** By day, in rain and at dusk it must read as marsh grass, not as snow or sand. Look at country1, country2, seat-arches and causeway-air.
3. The shore with the water drawn back: is the white edge gone?
4. The drowned houses: the roof and some wall above the water, no floor hanging in the air, and no boat passing through them. The pieces were made for the sea's floor, so weed up to 1.2 m long stands straight up from the roofs: does that look wrong in the air?
5. Reeds do not hide the way along the walks, and none grow through the pool's kerb.
6. The report says nothing of `NO ROOM FOR` or `NOT IN THE KIT`.

**If the riskiest part fails:** for the island, take out the set "the island under the lights"; the code then does nothing. For the grass, put back the five old `grass` colours in `look`. Everything else stands without them.

## Still open

Nothing from this plan.
