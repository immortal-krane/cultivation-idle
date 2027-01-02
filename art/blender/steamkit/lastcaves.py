"""The last rooms under the ground, a set of its own (`--set lastcaves`): what the list of 1 January still had no room for. Each is a cavern like the
others (caverns.py): the way in at the origin, leading to +y. Nothing in them can be taken and nothing makes anyone stronger.

  cavernSmugglers    the smugglers' cave: in from the beach, out at the back. TWO mouths: `arrive`/`leave`, and the mark `mouth2`
  cavernUnderLake    the hollow under a frozen lake: one looks up at the day through the ice
  cavernIceHall      the frozen palace: a nave with aisles, cut from ice, and an empty seat at its end
  cavernThreeStones  the small room under the sword court; `gift` is an empty stand
  cavernSealedRoom   the room in the rock of the Sealed Abode: a bed, a shelf for hats, a nail for a cup
  cavernHerbGarden   beds of herbs under a hole in the hill
  cavernPocketDawn, cavernPocketNight   a round piece of land with a sky of its own
  cavernKilnsBelow   the five soul kilns from within, and the flues from each to the one it lights
  cavernDrownedSchool   the school of Three Chimneys: thirteen benches afloat
  cavernTreeHome     one of Upperleaf's homes: a round room in a tree, the bed on ropes
  cavernJunkHold     a junk below her deck: four holds, and the skipper's cabin at the end
  cavernNineRooms    nine rooms of the Pearl Stair, each lower than the last, to be flooded by the game
  cavernHomeWing     the home behind its hall: study, still room, trophies, guests, beasts and a garden
  seaDoor            the round door of the tide-lock tomb, to be rolled by the game
  swordHatchOpen, swordHatchShut, formStoneA to C   the sword court's slab and its three stones
"""
import math
import random

from mathutils import Matrix, Vector

import caverns
import country as C
import kit
import kits
import parts as P
import underparts as U
import wildwood
from cave_parts import I, flight, hew, oil_lamp
from caves import mat, rockwall
from underparts import ROCK, ahead, ground, mark, rubbly, thing  # noqa: F401  (ROCK: build.py reads it here)

UP = Vector((0, 0, 1))


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def turn(a, axis='Z'):
    return Matrix.Rotation(math.radians(a), 4, axis)


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='lc' + tag + hexcol.lstrip('#'), bands=bands)


def quad(c, pts, stuff, look):
    c.m.add([tuple(p) for p in pts], [tuple(range(len(pts)))], stuff, smooth=False, hint=look)


def second_mouth(c, x, y, z, out, r, h, reach=9.0):
    """Another way out, at the end of a passage: the day, a wall behind it, and the place `mouth2`, where one comes in and looks in; who goes 1.7 m
    past it toward the day is outside (Underground.cs). `out`: the way one looks as one leaves; a passage that ends so runs along x or y."""
    d = ahead(out)
    p = Vector((x, y, z)) - d * 0.35
    U.sky(c, p.x, p.y, z - 0.3, out + 180, 2 * r + 2, h + 1.5, reach, 1.9)
    q, side = p + d * 0.5, Vector((abs(d.y), abs(d.x), 0)) * (r + 1)
    a, b = p - side, q + side
    c.cols.append([min(a.x, b.x), min(a.y, b.y), z - 0.5, max(a.x, b.x), max(a.y, b.y), z + h + 2])
    p = Vector((x, y, z))
    mark(c, 'mouth2', *(p - d * 4.2), out + 180)


# -- the coast: a cave with a back way out --------------------------------------------------------------------------------------------------

def smugglers(c):
    """In from the beach at low water, past a string of shells that would have told them; a hall with the sea in one corner of it; and behind the nets a
    narrow way that climbs to the top of the cliff."""
    z = -2.6
    c.tunnel([(0, 0, 0), (0, 8, -0.6), (1.5, 16.5, -2.2), (2.2, 21, z)], 1.7, 2.8, 2.2)
    c.chamber((3, 28.5, z), 7.8, 5.6)
    c.chamber((-4.4, 25.0, z), 3.5, 3.4)
    c.bowl(7.6, 31.2, z, 4.4, 1.5)
    c.tunnel([(-1, 32, z), (-6.5, 36.5, -2.2), (-9, 42, -0.9), (-8.4, 48, 0.5), (-9, 55, 1.7), (-9, 62, 2.0)], 1.3, 2.5, 2.2)
    c.carve(*ground('Tide', '526469', '5c5b50', 0.26)())
    c.mouth(1.7, 2.8)
    second_mouth(c, -9, 62, 2.0, 180, 1.3, 2.5)
    c.water(0, 0.16)
    U.boat(c, 6.3, 29.3, z - 0.3, 62, long=4.2, wide=1.35)
    w, iron, hemp = P.timber(P.WOOD_DARK), mat('hoopIron'), mat('flatb59a6a')
    # the string of shells across the way, tied up to one side by day
    p, q = c.reach((0.2, 9.5, 0.9), (-1, 0, 0), 4), c.reach((0.2, 9.5, 0.5), (1, 0, 0), 4)
    U.rope(c, [p, (p.x + 0.35, 9.6, 0.15), (p.x + 0.3, 9.7, -0.35)], 0.014)
    for k in range(6):
        U.shell(c, p.x + 0.34 - 0.02 * (k % 3), 9.58 + 0.05 * (k % 2), 0.2 - 0.12 * k, 0.045, '#d8cdb8', 60 * k, 20)
    for x, y, a, n in ((-5.6, 24.2, 8, 3), (-4.7, 23.2, -6, 2), (-6.2, 25.6, 14, 2), (-3.4, 22.6, 20, 1)):
        for k in range(n):
            M = c.at(x + 0.03 * k, y, z + 0.44 * k, a + 7 * k)
            P.crate(c.m, (-0.34, -0.26, 0), (0.34, 0.26, 0.43), mat('plankedb98a52_0.12'), mat('flat6f4827'), M=M)
        c.solid(c.at(x, y, z, a), (-0.36, -0.28, 0), (0.36, 0.28, 0.44 * n))
    U.jars(c, [(-6.5, 27.0), (-5.9, 27.6), (-5.2, 27.9), (-6.7, 27.7)], z)
    U.sacks(c, -2.6, 22.9, z, 30)
    U.sacks(c, 8.2, 24.9, z, 110)
    # a cloth the colour of the rock, thrown over the best of it
    cloth = mat('kitCloth4a4e44')
    c.m.taper((0, 0), -0.05, 0.95, (1.9, 1.3), (1.5, 0.95), cloth, M=c.at(0.4, 34.6, z, 12), skip=('bottom',))
    c.solid(c.at(0.4, 34.6, z, 12), (-0.95, -0.65, 0), (0.95, 0.65, 0.95))
    # the table where it is shared out: a lamp with a shutter, two heaps of coin, a tally stick cut in two
    M = c.at(1.6, 26.4, z, 24)
    for s in (-1, 1):
        P.jar(c.m, tuple(M @ Vector((s * 0.62, 0, 0))), 0.85, body='#5a2f24', lid='#5a2f24')
    c.m.box((-0.95, -0.42, 0.6), (0.95, 0.42, 0.67), w['X'], M=M)
    c.solid(M, (-0.95, -0.42, 0), (0.95, 0.42, 0.7))
    for u, v, n in ((-0.5, 0.05, 7), (-0.3, -0.12, 4), (0.55, 0.1, 6)):
        c.m.lathe([(0.035, 0), (0.035, 0.012 * n), (0, 0.012 * n)], mat('kitBronze'), n=8, M=M @ T(u, v, 0.67))
    for u in (0.05, 0.13):
        c.m.box((u - 0.018, -0.24, 0.67), (u + 0.018, 0.04, 0.69), mat('flate6dcc6'), M=M)
    p = M @ Vector((0.28, 0.2, 0.67))
    oil_lamp(c, p.x, p.y, p.z, 6.5)
    for s in (-1, 1):
        q = M @ Vector((0.1 * s, -1.0 * s, 0))
        P.jar(c.m, tuple(q), 0.62, body='#8a5a3c', lid='#c2a27a')
        c.cols.append([q.x - 0.22, q.y - 0.22, z, q.x + 0.22, q.y + 0.22, z + 0.45])
    # nets hung over the way out at the back, drawn to one side now
    d = Vector((-5.5, 4.5, 0)).normalized()
    side, at = Vector((d.y, -d.x, 0)), Vector((-2.5, 33.2, z))
    P.pole(c.m, tuple(at - side * 2.1 + UP * 2.45), tuple(at + side * 2.1 + UP * 2.45), 0.05, w['X'], n=6)
    for k in range(9):
        a = at + side * (0.95 + 0.1 * k)
        U.rope(c, [a + UP * 2.45, a + side * 0.05 * math.sin(k) + d * 0.05 * (k % 2) + UP * 1.2, a + side * 0.12 * math.cos(2 * k) + UP * 0.1], 0.012)
        if k < 8:
            for j in range(8):
                h = 0.35 + 0.26 * j + 0.05 * (k % 2)
                U.rope(c, [a + UP * h, a + side * 0.1 + UP * (h + 0.06)], 0.009)
    for k in range(4):
        P.ball(c.m, tuple(at + side * (1.0 + 0.22 * k) + UP * 0.07), 0.07, mat('flat6f4827'), n=7, rings=4)
    # a landing of two planks by the boat, a mooring post, a coil
    for k in range(3):
        c.m.box((-0.9, -0.42 + 0.29 * k, 0.1), (0.9, -0.16 + 0.29 * k, 0.16), w['X'], M=c.at(4.0, 31.0, z, 62))
    P.pole(c.m, (3.6, 30.0, z - 0.2), (3.6, 30.0, z + 0.9), 0.09, w['Z'], n=7)
    c.cols.append([3.5, 29.9, z, 3.7, 30.1, z + 0.9])
    U.rope(c, [(3.6, 30.0, z + 0.7), (4.7, 29.2, z + 0.25)], 0.02, sag=0.15)
    U.coil(c, 2.9, 30.8, z)
    for x, y, zz, r in ((0.3, 12.6, -1.4, 8.5), (0.6, 24.4, z, 9), (5.2, 27.4, z, 8.5), (-3.9, 25.7, z, 7), (-7.9, 39.4, -1.5, 8), (-8.7, 50, 0.85, 8)):
        U.hang(c, x, y, zz, r, 2.8)
    c.rubble([(9.6, 26.4, z), (-7.4, 24.6, z), (-10.4, 44.4, -0.4)], 0.5)
    thing(c, 'table', 1.0, 25.4, z, 160)
    thing(c, 'nets', -1.4, 31.9, z, 230)
    thing(c, 'boat', 4.4, 28.4, z, 120)


# -- Frostpeak: under the lake, and the palace -------------------------------------------------------------------------------------------------

def ice_stuff():
    return P.flat('#a9d0e2', name='underClearIce', scale=0.6, depth=0.05), P.flat('#d9e8ee', name='underFrost', scale=2, depth=0.12)


def under_lake(c):
    """Down from the shore, and then the lake is overhead: clear ice as wide as a court with the day in it, white where it has cracked, and what the
    winter caught hanging in it."""
    z, top = -5.6, 4.7
    c.tunnel([(0, 0, 0), (0.4, 8, -1.9), (-1.0, 16, -4.4), (0, 21.5, z)], 1.7, 2.8, 2.1)
    c.chamber((0, 32, z), 11.0, 7.4)
    c.tunnel([(7, 36, z), (15.5, 40, z)], 2.4, 3.4, 2.1)
    for x, y, r in ((-4.6, 29.5, 1.0), (5.0, 33.6, 0.85), (-1.6, 38.4, 0.75)):
        c.pillar(x, y, r)
    c.bowl(-5.4, 35.6, z, 3.4, 0.9)
    c.carve(*ground('Ice', '86adc4', '9dbdcd', 0.1)())
    c.mouth(1.7, 2.8)
    c.water(0, 0.12)
    clear, white = ice_stuff()
    rnd, h = random.Random('under the lake'), z + top
    n = 36
    c.m.add([(11.4 * math.cos(math.tau * k / n), 32 + 11.4 * math.sin(math.tau * k / n), h) for k in range(n)], [tuple(range(n))], clear, smooth=False, hint=(0, 0, -1))
    day = P.flat('#cfdbe0', name=caverns.SKY)
    for x, y, r in ((-1.5, 27.2, 1.5), (3.4, 30.0, 1.2), (-5.6, 32.6, 1.3), (1.2, 34.6, 1.9), (-2.8, 36.6, 0.9), (5.4, 36.4, 1.1), (-3.4, 24.8, 0.8)):  # where the wind keeps the snow off it
        m = 11
        ring = [r * rnd.uniform(0.72, 1.12) for _ in range(m)]
        at = lambda k, s: (x + ring[k % m] * s * math.cos(math.tau * k / m), y + ring[k % m] * s * math.sin(math.tau * k / m))
        c.m.add([(*at(k, 1.0), h - 0.03) for k in range(m)], [tuple(range(m))], day, smooth=False, hint=(0, 0, -1))
        for k in range(m):  # its edge grows white
            a, b, e, f = at(k, 0.97), at(k + 1, 0.97), at(k + 1, 1.16), at(k, 1.16)
            quad(c, [(*a, h - 0.05), (*b, h - 0.05), (*e, h - 0.012), (*f, h - 0.012)], white, (0, 0, -1))
        c.light(x, y, h - 1.3, 5.0 + 2.6 * r, day=True)
    for k in range(13):  # cracks
        x, y, a = rnd.uniform(-7, 7), 32 + rnd.uniform(-7, 7), rnd.uniform(0, 6.28)
        for _ in range(5):
            b = a + rnd.uniform(-0.6, 0.6)
            q, w = (x + 0.9 * math.cos(b), y + 0.9 * math.sin(b)), 0.03
            quad(c, [(x - w * math.sin(b), y + w * math.cos(b), h - 0.018), (x + w * math.sin(b), y - w * math.cos(b), h - 0.018), (q[0], q[1], h - 0.018)], white, (0, 0, -1))
            x, y = q
    # a boat the winter caught, its keel and one side through the ice; an oar beside it
    M, n, old = T(2.2, 27.0, h) @ turn(130) @ turn(9, 'Y'), 12, P.flat('#6b4a2e', name='lcOldBoat', bands=True)
    ring = lambda t: [Vector((math.cos(a) * 0.74 * math.sin(math.pi * min(1, 0.06 + 0.94 * t)) ** 0.6, -2.4 + 4.8 * t, 0.16 - (0.62 - 0.3 * abs(2 * t - 1) ** 2) * math.sin(a) ** 0.8)) for a in (math.pi * q / 8 for q in range(9))]
    rows = [ring(k / n) for k in range(n + 1)]
    c.m.add([M @ q for row in rows for q in row], [(k * 9 + j, k * 9 + j + 1, k * 9 + j + 10, k * 9 + j + 9) for k in range(n) for j in range(8)], old, smooth=False, hint=lambda q: q - (M @ Vector((0, 0, 0.3))))
    for k in range(n):
        c.m.strut(M @ (rows[k][4] - UP * 0.03), M @ (rows[k + 1][4] - UP * 0.03), 0.07, 0.09, P.timber(P.WOOD_DARK)['X'])
    U.pole(c, (4.6, 27.6, h - 0.1), (5.6, 29.4, h + 0.05), 0.035, P.timber(P.WOOD)['X'])
    for x, y, a in ((-2.4, 30.2, 20), (-1.9, 30.8, 35), (-2.9, 30.9, 10), (0.2, 31.6, -60), (4.4, 32.0, 100)):
        U.fish(c, x, y, h - 0.06, a, 0.3, '#6f8894')
    # icicles round the edge, and frost thrown up against the feet of the pillars
    for k in range(64):
        a, r = math.tau * k / 64 + rnd.uniform(-0.04, 0.04), rnd.uniform(6.6, 8.2)
        x, y, s = r * math.cos(a), 32 + r * math.sin(a), rnd.uniform(0.6, 1.5)
        if c.open(x, y, h - 0.3):
            c.m.lathe([(0.1 * s, 0.1), (0.06 * s, -0.35 * s), (0, -0.95 * s)], white if k % 3 else clear, n=6, M=T(x, y, h), smooth=False)
    for x, y, r in ((-4.6, 29.5, 1.0), (5.0, 33.6, 0.85), (-1.6, 38.4, 0.75)):
        for k in range(7):
            a = math.tau * k / 7 + x
            P.ball(c.m, (x + (r + 0.28) * math.cos(a), y + (r + 0.28) * math.sin(a), z - 0.02), rnd.uniform(0.28, 0.5), white, n=8, rings=5, squash=(1, 1, 0.5))
    c.light(13.2, 39.2, z + 1.6, 7)
    oil_lamp(c, 14.6, 40.4, z + 0.45)
    c.m.lathe([(0, 0), (0.42, 0), (0.34, 0.4), (0.2, 0.45), (0, 0.45)], P.flat('#6f7a80', name='underDarkStone', scale=2, depth=0.18), n=9, M=T(14.6, 40.4, z), smooth=False)
    c.cols.append([14.2, 40.0, z, 15.0, 40.8, z + 0.5])
    thing(c, 'boat', 0.6, 25.6, z, 140)
    thing(c, 'middle', 0.8, 31.0, z, 180)
    thing(c, 'lamp', 13.6, 39.6, z, 120)
    oil_lamp(c, 1.2, 5.4, -1.1, 6.5)


