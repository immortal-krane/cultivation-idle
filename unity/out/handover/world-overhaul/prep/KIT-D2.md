# D2: every kit piece the finish checklist asks for, once

By the structures session, 25 December 2026. **The first twenty are built in Blender: 60 of their 61 models stand in `art/models/steam/kit`** (last part). They are not in Unity yet. The rest is on paper, and sizes and triangles in the tables are what I aimed at.

Read from `ledger/rows.json` (the 270 open rows whose `next=` names a kit piece, a model or a build, and the land rows that want one), the kit's list on main (1,489 models) and the expansion's (2,335, branch `steam-lore`, with MODELS.md and COVERS.md). 462 open rows had no `next=` when I read it, most of them the F-rows prep-6-8 is filling in; what they add comes in when they are done.

## In short

- **57 pieces in 133 models.** The first twenty were planned as 61 models (60 built), about 37,190 triangles near by in all; the rest 72 models, about 53,440.
- **32 rows need no new model:** the kit or the expansion has one (third table).
- **38 rows are mends of models that stand** (second list). Each means building an older set again, so they go with their land's rebuild.
- **44 rows are caves, insides or things the owner has to say yes to** and are left out.
- The expansion comes first where it has a piece. Its pieces are not on main, so whatever leans on them waits for the merge.

## The first twenty, most lands first

"Lands" are those the piece can go into when they are built again: the ones the rows name, and for a row that names none, those where such a thing grows or is used. The last ones serve few lands, but you named them (fire, snow, ditches).

| No. | Piece | Models: width x depth x height in metres, triangles near by | Lands | Rows | What there is already |
| --- | --- | --- | --- | --- | --- |
| 1 | Shop signs by trade, no writing | `signGourd` 0.7 x 0.9 x 0.9, 260; `signCloth` 0.7 x 0.9 x 0.9, 180; `signSword` 0.7 x 0.9 x 0.9, 170; `signCup` 0.7 x 0.9 x 0.9, 230; `signPot` 0.7 x 0.9 x 0.9, 220; `signCoin` 0.7 x 0.9 x 0.9, 240 | all 16 | L1440, L1448 | `signHooks` (expansion) is a ruin wall, not a sign. Hangs from a wall on an iron arm |
| 2 | Broken carts for the roadside | `cartBroken` 2.6 x 1.8 x 1.2, 700; `cartOverturned` 2.8 x 1.9 x 1.5, 750; `cartHalfSunk` 2.4 x 1.6 x 0.9, 520 | 7: Azure, Willowmere, Red Dust, Ember, Mirage, Battlefield, Wilds | L1301, L2147, L2641 | `oreCart` and the goods carts stand whole; `buriedCaravan` is one block of 27 m |
| 3 | Stumps | `stumpFresh` 0.9 x 0.9 x 0.5, 220; `stumpOld` 1.2 x 1.1 x 0.6, 320 | 7: Azure, Willowmere, Frostpeak, Venom, Cloudpiercer, Wilds, Fens | L1360 | `eldestStump` is a landmark. `chopBlock` is a yard piece |
| 4 | Fallen mossy trunks, one that bridges a stream | `trunkShort` 3.2 x 1 x 0.8, 420; `trunkLong` 6.5 x 1.3 x 1, 640; `trunkBridge` 14 x 2.2 x 1.5, 980 | 6: Azure, Marsh, Venom, Cloudpiercer, Wilds, Fens | L1359, L2814 | None in either kit |
| 5 | Twigs, leaves, bark on the wood floor | `litterTwigs` 1 x 1 x 0.1, 120; `litterLeaves` 1.1 x 1.1 x 0.06, 130; `litterBark` 0.8 x 0.8 x 0.08, 90 | 6: Azure, Willowmere, Marsh, Venom, Cloudpiercer, Wilds | L1328, L4697 | None. Sown by FoothillsWilds.cs, whose list has 31 kinds and may hold 64 (see The code, 4) |
| 6 | Mushroom clusters, floor and log | `mushroomsFloor` 0.6 x 0.6 x 0.25, 260; `mushroomsLog` 0.7 x 0.4 x 0.5, 240 | 6: Azure, Marsh, Venom, Cloudpiercer, Wilds, Fens | L1356 | The gathered lingzhi are for picking. The caps get a name of their own, so that code can light them after dark (L2383). Sown the same way |
| 7 | Rubble, wall stumps, broken paving, gate posts | `rubbleHeap` 2.6 x 2.2 x 0.9, 420; `wallStumpA` 4 x 0.9 x 1.5, 380; `wallStumpB` 3 x 0.9 x 0.9, 300; `pavingBroken` 4 x 4 x 0.25, 360; `gatePostStump` 1.1 x 1.1 x 2, 180 | 6: Marsh, Kunlun, Mirage, Soul Valley, Battlefield, Cloudpiercer | L2033, L2035, L2059, L1707, L2282, L2114 | `cutBlocks` are neat quarry blocks; `towerStump` (expansion) is one tower; `sunkWall` stands in water |
| 8 | Broken pillars | `pillarBroken` 1.6 x 1.6 x 3.4, 420; `pillarDrums` 9 x 2.4 x 1.9, 760; `pillarBaseGiant` 5 x 5 x 1.7, 520 | 5: Kunlun, Mirage, Soul Valley, Battlefield, Fens | L2046, L2037, L2082 | `sandColumns`, `fenColumns` and `colonnade` are whole groups in their own stone |
| 9 | Damp and sun-bleached town houses | `wtDampHouse` 8.4 x 9 x 6, 2400; `wtDampCottage` 9.4 x 5.8 x 5, 2200; `wtDampShop` 6 x 11 x 5, 2600; `wtBleachedHouse` 10 x 6 x 5, 2300; `wtBleachedCottage` 7 x 5 x 5, 1900 | 4: Azure, Marsh, Red Dust, Mirage | L1446, L1442, L5604, L5605, L1430 | The plaster is tinted by its colour's name, so no new picture is needed: a pale or grey tint, a stain of ragged edge from the ground up, worn patches. Not for Willowmere while question 18 is open |
| 10 | Fallen statues, by code, worn faceless | `statueFallen` 4.6 x 1.8 x 1.4, 900; `statueHalfSunk` 2.2 x 2 x 2.4, 760; `statueFeet` 2.4 x 2 x 1.6, 420 | 4: Kunlun, Mirage, Soul Valley, Battlefield | L2053, L2037 | `stoneOfficial01` to `stoneOfficial12` (expansion) stand whole; `frozenSage` is a place. Stone figures, not people |
| 11 | Open smithy front | `smithyFront` 6 x 4.4 x 3.6, 2400 | 4: Azure, Red Dust, Ember, Frostpeak | L1507, L1872, L1978 | `artifactForge` is the sect's, 20 m; `anvil`, `boxBellows`, `crucible` (expansion) are single things and stand on it once merged |
| 12 | Rack of rusted blades | `bladeRackRusted` 2.2 x 0.6 x 1.6, 480; `bladesInGround` 2.4 x 1.6 x 1, 300 | 3: Kunlun, Soul Valley, Battlefield | L2050, L2299 | `woodenArmsRack` (expansion) is wood; `swordGrave` a landmark |
| 13 | Old hulls, two halves of a wreck | `wreckBow` 6 x 4 x 3.4, 1100; `wreckStern` 6.5 x 4.2 x 3.8, 1200; `wreckRibs` 7 x 3.6 x 1.8, 700 | 3: Marsh, Coast, Isles | L1708, L2250, L2469, L2249 | `sunkenFerry` is one flat ferry, `marshPuntRotten` a punt, `pearlWreck` and `pirateHulk` landmarks |
| 14 | Driftwood, shells, tide line | `driftwoodA` 2.6 x 1 x 0.5, 260; `driftwoodB` 1.5 x 0.8 x 0.4, 180; `tideLine` 5 x 1.2 x 0.12, 420 | 3: Coast, Isles, Wilds | L1386, L2198, L2225 | None |
| 15 | Weed rocks, weed on lines, rock pools | `weedRock` 1.6 x 1.4 x 0.7, 380; `weedLine` 3.4 x 0.6 x 1.6, 420; `tidePool` 3.6 x 3 x 0.5, 620 | 3: Coast, Isles, Wilds | L2224, L2225 | `lowWaterRock` (expansion) is one rock to stand on; `netRack` hangs nets |
| 16 | Roots round the big trees | `rootRingA` 3.4 x 3.4 x 0.7, 620; `rootRingB` 5.2 x 5 x 1, 820 | 3: Azure, Venom, Wilds | L1361 | The trees' own roots are part of the landmarks only |
| 17 | Hanging vines for cliff edges and ruins | `vineHangA` 2.4 x 0.5 x 3, 460; `vineHangB` 1.2 x 0.4 x 5, 380 | 3: Venom, Wilds, Kunlun | L1353 | The vines of wildwood.py are grown into its trees; the gathered vine is for picking |
| 18 | Snow drifts and snow blocks | `snowDriftA` 5 x 1.8 x 0.9, 160; `snowDriftB` 3 x 1.2 x 0.6, 120; `snowDriftCorner` 2.6 x 2.6 x 1.1, 180; `snowBlocks` 3.4 x 2.6 x 1.1, 300 | 2: Frostpeak, Cloudpiercer | L1949.2, L1962, L1975 | The expansion has drifts at its own places only |
| 19 | Fire for forge and furnace mouths | `mouthFire` 1.05 x 0.4 x 1.1, 520; `mouthFireLow` 1.2 x 0.45 x 0.8, 480 | 2: Azure, Ember | L1224, L3224, L3225, L3244, L1416, L5554, L5555 | `kilnFire` (expansion) is a ring on the ground. Stands before the flat orange board and hides it, so no sect model and no shared sheet changes |
| 20 | Field ditch and sluice gate | `ditchLength` 6 x 2.6 x 0.7, 260; `ditchBend` 3.4 x 3.4 x 0.7, 280; `ditchEnd` 2.6 x 2.6 x 0.7, 220; `fieldSluice` 2.6 x 0.8 x 1.9, 420 | 1: Willowmere | L1614, L1615 | `lockGateBeam`, `slatGate`, `eelLockOpen`, `levelSluiceGate` (expansion) are for locks and level halls; none has a stone frame a ditch wide. The ditch lies in a trench of the ground, 0.7 m deep |

