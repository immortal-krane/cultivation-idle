# The houses in the Steam game

**Compiled outside Unity, not seen.** Nobody has opened Unity for this. Every line about what happens on screen is what it is written to do.

Nothing changes in the game until kinds of house are let in (`APPROVED_ROOMS`, `node scripts/ship-spots.mjs`): today the engine knows 0 of the 53, and answers nothing.

## What the player should notice, once they are in

- A pharmacy, a pill shop, a cloth shop and a weapon seller are different houses. The trade fits the wares on the shelves.
- A market stall answers by what lies on it.
- A house has its trade's piece in it: an anvil at the smith's, a whetstone at the weapon seller's. One to four pieces, against a free bit of wall.
- Wells, troughs, scarecrows, beds of greens, field edges and rings answer too.
- A stall answers with its keeper behind it too, in place of the town's market.
- Doors, hours and beds are as they were, and so are the people. In a house that has become something else (the table below) one of the family does its work: a doctor in the clinic, a cook and a waiter in the eatery, a master in the academy. By day they are at their post, at night in their own bed.

## How it works

| File | What it does |
| --- | --- |
| `Scripts/Core/HouseTrades.cs` | The word for every house, and the rule that deals a town its trades |
| `Scripts/Core/HouseKinds.cs` | One row for each thing of each kind: which furniture or mark of the room it is, or which model is put there |
| `Scripts/Core/HouseWork.cs` | One row for each kind: who works there, from when to when, at which thing, and who of a household fits |
| `Scripts/Game/Household.cs` (`Employ`) | Gives the work to somebody of the family, once the engine knows the house |
| `Scripts/Game/RoomThings.cs` | Asks the engine for a house's words in order and takes the first it knows |
| `Scripts/Game/RoomDress.cs` | Puts the pieces into a room, only once the engine knows the house |
| `Scripts/Game/StreetThings.cs` | Stalls and what stands outside |
| `Editor/HouseDeal.cs` | Deals, reads the approved houses, makes the pieces, writes the report |
| `unity/tools/house-kinds.mjs` | The check. `--rooms` and `--models` say more |

- **The deal.** Plans know only "shop" and "craft". The wares in the room limit the choice: jars mean a potter, a wine seller, a dealer in old things. Of those, each house gets what its town is shortest of, weighed by land and sort of town, never two alike side by side if it can be helped. No dice: the same plan gives the same town.
- **Who does the work.** Nobody new comes. It is one of those who stay at home by day; a neighbour with a living of their own keeps it. In a shop it is the keeper. Somebody else of the family then cooks. In a hall whose people have places of their own they stay there.
- **A word nobody knows** falls back: `weapons`, then `mixed`. A word whose kind is not let in does the same.
- **Where a shop's counter answers by itself, its keeper no longer opens the town's market.** Most counters have the market behind them. At the tailor, the bank, the courier and the shipyard it is at another thing in the same room (the cloth, the board, the map, the drawings).

## Still open

1. **Villages without a workshop.** Most plans outside the Foothills keep every plot as a home or a shop, so there is no smith to deal. The table below gives a few of them one.
2. **Nobody looks the part.** The doctor is somebody of the family and dressed like it. What they are is only in their object's name (`Inside: oldMan, the doctor`), not on the screen.
3. **A house with no bed has no family**, so nobody works in it, unless it is a hall with people of its own by day.
4. **Sound** still goes by the old words (`SoundRooms.cs`).

## Which houses become something new

74 proposals in `shared/world/house-kinds.json`. The build uses only ids that are in its `approved` list, which is empty. Houses in towns have no id of their own, so a proposal says which one: the largest, or the one nearest the centre or the edge, of a kind of house. The report names the one it took and what finds no place in it. Where there is none, nothing changes. 39 of the engine's words are only ever sent by these.

To approve: put the id into `approved`. Its kind must also be let into the engine.

