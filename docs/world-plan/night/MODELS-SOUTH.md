# New models for the foothills, the lake and the lands of the south

Written 2026-12-24. What the places of groups 3, 4 and 5 in `shared/world/places.json` need and no other kit has: 216 pieces, built by code. All of them in one picture: [MODELS-SOUTH.jpg](MODELS-SOUTH.jpg).

- Group 3 (azureFoothills, willowmere) and Red Dust of group 4: `art/blender/steamkit/twolands.py`, sheet `steamKit_twolands`, 98 pieces.
- The other lands of groups 4 and 5: `art/blender/steamkit/wildsouth.py`, sheet `steamKit_wildsouth`, 118 pieces.
- Build one again with `build.py -- --set twolands` or `--set wildsouth` (half a minute each). The build also writes `kit.json`.

## Before they go into Unity

- **`kit.json` does not list them yet.** It was put back as it was after the build. The next set build joins them, since their lists are in `art/models/steam/kit/sets/`.
- **None of this has been seen in Unity.** Every built file was looked at in Blender, with its own painted sheet and plain colours for the shared materials. The far models of 34 pieces were looked at too. Most rooms were seen from the door only.
- **Points** are in each piece's `sockets.points`, as in [MODELS-NORTH.md](MODELS-NORTH.md): metres, Z up, front -Y.
- **A moving part is a model of its own.** The table says so in capitals. Where it says that a wheel or bell does not move on its own, it is one piece with its stand.
- **Clear glass:** the kit's glass is drawn solid in Unity. `whiskerGlass` and `glassBedPanes` are pieces of their own for that reason.
- **Holes in the ground:** `openGrave` and `towerStumpOpen` go below it. Without a hole the ground covers them.
- **Blank boards** are for the game to write on: small light strokes stand where the writing goes.
- **The sheets are 4096 pixels**, as the isles' is.

## Not made, and why

- **Used from the kit instead:** Kunlun's rope basket is `basketLiftHead` and `basketLiftBasket` (wildmire) with `ropeLength`, `ropeWheel` and `ropeDrum` (wildnorth). The oasis's palms are `datePalm`. Upperleaf's bridges are `loosetopBridge10`, `14` and `18`.
- **Creatures and people:** the horses, camels, dogs, buffalo, geese, foxes, cranes and seabirds, and everyone who has a name.
- **The owner's pictures:** the painted walls of galleryOfHands and ashPaintersHouse, the paintings and all lettering.
- **Caves and ground:** what lies under the sands, the tide caves, the lung, the pearl stair and the tunnels.
- **Things that change after a task,** at places whose list asks for no model. Those made are the ones in the table that come in two or more states.

## One mistake found in the plan

upperleaf's `buildings` in `places.json` ask for `leafInn`, `leafSingle`, `leafDouble`, `leafHall` and `leafTea`. In the kit those are door leaves, not houses. Use `upperTreeMarket`, `upperTreeHomes` and `upperTreeGarden`, which have their houses on them.

## The pieces

Size is width x depth x height in metres, all that is drawn (stakes and legs below the ground or water included). Triangles are the near model's. "Prop" has one model; the others have three, for near, middle and far.

### Azure Foothills

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `climbKiln` | 7.6 x 31.1 x 12.0 | 9,603 | blueBowlKiln | climbs toward +Y, 30 m; `kilnFire` at `fire`; the third chamber stands open | `fire`, `chamber1` to `chamber7` |
| `kilnFire` (prop) | 0.7 x 0.7 x 0.8 | 599 | blueBowlKiln, thornappleHideout | needs a flame material and a light; show it only while something burns; no box to bump into | - |
| `potterWheel` (prop) | 1.2 x 1.2 x 1.0 | 702 | blueBowlKiln | the wheel does not turn on its own | - |
| `glazeBench` (prop) | 1.9 x 0.7 x 1.0 | 1,062 | blueBowlKiln | - | - |
| `potRack` (prop) | 2.0 x 0.4 x 1.8 | 3,932 | blueBowlKiln | - | - |
| `spoiledShelf` (prop) | 1.8 x 0.4 x 1.9 | 2,662 | blueBowlKiln | the shelf at the back | - |
| `hiveCliff` | 14.4 x 8.7 x 8.3 | 11,194 | yusBeeCliff | thirty log hives; the cliff faces -Y | `hive1` to `hive3` |
| `hiveBank` (prop) | 3.9 x 0.9 x 1.4 | 2,016 | yusBeeCliff | three hives; put lengths side by side for the bank of sixty | - |
| `honeyPress` (prop) | 1.4 x 1.2 x 2.0 | 1,412 | yusBeeCliff | - | - |
| `waxPan` (prop) | 1.9 x 0.6 x 0.7 | 774 | yusBeeCliff | - | - |
| `longTable` (prop) | 7.5 x 2.0 x 1.0 | 2,136 | halfwayKettle, lowWater | the meal on it is part of the piece | - |

