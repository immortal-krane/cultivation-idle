"""Inside a pagoda on a pillar above the cloud (cloudland.peak_pagoda): shelter for one traveller, and no more than two rooms.

  the shrine     a small altar, one mat, and umbrellas left for whoever comes next; the stair, round the back left corner
  the look-out   a seat at the window over the drop, tea, a chest

The three storeys above stay shut: too low for a body and a camera. The stair turns in two flights, 37 degrees.
"""
import math

from mathutils import Matrix

import insides
import parts as P
from furniture import altar, chest, lamp, mat, table, tea_things
from insides import House, roof_end
from sectpieces import RED, bench, cushion

Z, HALF, TALL = 0.9, (2.7, 2.38), (2.9, 1.9)  # the closed pagoda's own numbers (cloudland.py)
UP = roof_end(Z + TALL[0], HALF[0], 1.15, 0.85, top=HALF[1] + 0.1)
F1, TOP0, TOP1 = UP - 0.09, Z + TALL[0] - 0.25, UP + TALL[1] + 0.42  # the upper room's boards lie up under the next roof, which is hollow
A, B = HALF[0] - 0.26, HALF[1] - 0.26
CORNER, LEG = (-B, -1.0, -1.35, B), (-1.0, 0.5, 1.0, B)  # the ways of the upper stair, its corner and its second flight

h = HOUSE = House('peakPagoda', 'cloudland')
for k, z in enumerate((Z, UP)):
    for s in (-1, 1):
        q, y, w, hi = s * HALF[k] * 0.5, HALF[k] - 0.05, HALF[k] * 0.72, TALL[k] * 0.55
        h.windows += [[q, y, z + TALL[k] * 0.52, w, hi, 180], [y, q, z + TALL[k] * 0.52, w, hi, 90], [-y, q, z + TALL[k] * 0.52, w, hi, -90]]
        h.windows.append([s * 1.57, -y, z + TALL[k] * 0.52, 1.3, hi, 0] if k == 0 else [q, -y, z + TALL[k] * 0.52, w, hi, 0])  # beside the door

h.wing('hall')
h.way_in(0.0, -HALF[0], Z, 1.4, 2.2)
h.space(-A, A, -A, A, Z, TOP0, floor='stone', shafts=[CORNER, LEG])
mid = Z + (F1 - Z) * 2.5 / 4.0
h.stairs('y', (-B, -1.0), -1.5, 1.0, Z, mid, rails=(1,))
h.landing(-B, -1.0, 1.0, B, mid)
h.stairs('x', (1.0, B), -1.0, 0.5, mid, F1, rails=(-1,))


def corner_way(h, corner, leg, z0, z1):
    """A stair's way through the loft that turns at the back left: two boxes side by side, boarded round the outside only."""
    t = 0.08
    for x0, x1, y0, y1 in (corner, leg):
        h.voids.append(((x0, y0, z0), (x1, y1, z1 + 0.02)))
        h.wings[-1]['shafts'].append(((x0, y0, z0), (x1, y1, z1)))
    (ax, bx, ay, by), ex, ey = corner, leg[1], leg[2]
    sides = [((ax, by), (ex, by), (0, -1, 0)), ((ax, ay), (ax, by), (1, 0, 0)), ((ax, ay), (bx, ay), (0, 1, 0)),
             ((bx, ay), (bx, ey), (-1, 0, 0)), ((bx, ey), (ex, ey), (0, 1, 0)), ((ex, ey), (ex, by), (-1, 0, 0))]
    for (x0, y0), (x1, y1), (nx, ny, _) in sides:
        h.cols.append(((min(x0, x1) - t * (nx > 0), min(y0, y1) - t * (ny > 0), z0), (max(x0, x1) + t * (nx < 0), max(y0, y1) + t * (ny < 0), z1)))

    def draw(r):
        for (x0, y0), (x1, y1), hint in sides:
            r.m.add([(x0, y0, z0), (x1, y1, z0), (x1, y1, z1), (x0, y0, z1)], [(0, 1, 2, 3)], mat(insides.WALLS), smooth=False, hint=hint)
    h._draw(draw)


corner_way(h, CORNER, LEG, TOP0, F1)
h.space(-B, B, -B, B, F1, TOP1, wells=[CORNER, LEG])
h.slab(-B, B, -B, B, F1, holes=[CORNER, LEG], thick=0.3)
h.rail((-1.0, -1.35), (-1.0, 1.0), F1)
h.rail((-B, -1.35), (-1.0, -1.35), F1)
h.rail((-1.0, 1.0), (0.5, 1.0), F1)


def umbrellas(r, x, y, z):
    """Three folded umbrellas of oiled paper in a jar."""
    r.m.lathe([(0, 0), (0.14, 0), (0.19, 0.2), (0.17, 0.42), (0.15, 0.42), (0.14, 0.1), (0, 0.1)], mat('jar5a4636'), n=10, M=r.at(x, y, z))
    for k, cloth in enumerate(('kitCloth8f4a3c', 'kitClothb8954e', 'kitCloth5d6b4a')):
        a = 0.6 + k * 2.1
        M = r.at(x + 0.05 * math.cos(a), y + 0.05 * math.sin(a), z + 0.1) @ Matrix.Rotation(0.13, 4, (-math.sin(a), math.cos(a), 0))
        r.m.lathe([(0.02, 0), (0.055, 0.16), (0.05, 0.3), (0.018, 0.78)], mat(cloth), n=7, M=M)
        r.m.lathe([(0.013, 0.76), (0.013, 0.95), (0, 0.96)], r.brown['Z'], n=5, M=M)
    r.solid(r.at(x, y, z), (-0.18, -0.18, 0), (0.18, 0.18, 0.8))


def pagoda(h, r):
    altar(r, r.at(1.5, A - 0.24, Z))
    cushion(r, r.at(1.45, 1.05, Z, 180), RED)
    r.spot('meditate', r.at(1.45, 1.05, Z, 180), 0, 0, 0, z=0.11, way=[(0, -2.2), (0, -1.2)])
    umbrellas(r, 1.2, -A + 0.28, Z)
    lamp(r, 0.7, 0.1, TOP0 - 0.02, drop=0.3, reach=5.5)
    # .. the look-out
    bench(r, r.at(B - 0.2, -0.35, F1, -90), 1.7)
    r.spot('sit', r.at(B - 0.2, -0.35, F1, -90), 0, -0.05, 0)
    M = r.at(1.7, -1.68, F1)
    table(r, M, w=0.62, d=0.62, h=0.6, seats=0)
    tea_things(r, M, h=0.6, cups=1)
    chest(r, r.at(1.62, B - 0.28, F1), w=0.85)
    lamp(r, 1.62, B - 0.4, TOP1 - 0.02, drop=0.3, reach=5.0)


h.furnish = [pagoda]
