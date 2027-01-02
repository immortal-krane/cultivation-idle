"""What the new places are made of beyond their houses: read by scripts/spots-layout.py (docs/world-plan/night/LAYOUT.md).

The pieces are Blender's (docs/world-plan/night/MODELS-NORTH.md, SECTS-A.md, SECTS-B.md; art/blender/steamkit/wildsouth.py and twolands.py).
Metres. In a row or a ring: to the right as one stands before it, out in front of its middle, turned by so much, and how high up.
"""
import math


def grid(models, across, deep, dx, dy, turn=0., odd=None):
    out = []
    for j in range(deep):
        for i in range(across):
            k = j * across + i; m = (odd or {}).get(k) or models[k % len(models)]
            out.append((m, (i - (across - 1) / 2) * dx, (j - (deep - 1) / 2) * dy, turn, 0.))
    return out


def around(models, n, rx, ry, face=0., start=0.):
    """In a ring, each with its front to the middle (face 180: away from it, 90: along the way round)."""
    out = []
    for k in range(n):
        a = math.radians(start + k * 360 / n); x, y = rx * math.sin(a), ry * math.cos(a)
        out.append((models[k % len(models)], x, y, (-math.degrees(math.atan2(x, y)) + 180 + face) % 360, 0.))
    return out


# Many pieces that make one thing: how wide and deep it all is, how high, and what stands where in it.
MANY = {
    '@robes': (27., 22., 3., grid(['emptyRobeA', 'emptyRobeB', 'emptyRobeC', 'emptyRobeD', 'emptyRobeE'], 10, 9, 2.7, 2.5, odd={40: 'emptyRobePole'})),
    '@officials': (11., 22.5, 3.6, [('stoneOfficial%02d' % (i + 1), -4.2 if i % 2 else 4.2, 9.5 - i // 2 * 3.8, -90. if i % 2 else 90., 0.) for i in range(12)]),
    '@rungs': (3., 1., 60., [('needleRungs', 0., 0., 0., 9.6 * i) for i in range(6)]),
    '@shades': (21., 13., 1., grid(['shadeLotus%d' % (i + 1) for i in range(9)], 5, 3, 4.6, 4.6, odd={k: 'shadeLotusPads' for k in (1, 4, 6, 8, 12, 14)})),
    '@stakes': (41.5, 21., 3., grid(['stakePatchA', 'stakePatchB'], 4, 2, 10.3, 10.3)),
    '@walls': (42., 42., 2., [('sunkWallMoonGate', 0., 20.4, 0., 0.)] + [('sunkWall', x, 20.4, 0., 0.) for x in (-16., -8., 8., 16.)] + [('sunkWall', x, -20.4, 180., 0.) for x in (-16., -8., 0., 8., 16.)]
        + [('sunkWall', 20.4, y, 90., 0.) for y in (-16., -8., 0., 8., 16.)] + [('sunkWall', -20.4, y, 270., 0.) for y in (-16., -8., 8., 16.)] + [('sunkWall', x, 4., 0., 0.) for x in (-12., -4., 12.)]
        + [('nightBed', -9., -5., 0., 0.), ('nightBed', -9., -9., 0., 0.), ('nightBed', 9., -5., 0., 0.), ('nightBed', 9., -9., 0., 0.), ('nightSundial', 0., -7., 0., 0.), ('nightGardenFlower', 0., -12., 0., 0.), ('nightSteps', 0., 12., 180., 0.)]),
    '@reeds': (10., 82., 1., [('reedStepMarked' if i % 5 == 0 else 'reedStep', 2.6 * math.sin(i * 1.3), 40. - i * 2., 0., 0.) for i in range(41)]),
    '@kilnyard': (22., 23., 8., [('longKilnA', -5.6, 0., 0., 0.), ('longKilnB', 5.6, 0., 0., 0.)]),
    '@loom': (44., 44., 30., [('loomTreeA', -11.5, -11.5, 0., 0.), ('loomTreeB', 11.5, -11.5, 90., 0.), ('loomTreeB', -11.5, 11.5, 200., 0.), ('loomTreeA', 11.5, 11.5, 45., 0.), ('webCurtain', 0., -11.5, 0., 9.), ('webCurtain', -11.5, 0., 90., 9.), ('webCurtain', 11.5, 0., 90., 11.),
        ('silkBundle', -3.5, -3., 0., .1), ('silkBundle', 4., -2., 0., .1), ('silkBundle', 0., 4.5, 0., .1), ('webMeasure', 0., 15., 0., 0.)]),
    '@graves': (66., 31., 1., [('graveRow', x, 9. - j * 3., 0., 0.) for x in (-16.5, 16.5) for j in range(5)] + [('graveRowOld', x, -6. - j * 3., 0., 0.) for x in (-16.5, 16.5) for j in range(2)] + [('openGrave', 0., 12.5, 0., 0.)]),
    '@pines': (42., 34., 3., [('flatPineA', 0., -11., 0., 0.), ('flatPineB', -9., 0., 180., 0.), ('flatPineC', 13., 1., 0., 0.), ('flatPineB', 6., 11., 0., 0.), ('swingPine', -14., 11., 0., 0.)]),
    '@grove': (62., 62., 12., around(['walkTreeA', 'walkTreeB', 'walkTreeC'], 9, 25., 25.) + around(['walkTreeB', 'walkTreeA'], 5, 11.5, 11.5, start=20)),
    '@furnaces': (10., 11., 2., [('pillFurnaceRow', 0., 4.2 - i * 2.8 - (i // 2) * 0., 0., 0.) for i in range(4)]),
    '@glass': (8.4, 6.6, 1.4, [(m, x, y, 0., 0.) for x in (-2.1, 2.1) for y in (-1.7, 1.7) for m in ('glassBedFrame', 'glassBedPanes')]),
    '@nests': (12.6, 5.6, 5., [('craneNestLedge', 0., 0., 0., 0.)]),
    '@kiln': (46., 46., 40., [('nineChainKiln', 0., 0., 0., 0.)] + around(['kilnChainPost'], 9, 21., 21., start=20)),
    '@aqueduct': (96., 6., 8., [(m, -42. + 12. * i, 0., 0., 0.) for i, m in enumerate(['aqueductLow', 'aqueductBreak', 'aqueductLow', 'aqueductLow', 'aqueductBreak', 'aqueductArches', 'aqueductArches', 'aqueductBreak'])]),
    '@track': (74., 48., 2., around(['raceRail'], 26, 35., 22., face=0.) + around(['raceRail'], 16, 23., 10., face=180.) + [('raceTurnPost', x, 0., 0., 0.) for x in (-18., 18.)] + [('raceGate', 0., 16., 90., 0.)]),
    '@roofs': (81., 12., 4., [('lakeRoofB', -34.7, 0., 0., 0.), ('lakeRoofA', -19.4, 1., 4., 0.), ('lakeRoofC', -5.1, -.6, -5., 0.), ('lakeRoofB', 7.7, .8, 3., 0.), ('lakeRoofA', 23., -.5, -3., 0.), ('lakeRoofC', 37.3, .6, 5., 0.)]),
    '@level': (72., 84., 16., [('levelGateTower', 0., 36., 0., 0.), ('levelBellHall', 0., 4., 0., 0.), ('levelScriptureTower', 0., -34., 0., 0.), ('levelCells', -29., -16., 90., 0.), ('levelKitchen', 27., -15., 0., 0.), ('levelRoof', -26., 18., 40., 0.), ('levelRoof', 27., 18., -30., 0.),
        ('levelSluice', -15., 32., 0., 0.), ('levelSluice', 27., -5.5, 0., 0.), ('levelSluice', 0., -17., 0., 0.), ('levelSluiceGate', -15., 32., 0., 0.), ('levelSluiceGate', 27., -5.5, 0., 0.), ('levelSluiceGate', 0., -17., 0., 0.)]),
    '@boats': (6., 16., 2., [('paddleBoatRed', -1.6, 0., 0., 0.), ('paddleBoatGreen', 1.6, 0., 0., 0.)]),
}
# What the way between the parts is open for, though they stand close: walked through, not round. All of the above are.

# What `buildings` in places.json has no word for. "*n" how many, ":how" where it goes: house (in the row of houses), mouth (its back to the slope), focus
# (what all looks at), water (in it), islet (it is the ground itself), nothing (wherever the kind of thing goes).
NEEDS = {
    'starNeedle': 'starNeedleHouse:focus sightingRingStand', 'fieldOfEmptyRobes': '@robes:focus robeMenderBench', 'sunkenStream': 'caveMouth:mouth', 'rocsSill': 'rocNestCrag:focus', 'kiteJump': 'kiteRamp:mouth',
    'sledOfLittleBells': 'bellSled:focus', 'doorOfTheGhostKing': '@officials:focus officialPlinthEmpty', 'needleLadder': '@rungs:mouth ladderBell strawMat', 'manWithThePaperUmbrella': 'paperUmbrellaShut',
    'nineShadeLotusWater': '@shades:water marshPuntRotten:water lotusStake*3:water', 'threeChimneys': 'drownedAttic:water drownedSchool:water', 'novicesStilts': 'noviceSleepHall*2:water noviceRefectory:water noviceCells:water noviceDrillDeck:water',
    'bloodPool': 'bloodPoolWall:focus', 'poisonEatersRaft': 'poisonRaft:islet', 'stakeField': '@stakes:water', 'ferrymensRopeShrine': 'ropeMemorial', 'coldRow': 'caveDen*3:mouth', 'whitepan': '@kilnyard:focus pitBoards',
    'hallOfLevelWater': '@level:water marshPunt:water',
    'barrowThatFloats': 'floatingBarrow:islet', 'unlitQuarter': '@walls:water guideRopePost*2 lastLampHook', 'reedWalkersLine': '@reeds:water marshPunt:water', 'haft': 'haft:focus', 'ropewater': 'ferryBellPost', 'loomTrees': '@loom:focus', 'greenEar': 'caveMouth:mouth',
    'blueBowlKiln': 'climbKiln:mouth', 'yusBeeCliff': 'hiveCliff:mouth', 'redOrgan': 'windOrgan:mouth', 'dryAqueduct': '@aqueduct:focus', 'dustwheelCircle': '@track:focus raceStand*2:house',
    'shrineOfTheWhisker': 'whiskerCase:focus', 'whistlingCanes': 'caneHouseA*5:house caneHouseB*4:house caneHouseOwn:house', 'camphorThatRemembers': 'camphorTree:focus', 'roofsBelow': '@roofs:water lakeBoat:water', 'ninePaddleLanding': '@boats:water',
    'gravediggerGeneralsRows': '@graves:focus', 'pickersRow': 'dugoutA*2:house dugoutB*2:house dugoutC*2:house', 'sappersTown': 'tunnelMouth:mouth', 'ropeBasketLibrary': '', 'woodThatLiesDown': '@pines:focus',
    'drumHoles': 'caveMouth:mouth', 'galleryOfHands': 'caveMouth:mouth', 'walkingGrove': '@grove:focus', 'barrowOfTheWoodsBride': 'brideBarrow:mouth', 'pillTerraces': '@furnaces:focus @glass*2:focus', 'salamandersEmberTomb': 'emberGateTop:focus',
    'ashCraneRookery': '@nests:mouth', 'falseLightShore': 'falseBeaconLit:focus', 'thirdTideCave': 'caveMouth:mouth', 'shelteredGarden': 'gardenPuppet', 'secondOasis': 'oasisPool:focus', 'nineChainKiln': '@kiln:focus', 'houseOfUnpouredGlass': 'glassHall:house glassCells:house windowHall:house shardGarden',
    'unlitSteps': 'caveMouth:mouth', 'tideLockTomb': 'tideDoorFrame:mouth', 'lung': 'caveMouth:mouth', 'streetBehindTheGate': 'sunkWallMoonGate:water landingStage', 'pearlStair': 'nightSteps landingStage', 'oysterRacks': 'oysterRack*4:water', 'greenEye': '',
}
# The small things that were made for one place and nowhere else, over and above what it is built of.
for _k, _v in dict(lowcloudLanding='waterBarrel*2', undercliff='goodsPylon', starNeedle='halfLadder:mouth', kiteJump='kiteMark childrenKite', sledOfLittleBells='sledTrack sledTrackSpur', threeChimneys='drownedChimney*2:water drownedChimneyLoose:water floatingBench*2:water floatingBenchSmall:water marshPlank',
        barrowThatFloats='barrowShorePost', haft='haftLadder', loomTrees='silkThread', blueBowlKiln='potterWheel glazeBench potRack*2 spoiledShelf', thornappleHideout='limeKilnOld:mouth', yusBeeCliff='hiveBank*4 honeyPress waxPan', halfwayKettle='longTable gooseCart', lowWater='longTable',
        shrineOfTheJoiningWaters='lostShelf', gooseBlueClayPits='clayPitWall:mouth treadPit*2', twoLanternCrossing='crossingLanternOut', heronwatch='lakeBoat*2:water smokeHouse boatBench crabPot*2', manWhoOwesABoat='boatBench', ninePaddleLanding='racePennantRed racePennantGreen greatScales ropeWalk',
        whistlingCanes='weaveFrame fluteBench caneDryFire beanJar', tipsyHeron='brewVat winePress', rainCupSpring='rainCup', twinRopes='tugRope', tombOfTheTollSaint='tollGateField', widowGourdsMelonField='scarecrowBig', mapMendersRoof='mapWashingLine farGlass', dustDevilsParliament='hatOnClay', fordkeepersRest='fordMarkPole:water',
        lastCoolWell='oldCoinBowl', honestThieves='apologyStone', shrineToWhoeverIsNext='stickRack', struckTable='bentRod', nightWinch='strawCrate', backPracticeCourt='bowSentinel*2', sappersTown='dugoutA:house dugoutC:house listeningJar', pickersRow='tarpStreet', strawArmy='strawRankRed*4 strawRankBlue*4 woodenArmsRack*2', secondPlanting='spearFence*6 armourScarecrow',
        letterCart='letterCart', washingStone='washHooks', shrineOfBothArmies='twinAltars', houseOfTheNinthWick='contractShrine', dogsOfTheLeftWing='pawStone', shellbackStrand='shellPlateOld*3', brokenOathCove='oathPlank emptyHandsSign', silentSawyard='cartWithTree', galleryOfHands='handBoulder', swallowingGreen='greenFirstPole',
        cordsEnd='oldMotherSkull', walkingGrove='turnedEarth*2', salamandersEmberTomb='lavaTreeHole*2', falseLightShore='figureheadLady*4 figureheadDragon*4 figureheadMerchant*3', ashenWanderersFire='maskString', grottoDoor='grottoOfferings', shelteredGarden='herbTank', standingWater='ironTidePostWorn*3 ironTidePost*8 ironTidePostClean',
        weighingHouse='cutStoneShelf', driftrow='driftShrine', secondOasis='tinCupPost', courtOfSmallFoxes='saddleThrone', diggersCamp='paperCartLocked', duneThatRuns='duneBellPost', yongsha='towerStump*5', keelrest='unlaunchedShrine mooringRing*2', lampNobodyLit='greatLensDark', manWithThePaperUmbrella='').items():
    NEEDS[_k] = (NEEDS.get(_k, '') + ' ' + _v).strip()
# The small things that serve many places (docs/world-plan/night/MODELS-LAST.md).
for _m, _w in dict(openBook='halfwayKettle lowcloudLanding stillrainMonastery ashCraneRookery throat hoofmarshStud silentSawyard honestThieves needleLadder starNeedle lampNobodyLit', seatCushion='manOnTheLastStep lanternVixenWood tentsOfLongGrass backPracticeCourt sealedAbode thunderBells', emptyChair='moonTower starGate townNinewells',
        sundial='unlitQuarter townNinewells', emptyHookPost='marketOfTheSnuffedLamp', slotJar='pillSick dustwheelCircle', signpostArms='starCourt warmPan', cupShelf='listenerOnTheNorthLip oldHundredPoisonsHut', yokeAndBuckets='fieldOfStoppedArrows lampOrchids', arrowsInAir='fieldOfStoppedArrows', hideOfReeds='baskingBanks craneFlats',
        anvil='townCinderforge', cordSpool='townRedcordWatch', scoreWall='backPracticeCourt pangDrillYard soulKilns', flagRack='starWorks', walkingSticks='townCloudsaddle').items():
    for _k in _w.split(): NEEDS[_k] = (NEEDS.get(_k, '') + ' ' + _m).strip()
# What hangs on the front wall of a house, or stands at its door, once something is done (changed): its model, how high its middle is, how far beside the door.
HUNG = dict(beeDrawing=('beeDrawing', 1.5, 1.7), framedLetter=('framedLetter', 1.5, 1.6), swordOnWall=('swordOnWall', 1.7, 1.9), paperMask=('paperMask', 1.6, 1.5), ninthNail=('wallNail', 1.6, 1.5), sixBrooms=('sixBrooms', .8, 2.2), whiteWall=('whiteWallPanel', 1.2, 2.7), bootsOutside=('bootPair', 0., 1.2), bootsOnStep=('bootPair', 0., 1.1),
    leftWithUs=('leftGift', 0., 1.4), cordLow=('redCordTied', .8, 0.), cordBow=('redCordTied', 1.8, 0.))
# ... and what hangs there from the first day.
HANGS = {'stairThatGoesDown': ('threeBrooms', .8, 1.6)}
# Made for a place too, but held, hung, carried, floating in a room or put up by a task: Unity's to show, and only named here.
HELD = {'upperleaf': 'hangBasketBeans*3 hangBasketLettuce*3 hangBasketOnions*2 on basket0 to basket7 of upperTreeGarden; leafLiftStone against the cage', 'poisonEatersRaft': 'raftSweep at sweep of poisonRaft', 'bloodPool': 'bloodPoolWater', 'heronwatch': 'lakeBoatSail, lakeBoatTank, lakeBoatLantern and lakeBoatOars on lakeBoat; lakeBellPost at the end of the long jetty',
    'ropewater': 'fortyKnots in the river shrine', 'whitepan': 'clayOnDish in the shrine', 'barrowThatFloats': 'barrowRudder at rudder of floatingBarrow', 'rocsSill': 'rocFeather and huntersBook in the shed', 'nineChainKiln': 'kilnChain: four lengths from lug0-8 of nineChainKiln to `chain` of its post (run.ropes says which)', 'shrineOfTheWhisker': 'whiskerGlass over whiskerCase, once there is clear glass',
    'shelteredGarden': 'gardenPuppetArm and gardenPuppetKey on gardenPuppet', 'redOrgan': 'organPlug at a pipe', 'struckTable': 'foldedRobe, fourteen on the table', 'blueBowlKiln': 'kilnFire at fire of climbKiln, while it burns', 'thornappleHideout': 'kilnFire and limeKilnDoor on limeKilnOld', 'dryAqueduct': 'aqueductMended for aqueductBreak, once mended',
    'ashCraneRookery': 'craneNest on nest0 to nest9 of craneNestLedge, craneEgg in one', 'woodThatLiesDown': 'pineSwing at swing of swingPine', 'loomTrees': 'silkThreadTorn for silkThread, when it tears', 'reedWalkersLine': 'courierBag on the hut; reedStepBroken for a step that gives', 'stakeField': 'stakeWashing, a drying line, by the shed if there is room', 'needleLadder': 'needleLedge every second length'}
# Which part of a piece fills the ground: a crown, a brim and boughs hang over whoever walks beneath.
TRUNK = {'camphorTree': (13., 13.), 'loomTreeA': (4., 4.), 'loomTreeB': (4., 4.), 'walkTreeA': (3.4, 3.4), 'walkTreeB': (3.2, 3.2), 'walkTreeC': (3.6, 3.6), 'webCurtain': (.1, .1), 'swingPine': (2., 2.), 'emptyRobeA': (.7, .5), 'emptyRobeB': (.7, .5), 'emptyRobeC': (.7, .5), 'emptyRobeD': (.7, .5),
         'emptyRobeE': (.7, .5), 'shadeLotusPads': (.4, .4), 'glassBedPanes': (3.4, 2.6), 'graveRow': (32., 1.5), 'graveRowOld': (32., 1.5)}
# One piece on another, at a point of it: not to be found a place of its own.
ON = {'rocNestCrag': [('rocNest', 'nest')], 'floatingBarrow': [('tombMouth', 'door')], 'sightingRingStand': [('sightingRing', 'ring')], 'ladderBell': [('ladderBellSwing', 'bell')], 'poisonRaft': [('poisonBed', 'corner0'), ('poisonBed', 'corner1'), ('poisonBedBeans', 'corner2'), ('poisonBed', 'corner3')]}

# The inside of a place, entered at its door. Everything of such a place is in there but what is named here ...
OUT = {
    'sunkenStream': 'bank', 'blueThroat': 'mouth nie', 'tombOfTheNinthSerpent': 'coil', 'coldRow': 'graves', 'barrowThatFloats': 'post reeds splice turf rudder', 'candleCellar': 'stone drop1 drop2 ditch shop trapdoor nail', 'envoysTomb': 'slab', 'greenEar': 'falls ledge curtain',
    'tombWithItsDoorOutside': 'paintedDoor gateSill gateLeft gateRight gateLintel', 'dryAqueduct': 'arch1 arch2 arch3 fountain', 'tombOfTheTollSaint': 'gate', 'sappersTown': 'lids', 'drumHoles': 'mouth', 'galleryOfHands': 'boulder', 'barrowOfTheWoodsBride': 'gold white red green',
    'thirdTideCave': 'cliff mouth out lastPine', 'yongsha': 'towers', 'waterUnderTheSand': 'kan', 'tideLockTomb': 'door', 'lung': 'mouth', 'streetBehindTheGate': 'gate', 'pearlStair': 'top', 'roofsBelow': 'ridge ridge1 ridge2 ridge3 ridge4 ridge5 lampWindow',
}
# ... and of these only what is named here is.
IN = {'sandReadersTower': 'floor stairs wall1 wall2 kiln camels even', 'tipsyHeron': 'chun cellar ownShelf coolWall labels stones room jars jar', 'sluiceUnderTheDyke': 'wheels fork crabs ladder nest button copper lakeWheel marshWheel middleGate lakeWheel2 desk book marksOnWall lakeGate low middle high', 'wellDiggersHouse': 'floor still steps under', 'unlitSteps': 'cave shelf tin hei er zhu baker reef guard swell',
      'coolCellar': 'steps bed dream up icewell board road rope baby dong ji sui peng horse'}
CAVES = {'coldRow', 'sunkenStream', 'blueThroat'}   # of these the script of the inside (art/blender/steamkit/cave_<land>.py) is the surest word

# What `changed` of the writers' files is. (model) or (model, 'at', whose spot it takes). What is not here: SHOWN below.
CHANGED = dict(grassOnWall='grassBunch', newKettle='goodsStove', dykeMended='palisade', pickedPears='goodsBaskets', jarOnLadder='goodsJars', blueRobe='emptyRobeBlue', seventhFlag='bannerRed', beaconOut=('falseBeaconOut', 'falseBeaconLit'), bedsPloughed='vegBed',
    bedsUp='plantingBed', bedsHigh='node_gather_spirit_grass', flowerFence='fenceBamboo', flowerSoldier='node_gather_soul_orchid', lampAtHome='stoneLantern', lampAtStone='stoneLantern', lampAtQuay='postLanternCream', fourthBoard=('pitBoards', 'pitBoards'), handrail='fenceBamboo',
    taxedCrates='goodsCrates', plaitedReeds='plaitedReeds', supperTable='teaTable', tenthWell='wardWell', secondCup='brideCups', clearedBed='plantingBed', puppetAtRest='gardenPuppet', newHouse='raiseHouse3', emptyPegs='netRack', twelfthClean='ironTidePostClean',
    boat1='boatBuild1', boat2=('boatBuild2', 'boat1'), boat3=('boatBuild3', 'boat1'), boat4=('boatBuild4', 'boat1'), boat5=('boatBuild5', 'boat1'), openTower='towerStumpOpen', firstLamps='stoneLantern', secondLamps='stoneLantern', newLink='kilnChain', tablesNearer='teaTable', ladder='atticLadder', expedition='noticeBoard',
    openCart='goodsCartSacks', plumBlossom='node_gather_immortal_peach_blossom', ropeLeather='ropeLength', roseJar='roseJar', channelWater=('aqueductWater', '@aqueduct'), yinLoom='weaveFrame', yinStove='goodsStove', sixthBedInFlower='node_gather_soul_orchid', yourLampOnTheRoad='postLanternCream',
    tombDoorAjar=('tombDoorAjar', 'sealedDoor'), fallenStoneUpright='secretStone', basketsInARow='goodsBaskets', secondBell='ladderBell', campMoved='campTentA', stoneBig='seatStone', stoneSmall='secretCairn', stoneCracked='secretStone', treeStump='chopBlock', treeDoor='node_cut_ironwood',
    treeLight='node_cut_spirit_wood', amberSeedling='node_gather_bodhi_leaf', newPoles='greenFirstPole', ribbonTied='walkRibbon', innerDoorOpen='brideRootDoor', launched='ferryBoat', ownBoat='ferryBoat', tarShut='waterVat', newOar='namedOars', seaDoor=('tideDoor', 'tideDoorFrame'), lampLit='postLanternRed',
    lampLit2='postLanternCream', lampKept='stoneLantern', bell=('ferryBell', 'ferryBellPost', 'hook'), saucepan=('saucepan', 'ferryBellPost', 'nail'), campAsh='campFire', leftShoes='oddShoeShelf', newRope='ropeLength', raceGold='bannerOchre', lanternPath='crossingLanternLit', newCanes='node_cut_purple_bamboo',
    litHouse='postLanternCream', earStool='seatStone', emptyBranch='brideShoe', eleventhPost='fenceBamboo', herbBeds='plantingBed', jarsByDoor='goodsJars', raisedHouse='raiseHouse3')
# And what is no thing at all, but smoke, a light, a door, a beast or people: for Unity to show, in this shape: { id, kind, at, up, facing, of }.
SHOWN = dict(smokeFifth='smoke', smokeSixth='smoke', smokeSeventh='smoke', roofMended='roof', gongMoved='moved', maskGone='gone', paperMask='small', beeDrawing='small', leftWithUs='small', raked='ground', boothFourSmoke='smoke', kitchenSmoke='smoke', kilnsOut='smokeOff', duskHouse='light', frozenGateAjar='door', paperDoorAjar='door', wetGate='water', yinDoor='door', villageGate='door', boothFourEmpty='gone', emptyStore='gone',
    whiteWall='small', ninthNail='small', swordOnWall='small', framedLetter='small', westWindow='light', handOnWall='small', jarTaken='gone', outerEmpty='gone', sixBrooms='small', bootsOutside='small', bootsOnStep='small', dogsAtEase='people', dogsOnWatch='people', dogsByYou='people',
    politeDisciples='people', cordLow='small', cordBow='small', cityFountain='water', winterSteam='steam', toeByTheHide='crane', returnedCalves='calves')
# Told already by something else, so nothing is put down: the two disciples are people of the place (politeLeft, politeRight), and the jar on the shelf goes away by its own rule (not:jarTaken).
TOLD = ('politeDisciples', 'jarTaken')

# What carries one: kind, words, the piece at its upper (or this) end, the one at its lower (or far) end, and what goes along it.
RIDES = {'lowcloudLanding': ('lift', 'Step into the rope lift', 'cliffLiftHead', 'cliffLiftFoot', 'cliffLiftCar'), 'undercliff': ('cable', 'Stand on the goods rope’s board', 'goodsStation', 'goodsStation', 'goodsRopeCar'), 'ropeBasketLibrary': ('lift', 'Step into the basket', 'basketLiftHead', 'basketBell', 'basketLiftBasket'),
    'nightWinch': ('lift', 'Stand on the winch’s board', None, None, None), 'sledOfLittleBells': ('sled', 'Sit on the sled', None, None, 'bellSled'), 'twinRopes': ('cable', 'Step onto the rope ferry', 'twinFerryPost', 'twinFerryPost', 'twinFerryEast'),
    'ferrymensRopeShrine': ('cable', 'Step onto the rope ferry', 'ropeFerryPost', 'ropeFerryPost', 'ropeFerryDeck'), 'ropewater': ('cable', 'Step onto the rope ferry', 'ropeFerryTower', 'ropeFerryTower', 'ropeFerryDeck')}

# Places on the water or in the trees where all stands on boards. (kind, how high the boards are over the water or the ground, how wide)
BOARDS = {'poisonEatersRaft': 'poisonRaft', 'barrowThatFloats': 'floatingBarrow'}
_D, _B = 'loosetopDeck', 'loosetopBridge'
_HOME = lambda n: [('loosetopHouse', 2.75, 0., 180.), ('loosetopHouse', -2.75, 0., 180.)][:n]   # their doors are on the side the bridge comes in
_UP = lambda k, kind, r, parent=None, b=None: (k, 'upperTree' + kind, r, 4.2, parent, b, 'loosetopBridge18', [])
WALL = {'loosetopHouse': 1.9, 'loosetopSchool': 3.1, 'loosetopHoneyStore': 2.35}   # their walls are round, and the roof hangs over
# Villages in the trees. A deck each: its name, its piece, how wide from the trunk, how thick that is, from which deck its bridge comes, on what bearing from
# there (the village's own turn added), which bridge, and what stands on it: piece, metres to the right and out in front, turned by so much. `ground`: how high
# the first deck of the piece is over its own foot (0: it is a deck only, and a tree of the game is to stand under it). `at`: who, what and which mark is where.
ALOFT = {
    'highLoosetop': dict(turn=225., ground=0., middle=(0., 0.), lift=('L', 'basketLiftHead', 'basketLiftBasket', 'Step into the basket'), nodes=[
        ('M', 'loosetopMeetingDeck', 7.5, .8, None, None, None, []), ('L', _D, 4.8, .7, 'M', 0., _B + '14', [('basketLiftHead', 0., 3.5, 0.)]), ('S', _D, 4.8, 0., 'M', 120., _B + '14', [('loosetopSchool', 0., 0., 180.)]),
        ('H', _D, 4.8, 0., 'M', 240., _B + '14', [('loosetopHoneyStore', 0., 0., 180.)]), ('a', _D, 4.8, .7, 'M', 60., _B + '10', _HOME(2)), ('b', _D, 4.8, .7, 'M', 180., _B + '10', _HOME(2)), ('c', _D, 4.8, .7, 'M', 300., _B + '10', _HOME(2)),
        ('d', _D, 4.8, .7, 'S', 70., _B + '10', _HOME(2)), ('e', _D, 4.8, .7, 'S', 165., _B + '18', _HOME(2)), ('f', _D, 4.8, .7, 'H', 190., _B + '10', _HOME(2)), ('g', _D, 4.8, .7, 'H', 290., _B + '14', _HOME(2)), ('h', _D, 4.8, .7, 'L', 50., _B + '10', _HOME(2))],
        at=dict(firstBridge='bridge 1', swayBridge='bridge 6', schoolBridge='bridge 2', longBridge='bridge 8', honeyBridge='bridge 3', meetingDeck='M 90 4.5', comb='f 180 4', fork='H 0 4', ropeWalk='bridge 9', store='H 180 4', basket='L 60 3.6', deckEdge='M 30 6.8',
                luo='L 270 3', teacher='S 180 4', cao='H 130 4', oldest='M 200 4.6', boy='M 330 4.6', climber='M 270 4.6')),
    'orderLongRope': dict(turn=0., ground=0., middle=(0., 0.), lift=('L', 'basketLiftHead', 'basketLiftBasket', 'Step into the basket'), nodes=[   # the tree nobody has tied to yet is the bare deck
        ('M', 'loosetopMeetingDeck', 7.5, .8, None, None, None, []), ('L', _D, 4.8, .7, 'M', 0., _B + '14', [('basketLiftHead', 0., 3.5, 0.)]), ('T', _D, 4.8, .7, 'M', 120., _B + '14', []), ('H', _D, 4.8, 0., 'M', 240., _B + '14', [('loosetopHoneyStore', 0., 0., 180.)]),
        ('a', _D, 4.8, .7, 'M', 60., _B + '10', _HOME(2)), ('b', _D, 4.8, .7, 'M', 180., _B + '10', _HOME(2)), ('c', _D, 4.8, .7, 'M', 300., _B + '10', _HOME(2)), ('d', _D, 4.8, .7, 'a', 60., _B + '10', _HOME(2)), ('e', _D, 4.8, .7, 'b', 180., _B + '10', _HOME(2)), ('f', _D, 4.8, .7, 'c', 300., _B + '10', _HOME(2))],
        at=dict(line='M 90 4.6', tree='T 120 3.4', rope='M 200 4.6')),
    'upperleaf': dict(turn=0., ground=10., middle=(16., -58.), lift=('T1', 'leafLiftHead', 'leafLiftCage', 'Step into the lift'), nodes=[
        ('T1', 'upperTreeMarket', 11., 4.2, None, None, None, [('leafLiftHead', 0., -10.6, 180.)]), _UP('T2', 'Homes', 9.4, 'T1', 0.), _UP('T3', 'Homes', 9.4, 'T2', 90.), _UP('T4', 'Homes', 9.4, 'T3', 0.), _UP('T5', 'Garden', 8.6, 'T4', 270.), _UP('T6', 'Homes', 9.4, 'T5', 0.),
        _UP('T7', 'Homes', 9.4, 'T6', 270.), _UP('T8', 'Homes', 9.4, 'T7', 180.), _UP('T9', 'Homes', 9.4, 'T8', 270.)],
        at=dict(garden='T5 45 6.6', library='T1 .library', deck='T5 .watch', scale='T1 200 8.4', basket='T1 180 7.4', stairs='T1 .stairFoot', bridge1='bridge 1', bridge4='bridge 4', bridge7='bridge 7', school='T9 90 5.4', offcut1='T2 100 5.6', offcut2='T2 180 5.6', offcut3='T2 260 5.6',
                cheng='T1 160 8.4', luo='T2 80 5.2', mayor='T1 20 7.', xiaodeng='T5 .watch', wan='T3 90 5.4', guozi='T1 270 8.')),
}

# These lie where no water is, and are meant to: what is wanted of the water there is only a word for a thing that stands dry.
DRY = {'shipOnTheHill': 'a hull on a hill', 'doorOfTheFrozenSky': 'the broken landing is half a bridge in the snow', 'hollowReedCamp': 'the boat is sunk in the ground and lived in'}

# Towns and ferries with one foot on either side of a river.
BANKS = {'twinRopes', 'quarrelsEndFord', 'ropewater', 'fordkeepersRest'}

# Where the words say more of a spot than its name does. For people, things and marks alike:
#   on <piece>[#2] <its point, or ^ its top> [reach]     by <who or what> <metres> [turned]     line <from> <which> <metres apart> <how many> [rim]
#   bank east | bank west     mid <how far along the crossing, 0 to 1>     ride a | ride b     wade <which>     strand     who <a person>     lane <metres beyond the last house>
#   on <piece>[#2] ~<right>,<back>,<up>  the same by metres from its middle, where the piece names no spot: up on a floor that has none
#   door <model>[#2]           a step before its door;  behind <model>[#2]: out of sight at its back
#   sit <look> <which>        somebody of the place sits there, and it is theirs
AT = {
    'moonInner': dict(('door%d' % k, 'door bloodResidence#%d' % k) for k in range(1, 5)), 'washingStone': dict(gapHook='by hooks 1.6', dryShirt='by hooks 3.4 60'),
    'whitepan': dict(hideKiln='behind longKilnA#1', hideStraw='behind hmFensShed#2', hideShrine='behind roadShrine#1', hideBarge='bank any', hidePit='behind pitBoards#1'),
    'nineShadeLotusWater': dict(headRow1='by heads 4 -60', headRow2='by heads 4 0', headRow3='by heads 4 60'), 'stubbornHollow': dict(linPipe='by lin 3 -70', linStep='by lin 2.4 0', linSill='by lin 3 70'),
    'ashCraneRookery': dict(holeLeft='by hide 2.2 -60', holeEdge='by hide 2.2 -25', holeMiddle='by hide 2.2 10', holeLow='by hide 2.2 45', holeEast='by hide 2.2 80'),
    'sandReadersTower': dict(deck='on starTerrace ~7.4,2.2,1.4', dawn='on starTerrace ~8.6,-1.2,1.4', star1='on starTerrace ~-6.8,4.6,1.4', star2='on starTerrace ~-4.6,-6.4,1.4', tube='on starTerrace ~3.6,6.9,1.4', ma='on starTerrace ~5.4,-4.4,1.4'), 'nightWinch': dict(load1='by hao 2.4 -90', hold1='by hao 2.4 -45', load2='by hao 2.4 0', hold2='by hao 2.4 45', load3='by hao 2.4 90', post1='line hao 1 9 4 rim', post2='line hao 2 9 4 rim', post3='line hao 3 9 4 rim', look='line hao 4 9 4 rim'),
    'ropewater': dict(walkHead='line row 1 5 4', stake1='line row 2 5 4', stake2='line row 3 5 4', stake3='line row 4 5 4', tower='ride a', pull1='mid .3', pull2='mid .5', pull3='mid .7', farTower='ride b'),
    'lastWarmRoom': dict(lampPost='lane 5', snowRoad='lane 17'), 'moonPiles': dict(book='sit childGirl 1', hat='sit townsman 2', cup='sit childBoy 3', stove='sit oldMan 4'),
    'townReedmoor': dict(warm='line door 2 8 2'), 'townSlagfoot': dict(mould1='line moulds 0 3 2', mould2='line moulds 1 3 2', mould3='line moulds 2 3 2'), 'townRedDustCity': {'table%d' % k: 'line tables %d 3.2 4' % (k - 1) for k in range(1, 6)}, 'quarrelsEndFord': dict(east='who gou', west='who ke', middle='mid .5', back='bank east'), 'twinRopes': dict(east='bank east', west='bank west', raft='mid .5', rock='mid .4', post='bank west', maker='bank west'),
    'fordkeepersRest': dict(push='bank east', midstream='mid .5', far='bank west', pole='mid .5'), 'shrineOfTheJoiningWaters': dict(pool='wade 1', silt='wade 2', oldBell='wade 3', deepPool='wade 2', point='bank east'),
    'roofsBelow': dict(down='on lakeRoofC#2 .moor', ridge='on lakeRoofB#1 ^', ridge1='on lakeRoofB#1 ^', ridge2='on lakeRoofA#1 ^', ridge3='on lakeRoofC#1 ^', ridge4='on lakeRoofB#2 ^', ridge5='on lakeRoofA#2 ^', lampWindow='on lakeRoofC#2 .moor', shuYin='on lakeRoofC#2 ^'),
    'hallOfLevelWater': dict(marks='on levelGateTower .marks', gate='on levelGateTower .floor0', garden='on levelSluice#1 .stand', court='on levelSluice#3 .stand', kitchen='on levelSluice#2 .stand 7', cells='on levelCells .floor1', refectory='on levelKitchen .floor0', lowest='on levelBellHall .floor1',
        bellHall='on levelBellHall .stairTop', seat='on levelBellHall .mat', book='on levelScriptureTower .book', shelf='on levelScriptureTower .shelf', heng='on levelScriptureTower .sweeper', leaf1='on levelScriptureTower .book', leaf2='on levelScriptureTower .book', leaf3='on levelScriptureTower .book', leaf4='on levelScriptureTower .book'),
    'reedWalkersLine': dict(bow1='by bow 2.6 -90', bow2='by bow 2.6 -30', bow3='by bow 2.6 30', bow4='by bow 2.6 90', **{'flag%d' % k: 'on reedStepMarked#%d ^' % k for k in range(1, 9)}), 'nineChainKiln': dict(kiln='on nineChainKiln .listen', bowl='on nineChainKiln .bowl', **{'chain%d' % k: 'on kilnChainPost#%d .chain' % k for k in range(1, 10)}),
    'poisonEatersRaft': dict(corner1='on poisonRaft .corner0', corner2='on poisonRaft .corner1', corner3='on poisonRaft .corner2', corner4='on poisonRaft .corner3', corner1b='on poisonRaft .corner0', mei='on poisonRaft .chair', beds='on poisonRaft .board', book='on poisonRaft .book', mortar='on poisonRaft .jars', still='on poisonRaft .furnace', cup='on poisonRaft .chair'),
    'barrowThatFloats': dict(rudder='on floatingBarrow .helm', turf='on floatingBarrow .anchor', post='bank any', reeds='by post 6 40', splice='by post 11 20'),
    'womanWhoFishesWithoutALine': dict(woman='on seaStackC ^', rock='on seaStackC ^', ginger='strand', plum='strand', honey='strand'), 'greenEye': {},
}
# What changes under the ground, and beside which thing in there. Nothing: it has a spot of its own name.
WITHIN = {'ladder': '', 'firstLamps': '', 'secondLamps': '', 'jarTaken': 'jarShelf', 'handOnWall': '', 'grassOnWall': '', 'innerDoorOpen': '', 'tablesNearer': ''}
# What lies in the middle of a lake or a sea has its stair on the nearest firm ground to this, east and north; without one, to its middle.
LANDING = {'roofsBelow': None, 'streetBehindTheGate': None, 'pearlStair': None, 'candleCellar': 'trapdoor'}
# Made to stand on a cliff's edge: no ground is levelled for them.
BRINK = {'lampChainHead', 'cliffLiftHead', 'kiteRamp', 'needleLookout'}
# Halls and roofs that rise out of the water: nothing is heaped up under them, and one goes from one to the next by boat.
OPENWATER = {'roofsBelow', 'hallOfLevelWater', 'womanWhoFishesWithoutALine'}

# How one comes to a place, where places.json's `access` alone does not say it: boat, flight, knowledge, realm or path, and why.
REACH = {
    'manOnTheLastStep': ('path', 'on foot, by the whole of the Long Stair: he sits at its head'),
    'ropeBasketLibrary': ('flight', 'by sword, or on calm days in the basket on its rope'),
    'unlitSteps': ('boat', 'an isle of its own; the way up between two rocks is seen only at low light'),
    'keelrest': ('boat', 'a village on its own isle: everybody there came by water'),
    'tideLockTomb': ('boat', 'an isle of its own, and then low tide and the stone key'),
    'tenThousandWings': ('boat', 'an isle of its own; swords are kept away for the birds'),
    'lung': ('boat', 'an islet; its opening shows at low water'),
    'schoolOfNineSails': ('boat', 'a school of sailors on its own isle'),
    'shrineOfTheWhisker': ('boat', 'by boat; on foot along the shore only when the lake is low'),
    'roofsBelow': ('boat', 'roofs in the lake, seen from the pagoda on a clear day'),
    'poisonEatersRaft': ('boat', 'a raft on open water, for whoever can find it'),
}
# What a land's steps are made of (art/blender/steamkit/waysin.py). Where they stand high off the ground they are timber everywhere.
STEPS_OF = {'venomJungle': 'Log', 'willowmere': 'Log', 'southernWilds': 'Log', 'blackwindMarsh': 'Log', 'ghostlightFens': 'Log', 'soulValley': 'Stone', 'thousandIsles': 'Log'}
# Pieces the second layer adds that hang on a wall or under eaves, and how high.
ON_WALL = {'framedLetter': 1.55, 'hangLanternRed': 2.5, 'hangLanternCream': 2.5, 'wallPegs': 1.6, 'ribbonBlue': 1.7, 'paperMask': 1.6, 'grassBunch': 1.9, 'swordOnWall': 1.7}

# Ground to be dug before a place is laid out, and by the land's plan from `entries.hollows`: metres from the place's `at`, east and north; `rings`: how far from
# the middle, and how high over the sea there, straight from one to the next, and never higher than the ground that was there. `side`: another shape toward one
# bearing, whole within `half` degrees and gone `soft` degrees further. `water`: its level. `lift`: what one goes down on.
DIG = {
    'greenEye': [dict(id='greenEyeHole', at=(0, 0), rings=[(0, 24.), (14, 25.5), (22.5, 33.4), (26, 36.), (31, 46.), (38, 57.), (45, 62.)], water=33., walls='rock',
        side=dict(bearing=125, half=34, soft=22, rings=[(0, 24.), (9, 25.5), (15, 32.7), (17, 33.4), (27, 38.4), (31, 38.5), (46, 46.5), (52, 50.)]), stairs=[(17, 33.4, 1., 5, .5), (31, 38.5, 2., 4, .75)],
        why='the roof that fell in: a hole ninety metres over with a round lake at the bottom, and one side gentle enough for a stair')],
    'diggersCamp': [dict(id='diggersPit1', at=(23, -12), rings=[(0, 18.4), (2.5, 18.5), (3.1, 25.5)], walls='earth', why='the deep pit, with the winch over it', lift=dict(name='Stand in the winch’s basket', head='basketLiftHead', car='basketLiftBasket', reach=2.3, bearing=270, step=335)),
        dict(id='diggersPit2', at=(23, 3), rings=[(0, 22.9), (3, 23.), (6.5, 25.5)], walls='earth', why='the second pit: to the chest, and dug with spoons'),
        dict(id='diggersPit3', at=(16, -25), rings=[(0, 22.3), (2.6, 22.4), (6.5, 25.2)], walls='earth', why='the third pit')],
    'hoofmarshStud': [dict(id='hoofmarshWallow', at=(-30, 30), rings=[(0, 5.95), (5, 6.), (9, 6.35), (14, 7.5)], water=6.78, walls='earth', why='the wet pasture: the pool the buffalo go through')],
    'lampOrchids': [dict(id='orchidMillPool', at=(77.8, -1.8), rings=[(0, 55.95), (3.6, 56.1), (5.2, 57.), (6.6, 57.9), (8, 58.8)], water=57.1, walls='earth', why='the mill pool, fed by a spring: the river is a mile off, and the wheel stood in grass')],
}

# What stands up on something, by metres from that one's middle (right, back, up) and how it is turned against it.
SET = {'sandReadersTower': [('farGlass', 'starTerrace', 4.4, 7.6, 1.4, 180.)]}