### Willowmere

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `lostShelf` (prop) | 2.2 x 0.5 x 1.9 | 1,506 | shrineOfTheJoiningWaters | the shelf by the gate | - |
| `clayGoose` (prop) | 0.05 x 0.1 x 0.1 | 175 | gooseBlueClayPits, shrineOfTheJoiningWaters | as long as a thumb; can go on `lostShelf`; no box to bump into | - |
| `clayToys` (prop) | 0.4 x 0.1 x 0.08 | 688 | gooseBlueClayPits | the four others: ox, dog, carp, boat; no box to bump into | - |
| `clayPitWall` | 9.4 x 5.5 x 3.5 | 3,986 | gooseBlueClayPits | the cut face, front -Y | `wall` |
| `treadPit` (prop) | 3.4 x 2.2 x 1.6 | 554 | gooseBlueClayPits | no box to bump into | - |
| `crossingLanternLit` (prop) | 0.8 x 0.8 x 3.6 | 182 | twoLanternCrossing | change one for the other | - |
| `crossingLanternOut` (prop) | 0.8 x 0.8 x 3.6 | 182 | twoLanternCrossing | change one for the other | - |
| `lakeBoat` | 1.6 x 5.4 x 1.5 | 2,490 | heronwatch, the lake | MOVES; floats at 0 | `mast`, `tank`, `lantern`, `seat`, `moor`, `locker` |
| `lakeBoatSail` (prop) | 0.5 x 4.1 x 3.7 | 926 | heronwatch, the lake | goes at the boat's own origin and moves with it; no box to bump into | - |
| `lakeBoatTank` (prop) | 0.9 x 0.8 x 0.5 | 236 | heronwatch, the lake | goes at the boat's own origin and moves with it; no box to bump into | - |
| `lakeBoatLantern` (prop) | 0.3 x 0.8 x 1.7 | 224 | heronwatch, the lake | goes at the boat's own origin and moves with it; no box to bump into | - |
| `lakeBoatOars` (prop) | 2.7 x 2.5 x 0.2 | 72 | heronwatch, the lake | goes at the boat's own origin and moves with it; no box to bump into | - |
| `crabPot` (prop) | 1.0 x 0.7 x 0.6 | 1,718 | heronwatch | the float FLOATS, water at its height 0; no box to bump into | - |
| `crabFloat` (prop) | 0.3 x 0.2 x 2.0 | 254 | heronwatch | the float FLOATS, water at its height 0; no box to bump into | - |
| `smokeHouse` | 3.3 x 3.2 x 4.9 | 4,033 | heronwatch | - | `smoke`, `fire` |
| `lakeBellPost` (prop) | 1.0 x 0.4 x 5.8 | 482 | heronwatch | end of the long jetty; stands 3 m deep | - |
| `raftGarden` (prop) | 3.7 x 3.0 x 2.9 | 2,598 | the lake | FLOATS at 0; not named in the words, spare | - |
| `whiskerCase` | 9.9 x 2.1 x 2.7 | 1,716 | shrineOfTheWhisker | whisker, plinth, back glass; `whiskerGlass` at `glass` | `whisker`, `glass` |
| `whiskerGlass` (prop) | 8.9 x 1.1 x 1.1 | 120 | shrineOfTheWhisker | needs a CLEAR material; leave it out rather than draw it solid; no box to bump into | - |
| `paperBoat` (prop) | 0.1 x 0.3 x 0.1 | 52 | shrineOfTheWhisker | FLOATS; no box to bump into | - |
| `lakeRoofA` | 14.6 x 10.1 x 7.0 | 4,488 | roofsBelow | water at 0; the ridge can be walked | `moor` |
| `lakeRoofB` | 11.6 x 8.5 x 6.3 | 4,284 | roofsBelow | water at 0; the ridge can be walked | `moor` |
| `lakeRoofC` | 9.7 x 8.1 x 7.7 | 3,440 | roofsBelow | water at 0; the ridge can be walked | `moor` |
| `lakeDryFloor` | 11.6 x 9.6 x 9.9 | 6,358 | roofsBelow | water at 0; room inside; a lamp at `lamp` | `lamp`, `chair`, `bed`, `writing`, `kettle`, `stair`, `moor` |
| `oilLampLit` (prop) | 0.2 x 0.2 x 0.4 | 224 | roofsBelow, manWhoOwesABoat | change one for the other; no box to bump into | - |
| `oilLampOut` (prop) | 0.2 x 0.2 x 0.4 | 224 | roofsBelow, manWhoOwesABoat | change one for the other; no box to bump into | - |
| `paddleBoatRed` | 1.6 x 14.1 x 2.5 | 3,244 | ninePaddleLanding | MOVES; floats at 0 | `seat1` to `seat9`, `steer` |
| `paddleBoatGreen` | 1.6 x 14.0 x 2.1 | 3,258 | ninePaddleLanding | MOVES; floats at 0 | `seat1` to `seat9`, `steer` |
| `lakePaddle` (prop) | 0.2 x 0.03 x 1.5 | 72 | ninePaddleLanding | held; no box to bump into | - |
| `racePennantRed` (prop) | 1.8 x 0.2 x 4.4 | 112 | ninePaddleLanding | no box to bump into | - |
| `racePennantGreen` (prop) | 1.8 x 0.2 x 4.4 | 112 | ninePaddleLanding | no box to bump into | - |
| `greatScales` | 5.7 x 1.6 x 4.4 | 1,212 | ninePaddleLanding | beam and pans do not move | `pan`, `weights` |
| `ropeWalk` | 15.4 x 2.1 x 1.8 | 1,986 | ninePaddleLanding | the wheel does not turn on its own | `wheel`, `top` |
| `caneHouseA` | 7.6 x 7.7 x 6.0 | 5,352 | whistlingCanes | room inside; `caneHouseOwn` is the last one in the row, for you | `door`, `bed` |
| `caneHouseB` | 9.6 x 8.1 x 6.1 | 6,672 | whistlingCanes | room inside; `caneHouseOwn` is the last one in the row, for you | `door`, `bed`, `frame` |
| `caneHouseOwn` | 7.4 x 7.8 x 5.9 | 4,684 | whistlingCanes | room inside; `caneHouseOwn` is the last one in the row, for you | `door`, `garden`, `room` |
| `weaveFrame` (prop) | 1.7 x 1.1 x 1.8 | 500 | whistlingCanes | - | - |
| `fluteBench` (prop) | 2.1 x 1.2 x 1.8 | 852 | whistlingCanes | - | - |
| `caneDryFire` (prop) | 3.5 x 0.9 x 1.3 | 338 | whistlingCanes | - | - |
| `beanJar` (prop) | 0.9 x 0.4 x 0.8 | 940 | whistlingCanes | - | - |
| `camphorTree` | 60.2 x 56.9 x 24.0 | 24,275 | camphorThatRemembers | crown 60 m across; keep 30 m round it free of houses | `bark`, `root`, `shoe`, `branches` |
| `camphorBough` (prop) | 4.0 x 2.6 x 0.7 | 1,793 | camphorThatRemembers | after the storm; no box to bump into | - |
| `brideShoe` (prop) | 0.08 x 0.3 x 0.08 | 115 | camphorThatRemembers, barrowOfTheWoodsBride | one shoe; turn a second about for the pair; no box to bump into | - |
| `limeKilnOld` | 13.9 x 10.8 x 5.8 | 1,275 | thornappleHideout | the bank it is built into is at +Y; room inside | `door`, `inside` |
| `limeKilnDoor` (prop) | 1.6 x 0.3 x 1.5 | 132 | thornappleHideout | TURNS about Z at its left edge; goes at `door` | - |
| `brewVat` (prop) | 2.8 x 2.4 x 2.2 | 1,232 | tipsyHeron | - | - |
| `winePress` (prop) | 1.4 x 1.2 x 2.0 | 1,412 | tipsyHeron | - | - |
| `cellarShelf` (prop) | 3.0 x 0.7 x 2.0 | 2,356 | tipsyHeron | - | - |
| `oldJars` (prop) | 2.7 x 1.3 x 1.5 | 936 | tipsyHeron | the three old jars | - |
| `raiseHouse1` | 11.0 x 7.2 x 3.5 | 459 | lowWater | one house in three states; change one for the next; the third has a room | `post`, `door`, `inside` |
| `raiseHouse2` | 9.2 x 6.4 x 5.3 | 663 | lowWater | one house in three states; change one for the next; the third has a room | `post`, `door`, `inside` |
| `raiseHouse3` | 7.3 x 6.1 x 5.2 | 2,514 | lowWater | one house in three states; change one for the next; the third has a room | `post`, `door`, `inside`, `lamp` |
| `rainCup` (prop) | 0.5 x 0.7 x 1.6 | 1,136 | rainCupSpring | the cup on its chain | - |
| `rainCupFree` (prop) | 0.2 x 0.1 x 0.09 | 360 | rainCupSpring | the cup off its chain; no box to bump into | - |
| `gooseCart` (prop) | 1.5 x 3.3 x 2.3 | 1,974 | halfwayKettle, roads | - | - |
| `boatBench` (prop) | 2.2 x 1.2 x 1.0 | 335 | heronwatch, manWhoOwesABoat | the boat builder's bench | - |

