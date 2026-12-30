"""The fifth set of the finish checklist (prep/KIT-D2.md): the hanging temple, what a fallen sect left on Kunlun, the Coast's work with bone,
sail and wreck, and small things five other lands still want. A set of its own (--set steeps), so no sheet and no model that stands changes.

Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  cliffTemple     zero is its lower deck, where the path comes in from -X. The rock is behind it, at +Y; its legs go 7 m down into it.
  cliffWalk       zero is the deck; the walk runs along X with the rock at +Y. Lengths join end to end.
  cliffWalkOpen   the same walk where the land behind it is level ground and no wall: without the pins and the chain on that side.
  gateStairBroken zero is the lower ground; the upper ground lies at +Y, 2.4 m up, level with its top.
  ribSands        stands exactly where leviathanRibs stands, same place, same turn: sand and weather for the feet of those ribs.
  salvageRaft     zero is the water's face.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import coast
import country as C
import fallen
import frost
import highland as K
import landmarks as L
import redland as R
from wayside import MOSS, T, UP, bark, grid, iron, lump, turn

ROCK, FRESH = '#8b8982', '#a9a69c'


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='st' + tag + hexcol.lstrip('#'), bands=bands)


def rope(m, pts, r=0.02, n=5, tone='#b39a6c'):
    m.tube([(p, r) for p in pts], paint('Rope', tone), n=n, cap_start=True, cap_end=True)


def sag(a, b, drop, n=6):
    a, b = Vector(a), Vector(b)
    return [tuple(a.lerp(b, k / n) - UP * drop * 4 * (k / n) * (1 - k / n)) for k in range(n + 1)]


def sheet(m, pts, mat, look):
    n = Vector(look).normalized()
    for s in (1, -1):
        m.add([Vector(p) + n * 0.004 * s for p in pts], [tuple(range(len(pts)))], mat, smooth=False, hint=tuple(n * s))


def heap(m, rnd, at, half, high, mat, n=10, rings=3):
    """Sand or snow heaped up: a low hill whose foot goes under the ground."""
    x, y, z = at
    v = [(x, y, z + high)]
    for j in range(1, rings + 1):
        t = j / rings
        for k in range(n):
            a = 2 * math.pi * k / n
            w = t * rnd.uniform(0.9, 1.08)
            v.append((x + half[0] * w * math.cos(a), y + half[1] * w * math.sin(a), z + high * (1 - t ** 1.6) - (0.12 if j == rings else 0)))
    f = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
    f += [(1 + (j - 1) * n + k, 1 + j * n + k, 1 + j * n + (k + 1) % n, 1 + (j - 1) * n + (k + 1) % n) for j in range(1, rings) for k in range(n)]
    m.add(v, f, mat, smooth=True, hint=(0, 0, 1))


# -- Cloudpiercer ------------------------------------------------------------------------------------------------------------------------

def cliff_temple(spec, lod):
    """Two halls hung on a rock face, one half a storey over the other, on beams let into the stone and long slanting legs. A gallery
    runs before both, with a stair between."""
    look, m, rnd = frost._begin(spec, lod)
    cols, wood, post, back, up, far = [], look.wood, look.frame, 4.4, 2.4, 2 if lod else 0  # plainer roofs already from the second model on
    solid = lambda lo, hi, mat, **k: R._solid(m, cols, lo, hi, mat, **k)
    solid((-7.9, -4.4, -0.24), (1.0, back, 0), wood['X'])
    solid((1.0, -4.4, up - 0.24), (7.9, back, up), wood['X'])
    for x, z in ((-7.6, 0), (-5.1, 0), (-2.6, 0), (-0.2, 0), (1.3, up), (3.4, up), (5.5, up), (7.6, up)):  # beams out of the rock and the legs under them
        m.box((x - 0.16, -4.7, z - 0.56), (x + 0.16, back, z - 0.24), post['Y'])
        m.strut((x, -4.0, z - 0.5), (x * 0.96, 3.9, -7.0 + rnd.uniform(-0.4, 0.4)), 0.24, 0.24, post['Z'])
        if lod < 2:
            m.strut((x, -1.2, z - 0.5), (x * 0.98, 4.0, -3.4 + rnd.uniform(-0.3, 0.3)), 0.2, 0.2, post['Z'])
    if lod < 2:
        m.strut((-7.5, -1.35, -2.9), (7.4, -1.35, -2.9), 0.16, 0.16, wood['X'])
    # the lower hall
    P.shell(m, -7.3, -1.0, -2.1, back, 0, 2.6, look.wall, post, post=0.15, beam=0.22, posts_x=[-5.2, -3.1] if lod < 2 else [], sill=lod == 0)
    cols.append(((-7.3, -2.1, 0), (-1.0, back, 2.6)))
    L._hip(m, look, (-4.15, 1.15), (3.15, 3.25), 2.6, 0.95, 1.9, far, lift=0.45, horn=1.0)
    # the upper hall, with a small storey over it
    P.shell(m, 1.7, 7.3, -2.1, back, up, up + 2.7, look.wall, post, post=0.15, beam=0.22, posts_x=[3.55, 5.45] if lod < 2 else [], sill=lod == 0)
    cols.append(((1.7, -2.1, up), (7.3, back, up + 2.7)))
    end = L._hip(m, look, (4.5, 1.15), (2.8, 3.25), up + 2.7, 0.95, 1.0, far, top=(1.75, 2.0), lift=0.4, horn=0.9)
    z = up + 3.5
    P.shell(m, 2.9, 6.1, -0.6, 2.9, z - 0.3, z + 1.5, look.wall, post, post=0.13, beam=0.18, posts_x=[], sill=False)
    end = L._hip(m, look, (4.5, 1.15), (1.6, 1.75), z + 1.5, 0.8, 1.3, far, lift=0.4, horn=0.9, ball=True)
    cols.append(((2.9, -0.6, up + 2.7), (6.1, 2.9, z + 2.0)))
    for k in range(12):  # the stair along the gallery's edge
        a = (-2.75 + 0.312 * k, -4.4, 0.2 * (k + 0.55) - 0.15)
        solid(a, (a[0] + 0.33, -3.2, 0.2 * (k + 1)), wood['Y']) if lod < 2 else None
    if lod == 2:
        m.strut((-2.7, -3.8, 0.1), (1.0, -3.8, up), 1.2, 0.16, wood['X'])
    for a, b, zz in (((-7.8, -4.3), (-2.8, -4.3), 0), ((1.1, -4.3), (7.8, -4.3), up), ((7.8, -4.3), (7.8, -2.1), up)):
        if lod < 2:
            P.railing(m, a, b, zz, post, height=0.95)
        else:
            m.strut((*a, zz + 0.9), (*b, zz + 0.9), 0.1, 0.1, post['X'])
        cols.append(((min(a[0], b[0]) - 0.06, min(a[1], b[1]) - 0.06, zz), (max(a[0], b[0]) + 0.06, max(a[1], b[1]) + 0.06, zz + 1.0)))
    if lod < 2:
        for x, zz in ((-5.9, 0), (-2.0, 0), (2.6, up), (6.4, up)):
            P.panel(m, look.window, (x, -2.13, zz + 1.45), 1.2, 1.2, face=0)
        for x, zz in ((-4.15, 0), (4.5, up)):
            P.panel(m, look.door, (x, -2.13, zz + 1.05), 1.6, 2.1, face=0, depth=0.07)
            for s in (-1, 1):
                P.lantern(m, (x + s * 1.35, -2.75, zz + 2.5), r=0.2, paper=kits.LANTERN_CREAM)
                m.strut((x + s * 1.35, -2.1, zz + 2.5), (x + s * 1.35, -2.85, zz + 2.5), 0.06, 0.06, post['Y'])
        m.strut((-2.7, -4.35, 0.95), (1.05, -4.35, up + 0.95), 0.09, 0.09, post['X'])
        for x, b in ((-2.75, 0), (-0.85, 1.2), (1.05, up)):
            m.box((x - 0.05, -4.4, b), (x + 0.05, -4.3, b + 0.97), post['Z'])
    return L._out(m, cols, end + 0.6)


# -- Kunlun ------------------------------------------------------------------------------------------------------------------------------

def lesser_hall_b(spec, lod):
    """Another of the sect's lesser halls: square piers, a side wall that kept its rafters, and one corner of the platform gone down the hill."""
    _, m, rnd = K._begin(spec, lod)
    cols, stone, trim, a, b, z = [], K._hewn(), K._dressed(), 7.6, 5.4, 1.3
    solid = lambda lo, hi, mat, **k: R._solid(m, cols, lo, hi, mat, **k)
    solid((-a, -b, -1.8), (a, 1.6, z), stone, skip=('bottom',))
    solid((-a, 1.6, -1.8), (3.6, b, z), stone, skip=('bottom',))
    R._jagged(m, cols, rnd, (3.6, 2.6), (6.9, 2.6), 0.2, (0.95, 0.5, 0.1), stone, t=1.9)
    m.box((-a - 0.15, -b - 0.15, z - 0.25), (a + 0.15, 1.6, z), trim)
    m.box((-a - 0.15, 1.6, z - 0.25), (3.6, b + 0.15, z), trim)
    L._stair(m, L.Stones(True), -1.9, -b - 0.15, 3.6, z, lod, cols)
    tall = (4.6, 4.6, 4.6, 2.4, 1.2)
    for k, x in enumerate((-6.7, -3.6, -0.3, 3.0, 6.5)):  # square piers along the front
        solid((x - 0.65, -4.85, z), (x + 0.65, -3.55, z + 0.4), trim)
        solid((x - 0.45, -4.65, z + 0.4), (x + 0.45, -3.75, z + tall[k]), stone)
        if k < 3:
            m.box((x - 0.62, -4.82, z + 4.6), (x + 0.62, -3.58, z + 5.0), trim)
        else:
            R._jagged(m, [], rnd, (x - 0.45, -4.2), (x + 0.45, -4.2), z + tall[k], (0.35, 0.1), stone, t=0.88)
    solid((-7.35, -4.65, z + 5.0), (0.35, -3.75, z + 5.75), stone)
    M = T(2.0, -2.2, z + 0.45) @ turn(-34) @ turn(9, 'Y')  # the rest of the lintel, down on the floor
    m.box((-1.7, -0.45, -0.4), (1.7, 0.45, 0.4), stone, M=M)
    cols.append(((0.7, -3.2, z), (3.3, -1.2, z + 0.85)))
    solid((-7.4, -3.7, z), (-6.6, 4.7, z + 5.0), stone)  # the side wall that stood, and the back beside it
    R._jagged(m, cols, rnd, (-6.6, 4.3), (-3.4, 4.3), z, (5.0, 5.0, 4.7), stone, t=0.8)
    R._jagged(m, cols, rnd, (-1.9, 4.3), (3.4, 4.3), z, (4.4, 3.1, 2.2, 0.7), stone, t=0.8)
    solid((-3.4, 3.9, z), (-1.9, 4.7, z + 0.9), stone)  # between them a tall window with its head still on
    solid((-3.75, 3.85, z + 4.3), (-1.55, 4.75, z + 4.8), trim)
    old = P.timber('#5d4a3a')
    for k in range(5 if lod < 2 else 3):  # rafters over the corner, the last ones broken short
        x = -7.0 + (1.25 if lod < 2 else 2.5) * k
        far = (4.3, 4.3, 4.0, 1.6, -0.6)[k if lod < 2 else 2 * k]
        m.strut((x, -4.2, z + 5.85), (x, far, z + 5.2 + 0.65 * (4.3 - far) / 8.5), 0.2, 0.24, old['Y'])
    if lod < 2:
        for y in (-3.6, -1.6, 0.6):
            m.strut((-7.2, y, z + 5.98 - 0.0765 * (y + 4.2)), (-3.1 - 0.3 * abs(y), y, z + 5.98 - 0.0765 * (y + 4.2)), 0.1, 0.08, old['X'])
    K._drum(m, cols, rnd, 5.4, -1.0, z, 0.45, 2.2, lod)
    R._rubble(m, rnd, [(rnd.uniform(4.2, 6.6), rnd.uniform(2.6, 5.0), rnd.uniform(0.6, 1.3)) for _ in range(10)], stone, lod)
    if lod < 2:
        moss = paint('Moss', MOSS)
        for x, y, zz, r in ((-6.9, -2.0, z + 5.0, 0.5), (-5.2, 4.3, z + 4.95, 0.45), (3.2, -4.2, z + 2.6, 0.3), (-4.6, 2.6, z, 0.6), (1.2, 2.4, z, 0.5)):
            P.ball(m, (x, y, zz), r, moss, n=7, rings=4, squash=(1.2, 0.8, 0.16))
    return L._out(m, cols, z + 6.2)