def ice_hall(c):
    """A palace somebody had cut in the ice: a porch, a stair, a nave between two aisles, a censer whose smoke froze as it rose, and at the end a seat."""
    z, y0 = -1.6, 6.6
    steps, foot = flight('y', 4.6, 1, (-1.9, 1.9), 0.0, z, 3.6)
    far, bay, n = foot + 29.0, 4.4, 6
    a0 = foot + 1.2
    hall = [(-1.7, 1.7, 0.0, 4.6, 0.0, 3.4), *steps, (-4.6, 4.6, foot, far, z, z + 8.8), (-2.6, 2.6, far, far + 4.4, z + 0.8, z + 6.0)]
    hall += [(s0, s1, foot + 0.6, far - 1.0, z, z + 4.3) for s0, s1 in ((-8.4, -5.4), (5.4, 8.4))]
    for k in range(n):
        for s0, s1 in ((-5.4, -4.6), (4.6, 5.4)):
            hall.append((s0, s1, a0 + k * bay + 0.1, a0 + k * bay + 3.0, z, z + 3.6))
    floor, wall = ground('Ice', '86adc4', '9dbdcd', 0.1)()
    hew(c, hall, [], floor, wall)
    c.mouth(1.7, 3.4)
    clear, white = ice_stuff()
    deep = P.flat('#6f9cb8', name='lcDeepIce', scale=2, depth=0.1)
    rnd = random.Random('ice hall')
    eave, ridge = z + 6.5, z + 8.7
    for s in (-1, 1):  # two slopes of snow-white ice, and rafters under them
        quad(c, [(s * 4.6, foot, eave), (s * 4.6, far, eave), (0, far, ridge), (0, foot, ridge)], white, (-s, 0, -2))
        for k in range(int((far - foot) / 0.9)):
            y = foot + 0.45 + 0.9 * k
            c.m.strut((s * 4.55, y, eave - 0.02), (s * 0.1, y, ridge - 0.07), 0.12, 0.12, clear)
    c.m.box((-0.14, foot, ridge - 0.34), (0.14, far, ridge - 0.08), deep)
    for k in range(n + 1):
        y = a0 + k * bay - 0.65
        # a beam from pillar to pillar, a short post on it, a shorter beam over that
        for half, h in ((4.5, 5.75), (2.5, 7.1)):
            c.m.strut((-half, y, z + h), (-half * 0.4, y, z + h + 0.12), 0.3, 0.38, deep)
            c.m.box((-half * 0.42, y - 0.15, z + h - 0.07), (half * 0.42, y + 0.15, z + h + 0.31), deep)
            c.m.strut((half * 0.4, y, z + h + 0.12), (half, y, z + h), 0.3, 0.38, deep)
        for x, h0, h1 in ((-2.3, 6.0, 7.0), (2.3, 6.0, 7.0), (0, 7.4, 8.5)):
            c.m.box((x - 0.13, y - 0.13, z + h0), (x + 0.13, y + 0.13, z + h1), clear)
            c.m.box((x - 0.36, y - 0.1, z + h1 - 0.2), (x + 0.36, y + 0.1, z + h1), white)
        for s in (-1, 1):  # pillars against the piers, each on a foot like a lotus, with brackets for its head
            x = s * 4.25
            c.m.lathe([(0.52, 0), (0.56, 0.14), (0.42, 0.24), (0.48, 0.34), (0.3, 0.44), (0.28, 5.5), (0, 5.5)], clear if k % 2 else white, n=12, M=T(x, y, z), smooth=False)
            for j, (reach, h) in enumerate(((0.55, 5.1), (0.95, 5.42))):
                c.m.box((x - reach, y - 0.1, z + h), (x + reach if s < 0 else min(x + reach, 4.58), y + 0.1, z + h + 0.17), white)
                c.m.box((x - 0.1, y - reach, z + h), (x + 0.1, y + reach, z + h + 0.17), white)
                for q in (-1, 1):
                    for g in (-1, 1):
                        c.m.box((x + (q * (reach - 0.1) if g > 0 else 0) - 0.11, y + (q * (reach - 0.1) if g < 0 else 0) - 0.11, z + h + 0.17), (x + (q * (reach - 0.1) if g > 0 else 0) + 0.11, y + (q * (reach - 0.1) if g < 0 else 0) + 0.11, z + h + 0.29), deep)
            c.cols.append([x - 0.45, y - 0.45, z, x + 0.45, y + 0.45, z + 5])
            if k < n:  # an arch over each opening into the aisle
                c.m.box((min(s * 4.5, s * 4.62), y + 0.7, z + 3.5), (max(s * 4.5, s * 4.62), y + bay - 0.75, z + 3.8), deep)
                c.m.box((min(s * 4.3, s * 4.62), y, z + 5.8), (max(s * 4.3, s * 4.62), y + bay, z + 6.15), deep)
                c.m.box((min(s * 4.5, s * 4.62), y + 0.35, z + 4.4), (max(s * 4.5, s * 4.62), y + bay - 0.35, z + 4.62), white)
                for j in range(9):
                    yy, ln = y + 0.9 + (bay - 1.9) * j / 8, rnd.uniform(0.12, 0.6)
                    c.m.lathe([(0.05, 0), (0.03, -0.5 * ln), (0, -ln)], clear, n=5, M=T(s * 4.5, yy, z + 3.5), smooth=False)
    for k in range(n):  # lamps with a cold light, and in the aisles doors shut in the ice
        y = a0 + k * bay + 1.55
        for s in (-1, 1):
            c.m.box((min(s * 8.3, s * 8.42), y - 0.95, z), (max(s * 8.3, s * 8.42), y + 0.95, z + 3.1), deep)
            for q in (-1, 1):
                c.m.box((min(s * 8.22, s * 8.42), y + q * 0.95 - 0.12, z), (max(s * 8.22, s * 8.42), y + q * 0.95 + 0.12, z + 3.3), white)
                for j in range(3):
                    c.m.box((min(s * 8.26, s * 8.32), y + q * 0.45 - 0.32, z + 0.3 + 0.95 * j), (max(s * 8.26, s * 8.32), y + q * 0.45 + 0.32, z + 1.05 + 0.95 * j), clear)
            c.m.box((min(s * 8.18, s * 8.42), y - 1.2, z + 3.1), (max(s * 8.18, s * 8.42), y + 1.2, z + 3.4), white)
            if (k + (s > 0)) % 2:
                x = s * 6.9
                P.pole(c.m, (x, y, z + 2.9), (x, y, z + 4.35), 0.012, mat('hoopIron'), n=4)
                P.lantern(c.m, (x, y, z + 3.1), r=0.17, paper='#cfeaf6')
                c.light(x, y, z + 2.5, 7.5, day=True)
        if k % 2 == 0:
            c.light(0, y, z + 4.6, 10.5, day=True)
    for k in range(14):  # drifts in the corners
        s, y = (-1) ** k, foot + 1.5 + rnd.uniform(0, 25)
        P.ball(c.m, (s * (8.2 - rnd.uniform(0, 0.3)), y, z - 0.05), rnd.uniform(0.5, 0.95), white, n=9, rings=5, squash=(0.9, 1.5, 0.42))
    # a censer as tall as a man, and its smoke, which froze as it rose
    y = a0 + 2 * bay - 0.65 + bay / 2
    c.m.lathe([(1.7, 0), (1.7, 0.16), (1.45, 0.2), (1.45, 0.34), (0, 0.34)], deep, n=8, M=T(0, y, z) @ turn(22.5), smooth=False)
    for k in range(3):
        a = math.radians(90 + 120 * k)
        d = Vector((math.cos(a), math.sin(a), 0))
        o = Vector((0, y, z))
        c.m.tube([(o + d * 0.95 + UP * 0.34, 0.1), (o + d * 0.8 + UP * 0.62, 0.13), (o + d * 0.62 + UP * 1.0, 0.18)], clear, n=8, cap_start=True, cap_end=True)
    c.m.lathe([(0.3, 0.8), (0.75, 0.95), (0.95, 1.3), (0.85, 1.65), (0.66, 1.78), (0.78, 1.9), (0.78, 1.98), (0.6, 1.98), (0.5, 1.84), (0, 1.84)], clear, n=14, M=T(0, y, z), smooth=True)
    for s in (-1, 1):
        c.m.tube([(Vector((s * 0.8, y, z + 1.6)), 0.06), (Vector((s * 1.1, y, z + 1.75)), 0.06), (Vector((s * 1.08, y, z + 2.2)), 0.05), (Vector((s * 0.85, y, z + 2.25)), 0.05)], deep, n=6, cap_end=True)
    for k in range(5):
        a = math.tau * k / 5
        pts = [(Vector((0.3 * math.cos(a + 0.55 * j) * (1 + 0.16 * j), y + 0.3 * math.sin(a + 0.55 * j) * (1 + 0.16 * j), z + 1.85 + 0.42 * j + 0.08 * (k % 2))), (0.15 - 0.014 * j) * (1.0 if k % 2 else 0.75)) for j in range(9 - (k % 3))]
        c.m.tube(pts, white if k % 2 else clear, n=7, smooth=True, cap_end=True)
    c.cols.append([-1.6, y - 1.6, z, 1.6, y + 1.6, z + 1.2])
    c.light(0, y - 2.2, z + 2.2, 6.5, day=True)
    # the dais, its three steps, the seat
    top = z + 0.8
    for k in range(4):
        c.m.box((-2.4, far - 1.5 + 0.37 * k, z), (2.4, far + 0.02, z + 0.2 * (k + 1)), white if k % 2 else deep, skip=('bottom',))
        c.cols.append([-2.4, far - 1.5 + 0.37 * k, z - 0.1, 2.4, far + 0.02, z + 0.2 * (k + 1)])
    y = far + 3.1
    c.m.box((-0.95, y - 0.55, top), (0.95, y + 0.6, top + 0.5), deep)
    c.m.box((-1.05, y + 0.4, top + 0.5), (1.05, y + 0.66, top + 2.3), clear)
    for s in (-1, 1):
        c.m.box((s * 0.88 - 0.1, y - 0.5, top + 0.5), (s * 0.88 + 0.1, y + 0.45, top + 0.86), clear)
        c.m.lathe([(0.1, 0), (0.17, 0.25), (0, 0.6)], white, n=8, M=T(s * 0.98, y + 0.53, top + 2.3))
    c.m.lathe([(1.55, 0), (1.75, 0.0), (1.75, 0.14), (1.55, 0.14), (1.55, 0)], white, n=36, M=T(0, y + 0.95, top + 2.3) @ turn(90, 'X'), smooth=False)
    c.m.lathe([(0, 0.05), (1.56, 0.05)], clear, n=36, M=T(0, y + 0.95, top + 2.3) @ turn(90, 'X'), smooth=False, hint=(0, -1, 0))
    c.cols.append([-1.05, y - 0.55, top, 1.05, y + 0.7, top + 2.4])
    c.light(0, far + 1.2, top + 3.6, 8.5, day=True)
    thing(c, 'seat', 0, far + 1.5, top, 180)
    thing(c, 'censer', 0, a0 + 2 * bay - 0.8, z, 180)
    thing(c, 'doors', -6.9, a0 + 3 * bay + 1.5, z, -90)
    thing(c, 'nave', 0, foot + 1.6, z, 180)


# -- Kunlun: under the sword court, and the Sealed Abode's room -----------------------------------------------------------------------------------

def three_stones(c):
    """Under the court: a stair, and a room with its corners cut off. Nine cuts on one wall, each straighter than the last, three seats for whoever set
    the three stones, and a stand with nothing on it."""
    z = -2.8
    steps, foot = flight('y', 3.0, 1, (-0.9, 0.9), 0.0, z, 2.6)
    y0 = foot + 1.6
    hall = [(-1.0, 1.0, 0.0, 3.0, 0.0, 2.7), *steps, (-0.9, 0.9, foot, y0, z, z + 2.6)]
    hall += [(-4.0 + 1.3 * (1 - k), 4.0 - 1.3 * (1 - k), y0 + 1.3 * k, y0 + 8.0 - 1.3 * k, z, z + 3.9) for k in (0, 1)]
    hew(c, hall, [], P.flat('#8b8474', name='lcCourtFloor', scale=2, depth=0.1), P.stone(1.4, 0.3, hexcol='#a59b86'))
    U.door_in(c, 1.3, 2.15, reach=6.5)
    pale, dark, gold = P.flat('#b9ae96', name='ramDressed', bands=True), paint('Cut', '#3f3a33'), mat('kitGilt')
    mid = (0.0, y0 + 4.0)
    for r, w in ((2.55, 0.06), (1.15, 0.05)):  # two rings cut in the floor, and a line from each seat to the stand
        n = 36
        for k in range(n):
            a, b = math.tau * k / n, math.tau * (k + 1) / n
            quad(c, [(mid[0] + q * math.cos(t), mid[1] + q * math.sin(t), z + 0.006) for q, t in ((r, a), (r + w, a), (r + w, b), (r, b))], dark, (0, 0, 1))
    for k in range(3):
        a = math.radians(90 + 120 * k)
        d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)) * 0.03
        o = Vector((*mid, z + 0.006))
        quad(c, [o + d * 1.2 - s, o + d * 1.2 + s, o + d * 2.5 + s, o + d * 2.5 - s], dark, (0, 0, 1))
        q = o + d * 2.6
        c.m.lathe([(0.36, -0.02), (0.38, 0.1), (0.3, 0.16), (0.32, 0.4), (0.27, 0.44), (0, 0.44)], pale, n=10, M=T(q.x, q.y, z), smooth=False)
        for j in range(k + 1):  # one, two and three notches: whose seat it is
            c.m.box((-0.05 + 0.11 * (j - k / 2), -0.37, 0.16), (0.0 + 0.11 * (j - k / 2), -0.3, 0.36), dark, M=T(q.x, q.y, z) @ turn(math.degrees(a) - 90))
        c.cols.append([q.x - 0.33, q.y - 0.33, z, q.x + 0.33, q.y + 0.33, z + 0.44])
    c.m.lathe([(0.55, 0), (0.55, 0.12), (0.4, 0.2), (0.34, 0.75), (0.46, 0.86), (0.46, 0.94), (0, 0.94)], pale, n=8, M=T(*mid, z) @ turn(22.5), smooth=False)
    for s in (-1, 1):  # two forks that held something long
        c.m.box((s * 0.3 - 0.03, -0.05, 0.94), (s * 0.3 + 0.03, 0.05, 1.05), gold, M=T(*mid, z))
        for q in (-1, 1):
            c.m.box((s * 0.3 - 0.03, q * 0.05 - 0.015, 1.05), (s * 0.3 + 0.03, q * 0.05 + 0.015, 1.15), gold, M=T(*mid, z))
    c.cols.append([-0.5, mid[1] - 0.5, z, 0.5, mid[1] + 0.5, z + 1.0])
    # nine cuts in the far wall
    rnd, y = random.Random('nine cuts'), y0 + 8.0 - 0.012
    for k in range(9):
        x, bend = -2.0 + 0.5 * k, 0.2 * (1 - k / 8) ** 1.5
        pts = [(x + 0.28 - 0.56 * j / 6 + bend * math.sin(1.7 * j + k), z + 2.5 - 1.5 * j / 6) for j in range(7)]
        for (ax, az), (bx, bz) in zip(pts, pts[1:]):
            w = 0.02 if k < 8 else 0.028
            quad(c, [(ax - w, y, az), (ax + w, y, az), (bx + w, y, bz), (bx - w, y, bz)], dark, (0, -1, 0))
    # racks down both sides, empty; only the marks in the dust say what hung there
    w = P.timber(P.WOOD_DARK)
    for s in (-1, 1):
        for h in (0.9, 1.9):
            a, b = sorted((s * 3.98, s * 3.84))
            c.m.box((a, mid[1] - 1.9, z + h), (b, mid[1] + 1.9, z + h + 0.1), w['Y'])
            for k in range(8):
                v = mid[1] - 1.7 + 3.4 * k / 7
                a, b = sorted((s * 3.86, s * 3.72))
                c.m.box((a, v - 0.02, z + h + 0.02), (b, v + 0.02, z + h + 0.07), w['X'])
        for k in range(7):
            v = mid[1] - 1.46 + 3.4 * k / 7
            x = s * 3.985
            quad(c, [(x, v - 0.03, z + 0.55), (x, v + 0.03, z + 0.55), (x, v + 0.02, z + 2.3), (x, v - 0.02, z + 2.3)], paint('Pale', '#b8ae99'), (-s, 0, 0))
    for s in (-1, 1):
        U.sconce(c, s * 2.0, y0 + 0.02, z + 1.8, 180, 6.5)
        U.sconce(c, s * 1.9, y0 + 7.98, z + 2.85, 0, 6.5)
    mark(c, 'gift', 0, mid[1] - 1.0, z, 180)
    thing(c, 'cuts', 0.9, y0 + 6.4, z, 180)
    thing(c, 'seats', -0.9, y0 + 1.0, z, 180)


