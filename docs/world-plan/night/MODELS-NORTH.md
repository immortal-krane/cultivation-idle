# New models for the places of the north, the marsh, the fens and the jungle

Written 2026-12-24. What the places of groups 1 and 2 in `shared/world/places.json` need and no other kit has: 165 pieces, built by code. All of them in one picture: [MODELS-NORTH.jpg](MODELS-NORTH.jpg).

- Group 1 (soulValley, frostpeak, cloudpiercer): `art/blender/steamkit/wildnorth.py`, sheet `steamKit_wildnorth`, 60 pieces.
- Group 2 (blackwindMarsh, ghostlightFens, venomJungle): `art/blender/steamkit/wildmire.py`, sheet `steamKit_wildmire`, 105 pieces.
- Build one again with `build.py -- --set wildnorth` or `--set wildmire` (half a minute and one minute). The build also writes `kit.json`.

## Before they go into Unity

- **`kit.json` does not list them yet.** It was put back as it was after the build. The next set build joins them, since their lists are in `art/models/steam/kit/sets/`.
- **None of this has been seen in Unity.** Every built file was looked at in Blender, with its own painted sheet and plain colours for the shared materials.
- **Points** are in each piece's `sockets.points`: name, x, y, z in metres (Z up, front -Y, as `doors` are) and `face` in degrees, 0 toward -Y. `KitSockets` does not read this field yet, so a small addition there is needed.
- **A moving part is a model of its own**, made round the point it turns on or hangs from. The table says so in capitals.
- **Blank boards** are for the game to write on: the lift baskets, the lotus stakes, the poison beds, the pit boards, the basket's sign, the slate.
- **Rooms are inside the pieces** (house, hall, attic, tower) with a real doorway, so they need no `Open` twin. Only `barrowRooms` is a scene of its own.
- **The sheets are 4096 pixels**, as the isles' is; most other sets have 2048. Fewer colours would bring them down if memory is short.

## Not made, and why

- Creatures and people: the roc pair and chick, the reindeer, storks, the cat and her kittens, spiders and the moth, hatchlings, and everyone who has a name.
- Pictures and lettering: what the boards, the register, the books and the robes' hems say.
- Things that change after a task, at places whose list in `places.json` asks for no model: `duskHouse`, `kilnsOut`, `basketsInARow` (soulValley), `paperDoorAjar`, `gongMoved`, `frozenGateAjar` (frostpeak), `jarTaken` (venomJungle), `smokeFifth`, `smokeSixth`, `smokeSeventh`, `roofMended` (blackwindMarsh), `swordOnWall`, `framedLetter` (ghostlightFens).

## One mistake found in the plan

highLoosetop's `buildings` in `places.json` ask for `leafSingle` (14), `leafDouble` (3) and `leafHall` (1). In the kit those are door leaves, not houses. Use `loosetopHouse`, `loosetopSchool`, `loosetopHoneyStore` and the two decks.

## The pieces

Size is width x depth x height in metres, all that is drawn (stakes and legs below the ground or water included). Triangles are the near model's. "Props" have one model; the others have three, for near, middle and far.