### Red Dust

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `twinFerryEast` | 12.5 x 4.3 x 3.2 | 1,322 | twinRopes | MOVES along X; floats at 0; the rope runs through `ropeW` and `ropeE` | `ropeW`, `ropeE`, `haul`, `deck` |
| `twinFerryWest` | 12.5 x 4.3 x 2.9 | 1,246 | twinRopes | MOVES along X; floats at 0; the rope runs through `ropeW` and `ropeE` | `ropeW`, `ropeE`, `haul`, `deck` |
| `twinFerryPost` | 2.1 x 2.3 x 3.5 | 598 | twinRopes | one on each bank for each rope; the drum does not turn on its own | `rope`, `crank` |
| `twinFerryRope` (prop) | 10.0 x 0.08 x 0.07 | 528 | twinRopes | 10 m along X; end to end; no box to bump into | - |
| `tugRope` (prop) | 17.5 x 0.9 x 0.1 | 604 | twinRopes | lies on the ground, red rag at the middle; no box to bump into | - |
| `windOrgan` | 93.0 x 28.8 x 28.1 | 13,280 | redOrgan | forty hollow pipes, front -Y; the 23rd is `largest`, with a `seat` | `pipe01` to `pipe40`, `largest`, `seat`, `tune` |
| `organPlug` (prop) | 1.0 x 0.4 x 1.0 | 270 | redOrgan | 1 m across; scale it to a pipe's mouth; no box to bump into | - |
| `aqueductArches` | 12.0 x 2.3 x 7.3 | 526 | dryAqueduct | 12 m along X; end to end | `channel` |
| `aqueductLow` | 12.0 x 6.2 x 2.9 | 122 | dryAqueduct | 12 m along X; end to end | `channel` |
| `aqueductBreak` | 12.0 x 6.2 x 2.9 | 388 | dryAqueduct | one break in two states; three of them | `mend`, `channel` |
| `aqueductMended` | 12.0 x 6.2 x 2.9 | 318 | dryAqueduct | one break in two states; three of them | `channel` |
| `aqueductWater` (prop) | 12.0 x 1.3 x 0.05 | 10 | dryAqueduct | water for one 12 m length, at `channel`; no box to bump into | - |
| `raceStand` | 10.3 x 5.0 x 5.4 | 1,118 | dustwheelCircle | - | `row1` to `row5` |
| `raceGate` | 11.0 x 1.0 x 7.1 | 428 | dustwheelCircle | the start; a rope can drop from `bar` | `bar` |
| `raceRail` (prop) | 3.1 x 0.2 x 1.5 | 116 | dustwheelCircle | 3 m; the next length brings the next post | - |
| `raceTurnPost` (prop) | 1.2 x 1.1 x 5.2 | 382 | dustwheelCircle | - | - |
| `saintsOfClay` (prop) | 3.7 x 1.1 x 2.7 | 1,696 | tombOfTheTollSaint | - | - |
| `tollGateField` (prop) | 5.5 x 0.7 x 3.8 | 156 | tombOfTheTollSaint | - | - |
| `scarecrowBig` (prop) | 3.2 x 1.2 x 4.0 | 1,088 | widowGourdsMelonField | its back goes to the house | - |
| `mapWashingLine` (prop) | 10.4 x 0.2 x 2.6 | 940 | mapMendersRoof | - | - |
| `farGlass` (prop) | 0.8 x 1.5 x 1.5 | 580 | mapMendersRoof | - | - |
| `hatOnClay` (prop) | 0.8 x 0.8 x 0.3 | 312 | dustDevilsParliament | lies on the ground; no box to bump into | - |
| `fordMarkPole` (prop) | 0.3 x 0.4 x 6.4 | 278 | fordkeepersRest | stands 2 m deep | - |
| `roseJar` (prop) | 1.0 x 1.0 x 1.8 | 1,232 | zhuoFamilyVinegarCourt | the big jar in the lane | - |
| `oldCoinBowl` (prop) | 0.3 x 0.3 x 0.09 | 1,232 | lastCoolWell | no box to bump into | - |
| `apologyStone` (prop) | 2.6 x 2.4 x 1.5 | 1,041 | honestThieves | the court | - |

