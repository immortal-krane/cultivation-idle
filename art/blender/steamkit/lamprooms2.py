"""Inside the Returning Lamp Soul Sect's later houses (lampsect2.py). The outside's own numbers, SHAPES, give the walls and the
floors; here is only what stands in them, who is there, and what one can use (lamprooms.use).

  the lamp foundry     the furnace room, and the store of finished lamps
  the craft houses     paper and talismans; puppets; enchanting
  the bath             where one undresses, and the tubs behind
  the lecture hall     cushions in rings round the one who speaks
  the dream hall       pallets round a burner, and the room where what was dreamt is written down
  the quiet cell       a mat, a lamp, water
  the mirror hall      seven mirrors that all look at one mat
  the needle's bell    the ringer's room under it
  the council hall     the great table; above it the head's study and bed
  the ward tower       the warden's watch
  the sealed hall      a small room to put on a coat of papers in, and the room behind it
"""
import math

from mathutils import Matrix, Vector

import lampsect2 as S
import parts as P
import sectcraft as Q
from furniture import (altar, bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, stores, stove, table, tea_things, vat, wares)
from lamprooms import bowl, cup, incense_tray, niches, quern, rolls, standing
from sectframe import Nest, use
from sectpieces import SLATE, STRAW, banner, bench as seat, cauldron, censer, chair, counter, cushion, dais, drawers, long_table, pillar, stacks, sword_rack, tablet_wall, talisman_line

WARM = S.LS.WARM
HOUSES = []


def nest(name, uses, *fits, **more):
    h = Nest(name, 'lampsect2', S.SHAPES[name], uses, **more)
    h.fits = list(fits)
    HOUSES.append(h)
    return h


def lights(r, v, spots, drop=0.6, reach=6.0):
    for x, y in spots:
        lamp(r, x, y, v.top - 0.2, drop=drop, reach=reach, paper=WARM)


# -- the craft quarter ----------------------------------------------------------------------------------------------------

def foundry(h, r, v):
    z = v.floor
    M = r.at(4.1, v.y1 - 0.68, z)
    Q.furnace(r, M, v.top - z)
    use(r, 'castingFurnace', 'work', M, at=(0, -0.7, 0.8), stand=(0, -1.35))
    r.spot('stand', M, 1.35, -1.15, 130, look='')
    M = r.at(1.2, v.y1 - 0.62, z)
    Q.bench(r, M, 1.8)
    for x in (-0.55, 0.0, 0.5):
        Q.crucible(r, shift(M, x, 0.02, 0.84), 0.8)
    M = r.at(2.3, -0.6, z)  # the bench where a rim is chased
    t = Q.bench(r, M, 2.2)
    r.m.lathe([(0, 0), (0.2, 0), (0.14, 0.08), (0.14, 0.14), (0.34, 0.3), (0.42, 0.5), (0.38, 0.5), (0.3, 0.32), (0, 0.28)], mat('kitBronze'), n=14, M=shift(M, -0.5, 0, t))
    Q.tools(r, M, t, (0.2, 0.5, 0.85))
    Q.worker(r, M, '', side=1, x=-0.4)
    use(r, 'chasingBench', 'work', M, at=(0, 0, 0.9), stand=(0.4, -0.85))
    M = r.at(v.x - 0.3, -1.6, z, -90)  # moulds along the right wall
    Q.bench(r, M, 2.4, d=0.55, h=0.5)
    for k in range(4):
        Q.mould(r, shift(M, -0.85 + 0.56 * k, 0.0, 0.5), 1.0 + 0.1 * (k % 2))
    use(r, 'mouldShelf', 'look', M, at=(0, 0, 0.8), stand=(0, -0.85))
    stores(r, r.at(3.9, v.y0 + 0.3, z, 180), w=1.7)
    vat(r, r.at(v.x - 0.5, 1.35, z), 1.05)
    lights(r, v, ((1.4, -2.0), (3.6, 0.6)))
    # .. the store: lamps on every shelf, none of them lit but one
    M = r.at(-4.2, v.y1 - 0.02, z)
    niches(r, M, 3.4, rows=4, lit=0.06)
    use(r, 'newLamps', 'take', M, at=(0, -0.2, 1.3), stand=(0, -0.95))
    rack(r, r.at(-v.x + 0.24, 0.6, z, 90), 2.6, 'pottery')
    M = r.at(-3.3, -2.9, z, 180)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    lights(r, v, ((-4.2, 0.4),), reach=5.5)