**azureFoothills**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `azureFoothills:martialAcademy` | city, the largest of `resRichC`, `noble` | martialAcademy | The city holds the arena and sends its young people there; the largest private house is the one with a floor to drill on. |
| `azureFoothills:duelHall` | city, the largest of `cultivation` | duelHall | One of the halls that stand round the arena already. |
| `azureFoothills:examHall` | city, by the centre of `resRichA`, `noble` | examHall | Those who want to be something come to the city for the examination. |
| `azureFoothills:merchantGuild` | city, at the edge of `resRichA`, `resRichC`, `noble` | merchantGuild | By a gate, where the carts come in. |
| `azureFoothills:bountyOffice` | city, by the centre of `guard` | bountyOffice | The guards post the bounties as it is. |
| `azureFoothills:bath` | city, the largest of `resCommonC`, `home` | bath | Five hundred houses and nowhere to wash. |
| `azureFoothills:books` | city, by the centre of `resCommonH`, `home` | books | A scholar’s house, which has the shelves already. |
| `azureFoothills:propertyOffice` | city, by the centre of `resCommonA`, `home` | propertyOffice | It lets and sells the houses of the city. |
| `azureFoothills:warehouse` | merchant, at the edge of `res`, `home` | warehouse | The goods of the merchant town have to lie somewhere. |
| `azureFoothills:beastClinic` | hunter, the largest of `cabin`, `home` | beastClinic | Hunters’ dogs and what they bring home alive. |
| `azureFoothills:herbGarden` | mountainVillage, at the edge of `farmHouse`, `home` | herbGarden | The herbs of the foothills are grown up there. |
| `azureFoothills:stables` | farming, at the edge of `farmHouse`, `farm`, `home` | stables | The horses of the road stand with the farmers. |

**willowmere**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `willowmere:union` | willowmereTown, the largest of `wtMerchantHall`, `noble` | union | The crafts of the water town, under one roof. |
| `willowmere:washhouse` | willowmereTown, by the centre of `wtLoftHouse`, `wtTallHouse`, `home` | washhouse | By the canal, where they have always washed. |
| `willowmere:clan` | willowmereTown, at the edge of `wtMerchantHall`, `noble` | clan | An old family of the water town. |
| `willowmere:spiritKitchen` | willowmereTown, by the centre of `wtBoardHouse`, `home` | spiritKitchen | The rice of the land is the best there is. |
| `willowmere:landOffice` | willowmereTown, by the centre of `wtStoneHouse`, `home` | landOffice | Every dyke and paddy has an owner, and there are two maps. |
| `willowmere:ferry` | reedLanding, at the edge of `wt`, `home` | ferry | The boats start here. |
| `willowmere:hatchery` | goosewater, at the edge of `wt`, `home` | hatchery | The village of the geese. |

**redDust**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `redDust:debate` | redDustCity, by the centre of `resRich` | debate | In the heat of the day nothing is left but to talk. |
| `redDust:punishment` | redDustCity, at the edge of `guard`, `government` | punishment | The city of the edict keeps its rules on boards. |
| `redDust:pawnshop` | redDustCity, by the centre of `home` | pawnshop | Everybody comes through, and not everybody can pay for going on. |
| `redDust:camelYard` | caravanRest, the largest of `wtDust`, `home` | camelYard | The caravans rest here, and so do the camels. |
| `redDust:potteryWorkshop` | kilnrow, the largest of `wtDust`, `home` | potteryWorkshop | The row of kilns has nobody yet who sits at a wheel. |

**blackwindMarsh**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `blackwindMarsh:daoPavilion` | the place `reedmoorPavilion` | daoPavilion | The pavilion over the water, where everybody ends up in the evening. |
| `blackwindMarsh:beastClinic` | reedmoor, at the edge of `wtMarsh`, `home` | beastClinic | Eels, buffaloes and whatever bit them. |
| `blackwindMarsh:ferry` | eelmarket, at the edge of `wtMarsh`, `home` | ferry | From the eel market the only way on is by boat. |

**emberWastes**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `emberWastes:alchemyShop` | cinderforge, by the centre of `noble`, `home` | alchemyShop | The Hundred Pills sell what they do not keep. |
| `emberWastes:silentCells` | cinderforge, at the edge of `guard`, `government` | silentCells | A stone house that is cool inside, which some call a mercy. |
| `emberWastes:artifacts` | cinderforge, the largest of `craft`, `home` | artifacts | The best fire of all the lands. |
| `emberWastes:bath` | coolingFord, by the centre of `wtDust`, `home` | bath | Where the water meets the warm ground. |
| `emberWastes:forge` | slagfoot, the largest of `wtDust`, `home` | forge | The smelter stands beside it and the village has no smith. |

