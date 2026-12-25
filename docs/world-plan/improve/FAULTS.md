# What the checks found in the world’s content

Written from `src/steam/checks/`. The tests say it live, so this is a picture of 24 December 2026, late, while the lands’ files were still being written. Strike a line when its test is green.

Everything that is written can be reached by somebody: with all lands and all houses in the game no task, topic, person, hidden thing, floor or depth waits for something that never comes (`reach.test.ts`). What is wrong is of four kinds, and there is one page of the towns.

## 1. Topics that are learned and used nowhere

33 topics. What would mend each: one line, question, text, depth or floor somewhere with `when: [{ knows: '<id>' }]`, best in another land. Test: `reach.test.ts`, "every topic that is learned is of use somewhere".

- **azureFoothills** (1): `azureTrial.sand` (What a fight looks like before it)
- **cloudpiercer** (2): `oldCloudsaddle.drying` (How a cistern goes dry), `sunkenStream.echo` (How wide a dark room is)
- **emberWastes** (4): `throat.standing` (How to stand beside something large), `pillSick.bench` (Who is worst off), `pillTesting.fly` (How a poison is told by looking), `townEmberhook.claws` (Which sting to fear)
- **fallenBattlefield** (1): `orderOfTheLevelGrave.quiet` (Why they get up)
- **frostpeak** (2): `nineHundredthStep.weight` (How a weight is carried), `townPinewatch.wood` (What a tree says when one knocks)
- **leviathanCoast** (4): `weighingHouse.sea` (How the sea ages a thing), `townDewfield.sweet` (Sweet water on salt), `townStoneshelf.dry` (What a stone is when it is dry), `townGullwatch.last` (Why a look-out writes down the gulls)
- **mirageSands** (9): `nineChainKiln.no` (How one says no to a kind voice), `redAwningPeople.lip` (How a camel says that there is water), `courtOfSmallFoxes.two` (Which of two foxes is there), `waterUnderTheSand.knocks` (What the two keepers say on the pipe), `diggersCamp.fakes` (How an old pot is told from a new one), `diggersCamp.reading` (Where writing in a ring begins), `townNinewells.packing` (What goes into the bag last), `townNinewells.taste` (What each of the nine wells tastes of), `townGlasswind.sorts` (What sand will be)
- **soulValley** (3): `lampInner.dreaming` (How to know a dream from inside), `lampCraft.walker` (How not to frighten somebody in the dark), `lampNeedles.thread` (Where a soul comes loose)
- **southernWilds** (2): `herdersCount.years` (How to read a year from its stone), `hallOfSharedBreath.speech` (What a beast says first)
- **thousandIsles** (4): `unlitSteps.dark` (How one steers without a light), `lampNobodyLit.lights` (How ships’ lights are read), `tenThousandWings.own` (One’s own among ten thousand), `townPearlhaven.pearls` (How a pearl is told from a pretty thing)
- **willowmere** (1): `ninePaddleLanding.marks` (What a crate says from outside)

## 2. Names of our own months

What would mend each: a season, or a count of days or weeks. Test: `wording.test.ts`, "every word as it is written".

- a book of the houses, `rooms/drafts/learningBooks.ts` line 62: "how the bush will be in June"
- `soulValley:starGarden`: April
- `soulValley:starLibrary.hedges`: June

## 3. One land in the game and the rest not

Nothing that has a yes may want, or point to, what has none. Test: `approval.test.ts`. What merely never shows is not counted. Two ways to mend it, and the first mends nearly all at once:

- **Let the lands into the game in an order.** Willowmere, the Red Dust and the Azure Cloud Foothills give the small goods that the others ask for (cane, reed, wax, honey, clay, resin, rope). With those three in the game first, no other land wants goods that nothing gives.
- **Or give each land what it asks for**, by a thing to gather or a maker of its own.

`waitsFor` in `src/steam/spots/list.ts` looks at tasks and keepsakes only. It should tell of topics, books, depths, floors and goods as well, so that whoever adds a yes reads it before it ships.

### azureFoothills (10)

