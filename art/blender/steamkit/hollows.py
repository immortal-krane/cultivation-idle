"""The third twenty pieces of the finish checklist (prep/KIT-D2.md): first what Azure Foothills and Willowmere wait for, then trees the wind
broke, the salt makers' yard, and what fire, sea and war left behind. A set of its own (--set hollows), so no sheet and no model that stands changes.

Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  fallMouth   stands in the wall behind falling water: zero is the sill of the way in, the rock goes back to +Y.
  millTrap    lies on the mill's floor: zero is the boards. One steps in from -Y.
  barnacles*  sit on a face that looks to -Y: zero is the face, in the middle of the patch.
Two rooms (CAVERNS) lie behind the first two: cavernFall and cavernMillCellar.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import caverns
import lairs
import country as C
import places
from caves import mat
from cave_parts import flight, hew, oil_lamp
from wayside import MOSS, T, UP, bark, grid, iron, lump, turn

WET, EARTH, CHAR, ASH = '#5c615c', '#6b5a43', '#2f2a26', '#6b665e'


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='ho' + tag + hexcol.lstrip('#'), bands=bands)


def sheet(m, pts, mat_, look):
    """A flat piece seen from both sides."""
    n = Vector(look).normalized()
    for s in (1, -1):
        m.add([Vector(p) + n * 0.004 * s for p in pts], [tuple(range(len(pts)))], mat_, smooth=False, hint=tuple(n * s))


def ashlar():
    return P.stone(1.0, 0.5, round_radius=0)


def rope(m, pts, r=0.02, n=5, tone='#b39a6c'):
    m.tube([(p, r) for p in pts], paint('Rope', tone), n=n, cap_start=True, cap_end=True)


def drape(m, nx, ny, at, mat_, look):
    """Cloth: a grid of points seen from both sides. `at(u, v)`; `look` is roughly where its face looks."""
    n = Vector(look).normalized()
    for s in (1, -1):
        grid(m, nx, ny, lambda u, v, s=s: tuple(Vector(at(u, v)) + n * 0.006 * s), mat_, hint=tuple(n * s), smooth=True)


# -- behind the lower fall (Azure) ----------------------------------------------------------------------------------------------

def fall_mouth(m, rnd):
    """A low way into wet rock, no higher than it must be. Falling water hides it: it is only seen from the side."""
    rock, wet = C._rockmat(), paint('Wet', WET, True)  # in Unity the blocks wear the cliff's own rock: IN_CLIFF in build.py
    g, H = 0.85, 2.25
    n, rings = 8, []
    for y, k in ((-0.35, 1.12), (0.5, 1.0), (1.5, 0.98), (2.5, 0.92), (3.3, 0.86)):
        rings.append([Vector((-g * k * math.copysign(abs(math.cos(a)) ** 0.6, math.cos(a)) * (rnd.uniform(0.93, 1.08) if 0 < i < n else 1), y,
                              H * k * math.sin(a) ** 0.7 * rnd.uniform(0.95, 1.05) if 0 < i < n else -0.1)) for i, a in enumerate(math.pi * q / n for q in range(n + 1))])
    for j in range(4):
        m.add(rings[j] + rings[j + 1], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], (wet, places._dark(1), places._dark(2), places._dark(3))[j], smooth=False, hint=lambda c: Vector((-c.x, 0, 0.9 - c.z)))
    m.add(rings[4], [tuple(range(n + 1))], places._dark(3), smooth=False, hint=(0, -1, 0))
    m.add([(-1.0, -1.1, 0.03), (1.0, -1.1, 0.03), (0.85, 3.3, 0.03), (-0.85, 3.3, 0.03)], [(0, 1, 2, 3)], P.flat('#57503f', name='caveFloor'), smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):
        places._block(m, rnd, (s * 1.75, 0.8, 1.0), (0.85, 1.15, 1.75), rock)
        places._block(m, rnd, (s * 2.65, 1.5, 1.3), (0.8, 1.2, 2.2), rock)
        places._block(m, rnd, (s * 1.7, 2.6, 1.3), (0.8, 1.2, 1.9), rock)
    places._block(m, rnd, (-0.75, 0.75, H + 0.75), (1.35, 1.05, 0.75), rock, 7)
    places._block(m, rnd, (0.95, 0.9, H + 0.8), (1.25, 1.1, 0.8), rock, 7)
    places._block(m, rnd, (0.1, 2.3, H + 0.95), (2.0, 1.4, 0.95), rock, 7)
    places._block(m, rnd, (0, 3.75, 1.2), (2.1, 0.75, 2.0), rock, 8)
    for x, y, s in ((-1.25, -0.75, 0.32), (1.35, -0.85, 0.4), (-1.75, -1.0, 0.25), (0.98, -1.2, 0.18)):
        lump(m, rnd, (x, y, 0), (s, s * 0.85, s * 0.75), wet)
    for x, y, z, r in ((-1.05, -0.2, 1.55, 0.2), (1.1, -0.25, 1.1, 0.24), (0.35, -0.25, H + 0.35, 0.22), (-1.4, -0.4, 0.35, 0.26)):
        P.ball(m, (x, y, z), r, paint('Moss', MOSS), n=7, rings=4, squash=(1.3, 0.7, 0.6))


def fall(c):
    """What lies behind the lower fall: a wet crawl that turns twice, and a dry round cell with a crack of day in its roof. On a shelf somebody has
    set river stones in a row, small to great. One is gone, and its mark in the dust is clean."""
    pts = [(0, 0, 0), (0.1, 5.0, 0.1), (1.4, 8.0, 0.5), (-0.9, 11.4, 1.0), (-0.4, 14.4, 1.2)]
    c.tunnel(pts, 1.05, 2.35)
    c.chamber((-0.4, 16.6, 1.2), 3.3, 3.5)
    c.shaft(0.5, 17.4, 3.2, 10.0, 0.75)
    c.bowl(1.7, 17.9, 1.2, 0.85, 0.4)
    c.carve(P.flat('#57503f', name='caveFloor'), C._rockmat())
    c.mouth(1.05, 2.35, 7.5)
    c.daylight(0, 11)
    c.water(0, 0.12)
    z = 1.2
    rock = C._rockmat()
    for y, q in ((15.95, 0.5), (16.8, 0.55), (17.6, 0.48)):
        places._block(c.m, c.rnd, (-2.75, y, z + 0.12), (0.62, q, 0.42), rock)
    top = [(-3.3, 15.5), (-2.4, 15.42), (-2.1, 15.7), (-2.16, 16.3), (-2.06, 16.9), (-2.17, 17.5), (-2.12, 17.95), (-2.5, 18.12), (-3.3, 18.05)]
    n = len(top)
    c.m.add([(x, y, z + 0.62) for x, y in top] + [(x + 0.07 * (x < -2.5) - 0.09 * (x > -2.5), y, z + 0.42) for x, y in top], [tuple(range(n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], rock, smooth=False,
            hint=lambda q: Vector((q.x + 2.7, (q.y - 16.8) * 0.3, 3.0 if q.z > z + 0.6 else 0)))
    c.cols.append([-3.3, 15.5, z - 0.2, -2.12, 18.0, z + 0.65])
    c.m.add([(-2.75, 15.75, z + 0.625), (-2.28, 15.75, z + 0.625), (-2.28, 17.8, z + 0.625), (-2.75, 17.8, z + 0.625)], [(0, 1, 2, 3)], P.flat('#a59c86', name='fallDust'), smooth=False, hint=(0, 0, 1))
    y = 15.9
    for k in range(8):
        r = 0.05 + 0.0125 * k
        y += r
        if k == 5:
            c.m.lathe([(r * 1.05, z + 0.63), (0, z + 0.63)], P.flat('#57513f', name='fallMark'), n=12, M=Matrix.Translation((-2.5, y, 0)), hint=(0, 0, 1))
        else:
            P.ball(c.m, (-2.5, y, z + 0.62 + r * 0.62), r, P.flat(('#7c8a8c', '#8f8779', '#6f7a76')[k % 3], name='fallStone%d' % (k % 3)), n=10, rings=6, squash=(1, 1.05, 0.66))
        y += r + 0.045
    oil = Matrix.Translation((-2.4, 15.68, z + 0.62))  # its flame went out long ago
    c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=9, M=oil)
    c.m.lathe([(0.42, 0.03), (0.42, 0.08), (0, 0.09)], mat('straw'), n=14, M=Matrix.Translation((-1.45, 16.75, z)))
    c.spot('meditate', Matrix.Identity(4), -1.45, 16.75, -90, z=z + 0.09)
    c.spikes(5, (-0.4, 16.6, z, 2.7), 0.5)
    c.light(0.2, 7.4, 1.9, 5.5, day=True)
    c.light(-1.4, 16.2, z + 1.7, 6, day=True)


# -- Grandmother Willow's hollow (Willowmere) --------------------------------------------------------------------------------------

def willow_hollow(m, rnd):
    """Two old roots that rise and meet, and a hollow under them one can crouch into. Far in lies an offering nobody of today would leave."""
    b, dark, in_ = bark('#6a5842'), paint('Deep', '#2e2820'), paint('Inner', '#4a3f31')

    def root(pts, n=8):  # never quite round, never quite straight
        out = []
        for (p, q), (o, w) in zip(pts, pts[1:]):
            p, o = Vector(p), Vector(o)
            out += [(p, q), ((p + o) / 2 + Vector([rnd.uniform(-0.09, 0.09) for _ in range(3)]), (q + w) / 2 * rnd.uniform(0.84, 1.16))]
        m.tube(out + [(Vector(pts[-1][0]), pts[-1][1])], b, n=n)
    n = 11  # the foot of the tree they come from: she stands on it
    prof = ((-0.3, 1.15), (0.5, 1.0), (1.2, 0.86), (1.9, 0.72), (2.6, 0.6))
    swell = [1 + 0.17 * math.sin(3 * 2 * math.pi * k / n + 0.7) + rnd.uniform(-0.05, 0.05) for k in range(n)]
    v = [(1.12 * q * f * math.cos(2 * math.pi * k / n), 2.15 + 0.85 * q * f * math.sin(2 * math.pi * k / n), z) for z, q in prof for k, f in enumerate(swell)]
    m.add(v, [(a * n + k, a * n + (k + 1) % n, (a + 1) * n + (k + 1) % n, (a + 1) * n + k) for a in range(4) for k in range(n)] + [tuple(4 * n + k for k in range(n))], b, hint=lambda c: Vector((c.x, c.y - 2.15, 0.1 if c.z < 2.55 else 5)))
    root([((0.35, 1.75, 2.15), 0.36), ((-0.25, 0.75, 1.75), 0.33), ((-0.85, 0.05, 1.22), 0.27), ((-1.3, -0.42, 0.5), 0.2), ((-1.75, -0.95, 0.02), 0.13), ((-2.1, -1.1, -0.18), 0.05)], 9)
    root([((-0.3, 1.7, 1.95), 0.34), ((0.4, 0.8, 1.5), 0.3), ((0.98, 0.12, 1.02), 0.24), ((1.35, -0.32, 0.42), 0.18), ((1.62, -0.85, 0.02), 0.11), ((1.95, -1.15, -0.15), 0.04)], 9)
    root([((-0.6, 1.8, 1.35), 0.36), ((-1.15, 1.0, 0.85), 0.27), ((-1.65, 0.45, 0.32), 0.19), ((-2.1, 0.2, -0.12), 0.06)])
    root([((0.65, 1.8, 1.3), 0.36), ((1.2, 1.05, 0.75), 0.27), ((1.7, 0.6, 0.28), 0.18), ((2.1, 0.45, -0.12), 0.06)])
    root([((-0.15, 0.62, 1.68), 0.17), ((0.12, 0.05, 1.42), 0.14), ((0.62, -0.2, 0.95), 0.09), ((0.82, -0.42, 0.35), 0.06), ((0.95, -0.7, -0.08), 0.03)], 6)
    for p, q, w in (((-0.6, 0.12, 1.3), (-0.5, -0.02, 0.75), 0.03), ((-0.2, 0.1, 1.42), (-0.24, 0.02, 0.98), 0.022), ((0.3, 0.12, 1.3), (0.36, 0.04, 0.85), 0.025)):  # fine ones that hang into it
        m.tube([(p, w), (q, 0.007)], b, n=4)
    n = 10  # the hollow: its walls look inward, its back is dark; over it the bark that has grown from root to root
    rings = [[Vector((-w * math.cos(math.pi * i / n), y, max(-0.1, h * math.sin(math.pi * i / n) - 0.02))) for i in range(n + 1)] for y, w, h in ((0.0, 1.1, 1.24), (0.5, 1.05, 1.3), (1.0, 0.9, 1.1), (1.4, 0.5, 0.6))]
    for j in range(3):
        m.add(rings[j] + rings[j + 1], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], (in_, in_, dark)[j], smooth=False, hint=lambda c: Vector((-c.x, 0, 0.35 - c.z)))
    m.add(rings[3], [tuple(range(n + 1))], dark, smooth=False, hint=(0, -1, 0))
    skin = [[p + Vector((p.x * 0.12, 0, 0.14 + 0.09 * math.sin(2.3 * i + 1.7 * j))) for i, p in enumerate(q)] for j, q in enumerate(rings)]
    for j in range(3):
        m.add(skin[j] + skin[j + 1], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], b, hint=lambda c: Vector((c.x, 0, c.z)))
    m.add(rings[0] + skin[0], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], b, smooth=False, hint=(0, -1, 0))
    m.add([(-0.95, -0.28, 0.0), (-0.3, -0.5, 0.0), (0.4, -0.42, 0.0), (0.95, -0.2, 0.0), (1.0, 0.5, 0.03), (0.5, 1.35, 0.06), (-0.5, 1.35, 0.06), (-1.0, 0.5, 0.03)], [tuple(range(8))], paint('Earth', EARTH), smooth=False, hint=(0, 0, 1))
    for x, y, z, q in ((-0.95, 0.0, 1.42, 0.2), (-0.1, 0.72, 2.02, 0.26), (0.62, 0.6, 1.66, 0.18), (1.45, 0.85, 0.72, 0.2), (-1.35, 0.8, 0.9, 0.22), (-1.5, -0.62, 0.42, 0.13)):
        P.ball(m, (x, y, z), q, paint('Moss', MOSS), n=8, rings=4, squash=(1.35, 0.95, 0.32))
    # The offering: a bronze cup gone green, a string of old coins laid round it, a dry lotus pod.
    at = T(0, 0.34, 0.02) @ Matrix.Scale(1.4, 4)
    lump(m, rnd, (0.02, 0.38, 0.0), (0.6, 0.38, 0.2), paint('Slab', '#8b887d', True), n=8, rings=2)
    green, brown = paint('Verdigris', '#5a9a80'), paint('OldCoin', '#b08a42')
    m.lathe([(0, 0.13), (0.06, 0.13), (0.025, 0.18), (0.03, 0.21), (0.085, 0.25), (0.1, 0.34), (0.085, 0.34), (0.07, 0.26), (0, 0.24)], green, n=10, M=at @ T(-0.06, 0, 0))
    for k in range(7):
        a = 3.5 + 0.42 * k
        m.lathe([(0, 0.0), (0.034, 0.0), (0.034, 0.012), (0, 0.012)], brown, n=6, smooth=False, M=at @ T(0.24 * math.cos(a), 0.17 * math.sin(a), 0.135) @ turn(12 * (-1) ** k, 'X'))
    m.lathe([(0, 0), (0.02, 0), (0.065, 0.075), (0.06, 0.09), (0, 0.085)], paint('Pod', '#6e5a3a'), n=8, M=at @ T(0.2, 0.02, 0.16) @ turn(65, 'Y'))
    m.tube([(at @ Vector(p), q) for p, q in (((0.2, 0.02, 0.16), 0.01), ((0.05, -0.17, 0.145), 0.009), ((-0.14, -0.23, 0.12), 0.008))], paint('Pod', '#6e5a3a'), n=4)


# -- under the canal mill (Willowmere) --------------------------------------------------------------------------------------------------

def mill_trap(m, rnd):
    """A trapdoor stood open in the mill's floor: a kerb, the dark, the head of a steep stair, the lid leant back on its prop."""
    d, w, black = P.timber(P.WOOD_DARK), P.timber(P.WOOD), paint('Below', '#17130f')
    for s in (-1, 1):
        m.box((s * 0.55 - 0.05, -0.6, 0), (s * 0.55 + 0.05, 0.6, 0.1), d['Y'], skip=('bottom',))
    m.box((-0.5, 0.5, 0), (0.5, 0.6, 0.1), d['X'], skip=('bottom',))
    m.box((-0.5, -0.6, 0), (0.5, -0.52, 0.04), d['X'], skip=('bottom',))
    m.add([(-0.5, -0.52, 0.012), (0.5, -0.52, 0.012), (0.5, 0.5, 0.012), (-0.5, 0.5, 0.012)], [(0, 1, 2, 3)], black, smooth=False, hint=(0, 0, 1))
    for k, y in enumerate((-0.38, -0.12)):  # the two highest treads, the second already in the dark
        m.box((-0.44, y - 0.1, 0.013), (0.44, y + 0.1, 0.03 - 0.008 * k), (w['X'], paint('TreadLow', '#4a3826'))[k], skip=('bottom',))
    M = T(0, 0.57, 0.1) @ turn(-18, 'X')  # the lid
    for k in range(4):
        m.box((-0.5 + 0.25 * k + 0.006, 0, 0.0), (-0.25 + 0.25 * k - 0.006, 0.045, 1.08), w['Z'], M=M)
    for z in (0.2, 0.86):
        m.box((-0.46, -0.04, z - 0.05), (0.46, 0, z + 0.05), d['X'], M=M)
    m.tube([(M @ Vector((0.07 * math.cos(a), -0.045 - 0.0 * a, 0.62 + 0.07 * math.sin(a))), 0.011) for a in (math.pi * k / 5 for k in range(11))], iron(), n=4)
    m.strut((0.42, 0.95, 0.0), tuple(M @ Vector((0.42, 0.05, 0.75))), 0.05, 0.05, d['Z'])