### Group 1: soulValley, frostpeak, cloudpiercer

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `ropeLength` | 0.07 x 0.07 x 10.0 | 1,452 | any rope | a 10 m length; put end to end, stretch or lay level; no box to bump into | - |
| `ropeWheel` (prop) | 0.5 x 1.5 x 1.5 | 1,120 | lifts, ferries, sluice | TURNS about X; goes at points `wheel`, `wheel0`, `wheel1`; no box to bump into | - |
| `ropeDrum` (prop) | 2.7 x 2.0 x 2.1 | 1,936 | lifts, ferries, sluice | TURNS about X; goes at points `drum`; no box to bump into | - |
| `drumStand` | 3.5 x 2.3 x 1.9 | 890 | lifts, ferries | holds `ropeDrum` | `drum`, `stand` x2 |
| `cliffLiftHead` | 9.0 x 10.5 x 12.9 | 8,292 | lowcloudLanding | deck over the cliff; edge at y 0 | `wheel0` to `wheel1`, `car0Top`, `car1Top`, `rope0` to `rope1`, `stand`, `crew0` to `crew1`, `bell`, `lean` |
| `cliffLiftFoot` | 7.8 x 6.6 x 6.5 | 3,459 | lowcloudLanding | on the quay | `car0Low`, `car1Low`, `bell`, `stand`, `crew0`, `seat` |
| `cliffLiftCar` | 2.5 x 2.3 x 3.7 | 1,592 | lowcloudLanding | MOVES up and down, hung from its ring at 3.35; two of them; the board is blank, for the name; `waterBarrel` at `barrel0-4` | `hang`, `ride`, `name`, `barrel0` to `barrel4` |
| `waterBarrel` (prop) | 0.8 x 0.7 x 0.9 | 652 | lowcloudLanding | the weights that work the lift | - |
| `goodsStation` | 11.5 x 7.5 x 8.6 | 5,530 | undercliff | top and foot (turned about), and half way | `rope0` to `rope1`, `drum`, `car`, `stand`, `crew0` to `crew1`, `sort` |
| `goodsPylon` | 4.2 x 3.4 x 9.2 | 756 | undercliff | top and foot (turned about), and half way | `rope0` to `rope1` |
| `goodsRopeCar` | 1.6 x 2.3 x 3.2 | 1,792 | undercliff | MOVES along the rope, which is its height 0 | `ride` |
| `windShrineGifts` (prop) | 0.7 x 0.8 x 0.5 | 410 | undercliff | the bowl of the wind shrine; no box to bump into | - |
| `starNeedleHouse` | 12.7 x 12.7 x 16.1 | 4,433 | starNeedle | room inside | `ringStand`, `ladderTop`, `seat`, `stand`, `charts`, `bed`, `stove`, `note`, `edge` |
| `sightingRingStand` | 2.6 x 2.1 x 2.8 | 1,020 | starNeedle | holds `sightingRing` | `ring`, `stand` |
| `sightingRing` (prop) | 2.6 x 2.3 x 2.3 | 2,260 | starNeedle | TURNS about X in the stand; no box to bump into | - |
| `halfLadder` | 0.8 x 0.9 x 12.1 | 1,840 | starNeedle | rock face at y 0; plain lengths go under the broken one | `foot`, `top` |
| `halfLadderLength` | 0.8 x 0.8 x 14.0 | 1,960 | starNeedle | rock face at y 0; plain lengths go under the broken one | `foot`, `top` |
| `emptyRobeA` | 1.8 x 0.6 x 3.0 | 1,885 | fieldOfEmptyRobes | ninety stand in rows; wind from -X | `hem` |
| `emptyRobeB` | 1.8 x 0.6 x 3.0 | 1,737 | fieldOfEmptyRobes | ninety stand in rows; wind from -X | `hem` |
| `emptyRobeC` | 1.8 x 0.8 x 3.0 | 2,121 | fieldOfEmptyRobes | ninety stand in rows; wind from -X | `hem` |
| `emptyRobeD` | 1.8 x 0.7 x 3.1 | 1,997 | fieldOfEmptyRobes | ninety stand in rows; wind from -X | `hem` |
| `emptyRobeE` | 1.4 x 0.6 x 2.5 | 1,885 | fieldOfEmptyRobes | ninety stand in rows; wind from -X | `hem` |
| `emptyRobeBlue` | 1.7 x 0.7 x 3.0 | 1,885 | fieldOfEmptyRobes | the changed thing `blueRobe` | `hem` |
| `emptyRobePole` | 1.6 x 0.6 x 3.0 | 509 | fieldOfEmptyRobes | number 41, bare | `hem` |
| `robeMenderBench` | 1.7 x 0.7 x 1.5 | 972 | fieldOfEmptyRobes | nine greys and one blue thread | `seat`, `stand` |
| `paperUmbrella` (prop) | 1.6 x 1.6 x 1.4 | 2,022 | manWithThePaperUmbrella | held at height 0; no box to bump into | - |
| `paperUmbrellaShut` (prop) | 0.1 x 0.1 x 1.4 | 480 | manWithThePaperUmbrella | held at height 0; no box to bump into | - |
| `rocNestCrag` | 15.5 x 13.3 x 5.8 | 2,023 | rocsSill | `rocNest` goes at `nest`; dry place under it | `nest`, `under`, `seat`, `mouth`, `climb` |
| `rocNest` | 18.1 x 17.7 x 4.4 | 10,656 | rocsSill | south side is the way in | `chick`, `roc0` to `roc1`, `seat`, `feather` |
| `rocFeather` (prop) | 4.4 x 1.0 x 0.3 | 806 | rocsSill | lying; no box to bump into | - |
| `huntersBook` (prop) | 0.6 x 0.4 x 0.7 | 378 | rocsSill | on a wall; middle at height 0; no box to bump into | - |
| `kiteRamp` | 4.7 x 20.7 x 12.1 | 2,724 | kiteJump | mountain edge at y 0, air at -Y | `kite`, `start`, `lip`, `seat`, `stairFoot` |
| `riderKite` | 5.5 x 4.9 x 1.2 | 878 | kiteJump | MOVES; made round its bar; no box to bump into | `hands` |
| `kiteMark` | 10.8 x 10.7 x 4.1 | 1,640 | kiteJump | the ring to land in | `land` |
| `childrenKite` (prop) | 2.3 x 2.1 x 0.2 | 559 | kiteJump | a sheet and two broom handles; no box to bump into | - |
| `bellSled` | 1.3 x 6.1 x 2.1 | 8,306 | sledOfLittleBells | goes toward -Y; two reindeer at the shafts | `deer0` to `deer1`, `ride`, `driver`, `lamp`, `gloves` |
| `sledTrack` | 1.3 x 6.0 x 0.06 | 384 | sledOfLittleBells | 6 m, end to end; the spur has the small prints that leave it; no box to bump into | - |
| `sledTrackSpur` | 3.7 x 0.8 x 0.03 | 1,134 | sledOfLittleBells | 6 m, end to end; the spur has the small prints that leave it; no box to bump into | - |
| `lostGloveA` (prop) | 0.1 x 0.2 x 0.06 | 150 | sledOfLittleBells | to find; no box to bump into | - |
| `lostGloveB` (prop) | 0.1 x 0.2 x 0.06 | 198 | sledOfLittleBells | to find; no box to bump into | - |
| `lostGloveC` (prop) | 0.1 x 0.2 x 0.06 | 150 | sledOfLittleBells | to find; no box to bump into | - |
| `stoneOfficial01` | 1.9 x 2.4 x 3.5 | 2,524 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial02` | 1.9 x 2.4 x 3.6 | 2,632 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial03` | 1.9 x 2.4 x 3.5 | 2,570 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial04` | 1.9 x 2.4 x 3.6 | 2,678 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial05` | 1.9 x 2.4 x 3.6 | 2,622 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial06` | 1.9 x 2.4 x 3.6 | 2,730 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial07` | 1.9 x 2.4 x 3.6 | 2,668 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial08` | 1.9 x 2.4 x 3.5 | 2,776 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial09` | 1.9 x 2.4 x 3.6 | 2,714 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial10` | 1.9 x 2.4 x 3.6 | 2,822 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial11` | 1.9 x 2.4 x 3.6 | 2,760 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `stoneOfficial12` | 1.9 x 2.4 x 3.5 | 2,868 | doorOfTheGhostKing | rank 1 to 12 by crown ridges, belt rings, tablet | `tablet` |
| `officialPlinthEmpty` | 1.9 x 2.4 x 1.5 | 428 | doorOfTheGhostKing | the thirteenth | `stand`, `place`, `tablet` |
| `tombDoorAjar` | 4.8 x 1.7 x 5.3 | 1,040 | doorOfTheGhostKing | the changed thing: lay it on `sealedDoor`, same spot and turn, and take that door's own box away | `gap`, `light` |
| `needleRungs` | 0.6 x 0.4 x 9.8 | 2,820 | needleLadder | 10 m, one over another; rock face at y 0 | `foot`, `top` |
| `needleLedge` | 2.8 x 1.7 x 2.7 | 2,695 | needleLadder | a rest; the rungs pass its left end | `rungsIn`, `rungsOn`, `seat`, `stand` |
| `ladderBell` | 2.6 x 2.1 x 4.0 | 1,212 | needleLadder | `ladderBellSwing` at `bell`; a second one is the changed thing `secondBell` | `bell`, `stand`, `seat` |
| `ladderBellSwing` (prop) | 0.7 x 0.7 x 1.4 | 1,767 | needleLadder | SWINGS about X; no box to bump into | - |
| `strawMat` | 5.0 x 4.2 x 0.9 | 1,928 | needleLadder | at the foot | `stand` |

