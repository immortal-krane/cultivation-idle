"""Builds every piece of one new set with stand-ins for Blender and checks it: triangles against the list's target (a house: against the standing house it is made from), size against its row,
points that are no numbers, a middle model heavier than the near one, boxes outside the piece. `look` draws them. Run by try.sh."""
import os
import sys

import numpy as np

LOOK = 'look' in sys.argv[1:]
from d_kit import V, build, mesh, ns  # noqa: E402
from dry import draw, grid, png  # noqa: E402

SET = os.environ['SET_']
AIM = dict(signGourd=260, signCloth=180, signSword=170, signCup=230, signPot=220, signCoin=240, cartBroken=700, cartOverturned=750, cartHalfSunk=520, stumpFresh=220, stumpOld=320,
           trunkShort=420, trunkLong=640, trunkBridge=980, litterTwigs=120, litterLeaves=130, litterBark=90, mushroomsFloor=260, mushroomsLog=240, rubbleHeap=420, wallStumpA=380, wallStumpB=300,
           pavingBroken=360, gatePostStump=180, pillarBroken=420, pillarDrums=760, pillarBaseGiant=520, wtDampHouse=5044, wtDampCottage=1928, wtDampShop=9284, wtBleachedHouse=4108, wtBleachedCottage=3754,
           statueFallen=900, statueHalfSunk=760, statueFeet=420, smithyFront=2400, bladeRackRusted=480, bladesInGround=300, wreckBow=1100, wreckStern=1200, wreckRibs=700, driftwoodA=260, driftwoodB=180,
           tideLine=420, weedRock=380, weedLine=420, tidePool=620, rootRingA=620, rootRingB=820, vineHangA=460, vineHangB=380, snowDriftA=160, snowDriftB=120, snowDriftCorner=180, snowBlocks=300,
           mouthFire=520, mouthFireLow=480, ditchLength=260, ditchBend=280, ditchEnd=220, fieldSluice=420,
           seatHollow=260, wallMarks=200, boardwalkGap=900, trapBroken=560, ropeIntoWater=360, postBitten=360, cageWicker=720, cageIron=700, tradePostSalt=400, tradePostCinnabar=400, tradePostBrick=440,
           tradePostCloth=460, tradePostOre=440, tradePostGrain=440, moneyFront=1200, streetShade=1100, coalBay=900, slagChannel=900, slagBasin=460, trunkBurnt=360,
           fallMouth=1000, willowHollow=1600, millTrap=300, treeSnapped=1100, treeBlownDown=1700, cordAltar=520, saltPan=560, saltShed=1500, barnaclesA=700, barnaclesB=300, paperScraps=240, paperOnStick=160,
           clothTornRed=260, lanternFallen=340, ashRing=360, tentBurnt=620, stakesRow=520, tentSick=1100,
           walkBay=1100, ruinStairSunk=520, stockPen=1500, ashDrift=320, lavaCrack=160, slagHeap=900, oreHeapRust=1282, oreHeapRed=1282, oreCartRed=1100, brickStack=1900, lotsBoard=1150, loadingRamp=560, jadeBlocks=560,
           ridgeSandA=700, ridgeSandB=620, lightIsland=800, riseSlab=60, terraceFoot=230, iceArch=700, waterDome=900, mudTower=900, boneHut=1700, stockadeMended=1500, stockadeLeaning=1500,
           cliffTemple=9000, lesserHallB=2600, gateStairBroken=1500, cragCut=400, cliffWalk=1400, ribSands=3000, yardWalk=900, campTentBlue=332, boulderSplit=360, nameNiches=700, nameStone=160,
           boneBench=700, bonesSunkA=560, bonesSunkB=560, sailFrame=1200, salvageRaft=1500, bridleInSand=420, judgeSeat=900, kneelStone=40, candleRack=1100, orchidMask=420, orchidSpider=420,
           mouthFurnace=1000, mouthJaw=1000, hatchCustoms=160, hullDoor=560,
           frostDressA=2600, frostDressB=2600, frostDressD=2200, frostDressLong=3000, iceDenFront=2200, hollowTreeCrown=9000, godKnee=7000, seaFort=7000,
           pirateRock=12000, pirateVillage=13000,
           lotVase=520, lotJade=220, lotSword=420, lotTripod=460, lotCasket=420, lotScrolls=440, lotSilks=180, lotPacked=520, showTable=1700, jarsMixed=1300, campBrazier=1000, postCresset=900)
import country  # noqa: E402

own = {r[1] for r in ns['own'].HOUSES} if hasattr(ns['own'], 'HOUSES') else {r[0] for r in ns['own'].BUILDINGS + ns['own'].PROPS}
bad, pics, seen, total = 0, [], set(), 0
for v in V:
    kind, name, w, d = v[:4]
    if name not in own:
        continue
    seen.add(name)
    tris, faults = [], []
    for lod in ((0,) if kind == 'prop' else (0, 1, 2)):
        m, k = build(v, lod)
        T = mesh(m)
        tris.append(len(T[0]))
        if not np.isfinite(T[0]).all():
            faults.append('a point is no number')
        if lod == 0:
            near = T
    P = near[0].reshape(-1, 3)
    lo, hi = P.min(0), P.max(0)
    area = np.linalg.norm(np.cross(near[0][:, 1] - near[0][:, 0], near[0][:, 2] - near[0][:, 0]), axis=1)
    if (area < 1e-9).sum() > 0.03 * len(area):
        faults.append(f'{(area < 1e-9).sum()} empty triangles')
    if tris[0] > AIM[name] * 1.25:
        faults.append(f'heavy: aim {AIM[name]}')
    if tris != sorted(tris, reverse=True):
        faults.append('a further model is heavier')
    if kind in ('land', 'prop') and (max(hi[0], -lo[0]) > w / 2 + 0.16 or (max(hi[1], -lo[1]) > d / 2 + 0.16)) and not name.startswith('sign') and name != 'campTentBlue':  # its pegs stand as far out as its red twin's
        faults.append(f'outside its {w} x {d}')
    boxes = k['cols'] if kind == 'land' else country.YARD_COLS.get(name, []) if kind == 'prop' else []
    for b in boxes:
        if (np.array(b[0]) >= np.array(b[1])).any():
            faults.append(f'a box inside out {b}')
        if (np.array(b[0])[:2] < lo[:2] - 0.15).any() or (np.array(b[1]) > hi + 0.15).any():
            faults.append(f'a box outside {b}')
    bad += bool(faults)
    total += tris[0]
    print(f'{name:18}{str(tris):20} x {lo[0]:.2f}..{hi[0]:.2f} y {lo[1]:.2f}..{hi[1]:.2f} z {lo[2]:.2f}..{hi[2]:.2f}  {"; ".join(faults)}')
    if LOOK:
        c, r = (lo + hi) / 2, np.linalg.norm(hi - lo) / 2
        side = name.startswith('sign')
        e = c + np.array((0.9, -0.55, 0.12) if side else (0.55, -1.0, 0.62)) * r * 2.5
        pics.append(draw(near, e, c, W=300, H=240, lens=42, ground=None if name.startswith(('sign', 'vine', 'ditch', 'fieldS', 'trunkBr', 'wallM', 'boardwalkG', 'ropeInto')) else 0.0, ss=2))
assert seen == own, own - seen
print(SET, len(seen), 'pieces,', total, 'triangles,', bad, 'with a fault')
if LOOK:
    for i in range(0, len(pics), 20):
        png(f'{SET}{i // 20 + 1}.png', grid(pics[i:i + 20], 5))
        print('picture:', os.path.abspath(f'{SET}{i // 20 + 1}.png'))