def _mark(c, M, r, tone):
    """The miller's mark: a wheel of six spokes, on a face that looks to -Y."""
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 10), (10, 11), (11, 12)):
        q = [Vector((f * r * math.cos(math.pi * k / 6), 0, f * r * math.sin(math.pi * k / 6))) for f, k in ((1, a), (1, b), (0.84, b), (0.84, a))]
        c.m.add([M @ p for p in q], [(0, 1, 2, 3)], tone, smooth=False, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))))
    for k in range(3):
        d = Vector((math.cos(math.pi * k / 3 + 0.52), 0, math.sin(math.pi * k / 3 + 0.52)))
        s = Vector((-d.z, 0, d.x)) * r * 0.07
        c.m.add([M @ p for p in (d * r * 0.86 - s, d * r * 0.86 + s, -d * r * 0.86 + s, -d * r * 0.86 - s)], [(0, 1, 2, 3)], tone, smooth=False, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))))


FLOOR = -2.2
CUT, FLAG, JOINT = ('#8d8a80', '#848178', '#959083', '#7c7970'), ('#7f7b70', '#77736a'), '#45413a'


def cut_stones(c):
    """The rock faced as the noon tomb is (lairs.dress): stones of a few near tones, the joints between them narrow and dark."""
    walls, flags = [P.flat(h, name='cellarStone' + h[1:]) for h in CUT], [P.flat(h, name='cellarFlag' + h[1:]) for h in FLAG]
    joint = P.flat(JOINT, name='cellarJoint')
    verts, faces = c.shell[:2]
    for f in faces:
        q = [Vector(verts[i]) for i in f]
        lo, hi = [[g(p[k] for p in q) for k in range(3)] for g in (min, max)]
        k = min(range(3), key=lambda k: hi[k] - lo[k])
        a, b = [i for i in range(3) if i != k]
        n = sum(((q[i] - q[0]).cross(q[i + 1] - q[0]) for i in range(1, len(q) - 1)), Vector())
        up = 1 if n[k] > 0 else -1
        under = k == 2 and up > 0
        for which, r in lairs._courses(lo[a] - 0.014, hi[a] + 0.014, lo[b] - 0.014, hi[b] + 0.014, 0.8 if under else 0.95, 0.8 if under else 0.42, 0.0 if k == 2 else FLOOR, True):
            pts = []
            for u, w in r:
                e = [0, 0, 0]
                e[k], e[a], e[b] = lo[k] + up * 0.014, u, w
                pts.append(tuple(e))
            lairs.slab(c, pts, joint if which is None else flags[which % 2] if under else walls[which % 4], tuple(up if i == k else 0 for i in range(3)))


