# Cloudpiercer: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square. Free ground was read from the dry run of 24 December (`batch/x-b3b`), the expansion's places from `steam-lore` at `db5312a9`. The summit meadow stays exactly as it is.

## Must exist first, for structures

None of these is in the patch, so the land can be built without them. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Real names on the stones | L2744.4, L2744.5 | The stones stand on the Long Stair with worn strokes nobody can read. Names need the owner |

**Must be in Unity's kit before the build:** `alightStone` (comes with the expansion); from main `summitHall`, `frozenBell`, `roadShelter`, `cliffTemple`, `nameStone`, `treeBlownDown`, `treeSnapped`, the wall and gate stumps, trunks and stumps.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [cloudpiercer-plan.patch](cloudpiercer-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2744.1, L2744.2, L2744.3 | The Long Stair has somewhere to rest: a bench on three landings, a roof on two, a small pine on two | Benches at 110, 170 and 230 m up, roofs at 140 and 200 |
| L2734 | A small temple hanging on the rock under the Long Stair's third landing, looking south over the town. One flies to it; no way leads there on foot. Nothing is found there | 8502, 3099, its floor at 154 m |
| L2744.4, L2744.5, in part | A stone with worn strokes on three landings of the Long Stair | At 110, 170 and 230 m up |
| No row of its own | Four pines one storm threw down, all fallen one way | 7111, 2754; 7329, 2760; 8299, 1875; 9237, 2235 |
| L2756, in part | A small dead monastery under the cloud: hall, bell, broken wall and gate, a bench. One flies down to it. The row also asks for a find; there is none, since that would be a reward | 7385, 3125, at 48 m, in the western cloud |
| L2715, L2758 | A stone to alight on, a bench and a lantern at each of the six far pagodas | 7590, 2133; 7595, 3151; 9630, 2547; 9758, 2709; 9349, 2985; 9712, 2848 |
| L2713, L1274 | The hall is seen from the head of the stair; no tree stands between | 8560, 3256 to the hall |
| L2714 | Fallen stone at the needles' feet where the three roads pass | Nineteen places |
| L1359, L1360 | Trunks, stumps and mushrooms by the roads | Eight places; `floor` 0.4 |

**Close on paper:** L1151.4, already mended (nobody is left without a way home).

## Who gives way

Nothing of the expansion moves. The nearest new piece is 33 m from one of its buildings and 37 m from its lanes.

## What the check afterwards must show, the riskiest first

1. **The monastery under the cloud.** It must be seen as one comes down through the cloud, not lost in white. It is thick white down there, so the hall shows only from near. On foot there is no way from it to a road; flying out always works and asks no realm. The ground there is already level at 48 m.
2. **The temple.** Its back must be in the rock and its floor and gallery free of it, with no leg ending in the air. On paper the rock stands 3 to 6 m over the floor behind it and lies 4 to 16 m under the gallery. The stair passes behind the roof, 2 m clear at the least: nobody should be able to step off onto the roof by mistake. Fly in, land on the gallery, fly out.
3. The stair can still be climbed past the two roofs: the landings are 8 m from middle to edge and the roofs stand on the outer side, away from the gates.
4. The Stair-Breaker's fight at 8461, 3197 is not in the way of the bench and the stone on the fifth landing.
5. The two small pines stand on the landings themselves, out of the way of the steps.
6. The alighting stones lie flat, and flying down onto one works.
7. The report says nothing of `NO ROOM FOR` or `NOT IN THE KIT`.

**If the riskiest part fails:** take out the set "the monastery under the cloud" and the last mound in the list. The temple is one line, `cliffTemple`, the last in `places`. The rest stands without them.

## Still open

L2756's find, if the owner wants one there. The names for L2744.4 and L2744.5. L2738 (falls from the needles): the plan has no course for them and it is risky; the expansion brings `cloudfall`, so look again after it stands. L2754 and L2760 wait for the owner.