## After those

| No. | Piece | Models: width x depth x height in metres, triangles near by | Lands | Rows | What there is already |
| --- | --- | --- | --- | --- | --- |
| 21 | Chime under the eaves | `eaveChime` 0.2 x 0.2 x 0.6, 160 | all 16 | L4419.2 | None. The owner has to hear it (question 4); so not among the first |
| 22 | **Built.** Trees snapped or blown down, burnt trunks | `treeSnapped` 7 x 2.4 x 2.6, 700; `treeBlownDown` 11 x 4 x 2.6, 1100; `trunkBurnt` 1.2 x 1.2 x 5, 320 | 4: Ember, Frostpeak, Battlefield, Cloudpiercer | L1975, L2655, L2647, L1860 | L2647 says burnt trees exist: the third only if they are too few |
| 23 | **Built.** Small stone altar with cord | `cordAltar` 1.2 x 1 x 1.1, 420 | 2: Wilds, Venom | L2820 | `driftShrine` (expansion) is of driftwood; `roadShrine` is roofed |
| 24 | Rope between posts on high ways | `ropePost` 0.4 x 0.4 x 1.3, 160 | 2: Frostpeak, Cloudpiercer | L1974 | `guideRopePost` and `ropeLength` (expansion): try them first; the post falls away if they fit |
| 25 | **Built.** Salt pans and boiling shed | `saltPan` 6 x 4 x 0.4, 260; `saltShed` 6 x 5 x 4, 1500 | 2: Coast, Mirage | L2218, L2127 | `saltHeaps`, `brineTubPan` (expansion) go with it |
| 26 | Cloths across a street for shade | `streetShade` 7 x 9 x 4.4, 420 | 2: Mirage, Red Dust | L2129 | `awningRow` stands before a wall and does not span a street |
| 27 | **Built.** Barnacle crust | `barnaclesA` 1.2 x 0.3 x 0.8, 420; `barnaclesB` 0.6 x 0.2 x 0.5, 220 | 2: Coast, Isles | L2223 | None. Clusters, to set on stacks, piers and bones |
| 28 | **Built.** Paper strips and burnt paper | `paperScraps` 1.6 x 1.2 x 0.1, 200; `paperOnStick` 0.3 x 0.3 x 1.2, 160 | 2: Soul Valley, Fens | L2303 | `paperStrip` (expansion) is one strip on a wall |
| 29 | **Built.** Torn red cloth and fallen lanterns | `clothTornRed` 1.6 x 0.4 x 1.4, 220; `lanternFallen` 0.7 x 0.6 x 0.4, 200 | 2: Fens, Soul Valley | L2561, L2282 | None |
| 30 | Boardwalk with missing planks, sunk rope, broken trap | `boardwalkGap` 6 x 2.4 x 1.2, 900; `trapBroken` 1.4 x 1 x 0.7, 360; `ropeIntoWater` 2 x 0.5 x 0.8, 200; `postBitten` 0.5 x 0.5 x 1.6, 220 | 2: Marsh, Willowmere | L1700, L1737, L1651 | `marshPlank`, `reedStepBroken`, `barrowOar`, `ferryBell`, `fishPens` cover the rest |
| 31 | **Built.** Burnt tent, ash ring, stakes, open tent | `tentBurnt` 5 x 5 x 2.2, 480; `ashRing` 2 x 2 x 0.2, 180; `stakesRow` 5 x 1.4 x 1.3, 420; `tentSick` 7 x 5 x 3, 700 | 1: Battlefield | L2638, L2641, L2639 | `campTentRed`, `campTentPlain`, `spearFence` stay as they are |
| 32 | **`campTentBlue` built.** The banner sides are not. Two sides told apart by cloth | `campTentBlue` 6 x 6 x 3.4, 332; `bannerSideA` 0.2 x 0.9 x 3, 134; `bannerSideB` 0.2 x 0.9 x 3, 134 | 1: Battlefield | L2651 | Same shapes in a second colour |
| 33 | Torn pavilion with two seats and a board | `pavilionTorn` 5 x 5 x 3.6, 900 | 1: Battlefield | L2667 | `cellarChess` (expansion) has the board; its story is for the owner to read |
| 34 | Six trade posts by the gates of Red Dust | `tradePostSalt` 0.4 x 1 x 3.4, 260; `tradePostCinnabar` 0.4 x 1 x 3.4, 260; `tradePostBrick` 0.4 x 1 x 3.4, 260; `tradePostCloth` 0.4 x 1 x 3.4, 260; `tradePostOre` 0.4 x 1 x 3.4, 260; `tradePostGrain` 0.4 x 1 x 3.4, 260 | 1: Red Dust | L1780 | Made from the shop signs' shapes; the goods and carts exist |
| 35 | Money changer's front | `moneyFront` 4 x 2 x 3, 900 | 1: Red Dust | L1788 | `strongCage`, `counterGrille`, `nailBoard` (expansion) do nearly all: only the front is new, and `redDust:pawnshop` may share it |
| 36 | Coal bay with shovel and barrow | `coalBay` 4 x 3 x 1.4, 700 | 1: Ember | L1871 | `pillAshBarrow` (expansion) is a barrow alone |
| 37 | Slag channel with a glowing crust and its basin | `slagChannel` 8 x 1.6 x 0.7, 620; `slagBasin` 3 x 3 x 0.9, 380 | 1: Ember | L1873 | None |
| 38 | Cages on a pole, wicker and iron, empty | `cageWicker` 1.2 x 1.2 x 3.4, 520; `cageIron` 1.2 x 1.2 x 3.6, 560 | 1: Marsh | L1704 | None |
| 39 | Traces of an old sitter | `seatHollow` 1.2 x 1 x 0.1, 160; `wallMarks` 1.2 x 0.05 x 0.9, 200 | 1: Azure | L1546 | The second bowl is `supperBowl` or `stoneCupLarge` (expansion) |
| 40 | **Built.** Ice arch over the river, walkable | `iceArch` 14 x 5 x 6, 1300 | 1: Frostpeak | L1966 | `iceFall` (expansion) is a climb |
| 41 | **Built.** Jade cutter's yard blocks | `jadeBlocks` 3.6 x 2.6 x 1.4, 420 | 1: Frostpeak | L1978 | The forge itself is the open smithy front |
| 42 | Old mats in a ring, one standing stone, stone foot of the bell terrace | `matRing` 6 x 6 x 0.1, 420; `hourStone` 1.2 x 0.8 x 2.6, 200; `terraceFoot` 8 x 2 x 3, 380 | 1: Frostpeak | L1992, L1994, L1953 | `strawMat` (expansion) would do for the ring, eight times; then it falls away |
| 43 | **Built.** Cut rock: a split boulder, long clean cuts, name niches, worn stones | `boulderSplit` 5 x 4 x 3, 480; `cragCut` 10 x 6 x 7, 900; `nameNiches` 6 x 0.8 x 3, 620; `nameStone` 1.2 x 0.5 x 1.6, 240 | 1: Kunlun | L2056, L2055, L2057, L2077 | `swordCliff` stays as it is |
| 44 | **Built.** Plank walk along the cliff to a ledge | `cliffWalk` 12 x 2 x 2.6, 1200; `cliffLedge` 6 x 4 x 2, 520 | 1: Kunlun | L2071, L2067 | `haft`, `needleLedge` (expansion): look at them first, they may do |
| 45 | **Built.** Second lesser hall | `lesserHallB` 16 x 12 x 11, 5000 | 1: Kunlun | L2045 | `lesserHall` with another front and a fallen corner |
| 46 | **Built.** Domed water store | `waterDome` 5 x 5 x 4, 900 | 1: Mirage | L2132 | None |
| 47 | **Built.** Mud watchtower | `mudTower` 5 x 5 x 9, 1100 | 1: Mirage | L2135 | `watchTower` is of wood |
| 48 | **Built.** Bridle and bell in the sand | `bridleInSand` 0.7 x 0.5 x 0.1, 260 | 1: Mirage | L2149 | `cartWheelRoll` and `walnutBell` (expansion) are the other two finds |
| 49 | **Built.** Bone carver's bench, sail frame, salvage raft, whalebone hut | `boneBench` 2.4 x 1 x 1.2, 620; `sailFrame` 7 x 3 x 4.6, 700; `salvageRaft` 7 x 5 x 3.6, 1400; `boneHut` 6 x 5 x 3, 1200 | 1: Coast | L2212, L2216, L2213, L2221 | None. Four pieces, one work with the ribs of L2206 |
| 50 | **Built.** Judge's court where the magistrate rises | `judgeSeat` 5 x 3 x 3, 900; `kneelStone` 0.8 x 0.6 x 0.3, 60 | 1: Soul Valley | L2335 | Gate and drums exist (`soulGate`, `drumStand`) |
| 51 | **Built.** Two orchids of odd shape | `orchidMask` 0.4 x 0.3 x 0.5, 260; `orchidSpider` 0.4 x 0.3 x 0.5, 260 | 1: Venom | L2384 | Gathered orchids look like garden ones |
| 52 | Small sea fort | `seaFort` 26 x 20 x 11, 7000 | 1: Isles | L2471 | Walls and towers of coast.py in the isles' stone; dear, one place. **Built in the sixth set, 8,380 triangles** |
| 53 | **Built.** Candle racks | `candleRack` 2.2 x 0.8 x 1.7, 700 | 1: Fens | L2557 | `vatRow` (expansion) for the vats |
| 54 | **Built.** Pale slabs that rise, and their island | `riseSlab` 1.6 x 1.4 x 0.3, 80; `lightIsland` 12 x 10 x 2.4, 700 | 1: Fens | L2577 | None. Owner's question 11 is about this island: draw it after the yes |
| 55 | **Built.** Temple on posts against a cliff | `cliffTemple` 16 x 9 x 14, 6500 | 1: Cloudpiercer | L2734 | `cliffHermitage` is small; dear, one place |
| 56 | **Built.** Two more wall pieces | `stockadeMended` 6 x 1.4 x 5, 700; `stockadeLeaning` 6 x 2 x 4.6, 700 | 1: Wilds | L2802.1 | `stockadeWall` in another state |
| 57 | Old bones sitting at a board | `bonesSitting` 0.9 x 0.8 x 1.1, 700 | 1: Cloudpiercer | L3369, L4327 | `cellarChess` (expansion) is the board. Ask the owner first if skeletons count as people |
| 58 | Broken pieces for a paper workshop | none | 1: Fens | L2556 | `paperRopes`, `pulpVat`, `longVat` (expansion) in a house we have: nothing new |

