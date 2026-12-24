"""Inside Blood Moon Palace's later houses (bloodsect.py). The outside's own numbers, SHAPES, give the walls and the floors.

  the causeway house   the guards' table, the toll book, the ladder up to the drum
  the long hall        tables and benches, and at its end the counter where work is given out
  the Crimson Pool     where one undresses, and the pool behind; the bath cell: one tub
  the blood workshop   cauldrons, jars, small drawers
  the binding workshop ribs, paper, paste, and a chair that faces an unlit lantern
  the lantern hall     the shelves of empty ones, the book that says which are not
  the Soul Tower       the warders; the lanterns; the ring they are bound in; and the top, where there is one lantern
  the residence        where Ye Wushuang receives, with his study beside it; above it where he sleeps
"""
import math

from mathutils import Matrix, Vector

import bloodsect as S
import parts as P
import sectcraft as Q
from furniture import bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, stool, stores, stove, table, tea_things, vat
from in_bloodHall import moon, strips
from lamprooms import rolls
from sectframe import Nest, use
from sectpieces import banner, bench as seat, cauldron, censer, chair, counter, cushion, dais, drawers, long_table, notices, pillar, sword_rack

CLOTH, WALL, DARK, RED = 'kitCloth7a3b34', 'flat74473f', 'timber4a4136X', '#b8402e'
GLOW, EMPTY, BLOOD, BRONZE = 'lanternPaperc2442f', 'flat8a3a2a', 'dot842a25', 'kitBronze'
TAU = math.tau
WATER = "it stands on posts in the water; one comes to its deck by the land's boardwalk, or by boat"
HOUSES = []


def nest(name, uses, *fits, **more):
    h = Nest(name, 'bloodsect', S.SHAPES[name], uses, **dict({'frame': 'timber8e2f27', 'wall': WALL, 'dado': DARK, 'apart': WATER}, **more))
    h.fits = list(fits)
    HOUSES.append(h)
    return h


def lights(r, v, spots, drop=0.6, reach=6.0, paper=RED):
    for x, y in spots:
        lamp(r, x, y, v.top - 0.2, drop=drop, reach=reach, paper=paper)


def lantern(r, M, s=0.2, lit=True, hung=0.0):
    """A red paper lantern, standing at M; `hung`: on a cord so long from there upward."""
    r.m.lathe([(s * 0.55, 0.02), (s * 0.92, s * 0.5), (s, s), (s * 0.92, s * 1.5), (s * 0.55, s * 2 - 0.02)], mat(GLOW if lit else EMPTY), n=9, M=M)
    for z in (0.0, s * 2 - 0.03):
        r.m.lathe([(0, z), (s * 0.6, z), (s * 0.6, z + 0.03), (0, z + 0.03)], r.dark['X'], n=9, M=M, smooth=False)
    if hung:
        P.pole(r.m, M @ Vector((0, 0, s * 2)), M @ Vector((0, 0, s * 2 + hung)), 0.007, r.dark['Z'], n=3)


def shelf(r, M, w, rows=3, lit=lambda k: False, every=0.5):
    """Lanterns on shelves against a wall."""
    for x in (-w / 2, w / 2 - 0.06):
        r.m.box((x, -0.44, 0), (x + 0.06, 0, 0.35 + 0.6 * rows), r.dark['Z'], M=M, skip=('bottom',))
    for j in range(rows + 1):
        r.m.box((-w / 2, -0.44, 0.3 + 0.6 * j), (w / 2, 0, 0.35 + 0.6 * j), r.dark['X'], M=M)
    n = int((w - 0.2) / every)
    for j in range(rows):
        for i in range(n):
            if (i * 5 + j * 3) % 11 == 4:
                continue
            lantern(r, shift(M, -w / 2 + w * (i + 0.5) / n, -0.23, 0.352 + 0.6 * j), 0.17, lit(j * n + i))
    r.solid(M, (-w / 2, -0.46, 0), (w / 2, 0, 0.35 + 0.6 * rows))


def ring(r, M, a, w=0.1, c=CLOTH, z=0.036):
    r.m.lathe([(a, z), (a - w, z)], mat(c), n=32, M=M, smooth=False, hint=(0, 0, 1))


# -- the gate and the outer quarter ---------------------------------------------------------------------------------------------