def gate_stair(spec, lod):
    """A broad stair of the sect's, cracked across, many of its steps slid out or gone. One line up it is still whole enough to walk,
    a little left of the middle, bearing right."""
    _, m, rnd = K._begin(spec, lod)
    cols, stone, trim, earth = [], K._hewn(), K._dressed(), paint('Earth', '#7f7a62', True)
    n, w, run, rise, y0 = 12, 5.4, 0.45, 0.2, -3.6
    bays = 6
    gone = {(2, 0), (3, 0), (4, 0), (7, 0), (8, 0), (8, 1), (9, 1), (10, 1), (1, 5), (2, 5), (3, 5), (4, 5), (4, 4), (5, 4), (3, 4), (9, 5), (10, 5), (10, 4), (6, 1), (7, 1), (1, 1), (6, 5), (10, 2), (9, 0)}
    slid = {(5, 0), (5, 1), (2, 4), (7, 5), (7, 4), (0, 0), (8, 5)}
    side = 2 * w / bays
    top = n * rise
    slope = [(-w, y0 + 0.3, -0.5), (w, y0 + 0.3, -0.5), (w, y0 + n * run, top - 0.42), (-w, y0 + n * run, top - 0.42)]
    m.add(slope, [(0, 1, 2, 3)], earth, smooth=False, hint=(0, -0.4, 1))
    for i in range(n):
        ya, z = y0 + i * run, (i + 1) * rise
        for j in range(bays):
            x0 = -w + j * side
            if (i, j) in gone:
                cols.append(((x0, ya, -1.0), (x0 + side, ya + run, max(0.02, z - 0.44))))
                continue
            if lod == 2 and (i, j) not in slid:
                m.box((x0, ya, z - rise), (x0 + side, ya + run, z), trim, skip=('bottom', 'left', 'right') if False else ('bottom',))
                continue
            if (i, j) in slid:
                M = T(x0 + side / 2, ya + 0.1, z - 0.16) @ turn(rnd.uniform(-9, 9)) @ turn(rnd.uniform(5, 11), 'X')
                m.box((-side * 0.46, -0.3, -0.16), (side * 0.46, 0.3, 0.06), trim, M=M)
                cols.append(((x0, ya, -1.0), (x0 + side, ya + run, z - 0.08)))
            else:
                g = 0.012 if lod == 0 else 0
                m.box((x0 + g, ya, z - rise - 0.25), (x0 + side - g, ya + run + 0.06, z - rnd.uniform(0, 0.018)), trim, skip=('bottom',))
                cols.append(((x0, ya, -1.0), (x0 + side, ya + run, z)))
    e = y0 + n * run
    R._solid(m, cols, (-w - 0.75, e, -1.2), (w + 0.75, 3.55, top), stone, skip=('bottom',))
    m.box((-w - 0.8, e - 0.04, top - 0.2), (w + 0.8, 3.6, top + 0.004), trim, skip=('bottom',))
    # the cheeks: the left one whole with its post, the right one broken off
    for s, far in ((-1, 0.0), (1, 0.55)):
        x0, x1 = sorted((s * w, s * (w + 0.75)))
        a, b = y0 - 0.4 + far * n * run, e + 0.1
        za = 0.45 + far * top
        v = [(x, y, z) for x in (x0, x1) for y, z in ((a, -1.2), (b, -1.2), (b, top + 0.4), (a, za))]
        mid = Vector((x0 + x1, a + b, 0)) / 2
        m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (3, 2, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)], stone, smooth=False, hint=lambda c, o=mid: c - o)
        for k in range(4):
            t0, t1 = k / 4, (k + 1) / 4
            cols.append(((x0, a + (b - a) * t0, -1.2), (x1, a + (b - a) * t1, za + (top + 0.4 - za) * (t0 + t1) / 2)))
    R._solid(m, cols, (-w - 0.95, y0 - 1.3, -0.8), (-w + 0.2, y0 - 0.3, 1.5), trim, skip=('bottom',))
    P.ball(m, (-w - 0.375, y0 - 0.8, 1.78), 0.4, trim, n=8 if lod == 0 else 5, rings=5 if lod == 0 else 3)
    R._rubble(m, rnd, [(x, y, s) for x, y, s in ((4.4, y0 - 0.5, 0.9), (5.4, y0 - 0.1, 1.2), (3.2, y0 - 0.8, 0.6), (5.8, y0 + 1.2, 1.0), (-3.9, y0 - 0.6, 0.55), (4.8, y0 - 1.1, 0.5))], trim, lod)
    if lod == 0:
        grass = paint('Tuft', '#6f7d49')
        for i, j in ((3, 0), (4, 5), (9, 1), (8, 0), (10, 5), (2, 5)):
            c = Vector((-w + (j + 0.5) * side, y0 + (i + 0.6) * run, (i + 1) * rise - 0.4))
            for k in range(6):
                d = Vector((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.15, 0.15), 0))
                q = c + d
                m.add([q - Vector((0.03, 0, 0.1)), q + Vector((0.03, 0, -0.1)), q + d * 0.3 + UP * rnd.uniform(0.2, 0.42)], [(0, 1, 2), (0, 2, 1)], grass, smooth=False)
    return L._out(m, cols, top + 0.5)