### Kunlun

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `flatPineA` | 42.8 x 10.6 x 2.0 | 5,604 | woodThatLiesDown | lies along X; follows no slope, so set it on level ground | `root`, `end` |
| `flatPineB` | 26.6 x 9.3 x 1.9 | 3,574 | woodThatLiesDown | lies along X; follows no slope, so set it on level ground | `root`, `end` |
| `flatPineC` | 17.4 x 7.4 x 1.9 | 2,594 | woodThatLiesDown | lies along X; follows no slope, so set it on level ground | `root`, `end` |
| `swingPine` | 9.1 x 8.7 x 10.2 | 3,259 | woodThatLiesDown | the upright one; `pineSwing` at `swing` | `swing`, `shelter` |
| `pineSwing` (prop) | 0.7 x 0.2 x 2.8 | 120 | woodThatLiesDown | SWINGS about X, hung from its origin; no box to bump into | - |
| `stickRack` (prop) | 1.9 x 0.4 x 1.8 | 620 | shrineToWhoeverIsNext | - | - |
| `foldedRobe` (prop) | 0.5 x 0.4 x 0.2 | 92 | struckTable | one; fourteen in the row; no box to bump into | - |
| `bentRod` (prop) | 1.2 x 0.7 x 2.8 | 234 | struckTable | - | - |
| `strawCrate` (prop) | 2.3 x 1.8 x 1.0 | 486 | nightWinch | the crate with its lid half on | - |
| `bowSentinel` (prop) | 1.0 x 0.8 x 2.5 | 782 | backPracticeCourt | BOWS about X at its feet, or leave it still; two of them | - |

