# Every structure: what is built, what is not

Written 2026-12-21. Read from the kit's own list (`art/models/steam/kit/kit.json`, 831 models), the eleven house sets, and sheets 05 to 16 with `cleanup-1-4.md`.
Every building, landmark and prop of the kit was pictured again in Blender and looked at on contact sheets, which are in `structures/`. Of the bridges,
stairs and rooms, which repeat, a sample was looked at. A contact sheet shows a wrong
shape, a gap or a wrong colour. It does not show how a thing looks in Unity's light, or whether a person can walk it.

**In short:** nothing the land sheets call for is missing any more, except what waits on the owner (listed at the end). The eleven house sets
thirteen redrawn kit pieces and one new one are made but **not in Unity yet**.


## Houses, shops, barns and sheds: lands 6 to 16

Each set is 13 buildings (four house kinds, a cottage, a long house, a deep house, a tall house, a hall, two shops, a barn and a shed) with
walk-in copies and rooms: 41 models. They are in `art/blender/out/homes-<land>/`. **State of all eleven: built, not installed.** `shared-homes.patch` goes in first.

| Land | Set | Models | State | Seen |
| --- | --- | --- | --- | --- |
| 6 Frostpeak | `homesFrost` | 41, heaviest building 12,972 triangles | built; rebuilt 12-21: beam ends no longer poke through the steep roofs | front and back |
| 7 Kunlun | `homesKunlun` | 41, heaviest building 9,394 triangles | built, unchanged | front and back |
| 8 Mirage Sands | `homesMirage` | 41, heaviest building 11,790 triangles | built 12-21 | front and back |
| 9 Leviathan Coast | `homesCoast` | 41, heaviest building 10,996 triangles | built 12-21; roof edges were orange, now tarred; roof stones show | front and back |
| 10 Soul Valley | `homesSoul` | 41, heaviest building 11,866 triangles | built 12-21; roof edges and shutters dark | front and back |
| 11 Venom Jungle | `homesJungle` | 41, heaviest building 12,308 triangles | built 12-21 | front and back |
| 12 Thousand Isles | `homesIsles` | 41, heaviest building 11,944 triangles | built 12-21; roof edges bleached timber | front and back |
| 13 Ghostlight Fens | `homesFens` | 41, heaviest building 11,058 triangles | built 12-21; two dark house kinds now pale clay, as sheet 13 asks | front and back |
| 14 Fallen Battlefield | `homesField` | 41, heaviest building 10,588 triangles | built 12-21; roof edges dark, roof stones lie on the slope | front and back |
| 15 Cloudpiercer | `homesCloud` | 41, heaviest building 11,094 triangles | built 12-21; quieter blue tile, no double gilt balls, as sheet 15 asks | front and back |
| 16 Southern Wilds | `homesWilds` | 41, heaviest building 13,534 triangles | built 12-21; weathered thatch, as sheet 16 asks | front and back |

The eleven sheets and the kit agree on every name the plans for lands 5 to 16 use: none is missing.

## Landmarks, gates, bridges and props of each land

All are built and in the kit unless the last column says otherwise. "Redrawn" means: changed in the source and looked at on 2026-12-21, and it
reaches the game when that set is rebuilt (`build.py -- --set <set>`, about 10 seconds) and Unity imports it.

