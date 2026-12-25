"""The second twenty pieces of the finish checklist: what Azure Foothills, Willowmere, Blackwind Marsh, Red Dust and Ember Wastes ask for
(prep/KIT-D2.md). A set of its own (--set byways), so no sheet and no model that stands changes.

Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  boardwalkGap  one length of the marsh's walk (mire.boardwalk): 4 m along Y, its boards at zero, its posts in the water.
  postBitten, ropeIntoWater  zero is the ground or the bank; the rope goes over the edge to -Y and down.
  wallMarks     zero is the wall's face, in the middle of the marks.
  slagChannel   runs along X, and is open at both ends: its glow comes in at -X and goes out over the basin's lip at +X (slagBasin, 5.5 m on).
  streetShade   spans a street that runs along Y.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import country as C
import hotworks as H
import mire
from wayside import MOSS, T, UP, bark, grid, iron, lump, turn

ASH, CLAY, STONE_RED = '#6b665e', '#a08a6c', '#a5745a'


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='by' + tag + hexcol.lstrip('#'), bands=bands)


def sheet(m, pts, mat, look):
    """A flat piece seen from both sides."""
    n = Vector(look).normalized()
    for s in (1, -1):
        m.add([Vector(p) + n * 0.004 * s for p in pts], [tuple(range(len(pts)))], mat, smooth=False, hint=tuple(n * s))


def rope(m, pts, r=0.02, n=5, tone='#b39a6c'):
    m.tube([(p, r) for p in pts], paint('Rope', tone), n=n, cap_start=True, cap_end=True)


# -- an old sitter's traces (Azure, the hermit's cave) ----------------------------------------------------------------------

def seat_hollow(m, rnd):
    """A slab somebody sat on for so long that it is worn: two knees and a seat, polished darker than the stone."""
    n, stone, worn = 22, paint('Slab', '#8b887d', True), paint('Worn', '#6f6c64')
    edge = [(0.6 * math.cos(2 * math.pi * k / n) * (1 + 0.05 * math.sin(3.1 * k)), 0.5 * math.sin(2 * math.pi * k / n) * (1 + 0.06 * math.cos(2.3 * k))) for k in range(n)]

    def deep(x, y):
        return sum(d * math.exp(-(((x - a) / r) ** 2 + ((y - b) / q) ** 2)) for a, b, r, q, d in ((0, 0.12, 0.2, 0.16, 0.075), (-0.24, -0.14, 0.15, 0.12, 0.06), (0.24, -0.14, 0.15, 0.12, 0.06)))
    rows = [[(x * f, y * f, 0.1 - (0.012 if f == 1 else 0) - deep(x * f, y * f)) for x, y in edge] for f in (1, 0.88, 0.7, 0.5, 0.28)]
    v = [(x * 1.02, y * 1.02, -0.05) for x, y in edge] + [p for r in rows for p in r] + [(0, 0, 0.1 - deep(0, 0))]
    ring = lambda j: [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
    m.add(v, ring(0), stone, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    m.add(v, ring(1) + ring(2), stone, hint=(0, 0, 1))
    m.add(v, ring(3) + ring(4) + [(5 * n + k, 5 * n + (k + 1) % n, 6 * n) for k in range(n)], worn, hint=(0, 0, 1))


def wall_marks(m, rnd):
    """Days counted on a wall in strokes, five and five, the last hand unfinished."""
    cut = paint('Cut', '#4a463f')
    for row in range(4):
        for hand in range(5):
            if row == 3 and hand > 2:
                continue
            x0, z0 = -0.52 + 0.215 * hand + rnd.uniform(-0.012, 0.012), 0.3 - 0.2 * row + rnd.uniform(-0.01, 0.01)
            if row == 0 and hand > 3:
                continue
            strokes = [((0.036 * k + rnd.uniform(-0.005, 0.005), 0.06), (0.036 * k + rnd.uniform(-0.009, 0.009), -0.06)) for k in range(4)]
            if row == 3 and hand == 2:
                strokes = strokes[:2]
            else:
                strokes.append(((-0.02, -0.035), (0.128, 0.04)))
            for a, b in strokes:
                p, q = Vector((x0 + a[0], 0, z0 + a[1])), Vector((x0 + b[0], 0, z0 + b[1]))
                s = (q - p).cross(Vector((0, 1, 0))).normalized() * 0.006
                m.add([p - s * 0.4 - Vector((0, 0.006, 0)), p + s - Vector((0, 0.006, 0)), q + s * 0.5 - Vector((0, 0.006, 0)), q - s * 0.5 - Vector((0, 0.006, 0))], [(0, 1, 2, 3)], cut, smooth=False, hint=(0, -1, 0))


# -- along the black water (Willowmere, the Marsh) ----------------------------------------------------------------------------

def boardwalk_gap(m, rnd):
    """A length of the walk with its boards gone on one side. Two long planks somebody laid over the hole are the sound way across."""
    wood, post, fresh = P.timber(mire.DECK), P.timber(mire.POST), paint('Fresh', '#a98a5c', True)
    for i in range(13):
        y = -2.06 + 4.12 * (i + 0.5) / 13
        lo, hi = -1.3 - rnd.uniform(0, 0.07), 1.3 + rnd.uniform(0, 0.07)
        if 4 <= i <= 8:  # broken off short at the left, or gone
            if i in (5, 7):
                continue
            hi = {4: 0.35, 6: -0.75, 8: 0.1}[i]
            m.add([(hi, y - 0.15, -0.07), (hi, y + 0.14, -0.07), (hi, y + 0.14, 0), (hi, y - 0.15, 0), (hi + 0.3, y - 0.06, -0.05), (hi + 0.16, y + 0.1, -0.03)],
                  [(0, 1, 2, 3), (0, 3, 4), (0, 4, 3), (1, 5, 2), (1, 2, 5)], wood['X'], smooth=False, hint=lambda c: Vector((0.4, 0, 1)))
        m.box((lo, y - 0.15, -0.07), (hi, y + 0.145, rnd.uniform(-0.012, 0)), wood['X'], M=turn(rnd.uniform(-0.8, 0.8)))
    for s in (-1, 1):
        if s < 0:
            m.box((s * 0.95 - 0.08, -2.02, -0.26), (s * 0.95 + 0.08, 2.02, -0.07), wood['Y'])
        else:  # this beam has gone in the middle and hangs into the water
            m.box((0.87, -2.02, -0.26), (1.03, -0.72, -0.07), wood['Y'])
            m.box((0.87, 1.0, -0.26), (1.03, 2.02, -0.07), wood['Y'])
            m.strut((0.95, 0.98, -0.2), (0.8, -0.35, -1.25), 0.15, 0.17, wood['Y'])
        for y in (-1.75, 1.75):
            m.lathe([(0.13, -4.6), (0.11, 0.16)], post['Z'], n=7, M=T(s * 1.32, y, 0) @ turn(s * 1.7, 'Y'))
    for y in (-1.75, 1.75):
        m.box((-1.45, y - 0.09, -0.42), (1.45, y + 0.09, -0.26), wood['X'])
    for x, a in ((-0.92, 0.6), (-0.6, -0.8)):  # the two planks
        m.box((x - 0.145, -1.35, 0.0), (x + 0.145, 1.4, 0.05), fresh, M=turn(a))
        for y in (-1.2, 1.25):
            m.box((x - 0.02, y - 0.02, 0.05), (x + 0.02, y + 0.02, 0.062), iron())
    m.box((0.2, -0.5, -0.02), (0.42, 1.3, 0.03), wood['Y'], M=T(0.55, -0.35, -1.15) @ turn(28) @ turn(-9, 'X'))  # a board afloat below


def trap_broken(m, rnd):
    """An eel trap of split cane, trodden flat at one end, its mouth burst open."""
    cane, dark = P.flat('#a08a55', name='byCane'), paint('CaneOld', '#7d6b43')
    n = 12
    stations = [(-0.66, 0.2), (-0.4, 0.27), (-0.1, 0.28), (0.2, 0.27), (0.45, 0.23)]
    at = lambda k, j: Vector((stations[j][0], stations[j][1] * math.cos(2 * math.pi * k / n), max(0.015, (0.05 + stations[j][1] * (1 + math.sin(2 * math.pi * k / n))) * (0.4 + 0.15 * j if j < 4 else 1))))
    for k in range(n):
        if k in (1, 2, 3):  # torn along the top
            m.tube([(at(k, 0), 0.009), (at(k, 1) + UP * 0.02, 0.009), (at(k, 1) + Vector((0.12, 0.05 * (k - 2), 0.22)), 0.006)], dark, n=3, cap_end=True)
            continue
        m.tube([(at(k, j), 0.013) for j in range(5)], cane if k % 3 else dark, n=3)
    for j in (0, 2, 4):
        ks = range(4, 14) if j == 2 else range(n + 1)
        m.tube([(at(k % n, j), 0.016) for k in ks], dark, n=3)
    skin = paint('Weave', '#8c7644')
    for s in (1, -1):  # the weave still holds along its underside
        v = [at(k, j) + Vector((0, 0.004 * s * math.cos(2 * math.pi * k / n), 0.004 * s * math.sin(2 * math.pi * k / n))) for j in range(1, 5) for k in range(5, 12)]
        m.add(v, [(7 * j + k, 7 * j + k + 1, 7 * j + k + 8, 7 * j + k + 7) for j in range(3) for k in range(6)], skin, smooth=False, hint=lambda c, s=s: Vector((0, c.y, c.z - 0.3)) * s)
    for k in range(8):  # the funnel that let them in, knocked out and lying by it
        a = 2 * math.pi * k / 8
        A = T(0.76, -0.24, 0.2) @ turn(-35) @ turn(80, 'Y')
        m.tube([(A @ Vector((0.19 * math.cos(a), 0.19 * math.sin(a), 0)), 0.009), (A @ Vector((0.05 * math.cos(a), 0.05 * math.sin(a), 0.3)), 0.007)], cane, n=3)
    m.lathe([(0.18, -0.012), (0.2, 0), (0.18, 0.012)], dark, n=10, loop=True, M=A)
    rope(m, [(-0.66, 0.0, 0.1), (-0.8, 0.12, 0.03), (-0.72, 0.36, 0.02), (-0.45, 0.42, 0.02), (-0.35, 0.36, 0.015)], 0.012, 4)


def rope_into_water(m, rnd):
    """A mooring stake pulled askew, and a rope that runs tight from it over the bank and down. Nobody says to what."""
    M = T(0, 0.5, 0) @ turn(17, 'X')
    m.lathe([(0.1, -0.5), (0.085, 0.62), (0.05, 0.68), (0, 0.69)], P.timber('#5e3d22')['Z'], n=8, M=M)
    knot = M @ Vector((0, 0, 0.36))
    for k in range(3):
        m.lathe([(0.088, -0.02), (0.125, 0), (0.088, 0.02)], paint('Rope', '#b39a6c'), n=9, loop=True, M=M @ T(0, 0, 0.32 + 0.045 * k) @ turn(5 * (k - 1), 'X'))
    rope(m, [knot + Vector((0.03, -0.1, 0)), (0.03, 0.2, 0.24), (0.02, 0.0, 0.13), (0.01, -0.2, 0.055), (0.0, -0.36, 0.03), (-0.01, -0.5, -0.02), (-0.015, -0.6, -0.14), (-0.02, -0.7, -0.38), (-0.03, -0.8, -0.72), (-0.03, -0.86, -1.1)], 0.026, 5)
    rope(m, [knot + Vector((0.1, 0.02, 0)), (0.2, 0.52, 0.06), (0.36, 0.62, 0.03), (0.46, 0.44, 0.03), (0.3, 0.34, 0.035), (0.24, 0.5, 0.05), (0.38, 0.55, 0.06)], 0.02, 5)
    for a, b, h in ((-0.2, 0.3, 0.05), (0.18, 0.72, 0.06)):
        lump(m, rnd, (a, b, 0), (0.13, 0.1, h), paint('Mud', '#5f5240'), n=6, rings=2)


def post_bitten(m, rnd):
    """A ferry post as thick as a leg, bitten through: two bows of tooth marks, pale wood, the head hanging by a strip."""
    wood, pale = P.timber('#5e3d22')['Z'], paint('Raw', '#c9ab7c')
    n, r = 14, 0.17
    high = lambda a: 0.92 + 0.11 * abs(math.sin(2.5 * a)) + 0.16 * math.cos(a)
    v = [(r * 1.08 * math.cos(2 * math.pi * k / n), r * 1.08 * math.sin(2 * math.pi * k / n), -0.6) for k in range(n)]
    v += [(r * math.cos(a), r * math.sin(a), high(a)) for a in (2 * math.pi * k / n for k in range(n))]
    v += [(r * 0.55 * math.cos(a), r * 0.55 * math.sin(a), high(a) - 0.1 + 0.07 * (k % 2)) for k, a in enumerate(2 * math.pi * k / n for k in range(n))] + [(0.02, 0, 0.86)]
    m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], wood, hint=lambda c: Vector((c.x, c.y, 0)))
    m.add(v, [(n + k, n + (k + 1) % n, 2 * n + (k + 1) % n, 2 * n + k) for k in range(n)] + [(2 * n + k, 2 * n + (k + 1) % n, 3 * n) for k in range(n)], pale, smooth=False, hint=(0, 0, 1))
    deep = paint('Gouge', '#2c2019')
    for a, z, long_, w in ((-2.45, 0.74, 0.17, 0.02), (-1.95, 0.7, 0.3, 0.032), (-1.4, 0.72, 0.22, 0.026), (-0.8, 0.76, 0.33, 0.03), (-0.35, 0.8, 0.14, 0.018), (2.3, 0.7, 0.24, 0.028)):  # raked down by teeth
        for out, f, mat in ((1.03, 1.0, pale), (1.05, 0.55, deep)):
            pts = [(-w * f, z), (0, z + 0.05 * f), (w * f, z), (0.3 * w, z - long_ * f)]
            ring = [Vector((r * out * math.cos(a + q / r), r * out * math.sin(a + q / r), h)) for q, h in pts]
            m.add(ring, [(0, 1, 2, 3)], mat, smooth=False, hint=(math.cos(a), math.sin(a), 0))
    H_ = T(0.2, 0.02, 1.02) @ turn(128, 'Y')  # the head, tipped over and down
    m.lathe([(0.02, -0.1), (r * 0.7, 0.0), (r, 0.12), (r, 0.6), (r * 1.18, 0.62), (r * 1.18, 0.72), (r * 0.6, 0.8), (0, 0.8)], wood, n=10, M=H_, sharp_rings=(2, 3, 4, 5))
    m.lathe([(0, -0.14), (r * 0.72, 0.005)], pale, n=7, M=H_, smooth=False, hint=tuple(H_.to_3x3() @ Vector((0, 0, -1))))
    m.add([(r * 0.9, -0.06, 0.7), (r * 0.9, 0.06, 0.72), (0.27, 0.05, 1.03), (0.27, -0.05, 1.02), (r * 1.12, -0.05, 0.7), (r * 1.12, 0.05, 0.72), (0.32, 0.04, 0.99), (0.32, -0.04, 0.98)],
          [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7), (0, 4, 5, 1)], pale, smooth=False)
    m.lathe([(r + 0.005, 0.2), (r + 0.03, 0.22), (r + 0.03, 0.27), (r + 0.005, 0.29)], paint('Rope', '#b39a6c'), n=10, loop=True)


# -- cages by the reed gates (the Marsh). Empty, both ----------------------------------------------------------------------------

def _gibbet(m, high, foot=0.16):
    """A post with an arm to -Y and a brace; where the chain hangs."""
    wood = P.timber('#50351f')
    m.box((-0.1, 0.4, -0.8), (0.1, 0.6, high), wood['Z'], skip=('bottom',))
    m.box((-0.075, -0.42, high - 0.32), (0.075, 0.72, high - 0.15), wood['Y'])
    m.strut((0, 0.42, high - 1.05), (0, -0.12, high - 0.33), 0.09, 0.1, wood['Z'])
    for k, (x, y) in enumerate(((0.2, 0.42), (-0.2, 0.55), (0.03, 0.72), (-0.05, 0.3))):
        lump(m, random.Random(k), (x, y, 0), (foot, foot * 0.85, 0.13), paint('Foot', '#6f776f'), n=6, rings=2)
    return Vector((0, -0.28, high - 0.32))


def _chain(m, top, low):
    fe, n = iron(), max(2, round((top.z - low.z) / 0.085))
    for k in range(n):
        z = top.z - (k + 0.5) * (top.z - low.z) / n
        a, b = (0.022, 0.008) if k % 2 else (0.008, 0.022)
        m.box((top.x - a, top.y - b, z - 0.05), (top.x + a, top.y + b, z + 0.05), fe)


def cage_wicker(m, rnd):
    top = _gibbet(m, 3.3)
    wick, dark = P.flat('#9a8250', name='byWicker'), paint('CaneOld', '#7d6b43')
    A = T(0, top.y, 1.45) @ turn(4, 'X')
    prof = [(0.36, 0.0), (0.46, 0.5), (0.34, 1.02), (0.06, 1.2)]
    m.lathe([(0, 0), (0.37, 0), (0.37, 0.05), (0, 0.05)], dark, n=12, M=A, sharp_rings=True)
    n = 16
    for k in range(n):
        a = 2 * math.pi * k / n
        if k in (11, 12, 13):  # the way in stands open
            m.tube([(A @ Vector((r * math.cos(a), r * math.sin(a), z)), 0.013) for r, z in [(0.44, 0.72)] + prof[2:]], wick, n=3)
            continue
        m.tube([(A @ Vector((r * math.cos(a), r * math.sin(a), z)), 0.013) for r, z in prof], wick, n=3)
    for r, z in ((0.425, 0.3), (0.42, 0.72), (0.35, 1.02)):
        ks = [k for k in range(17)] if z != 0.3 else [k for k in range(14, 28)]
        m.tube([(A @ Vector((r * math.cos(2 * math.pi * k / 16), r * math.sin(2 * math.pi * k / 16), z)), 0.019) for k in ks], dark, n=3)
    door = A @ T(0.45 * math.cos(2 * math.pi * 14 / 16), 0.45 * math.sin(2 * math.pi * 14 / 16), 0) @ turn(-20)
    for x in (0.02, 0.12, 0.22, 0.32):
        m.tube([(door @ Vector((x, -0.02, 0.06)), 0.012), (door @ Vector((x, -0.02, 0.68)), 0.012)], wick, n=3)
    for z in (0.08, 0.37, 0.66):
        m.tube([(door @ Vector((0, -0.02, z)), 0.015), (door @ Vector((0.34, -0.02, z)), 0.015)], dark, n=3, cap_end=True)
    rope(m, [A @ Vector((0, 0, 1.18)), (0, top.y, top.z + 0.02)], 0.022, 5)


def cage_iron(m, rnd):
    top = _gibbet(m, 3.5)
    fe, rust = iron(), P.flat('#6b4130', name='byRust')
    A = T(0, top.y, 1.35) @ turn(-3, 'X') @ turn(12)
    w = 0.38
    for z in (0, 0.62, 1.2):
        for s in (-1, 1):
            if not (z == 0.62 and s < 0):
                m.box((-w - 0.02, s * w - 0.02, z), (w + 0.02, s * w + 0.02, z + 0.05), rust, M=A)
            m.box((s * w - 0.02, -w, z), (s * w + 0.02, w, z + 0.05), rust, M=A)
    m.box((-w, -w, 0.0), (w, w, 0.025), rust, M=A)
    for k in range(5):
        q = -w + 2 * w * k / 4
        m.box((q - 0.012, w - 0.012, 0), (q + 0.012, w + 0.012, 1.22), fe, M=A)
        for s in (-1, 1):
            m.box((s * w - 0.012, q - 0.012, 0), (s * w + 0.012, q + 0.012, 1.22), fe, M=A)
        m.strut(tuple(A @ Vector((q, -w if k % 2 else w, 1.22))), tuple(A @ Vector((0, 0, 1.5))), 0.02, 0.02, fe)
    D = A @ T(w, -w, 0) @ turn(62)  # its door hangs open
    for x in (-0.03, -0.27, -0.5, -0.73):
        m.box((x - 0.012, -0.012, 0.07), (x + 0.012, 0.012, 1.18), fe, M=D)
    for z in (0.08, 0.6, 1.14):
        m.box((-0.75, -0.018, z), (0, 0.018, z + 0.045), rust, M=D)
    _chain(m, top, A @ Vector((0, 0, 1.46)))


# -- the six trades of Red Dust, a post at each gate --------------------------------------------------------------------------------

def _trade(m, cloth, emblem, crown):
    """A post on a stone foot with its trade's colour hung from an arm; the sign of the trade is sewn on, and stands on the post's head."""
    wood, y = P.timber('#663f20'), -0.01
    m.taper((0, 0), -0.2, 0.32, (0.5, 0.5), (0.38, 0.38), P.flat(STONE_RED, name='byFoot', bands=True), skip=('bottom',))
    m.box((-0.075, -0.075, 0.3), (0.075, 0.075, 2.98), wood['Z'], skip=('bottom',))
    m.box((-0.5, -0.19, 2.6), (0.5, -0.11, 2.68), wood['X'])
    m.box((-0.04, -0.16, 2.61), (0.04, 0, 2.67), wood['Y'])
    dye, edge = paint('Cloth', cloth), paint('Cloth', P.shade(cloth, 0.6))
    wave = lambda u, v: -0.15 + 0.035 * v * math.sin(3.4 * u + 2.2 * v)
    for s in (1, -1):
        grid(m, 4, 5, lambda u, v: (-0.43 + 0.86 * u, wave(u, v) + 0.004 * s, 2.64 - 1.45 * v - 0.1 * v * (1 - abs(2 * u - 1))), dye, hint=(0, s, 0))
        for z0 in (0.07, 0.86):
            grid(m, 4, 1, lambda u, v: (-0.43 + 0.86 * u, wave(u, z0 + 0.05 * v) + 0.009 * s, 2.64 - 1.45 * (z0 + 0.05 * v) - 0.1 * (z0 + 0.05 * v) * (1 - abs(2 * u - 1))), edge, hint=(0, s, 0))
        for shape in emblem:
            pts = [(x, wave((x + 0.43) / 0.86, (2.64 - z) / 1.45) + 0.014 * s, z) for x, z in ((a, 1.93 + b) for a, b in shape)]
            m.add(pts, [tuple(range(len(pts)))], paint('Sewn', '#eadfc2'), smooth=False, hint=(0, s, 0))
    m.box((-0.2, -0.2, 2.98), (0.2, 0.2, 3.04), wood['X'])
    crown(m, T(0, 0, 3.04))


def _box(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def trade_salt(m, rnd):
    _trade(m, '#5b7f8c', [[(-0.27, -0.2), (0.27, -0.2), (0.12, 0.08), (0, 0.24), (-0.12, 0.08)]], lambda m, A: m.lathe([(0.17, 0), (0.12, 0.1), (0.05, 0.25), (0, 0.3)], paint('Salt', '#ece8de'), n=9, M=A, smooth=False))


def trade_cinnabar(m, rnd):
    red = kit.painted('byCinnabar', '#b8302a', scale=5, depth=0.12, rough=0.4)

    def crown(m, A):
        for x, y, h, lean in ((0, 0, 0.36, 4), (0.09, 0.05, 0.22, 24), (-0.09, 0.02, 0.24, -22), (0.01, -0.1, 0.18, 8)):
            m.lathe([(0.06, 0), (0.07, h * 0.6), (0, h)], red, n=5, M=A @ T(x, y, -0.01) @ turn(lean, 'Y'), smooth=False)
    _trade(m, '#8c2f28', [[(0, -0.27), (0.13, -0.04), (0, 0.24), (-0.13, -0.04)], [(0.17, -0.2), (0.25, -0.09), (0.18, 0.05), (0.13, -0.06)], [(-0.17, -0.2), (-0.25, -0.09), (-0.18, 0.05), (-0.13, -0.06)]], crown)


def trade_brick(m, rnd):
    fired = [paint('Brick', c) for c in ('#a5563a', '#8f4a34')]

    def crown(m, A):
        for x, y, z, t in ((-0.09, 0, 0, 90), (0.09, 0, 0, 90), (0, 0.07, 0.085, 0), (0, -0.09, 0.085, 0), (0, 0, 0.17, 72)):
            m.box((-0.15, -0.07, 0), (0.15, 0.07, 0.08), fired[int(z * 20) % 2], M=A @ T(x, y, z) @ turn(t))
    _trade(m, '#c08a4a', [_box(-0.27, -0.2, -0.015, -0.08), _box(0.015, -0.2, 0.27, -0.08), _box(-0.135, -0.05, 0.135, 0.07), _box(-0.27, -0.05, -0.165, 0.07), _box(0.165, -0.05, 0.27, 0.07), _box(-0.27, 0.1, -0.015, 0.22), _box(0.015, 0.1, 0.27, 0.22)], crown)


def trade_cloth(m, rnd):
    def crown(m, A):
        for x, z, tone in ((-0.095, 0.085, '#3f5873'), (0.095, 0.085, '#c9a24a'), (0, 0.245, '#a03a2e')):
            m.lathe([(0, -0.2), (0.085, -0.2), (0.085, 0.2), (0, 0.2)], paint('Bolt', tone), n=9, M=A @ T(x, 0, z) @ turn(90, 'X'), sharp_rings=True)
            m.lathe([(0, -0.215), (0.025, -0.215), (0.025, 0.215), (0, 0.215)], paint('Sewn', '#eadfc2'), n=6, M=A @ T(x, 0, z) @ turn(90, 'X'), sharp_rings=True)
    _trade(m, '#5a4a78', [[(-0.25 + 0.17 * k + dx, z) for dx, z in ((0, 0.24), (0.12, 0.24), (0.15, 0.08), (0.12, -0.06), (0.15, -0.23), (0.03, -0.23), (0, -0.06), (0.03, 0.08))] for k in range(3)], crown)


def trade_ore(m, rnd):
    def crown(m, A):
        for x, y, s in ((-0.08, 0.03, 0.13), (0.09, 0.05, 0.11), (0.03, -0.1, 0.1), (0, 0.01, 0.12)):
            lump(m, rnd, (x, y, 0.06 + (0.13 if x == 0 else 0)), (s, s * 0.9, s), paint('Ore', '#4d5560' if x else '#b08a4c'), n=6, rings=2, M=A)
    hexa = [(0.22 * math.cos(math.radians(a)), 0.22 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
    _trade(m, '#4b5648', [[hexa[k], hexa[(k + 1) % 6], (0.62 * hexa[(k + 1) % 6][0], 0.62 * hexa[(k + 1) % 6][1]), (0.62 * hexa[k][0], 0.62 * hexa[k][1])] for k in range(6)] + [[(0.4 * a, 0.4 * b) for a, b in hexa]], crown)


def trade_grain(m, rnd):
    straw = paint('Straw', '#d0aa55')

    def crown(m, A):
        m.lathe([(0.1, 0), (0.05, 0.16), (0.15, 0.36), (0.09, 0.42), (0, 0.43)], straw, n=9, M=A, smooth=False)
        m.lathe([(0.055, 0.135), (0.075, 0.16), (0.055, 0.185)], paint('Cloth', '#a03a2e'), n=8, loop=True, M=A)
    ear = [[(-0.012, -0.27), (0.012, -0.27), (0.012, 0.2), (-0.012, 0.2)], [(0, 0.13), (0.045, 0.2), (0, 0.29), (-0.045, 0.2)]]
    ear += [[(s * 0.018, z), (s * 0.1, z + 0.03), (s * 0.13, z + 0.13), (s * 0.04, z + 0.09)] for s in (-1, 1) for z in (-0.12, -0.02, 0.08)]
    _trade(m, '#7d7a34', ear, crown)


def money_front(m, rnd):
    """The money changer's: a barred window over a counter, a pair of scales, coins on strings, and a great coin over all. Its back stands to a wall."""
    wood, dark, brass, fe = P.timber('#6a4a32'), P.timber(P.WOOD_DARK), P.flat(P.BRASS, name='kitGilt'), iron()
    x, back, front = 1.85, 0.85, -0.55
    m.box((-x - 0.1, -0.95, -0.4), (x + 0.1, back + 0.05, 0.12), P.stone(0.7, 0.3, hexcol='#a08a78'), skip=('bottom',))
    for px in (-x, x):
        for py in (front, back - 0.08):
            m.box((px - 0.08, py - 0.08, 0.12), (px + 0.08, py + 0.08, 2.55), dark['Z'], skip=('bottom',))
    m.box((-x, back - 0.06, 0.12), (x, back, 3.0), P.planked('#6e5236'), skip=('bottom',))
    for s in (-1, 1):
        a, b = sorted((s * x - 0.03, s * x + 0.03))
        m.box((a, front, 0.12), (b, back, 2.5), P.planked('#6e5236'), skip=('bottom',))
    m.box((-x, front - 0.03, 0.12), (x, front + 0.03, 1.02), P.planked('#5f452f'), skip=('bottom',))
    m.box((-x - 0.05, front - 0.32, 1.02), (x + 0.05, front + 0.3, 1.1), wood['X'])
    m.box((-x - 0.12, front - 0.09, 2.4), (x + 0.12, front + 0.09, 2.58), dark['X'])
    m.box((-0.95, front - 0.05, 1.1), (-0.86, front + 0.05, 2.4), dark['Z'])
    for k in range(13):  # the bars, but for a hatch to pass money through
        q = -0.86 + (x + 0.78) * (k + 1) / 14
        m.box((q - 0.016, front - 0.016, 1.38 if 5 <= k <= 7 else 1.1), (q + 0.016, front + 0.016, 2.4), fe)
    for z in (1.38, 1.9):
        m.box((-0.86, front - 0.022, z - 0.02), (x - 0.08, front + 0.022, z + 0.02), fe)
    m.box((-x + 0.05, front + 0.35, 1.02), (x - 0.05, front + 0.38, 2.42), P.flat('#2f2822', name='byInside'))  # dark behind the bars
    # the scales, on the open end of the counter
    sx, sy, z = -1.38, front - 0.08, 1.1
    m.lathe([(0.11, 0), (0.09, 0.03), (0.02, 0.06), (0.018, 0.52), (0.035, 0.55), (0, 0.58)], brass, n=8, M=T(sx, sy, z))
    m.strut((sx - 0.3, sy, z + 0.52), (sx + 0.3, sy, z + 0.46), 0.022, 0.022, brass)
    for s, h in ((-1, 0.52), (1, 0.46)):
        p = Vector((sx + s * 0.29, sy, z + h))
        for a in (0, 120, 240):
            m.tube([(p, 0.004), (p + Vector((0.1 * math.cos(math.radians(a)), 0.1 * math.sin(math.radians(a)), -0.3)), 0.004)], brass, n=3)
        m.lathe([(0, -0.335), (0.07, -0.32), (0.115, -0.295), (0, -0.315)], brass, n=8, M=T(*p))
    m.lathe([(0.03, 0), (0.04, 0.03), (0.02, 0.05), (0, 0.05)], brass, n=6, M=T(sx + 0.29, sy, z + 0.14))
    # strings of coins from the beam
    for k, (q, long_) in enumerate(((-1.62, 0.36), (-1.5, 0.5), (-1.24, 0.44), (-1.12, 0.3))):
        m.box((q - 0.006, front - 0.156, 2.4 - long_), (q + 0.006, front - 0.144, 2.42), paint('Cloth', '#a03a2e'))
        m.lathe([(0.03, -long_), (0.042, -long_ + 0.03), (0.042, -0.08), (0.03, -0.05)], brass, n=6, M=T(q, front - 0.15, 2.4))
        for j in (1, 3):
            m.lathe([(0.043, 0), (0.05, 0.012), (0.043, 0.024)], fe, n=6, loop=True, M=T(q, front - 0.15, 2.4 - long_ + 0.02 + (long_ - 0.12) * j / 4))
    m.box((-1.75, front - 0.18, 2.42), (-1.0, front - 0.08, 2.46), wood['X'])
    # a little roof, falling to the street, and the coin
    A = T(0, 0.05, 2.78) @ turn(17, 'X')
    tile = P.tile_mats('#7a4f3c', '#6a4433', '#7a4f3c', P.WOOD_DARK, P.WOOD_DARK)
    m.box((-x - 0.3, -1.25, 0), (x + 0.3, 1.0, 0.08), tile['tile'], M=A)
    for k in range(11):
        q = -x - 0.22 + (2 * x + 0.44) * k / 10
        m.box((q - 0.04, -1.25, 0.08), (q + 0.04, 1.0, 0.125), tile['ridge'], M=A, skip=('bottom',))
    for s in (-1, 1):
        m.add([(s * x, front, 2.5), (s * x, back, 2.5), (s * x, back, 3.0), (s * x, front, 2.62)], [(0, 1, 2, 3)], P.planked('#6e5236'), smooth=False, hint=(s, 0, 0))
    B = T(0.5, front - 0.98, 2.62)
    m.strut((0.5, front - 0.05, 2.5), (0.5, front - 0.98, 2.98), 0.05, 0.05, dark['Z'])
    m.box((0.49, front - 0.985, 2.9), (0.51, front - 0.975, 3.0), fe)
    n, v = 16, []
    ways = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    for y in (-0.025, 0.025):
        v += [(0.3 * c, y, 0.3 * s) for c, s in ways] + [(0.085 * c / max(abs(c), abs(s)), y, 0.085 * s / max(abs(c), abs(s))) for c, s in ways]
    f = []
    for k in range(n):
        j = (k + 1) % n
        f += [(k, j, n + j, n + k), (2 * n + k, 3 * n + k, 3 * n + j, 2 * n + j), (k, 2 * n + k, 2 * n + j, j), (n + k, n + j, 3 * n + j, 3 * n + k)]
    m.add(v, f, brass, smooth=False, M=B)