def _half_rock(m, rnd, half, cut, M):
    """Half a boulder: rough all round, and one side cut as flat as a table. The flat side looks to +X."""
    rx, ry, rz = half
    n, rows = 7, 4
    v = []
    for j in range(rows + 1):
        b = -0.5 + (math.pi / 2 + 0.35) * j / rows
        for k in range(n + 1):
            a = math.pi / 2 + math.pi * k / n
            w = 1 if k in (0, n) else rnd.uniform(0.86, 1.1)
            v.append((min(0, rx * math.cos(a) * math.cos(b) * w) if 0 < k < n else 0, ry * math.sin(a) * math.cos(b) * (w if 0 < k < n else 0.98), rz * math.sin(b) * (0.95 + 0.05 * w)))
    f = [(j * (n + 1) + k, j * (n + 1) + k + 1, (j + 1) * (n + 1) + k + 1, (j + 1) * (n + 1) + k) for j in range(rows) for k in range(n)]
    f.append(tuple(rows * (n + 1) + k for k in range(n + 1)))
    m.add(v, f, paint('Rock', ROCK, True), smooth=False, M=M, hint=lambda c: Vector((c.x, c.y, c.z + 0.3)))
    rim = [v[j * (n + 1)] for j in range(rows + 1)] + [v[j * (n + 1) + n] for j in range(rows, -1, -1)]
    m.add(rim, [tuple(range(len(rim)))], cut, smooth=False, M=M, hint=(1, 0, 0))


def boulder_split(m, rnd):
    """A boulder as high as two men, cut through in one stroke. The halves fell a little apart and one can walk between them."""
    cut = paint('Cut', FRESH)
    _half_rock(m, rnd, (1.9, 1.75, 2.35), cut, T(-0.42, 0, 0.5) @ turn(-7, 'Y'))
    _half_rock(m, rnd, (1.7, 1.7, 2.3), cut, T(0.5, 0.1, 0.45) @ turn(180) @ turn(-10, 'Y'))
    for x, y, r in ((-2.0, -1.4, 0.4), (1.9, -1.5, 0.5), (2.2, 1.0, 0.3), (0.05, -1.9, 0.22)):
        lump(m, rnd, (x, y, 0), (r, r * 0.8, r * 0.7), paint('Rock', ROCK, True))
    for x, y, z, r in ((-1.35, 0.3, 2.42, 0.42), (1.35, -0.1, 2.3, 0.36)):
        P.ball(m, (x, y, z), r, paint('Moss', MOSS), n=7, rings=4, squash=(1.2, 1, 0.3), M=None)


def crag_cut(spec, lod):
    """A crag with one side sheared off as flat as a wall, and four long strokes across the flat. What was cut away leans at its foot."""
    _, m, rnd = K._begin(spec, lod)
    rock, flat, dark, edge = paint('Rock', ROCK, True), paint('Cut', FRESH), paint('Stroke', '#45423c'), paint('Edge', '#c4c0b3')
    out = [(-4.6, -1.0), (-4.7, 1.4), (-3.9, 3.7), (-2.5, 5.0), (-0.6, 6.9), (1.0, 6.5), (2.2, 5.2), (3.6, 4.6), (4.4, 2.4), (4.6, -1.0)]
    at = lambda x, z, off=0.0: Vector((x, -2.0 + 0.2 * z - off, z))
    front = [at(x, z) for x, z in out]
    mid = [Vector((x * 1.04 + rnd.uniform(-0.25, 0.25), 0.4 + rnd.uniform(-0.3, 0.3), z * 0.97 if z > 0 else z)) for x, z in out]
    back = [Vector((x * 0.8, 2.6 + rnd.uniform(-0.3, 0.2), z * 0.62 if z > 0 else z)) for x, z in out]
    n = len(out)
    m.add(front, [tuple(range(n))], flat, smooth=False, hint=(0, -1, 0.2))
    m.add(front + mid + back, [(q * n + k, q * n + k + 1, (q + 1) * n + k + 1, (q + 1) * n + k) for q in range(2) for k in range(n - 1)] + [tuple(2 * n + k for k in range(n))], rock, smooth=False,
          hint=lambda c: Vector((c.x, max(0, c.y), c.z - 1)))
    for x0, z0, x1, z1 in ((-3.9, 1.1, 1.2, 5.6), (-2.2, 5.0, 3.7, 1.0), (-3.6, 3.2, 3.9, 2.9), (0.6, 6.0, 2.9, 0.7)):
        a, b = at(x0, z0, 0.012), at(x1, z1, 0.012)
        side = Vector((-(z1 - z0), 0, x1 - x0)).normalized()
        side = Vector((side.x, 0.2 * side.z, side.z))
        c = a.lerp(b, 0.42)
        for k, (mat, wide) in enumerate(((edge, 0.17), (dark, 0.09))):
            o = Vector((0, -0.012 * k, 0))
            m.add([a + o, c - side * wide + o, b + o, c + side * wide + o], [(0, 1, 2, 3)], mat, smooth=False, hint=(0, -1, 0.2))
    slab = [(-1.7, 0.1), (-1.9, 1.7), (-0.6, 2.7), (1.2, 2.3), (1.9, 0.9), (1.4, 0.0)]  # the piece that came off
    M = T(-2.2, -2.75, -0.2) @ turn(8) @ turn(-24, 'X')
    v = [(x, y, z) for y in (-0.28, 0.2) for x, z in slab]
    k = len(slab)
    m.add(v, [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], flat, smooth=False, M=M, hint=lambda c: c - Vector((0, 0, 1.3)))
    if lod < 2:
        for x, y, r in ((-4.7, -1.3, 0.8), (4.6, -1.1, 0.9), (3.0, -2.5, 0.45), (0.6, -2.7, 0.3), (4.2, 1.6, 0.9), (-4.3, 1.7, 0.8)):
            lump(m, rnd, (x, y, 0), (r, r * 0.9, r), rock)
    return L._out(m, [((-4.6, -1.9, -1), (4.5, 2.5, 2.6)), ((-3.7, -1.4, 2.6), (3.6, 2.0, 4.6)), ((-1.8, -1.0, 4.6), (1.8, 1.4, 6.2)), ((-4.0, -3.3, -0.2), (-0.4, -2.0, 1.9))], 6.9)


def name_niches(m, rnd):
    """Rows of small niches cut in the rock, a name stone in most of them. The strokes are worn past reading; some places were never filled."""
    stone, trim, dark, tab, line = P.stone(1.2, 0.55, hexcol=K.HEWN), K._dressed(), paint('Deep', '#4e4b45'), paint('Tablet', '#a8a496'), paint('Worn', '#6d6a61')
    m.box((-3.0, 0.1, -0.5), (3.0, 0.4, 3.0), stone, skip=('bottom',))
    m.add([(-2.8, 0.095, 0.55), (2.8, 0.095, 0.55), (2.8, 0.095, 2.72), (-2.8, 0.095, 2.72)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0))
    m.box((-3.0, -0.3, -0.5), (3.0, 0.1, 0.55), stone, skip=('bottom',))
    m.box((-3.1, -0.4, 2.72), (3.1, 0.4, 3.0), trim)
    for z in (1.2, 1.9):
        m.box((-2.85, -0.24, z - 0.05), (2.85, 0.1, z + 0.05), trim)
    for k in range(9):
        x = -2.88 + 0.72 * k
        m.box((x - (0.12 if k in (0, 8) else 0.06), -0.24, 0.55), (x + (0.12 if k in (0, 8) else 0.06), 0.1, 2.72), stone, skip=('bottom', 'top'))
    bare = {(1, 0), (4, 1), (6, 2), (7, 2), (7, 0)}
    for j in range(3):
        for k in range(8):
            x, z = -2.52 + 0.72 * k, 0.55 + (0, 0.7, 1.4)[j]
            if (k, j) in bare:
                continue
            M = T(x + rnd.uniform(-0.03, 0.03), -0.02, z) @ turn(rnd.uniform(-5, 5), 'Y')
            m.box((-0.17, -0.05, 0), (0.17, 0.05, 0.44), tab, M=M, skip=('bottom',))
            for q in range(3):
                m.add([(-0.02 + 0.03 * (q - 1), -0.054, 0.36 - 0.12 * q), (0.05, -0.054, 0.35 - 0.12 * q), (0.04, -0.054, 0.28 - 0.12 * q), (-0.05, -0.054, 0.29 - 0.12 * q)], [(0, 1, 2, 3)], line, smooth=False, M=M, hint=(0, -1, 0))
    wax = paint('Wax', '#d9cdae')
    for x in (-2.1, -1.95, 0.4, 1.7):
        m.lathe([(0.045, 0.55), (0.04, rnd.uniform(0.62, 0.7)), (0, 0.66)], wax, n=6, smooth=False, M=T(x, -0.27, 0))
    for x, r in ((-2.4, 0.4), (2.2, 0.5)):
        P.ball(m, (x, 0, 3.0), r, paint('Moss', MOSS), n=7, rings=4, squash=(1.4, 0.7, 0.2))