| Land | Set | Pieces | Names | State and faults |
| --- | --- | --- | --- | --- |
| 3 Blackwind Marsh | `mire` | 38 | `reedmoorPavilion`, `fishMarket`, `reedHut`, `fishPens`, `reedGate`, `bloodHall`, `bloodTower`, `bloodStage`, `drownedShrine`, `oathWillow`, `mangroveA`, `mangroveB`, `serpentStele`, `reedShrine`, `sunkenShrine`, `boardwalk`, `boardwalkLamp`, `boardwalkRed`, `boardwalkRedLamp`, `boardwalkOpen`; 18 x `bridge_...` | No fault seen |
| 4 Red Dust Crossroads | `redland` | 19 | `redWall`, `redWallTower`, `redCornerTower`, `redGate`, `crossTower`, `allRoads`, `caravanBanners`, `customsHouse`, `tollFort`, `saltTower`, `debtorsWell`, `redArch`, `redArches`, `caravanserai`, `awningRow`; 4 x `bridge_...` | No fault seen |
| 5 Ember Wastes | `ember` | 16 | `furnacePalace`, `cinderGate`, `smelter`, `needlesA`, `needlesB`, `needlesC`, `ashColossus`, `firstFurnace`, `glassCrater`, `glassField`, `widowCrater`, `ventCone`, `ventConeSmall`; 3 x `bridge_...` | No fault seen. Two marks in the Glass Field are only a proposal |
| 7 Kunlun | `highland` | 15 | `fallenGate`, `westwindBell`, `swordCourt`, `brokenHall`, `lesserHall`, `swordCliff`, `firstStep`, `colonnade`, `paleArch`, `paleArches`, `hornGate`, `quarryCrane`, `cutBlocks`, `masonsShed`; 1 x `kunlunStair_sectStair_...` | **Redrawn:** `firstStep` is now one footprint, heel and sole (sheet 7). No other fault seen |
| 8 Mirage Sands | `dunes` | 13 | `buriedCourt`, `halfBuriedGate`, `queensWatcher`, `kingsDial`, `buriedCaravan`, `tombMouth`, `sandColumns`, `redCragA`, `redCragB`, `redCragC`, `rockWindow`, `sunPagoda`, `nineWell` | **Redrawn:** `redCragA`, `redCragB`, `redCragC`, `rockWindow`, and the cliff of `buriedCourt` (sheet 8): they were striped brick drums. `queensWatcher` lies down: waits on the owner |
| 9 Leviathan Coast | `coast` | 23 | `leviathanRibs`, `greatJaw`, `tailBones`, `ribGate`, `tideTower`, `seaGate`, `tidewatchPier`, `pier`, `junk`, `junkRed`, `junkReefed`, `shipSlip`, `tideBell`, `drownedGate`, `seaStackA`, `seaStackB`, `seaStackC`, `seaArch`; 5 x `bridge_...` | No fault seen. Letters on the Drowned Gate are only a proposal |
| 11 Venom Jungle and 16 Southern Wilds | `wildwood` | 24 | `motherTree`, `perchA`, `perchB`, `coiledIdol`, `vineGate`, `beastPen`, `venomPoolA`, `venomPoolB`, `hangingGarden`, `mothersNest`, `hollowTree`, `elderOfTrees`, `watchersTree`, `lastRedCord`, `beastIdol`, `stockadeWall`, `stockadeGate`, `stockadeTower`, `stoneRing`, `eldestStump`; 4 x `bridge_...` | No fault seen. `hangingGarden` is a hill cave, not a garden in a tree: waits on the owner |
| 12 Thousand Isles | `isles` | 23 | `karstA`, `karstB`, `karstC`, `karstArch`, `coralPink`, `coralViolet`, `reefLight`, `reefLightTall`, `lighthouseStele`, `harbourBell`, `pearlQuay`, `pearlPalace`, `diversHouse`, `pearlFloats`, `pirateHulk`, `pearlWreck`, `turtleIsle`, `grandfatherReef`; 4 x `bridge_...`; 1 x `thousandIslesStair_palaceStair_...` | **Redrawn:** `pearlQuay` has painted boards with four left bare; `reefLight` and `reefLightTall` lost their European red stripes (sheet 12). `pearlWreck` has a figurehead and a divers' stage. `pirateHulk` unchanged, as the sheet says |
| 13 Ghostlight Fens | `fens` | 26 | `fenShrine`, `fenArch`, `fenArches`, `fenRing`, `fenColumns`, `drownedPagoda`, `drownedPagodaLeaning`, `lanternTree`, `poolOfLights`, `fenLantern`, `lanternBridge`, `brideShrine`, `lampHall`, `seawardGate`, `causeway`, `causewayLamp`, `causewayOpen`; 9 x `bridge_...` | **Redrawn:** `seawardGate` has a second stair on the sea side (sheet 13); `poolOfLights` has its drowned town. `lanternBridge` is open in the middle on purpose |
| 14 Fallen Battlefield | `fallen` | 20 | `generalsSeat`, `fallenGod`, `swordGrave`, `lastBanner`, `brokenBanner`, `warArch`, `warArches`, `warWall`, `warKeep`, `godCourt`, `generalsMound`, `campTentRed`, `campTentPlain`, `campPavilion`, `siegeBow`, `spearLine`; 4 x `bridge_...` | **Redrawn:** `fallenGod`'s head is hollow, with a way in, a seat and an eye to look out of (sheet 14). No other fault seen |
| 15 Cloudpiercer | `cloudland` | 19 | `peakPagoda`, `cloudGate`, `stairGate`, `cloudPavilion`, `stairStele`, `upstruckStone`, `skyWell`, `brokenLanding`, `cliffHermitage`; 5 x `cloudpiercerStair_longStair_...`; 5 x `cloudpiercerSpan_...` | No fault seen. A needle of its own for the Cloud-Sea Pine is noted in sheet 15, not asked for |