def sealed_room(c):
    """Behind the seam in the cliff: a room one person cut and lives in. The bed is a shelf of rock; a nail for a cup by the lamp, and the nail is new; on
    the shelf for hats a space marked off in charcoal."""
    z = 0.1
    c.tunnel([(0, 0, 0), (0.5, 3.5, 0), (0, 7.2, z)], 1.15, 2.6, 2.4)
    c.chamber((0, 11.0, z), 3.9, 3.2)
    c.tunnel([(-2.6, 12.6, z), (-4.6, 12.6, z)], 1.35, 2.3, 2.4)
    c.shaft(1.5, 12.2, 2.4, 8.5, 0.5)
    c.carve(P.flat('#7d7666', name='underSealFloor'), rockwall('underSeal', '#a39a86', 0.16))
    c.mouth(1.15, 2.6, 7.0)
    c.daylight(0, 9)
    c.lights[-1]['z'] = z + 2.1
    w, pale = P.timber(P.WOOD), P.flat('#b9ae96', name='ramDressed', bands=True)
    # the slab that shuts it, rolled back into its groove
    c.m.lathe([(0, -0.11), (0.95, -0.11), (1.0, -0.05), (1.0, 0.05), (0.95, 0.11), (0, 0.11)], pale, n=18, M=T(1.95, 6.9, 0.98) @ turn(90, 'X'), smooth=False)
    c.cols.append([1.05, 6.75, 0, 2.9, 7.05, 1.9])
    # the bed
    c.m.box((-5.9, 11.6, z - 0.1), (-4.1, 13.7, z + 0.42), pale, skip=('bottom',))
    c.cols.append([-5.9, 11.6, z, -4.1, 13.7, z + 0.5])
    M = T(-4.75, 12.62, z + 0.42)
    c.m.box((-0.5, -0.95, 0), (0.5, 0.95, 0.07), mat('straw'), M=M, skip=('bottom',))
    c.m.box((-0.53, -0.93, 0.06), (0.53, 0.35, 0.14), mat('kitCloth5f6e7a'), M=M, skip=('bottom',))
    c.m.box((-0.28, 0.58, 0.07), (0.28, 0.84, 0.18), mat('kitClothc2b28a'), M=M)
    c.spot('sleep', I, -3.6, 12.4, 90, z=z)
    c.spots[-1].update(act='stand', id='bed', kind='thing')
    # the shelf for hats
    p = c.reach((2.0, 11.4, z + 1.7), (1, 0, 0), 5)
    M = T(p.x - 0.1, 10.5, z)
    c.m.box((-0.38, -1.15, 1.55), (0.25, 1.15, 1.6), w['Y'], M=M)
    for v in (-0.8, 0.8):
        c.m.strut(M @ Vector((-0.28, v, 1.55)), M @ Vector((0.12, v, 1.2)), 0.05, 0.05, w['X'])
    for v in (-0.75, -0.05):
        c.m.lathe([(0.3, 0.0), (0.16, 0.1), (0.05, 0.2), (0, 0.22)], mat('straw'), n=12, M=M @ T(-0.07, v, 1.6), smooth=False)
    coal = paint('Coal', '#2f2b27')
    for v0, v1, u0, u1 in ((0.4, 0.415, -0.36, 0.1), (1.03, 1.045, -0.36, 0.1), (0.4, 1.045, -0.36, -0.345)):
        c.m.box((u0, v0, 1.6), (u1, v1, 1.604), coal, M=M, skip=('bottom',))
    c.solid(M, (-0.38, -1.15, 1.2), (0.3, 1.15, 1.9))
    # by the lamp: two nails, a cup on the old one
    q = c.reach((-1.0, 12.8, z + 1.45), (0, 1, 0), 5)
    o = Vector((-1.0, q.y, z))
    c.m.box((-0.55, -0.32, 0.86), (0.55, 0.15, 0.91), w['X'], M=T(*o))
    for s in (-1, 1):
        c.m.strut(o + Vector((s * 0.4, -0.26, 0.86)), o + Vector((s * 0.4, 0.1, 0.5)), 0.05, 0.05, w['Y'])
    oil_lamp(c, o.x - 0.3, o.y - 0.12, z + 0.91, 7.0)
    U.scroll(c, o.x + 0.2, o.y - 0.1, z + 0.94, 20)
    for u, tone in ((0.14, 'flat4a423a'), (0.36, 'kitGilt')):
        c.m.strut(o + Vector((u, 0.12, 1.5)), o + Vector((u, -0.16, 1.53)), 0.018, 0.018, mat(tone))
    U.cup(c, o.x + 0.14, o.y - 0.14, z + 1.38)
    c.cols.append([o.x - 0.55, o.y - 0.32, z + 0.4, o.x + 0.55, o.y + 0.3, z + 1.0])
    # a mat to sit on, in the light that falls
    c.m.lathe([(0, 0), (0.45, 0), (0.45, 0.05), (0, 0.06)], mat('straw'), n=16, M=T(1.3, 11.9, z), smooth=False)
    U.strokes(c, *(c.reach((2.0, 13.2, z + 1.5), (0.5, 1, 0), 5) - Vector((0.05, 0.1, 0))), 28, 3, 20, h=0.1, gap=0.05, line=0.17, m='flatcdbba6')
    for k in range(3):
        P.jar(c.m, (-2.4 + 0.5 * k, 8.55 - 0.1 * k, z), 0.6 + 0.1 * (k == 1), body=('#5a4f42', '#7a6a54', '#4a5256')[k], lid='#c2a27a')
        c.cols.append([-2.65 + 0.5 * k, 8.3 - 0.1 * k, z, -2.15 + 0.5 * k, 8.8 - 0.1 * k, z + 0.5])
    thing(c, 'nail', -1.0, o.y - 1.1, z, 180)
    thing(c, 'hats', p.x - 1.25, 10.6, z, 90)


# -- a garden under a hill ---------------------------------------------------------------------------------------------------------------------------

def _herb(c, rnd, x, y, z, kind):
    """One plant, in one of five habits."""
    leaf = [mat('vegLeaf' + h) for h in ('57733f', '6f8a4a', '86995a')]
    o = Vector((x, y, z))
    if kind in (0, 1):  # a tuft of blades, or broad leaves lying out
        n, high, out, wide = (9, 0.42, 0.16, 0.022) if kind == 0 else (7, 0.2, 0.26, 0.075)
        for k in range(n):
            a = math.tau * k / n + rnd.uniform(-0.3, 0.3)
            d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)) * wide
            h = high * rnd.uniform(0.75, 1.15)
            m, t = o + d * out * 0.5 + UP * h * 0.75, o + d * out * (1.3 if kind else 1.0) + UP * h * (0.8 if kind else 1.0)
            c.m.add([tuple(q) for q in (o - s * 0.4, o + s * 0.4, m + s, t, m - s)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)], leaf[(k + kind) % 3], smooth=False)
    elif kind == 2:  # a stem with a red head of berries
        U.pole(c, o, o + UP * 0.5, 0.009, leaf[0], 4)
        for k in range(5):
            a = math.tau * k / 5
            d, s = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)) * 0.05
            b = o + UP * 0.3
            c.m.add([tuple(q) for q in (b, b + d * 0.14 + s + UP * 0.03, b + d * 0.28 - UP * 0.02, b + d * 0.14 - s + UP * 0.03)], [(0, 1, 2, 3), (3, 2, 1, 0)], leaf[1], smooth=False)
        for k in range(6):
            a = 2.4 * k
            P.ball(c.m, (x + 0.035 * math.cos(a), y + 0.035 * math.sin(a), z + 0.5 + 0.02 * (k % 3)), 0.026, mat('flata83a2a'), n=5, rings=3)
    elif kind == 3:
        U.flowers(c, x, y, z, 5, 'flate6dfcd' if rnd.random() < 0.5 else 'flatc7a4b8', 0.14, 0.34)
    else:  # caps that like the dark
        for k in range(4):
            a, h = 2.4 * k + x, rnd.uniform(0.07, 0.2)
            q = T(x + 0.1 * math.cos(a), y + 0.1 * math.sin(a), z)
            c.m.lathe([(0.018, 0), (0.014, h)], mat('flate6dcc6'), n=5, M=q)
            c.m.lathe([(0.012, h - 0.01), (0.07, h), (0.055, h + 0.035), (0, h + 0.055)], mat('flat9a5a3c' if k % 2 else 'flatb98a52'), n=8, M=q)


def herb_garden(c):
    """Under a hole in the hill somebody has laid out beds, by how much sun each can bear: the lovers of light in the middle, the caps along the wall."""
    z, mid = -1.4, Vector((0, 27, -1.4))
    c.tunnel([(0, 0, 0), (-0.8, 7, -0.6), (0, 14.5, z)], 1.6, 2.8, 2.2)
    c.chamber(mid, 11.5, 8.4)
    c.chamber((12.2, 31.5, z), 3.6, 3.4)
    c.shaft(0.6, 27.4, z + 6.2, 17.0, 2.5)
    c.bowl(-7.0, 32.6, z, 2.9, 0.9)
    c.carve(*ground('Herb', '6f7a62', '5a5240', 0.3)())
    c.mouth(1.6, 2.8)
    c.daylight(0, 19)
    c.light(0.6, 27.4, z + 4.4, 16, day=True)
    for x, y in ((-5.5, 22.5), (6.5, 24.0), (-3.0, 33.0)):
        c.light(x, y, z + 3.4, 9.5, day=True)
    c.water(0, 0.14)
    rnd = random.Random('herb garden')
    stone, soil, wet, w = P.stone(1.2, 0.3, hexcol='#8b8878'), paint('Soil', '#4a3a2a'), paint('SoilWet', '#3b2e22'), P.timber(P.WOOD)
    ring = lambda r, a: Vector((mid.x + r * math.cos(math.radians(a)), mid.y + r * math.sin(math.radians(a)), z))

    def bed(r0, r1, a0, a1, high, kinds, dark=False):
        n = max(3, round((a1 - a0) / 9))
        for k in range(n):
            a, b = a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n
            p = [ring(r0, a), ring(r1, a), ring(r1, b), ring(r0, b)]
            quad(c, [q + UP * (high - 0.06) for q in p], wet if dark else soil, (0, 0, 1))
            for (s, e), r, way in (((0, 3), r0, -1), ((1, 2), r1, 1)):
                u, v = ring(r + way * 0.22, a), ring(r + way * 0.22, b)
                quad(c, [p[s] + UP * high, p[e] + UP * high, v + UP * high, u + UP * high], stone, (0, 0, 1))
                out = (ring(1, (a + b) / 2) - mid) * way
                quad(c, [u - UP * 0.2, v - UP * 0.2, v + UP * high, u + UP * high], stone, tuple(out))
                quad(c, [p[s] + UP * (high - 0.07), p[e] + UP * (high - 0.07), p[e] + UP * high, p[s] + UP * high], stone, tuple(-out))
            c.cols.append([min(q.x for q in p) - 0.05, min(q.y for q in p) - 0.05, z, max(q.x for q in p) + 0.05, max(q.y for q in p) + 0.05, z + high])
        for a, way in ((a0, -1), (a1, 1)):  # its two ends
            t = Vector((-math.sin(math.radians(a)), math.cos(math.radians(a)), 0)) * way
            i, o = ring(r0 - 0.22, a), ring(r1 + 0.22, a)
            c.m.add([tuple(q) for q in (i - UP * 0.2, o - UP * 0.2, o + UP * high, i + UP * high, i + t * 0.2 - UP * 0.2, o + t * 0.2 - UP * 0.2, o + t * 0.2 + UP * high, i + t * 0.2 + UP * high)],
                    [(4, 5, 6, 7), (3, 2, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)], stone, smooth=False, hint=lambda q, m=(i + o) / 2 + t * 0.1: q - m)
        rows = max(1, round((r1 - r0) / 0.5))
        for j in range(rows):
            r = r0 + (r1 - r0) * (j + 0.5) / rows
            steps = max(2, round(math.radians(a1 - a0) * r / 0.55))
            for k in range(steps):
                q = ring(r + rnd.uniform(-0.05, 0.05), a0 + (a1 - a0) * (k + 0.5) / steps)
                _herb(c, rnd, q.x, q.y, z + high - 0.06, kinds[j % len(kinds)])
    for k in range(3):
        bed(2.0, 3.6, 20 + 120 * k, 110 + 120 * k, 0.45, (3, 2, (0, 1, 2)[k]))
    for a0, a1, kinds in ((-60, -15, (1, 0)), (5, 30, (0, 0)), (70, 112, (1, 2)), (190, 245, (0, 1))):
        bed(5.5, 6.9, a0, a1, 0.35, kinds)
    for a0, a1 in ((40, 62), (168, 184)):
        bed(8.3, 9.2, a0, a1, 0.3, (4, 4), True)
    # one old tree that found the light, in the middle
    o = Vector((mid.x, mid.y, z))
    bark = P.flat('#5c4f3a', name='miBark5c4f3a', bands=True)
    c.m.tube([(o - UP * 0.2, 0.3), (o + Vector((0.15, 0, 0.8)), 0.2), (o + Vector((-0.1, 0.1, 1.7)), 0.16), (o + Vector((0.2, 0.2, 2.5)), 0.1)], bark, n=9, cap_end=True)
    for k, (dx, dy, dz, r) in enumerate(((0.3, 0.3, 2.9, 0.95), (-0.9, 0.2, 2.45, 0.7), (0.9, -0.5, 2.3, 0.62))):
        c.m.tube([(o + Vector((0, 0.05, 1.5 + 0.2 * k)), 0.08), (o + Vector((dx * 0.6, dy * 0.6, dz - 0.2)), 0.05), (o + Vector((dx, dy, dz)), 0.03)], bark, n=6)
        wildwood._crown(c.m, rnd, o + Vector((dx, dy, dz)), r, [mat('vegLeaf' + h) for h in ('57733f', '6f8a4a', '86995a')], 0)
    c.cols.append([-0.35, mid.y - 0.35, z, 0.35, mid.y + 0.35, z + 2])
    # water led from the pool in split bamboo, on forked sticks
    bam = P.flat('#9a9a5c', name='lcBamboo9a9a5c', bands=True)
    line = [Vector((-5.2, 31.6, z + 0.75)), Vector((-2.9, 29.7, z + 0.64)), Vector((-1.5, 28.6, z + 0.56))]
    for a, b in zip(line, line[1:]):
        c.m.strut(a, b, 0.11, 0.05, bam)
        for q in (a, b):
            U.pole(c, (q.x, q.y, z - 0.1), (q.x, q.y, q.z), 0.025, bam, 5)
    # where one works: a bench, a rack for drying, baskets, a hoe
    U.bench(c, 11.4, 33.9, z, 0, 1.7)
    M, tops = U.shelf(c, 14.6, 31.6, z, 90 - 180, 1.8, 1.7)
    for k, h in enumerate(tops):
        for j in range(3):
            q = M @ Vector((-0.55 + 0.55 * j, 0, h))
            c.m.lathe([(0.13, 0), (0.18, 0.05), (0.15, 0.05), (0, 0.03)], mat('straw'), n=10, M=T(*q), smooth=False)
            c.m.lathe([(0.13, 0.04), (0.06, 0.09), (0, 0.1)], mat(('vegLeaf86995a', 'flata83a2a', 'flatb98a52')[(j + k) % 3]), n=8, M=T(*q), smooth=False)
    for x, y in ((9.9, 32.9), (10.5, 29.6)):
        c.m.lathe([(0.2, 0), (0.3, 0.32), (0.27, 0.32), (0.2, 0.12), (0, 0.12)], mat('flatb98a52'), n=12, M=T(x, y, z), smooth=False)
        c.cols.append([x - 0.25, y - 0.25, z, x + 0.25, y + 0.25, z + 0.32])
    U.hang(c, 12.2, 31.4, z, 8.5)
    U.hang(c, -0.4, 10.8, -1.0, 8.5)
    thing(c, 'beds', 0.4, 19.6, z, 180)
    thing(c, 'tree', 4.5, 27.0, z, 90 - 180)
    thing(c, 'bench', 11.4, 32.6, z, 180)
    thing(c, 'pool', -4.6, 30.0, z, -130)