def mill_cellar(c):
    """The miller's cellar, on the street's side of the house, as far from the canal as it goes. A steep stair down, thick walls, a gutter along the
    canal's side that has run dry, and boards laid on stones, so that no sack ever touched the ground. Four sacks are left, and the miller's mark."""
    stair, end = flight('y', 2.2, 1, (-0.62, 0.62), 0.0, FLOOR, 2.35, run=0.3)
    hew(c, [(-0.8, 0.8, 0.0, 2.2, 0.0, 2.35), *stair, (-2.7, 2.7, end, end + 4.4, FLOOR, 0.25)], [], ashlar(), ashlar())
    cut_stones(c)
    y0, y1, wood, brown = end, end + 4.4, P.timber(P.WOOD_DARK), P.timber(P.WOOD)
    # The way up: the open trapdoor overhead, and the light of the mill's room in it.
    c.m.add([(-0.5, 0.25, 2.33), (0.5, 0.25, 2.33), (0.5, 1.25, 2.33), (-0.5, 1.25, 2.33)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    for a, b in (((-0.6, 0.15), (0.6, 0.25)), ((-0.6, 1.25), (0.6, 1.35)), ((-0.6, 0.25), (-0.5, 1.25)), ((0.5, 0.25), (0.6, 1.25))):
        c.m.box((*a, 2.2), (*b, 2.36), wood['X'])
    for x in (-0.36, 0.36):
        c.m.strut((x, 0.2, 0.0), (x, 0.36, 2.34), 0.07, 0.05, wood['Z'])
    for k in range(7):
        c.m.box((-0.36, 0.2 + 0.02 * k, 0.3 + 0.3 * k), (0.36, 0.25 + 0.02 * k, 0.35 + 0.3 * k), brown['X'])
    c.cols.append([-0.8, -0.3, -0.3, 0.8, 0.42, 2.5])
    c.spot('arrive', Matrix.Identity(4), 0, 1.75, 180)
    c.spot('leave', Matrix.Identity(4), 0, 0.85, 0)
    c.light(0, 0.95, 1.7, 5.5, day=True)
    for y in (y0 + 0.9, y0 + 2.2, y0 + 3.5):  # the beams of the floor above
        c.m.box((-2.7, y - 0.09, 0.06), (2.7, y + 0.09, 0.25), wood['X'], skip=('top',))
    damp, gutter = P.flat('#79766a', name='cellarDamp'), P.flat('#35352f', name='cellarGutter')
    for s in (-1, 1):  # the canal's side: a stain as high as the water once stood, and the gutter below it
        a, b = sorted((s * 0.63, s * 2.69))
        top = [0.34 + 0.02 * math.sin(2.1 * k + s) for k in range(7)]
        xs = [a + (b - a) * k / 6 for k in range(7)]
        c.m.add([(x, y0 + 0.024, FLOOR) for x in xs] + [(x, y0 + 0.024, FLOOR + t) for x, t in zip(xs, top)], [(k, k + 1, k + 8, k + 7) for k in range(6)], damp, smooth=False, hint=(0, 1, 0))
        c.m.add([(a, y0 + 0.02, FLOOR + 0.022), (b, y0 + 0.02, FLOOR + 0.022), (b, y0 + 0.3, FLOOR + 0.022), (a, y0 + 0.3, FLOOR + 0.022)], [(0, 1, 2, 3)], gutter, smooth=False, hint=(0, 0, 1))
        c.m.box((a, y0 + 0.3, FLOOR), (b, y0 + 0.38, FLOOR + 0.07), P.flat(CUT[1], name='cellarStone' + CUT[1][1:]), skip=('bottom',))
    # Boards on stones, and what is left on them.
    bx0, bx1, by0, by1, bz = -2.45, 0.7, y1 - 1.45, y1 - 0.2, FLOOR + 0.3
    for x in (bx0 + 0.3, (bx0 + bx1) / 2, bx1 - 0.3):
        for y in (by0 + 0.2, by1 - 0.2):
            c.m.box((x - 0.14, y - 0.12, FLOOR), (x + 0.14, y + 0.12, bz - 0.06), mat('flat7b786f'), skip=('bottom', 'top'))
    for k in range(5):
        y = by0 + (by1 - by0) * k / 5
        c.m.box((bx0, y + 0.008, bz - 0.06), (bx1, y + (by1 - by0) / 5 - 0.008, bz), brown['X'])
    c.cols.append([bx0, by0, FLOOR - 0.1, bx1, by1, bz + 0.7])
    red = P.flat('#8a3a2c', name='millerMark')
    for k, (x, y, w) in enumerate(((-2.05, by1 - 0.4, 90), (-1.45, by1 - 0.38, 80), (-0.86, by1 - 0.42, 95))):
        P.sack(c.m, mat('flatc9b48a'), w=0.52, h=0.72, M=Matrix.Translation((x, y, bz)) @ kit.rot_z(w))
        _mark(c, Matrix.Translation((x, y - 0.285, bz + 0.3)) @ Matrix.Rotation(-0.1, 4, 'X'), 0.1, red)
    P.sack(c.m, mat('flatc9b48a'), w=0.5, h=0.66, M=Matrix.Translation((0.32, by1 - 0.75, bz + 0.24)) @ kit.rot_z(20) @ Matrix.Rotation(math.radians(86), 4, 'X') @ Matrix.Translation((0, 0, -0.33)))
    for k in range(3):  # sacks he never filled, folded
        c.m.box((-0.33, by1 - 1.12, bz + 0.035 * k), (0.12 - 0.02 * k, by1 - 0.8, bz + 0.035 * k + 0.032), mat('flatc9b48a'))
    _mark(c, Matrix.Translation((1.55, y1 - 0.026, FLOOR + 1.35)), 0.3, P.flat('#3c3830', name='millerCut'))  # cut in the far wall, a hand deep in years
    M = Matrix.Translation((1.75, y1 - 0.24, FLOOR))  # a chest-high shelf below it: a lamp, a brush, a tally
    for s in (-1, 1):
        c.m.box((s * 0.55 - 0.04, -0.18, 0), (s * 0.55 + 0.04, 0.2, 0.86), wood['Z'], M=M, skip=('bottom',))
    c.m.box((-0.65, -0.22, 0.86), (0.65, 0.22, 0.92), brown['X'], M=M)
    c.cols.append([1.1, y1 - 0.46, FLOOR, 2.4, y1, FLOOR + 0.95])
    oil_lamp(c, 2.1, y1 - 0.26, FLOOR + 0.92, 6.5)
    for k in range(6):
        c.m.box((1.3 + 0.05 * k, y1 - 0.36, FLOOR + 0.92), (1.33 + 0.05 * k, y1 - 0.12, FLOOR + 0.935), mat('straw'))
    c.light(-1.0, y0 + 1.7, -0.3, 6.5)


caverns.PLANS['fall'] = fall
caverns.PLANS['millCellar'] = mill_cellar


# -- trees the wind broke (Frostpeak, Cloudpiercer, the Battlefield, Ember) ---------------------------------------------------------------

HEART = '#a9854f'


def _splinters(m, rnd, at, r, n, high, tone=HEART):
    """Torn wood standing up out of a break."""
    heart = paint('Heart', tone)
    for k in range(n):
        a = 2 * math.pi * k / n + rnd.uniform(-0.2, 0.2)
        q = Vector((math.cos(a), math.sin(a), 0))
        p = Vector(at) + q * r * rnd.uniform(0.45, 0.8)
        side, h = q.cross(UP) * r * rnd.uniform(0.2, 0.34), high * rnd.uniform(0.35, 1)
        v = [p + side - UP * 0.12, p - side - UP * 0.12, p + q * r * 0.24 - UP * 0.12, p + q * 0.03 + UP * h]
        m.add(v, [(0, 1, 3), (1, 2, 3), (2, 0, 3)], heart, smooth=False, hint=lambda c, o=p + q * r * 0.08: Vector((c.x - o.x, c.y - o.y, 0.05)))


def _limb(m, base, d, long_, r, mat_, rnd, twigs=2):
    """A bare branch that ends broken or in thin twigs."""
    d = Vector(d).normalized()
    side = d.cross(UP) if abs(d.z) < 0.9 else Vector((1, 0, 0))
    mid = Vector(base) + d * long_ * 0.55 + side * rnd.uniform(-0.12, 0.12) * long_
    end = Vector(base) + d * long_ + side * rnd.uniform(-0.2, 0.2) * long_
    mid.z, end.z = max(mid.z, 0.05), max(end.z, 0.04)
    m.tube([(Vector(base), r), (mid, r * 0.62), (end, r * 0.16)], mat_, n=5, cap_end=True)
    for k in range(twigs):
        q = mid.lerp(end, 0.05 + 0.3 * k)
        e = q + (d * 0.55 + side * (0.75 if k % 2 else -0.75) + UP * rnd.uniform(0.05, 0.5)).normalized() * long_ * rnd.uniform(0.34, 0.5)
        e.z = max(e.z, 0.04)
        m.tube([(q, r * 0.36), (e, r * 0.1)], mat_, n=4)
        f = q.lerp(e, 0.5)
        g = f + (d * 0.8 - side * (0.5 if k % 2 else -0.5) + UP * 0.3).normalized() * long_ * 0.22
        m.add([f + UP * r * 0.16, f - UP * r * 0.16, g], [(0, 1, 2)], mat_, smooth=False, hint=tuple(side))
        m.add([f + UP * r * 0.16, f - UP * r * 0.16, g], [(0, 1, 2)], mat_, smooth=False, hint=tuple(-side))


def tree_snapped(m, rnd):
    """Snapped at a man's height: the stump stands torn, the trunk still hangs on it by a strip and lies with its crown on the ground."""
    b = bark('#6a5a48')
    x = -2.35
    m.tube([((x - 0.02, 0, -0.25), 0.62), ((x, 0, 0.12), 0.44), ((x + 0.02, 0.02, 0.9), 0.36), ((x + 0.05, 0.02, 1.62), 0.34)], b, n=10)
    for k in range(5):
        a = 1.25 * k + 0.4
        m.tube([((x + 0.3 * math.cos(a), 0.3 * math.sin(a), 0.22), 0.17), ((x + 0.72 * math.cos(a), 0.72 * math.sin(a), 0.02), 0.09), ((x + 1.0 * math.cos(a), 1.0 * math.sin(a), -0.12), 0.03)], b, n=5)
    m.lathe([(0.33, 1.6), (0, 1.52)], paint('Heart', HEART), n=10, M=T(x + 0.05, 0.02, 0), hint=(0, 0, 1))
    _splinters(m, rnd, (x + 0.05, 0.02, 1.62), 0.34, 9, 0.62)
    line = [(Vector((x + 0.28, 0.03, 1.86)), 0.3), (Vector((-0.5, 0.08, 1.3)), 0.27), (Vector((1.1, 0.2, 0.72)), 0.21), (Vector((2.4, 0.12, 0.33)), 0.14), (Vector((3.45, -0.1, 0.12)), 0.05)]
    m.tube(line, b, n=9, cap_start=True, cap_end=True)
    A = T(x + 0.28, 0.03, 1.86) @ Vector((1, 0, -0.32)).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ turn(180, 'X')
    before = len(m.bm.verts)
    _splinters(m, rnd, (0, 0, 0), 0.29, 7, 0.4)
    m.bm.verts.ensure_lookup_table()
    for v in list(m.bm.verts)[before:]:
        v.co = A @ v.co
    m.add([(x - 0.12, -0.3, 1.5), (x + 0.16, -0.36, 1.5), (x + 0.62, -0.27, 1.78), (x + 0.4, -0.24, 1.98)], [(0, 1, 2, 3)], b, smooth=False, hint=(0, -1, 0.2))
    for k, (t, d, long_, r) in enumerate(((1.3, (0.6, -1, 0.3), 1.6, 0.1), (1.5, (0.7, 0.9, 0.55), 1.7, 0.1), (2, (0.7, -0.95, 0.35), 1.7, 0.09), (2.1, (0.6, 0.35, 1), 1.7, 0.09), (2.4, (0.7, 1, 0.1), 1.5, 0.08), (2.7, (0.8, -0.8, 0.7), 1.4, 0.07), (3, (0.8, 0.8, 0.5), 1.2, 0.055), (3.2, (0.9, -0.9, 0.3), 1.1, 0.05))):
        o = line[int(t)][0].lerp(line[int(t) + 1][0], t % 1)
        _limb(m, o, d, long_, r, b, rnd, 3)
    for px, py, a in ((-1.4, -0.75, 20), (-1.15, 0.6, 130), (-1.9, -1.0, 75)):  # what flew off it
        m.box((-0.2, -0.045, 0), (0.22, 0.04, 0.05), paint('Heart', HEART), M=T(px, py, 0) @ turn(a), skip=('bottom',))


def tree_blown(m, rnd):
    """Blown over whole: the plate of its roots stands up with the earth still in it, and the trunk lies on its lowest limbs."""
    b, earth = bark('#6a5a48'), paint('Earth', EARTH, True)
    line = [(Vector((-4.2, 0, 0.95)), 0.5), (Vector((-2.4, 0.05, 0.9)), 0.4), (Vector((-0.2, 0.12, 0.84)), 0.34), (Vector((1.9, 0.02, 0.74)), 0.26), (Vector((3.7, -0.12, 0.55)), 0.17), (Vector((5.35, -0.05, 0.3)), 0.05)]
    m.tube(line, b, n=10, cap_end=True)
    n, rings = 13, []
    far = [rnd.uniform(0.6, 1.18) for _ in range(n)]
    for x, q in ((-4.0, 0.45), (-4.3, 1.0), (-4.62, 0.94), (-4.8, 0.5)):
        rings += [(x + rnd.uniform(-0.17, 0.17), 1.55 * q * f * math.cos(2 * math.pi * k / n), max(-0.12, 1.0 + 1.32 * q * f * math.sin(2 * math.pi * k / n))) for k, f in enumerate(far)]
    f = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(3) for k in range(n)] + [tuple(3 * n + k for k in range(n))]
    m.add(rings, f, earth, smooth=False, hint=lambda c: Vector((c.x + 4.4, c.y * 0.4, (c.z - 1.0) * 0.4)))
    for k in range(9):  # clods that hold between them
        a, q = 2 * math.pi * k / 9 + 0.3, rnd.uniform(0.45, 1.05)
        P.ball(m, (-4.72 + 0.1 * (k % 3), q * 1.1 * math.cos(a), max(0.2, 1.0 + q * math.sin(a))), rnd.uniform(0.2, 0.36), earth, n=6, rings=3, squash=(0.8, 1, 0.9))
    for k in range(14):  # roots, torn at their ends
        a = 2 * math.pi * k / 14 + rnd.uniform(-0.18, 0.18)
        d = Vector((0, math.cos(a), math.sin(a)))
        o, r = Vector((-4.6, 0, 1.0)), rnd.uniform(1.35, 2.1)
        bend = Vector((0, -d.z, d.y)) * rnd.choice((-1, 1)) * r
        pts = [o + d * 0.3, o + d * r * 0.55 + Vector((rnd.uniform(-0.3, 0), 0, 0)) + bend * 0.08, o + d * r * 0.8 + Vector((rnd.uniform(-0.55, 0.1), 0, 0)) + bend * 0.2, o + d * r * 0.95 + Vector((rnd.uniform(-0.8, 0.2), 0, 0)) + bend * 0.42]
        for p in pts:
            p.z = max(p.z, 0.0)
        m.tube([(p, q) for p, q in zip(pts, (0.19, 0.11, 0.06, 0.015))], b, n=5)
    for k in range(5):  # earth it threw up about the pit it left
        a = math.pi * 0.5 + math.pi * (k + 0.5) / 5
        lump(m, rnd, (-4.35 + 0.95 * math.cos(a), 1.4 * math.sin(a), 0), (0.42, 0.5, 0.2), earth, n=6, rings=2)
    for t, d, long_, r in ((2, (0.45, -1, -0.32), 2.2, 0.14), (2.2, (0.4, 0.9, 0.75), 2.4, 0.14), (2.6, (0.5, -0.4, 1), 2.1, 0.13), (3, (0.5, 1, -0.2), 2.2, 0.12), (3.2, (0.5, 0.3, 1), 2.1, 0.11), (3.4, (0.7, -1, 0.1), 2.1, 0.1),
                           (3.7, (0.7, 0.9, 0.45), 1.9, 0.09), (4, (0.8, -0.8, 0.5), 1.7, 0.08), (4.2, (0.7, 0.2, 1), 1.5, 0.07), (4.5, (0.9, 0.8, 0.2), 1.2, 0.05)):
        _limb(m, line[int(t)][0].lerp(line[int(t) + 1][0], t % 1), d, long_, r, b, rnd, 3)
    _limb(m, line[1][0], (0.3, 0.6, 1), 0.8, 0.12, b, rnd, 0)
    for x in (-3.2, -1.3, 0.6):
        P.ball(m, (x, 0.05, 1.2 - 0.05 * (x + 3.2)), 0.26, paint('Moss', MOSS), n=7, rings=3, squash=(1.9, 0.9, 0.3))


# -- a small altar with a cord (the Wilds, Venom) --------------------------------------------------------------------------------------------

def cord_altar(m, rnd):
    """A flat stone on two others with a plaited cord about it; whoever comes by ties in what they have."""
    stone, dark = paint('Slab', '#8b887d', True), paint('SlabLow', '#74716a', True)
    lump(m, rnd, (-0.33, 0.02, 0), (0.2, 0.36, 0.62), dark)
    lump(m, rnd, (0.33, -0.02, 0), (0.22, 0.34, 0.6), dark)
    n = 9
    edge = [(rnd.uniform(0.9, 1.06), 2 * math.pi * k / n) for k in range(n)]
    v = [(0.6 * q * f * math.cos(a), 0.45 * q * f * math.sin(a), z) for q, z in ((0.9, 0.55), (1, 0.62), (0.98, 0.76), (0.86, 0.8)) for f, a in edge]
    m.add(v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(3) for k in range(n)] + [tuple(range(n)), tuple(3 * n + k for k in range(n))], stone, smooth=False)
    ring = [(0.625 * f * math.cos(a), 0.47 * f * math.sin(a), 0.69) for f, a in edge]
    red = paint('Cord', '#9a3b2c')
    m.tube([(p, 0.019) for p in ring + ring[:1]], red, n=5)
    for k in (0, 2, 5, 6, 7, 8):
        x, y, z = ring[k]
        o = Vector((x, y, 0)).normalized() * 0.035
        if k % 2:
            m.tube([((x + o.x, y + o.y, z), 0.018), ((x + o.x * 1.4, y + o.y * 1.4, z - 0.2), 0.026), ((x + o.x * 1.4, y + o.y * 1.4, z - 0.3), 0.004)], red, n=5)
        else:  # a feather, a tooth
            p, s = Vector((x, y, z)) + o, Vector((-y, x, 0)).normalized() * 0.03
            sheet(m, [p, p + s - UP * 0.12, p - UP * 0.3, p - s - UP * 0.12], paint('Feather', '#d9cfb4' if k != 6 else '#4f5f63'), o)
    m.lathe([(0.05, 0.79), (0.12, 0.88), (0.105, 0.88), (0.05, 0.815), (0, 0.815)], paint('Clay', '#8a5a3c'), n=9, M=T(0.12, -0.05, 0))
    for x, y, r in ((-0.24, 0.08, 0.05), (-0.16, -0.12, 0.04), (-0.3, -0.07, 0.035)):
        P.ball(m, (x, y, 0.8 + r * 0.7), r, paint('Fruit', '#a65a33'), n=6, rings=4)
    P.ball(m, (0.42, 0.2, 0.79), 0.13, paint('Moss', MOSS), n=7, rings=3, squash=(1.2, 0.9, 0.3))