def name_stone(m, rnd):
    """A stone for one name, leaning, its strokes worn soft by the wind."""
    M = turn(5, 'Y') @ turn(-6, 'X')
    body, line = paint('Tablet', '#a8a496', True), paint('Worn', '#6d6a61')
    shape = [(-0.46, -0.4), (-0.48, 1.15), (-0.34, 1.42), (-0.05, 1.55), (0.24, 1.44), (0.42, 1.2), (0.47, -0.4)]
    k = len(shape)
    m.add([(x, y, z) for y in (-0.14, 0.14) for x, z in shape], [tuple(range(k)), tuple(range(k, 2 * k))] + [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)], body, smooth=False, M=M, hint=lambda c: c - Vector((0, 0, 0.6)))
    for q in range(3):
        z = 1.12 - 0.34 * q
        for a, b, c, d in ((-0.13, 0.0, 0.13, 0.035), (-0.02, -0.12, 0.02, 0.1), (-0.16, -0.1, 0.1, -0.07))[:3 - (q == 2)]:
            m.add([(a, -0.145, z + b), (c, -0.145, z + b + 0.02), (c * 0.9, -0.145, z + d), (a * 0.8, -0.145, z + d - 0.01)], [(0, 1, 2, 3)], line, smooth=False, M=M, hint=(0, -1, 0))
    for x, y, r in ((-0.42, -0.2, 0.2), (0.4, 0.15, 0.24), (0.15, -0.3, 0.13)):
        lump(m, rnd, (x, y, 0), (r, r * 0.8, r * 0.7), paint('Rock', ROCK, True), n=6, rings=2)
    P.ball(m, (-0.12, 0.17, 1.42), 0.16, paint('Moss', MOSS), n=6, rings=3, squash=(1.3, 0.9, 0.4))


def cliff_walk(spec, lod, wall=True):
    """A plank walk pinned to the rock over the drop: beams let into the face, struts under them, a chain to hold on the rock side and a
    rope on the other. Two planks are gone and one hangs. Without a `wall` there is nothing to pin the chain to, so it is left out."""
    _, m, rnd = K._begin(spec, lod)
    wood, old = P.timber('#75614a'), P.timber('#5b4a3a')
    n, cols = 26, [((-6.0, -0.85, -0.12), (6.0, 0.85, 0))]
    if lod == 2:
        m.box((-6.0, -0.85, -0.1), (6.0, 0.85, 0), wood['X'])
    for k in range(n if lod < 2 else 0):
        x = -6 + 12 * (k + 0.5) / n
        if k in (9, 17):
            continue
        if k == 18:
            m.box((-0.2, -1.0, -0.06), (0.2, 0.7, 0), wood['Y'], M=T(x, 0.1, -0.06) @ turn(16, 'X') @ turn(8))
            continue
        m.box((-0.215, -0.85 - rnd.uniform(0, 0.12), -0.07), (0.215, 0.85, rnd.uniform(-0.012, 0)), wood['Y'], M=T(x) @ turn(rnd.uniform(-1.4, 1.4)))
    for y in (-0.6, 0.55):
        m.box((-6.0, y - 0.07, -0.2), (6.0, y + 0.07, -0.07), old['X'])
    for k in range(5):
        x = -4.8 + 2.4 * k
        m.box((x - 0.11, -1.0, -0.42), (x + 0.11, 1.3, -0.2), old['Y'])
        m.strut((x, -0.7, -0.4), (x, 1.25, -2.1), 0.16, 0.16, old['Z'])
        m.box((x - 0.05, -0.95, -0.2), (x + 0.05, -0.85, 1.0), old['Z'])
    cols.append(((-6.0, -1.0, 0), (6.0, -0.84, 1.0)))
    if lod < 2:
        for k in range(4):
            x = -4.8 + 2.4 * k
            for z in (0.94, 0.5):
                rope(m, sag((x, -0.9, z), (x + 2.4, -0.9, z), 0.07, 4 if lod == 0 else 2), 0.022, 4)
        for s in (-1, 1):
            rope(m, sag((s * 4.8, -0.9, 0.94), (s * 6.0, -0.9, 0.94), 0.02, 2), 0.022, 4)
            rope(m, sag((s * 4.8, -0.9, 0.5), (s * 6.0, -0.9, 0.5), 0.02, 2), 0.022, 4)
        for k in range(5 if wall else 0):  # pins in the rock and the chain between them
            x = -6 + 3.0 * k
            m.box((x - 0.03 if k else x, 0.95, 1.0), (x + 0.03 if k < 4 else x, 1.3, 1.06), iron())
            if k < 4:
                m.tube([(p, 0.022) for p in sag((x, 0.97, 1.02), (x + 3.0, 0.97, 1.02), 0.16, 6 if lod == 0 else 3)], iron(), n=4)
    return L._out(m, cols, 1.1)


# -- Leviathan Coast ---------------------------------------------------------------------------------------------------------------------

BONE, SANDY = '#d9cfb4', '#4b4745'  # the shore's sand is black


def bone_bench(m, rnd):
    """A bone carver's bench: a block of rib in the clamp, half a comb, the small saws, and what fell on the ground."""
    w, bone, old = P.timber('#6f5b48'), paint('Bone', BONE, True), paint('BoneOld', '#b9ad8f', True)
    m.box((-1.15, -0.42, 0.74), (1.15, 0.42, 0.84), w['X'])
    for x in (-0.95, 0.95):
        for y in (-0.3, 0.3):
            m.strut((x, y, 0.76), (x * 1.06, y * 1.25, -0.05), 0.09, 0.09, w['Z'])
        m.box((x - 0.04, -0.32, 0.25), (x + 0.04, 0.32, 0.33), w['Y'])
    m.box((-0.9, 0.36, 0.84), (1.1, 0.41, 1.18), w['X'])  # a back board with the tools hung on it
    m.tube([((-0.75, -0.1, 0.93), 0.1), ((-0.45, -0.08, 0.98), 0.115), ((-0.1, -0.1, 0.94), 0.09)], bone, n=7, cap_start=True, cap_end=True, smooth=False)
    m.box((-0.52, -0.3, 0.84), (-0.42, 0.14, 1.1), w['Z'])
    m.box((-0.56, -0.36, 1.02), (-0.38, -0.3, 1.06), iron())
    m.box((0.15, -0.3, 0.84), (0.5, -0.24, 0.875), bone, M=turn(6))  # the comb
    for k in range(8):
        m.box((0.16 + 0.043 * k, -0.24, 0.845), (0.18 + 0.043 * k, -0.12 if k < 5 else -0.19, 0.868), bone, M=turn(6), skip=('bottom',))
    for k, long in enumerate((0.26, 0.2, 0.3)):
        x = 0.1 + 0.3 * k
        m.box((x - 0.018, 0.33, 0.92), (x + 0.018, 0.355, 0.92 + long * 0.45), w['Z'])
        m.box((x - 0.012, 0.337, 0.92 + long * 0.45), (x + 0.03, 0.349, 0.92 + long), iron())
    P.ball(m, (0.88, -0.05, 0.95), 0.12, bone, n=7, rings=5, squash=(1, 1.2, 1))
    m.lathe([(0.0, 0.0), (0.3, 0.0), (0.24, 0.16), (0.27, 0.34), (0, 0.34)], old, n=8, smooth=False, M=T(0.1, -0.85, 0) @ turn(8))  # a bone of the back to sit on
    for k in range(5):
        a = rnd.uniform(0, 6.28)
        x, y = -0.6 + 0.35 * k, -0.62 + rnd.uniform(-0.1, 0.25)
        if abs(x - 0.1) > 0.35:
            m.strut((x, y, 0.025), (x + 0.16 * math.cos(a), y + 0.16 * math.sin(a), 0.03), 0.05, 0.035, old)
    m.tube([((-1.35, 0.35, 0.0), 0.075), ((-1.3, 0.42, 0.7), 0.085), ((-1.0, 0.44, 1.25), 0.05)], old, n=6, cap_start=True, cap_end=True, smooth=False)


