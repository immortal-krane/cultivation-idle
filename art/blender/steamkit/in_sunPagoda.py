"""Inside the Sun Pagoda of Ninewells (dunes.sun_pagoda): the lamp that brings caravans in at night, and each floor a step in keeping it.

  the sun shrine         a gilt sun over the altar, and the oil travellers give for the lamp; behind its wall, the stair along the back
  the caravan register   who came in, and who has not; the stair along the front
  the lamp store         oil, wicks and shades; the last stair, in two flights round the back left corner
  the great lamp         at the top, with a window on every side

The land builds it at 0.9 of its drawn depth. So the long flights run along x, where nothing is squeezed, and the one short
flight along y is drawn a tenth longer than it needs to be.
"""
import math

from mathutils import Matrix

import insides
import parts as P
from furniture import altar, books, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, shift, stores
from insides import House, roof_end, storey_windows
from sectpieces import RED, banner, bench, censer, cushion, pillar

# The closed pagoda's own numbers (dunes.py): half widths, and where each storey begins.
Z, HALF, TALL = 1.5, (4.6, 3.85, 3.1, 2.35), (3.6, 2.5, 2.5, 2.5)
BASE = [Z]
for k in range(3):
    BASE.append(roof_end(BASE[k] + TALL[k], HALF[k], 1.7, 1.15, top=HALF[k + 1] + 0.12))
A, B, C, D = (q - 0.26 for q in HALF)                         # the rooms' half widths
FLOOR = [Z] + [q - 0.15 for q in BASE[1:]]
TOP = [BASE[k] + TALL[k] - (0.36 if k == 0 else 0.33) for k in range(4)]  # the ceilings, just under each roof's timbers
F1, F2, F3 = FLOOR[1:]

h = HOUSE = House('sunPagoda', 'dunes', wall=0.32)
for k in range(4):
    h.windows += storey_windows((HALF[k], HALF[k]), 3, 3, BASE[k], TALL[k], door='F' if k == 0 else None)

ONE, TWO = (-2.6, 1.35, 2.3, 3.55), (-2.12, 1.9, -2.8, -1.55)  # the two straight stairs' ways up
CORNER = (-D, -0.97, -1.0, D)                                # the last stair's: its upper flight and the landing ...
LEG = (-0.97, 1.35, 0.85, D)                                  # ... and its lower flight

h.wing('hall', hours=(5, 23))
h.way_in(0.0, -(HALF[0] - 0.06), Z, 2.3, 2.7, wall=0.2)  # to the shrine's own wall, or that is drawn across the door

# .. the shrine, the wall behind its altar, and the first stair along the back, up to the left
h.space(-A, A, -A, A, Z, TOP[0], floor='stone', shafts=[ONE])
h.wall_x(-2.0, 2.0, 1.75, Z, TOP[0])
h.stairs('x', ONE[2:], 2.45, -2.6, Z, F1, rails=(-1,))
h.shaft(*ONE, TOP[0], F1)

# .. the register, and the second stair along the front, up to the right
h.space(-B, B, -B, B, F1, TOP[1], wells=[ONE], shafts=[TWO])
h.slab(-B, B, -B, B, F1, holes=[ONE])
h.rails_round(*ONE, F1, 'LB')
h.stairs('x', TWO[2:], -1.95, 1.9, F1, F2, rails=(1,))
h.shaft(*TWO, TOP[1], F2)

# .. the store, and the last stair: along the back to the corner, then forward
h.space(-C, C, -C, C, F2, TOP[2], wells=[TWO], shafts=[CORNER, LEG])
h.slab(-C, C, -C, C, F2, holes=[TWO])
h.rails_round(*TWO, F2, 'RF')
mid = F2 + (F3 - F2) * 0.566
h.stairs('x', (0.85, D), 1.187, -0.97, F2, mid, rails=(-1, 1))
h.landing(-D, -0.97, 0.85, D, mid, rails='LB')
h.stairs('y', (-D, -0.97), 0.85, -1.0, mid, F3, rails=(-1, 1))