def guards(h, r, v):
    z = v.floor
    T = r.at(-1.7, 0.7, z)
    table(r, T, w=1.3, d=1.0, woods=r.dark, only=(0, 1, 3), sitters=[(0, ()), (3, ())])
    for q in r.spots[-2:]:
        q['look'] = 'guard'
    tea_things(r, T)
    sword_rack(r, r.at(-2.3, v.y1 - 0.22, z), w=1.7, n=6)
    M = r.at(1.9, 1.4, z, 0)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'tollBook', 'ask', M, at=(0, 0, 0.85), stand=(0, -0.85))
    M = r.at(v.x - 0.02, 0.0, z, -90)  # the boats that are out: red tallies on pegs, one a boat
    r.m.box((-0.7, -0.05, 1.1), (0.7, 0, 1.9), r.brown['X'], M=M, skip=('back',))
    for k in range(12):
        x, q = -0.55 + 0.22 * (k % 6), 1.78 - 0.36 * (k // 6)
        r.m.box((x - 0.01, -0.1, q), (x + 0.01, -0.05, q + 0.02), mat(Q.SOOT), M=M)
        if k % 5 != 3:
            r.m.box((x - 0.05, -0.085, q - 0.2), (x + 0.05, -0.065, q), mat(CLOTH), M=M)
    use(r, 'boatTallies', 'read', M, at=(0, 0, 1.5), stand=(0, -0.8))
    Q.hatch_ladder(r, r.at(-v.x + 0.35, -1.35, z, 90), v.top - z)
    use(r, 'drumLadder', 'look', r.at(-v.x + 0.35, -1.35, z, 90), at=(0, -0.3, 1.5), stand=(0, -1.05))
    stores(r, r.at(2.4, v.y0 + 0.3, z, 180), w=1.3)
    lights(r, v, ((-1.0, 0.2), (1.9, 0.0)))


nest('causewayHouse', ['guard'], guards)


def longhall(h, r, v):
    z = v.floor
    for y in (-0.75, 2.3):
        for x in (-6.3, -3.1):
            long_table(r, r.at(x, y, z), 2.4, 'disciple' if (x < -3) == (y > 0) else None, ())
    use(r, 'longTable', 'eat', r.at(-3.1, -0.75, z), at=(0, 0, 0.8), stand=(0, -1.35))
    for y in (-0.75, 2.3):
        pillar(r, r.at(-4.7, y, z), v.top - z, radius=0.19)
    M = r.at(-v.x + 0.45, 0.8, z, 90)
    counter(r, M, 2.2)
    use(r, 'ricePots', 'take', M, at=(0, 0, 1.0), stand=(0, -0.95))
    for k in range(3):
        banner(r, r.at(-6.6 + 3.0 * k, v.y1 - 0.03, v.top - 0.3), w=0.8, h=2.1, cloth=CLOTH)
    lights(r, v, ((-6.0, 0.8), (-2.2, 0.8)), drop=1.0, reach=7.0)
    # .. where work is given out
    M = r.at(5.6, 1.4, z)
    counter(r, M, 2.8)
    r.spot('stand', M, 0.3, 0.75, 0, look='clerk')
    use(r, 'missionCounter', 'ask', M, at=(0, 0, 1.0), stand=(0, -0.95))
    notices(r, r.at(v.x - 0.02, 0.6, z, -90), w=2.6)
    use(r, 'missionBoard', 'read', r.at(v.x - 0.02, 0.6, z, -90), at=(0, 0, 1.5), stand=(0, -1.0))
    r.spot('stand', r.at(3.4, -0.9, z, 200), 0, 0, 0, look='disciple')
    rack(r, r.at(5.6, v.y1 - 0.24, z), 3.0, 'box')
    seat(r, r.at(4.0, v.y0 + 0.24, z, 180), 2.2)
    lights(r, v, ((5.2, 0.0),), drop=1.0, reach=6.5)


k = nest('bloodLongHall', ['hall'], longhall, hours=(7, 21))
k.wall_y(k.lv[0].y0, k.lv[0].y1, 1.9, k.lv[0].floor, k.lv[0].top, gaps=[(-0.6, 1.6)], what=WALL)


# -- the Crimson Pool ---------------------------------------------------------------------------------------------------------------

def pool(h, r, v):
    z = v.floor
    # .. in front: where clothes are left
    for s in (-1, 1):
        rack(r, r.at(s * (v.x - 0.24), -3.0, z, -90 * s), 2.0, 'cloth')
        seat(r, r.at(s * 4.0, v.y0 + 0.24, z, 180), 2.6)
        r.spot('sit', r.at(s * 3.6, v.y0 + 0.24, z, 180), 0, 0.02, 0, look='disciple' if s < 0 else 'guard')
    use(r, 'robeShelf', 'store', r.at(-v.x + 0.24, -3.0, z, 90), at=(0, 0, 1.0), stand=(0, -0.8))
    # .. the pool: black kerb, dark red water, steps down into it, a moon over its far end
    M = r.at(0, 2.05, z)
    Q.pool(r, M, 7.6, 3.6, BLOOD, h=0.55, rim=0.36, curb='flat3d3a36')
    r.m.box((-1.0, -2.16, 0), (1.0, -1.8, 0.28), mat(Q.STONE), M=M, skip=('bottom', 'back'))
    r.solid(M, (-1.0, -2.16, 0), (1.0, -1.8, 0.28))
    for x, y, a in ((-2.2, 0.5, 0.3), (1.6, -0.3, 0.42), (2.7, 0.8, 0.22), (-0.6, 0.9, 0.36)):  # slow rings on it
        r.m.lathe([(a, 0.436), (a - 0.03, 0.436)], mat('flat8f3a2e'), n=16, M=shift(M, x, y), smooth=False, hint=(0, 0, 1))
    use(r, 'crimsonPool', 'bathe', M, at=(0, -1.2, 0.5), stand=(0, -2.75))
    r.spot('meditate', M, -2.6, -1.62, 180, z=0.55, look='elder')
    moon(r, r.at(0, v.y1 - 0.02, z + 2.45), 0.95)
    for s in (-1, 1):
        for y in (-0.35, 4.3):
            pillar(r, r.at(s * 4.6, y, z), v.top - z, radius=0.21)
        censer(r, r.at(s * 5.4, 2.0, z), 1.1)
        M = r.at(s * (v.x - 0.4), 3.3, z, -90 * s)
        Q.bench(r, M, 2.0, d=0.6, h=0.7)
        for j in range(4):
            r.m.lathe([(0, 0), (0.1, 0), (0.15, 0.12), (0.12, 0.26), (0.07, 0.3), (0, 0.3)], mat('flat6b2f2a' if j % 2 else Q.SOOT), n=9, M=shift(M, -0.7 + 0.46 * j, 0, 0.7))
    use(r, 'oilJars', 'take', r.at(v.x - 0.4, 3.3, z, -90), at=(0, 0, 0.9), stand=(0, -0.8))
    lights(r, v, ((-4.4, -3.0), (4.4, -3.0)), drop=1.0, reach=5.5)
    lights(r, v, ((-2.6, 2.0), (2.6, 2.0)), drop=1.4, reach=7.0)


k = nest('poolHouse', ['hall'], pool, hours=(17, 24))
k.wall_x(-k.lv[0].x, k.lv[0].x, -1.55, k.lv[0].floor, k.lv[0].top, gaps=[(-2.6, 1.4), (2.6, 1.4)], what=WALL)


def cell(h, r, v):
    z = v.floor
    M = r.at(-1.0, 1.35, z)
    Q.tub(r, M, 1.0, water=BLOOD)
    use(r, 'cellTub', 'bathe', M, at=(0, 0, 0.7), stand=(0.35, -1.5))
    M = r.at(1.45, v.y1 - 0.52, z)
    Q.furnace(r, M, v.top - z, w=1.1, d=0.9, body=1.0)
    use(r, 'cellFire', 'work', M, at=(0, -0.5, 0.6), stand=(0, -1.05))
    seat(r, r.at(v.x - 0.24, -0.6, z, -90), 1.3)
    r.spot('sit', r.at(v.x - 0.24, -0.6, z, -90), 0, 0.02, 0, look='disciple')
    lamp(r, 0, 0.2, v.top, drop=0.5, reach=4.0, paper=RED)


nest('bloodCell', ['quarters'], cell, leaf='single', wall='flat5a4030', dado=None, floor='stone')


def blood(h, r, v):
    z = v.floor
    for x in (-0.7, 0.9):
        cauldron(r, r.at(x, 1.5, z), 0.95)
    use(r, 'bloodCauldron', 'work', r.at(-0.7, 1.5, z), at=(0, 0, 0.9), stand=(0, -1.1))
    r.spot('stand', r.at(0.9, 1.5, z), 0.0, -1.1, 180, look='')
    M = r.at(-v.x + 0.26, 0.2, z, 90)
    drawers(r, M, w=1.8)
    use(r, 'marrowDrawers', 'search', M, at=(0, -0.2, 1.1), stand=(0, -0.8))
    M = r.at(-3.1, v.y1 - 0.4, z)
    t = Q.bench(r, M, 1.7, d=0.65)
    for j in range(4):
        r.m.lathe([(0, 0), (0.05, 0), (0.07, 0.1), (0.03, 0.18), (0.035, 0.24), (0, 0.24)], mat((BLOOD, 'flat7f8f9a')[j % 2]), n=8, M=shift(M, -0.6 + 0.36 * j, 0.05, t))
    rack(r, r.at(v.x - 0.24, 0.5, z, -90), 2.8, 'pottery')
    use(r, 'bloodJars', 'look', r.at(v.x - 0.24, 0.5, z, -90), at=(0, 0, 1.1), stand=(0, -0.8))
    M = r.at(2.6, -0.7, z, -90)
    desk(r, M)
    r.spots[-1]['look'] = 'clerk'
    use(r, 'debtBook', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    vat(r, r.at(-2.9, -1.9, z), 1.0)
    pot(r, r.at(-v.x + 0.4, v.y0 + 0.4, z), 0.9)
    lights(r, v, ((-1.8, -0.4), (2.2, 0.0)))


nest('bloodWorkshop', ['shop'], blood, hours=(8, 20), floor='stone')


def binding(h, r, v):
    z = v.floor
    M = r.at(-1.9, 0.6, z)  # a lantern half made: ribs on their two rings
    t = Q.bench(r, M, 2.3, d=0.85)
    N = shift(M, -0.5, 0, t)
    for q in (0.0, 0.46):
        r.m.lathe([(0.09, q), (0.13, q), (0.13, q + 0.02), (0.09, q + 0.02)], r.brown['X'], n=10, M=N, loop=True, smooth=False)
    for j in range(8):
        a = TAU * j / 8
        r.m.tube([(tuple(N @ Vector((c * math.cos(a), c * math.sin(a), q))), 0.007) for c, q in ((0.12, 0.01), (0.22, 0.12), (0.25, 0.24), (0.22, 0.36), (0.12, 0.47))], r.brown['Z'], n=3)
    r.m.lathe([(0, 0), (0.08, 0), (0.13, 0.1), (0.11, 0.1), (0, 0.04)], mat(Q.SOOT), n=9, M=shift(M, 0.2, 0.1, t))
    r.m.box((0.45, -0.3, 0), (1.0, 0.25, 0.012), mat(EMPTY), M=shift(M, 0, 0, t), skip=('bottom',))
    Q.worker(r, M, '', side=1, x=0.3, d=0.85)
    use(r, 'ribBench', 'work', M, at=(0, 0, 0.95), stand=(0, -0.95))
    shelf(r, r.at(-2.6, v.y1 - 0.02, z), 3.0, rows=3)
    use(r, 'emptyLanterns', 'take', r.at(-1.2, v.y1 - 0.02, z), at=(-0.6, -0.2, 1.2), stand=(0.0, -1.0))
    # the chair, a ring on the floor about it, and what it looks at
    M = r.at(2.6, 1.0, z, 180)
    ring(r, r.at(2.6, 0.7, z), 1.35)
    chair(r, M, None)
    for s in (-1, 1):
        r.m.box((s * 0.27 - 0.03, -0.24, 0.66), (s * 0.27 + 0.03, -0.1, 0.72), mat(Q.SOOT), M=M)
    N = r.at(2.6, -0.45, z)
    r.m.lathe([(0, 0), (0.18, 0), (0.05, 0.08), (0.04, 0.9), (0.14, 0.95), (0, 0.95)], r.dark['Z'], n=9, M=N, smooth=False)
    lantern(r, shift(N, 0, 0, 0.95), 0.24, False)
    r.solid(N, (-0.2, -0.2, 0), (0.2, 0.2, 1.4))
    use(r, 'bindingChair', 'look', M, at=(0, 0, 0.8), stand=(1.05, 0.0), look=-90)
    r.spot('stand', r.at(1.15, -0.55, z, 60), 0, 0, 0, look='elder')
    chest(r, r.at(3.5, v.y0 + 0.3, z, 180), w=1.0)
    lights(r, v, ((-1.8, -0.8),), reach=6.0)
    lights(r, v, ((2.6, 1.9),), reach=5.0)


nest('bindingWorkshop', ['shop'], binding, hours=(8, 20))


# -- the Soul Tower --------------------------------------------------------------------------------------------------------------------------

def warders(h, r, v):
    z = v.floor
    M = r.at(-2.2, -0.9, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'guard'
    use(r, 'wardersBook', 'ask', M, at=(0, 0, 0.85), stand=(0, -0.85))
    sword_rack(r, r.at(-v.x + 0.22, 1.1, z, 90), w=1.5, n=5)
    M = r.at(v.x - 0.24, -0.9, z, -90)
    seat(r, M, 1.9)
    r.spot('sit', M, -0.4, 0.02, 0, look='guard')
    strips(r, -1.9, 0.6, v.x - 0.06, v.top - 0.35, 1)
    use(r, 'nameStrips', 'read', r.at(v.x - 0.06, -0.6, z, -90), at=(0, 0, 2.0), stand=(0.35, -1.1))
    lights(r, v, ((0, -0.6),), drop=0.7, reach=7.0)


def lanterns(h, r, v):
    """Three rows of them, hung at the height of a face. Not all of them hang still."""
    z = v.floor
    for j, y in enumerate((-0.75, 0.55)):
        r.m.box((-2.7, y - 0.04, v.top - 0.5), (2.3, y + 0.04, v.top - 0.42), r.dark['X'])
        for x in (-2.7, 2.3):
            P.pole(r.m, (x, y, v.top - 0.45), (x, y, v.top), 0.02, r.dark['Z'], n=4)
        for i in range(9):
            x = -2.5 + 4.6 * i / 8
            low = 1.45 + 0.35 * ((i * 4 + j * 3) % 5) / 4
            lantern(r, r.at(x, y, z + low), 0.17, (i + j) % 6 != 4, hung=v.top - 0.45 - z - low - 0.34)
    use(r, 'heldLantern', 'free', r.at(-0.1, -0.75, z), at=(0, 0, 1.7), stand=(0, -0.62))
    shelf(r, r.at(-v.x + 0.02, 0.0, z, 90), 2.6, rows=3, lit=lambda k: k % 4 != 1)
    r.spot('stand', r.at(2.9, 0.1, z, 90), 0, 0, 0, look='guard')
    r.light(-1.2, -0.1, z + 1.7, 6.0)
    r.light(1.4, -0.1, z + 1.7, 6.0)


def bound(h, r, v):
    """The ring they are bound in."""
    z = v.floor
    O = r.at(-0.1, 0.45, z)
    ring(r, O, 1.75, 0.12)
    ring(r, O, 1.2, 0.06)
    for k in range(8):
        a = TAU * (k + 0.5) / 8
        N = shift(O, 1.48 * math.cos(a), 1.48 * math.sin(a))
        lantern(r, N, 0.12, k % 3 != 0)
    r.m.lathe([(0, 0), (0.5, 0), (0.42, 0.1), (0.36, 0.42), (0.48, 0.5), (0, 0.5)], mat(Q.SOOT), n=12, M=O, smooth=False)
    lantern(r, shift(O, 0, 0, 0.5), 0.24, False)
    r.solid(O, (-0.45, -0.45, 0), (0.45, 0.45, 1.0))
    use(r, 'bindingRing', 'look', O, at=(0, 0, 0.8), stand=(0, -0.95))
    cushion(r, r.at(-2.6, 0.45, z, 90), CLOTH, 'elder')
    moon(r, r.at(v.x - 0.02, 0.4, z + 1.75, -90), 0.6)
    chest(r, r.at(-2.9, v.y1 - 0.32, z), w=0.9)
    use(r, 'bindersChest', 'search', r.at(-2.9, v.y1 - 0.32, z), at=(0, 0, 0.5), stand=(0, -0.75))
    r.light(-0.1, 0.45, z + 1.6, 6.5)


def topmost(h, r, v):
    """One lantern, on a stone, in iron. It is not known here whose."""
    z = v.floor
    O = r.at(0.4, -0.6, z)
    r.m.lathe([(0, 0), (0.7, 0), (0.7, 0.16), (0.42, 0.22), (0.36, 0.8), (0.46, 0.88), (0, 0.88)], mat(Q.STONE), n=12, M=O, smooth=False)
    lantern(r, shift(O, 0, 0, 0.88), 0.3, True)
    for k in range(6):
        a = TAU * k / 6
        P.pole(r.m, O @ Vector((0.6 * math.cos(a), 0.6 * math.sin(a), 0.16)), O @ Vector((0.6 * math.cos(a), 0.6 * math.sin(a), 1.7)), 0.018, mat(Q.SOOT), n=5)
    for q in (0.9, 1.68):
        r.m.lathe([(0.585, q), (0.625, q), (0.625, q + 0.04), (0.585, q + 0.04)], mat(Q.SOOT), n=18, M=O, loop=True, smooth=False)
    r.solid(O, (-0.65, -0.65, 0), (0.65, 0.65, 1.8))
    p = O @ Vector((0, -0.7, 1.3))
    r.light(p.x, p.y, p.z, 6.0)
    use(r, 'lastLantern', 'look', O, at=(0, 0, 1.2), stand=(0, -1.15))
    M = r.at(-2.3, 0.2, z, 90)
    desk(r, M)
    r.spots[-1]['look'] = 'elder'
    use(r, 'lanternNames', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    rolls(r, r.at(2.5, v.y1 - 0.2, z), 1.9)
    chair(r, r.at(2.7, -2.0, z, 135), None)
    lights(r, v, ((-1.4, -1.0),), drop=0.6, reach=4.5)


nest('soulTower', ['guard', 'office', 'hall', 'office'], warders, lanterns, bound, topmost, wall='flat5a4030')


def lanternhall(h, r, v):
    z = v.floor
    shelf(r, r.at(-3.0, v.y1 - 0.02, z), 4.4, rows=3, lit=lambda k: k % 9 == 2)
    shelf(r, r.at(3.2, v.y1 - 0.02, z), 3.4, rows=3)
    use(r, 'lanternShelves', 'look', r.at(-3.0, v.y1 - 0.02, z), at=(0, -0.2, 1.3), stand=(0, -1.0))
    M = r.at(0.0, 0.6, z)
    counter(r, M, 2.6)
    r.spot('stand', M, 0.2, 0.75, 0, look='clerk')
    use(r, 'lanternBook', 'ask', M, at=(0, 0, 1.0), stand=(0, -0.95))
    for s in (-1, 1):
        pillar(r, r.at(s * 2.9, -1.0, z), v.top - z, radius=0.18)
        for k in range(3):
            lantern(r, r.at(s * (3.7 + 0.75 * k), -0.6 + 0.35 * (k % 2), z + 1.95 + 0.12 * k), 0.17, (k + (s > 0)) % 2 == 0, hung=v.top - z - 2.29 - 0.12 * k)
    Q.hatch_ladder(r, r.at(v.x - 0.35, 1.2, z, -90), v.top - z)
    use(r, 'loftLadder', 'look', r.at(v.x - 0.35, 1.2, z, -90), at=(0, -0.3, 1.5), stand=(0, -1.05))
    M = r.at(-v.x + 0.24, -0.4, z, 90)
    seat(r, M, 2.2)
    r.spot('sit', M, 0.3, 0.02, 0, look='petitioner')
    rack(r, r.at(4.2, v.y0 + 0.24, z, 180), 2.2, 'cloth')
    lights(r, v, ((-3.4, -1.8), (0.0, -0.9), (3.4, 1.8)), drop=0.7, reach=5.5)


nest('lanternHall', ['hall'], lanternhall, hours=(8, 22))


# -- Ye Wushuang's house --------------------------------------------------------------------------------------------------------------------------

def audience(h, r, v):
    z = v.floor
    dais(r, r.at(0, 1.45, z), 4.4, 2.0, h=0.3)
    chair(r, r.at(0, 1.85, z + 0.3), None, grand=True)
    moon(r, r.at(0, 2.5, z + 2.2), 1.05)
    use(r, 'moonSeat', 'ask', r.at(0, 1.45, z), at=(0, 0, 1.2), stand=(0, -1.75))
    r.spot('stand', r.at(1.25, 1.5, z + 0.3), 0, 0, 0, look='host')
    rug(r, r.at(0, -1.75, z + 0.014), 2.0, 3.8, CLOTH)
    for s in (-1, 1):
        for y in (-3.0, 1.0):
            pillar(r, r.at(s * 2.9, y, z), v.top - z, radius=0.22)
            banner(r, r.at(s * 2.9, y - 0.34, v.top - 0.4), w=0.65, h=2.2, cloth=CLOTH)
        censer(r, r.at(s * 2.75, 0.2, z), 1.0)
        chair(r, r.at(s * 2.3, -2.1, z, 90 * -s), 'elder' if s > 0 else None)
        r.spot('stand', r.at(s * 1.7, v.y0 + 0.75, z, 180), 0, 0, 0, look='guard')
        lights(r, v, ((s * 1.4, -0.6),), drop=1.0, reach=6.5)
    # .. his study, right; left the room where one waits, and is looked at; behind the moon the stair, for those of the house
    M = r.at(5.5, 0.4, z, -90)
    desk(r, M)
    r.spots.pop()
    use(r, 'headsLetters', 'read', M, at=(0, 0, 0.8), stand=(0, -0.85))
    books(r, r.at(v.x - 0.2, 0.2, z, -90), w=2.2, h=2.2)
    cabinet(r, r.at(5.4, v.y0 + 0.3, z, 180), w=1.3)
    lights(r, v, ((5.2, -0.8),), drop=0.8, reach=5.5)
    for s in (-1, 1):
        chair(r, r.at(-5.6 + 0.9 * s, 0.9, z), 'petitioner' if s < 0 else None)
    screen(r, r.at(-v.x + 0.55, -1.6, z, 90), w=1.7)
    use(r, 'waitingScreen', 'look', r.at(-v.x + 0.55, -1.6, z, 90), at=(0, 0, 1.1), stand=(0, -0.95))
    pot(r, r.at(-v.x + 0.4, 1.4, z), 1.0)
    lights(r, v, ((-5.4, -0.6),), drop=0.8, reach=5.5)


def private(h, r, v):
    z = v.floor
    bed(r, r.at(-v.x + 1.1, v.y0 + 0.85, z, 90), w=1.4, cloth=CLOTH, canopy=True)
    r.spots.pop()
    use(r, 'headsBed', 'look', r.at(-v.x + 1.1, v.y0 + 0.85, z, 90), at=(0, 0, 0.7), stand=(1.25, 0.2), look=-90)
    N = r.at(0.3, -0.9, z)  # a mat before the moon window, and a low table with a cup for one
    cushion(r, N, CLOTH)
    use(r, 'moonWindow', 'sit', N, at=(0, 0, 0.12), stand=(0, 0), look=0)
    table(r, r.at(1.9, -0.7, z), w=0.9, d=0.7, woods=r.dark, only=())
    tea_things(r, r.at(1.9, -0.7, z), cups=1)
    for s, k in ((-1, 0), (1, 1)):
        lantern(r, r.at(0.3 + s * 0.9, v.y0 + 0.3, z), 0.2, True)
    cabinet(r, r.at(v.x - 0.3, 0.0, z, -90), w=1.2)
    sword_rack(r, r.at(2.6, v.y0 + 0.22, z, 180), w=1.4, n=3)
    use(r, 'headsSwords', 'look', r.at(2.6, v.y0 + 0.22, z, 180), at=(0, 0, 1.0), stand=(0, -0.85))
    chest(r, r.at(v.x - 0.32, 1.6, z, -90), w=0.9)
    lights(r, v, ((0.2, 0.4),), drop=0.6, reach=6.5)
    r.light(0.3, v.y0 + 0.6, z + 1.0, 4.0)


k = nest('bloodResidence', ['hall', 'quarters'], audience, private)
for q in (-1, 1):
    k.on(0).wall_y(k.lv[0].y0, 2.58, q * 3.95, k.lv[0].floor, k.lv[0].top, gaps=[(-0.9, 1.3)], what=WALL)
k.on(0).wall_x(-3.95, 3.95, 2.58, k.lv[0].floor, k.lv[0].top, what=WALL)