def bones_sunk(m, rnd, which):
    """Bones the sand has half taken back: A, three great ribs in a row; B, a stretch of the back, bone after bone going under."""
    old, sand, weed = paint('BoneOld', '#b9ad8f', True), paint('Shore', SANDY, True), paint('Weed', '#59603c')
    if which == 'A':
        for k, (x, high, r) in enumerate(((-2.0, 2.3, 0.24), (0.0, 3.0, 0.27), (1.9, 1.5, 0.25))):
            pts = [((x + 0.1 * j, 0.9 - 0.12 * j - 0.055 * j * j * (0.9 if k < 2 else 0.6), -0.5 + (high + 0.5) * math.sin(math.pi / 2 * j / 6)), r * (1 - 0.1 * j)) for j in range(7 if k < 2 else 5)]
            m.tube(pts, old, n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
            m.tube([((p[0], p[1], p[2]), q + 0.018) for p, q in pts[:2]], weed, n=6, side_ref=(1, 0, 0))
            heap(m, rnd, (x + 0.05, 0.75, 0), (1.0, 0.85), 0.42 - 0.08 * k, sand)
    else:
        for k in range(4):
            x, z = -1.95 + 1.25 * k, (0.34, 0.3, 0.12, -0.1)[k]
            coast._vertebra(m, (x, 0.12 * math.sin(k * 1.7), z), (1, 0.12 * math.cos(k), -0.08 * k), 0.46 - 0.02 * k, 0, spine=(0.5, 0.62, 0.45, 0.4)[k])
        for x, y, h, a, b in ((-1.5, 0.75, 0.32, 1.2, 0.6), (0.4, -0.75, 0.34, 1.5, 0.55), (1.6, 0.35, 0.42, 1.0, 0.95)):
            heap(m, rnd, (x, y, 0), (a, b), h, sand)


def rib_sands(spec, lod):
    """Sand heaped at the feet of the leviathan's ribs, and the brown and green the tide left on them. It stands where leviathanRibs stands and
    takes each foot's place from the same sums as coast.leviathan_ribs."""
    _, m, rnd = coast._begin(spec, lod)
    sand, stain, weed = paint('Shore', SANDY, True), paint('Stain', '#8f8263', True), paint('Weed', '#59603c')
    half, count, steps, cols = 31.0, 12, 10 if lod == 0 else 6 if lod == 1 else 4, []
    for k in range(count):
        t = (k + 0.7) / (count + 0.4)
        x, high = -half + 2 * half * t, 9.0 + 6.4 * math.sin(math.pi * (0.1 + 0.8 * t))
        wide = 6.0 + 5.2 * math.sin(math.pi * (0.12 + 0.76 * t))
        for s in (-1, 1):
            if (k, s) == (8, 1):
                heap(m, rnd, (x + 1.2, 13.6, 0), (3.4, 1.4), 0.55, sand, n=10 if lod == 0 else 6, rings=3 if lod == 0 else 2)
                continue
            if (k + s) % 5 == 0:  # broken short: it ends in the air
                continue
            line = []
            for j in range(steps + 1):
                u = j / steps
                a = math.pi * 0.5 * u * 1.16
                line.append((Vector((x + 1.2 * math.sin(u * 2.4), s * wide * math.sin(a), high * (math.cos(a) if a < math.pi / 2 else 0) - (0.9 if u > 0.98 else 0) + 0.1)), 0.5 - 0.26 * u))
            for mat, zz, more in ((stain, 3.4 + 0.5 * math.sin(k * 2.1), 0.02), (weed, 1.5 + 0.4 * math.sin(k * 1.3 + s), 0.035)) if lod < 2 else ():
                low = []
                for (p, r), (q, r2) in zip(line, line[1:]):
                    if q.z >= zz:
                        continue
                    if not low:
                        f = max(0.0, min(1.0, (p.z - zz) / max(0.01, p.z - q.z)))
                        low.append((tuple(p.lerp(q, f)), r + (r2 - r) * f + more))
                    low.append((tuple(q), r2 + more))
                if len(low) > 1:
                    m.tube(low, mat, n=6, side_ref=(1, 0, 0))
            if lod == 0:  # higher up: grey-green where the damp stays, on the side away from the sun, and long cracks (L2228)
                own = random.Random(k * 7 + s)
                for (p, r), (q, r2) in zip(line, line[1:]):
                    if q.z < 2.6 or own.random() < 0.35:
                        continue
                    ax = (q - p).normalized()
                    side = Vector((-1, 0, 0)) - ax * -ax.x
                    side.normalize()
                    up = ax.cross(side)
                    ang = own.uniform(0.25, 0.55)
                    on = lambda t, b, off, p=p, q=q, r=r, r2=r2, side=side, up=up: tuple(p.lerp(q, t) + (side * math.cos(b) + up * math.sin(b)) * ((r + (r2 - r) * t) + off))
                    turned = 0.6 * s
                    a0, a1, b0, b1 = own.uniform(0.0, 0.2), own.uniform(0.8, 1.0), turned - ang, turned + ang
                    m.add([on(a0 + 0.12, b0, 0.012), on(a0, turned, 0.03), on(a0 + 0.16, b1, 0.012), on(a1 - 0.1, b1 - 0.15, 0.012), on(a1, turned + 0.1, 0.03), on(a1 - 0.2, b0 + 0.1, 0.012)], [(0, 1, 4, 5), (1, 2, 3, 4)], weed if own.random() < 0.45 else stain, smooth=False, hint=tuple(side * math.cos(turned) + up * math.sin(turned)))
                    if own.random() < 0.6:
                        w, bend, c = 0.05, own.uniform(-0.25, 0.25), 2.2 * s
                        z = [(0.05, c), (0.3, c + bend), (0.55, c - bend * 0.5), (0.95, c + bend * 1.3)]
                        crack = [on(t, b - w * (1 - abs(2 * t - 1)) - 0.01, 0.02) for t, b in z] + [on(t, b + w * (1 - abs(2 * t - 1)) + 0.01, 0.02) for t, b in z]
                        m.add(crack, [(i, i + 1, i + 5, i + 4) for i in range(3)], paint('Ink', '#22242a'), smooth=False, hint=tuple(side * math.cos(c) + up * math.sin(c)))
            foot = min(line, key=lambda p: abs(p[0].z))[0]
            a, h = rnd.uniform(1.5, 2.2), rnd.uniform(0.5, 0.95)
            heap(m, rnd, (foot.x + rnd.uniform(-0.3, 0.3), foot.y + s * 0.15, 0), (a, a * rnd.uniform(0.7, 0.9)), h, sand, n=9 if lod == 0 else 6, rings=3 if lod == 0 else 2)
    return L._out(m, cols, 3.5)


def sail_frame(m, rnd):
    """A tan sail hung on a frame to be mended: one new cloth sewn in, one still pinned, and the mender's stool, twine and wax below."""
    w = P.timber('#75614a')
    for x in (-3.1, 3.1):
        m.lathe([(0.12, -0.6), (0.09, 4.5)], w['Z'], n=7, M=T(x, 0.3, 0))
        for s in (-1, 1):
            m.strut((x, 0.3, 2.3), (x, 0.3 + s * 1.05, -0.1), 0.09, 0.09, w['Z'])
    P.pole(m, (-3.4, 0.3, 4.3), (3.4, 0.3, 4.3), 0.09, w['X'], n=7)
    old, new, red, seam = paint('Sail', '#b98d5e', True), paint('SailNew', '#dccba2', True), paint('Patch', '#97503a', True), paint('Seam', '#6b4d33')

    def at(u, v, off=0.0):
        x = -2.75 + 5.5 * u * (1 - 0.1 * v)
        return Vector((x, 0.18 - 0.5 * math.sin(math.pi * v * 0.9) * math.sin(math.pi * (0.1 + 0.8 * u)) - off, 4.15 - 3.45 * v - 0.12 * math.sin(math.pi * u)))
    for s in (1, -1):
        m.add([at(i / 10, j / 6, 0.006 * s) for j in range(7) for i in range(11)], [(j * 11 + i, j * 11 + i + 1, (j + 1) * 11 + i + 1, (j + 1) * 11 + i) for j in range(6) for i in range(10)], old, smooth=True, hint=(0, -s, 0))
    for mat, u0, u1, v0, v1 in ((new, 0.52, 0.8, 0.33, 0.67), (red, 0.12, 0.3, 0.5, 0.78)):
        for off in (0.022, -0.022):
            m.add([at(u0 + (u1 - u0) * i / 3, v0 + (v1 - v0) * j / 2, off) for j in range(3) for i in range(4)], [(j * 4 + i, j * 4 + i + 1, (j + 1) * 4 + i + 1, (j + 1) * 4 + i) for j in range(2) for i in range(3)], mat, smooth=True, hint=(0, -off, 0))
    for v in (0.17, 0.33, 0.5, 0.67, 0.83):  # the battens
        m.tube([(at(i / 5, v, 0.05), 0.028) for i in range(6)], w['X'], n=4, cap_start=True, cap_end=True)
    for k in range(9):  # laced to the pole
        p = at((k + 0.5) / 9, 0)
        m.add([p + Vector((-0.03, -0.05, 0)), p + Vector((0.03, -0.05, 0)), Vector((p.x + 0.03, 0.2, 4.36)), Vector((p.x - 0.03, 0.2, 4.36))], [(0, 1, 2, 3), (3, 2, 1, 0)], paint('Rope', '#b39a6c'), smooth=False)
    for s, u in ((-1, 0), (1, 1)):
        rope(m, [tuple(at(u, 0.97)), (s * 3.1, 0.3, 0.35)], 0.018, 4)
    q = [at(0.8 + 0.0, 0.33 + 0.34 * k / 6, 0.03) for k in range(7)]
    for p in q:
        m.box((p.x - 0.05, p.y - 0.012, p.z - 0.012), (p.x + 0.05, p.y + 0.006, p.z + 0.012), seam)
    m.lathe([(0.2, 0), (0.17, 0.4), (0, 0.4)], w['Z'], n=8, smooth=False, M=T(1.5, -1.05, 0))
    m.lathe([(0, 0.02), (0.22, 0.0), (0.27, 0.24), (0.24, 0.24), (0.2, 0.05), (0, 0.05)], paint('Basket', '#b08d4f', True), n=9, smooth=False, M=T(0.75, -1.05, 0))
    for x, y, c in ((0.7, -1.08, '#d8c79c'), (0.84, -1.0, '#97503a'), (0.75, -0.95, '#5b4a3a')):
        P.ball(m, (x, y, 0.2), 0.085, paint('Twine', c), n=6, rings=4)
    P.pole(m, (-1.4, -0.9, 0.12), (-0.1, -1.15, 0.12), 0.12, new, n=7)  # a roll of new cloth


def salvage_raft(m, rnd):
    """A raft for lifting what the sea keeps: a crate and a green bell already on deck, and a line that still goes down."""
    log, w, wet = bark('#6b5a48'), P.timber('#7a654c'), paint('Wet', '#4b463a', True)
    for k in range(11):
        y = -2.1 + 0.42 * k
        P.pole(m, (-3.0 - rnd.uniform(0, 0.25), y, -0.02), (3.0 + rnd.uniform(0, 0.25), y, -0.02), 0.215, log, n=7)
    for x in (-2.3, 0, 2.3):
        m.box((x - 0.12, -2.3, 0.17), (x + 0.12, 2.3, 0.29), w['Y'])
    for k in range(9):  # planks between the beams
        y = -1.9 + 0.44 * k
        m.box((-2.75, y - 0.2, 0.29), (1.3 if k < 4 else 2.75, y + 0.2, 0.345 + rnd.uniform(-0.008, 0.008)), w['X'], skip=('bottom',))
    top = Vector((1.9, -1.35, 3.45))  # the tripod leans out over the open corner
    for x, y in ((0.6, -0.3), (2.65, 0.35), (1.0, -2.05)):
        P.pole(m, (x, y, 0.3), tuple(top + (top - Vector((x, y, 0.3))).normalized() * 0.2), 0.075, w['Z'], n=6)
    rope(m, [tuple(top + Vector((0.12, 0, -0.02)) + Vector((-0.1, 0, 0.05)) * k) for k in range(3)], 0.05, 5)
    m.lathe([(0, -0.05), (0.16, -0.05), (0.13, 0), (0.16, 0.05), (0, 0.05)], w['X'], n=9, smooth=False, M=T(top.x, top.y, top.z - 0.42) @ turn(90, 'X'))
    m.box((top.x - 0.03, top.y - 0.07, top.z - 0.45), (top.x + 0.03, top.y + 0.07, top.z), iron())
    rope(m, [(top.x + 0.15, top.y, top.z - 0.42), (2.05, -1.35, -0.6)], 0.028)
    rope(m, [(top.x - 0.15, top.y, top.z - 0.42), (-0.3, 0.4, 0.95)], 0.028)
    for s in (-1, 1):  # the winch
        m.box((-0.65 + 0.42 * s - 0.05, 0.05, 0.34), (-0.65 + 0.42 * s + 0.05, 0.75, 1.1), w['Z'])
    P.pole(m, (-1.3, 0.4, 0.9), (0.0, 0.4, 0.9), 0.1, w['X'], n=7)
    m.tube([((-0.95, 0.4, 0.9), 0.15), ((-0.35, 0.4, 0.9), 0.15)], paint('Rope', '#b39a6c'), n=8, cap_start=True, cap_end=True)
    for a in (0.6, 0.6 + math.pi):
        m.strut((-1.25, 0.4, 0.9), (-1.25, 0.4 + 0.45 * math.cos(a), 0.9 + 0.45 * math.sin(a)), 0.05, 0.05, w['Z'])
    M = T(-2.0, 1.35, 0.35) @ turn(14)  # the crate, weed still on it
    m.box((-0.5, -0.38, 0), (0.5, 0.38, 0.62), wet, M=M)
    for z in (0.08, 0.5):
        m.box((-0.53, -0.41, z), (0.53, 0.41, z + 0.08), iron(), M=M)
    for x, y, z in ((-2.2, 1.2, 0.97), (-1.7, 1.5, 0.97)):
        P.ball(m, (x, y, z), 0.2, paint('Weed', '#59603c'), n=6, rings=3, squash=(1.3, 0.8, 0.22))
    bell = paint('Verdigris', '#5f8a78', True)
    m.lathe([(0.36, 0), (0.3, 0.12), (0.26, 0.42), (0.17, 0.56), (0, 0.6)], bell, n=10, smooth=False, M=T(-1.95, -1.1, 0.62) @ turn(78, 'X') @ turn(20))
    m.lathe([(0, 0.35), (0.24, 0.35), (0.28, 0.65), (0.24, 0.98), (0, 0.98)], w['Z'], n=9, smooth=False, M=T(1.9, 1.5, 0))
    for z in (0.5, 0.83):
        m.lathe([(0.275, z - 0.03), (0.285, z + 0.03)], iron(), n=9, smooth=False, M=T(1.9, 1.5, 0))
    m.lathe([(0.075, 0.3), (0.06, 2.2)], w['Z'], n=6, M=T(-2.75, 2.0, 0))
    m.strut((-2.75, 2.0, 2.1), (-2.3, 2.0, 2.1), 0.05, 0.05, w['X'])
    P.lantern(m, (-2.36, 2.0, 2.1), r=0.17, paper=kits.LANTERN_CREAM)


# -- small things for five other lands -----------------------------------------------------------------------------------------------------

def yard_walk(spec, lod):
    """A pillared walk for a caravan yard, reed on a slope of poles: its back to the wall, open to the yard. Two of them close the ring
    of galleries inside caravanserai, one each side of the arch."""
    _, m, rnd = R._begin(spec, lod)
    S, w, reed = L.Stones(red=True), P.timber('#8a6a4a'), paint('Reed', '#a58d5c', True)
    x, cols = 3.45, []
    R._solid(m, cols, (-x, -1.2, -0.4), (x, 1.25, 0.14), S.dressed, skip=('bottom',))
    for k in range(4):
        px = -3.15 + 2.1 * k
        m.box((px - 0.24, -1.12, 0.14), (px + 0.24, -0.64, 0.5), S.dressed, skip=('bottom',))
        m.lathe([(0.17, 0.5), (0.14, 2.35)], P.flat('#a8543c', name='redPlaster'), n=8 if lod == 0 else 5, M=T(px, -0.88, 0))
        m.box((px - 0.28, -0.98, 2.35), (px + 0.28, -0.78, 2.5), w['X'])
        cols.append(((px - 0.24, -1.12, 0.14), (px + 0.24, -0.64, 2.5)))
    m.box((-x, -0.97, 2.5), (x, -0.79, 2.66), w['X'])
    m.box((-x, 1.08, 2.88), (x, 1.25, 3.04), w['X'])
    if lod < 2:
        for k in range(9):
            px = -3.3 + 0.825 * k
            P.pole(m, (px, -1.35, 2.62), (px, 1.25, 3.1), 0.05, w['Y'], n=5 if lod == 0 else 4)
    n = 7 if lod == 0 else 3
    e = [rnd.uniform(-0.08, 0.05) for _ in range(n + 1)]
    v = [(-x + 2 * x * k / n, -1.45 + e[k] if q == 0 else 1.25, (2.68 if q == 0 else 3.17) + dz) for dz in (0.08, 0) for q in (0, 1) for k in range(n + 1)]
    s = n + 1
    m.add(v, [(k, k + 1, s + k + 1, s + k) for k in range(n)], reed, smooth=False, hint=(0, -0.2, 1))
    m.add(v, [(2 * s + k, 2 * s + k + 1, 3 * s + k + 1, 3 * s + k) for k in range(n)], reed, smooth=False, hint=(0, 0.2, -1))
    m.add(v, [(k, k + 1, 2 * s + k + 1, 2 * s + k) for k in range(n)], reed, smooth=False, hint=(0, -1, 0))
    for k, h in ((0, -1), (n, 1)):
        m.add(v, [(k, s + k, 3 * s + k, 2 * s + k)], reed, smooth=False, hint=(h, 0, 0))
    if lod < 2:
        R._solid(m, cols, (-2.6, 0.75, 0.14), (0.4, 1.2, 0.56), S.dressed, skip=('bottom',))
        for px, c in ((1.3, '#b5653f'), (1.85, '#a8583a'), (2.4, '#c07a4c')):
            m.lathe([(0.12, 0.14), (0.24, 0.42), (0.2, 0.66), (0.11, 0.76), (0.14, 0.84), (0, 0.8)], paint('Jar', c, True), n=8, smooth=lod == 0, M=T(px, 0.9, 0))
        P.lantern(m, (0, -0.88, 2.5), r=0.17, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, 3.2)


def bridle(m, rnd):
    """A bridle half under the sand, its bit and two brass rings still bright, one small bell on it."""
    strap, brass, sand = paint('Leather', '#6a4128', True), paint('Brass', '#c39a45'), paint('Sand', '#cdb078', True)

    def band(pts, w=0.022):
        v = [Vector(p) for p in pts]
        out = []
        for i, p in enumerate(v):
            d = (v[min(i + 1, len(v) - 1)] - v[max(i - 1, 0)])
            s = Vector((-d.y, d.x, 0)).normalized() * w
            out += [p - s, p + s]
        m.add(out, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(v) - 1)], strap, smooth=False, hint=(0, 0, 1))
    band([(-0.3, -0.05, 0.0), (-0.25, 0.08, 0.035), (-0.12, 0.15, 0.045), (0.02, 0.13, 0.04), (0.08, 0.04, 0.035), (0.02, -0.06, 0.03), (-0.1, -0.09, 0.03), (-0.2, -0.05, 0.035), (-0.25, 0.06, 0.05)])
    band([(0.08, 0.04, 0.045), (0.18, 0.1, 0.05), (0.27, 0.08, 0.03), (0.33, 0.0, -0.01)])
    band([(-0.1, -0.09, 0.04), (0.0, -0.18, 0.045), (0.14, -0.19, 0.03), (0.24, -0.14, -0.01)])
    for x, y in ((0.08, 0.04), (-0.1, -0.09)):
        for k in range(8):
            a, b = 2 * math.pi * k / 8, 2 * math.pi * (k + 1) / 8
            m.strut((x + 0.042 * math.cos(a), y + 0.042 * math.sin(a), 0.056), (x + 0.042 * math.cos(b), y + 0.042 * math.sin(b), 0.056), 0.013, 0.013, brass)
    m.strut((0.08, 0.04, 0.05), (-0.1, -0.09, 0.05), 0.016, 0.016, iron())
    P.ball(m, (0.17, 0.05, 0.05), 0.032, brass, n=7, rings=4)
    for x, y, a, b, h in ((-0.27, -0.08, 0.13, 0.1, 0.035), (0.26, -0.03, 0.15, 0.17, 0.035), (0.0, 0.2, 0.2, 0.07, 0.025)):
        heap(m, rnd, (x, y, 0), (a, b), h, sand, n=8, rings=2)