# -- small lands of their own ---------------------------------------------------------------------------------------------------------------------------

def pocket(c, night):
    """A round piece of ground with a sky of its own and the light in it: grass, a pond, one tree, a table for two. Past the stones at its edge there is
    mist and nothing more."""
    mid, rnd = Vector((0, 17.5, 0)), random.Random('pocket')
    c.tunnel([(0, 0, 0), (0, 6, 0)], 1.25, 2.5, 2.6)
    c.chamber(mid, 13.5, 11.5)
    grass, sky_ = (('#3f5242', '#26345a') if night else ('#6f8a4a', '#d8a890'))
    c.carve(P.flat(grass, name='lcPocketGrass' + grass[1:], scale=2, depth=0.14), P.flat(sky_, name='lcPocketSky' + sky_[1:], scale=0.3, depth=0.02))
    # the way back: a sheet of light between two posts of stone
    glow = P.flat('#cfdbe0', name=caverns.SKY)
    quad(c, [(-2.2, 0.35, -0.3), (2.2, 0.35, -0.3), (2.2, 0.35, 3.6), (-2.2, 0.35, 3.6)], glow, (0, 1, 0))
    c.cols.append([-2.3, -0.6, -0.5, 2.3, 0.4, 4.0])
    U.ways(c)
    c.light(0, 1.9, 1.5, 7, day=True)
    pale = P.flat('#a7a596' if not night else '#8a93a0', name='lcPocketStone' + ('N' if night else 'D'), scale=2, depth=0.2)
    for s in (-1, 1):
        c.m.taper((s * 1.35, 5.6), -0.2, 2.5, (0.5, 0.5), (0.36, 0.36), pale)
        c.cols.append([s * 1.35 - 0.26, 5.34, 0, s * 1.35 + 0.26, 5.86, 2.5])
    c.m.box((-1.8, 5.4, 2.5), (1.8, 5.8, 2.78), pale)
    # the edge: stones, and behind them mist that hides where the ground ends
    for k in range(40):
        a = math.tau * k / 40
        if abs((math.degrees(a) + 90 + 180) % 360 - 180) < 14:
            continue
        x, y, s = mid.x + 10.9 * math.cos(a), mid.y + 10.9 * math.sin(a), rnd.uniform(0.35, 0.75)
        C._rock(c.m, rnd, (x, y, s * 0.3), (s, s * 0.85, s * 0.8), pale)
        c.cols.append([x - 0.75, y - 0.75, 0, x + 0.75, y + 0.75, 1.6])
    mist = [P.flat(h, name='lcMist' + h[1:], scale=0.4, depth=0.02) for h in (('#3c4c74', '#556892') if night else ('#e4c3b0', '#f0dcc8'))]
    for k in range(46):
        a, r = math.tau * k / 46, 12.1 + 0.5 * (k % 2)
        if abs((math.degrees(a) + 90 + 180) % 360 - 180) < 12:
            continue
        P.ball(c.m, (mid.x + r * math.cos(a), mid.y + r * math.sin(a), 0.25), rnd.uniform(1.0, 1.7), mist[k % 2], n=10, rings=6, squash=(1.1, 1.1, 0.7))
    # the sky's own light
    q = mid + Vector((-4.2, 5.5, 7.2))
    P.ball(c.m, tuple(q), 0.75, mat('lanternPapere6eef6' if night else 'lanternPaperffd9a0'), n=18, rings=12)
    c.light(q.x * 0.8, q.y - 1.0, q.z - 1.4, 17, day=night)
    for dx, dy in ((6, -4), (-6, -5), (6, 6), (0, 0)):
        c.light(mid.x + dx, mid.y + dy, 5.0, 11.5, day=night)
    if night:
        star = mat('lanternPaperffcf7a')
        for k in range(90):
            a, e = rnd.uniform(0, 6.28), rnd.uniform(0.25, 1.45)
            d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
            p, s = c.reach(mid + UP * 1.0, d, 20) - d * 0.06, rnd.uniform(0.025, 0.07)
            c.m.lathe([(0, -s), (s, 0), (0, s)], star, n=5, M=T(*p), smooth=False)
    else:
        for k in range(11):  # long thin clouds
            a, e = rnd.uniform(0, 6.28), rnd.uniform(0.35, 1.0)
            d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
            p = c.reach(mid + UP * 1.0, d, 20) - d * 0.3
            for j in range(3):
                c.m.lathe([(0, -0.14), (0.7, -0.05), (0.85, 0.02), (0.5, 0.13), (0, 0.18)], mist[(j + k) % 2], n=10, M=T(*(p + UP * 0.14 * j)) @ turn(math.degrees(a) + 90) @ T(0.9 * (j - 1), 0, 0) @ Matrix.Diagonal((1.7, 0.4, 1, 1)))
    # the pond, a stone walk, the tree and the table under it
    U.disc(c, -4.6, 19.6, 0.05, 2.7, mat('pondWater'), 22)
    for k in range(20):
        a, s = math.tau * k / 20, rnd.uniform(0.2, 0.36)
        C._rock(c.m, rnd, (-4.6 + 2.8 * math.cos(a), 19.6 + 2.8 * math.sin(a), 0.06), (s, s * 0.8, s * 0.55), pale)
    c.cols.append([-6.5, 17.7, -0.1, -2.7, 21.5, 0.5])
    for k in range(9):
        y = 6.6 + 1.25 * k
        c.m.lathe([(0.42, -0.05), (0.4, 0.05), (0, 0.06)], pale, n=8, M=T(0.35 * math.sin(k * 0.9) + 0.12 * k, y, 0) @ turn(31 * k), smooth=False)
    o, bark = Vector((4.4, 20.4, 0)), P.flat('#5c4f3a', name='miBark5c4f3a', bands=True)
    c.m.tube([(o - UP * 0.2, 0.42), (o + Vector((-0.3, 0, 1.0)), 0.3), (o + Vector((-0.1, 0.1, 2.1)), 0.24), (o + Vector((-0.9, -0.2, 3.1)), 0.16), (o + Vector((-1.7, -0.4, 3.7)), 0.08)], bark, n=10, cap_end=True)
    leaf = [paint('Leaf', h) for h in (('#33445a', '#4d6280', '#7f95b0') if night else ('#b56a72', '#d492a0', '#f0c4cc'))]
    for k, (dx, dy, dz, r) in enumerate(((-1.9, -0.5, 3.9, 1.15), (0.7, 0.5, 3.6, 1.25), (-0.5, 1.1, 4.5, 1.0), (0.3, -1.2, 3.2, 0.85))):
        c.m.tube([(o + Vector((-0.15, 0.05, 1.8 + 0.2 * k)), 0.13), (o + Vector((dx * 0.6, dy * 0.6, dz - 0.35)), 0.08), (o + Vector((dx, dy, dz)), 0.04)], bark, n=6)
        wildwood._crown(c.m, rnd, o + Vector((dx, dy, dz)), r, leaf, 0)
    c.cols.append([o.x - 0.5, o.y - 0.45, 0, o.x + 0.4, o.y + 0.45, 2.5])
    for k in range(40):  # what the tree let fall
        a, r = rnd.uniform(0, 6.28), rnd.uniform(0.6, 3.0)
        M = T(o.x - 0.5 + r * math.cos(a), o.y + r * math.sin(a), 0.03) @ turn(rnd.uniform(0, 360))
        c.m.add([(0, -0.05, 0), (0.03, 0, 0.008), (0, 0.05, 0), (-0.03, 0, 0.008)], [(0, 1, 2, 3)], leaf[1 + k % 2], smooth=False, hint=(0, 0, 1), M=M)
    t = Vector((2.2, 17.6, 0))
    c.m.lathe([(0.2, 0), (0.16, 0.5), (0.5, 0.58), (0.5, 0.68), (0, 0.68)], pale, n=10, M=T(*t), smooth=False)
    c.cols.append([t.x - 0.42, t.y - 0.42, 0, t.x + 0.42, t.y + 0.42, 0.68])
    for s in (-1, 1):
        c.m.lathe([(0.2, 0), (0.24, 0.2), (0.2, 0.42), (0, 0.42)], pale, n=9, M=T(t.x + s * 0.95, t.y, 0), smooth=False)
        c.cols.append([t.x + s * 0.95 - 0.2, t.y - 0.2, 0, t.x + s * 0.95 + 0.2, t.y + 0.2, 0.42])
        U.cup(c, t.x + 0.24 * s, t.y, 0.68)
    for k in range(70):
        a, r = rnd.uniform(0, 6.28), 10.2 * math.sqrt(rnd.random())
        x, y = mid.x + r * math.cos(a), mid.y + r * math.sin(a)
        if math.hypot(x + 4.6, y - 19.6) > 3.2 and abs(x - 0.5) > 0.9 and math.hypot(x - t.x, y - t.y) > 1.4:
            if k % 4 == 0 and not night:
                U.flowers(c, x, y, 0.02, 4, 'flate6dfcd', 0.14, 0.2)
            else:
                _herb(c, rnd, x, y, 0.0, 0)
    thing(c, 'table', t.x, t.y - 1.3, 0, 180)
    thing(c, 'pond', -1.9, 16.6, 0, -140)
    mark(c, 'middle', 0.6, 14.0, 0, 180)


# -- Soul Valley: the kilns from within ------------------------------------------------------------------------------------------------------

def kilns_below(c):
    """Behind the cold mouth one climbs down into the kilns. Five round chambers of burnt brick, each on its own floor, and between them the flues as they
    breathe: the fourth into the third, the third into the first, the first into the fifth. The second breathes into nothing."""
    at = {2: Vector((0, 11, -1.0)), 4: Vector((-12.5, 17, -2.4)), 3: Vector((-9.5, 29.5, -3.6)), 1: Vector((3.5, 31, -4.8)), 5: Vector((14.0, 23.5, -6.0))}
    c.tunnel([(0, 0, 0), (0, 5, -0.2), at[2]], 1.35, 2.5, 2.4)
    for k, p in at.items():
        c.chamber(p, 3.9, 4.4)
    for a, b in ((2, 4), (4, 3), (3, 1), (1, 5)):  # the flues: a stoker's height, no more
        c.tunnel([at[a], at[a].lerp(at[b], 0.5) + UP * 0.1, at[b]], 1.2, 2.35, 3.0)
    for k, p in at.items():
        c.shaft(p.x + 0.4, p.y + 0.3, p.z + 3.4, p.z + 9.0, 0.6)
    c.carve(P.flat('#4e423e', name='underKilnFloor'), rockwall('underKiln', '#5a4a48', 0.2))
    c.mouth(1.35, 2.5)
    brick, burnt, ash, pale = P.stone(1.1, 0.2, hexcol='#8a5240'), P.stone(1.1, 0.2, hexcol='#4a3834'), paint('Ash', '#9a948c'), paint('AshPale', '#b8b2a6')
    rnd = random.Random('kilns below')
    for k, p in at.items():
        cold = k == 2
        # a hearth in the middle, its bars, and what the fire left
        c.m.lathe([(1.35, -0.1), (1.35, 0.42), (1.05, 0.48), (1.0, 0.2), (0, 0.16)], brick if k % 2 else burnt, n=14, M=T(*p), smooth=False)
        c.m.lathe([(1.0, 0.24), (0.55, 0.4), (0, 0.46)], ash if not cold else pale, n=12, M=T(*p), smooth=False)
        c.cols.append([p.x - 1.15, p.y - 1.15, p.z, p.x + 1.15, p.y + 1.15, p.z + 0.5])
        for j in range(5):
            x = -0.72 + 0.36 * j
            half = math.sqrt(1.15 ** 2 - x * x)
            c.m.strut((p.x + x, p.y - half, p.z + 0.5), (p.x + x, p.y + half, p.z + 0.5), 0.05, 0.05, mat('hoopIron'))
        for j in range(k):  # a mark for each: one stroke, two, three ..
            u = p.x + 0.16 * (j - (k - 1) / 2)
            c.m.box((u - 0.025, p.y - 1.37, p.z + 0.1), (u + 0.025, p.y - 1.3, p.z + 0.34), pale)
        # brick round the foot of the wall, as high as a child, a piece of it fallen here and there
        n = 28
        whole = [(c.reach(p + UP * 1.0, (math.cos(math.tau * (j + 0.5) / n), math.sin(math.tau * (j + 0.5) / n), 0), 9) - p).to_2d().length < 4.4 for j in range(n)]
        high = [(1.5 if rnd.random() < 0.78 else rnd.choice((0.6, 0.9, 1.2))) if w_ else 0 for w_ in whole]
        for j in range(n):
            if not high[j]:
                continue
            a, b, h = math.tau * j / n, math.tau * (j + 1) / n, high[j]
            at_ = lambda r, t, z_: (p.x + r * math.cos(t), p.y + r * math.sin(t), p.z + z_)
            stuff, face = burnt if k % 2 else brick, (-math.cos((a + b) / 2), -math.sin((a + b) / 2), 0)
            quad(c, [at_(3.4, a, -0.1), at_(3.4, b, -0.1), at_(3.4, b, h), at_(3.4, a, h)], stuff, face)
            quad(c, [at_(3.4, a, h), at_(3.4, b, h), at_(4.3, b, h), at_(4.3, a, h)], stuff, (0, 0, 1))
            for t, q, way in ((a, high[j - 1], 1), (b, high[(j + 1) % n], -1)):
                if q < h:
                    quad(c, [at_(3.4, t, q - 0.1), at_(4.3, t, q - 0.1), at_(4.3, t, h), at_(3.4, t, h)], stuff, (math.sin(t) * way, -math.cos(t) * way, 0))
        c.daylight(k_of(c, p), 7.5)
        c.lights[-1]['z'] = p.z + 2.7
        if not cold:
            g = p + Vector((0.3, -0.2, 0.46))
            H_ember(c, g, rnd)
            c.light(p.x, p.y, p.z + 1.5, 7.5)
    # the baskets of those who fed them, in a row with their handles the same way
    for j in range(5):
        x, y, z = -2.6 + 0.02 * j, 9.2 + 0.72 * j, at[2].z
        c.m.lathe([(0.2, 0), (0.29, 0.3), (0.26, 0.3), (0.19, 0.06), (0, 0.06)], mat('flatb98a52'), n=10, M=T(x, y, z), smooth=False)
        c.m.tube([(Vector((x, y + 0.27 * math.cos(a), z + 0.3 + 0.3 * math.sin(a))), 0.018) for a in (math.pi * q / 7 for q in range(8))], mat('flat6f4827'), n=5)
    c.cols.append([-2.95, 8.9, at[2].z, -2.3, 12.4, at[2].z + 0.5])
    oil_lamp(c, 1.9, 8.6, at[2].z, 6.5)
    for a, b in ((2, 4), (4, 3), (3, 1), (1, 5)):  # soot along the roof of each flue, darker the way it breathes
        m = at[a].lerp(at[b], 0.5)
        c.light(m.x, m.y, m.z + 1.7, 5.0)
        oil_lamp(c, m.x, m.y + 0.0, m.z + 0.1) if False else None
        d = (at[b] - at[a]).normalized()
        s = Vector((-d.y, d.x, 0))
        q = c.reach(m + UP * 1.3, s, 4)
        U.sconce(c, q.x, q.y, m.z + 1.5, math.degrees(math.atan2(-s.x, s.y)), 5.5)
    for k, p in at.items():
        thing(c, f'kiln{k}', p.x + 0.2, p.y - 2.1, p.z, 180)