## The shared kit: lands 1 to 4, and pieces every land uses

All built and in the kit. One piece is **new and not in the kit yet: `secretStone`**, the hollow thirteenth stone of Soul Valley (sheet 10). It comes with the next
rebuild of today's kit (`art/blender/steamkit/chain.py`) and needs one line of Unity code, given in sheet 10.

| What | Pieces | Names |
| --- | --- | --- |
| Azure houses | 16 | `resPoorD`, `resCommonE`, `resCommonF`, `resCommonG`, `resCommonH`, `resCommonI`, `resPoorA`, `resPoorB`, `resPoorC`, `resCommonA`, `resCommonB`, `resCommonC`, `resCommonD`, `resRichA`, `resRichB`, `resRichC` |
| Azure shops | 8 | `shopPoorA`, `shopPoorB`, `shopCommonA`, `shopCommonB`, `shopPoorC`, `shopCommonC`, `shopRichA`, `shopRichB` |
| Market stalls and goods | 34 | `stallA`, `stallB`, `stallC`, `stallD`, `stallE`, `stallF`, `stallG`, `stallH`, `stallI`, `stallJ`, `stallK`, `stallL`, `stallM`, `stallN`, `stallO`, `stallP`, `stallQ`, `stallR`, `goodsCrates`, `goodsBarrels`, `goodsJars`, `goodsCartSacks`, `goodsCartMelons`, `goodsCartPots`, `goodsRackWarm`, `goodsRackCool`, `goodsBaskets`, `goodsMat`, `goodsStove`, `marketPoleRed`, `marketPoleOchre`, `teaAwning`, `teaTable`, `noticeBoard` |
| City | 24 | `compoundGate`, `compoundGateRich`, `drumTowerBase`, `cityWall`, `cityWaterGate`, `cityWallTower`, `cityCornerTower`, `cityGateGrand`, `govGreatHall`, `govOuterHall`, `govGate`, `wardBellTower`, `wardShrine`, `govPavilion`, `terraceSquare`, `terraceWide`, `wardWell`, `kilnChimney`, `dyeRack`, `dyeVatBlue`, `dyeVatRed`, `auctionHouse`, `cloudPagoda`, `drumTower` |
| Bridges | 37 | ; 37 x `bridge_...` |
| Sect | 46 | `sectHall`, `sectHallSide`, `sectHallGreen`, `sectHallSideGreen`, `supremeHall`, `summitHall`, `summitPavilion`, `sectPavilion`, `sectPavilionGreen`, `sectDorm`, `sectDormGreen`, `scriptureTower`, `scriptureTowerGreen`, `mountainGate`, `innerGate`, `spanGate`, `spanGateGold`, `alchemyFurnace`, `swordStone`, `trialRing`, `artifactForge`, `beastYard`, `herbTrays`, `puppetBench`, `plantingBed`; 5 x `sectStair_...`; 16 x `sectSpan_...` |
| Stairs to places | 5 | ; 5 x `placeStair_...` |
| Farms, cabins, miners | 34 | `farmHouseA`, `farmHouseB`, `farmHouseC`, `farmHouseD`, `farmHouseE`, `cabinA`, `cabinB`, `cabinC`, `minerA`, `minerB`, `minerC`, `countryBarn`, `countryShed`, `countryStore`, `roadShrine`, `villageWall`, `villageGate`, `watchTower`, `mineMouth`, `fenceBamboo`, `woodPile`, `hayStack`, `sheaves`, `chopBlock`, `stoneQuern`, `fishRack`, `netRack`, `hideRack`, `oreHeap`, `oreCart`, `waterTrough`, `hitchRail`, `roadShelter`, `fisherBank` |
| Houses of Willowmere, Blackwind and Red Dust, and those lent to others | 24 | `wtBoardHouse`, `wtStoneHouse`, `wtLoftHouse`, `wtTallHouse`, `wtMerchantHall`, `wtEarthCottage`, `wtReedCottage`, `wtMarshHouseA`, `wtMarshHouseB`, `wtMarshHouseD`, `wtDustHouseA`, `wtDustHouseB`, `wtDustHouseD`, `wtDustHouseF`, `wtDustHouseG`, `wtDustCottage`, `wtDustLongHouse`, `wtDustDeepHouse`, `wtDustTallHouse`, `wtDustHall`, `wtDustShopLow`, `wtDustShopTall`, `wtShopLow`, `wtShopTall` |
| Gathering spots | 76 | `node_gather_...`, `node_mine_...`, `node_cut_...` |
| Secrets, seats and marks | 9 | `secretCairn`, `secretUrn`, `secretChest`, `secretBones`, `secretHollow`, `seatStone`, `markBand`, `wayMark`, `landStake` |
| Willowmere landmarks | 10 | `waterMill`, `silentMill`, `millWheel`, `stiltHouseA`, `stiltHouseB`, `lakePagoda`, `riceMother`, `rainStele`, `willowBough`, `sunkenFerry` |
| Soul Valley landmarks | 10 | `inwardCircle`, `stillPool`, `weepingStele`, `lastWordStone`, `soulGate`, `soulPavilion`, `ruinedYamen`, `emptyArmoury`, `bellTemple`, `starTerrace` |
| Frostpeak landmarks | 8 | `frostGate`, `icePavilion`, `hotSpring`, `frozenSage`, `thunderPine`, `blankStele`, `frozenBell`, `iceDen` |
| Caves and dens | 8 | `caveHermit`, `caveDen`, `caveSpring`, `sealedDoor`, `cavernMine`, `cavernSpring`, `cavernDen`, `cavernHermit` |
| Door leaves | 5 | `leafInn`, `leafSingle`, `leafDouble`, `leafHall`, `leafTea` |
| Small things of streets, yards and roads | 35 | `postLanternRed`, `postLanternCream`, `hangLanternRed`, `hangLanternCream`, `stoneLantern`, `bannerRed`, `bannerBlue`, `bannerOchre`, `bannerGreen`, `waterVat`, `treePit`, `pondSmall`, `pondLarge`, `stoneTable`, `stoneBench`, `potBlue`, `potClay`, `vegBed`, `grassA`, `grassB`, `teleportArray`, `ruinHall`, `ruinHut`, `waysideShrine`, `campTentA`, `campTentB`, `campFire`, `heavenAltar`, `pineSeat`, `palisade`, `ferryBoat`, `landingStage`, `slabWalk`, `slabWalkKerb`, `slabRest` |
| Walk-in copies and rooms | 206 | 73 buildings with a real doorway (`...Open`), 133 rooms (`...Room0` and on) |