def judge_seat(m, rnd):
    """Where the magistrate of the dead sits: a dais of dark stone, a long desk with its brush stand and tally sticks, a high chair and a
    painted screen of waves behind it."""
    stone, trim = P.stone(0.9, 0.34, hexcol='#5f6468'), paint('Dais', '#7d8286', True)
    lac, red, gilt, dark = P.timber('#33262a'), paint('Drape', '#6e2a2a'), paint('Gilt', '#b08a3c'), paint('Ink', '#22242a')
    m.box((-2.45, -1.4, -0.3), (2.45, 1.45, 0.36), stone, skip=('bottom',))
    m.box((-2.5, -1.45, 0.3), (2.5, 1.5, 0.4), trim)
    m.box((-0.9, -1.75, -0.3), (0.9, -1.4, 0.2), trim, skip=('bottom',))
    m.box((-1.3, -0.95, 1.12), (1.3, -0.3, 1.2), lac['X'])  # the desk, its cloth down the front
    for x in (-1.18, 1.18):
        for y in (-0.86, -0.4):
            m.box((x - 0.05, y - 0.05, 0.4), (x + 0.05, y + 0.05, 1.12), lac['Z'], skip=('bottom', 'top'))
        m.box((x - 0.28 if x < 0 else x + 0.12, -0.93, 1.2), (x - 0.12 if x < 0 else x + 0.28, -0.32, 1.25), lac['Y'])
    m.box((-1.0, -0.985, 0.55), (1.0, -0.955, 1.205), red)
    m.box((-1.0, -0.995, 0.55), (1.0, -0.95, 0.62), gilt)
    m.box((-1.0, -0.96, 1.2), (1.0, -0.29, 1.212), red)
    m.lathe([(0, 1.21), (0.09, 1.21), (0.1, 1.4), (0.07, 1.4), (0, 1.3)], lac['Z'], n=8, smooth=False, M=T(0.75, -0.62, 0))
    for k in range(5):  # tallies: one is thrown for every sentence
        m.strut((0.75 + 0.03 * (k - 2), -0.62 + 0.02 * (k % 2), 1.28), (0.75 + 0.07 * (k - 2), -0.62 + 0.05 * (k % 2), 1.6), 0.03, 0.012, red if k % 2 else gilt)
    m.box((-0.2, -0.75, 1.212), (0.3, -0.45, 1.225), paint('Paper', '#d8d0ba'))
    m.box((-0.75, -0.72, 1.21), (-0.52, -0.52, 1.25), dark)
    m.strut((-0.42, -0.72, 1.225), (-0.36, -0.46, 1.225), 0.02, 0.02, lac['Y'])
    m.box((-0.45, 0.1, 0.88), (0.45, 0.7, 0.98), lac['X'])  # the chair
    for x in (-0.4, 0.4):
        for y, h in ((0.14, 1.28), (0.66, 2.05)):
            m.box((x - 0.04, y - 0.04, 0.4), (x + 0.04, y + 0.04, h), lac['Z'], skip=('bottom',))
        m.box((x - 0.04, 0.1, 1.24), (x + 0.04, 0.68, 1.31), lac['Y'])
    m.box((-0.4, 0.63, 1.3), (0.4, 0.69, 1.95), lac['Z'])
    m.box((-0.56, 0.6, 2.05), (0.56, 0.72, 2.17), lac['X'])
    m.lathe([(0, 0), (0.15, 0), (0.15, 0.03), (0, 0.03)], gilt, n=10, smooth=False, M=T(0, 0.625, 1.66) @ turn(90, 'X'))
    for x0, x1, dy in ((-1.9, -0.67, -0.16), (-0.65, 0.65, 0), (0.67, 1.9, -0.16)):  # the screen, its wings set forward
        a, b = Vector((x0, 1.2 + (dy if x0 < -1 else 0), 0)), Vector((x1, 1.2 + (dy if x1 > 1 else 0), 0))
        d = b - a
        M = Matrix.Translation(a) @ Matrix.Rotation(math.atan2(d.y, d.x), 4, 'Z')
        l = d.length
        m.box((0, -0.04, 0.55), (l, 0.04, 2.75), lac['X'], M=M)
        m.box((0.09, -0.05, 0.75), (l - 0.09, 0.0, 2.62), paint('Screen', '#2f4650'), M=M)
        for x in (0.04, l - 0.04):
            m.box((x - 0.045, -0.06, 0.4), (x + 0.045, 0.06, 2.88), lac['Z'], M=M, skip=('bottom',))
        for j in range(3):  # waves, row over row
            c = int(l / 0.4)
            for k in range(c):
                cx, z = 0.12 + (l - 0.24) * (k + 0.5) / c, 0.8 + 0.27 * j
                arc = [(cx + 0.17 * math.cos(a), -0.055, z + 0.17 * math.sin(a)) for a in (math.pi * q / 5 for q in range(6))]
                m.add(arc, [tuple(range(6))], paint('Wave', '#6d8f96' if (j + k) % 2 else '#4d707a'), smooth=False, M=M, hint=(0, -1, 0))
    m.lathe([(0, 0), (0.27, 0), (0.27, 0.02), (0, 0.02)], paint('Moon', '#c9c2a4'), n=12, smooth=False, M=T(0, 1.155, 2.32) @ turn(90, 'X'))