f = nest('lampFoundry', ['shop'], foundry, hours=(8, 19))
f.wall_y(f.lv[0].y0, f.lv[0].y1, -2.0, f.lv[0].floor, f.lv[0].top, gaps=[(-0.9, 1.4)])


def paper(h, r, v):
    z = v.floor
    M = r.at(-2.6, v.y1 - 0.75, z)  # the pulp, and the frame that is dipped in it
    r.m.box((-0.95, -0.55, 0), (0.95, 0.55, 0.72), mat('planked7d6145_0.34'), M=M, skip=('bottom', 'top'))
    r.m.box((-0.87, -0.47, 0.5), (0.87, 0.47, 0.6), mat('flate6dfcd'), M=M, skip=('bottom', 'left', 'right', 'front', 'back'))
    for lo, hi in (((-0.98, -0.58, 0.6), (0.98, -0.46, 0.76)), ((-0.98, 0.46, 0.6), (0.98, 0.58, 0.76)), ((-0.98, -0.46, 0.6), (-0.86, 0.46, 0.76)), ((0.86, -0.46, 0.6), (0.98, 0.46, 0.76))):
        r.m.box(lo, hi, r.brown['X'], M=M)
    r.solid(M, (-0.95, -0.55, 0), (0.95, 0.55, 0.76))
    r.spot('stand', M, -0.3, -0.95, 180, look='')
    use(r, 'paperVat', 'work', M, at=(0.4, 0, 0.75), stand=(0.45, -1.0))
    M = r.at(0.2, v.y1 - 0.45, z)  # the press
    r.m.box((-0.5, -0.36, 0), (0.5, 0.36, 0.5), r.brown['X'], M=M, skip=('bottom',))
    r.m.box((-0.4, -0.3, 0.5), (0.4, 0.3, 0.72), mat('flate6dcc6'), M=M)
    r.m.box((-0.46, -0.34, 0.72), (0.46, 0.34, 0.82), r.dark['X'], M=M)
    for s in (-1, 1):
        r.m.box((s * 0.56 - 0.06, -0.08, 0), (s * 0.56 + 0.06, 0.08, 1.6), r.dark['Z'], M=M, skip=('bottom',))
    r.m.box((-0.66, -0.1, 1.42), (0.66, 0.1, 1.6), r.dark['X'], M=M)
    P.pole(r.m, M @ Vector((0, 0, 0.82)), M @ Vector((0, 0, 1.5)), 0.06, r.brown['Z'], n=8)
    P.pole(r.m, M @ Vector((-0.45, -0.1, 1.12)), M @ Vector((0.45, 0.1, 1.12)), 0.03, r.brown['X'], n=6)
    r.solid(M, (-0.66, -0.36, 0), (0.66, 0.36, 1.6))
    for k, x in enumerate((2.0, 3.3)):  # the tables where strokes are laid on: every sheet the same red mark
        M = r.at(x, -0.5 + 1.2 * k, z)
        desk(r, M)
        r.spots[-1]['look'] = 'clerk'
        use(r, f'talismanDesk{k}', 'work', M, at=(0, 0, 0.8), stand=(0, -0.85))
    talisman_line(r, -0.6, v.x - 0.3, v.y0 + 1.6, z + 2.35)
    talisman_line(r, 1.4, v.x - 0.3, v.y1 - 0.4, z + 2.3)
    rack(r, r.at(-v.x + 0.24, -0.9, z, 90), 2.2, 'cloth')
    M = r.at(-2.7, v.y0 + 0.28, z, 180)
    chest(r, M, w=1.2)
    use(r, 'paperChest', 'search', M, at=(0, 0, 0.5), stand=(0, -0.85))
    pot(r, r.at(v.x - 0.35, v.y0 + 0.4, z), 0.9)
    lights(r, v, ((-1.6, -0.6), (2.4, 0.3)))


nest('lampPaperHouse', ['shop'], paper, hours=(8, 19))