### The Fallen Battlefield

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `graveRow` | 31.3 x 2.0 x 0.9 | 1,240 | gravediggerGeneralsRows | twenty graves along X, 32 m; rows 3.2 m apart; fifty rows are the thousand | - |
| `graveRowOld` | 31.3 x 2.1 x 0.9 | 1,320 | gravediggerGeneralsRows | twenty graves along X, 32 m; rows 3.2 m apart; fifty rows are the thousand | - |
| `openGrave` | 3.6 x 3.1 x 3.0 | 858 | gravediggerGeneralsRows | needs a HOLE cut in the ground, 1.5 m deep | `edge`, `dig` |
| `dugoutA` | 6.5 x 5.4 x 3.3 | 1,496 | pickersRow, sappersTown | room inside; back and sides are bank, so they can stand free | `door`, `stand`, `light` |
| `dugoutB` | 6.3 x 7.8 x 4.0 | 1,734 | pickersRow, sappersTown | room inside; back and sides are bank, so they can stand free | `door`, `stand`, `light` |
| `dugoutC` | 7.6 x 5.4 x 3.3 | 1,736 | pickersRow, sappersTown | room inside; back and sides are bank, so they can stand free | `door`, `stand`, `light` |
| `tarpStreet` | 10.7 x 6.7 x 3.2 | 3,524 | pickersRow | - | - |
| `strawRank` | 13.7 x 0.4 x 2.0 | 3,120 | strawArmy | ten in a row; thirty rows are the three hundred | - |
| `strawSoldier` (prop) | 1.0 x 0.3 x 2.0 | 312 | strawArmy | - | - |
| `woodenArmsRack` (prop) | 2.4 x 0.5 x 2.2 | 520 | strawArmy | - | - |
| `spearFence` (prop) | 3.0 x 0.07 x 1.9 | 1,072 | secondPlanting | 3 m; end to end | - |
| `armourScarecrow` (prop) | 1.5 x 0.5 x 2.4 | 1,002 | secondPlanting | - | - |
| `letterCart` (prop) | 1.9 x 2.9 x 2.2 | 1,982 | letterCart | the pigeonholes face +Y | - |
| `listeningJar` (prop) | 0.8 x 0.8 x 0.8 | 512 | sappersTown | the listening drum | - |
| `washHooks` (prop) | 3.0 x 0.2 x 1.8 | 586 | washingStone | twelve hooks | - |
| `twinAltars` (prop) | 3.2 x 1.7 x 2.4 | 586 | shrineOfBothArmies | an altar on each side of the wall | - |
| `contractShrine` (prop) | 1.4 x 1.0 x 1.3 | 690 | houseOfTheNinthWick | - | - |
| `pawStone` (prop) | 0.8 x 0.6 x 1.4 | 260 | dogsOfTheLeftWing | - | - |
| `onionBowl` (prop) | 0.4 x 0.3 x 0.3 | 320 | gravediggerGeneralsRows | the covered bowl; no box to bump into | - |