def k_of(c, p):
    """Which shaft stands over a chamber."""
    return next(i for i, s in enumerate(c.shafts) if abs(s[0] - p.x - 0.4) < 0.01 and abs(s[1] - p.y - 0.3) < 0.01)


def H_ember(c, g, rnd):
    for j in range(16):
        a, r = rnd.uniform(0, 6.28), 0.75 * math.sqrt(rnd.random())
        P.ball(c.m, (g.x - 0.3 + r * math.cos(a), g.y + 0.2 + r * math.sin(a), g.z - 0.16 * r), rnd.uniform(0.05, 0.11), mat('lanternPaperff8a3c' if j % 3 else 'flat3a342c'), n=6, rings=3)


# -- the Marsh: the school with floating benches -----------------------------------------------------------------------------------------------------

def drowned_school(c):
    """One comes in over the sill, and the water is up to one's shins. Thirteen benches are afloat in it, the small ones in front. On the beam hangs a sheet
    of characters that was put there to dry, and on the top shelf three books have become one."""
    fl = -0.45
    hall = [(-0.9, 0.9, 0.0, 1.0, 0.0, 2.5), (-4.6, 4.6, 1.0, 10.6, fl, 3.3), (4.6, 7.4, 7.0, 10.6, fl, 2.9), (-0.7, 0.7, 10.6, 10.9, 1.0, 2.1)] + [(s0, s1, y, y + 1.2, 1.0, 2.2) for s0, s1 in ((-4.9, -4.6), (4.6, 4.9)) for y in (2.6, 5.0)]
    hew(c, hall, [], paint('Silt', '#4e493a'), mat('flat6a5c48'))
    U.door_in(c, 1.3, 2.1, reach=5.0, light=False)
    wood, dark, plaster, damp = P.timber('#6a5c48'), P.timber('#4a4238'), P.flat('#a9a48c', name='lcSchoolWall', scale=1.3, depth=0.14), P.flat('#6d7058', name='lcSchoolDamp', scale=1.3, depth=0.18)
    gaps = [('s', -0.9, 0.9, 2.5), ('e', 7.0, 10.6, 2.9)]
    U.lined(c, -4.6, 4.6, 1.0, 10.6, 0.75, 3.3, plaster, gaps + [('w', 2.6, 3.8, 9)] * 0)
    for s in (-1, 1):  # windows stand in it: the sheet of plaster behind each is covered by its light
        for y in (2.6, 5.0):
            x = s * 4.55
            quad(c, [(x, y, 1.0), (x, y + 1.2, 1.0), (x, y + 1.2, 2.2), (x, y, 2.2)], P.flat('#cfdbe0', name=caverns.SKY), (-s, 0, 0))
            a, b = sorted((s * 4.6, s * 4.48))
            for v0, v1, h0, h1 in ((y - 0.08, y + 1.28, 2.2, 2.32), (y - 0.08, y + 1.28, 0.9, 1.0), (y - 0.08, y, 1.0, 2.2), (y + 1.2, y + 1.28, 1.0, 2.2), (y + 0.57, y + 0.63, 1.0, 2.2), (y, y + 1.2, 1.57, 1.63)):
                c.m.box((a, v0, h0), (b, v1, h1), dark['Y'])
            c.light(s * 3.3, y + 0.6, 1.8, 6.5, day=True)
    U.lined(c, -4.6, 4.6, 1.0, 10.6, fl, 0.75, damp, [('s', -0.9, 0.9, 2.5), ('e', 7.0, 10.6, 2.9)])
    U.lined(c, 4.6, 7.4, 7.0, 10.6, fl, 2.9, damp, [('w', 7.0, 10.6, 2.9)])
    U.pool(c, -4.6, 7.4, 1.0, 10.6, -0.1)
    c.m.box((-0.95, 0.75, fl), (0.95, 1.05, 0.02), dark['X'])
    for k in range(2):  # a step down from the sill, under the water
        c.m.box((-0.9, 1.0 + 0.4 * k, fl), (0.9, 1.42 + 0.4 * k, -0.15 * (k + 1)), dark['X'], skip=('bottom',))
        c.cols.append([-0.9, 1.0 + 0.4 * k, fl - 0.1, 0.9, 1.42 + 0.4 * k, -0.15 * (k + 1)])
    for x in (-4.5, 4.5):
        for y in (1.1, 4.3, 7.0, 10.5):
            c.m.box((x - 0.1, y - 0.1, fl), (x + 0.1, y + 0.1, 3.0), dark['Z'], skip=('bottom',))
    for y in (4.3, 7.0):
        c.m.box((-4.6, y - 0.11, 2.75), (4.6, y + 0.11, 3.0), dark['X'])
    for k in range(9):
        y = 1.3 + 1.12 * k
        c.m.box((-4.6, y - 0.05, 3.12), (4.6, y + 0.05, 3.28), dark['X'], skip=('top',))
    c.m.box((-4.62, 1.0, -0.03), (-4.57, 10.6, 0.03), paint('Line', '#3c3f2e'))
    # thirteen benches: the small in front, each at the angle the water has given it
    rnd = random.Random('thirteen benches')
    spots = [(-3.2, 7.9, 12, 0), (-1.9, 8.8, -34, 0), (-0.2, 8.2, 5, 0), (1.3, 8.9, 61, 0), (2.8, 8.1, -12, 0), (-3.5, 5.6, 78, 1), (-1.6, 6.3, -8, 1), (1.2, 6.4, 24, 1), (3.4, 6.1, -50, 1), (-3.3, 3.2, -20, 2), (-3.9, 9.9, 3, 1), (2.9, 3.6, 40, 2), (3.5, 9.9, -4, 1)]
    for x, y, a, size in spots:
        w, d = (0.95, 1.25, 1.5)[size], (0.24, 0.27, 0.3)[size]
        M = T(x, y, -0.06) @ turn(a) @ turn(rnd.uniform(-3, 3), 'X') @ turn(rnd.uniform(-3, 3), 'Y')
        c.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, 0.06), wood['X'], M=M)
        for s in (-1, 1):
            c.m.box((s * w * 0.38 - 0.03, -d / 2 + 0.03, -0.3), (s * w * 0.38 + 0.03, d / 2 - 0.03, 0), dark['Z'], M=M, skip=('top',))
        if size:
            c.cols.append([x - 0.3, y - 0.3, fl, x + 0.3, y + 0.3, 0.05])
    # where the board was: a pale place, two pegs; the teacher's desk, still standing
    quad(c, [(-1.5, 10.57, 1.0), (1.5, 10.57, 1.0), (1.5, 10.57, 2.2), (-1.5, 10.57, 2.2)], paint('Pale', '#c6c1aa'), (0, -1, 0))
    for s in (-1, 1):
        c.m.box((s * 1.2 - 0.03, 10.4, 2.24), (s * 1.2 + 0.03, 10.6, 2.3), dark['Y'])
    # the sheet with a hundred characters, over the beam
    M = T(-1.7, 6.88, 1.45)
    c.m.box((-0.55, -0.006, 0), (0.55, 0.006, 1.56), mat('scroll'), M=M)
    c.m.box((-0.58, -0.02, -0.03), (0.58, 0.02, 0.01), dark['X'], M=M)
    for i in range(10):
        for j in range(10):
            u, v = -0.45 + 0.1 * i, 0.12 + 0.135 * j
            for q in range(2):
                a, b = rnd.uniform(-0.025, 0.025), rnd.uniform(-0.03, 0.03)
                c.m.box((u - 0.028 * (q == 0) - 0.005 + a * 0.3, -0.009, v + b), (u + 0.028 * (q == 0) + 0.005 + a * 0.3, -0.006, v + b + (0.01 if q == 0 else 0.07)), mat('flat3a342c'), M=M)
    # shelves in the side room; three books that have become one on the top
    M, tops = U.shelf(c, 6.0, 10.35, fl, 0, 2.2, 2.3, 0.34, 4, dark)
    for k in range(3):
        q = M @ Vector((-0.5 + 0.03 * k, 0, tops[-1] + 0.05 * k))
        U.book(c, q.x, q.y, q.z, 4 * k, mat('flat6d6a52') if False else 'flat6d6a52')
    for k in range(4):
        q = M @ Vector((0.1 + 0.2 * k, 0.02, tops[-1]))
        c.m.lathe([(0.05, 0), (0.07, 0.1), (0.06, 0.1), (0, 0.03)], mat('jar8a5a3c'), n=8, M=T(*q))
    c.m.box((5.0, 7.3, fl), (6.1, 7.9, 0.35), wood['X'], skip=('bottom',))
    c.cols.append([5.0, 7.3, fl, 6.1, 7.9, 0.35])
    c.light(5.9, 8.9, 1.9, 5.5, day=True)
    c.light(0, 2.4, 2.0, 5.5, day=True)
    thing(c, 'benches', 0.2, 3.4, fl, 180)
    thing(c, 'sheet', -1.5, 5.3 - 0.4, fl, 180)
    thing(c, 'shelf', 5.9, 9.3, fl, 180)


# -- the Wilds: a home in a tree -------------------------------------------------------------------------------------------------------------------------

def tree_home(c):
    """A round room where a great bough leaves the trunk. The bed hangs on ropes, the table grew here, and the round window looks along the bridges."""
    mid = Vector((0, 8.4, 0.1))
    c.tunnel([(0, 0, 0), (0, 4.5, 0.05), mid], 1.15, 2.5, 2.6)
    c.chamber(mid, 4.1, 4.2)
    c.tunnel([(2.5, 10.2, 0.1), (4.4, 11.6, 0.1)], 1.7, 2.6, 2.3)
    c.tunnel([(-3.0, 8.2, 1.15), (-5.4, 8.2, 1.15)], 0.72, 1.3, 2.0)   # the window
    c.shaft(-0.6, 9.2, 3.4, 7.0, 0.35)
    c.carve(P.flat('#6a5236', name='caveWoodFloor'), kit.painted('caveWood', '#6a5038', scale=2.2, depth=0.2))
    c.mouth(1.15, 2.5, 7.0)
    w, d, heart = P.timber(P.WOOD), P.timber(P.WOOD_DARK), P.flat('#8a7350', name='lcHeart', bands=True)
    U.sky(c, -4.9, 8.2, 0.9, 90, 2.0, 2.0, 8.5, 1.4)
    M = T(-3.95, 8.2, 1.75) @ turn(90, 'Y')
    for r, t in ((0.72, 0.07),):  # its round frame, and a cross of thin wood
        c.m.tube([(M @ Vector((r * math.cos(a), r * math.sin(a), 0)), t) for a in (math.tau * k / 24 for k in range(25))], d['X'], n=6)
    for a in (0, 90):
        c.m.strut(M @ turn(a) @ Vector((-0.7, 0, 0)), M @ turn(a) @ Vector((0.7, 0, 0)), 0.035, 0.035, d['X'])
    for k in range(24):  # the wood round it, smoothed by hands
        a, b = math.tau * k / 24, math.tau * (k + 1) / 24
        quad(c, [M @ Vector((q * math.cos(t), q * math.sin(t), -0.01)) for q, t in ((0.72, a), (1.75, a), (1.75, b), (0.72, b))], heart, (1, 0, 0))
    c.cols.append([-5.6, 7.3, 0.9, -3.8, 9.1, 2.6])
    # a floor of round slices of wood, set close
    rnd = random.Random('tree home')
    for k in range(64):
        r, a = 3.55 * math.sqrt((k + 0.5) / 64), 2.39996 * k
        s = rnd.uniform(0.33, 0.43)
        c.m.lathe([(s, -0.04), (s, 0.022), (s * 0.55, 0.026), (0, 0.026)], (heart, paint('Slice', '#7d6542'), paint('Slice', '#94794f'))[k % 3], n=11, M=T(mid.x + r * math.cos(a), mid.y + r * math.sin(a), mid.z), smooth=False)
    # the bed on its ropes, in the hollow where the bough begins
    o = Vector((4.1, 11.3, 0.1))
    B = T(o.x, o.y, o.z + 0.55) @ turn(-53)
    c.m.box((-0.5, -0.98, -0.05), (0.5, 0.98, 0.03), w['Y'], M=B)
    for s in (-1, 1):
        c.m.box((s * 0.5 - 0.035, -1.05, -0.06), (s * 0.5 + 0.035, 1.05, 0.12), d['Y'], M=B)
        for q in (-1, 1):
            p = B @ Vector((s * 0.5, q * 0.98, 0.1))
            U.rope(c, [p, (p.x * 0.96 + o.x * 0.04, p.y * 0.96 + o.y * 0.04, c.roof(p.x * 0.96 + o.x * 0.04, p.y * 0.96 + o.y * 0.04, o.z) + 0.1 if c.open(p.x * 0.96 + o.x * 0.04, p.y * 0.96 + o.y * 0.04, o.z + 1.0) else o.z + 2.5)], 0.018)
    c.m.box((-0.46, -0.95, 0.03), (0.46, 0.95, 0.1), mat('straw'), M=B)
    c.m.box((-0.49, -0.93, 0.09), (0.49, 0.4, 0.17), mat('kitCloth5f6e4a') if False else mat('kitCloth5f6e7a'), M=B)
    c.m.box((-0.26, 0.6, 0.1), (0.26, 0.88, 0.21), mat('kitClothc2b28a'), M=B)
    c.solid(T(o.x, o.y, o.z) @ turn(-53), (-0.5, -1.0, 0.3), (0.5, 1.0, 0.8))
    # a table that is a burr of the tree, two stools, a pot and two bowls
    c.m.lathe([(0.34, -0.1), (0.22, 0.3), (0.5, 0.62), (0.56, 0.7), (0, 0.71)], heart, n=13, M=T(-1.5, 9.9, 0.1), smooth=False)
    c.cols.append([-1.95, 9.45, 0.1, -1.05, 10.35, 0.8])
    for x, y in ((-0.6, 10.5), (-2.3, 9.0)):
        c.m.lathe([(0.19, 0), (0.17, 0.4), (0.2, 0.43), (0, 0.44)], w['Z'], n=9, M=T(x, y, 0.1), smooth=False)
        c.cols.append([x - 0.18, y - 0.18, 0.1, x + 0.18, y + 0.18, 0.54])
    P.jar(c.m, (-1.5, 10.05, 0.81), 0.28, body='#5a4f42', lid='#c2a27a')
    for x, y in ((-1.25, 9.8), (-1.75, 9.75)):
        U.cup(c, x, y, 0.81)
    # shelves that follow the wall, and on them what a household in a tree needs
    for z0, a0, a1 in ((1.15, 62, 112), (1.65, 66, 108)):
        n = 6
        for k in range(n):
            pts = []
            for a in (a0 + (a1 - a0) * k / n, a0 + (a1 - a0) * (k + 1) / n):
                v = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
                q = c.reach(mid + UP * z0, v, 8)
                pts += [q + v * 0.15, q - v * 0.28]
            a, b, e, f = pts
            for dz, look in ((0.0, (0, 0, 1)), (-0.045, (0, 0, -1))):
                quad(c, [(p.x, p.y, mid.z + z0 + dz) for p in (a, b, f, e)], w['X'], look)
            quad(c, [(b.x, b.y, mid.z + z0), (f.x, f.y, mid.z + z0), (f.x, f.y, mid.z + z0 - 0.045), (b.x, b.y, mid.z + z0 - 0.045)], d['X'], tuple(mid - b))
            g = (a + b + e + f) / 4
            if k % 2:
                P.jar(c.m, (g.x, g.y, mid.z + z0), 0.26, body=('#7a3226', '#5a4f42', '#4a5256')[k % 3], lid='#c2a27a')
            else:
                c.m.lathe([(0.07, 0), (0.12, 0.07), (0.1, 0.07), (0, 0.03)], mat('jar8a5a3c'), n=9, M=T(g.x, g.y, mid.z + z0))
    # a honey crock, a brush in it; a rope and hook by the way in, for letting baskets down
    P.jar(c.m, (2.9, 6.6, 0.1), 0.8, body='#8a5a3c', lid='#c2a27a')
    c.cols.append([2.6, 6.3, 0.1, 3.2, 6.9, 0.65])
    U.coil(c, -2.5, 5.9, 0.1)
    c.m.lathe([(0.2, 0), (0.28, 0.3), (0.25, 0.3), (0.18, 0.05), (0, 0.05)], mat('flatb98a52'), n=12, M=T(-2.0, 6.2, 0.1), smooth=False)
    U.hang(c, 0.5, 8.6, 0.1, 8.5)
    oil_lamp(c, 1.4, 11.7, mid.z + 1.15 if False else 0.1, 4.5)
    thing(c, 'bed', 2.6, 10.0, 0.1, 140)
    thing(c, 'window', -2.9, 7.7, 0.1, -90)
    thing(c, 'table', -0.9, 8.7, 0.1, 210)