def street_shade(m, rnd):
    """Five lengths of faded cloth on ropes over a street, so that people keep to its shade. Poles at both sides, 6.4 m between them."""
    wood, x = P.timber('#94602f'), 3.3
    tones = ('#c9a35c', '#a5583c', '#d8c8a0', '#6f8288', '#b8794a')
    heights = [4.15, 4.35, 4.1, 4.3, 4.2, 4.35]
    ys = [-4.2 + 1.68 * k for k in range(6)]
    for k in (0, 2, 3, 5):
        for s in (-1, 1):
            m.lathe([(0.075, -0.5), (0.055, heights[k] + 0.12), (0, heights[k] + 0.14)], wood['Z'], n=7, M=T(s * x, ys[k], 0))
            lump(m, rnd, (s * x, ys[k], 0), (0.24, 0.24, 0.16), paint('FootRed', STONE_RED), n=7, rings=2)
    for s in (-1, 1):
        rope(m, [(s * x, y, h) for y, h in zip(ys, heights)], 0.018, 3)
    sag = lambda u, a: a * 4 * u * (1 - u)
    for k, (y, h) in enumerate(zip(ys, heights)):
        rope(m, [(-x + 2 * x * u, y, h - sag(u, 0.42)) for u in (0, 0.2, 0.4, 0.6, 0.8, 1)], 0.016, 3)
    for k in range(5):
        y0, y1, h0, h1 = ys[k] + 0.06, ys[k + 1] - 0.1, heights[k], heights[k + 1]
        a, b = (0.06, 0.94) if k % 2 else (0.1, 0.97)
        dye = paint('Shade', tones[k])

        def at(u, v, off):
            q = a + (b - a) * u
            return (-x + 2 * x * q, y0 + (y1 - y0) * v + (0.07 * math.sin(9 * q + k) if v == 1 else 0), h0 + (h1 - h0) * v - sag(q, 0.42) - 0.2 * 4 * v * (1 - v) * (1 + 0.3 * math.sin(6 * q + 2 * k)) + off)
        for s in (1, -1):
            grid(m, 7, 3, lambda u, v: at(u, v, 0.005 * s), dye, hint=(0, 0, s))
        for i in range(3):  # tied to its rope
            q = at((i + 0.5) / 3, 0, 0)
            m.box((q[0] - 0.012, q[1] - 0.08, q[2] - 0.02), (q[0] + 0.012, q[1] + 0.02, q[2] + 0.025), paint('Rope', '#b39a6c'))