def corner_way(h):
    """The last stair's way through the loft turns a corner: two boxes side by side, boarded round the outside only."""
    t, z0, z1 = 0.08, TOP[2], F3
    for x0, x1, y0, y1 in (CORNER, LEG):
        h.voids.append(((x0, y0, z0), (x1, y1, z1)))
        h.wings[-1]['shafts'].append(h.voids[-1])
    (ax, bx, ay, by), ex, ey = CORNER, LEG[1], LEG[2]
    sides = [((ax, by), (ex, by), (0, -1, 0)), ((ax, ay), (ax, by), (1, 0, 0)), ((ax, ay), (bx, ay), (0, 1, 0)),
             ((bx, ay), (bx, ey), (-1, 0, 0)), ((bx, ey), (ex, ey), (0, 1, 0)), ((ex, ey), (ex, by), (-1, 0, 0))]
    for (x0, y0), (x1, y1), (nx, ny, _) in sides:
        h.cols.append(((min(x0, x1) - t * (nx > 0), min(y0, y1) - t * (ny > 0), z0), (max(x0, x1) + t * (nx < 0), max(y0, y1) + t * (ny < 0), z1)))

    def draw(r):
        for (x0, y0), (x1, y1), hint in sides:
            r.m.add([(x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1)], [(0, 1, 2, 3)], mat(insides.WALLS), smooth=False, hint=hint)
    h._draw(draw)


corner_way(h)

# .. the lamp room
h.space(-D, D, -D, D, F3, TOP[3], wells=[CORNER, LEG])
h.slab(-D, D, -D, D, F3, holes=[CORNER, LEG])
h.rail((-0.97, -1.0), (-0.97, 0.85), F3)
h.rail((-0.97, 0.85), (LEG[1], 0.85), F3)
h.rail((LEG[1], 0.85), (LEG[1], D), F3)


def gilt_sun(r, x, y, z, s):
    """A disc of gilt as wide as a man's reach, twelve rays round it, flat on the wall and looking to the front."""
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    gilt, bronze = mat('kitGilt'), mat('kitBronze')
    r.m.lathe([(0, 0.1), (0.3 * s, 0.09), (0.42 * s, 0.05), (0.44 * s, 0.0)], gilt, n=24, M=M)
    r.m.lathe([(0.52 * s, 0.0), (0.5 * s, 0.06), (0.46 * s, 0.06), (0.44 * s, 0.0)], bronze, n=24, M=M)
    for k in range(12):
        N = M @ Matrix.Rotation(k * math.pi / 6, 4, 'Z')
        long, w = (0.92 if k % 2 == 0 else 0.76) * s, 0.09 * s
        pts = [(0.53 * s, -w, 0.0), (0.53 * s, w, 0.0), (long, 0, 0.0), (0.56 * s, 0, 0.05)]
        r.m.add(pts, [(0, 2, 3), (2, 1, 3), (1, 0, 3)], gilt, smooth=False, hint=(0, -1, 0.0), M=N)


def oil_jar(r, x, y, z, s, glaze='jar8a5a3c', lid='jarLidc2b28a'):
    """A stoppered oil jar, knee high."""
    r.m.lathe([(0, 0), (0.17 * s, 0), (0.29 * s, 0.26 * s), (0.28 * s, 0.44 * s), (0.13 * s, 0.6 * s), (0.15 * s, 0.68 * s), (0, 0.68 * s)], mat(glaze), n=11, M=r.at(x, y, z))
    r.m.lathe([(0.16 * s, 0.67 * s), (0.13 * s, 0.76 * s), (0, 0.78 * s)], mat(lid), n=9, M=r.at(x, y, z))
    r.solid(r.at(x, y, z), (-0.26 * s, -0.26 * s, 0), (0.26 * s, 0.26 * s, 0.7 * s))