### The Southern Wilds

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `upperTreeMarket` | 32.3 x 31.5 x 46.2 | 21,186 | upperleaf | stairs and walks can be climbed; join `walk0-3` with `loosetopBridge10`, `14` or `18`; two or three of each, turned about | `stairFoot`, `walk0` to `walk3`, `door0` to `door4`, `library` |
| `upperTreeHomes` | 30.4 x 29.3 x 45.0 | 19,862 | upperleaf | stairs and walks can be climbed; join `walk0-3` with `loosetopBridge10`, `14` or `18`; two or three of each, turned about | `stairFoot`, `walk0` to `walk3`, `door0` to `door6` |
| `upperTreeGarden` | 31.0 x 28.3 x 46.0 | 17,976 | upperleaf | stairs and walks can be climbed; join `walk0-3` with `loosetopBridge10`, `14` or `18`; two or three of each, turned about | `stairFoot`, `walk0` to `walk3`, `door0`, `watch`, `ladder`, `basket0` to `basket7` |
| `leafLiftHead` | 4.8 x 4.2 x 4.1 | 1,304 | upperleaf | stands on a deck's edge; cage and stone hang from `cageTop` and `stoneTop` | `cageTop`, `stoneTop`, `wheel0` to `wheel1`, `crew0` |
| `leafLiftCage` | 2.2 x 2.2 x 2.9 | 1,796 | upperleaf | MOVES up and down, hung from `hang` | `hang`, `ride` |
| `leafLiftStone` (prop) | 1.0 x 1.0 x 1.7 | 1,112 | upperleaf | MOVES the other way, hung from its origin; no box to bump into | - |
| `hangBasketBeans` (prop) | 1.3 x 1.3 x 1.8 | 1,127 | upperleaf | hangs from its origin, at `basket0-7`; may sway; no box to bump into | - |
| `hangBasketLettuce` (prop) | 0.9 x 0.9 x 1.4 | 911 | upperleaf | hangs from its origin, at `basket0-7`; may sway; no box to bump into | - |
| `hangBasketOnions` (prop) | 0.9 x 0.9 x 1.7 | 1,223 | upperleaf | hangs from its origin, at `basket0-7`; may sway; no box to bump into | - |
| `walkTreeA` | 11.9 x 10.2 x 13.3 | 3,911 | walkingGrove | fourteen; MOVED to other spots each day, not animated | `hollow`, `ribbon`, `bed` |
| `walkTreeB` | 9.3 x 8.2 x 10.7 | 3,691 | walkingGrove | fourteen; MOVED to other spots each day, not animated | `hollow`, `ribbon`, `bed` |
| `walkTreeC` | 14.6 x 14.1 x 15.9 | 4,481 | walkingGrove | fourteen; MOVED to other spots each day, not animated | `hollow`, `ribbon`, `bed` |
| `walkRibbon` (prop) | 1.0 x 1.1 x 0.6 | 130 | walkingGrove | round a trunk 1 m thick, at `ribbon`; no box to bump into | - |
| `turnedEarth` (prop) | 4.9 x 4.6 x 0.2 | 1,065 | walkingGrove | where a tree stood yesterday; no box to bump into | - |
| `brideBarrow` | 21.4 x 16.8 x 13.5 | 5,038 | barrowOfTheWoodsBride | room inside; `brideRootDoor` at `door` | `door`, `shoes`, `in` |
| `brideRootDoor` | 1.9 x 0.4 x 2.5 | 1,186 | barrowOfTheWoodsBride | TURNS about Z at its left edge | - |
| `brideLoom` (prop) | 1.8 x 1.7 x 2.1 | 1,034 | barrowOfTheWoodsBride | - | - |
| `brideLeafBed` (prop) | 1.6 x 2.5 x 0.5 | 1,216 | barrowOfTheWoodsBride | - | - |
| `brideCups` (prop) | 0.9 x 0.3 x 0.4 | 328 | barrowOfTheWoodsBride | no box to bump into | - |
| `rootWindow` (prop) | 1.2 x 0.1 x 1.2 | 384 | barrowOfTheWoodsBride | hangs on a wall; no box to bump into | - |
| `shellPlateOld` (prop) | 1.2 x 0.9 x 0.3 | 132 | shellbackStrand | lies on the sand; no box to bump into | - |
| `oathPlank` (prop) | 2.2 x 0.08 x 1.0 | 524 | brokenOathCove | no box to bump into | - |
| `emptyHandsSign` (prop) | 2.1 x 0.2 x 2.5 | 444 | brokenOathCove | - | - |
| `cartWithTree` (prop) | 2.9 x 4.3 x 5.4 | 4,562 | silentSawyard | - | - |
| `handBoulder` (prop) | 2.1 x 1.5 x 2.4 | 135 | galleryOfHands | one painted hand; the walls inside are the owner's pictures | - |
| `greenFirstPole` (prop) | 0.3 x 0.4 x 4.6 | 346 | swallowingGreen | stands 2 m deep | - |
| `oldMotherSkull` (prop) | 2.2 x 4.5 x 2.2 | 1,484 | cordsEnd | the extremely big skull | - |
| `oysterRack` (prop) | 5.4 x 1.4 x 1.9 | 2,998 | oysterRacks | 0 is the mud, high water at 1.1; sixty of them | - |