# -- Ember: coal, slag, burnt wood -------------------------------------------------------------------------------------------------------

def coal_bay(m, rnd):
    """Three low walls about a heap of coal, a shovel stuck in it, and a barrow half full."""
    wall, cap, coal, wood = P.stone(0.6, 0.26, hexcol='#6f625a'), paint('Cap', '#857a70'), paint('Coal', '#2b2a2c'), P.timber('#6a4a32')
    for lo, hi in (((-2, 1.1, -0.3), (2, 1.45, 1.15)), ((-2, -1.0, -0.3), (-1.65, 1.1, 0.85)), ((1.65, -0.6, -0.3), (2, 1.1, 0.85))):
        m.box(lo, hi, wall, skip=('bottom',))
        m.box((lo[0] - 0.05, lo[1] - 0.05, hi[2]), (hi[0] + 0.05, hi[1] + 0.05, hi[2] + 0.08), cap)
    n = 9
    own = random.Random(4)
    rough = {(i, j): own.uniform(-0.07, 0.07) for i in range(n + 1) for j in range(7)}
    grid(m, n, 6, lambda u, v: (-1.7 + 3.4 * u, -0.85 + 2.0 * v, max(-0.05, 0.98 * math.sin(0.35 + 2.4 * u) * v ** 0.75 + rough[round(u * n), round(v * 6)] * (v > 0))), coal, smooth=False)
    for k in range(9):
        s = own.uniform(0.07, 0.15)
        lump(m, own, (own.uniform(-1.4, 1.3), own.uniform(-1.15, -0.65), 0.02), (s, s * 0.8, s * 0.8), coal, n=5, rings=2)
    A = T(-0.75, -0.1, 0.42) @ turn(24, 'X') @ turn(10, 'Y')
    P.pole(m, tuple(A @ Vector((0, 0, 0))), tuple(A @ Vector((0, 0, 1.15))), 0.022, wood['Z'], n=5)
    P.pole(m, tuple(A @ Vector((-0.09, 0, 1.15))), tuple(A @ Vector((0.09, 0, 1.15))), 0.02, wood['X'], n=5)
    m.box((-0.13, -0.012, -0.26), (0.13, 0.012, 0.06), iron(), M=A)
    B = T(0.85, -1.05, 0) @ turn(-24)  # the barrow, its wheel to -Y
    P.wheel(m, B @ T(0, -0.52, 0.2) @ turn(90, 'Y'), 0.2, wood['X'], spokes=4, t=0.05, rim=0.045, hub=0.05)
    for s in (-1, 1):
        m.strut(tuple(B @ Vector((s * 0.06, -0.54, 0.2))), tuple(B @ Vector((s * 0.29, 0.86, 0.5))), 0.05, 0.05, wood['Z'])
        m.strut(tuple(B @ Vector((s * 0.21, 0.32, 0.36))), tuple(B @ Vector((s * 0.24, 0.38, 0))), 0.045, 0.045, wood['Z'])
    C_ = B @ T(0, 0.02, 0.34) @ turn(12, 'X')
    lo, hi, z = [(-0.19, -0.3), (0.19, -0.3), (0.19, 0.3), (-0.19, 0.3)], [(-0.31, -0.42), (0.31, -0.42), (0.31, 0.4), (-0.31, 0.4)], 0.3
    v = [(*p, 0) for p in lo] + [(*p, z) for p in hi]
    tray = P.planked('#7a5c40')
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], tray, smooth=False, M=C_, hint=lambda c, o=C_ @ Vector((0, 0, 0.15)): c - o)
    m.add(v, [(3, 2, 1, 0)], tray, smooth=False, M=C_, hint=(0, 0, -1))
    m.add([(x * 0.93, y * 0.93, z * 0.7) for x, y in hi] + [(0.03, 0.02, z * 1.35)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], coal, smooth=False, M=C_, hint=(0, 0, 1))
    m.add([(*p, z) for p in hi] + [(x * 0.92, y * 0.93, z) for x, y in hi], [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)], tray, smooth=False, M=C_, hint=(0, 0, 1))