- Goods that nothing in this land gives, wanted in 6 places: `boat_plank` (cloudpiercer, leviathanCoast, willowmere), `furn_caneBasket` (willowmere), `ironwood` (leviathanCoast), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `plain_antidote` (thousandIsles, venomJungle, willowmere), `spirit_clay` (ghostlightFens, willowmere), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun). Wanted by: azureSeclusion.steps, blueBowlKiln.hum, townCloudrest.joinery, townCloudrest.pharmacy, townHunter.arrows, townMerchant.short.
- `azureFoothills:azureSeclusion.shutIn depths[3]` waits for `{did:azureFoothills:azureSeclusion.steps}`
- `azureFoothills:blueBowlKiln.fourth` waits for `{knows:emberWastes:pillTerraces.terraceFire}`
- `azureFoothills:coldPineHollow.green` leaves something for `willowmere:rainCupSpring`
- `azureFoothills:halfwayKettle.kettle` leaves something for `redDust:underArchMarket`

### blackwindMarsh (13)

- Goods that nothing in this land gives, wanted in 9 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `crab_pot` (willowmere), `furn_caneBasket` (willowmere), `furn_caneBlind` (willowmere), `furn_waxCandle` (azureFoothills, fallenBattlefield, thousandIsles), `hand_net` (thousandIsles, venomJungle, willowmere), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `plain_antidote` (thousandIsles, venomJungle, willowmere), `spirit_grass_extract` (azureFoothills, cloudpiercer, redDust), `thin_cane` (willowmere), `venom_extract` (emberWastes). Wanted by: bogIronDiggings.forge, poisonEatersRaft.pots, townEelmarket.nets, townWickhamlet.bench.
- `blackwindMarsh:clearwaterEye.flask` leaves something for `redDust:bittersweetVale.geng`
- `blackwindMarsh:moonGate.no` leaves something for `soulValley:starGate.rulin`
- `blackwindMarsh:quietLoomHouse.weave` leaves something for `cloudpiercer:quSilkCourt.min`
- `blackwindMarsh:stubbornHollow.table` leaves something for `fallenBattlefield:dogsOfTheLeftWing.mouth`

### cloudpiercer (18)

- Goods that nothing in this land gives, wanted in 10 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `boat_sail` (blackwindMarsh, cloudpiercer, thousandIsles), `hardwood_staff` (southernWilds), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `spirit_spring_water` (venomJungle), `twisted_rope` (blackwindMarsh, frostpeak, kunlun), `wine_jar` (azureFoothills, ghostlightFens, willowmere), `wine_plum_year` (cloudpiercer, willowmere), `wine_yeast` (azureFoothills, willowmere), `woven_silk` (blackwindMarsh, redDust, soulValley). Wanted by: apesWinery.ninthVat, dewGarden.still, quSilkCourt.looms, townPinegate.pit, townPinegate.yard, townSaddlefields.jar, townStarsilver.draw.
- `cloudpiercer:cloudfall.inside depths[2]` waits for `{knows:frostpeak:templeOfTheFallingWater.falling}`
- `cloudpiercer:cloudfall.ledge` leaves something for `leviathanCoast:womanWhoFishesWithoutALine`
- `cloudpiercer:lowcloudLanding.declare` leaves something for `frostpeak:politeToll.gu`
- `cloudpiercer:needleRoost.flight` leaves something for `emberWastes:ashCraneRookery.que`
- `cloudpiercer:needleRoost.scar` is an animal that nobody can look after
- `cloudpiercer:oldCloudsaddle.door` leaves something for `kunlun:wellDiggersHouse.ma`
- `cloudpiercer:quSilkCourt.loom` leaves something for `blackwindMarsh:quietLoomHouse.baosi`
- `cloudpiercer:townSaddlefields.uncle` waits for "cloudpiercer:townSaddlefields.jar", which can never be done

### emberWastes (17)