## Mends of models that exist

| Rows | What | Where | Lands |
| --- | --- | --- | --- |
| L1431 | Ridge ornaments on halls and rich houses | kits.py `_roof` | all 16 |
| L1433 | Painted band under eaves | atlas, landmarks.py | all 16 |
| L1438 | Arch stones down to the ground | kits.py `gate_base` | Azure |
| L1441, L5595, L5617 | campPavilion: the awning out of the wall; line of light on the red tent | fallen.py | Battlefield |
| L1491 | Two roof colours a ward | styles as in watertown.py, new copies | Azure |
| L1964, L1969, L1976 | Frostpeak houses: icicles, frosted panes, wood under the eaves, porches, shutters. **Done in the sixth set as four pieces that stand with the houses (`frostDress…`); the houses are unchanged** | landhomes, set homesFrost | Frostpeak |
| L2007 | Whitefang: ice and rougher rock outside only | frost.py `iceDen` | Frostpeak |
| L2048 | Broken steps with a line up | highland.py `fallenGate` | Kunlun |
| L2130 | Pillared walk in the yard | dunes.py `caravanserai` | Mirage |
| L2228 | Stain, cracks, moss on the ribs | coast.py | Coast |
| L2210 | Two or three houses leaning on the bones | coast.py, after the expansion's street of ribs is seen | Coast |
| L2320 | Words cut over words | soul.py, the stone's paint | Soul Valley |
| L2368, L2376 | Hollow tree: crown and dark door; moss on trunks and roots | wildwood.py, trees.py | Venom, Wilds |
| L2813 | Moss on boulders | stone colours | Wilds |
| L2383 | Glowing caps | a name for the caps in wildwood.py; the light is code | Venom |
| L2653 | The General's knee or crown twice as high | fallen.py `generalsMound` | Battlefield |
| L2114 | Wall tops and roof ridges between court, gate and dial | rubble pieces, and a ridge in dunes.py | Mirage |
| L2389 | Perhaps new shapes for herbs that look alike | gathering.py, after a picture | Venom |
| L2979, L3069, L1307, L3071 | Floors by land in caves, walls by land in rooms, more arrangements | cave_parts.py, insides.py; my own files | Azure, Willowmere, Red Dust, Frostpeak, Kunlun, Mirage |
| L5436 | Lake pagoda: wall under each roof | landmarks of willow.py | Willowmere, Isles |
| L5440, L5612, L5613, L5614 | Rooms upstairs and tide tower furnished; slit by the door post; log door notches | insides, kits.py | Azure, Coast, Frostpeak |
| L5572, L5573 | Ore heaps and carts in the mine's own colours | country.py, copies by colour | Red Dust, Ember |
| L4444, L0036 | The house at 109 E 69 S | after the doors run | Azure |
| L3308 | Twelve lasting changes: three small models | done by the expansion: `bridgeCramp`, `roofMended` and others in `spotthings` | Azure |
| L4450 | Sizes beside a person | pictures first | all 16 |

## Rows a piece we have will do for

| Rows | Use |
| --- | --- |
| L1226, L3227 | `waterTrough` |
| L1244 | `gardenPuppet` (expansion), trough, the new fires |
| L1300, L1971, L1826, L2454 | `campFire`, tents, palisade, wells |
| L1445 | `anvil` (expansion), `dyeVatBlue`, `netRack`, `goodsJars` |
| L1412 | lamps of the caverns, `lastLampHook` (expansion) |
| L1642 | `secretHollow` and the `find_` hollows |
| L1869 | `basketLiftHead` and `basketLiftBasket` (expansion) |
| L1973, L1990.2, L2005, L3503 | `secretCairn`, `find_frostCairn` |
| L2128, L2166, L2906 | `wayMark`, `markBand`, cairns |
| L1813.1 | `openBook`, `burntRegister` (expansion) |
| L2419 | `serpentSkinSmall` (expansion) |
| L2744.1, L2744.2 | `stoneBench`, `roadShelter` |
| L2812 | `hollowTree`, the new trunks |
| L2472 | `cloudPagoda` or `peakPagoda` with `placeStair_cliff` |
| L2640, L2661, L2636 | shields, spears and props that stand there |
| L2211 | `driftShrine` (expansion) |
| L1874 | `slagHeapWall` (expansion), `oreHeap`; a picture first |
| L3144 | goods, tools and racks of both kits |
| L4199.3 | `nameBoards` (expansion) in a hall we have |
| L2926 | fields and stones laid out by the plan |

## Left out

- **Waits for the owner, or is a cave, a cellar or an inside:** L1424, L1299, L3882, L2402, L2941, L2945, L2947, L2977, L2990, L2998, L3003, L3004, L3006, L3056, L3367, L3368, L3385, L3785, L3786, L3787, L2760, L3794, L1551, L1638, L1813.2, L1813.3, L1906, L1908, L1996.2, L2069, L2240, L2324, L2408, L2421, L2497, L2499, L2754, L2837, L2659.1, L2406, L2935, L4061, L4338, L3372. Not all of these wait for a yes: the insides (such as L1638, L1813.2, L2406, L2421, L2497, L3056) want a list of their own once the first three caves are liked (question 5). Also left out: the home (question 2), rooms in Whitefang and the noon tomb (6), more house styles for Willowmere (18).
- **Only the expansion's own places:** F112.2, F153.3, L1621, L1792, L1801, L2122, L2238.2, L2298, L2485.3, L2659.2, L3162, L3277, L3300, L3303, L3374, L3788, L3789.
- **A land's plan, a pack, a picture or paper, no new model:** L0017, L0916, L1063, L1151.4, L1340, L1362, L1415, L1493, L1530, L1796, L1797, L1951, L2112, L2123, L2126, L2141, L2206, L2220, L2284, L2302, L2478, L2540, L2544, L2587, L2627, L2742, L2744.4, L2898, L2972, L3161, L3380, L3442, L3739, L3744, L3812, L3842, L3858, L3866, L3881, L3884, L3889, L3903, L3908, L4186, L4506, L4636, L5392, L5442, L5598, L5601.

## How they are built

1. **One new set, `wayside`,** with its own sheet. The shared sheet is full: one new colour there would lay it out afresh, and every land would have to be built again. So the forge fire stands in front of the old board and no old model changes.
2. A land that uses one piece loads that sheet (one more texture of the size the other sets have). Damp and bleached houses are a second set, `weathered`, as houses are heavier and only four lands need them.
3. Names are checked against both kits: none is taken. The expansion adds its sets to the same place in `build.py`, so mine are two lines and come last.
4. Litter, stumps and mushrooms are sown by the hundred. They are kept under 350 triangles. `FoothillsWilds.cs` has room for them (The code, 4).
5. Order: C2b checked, then the character models, then `wayside` and `weathered` in Blender on lands-13-16's turn, then a sheet of pictures, then each land with its own rebuild.

## The code of the first twenty

In [kit-d2/](kit-d2/), and the first three rows now also in `art/blender/steamkit/`:

| File | What |
| --- | --- |
| `wayside.py` | 55 pieces: numbers 1 to 8 and 10 to 20, without `weedRock` |
| `weathered.py` | the five houses, number 9 |
| `build-sets.patch` | what `build.py` needs: the two set names, one line that lets a set hold whole houses, two that tint the plaster. It is in `build.py` now |
| `try.sh`, `check.py` | builds all 60 with stand-ins for Blender, checks them, and with `look` draws them |

1. **Checked on paper:** all 60 build at every distance, none has a point out of place, a box outside itself or a far model heavier than its near one, and none is more than a quarter over its aim (a house: over the standing house it is made from). `wayside` is 20,404 triangles near by in all, `weathered` 22,393. **Built and looked at in Blender** (next part). **Not checked:** the look in the game.
2. **The houses are heavier than I first wrote** (2,070 to 8,780 triangles, not 1,900 to 2,600). I had guessed too low: each weighs about what the standing house it is made from weighs, or less, and stands on the same plot.
3. **For the lands:** signs hang from zero at the wall. The ditch lies in a trench 0.7 m deep and 2 m wide at the top, which the land must dig. The fires stand at the face of the old board, at its foot. `rootRingA` goes round a trunk of about 0.45 m radius, `rootRingB` 0.9 m. `trunkBridge` lies level with both banks and is walked on, 0.68 m wide. Paving, pools, roots, snowdrifts and litter stop nobody.
4. **The limit of 32 sown plants is only an old remark.** It stands in `Assets/Editor/FoothillsWilds.cs`, line 23 ("At most 32"). What the game holds is 64: `Assets/Scripts/Game/Wilds.cs`, lines 143 and 144, and `Assets/Shaders/WildFar.shader`, line 26. So the remark becomes 64 and each new kind is one line in the list below it. The running code and the shader stay.
   - **Memory:** none for these. 31 kinds and the 7 new ones (three litter, two stumps, two mushrooms) make 38, and the two sheets of far pictures already have room for 40. The 41st kind would double both sheets, worked out at about 21 MB more each, 43 MB in all, in every land built after that.
   - **Time:** a kind costs something only near the player, one more drawing call for each of its materials. I have not measured it. Building a land bakes 24 more pictures for each kind.
   - The list wants a kind's true height. The litter is 3 to 5 cm high.