def kneel_stone(m, rnd):
    """A flat stone before the judge's seat, two hollows worn in it by knees."""
    st, worn = paint('Kneel', '#6f7478', True), paint('KneelWorn', '#8b9093')
    m.taper((0, 0), -0.15, 0.13, (0.84, 0.62), (0.76, 0.54), st, skip=('bottom',))
    for x in (-0.17, 0.17):
        ring = [(x + 0.105 * math.cos(a), 0.03 + 0.17 * math.sin(a), 0.133) for a in (2 * math.pi * k / 8 for k in range(8))]
        m.add(ring + [(x, 0.03, 0.131)], [(k, (k + 1) % 8, 8) for k in range(8)], worn, smooth=False, hint=(0, 0, 1))


def candle_rack(m, rnd):
    """Tallow candles hung in pairs over rods to set, two rods still bare, a drip tray beneath."""
    w, wax, wick = P.timber('#5d5142'), paint('Tallow', '#e2d6b4'), paint('Wick', '#8d8468')
    for x in (-1.02, 1.02):
        for y in (-0.32, 0.32):
            m.strut((x, y, -0.05), (x, y * 0.5, 1.68), 0.07, 0.07, w['Z'])
        for z in (0.25, 1.0, 1.58):
            m.box((x - 0.03, -0.34 + 0.1 * z, z - 0.035), (x + 0.03, 0.34 - 0.1 * z, z + 0.035), w['Y'])
    m.box((-1.0, -0.03, 0.22), (1.0, 0.03, 0.28), w['X'])
    m.box((-0.9, -0.22, 0.05), (0.9, 0.22, 0.09), iron())
    for z, rods in ((1.6, (-0.13, 0.13)), (1.03, (-0.17, 0.17))):
        for q, y in enumerate(rods):
            P.pole(m, (-1.08, y, z + 0.03), (1.08, y, z + 0.03), 0.018, w['X'], n=4)
            if z < 1.5 and q == 1:
                continue
            for k in range(9):
                x = -0.84 + 0.21 * k
                if z < 1.5 and k > 5:
                    continue
                h = rnd.uniform(0.3, 0.36)
                m.lathe([(0, z - 0.06 - h), (0.036, z - 0.05 - h), (0.027, z - 0.08), (0, z - 0.05)], wax, n=6, smooth=False, M=T(x, y, 0))
                m.box((x - 0.006, y - 0.006, z - 0.06), (x + 0.006, y + 0.006, z + 0.05), wick, skip=('bottom', 'top'))
    for x, y in ((-0.5, 0.05), (0.2, -0.08), (0.55, 0.06)):
        m.lathe([(0.1, 0.09), (0.05, 0.12), (0, 0.13)], wax, n=7, smooth=False, M=T(x, y, 0))