# -- a junk below her deck ---------------------------------------------------------------------------------------------------------------------------------

def junk_hold(c):
    """Down the hatch: a hull shared into holds by walls that reach from side to side, so that if one fills the others float. Cargo in two, the crew's
    hammocks in the third, and aft, up three steps, the skipper's cabin with its stern window."""
    import delves
    plank, deck, w = P.timber('#6a4a2e'), P.timber('#7a5836'), P.timber(P.WOOD_DARK)
    half = (2.1, 2.5, 2.5, 2.3)
    spans = [(0.0, 3.4), (3.6, 8.4), (8.6, 13.4), (13.6, 18.0)]
    hall = [(-h, h, a, b, 0.0, 2.35) for h, (a, b) in zip(half, spans)]
    hall += [(-0.55, 0.55, b - 0.01, b + 0.21, 0.0, 2.0) for _, b in spans[:3]]
    cab = (-2.3, 2.3, 19.5, 24.6, 0.6, 2.95)
    hall += [(-0.55, 0.55, 17.99, 18.25, 0.0, 2.1)] + [(-0.55, 0.55, 18.25 + 0.42 * k, 18.25 + 0.42 * (k + 1), 0.2 * (k + 1), 2.1 + 0.2 * (k + 1)) for k in range(3)] + [cab]
    dim = paint('Joint', '#2c211a')
    hew(c, hall, [], dim, dim)
    delves.boards(c, hall, [kit.painted(f'deStrake{h}', '#' + h, scale=2.2, depth=0.06, grain='Y') for h in ('594433', '604a38', '523e2f')])
    delves.ladder(c, half[0])
    if not any(s['act'] == 'arrive' for s in c.spots):
        c.spot('arrive', I, 0, 2.7, 180)
        c.spot('leave', I, 0, 1.55, 0)
    for h, (a, b) in zip(half, spans):  # ribs, a knee under each beam
        n = max(2, round((b - a) / 1.3))
        for k in range(n + 1):
            y = a + 0.12 + (b - a - 0.24) * k / n
            for s in (-1, 1):
                x0, x1 = sorted((s * h, s * (h - 0.17)))
                c.m.box((x0, y - 0.08, 0), (x1, y + 0.08, 2.35), w['Z'], skip=('bottom', 'top'))
                c.m.strut((s * (h - 0.12), y, 1.75), (s * (h - 0.65), y, 2.28), 0.11, 0.12, w['Z'])
            if y > 1.6:
                c.m.box((-h, y - 0.08, 2.2), (h, y + 0.08, 2.35), w['X'], skip=('top',))
    for _, b in spans[:3] + [(0, 18.0)]:  # each wall's door frame, and a sill to hold water back
        for s in (-1, 1):
            c.m.box((s * 0.6 - 0.07, b - 0.05, 0), (s * 0.6 + 0.07, b + 0.25, 2.05), w['Z'], skip=('bottom',))
        c.m.box((-0.67, b - 0.05, 2.0), (0.67, b + 0.25, 2.12), w['X'])
        c.m.box((-0.55, b, 0), (0.55, b + 0.2, 0.12), w['X'], skip=('bottom',))
        c.cols.append([-0.55, b, -0.1, 0.55, b + 0.2, 0.12])
    # first: rope, a pump, a water butt
    for x, y in ((-1.5, 2.9), (-1.55, 2.2)):
        U.coil(c, x, y, 0)
    P.jar(c.m, (1.45, 2.6, 0), 1.15, body='#4a5256', lid='#6f4827')
    c.cols.append([1.05, 2.2, 0, 1.85, 3.0, 0.8])
    # second: jars packed in straw, tea in chests, a net over them
    for k in range(10):
        x, y = -2.0 + 0.62 * (k % 2), 4.2 + 0.74 * (k // 2)
        P.jar(c.m, (x, y, 0.06), 0.8, body=('#7a3226', '#5a2f24', '#8a5a3c')[k % 3], lid='#c2a27a')
    c.m.box((-2.35, 3.8, 0), (-1.05, 7.6, 0.16), mat('straw'), skip=('bottom',))
    c.cols.append([-2.5, 3.75, 0, -1.0, 7.65, 0.7])
    for k in range(7):
        x, y, z = 1.95 - 0.02 * k, 4.2 + 0.66 * (k % 4), 0.44 * (k // 4)
        M = c.at(x, y, z, 90 + 3 * (k % 2))
        P.crate(c.m, (-0.3, -0.24, 0), (0.3, 0.24, 0.43), mat('plankedb98a52_0.12'), mat('flat6f4827'), M=M)
    c.cols.append([1.55, 3.85, 0, 2.5, 6.6, 0.9])
    # third: three hammocks, a chest each, a board and its counters on a cask
    for k, (x, y) in enumerate(((-1.65, 9.0), (-1.65, 11.5), (1.65, 11.3))):
        long = 1.9
        pts = [Vector((x, y + long * j / 8, 1.0 + 0.45 * (2 * j / 8 - 1) ** 2)) for j in range(9)]
        cloth = mat(('kitClothd8cdb2', 'kitClothc2b28a', 'kitCloth5f6e7a')[k])
        for s in (-1, 1):
            c.m.add([tuple(q + Vector((u, 0, 0.16 * (abs(u) / 0.36) + s * 0.006))) for q in pts for u in (-0.36, 0.0, 0.36)], [(3 * j + i, 3 * j + i + 1, 3 * j + i + 4, 3 * j + i + 3) for j in range(8) for i in range(2)], cloth, smooth=False, hint=(0, 0, s))
        for e, q in ((pts[0], -1), (pts[-1], 1)):
            for u in (-0.3, 0.3):
                U.rope(c, [e + Vector((u, 0, 0.13)), e + Vector((0, 0.22 * q, 0.62))], 0.012)
            U.rope(c, [e + Vector((0, 0.22 * q, 0.62)), e + Vector((0, 0.26 * q, 0.85))], 0.016)
        c.cols.append([x - 0.36, y, 0.75, x + 0.36, y + long, 1.5])
    c.m.lathe([(0.3, 0), (0.36, 0.35), (0.3, 0.7), (0, 0.7)], plank['Z'], n=12, M=T(1.5, 9.6, 0), smooth=False)
    c.cols.append([1.2, 9.3, 0, 1.8, 9.9, 0.7])
    c.m.box((-0.24, -0.24, 0.7), (0.24, 0.24, 0.73), deck['X'], M=T(1.5, 9.6, 0) @ turn(18))
    for k in range(9):
        c.m.lathe([(0.022, 0), (0.022, 0.012), (0, 0.014)], mat('flate6dcc6' if k % 2 else 'flat3a342c'), n=7, M=T(1.5 + 0.13 * (k % 3 - 1), 9.6 + 0.13 * (k // 3 - 1), 0.73))
    # fourth: the galley: a hearth in a box of sand, a pot, strings of onions
    c.m.box((1.1, 15.0, 0), (2.25, 16.6, 0.45), P.stone(1.0, 0.25, hexcol='#8a6a58'), skip=('bottom',))
    c.cols.append([1.1, 15.0, 0, 2.3, 16.6, 0.5])
    c.m.lathe([(0.15, 0.5), (0.33, 0.62), (0.36, 0.85), (0.3, 0.85), (0.28, 0.66), (0, 0.62)], mat('hoopIron'), n=12, M=T(1.7, 15.8, 0))
    for k in range(7):
        P.ball(c.m, (1.7 + 0.16 * math.cos(2.4 * k), 15.8 + 0.16 * math.sin(2.4 * k), 0.47), 0.06, mat('lanternPaperff8a3c' if k % 2 else 'flat3a342c'), n=6, rings=3)
    c.light(1.2, 15.4, 1.3, 6.0)
    M, tops = U.shelf(c, -2.0, 15.8, 0, 90, 1.9, 1.8, 0.34, 4, P.timber(P.WOOD))
    for k in range(12):
        q = M @ Vector((-0.7 + 0.45 * (k % 4), 0, tops[k // 4]))
        c.m.lathe([(0.06, 0), (0.12, 0.08), (0.1, 0.08), (0, 0.03)], mat(('jarc4b08a', 'jar8a5a3c')[k % 2]), n=9, M=T(*q))
    for k in range(6):
        P.ball(c.m, (0.95 + 0.04 * (k % 2), 17.2, 2.0 - 0.1 * k), 0.055, mat('flatb98a52'), n=6, rings=4)
    # aft: the skipper's: a bed in a box, a table with a chart held down at its corners, a window over the wake
    x0, x1, y0, y1, z, top = cab
    quad(c, [(-1.5, y1 - 0.03, z + 0.95), (1.5, y1 - 0.03, z + 0.95), (1.5, y1 - 0.03, z + 1.85), (-1.5, y1 - 0.03, z + 1.85)], P.flat('#cfdbe0', name=caverns.SKY), (0, -1, 0))
    for u in (-1.5, -0.75, 0, 0.75, 1.5):
        c.m.box((u - 0.035, y1 - 0.1, z + 0.95), (u + 0.035, y1, z + 1.85), w['Z'])
    for h in (0.9, 1.38, 1.85):
        c.m.box((-1.6, y1 - 0.12, z + h), (1.6, y1, z + h + 0.07), w['X'])
    c.light(0, y1 - 1.3, z + 1.5, 8.5, day=True)
    M = T(-1.8, 22.9, z)
    c.m.box((-0.5, -1.0, 0), (0.45, 1.0, 0.5), plank['Y'], M=M, skip=('bottom',))
    c.m.box((-0.44, -0.94, 0.5), (0.36, 0.94, 0.57), mat('straw'), M=M, skip=('bottom',))
    c.m.box((-0.46, -0.94, 0.56), (0.38, 0.4, 0.64), mat('kitCloth7a3b34'), M=M, skip=('bottom',))
    c.m.box((-0.24, 0.6, 0.57), (0.2, 0.86, 0.68), mat('kitClothc2b28a'), M=M)
    c.solid(M, (-0.5, -1.0, 0), (0.45, 1.0, 0.65))
    M = T(1.15, 23.2, z)
    c.m.box((-0.75, -0.45, 0.7), (0.75, 0.45, 0.75), deck['X'], M=M)
    for s in (-1, 1):
        for q in (-1, 1):
            c.m.box((s * 0.66 - 0.035, q * 0.37 - 0.035, 0), (s * 0.66 + 0.035, q * 0.37 + 0.035, 0.7), w['Z'], M=M, skip=('bottom', 'top'))
    c.solid(M, (-0.75, -0.45, 0), (0.75, 0.45, 0.78))
    c.m.box((-0.5, -0.32, 0.75), (0.5, 0.32, 0.757), mat('scroll'), M=M, skip=('bottom',))
    U_line = [(-0.4, -0.2), (-0.2, -0.05), (-0.12, 0.14), (0.1, 0.1), (0.22, -0.08), (0.42, 0.02)]
    for (a, b), (e, f) in zip(U_line, U_line[1:]):
        c.m.strut(M @ Vector((a, b, 0.758)), M @ Vector((e, f, 0.758)), 0.014, 0.004, mat('flat3a342c'))
    for s in (-1, 1):
        for q in (-1, 1):
            P.ball(c.m, tuple(M @ Vector((s * 0.46, q * 0.28, 0.78))), 0.035, mat('kitBronze'), n=7, rings=4)
    c.m.lathe([(0, 0), (0.1, 0), (0.1, 0.045), (0, 0.045)], mat('kitBronze'), n=14, M=M @ T(0.2, 0.2, 0.757), smooth=False)
    U.bench(c, 1.15, 22.45, z, 180, 1.0)
    M, tops = U.shelf(c, 2.1, 20.6, z, -90, 1.5, 1.7, 0.32, 4, P.timber(P.WOOD_DARK))
    for k in range(18):
        q = M @ Vector((-0.55 + 0.2 * (k % 6), 0, tops[1 + k // 6] if k < 18 else 0))
        U.scroll(c, q.x, q.y, q.z + 0.03, 0, 0.032, 0.26)
    c.m.box((-2.25, 19.8, z), (-1.3, 20.5, z + 0.5), plank['X'], skip=('bottom',))
    c.m.box((-2.27, 19.78, z + 0.5), (-1.28, 20.52, z + 0.58), w['X'])
    c.cols.append([-2.3, 19.75, z, -1.25, 20.55, z + 0.6])
    for y, r, zz in ((6.0, 7.0, 0), (10.9, 7.0, 0), (21.6, 6.5, z)):
        P.pole(c.m, (0, y, zz + 2.04), (0, y, zz + 2.4), 0.01, mat('hoopIron'), n=4)
        P.lantern(c.m, (0.0 if zz else 0.75, y, zz + 2.2), r=0.12, paper=kits.LANTERN_CREAM)
        c.light(0.0 if zz else 0.75, y, zz + 1.7, r)
    thing(c, 'cargo', 0.1, 5.6, 0, -90)
    thing(c, 'hammocks', 0.2, 10.4, 0, -90)
    thing(c, 'galley', 0.3, 15.6, 0, 90)
    thing(c, 'chart', 0.1, 22.2, z, 130)


# -- the Pearl Stair: nine rooms to be flooded ----------------------------------------------------------------------------------------------------------------

def nine_rooms(c):
    """Nine rooms of shell, each four steps lower than the one before, along a way that turns twice. The game puts the water in and lets it out: room by room
    there is a mark on the wall where it stands. The third, the sixth and the ninth have a bell of air in the roof, where one can breathe."""
    X, Y = (0.0, 7.2, 14.4), (7.6, 14.8, 22.0)
    order = [(0, 0), (1, 0), (2, 0), (2, 1), (1, 1), (0, 1), (0, 2), (1, 2), (2, 2)]
    at = [Vector((X[i], Y[j], -0.8 * (k + 1))) for k, (i, j) in enumerate(order)]
    h = 2.6
    steps, foot = flight('y', 3.4, 1, (-0.85, 0.85), 0.0, at[0].z, 2.6)
    hall = [(-1.2, 1.2, 0.0, 3.4, 0.0, 2.9), *steps] + ([(-0.85, 0.85, foot, at[0].y - h + 0.01, at[0].z, at[0].z + 2.6)] if foot < at[0].y - h else [])
    for k, p in enumerate(at):
        hall.append((p.x - h, p.x + h, p.y - h, p.y + h, p.z, p.z + 3.3))
        if k % 3 == 2:
            hall.append((p.x - 1.3, p.x + 1.3, p.y - 1.3, p.y + 1.3, p.z + 3.2, p.z + 5.2))
        if k < 8:
            q = at[k + 1]
            d = (q - p).to_2d().normalized()
            axis = 'x' if abs(d.x) > 0.5 else 'y'
            way, start = round(d.x if axis == 'x' else d.y), (p.x if axis == 'x' else p.y)
            lane = (p.y - 0.85, p.y + 0.85) if axis == 'x' else (p.x - 0.85, p.x + 0.85)
            s0 = start + way * (h - 0.01)
            st, _ = flight(axis, s0, way, lane, p.z, q.z, 2.3, run=0.51)
            hall += st
    lime, wall = P.flat('#b9b09c', name='underShellFloor', scale=1.8, depth=0.14), P.flat('#7f9892', name='underShellWall', scale=1.6, depth=0.18)
    hew(c, hall, [], lime, wall)
    c.mouth(1.2, 2.9)
    foam, tide, glow = P.flat('#d8d4c4', scale=2), P.flat('#4a5a52', name='underTide'), mat('lanternPapercfe6d8')
    rnd = random.Random('nine rooms')
    for k, p in enumerate(at):
        for s in (-1, 1):  # a shell of pillars in the corners, a kerb, the mark of the water
            for q in (-1, 1):
                x, y = p.x + s * (h - 0.28), p.y + q * (h - 0.28)
                c.m.lathe([(0.34, 0), (0.3, 0.2), (0.2, 0.34), (0.18, 2.5), (0.28, 2.75), (0.36, 3.0), (0.36, 3.29), (0, 3.29)], foam, n=10, M=T(x, y, p.z), smooth=False)
                c.cols.append([x - 0.28, y - 0.28, p.z, x + 0.28, y + 0.28, p.z + 3.3])
        for a in range(4):
            M = T(p.x, p.y, p.z) @ turn(90 * a)
            for u0, u1 in ((-h + 0.5, -1.0), (1.0, h - 0.5)):
                c.m.box((u0, h - 0.035, 2.45), (u1, h - 0.005, 2.52), tide, M=M)
                for j in range(3):
                    u = u0 + (u1 - u0) * (j + 0.5) / 3
                    N = M @ T(u, h - 0.03, 1.2 + 0.28 * (j % 2)) @ turn(90, 'X')
                    c.m.lathe([(0, 0.0), (0.1, 0.02), (0.19, 0.0)], ('#c9a59a', '#d8cdb8', '#a8b0a4') and P.flat(('#c9a59a', '#d8cdb8', '#a8b0a4')[(j + k + a) % 3], scale=2), n=9, M=N, smooth=False, hint=lambda v, N=N: N.to_3x3() @ Vector((0, 0, 1)))
        for j in range(k + 1):  # which room it is: a pearl for each, in the floor
            a = math.tau * j / (k + 1)
            P.ball(c.m, (p.x + 0.5 * math.cos(a) * (k > 0), p.y + 0.5 * math.sin(a) * (k > 0), p.z + 0.005), 0.085, mat('flate6dfcd'), n=8, rings=4, squash=(1, 1, 0.5))
        top = p.z + (5.2 if k % 3 == 2 else 3.3)
        c.m.lathe([(0.34, 0), (0.3, 0.16), (0.18, 0.28), (0, 0.32)], glow, n=10, M=T(p.x, p.y, top - 0.55))
        for j in range(5):
            b = j * 1.26
            U.pole(c, (p.x + 0.22 * math.cos(b), p.y + 0.22 * math.sin(b), top - 0.55), (p.x + 0.26 * math.cos(b), p.y + 0.26 * math.sin(b), top - 1.0 - 0.1 * (j % 3)), 0.012, glow, 4)
        c.light(p.x, p.y, p.z + 2.3, 7.5, day=True)
        mark(c, f'room{k + 1}', p.x, p.y - 0.9, p.z, 180)
        if k % 3 == 2:  # rungs up into the bell, on the side nobody comes in by
            for j in range(13):
                c.m.box((p.x - 0.28, p.y + 1.2, p.z + 2.0 + 0.24 * j), (p.x + 0.28, p.y + 1.28, p.z + 2.05 + 0.24 * j), foam) if p.z + 2.0 + 0.24 * j > p.z + 3.35 else None
            quad(c, [(p.x - 1.29, p.y - 1.29, top - 0.02), (p.x + 1.29, p.y - 1.29, top - 0.02), (p.x + 1.29, p.y + 1.29, top - 0.02), (p.x - 1.29, p.y + 1.29, top - 0.02)], foam, (0, 0, -1))
        x, y = p.x - 1.6, p.y + 1.75  # something in each: a seat, a coral, a bed of weed
        if k % 3 == 0:
            U.bench(c, x + 0.4, p.y + 2.3 if (k != 5) else y, p.z, 0, 1.0, m=lime) if k not in (5,) else None
        elif k % 3 == 1:
            U.coral(c, p.x + 1.7, p.y - 1.75, p.z, 0.8, ('#b5695a', '#c9a59a', '#8a6a7c')[k // 3], k)
        else:
            U.weed(c, p.x - 1.75, p.y - 1.7, p.z, 1.5, 6, k, 0.35)
    for k in range(20):
        p = at[k % 9]
        U.shell(c, p.x + rnd.uniform(-1.9, 1.9), p.y + rnd.uniform(-1.9, 1.9), p.z + 0.02, rnd.uniform(0.06, 0.11), ('#d8cdb8', '#c9a59a', '#a8b0a4')[k % 3], 40 * k, 25)
    thing(c, 'nine', 0, 2.9, 0, 180)


# -- the home behind its hall -------------------------------------------------------------------------------------------------------------------------------------

def home_wing(c):
    """What lies behind the home's hall: one passage, three doors a side. West: the study, the room with the furnace, the yard for beasts. East: the room for what
    one has brought home, a guest's room, the garden under its own piece of sky. Stands and shelves are bare where the player's own things belong."""
    from furniture import bed, books, chest, desk, rack, rug, table
    P0, P1 = 1.25, 1.6  # the passage, and the far side of its walls
    rooms = {'study': (-7.4, -P1, 2.6, 8.4, 0.0, 3.1), 'furnace': (-7.4, -P1, 10.0, 16.0, 0.0, 3.4), 'beasts': (-12.5, -P1, 17.8, 27.6, 0.0, 4.6),
             'trophies': (P1, 7.4, 2.6, 8.4, 0.0, 3.1), 'guest': (P1, 7.4, 10.0, 16.0, 0.0, 3.1), 'garden': (P1, 12.5, 17.8, 28.6, 0.0, 4.6)}
    hall = [(-P0, P0, 0.0, 26.0, 0.0, 2.9)] + list(rooms.values())
    door = {k: ((b[2] + b[3]) / 2 if k not in ('beasts', 'garden') else 22.2) for k, b in rooms.items()}
    wide = {k: 0.65 if k not in ('beasts', 'garden') else 1.1 for k in rooms}
    for k, b in rooms.items():
        x = (-P1 - 0.01, -P0 + 0.01) if b[0] < 0 else (P0 - 0.01, P1 + 0.01)
        hall.append((*x, door[k] - wide[k], door[k] + wide[k], 0.0, 2.3))
    hall += [(-9.6, -5.6, 20.2, 24.4, 4.5, 7.5), (4.2, 10.2, 20.0, 26.4, 4.5, 7.5)]
    stone = P.stone(1.1, 0.25, hexcol='#9a9484')
    hew(c, hall, [], paint('Under', '#3a2a1e'), stone)
    U.door_in(c, 1.4, 2.15, reach=6.0)
    plaster, red, dark, w = kit.painted('abodePlaster', '#eee0c4', scale=2.0, depth=0.03), P.timber(P.RED), P.timber(P.WOOD_DARK), P.timber(P.WOOD)
    brown = '#60402a'
    U.lined(c, -P0, P0, 0.0, 26.0, 0.9, 2.9, plaster, [(('w' if rooms[k][0] < 0 else 'e'), door[k] - wide[k], door[k] + wide[k], 2.3) for k in rooms])
    U.boards(c, -P0, P0, 0.0, 26.0, 0.0, brown)
    for k, b in rooms.items():
        west = b[0] < 0
        gap = [(('e' if west else 'w'), door[k] - wide[k], door[k] + wide[k], 2.3)]
        x = -(P0 + P1) / 2 if west else (P0 + P1) / 2
        for s in (-1, 1):  # door posts and lintel, both sides of the wall
            v = door[k] + s * (wide[k] + 0.05)
            c.m.box((x - 0.24, v - 0.07, 0), (x + 0.24, v + 0.07, 2.36), red['Z'], skip=('bottom',))
        c.m.box((x - 0.2, door[k] - wide[k], -0.02), (x + 0.2, door[k] + wide[k], 0.03), dark['Y'], skip=('bottom',))
        c.m.box((x - 0.24, door[k] - wide[k] - 0.2, 2.28), (x + 0.24, door[k] + wide[k] + 0.2, 2.46), red['Y'])
        if k not in ('beasts', 'garden'):
            U.lined(c, b[0], b[1], b[2], b[3], 0.0, b[5], plaster if k != 'furnace' else stone, gap)
            if k != 'furnace':
                U.boards(c, b[0], b[1], b[2], b[3], 0.0, brown)
            else:
                quad(c, [(b[0], b[2], 0.012), (b[1], b[2], 0.012), (b[1], b[3], 0.012), (b[0], b[3], 0.012)], P.flat('#8d8777', name='lcFlags', scale=1.5, depth=0.16), (0, 0, 1))
            for v in (b[2] + 0.12, (b[2] + b[3]) / 2 - 1.1, (b[2] + b[3]) / 2 + 1.1, b[3] - 0.12):
                for u in (b[0] + 0.1, b[1] - 0.1):
                    c.m.box((u - 0.09, v - 0.09, 0), (u + 0.09, v + 0.09, b[5]), red['Z'], skip=('bottom', 'top'))
                c.m.box((b[0], v - 0.1, b[5] - 0.26), (b[1], v + 0.1, b[5]), dark['X'], skip=('top',))
    for v in range(7):
        y = 1.4 + 4.0 * v
        if y < 26:
            c.m.box((-P0, y - 0.09, 2.68), (P0, y + 0.09, 2.9), dark['X'], skip=('top',))
    for s in (-1, 1):  # panelling along the passage
        edges = sorted([(door[k] - wide[k] - 0.12, door[k] + wide[k] + 0.12) for k in rooms if (rooms[k][0] < 0) == (s < 0)])
        v = 0.25
        for a, b_ in edges + [(26.0, 26.0)]:
            x0, x1 = sorted((s * P0, s * (P0 - 0.05)))
            if a > v:
                c.m.box((x0, v, 0), (x1, a, 0.9), dark['Y'])
            v = b_
    for y in (5.5, 13.0, 20.0, 25.0):
        P.pole(c.m, (0, y, 2.5), (0, y, 2.75), 0.01, mat('hoopIron'), n=4)
        P.lantern(c.m, (0, y, 2.66), r=0.15, paper=kits.LANTERN_CREAM)
        c.light(0, y, 2.0, 6.5)
    lit = lambda k, r=7.0: (P.lantern(c.m, ((rooms[k][0] + rooms[k][1]) / 2, door[k], rooms[k][5] - 0.28), r=0.17, paper=kits.LANTERN_CREAM), c.light((rooms[k][0] + rooms[k][1]) / 2, door[k], 2.1, r))
    for k in ('study', 'furnace', 'trophies', 'guest'):
        lit(k)
    # the study: a desk to the middle, books to the roof, a round window of light
    desk(c, c.at(-5.2, 5.5, 0, 90))
    for y in (3.3, 4.5):
        books(c, c.at(-7.1, y, 0, 90))
    books(c, c.at(-4.2, 8.1, 0, 0), w=1.5)
    rug(c, c.at(-4.4, 5.5, 0.022, 0), 2.6, 1.9)
    # the furnace room: a tripod furnace on a round of brick, racks for jars, a cold trough
    fx, fy = -4.9, 13.0
    bronze, n = mat('kitBronze'), 16
    c.m.lathe([(1.3, 0), (1.3, 0.14), (1.15, 0.2), (0, 0.2)], P.stone(1.0, 0.2, hexcol='#8a5240'), n=16, M=T(fx, fy, 0), smooth=False)
    c.m.lathe([(0.3, 0.62), (0.62, 0.74), (0.74, 1.08), (0.66, 1.42), (0.5, 1.56), (0.58, 1.64), (0.58, 1.72), (0.4, 1.9), (0.16, 2.04), (0.08, 2.2), (0, 2.24)], bronze, n=n, M=T(fx, fy, 0))
    for k in range(3):
        a = math.radians(30 + 120 * k)
        c.m.tube([(Vector((fx + 0.72 * math.cos(a), fy + 0.72 * math.sin(a), 0.2)), 0.07), (Vector((fx + 0.6 * math.cos(a), fy + 0.6 * math.sin(a), 0.5)), 0.085), (Vector((fx + 0.46 * math.cos(a), fy + 0.46 * math.sin(a), 0.84)), 0.11)], bronze, n=7, cap_start=True)
    for k in range(9):
        P.ball(c.m, (fx + 0.26 * math.cos(2.4 * k), fy + 0.26 * math.sin(2.4 * k), 0.25), 0.08, mat('lanternPaperff8a3c' if k % 3 else 'flat3a342c'), n=6, rings=3)
    c.cols.append([fx - 0.85, fy - 0.85, 0, fx + 0.85, fy + 0.85, 2.2])
    c.light(fx + 1.4, fy, 0.9, 5.5)
    for y in (11.0, 15.0):
        M, tops = U.shelf(c, -7.12, y, 0, 90, 1.7, 1.9, 0.36, 4, P.timber(P.WOOD_DARK))
        for k in range(10):
            q = M @ Vector((-0.62 + 0.31 * (k % 5), 0, tops[1 + k // 5]))
            P.jar(c.m, tuple(q), 0.26, body=('#3f5a6e', '#7a3226', '#5a4f42')[k % 3], lid='#c2a27a')
    table(c, c.at(-3.2, 15.3, 0, 0), w=1.5, d=0.7, seats=0)
    # what one has brought home: six stands, and a board with pegs; all of them wait
    for k in range(6):
        x, y = (3.2, 4.9, 6.6)[k % 3], (3.5, 7.5)[k // 3]
        c.m.box((x - 0.4, y - 0.4, 0), (x + 0.4, y + 0.4, 0.1), dark['X'], skip=('bottom',))
        c.m.box((x - 0.32, y - 0.32, 0.1), (x + 0.32, y + 0.32, 0.86), w['Z'], skip=('bottom',))
        c.m.box((x - 0.4, y - 0.4, 0.86), (x + 0.4, y + 0.4, 0.94), dark['X'])
        c.m.box((x - 0.33, y - 0.33, 0.94), (x + 0.33, y + 0.33, 0.95), mat('kitCloth7a3b34'), skip=('bottom',))
        c.cols.append([x - 0.4, y - 0.4, 0, x + 0.4, y + 0.4, 0.95])
        mark(c, f'stand{k + 1}', x, y, 0.95, 180 if k > 2 else 0)
        c.spots[-1]['act'] = 'prop'
    c.m.box((7.28, 4.5, 1.2), (7.38, 6.5, 2.1), dark['Y'])
    for k in range(10):
        c.m.box((7.14, 4.68 + 0.4 * (k % 5), 1.45 + 0.4 * (k // 5)), (7.3, 4.72 + 0.4 * (k % 5), 1.49 + 0.4 * (k // 5)), w['X'])
    # a guest's room
    bed(c, c.at(6.5, 14.6, 0, 0), w=1.2)
    table(c, c.at(3.9, 12.2, 0, 0), w=0.9, d=0.9, seats=2)
    chest(c, c.at(6.9, 11.0, 0, -90))
    for k in ('beasts', 'garden'):  # both yards: plaster on a foot of stone, posts, and a narrow roof of tiles all round under the open middle
        b, west = rooms[k], k == 'beasts'
        gap = [(('e' if west else 'w'), door[k] - wide[k], door[k] + wide[k], 2.3)]
        U.lined(c, b[0], b[1], b[2], b[3], 0.7, 3.2, plaster, gap)
        tile = P.flat('#4d565c', name='lcTile4d565c', scale=3, depth=0.2, bands=True)
        for a0, a1, fix, side in ((b[2], b[3], b[0], 'w'), (b[2], b[3], b[1], 'e'), (b[0], b[1], b[2], 's'), (b[0], b[1], b[3], 'n')):
            put = (lambda u, v, z_, f=fix, q=(1 if side in 'ws' else -1): (f + q * v, u, z_)) if side in 'we' else (lambda u, v, z_, f=fix, q=(1 if side in 'ws' else -1): (u, f + q * v, z_))
            inn = {'w': (1, 0), 'e': (-1, 0), 's': (0, 1), 'n': (0, -1)}[side]
            quad(c, [put(a0, 0, 3.75), put(a1, 0, 3.75), put(a1 - 1.25, 1.25, 3.2), put(a0 + 1.25, 1.25, 3.2)], tile, (inn[0], inn[1], 2))
            quad(c, [put(a0, 0, 3.6), put(a1, 0, 3.6), put(a1 - 1.25, 1.25, 3.05), put(a0 + 1.25, 1.25, 3.05)], w['X'], (-inn[0] * 0, 0, -1))
            quad(c, [put(a0 + 1.25, 1.25, 3.05), put(a1 - 1.25, 1.25, 3.05), put(a1 - 1.25, 1.25, 3.2), put(a0 + 1.25, 1.25, 3.2)], dark['X'], (*inn, 0))
            count = 4
            for j in range(count + 1):
                u = a0 + 1.2 + (a1 - a0 - 2.4) * j / count
                if side in ('e' if west else 'w') and abs(u - door[k]) < wide[k] + 0.35:
                    continue
                p = Vector(put(u, 1.12, 0))
                c.m.box((p.x - 0.08, p.y - 0.08, 0), (p.x + 0.08, p.y + 0.08, 3.1), red['Z'], skip=('bottom', 'top'))
                c.cols.append([p.x - 0.1, p.y - 0.1, 0, p.x + 0.1, p.y + 0.1, 3.0])
    # the yard for beasts: straw, a trough, a rubbing post, a low rail, and the sky
    day = P.flat('#cfdbe0', name=caverns.SKY)
    quad(c, [(-9.6, 20.2, 7.45), (-5.6, 20.2, 7.45), (-5.6, 24.4, 7.45), (-9.6, 24.4, 7.45)], day, (0, 0, -1))
    c.light(-7.6, 22.3, 4.6, 12.0, day=True)
    c.light(-7.6, 22.3, 2.4, 9.0, day=True)
    quad(c, [(-12.48, 17.82, 0.012), (-P1, 17.82, 0.012), (-P1, 27.58, 0.012), (-12.48, 27.58, 0.012)], paint('Yard', '#7a6a4c'), (0, 0, 1))
    rnd = random.Random('home wing')
    for x, y, r in ((-11.0, 26.1, 1.1), (-11.2, 19.4, 1.0), (-4.0, 26.3, 1.05)):
        c.m.lathe([(r, 0), (r * 0.94, 0.16), (r * 0.7, 0.2), (r * 0.5, 0.1), (0, 0.08)], mat('straw'), n=14, M=T(x, y, 0.01), smooth=False)
        for k in range(26):
            a, q = rnd.uniform(0, 6.28), r * rnd.uniform(0.7, 1.15)
            c.m.strut((x + q * math.cos(a), y + q * math.sin(a), 0.05), (x + q * math.cos(a + 0.3), y + q * math.sin(a + 0.3), 0.17), 0.02, 0.012, mat('straw'))
        mark(c, f'beast{1 + len([s for s in c.spots if str(s.get("id", "")).startswith("beast")])}', x, y, 0.1, 0)
        c.spots[-1]['act'] = 'prop'
    c.m.box((-9.6, 26.6, 0), (-7.0, 27.3, 0.5), w['X'], skip=('bottom', 'top'))
    c.m.box((-9.5, 26.7, 0.38), (-7.1, 27.2, 0.42), mat('pondWater'), skip=('bottom',))
    c.cols.append([-9.6, 26.6, 0, -7.0, 27.3, 0.5])
    P.pole(c.m, (-8.9, 20.9, 0), (-8.9, 20.9, 1.7), 0.14, w['Z'], n=8)
    for k in range(6):
        c.m.lathe([(0.14, 0), (0.17, 0.03), (0.14, 0.06)], mat('flatb59a6a'), n=8, M=T(-8.9, 20.9, 0.5 + 0.09 * k))
    c.cols.append([-9.05, 20.75, 0, -8.75, 21.05, 1.7])
    # the garden: four beds to be planted, a path, a pool, a young tree, the sky
    quad(c, [(4.2, 20.0, 7.45), (10.2, 20.0, 7.45), (10.2, 26.4, 7.45), (4.2, 26.4, 7.45)], day, (0, 0, -1))
    c.light(7.2, 23.2, 4.8, 13.0, day=True)
    c.light(7.2, 23.2, 2.4, 9.5, day=True)
    quad(c, [(P1, 17.82, 0.012), (12.48, 17.82, 0.012), (12.48, 28.58, 0.012), (P1, 28.58, 0.012)], paint('Lawn', '#6a7a46'), (0, 0, 1))
    soil = paint('Soil', '#4a3a2a')
    for k, (x, y) in enumerate(((4.6, 19.6), (9.4, 19.6), (4.6, 26.6), (9.4, 26.6))):
        for lo, hi in (((-1.5, -0.85), (1.5, -0.7)), ((-1.5, 0.7), (1.5, 0.85)), ((-1.5, -0.7), (-1.35, 0.7)), ((1.35, -0.7), (1.5, 0.7))):
            c.m.box((x + lo[0], y + lo[1], 0), (x + hi[0], y + hi[1], 0.3), stone, skip=('bottom',))
        quad(c, [(x - 1.35, y - 0.7, 0.24), (x + 1.35, y - 0.7, 0.24), (x + 1.35, y + 0.7, 0.24), (x - 1.35, y + 0.7, 0.24)], soil, (0, 0, 1))
        c.cols.append([x - 1.5, y - 0.85, 0, x + 1.5, y + 0.85, 0.3])
        mark(c, f'bed{k + 1}', x, y, 0.24, 0)
        c.spots[-1]['act'] = 'prop'
    for k in range(7):
        c.m.lathe([(0.42, 0), (0.4, 0.05), (0, 0.06)], stone, n=8, M=T(2.3 + 0.95 * k, 22.2 + 0.25 * math.sin(k), 0) @ turn(40 * k), smooth=False)
    U.disc(c, 10.3, 23.2, 0.03, 1.35, mat('pondWater'), 18)
    for k in range(13):
        a = math.tau * k / 13
        C._rock(c.m, rnd, (10.3 + 1.42 * math.cos(a), 23.2 + 1.42 * math.sin(a), 0.04), (0.26, 0.22, 0.17), stone)
    c.cols.append([9.1, 22.0, 0, 11.5, 24.4, 0.25])
    o, bark = Vector((7.0, 24.4, 0)), P.flat('#5c4f3a', name='miBark5c4f3a', bands=True)
    c.m.tube([(o - UP * 0.1, 0.17), (o + Vector((0.1, 0, 0.9)), 0.12), (o + Vector((-0.05, 0.05, 1.7)), 0.09), (o + Vector((0.1, 0, 2.3)), 0.05)], bark, n=8, cap_end=True)
    for dx, dy, dz, r in ((0.1, 0, 2.6, 0.8), (-0.65, 0.3, 2.15, 0.55), (0.7, -0.3, 2.05, 0.5)):
        c.m.tube([(o + UP * 1.5, 0.06), (o + Vector((dx, dy, dz)), 0.03)], bark, n=6)
        wildwood._crown(c.m, rnd, o + Vector((dx, dy, dz)), r, [mat('vegLeaf' + h) for h in ('57733f', '6f8a4a', '86995a')], 0)
    c.cols.append([6.8, 24.2, 0, 7.2, 24.6, 2])
    U.bench(c, 7.0, 21.0, 0, 180, 1.5, m=stone)
    for k in ('study', 'furnace', 'trophies', 'guest'):
        b = rooms[k]
        thing(c, k, -2.4 if b[0] < 0 else 2.4, door[k], 0, -90 if b[0] < 0 else 90)
    thing(c, 'beasts', -3.4, 22.2, 0, -90)
    thing(c, 'garden', 3.2, 22.9, 0, 90)


# -- small pieces ----------------------------------------------------------------------------------------------------------------------------------------------------

def sea_door(m, rnd):
    """The round door of the tide-lock tomb, by itself, zero at its foot and its face to -y: rolled aside it stands at (1.5, 5.92) of that cavern, shut at (0, 5.92)."""
    stone, M = P.flat('#7c8684', name='underSeaDoor', scale=1.6, depth=0.16), T(0, 0.24, 1.05) @ turn(90, 'X')
    m.lathe([(0, 0), (1.05, 0), (1.05, 0.24), (0.17, 0.24), (0.17, 0.1), (0, 0.1)], stone, n=24, M=M, smooth=False)
    m.lathe([(0.86, 0.24), (0.9, 0.265), (0.94, 0.24)], P.flat('#8a9290', name='underSeaStone', scale=1.2, depth=0.14), n=24, M=M, smooth=False)
    for k in range(9):  # nine sails round its middle
        a = math.tau * k / 9
        p = lambda r, b: M @ Vector((r * math.cos(a + b), r * math.sin(a + b), 0.25))
        m.add([tuple(p(0.36, -0.13)), tuple(p(0.36, 0.13)), tuple(p(0.74, 0.2)), tuple(p(0.7, -0.06))], [(0, 1, 2, 3)], P.flat('#8a9290', name='underSeaStone', scale=1.2, depth=0.14), smooth=False, hint=(0, -1, 0))


def sword_hatch(m, rnd, open_):
    """A slab of the sword court. Shut it lies level with the others and only a line goes round it; open it has slid to +x, and steps go down toward +y."""
    pave, edge, cut = P.stone(1.4, 0.2, hexcol='#a59b86'), P.flat('#b9ae96', name='ramDressed', bands=True), paint('Cut', '#3f3a33')
    if not open_:
        m.box((-1.0, -1.1, -0.1), (1.0, 1.1, 0.035), pave, skip=('bottom',))
        for lo, hi in (((-1.06, -1.16), (1.06, -1.1)), ((-1.06, 1.1), (1.06, 1.16)), ((-1.06, -1.1), (-1.0, 1.1)), ((1.0, -1.1), (1.06, 1.1))):
            m.box((*lo, -0.05), (*hi, 0.02), cut, skip=('bottom',))
    else:
        m.box((1.2, -0.95, 0.0), (2.9, 1.0, 0.15), pave, M=turn(4))
        for lo, hi in (((-1.25, -1.1), (-0.9, 1.25)), ((0.9, -1.1), (1.12, 1.25)), ((-0.9, 0.95), (0.9, 1.25))):
            m.box((*lo, -0.1), (*hi, 0.1), edge, skip=('bottom',))
        tones = [paint('Down', h) for h in ('#7b7362', '#575143', '#363229', '#1a1815')]
        for k, (y0, y1) in enumerate(((-1.1, -0.65), (-0.65, -0.2), (-0.2, 0.25), (0.25, 0.95))):
            z = (0.07, 0.05, 0.032, 0.014)[k]
            m.add([(-0.9, y0, z), (0.9, y0, z), (0.9, y1, z), (-0.9, y1, z)], [(0, 1, 2, 3)], tones[k], smooth=False, hint=(0, 0, 1))
    circle = [(0.62 * math.cos(math.tau * k / 24), 0.62 * math.sin(math.tau * k / 24)) for k in range(25)]
    for (a, b), (e, f) in zip(circle, circle[1:]):
        M = T(2.05, 0.15, 0.155) @ turn(4) if open_ else T(0, 0, 0.039)
        m.add([(a, b, 0), (e, f, 0), (e * 1.07, f * 1.07, 0), (a * 1.07, b * 1.07, 0)], [(0, 1, 2, 3)], cut, smooth=False, hint=(0, 0, 1), M=M)


def form_stone(m, rnd, which):
    """One of the three stones of the court: waist high, eight-sided, on a round foot it can be turned on. One, two or three notches, and a groove on the side that has to
    look to the middle (-y)."""
    pale, cut = P.flat('#b9ae96', name='ramDressed', bands=True), paint('Cut', '#3f3a33')
    m.lathe([(0.44, -0.05), (0.44, 0.07), (0.38, 0.11), (0, 0.11)], P.stone(1.2, 0.25, hexcol='#9a917d'), n=18, smooth=False)
    m.lathe([(0.33, 0.11), (0.27, 0.9), (0.3, 0.95), (0.3, 1.03), (0.12, 1.12), (0, 1.12)], pale, n=8, M=turn(22.5), smooth=False)
    m.add([(-0.02, -0.296, 0.2), (0.02, -0.296, 0.2), (0.02, -0.256, 0.86), (-0.02, -0.256, 0.86)], [(0, 1, 2, 3)], cut, smooth=False, hint=(0, -1, 0), M=T(0, -0.018, 0))
    for j in range(which + 1):
        x = 0.07 * (j - which / 2)
        m.box((x - 0.016, -0.31, 0.955), (x + 0.016, -0.26, 1.025), cut)


PLANS = {'smugglers': rubbly('Tide', '526469', '#6f6a61')(smugglers), 'underLake': under_lake, 'iceHall': ice_hall, 'threeStones': three_stones, 'sealedRoom': sealed_room,
         'herbGarden': rubbly('Herb', '6f7a62', '#6f6a61')(herb_garden), 'pocketDawn': lambda c: pocket(c, False), 'pocketNight': lambda c: pocket(c, True),
         'kilnsBelow': rubbly('Kiln', '5a4a48', '#8a5a3c')(kilns_below), 'drownedSchool': drowned_school, 'treeHome': tree_home, 'junkHold': junk_hold, 'nineRooms': nine_rooms, 'homeWing': home_wing}
caverns.PLANS.update(PLANS)
ROUGH = {'smugglers': 0.45, 'underLake': 0.35, 'iceHall': 0.0, 'threeStones': 0.0, 'sealedRoom': 0.12, 'herbGarden': 0.4, 'pocketDawn': 0.0, 'pocketNight': 0.0, 'kilnsBelow': 0.16, 'drownedSchool': 0.0, 'treeHome': 0.14, 'junkHold': 0.0, 'nineRooms': 0.0, 'homeWing': 0.0}
ROCK.update({'underSeal': 'Rock_a39a86', 'underSealFloor': 'Floor_7d7666'})
NOW = ('smugglers', 'herbGarden')  # the owner, 1 January: the large rooms wait until after this version. They get a set of their own then, so that this one's sheet stays
CAVERNS = [('cavern' + k[0].upper() + k[1:], 10.0, 10.0, {'cavern': k, 'rough': ROUGH[k]}) for k in NOW]
BUILDINGS = []
_SMALL = [('seaDoor', sea_door, 2.2, 0.3, [((-1.05, -0.02, 0), (1.05, 0.26, 2.1))]), ('swordHatchOpen', lambda m, r: sword_hatch(m, r, True), 2.9, 3.2, [((-1.1, 0.9, -0.2), (1.1, 1.3, 0.16)), ((-1.3, -1.3, -0.2), (-0.9, 1.3, 0.16)), ((1.15, -0.95, -0.1), (2.95, 1.0, 0.3))]),
          ('swordHatchShut', lambda m, r: sword_hatch(m, r, False), 2.9, 3.2, [])] + [('formStone' + 'ABC'[k], lambda m, r, k=k: form_stone(m, r, k), 0.9, 0.9, [((-0.36, -0.36, 0), (0.36, 0.36, 1.1))]) for k in range(3)]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['lastcaves'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = []  # seaDoor, the hatch and the form stones belong to the large rooms (_SMALL): later
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