# -- the salt makers (the Coast, Mirage) ---------------------------------------------------------------------------------------------------------

SALT = '#e6e1d4'


def salt_pan(m, rnd):
    """Six shallow beds of trodden clay: brine in some, a white crust in others, salt raked up into cones in the last two."""
    clay, salt = paint('PanClay', '#a08a6c', True), paint('Salt', SALT)
    for x in (-3.0, -1.0, 1.0, 3.0):
        m.taper((x * 0.975, 0), -0.1, 0.2, (0.36, 3.95), (0.2, 3.8), clay, skip=('bottom',))
    for y in (-2.0, 0, 2.0):
        for k in range(3):
            m.taper((-1.95 + 1.95 * k, y * 0.95), -0.1, 0.19, (1.98, 0.34), (1.98, 0.18), clay, skip=('bottom',))
    for i in range(3):
        for j in range(2):
            x, y, k = -1.95 + 1.95 * i, -0.95 + 1.9 * j, (i + 2 * j) % 3
            q = [(x - 0.87, y - 0.84), (x + 0.87, y - 0.84), (x + 0.87, y + 0.84), (x - 0.87, y + 0.84)]
            look = (kit.painted('pondWater', '#3f6266', scale=2, depth=0.1), paint('Crust', '#d3ccba', True), paint('PanBed', '#b9ab90', True))[k]
            m.add([(a, b, 0.07) for a, b in q], [(0, 1, 2, 3)], look, smooth=False, hint=(0, 0, 1))
            if k == 0:  # a rim of salt as the brine shrinks
                for s, t in ((-1, -1), (1, 1), (1, -1)):
                    m.lathe([(0.24, 0.072), (0.12, 0.1), (0, 0.105)], salt, n=6, M=T(x + 0.7 * s, y + 0.68 * t, 0), smooth=False)
            elif k == 1:
                for _ in range(4):
                    m.lathe([(rnd.uniform(0.16, 0.28), 0.07), (0.1, 0.1), (0, 0.11)], salt, n=6, M=T(x + rnd.uniform(-0.55, 0.55), y + rnd.uniform(-0.5, 0.5), 0) @ turn(rnd.uniform(0, 60)), smooth=False)
            else:
                for dx, dy, r in ((-0.35, 0.3, 0.32), (0.38, -0.2, 0.36)):
                    m.lathe([(r, 0.06), (r * 0.55, 0.06 + r * 0.55), (0, 0.06 + r * 0.95)], salt, n=8, M=T(x + dx, y + dy, 0), smooth=False)
    w = P.timber(P.WOOD)  # the rake
    P.pole(m, (0.2, -1.9, 0.24), (2.1, -1.55, 0.27), 0.02, w['X'], n=5)
    m.box((-0.03, -0.3, -0.05), (0.03, 0.3, 0.05), w['Y'], M=T(2.12, -1.55, 0.27) @ turn(10))