def _petal(m, M, long, wide, curl, mat, n=4):
    """A petal along +Y from the heart, drawn on both sides; `curl` lifts or drops its end."""
    pts = [(s * wide * math.sin(math.pi * min(0.97, 0.12 + 0.88 * k / n)), long * k / n, curl * (k / n) ** 2 + 0.25 * wide * abs(s)) for k in range(n + 1) for s in (-1, 0, 1)]
    f = [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(n) for j in (0, 1)]
    for s in (1, -1):
        m.add([(x, y, z + 0.0015 * s) for x, y, z in pts], f, mat, smooth=True, M=M, hint=(0, 0, s))


def orchid(m, rnd, which):
    """Two orchids nobody grows in a garden. Mask: broad and pale, with two dark hollows like eyes. Spider: five thread-thin arms, hanging."""
    leaf, stem = paint('OrLeaf', '#4d6b3a', True), paint('OrStem', '#6b7f4a')
    for k in range(4):  # leaves at the foot
        _petal(m, turn(90 * k + rnd.uniform(-20, 20)) @ T(0, 0.01, 0.01) @ turn(28, 'X'), rnd.uniform(0.15, 0.2), 0.028, -0.05, leaf, 3)
    pts = [(0, 0, -0.02), (0.02, 0, 0.15), (0.0, 0, 0.3), (-0.01, -0.05, 0.41)]
    m.tube([(p, 0.007) for p in pts], stem, n=5)
    if which == 'mask':
        M = T(-0.01, -0.06, 0.41) @ turn(78, 'X')
        pale, dark, lip = paint('OrPale', '#e6dcc6'), paint('OrDark', '#4a2236'), paint('OrLip', '#a4486a')
        for a, l, w in ((0, 0.12, 0.05), (72, 0.11, 0.055), (-72, 0.11, 0.055), (140, 0.1, 0.035), (-140, 0.1, 0.035)):
            _petal(m, M @ turn(a), l, w, 0.02, pale)
        _petal(m, M @ T(0, 0, 0.012) @ turn(180), 0.085, 0.034, 0.045, lip)
        for x in (-0.03, 0.03):
            m.lathe([(0.016, 0.018), (0.009, 0.026), (0, 0.022)], dark, n=6, smooth=False, M=M @ T(x, 0.028, 0))
        bud = Vector((0.05, 0.02, 0.33))
        m.tube([((0.0, 0, 0.29), 0.005), (tuple(bud), 0.004)], stem, n=4)
        P.ball(m, tuple(bud), 0.02, pale, n=6, rings=4, squash=(1, 1, 1.4))
    else:
        arm, heart, tip = paint('OrArm', '#7a3b52', True), paint('OrHeart', '#d9b24a'), paint('OrTip', '#c98a9c')
        c = Vector((-0.01, -0.06, 0.41))
        for k in range(5):
            a = 2 * math.pi * k / 5 + 0.3
            d = Vector((math.cos(a), math.sin(a), 0))
            line = [(tuple(c + d * r + UP * z), t) for r, z, t in ((0.0, 0.0, 0.011), (0.055, 0.035, 0.01), (0.1, 0.02, 0.007), (0.125, -0.05, 0.005), (0.13, -0.13 - 0.03 * (k % 3), 0.003))]
            m.tube(line, arm, n=4, cap_end=True)
            P.ball(m, line[-1][0], 0.009, tip, n=5, rings=3)
        P.ball(m, tuple(c + UP * 0.004), 0.024, heart, n=7, rings=4, squash=(1, 1, 0.7))
        _petal(m, T(*c) @ turn(180) @ turn(-40, 'X'), 0.07, 0.024, -0.03, tip)


_OPEN = ()
_HALVES = [((-2.2, -1.2, 0), (-0.75, 1.2, 1.9)), ((-1.9, -0.8, 1.9), (-0.85, 0.8, 2.5)), ((0.8, -1.1, 0), (2.2, 1.2, 1.8)), ((1.0, -0.8, 1.8), (1.9, 0.8, 2.4))]
_SMALL = [
    ('boulderSplit', boulder_split, 5.4, 4.6, _HALVES),
    ('nameNiches', name_niches, 6.3, 0.9, [((-3.0, -0.3, 0), (3.0, 0.4, 3.0))]),
    ('nameStone', name_stone, 1.4, 1.1, [((-0.5, -0.25, 0), (0.55, 0.3, 1.4))]),
    ('boneBench', bone_bench, 3.0, 2.4, [((-1.15, -0.42, 0), (1.15, 0.42, 1.1)), ((-0.2, -1.12, 0), (0.4, -0.58, 0.32))]),
    ('bonesSunkA', lambda m, rnd: bones_sunk(m, rnd, 'A'), 6.4, 4.4, [((x - 0.25, 0.4, 0), (x + 0.4, 1.0, 1.4)) for x in (-2.0, 0.0, 1.9)]),
    ('bonesSunkB', lambda m, rnd: bones_sunk(m, rnd, 'B'), 5.8, 3.0, [((-2.4, -0.45, 0), (1.0, 0.5, 0.6))]),
    ('sailFrame', sail_frame, 7.0, 3.2, [((-3.25, -0.8, 0), (-2.95, 1.35, 2.0)), ((2.95, -0.8, 0), (3.25, 1.35, 2.0)), ((-2.7, -0.4, 0.9), (2.7, 0.3, 4.1)), ((1.3, -1.25, 0), (1.7, -0.85, 0.4))]),
    ('salvageRaft', salvage_raft, 6.8, 4.9, [((-3.1, -2.3, -0.2), (3.1, 2.3, 0.33)), ((-2.6, 0.9, 0.33), (-1.4, 1.85, 0.97)), ((-1.3, 0.05, 0.33), (0, 0.75, 1.1)), ((-2.35, -1.5, 0.33), (-1.55, -0.45, 0.95)), ((1.6, 1.2, 0.33), (2.2, 1.8, 0.98))]),
    ('bridleInSand', bridle, 0.9, 0.7, _OPEN),
    ('judgeSeat', judge_seat, 5.0, 3.6, [((-2.5, -1.45, -0.3), (2.5, 1.5, 0.4)), ((-0.9, -1.75, -0.3), (0.9, -1.4, 0.2)), ((-1.3, -0.95, 0.4), (1.3, -0.3, 1.25)), ((-0.45, 0.1, 0.4), (0.45, 0.72, 2.1)), ((-1.95, 1.0, 0.4), (1.95, 1.3, 2.8))]),
    ('kneelStone', kneel_stone, 0.9, 0.7, _OPEN),
    ('candleRack', candle_rack, 2.3, 0.9, [((-1.08, -0.34, 0), (1.08, 0.34, 1.65))]),
    ('orchidMask', lambda m, rnd: orchid(m, rnd, 'mask'), 0.5, 0.5, _OPEN),
    ('orchidSpider', lambda m, rnd: orchid(m, rnd, 'spider'), 0.5, 0.5, _OPEN),
]
_LAND = [('cliffTemple', cliff_temple, 17.6, 11.4), ('lesserHallB', lesser_hall_b, 16.6, 17.6), ('gateStairBroken', gate_stair, 13.4, 10.6), ('cragCut', crag_cut, 11.8, 7.8),
         ('cliffWalk', cliff_walk, 12.2, 3.0), ('cliffWalkOpen', lambda spec, lod: cliff_walk(spec, lod, wall=False), 12.2, 3.0), ('ribSands', rib_sands, 66.0, 32.0), ('yardWalk', yard_walk, 7.0, 3.0)]
MAKE = {row[0]: row[1] for row in _SMALL}
STAND = {row[0]: row[1] for row in _LAND}

L.RECIPES['steeps'] = lambda spec, lod=0: STAND[spec['name']](dict(spec, seed=spec['name']), lod)
kits.PROPS['steeps'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = [(name, w, d, {'land': 'steeps'}) for name, _, w, d in _LAND] + [('campTentBlue', 6.4, 6.4, {'land': 'roundTent', 'cloths': ('#d8c7a3', '#3f6486')})]
PROPS = [(name, w, d, {'prop': 'steeps'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