## Built and looked at, 25 December

All 60 in one picture: [kit-d2/built.jpg](kit-d2/built.jpg). I looked at each from two sides, at its far versions, and beside a standing house or barrels and a person's height. Colours in these pictures follow Unity's tint rule, but the light is Blender's.

- **Nothing old changed.** Of all files under `art/models/steam` and `art/blender`, only `build.py` (5 new lines) and `kit.json` differ, and all 1,489 old entries of `kit.json` are the same and in the same order. 60 new entries stand at the end. The 60 models are 3.8 MB.
- **The next set build puts `kit.json` in the builder's own order again.** That moves old entries about without changing them. I put the old order back by hand.
- **Good:** the six signs, stumps, twigs and leaves, both mushrooms, rubble, wall stumps, paving, gate post, all pillars, fallen and half-sunk statue, driftwood, tide pool, vines, snow, both fires, ditches, sluice, smithy, the three carts, short trunk and trunk bridge, bow and stern of the wreck, root rings, and the five houses.
- **Good enough, plain when seen close:** `statueFeet` (the toes are two lumps), `trunkLong` (few torn-up roots), `wreckRibs` (thin, reads best in a group with bow or stern), `litterBark`, `tideLine` (small), `bladesInGround`, `bladeRackRusted` (its timber is a little blue).
- **Left out:** `weedRock`. After two mends the weed still looked like a cap with straps on it. L2224 and L2225 have `weedLine` and `tidePool`.

### The second twenty (rows 26, 30, 34 to 39, and `trunkBurnt` of row 22), 25 December

In the kit as the set `byways` with its own sheet. All in one picture: [kit-d2/second/built.jpg](kit-d2/second/built.jpg). The code is `art/blender/steamkit/byways.py`, the paper check `kit-d2/second/try.sh`.

- **Nothing old changed:** 1,552 old entries of `kit.json` are the same and in the same order, 20 new ones stand after them. No old model or sheet differs.
- **Heavier than the list's first guess:** `trapBroken` 669 triangles, `cageWicker` 811, `moneyFront` 1,302, `streetShade` 1,328. All 20 together: 10,331.
- **Plain when seen close:** `wallMarks` (strokes only), `postBitten` (the head is a simple round end).
- **Not seen in Unity or in the game.** The boxes a player bumps into are checked on paper only.

| Piece | What the land does |
| --- | --- |
| `boardwalkGap` | stands for one 4 m length of a marsh walk without a rail, boards at the walk's height. The sound way is at its -X side, 0.9 m wide; at the +X side one falls through, so only where the water is shallow or a way out is near |
| `ropeIntoWater` | on a bank's edge, the rope runs to -Y and 1.1 m down; the edge lies 0.45 m before its middle |
| `postBitten`, `trapBroken` | by the same bank |
| `cageWicker`, `cageIron` | the cage hangs 1.4 m over the ground on the -Y side |
| `wallMarks`, `seatHollow` | on the cave's wall by the mat, zero is the wall's face; the slab beside the mat |
| `tradePost*` | one at each gate, the banner to the street (-Y) |
| `moneyFront` | its back to a wall, the counter to the street |
| `streetShade` | over a street at most 6 m wide that runs along Y; several in a row 8.6 m apart |
| `slagChannel`, `slagBasin` | glow runs from -X to +X; the basin's middle 5.6 m beyond the channel's, dug in 0.45 m so that its lip meets the glow; steam over it from Unity |
| `coalBay` | open to -Y, by a smelter |
| `trunkBurnt` | alone or in a loose stand, turned and scaled |

### The third twenty: what Azure and Willowmere wait for, then rows 22, 23, 25, 27, 28, 29, 31, 25 December

18 pieces and 2 rooms, in the kit as the set `hollows` with its own sheet. The pieces have 11,397 triangles in all, the cave 3,155 and the cellar 9,322 since its walls are cut stones. All 1,572 older entries in the kit are the same as before. Pictures: [kit-d2/third/built.jpg](kit-d2/third/built.jpg) and [kit-d2/third/rooms.jpg](kit-d2/third/rooms.jpg). The code is `art/blender/steamkit/hollows.py`, the paper check `kit-d2/third/try.sh`.

- **Not seen in Unity or in the game.** The ways in and out of the two rooms are walked on paper only.
- **Two old models mended in the same go, their own commit:** `poolOfLights` (72 boxes for its kerb, same look) and `lakePagoda` with its open twin (a skirt of wall under each upper storey, 192 triangles more).
- **Two roof colours a ward (L1491) need no model:** [kit-d2/roofs/ward-roofs.patch](kit-d2/roofs/ward-roofs.patch) (Unity code, compiled outside Unity, not put on). Four pairs out of the five clay tiles the houses wear already; no ward has the pair of the one beside it. Green and reed roofs stay. Each tile's report says how many closed houses changed.
- **To read by the owner,** one plain line for each room's find: for the river stones (L1551), "River stones, laid in a row from small to great. One is missing, and its place is clean."; for the miller's mark (L1638), "The miller's mark, on the wall and on the sacks. Four sacks are left, and all of them are dry."