def salt_shed(m, rnd):
    """An open shed of poles and reed over a clay stove as long as a boat, where brine is boiled down in a wide iron pan."""
    w, d, reed, clay, salt = P.timber(P.WOOD), P.timber(P.WOOD_DARK), paint('Reed', '#a08c5c', True), paint('PanClay', '#a08a6c', True), paint('Salt', SALT)
    low, top = 2.25, 3.75
    for x in (-2.6, 0, 2.6):
        for y in (-2.0, 2.0):
            P.pole(m, (x, y, -0.2), (x, y, low + 0.12), 0.085, w['Z'], n=6)
        m.strut((x, -2.35, low), (x, 0, top - 0.06), 0.1, 0.1, w['Y'])
        m.strut((x, 2.35, low), (x, 0, top - 0.06), 0.1, 0.1, w['Y'])
        m.box((x - 0.06, -2.05, low - 0.02), (x + 0.06, 2.05, low + 0.1), d['Y'])
    for y, z in ((-2.0, low + 0.14), (2.0, low + 0.14), (0, top - 0.05)):
        P.pole(m, (-2.95, y, z), (2.95, y, z), 0.065, w['X'], n=6)
    for s in (-1, 1):  # the thatch in three lengths, each lying on the one below
        for j, (a, b) in enumerate(((1.04, 0.62), (0.7, 0.3), (0.38, -0.03))):
            y0, y1 = s * 2.55 * a, s * 2.55 * b
            z0, z1 = low - 0.02 + (top - low) * (1 - a) + 0.1 + 0.035 * j, low - 0.02 + (top - low) * (1 - b) + 0.12 + 0.035 * j
            xs = [-3.0 + 6.0 * k / 8 for k in range(9)]
            e = [rnd.uniform(-0.07, 0.07) for _ in xs]
            up = [(x, y0 + s * q, z0 + 0.07) for x, q in zip(xs, e)] + [(x, y1, z1 + 0.07) for x in xs]
            dn = [(x, y0 + s * q, z0 - 0.05) for x, q in zip(xs, e)] + [(x, y1, z1 - 0.05) for x in xs]
            f = [(k, k + 1, k + 10, k + 9) for k in range(8)]
            m.add(up, f, reed, smooth=False, hint=(0, s * 0.4, 1))
            m.add(dn, f, reed, smooth=False, hint=(0, -s * 0.4, -1))
            m.add(up[:9] + dn[:9], f, reed, smooth=False, hint=(0, s, 0))
            for k in (0, 8):
                m.add([up[k], up[k + 9], dn[k + 9], dn[k]], [(0, 1, 2, 3)], reed, smooth=False, hint=(-1 if k == 0 else 1, 0, 0))
    m.tube([((-3.02, 0, top + 0.17), 0.14), ((3.02, 0, top + 0.17), 0.14)], reed, n=7, cap_start=True, cap_end=True)
    # The stove, its fire hole to the front, and the pan on it.
    m.taper((0.35, 0.35), 0, 0.74, (3.3, 1.75), (3.1, 1.6), clay, skip=('bottom',))
    for x in (-0.55, 0.35, 1.25):
        m.box((x - 0.2, -0.54, 0.04), (x + 0.2, -0.44, 0.42), paint('Soot', '#2b2622'), skip=('back',))
    m.taper((0.35, 0.35), 0.72, 0.94, (2.7, 1.25), (2.95, 1.45), iron(), skip=('bottom', 'top'))
    m.box((-0.98, -0.25, 0.88), (1.68, 0.95, 0.9), paint('Crust', '#d3ccba', True), skip=('bottom',))
    for x, y, r in ((-0.6, 0.5, 0.35), (0.9, 0.1, 0.4), (1.3, 0.7, 0.24)):
        m.lathe([(r, 0.9), (r * 0.5, 0.96), (0, 0.98)], salt, n=7, M=T(x, y, 0), smooth=False)
    for k in range(9):  # driftwood to burn
        P.pole(m, (-2.55 + 0.17 * (k % 5), -0.45 + 0.05 * (k % 3), 0.09 + 0.17 * (k // 5)), (-2.5 + 0.17 * (k % 5), 0.95 - 0.07 * (k % 2), 0.1 + 0.17 * (k // 5)), 0.08, w['Y'], n=5)
    for x, y in ((2.35, -1.25), (1.72, -1.45)):  # baskets the salt drains in
        P.basket(m, (x, y, 0), r=0.27, h=0.34)
        m.lathe([(0.24, 0.3), (0.12, 0.44), (0, 0.48)], salt, n=7, M=T(x, y, 0), smooth=False)


# -- barnacles (the Coast, the Isles) ----------------------------------------------------------------------------------------------------------------

def barnacles(m, rnd, half, tall, n):
    """A patch of shells grown one over the other, thickest in the middle, thin at its edge."""
    shell, pale, dark = paint('Shell', '#b9b3a2'), paint('ShellPale', '#d2ccbb'), paint('ShellIn', '#4c4a44')
    spots = []
    for _ in range(4000):
        a, q = rnd.uniform(0, 2 * math.pi), rnd.random() ** 0.72
        x, z = half * q * math.cos(a) * (1 + 0.12 * math.sin(3 * a)), tall * q * math.sin(a) * (1 + 0.15 * math.cos(2 * a))
        r = 0.064 * (1.25 - 0.55 * q) * rnd.uniform(0.7, 1.25)
        if len(spots) < n and all((x - p) ** 2 + (z - s) ** 2 > ((r + t) * 0.66) ** 2 for p, s, t in spots):
            spots.append((x, z, r))
    assert len(spots) == n, len(spots)
    for k, (x, z, r) in enumerate(spots):
        h = r * rnd.uniform(0.6, 0.95)
        M = T(x, 0, z) @ turn(rnd.uniform(-14, 14), 'Z') @ turn(90 + rnd.uniform(-14, 14), 'X') @ turn(rnd.uniform(0, 60))
        m.lathe([(r * 1.12, -0.02), (r * 0.52, h)], pale if k % 3 == 0 else shell, n=6, M=M, smooth=False)
        m.lathe([(r * 0.52, h), (0, h * 0.4)], dark, n=6, M=M, smooth=False, hint=tuple(M.to_3x3() @ UP))


# -- what fire left (Soul Valley, the Fens, the Battlefield) ----------------------------------------------------------------------------------------------

def paper_scraps(m, rnd):
    """Prayer papers half burnt, blown into a heap and trodden."""
    tones = (paint('Paper', '#d9cda9'), paint('PaperOld', '#b7a57c'), paint('PaperGrey', '#9a9486'))
    burnt, red = paint('Char', CHAR), paint('Seal', '#a03c2b')
    for k in range(17):
        a, q = rnd.uniform(0, 6.28), rnd.uniform(0, 1) ** 0.7
        w, d = rnd.uniform(0.06, 0.09), rnd.uniform(0.13, 0.2)
        M = T(0.66 * q * math.cos(a), 0.46 * q * math.sin(a), 0.012 + 0.05 * (1 - q) * rnd.random()) @ turn(rnd.uniform(0, 360)) @ turn(rnd.uniform(-14, 14), 'X') @ turn(rnd.uniform(-10, 10), 'Y')
        lift, tone = rnd.uniform(0.0, 0.05), tones[k % 3]
        up = tuple(M.to_3x3() @ UP)
        pts = [M @ Vector(p) for p in ((-w, -d, 0), (w, -d, 0), (w, d * rnd.uniform(-0.1, 0.4), 0.004), (-w, d * rnd.uniform(0.0, 0.5), 0.004), (w * 0.7, d * rnd.uniform(0.6, 0.95), lift), (w * 0.15, d * 0.5, lift * 0.6), (-w * 0.35, d * rnd.uniform(0.7, 1.05), lift), (-w * 0.8, d * 0.55, lift * 0.5))]
        for p in pts:
            p.z = max(p.z, 0.006)
        m.add(pts, [(0, 1, 2, 3)], tone, smooth=False, hint=up)
        m.add(pts, [(3, 2, 5), (2, 4, 5), (3, 5, 7), (5, 6, 7)], burnt, smooth=False, hint=up)
        if k % 4 == 0:
            s = w * 0.4
            m.add([M @ Vector((x, y - d * 0.35, 0.004)) for x, y in ((-s, -s), (s, -s), (s, s), (-s, s))], [(0, 1, 2, 3)], red, smooth=False, hint=up)


def paper_on_stick(m, rnd):
    """A bamboo stick in the ground, a white paper streamer tied in its cleft."""
    P.pole(m, (0, 0, -0.15), (0.05, 0.02, 1.18), 0.014, paint('Bamboo', '#9a8a55'), n=5)
    paper = paint('PaperPale', '#e2dac4')
    for j, (a, long_) in enumerate(((-20, 0.62), (75, 0.46), (170, 0.54))):
        d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
        s = Vector((-d.y, d.x, 0)) * 0.045
        o = Vector((0.05, 0.02, 1.13))
        pts = [(o, 0.6), (o + d * 0.09 - UP * long_ * 0.3, 1), (o + d * 0.06 - UP * long_ * 0.62 + s * 0.6, 1), (o + d * 0.13 - UP * long_, 0.85)]
        for (p, u), (q, w) in zip(pts, pts[1:]):
            sheet(m, [p - s * u, p + s * u, q + s * w, q - s * w], paper, d + UP * 0.3)
    m.lathe([(0.026, 1.09), (0.03, 1.12), (0.024, 1.15)], paint('Cord', '#9a3b2c'), n=6, M=T(0.047, 0.019, 0))


def cloth_torn_red(m, rnd):
    """A broken staff leaning in the ground, and what is left of a red banner blown across it."""
    P.pole(m, (-0.7, 0.05, -0.2), (-0.42, 0.0, 1.38), 0.03, P.timber(P.WOOD_DARK)['Z'], n=6)
    red, deep = paint('ClothRed', '#9a3527'), paint('ClothDeep', '#74271f')
    a, b = Vector((-0.44, 0, 1.3)), Vector((-0.6, 0.03, 0.4))
    long_ = lambda v: 1.22 - 0.25 * v + 0.2 * math.sin(7.0 * v + 0.6)
    at = lambda u, v: a.lerp(b, v) + Vector((long_(v) * u, 0.11 * math.sin(5.2 * u + 1.7 * v) * u ** 0.5, -0.34 * u * u - 0.05 * math.sin(4 * u)))
    drape(m, 7, 5, lambda u, v: (lambda p: (p.x, p.y, max(p.z, 0.02)))(at(u, v)), red, (0, -1, 0.1))
    _splinters(m, rnd, (-0.425, 0.0, 1.38), 0.034, 5, 0.17)
    for v, w, d in ((0.2, 0.05, 0.25), (0.4, 0.07, 0.2), (0.8, 0.05, 0.28)):  # threads and strips at its torn end
        p, q = at(1.0, v), at(0.86, v)
        sheet(m, [q + UP * w, q - UP * w, p - UP * w * 0.8, p + Vector((d, 0.03, -0.18))], deep, (0, -1, 0.1))
    for v in (0.0, 0.5, 1.0):
        p = a.lerp(b, v)
        m.lathe([(0.038, -0.03), (0.043, 0), (0.038, 0.03)], paint('Rope', '#b39a6c'), n=6, M=T(*p))


def lantern_fallen(m, rnd):
    """A red lantern that came down: its paper split, two ribs bare, its cap rolled off."""
    A = T(-0.05, 0, 0.215) @ turn(12) @ turn(83, 'Y')
    n, prof = 12, [(0.1, -0.2), (0.19, -0.12), (0.225, 0), (0.19, 0.12), (0.1, 0.2)]
    red, inn = paint('LanternRed', '#a8392a'), paint('LanternIn', '#6d2a20')
    low = lambda p: Vector((p.x, p.y, p.z * 0.7 - (0.06 if p.z > 0.3 and abs(p.y) < 0.12 else 0)))
    pt = lambda j, k: low(A @ Vector((prof[j][0] * math.cos(2 * math.pi * k / n) * (0.8 if 3 < k < 7 else 1), prof[j][0] * math.sin(2 * math.pi * k / n), prof[j][1])))
    v = [pt(j, k) for j in range(5) for k in range(n)]
    f = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(4) for k in range(n) if not (k in (8, 9, 10) and j in (1, 2))]
    o = low(A @ Vector((0, 0, 0)))
    m.add(v, f, red, smooth=False, hint=lambda c: c - o)
    m.add([o + (p - o) * 0.97 for p in v], f, inn, smooth=False, hint=lambda c: o - c)
    for k in (9, 10):
        m.tube([(pt(j, k), 0.006) for j in range(5)], paint('Bamboo', '#9a8a55'), n=3)
    wood = P.timber(P.WOOD_DARK)['X']
    m.lathe([(0, -0.24), (0.11, -0.24), (0.11, -0.19), (0, -0.19)], wood, n=9, M=T(0, 0, -0.07) @ A, smooth=False)
    m.lathe([(0, 0), (0.11, 0), (0.11, 0.045), (0, 0.045)], wood, n=9, M=T(0.33, -0.17, 0.0), smooth=False)
    rope(m, [(-0.29, 0.0, 0.14), (-0.38, 0.1, 0.05), (-0.25, 0.24, 0.015), (-0.05, 0.27, 0.012)], 0.008, 4, '#9a3b2c')
    sheet(m, [(0.1, -0.24, 0.012), (0.26, -0.3, 0.01), (0.3, -0.38, 0.03), (0.12, -0.36, 0.012)], red, (0, 0, 1))


def ash_ring(m, rnd):
    """A cold fire: stones in a ring, grey ash, three charred ends."""
    for k in range(11):
        a = 2 * math.pi * k / 11 + rnd.uniform(-0.08, 0.08)
        if k == 7:
            continue
        s = rnd.uniform(0.13, 0.19)
        lump(m, rnd, (0.76 * math.cos(a), 0.74 * math.sin(a), 0), (s, s * 0.85, s * 0.8), paint('Hearth', '#7d796f'), n=6, rings=2)
    n = 12
    v = [(q * math.cos(2 * math.pi * k / n), q * math.sin(2 * math.pi * k / n), z) for q, z in ((0.7, 0.01), (0.4, 0.06)) for k in range(n)] + [(0.05, 0, 0.09)]
    m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], paint('Ash', ASH), hint=(0, 0, 1))
    m.add(v, [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], paint('AshPale', '#99948a'), hint=(0, 0, 1))
    for a, r in ((0.5, 0.05), (2.4, 0.045), (4.3, 0.055)):
        d = Vector((math.cos(a), math.sin(a), 0))
        m.tube([(d * 0.1 + UP * 0.12, r * 0.6), (d * 0.62 + UP * 0.07, r)], paint('Char', CHAR), n=5, cap_start=True, cap_end=True, smooth=False)