### The Ember Wastes

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `pillFurnaceRow` | 8.8 x 2.0 x 1.8 | 2,860 | pillTerraces | five furnaces; six rows are the thirty | `furnace0` to `furnace4` |
| `glassBedFrame` (prop) | 3.7 x 2.7 x 1.3 | 324 | pillTerraces | the timber | - |
| `glassBedPanes` (prop) | 3.6 x 2.6 x 1.0 | 60 | pillTerraces | same spot as the frame; needs a CLEAR material; no box to bump into | - |
| `emberGateTop` | 27.0 x 19.0 x 9.2 | 3,172 | salamandersEmberTomb | on its own mound of cooled lava, which can be walked; board at `name`; way down at `way` | `name`, `way`, `steps` |
| `lavaTreeHole` (prop) | 3.1 x 2.7 x 1.8 | 553 | salamandersEmberTomb | edge of the old flow; the hole is open | - |
| `craneNestLedge` | 12.6 x 5.5 x 3.2 | 4,490 | ashCraneRookery | ten nests; four lengths are the forty | `nest0` to `nest9` |
| `craneNest` (prop) | 1.5 x 1.5 x 0.4 | 423 | ashCraneRookery | no box to bump into | - |
| `craneEgg` (prop) | 0.2 x 0.1 x 0.1 | 132 | ashCraneRookery | no box to bump into | - |
| `falseBeaconLit` (prop) | 1.6 x 2.6 x 3.3 | 1,352 | falseLightShore | change one for the other; stands still | - |
| `falseBeaconOut` (prop) | 1.6 x 2.6 x 3.3 | 1,352 | falseLightShore | change one for the other; stands still | - |
| `figureheadLady` (prop) | 1.9 x 1.9 x 2.6 | 742 | falseLightShore | comes with its own patch of sand; eleven in all, turn and scale them | - |
| `figureheadDragon` (prop) | 1.9 x 2.5 x 3.1 | 770 | falseLightShore | comes with its own patch of sand; eleven in all, turn and scale them | - |
| `figureheadMerchant` (prop) | 1.9 x 1.9 x 2.6 | 651 | falseLightShore | comes with its own patch of sand; eleven in all, turn and scale them | - |
| `maskString` (prop) | 8.5 x 0.1 x 2.6 | 3,662 | ashenWanderersFire | - | - |
| `ashGreyBowls` (prop) | 1.6 x 0.3 x 0.7 | 818 | ashPaintersHouse | a wall shelf's bowls on a board | - |
| `grottoOfferings` (prop) | 3.2 x 3.2 x 0.3 | 1,140 | grottoDoor | the ring of stones; no box to bump into | - |

### The Leviathan Coast

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `gardenPuppet` (prop) | 0.7 x 0.9 x 2.0 | 1,326 | shelteredGarden | arm at (0.29, 0, 1.4), key at (0, 0.22, 1.24) | - |
| `gardenPuppetArm` (prop) | 0.2 x 0.8 x 1.3 | 322 | shelteredGarden | SWINGS about X at the shoulder; no box to bump into | - |
| `gardenPuppetKey` (prop) | 0.3 x 0.2 x 0.2 | 232 | shelteredGarden | TURNS about Y; no box to bump into | - |
| `herbTank` (prop) | 2.9 x 1.7 x 1.1 | 1,164 | shelteredGarden | water inside is to add | - |
| `smallLeviathan` | 5.3 x 2.3 x 1.1 | 5,576 | thirdTideCave | - | `flowers`, `cradle` |
| `drownedHouseA` | 6.1 x 5.9 x 6.1 | 2,166 | streetBehindTheGate | under water; A is shut, B and C have a room; three of each | `door`, `lamp` |
| `drownedHouseB` | 7.1 x 6.3 x 6.4 | 4,032 | streetBehindTheGate | under water; A is shut, B and C have a room; three of each | `door`, `lamp`, `calendar`, `cupboard` |
| `drownedHouseC` | 6.7 x 6.7 x 7.0 | 2,810 | streetBehindTheGate | under water; A is shut, B and C have a room; three of each | `door`, `lamp`, `marks`, `beds` |
| `drownedLamp` (prop) | 0.7 x 1.0 x 3.1 | 226 | streetBehindTheGate | lamps one to nine; needs a light | - |
| `ironTidePostWorn` (prop) | 0.2 x 0.2 x 4.6 | 570 | standingWater | twelve in all, by how many have marked them | - |
| `ironTidePost` (prop) | 0.2 x 0.2 x 4.6 | 354 | standingWater | twelve in all, by how many have marked them | - |
| `ironTidePostClean` (prop) | 0.2 x 0.2 x 4.6 | 210 | standingWater | twelve in all, by how many have marked them | - |
| `cutStoneShelf` (prop) | 2.0 x 0.4 x 1.9 | 1,304 | weighingHouse | - | - |
| `driftShrine` (prop) | 1.5 x 1.2 x 1.9 | 624 | driftrow | - | - |
| `boatBuild1` | 3.5 x 5.8 x 2.1 | 324 | manWhoOwesABoat | one boat in five states; change one for the next | `work` |
| `boatBuild2` | 3.5 x 5.8 x 2.1 | 1,848 | manWhoOwesABoat | one boat in five states; change one for the next | `work` |
| `boatBuild3` | 3.5 x 5.8 x 2.1 | 1,978 | manWhoOwesABoat | one boat in five states; change one for the next | `work` |
| `boatBuild4` | 3.5 x 5.8 x 2.1 | 2,858 | manWhoOwesABoat | one boat in five states; change one for the next | `work` |
| `boatBuild5` | 3.5 x 5.8 x 2.2 | 2,870 | manWhoOwesABoat | one boat in five states; change one for the next | `work` |

