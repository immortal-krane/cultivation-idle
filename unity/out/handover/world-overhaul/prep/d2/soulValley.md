# Soul Valley: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres west (W) and north of Cloudrest's square.

## Must exist first, for structures

Neither of these is in the patch, and the land can be built without them.

| Piece | Row | What waits for it |
| --- | --- | --- |
| A round room under the Circle that opens when all thirteen stones are found (not the jade cleft, which is the mine at Gorgehead; no yes of the owner is on record: `ledger/QUESTIONS.md`, question 11, so leave it out until then) | L2324 | The Circle |
| Words cut over words, three deep, on the Last Word | L2320 | The Last Word |

**Must be in Unity's kit before the build:** from main `pavingBroken`, `wallStumpA`, `wallStumpB`, `gatePostStump`, `rubbleHeap`, `lanternFallen`, `paperOnStick`, `paperScraps`, `bladeRackRusted`, `bladesInGround`, `judgeSeat`, `kneelStone`; from the expansion `onionBowl`, `emptyChair`, `wayMark`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [soulValley-plan.patch](soulValley-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2299 | The Empty Armoury with rusted racks, blades in the ground and fallen wall, and a second shell, its fallen store | The store near 1046 W, 2492 north |
| L2302 | A bamboo grove one walks through to the Weeping Stele | 2550 W, 2254 north, 104 by 52 m |
| L2282 | Broken paving, stumps of wall and fallen lanterns round the Circle | At the Circle |
| L2284, L2286 | Tall pines and dead trees behind the Pool Without a Reflection, and a stone to sit on | At the pool |
| L2286 | A pair of gate posts and a way mark where a path leaves the road | Pool 2676 W, 1969; armoury 1122 W, 2249; stele 2567 W, 2254; yamen 2778 W, 2160 north |
| L2303 | Paper offerings at the stele, the Last Word and the three halts | At each |

**Partly:** L2308, fourteen bowls by the doors of Lantern Rest and an empty chair at the inn (2628 W, 1933 north); doors that shut at dusk are code. L2335, the magistrate's seat with its desk and screen stands before the ruined yamen, a worn kneeling stone 3.4 m before it, among paving, stumps, rubble and a lantern; but no closed court, because the expansion's lamp road starts at the yamen's front. A drum is not there. A whisper in the bamboo's wind (L2302) is a pack, and the owner must hear it.

**Comes with the expansion, so not planned again:** the needle road now ends at the Star Gate (L2305).

## Who gives way

The expansion never moves. The yamen's court gave way to the lamp road: everything of mine stands on the yamen's left.

## What the check afterwards must show

1. **The bamboo grove, the riskiest part.** One must be able to walk and ride through to the stele, and the stele must still show from the path's end. If not, take out the last look patch.
2. The fallen store: it finds a place within 14 m, stands level, and the hunts near the armoury have not moved. If not, take out `armouryStore`.
3. The yamen's front is free: walk the lamp road from its first lamp. The seat is 4 m from that road; the fight with the magistrate must have room beside it, and he must not rise inside it. If he does, take out `judgeSeat` and `kneelStone`.
4. The view opened from 2946 W, 1801 to 2978 W, 1786 north.
5. "NO ROOM FOR" in both "set down by the plan" lines, and no gate post standing on a path.
6. Twigs and leaves on the wood's floor are thin (a quarter of the most) and the valley is still bare and quiet.
7. Bowls beside the doors, not in them.
8. Ways, roads, villages and cameras with no more faults than before.

**Still open:** only the two structures above and the two pieces of code.