- Goods that nothing in this land gives, wanted in 8 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `honeyed_rice` (azureFoothills), `jar_seal` (azureFoothills), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pale_honey` (azureFoothills), `plain_antidote` (thousandIsles, venomJungle, willowmere), `pressed_paper` (emberWastes, soulValley), `rice_vinegar` (azureFoothills, soulValley, willowmere), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun), `wine_jar` (azureFoothills, ghostlightFens, willowmere). Wanted by: leeward.blend, leeward.ship, pillGate.store, pillSick.shelf, salamandersEmberTomb.coolBook, townCinderforge.stairs, townEmberhook.venoms, townSaltash.sheds.
- `emberWastes:ashCraneRookery.leaving` leaves something for `blackwindMarsh:threeChimneys.chimneys`
- `emberWastes:ashPaintersHouse.wall` leaves something for `frostpeak:painterOfOneMountain.hao`
- `emberWastes:ashenWanderersFire.hunter` leaves something for `fallenBattlefield:orderOfTheLevelGrave.field`
- `emberWastes:ashenWanderersFire.hunter` leaves something for `fallenBattlefield:shrineOfBothArmies.altars`
- `emberWastes:falseLightShore.two` leaves something for `thousandIsles:keelrest.she`
- `emberWastes:leeward.batch` leaves something for `thousandIsles:isleWithNoName.grandmother`
- `emberWastes:salamandersEmberTomb.teaching depths[1]` waits for `{studied:emberWastes:salamandersEmberTomb.coolBook}`
- `emberWastes:throat.nine` leaves something for `mirageSands:nineChainKiln.hao`
- `emberWastes:warmSnowHermitage.quiet` leaves something for `frostpeak:templeOfTheFallingWater.cook`

### fallenBattlefield (9)

- Goods that nothing in this land gives, wanted in 6 places: `beast_hide_robe` (azureFoothills, frostpeak, southernWilds), `boat_lantern` (cloudpiercer, mirageSands, southernWilds), `boat_pitch` (leviathanCoast, southernWilds, thousandIsles), `furn_cushion` (azureFoothills, cloudpiercer, frostpeak), `furn_lantern` (frostpeak, kunlun, mirageSands), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun). Wanted by: houseOfTheNinthWick.lamps, quarrelsEndFord.store, townBannersRest.house, townBannersRest.straps.
- `fallenBattlefield:letterCart.three` leaves something for `redDust:templeOfUndeliveredLetters`
- `fallenBattlefield:parleyTable.message` leaves something for `emberWastes:warmSnowHermitage.shaoyan`
- `fallenBattlefield:parleyTable.message` leaves something for `venomJungle:envoysTomb.shelf`

### frostpeak (11)

- Goods that nothing in this land gives, wanted in 6 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `furn_clayBowlWhole` (azureFoothills, ghostlightFens), `honey_salve` (azureFoothills, blackwindMarsh), `minor_healing_pill` (azureFoothills, emberWastes, kunlun), `mountain_plum` (cloudpiercer, soulValley, southernWilds), `pale_honey` (azureFoothills), `xuan_sheet` (ghostlightFens, soulValley). Wanted by: hollowOfTheXiong.crate, lotusSteps.kitchen, redSnow.bench, thunderCells.kitchen, thunderCells.under, townWarmwater.five.
- `frostpeak:courtOfTheKangFamily.cousins` leaves something for `southernWilds:tentsOfLongGrass`
- `frostpeak:hollowOfTheXiong.carve` leaves something for `mirageSands:duneThatRuns.kuai`
- `frostpeak:kiteJump.line` leaves something for `cloudpiercer:nineGaps.shuo`
- `frostpeak:lotusSteps.bed` leaves something for `cloudpiercer:stillrainMonastery.sheng`
- `frostpeak:manWithThePaperUmbrella.rains` leaves something for `willowmere:rainCupSpring`

### ghostlightFens (18)

- Goods that nothing in this land gives, wanted in 13 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `boat_lantern` (cloudpiercer, mirageSands, southernWilds), `boat_pitch` (leviathanCoast, southernWilds, thousandIsles), `crab_pot` (willowmere), `furn_clayCups` (azureFoothills, ghostlightFens, mirageSands), `furn_lantern` (frostpeak, kunlun, mirageSands), `furn_waxCandle` (azureFoothills, fallenBattlefield, thousandIsles), `goose_feather` (frostpeak, thousandIsles, willowmere), `hand_net` (thousandIsles, venomJungle, willowmere), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `rice_vinegar` (azureFoothills, soulValley, willowmere), `smoked_perch` (azureFoothills, blackwindMarsh, leviathanCoast), `soul_essence` (soulValley), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun). Wanted by: candleCellar.dips, candleCellar.pale, eelward.smoke, marketOfTheSnuffedLamp.swap, townLastLight.nets, townTallowEnd.dips, townTallowEnd.house, whitepan.bowls.
- `ghostlightFens:dryFoot.boots` leaves something for `redDust:lastCoolWell`
- `ghostlightFens:marketOfTheSnuffedLamp.memory` leaves something for `redDust:honestThieves.court`
- `ghostlightFens:paperProcession.walk` leaves something for `soulValley:lanternVixenWood.shrine`
- `ghostlightFens:paperProcession.walk` leaves something for `soulValley:palewater.pearl`
- `ghostlightFens:whitepan.wheel` leaves something for `soulValley:wickhouse.suyun`

### kunlun (15)

- Goods that nothing in this land gives, wanted in 5 places: `furn_caneMat` (blackwindMarsh, southernWilds, willowmere), `honey_salve` (azureFoothills, blackwindMarsh), `honeyed_rice` (azureFoothills), `pale_honey` (azureFoothills), `plain_antidote` (thousandIsles, venomJungle, willowmere), `rice_vinegar` (azureFoothills, soulValley, willowmere), `thin_cane` (willowmere). Wanted by: brineSpring.knives, ramWithTheMedicineBag.pouch, townHornfold.basket, townUnderfall.ladle.
- `kunlun:douIronWoolClan.spin` leaves something for `frostpeak:fourthWall.sergeant`
- `kunlun:nightWinch.choose` leaves something for `blackwindMarsh:ferrymensRopeShrine.ropes`
- `kunlun:nightWinch.choose` leaves something for `cloudpiercer:lowcloudLanding.xi`
- `kunlun:ropeBasketLibrary.second` leaves something for `cloudpiercer:undercliff.fei`
- `kunlun:sealedAbode.nine` is a book that nobody can take down
- `kunlun:sealedAbode.shelf floors[1]` waits for `{knows:soulValley:ninefoldArrayField.ninefold}`
- `kunlun:shrineToWhoeverIsNext.stick` waits for rank 2 in bamboo, which nobody can reach
- `kunlun:struckTable.prints depths[1]` waits for `{knows:frostpeak:listeningBladeRetreat.listening}`
- `kunlun:westDoor.breath` leaves something for `soulValley:ninefoldArrayField.geng`
- `kunlun:westDoor.sill depths[1]` waits for `{knows:cloudpiercer:nineGaps.wind}`

### leviathanCoast (16)

- Goods that nothing in this land gives, wanted in 9 places: `beast_feed` (azureFoothills, emberWastes, leviathanCoast), `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `boat_sail` (blackwindMarsh, cloudpiercer, thousandIsles), `crab_pot` (willowmere), `furn_clayCups` (azureFoothills, ghostlightFens, mirageSands), `hand_net` (thousandIsles, venomJungle, willowmere), `lake_crab` (southernWilds, willowmere), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `plain_antidote` (thousandIsles, venomJungle, willowmere), `rice_vinegar` (azureFoothills, soulValley, willowmere), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun). Wanted by: driftrow.street, townRibstead.bench, townSaltgrass.pans, townStoneshelf.trade, townTidewatch.loft, townTidewatch.quay.
- `leviathanCoast:driftrow.names` leaves something for `thousandIsles:keelrest.she`
- `leviathanCoast:manWhoOwesABoat.float` leaves something for `southernWilds:brokenOathCove.mei`
- `leviathanCoast:shedSkins.ducks` leaves something for `ghostlightFens:craneFlats.qu`
- `leviathanCoast:shelteredGarden.key` leaves something for `kunlun:unswornHouse`
- `leviathanCoast:shipOnTheHill.cargo` leaves something for `redDust:underArchMarket.ou`
- `leviathanCoast:standingWater.far` leaves something for `thousandIsles:ninePosts.tan`
- `leviathanCoast:womanWhoFishesWithoutALine.sit` leaves something for `venomJungle:greenEye.angler`

