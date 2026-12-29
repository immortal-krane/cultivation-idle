"""The Gorgehead jade workings (Soul Valley): `cavern_soulValley`, a tall narrow cleft with a stream at the bottom.

A path cut along the west wall goes down to where the stream comes out of the rock; from there the jade gallery climbs back behind the
east wall to the way in, with one opening on the cleft halfway. Going for jade the diggers broke into an old burial place. They walled
it up again with new stone, left a gap at the height of the eyes, and keep lamps there. The way in is at the origin and leads to +y.
"""
import math

import numpy as np
from mathutils import Matrix, Vector

import parts as P
from cave_parts import I, box, loose, oil_lamp, way_out
from caves import bigjar, mat, rockwall

MID = [(11.0, 0.0), (20.0, -0.6), (30.0, 1.2), (38.0, 0.0), (46.0, 1.5)]            # y, and where the cleft's middle is there
PATH = [(26.0, 0.0), (42.0, -2.0)]                                                 # level, then down to the spring
BED = [(35.0, -3.6), (42.5, -2.0)]                                                 # the stream's bed, and up to the path at its head
EDGE = [(13.6, 4.5), (15.6, -0.35), (40.0, -0.35), (43.0, 4.5)]                    # how far the path reaches out from the middle
HALF, DEEP, TALL = 3.5, -3.6, 13.0
GRAVES = (-9.6, 24.0, 0.0)
GALLERY = [(1.5, 45.6, -2.0), (9.0, 43.0, -1.7), (13.0, 35.0, -0.9), (12.2, 25.0, -0.1), (7.6, 14.6, 0.0), (0.0, 8.6, 0.0)]


def along(line, y):
    return float(np.interp(y, [q[0] for q in line], [q[1] for q in line]))


def cut(c):
    c.tunnel([(0, 0, 0), (0, 12, 0)], 1.9, 3.0)
    c.tunnel([(x, y, DEEP) for y, x in MID], HALF, TALL, 2.6)
    c.tunnel(GALLERY, 1.85, 2.9, 3.5)
    c.tunnel([(12.8, 30.4, -0.55), (4.2, 30.4, -0.55)], 1.35, 2.5, 3)   # the opening on the cleft
    c.tunnel([(-2.5, 24, 0), GRAVES], 1.25, 2.4, 4)
    c.chamber(GRAVES, 3.0, 3.1)
    c.shaft(1.0, 28.6, 5.0, 19.0, 1.7)
    plain = c.field

    def with_path(p):
        """The rock again, and the path and the stream's bed left standing in it."""
        out, y = plain(p), p[..., 1]
        mid, edge, path, bed = (np.interp(y, [q[0] for q in line], [q[1] for q in line]) for line in (MID, EDGE, PATH, BED))
        near = np.abs(p[..., 0] - mid) < HALF + 1.2  # in the cleft only: the gallery and the graves have floors of their own
        slant = 1.8 * np.clip(y - 39.4, 0, 1) * (path - p[..., 2])  # where the bed comes up to it, its side is a slope and no step
        lip = np.minimum(mid + edge + 0.16 * np.sin(1.7 * y) + 0.1 * np.sin(3.9 * y) - p[..., 0] + slant, path - p[..., 2])
        rock = np.maximum(lip, bed - p[..., 2])
        return np.where(near & (y > 6.0), np.maximum(out, rock), out)
    c.field = with_path
    c.carve(P.flat('#4a5246', name='caveGreenFloor'), rockwall('caveGreen', '#5c7567', 0.24))


def stream(c):
    ys = [12.6 + k * 1.35 for k in range(19)]
    v = [(along(MID, y) + s * (HALF + 0.3), y, -3.12) for y in ys for s in (-1, 1)]
    c.m.add(v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(ys) - 1)], mat('pondWater'), smooth=False, hint=(0, 0, 1))


def rail(c, pts, post=True):
    """Posts and two ropes along a drop. It stops whoever walks into it."""
    wood, rope = P.timber(P.WOOD_DARK)['Z'], mat('flatb59a6a')
    pts = [Vector(p) for p in pts]
    for k, p in enumerate(pts):
        P.pole(c.m, (p.x, p.y, p.z - 0.4), (p.x, p.y, p.z + 1.05), 0.055, wood, n=6)
        if k == 0:
            continue
        a = pts[k - 1]
        for h in (0.55, 0.95):
            low = a.lerp(p, 0.5) + Vector((0, 0, h - 0.09))
            P.pole(c.m, (a.x, a.y, a.z + h), tuple(low), 0.022, rope, n=4)
            P.pole(c.m, tuple(low), (p.x, p.y, p.z + h), 0.022, rope, n=4)
        n = max(1, math.ceil((p - a).length / 0.4))
        for i in range(n):  # short boxes, for a box lies square to the hall and the drop does not
            q, r = a.lerp(p, i / n), a.lerp(p, (i + 1) / n)
            c.cols.append([min(q.x, r.x) - 0.06, min(q.y, r.y) - 0.06, min(q.z, r.z) - 0.3, max(q.x, r.x) + 0.06, max(q.y, r.y) + 0.06, max(q.z, r.z) + 1.1])