def great_lamp(r, x, y, z):
    """The lamp caravans steer for: a bronze bowl on a turned foot, the fire in it, four posts and a hood to throw it out sideways."""
    M, bronze, dark = r.at(x, y, z), mat('kitBronze'), r.dark
    r.m.lathe([(0, 0), (0.42, 0), (0.42, 0.1), (0.2, 0.2), (0.13, 0.5), (0.2, 0.72), (0, 0.72)], bronze, n=14, M=M, smooth=False)
    r.m.lathe([(0.2, 0.7), (0.44, 0.86), (0.47, 1.0), (0.42, 1.0), (0.36, 0.92), (0, 0.9)], bronze, n=16, M=M, smooth=False)
    r.m.lathe([(0.3, 0.92), (0.33, 1.1), (0.2, 1.38), (0, 1.58)], mat('lanternPaperffcf7a'), n=10, M=M, smooth=False)
    r.m.lathe([(0.35, 0.93), (0.36, 1.02), (0.25, 1.12)], mat('lanternPaperffa040'), n=10, M=M, smooth=False)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * 0.4 - 0.025, sy * 0.4 - 0.025, 0), (sx * 0.4 + 0.025, sy * 0.4 + 0.025, 1.76), dark['Z'], M=M, skip=('bottom',))
    r.m.lathe([(0.62, 1.74), (0.6, 1.78), (0.2, 1.98), (0, 2.02)], bronze, n=16, M=M, smooth=False)
    r.m.lathe([(0.6, 1.76), (0.2, 1.95), (0, 1.99)], mat('kitGilt'), n=16, M=M, smooth=False, hint=(0, 0, -1))
    r.solid(M, (-0.44, -0.44, 0), (0.44, 0.44, 1.9))
    r.light(x, y, z + 1.3, 11.0)


def pagoda(h, r):
    door = [(0, -A + 0.4), (0, -2.6)]

    # .. the sun shrine
    z = Z
    gilt_sun(r, 0, 1.67, z + 2.2, 0.95)
    altar(r, r.at(0, 1.35, z))
    censer(r, r.at(0, 0.2, z), 1.3)
    for s in (-1, 1):
        pillar(r, r.at(s * 2.2, -1.4, z), TOP[0] - z, radius=0.17)
        banner(r, r.at(s * 1.62, 1.62, TOP[0] - 0.3), w=0.55, h=2.1, cloth='kitClotha8643a')
    cushion(r, r.at(-0.75, -0.75, z, 180), RED, look='pilgrim', way=door)
    cushion(r, r.at(0.75, -0.75, z, 180), RED)
    for k, (x, y, s) in enumerate(((-3.95, 1.3, 1.25), (-3.95, 0.55, 1.0), (-3.3, 1.25, 1.05), (-3.95, -0.1, 1.2), (-3.35, 0.45, 0.8), (-3.95, -0.8, 0.9))):  # what travellers left, big and small
        oil_jar(r, x, y, z, s, ('jar8a5a3c', 'jar5a4636', 'jarc4b899')[k % 3])
    bench(r, r.at(A - 0.3, -1.6, z, -90), 2.0)
    r.spot('stand', r.at(-2.4, 0.5, z, -60), 0, 0, 0, way=door + [(-1.4, -2.0), (-1.6, -0.2)], look='monk')  # who keeps the shrine
    pot(r, r.at(-3.9, -3.9, z), 1.2)
    lamp(r, 0, -2.4, TOP[0] - 0.2, drop=1.0, reach=7.0)
    lamp(r, 3.2, 2.0, TOP[0] - 0.2, drop=0.8, reach=5.5)

    # .. the caravan register
    z = F1
    desk(r, r.at(0.9, 0.35, z, 0))
    r.spots[-1]['look'] = 'clerk'
    rug(r, r.at(0.9, 0.5, z + 0.016), 2.4, 1.9)
    for y in (-0.55, 0.85):
        books(r, r.at(B - 0.2, y, z, -90), w=1.25, h=1.9)
    chest(r, r.at(-0.9, 1.75, z), w=1.0)
    bench(r, r.at(-B + 0.25, -0.4, z, 90), 1.5)
    lamp(r, 0.9, 0.3, TOP[1] - 0.15, drop=0.3, reach=6.5)

    # .. the lamp store
    z = F2
    rack(r, r.at(C - 0.24, 0.75, z, -90), 1.5, 'pottery', h=1.8)
    for x, y, s in ((-2.45, 2.4, 0.9), (-2.5, 0.3, 0.95), (-2.5, -0.35, 0.8)):
        oil_jar(r, x, y, z, s)
    stores(r, r.at(1.9, C - 0.32, z), w=1.3)
    lamp_stand(r, r.at(C - 0.25, -0.35, z))

    # .. the great lamp
    z = F3
    great_lamp(r, 0.75, -0.55, z)
    bench(r, r.at(1.85, 0.3, z, -90), 0.9)
    oil_jar(r, 1.75, 1.7, z, 0.8)
    r.spot('stand', r.at(-0.45, -1.35, z, 125), 0, 0, 0, look='monk')  # and who keeps the lamp


h.furnish = [pagoda]