### Group 2: blackwindMarsh, ghostlightFens, venomJungle

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `shadeLotus1` | 3.1 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus2` | 3.2 x 3.3 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus3` | 3.0 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus4` | 3.1 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus5` | 3.0 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus6` | 3.2 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus7` | 3.1 x 3.3 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus8` | 3.1 x 3.2 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotus9` | 3.1 x 3.3 x 1.4 | 1,497 | nineShadeLotusWater | white, cream, gold, rose, red, violet, blue, green, black; no box to bump into | `pick` |
| `shadeLotusPads` | 3.4 x 3.6 x 0.1 | 352 | nineShadeLotusWater | pads alone, to fill; no box to bump into | - |
| `lotusStake` | 0.7 x 0.3 x 4.0 | 167 | nineShadeLotusWater | board blank on both sides, the game writes | `out`, `back` |
| `marshPunt` | 1.4 x 5.7 x 0.6 | 750 | marsh places | MOVES; floats at 0 | `ride`, `seat` |
| `marshPuntRotten` | 1.5 x 5.7 x 0.7 | 486 | nineShadeLotusWater | hers, with the painted line; MOVES | `ride`, `seat` |
| `drownedAttic` | 8.3 x 10.0 x 7.8 | 3,636 | threeChimneys | attic is dry; hatch in the back gable | `hatch`, `boy`, `book`, `stand`, `light`, `smoke` |
| `atticLadder` | 0.7 x 0.8 x 3.8 | 304 | threeChimneys | leans on the attic's sill | `foot`, `top` |
| `drownedSchool` | 12.2 x 9.0 x 7.7 | 6,536 | threeChimneys | 13 benches at `bench0-12` | `window`, `door`, `beam`, `shelf`, `board`, `bench0` to `bench12` |
| `floatingBench` (prop) | 1.7 x 0.3 x 0.6 | 174 | threeChimneys | FLOAT; may bob | - |
| `floatingBenchSmall` (prop) | 1.2 x 0.2 x 0.4 | 174 | threeChimneys | FLOAT; may bob | - |
| `drownedChimney` | 3.1 x 2.2 x 9.7 | 1,130 | threeChimneys | the loose one takes `chimneyBrick` at `brick` | `hearth`, `smoke`, `damper`, `brick` |
| `drownedChimneyLoose` | 3.1 x 2.2 x 9.7 | 1,158 | threeChimneys | the loose one takes `chimneyBrick` at `brick` | `hearth`, `smoke`, `damper`, `brick` |
| `chimneyBrick` (prop) | 0.3 x 0.1 x 0.09 | 24 | threeChimneys | the loose brick; what lies behind it; no box to bump into | - |
| `burntRegister` (prop) | 0.3 x 0.4 x 0.06 | 108 | threeChimneys | the loose brick; what lies behind it; no box to bump into | - |
| `marshPlank` | 0.5 x 3.6 x 0.1 | 48 | threeChimneys | to carry and lay across | - |
| `noviceSleepHall` | 16.9 x 9.9 x 11.6 | 7,528 | novicesStilts | room inside; stair at `stair` | `stair`, `stand`, `bed`, `watcher`, `light` |
| `noviceRefectory` | 15.3 x 12.3 x 12.7 | 11,486 | novicesStilts | room inside; stair at `stair` | `stair`, `side`, `cook`, `stand`, `monitor`, `smoke`, `light` |
| `noviceCells` | 13.5 x 7.7 x 10.5 | 5,406 | novicesStilts | four cells, one off its latch, one with a loose board | `in`, `guard`, `cell0` to `cell3`, `loose`, `under` |
| `noviceDrillDeck` | 14.4 x 12.1 x 10.4 | 6,588 | novicesStilts | whipping post, striking posts | `back`, `left`, `right`, `whip`, `cuts`, `monitor`, `drill0` to `drill11` |
| `noviceShelf` | 2.0 x 0.3 x 0.9 | 1,010 | novicesStilts | on a wall | `look`, `birds` |
| `bloodPoolWall` | 39.8 x 43.0 x 10.3 | 3,963 | bloodPool | stair down into the pool, seven steps `step1-7` | `gate`, `stair`, `step1` to `step7`, `under`, `vein`, `clear`, `water`, `elder`, `attend0` to `attend1`, `seat`, `spring0` to `spring3` |
| `bloodPoolWater` | 32.1 x 32.1 x 0.00 | 240 | bloodPool | Unity may lay its own water on it; no box to bump into | - |
| `poisonRaft` | 12.2 x 8.6 x 4.9 | 10,138 | poisonEatersRaft | floats at 0; may move | `board`, `corner0` to `corner3`, `book`, `jars`, `chair`, `sweep`, `furnace`, `stand`, `bed`, `anchor`, `smoke` |
| `raftSweep` (prop) | 0.5 x 6.6 x 1.9 | 232 | poisonEatersRaft | TURNS where it lies, at `sweep`; no box to bump into | - |
| `poisonBed` | 2.7 x 1.5 x 0.9 | 1,312 | poisonEatersRaft | at the raft's `corner0-3`; slips blank | `look`, `label0` to `label2` |
| `poisonBedBeans` | 2.7 x 1.5 x 1.8 | 1,166 | poisonEatersRaft | at the raft's `corner0-3`; slips blank | `look`, `label0` to `label2` |
| `marshStakeA` | 0.4 x 0.3 x 3.2 | 72 | stakeField | single stakes to fill a gap | `top` |
| `marshStakeB` | 0.3 x 0.4 x 2.9 | 72 | stakeField | single stakes to fill a gap | `top` |
| `marshStakeC` | 0.5 x 0.5 x 3.6 | 184 | stakeField | single stakes to fill a gap | `top` |
| `stakePatchA` | 9.0 x 9.8 x 3.6 | 2,120 | stakeField | 25 stakes; eight patches make the field; tops are points in running order | `top0` to `top21`, `broken0` to `broken2` |
| `stakePatchB` | 9.2 x 10.0 x 3.6 | 2,120 | stakeField | 25 stakes; eight patches make the field; tops are points in running order | `top0` to `top21`, `broken0` to `broken2` |
| `stakeWashing` | 6.2 x 0.1 x 2.5 | 210 | stakeField | drying line | `look` |
| `ropeFerryDeck` | 4.1 x 10.0 x 3.0 | 1,650 | ferrymensRopeShrine, ropewater | MOVES along Y; floats at 0, walked at 0.6 | `rope0` to `rope1`, `haul0` to `haul1`, `ride`, `ramp0` to `ramp1` |
| `ropeFerryPost` | 2.6 x 3.1 x 4.4 | 1,426 | ferrymensRopeShrine | `ropeWheel` between the trunks | `wheel`, `rope`, `stand` |
| `ropeFerryTower` | 5.9 x 6.0 x 11.8 | 4,660 | ropewater | two of them; ladder behind | `wheel` x2, `drum`, `rope`, `ladder`, `deck`, `haul0` to `haul1` |
| `ropeMemorial` | 6.1 x 2.5 x 4.9 | 8,609 | ferrymensRopeShrine | forty ropes, one empty hook | `stand`, `hook`, `knot`, `saucer`, `seat` |
| `levelGateTower` | 12.5 x 8.7 x 12.9 | 5,434 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `boat`, `door`, `floor0`, `under`, `marks`, `ladder`, `stand` |
| `levelBellHall` | 16.3 x 13.9 x 14.9 | 7,974 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `gallery`, `mat`, `floor1`, `strike`, `bell`, `boat`, `stairTop` |
| `levelScriptureTower` | 11.6 x 11.6 x 16.2 | 8,120 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `boat`, `floor0` to `floor2`, `seat`, `book`, `shelf`, `sweeper`, `light` |
| `levelCells` | 20.3 x 8.5 x 7.8 | 7,112 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `boat`, `cell0` to `cell5`, `floor1` |
| `levelKitchen` | 11.3 x 8.9 x 9.2 | 4,678 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `boat`, `door`, `floor0`, `smoke` |
| `levelRoof` | 12.7 x 8.7 x 7.5 | 2,820 | hallOfLevelWater | floors come out as the water falls; `floor0-2` | `ridge`, `boat`, `hole` |
| `levelSluice` | 12.2 x 2.5 x 11.9 | 2,152 | hallOfLevelWater | three of them; `levelSluiceGate` at `gate` | `gate`, `wheel`, `stand`, `raise`, `out` |
| `levelSluiceGate` (prop) | 2.5 x 0.4 x 6.2 | 1,436 | hallOfLevelWater | MOVES up 2.4 m | - |
| `longKilnA` | 6.6 x 21.2 x 8.7 | 3,355 | whitepan | nine chambers; B has the fourth open | `fire`, `mouth`, `smoke`, `chamber0` to `chamber8`, `nest` |
| `longKilnB` | 7.8 x 21.2 x 8.7 | 6,736 | whitepan | nine chambers; B has the fourth open | `fire`, `mouth`, `smoke`, `chamber0` to `chamber8`, `nest` |
| `pitBoards` | 2.0 x 0.6 x 3.0 | 612 | whitepan | four blank planks; lettering on `name3` is the changed thing `fourthBoard` | `name0` to `name3`, `look` |
| `clayOnDish` (prop) | 0.4 x 0.4 x 0.2 | 316 | whitepan | in the shrine; no box to bump into | - |
| `floatingBarrow` | 60.9 x 64.7 x 8.7 | 11,253 | barrowThatFloats | MOVES as a whole; `tombMouth` at `door`. Placed at another mooring it is `mooredLastLight`, `mooredEelward`, `mooredOpen` | `door`, `stand`, `wish`, `rudder`, `helm`, `anchor` |
| `barrowRooms` | 6.0 x 16.4 x 2.9 | 1,404 | barrowThatFloats | inside only, for a scene of its own | `door`, `stand`, `rao`, `look`, `wall`, `oar0` to `oar11` |
| `clayOarsman` | 0.7 x 0.8 x 1.6 | 1,068 | barrowThatFloats | twelve at `oar0-11`; a figure of clay | `hands` |
| `clayOarsmanResting` | 0.7 x 0.8 x 1.6 | 988 | barrowThatFloats | twelve at `oar0-11`; a figure of clay | `hands` |
| `barrowOar` (prop) | 3.4 x 0.06 x 0.5 | 68 | barrowThatFloats | ROWS round the hands, at the origin; no box to bump into | - |
| `barrowRudder` (prop) | 2.2 x 12.0 x 3.7 | 546 | barrowThatFloats | TURNS at `rudder`; no box to bump into | - |
| `barrowShorePost` | 0.8 x 14.0 x 2.3 | 689 | barrowThatFloats | rope taut; rope slack | `look`, `rope` |
| `barrowShorePostSlack` | 0.8 x 14.0 x 2.3 | 731 | barrowThatFloats | rope taut; rope slack | `look`, `rope` |
| `sunkWall` | 8.0 x 3.0 x 3.0 | 608 | unlitQuarter | tops at -0.14, to walk by feel; join `end0` to `end1` | `end0` to `end1` |
| `sunkWallCorner` | 3.6 x 4.5 x 3.6 | 499 | unlitQuarter | tops at -0.14, to walk by feel; join `end0` to `end1` | `end0` to `end1` |
| `sunkWallEnd` | 7.6 x 2.8 x 3.2 | 1,088 | unlitQuarter | tops at -0.14, to walk by feel; join `end0` to `end1` | `end0`, `last` |
| `sunkWallMoonGate` | 8.0 x 2.8 x 6.2 | 880 | unlitQuarter | tops at -0.14, to walk by feel; join `end0` to `end1` | `end0` to `end1`, `through` |
| `guideRopePost` | 0.2 x 0.3 x 4.4 | 310 | unlitQuarter | the guide rope and where the lamps stop | `rope`, `hand` |
| `lastLampHook` | 0.7 x 1.0 x 2.9 | 562 | unlitQuarter | the guide rope and where the lamps stop | `lamp`, `rope`, `stand` |
| `nightBed` | 2.5 x 1.3 x 0.5 | 1,160 | unlitQuarter | the garden | `flower`, `seat` |
| `nightSundial` | 0.8 x 0.8 x 1.8 | 1,294 | unlitQuarter | the garden | `stand`, `letters` |
| `nightSteps` | 2.2 x 3.2 x 2.4 | 344 | unlitQuarter | the garden | `top`, `foot` |
| `nightGardenFlower` (prop) | 0.7 x 0.7 x 1.2 | 924 | unlitQuarter | its one flower; no box to bump into | - |
| `reedStep` | 2.3 x 2.1 x 2.8 | 1,709 | reedWalkersLine | swap whole for broken when it gives | `top` |
| `reedStepMarked` | 2.5 x 2.3 x 2.8 | 1,771 | reedWalkersLine | swap whole for broken when it gives | `top` |
| `reedStepBroken` | 2.3 x 2.3 x 1.0 | 1,834 | reedWalkersLine | swap whole for broken when it gives; no box to bump into | `top` |
| `courierBag` (prop) | 0.4 x 0.2 x 0.9 | 212 | reedWalkersLine | on a nail; on the well's lid (changed thing); no box to bump into | - |
| `plaitedReeds` (prop) | 0.7 x 0.5 x 0.05 | 1,116 | reedWalkersLine | on a nail; on the well's lid (changed thing); no box to bump into | - |
| `haft` | 10.2 x 185.7 x 21.0 | 12,924 | haft | lies along Y; COL_MESH to walk on | `top0` to `top4`, `break`, `mark`, `ladder`, `nets`, `shrine` |
| `haftLadder` | 0.8 x 3.2 x 9.5 | 1,098 | haft | hooks at y 2.4 | `foot`, `top` |
| `haftShrine` | 2.3 x 1.2 x 2.5 | 799 | haft | against its side, at `shrine` | `look`, `light` |
| `ferryBellPost` | 1.3 x 0.7 x 3.4 | 205 | ropewater | `ferryBell` at `hook`, `saucepan` at `nail` | `hook`, `nail`, `stand` |
| `ferryBell` (prop) | 0.4 x 0.4 x 1.0 | 680 | ropewater | SWING; both are changed things; no box to bump into | - |
| `saucepan` (prop) | 0.3 x 0.2 x 0.6 | 276 | ropewater | SWING; both are changed things; no box to bump into | - |
| `fortyKnots` (prop) | 1.0 x 0.3 x 0.7 | 2,874 | ropewater | in the river shrine; no box to bump into | - |
| `loomTreeA` | 17.2 x 17.2 x 31.5 | 5,530 | loomTrees | webs and threads tie at the `tie` points | `tie0` to `tie7` |
| `loomTreeB` | 17.8 x 17.9 x 27.5 | 6,720 | loomTrees | webs and threads tie at the `tie` points | `tie0` to `tie9` |
| `webCurtain` | 14.1 x 0.8 x 8.0 | 2,363 | loomTrees | hangs from its upper corners; no box to bump into | `tie0` to `tie1` |
| `silkThread` | 0.9 x 10.0 x 1.2 | 1,190 | loomTrees | 10 m along Y, to walk; swap when it tears | `from`, `to` |
| `silkThreadTorn` | 0.8 x 0.8 x 6.2 | 120 | loomTrees | 10 m along Y, to walk; swap when it tears; no box to bump into | - |
| `silkBundle` (prop) | 0.3 x 0.3 x 1.0 | 338 | loomTrees | to gather; the measured pegs, slate for the date blank; no box to bump into | - |
| `webMeasure` | 3.3 x 0.6 x 0.8 | 560 | loomTrees | to gather; the measured pegs, slate for the date blank; no box to bump into | `date` |
| `loosetopDeck` | 9.6 x 9.6 x 3.7 | 984 | highLoosetop | round a trunk of the game's own trees | `front`, `back`, `side`, `tree` |
| `loosetopMeetingDeck` | 15.0 x 15.0 x 6.2 | 4,894 | highLoosetop | round a trunk of the game's own trees | `front`, `back`, `side`, `tree`, `seat0` to `seat7`, `west`, `hearth` |
| `loosetopHouse` | 6.4 x 6.4 x 4.6 | 1,850 | highLoosetop | room inside; stand on a deck | `door`, `stand`, `light` |
| `loosetopSchool` | 8.4 x 8.4 x 5.8 | 2,416 | highLoosetop | room inside; stand on a deck | `door`, `stand`, `light` |
| `loosetopHoneyStore` | 6.8 x 6.8 x 4.8 | 3,698 | highLoosetop | room inside; stand on a deck | `door`, `stand`, `light` |
| `loosetopBridge10` | 10.2 x 1.6 x 1.9 | 1,384 | highLoosetop | along X, one end at x 0; may sway | `end0` to `end1` |
| `loosetopBridge14` | 14.2 x 1.6 x 2.1 | 1,732 | highLoosetop | along X, one end at x 0; may sway | `end0` to `end1` |
| `loosetopBridge18` | 18.2 x 1.6 x 2.4 | 2,004 | highLoosetop | along X, one end at x 0; may sway | `end0` to `end1` |
| `basketLiftHead` | 3.0 x 5.8 x 4.9 | 1,333 | highLoosetop | `ropeWheel` and `ropeDrum` at its points | `wheel`, `ropeTop`, `basketTop`, `crew0` to `crew1`, `drum`, `stand` |
| `basketLiftBasket` | 1.7 x 1.8 x 3.1 | 1,602 | highLoosetop | MOVES; hangs from the ring at 2.9 | `hang`, `ride` |
| `basketBell` | 0.7 x 0.6 x 2.7 | 415 | highLoosetop | sign blank | `sign`, `ring` |
| `wildComb` (prop) | 2.0 x 0.4 x 1.1 | 604 | highLoosetop | hangs under a branch; no box to bump into | - |