### mirageSands (14)

- Goods that nothing in this land gives, wanted in 9 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `furn_caneBasket` (willowmere), `furn_clayCups` (azureFoothills, ghostlightFens, mirageSands), `furn_clayLamp` (azureFoothills, ghostlightFens, mirageSands), `furn_clayVase` (azureFoothills, ghostlightFens, willowmere), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pressed_paper` (emberWastes, soulValley), `spirit_clay` (ghostlightFens, willowmere), `spirit_clay_jar` (ghostlightFens), `wine_jar` (azureFoothills, ghostlightFens, willowmere). Wanted by: diggersCamp.tiny, townPottersShade.clay, townPottersShade.shelf, yongsha.daybook.
- `mirageSands:courtOfSmallFoxes.word` leaves something for `soulValley:lanternVixenWood.vixen`
- `mirageSands:diggersCamp.night` leaves something for `fallenBattlefield:pickersRow.ren`
- `mirageSands:duneThatRuns.dust` leaves something for `fallenBattlefield:letterCart.xin`
- `mirageSands:yongsha.kitchen` is a book that nobody can take down
- `mirageSands:yongsha.library floors[2]` waits for `{knows:ghostlightFens:conventOfWrittenNames.script}`

### redDust (34)

- Goods that nothing in this land gives, wanted in 18 places: `beast_hide_robe` (azureFoothills, frostpeak, southernWilds), `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `boat_plank` (cloudpiercer, leviathanCoast, willowmere), `cinnabar_ink` (emberWastes, redDust), `goose_feather` (frostpeak, thousandIsles, willowmere), `hand_net` (thousandIsles, venomJungle, willowmere), `hardwood_staff` (southernWilds), `hemp_robe` (blackwindMarsh, frostpeak, thousandIsles), `honey_salve` (azureFoothills, blackwindMarsh), `ironwood_arrow` (azureFoothills, frostpeak, leviathanCoast), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pale_honey` (azureFoothills), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `plain_antidote` (thousandIsles, venomJungle, willowmere), `rice_vinegar` (azureFoothills, soulValley, willowmere), `roof_tile` (azureFoothills, ghostlightFens, willowmere), `spirit_clay` (ghostlightFens, willowmere), `spirit_clay_jar` (ghostlightFens), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun), `wine_jar` (azureFoothills, ghostlightFens, willowmere). Wanted by: arrowOrchard.fletching, bittersweetVale.drying, bittersweetVale.pharmacy, lastCoolWell.road, townCinnabarCut.mill, townKilnrow.contracts, townKilnrow.tiles, townMapleford.looms, twinRopes.walk, winterFursCamp.hides.
- `redDust:arrowOrchard.volley` leaves something for `soulValley:fieldOfStoppedArrows.archer`
- `redDust:compassThatWillNotSettle.noon` leaves something for `soulValley:ninefoldArrayField.geng`
- `redDust:dryAqueduct.water` leaves something for `venomJungle:verdigrisCut`
- `redDust:dustwheelCircle.mare` leaves something for `southernWilds:tentsOfLongGrass.eji`
- `redDust:ironAbacusHall.booth` leaves something for `emberWastes:emberVents.luo`
- `redDust:ironAbacusHall.kang` leaves something for `frostpeak:courtOfTheKangFamily.yi`
- `redDust:ironAbacusHall.mirrors` leaves something for `mirageSands:redAwningPeople.cousin`
- `redDust:mapMendersRoof.roof` leaves something for `thousandIsles:isleWithNoName`
- `redDust:redOrgan.swifts` leaves something for `emberWastes:leeward.luoluo`
- `redDust:templeOfUndeliveredLetters.dumpling` leaves something for `mirageSands:houseOfUnpouredGlass.cook`
- `redDust:templeOfUndeliveredLetters.post` leaves something for `blackwindMarsh:dryBoot.guard`
- `redDust:templeOfUndeliveredLetters.wool` leaves something for `kunlun:douIronWoolClan.hong`
- `redDust:townMapleford.blue` leaves something for `blackwindMarsh:quietLoomHouse.qiao`
- `redDust:zhuoFamilyVinegarCourt.brothers` leaves something for `thousandIsles:schoolOfNineSails.bing`
- `redDust:zhuoFamilyVinegarCourt.jar` leaves something for `frostpeak:politeToll.cook`
- `redDust:zhuoFamilyVinegarCourt.jar` leaves something for `mirageSands:houseOfUnpouredGlass.cook`

### soulValley (21)

- Goods that nothing in this land gives, wanted in 17 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `boat_lantern` (cloudpiercer, mirageSands, southernWilds), `furn_clayLamp` (azureFoothills, ghostlightFens, mirageSands), `furn_lantern` (frostpeak, kunlun, mirageSands), `furn_waxCandle` (azureFoothills, fallenBattlefield, thousandIsles), `honey_salve` (azureFoothills, blackwindMarsh), `honeyed_rice` (azureFoothills), `pale_honey` (azureFoothills), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `pine_soot_inkstick` (emberWastes, southernWilds), `soul_calming_incense` (soulValley), `thin_cane` (willowmere), `wine_jar` (azureFoothills, ghostlightFens, willowmere), `wine_yeast` (azureFoothills, willowmere). Wanted by: houseOfDou.kitchen, lampCraft.walkers, lampWard.keys, palewater.ink, townLampfold.shed, townPlumbank.cellar, wickhouse.lamps, wickhouse.yard.
- `soulValley:lanternVixenWood.guests` leaves something for `mirageSands:courtOfSmallFoxes`
- `soulValley:moonOrchidCourt.bed` leaves something for `redDust:bittersweetVale.geng`
- `soulValley:nettleGlen.notes` leaves something for `venomJungle:leechDoctorsOfTanglehouse.lian`
- `soulValley:palewater.sheet` leaves something for `ghostlightFens:conventOfWrittenNames.mo`

### southernWilds (37)

- Goods that nothing in this land gives, wanted in 29 places: `blue_clay` (azureFoothills, ghostlightFens, willowmere), `boat_pitch` (leviathanCoast, southernWilds, thousandIsles), `boat_plank` (cloudpiercer, leviathanCoast, willowmere), `boat_sail` (blackwindMarsh, cloudpiercer, thousandIsles), `cinnabar_inkstick` (redDust), `crab_pot` (willowmere), `furn_caneBasket` (willowmere), `furn_caneBlind` (willowmere), `furn_caneMat` (blackwindMarsh, southernWilds, willowmere), `furn_caneScreen` (willowmere), `furn_waxCandle` (azureFoothills, fallenBattlefield, thousandIsles), `goose_feather` (frostpeak, thousandIsles, willowmere), `hand_net` (thousandIsles, venomJungle, willowmere), `honey_cake` (azureFoothills, fallenBattlefield, frostpeak), `honey_salve` (azureFoothills, blackwindMarsh), `ironwood_arrow` (azureFoothills, frostpeak, leviathanCoast), `lake_reed` (blackwindMarsh, soulValley, venomJungle), `lotus_seed_cake` (azureFoothills, blackwindMarsh, emberWastes), `pale_honey` (azureFoothills), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `plain_antidote` (thousandIsles, venomJungle, willowmere), `spirit_inkstick` (emberWastes, fallenBattlefield, redDust), `stone_cup` (kunlun, mirageSands, willowmere), `thin_cane` (willowmere), `twisted_rope` (blackwindMarsh, frostpeak, kunlun), `wine_jar` (azureFoothills, ghostlightFens, willowmere). Wanted by: brokenOathCove.sails, brokenOathCove.store, cordsEnd.cords, hallOfSharedBreath.pens, honeyglassBank.polish, oysterRacks.netmend, shellbackStrand.fence, tentsOfLongGrass.wool, townCordhaven.cargo, townCordhaven.galley, townRedcordWatch.bows, townRedcordWatch.stores, townReedmere.mats, townReedmere.shed, upperleaf.carvers.
- `southernWilds:barrowOfTheWoodsBride.weave` leaves something for `cloudpiercer:quSilkCourt`
- `southernWilds:cordsEnd.cord` leaves something for `venomJungle:stillWood.post`
- `southernWilds:drumHoles.hoard` leaves something for `leviathanCoast:driftrow.pi`
- `southernWilds:drumHoles.hoard` leaves something for `venomJungle:thornfold.miao`
- `southernWilds:hallOfSharedBreath.breathing depths[2]` waits for `{knows:willowmere:roofsBelow.seven}`
- `southernWilds:honeyglassBank.seed` leaves something for `soulValley:homesteadThatStayed.qu`
- `southernWilds:oysterRacks.pearl` leaves something for `redDust:twinRopes.heng`
- `southernWilds:oysterRacks.pearl` leaves something for `soulValley:houseOfDou.pang`

### thousandIsles (6)

- Goods that nothing in this land gives, wanted in 5 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `furn_caneBasket` (willowmere), `pine_resin` (azureFoothills, cloudpiercer, frostpeak). Wanted by: keelrest.yard, lampNobodyLit.oil2, townGoldsteps.steps, townPearlhaven.farm, unlitSteps.feet.
- `thousandIsles:lampNobodyLit.keeper` leaves something for `leviathanCoast:blueFireOnThePines.shan`

### venomJungle (26)

- Goods that nothing in this land gives, wanted in 17 places: `beeswax` (azureFoothills, fallenBattlefield, kunlun), `blue_clay` (azureFoothills, ghostlightFens, willowmere), `boat_lantern` (cloudpiercer, mirageSands, southernWilds), `boat_pitch` (leviathanCoast, southernWilds, thousandIsles), `clear_honey` (azureFoothills, southernWilds), `dark_honey` (azureFoothills, willowmere), `furn_caneBasket` (willowmere), `furn_waxCandle` (azureFoothills, fallenBattlefield, thousandIsles), `honey_cake` (azureFoothills, fallenBattlefield, frostpeak), `honey_salve` (azureFoothills, blackwindMarsh), `honeyed_rice` (azureFoothills), `jar_seal` (azureFoothills), `medicine_jar` (azureFoothills, ghostlightFens, willowmere), `pale_honey` (azureFoothills), `pine_resin` (azureFoothills, cloudpiercer, frostpeak), `plain_antidote` (thousandIsles, venomJungle, willowmere), `rice_vinegar` (azureFoothills, soulValley, willowmere), `talisman_paper` (ghostlightFens, soulValley, southernWilds), `thin_cane` (willowmere). Wanted by: beastCamp.pots, beastTrees.grown, highLoosetop.store, lastDryBed.wax, saltFrogFarm.pantry, templeOfTheKindSerpent.kitchen, thornfold.fold, townNineleaf.bottles, townSaltvine.larder, walkingMedicineCart.empty.
- `venomJungle:envoysTomb.chair depths[2]` waits for `{did:fallenBattlefield:parleyTable.message}`
- `venomJungle:envoysTomb.message` leaves something for `redDust:bittersweetVale.fan`
- `venomJungle:envoysTomb.message` leaves something for `redDust:ironAbacusHall.xie`
- `venomJungle:ninthJarHouse.partner` leaves something for `southernWilds:rootSagesTree.sage`
- `venomJungle:templeOfTheKindSerpent.line depths[3]` waits for `{knows:thousandIsles:ninePosts.moon}`
- `venomJungle:thornfold.cheese` leaves something for `southernWilds:tentsOfLongGrass.muren`
- `venomJungle:verdigrisCut.bell` leaves something for `ghostlightFens:conventOfWrittenNames.one`
- `venomJungle:verdigrisCut.bell` leaves something for `soulValley:listenerOnTheNorthLip.tan`
- `venomJungle:windmaneFlats.salt` leaves something for `southernWilds:tentsOfLongGrass.rina`

### willowmere (7)

- Goods that nothing in this land gives, wanted in 1 places: `honey_cake` (azureFoothills, fallenBattlefield, frostpeak). Wanted by: townDykeEnd.shed.
- `willowmere:camphorThatRemembers.shade depths[2]` waits for `{knows:southernWilds:rootSagesTree.roots}`
- `willowmere:ninePaddleLanding.signfor` leaves something for `redDust:bittersweetVale`
- `willowmere:ninePaddleLanding.signfor` leaves something for `redDust:tombOfTheTollSaint`
- `willowmere:ninePaddleLanding.signfor` leaves something for `thousandIsles:isleWithNoName`
- `willowmere:thornappleHideout.floor` leaves something for `blackwindMarsh:eelLanternMarket`
- `willowmere:whistlingCanes.marshside` leaves something for `blackwindMarsh:quietLoomHouse`

## 4. One kind of house in the game and the rest not

What would mend a book that teaches a land’s topic: it ships with that land, which `defsFor` in `src/steam/spots/list.ts` cannot do yet (a book needs the place it waits for beside it). What would mend the others: a yes to both kinds together, or the lands above first.

- **herbs** (1): wants `medicine_jar`, `plain_antidote`, `rice_vinegar`
- **shop** (18): wants `beeswax`, `blue_clay`, `boat_lantern`, `cloud_skein`, `cloud_thread`, `furn_clayBowlWhole`, `furn_clayCups`, `furn_clayLamp`, `furn_clayVase`, `furn_waxCandle`, `lamp_wick`, `medicine_jar`, `picking_apron`, `roof_tile`, `silk_cord`, `silk_sieve`, `spirit_clay`, `spirit_clay_jar`, `tallow_dip`, `thin_cane`, `water_lamp`, `wine_jar`, `wish_ribbon`
- **stall** (14): wants `beeswax`, `blue_clay`, `boat_lantern`, `furn_clayBowlWhole`, `furn_clayCups`, `furn_clayLamp`, `furn_clayVase`, `furn_waxCandle`, `lamp_wick`, `medicine_jar`, `roof_tile`, `spirit_clay`, `spirit_clay_jar`, `tallow_dip`, `thin_cane`, `water_lamp`, `wine_jar`
- **smithy** (2): wants `beeswax`, `boat_lantern`, `furn_waxCandle`, `thin_cane`
- **inn** (1): wants `honey_cake`, `pale_honey`
- **shrine** (1): wants `beeswax`
- **library** (5): `azureFoothills:blueBowlKiln.fire` is taught, and is nothing here; `fallenBattlefield:orderOfTheLevelGrave.badges` is taught, and is nothing here; `kunlun:wellDiggersHouse.wells` is taught, and is nothing here; `redDust:ironAbacusHall.count` is taught, and is nothing here; wants `cloud_paper`, `rice_vinegar`
- **sect** (5): `house.matArray depths[2]` waits for `{knows:soulValley:ninefoldArrayField.ninefold}`; `house.matFurnace depths[2]` waits for `{studied:house.poorHerbs}`; `house.matSword depths[2]` waits for `{knows:house.tells}`; `house.poorHerbs` is a book that nobody can take down; `house.tells` is a topic that nobody can ever learn
- **home** (2): wants `furn_caneMat`, `lake_reed`, `pale_honey`, `thin_cane`
- **barn** (1): wants `lake_reed`, `pine_resin`, `thin_cane`
- **cavern** (3): `house.caveArray depths[1]` waits for `{knows:soulValley:ninefoldArrayField.ninefold}`; `house.caveWords depths[1]` waits for `{knows:house.olderHand}`; `house.olderHand` is a topic that nobody can ever learn
- **alchemist** (2): wants `clear_honey`, `eye_drops`, `glass_vial`, `honey_salve`, `medicine_jar`
- **talismanShop** (2): wants `seal_stone`, `silk_cord`
- **formationShop** (2): wants `seal_stone`, `silk_cord`
- **clinic** (3): wants `clear_honey`, `eye_drops`, `glass_vial`, `honey_salve`, `medicine_jar`, `plain_antidote`, `rice_vinegar`
- **eatery** (1): wants `honey_cake`, `pale_honey`
- **brewery** (2): wants `glass_vial`, `honeyed_rice`, `lotus_tincture`, `pale_honey`
- **tailor** (4): wants `cloud_skein`, `cloud_thread`, `picking_apron`, `silk_cord`, `silk_sieve`, `wish_ribbon`
- **jeweller** (2): wants `clear_pane`, `cutters_lens`, `seal_stone`, `shelf_stone`
- **joinery** (6): wants `bamboo_flute`, `furn_caneBasket`, `furn_caneBed`, `furn_caneBlind`, `furn_caneMat`, `furn_caneScreen`, `lake_reed`, `thin_cane`
- **potter** (12): wants `beeswax`, `blue_clay`, `furn_clayBowlWhole`, `furn_clayCups`, `furn_clayLamp`, `furn_clayVase`, `lamp_wick`, `medicine_jar`, `roof_tile`, `spirit_clay`, `spirit_clay_jar`, `tallow_dip`, `water_lamp`, `wine_jar`
- **paperShop** (2): wants `seal_stone`, `silk_cord`
- **guild** (1): `kunlun:wellDiggersHouse.wells` is taught, and is nothing here
- **bounty** (1): `kunlun:wellDiggersHouse.wells` is taught, and is nothing here
- **courier** (1): `kunlun:wellDiggersHouse.wells` is taught, and is nothing here
- **ferryOffice** (1): `kunlun:wellDiggersHouse.wells` is taught, and is nothing here
- **shipyard** (6): wants `bamboo_flute`, `beeswax`, `boat_lantern`, `boat_pitch`, `boat_sail`, `boat_tank`, `lake_reed`, `pine_resin`, `thin_cane`, `twisted_rope`
- **fishShop** (3): wants `crab_pot`, `hand_net`, `honey_cake`, `pale_honey`, `thin_cane`, `twisted_rope`
- **pavilion** (2): `house.pavilionQuestion depths[2]` waits for `{studied:house.sevenAnswers}`; `house.sevenAnswers` is a book that nobody can take down
- **clanhall** (1): wants `wine_yeast`
- **garden** (2): `house.gardenBench depths[2]` waits for `{studied:house.poorHerbs}`; `house.poorHerbs` is a book that nobody can take down
- **stable** (1): wants `lake_reed`

## 5. A page of the towns, and not of a land

- `src/steam/doorTown.ts` line 229: a dish and its price in one button come to 44 to 50 letters ("Steamed Spirit Rice (Exquisite), 135 spirit stones"), and 42 fit. What would mend it: the price as the line under the button. The page test leaves out the pages that belong to a town itself, so no test is red for this one.