The redrawn pieces and `secretStone` are pictured in `structures/changed.jpg`. Footprints are as before. The red rocks cost more triangles up close (one crag 652 before, 2,012 now;
the pair 6,036; the rock window 4,172), still well under the other landmarks (up to about 20,000).

## Built after the owner said yes, 2026-12-21

Recipes done and looked at from several sides (`structures/models-12-13-14.jpg`). **Not in the kit or in Unity yet**: `build.py -- --set fallen`, `fens` and `isles`.
The code and stories that go with them: `stories-models.md`.

| What | Model | How it is | Triangles up close, before and now |
| --- | --- | --- | --- |
| The Fallen God's hollow skull | `fallenGod` | Same outline and footprint. A way in under the ear (2.6 m wide, 2.8 m high), a stair inside, a shelf 6.8 m up with a mat, and the broken eye to look out of. Walked with a player-sized body in Blender from outside to the seat: nothing in the way, steepest slope 35 degrees (the player climbs 40), 2.3 m headroom at the least. No rain reaches the mat | 27,166, now 29,820 |
| The drowned town | `poolOfLights` | A ring of small lit houses, a pagoda, lamps and ten people, one looking up. The bed is 2.05 to 2.35 m down; the streets lie at 1.2 m, the highest lamp 0.27 m under the surface, the footings go into the bed | 5,802, now 11,206 |
| The figurehead | `pearlWreck` | A sea dragon's head at the bow, its bright nose about 0.1 m under the water, and a divers' stage beside it, 0.5 m over the water, to reach it from | 1,600, now 2,833 |