**frostpeak**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `frostpeak:temple` | the place `bellTemple` | temple | The Bell of Frostpeak hangs in it, and nobody can light a stick of incense there. |
| `frostpeak:drillHall` | frostmarch, the largest of `hmFrostHall`, `hmFrostLongHouse`, `home` | drillHall | The hold trains its own guards. |
| `frostpeak:cell` | frostmarch, at the edge of `hmFrostDeepHouse`, `home` | cell | A quiet cell to let, for those who come for the cold. |
| `frostpeak:bath` | warmwater, by the centre of `hmFrost`, `home` | bath | The village is named after its spring. |
| `frostpeak:forge` | coldforge, the largest of `hmFrost`, `home` | forge | It has the name and the ore heaps, and no smith. |

**kunlun**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `kunlun:trial` | ramstone, the largest of `hmKunlunHall`, `home` | trial | Who wants to climb has to show something first. |
| `kunlun:warehouse` | ramstone, at the edge of `hmKunlunLongHouse`, `home` | warehouse | Cut stone and ramstone, waiting for a cart. |
| `kunlun:stables` | hornfold, at the edge of `hmKunlun`, `home` | stables | The village lives by what has horns or hooves. |
| `kunlun:retreat` | underfall, at the edge of `hmKunlunCottage`, `home` | retreat | One sits well beside a waterfall. |

**mirageSands**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `mirageSands:merchantGuild` | ninewells, the largest of `hmMirageHall`, `noble`, `home` | merchantGuild | Nine wells, and nine caravans at them. |
| `mirageSands:appraisal` | ninewells, by the centre of `hmMirageDeepHouse`, `home` | appraisal | What is dug out of the sand has to be looked at by somebody. |
| `mirageSands:glasshouse` | glasswind, at the edge of `hmMirage`, `home` | glasshouse | They blow glass here, and something green has been put behind it. |
| `mirageSands:camelYard` | saltferry, at the edge of `hmMirage`, `home` | camelYard | The salt goes on by camel. |

**leviathanCoast**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `leviathanCoast:ferry` | tidewatch, at the edge of `hmCoastLongHouse`, `home` | ferry | The boats to the islands. |
| `leviathanCoast:spiritKitchen` | tidewatch, by the centre of `hmCoastHouse`, `home` | spiritKitchen | Whatever the sea gave that morning. |
| `leviathanCoast:messenger` | gullwatch, at the edge of `hmCoast`, `home` | messenger | The last house with news of the ships. |
| `leviathanCoast:terraceGarden` | dewfield, at the edge of `hmCoast`, `home` | terraceGarden | The one village of the coast where something grows. |

**soulValley**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `soulValley:ancestralHall` | lanternRest, the largest of `hmSoulHall`, `noble`, `home` | ancestralHall | In this valley the dead have more visitors than the living. |
| `soulValley:paperMaker` | lanternRest, by the centre of `hmSoulHouse`, `home` | paperMaker | Lanterns, talismans and paper money: it all begins with a vat. |
| `soulValley:terraceGarden` | plumbank, at the edge of `hmSoul`, `home` | terraceGarden | The plums, and beds between them. |

**venomJungle**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `venomJungle:alchemyShop` | nineleaf, by the centre of `hmJungleDeepHouse`, `home` | alchemyShop | Whoever lives with poison sells the cure. |
| `venomJungle:beastClinic` | nineleaf, at the edge of `hmJungle`, `home` | beastClinic | Snakebite, both ways. |
| `venomJungle:herbGarden` | fernwater, at the edge of `hmJungle`, `home` | herbGarden | Everything grows here, and here it does so on purpose. |
| `venomJungle:hatchery` | mistpen, at the edge of `hmJungle`, `home` | hatchery | The village of the pens. |