def slag_channel(m, rnd):
    """A stone gutter that carries slag away from a smelter: plates of black crust afloat on what still glows."""
    st, crust = P.stone(0.7, 0.3, hexcol='#5f5550'), paint('Crust', '#38302d')
    slope = lambda x: -0.012 * (x + 4)  # it falls a little to +X
    for s in (-1, 1):
        for k in range(5):
            x0 = -4 + 1.6 * k
            a, b = sorted((s * 0.42, s * 0.76))
            z = 0.52 + rnd.uniform(-0.02, 0.03)
            m.box((x0 + 0.01, a, -0.3), (x0 + 1.59, b, z), st, skip=('bottom',))
        for k in range(3):
            lump(m, rnd, (rnd.uniform(-3.6, 3.6), s * 0.86, 0), (0.2, 0.13, 0.13), paint('Slag', '#453c39'), n=6, rings=2)
    grid(m, 16, 3, lambda u, v: (-4 + 8 * u, -0.43 + 0.86 * v, 0.3 + slope(-4 + 8 * u) + 0.03 * math.sin(9 * u + 4 * v) * math.sin(math.pi * v)), H.coals())
    for k in range(24):
        x, y, r = -3.8 + 7.6 * (k + rnd.uniform(0.1, 0.9)) / 24, rnd.uniform(-0.24, 0.24), rnd.uniform(0.13, 0.25)
        n, z = 6, 0.345 + slope(x)
        ring = [(x + r * 1.25 * math.cos(a) * q, max(-0.41, min(0.41, y + r * math.sin(a) * q))) for a, q in ((2 * math.pi * i / n + k, rnd.uniform(0.75, 1.15)) for i in range(n))]
        v = [(a, b, z - 0.03) for a, b in ring] + [(x + (a - x) * 0.85, y + (b - y) * 0.85, z + 0.025) for a, b in ring]
        m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(n + i for i in range(n))], crust, smooth=False, hint=lambda c, x=x, y=y: Vector((c.x - x, c.y - y, 0.35)))
    for s, x in ((-1, -3.99), (1, 3.99)):  # the glow's edge at each end
        m.add([(x, -0.42, -0.1), (x, 0.42, -0.1), (x, 0.42, 0.3 + slope(x)), (x, -0.42, 0.3 + slope(x))], [(0, 1, 2, 3)], H.coals() if s > 0 else crust, smooth=False, hint=(s, 0, 0))


