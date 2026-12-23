# An inside for every building

**The owner, 2026-12-22, evening:** "ive opened blender. use blender to create the insides", then "also i want to create the insides for every building, no matter the size also the larger ones can have hallways and anything else."

`insides.md` counted houses, shops and inns, where 4,382 of 4,523 are open already. The landmarks were never in that count. This is the list of them, taken from the kit's own file and the land plans, not yet from walking each one. A building may be struck off when its drawing shows it is open already.

## Who, state and verdict

Kept by `cleanup-1-4`, who reviews and draws none of them. State: not started, drawn, built in a copy, in the kit. Verdict: `cleared` or `not cleared`, with the reasons in `REVIEW-FINAL-ROUND.md`.

| Building | Who | State | Verdict |
| --- | --- | --- | --- |
| `countryStore` (granary) | structures | built in a copy (`art/blender/out/_insides/out`) | **cleared** |
| `restaurant` | structures | built in the same copy, mends 14 and 15 in (`6ab24e13`) | **cleared** |
| shared hallway, stair and floor parts | structures | not started | |
| `furnacePalace` (the pattern for the rest) | structures | not started | |
| `crossTower` | structures | not started, after the palace | |
| Unity hook-up; table of kept places and story spots inside each building | prep-code | not started | |
| `sunPagoda`, `buriedCourt` | lands-6-8 | planned on paper (`insides-great/plans.md`) | plan **cleared** (`REVIEW-INSIDES.md`) |
| `caravanserai` | lands-6-8 | planned on paper | plan **cleared, with change 4** |
| `bellTemple` | lands-6-8 | planned on paper | plan **not cleared**: changes 1 to 3 |
| `peakPagoda` | lands-6-8 | planned on paper | plan **not cleared**: change 5 |
| `pearlPalace`, `diversHouse`, `motherTree`, `perchA`, `perchB` | lands-9-12 | not started, the build round comes first | |
| `customsHouse`, `lampHall`, `reedmoorPavilion`, the rest of group 3, all of group 4, the five houses of Cloudrest | nobody yet | given out by the coordinator once the Furnace Palace shows the pattern works | |
| `bloodHall`, `bloodTower` | nobody | untouched unless the owner says yes | |

## Order

Sizes are the whole model's outside in metres, with steps and terraces. The walls stand further in.

**1. Being built now:** the raised granary (135 of them) and Ember's restaurant.

**2. Great buildings: hallways, several rooms, upper floors**

| Building | Land | Size | What it could hold (to be drawn) |
| --- | --- | --- | --- |
| `furnacePalace` | Ember | 46 x 44, 28 high | entrance hall, corridors round it, a furnace room, throne room above |
| `pearlPalace` | Thousand Isles | 44 x 34 | audience hall, side corridors, pearl vault, private rooms |
| `crossTower` | Red Dust | 32 x 32, 29 high | round hall, a stair up, map room of the six roads |
| `bellTemple` | Frostpeak | 34 x 46 | prayer hall, bell keepers' cells. The bell's terrace stays as it is |
| `buriedCourt` | Mirage | 68 x 50 | a passage into the rock behind the temple's face, with chambers |
| `lampHall` | Ghostlight | 22 x 16, two floors | workshop below, drying loft and store above |
| `reedmoorPavilion` | Blackwind | 26 x 24 | the closed floor over the open hall |
| `customsHouse` | Red Dust | 19 x 13 | counting room, cells, store: partly fallen in |
| `sunPagoda` | Mirage | 18 x 20, 20 high | shrine and a stair up |
| `caravanserai` | Mirage, Red Dust | 30 x 26 | guest rooms along the yard |

**3. Middle-sized:** `diversHouse`, `artifactForge`, `peakPagoda` (four lands), `lakePagoda`, `saltTower`, `tideTower`, `seawardGate`, `brideShrine`, `emptyArmoury`, `ruinedYamen`, `campPavilion`, `pirateHulk`, the halls in the trees (`motherTree`, `perchA`, `perchB`), `cityGateGrand` and `redGate` (the room over the gate), `cinderGate`, `drumTower`, `wardBellTower`.

**4. Small:** `resRichB` and `resPoorD` (houses with no open twin), `reedHut`, `stiltHouseA`, `stiltHouseB`, the two mills, `cliffHermitage`, `wardShrine`, the camp tents, wall and corner towers, `tollFort`'s towers, `stockadeTower`, `watchTower`, a junk's cabin.

**5. The five shut houses of Cloudrest:** their rooms exist. A neighbour or a cliff is against the door, so the plan has to move, not the model.

**No inside to make:** bridges, stairs, walls, arches, wells, stones, trees. Open sheds, barns and pavilions are walked into already. Ruins with no roof stay open to the sky.

## Asked of the owner
- The Blood Moon halls (`bloodHall`, `bloodTower`). On 2026-12-19 the owner left them without rooms on purpose. "Every building" may change that; it is not assumed.

## How each is made
1. The room goes in the kit as `<name>Open` and `<name>Room0`, as the teahouse, granary and restaurant do. The closed model must come out unchanged.
2. Built in a private copy (`art/blender/out/_insides`), looked at, then reviewed by a session that did not draw it.
3. The city, gate and landmark builders place some of these without `OpenBuilding`. Each needs its door hooked up in Unity, and a check that a kept place, a story spot or a person does not stand where a wall or door now is.
4. The real kit is built and the lands rebuilt only when the owner is done playing.

These do not hold up the final round. They follow it, or join it one by one if they are cleared before the kit is built.