**thousandIsles**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `thousandIsles:daoPavilion` | the place `lotusPavilion` | daoPavilion | On the water, with lotus all round. There is no better place to lose an argument. |
| `thousandIsles:guestCourt` | pearlhaven, the largest of `hmIslesHall`, `noble`, `home` | guestCourt | For guests who come for the pearls and stay for the view. |
| `thousandIsles:jewellery` | pearlhaven, by the centre of `hmIslesHouse`, `home` | jewellery | Where else, if not here. |
| `thousandIsles:netShop` | netmend, by the centre of `hmIsles`, `home` | netShop | The name says it. |

**ghostlightFens**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `ghostlightFens:lanternMaker` | the place `lampHall` | lanternMaker | It is the lamp makers’ hall already, and nobody makes a lamp in it. |
| `ghostlightFens:bountyOffice` | lampwick, by the centre of `hmFens`, `home` | bountyOffice | People get lost in the fens, and somebody has to look for them. |
| `ghostlightFens:ferry` | paleford, at the edge of `hmFens`, `home` | ferry | The ford is pale, and deep in the spring. |

**fallenBattlefield**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `fallenBattlefield:doctor` | the place `war53` | doctor | The mourners’ pavilion has beds, and somebody comes by with bandages. |
| `fallenBattlefield:antiqueShop` | bannersRest, by the centre of `hmField`, `home` | antiqueShop | What the pickers find, and what they say it is. |
| `fallenBattlefield:drillHall` | ironLine, the largest of `hmField`, `home` | drillHall | The line that was held is still drilled on. |

**cloudpiercer**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `cloudpiercer:seclusion` | the place `hermitage` | seclusion | The hermit’s hut over the drop. He is there less often than one thinks. |
| `cloudpiercer:temple` | the place `westCell` | temple | The monks’ west hall, with a bowl and a bell for whoever climbed so far. |
| `cloudpiercer:cultivationChamber` | cloudsaddle, at the edge of `hmCloudDeepHouse`, `home` | cultivationChamber | The qi is thin air and good, and rooms are to let. |
| `cloudpiercer:mews` | cloudsaddle, at the edge of `hmCloudLongHouse`, `home` | mews | For the cranes, which carry people from here. |
| `cloudpiercer:terraceGarden` | saddlefields, at the edge of `hmCloud`, `home` | terraceGarden | Fields as wide as a door, one over the other. |

**southernWilds**

| Id | Where | Becomes | Why |
| --- | --- | --- | --- |
| `southernWilds:beastNursery` | redcordWatch, the largest of `hmWildsLongHouse`, `home` | beastNursery | What is orphaned in the wilds is brought here. |
| `southernWilds:bountyOffice` | redcordWatch, by the centre of `hmWildsHall`, `home` | bountyOffice | The red cord hangs on whatever is wanted. |
| `southernWilds:hatchery` | reedmere, at the edge of `hmWilds`, `home` | hatchery | Eggs from the reeds, and a warm stone. |

## Models

`node unity/tools/house-kinds.mjs --models` gives this list from the code. A missing model is not an error: the stand-in is used and the build report says so. Once a model of that name is in the kit, the next build takes it.

**Made, but not in `kit.json` yet.** The world builder reads only `kit.json`. These sets have to be joined first (`build.py -- --set <name>`), or their pieces are missing too: `smallthings` (anvil, openBook, cupShelf, scoreWall, seatCushion, slotJar), `twolands` (potterWheel, potRack, boatBench, weaveFrame, kilnFire, glazeBench, oldJars, beanJar, lostShelf, oldCoinBowl), `wildsouth` (woodenArmsRack, strawSoldier, armourScarecrow, contractShrine, stickRack), `wildmire` (noviceShelf, atticLadder), `pillsect` (pillYardFurnace, pillDryingRack), `beastsect` (beastHayRack, beastLogTrough), `wildnorth` (robeMenderBench), `lampsect` (lampStele), `willowhall` (gateBell), `thundersect` (thunderStrikingPost).

**There already, under another name**