def graves(c):
    """The old burial place: niches cut in the far wall, a jar in each, a lamp among them, and the diggers' wall before it."""
    x, y, z = GRAVES
    old, new = P.flat('#7d8a7c', name='graveStone'), P.stone(0.5, 0.24, hexcol='#a7a695')
    for k in range(3):
        zz = z + 0.35 + 0.8 * k
        c.m.box((x - 2.75, y - 1.9, zz - 0.12), (x - 1.75, y + 1.9, zz), old)
    for k in range(4):
        yy = y - 1.9 + 3.8 * k / 3
        c.m.box((x - 2.75, yy - 0.1, z - 0.1), (x - 1.8, yy + 0.1, z + 2.7), old)
    glaze = [mat(q) for q in ('jar6f7f72', 'jar4a5148', 'jar8d8a76')]
    for k in range(3):
        for i in range(3):
            if (k, i) != (1, 2):  # one niche is empty
                bigjar(c, x - 2.15, y - 1.27 + 1.27 * i, z + 0.35 + 0.8 * k, 0.46, glaze[(k + 2 * i) % 3], mat('flatc2b28a'))
    oil_lamp(c, x - 1.45, y + 0.35, z, 6.5)
    # the new wall, and the gap in it at the height of the eyes
    x0, x1, g0, g1, z0, z1 = -5.35, -5.0, y - 0.42, y + 0.42, z + 1.3, z + 1.85
    c.m.box((x0, y - 1.8, z - 0.3), (x1, y + 1.8, z0), new)
    c.m.box((x0, y - 1.8, z1), (x1, y + 1.8, z + 3.2), new)
    c.m.box((x0, y - 1.8, z0), (x1, g0, z1), new)
    c.m.box((x0, g1, z0), (x1, y + 1.8, z1), new)
    c.cols.append([x0, y - 1.8, z - 0.3, x1, y + 1.8, z + 3.0])
    box(c, (x1, y - 0.95, z - 0.1), (x1 + 0.3, y + 0.95, z + 0.34), old)  # a step before it, for the lamps
    for u, reach in ((-0.72, 0), (-0.35, 6.0), (0.28, 0), (0.7, 0)):
        oil_lamp(c, x1 + 0.16, y + u, z + 0.34, reach)
    c.m.lathe([(0, 0), (0.09, 0), (0.11, 0.1), (0.09, 0.1), (0.07, 0.03), (0, 0.03)], mat('jarc4b08a'), n=9, M=Matrix.Translation((x1 + 0.15, y - 0.02, z + 0.34)))


def cleft(c):
    cut(c)
    c.mouth(1.9, 3.0)
    c.daylight(0, 17)
    stream(c)
    graves(c)
    lip = [(along(MID, y) + along(EDGE, y) - 0.3, y, along(PATH, y)) for y in (15.7, 18.1, 20.5, 22.9, 25.3, 27.7, 30.1, 32.5, 34.9, 37.3, 39.6)]
    rail(c, [(along(MID, 14.3) + 3.4, 14.2, 0), (along(MID, 14.6) + 1.5, 14.6, 0)] + lip)
    rail(c, [(5.15, 29.0, -0.55), (5.15, 30.4, -0.55), (5.15, 31.8, -0.55)])
    c.hang(7.0, 30.9, -0.55, 6, low=2.02)  # in the opening on the cleft
    way_out(c, 0, 12.4, 0, 1.7)
    c.hang(0, 6.0, 0, 8, low=2.45)

    # .. the path
    for y, r in ((18.6, 9.0), (33.0, 9.0), (39.6, 8.5)):  # lanterns on brackets in the west wall
        z = along(PATH, y)
        p = c.reach((along(MID, y) - 1.6, y, z + 2.35), (-1, 0, 0), 5.0)
        c.m.strut(p - Vector((0.3, 0, -0.18)), p + Vector((0.75, 0, 0.18)), 0.07, 0.07, P.timber(P.WOOD_DARK)['X'])
        P.lantern(c.m, (p.x + 0.65, y, z + 2.45), r=0.18, paper='#e8d9b4')
        c.light(p.x + 0.7, y, z + 2.2, r)
    c.spikes(10, (0.4, 24, 0, 2.6), 1.2, up=0)
    c.spikes(9, (0.8, 36, -1.2, 2.6), 1.2, up=0)

    # .. the spring, where a jug is left for whoever is thirsty
    c.rubble([(4.2, 47.4, -2.0)], 0.5)
    bigjar(c, -1.2, 46.6, -2.0, 0.55, mat('jar6f7f72'), None)
    c.hang(2.4, 45.4, -2.0, 9, low=2.6)

    # .. the jade gallery
    jade = P.flat('#63b394', name='jadeVein')
    c.vein((13.0, 35.0, -0.9), (1, 0.25), 'jade', jade, n=26, wide=1.6)
    c.vein((12.2, 25.0, -0.1), (1, -0.2), 'jade', jade, n=22, wide=1.4)
    c.vein((9.0, 43.0, -1.7), (0.5, 1), 'jade', jade, n=18, wide=1.2)
    g, h = 1.6, 2.45
    c.sets([(10.2, 40.6, -1.46), (12.2, 36.6, -1.06)], g, h, every=3.8, light=9)
    c.sets([(12.4, 27.5, -0.3), (12.2, 25.0, -0.1), (8.6, 16.9, 0.0)], g, h, every=3.8, light=9)
    c.hang(5.0, 12.6, 0, 8, low=2.45)
    c.cart(13.4, 32.0, -0.7, 88)
    c.heap(9.8, 21.8, 0, 1.2)
    for x, y, z, f in ((-3.6, 24.0, 0, -90), (12.6, 33.8, -0.8, 145), (11.8, 27.2, -0.25, 26), (1.2, 43.8, -2.0, 160)):
        c.spot('stand', I, x, y, f, z=z, look='miner')


PLANS = {'soulValley': (loose(('caveGreenLoose', '#6a8375'), ('jadeSeam', '#63b394'))(cleft), 'cavern_soulValley', 0.22)}