def slag_basin(m, rnd):
    """Where the channel ends: a round basin of dark water with quenched slag heaped in it, a lip at -X for the glow to run over."""
    st = P.stone(0.6, 0.3, hexcol='#5f5550')
    m.lathe([(1.5, -0.3), (1.5, 0.62), (1.44, 0.7), (1.2, 0.7), (1.14, 0.62), (1.14, 0.1), (0, 0.1)], st, n=18, smooth=False)
    m.lathe([(1.15, 0.46), (0, 0.46)], kit.painted('pondWater', '#3f6266', scale=2, depth=0.1), n=18, hint=(0, 0, 1), smooth=False)
    m.box((-1.62, -0.42, 0.2), (-1.08, 0.42, 0.72), st)
    m.box((-1.66, -0.3, 0.72), (-0.96, 0.3, 0.77), H.coals())
    m.add([(-0.965, -0.3, 0.77), (-0.965, 0.3, 0.77), (-0.86, 0.24, 0.42), (-0.86, -0.24, 0.42)], [(0, 1, 2, 3)], H.coals(), smooth=False, hint=(1, 0, 0.3))
    for s in (-1, 1):
        m.box((-1.66, s * 0.36 - 0.07, 0.72), (-1.04, s * 0.36 + 0.07, 0.9), st, skip=('bottom',))
    for x, y, r, h in ((-0.55, 0.05, 0.34, 0.42), (-0.3, 0.42, 0.26, 0.26), (-0.25, -0.38, 0.28, 0.3), (0.15, 0.08, 0.25, 0.2)):
        lump(m, rnd, (x, y, 0.4), (r, r * 0.85, h), paint('Slag', '#453c39'), n=7, rings=2)
    for a in (40, 160, 285):
        lump(m, rnd, (1.68 * math.cos(math.radians(a)), 1.68 * math.sin(math.radians(a)), 0), (0.19, 0.16, 0.14), paint('Slag', '#453c39'), n=6, rings=2)