| Asked for | Is |
| --- | --- |
| potter's wheel, kiln door | `potterWheel`, `kilnFire` (`limeKilnDoor` is a bare door) |
| guest book, book on a stand | `openBook` |
| armour stand | `armourScarecrow` |
| rack beside the ring | `woodenArmsRack` |
| posts, ring, ranking | `strawSoldier`, `thunderStrikingPost`; `trialRing`, `stoneRing`, `duelStand`; `scoreWall` |
| tiered benches, benches | `stoneBench` |
| jar of question slips | `slotJar` |
| tall dark stone | `lampStele` |
| boat on the slip | `boatBuild1` to `boatBuild5`, outside |

**Can be put together from pieces**

| Name in the code | From | Stands in now |
| --- | --- | --- |
| `vatRow` | three `dyeVatBlue` in brown | `oldJars` |
| `nailBoard`, `questionPost`, `roadMap`, `drawingBoard` | `noticeBoard`, narrower, with other sheets | `noticeBoard` |
| `nameBoards` | `scoreWall` with small boards | `scoreWall` |
| `pillCabinet`, `pigeonholes`, `sutraChest` | the drawers and chest of `furniture.py`, as pieces of their own | `noviceShelf`, `cupShelf` |
| `northTable`, `fineBench`, `rostrum` | the desk of `furniture.py` | `teaTable`, `glazeBench`, `openBook` |
| `paperRopes`, `towelRack`, `saddleWall`, `toolWall` | `pillDryingRack` and `stickRack` with other things on them | the same |
| `planingBench`, `timberStack`, `hullOnSlip` | `boatBench`, `woodPile`, `boatBuild1` made small | `boatBench`, `woodPile` |
| `beastFence`, `horseBox`, `hayLoft` | `hitchRail`, rails and `beastHayRack` | `goodsBaskets`, `hitchRail`, `beastHayRack` |
| `fishSlab`, `fishWall`, `mooringRopes` | `stoneBench` and `fishRack`; `netRack` and `fortyKnots` | `goodsMat`, `fishRack`, `netRack` |
| `nineBowls`, `eggBasket`, `questionJar`, `answerStone` | small jars, a basket, `slotJar`, `lampStele` | `beanJar`, `goodsBaskets`, the same |

**Has to be made**, those that carry a scene first

1. `strongCage` (bank, strongroom), `counterGrille` (pawnshop), `ticketWindow` (ferry): now a pile of crates.
2. `seatedFigure` (shrine; five kinds of it), now `contractShrine`.
3. `townModel` (property) and `sandTray` (formations): now a tea table.
4. `warmPool` (bathhouse), now a water vat. A real bath needs a room of its own.
5. `whetstone`, `jadeWheel`, `goldScales`, `crucible`, `threadBox`, `pulpVat`.
6. `qiLever`, `storyStage`, `ropedStair`.
7. Animals of the stable and the nursery: a camel, a goat, a grey horse, a wolf cub. Those are creatures, not kit pieces, so the owner decides.

## To try in Unity, in this order

1. The project opens with no red lines.
2. Join the ten sets, then build one land, the Foothills. Read the report: `houses:` (each town's mixture), `pieces:` (what is missing), `insides:` as before.
3. With nothing let in: walk through three shops, a home and the market. All must be as it was, with nothing new in any room.
4. Let in `shop`, `stall`, `smithy` and `home` alone. A cloth shop, a jar shop and a mixed shop must say different things. Buy something at a counter: is the market there?
5. Look at the pieces in a room: does one stand in a doorway, before a window, on the stair or in somebody's way? Look in a mirrored house too, and upstairs.
6. A stall with and without its keeper, by day and after hours.
7. A well, a scarecrow and a field's edge. Do they speak up too often while one only walks by? If so, shorten `reach` in `HouseDeal.StreetTile`.
8. Let in the trades (`alchemist`, `weaponShop`, `tailor`, `clinic` and the rest) and walk one street of Cloudrest from end to end. Do the trades feel like a street?
9. Approve two proposals, `azureFoothills:bath` and `azureFoothills:bountyOffice`, and look whether the house it took is a good one. Go in at noon and at midnight: does the bath keeper stand by the towels, facing the right way, and lie in bed at night? Is the rest of the family still there?
10. Time the walk up to a house: the pieces are looked for as its room comes in (0.1 ms on average, 10 ms in the largest hall, measured on .NET, not in Unity).