def puppets(h, r, v):
    z = v.floor
    M = r.at(-0.4, 0.6, z)
    t = Q.bench(r, M, 2.6, d=0.95)
    Q.limbs(r, M, t)
    Q.worker(r, M, '', side=1, x=-0.6, d=0.95)
    use(r, 'puppetBench', 'work', M, at=(0, 0, 0.9), stand=(0.2, -0.95))
    for k, (x, s, arms) in enumerate(((-3.7, 1.0, ((-0.15, 0.2), (0.2, 1.2))), (-2.75, 0.92, ((-0.1, 0.1), (0.1, 0.1))), (3.7, 1.04, ((-0.3, 1.4), (0.3, 1.4))))):  # the finished, along the back
        M = r.at(x, v.y1 - 0.4, z)
        r.m.box((-0.32, -0.28, 0), (0.32, 0.28, 0.1), r.dark['X'], M=M, skip=('bottom',))
        Q.body(r, shift(M, 0, 0, 0.1), s, arms)
        r.solid(M, (-0.32, -0.32, 0), (0.32, 0.28, 1.8))
        if k == 2:
            use(r, 'puppetGuard', 'look', M, at=(0, 0, 1.3), stand=(0, -1.05))
    M = r.at(2.3, 1.4, z)  # one hung by the neck from the beam, its strings not yet in
    P.pole(r.m, M @ Vector((0, 0, 1.92)), M @ Vector((0, 0, v.top - z)), 0.01, mat('flat3d3a36'), n=4)
    Q.body(r, shift(M, 0, 0, 0.36), 0.98, ((-0.6, 0.3), (0.3, 0.9)), legs=(0.14, -0.05))
    r.solid(M, (-0.4, -0.3, 0), (0.4, 0.3, 1.9))
    rack(r, r.at(-v.x + 0.24, -1.1, z, 90), 2.2, 'box')
    drawers(r, r.at(0.6, v.y1 - 0.26, z), w=1.6)
    use(r, 'jointDrawers', 'search', r.at(0.6, v.y1 - 0.26, z), at=(0, -0.2, 1.1), stand=(0, -0.72))
    M = r.at(2.8, -1.55, z, 0)
    table(r, M, w=1.3, d=0.8, only=(0,), sitters=[(0, ())])
    r.spots[-1]['look'] = ''
    Q.tools(r, M, 0.76, (-0.35, 0.05, 0.4))
    stores(r, r.at(-2.8, v.y0 + 0.3, z, 180), w=1.2)
    lights(r, v, ((-1.8, -0.9), (2.0, -0.3)))


nest('lampPuppetHouse', ['shop'], puppets, hours=(8, 19))


def enchanting(h, r, v):
    z = v.floor
    M = r.at(0, 0.7, z)  # the ring again, small, over a block of slate: what is to be changed is laid under it
    r.m.lathe([(0, 0), (0.95, 0), (0.95, 0.1), (0.62, 0.16), (0.55, 0.66), (0.8, 0.74), (0.8, 0.84), (0, 0.84)], mat(Q.STONE), n=20, M=M, smooth=False)
    r.m.lathe([(0.66, 0.842), (0.6, 0.846)], mat('kitGilt'), n=20, M=M, hint=(0, 0, 1))
    R = shift(M, 0, 0, 1.75) @ Matrix.Rotation(math.radians(30), 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X')
    r.m.lathe([(0.52, -0.035), (0.6, -0.035), (0.6, 0.035), (0.52, 0.035)], mat('kitBronze'), n=22, M=R, loop=True, smooth=False)
    P.pole(r.m, M @ Vector((0, 0, 2.34)), M @ Vector((0, 0, v.top - z)), 0.015, mat('kitBronze'), n=5)
    r.m.box((-0.46, -0.05, 0.86), (0.46, 0.0, 0.89), mat('kitSteel'), M=shift(M) @ Matrix.Rotation(0.5, 4, 'Z'))
    for k in range(8):
        a = Q.TAU * (k + 0.5) / 8
        cup(r, shift(M, 0.72 * math.cos(a), 0.72 * math.sin(a), 0.84), k % 3 != 0, 0.9)
    r.solid(M, (-0.85, -0.85, 0), (0.85, 0.85, 1.0))
    r.light(0, 0.7, z + 1.5, 5.5)
    use(r, 'enchantingRing', 'work', M, at=(0, 0, 0.95), stand=(0, -1.35))
    r.spot('stand', M, 1.3, 0.3, 90, look='')
    sword_rack(r, r.at(-2.9, v.y1 - 0.2, z), w=1.6, n=4)
    rack(r, r.at(2.6, v.y1 - 0.24, z), 2.4, 'mixed')
    for s in (-1, 1):
        books(r, r.at(s * (v.x - 0.2), -0.4, z, -90 * s), w=1.8, h=2.1)
    use(r, 'patternBooks', 'read', r.at(-v.x + 0.2, -0.4, z, 90), at=(0, -0.1, 1.3), stand=(0, -0.7))
    M = r.at(2.4, v.y0 + 1.35, z, 180)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'orderDesk', 'ask', M, at=(0, 0, 0.8), stand=(1.1, 0.0), look=-90)
    cushion(r, r.at(-2.6, -1.2, z, 60), SLATE, 'elder')
    lights(r, v, ((-2.2, 0.9), (2.4, 0.4)), reach=5.0)