def trunk_burnt(m, rnd):
    """What a fire left of a tall tree: black, split down one side, two stubs of boughs, ash about its foot."""
    char, inner = paint('Char', '#2e2a28', True), paint('CharIn', '#5a4a40', True)
    n = 11
    spec = [(-0.4, 0.62, 0.3), (0.05, 0.47, 0.2), (0.7, 0.32, 0.08), (2.0, 0.26, 0.05), (3.4, 0.21, 0.05), (4.3, 0.17, 0.05)]
    lean = lambda z: Vector((0.03 * z * z * 0.6, 0.035 * z, 0))
    v = []
    for z, r, wave in spec:
        for k in range(n):
            a = 2 * math.pi * k / n
            q = r * (1 + wave * math.cos(4 * a + 0.5) + rnd.uniform(-0.05, 0.05)) * (0.45 if k == 8 and z > 0.5 else 1)
            v.append(tuple(lean(z) + Vector((q * math.cos(a), q * math.sin(a), z + (abs(math.sin(2.7 * k)) * 0.75 if z > 4 else 0)))))
    last = len(spec) - 1
    m.add(v + [tuple(lean(3.9) + Vector((0, 0, 3.95)))], [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(last) for k in range(n) if not (k in (7, 8) and 1 < j < 4)], char, smooth=False, hint=lambda c: Vector((c.x - lean(c.z).x, c.y - lean(c.z).y, 0.05)))
    m.add(v, [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in (2, 3) for k in (7, 8)], inner, smooth=False, hint=lambda c: Vector((c.x - lean(c.z).x, c.y - lean(c.z).y, 0.05)))
    m.add(v + [tuple(lean(3.9) + Vector((0, 0, 3.95)))], [(last * n + k, last * n + (k + 1) % n, (last + 1) * n) for k in range(n)], inner, smooth=False, hint=(0, 0, 1))
    for z, a, long_ in ((2.75, 200, 0.95), (3.5, 20, 0.7)):
        d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
        o = lean(z) + UP * z
        m.tube([(o + d * 0.1, 0.1), (o + d * long_ * 0.55 + UP * 0.16, 0.07), (o + d * long_ + UP * 0.42, 0.02)], char, n=5, cap_end=True, smooth=False)
    n, own = 15, random.Random(8)
    edge = [own.uniform(0.55, 1.05) for _ in range(n)]
    v = [(q * e * math.cos(2 * math.pi * k / n), q * e * math.sin(2 * math.pi * k / n), z) for q, z in ((1, -0.02), (0.6, 0.03)) for k, e in enumerate(edge)] + [(0, 0, 0.07)]
    m.add(v, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [(n + k, n + (k + 1) % n, 2 * n) for k in range(n)], paint('Ash', ASH), hint=(0, 0, 1))
    for k in range(4):
        a = 1.5 * k + 0.6
        m.tube([((0.7 * math.cos(a), 0.7 * math.sin(a), 0.05), 0.045), ((0.7 * math.cos(a) + 0.28 * math.cos(a + 1.2), 0.7 * math.sin(a) + 0.28 * math.sin(a + 1.2), 0.07), 0.03)], char, n=5, cap_start=True, cap_end=True, smooth=False)