def tent_burnt(m, rnd):
    """A round tent that burnt: its middle pole, a few ribs still leaning on it, rags of the felt, ash where it stood."""
    char, felt = paint('Char', CHAR), (paint('FeltRed', '#7f3b2e'), paint('FeltPale', '#a3967b'))
    n = 18
    own = [rnd.uniform(0.85, 1.04) for _ in range(n)]
    v = [(2.35 * q * f * math.cos(2 * math.pi * k / n), 2.35 * q * f * math.sin(2 * math.pi * k / n), z) for q, z in ((1, 0.0), (0.7, 0.05)) for k, f in enumerate(own)] + [(0, 0, 0.08)]
    m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], paint('Ash', ASH), hint=(0, 0, 1))
    P.pole(m, (0, 0, -0.1), (0.12, 0.05, 2.12), 0.07, char, n=6)
    top, feet = Vector((0.1, 0.04, 1.95)), []
    for k in range(9):
        a = 2 * math.pi * k / 9 + 0.2
        d = Vector((math.cos(a), math.sin(a), 0))
        feet.append(d * 2.25)
        if k in (0, 1, 2, 5, 6):  # these still stand
            m.tube([(d * 2.25 - UP * 0.05, 0.04), (d * 2.05 + UP * 0.95, 0.035), (top, 0.028)], char, n=4)
        elif k == 3:
            m.tube([(d * 2.25 - UP * 0.05, 0.04), (d * 2.05 + UP * 0.95, 0.035), (d * 1.75 + UP * 1.2, 0.012)], char, n=4)
        else:
            m.tube([(d * 2.2 + UP * 0.05, 0.04), (d * 0.9 + Vector((-d.y, d.x, 0)) * 0.5 + UP * 0.1, 0.03)], char, n=4, cap_start=True, cap_end=True)
    for j, (a, b) in enumerate(((0, 1), (1, 2), (5, 6))):  # the wall between two ribs, burnt off ragged above
        p, q = feet[a], feet[b]
        edge = [rnd.uniform(0.35, 1.0) for _ in range(6)]
        out = (p + q) / 2
        drape(m, 5, 2, lambda u, w, p=p, q=q, e=edge: tuple(p.lerp(q, u) * (1 - 0.09 * w * e[round(u * 5)]) + UP * (w * e[round(u * 5)] * 0.98)), felt[j % 2], (out.x, out.y, 0.2))
        sheet(m, [p.lerp(q, 0.1) * 0.93 + UP * edge[0] * 0.8, p.lerp(q, 0.35) * 0.93 + UP * edge[2] * 0.9, p.lerp(q, 0.25) * 0.88 + UP * (edge[1] + 0.22)], char, (out.x, out.y, 0.2))
    for x, y, a in ((0.9, -0.8, 30), (-1.1, 0.5, 110)):  # a corner of felt on the ground
        drape(m, 3, 2, lambda u, w, M=T(x, y, 0.07) @ turn(a): tuple(M @ Vector((u * 0.9, w * 0.55, 0.05 * math.sin(5 * u + 3 * w) + 0.05))), felt[1], (0, 0, 1))


def stakes_row(m, rnd):
    """Sharpened stakes lashed over a log, their points toward whoever comes from -Y."""
    w, raw = P.timber(P.WOOD), paint('Raw', '#b8976a')
    P.pole(m, (-2.45, 0.1, 0.42), (2.45, 0.14, 0.46), 0.1, P.timber(P.WOOD_DARK)['X'], n=7)
    for k in range(10):
        x, r = -2.2 + 4.4 * k / 9 + rnd.uniform(-0.05, 0.05), rnd.uniform(0.05, 0.065)
        a, long_ = rnd.uniform(-0.05, 0.05), rnd.uniform(0.92, 1.05)
        foot, d = Vector((x, 0.62, -0.12)), Vector((a, -0.86, 0.86)).normalized()
        tip = foot + d * 1.6 * long_
        if k == 6:  # one is broken
            tip = foot + d * 1.05
            m.tube([(foot, r), (tip, r)], w['Z'], n=6, cap_end=True)
            continue
        m.tube([(foot, r), (tip - d * 0.28, r)], w['Z'], n=6)
        m.tube([(tip - d * 0.28, r), (tip, 0.006)], raw, n=6, smooth=False)
        if k % 2 == 0:
            m.lathe([(0.115, -0.05), (0.125, 0), (0.115, 0.05)], paint('Rope', '#b39a6c'), n=7, M=T(x, 0.12, 0.44) @ turn(90, 'Y'))
    for s in (-1, 1):  # the forked feet that carry the log
        for q in (-1, 1):
            m.strut((s * 2.2, 0.12 + q * 0.4, -0.1), (s * 2.2, 0.12 - q * 0.08, 0.66), 0.08, 0.08, w['Z'])