nest('lampEnchantHouse', ['shop'], enchanting, hours=(8, 19))


# -- the inner court ----------------------------------------------------------------------------------------------------------

def bath(h, r, v):
    z = v.floor
    # .. in front: where clothes are left
    for s in (-1, 1):
        rack(r, r.at(s * (v.x - 0.24), -2.5, z, -90 * s), 2.2, 'cloth')
        seat(r, r.at(s * 3.6, v.y0 + 0.24, z, 180), 2.4)
        r.spot('sit', r.at(s * 3.2, v.y0 + 0.24, z, 180), 0, 0.02, 0, look='disciple')
        seat(r, r.at(s * 3.4, -1.05, z), 1.8)
    use(r, 'clothesShelf', 'store', r.at(-v.x + 0.24, -2.5, z, 90), at=(0, 0, 1.0), stand=(0, -0.75))
    # .. behind: the furnace, the great tub, small ones
    M = r.at(-5.6, v.y1 - 0.62, z)
    Q.furnace(r, M, v.top - z, w=1.6, d=1.15)
    use(r, 'bathFire', 'work', M, at=(0, -0.6, 0.6), stand=(0, -1.25))
    r.spot('stand', M, 1.15, -0.85, 120, look='disciple')
    for k, x in enumerate((-2.9, -0.7, 1.5)):
        M = r.at(x, v.y1 - 1.0, z)
        Q.tub(r, M)
        use(r, f'tub{k}', 'rest', M, at=(0, 0, 0.7), stand=(0.75, -1.2), look=150)
    M = r.at(4.75, 2.5, z)
    Q.pool(r, M, 3.0, 2.6, 'springWater', h=0.62, rim=0.3)
    use(r, 'hotPool', 'rest', M, at=(0, 0, 0.6), stand=(-0.3, -1.75))
    r.spot('sit', M, -0.9, -1.14, 180, z=0.12, look='disciple')
    vat(r, r.at(-3.95, 0.3, z), 1.0)
    use(r, 'rinseVat', 'water', r.at(-3.95, 0.3, z), at=(0, 0, 0.6), stand=(0.85, 0), look=-90)
    lights(r, v, ((-4.4, -2.4), (4.4, -2.4), (-3.2, 1.6), (3.2, 1.3)), reach=5.5)


b = nest('lampBath', ['hall'], bath, hours=(15, 22))
b.wall_x(-b.lv[0].x, b.lv[0].x, -0.7, b.lv[0].floor, b.lv[0].top, gaps=[(0.0, 1.6)])


def lecture(h, r, v):
    z = v.floor
    M = r.at(0, 3.5, z)
    dais(r, M, 4.2, 2.2, h=0.24)
    N = shift(M, 0, 0.3, 0.24)
    cushion(r, N, SLATE, None)
    r.spot('meditate', N, 0, 0, 0, z=0.11, look='elder')
    censer(r, shift(M, -1.5, 0.2, 0.24), 0.75)
    standing(r, shift(M, 1.6, 0.4, 0.24))
    for k in (-1, 0, 1):
        banner(r, r.at(k * 1.5, v.y1 - 0.03, v.top - 0.3), w=0.9, h=2.5, cloth=(SLATE, 'kitCloth7a4f5a', SLATE)[k + 1])
    C = r.at(0, 3.3, z)
    Q.ring_seats(r, C, 2.7, 5, SLATE, ('disciple', None), 215, 325)
    Q.ring_seats(r, C, 3.9, 8, STRAW, ('disciple', None, None), 205, 335)
    Q.ring_seats(r, C, 5.2, 9, STRAW, (None, 'clerk', None, None), 210, 330)
    use(r, 'lectureMat', 'sit', r.at(0, 3.3 - 2.7, z, 180), at=(0, 0, 0.12), stand=(0, 0), look=0)
    use(r, 'speakersDais', 'ask', M, at=(0, 0, 1.0), stand=(0, -1.55))
    for s in (-1, 1):
        for y in (-2.9, 1.6):
            pillar(r, r.at(s * 5.3, y, z), v.top - z, radius=0.2)
        for y in (-2.6, 0.2, 3.0):
            books(r, r.at(s * (v.x - 0.2), y, z, -90 * s), w=2.2, h=2.2)
        lights(r, v, ((s * 3.0, -2.6), (s * 3.0, 1.5)), drop=1.5, reach=6.5)
    use(r, 'soulBooks', 'read', r.at(-v.x + 0.2, 0.2, z, 90), at=(0, -0.1, 1.3), stand=(0, -0.72))