## Built at the owner's word "any work that can start now", 2026-12-22

Seen in Blender only, none of it in Unity.

| What | Model | How it is | Triangles up close, before and now |
| --- | --- | --- | --- |
| Letters on the Drowned Gate (Leviathan Coast) | `drownedGate` | Four on the lintel and three down each of the two front pillars, drawn in small shells, some missing. Each is a stroke short or a stroke out, so nobody can read the city's name. On the lintel alone the eaves hid them. No new way through and no new box | 2,052, now 9,027 (3,108 further off) |
| Where the two duellists stood (Ember Wastes) | `glassField` | Two rings where the glass ran up to them and froze, foot marks in ash inside, and each one's shadow behind. 2.35 m either side of the middle | 1,598, now 1,934 |

Pictures, day and night: `structures/gate-letters-glass-marks.jpg`.

**Rooms of their own for five sect halls** (`steamkit/guestrooms.py`, in the shared kit; pictures `structures/halls-new.jpg`). Until now each opened on Azure's hall of errands or lecture hall.
They use only colours the kit already has, so the shared colour sheet does not move. A hall asks for its room by a `use` word in its land's plan, which is in that land's sheet.

| Hall | `use` | Room | What is in it | Triangles |
| --- | --- | --- | --- | --- |
| Hundred Pills (Ember Wastes), great hall | `pillHall` | `sectHallRoom4` | one great furnace on a dais, eight small ones, pills laid out on a cloth | 18,004 |
| Hundred Pills, herb hall | `herbHall` | `sectHallSideRoom7` | four tall chests of small drawers, herbs hung to dry, sorting tables | 14,800 |
| Bell keepers (Frostpeak) | `bellHall` | `sectHallRoom5` | a bell in a red frame and the log that rings it, mats, a stove, two beds for the night watch | 8,402 |
| Nine Star (Soul Valley) | `starHall` | `sectHallSideRoom8` | a formation in the floor, nine blue lamps over it, the valley on a table with pins | 7,422 |
| Myriad Beast (Venom Jungle) | `beastHall` | `sectHallGreenRoom2` | tables to eat at, four straw stalls, perches, collars and bells, claw marks on the pillars | 12,693 |

**48 hidden finds**, each whole and searched (set `finds`, 96 props): `finds.md`. The five old pieces stay in the kit for any find without its own.