def tent_sick(m, rnd):
    """A long tent the sick lay in, left to the weather: its right end has come down over a snapped pole, its back is torn and patched, damp has
    climbed its walls. Pallets in a row, two of them turned over, pails, a pot on a stand. The boxes one bumps into are those of the whole tent."""
    w, d = P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    canvas, edge, straw, cloth = paint('Canvas', '#c0b08c', True), paint('CanvasEdge', '#9c8b68'), kit.painted('straw', C.STRAW, scale=9, depth=0.2, grain='Z'), paint('Blanket', '#8a8271')
    damp, pale, raw, cord = paint('PanClay', '#a08a6c'), paint('Rag', '#b0a894'), paint('Raw', '#b8976a'), paint('Rope', '#b39a6c')
    X, Y, low, top, B = 3.25, 2.1, 1.75, 2.85, 1.35  # B: where the ridge broke
    fall = lambda x: max(0.0, (x - B) / (X - B))
    ridge = lambda x: top - 1.8 * fall(x) - 0.06 * math.sin(math.pi * min(1, max(0, (x + X) / (X + B)))) ** 2
    eave = lambda x, s: low - (0.7 if s > 0 else 1.1) * fall(x) ** 1.25

    def roof(s, x, v, up=0.0):
        """On the slope to the side `s`, `v` from its eave to the ridge."""
        sag = (0.13 + 0.16 * min(1, 2 * fall(x))) * math.sin(math.pi * v) * (0.55 + 0.45 * abs(math.cos(math.pi * (x + X) / 3.25)))
        lap = 0.05 * math.sin(4.3 * x + s) * (1 - v)
        return Vector((x, s * (Y + 0.12 + lap) * (1 - v), eave(x, s) - 0.04 + (ridge(x) - eave(x, s) + 0.06) * v - sag + up))

    for x in (-X, 0):
        P.pole(m, (x, 0, -0.2), (x, 0, top - 0.02), 0.06, w['Z'], n=6)
        for y in (-Y, Y):
            P.pole(m, (x, y, -0.2), (x, y, low), 0.05, w['Z'], n=6)
    P.pole(m, (X, Y, -0.2), (X + 0.12, Y - 0.05, eave(X, 1) - 0.02), 0.05, w['Z'], n=6)
    P.pole(m, (X, -Y, -0.2), (X + 0.3, -Y - 0.12, 0.6), 0.05, w['Z'], n=6)
    P.pole(m, (X, 0, -0.2), (X + 0.02, 0, 0.62), 0.06, w['Z'], n=6)  # the pole that snapped: its foot, its splinters, its head on the ground
    for k in range(3):
        m.tube([((X + 0.03 * math.cos(2.1 * k), 0.03 * math.sin(2.1 * k), 0.58), 0.022), ((X + 0.05 * math.cos(2.1 * k), 0.05 * math.sin(2.1 * k), 0.8 - 0.05 * k), 0.003)], raw, n=3)
    P.pole(m, (2.78, -1.5, 0.05), (1.62, -1.86, 0.07), 0.055, w['X'], n=6)
    P.pole(m, (-X - 0.1, 0, top - 0.05), (B + 0.08, 0, top - 0.08), 0.05, w['X'], n=6)
    P.pole(m, (B - 0.1, 0.04, top - 0.16), (X + 0.08, 0.02, ridge(X) - 0.05), 0.05, w['X'], n=6)
    xs = [-X - 0.1, -2.6, -1.95, -1.3, -0.65, 0, 0.65, B, 1.85, 2.35, 2.85, X + 0.1]
    for s in (-1, 1):
        drape(m, 11, 4, lambda u, v, s=s: roof(s, xs[round(u * 11)], v), canvas, (0, s * 0.5, 1))

    def cloth_at(s, x, v, up):
        """As roof(), but on the flat squares the cloth is really made of, so that a stain lies on it and does not float."""
        i = max(k for k in range(11) if xs[k] <= max(x, xs[0]))
        j = min(3, int(v * 4))
        f, g = (x - xs[i]) / (xs[i + 1] - xs[i]), v * 4 - j
        return roof(s, xs[i], j / 4).lerp(roof(s, xs[i + 1], j / 4), f).lerp(roof(s, xs[i], (j + 1) / 4).lerp(roof(s, xs[i + 1], (j + 1) / 4), f), g) + UP * up

    def blot(s, x, v, rx, rv, mat_, n=16, up=0.018):
        """A stain on the roof, seen from above: ragged, in rings close enough to follow the cloth."""
        odd = [rnd.uniform(0.62, 1.12) for _ in range(n)]
        odd = [(odd[k - 1] + 2 * odd[k]) / 3 for k in range(n)]
        ring = [cloth_at(s, min(X, x + rx * q * math.cos(2 * math.pi * k / n) * odd[k]), min(0.99, max(0.01, v + rv * q * math.sin(2 * math.pi * k / n) * odd[k])), up) for q in (0.35, 0.7, 1) for k in range(n)]
        f = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(2) for k in range(n)]
        m.add([cloth_at(s, x, v, up)] + ring, f, mat_, smooth=False, hint=(0, s * 0.5, 1))

    def patch(s, x, v, a, b, mat_):
        """A square of other cloth, with its stitches."""
        c = [cloth_at(s, x + p * a, v + q * b, 0.03) for p, q in ((-1, -1), (1, -0.9), (0.92, 1), (-1.05, 0.95))]
        m.add(c, [(0, 1, 2, 3)], mat_, smooth=False, hint=(0, s * 0.5, 1))
        for k in range(4):
            p, q = c[k], c[(k + 1) % 4]
            for f in (0.2, 0.5, 0.8):
                o = p.lerp(q, f)
                m.box((-0.035, -0.008, -0.006), (0.035, 0.008, 0.012), d['X'], M=T(*o) @ turn(90 if k % 2 == 0 else 0))
    for s, x, v, rx, rv in ((-1, -2.2, 0.16, 0.75, 0.15), (-1, 0.75, 0.3, 0.5, 0.24), (-1, 2.2, 0.45, 0.42, 0.3), (1, -0.7, 0.3, 0.7, 0.22), (1, 1.9, 0.4, 0.5, 0.28)):
        blot(s, x, v, rx, rv, damp)
        blot(s, x + 0.08, v - 0.02, rx * 0.5, rv * 0.5, edge, 12, 0.026)
    patch(-1, -0.75, 0.42, 0.34, 0.16, cloth)
    patch(-1, 1.62, 0.2, 0.26, 0.12, pale)
    patch(1, -2.3, 0.5, 0.36, 0.16, pale)
    patch(1, 0.7, 0.55, 0.3, 0.13, cloth)

    # the back: torn open between the second pallet and the third, sewn up elsewhere
    bx = [-X, -2.6, -1.95, -1.3, -0.62, -0.42, -0.1, 0.08, 0.7, B, 1.95, 2.6, X]
    out = lambda x, v: Y + 0.12 + 0.06 * math.sin(3.1 * x) * (1 - v) + 0.12 * fall(x) * math.sin(math.pi * v)
    for s in (1, -1):
        v = [Vector((x, out(x, j / 3) + 0.006 * s, (eave(x, 1) - 0.03) * j / 3 + 0.02)) for j in range(4) for x in bx]
        f = [(j * 13 + i, j * 13 + i + 1, (j + 1) * 13 + i + 1, (j + 1) * 13 + i) for j in range(3) for i in range(12) if not (i in (4, 5, 6) and j > 0)]
        m.add(v, f, canvas, smooth=True, hint=(0, s, 0))
    for pts in ([(-0.62, 0.6), (-0.62, 1.7), (-0.5, 1.7), (-0.56, 1.05)], [(0.08, 0.6), (0.08, 1.7), (-0.16, 1.7), (0.0, 1.2), (-0.06, 0.9)], [(-0.62, 0.59), (-0.36, 0.82), (-0.3, 0.6)], [(-0.3, 0.59), (-0.12, 0.74), (0.08, 0.59)]):
        sheet(m, [(x, Y + 0.12, z) for x, z in pts], canvas, (0, 1, 0))
    drape(m, 2, 4, lambda u, v: (-0.5 + 0.42 * u + 0.06 * v, Y + 0.17 + 0.2 * v + 0.05 * math.sin(4 * v + 2 * u), 0.62 - 0.55 * v), canvas, (0, 1, 0.3))  # what tore, hanging out over the edge
    for x, z, a, b, mat_ in ((-2.35, 1.05, 0.32, 0.27, cloth), (0.78, 0.8, 0.27, 0.36, pale), (1.0, 1.12, 0.2, 0.2, cloth)):
        for s in (1, -1):
            c = [Vector((x + p * a, out(x, 0.5) + 0.07 * s, z + q * b)) for p, q in ((-1, -0.9), (1, -1), (0.94, 1), (-1.05, 0.9))]
            m.add(c, [(0, 1, 2, 3)], mat_, smooth=False, hint=(0, s, 0))
        for k in range(4):
            for f in (0.2, 0.5, 0.8):
                o = c[k].lerp(c[(k + 1) % 4], f)
                m.box((-0.03, 0.13, -0.008), (0.03, 0.155, 0.008), d['X'], M=T(*o) @ turn(90 if k % 2 == 0 else 0, 'Y'))

    def rising(p, q, look, high):
        """Damp that has climbed a wall from the ground."""
        n, p, q, k = Vector(look), Vector(p), Vector(q), 7
        for s in (1, -1):
            foot = [p.lerp(q, i / k) + n * 0.035 * s for i in range(k + 1)]
            m.add(foot + [c + UP * high * h for c, h in zip(foot, tall)], [(i, i + 1, k + 2 + i, k + 1 + i) for i in range(k)], damp, smooth=False, hint=tuple(n * s))
    pts = [(-X, -Y + 0.05, 0.02), (-X, Y, 0.02), (-X, Y, low), (-X, 0, top - 0.06), (-X, -Y + 0.05, low)]  # the end that stands
    for q in (1, -1):
        m.add([(x - 0.005 * q, y, z) for x, y, z in pts], [(0, 1, 2, 3, 4)], canvas, smooth=False, hint=(-q, 0, 0))
    tall = [rnd.uniform(0.5, 1.15) for _ in range(8)]
    rising((-X, -Y + 0.05, 0.02), (-X, Y, 0.02), (-1, 0, 0), 0.62)
    tall = [rnd.uniform(0.5, 1.15) for _ in range(8)]
    rising((-X, Y + 0.17, 0.02), (-0.9, Y + 0.17, 0.02), (0, 1, 0), 0.42)

    def end(u, v):  # the end that came down: the cloth lies in folds from the roof's edge to the ground
        y = Y - 2 * Y * u
        k = 1 - abs(y) / Y
        z = eave(X, 1 if y > 0 else -1) * (1 - k) + ridge(X) * k - 0.05
        return (X + 0.1 + 0.09 * v * (1 + 0.6 * math.sin(7 * u + 1)) + 0.05 * math.sin(17 * u) * v, y * (1 + 0.06 * v), z * (1 - v) + 0.02 + 0.05 * v * abs(math.sin(9 * u)))
    drape(m, 10, 3, end, canvas, (1, 0, 0.2))
    drape(m, 5, 2, lambda u, v: (X - 0.5 + 0.95 * u, -Y - 0.08 - 0.5 * v - 0.08 * math.sin(6 * u), 0.52 * (1 - v) * (1 - 0.3 * u) + 0.03 + 0.05 * math.sin(8 * u) ** 2 * v), canvas, (0, -1, 0.5))  # its corner, slid down in front
    m.tube([((-X, -Y - 0.02, low - 0.08), 0.08), ((0, -Y - 0.02, low - 0.12), 0.09), ((B, -Y - 0.03, low - 0.16), 0.08), ((2.35, -Y - 0.06, eave(2.35, -1) - 0.13), 0.1), ((X, -Y - 0.1, eave(X, -1) - 0.08), 0.09)], edge, n=7, cap_start=True, cap_end=True)  # the front, rolled up
    for x in (-2.4, -0.8, 0.8):
        m.box((x - 0.03, -Y - 0.13, low - 0.24), (x + 0.03, -Y + 0.09, low + 0.02), cord)
    for y in (Y, -Y):
        s = 1 if y > 0 else -1
        rope(m, [(-X, y + s * 0.05, low), (-X, y + s * 0.38, 0.0)], 0.012, 4)
    rope(m, [(X + 0.12, Y + 0.0, eave(X, 1)), (X + 0.1, Y + 0.4, 0.02)], 0.012, 4)
    rope(m, [(X + 0.28, -Y - 0.15, 0.56), (X + 0.3, -Y - 0.3, 0.03), (X + 0.05, -Y - 0.44, 0.012), (X - 0.3, -Y - 0.36, 0.012)], 0.012, 4)  # this one came loose
    for k, x in enumerate((-2.5, -1.15, 0.6, 1.95)):  # four pallets
        if k < 2:
            m.box((x - 0.42, 0.05, 0), (x + 0.42, 1.85, 0.16), straw, skip=('bottom',))
            m.box((x - 0.44, 0.0, 0.16), (x + 0.44, 1.15 - 0.2 * (k % 2), 0.205), cloth, skip=('bottom',), M=turn(0))
            m.tube([((x - 0.24, 1.66, 0.22), 0.07), ((x + 0.24, 1.66, 0.22), 0.07)], canvas, n=6, cap_start=True, cap_end=True)
            continue
        A = T(x, 0.95, 0) @ turn((5, -7)[k - 2])  # turned over: its slats up, its straw run out from under it
        for y in (-0.8, -0.4, 0, 0.4, 0.8):
            m.box((-0.4, y - 0.07, 0.13), (0.4, y + 0.07, 0.16), w['X'], M=A)
        for q in (-0.33, 0.33):
            m.box((q - 0.035, -0.88, 0.16), (q + 0.035, 0.88, 0.205), d['Y'], M=A)
        m.box((-0.38, -0.86, 0), (0.38, 0.86, 0.125), straw, skip=('bottom',), M=A)
        drape(m, 3, 3, lambda u, v, x=x, k=k: (x - 0.42 + 0.62 * u + 0.1 * v, -0.12 - 0.42 * v + 0.05 * math.sin(6 * u + k), 0.04 + 0.09 * math.sin(math.pi * u) * math.sin(math.pi * (0.2 + 0.7 * v)) + 0.02 * math.sin(9 * u + 5 * v)), cloth, (0, 0, 1))
        m.tube([((x + 0.3, -0.42, 0.075), 0.07), ((x + 0.62, -0.2, 0.075), 0.07)], canvas, n=6, cap_start=True, cap_end=True)
    m.lathe([(0, 0), (0.13, 0), (0.17, 0.28), (0.15, 0.28), (0.13, 0.2), (0, 0.2)], w['Z'], n=9, M=T(-1.8, -0.3, 0), smooth=False)  # pails: one stands, one rolled over
    m.lathe([(0, 0), (0.13, 0), (0.17, 0.28), (0.15, 0.28), (0.13, 0.04), (0, 0.04)], w['Z'], n=9, M=T(1.22, -0.62, 0.15) @ turn(35) @ turn(97, 'Y'), smooth=False)
    sheet(m, [(1.5, -0.62, 0.012), (1.78, -0.5, 0.02), (1.7, -0.3, 0.012), (1.45, -0.42, 0.03)], pale, (0, 0, 1))
    m.box((-0.45, -1.35, 0.5), (0.45, -0.85, 0.56), d['X'])  # the table with its bowls
    for x in (-0.38, 0.38):
        m.box((x - 0.04, -1.3, 0), (x + 0.04, -0.9, 0.5), d['Z'], skip=('bottom',))
    for x, r in ((-0.25, 0.09), (0.02, 0.07), (0.25, 0.1)):
        m.lathe([(r * 0.5, 0.56), (r, 0.56 + r * 0.7), (r * 0.85, 0.56 + r * 0.7), (0, 0.575)], paint('Clay', '#8a5a3c'), n=8, M=T(x, -1.1, 0))