### The Mirage Sands

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `oasisPool` | 23.2 x 16.1 x 1.8 | 1,169 | secondOasis | twelve `datePalm` of the kit at `palm0-11`; HIDE pool and palms together | `palm0` to `palm11`, `drink`, `prints` |
| `tinCupPost` (prop) | 0.7 x 0.1 x 2.1 | 416 | secondOasis | stays when the oasis goes | - |
| `nineChainKiln` | 28.5 x 26.6 x 41.1 | 4,468 | nineChainKiln | `listen` is the warm wall; the glow slits want a faint light | `listen`, `lug0` to `lug8`, `bowl` |
| `kilnChain` | 10.2 x 0.4 x 0.4 | 1,600 | nineChainKiln | 10 m along X; four lengths from a `lug` to its post, about 34 m; may hum; no box to bump into | - |
| `kilnChainPost` | 4.0 x 4.6 x 4.2 | 616 | nineChainKiln | nine, 34 m out from the middle, the same ways round as the lugs; the chain leaves toward -Y | `chain`, `wheel` |
| `glassHall` | 12.6 x 10.3 x 7.6 | 2,864 | houseOfUnpouredGlass | room inside; `unpouredPot` at `pot`; all its glass is drawn solid | `door`, `fire`, `pot`, `light` |
| `glassCells` | 13.7 x 5.4 x 3.8 | 1,748 | houseOfUnpouredGlass | rooms can be entered; coloured light on the wall is Unity's | `cell0` to `cell4` |
| `windowHall` | 20.8 x 4.1 x 5.1 | 1,120 | houseOfUnpouredGlass | rooms can be entered; coloured light on the wall is Unity's | `window0` to `window8` |
| `shardGarden` | 12.0 x 9.2 x 1.8 | 1,173 | houseOfUnpouredGlass | - | `look` |
| `unpouredPot` (prop) | 1.3 x 1.1 x 1.7 | 496 | houseOfUnpouredGlass | looks empty, as it should | - |
| `saddleThrone` (prop) | 1.8 x 1.5 x 1.3 | 877 | courtOfSmallFoxes | - | - |
| `foxCourtHats` (prop) | 3.7 x 0.6 x 0.6 | 690 | courtOfSmallFoxes | no box to bump into | - |
| `paperCartLocked` (prop) | 1.8 x 3.4 x 2.0 | 1,236 | diggersCamp | - | - |
| `duneBellPost` (prop) | 1.2 x 0.3 x 3.2 | 860 | duneThatRuns | the bell does not swing on its own | - |
| `sandMapFloor` (prop) | 3.7 x 3.7 x 0.1 | 1,606 | sandReadersTower | lies in the floor; no box to bump into | - |
| `towerStump` (prop) | 4.7 x 4.8 x 2.2 | 1,287 | yongsha | six stumps; the open one is the changed thing `openTower` and needs a HOLE in the ground | - |
| `towerStumpOpen` (prop) | 4.7 x 4.8 x 3.9 | 1,136 | yongsha | six stumps; the open one is the changed thing `openTower` and needs a HOLE in the ground | - |
| `cellarChess` (prop) | 0.9 x 2.0 x 0.6 | 2,079 | coolCellar | - | - |

### The Thousand Isles

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `oddShoeShelf` (prop) | 2.2 x 0.4 x 1.3 | 3,734 | unlitSteps | the soldier's boots at the right end | - |
| `unlaunchedShrine` (prop) | 1.5 x 1.0 x 2.4 | 1,480 | keelrest | - | - |
| `mooringRing` (prop) | 0.9 x 0.8 x 1.3 | 153 | keelrest | - | - |
| `namedOars` (prop) | 3.0 x 0.2 x 2.5 | 1,536 | houseOfTheQuietOar | nine oars, 3 m of wall; ten lengths are the ninety | - |
| `tideDoorFrame` (prop) | 5.2 x 1.1 x 3.9 | 272 | tideLockTomb | set in a cliff, water at about 0; the way in is 2 m across | - |
| `tideDoor` (prop) | 2.0 x 0.3 x 2.0 | 460 | tideLockTomb | ROLLS along X behind the frame; its middle is 1 m up | - |
| `tideLockStand` (prop) | 0.8 x 1.5 x 1.2 | 164 | tideLockTomb | three; `tideLockWheel` at height 1.05 | - |
| `tideLockWheel` (prop) | 1.0 x 0.09 x 1.1 | 340 | tideLockTomb | TURNS about Y; no box to bump into | - |
| `coffinBoat` (prop) | 1.5 x 5.2 x 1.4 | 1,034 | tideLockTomb | the navigator is part of it | - |
| `greatLensDark` (prop) | 2.0 x 2.0 x 3.2 | 1,906 | lampNobodyLit | change one for the other; the light's heart is 1.9 up | - |
| `greatLensLit` (prop) | 2.0 x 2.0 x 3.2 | 1,906 | lampNobodyLit | change one for the other; the light's heart is 1.9 up | - |
| `swordWithNest` (prop) | 0.6 x 0.2 x 1.2 | 432 | tenThousandWings | hangs on a nail; the wall is at +Y; no box to bump into | - |
| `cakeBox` (prop) | 0.3 x 0.3 x 0.2 | 200 | lateBoat | no box to bump into | - |
