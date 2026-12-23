"""The raised granary one can go into: the way up to its door (country.store calls `way_up`) and its one room.

The closed granary has its floor 1.29 m up behind a ladder. Nobody walks up a ladder, so the open one has steps in the ladder's
place, no further out than the ladder's foot, as steep as a body climbs out of doors (Unity: 40 degrees). They fit there because
the sill is let down one step under the floor, which also gives the doorway its height: the last step up is inside.
"""
import math

from mathutils import Matrix, Vector

import kit
import landmarks as L
import parts as P
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
from furniture import Room, lamp, mat, shift

FLOOR, SILL = 1.29, 1.09      # the floor, and the doorway's own floor one step lower
DOOR, HEAD = 1.1, 3.09        # the doorway's width, and the height its lintel hangs at
WELL, DEEP = 0.62, -0.65      # the let-down floor: half its width, and how far back it goes (a head is clear of the lintel before the step up)
EDGE, RISE, RUN, STEPS = -1.62, SILL / 6, 0.2285, 5  # where the steps begin under the sill; 38.5 degrees
CEILING = 3.22


def way_up(m, look, wood, a, f, H, lod):
    """The deck with its let-down sill, the steps and the door's frame; the boxes of the whole granary above its posts."""
    o, top = a + 0.25, f + 0.14
    for lo, hi in (((-o, -o), (-WELL, o)), ((WELL, -o), (o, o)), ((-WELL, DEEP), (WELL, o))):
        m.box((*lo, f), (*hi, top), wood['X'])
    m.box((-WELL, EDGE, SILL - 0.12), (WELL, DEEP, SILL), wood['X'])
    m.box((-WELL, DEEP - 0.04, SILL), (WELL, DEEP, top - 0.004), look.frame['X'])  # the step up, inside
    for s in (-1, 1):  # the cheeks of the let-down floor, and the door's posts
        m.box((min(s * WELL, s * (WELL - 0.04)), EDGE, SILL - 0.12), (max(s * WELL, s * (WELL - 0.04)), DEEP, top - 0.004), look.frame['Y'])
        p, q = sorted((s * (DOOR / 2 - 0.015), s * (DOOR / 2 + 0.09)))  # a hair inside the wall's cut edge
        m.box((p, -a - 0.07, SILL), (q, -a + 0.18, HEAD + 0.06), look.frame['Z'])
    m.box((-DOOR / 2 - 0.16, -a - 0.075, HEAD - 0.015), (DOOR / 2 + 0.16, -a + 0.185, HEAD + 0.08), look.frame['X'])
    foot = EDGE - STEPS * RUN
    for k in range(1, STEPS):
        y, z = EDGE - k * RUN, SILL - k * RISE
        m.box((-0.52, y, z - 0.05), (0.52, y + RUN + 0.03, z), wood['X'])
    m.box((-0.56, foot, -0.5), (0.56, foot + RUN + 0.03, SILL - STEPS * RISE), look.stone_dark, skip=('bottom',))  # the lowest is a stone
    for s in (-1, 1):
        m.strut(Vector((s * 0.55, foot + 0.16, RISE * 0.72)), Vector((s * 0.55, EDGE + 0.02, SILL - 0.1)), 0.07, 0.2, wood['Z'])
    if lod == 0:  # the cats' way in, beside the door
        m.box((-1.24, -a - 0.045, top + 0.14), (-0.96, -a + 0.07, top + 0.44), look.frame['X'])
        m.box((-1.2, -a - 0.055, top + 0.14), (-1.0, -a, top + 0.4), mat('slitDark'))
    back = -a + 0.17  # the inner face of the walls
    ends = 0.5 + SILL
    return [((-o, -o, f), (-WELL, o, top)), ((WELL, -o, f), (o, o, top)), ((-WELL, DEEP, f), (WELL, o, top)),
            ((-WELL, EDGE, SILL - 0.12), (WELL, DEEP, SILL)),
            ((-0.6, EDGE - ends * RUN / RISE, -0.5), (0.6, EDGE, SILL), 'ramp'),  # one slope over the steps' edges, on into the ground
            ((-a, -back, top), (a, a, H)), ((-a, -a, top), (back, a, H)), ((-back, -a, top), (a, a, H)),
            ((-a, -a, top), (-DOOR / 2, back, H)), ((DOOR / 2, -a, top), (a, back, H)), ((-DOOR / 2, -a, HEAD), (DOOR / 2, back, H)),
            ((-a, -a, CEILING), (a, a, H))]


def sockets(a, H):
    """What Unity needs of it, as landmarks._inside gives it for a hall."""
    return {'doors': [{'x': 0.0, 'y': -a, 'z': SILL, 'w': DOOR, 'h': round(HEAD - SILL, 3)}], 'storeys': [FLOOR], 'windows': [],
            'within': [dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), (-a, -a, SILL, a, a, H)))]}