**The Kilnrow diggings' own cavern** (Red Dust, set `caves`, `cavern_kilnrow`, 26,948 triangles): red rock in round vaults held by two pillars, bricks drying under a shaft of daylight, an ochre and clay face, and a
cool vault of tall glazed jars. Until now its mouth opened on the Foothills' mine. Picture: `structures/mine-kilnrow.jpg` (Blender, looked at 2026-12-22; dim, as every cavern is there). How to put it in: `../regions/04-redDust.md`.
The caverns for six other lands are **not approved** and not built: `not-approved/`.

Put right on the way: every lamp in every cavern hung 20 cm under the end of its cord; now they meet (comes with the next shared kit). The river on the map table was drawn at one length and ran off every short table (two city rooms had it already).

## Waiting on the owner: not built

| What | Where asked | Advice in the sheet |
| --- | --- | --- |
| The Queen's Watcher standing up | sheet 8; decision 17 said later | later |
| A garden up in a tree for `hangingGarden` | sheet 11; decision 17 said later | later |
| Things for the story chains (the same cup, C4; the bells, C2) | sheets 6, 7, 9, 13 | after the single stories |
| Rooms in the Nine Star halls; outdoor benches for beast taming | sheets 10, 11 | not now |

## Not now, by the sheets' own word

Pale-clay pits (13), jade cutting (12), copper diggings (11), rooms in the Blood Moon halls and a bog-iron mine (clean-up). An arch in Mirage's own
sand stone is "a small Blender job later" (8). The amber pits are only a name (16).

## Needs Unity, not Blender

A mirror on `stillPool` (10); `turtleIsle` rising and falling (12); the hum of the swords and the bell's sound (7, 10); flowers growing on sand (8, 9); hard foam lines (9, 12);
the black blocks and red smears at Cloudpiercer (15).

## Proposed in `ASSETS-NEEDED.md`, asked for by no sheet: not built

Nothing is left here but caverns for six lands, which are not approved.

## Seen in the game, for a later round (lands 6 to 8, 2026-12-22)

- Right, before a search: `frostHollow`, `frostCairn`, `kunlunHollow`, `kunlunBones`, `kunlunCairn`, `sandBones`, `sandChest`, and the bell keepers' hall. Pictures: `unity/out/overhaul/n12-for-6-8/finds`.
- Not seen: `frostUrn` (in a dense wood, the camera saw only branches), and the searched look of all of them.
- **`sandUrn` stands inside the Queen's Watcher**, so nobody can see it. The builder's placing, not the model: `faults/finds-at-edge.patch` (drafted, not compiled) stands it by the searcher.
- **Paused by the owner, 2026-12-22. Still to do:** Blender's own pictures of 41 of the 48 finds, whole and searched (`structures/finds-1.jpg` to `finds-4.jpg`; `finds-5.jpg` is made), after building the `finds` set in a copy with the new
  sand and checking that its colour sheet did not move. The job is in `art/blender/out/_try/last_pics2.sh`; nothing starts by itself.
- **Drafted on paper, not built:** the raised granary one can go into, with its room, and the missing words for the halls of Venom and Soul Valley. Everything about them is in `insides.md`.
- **Also drafted on paper, not built:** a restaurant one can go into for Ember's city, with a dining floor, a counter and a kitchen (`insides.md`, "Ember's restaurant").
- The sand under `sandBones` and `sandUrn` was greyer than the ground: warmer in `finds.py` since, and it comes with the next `build.py -- --set finds`.
- The buried caravan's sand mounds (`dunes.py`) read as hard flat facets, paler than the sand round them.
- `sandColumns` stands at nine places in Mirage: one or two other ruins would help.

## Not checked

Nothing here was seen in Unity: the redrawn pieces and the nine new house sets have only been seen in Blender. Sizes and collision boxes of the redrawn pieces are unchanged in the code, except
the new stair, which has its own boxes. The rooms were checked by count, by one walk-in house a set and by 26 rooms of the shared kit, not one by one.