# -- the list build.py reads -----------------------------------------------------------------------------------------------------------------

_OPEN = ()  # nobody bumps into it
# name, its recipe, w, d, what stops one
_SMALL = [
    ('fallMouth', fall_mouth, 7.4, 9.3, [((-3.3, -0.3, 0), (-0.85, 3.7, 3.4)), ((0.85, -0.3, 0), (3.3, 3.7, 3.4)), ((-0.85, 3.1, 0), (0.85, 3.7, 3.2)), ((-0.85, -0.2, 2.3), (0.85, 3.5, 3.2))]),
    ('willowHollow', willow_hollow, 4.6, 6.2, [((-1.7, -0.5, 0), (-1.0, 1.6, 1.0)), ((1.0, -0.45, 0), (1.7, 1.6, 1.0)), ((-1.0, 1.4, 0), (1.0, 2.9, 2.5)), ((-0.9, 0.0, 1.35), (0.9, 1.4, 1.9))]),
    ('millTrap', mill_trap, 1.3, 2.2, [((-0.52, 0.5, 0), (0.52, 1.0, 1.0))]),
    ('treeSnapped', tree_snapped, 7.8, 4.4, [((-2.75, -0.4, 0), (-1.95, 0.4, 1.9)), ((-1.95, -0.3, 0.9), (-0.3, 0.35, 1.9)), ((-0.3, -0.15, 0.4), (1.2, 0.45, 1.2)), ((1.2, -0.1, 0), (2.6, 0.4, 0.75))]),
    ('treeBlownDown', tree_blown, 11.6, 6.4, [((-4.85, -1.45, 0), (-4.0, 1.45, 2.3)), ((-4.0, -0.42, 0), (-0.2, 0.5, 1.3)), ((-0.2, -0.3, 0), (3.6, 0.42, 1.05))]),
    ('cordAltar', cord_altar, 1.4, 1.2, [((-0.58, -0.44, 0), (0.58, 0.44, 0.8))]),
    ('saltPan', salt_pan, 6.6, 4.3, _OPEN),
    ('saltShed', salt_shed, 6.4, 5.8, [((x - 0.1, y - 0.1, 0), (x + 0.1, y + 0.1, 2.3)) for x in (-2.6, 0, 2.6) for y in (-2.0, 2.0)] + [((-1.3, -0.52, 0), (2.0, 1.22, 0.94)), ((-2.6, -0.5, 0), (-1.75, 0.95, 0.35)), ((1.45, -1.72, 0), (2.62, -0.98, 0.4))]),
    ('barnaclesA', lambda m, rnd: barnacles(m, rnd, 0.52, 0.34, 42), 1.4, 0.3, _OPEN), ('barnaclesB', lambda m, rnd: barnacles(m, rnd, 0.26, 0.21, 19), 0.7, 0.3, _OPEN),
    ('paperScraps', paper_scraps, 1.7, 1.4, _OPEN), ('paperOnStick', paper_on_stick, 0.5, 0.5, _OPEN),
    ('clothTornRed', cloth_torn_red, 2.6, 0.6, _OPEN), ('lanternFallen', lantern_fallen, 1.0, 0.9, _OPEN),
    ('ashRing', ash_ring, 2.0, 2.0, _OPEN),
    ('tentBurnt', tent_burnt, 5.0, 5.0, [((-0.12, -0.12, 0), (0.2, 0.18, 2.0))]),
    ('stakesRow', stakes_row, 5.2, 2.0, [((-2.45, -0.5, 0), (2.45, 0.6, 1.0))]),
    ('tentSick', tent_sick, 7.0, 5.4, [((s * 3.25 - 0.06, -2.05, 0), (s * 3.25 + 0.06, 2.1, 1.75)) for s in (-1, 1)] + [((-3.25, 2.04, 0), (3.25, 2.16, 1.75)), ((-0.06, -0.06, 0), (0.06, 0.06, 2.8)), ((-0.06, -2.16, 0), (0.06, -2.04, 1.75)), ((-0.45, -1.35, 0), (0.45, -0.85, 0.56))]
     + [((x - 0.42, 0.05, 0), (x + 0.42, 1.85, 0.2)) for x in (-2.5, -1.15, 0.6, 1.95)]),
]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['hollows'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = []
PROPS = [(name, w, d, {'prop': 'hollows'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
CAVERNS = [('cavernFall', 10.0, 10.0, {'cavern': 'fall', 'rough': 0.34}), ('cavernMillCellar', 10.0, 10.0, {'cavern': 'millCellar'})]