# -- its room ---------------------------------------------------------------------------------------------

def _bin(r, M, w, d, h, grain, full):
    """A plank grain bin, open on top, filled up to `full`, a measure lying in it."""
    m, t, wall = r.m, 0.045, mat('planked96673a_0.14')
    m.box((-w / 2, -d / 2, 0), (w / 2, -d / 2 + t, h), wall, M=M, skip=('bottom',))
    m.box((-w / 2, d / 2 - t, 0), (w / 2, d / 2, h), wall, M=M, skip=('bottom',))
    for s in (-1, 1):
        m.box((min(s * w / 2, s * (w / 2 - t)), -d / 2 + t, 0), (max(s * w / 2, s * (w / 2 - t)), d / 2 - t, h), wall, M=M, skip=('bottom',))
        for y in (-d / 2 - 0.02, d / 2 - 0.05):
            m.box((s * (w / 2 - 0.035) - 0.045, y, 0), (s * (w / 2 - 0.035) + 0.045, y + 0.07, h + 0.03), r.dark['Z'], M=M, skip=('bottom',))
    for z in (0.2, h - 0.12):
        m.box((-w / 2, -d / 2 - 0.025, z), (w / 2, -d / 2, z + 0.07), r.dark['X'], M=M)
    x, y, n = w / 2 - t, d / 2 - t, 6
    pts = [(-x + 2 * x * i / n, -y + 2 * y * j / n) for j in range(n + 1) for i in range(n + 1)]
    heap = [(p, q, full + 0.12 * (1 - (p / x) ** 2) * (1 - (q / y) ** 2)) for p, q in pts]
    m.add(heap, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], mat(grain), hint=(0, 0, 1), M=M)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def _measure(r, M, w=0.26, h=0.17, grain='flatc9a24a'):
    """The square measure grain is dealt out by, a bar across its mouth."""
    a = w / 2
    r.m.taper((0, 0), 0, h, (w * 0.8, w * 0.8), (w, w), r.brown['X'], M=M, skip=('bottom', 'top'))
    r.m.box((-a * 0.9, -a * 0.9, h - 0.05), (a * 0.9, a * 0.9, h - 0.03), mat(grain), M=M)
    r.m.box((-a, -0.012, h - 0.015), (a, 0.012, h + 0.01), r.dark['X'], M=M)


def _sacks(r, M):
    """Tied sacks along a wall, three on the floor and one laid over them."""
    cloth, rope = (mat('sackc2b28a'), mat('flatc9b48a')), mat('flat8a5a3a')
    for k, y in enumerate((-0.5, 0.0, 0.5)):
        P.sack(r.m, cloth[k % 2], w=0.44, h=0.66, M=shift(M, 0, y) @ kit.rot_z(23 * k), rope=rope)
    P.sack(r.m, cloth[1], w=0.4, h=0.62, M=shift(M, 0.02, -0.02, 0.76) @ Matrix.Rotation(math.radians(84), 4, 'X'), rope=rope)
    r.solid(M, (-0.24, -0.74, 0), (0.24, 0.74, 0.66))


def _steelyard(r, x, y, z, top):
    """A long balance hung from the ceiling: its beam, the pan on three cords with grain in it, and the weight."""
    m, cord, brass = r.m, r.dark['Z'], mat('kitBronze')
    hang = z + 1.28
    m.box((x - 0.008, y - 0.008, hang), (x + 0.008, y + 0.008, top), cord)
    m.strut(Vector((x, y - 0.24, hang - 0.02)), Vector((x, y + 0.52, hang + 0.03)), 0.026, 0.026, r.brown['Y'])
    pan, px = z + 0.72, y - 0.22
    for k in range(3):
        q = math.radians(120 * k + 30)
        m.strut(Vector((x + 0.17 * math.cos(q), px + 0.17 * math.sin(q), pan + 0.03)), Vector((x, px, hang - 0.03)), 0.007, 0.007, cord)
    m.lathe([(0, 0), (0.12, 0.005), (0.18, 0.04), (0.17, 0.045), (0.11, 0.018), (0, 0.015)], brass, n=14, M=Matrix.Translation((x, px, pan)))
    m.lathe([(0.12, 0.024), (0.05, 0.065), (0, 0.075)], mat('flatd2b456'), n=10, M=Matrix.Translation((x, px, pan)), hint=(0, 0, 1))
    m.box((x - 0.005, y + 0.35, hang - 0.2), (x + 0.005, y + 0.36, hang + 0.02), cord)
    m.lathe([(0, 0), (0.045, 0), (0.05, 0.06), (0.02, 0.1), (0, 0.1)], mat('flat3d3a36'), n=8, M=Matrix.Translation((x, y + 0.355, hang - 0.29)))