# -- the list build.py reads -----------------------------------------------------------------------------------------------------------------

_OPEN = ()  # nobody bumps into it
_POST = [((-0.13, -0.13, 0), (0.13, 0.13, 3.0))]
_ARM = [((-0.14, 0.36, 0), (0.14, 0.64, 3.2))]
# name, its recipe, w, d, what stops one
_SMALL = [
    ('seatHollow', seat_hollow, 1.3, 1.1, _OPEN), ('wallMarks', wall_marks, 1.3, 0.1, _OPEN),
    ('boardwalkGap', boardwalk_gap, 3.1, 4.2, [((-1.3, -2.12, -0.3), (1.3, -0.72, 0)), ((-1.3, 0.72, -0.3), (1.3, 2.12, 0)), ((-1.3, -0.72, -0.3), (-0.42, 0.72, 0))]),
    ('trapBroken', trap_broken, 1.9, 1.0, _OPEN), ('ropeIntoWater', rope_into_water, 1.0, 2.1, [((-0.12, 0.2, 0), (0.12, 0.55, 0.6))]),
    ('postBitten', post_bitten, 1.9, 0.5, [((-0.18, -0.18, 0), (0.18, 0.18, 0.95))]),
    ('cageWicker', cage_wicker, 1.3, 1.7, _ARM), ('cageIron', cage_iron, 1.6, 2.4, _ARM),
    ('tradePostSalt', trade_salt, 1.1, 0.6, _POST), ('tradePostCinnabar', trade_cinnabar, 1.1, 0.6, _POST), ('tradePostBrick', trade_brick, 1.1, 0.6, _POST),
    ('tradePostCloth', trade_cloth, 1.1, 0.6, _POST), ('tradePostOre', trade_ore, 1.1, 0.6, _POST), ('tradePostGrain', trade_grain, 1.1, 0.6, _POST),
    ('moneyFront', money_front, 4.4, 3.2, [((-1.95, -0.87, 0), (1.95, 0.9, 2.6))]),
    ('streetShade', street_shade, 7.2, 9.2, [((s * 3.3 - 0.12, y - 0.12, 0), (s * 3.3 + 0.12, y + 0.12, 4.2)) for s in (-1, 1) for y in (-4.2, -0.84, 0.84, 4.2)]),
    ('coalBay', coal_bay, 4.2, 3.6, [((-2, 1.1, 0), (2, 1.45, 1.2)), ((-2, -1.0, 0), (-1.65, 1.1, 0.9)), ((1.65, -0.6, 0), (2, 1.1, 0.9)), ((-1.65, 0.1, 0), (1.65, 1.1, 0.75)), ((0.45, -1.6, 0), (1.3, -0.65, 0.6))]),
    ('slagChannel', slag_channel, 8.0, 2.2, [((-4, -0.76, 0), (4, 0.76, 0.54))]), ('slagBasin', slag_basin, 3.8, 3.8, [((-1.45, -1.05, 0), (1.45, 1.05, 0.7)), ((-1.05, -1.45, 0), (1.05, 1.45, 0.7))]),
    ('trunkBurnt', trunk_burnt, 2.4, 2.4, [((-0.36, -0.36, 0), (0.36, 0.36, 3.6))]),
]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['byways'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = []
PROPS = [(name, w, d, {'prop': 'byways'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