nest('soulLecture', ['study'], lecture, hours=(7, 20))


def dreams(h, r, v):
    z = v.floor
    M = r.at(-2.6, 0.2, z)  # the burner everything lies round
    r.m.lathe([(0, 0), (0.7, 0), (0.7, 0.12), (0, 0.12)], mat(Q.STONE), n=18, M=M, smooth=False)
    censer(r, shift(M, 0, 0, 0.12), 0.85)
    use(r, 'dreamIncense', 'light', M, at=(0, 0, 0.9), stand=(0, -1.15))
    for k, x in enumerate((-6.5, -5.1, -3.7, -2.3, -0.9)):
        M = r.at(x, v.y1 - 1.15, z)
        Q.pallet(r, M, ('kitCloth4f6470', 'kitCloth7a4f5a')[k % 2], somebody=k in (0, 2, 3))
        cup(r, r.at(x + 0.66, v.y1 - 0.35, z), k % 2 == 0, 1.3)
    use(r, 'pallet', 'sleep', r.at(-0.9, v.y1 - 1.15, z), at=(0, 0, 0.2), stand=(0.8, -0.5), look=90)
    for k, x in enumerate((-6.5, -5.1)):
        Q.pallet(r, r.at(x, v.y0 + 1.15, z, 180), ('kitCloth7a4f5a', 'kitCloth4f6470')[k], somebody=False)
    screen(r, r.at(-3.9, -2.2, z, 90), w=1.6)
    cushion(r, r.at(-1.2, 0.5, z, 90), SLATE, 'elder')
    lights(r, v, ((-4.4, 0.4),), reach=6.0)
    lights(r, v, ((-0.6, -1.6),), reach=4.5)
    # .. where it is written down, before breakfast and before talking
    for k, y in enumerate((-1.7, 1.2)):
        M = r.at(4.6, y, z, 90)
        desk(r, M)
        r.spots[-1]['look'] = 'clerk'
        use(r, f'dreamDesk{k}', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    for y in (-1.6, 1.3):
        rolls(r, r.at(v.x - 0.2, y, z, -90), 2.3)
    use(r, 'dreamRolls', 'search', r.at(v.x - 0.2, 1.3, z, -90), at=(0, -0.1, 1.2), stand=(0, -0.62))
    M = r.at(4.6, v.y1 - 0.28, z)
    chest(r, M, w=1.3)
    lights(r, v, ((4.9, 0.0),), reach=5.5)


d = nest('dreamHall', ['quarters'], dreams)
d.wall_y(d.lv[0].y0, d.lv[0].y1, 2.6, d.lv[0].floor, d.lv[0].top, gaps=[(-0.4, 1.5)])


def cell(h, r, v):
    z = v.floor
    M = r.at(0, 0.7, z, 0)
    r.m.box((-0.75, -0.6, 0), (0.75, 0.6, 0.03), mat('reedMat'), M=M, skip=('bottom',))
    cushion(r, shift(M, 0, 0, 0.03), SLATE, 'disciple')
    use(r, 'cellMat', 'sit', M, at=(0, 0, 0.15), stand=(0, 0), look=0)
    M = r.at(-1.45, v.y1 - 0.3, z)  # a stone shelf: one lamp, one bowl
    r.m.box((-0.5, -0.24, 0), (0.5, 0.26, 0.55), mat(Q.STONE), M=M, skip=('bottom',))
    cup(r, shift(M, -0.2, 0, 0.55), True, 1.8)
    r.m.lathe([(0, 0), (0.06, 0), (0.12, 0.08), (0.1, 0.08), (0, 0.03)], mat('flat8a969a'), n=10, M=shift(M, 0.22, 0, 0.55))
    r.solid(M, (-0.5, -0.24, 0), (0.5, 0.26, 0.6))
    r.light(-1.45, v.y1 - 0.6, z + 1.2, 4.5)
    vat(r, r.at(1.5, v.y1 - 0.42, z), 0.85)
    use(r, 'cellWater', 'water', r.at(1.5, v.y1 - 0.42, z), at=(0, 0, 0.5), stand=(-0.1, -0.85))
    lamp(r, 0, 0.0, v.top, drop=0.4, reach=3.5, paper=WARM)


nest('quietCell', ['quarters'], cell, leaf='single', wall='flat7b786f', floor='stone')


# -- the trial ground --------------------------------------------------------------------------------------------------------------

def mirrors(h, r, v):
    z, cy = v.floor, 1.9
    r.m.lathe([(0, 0.0), (1.7, 0.0), (1.7, 0.05), (0, 0.05)], mat('flat3d3a36'), n=28, M=r.at(0, cy, z), smooth=False)
    r.m.lathe([(1.55, 0.054), (1.48, 0.054)], mat('kitSteel'), n=28, M=r.at(0, cy, z), hint=(0, 0, 1))
    cushion(r, r.at(0, cy, z + 0.05), SLATE)
    use(r, 'mirrorMat', 'sit', r.at(0, cy, z), at=(0, 0, 0.17), stand=(0, 0), look=0)
    for k in range(7):
        a = math.radians(-40 + 260 * k / 6)
        x, y = 3.6 * math.cos(a), 3.0 * math.sin(a)
        Q.mirror(r, r.at(x, cy + y, z, math.degrees(math.atan2(y, x)) - 90), 1.0 + 0.12 * (k % 2))
    a = math.radians(-40 + 260 * 3 / 6)
    use(r, 'greatMirror', 'look', r.at(3.6 * math.cos(a), cy + 3.0 * math.sin(a), z, math.degrees(math.atan2(3.0 * math.sin(a), 3.6 * math.cos(a))) - 90), at=(0, -0.1, 1.3), stand=(0, -1.1))
    r.spot('stand', r.at(-3.3, v.y0 + 0.9, z, 60), 0, 0, 0, look='guard')
    M = r.at(3.6, v.y0 + 0.3, z, 180)
    seat(r, M, 2.0)
    r.spot('sit', M, 0.4, 0.02, 0, look='disciple')
    for x, y in ((-4.6, v.y0 + 0.5), (4.7, v.y1 - 0.45), (-4.7, v.y1 - 0.45)):
        standing(r, r.at(x, y, z))
    lights(r, v, ((0, cy),), drop=2.0, reach=8.0)


nest('mirrorHall', ['hall'], mirrors, wall='flat7b786f', floor='stone')


# -- the needles and the head's court --------------------------------------------------------------------------------------------------

def ringer(h, r, v):
    z = v.floor
    bed(r, r.at(-v.x + 0.52, v.y1 - 1.08, z), w=0.9, cloth='kitCloth4f6470')
    r.spots[-1]['look'] = 'elder'
    M = r.at(1.3, v.y1 - 0.45, z)
    table(r, M, w=0.9, d=0.6, only=(0,), woods=r.dark, sitters=[(0, ())])
    r.spots[-1]['look'] = 'elder'
    r.m.box((-0.3, -0.1, 0.76), (0.3, 0.1, 0.8), mat('kitBronze'), M=M)  # a stick of incense that burns the hours
    r.m.box((-0.26, -0.015, 0.8), (0.18, 0.015, 0.82), mat('flat6b2f2a'), M=M, skip=('bottom',))
    r.m.box((0.18, -0.018, 0.8), (0.21, 0.018, 0.83), mat(Q.FIRE), M=M, skip=('bottom',))
    use(r, 'hourStick', 'look', M, at=(0, 0, 0.85), stand=(-0.75, -0.55), look=135)
    Q.hatch_ladder(r, r.at(v.x - 0.35, -0.35, z, -90), v.top - z)
    use(r, 'bellLadder', 'look', r.at(v.x - 0.35, -0.35, z, -90), at=(0, -0.3, 1.4), stand=(0, -1.05))
    lamp(r, 0, 0.2, v.top, drop=0.4, reach=4.5, paper=WARM)


nest('needleBell', ['quarters'], ringer, leaf='single', wall='flat7b786f', apart='it stands on a needle; one comes to its walk by a chain bridge')


def council(h, r, v):
    z = v.floor
    M = r.at(0, 0.0, z)
    rug(r, r.at(0, 0, z + 0.014), 6.4, 5.2, 'kitCloth4f6470')
    Q.council_table(r, shift(M, 0, 0, 0.016), 2.0, 3.6, elders=3, chairs=3)
    use(r, 'councilTable', 'ask', M, at=(0, -1.6, 0.9), stand=(0, -2.45))
    N = r.at(-0.0, 2.25 + 0.0, z)
    chair(r, shift(N, 0, 0, 0.016), 'elder', grand=True)
    for s in (-1, 1):
        for y in (-2.9, 1.9):
            pillar(r, r.at(s * 4.4, y, z), v.top - z, radius=0.21)
            banner(r, r.at(s * 4.4, y - 0.33, v.top - 0.45), w=0.6, h=2.2, cloth=SLATE)
        M = r.at(s * (v.x - 0.02), -1.4, z, -90 * s)
        niches(r, M, 3.4, rows=4)
        use(r, f'elderLamps{int(s > 0)}', 'look', M, at=(0, -0.2, 1.3), stand=(0, -0.95))
        lights(r, v, ((s * 2.6, -2.2), (s * 2.6, 1.6)), drop=1.4, reach=6.5)
    for x in (-6.0, 6.3):
        books(r, r.at(x, v.y1 - 0.2, z), w=2.3, h=2.2)
    use(r, 'councilBooks', 'read', r.at(6.3, v.y1 - 0.2, z), at=(0, -0.1, 1.3), stand=(0, -0.72))
    r.spot('stand', r.at(-3.2, v.y0 + 0.7, z, 0), 0, 0, 180, look='guard')
    M = r.at(5.6, 2.6, z)
    table(r, M, w=1.2, d=0.8, woods=r.dark, only=(0, 1), sitters=[(1, ())])
    r.spots[-1]['look'] = 'clerk'
    tea_things(r, M)


def private(h, r, v):
    z = v.floor
    M = r.at(-3.3, -0.9, z)
    desk(r, M)
    r.spots[-1]['look'] = 'elder'
    use(r, 'headsDesk', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    books(r, r.at(-v.x + 0.2, 0.1, z, 90), w=2.4, h=2.1)
    M = r.at(-3.4, v.y0 + 0.02, z, 180)
    niches(r, M, 2.2, rows=3, lit=0.0)  # lamps that were never lit
    use(r, 'coldLamps', 'look', M, at=(0, -0.2, 1.2), stand=(1.45, -0.6), look=230)
    M = r.at(0.3, -1.4, z)
    table(r, M, w=1.0, d=0.8, woods=r.dark, only=(2, 3), sitters=[(3, ())])
    r.spots[-1]['look'] = 'host'
    tea_things(r, M, cups=2)
    bed(r, r.at(v.x - 0.85, v.y0 + 1.1, z, 180), w=1.35, cloth='kitCloth4f6470', canopy=True)
    r.spots[-1]['look'] = 'elder'
    use(r, 'headsBed', 'rest', r.at(v.x - 0.85, v.y0 + 1.1, z, 180), at=(0, 0, 0.6), stand=(1.15, 0), look=-90)
    cabinet(r, r.at(v.x - 0.3, 1.0, z, -90), w=1.2)
    lights(r, v, ((-2.8, 0.2), (0.6, -0.6)), reach=5.0)
    standing(r, r.at(v.x - 0.4, 2.7, z))


c = nest('lampCouncil', ['hall', 'quarters'], council, private)
c.wall_y(c.lv[1].y0, c.lv[1].y1, 2.2, c.lv[1].floor, c.lv[1].top, gaps=[(-0.4, 1.3)])


# -- the quiet ward ---------------------------------------------------------------------------------------------------------------------------

def warden(h, r, v):
    z = v.floor
    M = r.at(-1.35, v.y1 - 1.2, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'guard'
    use(r, 'wardLog', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    Q.hatch_ladder(r, r.at(1.35, v.y1 - 0.35, z), v.top - z)
    use(r, 'wardLadder', 'look', r.at(1.35, v.y1 - 0.35, z), at=(0, -0.3, 1.5), stand=(0, -1.1))
    M = r.at(v.x - 0.02, -0.6, z, -90)
    niches(r, M, 1.7, rows=3, lit=0.8)
    use(r, 'wardLamps', 'light', M, at=(0, -0.2, 1.2), stand=(0, -0.95))
    chest(r, r.at(-v.x + 0.3, -1.1, z, 90), w=0.9)
    lamp(r, 0, 0.4, v.top - 0.2, drop=1.2, reach=5.0, paper=WARM)


nest('wardTower', ['guard'], warden, leaf='single', wall='flat7b786f', floor='stone')


def ward(h, r, v):
    z, door = v.floor, -1.75
    # .. in front: the coats of paper, the lamp one takes in, and a bench to wait on
    seat(r, r.at(3.2, v.y0 + 0.24, z, 180), 2.4)
    r.spot('sit', r.at(3.2, v.y0 + 0.24, z, 180), 0, 0.02, 0, look='guard')
    talisman_line(r, -5.3, -2.2, door - 0.42, z + 2.1)
    rack(r, r.at(-v.x + 0.24, (v.y0 + door) / 2, z, 90), 1.7, 'cloth')
    M = r.at(4.9, door - 0.32, z)
    chest(r, M, w=1.1, woods=r.dark)
    use(r, 'wardChest', 'search', M, at=(0, 0, 0.5), stand=(-0.1, -0.7))
    # .. behind: somebody lives here. A stone bed, made; a table laid for one; bowls, washed and stacked by size; days on the wall
    M = r.at(-3.6, v.y1 - 0.9, z)
    r.m.box((-1.1, -0.6, 0), (1.1, 0.6, 0.42), mat(Q.STONE), M=M, skip=('bottom',))
    r.m.box((-1.0, -0.5, 0.42), (1.0, 0.5, 0.5), mat('kitClothd8cdb2'), M=M, skip=('bottom',))
    r.m.box((-0.55, -0.52, 0.5), (0.98, 0.52, 0.55), mat('kitCloth5f6e7a'), M=M, skip=('bottom',))
    r.m.box((-0.95, -0.3, 0.5), (-0.65, 0.3, 0.6), mat('kitClothc2b28a'), M=M, skip=('bottom',))
    r.solid(M, (-1.1, -0.6, 0), (1.1, 0.6, 0.55))
    use(r, 'madeBed', 'look', M, at=(0, 0, 0.55), stand=(0, -1.05))
    M = r.at(2.6, 2.6, z)
    table(r, M, w=1.1, d=0.8, only=(1,), woods=r.dark)
    r.m.lathe([(0, 0), (0.06, 0), (0.12, 0.08), (0.1, 0.08), (0, 0.03)], mat('flatd8cdb2'), n=10, M=shift(M, 0, 0.12, 0.76))
    use(r, 'tableForOne', 'offer', M, at=(0, 0, 0.8), stand=(0, -0.9))
    M = r.at(v.x - 0.32, 2.4, z, -90)
    Q.bench(r, M, 1.7, d=0.5, h=0.7)
    for k in range(4):
        for j in range(2 + (k % 3)):
            r.m.lathe([(0, 0), (0.07, 0), (0.14 - 0.012 * k, 0.09), (0.12 - 0.012 * k, 0.09), (0.06, 0.02), (0, 0.02)], mat('flat8a969a'), n=9, M=shift(M, -0.6 + 0.4 * k, 0, 0.7 + 0.035 * j))
    M = r.at(0.2, v.y1, z)
    Q.scratches(r, M, 3.4, 2.0, 130)
    use(r, 'countedDays', 'look', M, at=(0, 0, 1.5), stand=(0, -0.9))
    M = r.at(0, 0.6, z)
    r.m.lathe([(0, 0), (0.3, 0), (0.3, 0.08), (0.12, 0.14), (0.1, 0.5), (0.22, 0.56), (0, 0.56)], mat(Q.STONE), n=12, M=M, smooth=False)
    cup(r, shift(M, 0, 0, 0.56), True, 2.2)
    r.solid(M, (-0.3, -0.3, 0), (0.3, 0.3, 0.9))
    r.light(0, 0.4, z + 1.4, 6.5)
    use(r, 'wardLamp', 'look', M, at=(0, 0, 0.8), stand=(0, -0.95))
    screen(r, r.at(-1.5, 1.6, z, 90), w=1.7)
    lamp(r, 0, (v.y0 + door) / 2, v.top - 0.2, drop=1.4, reach=5.5, paper=WARM)


s_ = nest('sealedHall', ['quarters'], ward, wall='flat7b786f', floor='stone')
s_.wall_x(-s_.lv[0].x, s_.lv[0].x, -1.75, s_.lv[0].floor, s_.lv[0].top, gaps=[(0.0, 1.5)], what='flat7b786f')