def room(spec):
    """A country granary at work: two bins along the back, sacks on one side, the ladder to the loft and the scales on the other."""
    a, H = spec['w'] / 2 - 0.4, 3.35
    r, i, z = Room(spec['name'], spec['seed']), spec['w'] / 2 - 0.4 - 0.17, FLOOR
    m = r.m
    for x0, x1, y0, y1 in ((-i, -WELL, -i, i), (WELL, i, -i, i), (-WELL, WELL, DEEP, i)):
        R.floor(r, x0, x1, y0, y1, z)
    m.box((-i, -i, CEILING), (i, i, CEILING + 0.03), r.brown['X'], skip=('top',))  # the loft's boards; two light beams over the bins and the sacks' end
    for y in (0.95, -1.2):
        m.box((-i, y - 0.05, CEILING - 0.07), (i, y + 0.05, CEILING), r.dark['X'])

    _bin(r, r.at(-0.71, i - 0.36, z), 1.36, 0.68, 0.92, 'flatc9a24a', 0.7)
    _bin(r, r.at(0.71, i - 0.36, z), 1.36, 0.68, 0.92, 'flatd2b456', 0.5)
    _measure(r, r.at(-0.4, i - 0.42, z + 0.8, 18))
    _sacks(r, r.at(-i + 0.26, -0.12, z))

    # the ladder up to the loft, flat along the right wall, and the dark of the hatch it goes through
    x = i - 0.24
    P.ladder(m, (x, -0.3, z), (x, 0.5, CEILING), 0.36, r.brown, rungs=6, rail=0.06)
    m.box((x - 0.26, 0.18, CEILING - 0.012), (x + 0.22, 0.86, CEILING - 0.002), mat('slitDark'))
    for lo, hi in (((x - 0.3, 0.14), (x - 0.26, 0.9)), ((x - 0.26, 0.14), (x + 0.22, 0.18)), ((x - 0.26, 0.86), (x + 0.22, 0.9))):
        m.box((*lo, CEILING - 0.04), (*hi, CEILING), r.dark['Y'])
    r.solid(r.at(0, 0, z), (x - 0.22, -0.36, 0), (i, 0.7, 1.9))

    # the scales before it, over a low stand with a measure and a broom's worth of spilt grain
    _steelyard(r, i - 0.34, -0.86, z, CEILING)
    N = r.at(i - 0.3, -1.08, z)
    m.box((-0.26, -0.3, 0.3), (0.26, 0.3, 0.35), r.brown['Y'], M=N)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.21 - 0.025, sy * 0.25 - 0.025, 0), (sx * 0.21 + 0.025, sy * 0.25 + 0.025, 0.3), r.dark['Z'], M=N, skip=('bottom',))
    _measure(r, shift(N, 0.02, 0.1, 0.35))
    P.basket(m, N @ Vector((0.0, -0.17, 0.35)), r=0.12, h=0.12)
    r.solid(N, (-0.26, -0.33, 0), (0.28, 0.5, 1.4))

    # the tallies on the front wall, and the cats' way in under them with a bowl by it
    for k in range(5):
        px = -1.34 + 0.12 * k
        m.box((px, -i, z + 1.12 - 0.02 * (k % 2)), (px + 0.075, -i + 0.018, z + 1.5), mat('plankedb98a52_0.12'))
    m.box((-1.4, -i, z + 1.5), (-0.74, -i + 0.035, z + 1.54), r.dark['X'])
    m.box((-1.24, -i, z + 0.13), (-0.96, -i + 0.02, z + 0.44), r.dark['X'])
    m.box((-1.2, -i + 0.018, z + 0.13), (-1.0, -i + 0.026, z + 0.4), mat('slitDark'))
    m.lathe([(0, 0), (0.05, 0), (0.09, 0.05), (0.08, 0.05), (0.045, 0.015), (0, 0.015)], mat('jar52604e'), n=12, M=r.at(-0.8, -i + 0.16, z))

    lamp(r, 0.0, i - 0.36, CEILING - 0.07, reach=5.0)  # over the bins, where nobody's head is
    r.spot('stand', r.at(0, 0, z), 0.0, 0.1, 180, way=[(0.0, -i + 0.1), (0.0, -0.6)])
    spec['levels'] = [(z, z + 2.0)]  # build.py's pictures cut it open at these
    return r


def variants():
    of = {'land': 'store', 'base': 'countryStore'}
    return [('land', 'countryStoreOpen', 4.0, 4.0, 1, 0, dict(of, open=True)),
            ('room', 'countryStoreRoom0', 4.0, 4.0, 1, 0, {'room': 'granary', 'base': 'countryStore'})]