| Piece | What the land does |
| --- | --- |
| `fallMouth`, room `cavernFall` | at `twinFallsEast` (720, 672), the lower of the two by the ground data (its water at about 47 m, the west one's at about 50 m). On paper: in the rock on the pool's west side, round (707, 664), front to the east; it climbs there from 46 to 56 m within about 6 m, and the east side is too flat. Keep clear of the expansion's marks at (726, 681), (735, 682) and (750, 689). It stands in the rock beside or behind the fall's pool, its sill above the water, so that the water hides it from the front. A line in `Behind` (`FoothillsPlaces.cs`): `{ "fallMouth", ("cavernFall", (-2.4, 0.6)) }`. The trigger `Cavern` lays there is 3.4 m wide; the way in is 1.7 m |
| `millTrap`, room `cavernMillCellar` | on the canal mill's floor at x 1.55, y -1.2, z 0.75 of the mill: the street's half, away from the canal, clear of the stair's foot. One steps in from the street side. The mouth there is the trapdoor, so it wants its own small trigger (1 x 1 m) and a way out 1.1 m before it. It is not a building of the layout, so `KitTile` does not see it: the open mill has to set it down |
| `willowHollow` | at Grandmother Willow's foot, its back in her trunk: the trunk's middle is 2.15 m behind its zero. Not across the kerb of `willowBough` |
| `treeSnapped`, `treeBlownDown` | the crown lies to +X; turn them all roughly one way, as one wind did it. Not steeper than a gentle slope |
| `cordAltar` | by a path, front to it |
| `saltPan`, `saltShed` | two or three pans side by side and one shed near the shore; steam over the pan from Unity |
| `barnaclesA`, `barnaclesB` | on stacks, piers and bones below the tide line, zero is the face, turned at will |
| `paperScraps`, `paperOnStick` | by graves and altars |
| `clothTornRed`, `lanternFallen` | among ruins; the cloth blows to +X |
| `ashRing`, `tentBurnt`, `stakesRow`, `tentSick` | the camps. The stakes point to -Y, the long tent is open to -Y |

**Already built, only to be placed:**
- **The sect forge's coals (L3224):** `mouthFire` in `artifactForge` at x 2.7, y 1.24, z 0.9 of the forge, front to -Y. It covers the flat board.
- **The hermit's traces (L1546):** in `cavernHermit`: `seatHollow` at (1.9, 21.4, 1.6) beside the mat; `wallMarks` on the wall at (4.2, 18.4, 3.1), looking to the room's middle; a second bowl (`supperBowl` or `stoneCupLarge`) at (1.9, 20.6, 1.6). The wall is rough there, so look in Unity whether the marks lie on it.

### The fourth set: what the land plans name as missing, 25 December

24 pieces, 21,791 triangles near by, in the kit as the set `yonder` with its own sheet. Picture: [kit-d2/fourth/built.jpg](kit-d2/fourth/built.jpg). The code is `art/blender/steamkit/yonder.py`, the paper check `kit-d2/fourth/try.sh`. With it the mill cellar (`cavernMillCellar`, set `hollows`) got the noon tomb's cut stones; its picture in `kit-d2/third/rooms.jpg` is the new one.

- **Not seen in Unity or in the game.** No land has any of these yet.
- None of the pieces the sixteen plans ask for is in the expansion's kit by name.

| Piece | How it stands | The plan's patch |
| --- | --- | --- |
| `walkBay` | zero is the deck; the walk runs in front, its middle 2.9 m from the bay's | names it |
| `ruinStairSunk` | zero is half a metre over the water; it goes down to the front | names it |
| `stockPen` | gate in the middle of the front, swung outward: 1.5 m clear before it | names it |
| `ashDrift`, `lavaCrack`, `slagHeap`, `oreHeapRust` | on level ground; the crack lies 1 cm over it, so not on a slope | names them |
| `oreHeapRed`, `oreCartRed`, `brickStack` | on level ground | names them |
| `lotsBoard` | front to the buyers | **needs its line** (Red Dust 2370, -1079, in place of the `noticeBoard`; Azure's auction) |
| `loadingRamp` | its back, +Y, against a store's wall; carts come up from -X | **needs its line** (Red Dust) |
| `terraceFoot` | 8 m, end to end along X; the earth behind it, its foot 1.2 m deep | **needs its line** (Frostpeak, the bell's knoll) |
| `iceArch` | along X, 14 m from bank to bank, zero is both banks' ground, the way over it 3.5 m wide and 2.3 m high in the middle; steepest 32 degrees, at its ends | **needs its line** (Frostpeak) |
| `jadeBlocks` | Coldforge's yard | **needs its line** (Frostpeak) |
| `waterDome`, `mudTower` | buildings, with far versions; doors to the front, shut | **need their lines** (Mirage) |
| `ridgeSandA`, `ridgeSandB` | in line with the wall tops, turned a little against each other | **need their lines** (Mirage) |
| `boneHut` | on the open black sand, its open front away from the sea; one can go in | **needs its line** (Coast) |
| `lightIsland`, `riseSlab` | zero is the water's face | **need their lines** and the code that shows them on some nights (Fens) |
| `stockadeMended`, `stockadeLeaning` | as long as `stockadeWall` and closed the same way: put in place of two or three of the 36. The leaning one wants 2.6 m of free ground outside | **need their lines** (Wilds) |

**From the third set, still without a line in any patch:** `treeSnapped` and `treeBlownDown` (Frostpeak, Cloudpiercer), `saltPan` and `saltShed` (Mirage), `barnaclesA` and `barnaclesB` (Coast, Isles), `fallMouth` (Azure), `willowHollow` and `millTrap` (Willowmere).

**Left out: changes to models that stand.** The plans put these first in their lands: icicles, porches and shutters on Frostpeak's houses (L1964, L1969, L1976); Whitefang's outer ice (L2007); Kunlun's `fallenGate` with broken steps (L2048); a pillared walk in `caravanserai` (L2130); the ribs' stains (L2228); the hollow tree's crown (L2368); something of the Fallen God that stands high (L2653). They wait for the coordinator's word: new models beside the old, or the old ones changed.

**Next, in the plans' order:** `cliffTemple`, `lesserHallB`, `boulderSplit`, `cragCut`, `nameNiches`, `nameStone`, `boneBench`, `sailFrame`, `salvageRaft`, `judgeSeat`, `kneelStone`, `candleRack`, `campTentBlue`, `bridleInSand`, the orchids; then the rooms (cold furnace, scorch-iron cavern, customs passage, jade cleft, the wreck's holds, the jaw's cave).

### The fifth set: Kunlun, the Coast, a temple on posts and four rooms, 25 December

Two sets, each with its own sheet: `steeps` (22 pieces, 22,245 triangles near by) and `delves` (four rooms and their four ways in). Pictures: [kit-d2/fifth/built.jpg](kit-d2/fifth/built.jpg) and [kit-d2/fifth/rooms.jpg](kit-d2/fifth/rooms.jpg). The code is `art/blender/steamkit/steeps.py` and `delves.py`, the paper check `kit-d2/fifth/try.sh`.

- **Not seen in Unity or in the game.** No land has any of these yet, and no plan's patch names one: every line below is still to be written.
- No old piece was changed. Four things the plans wanted as changes to old models are new pieces that stand with the old one.

| Piece | How it stands | Needs its line in |
| --- | --- | --- |
| `cliffTemple` | zero is the lower deck, the path comes to it from -X, the rock is at +Y; its posts go 7 m down | Cloudpiercer |
| `lesserHallB` | a hall as `lesserHall`, another front, one corner fallen | Kunlun |
| `gateStairBroken` | 12 m wide, climbs 2.4 m to +Y, zero is the lower ground; whole enough to walk only a little left of the middle. For `fallenGate` (L2048) | Kunlun |
| `boulderSplit`, `cragCut`, `nameNiches` | on level ground, fronts to -Y | Kunlun |
| `nameStone` | worn strokes, no name | Kunlun, Cloudpiercer |
| `cliffWalk` | 12 m along X, the rock at +Y, lengths join; at its end the expansion's `needleLedge` | Kunlun |
| `boneBench`, `sailFrame` | on level ground | Coast |
| `bonesSunkA`, `bonesSunkB` | bring their own black sand | Coast |
| `salvageRaft` | zero is the water's face | Coast |
| `ribSands` | same spot and same turn as `leviathanRibs`: the sand heaped round each rib and the stains (L2228) | Coast |
| `yardWalk` | two of them, one each side of the arch inside `caravanserai`, backs to the front wall, close its ring (L2130) | Mirage |
| `bridleInSand` | on sand | Mirage |
| `judgeSeat`, `kneelStone` | the stone 3 m before the seat, both facing each other | Soul Valley |
| `candleRack` | beside the vats | Fens |
| `orchidMask`, `orchidSpider` | on the ground, never in rows | Venom |
| `campTentBlue` | as `campTentRed`, the other side's camp; nothing inside | Battlefield |

**The rooms.** A room needs its way in placed in the land and one line in `Behind` (`FoothillsPlaces.cs`), where the numbers are the same kind as the others there:

| Room | Its way in, and where | The line's numbers |
| --- | --- | --- |
| `cavernColdFurnace` (L1906): a low vault, a furnace long dead, one crack that still glows | `mouthFurnace`, between the feet of the Ash Colossus | -2.4, 0.6 |
| `cavernCustoms` (L1813): 27 m from a hatch to a fall of rock, half way the counting room | `hatchCustoms`, on the customs house's floor or in its yard | as `millTrap`: its own small trigger, 1 x 1 m, and a way out 1.1 m before it |
| `cavernWreckHold` (L2497): two holds, day through the seams, water in the after one | `hullDoor`, against the wreck's side | 0.1, 1.6 (reckoned: the hole has no depth, the wreck's hull is right behind it) |
| `cavernJaw` (L2240): the roots of the teeth, a pool, somebody's old mat | `mouthJaw`, under the Great Jaw | -2.4, 0.6 |

- **Held back, in no kit and in no table (`kit-d2/fifth/held.py`):**
  - The scorch-iron workings (L1908): a new mine, waits for the owner's answer to question 3 of `ledger/QUESTIONS.md`, part 1.
  - The round room under the Inward Circle (L2324), working name `circle_room`. It is not the jade cleft: that one is the mine at Gorgehead (`cavern_soulValley`), and the owner's yes of 22 December is for the mine. No yes for this room is written down anywhere. **A wish for code, if it comes:** it opens only when all thirteen stones are found.
- The customs passage ends at a fall of rock. If its other end is planned one day, the rock goes and a way out takes its place.
- Nothing in the rooms can be taken, and nothing in them tells a story of the world. Their finds have no words yet.

**Every line that is still missing, by land** (sets three to seven; the coordinator hands them out):

| Land | Pieces without a line |
| --- | --- |
| Azure | `fallMouth`, `lotsBoard` |
| Willowmere | `willowHollow`, `millTrap` |
| Red Dust | `lotsBoard`, `loadingRamp`, `hatchCustoms` |
| Ember | `mouthFurnace` |
| Frostpeak | `campBrazier`, `terraceFoot`, `iceArch`, `jadeBlocks`, `treeSnapped`, `treeBlownDown`, `frostDressA`, `frostDressB`, `frostDressD`, `frostDressLong`, `iceDenFront` |
| Kunlun | `lesserHallB`, `gateStairBroken`, `boulderSplit`, `cragCut`, `nameNiches`, `nameStone`, `cliffWalk` |
| Mirage | `waterDome`, `mudTower`, `ridgeSandA`, `ridgeSandB`, `saltPan`, `saltShed`, `yardWalk`, `bridleInSand` |
| Coast | `boneHut`, `barnaclesA`, `barnaclesB`, `boneBench`, `sailFrame`, `salvageRaft`, `bonesSunkA`, `bonesSunkB`, `ribSands`, `mouthJaw` |
| Soul Valley | `judgeSeat`, `kneelStone` |
| Venom | `orchidMask`, `orchidSpider`, `hollowTreeCrown` |
| Isles | `barnaclesA`, `barnaclesB`, `hullDoor`, `seaFort`, `pirateRock`, `pirateVillage` |
| Fens | `lightIsland`, `riseSlab`, `candleRack` |
| Battlefield | `campBrazier`, `campTentBlue`, `godKnee` |
| Wilds | `stockadeMended`, `stockadeLeaning` |
| Cloudpiercer | `treeSnapped`, `treeBlownDown`, `cliffTemple`, `nameStone` |

**Old models that would stand nowhere after their land's rebuild:** none so far. Every new piece stands beside its old one or joins it.

### The sixth set: what is seen from far off, and a fort, 25 December

`crests.py`, its own sheet, 8 pieces, 32,582 triangles. In the real kit; no older piece changed but the two rooms below. Pictures: `kit-d2/sixth/built.jpg` and `rooms.jpg`. Nothing seen in Unity yet.

| Piece | Where it stands | Land |
| --- | --- | --- |
| `frostDressA`, `frostDressB`, `frostDressD`, `frostDressLong` | same spot and same turn as `hmFrostHouseA`, `hmFrostHouseB`, `hmFrostHouseD`, `hmFrostLongHouse`: snow on the thatch, icicles, split wood under the gable; on all but B a storm porch and shutters. The door stays free, so the open house and its room go on working. Only these four fit; the hipped houses have another roof (L1964, L1969, L1976) | Frostpeak |
| `iceDenFront` | same spot and same turn as `iceDen`; 22.6 x 18 m, so the ground must be free 11 m to each side. The mouth and the way to it stay open (L2007) | Frostpeak |
| `hollowTreeCrown` | same spot and same turn as `hollowTree`; its limbs begin 5.4 m up, its top is at 42 m (L2368, L2421). It reaches 24 m each way: no other tall thing under it | Venom |
| `godKnee` | on its own ground at the end of the god's body: his length runs along X with the head at -X, so the knee's middle is **88 m along his +X, same turn**. 50 m high, 76 m long. Under the knee one can walk through (L2653) | Battlefield |
| `seaFort` | zero is the yard, the gate looks to -Y, the sea lies at +Y; its foot goes 4 m down. One can walk up and once round the walls (L2471) | Isles |

- **The two mended rooms:** `cavernCustoms` is packed earth in layers with the strokes of the tool, darker, on a grey-brown floor. `cavernWreckHold` has calm boards in three near shades; salt only under the open seams and at the foot of the walls. Their size, way and finds are as before.
- **Walked on paper:** `kit-d2/sixth/round.py` walks over a piece by its solid boxes: the fort's walls are reached and there is a way back from every fall.
- **The fort is heavier than its row** (8,380 against 7,000 planned): the walk and its rails.

### The seventh set: the pirates' village inside a rock, 25 December

`cove.py`, its own sheet (L2499). Pictures: `kit-d2/seventh/built.jpg`. Nothing seen in Unity yet.

- **Two pieces, same spot, same turn, always together.** `pirateRock` (72 x 68 m, 34 m high) is the limestone with the pool, the gate, the ledges and the stairs. `pirateVillage` is what stands on it: six houses, three rope bridges, rails, lamps, stores, and the flag on the stump in the middle of the pool. From outside it is one more rock with trees; creepers hang before the gate.
- **Zero is the water's face.** The gate looks to -Y. It is 8.6 m wide and 6.6 m high, and 5 to 6 m of it is water, so a boat comes in.
- **The way in on foot** is a ledge on the gate's west side, 0.6 m over the water. Its outer end is at x -4.4, y -30.5. The land's author joins it to the shore with a boardwalk or a sandbank.
- **The ground under it must lie deeper than 1.2 m.** The rock brings its own bed, 0.9 m under the water, in the pool and through the gate. Two flights of steps lead out of the pool.
- **Walked on paper** (`round.py`): every ledge, house front and bridge is reached on foot, and from every place one can fall to there is a way back. With the pool's steps taken away the check finds the fault. Outside the gate the sea is the land's own: there the author sees to a way out.
- **For the land's author, later:** the people, one trader and the words. The trader's place is the open shed on the quay (behind the counter, about x -10.6, y -13.0, height 0.6). The other five houses are shut and have no rooms.

| Place | Height | What is there |
| --- | --- | --- |
| Quay, south-west | 0.6 | the open shed, crates, steps into the pool |
| West ledge | 3.4 | two houses; bridge to the stump |
| Stump | 4.4 | the flag; bridge on to the cranny |
| Cranny, east | 4.6 | the house under the ledge; stairs down to the landing |
| North ledge | 6.2 | the long house, washing |
| East ledge | 9.0 | the captain's house under a turned-over hull; bridge to the watch |
| Watch, over the gate | 8.4 | a glass on a stand |

**Next:** rows a page asks for. The Isles' pagoda stair waits for that land's dry run.

### What an outside look found weakest, 26 December (code only, nothing baked)

Asked for by `ledger/FRESH-EYES.md`, part B. Checked on paper: `kit-d2/eighth/try.sh <empty folder>`. **No Blender has run and nothing is in the kit yet.** Names, doors, places to stand and everything one bumps into are as they were in all 199 models built for the check, and no colour is new to the shared sheet.

| What | Where the code is | Which build brings it | Land |
| --- | --- | --- | --- |
| `artifactForge`: anvil with horn and worn face on a banded block, a mouth 0.7 m deep with coals, single bricks round it, a hollow trough, ten blades and blanks, tongs, billets. 6,991 triangles near by (was 4,866), 3,306 and 2,156 further off | `sect.py`, `lots.py` | full build of the shared sheet, **together with `mouthFire`** | Azure |
| `mouthFire` without its dark back, so one sees into the forge | `wayside.py` | `--set wayside` | Azure |
| `auctionHouse`, inside: tall vase, raw jade cut open, sword half drawn, gavel, a packed crate, scrolls and silks waiting | `cityrooms.py`, `lots.py` | full build | Red Dust |
| `teahouse`, inside: five shapes of jar, tea cakes, tea bricks, pots; its brick at half size | `rooms.py`, `jars.py`, `furniture.py` | full build | Red Dust |
| Pottery on shelves in about ninety other rooms: five shapes instead of one | `furniture.py`, `jars.py` | full build | every land with those houses |
| `goodsJars`: round, high and low | `kits.py` | full build | every land with a market or a village |
| Sect halls: the banner is 0.5 m wide and ends 2.3 m over the floor, so its pillar is seen | `sectrooms.py` | full build | Azure, and halls built from the same plan |
| Sword racks: posts nearer together, scabbards longer, both ends rest | `sectpieces.py` | full build | Azure, and every room with such a rack |
| New set `goods`, 12 pieces, 6,456 triangles: `campBrazier`, `postCresset`, `showTable`, `jarsMixed`, `lotVase`, `lotJade`, `lotSword`, `lotTripod`, `lotCasket`, `lotScrolls`, `lotSilks`, `lotPacked` | `goods.py` | `--set goods`, its own sheet | Battlefield (`campBrazier`, L5592), Frostpeak (`campBrazier`, L1971); the rest wherever goods are sold |

**The order of the bake:** merge main and `steam-lore` first (tried on a copy: these files merge without a conflict), then the full build and `--set wayside` in one go, then `--set goods`. The forge without the new `mouthFire` would show the old dark board in its mouth. If the full build lays the shared sheet out afresh, stop: it must not.

**Lines still missing in the land plans:** `campBrazier` for Battlefield and Frostpeak. A fire also needs its light and its sound in code: `SoundWorks.cs`, the list `Fires`, knows only `campFire` and `beastFireBasket`.

**To look at after the bake:** whether the horn points away from the smith in the hand scene, the brick's size on the forge and on the teahouse's walls outside too, and the banner's lower end in *sect hall at dusk*.

**Left as it is:** the same half-metre brick on every other stove (about 200 rooms). One number in `build.py` (`LAND_STONE`) would halve it everywhere; say so if you want it.

### Bark for the giant trees, 27 December (built, in the kit; not seen in Unity)

`rind.py` is new and `wildwood.py` uses it: plates with deep furrows, inked cracks, ridged roots, moss on the left front. Pictures, before on the left, 5 m over 40 m: `kit-d2/ninth/hollow-stump.jpg` and `watcher-elder-mother.jpg` (`shots.py` and `sheet.mjs` make them; lit in Blender, so the game's light will differ).

- **Trees:** `hollowTree`, `hollowTreeCrown`, `eldestStump`, `watchersTree`, `elderOfTrees`, `motherTree`, `perchA`, `perchB`, `mothersNest`, `vineGate`, and the open ones of the houses.
- **As it was:** every wall one bumps into, every door and socket, every outer size. The skin goes through the old points; furrows only go inwards. The set's other pieces have the same points, and every other set's entry in `kit.json` is the same.
- **Triangles near by:** hollow tree 5,204 to 13,278, its crown 5,300 to 11,312, stump 3,762 to 11,234, watcher 10,080 to 13,552, elder 15,158 to 30,628, mother tree 37,824 to 43,868. Further off about a tenth to two thirds more; the farthest level of the hollow tree has 936 instead of 520.
- **Which lands must be built again: Venom Jungle and the Southern Wilds, both, and with the kit's new files.** The set's sheet is laid out anew, so an old build of either with the new sheet would wear wrong colours on all 29 pieces.
- **`hollowTreeCrown` now lies on the sheet `steamKit_wildwood`,** no longer on `steamKit_crests`. The sheet of `crests` was not made again, so no land with its other pieces needs a build.
- **Unity needs no new material:** the bark is on the set's sheet.
- **Not done:** the big dead trees of the Fens (`fens.py`) have the same plain bark. They could take `rind.py` when the Fens are built again.

### What each land must do

Every land: take the pieces only with its own rebuild. First the kit is synced to Unity, then the land loads the sheet `wayside` (and `weathered` for the houses). Which lands want which piece stands in the first table.

| Piece | What the land does |
| --- | --- |
| Signs | hang them on a wall, zero is the wall |
| `mouthFire`, `mouthFireLow` | at the foot of the old forge board, against its face |
| `ditchLength`, `ditchBend`, `ditchEnd` | dig a trench 0.7 m deep and 2 m wide at the top |
| `fieldSluice` | stand it across the ditch |
| `snowDriftA`, `snowDriftB` | back against a wall, as the back is open |
| `snowDriftCorner` | in a corner with walls on its +X and +Y sides, as both are open |
| `rootRingA`, `rootRingB` | round a trunk of about 0.45 m and 0.9 m radius, never alone |
| `mushroomsLog` | against a trunk or log, never alone |
| `trunkBridge` | level with both banks; it is walked on, 0.68 m wide |
| `cartHalfSunk` | on sand only, as it brings its own sand |
| `statueHalfSunk` | sink its foot into the ground |
| `vineHangA`, `vineHangB` | from an edge or branch, zero is the top |
| Litter, stumps, `mushroomsFloor` | sow them: one line each in the list in `FoothillsWilds.cs` |
| Damp and bleached houses | in place of a standing house, on the same plot |

## Two rooms underground: Whitefang's cave and the noon tomb

**Read and agreed by the coordinator on 25 December, and built in a copy: `prep/lairs/PLAN.md` says how it stands.** What follows is the plan as it was read. The owner's yes: `ledger/QUESTIONS.md`, part 2 ("Rooms in Whitefang's cave and behind the noon tomb"). Rows L2157.2 and the ice cave in BRIEF-CHECK.

Both mouths stand in the game with nothing behind them. The older plan said such rooms "need fighting underground". They do not, if the terror stays outside, as at the Wolf's Den: it is met before the mouth, nobody can go in while it fights them, and the room is where it lives. So **no new hunting rule**, and nothing below makes anyone stronger: no ore, no chest, no reward. One goes in to see and to read.

One new set, `lairs` (`lairs.py`, its own sheet), two models. Aims:

| Model | Way through | Triangles, aim | Lamps |
| --- | --- | --- | --- |
| `cavernIceDen` | about 45 m | 14,000 (the Wolf's Den has 14,054) | 6 |
| `cavernNoonTomb` | about 38 m | 14,000 (the Buried Court has 22,399) | 7 |

### Whitefang's cave (Frostpeak, behind `iceDen`)

From the terror's own tale: a wyrm that sleeps under the pass all winter and wakes hungry the day the snow first thaws.

1. **The run,** 14 m, 3.4 m wide, 2.6 m high, one bend so that the end is not seen from the mouth. The rock is rubbed smooth on both sides at the height of a wyrm's flank. Spears of ice hang where it does not pass.
2. **The sleeping hall,** 17 by 14 m, 7 m high. In the floor a ring worn into the ice, 9 m across and 0.4 m deep, the shape of something that lies curled there every winter. Blue daylight comes down one shaft through the ice. A shed skin lies half round the ring.
3. **A side hollow,** 5 m across: what climbers left. A pack, two staffs, a coil of rope, a lamp gone out, and a small cairn. No bodies.
4. **The frozen fall** at the far end, 5 m high, with a dark shape of old ice inside it.

To read, four things: the rubbed wall, the ring, the skin, the climbers' cairn. The cairn answers the story "Where the Cairns End" and the row L2005.

### The noon tomb (Mirage Sands, behind `tombMouth`)

From its tale: caravans find their water skins dry each morning, and footprints round the camp that are not theirs. It must not look like the Buried Court, so there are no guards, no seat and no robbers' tunnel.

1. **The way down,** 3 m wide, 9 m long, falling 1.8 m in low steps, with sand lying in its corners.
2. **The hall of jars,** 11 by 8 m, 4.2 m high. Water jars in rows along both sides, about forty, every one dry and on its side or open. Drained water skins hang on a line across the end wall.
3. **The noon room,** eight-sided, 11 m across, 6 m high. A narrow shaft in its roof lets one beam down onto a stone basin. The basin is dry. A path is worn into the floor round it, by one pair of feet.
4. **The cell** behind, 4 by 5 m: a stone bed with its lid pushed off from the inside.

To read, four things: the jars, the skins, the worn path, the lid.

**When it is open:** the sand is down from 11:30 to 13:00, and only then can one go in (`NoonTomb.Open`). One can always come out: the sand already sinks away from somebody in the doorway. The beam is the sky's own light, so it is there because one came at noon.

### What it needs in the game

| Where | What |
| --- | --- |
| `Editor/FoothillsPlaces.cs`, the list `Behind` | two lines. Reckoned from the models, to be measured: `iceDen` in at -2.6 and out at 0.4; `tombMouth` in at -0.2 and out at 2.4 |
| `Underground.cs`, where it lets one in | one condition: at `tombMouth` only while the sand is down |
| `Stories.Below.cs`, the list `Caves` | eight short lines. The coordinator reads them; none adds to the story of the world beyond the two tales above |
| The lands | the way in is laid when a land is built: **Frostpeak and Mirage must be built again.** They need that for other pieces too |

### Checks

- On paper before Blender: both are walked end to end, nothing to see out of, every lamp and every thing to read can be reached (`walk.py` and the caverns' own check).
- *Check the caverns* in Unity, then in the game: refused while the terror fights, let in after; the tomb at 11:00, 12:00 and 13:30, and coming out after 13:00.
- `every-lair` still finds both terrors where they stood.

### What could go wrong

- The dark at `iceDen` is a painted cup, not a hole. The fade must begin before one sees that it is round; if not, the mouth needs a small mend, and that is an old model.
- The door in `tombMouth` is a black wall 0.8 m behind the pillars. One is taken in just before it, so the way in is short. If it feels like walking into a wall, the entry goes 0.4 m further out.
- Sand in the doorway has no body. Before noon one can walk through it to the wall, as today, and nothing happens there.

**Order:** your reading, then the script and the paper check, then Blender, pictures, and the two lands' rebuilds.

## Old and used houses, caves by land, and small faults, 27 December (the tenth part; built 28 December, not yet in Unity)

Answers most of three groups of `ledger/NOBODY-HAS.md`. Checked with stand-ins: `kit-d2/tenth/try.sh`. Built in Blender on 28 December; nothing has been in Unity.

**Built, and where it lies**

- **In the kit (`art/models/steam/kit`):** the sets `lived`, `mines` and `goods`, the open great tent (`fallen`, its sheet as it was), and from the full build the changed rooms, caves, `drumTowerBase`, `artifactForge` and `goodsJars`. 120 of these are the very files steam-lore has already.
- **Not in the kit yet: Red Dust's new set,** in `kit-d2/tenth/redland-new/` (24 models, sheet, list, and their rows for `kit.json`). It goes in together with Red Dust's build. All 24 keep their size, doors, floors, colliders and triangles; only the banners' colour and where colours lie on the sheet differ.
- **Left as they were:** `mouthFire` with the sheet of `wayside`, and `innRoom0`: steam-lore has newer ones. Also `bridge_mountainVillageTrail`, `bridge_placecliffStair` and `placeStair_cliff_0` and `_1`: today's were built from measurements in `bridges.json` and `sectspans.json` that nobody has committed. A build from the committed files makes them another size.
- **`caravanseraiRoom0` differs from steam-lore's:** after the two branches are joined, it must be built once more.
- **Pictures:** `kit-d2/tenth/houses-gates.jpg`, `mines-mother.jpg`, `goods-forge.jpg` (`shots.py`; Blender's light and plain shades for Unity's textures).
- **The moss is made anew (28 December, 06:19) and in the kit:** one growth from the eaves and round the broken tiles, nearly all on one slope, never over a corner ridge. Only the 11 `worn…` models changed; the sheet is the same. Pictures: `roofs.jpg` (before the last mend at the corners) and `roof-corners.jpg` (all three distances). The moss in `all-new.jpg` and `houses-gates.jpg` is the old one.
- **Houses that change colour far off** (28 December; the list: `node prep/kit-d2/tenth/far-colours.mjs`, no Blender, half a minute). Two faults, both in the far models (LOD2) alone:
- `resPoorA`, `resPoorC`, `resPoorD`: a straw roof near by, a slate one far off.
- Two-storey houses with another wall upstairs wore the ground floor's wall all the way up: `wtLoftHouse`, `wtTallHouse`, `wtDustTallHouse`, `wtDustShopTall`, `wtShopTall`, and each land's own `hm…TallHouse` and `hm…ShopTall`. (The flat shops of Kunlun and Mirage: the upper wall down to the ground.)

The mend is in `kits.py` (`_far_body`, `_thatched_lod2`) and `landhomes/homes.py`. A few of a land's houses are built alone with `build_land.py -- --land <land> --only TallHouse,ShopTall`, on the sheet the kit has. In the kit since 28 December, 07:30: the 15 models of the kit's own houses, and Soul Valley's, the Southern Wilds' and Venom Jungle's `hm…` ones (12 models). Only the far model differs in each; `far-colours.mjs` no longer lists them. The other eight lands' `hm…` houses (Fens, Mirage, Isles, Kunlun, Coast, Fallen Battlefield, Frostpeak, Cloudpiercer: 32 models) since 28 December, 09:15, with their old inner names. That is all of them.

**Before such a model goes to a land that is only packed again:** Blender numbers the inner names of the collision shapes anew at every build (`COL_0.006`, `COL_0.001`), and the stairs of a built land are linked by those names. Give them their old names back, as was done here, or build the land. **The check before each pack:** `node unity/tools/kit-links.mjs [<checkout>]` (about a minute, no Unity; not while a land is being built). It tries every link of every built land against the models Unity has and those it would copy in, and compares the baked wall boxes and the stairs. 28 December: no link is lost in any of the 16 lands, in either checkout, by any file of this night. One old land differs: main's Fens (built 24 December) have the Pool of Lights without the kerb it got on the 25th; the world expansion's Fens have it.

**Where a built land's far roof comes from: the kit's model file.** `KitTile` (FoothillsKits.cs) sets the kit's model into the tile, and the saved tile keeps a link to each mesh of the file by its name; nothing is baked. Looked up in the saved tiles of all 26 land builds in both checkouts: every one of these far houses is such a link, none a copy. So a built land gets the mend **without being built again**: the new files must lie in `Assets/Models/steam/kit` (`CopyKit` brings them at the next build of any land) and the land must be packed again. Not yet seen in the game. No land is built for this alone.

| Land | straw | `wt…` two-storey | its own `hm…` |
|---|---|---|---|
| Azure Foothills | 33 | | |
| Red Dust | 62 | 3 | |
| Ember Wastes | 1 | 6 | |
| Willowmere | | 58 | |
| Soul Valley | | 6 | 4 |
| Blackwind Marsh | | 5 | |
| Mirage Sands | | | 31 |
| Thousand Isles | | | 23 |
| Ghostlight Fens | | | 11 |
| Fallen Battlefield | | | 5 |
| Kunlun, Leviathan Coast | | | 4 each |
| Venom Jungle, Southern Wilds | | | 2 each |
| Frostpeak, Cloudpiercer | | | 1 each |

Left as it is: the sea stacks and the sea arch lose their grass tops far off, and rich halls look paler there because beams and windows are left out.

Every C# patch fits its tree, also on top of the others; none has run in Unity. All compile outside Unity with 0 errors, put on together: four on steam-lore, two on main (28 December, 04:52, after the second reading's mends).

### What to build, in this order

| Build | Sheet | Lands that must follow |
| --- | --- | --- |
| `--set lived` (new, 34 models) | its own, new | none by itself; a land takes it when it is built again |
| `--set mines` (new, 6 caverns, 2 pieces) | its own, new | the caverns load by name, so rooms and a pack are enough. `rootDoor` needs the jungle built |
| `--set fallen --keep-sheet` (the open great tent mended) | stays | the Battlefield's room again and a pack |
| `--set redland` (two sorts of banner) | **laid out anew**: one red is gone from it | **Red Dust, with the kit's new files,** on all its `redland` pieces |
| The full build that waits since `31f2066a` | the shared sheet stays, no new colour | none by itself |

The full build now also carries: gate arches with stones down to the ground, more light in the shared mine, stones at the foot of three cave mouths four new house rooms, and the caravanserai's mended room (`caravanseraiRoom0`).
`--keep-sheet` is the expansion's own switch, taken over word for word.

### The pieces

| Piece | Set | Land | Row |
| --- | --- | --- | --- |
| `worn<House>`: moss, slid and missing tiles, a mended place, damp foot, bare plaster, a boarded window. For `resPoorA` to `C` and eight `resCommon…` | lived | every land where these houses stand, one in three at most | L1430, L1442, F017 |
| `crest<House>`: ridge beasts and a painted beam. For three rich houses, two rich shops, `govGreatHall`, `govOuterHall` | lived | the towns that have them | L1431, L1433 |
| `cloth<Shop>`: an awning for six plain shops | lived | as above | L1441 |
| `doorSmith`, `doorDyer`, `doorFisher`, `doorHealer`, `doorJoiner`, `doorPotter`, `doorWeaver` | lived | towns with such crafts; the fisher's at the Coast, the Isles and Willowmere | L1445, L1448 |
| `boulderMossA` to `C` | lived | Southern Wilds, Venom Jungle | L2813 |
| `cavern_emberWastes`, `cavern_mirageSands`, `cavern_frostpeak`, `cavern_cloudpiercer`, `cavern_leviathanCoast`: the shared mine's own plan with that land's posts, floor and walls, six more lamps | mines | the five in their names | L2979, L3018, L1412, L5576 |
| `rootDoor`, `rootDoorShut`, `cavernMother`: a hollow root and a round chamber under the Mother Tree, with a place to meditate | mines | Venom Jungle | L2406 |
| `resCommonIRoom2`, `Room3`, `resCommonFRoom1`, `Room2` (`homes.py`): an old couple's home, and a large family's with the stove in the hall | shared | every land | L1307 |

Each `worn`, `crest` and `cloth` model stands over one kind of house, at its very spot. No house, door or kept place changes.
The four new rooms do change **which** arrangement a house of these two kinds has: the choice is by the number of rooms. Nobody's door moves.

### Patches in `prep/faults`

| Patch | Fits | What it does |
| --- | --- | --- |
| `lived-houses` | steam-lore | Dresses the houses of a land whose plan's `layout` says `"lived": true`. Moss goes on the houses the expansion already calls most worn, in no dry or cold land and not where a plan says `"weathered": false`; things by the door follow the craft a house was dealt |
| `land-mines-sights` | both | The three things to look at in the shared mine stay in the five lands' mines. **Without it `CavernTour` fails for them** |
| `mother-hidden-room` | steam-lore | The hollow root is grown over until the find `jungleHollow` has been met, then open for good. `-savecheck under` tries it at the end: shut before the find, open after it, open on coming back from another land, in and out. **Run it twice on the same account, one that has the Venom Jungle open:** only the second run proves that it is open after loading |
| `root-check-waits` | steam-lore from 3a8a9ee4 on | The root's check waits up to 30 s for the land when one comes back. Only the check, not the game; `mother-hidden-room` has it in it now |
| `room-life` (main), `room-life.steam-lore` | one each | Plaster in the land's own shade in seven lands (the brown clay of poor houses and farms gets the same shift of colour, but no darker), bowls on the table at meals, a thrown-back quilt from 6 to 8 in each bed nobody lies in, and softer chips in the plaster, indoors only |

Healer's and fisher's things at a shop are set by hand in a plan: `{"what": "doorHealer", "at": [x, y], "on": "shopCommonB", "off": [a, b]}`.
In the jungle's plan (`d2/venomJungle-plan.patch`) the root stands at `[0, 5.3]` before the tree. The other plans get only the word `"lived": true` in `layout`, with their next build.

### Which lands gain what, for the expansion (28 December)

**To take the files:** `node unity/out/handover/world-overhaul/prep/kit-d2/tenth/take.mjs <checkout>`, then again with `--write`. It takes 57 files and 52 rows of `kit.json`, and leaves every other row as it is. With `--redland` it takes only Red Dust's new set. Do not copy main's `kit.json` over the expansion's.

**Without building any land again** (rooms, the patches and a pack): the own mines of Ember Wastes, Mirage Sands and the Leviathan Coast, and later Frostpeak and Cloudpiercer, for the game looks for a land's own mine while one plays; the caves; plaster, meals and beds.

Houses are counted in each land's last report: could take moss / ridge beasts / an awning. Fewer will: one in three at most for moss, about half for the others.

| Land | Houses | What a new build would add | Advice |
| --- | --- | --- | --- |
| Azure Foothills | 398 / 107 / 271 | houses, crafts by doors, the drum tower's arch, new rooms | **Gains most.** Build again when it is next open |
| Willowmere | 89 / 36 / 11 | houses, new rooms | Worth it with its next build |
| Venom Jungle | none | the root door under the Mother Tree; without it the chamber cannot be entered | **Needed for the hidden room** |
| Soul Valley | 44 / 20 / 4 | houses | With its next build |
| Leviathan Coast | 48 / 9 / 4 | houses, a fisher's things | With its next build |
| Blackwind Marsh | 11 / 5 / 0 | little | Not for this |
| Mirage Sands | none | the hem in its one great tent | Not for this |
| Ember Wastes | none / 15 / 96 | awnings, crafts by doors | With its next build |
| Kunlun, Ghostlight Fens, Thousand Isles | none | nothing | **No build** |
| Still to be built: Fallen Battlefield | none | its six great tents, mended | Take the files first |
| Still to be built: Southern Wilds | none | mossy boulders, once its plan names them | Take the files first |
| Still to be built: Frostpeak, Cloudpiercer | 47 / 9 / 4 and 37 / 12 / 4 | ridge beasts, awnings, crafts by doors, their own mines (no moss: cold) | Take the files first |
| Still to be built: Red Dust | none / 46 / 203 | teal banners; awnings and crafts by doors | `--redland` with its build |

**Moss:** the patch puts none in the dry lands (Red Dust, Ember, Mirage, Fallen Battlefield) or the cold ones (Frostpeak, Kunlun, Cloudpiercer), so `"lived": true` is safe in every land.

**How many houses look old.** The rule: a poor house in 35 of 100 cases, a plain one in 25, a rich one never, and never two within 14 m. Worked out from the lands' last reports, before the 14 m take some away:

| Land | Old houses, about | Of its homes | Of its homes and shops |
| --- | --- | --- | --- |
| Azure Foothills | 105 | 21 % | 13 % |
| Willowmere | 22 | 18 % | 16 % |
| Soul Valley | 11 | 17 % | 4 % |
| Leviathan Coast | 12 | 21 % | 5 % |
| Blackwind Marsh | 3 | 17 % | 6 % |

Dry and cold lands have none. The real number stands in each land's report, at "lived in:". A single street can have more than the average: look at one poor street in Azure.

### The small faults

| Row | Found |
| --- | --- |
| L5386 | The gate's and the crossing tower's banners are teal now |
| L5387 | The caravanserai's lamp hangs 1.6 m to the keeper's side. In the shared mine no lamp is within 2 m of a miner any more |
| L5595 | The side tents' hems no longer hang into the great tent |
| L5441 | Not shine: the plaster is dull (0.1). The chips' rims are up to 88 degrees steep and catch only the blue sky. Their depth is now a third |
| L3062 | The bed is mended on steam-lore already (`rooms.py`, `closer`); the tiger is `tiger-keeps-clear` |
| L5615 | Already in Frostpeak's plan: the stand `bell` moves to 4171 E, 2931 N as written there |
| L5616 | **No dry hollow.** The picture's eye is at -0.1 m, under the sea's surface at 0.05, and water is not drawn from below. From above there is water. Move the stand onto the walkway, as in `fens-wide-noon` |
| L5442 | The pale squares look like the bridge's piers under water, read as shallow. The green hump is ground beside the bridge's end. Both are guesses from one picture; no mend is written |

### What to compare after the build

1. **All old models:** `kit-d2/tenth/same.sh` lists every model of the full build that changed. Run on 28 December, 2,010 models and levels: only `drumTowerBase`, `cavernMine`, `cavernDen`, `cavernSpring`, `cavernHermit` and `caravanseraiRoom0` changed, as meant.
2. Each dressed house from the street: moss lies on its own roof, nothing before a door or window, no awning through a neighbour.
3. The report's line "lived in:", and people's walks past the things by the doors: walks are planned without them.
4. Each of the five mines: `-savecheck under`, all 149 lumps of ore, the three things to look at, light in the far tunnels. Frame time: they are 51 to 58 thousand triangles. **On the picture sheet they are very dark, walls and floor nearly black.** The first walk in each must show that one sees the way, and what makes it that land's own mine.
5. The root: shut before the find, open after it and after loading. Walk in and out. The camera must not stick in the way down (1.35 m to each side).
6. The seven lands' rooms: the new shade beside the timber. If one looks painted, take that land out of the table in `RoomLife.cs`.
7. A meal and a morning in one house: bowls on the table, not in the air. The quilt is a loose heap over the made bed.

### Not done

- **New rooms wait for the owner:** L2421, L3003, L3004, L3006, L3056 (`ledger/QUESTIONS.md`).
- **L3011, L2977:** a loop needs a new mine plan, which the owner holds.
- **L2947:** a second mouth needs two entrances in `Underground.cs`. No line written.
- **L2376:** the Fens' dead trees and ordinary trees keep plain bark.
- **The Battlefield's war tunnels** are still dark at the far end. Lamps there belong to the set `caves`.
- **L5571:** every mine mouth shows grey rock with teal ore, whatever the land.
