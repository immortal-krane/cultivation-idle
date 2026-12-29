"""What the new places of Kunlun, the Fallen Battlefield, the Southern Wilds, the Ember Wastes, the Leviathan Coast, the Mirage Sands
and the Thousand Isles need and no other kit has (shared/world/places.json, groups 4 and 5): the pines that grew lying down, a thousand
graves by the row, dugouts, great trees with houses in them, trees that walk, the barrow of the Wood's Bride, a sect gate's top in cold
lava, cranes' nests, a false light on wheels, a wooden gardener, drowned houses with their lamps lit, a kiln in nine chains, halls of glass.

A set of its own (`--set wildsouth`, sheet steamKit_wildsouth), so no model of another set is touched. The small tools are twolands.py's.
Fronts to -Y, metres, heights from the ground. `points` in a piece's sockets: see twolands.py.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import gathering as G
import hotworks as HW
import kit
import kits
import landmarks as L
import parts as P
import twolands as TL
import wildwood as W
from rind import Smooth
from twolands import (BLUE, CANE, CLAY, DARK, EARTH, IRON, LIVE, MID, OLD, PALE, ROPE, T, UP, bar, begin, boulder, bowl, cabin, cloth, cot, dot, drum,
                      iron, leafy, out, point, pot, robed, rock, rod, rope, shelf, slack, solid, stool, table, thatch, tiles, tilt, turned, two, water, wood)

TURF, SOIL, STRAW = '#6f7a4c', '#6a5642', '#b59a5a'


def flat(name, hexcol, **more):
    return P.flat(hexcol, name=name, **more)


def mound(m, rnd, at, half, h, mat, n=18, rings=5, M=None, rough=0.06, power=1.0, sink=0.4, front=None):
    """Heaped earth: an uneven dome with its skirt in the ground. `front`: flatten what lies in front of this y."""
    verts, rows, ph = [], [], [rnd.uniform(1 - rough, 1 + rough) for _ in range(n)]
    for j in range(rings + 1):
        u = j / rings
        if j == rings:
            rows.append([len(verts)])
            verts.append((at[0], at[1], at[2] + h))
            break
        q, z = math.cos(u * math.pi / 2) ** power, h * math.sin(u * math.pi / 2)
        row = []
        for i in range(n):
            a = 2 * math.pi * i / n
            x, y = half[0] * q * ph[i] * math.cos(a), half[1] * q * ph[i] * math.sin(a)
            if front is not None:
                y = max(front, y)
            row.append(len(verts))
            verts.append((at[0] + x, at[1] + y, at[2] + (z * rnd.uniform(1 - rough, 1 + rough) if j else -sink)))
        rows.append(row)
    f = []
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            k = (i + 1) % n
            f.append((a[i], a[k], b[0]) if len(b) == 1 else (a[i], a[k], b[k], b[i]))
    m.add(verts, f, mat, smooth=True, M=M, hint=(lambda c, o=Vector(at): Vector((c.x - o.x, c.y - o.y, h * 0.9))) if M is None else None)
    return verts, f


def tuft(m, at, mats, n=6, h=0.3, w=0.03, spread=0.5, seed=0):
    for k in range(n):
        a = k * 2.399 + seed
        lean = spread * (0.4 + 0.6 * ((k * 7 + seed) % 5) / 5)
        tip = (at[0] + h * lean * math.cos(a), at[1] + h * lean * math.sin(a), at[2] + h * (1.1 - 0.4 * lean))
        s = (-math.sin(a) * w, math.cos(a) * w)
        two(m, [(at[0] - s[0], at[1] - s[1], at[2] - 0.03), (at[0] + s[0], at[1] + s[1], at[2] - 0.03), tip], [(0, 1, 2)], mats[k % len(mats)])


# -- Kunlun: the Wood That Lies Down ----------------------------------------------------------------------------------------

def _needles(m, rnd, c, r, mats, lod, flatness=0.34, away=(1, 0)):
    """A pad of pine needles, combed one way by the wind."""
    P.ball(m, tuple(c), r * 0.72, mats[0], n=(9, 7, 5)[lod], rings=(4, 3, 3)[lod], squash=(1.1, 0.9, flatness))
    n = (30, 12, 5)[lod]
    for k in range(n):
        a, q = k * 2.399, r * math.sqrt((k + 0.6) / n)
        p = Vector(c) + Vector((q * 0.95 * math.cos(a), q * 0.85 * math.sin(a), r * flatness * 0.62 * math.sqrt(max(0, 1 - (q / r) ** 2)) - 0.03))
        d = (Vector((math.cos(a), math.sin(a), 0)) * (q / r) + Vector((away[0], away[1], 0)) * 0.9).normalized()
        s, h = Vector((-d.y, d.x, 0)), r * rnd.uniform(0.34, 0.5)
        w = h * (0.42 if lod == 0 else 0.7)
        tip = p + d * h + UP * h * rnd.uniform(0.16, 0.42)
        m.add([tuple(p), tuple(p + d * h * 0.55 - s * w + UP * h * 0.16), tuple(tip), tuple(p + d * h * 0.55 + s * w + UP * h * 0.16)], [(0, 1, 2, 3)], mats[k % 3], smooth=False, hint=(0, 0, 1))


PINE = ('#33513c', '#416449', '#56795a')


def flat_pine(spec, lod=0):
    """A pine that comes up as thick as a barrel, thinks better of it, and goes off along the ground, away from the wind (+x). One walks
    along the trunk; its boughs spread to both sides no higher than a knee."""
    m, rnd, cols = begin(spec, lod)
    long, r0 = spec['long'], spec.get('r', 0.42)
    bark, worn = flat('pineBark', '#7d5f48', bands=True), flat('pineWorn', '#a07c5c', bands=True)
    leaf = [flat('pineFlat%d' % k, c) for k, c in enumerate(PINE)]
    n = max(6, round(long / 3.2))
    pts, side = [((-0.5, 0, -0.7), r0 * 1.5), ((-0.12, 0, 0.0), r0 * 1.35), ((0.5, 0, 0.42), r0 * 1.12)], rnd.uniform(0, 6)
    for k in range(1, n + 1):
        u = k / n
        r = r0 * (1 - 0.72 * u ** 1.2)
        pts.append(((0.5 + (long - 0.5) * u, 0.055 * long * math.sin(side + u * 5.0) - 0.055 * long * math.sin(side), r * 0.72 + 0.16 * math.sin(u * 9 + side) ** 2 + (0.35 if k == n else 0)), r))
    m.tube(pts, bark, n=(10, 7, 5)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    for k in range((7, 5, 3)[lod]):  # roots, as in any tree
        a = math.pi * (0.35 + 1.3 * k / ((7, 5, 3)[lod] - 1))
        q = r0 * rnd.uniform(3.4, 5.0)
        m.tube([((-0.2, 0, 0.22), r0 * 0.6), ((-0.2 + q * 0.5 * math.cos(a), q * 0.5 * math.sin(a), 0.1), r0 * 0.36), ((-0.2 + q * math.cos(a), q * math.sin(a), -0.2), r0 * 0.12)], bark, n=(6, 5, 3)[lod], smooth=True)
    tops = []
    for (p, a), (q, b) in zip(pts[2:], pts[3:]):  # what one walks on
        p, q = Vector(p), Vector(q)
        for j in range(3):
            c, e, r = p.lerp(q, j / 3), p.lerp(q, (j + 1) / 3), (a + b) / 2
            cols.append(((min(c.x, e.x), min(c.y, e.y) - r * 0.75, -0.3), (max(c.x, e.x), max(c.y, e.y) + r * 0.75, (c.z + e.z) / 2 + r * 0.92)))
        tops.append((p, q, a, b))
    if lod == 0:  # bark worn pale where feet go
        for i, (p, q, a, b) in enumerate(tops[:-1]):
            if i % 2 == 0:
                c = p.lerp(q, 0.5)
                P.ball(m, (c.x, c.y, c.z + (a + b) / 2 * 0.62), (a + b) / 2 * 0.5, worn, n=8, rings=4, squash=(2.4, 1.0, 0.86))
    side = 1
    for k in range(round(long / (1.55 if lod < 2 else 3.2))):
        u = 0.13 + 0.87 * (k + 0.5) / round(long / (1.55 if lod < 2 else 3.2))
        i = min(len(tops) - 1, int(u * len(tops)))
        p, q, a, b = tops[i]
        c = p.lerp(q, u * len(tops) - i)
        side, far = -side, rnd.uniform(1.5, 3.1) * (1.1 - 0.35 * u)
        e = c + Vector((rnd.uniform(0.5, 1.4), side * far, 0.05 + rnd.uniform(0, 0.16) - c.z * 0.25))
        if lod < 2:
            m.tube([(tuple(c), a * 0.42), (tuple(c.lerp(e, 0.5) + UP * 0.12), a * 0.26), (tuple(e), a * 0.1)], bark, n=5 if lod == 0 else 3, smooth=True)
        _needles(m, rnd, e, rnd.uniform(1.0, 1.5), leaf, lod)
        if lod < 2 and k % 2 == 0:
            _needles(m, rnd, c.lerp(e, 0.55) + Vector((0.5, 0, 0.06)), rnd.uniform(0.7, 0.95), leaf, max(lod, 1))
    end = Vector(pts[-1][0])
    for d in ((0.5, 0.4), (0.6, -0.5), (1.3, 0.1)):
        _needles(m, rnd, end + Vector((d[0], d[1], 0.02)), 1.0, leaf, lod)
    if lod == 0:  # cones at the far end, and a nest
        for k in range(8):
            a = k * 0.8
            P.ball(m, (end.x + 0.4 + 0.8 * math.cos(a), end.y + 0.7 * math.sin(a), end.z + 0.28 + 0.05 * (k % 2)), 0.055, flat('pineCone', '#8a6440'), n=6, rings=4, squash=(1, 1, 1.4))
        m.lathe([(0, 0.02), (0.1, 0.03), (0.16, 0.12), (0.2, 0.1), (0.13, -0.03), (0, -0.05)], flat('twigNest', '#7a6242', bands=True), n=11, M=T(end.x + 0.15, end.y + 0.1, end.z + 0.3))
        for k in range(3):
            P.ball(m, (end.x + 0.15 + 0.04 * math.cos(k * 2.1), end.y + 0.1 + 0.04 * math.sin(k * 2.1), end.z + 0.36), 0.03, flat('eggPale', '#cfd2c4'), n=6, rings=4, squash=(1, 0.8, 0.9))
    return out(m, cols, 1.4, [point('root', (0, 0, 0.6), (-1.4, 0, 0), 90), point('end', tuple(end), (end.x - 1.5, end.y, end.z), 90)])


def swing_pine(spec, lod=0):
    """The one that grew upright: a perfectly ordinary pine, nine metres high, with a groove in one branch for the rope of a swing."""
    m, rnd, cols = begin(spec, lod)
    bark, leaf = flat('pineBark', '#7d5f48', bands=True), [flat('pineFlat%d' % k, c) for k, c in enumerate(PINE)]
    spine = [(0, 0, -0.6), (0, 0, 0.4), (0.06, 0.04, 3.0), (-0.05, 0.05, 6.2), (0.05, 0, 9.3)]
    m.tube([(p, r) for p, r in zip(spine, (0.46, 0.34, 0.27, 0.17, 0.05))], bark, n=(11, 7, 5)[lod], smooth=True, cap_end=True, side_ref=(1, 0, 0))
    cols.append(((-0.26, -0.26, -0.5), (0.26, 0.26, 6.5)))
    for k in range((6, 5, 3)[lod]):
        a = 2 * math.pi * k / (6, 5, 3)[lod] + 0.3
        m.tube([((0, 0, 0.35), 0.2), ((0.6 * math.cos(a), 0.6 * math.sin(a), 0.08), 0.13), ((1.2 * math.cos(a), 1.2 * math.sin(a), -0.15), 0.04)], bark, n=(6, 5, 3)[lod], smooth=True)
    m.tube([((0.05, 0, 3.05), 0.13), ((1.2, -0.1, 3.3), 0.1), ((2.5, -0.15, 3.32), 0.075), ((3.4, -0.1, 3.5), 0.03)], bark, n=(7, 5, 3)[lod], smooth=True)
    if lod == 0:
        for x in (1.72, 2.28):  # the groove
            m.lathe([(0.079, -0.03), (0.088, 0), (0.079, 0.03)], flat('pineWorn', '#a07c5c', bands=True), n=8, M=Matrix.Translation((x, -0.12, 3.31)) @ tilt(90, 'Y'))
    _needles(m, rnd, Vector((3.4, -0.1, 3.55)), 1.0, leaf, lod, away=(0.3, 0))
    n = (22, 14, 9)[lod]
    for k in range(n):
        u = k / (n - 1)
        a, z = k * 2.399 + 1.2, 3.6 + 5.4 * u
        far = 2.7 * (1 - u) ** 0.8 + 0.35
        e = Vector((far * math.cos(a), far * math.sin(a), z + 0.2 - 0.12 * far))
        if lod < 2:
            m.tube([((0, 0, z - 0.25), 0.09 * (1.1 - u)), (tuple(e), 0.03)], bark, n=4 if lod == 0 else 3)
        _needles(m, rnd, e, 0.75 + 0.7 * (1 - u), leaf, lod, away=(0.35 * math.cos(a), 0.35 * math.sin(a)))
    _needles(m, rnd, Vector((0.05, 0, 9.2)), 0.6, leaf, lod, flatness=0.9, away=(0, 0))
    return out(m, cols, 9.6, [point('swing', (2.0, -0.12, 3.24), (2.0, -1.4, 0), 180), point('shelter', (0, 0, 1.0), (0.9, -0.6, 0), 270)])


# -- Kunlun: small things --------------------------------------------------------------------------------------------------

def kunlun_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 3))
    if what == 'swing':  # hangs from its origin
        for s in (-0.28, 0.28):
            rope(m, [(s, 0, 0.07), (s, 0, -1.2), (s, 0, -2.62)], 0.016)
            m.lathe([(0.012, -0.04), (0.034, 0), (0.012, 0.04)], dot(ROPE), n=7, M=T(s, 0, -2.64))
        m.box((-0.36, -0.12, -2.6), (0.36, 0.12, -2.555), t['X'])
    elif what == 'sticks':  # from the longest to the shortest: ash, thorn, half a broom, a table leg with a loop, and one with a face
        for x in (-0.85, 0.85):
            m.box((x - 0.05, -0.14, 0), (x + 0.05, 0.16, 0.06), d['Y'])
            m.box((x - 0.035, -0.03, 0), (x + 0.035, 0.05, 1.0), d['Z'], skip=('bottom',))
        for z in (0.28, 0.92):
            m.box((-0.95, -0.05, z), (0.95, 0.0, z + 0.05), t['X'])
        for k, (h, r, mat) in enumerate(((1.75, 0.02, PALE), (1.62, 0.024, DARK), (1.5, 0.018, MID), (1.36, 0.022, OLD), (1.22, 0.02, PALE), (1.08, 0.021, DARK), (0.95, 0.034, MID), (0.8, 0.026, PALE))):
            x = -0.72 + 0.205 * k
            m.tube([((x, -0.14, 0.02), r * 0.85), ((x + 0.015 * math.sin(k * 3), -0.085, h * 0.55), r), ((x, -0.03, h), r * 1.1)], wood(mat)['Z'], n=6, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
            if k == 2:
                for j in range(9):
                    a = j * 0.7
                    m.strut((x, -0.13, 0.34), (x + 0.09 * math.cos(a), -0.14 + 0.07 * math.sin(a), 0.03), 0.02, 0.012, dot(STRAW))
            if k == 6:
                m.lathe([(0.05, -0.006), (0.056, 0), (0.05, 0.006), (0.044, 0)], dot('#5a3a2c'), n=10, loop=True, M=Matrix.Translation((x + 0.05, -0.04, h - 0.1)) @ tilt(90, 'Y'))
            if k == 7:
                P.ball(m, (x, -0.03, h + 0.03), 0.045, wood(PALE)['Z'], n=8, rings=5, squash=(0.9, 1, 1.2))
                for s in (-0.016, 0.016):
                    P.ball(m, (x + s, -0.073, h + 0.045), 0.007, dot('#2b2622'), n=4, rings=3)
                m.box((x - 0.014, -0.074, h + 0.012), (x + 0.014, -0.068, h + 0.017), dot('#2b2622'))
    elif what == 'robes':  # one of fourteen: folded, a stone on top
        m.box((-0.24, -0.18, 0), (0.24, 0.18, 0.07), cloth('#4f5a6b'))
        m.box((-0.235, -0.175, 0.075), (0.235, 0.175, 0.13), cloth('#5f6b7a'))
        m.box((-0.03, -0.184, 0.0), (0.03, 0.184, 0.136), cloth('#c9bfa6'))
        P.ball(m, (0.02, 0.0, 0.18), 0.075, flat('kunlunCobble', '#8a8a86'), n=7, rings=5, squash=(1.2, 0.95, 0.75))
    elif what == 'rod':  # somebody's good idea, bent double
        m.tube([((0, 0, -0.4), 0.05), ((0.02, 0, 1.2), 0.05), ((0.12, 0, 2.05), 0.048), ((0.42, 0, 2.38), 0.046), ((0.72, 0, 2.1), 0.044), ((0.86, 0, 1.3), 0.04), ((0.9, 0, 0.5), 0.024)], dot('#3a3230'), n=8, cap_end=True, side_ref=(0, 1, 0))
        m.lathe([(0.34, 0.0), (0.2, 0.06), (0.05, 0.1)], flat('glassBlack', '#22262a'), n=9, smooth=False)
        for z in (0.5, 1.0, 1.5):
            m.lathe([(0.05, z - 0.03), (0.066, z), (0.05, z + 0.03)], dot('#4a3a36'), n=8, M=T(0.015))
    elif what == 'crate':  # ore under straw, and in the straw the shape of somebody
        P.crate(m, (-0.95, -0.5, 0), (0.95, 0.5, 0.72), P.planked('#94785a', 0.16), d['X'])
        two(m, [(-0.9, -0.45, 0.735), (0.9, -0.45, 0.735), (0.9, 0.45, 0.735), (-0.9, 0.45, 0.735)], [(0, 1, 2, 3)], flat('strawA', STRAW, bands=True))
        for k in range(26):
            a, q = k * 2.399, 0.95
            x, y = -0.8 + 1.6 * ((k * 7) % 26) / 26, -0.38 + 0.76 * ((k * 11) % 26) / 26
            m.strut((x, y, 0.74), (x + 0.16 * math.cos(a), y + 0.1 * math.sin(a), 0.79), 0.018, 0.01, flat('strawA', STRAW, bands=True))
        P.ball(m, (0.62, 0.1, 0.77), 0.035, dot('#8f5a3c'), n=6, rings=4, squash=(0.6, 0.6, 1.2))
        M = T(-0.35, 0.25, 0.76) @ kit.rot_z(14) @ tilt(9)
        m.box((-0.75, 0.02, 0.0), (0.55, 0.92, 0.05), P.planked('#94785a', 0.16), M=M)
        for x in (-0.6, 0.4):
            m.box((x - 0.05, 0.0, 0.05), (x + 0.05, 0.94, 0.08), d['Y'], M=M)
    elif what == 'sentinel':  # a stone fighter, taller than you, hands hanging down. It bows from its feet: turn it about x
        s_ = flat('sentinelStone', '#8a8d8c', bands=True)
        m.box((-0.5, -0.42, -0.2), (0.5, 0.42, 0.14), P.stone(0.5, 0.2, hexcol='#7d8080'), skip=('bottom',))
        for s in (-1, 1):
            m.tube([((s * 0.17, 0, 0.14), 0.15), ((s * 0.15, 0, 0.6), 0.115), ((s * 0.13, 0, 1.08), 0.16)], s_, n=8, side_ref=(0, 1, 0))
            m.box((s * 0.17 - 0.09, -0.24, 0.14), (s * 0.17 + 0.09, 0.1, 0.24), s_)
            m.tube([((s * 0.3, 0.0, 1.72), 0.12), ((s * 0.38, 0.01, 1.35), 0.095), ((s * 0.37, -0.03, 1.02), 0.075), ((s * 0.36, -0.05, 0.9), 0.08)], s_, n=8, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
            P.ball(m, (s * 0.295, 0, 1.71), 0.135, s_, n=9, rings=6)
        m.lathe([(0.25, 0.98), (0.3, 1.06), (0.21, 1.24), (0.3, 1.6), (0.28, 1.78), (0.1, 1.88), (0.085, 1.96)], s_, n=12, M=Matrix.Diagonal((1.05, 0.72, 1, 1)))
        m.lathe([(0.225, 1.2), (0.245, 1.25), (0.225, 1.3)], s_, n=12, M=Matrix.Diagonal((1.05, 0.72, 1, 1)))
        P.ball(m, (0, -0.01, 2.07), 0.135, s_, n=10, rings=7, squash=(0.9, 1, 1.2))
        P.ball(m, (0, 0.05, 2.25), 0.06, s_, n=8, rings=4)
        m.box((-0.014, -0.16, 2.04), (0.014, -0.125, 2.1), s_)
        m.box((-0.07, -0.148, 2.1), (0.07, -0.12, 2.12), s_)


# -- the Fallen Battlefield ---------------------------------------------------------------------------------------------------

def grave_row(spec, lod=0):
    """Twenty graves in one straight row along x, thirty two metres of it: put rows 3.2 behind one another. `how` new: bare earth still
    raised. `how` old: sunk and grown over, a stone here and there leaning, and every one of them washed."""
    m, rnd, cols = begin(spec, lod)
    old = spec['how'] == 'old'
    earth, turf, stone = flat('graveEarth', '#7a6850', bands=True), flat('graveTurf', '#7a7f50', bands=True), flat('graveSlab', '#a3a299', bands=True)
    grass = [flat('graveGrass%d' % k, c) for k, c in enumerate(('#7f8a4a', '#939a58'))]
    if lod == 2:  # far off: the stones, and one long low bank
        m.taper((0, 0), -0.1, 0.12 if old else 0.24, (31.8, 1.7), (31.4, 0.7), turf if old else earth, skip=('bottom',))
    for k in range(20):
        x = -15.2 + 1.6 * k
        lean, wide = (rnd.uniform(-7, 7) if old and rnd.random() < 0.4 else 0), rnd.uniform(0.38, 0.44)
        h = rnd.uniform(0.5, 0.58)
        m.box((-wide / 2, -0.05, -0.3), (wide / 2, 0.05, h), stone, M=T(x, 0.98) @ tilt(lean, 'Y') @ tilt(-3 if old else 0), skip=('bottom',))
        cols.append(((x - 0.22, 0.9, 0), (x + 0.22, 1.06, h)))
        if lod == 2:
            continue
        high = rnd.uniform(0.08, 0.13) if old else rnd.uniform(0.22, 0.3)
        mound(m, rnd, (x, 0, 0), (0.46, 0.98), high, turf if old else earth, n=(9, 6)[lod], rings=(3, 2)[lod], power=0.6, sink=0.12, rough=0.05)
        if lod == 0 and old and k % 2 == 0:
            tuft(m, (x + rnd.uniform(-0.3, 0.3), 0.8, 0.03), grass, n=4, h=0.26, seed=k)
        if lod == 0 and k in (4, 13):  # somebody's flower, or a cup
            bowl(m, T(x + 0.1, 0.72, 0.02), 0.07, flat('graveCup', '#8a7a62'), n=7)
    return out(m, cols, 0.6)


def open_grave(spec, lod=0):
    """The newest one: cut square, its earth heaped beside it, a spade, a line on two pegs, a ladder. The hole goes 1.5 down: Unity cuts
    the ground open under it (2.3 by 1.0)."""
    m, rnd, cols = begin(spec, lod)
    earth, side = flat('graveEarth', '#7a6850', bands=True), flat('graveCut', '#5f4d3c', bands=True)
    hx, hy, z = 0.5, 1.12, -1.5
    m.add([(-hx, -hy, 0.02), (hx, -hy, 0.02), (hx, hy, 0.02), (-hx, hy, 0.02), (-hx, -hy, z), (hx, -hy, z), (hx, hy, z), (-hx, hy, z)],
          [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], side, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0.3 if c.z < -1.4 else 0)))
    for lo, hi in (((-hx - 0.45, -hy - 0.4, -0.2), (-hx, hy + 0.4, 0.03)), ((hx, -hy - 0.4, -0.2), (hx + 0.3, hy + 0.4, 0.03)), ((-hx, -hy - 0.4, -0.2), (hx, -hy, 0.03)), ((-hx, hy, -0.2), (hx, hy + 0.4, 0.03))):
        m.box(lo, hi, earth, skip=('bottom',))
    cols += [((-hx, -hy, z - 0.2), (hx, hy, z)), ((0.75, -1.3, 0), (2.4, 1.2, 0.5))]
    mound(m, rnd, (1.65, -0.05, 0), (0.9, 1.45), 0.72, earth, n=(16, 9, 6)[lod], rings=(5, 3, 2)[lod], power=0.8, rough=0.1)
    if lod < 2:
        for k in range(12 if lod == 0 else 5):
            a = k * 2.4
            boulder(m, rnd, (1.65 + 0.95 * math.cos(a), -0.05 + 1.45 * math.sin(a), 0.03), (0.09, 0.08, 0.07), earth, n=5, foot=False)
        t = wood(MID)
        TL.spade(m, Matrix.Translation((1.35, -0.4, 0.42)) @ tilt(-14) @ tilt(10, 'Y'))
        for s in (-1, 1):  # the ladder
            m.strut((s * 0.17, hy - 0.45, z), (s * 0.17, hy - 0.05, 0.85), 0.045, 0.06, t['Z'])
        for j in range(6):
            u = 0.12 + 0.15 * j
            m.box((-0.17, hy - 0.45 + 0.4 * u - 0.02, z + 2.35 * u - 0.02), (0.17, hy - 0.45 + 0.4 * u + 0.02, z + 2.35 * u + 0.02), t['X'])
        for y in (-hy - 0.3, hy + 0.3):
            m.box((-hx - 0.3, y - 0.02, -0.1), (-hx - 0.26, y + 0.02, 0.26), t['Z'], skip=('bottom',))
        rope(m, [(-hx - 0.28, -hy - 0.3, 0.2), (-hx - 0.28, hy + 0.3, 0.2)], 0.008, n=4)
    return out(m, cols, 0.8, [point('edge', (0, 0, 0), (-1.0, 0, 0), 90), point('dig', (0, -0.3, z), (0, -0.3, z), 180)])


def dry_roof():
    """The earth over a dugout: red-brown and baked hard, cracked by the sun, with the chopped straw showing that was trodden into it."""
    m = flat('dugTurf', '#8f5f45', scale=2.6, depth=0.26)
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    paint = bsdf.inputs['Base Color'].links[0].from_socket
    where = nt.nodes.new('ShaderNodeTexCoord').outputs['Object']

    def over(paint, hexcol, tex, socket, scale, lo, hi, much, stretch=(1, 1, 1), turn=0.0, patchy=False):
        """Another colour over the paint where the pattern is under `lo`, gone at `hi`."""
        at = nt.nodes.new('ShaderNodeMapping')
        at.inputs['Scale'].default_value, at.inputs['Rotation'].default_value = stretch, (0, turn, 0)
        nt.links.new(where, at.inputs['Vector'])
        tex.inputs['Scale'].default_value = scale
        nt.links.new(at.outputs[0], tex.inputs['Vector'])
        rng = nt.nodes.new('ShaderNodeMapRange')
        for k, x in (('From Min', lo), ('From Max', hi), ('To Min', much), ('To Max', 0)):
            rng.inputs[k].default_value = x
        nt.links.new(tex.outputs[socket], rng.inputs['Value'])
        mix = nt.nodes.new('ShaderNodeMixRGB')
        fac = rng.outputs[0]
        if patchy:  # only here and there
            some = nt.nodes.new('ShaderNodeTexNoise')
            some.inputs['Scale'].default_value = 1.7
            nt.links.new(where, some.inputs['Vector'])
            step, both = nt.nodes.new('ShaderNodeMapRange'), nt.nodes.new('ShaderNodeMath')
            step.inputs['From Min'].default_value, step.inputs['From Max'].default_value, both.operation = 0.44, 0.62, 'MULTIPLY'
            nt.links.new(some.outputs[0], step.inputs['Value'])
            nt.links.new(step.outputs[0], both.inputs[0])
            nt.links.new(fac, both.inputs[1])
            fac = both.outputs[0]
        nt.links.new(fac, mix.inputs['Fac'])
        nt.links.new(paint, mix.inputs['Color1'])
        mix.inputs['Color2'].default_value = kit.srgb(hexcol)
        return mix.outputs[0]

    for k, turn in enumerate((0.5, -0.9)):  # straws, two ways across each other
        paint = over(paint, '#b8955c', nt.nodes.new('ShaderNodeTexNoise'), 0, 5.0 + k, 0.33, 0.38, 0.7, (1.2, 1, 11), turn)
    cracks = nt.nodes.new('ShaderNodeTexVoronoi')
    cracks.feature = 'DISTANCE_TO_EDGE'
    paint = over(paint, '#54362a', cracks, 'Distance', 2.6, 0.004, 0.028, 0.6, patchy=True)
    nt.links.new(paint, bsdf.inputs['Base Color'])
    return m


def dugout(spec, lod=0):
    """A pickers' dugout: a room of old planks and shields with the earth heaped over it, so low that the roof can be walked on. The door is
    in front, two steps down in feeling only: the floor is the ground."""
    m, rnd, cols = begin(spec, lod)
    how, w, d, h = spec['how'], spec['w_'], 3.4, 2.05
    t, dk, plank = wood(OLD), wood(DARK), P.planked('#7a6a54', 0.22)
    earth, turf, straw = flat('dugEarth', '#80604a', bands=True), dry_roof(), flat('strawA', STRAW, bands=True)
    hw = w / 2
    # the heap: over the room and down both sides and the back, open at the front
    n, k_ = (16, 10, 7)[lod], (5, 4, 3)[lod]
    v, f, idx = [], [], {}
    out_, high = 1.5, h + 0.62
    for j in range(k_ + 1):
        u = j / k_
        for i in range(n + 1):
            a = math.pi * i / n
            c, s = math.cos(a), math.sin(a)
            sx = (hw + out_) * math.copysign(abs(c) ** 0.62, c)
            z = (high - 0.18 * u) * s ** 0.62
            y = 0.18 + (d + 0.1) * u
            wob = 1 + (0.04 * math.sin(i * 2.7 + j * 1.9) if 0 < i < n and lod < 2 else 0)
            idx[i, j] = len(v)
            v.append((sx * wob, y, z * wob if 0 < i < n else -0.4))
    for j in range(k_):
        for i in range(n):
            f.append((idx[i, j], idx[i + 1, j], idx[i + 1, j + 1], idx[i, j + 1]))
    m.add(v, f, turf, smooth=True, hint=lambda c: Vector((c.x, 0, c.z + 0.3)))
    b = [v[idx[i, k_]] for i in range(n + 1)]
    foot = [(x * 0.97, y + 1.5 * (0.35 + 0.65 * (z + 0.4) / (high + 0.4)), -0.4) for x, y, z in b]
    rows = (3, 2, 1)[lod]  # in rows, or the cracks would be drawn long
    back = [tuple(p + (q - p) * j / rows for p, q in zip(b[i], foot[i])) for j in range(rows + 1) for i in range(n + 1)]
    m.add(back, [(k, k + 1, k + n + 2, k + n + 1) for j in range(rows) for k in range(j * (n + 1), j * (n + 1) + n)], turf, smooth=True, hint=(0, 1, 0.4))
    # the front: planks, and an earth face either side of them
    face = [(-hw - 0.12, 0.2, -0.3), (-hw - 0.12, 0.2, h + 0.1)] + [v[idx[i, 0]] for i in range(n, n // 2 - 1, -1)]
    face2 = [(hw + 0.12, 0.2, -0.3), (hw + 0.12, 0.2, h + 0.1)] + [v[idx[i, 0]] for i in range(0, n // 2 + 1)]
    for g in (face, face2):
        m.add([(x, 0.19, z) for x, _, z in g], [tuple(range(len(g)))], earth, smooth=False, hint=(0, -1, 0))
    door = spec.get('door', 0.0)
    holes = [(door - 0.48, door + 0.48, 0, 1.8)] + ([(door + 0.95, door + 1.55, 1.0, 1.5)] if hw > door + 1.8 else [])
    TL.wall(m, cols, T(0, 0.1), -hw - 0.15, hw + 0.15, 0.12, 0, h + 0.12, holes, plank)
    cols += [((-hw - out_, 0.3, -0.3), (-hw, d + 0.3, h + 0.2)), ((hw, 0.3, -0.3), (hw + out_, d + 0.3, h + 0.2)), ((-hw - 0.8, d + 0.1, -0.3), (hw + 0.8, d + 1.4, h)), ((-hw - 0.2, 0.2, h + 0.05), (hw + 0.2, d + 0.4, high - 0.12))]
    if lod == 2:
        return out(m, cols, high, [point('door', (door, 0.1, 1.0), (door, -1.0, 0), 0)])
    # inside: planks round, a roof of poles, a floor of trodden earth
    m.box((-hw, 0.22, -0.02), (hw, d, 0.0), flat('trodden', '#6f5d48', bands=True), skip=('bottom',))
    for x in (-hw, hw):
        m.box((min(x, x * 1.0) - (0.06 if x < 0 else 0), 0.22, 0), (x + (0 if x < 0 else 0.06), d, h), plank)
    m.box((-hw, d, 0), (hw, d + 0.06, h), plank)
    m.box((-hw - 0.05, 0.22, h), (hw + 0.05, d + 0.06, h + 0.05), plank)
    np = (7, 4)[lod]
    for k in range(np):
        y = 0.35 + (d - 0.4) * k / (np - 1)
        rod(m, T(), (-hw - 0.05, y, h - 0.07), (hw + 0.05, y, h - 0.07), 0.07, dk['X'], n=6)
    for x in (door - 0.55, door + 0.55):
        m.box((x - 0.075, -0.02, -0.2), (x + 0.075, 0.24, 1.86), t['Z'], skip=('bottom',))
    m.box((door - 0.85, -0.06, 1.79), (door + 0.85, 0.26, 1.98), t['X'])
    if len(holes) > 1:
        x0, x1 = holes[1][:2]
        m.box((x0 - 0.06, 0.04, 0.94), (x1 + 0.06, 0.14, 1.0), t['X'])
        m.box((x0 - 0.04, -0.28, 1.5), (x1 + 0.04, 0.1, 1.54), P.planked('#8a7658', 0.2))
    m.box((-hw - 0.5, -0.1, h + 0.1), (hw + 0.5, 0.24, h + 0.26), dk['X'])  # the beam that holds the heap off the door
    if lod == 0:
        for k in range(round(w / 0.5)):  # sacks of earth along it
            x = -hw + 0.2 + 0.5 * k
            P.ball(m, (x, 0.12, h + 0.36), 0.25, cloth(('#a08d6a', '#8f8060')[k % 2]), n=8, rings=4, squash=(1.05, 0.72, 0.5))
        for k in range(8):
            a = 0.35 + 0.35 * k
            tuft(m, ((hw + 0.7) * math.cos(a), 1.2 + 0.3 * (k % 5), high * 0.96 * math.sin(a) ** 0.5), [straw], n=5, h=0.3, seed=k)

        def on(i, j):
            """A place on the heap, and what is up there."""
            a, b = int(i), int(j)
            p, q, r = (Vector(v[idx[x, y]]) for x, y in ((a, b), (a + 1, b), (a, b + 1)))
            up_ = (q - p).cross(r - p).normalized()
            up_ = -up_ if up_.z < 0 else up_
            s = Vector(v[idx[a + 1, b + 1]])
            u_, w_ = i - a, j - b
            return p * (1 - u_) * (1 - w_) + q * u_ * (1 - w_) + r * (1 - u_) * w_ + s * u_ * w_, up_, (q - p).normalized(), (r - p).normalized()
        dice = random.Random(77 + ord(how))
        for k in range(16):  # loose straw in wisps, and clods that have come away
            o_, up_, e_, g_ = on(dice.uniform(1.6, n - 1.6), dice.uniform(0.3, k_ - 0.3))
            for j in range(4):
                a, long_ = dice.uniform(0, math.pi), dice.uniform(0.16, 0.34)
                along = e_ * math.cos(a) + g_ * math.sin(a)
                mid = o_ + e_ * dice.uniform(-0.15, 0.15) + g_ * dice.uniform(-0.15, 0.15) + up_ * 0.035
                side = up_.cross(along).normalized() * 0.014
                m.add([tuple(mid - along * long_ - side), tuple(mid - along * long_ + side), tuple(mid + along * long_ + up_ * 0.03)], [(0, 1, 2)], straw, hint=tuple(up_))
            if k % 2:
                o_, up_, _, _ = on(dice.uniform(1.6, n - 1.6), dice.uniform(0.3, k_ - 0.3))
                P.ball(m, tuple(o_), dice.uniform(0.07, 0.13), turf, n=6, rings=3, squash=(1.2, 1, 0.6))
    # what each has of its own
    cot(m, cols, T(-hw + 0.55, d - 1.05), quilt=spec.get('quilt', '#6b5a4c'))
    table(m, cols, T(hw - 0.55, d - 0.5), 0.9, 0.6, 0.7, t)
    stool(m, T(hw - 0.55, d - 1.15), t)
    if lod == 0:
        bowl(m, T(hw - 0.7, d - 0.5, 0.7), 0.09, flat('graveCup', '#8a7a62'), n=8)
        P.ball(m, (hw - 0.35, d - 0.45, 0.76), 0.035, G.lit(LIVE), n=6, rings=4, squash=(1, 1, 1.5))
        drum(m, T(hw - 0.35, d - 0.45), 0.05, 0.7, 0.735, flat('graveCup', '#8a7a62'), n=8)
        for k in range(4):  # finds by the wall
            m.strut((-hw + 0.12 + 0.13 * k, 0.5, 0.01), (-hw + 0.08 + 0.13 * k, 0.28, 1.2 + 0.1 * (k % 2)), 0.05, 0.012, dot('#5a4a40'))
        m.lathe([(0, 0.07), (0.2, 0.045), (0.36, 0), (0.34, -0.02), (0, 0.03)], flat('oldShield', '#6a4038', bands=True), n=12, M=Matrix.Translation((hw - 0.05, 1.0, 1.25)) @ tilt(-90, 'Y'))
    if how == 'b':  # a stovepipe of helmets, and a porch of patched canvas
        for k in range(5 if lod == 0 else 2):
            z = high - 0.15 + 0.22 * k * (1 if lod == 0 else 2)
            m.lathe([(0.11, z), (0.17, z + 0.03), (0.12, z + 0.2), (0.1, z + 0.24)], dot('#4a4440'), n=9, M=T(-hw * 0.5, 1.9))
        a, b, y = door - 1.3, door + 1.3, -1.9
        for x in (a, b):
            rod(m, T(), (x, y, -0.1), (x, y, 1.95), 0.045, t['Z'], n=6)
            rope(m, [(x, y, 1.93), (x + (0.5 if x > door else -0.5), y - 0.8, 0.0)], 0.012, n=4)
        two(m, [(a, y, 1.93), (door, y - 0.05, 1.78), (b, y, 1.93), (a, 0.05, 2.35), (door, 0.05, 2.2), (b, 0.05, 2.35)], [(0, 1, 4, 3), (1, 2, 5, 4)], cloth('#8f7f62'))
        two(m, [(door + 0.25, -1.1, 2.045), (door + 0.8, -1.15, 2.1), (door + 0.8, -0.6, 2.245), (door + 0.25, -0.55, 2.185)], [(0, 1, 2, 3)], cloth('#8a4a3a'))
    if how == 'c':  # old shields for a front, one row
        for k in range(round(w / 0.62)):
            x = -hw + 0.32 + 0.62 * k
            if abs(x - door) > 0.85 and not (len(holes) > 1 and holes[1][0] - 0.3 < x < holes[1][1] + 0.3):
                m.lathe([(0, 0.09), (0.17, 0.05), (0.32, 0), (0, 0.01)], flat('oldShield' if k % 2 else 'oldShieldB', '#6a4038' if k % 2 else '#4f5a5c', bands=True), n=(12, 7)[lod], M=Matrix.Translation((x, 0.09, 0.95 + 0.06 * (k % 2))) @ tilt(90))
    return out(m, cols, high, [point('door', (door, 0.1, 1.0), (door, -1.0, 0), 0), point('stand', (0.3, 1.4, 0), (0.3, 1.4, 0), 180), point('light', (hw - 0.35, d - 0.45, 0.8))])


def tarp_street(spec, lod=0):
    """Ten metres of the pickers' street: tarpaulins of every colour of dirt slung between poles over the way, spread out for selling below.
    The way runs along x, four metres wide."""
    m, rnd, cols = begin(spec, lod)
    t = wood(OLD)
    tones = ('#8f7f62', '#6f7060', '#a08a62', '#7a5a48', '#5f6a70')
    H = {}
    for k in range(5):
        x = -5 + 2.5 * k
        for s in (-1, 1):
            z = 2.55 + 0.3 * math.sin(k * 2.3 + s)
            H[k, s] = (x, s * 2.3, z)
            if lod < 2 or k % 2 == 0:
                rod(m, T(), (x + 0.03 * s, s * 2.34, -0.3), H[k, s], 0.05, t['Z'], n=(7, 5, 4)[lod])
                cols.append(((x - 0.07, s * 2.34 - 0.07, 0), (x + 0.07, s * 2.34 + 0.07, z)))
            if lod == 0:
                rope(m, [H[k, s], (x, s * 3.3, 0.0)], 0.012, n=4)
                m.box((x - 0.025, s * 3.3 - 0.025, -0.1), (x + 0.025, s * 3.3 + 0.025, 0.14), t['Z'], skip=('bottom',))
    for k in range(4):  # each cloth sags its own way
        n = (4, 2, 1)[lod]
        a, b, c, d = (Vector(H[k, -1]), Vector(H[k + 1, -1]), Vector(H[k + 1, 1]), Vector(H[k, 1]))
        lift = 0.02 + 0.05 * (k % 2)
        g = []
        for j in range(2 * n + 1):
            for i in range(n + 1):
                u, w_ = i / n, j / (2 * n)
                p = a.lerp(b, u).lerp(d.lerp(c, u), w_)
                over = -0.14 + 1.28 * u
                p.x = a.x + 2.5 * over
                p.z += lift - 0.42 * math.sin(math.pi * u) * math.sin(math.pi * w_) - 0.1 * abs(over - 0.5)
                g.append(tuple(p))
        two(m, g, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(2 * n) for i in range(n)], cloth(tones[k]), smooth=True)
        if lod == 0 and k % 2:
            j = 3 * (n + 1) + 1
            p = [Vector(g[q]) + UP * 0.012 for q in (j, j + 1, j + n + 2, j + n + 1)]
            two(m, [tuple(q) for q in p], [(0, 1, 2, 3)], cloth(tones[(k + 3) % 5]))
    if lod == 0:  # what is for sale, unwashed, on cloths along both sides
        for k in range(6):
            x, s = -4.1 + 1.65 * k, 1 if k % 2 else -1
            y = s * 1.62
            m.box((x - 0.65, y - 0.42, 0.0), (x + 0.65, y + 0.42, 0.02), cloth(tones[(k + 1) % 5]), skip=('bottom',))
            for j in range(7):
                a, q = j * 2.399 + k, 0.13 + 0.05 * j
                p = (x + 1.3 * q * math.cos(a), y + 0.75 * q * math.sin(a), 0.03)
                if j % 3 == 0:
                    pot(m, T(*p), 0.07, 0.15, flat('graveCup', '#8a7a62'), n=7)
                elif j % 3 == 1:
                    m.strut((p[0] - 0.2, p[1], 0.035), (p[0] + 0.2, p[1] + 0.06, 0.04), 0.04, 0.014, dot('#5a4a40'))
                else:
                    boulder(m, rnd, (p[0], p[1], 0.05), (0.08, 0.06, 0.05), flat('graveEarth', '#7a6850', bands=True), n=6, foot=False)
    return out(m, cols, 2.9)


def straw_man(m, M, k, lod, rnd):
    """One straw soldier on his pole, a face of two dabs and a line."""
    straw, band = flat('strawA', STRAW, bands=True), dot('#7a5f3a')
    n = (8, 5, 4)[lod]
    m.box((-0.035, -0.02, -0.3), (0.035, 0.05, 0.8), wood(OLD)['Z'], M=M, skip=('bottom', 'top'))
    m.lathe([(0.0, 0.62), (0.2, 0.6), (0.13, 0.95), (0.2, 1.32), (0.17, 1.42), (0.05, 1.5)], straw, n=n, M=M @ Matrix.Diagonal((1, 0.72, 1, 1)))
    P.ball(m, tuple(M @ Vector((0, 0, 1.6))), 0.115, flat('strawFace', '#cbb079'), n=n, rings=(5, 4, 3)[lod], squash=(0.95, 0.95, 1.15))
    m.tube([(tuple(M @ Vector((-0.5, 0, 1.3 + 0.05 * math.sin(k)))), 0.055), (tuple(M @ Vector((0, 0, 1.36))), 0.075), (tuple(M @ Vector((0.5, 0, 1.3 + 0.06 * math.cos(k * 1.7)))), 0.055)], straw, n=(6, 4, 3)[lod], cap_start=True, cap_end=True)
    if lod:
        return
    for z, r in ((0.95, 0.137), (1.36, 0.202)):
        m.lathe([(r, z - 0.02), (r + 0.008, z), (r, z + 0.02)], band, n=n, M=M @ Matrix.Diagonal((1, 0.74, 1, 1)))
    tar = dot('#241f1c')
    for s in (-1, 1):
        m.box((s * 0.042 - 0.013, -0.113, 1.615), (s * 0.042 + 0.013, -0.095, 1.64), tar, M=M)
        m.box((s * 0.44 - 0.008, -0.062, 1.24), (s * 0.44 + 0.008, 0.062, 1.36), band, M=M @ Matrix.Translation((0, 0, 0.0)))
    q = (0.0, 0.01, -0.012, 0.016)[k % 4]  # somebody has taken trouble with the lines
    for s in (-1, 1):
        m.strut(tuple(M @ Vector((0, -0.111, 1.56))), tuple(M @ Vector((s * 0.034, -0.105, 1.56 + q))), 0.01, 0.012, tar)


def straw_rank(spec, lod=0):
    """Ten of the straw soldiers in a rank along x, 1.4 apart. Thirty ranks make the army."""
    m, rnd, cols = begin(spec, lod)
    for k in range(10):
        x = -6.3 + 1.4 * k
        straw_man(m, T(x, rnd.uniform(-0.05, 0.05), 0, rnd.uniform(-8, 8)) @ tilt(rnd.uniform(-4, 4), 'Y'), k + spec['seed'], lod, rnd)
        cols.append(((x - 0.18, -0.15, 0), (x + 0.18, 0.15, 1.7)))
    return out(m, cols, 1.7)


def field_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 5))
    if what == 'strawOne':
        straw_man(m, T(), spec.get('k', 3), 0, rnd)
    elif what == 'spearFence':  # three metres of it, every point downward
        for k in range(10):
            x, h = -1.35 + 0.3 * k, 1.35 + 0.12 * ((k * 5) % 4)
            rod(m, T(), (x, 0, 0.12), (x + 0.03 * math.sin(k * 2), 0.0, h), 0.018, (d if k % 3 else t)['Z'], n=6)
            m.add([(x - 0.045, 0, 0.16), (x, -0.014, 0.16), (x + 0.045, 0, 0.16), (x, 0.014, 0.16), (x, 0, -0.16)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 1, 2, 3)], dot('#6f6a66'), smooth=False, hint=lambda c, o=x: Vector((c.x - o, c.y * 9, 0.05)))
            m.lathe([(0.02, 0.15), (0.028, 0.18), (0.02, 0.24)], dot('#5a4a40'), n=6, M=T(x))
        for z in (0.55, 1.1):
            rope(m, [(-1.5, 0.0, z), (-0.75, -0.024, z - 0.01), (0, 0.024, z), (0.75, -0.024, z + 0.01), (1.5, 0, z)], 0.014)
            for k in range(10):
                m.lathe([(0.02, -0.03), (0.03, 0), (0.02, 0.03)], dot(ROPE), n=6, M=T(-1.35 + 0.3 * k, 0, z))
    elif what == 'armourCrow':  # a turnip with a great deal of character, and a wren's house where the heart was
        rod(m, T(), (0, 0.03, -0.4), (0, 0, 1.75), 0.045, d['Z'], n=7)
        rod(m, T(), (-0.75, 0, 1.42), (0.75, 0, 1.46), 0.035, d['X'], n=6)
        steel, dark = flat('oldPlate', '#7d7a78', bands=True), dot('#2b2622')
        m.lathe([(0.24, 0.85), (0.2, 1.0), (0.26, 1.25), (0.22, 1.5), (0.1, 1.56)], steel, n=14, M=Matrix.Diagonal((1, 0.76, 1, 1)))
        for k in range(8):  # skirt of plates
            a = 2 * math.pi * k / 8
            m.box((-0.09, -0.008, -0.3), (0.09, 0.008, 0), dot('#6b5a52'), M=T(0.235 * math.cos(a), 0.18 * math.sin(a), 0.87, math.degrees(a) + 90) @ tilt(9))
        P.ball(m, (0.09, -0.175, 1.3), 0.062, dark, n=10, rings=5, squash=(1, 0.42, 1))
        m.lathe([(0.05, 0.0), (0.075, 0.012), (0.05, 0.03)], flat('twigNest', '#7a6242', bands=True), n=10, M=Matrix.Translation((0.09, -0.19, 1.3)) @ tilt(90))
        for k in range(5):
            m.strut((0.07 + 0.012 * k, -0.2, 1.27), (0.05 + 0.03 * k, -0.25 - 0.01 * (k % 2), 1.21 + 0.01 * k), 0.008, 0.005, dot(STRAW))
        for s in (-1, 1):
            m.lathe([(0.1, 0), (0.13, 0.05), (0.08, 0.12), (0, 0.14)], steel, n=9, M=Matrix.Translation((s * 0.24, 0, 1.4)) @ tilt(s * 60, 'Y'))
            m.tube([((s * 0.3, 0, 1.42), 0.06), ((s * 0.7, 0, 1.44), 0.075)], cloth('#8f7f62'), n=7, cap_end=True, side_ref=(0, 1, 0))
        turnip = flat('turnip', '#d8cdc0')
        P.ball(m, (0, -0.01, 1.78), 0.15, turnip, n=12, rings=8, squash=(1, 1, 1.0))
        m.lathe([(0.135, 1.84), (0.11, 1.9), (0, 1.93)], flat('turnipTop', '#8f5a78'), n=12, M=T(0, -0.01))
        for s in (-1, 1):
            P.ball(m, (s * 0.055, -0.14, 1.8), 0.024, dark, n=6, rings=4)
            m.strut((s * 0.09, -0.142, 1.862 - 0.01 * s), (s * 0.03, -0.15, 1.84), 0.02, 0.012, dark)
        m.tube([((-0.06, -0.14, 1.71), 0.009), ((0, -0.147, 1.695), 0.011), ((0.07, -0.137, 1.725), 0.008)], dark, n=5, cap_start=True, cap_end=True)
        P.ball(m, (0.01, -0.165, 1.755), 0.022, turnip, n=6, rings=4, squash=(0.8, 1, 1.2))
        for k in range(5):
            a = k * 1.3
            G.leaf(m, (0.03 * math.cos(a), 0.03 * math.sin(a), 1.92), (math.cos(a), math.sin(a), 0.001), 0.24, 0.07, flat('roseLeaf', '#5f7a42'), droop=0.4, rise=0.9, parts=2)
    elif what == 'weapons':  # the rack of wooden arms, and the ladle
        for x in (-1.1, 1.1):
            m.box((x - 0.05, -0.25, 0), (x + 0.05, 0.25, 0.07), d['Y'])
            m.strut((x, -0.2, 0.05), (x, 0.02, 1.3), 0.06, 0.06, d['Z'])
            m.strut((x, 0.2, 0.05), (x, 0.02, 1.3), 0.05, 0.05, d['Z'])
        for z, y in ((0.42, -0.17), (1.22, -0.03)):
            m.box((-1.2, y - 0.03, z), (1.2, y + 0.02, z + 0.06), t['X'])
        for k in range(9):
            x = -0.95 + 0.235 * k
            M = Matrix.Translation((x, -0.27, 0.03)) @ tilt(-11)
            p = wood((PALE, MID, '#94785a')[k % 3])
            if k % 3 == 1:
                rod(m, M, (0, 0, 0), (0, 0, 2.0), 0.02, p['Z'], n=6)
                m.taper((0, 0), 2.0, 2.24, (0.07, 0.03), (0.01, 0.01), p['Z'], M=M)
            elif k == 5 or k % 3 != 1 and k != 6:
                m.box((-0.035, -0.012, 0.3), (0.035, 0.012, 1.25), p['Z'], M=M)
                m.box((-0.09, -0.022, 0.25), (0.09, 0.022, 0.3), p['X'], M=M)
                rod(m, M, (0, 0, 0.02), (0, 0, 0.25), 0.02, p['Z'], n=6)
            else:  # the ladle has the most dents
                rod(m, M, (0, 0, 0.05), (0, 0, 1.25), 0.022, p['Z'], n=6)
                m.lathe([(0, 0.0), (0.09, 0.03), (0.12, 0.1), (0.1, 0.1), (0.07, 0.045), (0, 0.02)], p['Z'], n=11, M=M @ Matrix.Translation((0, -0.05, 1.3)) @ tilt(70))
    elif what == 'pigeonholes':  # the letter cart: soon, when passing, too late but still, and mothers
        boards = P.planked('#7a5a3e', 0.18)
        for s in (-1, 1):
            P.wheel(m, Matrix.Translation((s * 0.88, 0.0, 0.5)) @ tilt(90, 'Y'), 0.5, t['X'], spokes=8, t=0.06, rim=0.07, hub=0.08, tyre=iron())
            m.box((s * 0.6 - 0.04, -2.0, 0.55), (s * 0.6 + 0.04, 0.8, 0.63), d['Y'])
        rod(m, T(), (-0.86, 0, 0.5), (0.86, 0, 0.5), 0.035, iron(), n=6)
        m.box((-0.6, -2.0, 0.55), (0.6, -1.93, 0.62), d['X'])
        m.box((-0.72, -0.45, 0.63), (0.72, 0.75, 0.7), boards)
        for s in (-1, 1):
            m.strut((s * 0.5, -1.6, 0), (s * 0.5, -1.6, 0.56), 0.05, 0.05, d['Z'])
        # the case, its holes to the right side of the way: front (-x is the horse's left; holes look to +y's side: the back)
        x0, x1, y0, y1, z0, z1 = -0.7, 0.7, 0.15, 0.72, 0.7, 2.05
        m.box((x0, y0, z0), (x1, y0 + 0.03, z1), boards)
        for s in (x0, x1 - 0.03):
            m.box((s, y0 + 0.03, z0), (s + 0.03, y1, z1), boards)
        zs = [z0, z0 + 0.45, z0 + 0.75, z0 + 1.05, z1 - 0.03]
        for z in zs:
            m.box((x0 + 0.03, y0 + 0.03, z), (x1 - 0.03, y1, z + 0.03), t['X'])
        for r, k in ((1, 4), (2, 4), (3, 3)):
            for j in range(1, k):
                x = x0 + (x1 - x0) * j / k
                m.box((x - 0.012, y0 + 0.03, zs[r] + 0.03), (x + 0.012, y1, zs[r + 1]), t['Z'])
        for r, k in ((0, 1), (1, 4), (2, 4), (3, 3)):
            for j in range(k):
                x, w = x0 + (x1 - x0) * (j + 0.5) / k, (x1 - x0) / k
                m.box((x - min(0.16, w * 0.32), y1, zs[r + 1] - 0.002), (x + min(0.16, w * 0.32), y1 + 0.008, zs[r + 1] + 0.032), flat('mapA', '#e6dcc2'))
                for q in range(1 + (r + j * 3) % 4 if r else 9):
                    b = x - w * 0.36 + (0.03 * q if r else 0.12 * q)
                    if b < x + w * 0.4:
                        m.box((b, y0 + 0.12, zs[r] + 0.031), (b + 0.012, y1 - 0.05 - 0.02 * (q % 3), zs[r] + 0.2 + 0.02 * (q % 2)), flat(('mapA', 'mapB')[q % 2], ('#e6dcc2', '#dccfa8')[q % 2]))
        m.box((x0 - 0.12, y0 - 0.1, z1), (x1 + 0.12, y1 + 0.22, z1 + 0.04), d['X'], M=Matrix.Translation((0, 0.4, z1)) @ tilt(-5) @ Matrix.Translation((0, -0.4, -z1)))
        L._bell(m, (0.78, 0.7, 1.9), 0.06)
        P.sack(m, cloth('#c2b28a'), w=0.4, h=0.4, M=T(-0.35, -0.15, 0.7))
        P.sack(m, cloth('#a08d6a'), w=0.4, h=0.36, M=T(0.25, -0.18, 0.7, 40))
    elif what == 'listenJar':  # a skin over a jar, and an ear on it in grease
        pot(m, T(), 0.42, 0.78, flat('listenClay', '#7a5a44', bands=True), n=16, neck=0.78)
        m.lathe([(0.36, 0.7), (0.4, 0.78), (0.33, 0.8), (0, 0.785)], flat('drumSkin', '#d2bd94'), n=16)
        m.lathe([(0.37, 0.69), (0.395, 0.71), (0.37, 0.73)], dot(ROPE), n=16)
        for k in range(10):
            a = 2 * math.pi * k / 10
            rod(m, T(), (0.38 * math.cos(a), 0.38 * math.sin(a), 0.72), (0.31 * math.cos(a + 0.2), 0.31 * math.sin(a + 0.2), 0.6), 0.008, dot(ROPE), n=4)
        m.lathe([(0.042, 0.7925), (0.055, 0.7925)], flat('greaseEar', '#a88c62'), n=9, M=T(0.04, -0.06, 0) @ Matrix.Diagonal((0.8, 1.25, 1, 1)), hint=(0, 0, 1))
        m.lathe([(0.0, 0.7925), (0.02, 0.7925)], flat('greaseEar', '#a88c62'), n=6, M=T(0.035, -0.05, 0), hint=(0, 0, 1))
    elif what == 'washHooks':  # twelve hooks, six by one hand and six by another, and a niche with a bit of soap
        m.box((-1.5, 0, 1.5), (1.5, 0.05, 1.68), t['X'])
        for x in (-1.35, 0, 1.35):
            m.box((x - 0.04, 0.05, 0.0), (x + 0.04, 0.12, 1.75), d['Z'], skip=('bottom',))
        for k in range(12):
            x = -1.32 + 0.24 * k
            q = 0.0 if k < 6 else 0.006 * math.sin(k * 3)
            m.tube([((x, 0.0, 1.62 + q), 0.012), ((x, -0.05, 1.6 + q), 0.011), ((x, -0.075, 1.555), 0.01), ((x, -0.05, 1.525), 0.009), ((x, -0.025, 1.54), 0.007)], iron() if k < 6 else dot('#5a5450'), n=5, cap_end=True, side_ref=(1, 0, 0))
        m.box((-0.24, -0.02, 1.05), (0.24, 0.05, 1.1), t['X'])
        m.box((-0.07, 0.0, 1.1), (0.05, 0.045, 1.135), flat('soapEnd', '#c9b98a'))
        two(m, [(0.95, -0.075, 1.56), (1.2, -0.07, 1.55), (1.18, -0.06, 0.95), (0.93, -0.08, 0.9)], [(0, 1, 2, 3)], cloth('#c9bfa6'))
    elif what == 'twinAltars':  # back to back, one wall between them, a crack at the height of a mouth
        S, top = P.stone(0.5, 0.24, hexcol='#9a968a'), flat('altarSlab', '#aeaba0')
        crack = dot('#2b2622')
        m.box((-1.5, -0.13, -0.2), (1.5, 0.13, 2.1), S, skip=('bottom',))
        m.box((-1.62, -0.24, 2.1), (1.62, 0.24, 2.22), top)
        for s in (-1, 1):
            tone = ('#8a4a3a', '#3f5f7a')[s > 0]
            m.box((-0.95, min(s * 0.13, s * 0.75), -0.2), (0.95, max(s * 0.13, s * 0.75), 0.86), S, skip=('bottom',))
            m.box((-1.05, min(s * 0.13, s * 0.83), 0.86), (1.05, max(s * 0.13, s * 0.83), 0.96), top)
            m.box((-0.5, min(s * 0.52, s * 0.835), 0.963), (0.5, max(s * 0.52, s * 0.835), 0.968), cloth(tone))
            two(m, [(-0.5, s * 0.842, 0.966), (0.5, s * 0.842, 0.966), (0.5, s * 0.842, 0.55), (0, s * 0.842, 0.46), (-0.5, s * 0.842, 0.55)], [(0, 1, 2, 3, 4)], cloth(tone))
            bowl(m, T(0, s * 0.38, 0.96), 0.14, flat('kitBronzeB', '#5c5236'), n=11, deep=0.7)
            for x in (-0.7, 0.7):
                rod(m, T(), (x, s * 0.36, 0.96), (x, s * 0.36, 1.2), 0.03, flat('candleWax', '#d8cdb2'), n=7)
            for k in range(3):
                rod(m, T(), (-0.03 + 0.03 * k, s * 0.38, 1.0), (-0.05 + 0.05 * k, s * 0.38, 1.3), 0.005, dot('#6a4038'), n=4)
            z, x = 1.98, 0.28  # the crack
            for dx, dz in ((0.05, -0.2), (-0.07, -0.2), (0.04, -0.14), (-0.03, -0.16)):
                m.strut((x, s * 0.133, z), (x + dx, s * 0.133, z + dz), 0.022, 0.012, crack)
                x, z = x + dx, z + dz
    elif what == 'contract':  # a contract under glass, with a bowl of oranges
        lac = P.timber('#6a3028')
        m.box((-0.62, -0.32, 0), (0.62, 0.32, 0.8), P.planked('#6a4a38', 0.2), skip=('bottom',))
        m.box((-0.7, -0.4, 0.8), (0.7, 0.4, 0.88), lac['X'])
        M = Matrix.Translation((0.0, 0.1, 0.92)) @ tilt(32)
        m.box((-0.42, -0.02, -0.02), (0.42, 0.56, 0.02), lac['X'], M=M)
        m.box((-0.36, 0.03, 0.02), (0.36, 0.51, 0.024), flat('mapA', '#e6dcc2'), M=M)
        for k in range(9):
            m.box((-0.31, 0.45 - 0.044 * k, 0.0242), (0.31 - 0.09 * ((k * 3) % 4), 0.458 - 0.044 * k, 0.0262), dot('#3a332c'), M=M)
        for k, c in enumerate(('#8a3a30', '#3f5f7a', '#4f6a3a', '#2b2622')):  # underlined, in four inks
            m.box((-0.31, 0.078 - 0.012 * k, 0.0242), (0.2, 0.083 - 0.012 * k, 0.0262), dot(c), M=M)
        for x in (-0.42, 0.36):
            m.box((x, -0.02, 0.02), (x + 0.06, 0.56, 0.05), lac['Y'], M=M)
        for y in (-0.02, 0.51):
            m.box((-0.36, y, 0.02), (0.36, y + 0.05, 0.05), lac['X'], M=M)
        bowl(m, T(0.48, -0.2, 0.88), 0.15, flat('coinBowl', '#5f6f78'), n=12, deep=0.5)
        for k in range(5):
            a = k * 1.4
            P.ball(m, (0.48 + (0.06 * math.cos(a) if k < 4 else 0), -0.2 + (0.06 * math.sin(a) if k < 4 else 0), 0.965 + (0.055 if k == 4 else 0)), 0.045, flat('orangeFruit', '#d0802f'), n=8, rings=5)
    elif what == 'pawStone':
        boulder(m, rnd, (0, 0, 0), (0.42, 0.24, 0.85), rock('#8a8576'), n=8)
        m.box((-0.17, -0.27, 0.32), (0.17, -0.1, 0.68), flat('altarSlab', '#aeaba0'))
        dk = dot('#4a4440')
        P.ball(m, (0, -0.27, 0.44), 0.05, dk, n=8, rings=4, squash=(1.15, 0.25, 0.85))
        for x, z in ((-0.075, 0.52), (-0.027, 0.56), (0.027, 0.56), (0.075, 0.52)):
            P.ball(m, (x, -0.27, z), 0.024, dk, n=6, rings=4, squash=(0.8, 0.4, 1.15))
    elif what == 'onionBowl':
        bowl(m, T(), 0.15, flat('coinBowl', '#5f6f78'), n=13, deep=0.6)
        P.ball(m, (0.01, 0, 0.075), 0.05, flat('onionSkin', '#b0743a'), n=9, rings=6)
        m.taper((0.01, 0), 0.115, 0.17, (0.02, 0.02), (0.006, 0.006), flat('onionSkin', '#b0743a'))
        m.lathe([(0, 0.02), (0.15, 0.005), (0.155, 0), (0, 0.0)], wood(MID)['X'], n=13, M=Matrix.Translation((0.22, 0.03, 0.09)) @ tilt(62, 'Y'))
        P.ball(m, (0.245, 0.03, 0.105), 0.02, wood(MID)['X'], n=6, rings=4)


# -- the Southern Wilds: Upperleaf --------------------------------------------------------------------------------------------

def _oak():
    return flat('upperBark', '#7a664c', bands=True), [flat('upperLeaf%d' % k, c) for k, c in enumerate(('#4a6a32', '#64853c', '#86a24c'))], flat('upperDeck', '#9a7c54', bands=True)


def _ring_deck(m, cols, z, r0, r1, lod, mat, dark, gaps=(), rails=True, rope_=None, n=24):
    """A deck of boards round a trunk, on struts, railed. `gaps`: (bearing in degrees, half width in metres) left open."""
    k_ = (n, n // 2, max(8, n // 3))[lod]
    m.lathe([(r0, z - 0.02), (r1, z), (r1, z - 0.24), (r0, z - 0.26)], mat, n=k_, smooth=False)
    if lod == 0:  # the boards' joints
        for i in range(n * 2):
            a = 2 * math.pi * (i + 0.5) / (n * 2)
            q0, q1 = r0 + 0.1, r1 * math.cos(math.pi / n) - 0.03
            m.strut((q0 * math.cos(a), q0 * math.sin(a), z - 0.0085), (q1 * math.cos(a), q1 * math.sin(a), z + 0.0015), 0.02, 0.005, dark)
    if lod < 2:
        for i in range(k_ // 2):
            a = 2 * math.pi * (i + 0.5) / (k_ // 2)
            m.strut((r0 * 0.98 * math.cos(a), r0 * 0.98 * math.sin(a), z - 0.26 - (r1 - r0) * 0.75), ((r1 - 0.5) * math.cos(a), (r1 - 0.5) * math.sin(a), z - 0.24), 0.16, 0.2, dark)
        m.lathe([(r1 - 0.62, z - 0.42), (r1 - 0.42, z - 0.42), (r1 - 0.42, z - 0.24), (r1 - 0.62, z - 0.24)], dark, n=k_, smooth=False, loop=True)
    steps = 9
    for i in range(steps):  # the floor as four bands of boxes, open in the middle where the trunk stands
        a0, a1 = math.pi / 2 * i / steps, math.pi / 2 * (i + 1) / steps
        x0, x1, y = r1 * math.sin(a0), r1 * math.sin(a1), r1 * math.cos((a0 + a1) / 2)
        for sx in (-1, 1):
            a, b = sorted((sx * x0, sx * x1))
            cols.append(((a, -y, z - 0.3), (b, y, z)))
    if not rails:
        return
    posts = max(8, round(2 * math.pi * r1 / 1.5))
    here = lambda a: any(abs((a - math.radians(g) + math.pi) % (2 * math.pi) - math.pi) * r1 < w for g, w in gaps)
    for i in range(posts):
        a, b = 2 * math.pi * i / posts, 2 * math.pi * (i + 1) / posts
        q = r1 - 0.12
        if here((a + b) / 2):
            continue
        p0, p1 = (q * math.cos(a), q * math.sin(a)), (q * math.cos(b), q * math.sin(b))
        cols.append(((min(p0[0], p1[0]) - 0.06, min(p0[1], p1[1]) - 0.06, z), (max(p0[0], p1[0]) + 0.06, max(p0[1], p1[1]) + 0.06, z + 1.0)))
        if lod == 2:
            continue
        for p in (p0, p1) if here((b + 2 * math.pi / posts / 2)) else (p0,):
            m.box((p[0] - 0.05, p[1] - 0.05, z - 0.01), (p[0] + 0.05, p[1] + 0.05, z + 1.05), dark, skip=('bottom',))
        for h in ((0.5, 0.95) if lod == 0 else (0.95,)):
            m.strut((p0[0], p0[1], z + h), (p1[0], p1[1], z + h), 0.05, 0.06, rope_ or dark)


def _round_stair(m, cols, z0, z1, r0, r1, a0, turns, lod, mat, dark):
    """A stair round a trunk from z0 to z1, starting at bearing a0 (degrees), going up counter-clockwise. Gives (verts, faces) of a
    smooth ramp to walk on and the bearing it ends at."""
    n = max(8, round((z1 - z0) / 0.2))
    v, f = [], []
    N = (n, n // 2, n // 4)[lod]
    for i in range(N):
        a = math.radians(a0) + 2 * math.pi * turns * (i + 0.5) / N
        z = z0 + (z1 - z0) * (i + 1) / N
        half = math.pi * turns / N * 1.12
        p = [(q * math.cos(a + s * half), q * math.sin(a + s * half)) for q, s in ((r0, -1), (r1, -1), (r1, 1), (r0, 1))]
        t = (0.07, 0.2, 0.4)[lod]
        m.add([(x, y, z) for x, y in p] + [(x, y, z - t) for x, y in p], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, smooth=False,
              hint=lambda c, o=Vector((sum(q[0] for q in p) / 4, sum(q[1] for q in p) / 4, z - t / 2)), k=t: Vector(((c.x - o.x) * 0.3, (c.y - o.y) * 0.3, (c.z - o.z) * 3 / k * 0.4)))
        if lod == 0 and i % 2 == 0:  # each on a peg out of the bole
            m.strut((r0 * 0.9 * math.cos(a), r0 * 0.9 * math.sin(a), z - 0.5), ((r1 - 0.2) * math.cos(a), (r1 - 0.2) * math.sin(a), z - 0.07), 0.08, 0.1, dark)
    k = 40
    for i in range(k + 1):
        a = math.radians(a0) + 2 * math.pi * turns * i / k
        for q in (r0 - 0.2, r1):
            v.append((q * math.cos(a), q * math.sin(a), z0 + (z1 - z0) * i / k))
        if i:
            f.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    if lod < 2:
        g = (24, 12)[lod]
        hand = []
        for i in range(g + 1):
            a, z = math.radians(a0) + 2 * math.pi * turns * i / g, z0 + (z1 - z0) * i / g
            hand.append(((r1 - 0.06) * math.cos(a), (r1 - 0.06) * math.sin(a), z + 1.0))
            m.strut((hand[-1][0], hand[-1][1], z), hand[-1], 0.05, 0.05, dark)
        rope(m, hand, 0.028, n=4)
    return (v, f), (a0 + 360 * turns) % 360


def _leaf_house(m, cols, lod, rnd, at, z, turn, size, tone, lamp=True, reach=0.75):
    """One of Upperleaf's houses: bark boards, a round window or two, a roof of leaf thatch gone green."""
    mat = P.planked(tone, 0.24)
    M, top = cabin(m, cols, lod, at, z, turn, size, mat, wood('#6b5236'), thatch(('#6f7c46', '#7d8450')[rnd.random() < 0.4]), door=(0.0, 0.95, 1.95), wins='LR', reach=reach, courses=2, win=(0.7, 0.7), bars=False)
    if lod == 0 and lamp:
        w, d, h = size
        P.lantern(m, tuple(M @ Vector((0.75, -d / 2 - 0.42, h - 0.12))), r=0.13, paper='#e6c98a')
        m.strut(tuple(M @ Vector((0.75, -d / 2 + 0.05, h - 0.1))), tuple(M @ Vector((0.75, -d / 2 - 0.46, h - 0.1))), 0.04, 0.05, dot(DARK))
    return M, top


def upper_tree(spec, lod=0):
    """One of the great trees of Upperleaf, forty metres high, with a stair round its bole, two decks and what is built on them. `kind`
    market: shops about one wide ring, and a library in the hollow of the bole. `kind` homes: five houses on two decks. `kind` garden: beds
    and hanging baskets, and the watch deck far up."""
    m, rnd, cols = begin(spec, lod)
    bark, leaf, deck = _oak()
    dark, kind = dot('#5a4632'), spec['kind']
    Z0, Z1, R = 10.0, spec.get('z1', 17.5), {'market': 11.0, 'homes': 9.4, 'garden': 8.6}[kind]
    R1 = {'market': 7.4, 'homes': 7.6, 'garden': 6.2}[kind]
    bend = rnd.uniform(-0.5, 0.5)
    spine = [(0, 0, -1.6), (0, 0, 2.0), (0, 0, Z0 + 1), (0, 0, Z1 + 1.5), (bend, 0.6, 26.0), (bend * 0.4, 0.9, 33.0), (0.3, 0.5, 38.0)]
    radii = [4.6, 3.1, 2.55, 2.1, 1.65, 1.0, 0.4]
    W._bole(m, cols, spine, radii, Smooth(bark), lod)
    W._roots(m, cols, rnd, (0, 0), 3.6, (10, 9, 6)[lod], 11.0, 3.8, Smooth(bark), lod, skip=((-math.pi / 2, 0.42),))
    W._boughs(m, rnd, spine[3:], radii[3:], 9, 0.3, 11.5, 3.4, 5.0, Smooth(bark), leaf, lod, vines=1, lesser=True)
    # the way up: one turn to the first deck and one more to the second
    a0, turn1 = -100.0, 1.05
    ramp1, a1 = _round_stair(m, cols, 0.0, Z0, 3.35, 4.7, a0, turn1, lod, deck, dark)
    ramp2, a2 = _round_stair(m, cols, Z0, Z1, 2.5, 3.6, 40.0, 0.85, lod, deck, dark)
    _ring_deck(m, cols, Z0, 4.72, R, lod, deck, dark, gaps=((90, 1.1), (0, 1.1), (180, 1.1), (-90, 1.1)), n=(28 if kind == 'market' else 24))
    _ring_deck(m, cols, Z1, 3.62, R1, lod, deck, dark, gaps=((90, 0.0), (180, 1.1)), n=20)
    # landings, where a stair comes up through its deck
    for (r0, r1, z, b0, b1) in ((2.5, 4.74, Z0, a1 - 4, a1 + 262), (2.2, 3.64, Z1, a2 - 4, a2 + 250)):
        k = (20, 10, 5)[lod]
        v, f = [], []
        for i in range(k + 1):
            b = math.radians(b0 + (b1 - b0) * i / k)
            for q in (r0, r1):
                v += [(q * math.cos(b), q * math.sin(b), z - 0.02), (q * math.cos(b), q * math.sin(b), z - 0.2)]
            if i:
                j = 4 * i
                f += [(j - 4, j - 2, j + 2, j), (j - 3, j + 1, j + 3, j - 1)]
        m.add(v, f[::2], deck, smooth=False, hint=(0, 0, 1))
        m.add(v, f[1::2], deck, smooth=False, hint=(0, 0, -1))
        m.add(v[:4], [(0, 1, 3, 2)], deck, smooth=False, hint=(math.sin(math.radians(b0)), -math.cos(math.radians(b0)), 0))
        m.add(v[-4:], [(0, 1, 3, 2)], deck, smooth=False, hint=(-math.sin(math.radians(b1)), math.cos(math.radians(b1)), 0))
    pts = [point('stairFoot', (4.0 * math.cos(math.radians(a0)), 4.0 * math.sin(math.radians(a0)), 0), (0.0, -5.6, 0), 180)]
    for k, b in enumerate((0, 90, 180, 270)):  # where walks come in
        pts.append(point('walk%d' % k, (R * math.cos(math.radians(b)), R * math.sin(math.radians(b)), Z0), ((R - 1.2) * math.cos(math.radians(b)), (R - 1.2) * math.sin(math.radians(b)), Z0), (b + 90) % 360))
    tones = ('#8a6a48', '#9a7a54', '#7f6448', '#94724a')

    def ring(count, r, z, size, first, step, k0=0, **more):
        for k in range(count):
            b = first + step * k
            c, s = math.cos(math.radians(b)), math.sin(math.radians(b))
            M, top = _leaf_house(m, cols, lod, rnd, (r * c, r * s), z, b - 90, size, tones[(k + k0) % 4], **more)  # its door to the bole
            pts.append(point('door%d' % (k + k0), tuple(M @ Vector((0, -size[1] / 2, 1.0))), tuple(M @ Vector((0, -size[1] / 2 - 0.8, 0))), (b + 90) % 360))
    if kind == 'market':
        ring(4, R - 1.75, Z0, (3.6, 2.5, 2.35), 45, 90)
        if lod == 0:  # goods set out before the shops, and lamps from the boughs
            for k in range(4):
                b = math.radians(45 + 90 * k + 17)
                x, y = 6.4 * math.cos(b), 6.4 * math.sin(b)
                pot(m, T(x, y, Z0), 0.24, 0.3, flat('weave0', '#a08a5c'), n=9, neck=0.95)
                for j in range(6):
                    P.ball(m, (x + 0.12 * math.cos(j), y + 0.12 * math.sin(j * 1.3), Z0 + 0.3), 0.075, flat(('orangeFruit', 'turnip')[k % 2], ('#d0802f', '#d8cdc0')[k % 2]), n=6, rings=4)
                P.crate(m, (x + 0.5, y - 0.2, Z0), (x + 0.95, y + 0.2, Z0 + 0.4), P.planked('#94785a', 0.16), dot(OLD))
            for k in range(6):
                b = k * 1.05 + 0.5
                P.lantern(m, (8.0 * math.cos(b), 8.0 * math.sin(b), Z0 + 5.2), r=0.24, paper='#e6c98a')
                rod(m, T(), (8.0 * math.cos(b), 8.0 * math.sin(b), Z0 + 5.2), (3.0 * math.cos(b), 3.0 * math.sin(b), Z0 + 7.0), 0.018, dot(ROPE), n=3)
        # the library: a door into the hollow of the bole, on the upper deck, with shelves showing
        b = math.radians(a2 + 125)
        M = Matrix.Translation((1.92 * math.cos(b), 1.92 * math.sin(b), Z1)) @ kit.rot_z(math.degrees(b) + 90)
        m.box((-0.75, -0.42, 0), (0.75, 0.3, 2.5), bark, M=M, skip=('bottom',))
        m.box((-0.52, -0.45, 0.02), (0.52, -0.4, 2.02), dot('#2b2622'), M=M)
        if lod < 2:
            for s in (-1, 1):
                m.box((s * 0.6 - 0.09, -0.56, 0), (s * 0.6 + 0.09, -0.38, 2.12), dark, M=M, skip=('bottom',))
            m.box((-0.8, -0.6, 2.06), (0.8, -0.36, 2.26), dark, M=M)
            for k in range(4):
                z = 0.4 + 0.42 * k
                m.box((-0.5, -0.5, z - 0.03), (0.5, -0.4, z), deck, M=M)
                if lod == 0:
                    for j in range(11):
                        h = 0.2 + 0.05 * ((j * 7 + k) % 3)
                        m.box((-0.46 + 0.082 * j, -0.49, z), (-0.395 + 0.082 * j, -0.42, z + h), cloth(('#8a4a3a', '#4f5f4a', '#5a5f78', '#a08d6a')[(j + k * 3) % 4]), M=M, skip=('bottom', 'back'))
        pts.append(point('library', tuple(M @ Vector((0, -0.5, 1.2))), tuple(M @ Vector((0, -1.2, 0))), (math.degrees(b) + 270) % 360))
        ring(1, R1 - 1.5, Z1, (3.4, 2.4, 2.3), a2 + 200, 90, k0=4)
    elif kind == 'homes':
        ring(4, R - 1.6, Z0, (3.0, 2.4, 2.25), 45, 90)
        ring(3, R1 - 1.55, Z1, (2.7, 2.2, 2.2), a2 + 60, 80, k0=4)
        if lod == 0:  # washing between two of them
            p, q = (8.6 * math.cos(1.2), 8.6 * math.sin(1.2), Z0 + 2.0), (8.6 * math.cos(1.95), 8.6 * math.sin(1.95), Z0 + 2.0)
            L_ = slack(p, q, 0.15, 6)
            rope(m, L_, 0.01, n=3)
            for k in (1, 2, 3, 4):
                a_, b_ = L_[k], L_[k] + (L_[k + 1] - L_[k]) * 0.75
                two(m, [tuple(a_), tuple(b_), (b_.x, b_.y, b_.z - 0.7), (a_.x, a_.y, a_.z - 0.75)], [(0, 1, 2, 3)], cloth(('#c9bfa6', '#8a4a3a', '#5f6e7a', '#c9bfa6')[k - 1]))
    else:
        soil, green = flat('gardenSoil', '#5a4836', bands=True), [flat('gardenLeaf%d' % k, c) for k, c in enumerate(('#4f7a3a', '#6f9a4a', '#8fae5a'))]
        for k in range(8):  # beds along the rail
            b = 22.5 + 45 * k
            M = T(0, 0, Z0, b - 90) @ T(0, R - 1.0)
            solid(m, cols, (-1.35, -0.45, 0), (1.35, 0.45, 0.5), deck, M=M, skip=('bottom',))
            m.box((-1.27, -0.37, 0.5), (1.27, 0.37, 0.52), soil, M=M, skip=('bottom',))
            if lod < 2:
                for j in range(9 if lod == 0 else 4):
                    p = M @ Vector((-1.1 + 2.2 * j / (8 if lod == 0 else 3), 0.12 * (-1) ** j, 0.52))
                    for i in range(5 if lod == 0 else 2):
                        a_ = i * 1.26 + j
                        G.leaf(m, tuple(p), (math.cos(a_), math.sin(a_), 0.001), 0.34, 0.13, green[(i + j + k) % 3], droop=0.5, rise=0.8 if k % 2 else 0.4, parts=2)
        ring(1, R1 - 1.6, Z1, (2.6, 2.2, 2.2), a2 + 110, 90)
        z = 25.5  # the watch deck: a ladder up, a rail, and nothing over it
        M = T(bend * 0.95, 0.6, 0)
        m.lathe([(1.6, z - 0.02), (3.4, z), (3.4, z - 0.2), (1.6, z - 0.22)], deck, n=(16, 10, 8)[lod], smooth=False, M=M)
        cols.append(((bend - 3.0, -2.4, z - 0.25), (bend + 3.0, 3.6, z)))
        if lod < 2:
            for k in range(10):
                a_, b_ = 2 * math.pi * k / 10, 2 * math.pi * (k + 1) / 10
                c = Vector((bend * 0.95, 0.6, z))
                p, q = c + Vector((3.3 * math.cos(a_), 3.3 * math.sin(a_), 0)), c + Vector((3.3 * math.cos(b_), 3.3 * math.sin(b_), 0))
                m.box((p.x - 0.045, p.y - 0.045, z), (p.x + 0.045, p.y + 0.045, z + 1.0), dark, skip=('bottom',))
                m.strut(tuple(p + UP * 0.92), tuple(q + UP * 0.92), 0.05, 0.05, dark)
                m.strut(tuple(c + Vector((1.5 * math.cos(a_), 1.5 * math.sin(a_), -1.6))), tuple(c + Vector((2.9 * math.cos(a_), 2.9 * math.sin(a_), -0.2))), 0.1, 0.12, dark)
            b = math.radians(a2 + 30)
            c, s = math.cos(b), math.sin(b)
            for e in (-0.24, 0.24):
                m.strut((2.55 * c - e * s, 2.55 * s + e * c, Z1), (bend * 0.95 + 2.3 * c - e * s, 0.6 + 2.3 * s + e * c, z + 0.9), 0.06, 0.07, dark)
            for k in range(20 if lod == 0 else 8):
                u = (k + 0.5) / (20 if lod == 0 else 8) * 0.9
                x, y = 2.55 * c + (bend * 0.95 + 2.3 * c - 2.55 * c) * u, 2.55 * s + (0.6 + 2.3 * s - 2.55 * s) * u
                m.strut((x + 0.24 * s, y - 0.24 * c, Z1 + 8.9 * u), (x - 0.24 * s, y + 0.24 * c, Z1 + 8.9 * u), 0.05, 0.04, deck)
        pts.append(point('watch', (bend, -2.2, z), (bend, -1.8, z), 0))
        pts.append(point('ladder', (2.7 * math.cos(math.radians(a2 + 30)), 2.7 * math.sin(math.radians(a2 + 30)), Z1 + 1), (3.4 * math.cos(math.radians(a2 + 30)), 3.4 * math.sin(math.radians(a2 + 30)), Z1), (a2 + 300) % 360))
        pts += [point('basket%d' % k, ((R + 0.55) * math.cos(math.radians(22.5 + 45 * k)), (R + 0.55) * math.sin(math.radians(22.5 + 45 * k)), Z0 + 1.0)) for k in range(8)]
    v = ramp1[0] + ramp2[0]
    f = ramp1[1] + [tuple(i + len(ramp1[0]) for i in q) for q in ramp2[1]]
    return out(m, cols, 42.0, pts, mesh=(v, f))


def leaf_lift_head(spec, lod=0):
    """The head of Upperleaf's counterweight lift: a beam from the deck's edge with two wheels on it, the cage under one and a net of stones
    under the other. z 0 is the deck's boards; the beam reaches out to -y."""
    m, rnd, cols = begin(spec, lod)
    d, t = wood('#5a4632'), wood(MID)
    for s in (-1, 1):
        m.box((s * 1.5 - 0.12, 0.4, -0.2), (s * 1.5 + 0.12, 0.64, 3.5), d['Z'], skip=('bottom',))
        m.box((s * 1.5 - 0.1, -1.9, 3.3), (s * 1.5 + 0.1, 2.3, 3.55), d['Y'])
        m.box((s * 1.5 - 0.1, 2.0, -0.2), (s * 1.5 + 0.1, 2.2, 3.3), d['Z'], skip=('bottom',))
        cols.append(((s * 1.5 - 0.12, 0.4, 0), (s * 1.5 + 0.12, 0.64, 3.4)))
        cols.append(((s * 1.5 - 0.1, 2.0, 0), (s * 1.5 + 0.1, 2.2, 3.3)))
        if lod < 2:
            m.strut((s * 1.5, 0.5, 1.9), (s * 1.5, -1.0, 3.32), 0.12, 0.14, d['Y'])
    m.box((-1.75, 0.38, 3.55), (1.75, 0.66, 3.75), d['X'])
    m.box((-1.75, -1.9, 3.55), (1.75, -1.66, 3.75), d['X'])
    for x, r in ((-0.72, 0.34), (0.72, 0.34)):
        rod(m, T(), (x - 0.14, -1.2, 3.15), (x + 0.14, -1.2, 3.15), 0.04, iron(), n=6)
        for s in (-1, 1):
            m.box((x + s * 0.14 - 0.03, -1.27, 3.08), (x + s * 0.14 + 0.03, -1.13, 3.75), dot(IRON))
        m.lathe([(0.04, -0.07), (r, -0.07), (r - 0.07, 0), (r, 0.07), (0.04, 0.07)], t['X'], n=(16, 10, 6)[lod], M=Matrix.Translation((x, -1.2, 3.15)) @ tilt(90, 'Y'), smooth=False)
    m.box((-1.5, -1.3, 3.75), (1.5, -1.1, 3.93), d['X'])
    rope(m, [(-0.72, -1.2 - 0.36 * math.cos(math.pi * k / 8), 3.15 + 0.36 * math.sin(math.pi * k / 8)) for k in range(9)], 0.03, n=5)
    rope(m, [(0.72, -1.2 - 0.36 * math.cos(math.pi * k / 8), 3.15 + 0.36 * math.sin(math.pi * k / 8)) for k in range(9)], 0.03, n=5)
    if lod == 0:  # the bell for down below, the brake, coils
        L._bell(m, (1.72, 0.52, 2.6), 0.12)
        m.strut((1.62, 0.52, 2.95), (1.74, 0.52, 2.7), 0.03, 0.03, iron())
        m.strut((-1.3, 0.9, 0.15), (-1.05, 0.7, 1.25), 0.07, 0.07, t['Z'])
        m.box((-1.42, 0.7, 0), (-1.0, 1.2, 0.16), d['X'], skip=('bottom',))
        for k in range(3):
            m.lathe([(0.24, 0.05 + 0.08 * k), (0.29, 0.09 + 0.08 * k), (0.24, 0.13 + 0.08 * k), (0.19, 0.09 + 0.08 * k)], dot(ROPE), n=12, loop=True, M=T(1.0, 1.35))
    for s in (-1, 1):  # a rail each side of the gap
        x0, x1 = (1.5, 2.4) if s > 0 else (-2.4, -1.5)
        for z in (0.5, 0.95):
            m.box((x0, 0.47, z), (x1, 0.57, z + 0.07), d['X'])
    return out(m, cols, 3.9, [point('cageTop', (-0.72, -1.56, 3.15), (-0.72, 0.9, 0), 0), point('stoneTop', (0.72, -1.56, 3.15)), point('wheel0', (-0.72, -1.2, 3.15)), point('wheel1', (0.72, -1.2, 3.15)), point('crew0', (-1.05, 0.7, 1.2), (-0.7, 1.3, 0), 0)])


def leaf_lift_cage(spec, lod=0):
    """The cage: a round floor, three hoops and withes between, open on +y. It hangs from its origin's 2.75: move the whole piece."""
    m, rnd, cols = begin(spec, lod)
    t, w = wood(MID), flat('withe', '#a08a5c', bands=True)
    r, n = 1.05, (18, 12, 8)[lod]
    m.lathe([(0, -0.02), (r + 0.06, -0.02), (r + 0.06, -0.12), (0, -0.12)], t['X'], n=n, smooth=False)
    cols.append(((-0.8, -0.8, -0.14), (0.8, 0.8, -0.02)))
    a0, a1 = math.radians(125), math.radians(415)
    for z in (0.08, 0.95, 2.05):
        k = (16, 9, 6)[lod]
        full = z > 2
        pts = [(r * math.cos(a), r * math.sin(a), z) for a in ([2 * math.pi * i / k for i in range(k + 1)] if full else [a0 + (a1 - a0) * i / k for i in range(k + 1)])]
        m.tube([(p, 0.035) for p in pts], w, n=(5, 4, 3)[lod], cap_start=not full, cap_end=not full, side_ref=(0, 0, 1))
    k = (17, 9, 5)[lod]
    for i in range(k + 1):
        a = a0 + (a1 - a0) * i / k
        tall = i in (0, k) or i % 4 == 0
        rod(m, T(), (r * math.cos(a), r * math.sin(a), -0.05), (r * math.cos(a), r * math.sin(a), 2.05 if tall else 0.95), 0.03 if tall else 0.018, w, n=5)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        rod(m, T(), (r * math.cos(a), r * math.sin(a), 2.05), (0.05 * math.cos(a), 0.05 * math.sin(a), 2.7), 0.02, dot(ROPE), n=4)
    m.lathe([(0.05, -0.02), (0.075, 0), (0.05, 0.02), (0.03, 0)], iron(), n=10, loop=True, M=Matrix.Translation((0, 0, 2.75)) @ tilt(90))
    for i in range(6):
        a = a0 + (a1 - a0) * (i + 0.5) / 6
        q = r + 0.05
        cols.append(((q * math.cos(a) - 0.25, q * math.sin(a) - 0.25, 0), (q * math.cos(a) + 0.25, q * math.sin(a) + 0.25, 1.0)))
    if lod == 0:
        for z in (0.32, 0.52, 0.72):
            m.tube([((r * math.cos(a0 + (a1 - a0) * i / 34) * (1.03 if i % 2 else 0.97), r * math.sin(a0 + (a1 - a0) * i / 34) * (1.03 if i % 2 else 0.97), z), 0.016) for i in range(35)], w, n=4, side_ref=(0, 0, 1))
    return out(m, cols, 2.8, [point('hang', (0, 0, 2.75)), point('ride', (0, 0, 0), (0, 0, 0), 180)])


# -- the Walking Grove ------------------------------------------------------------------------------------------------------------

def walk_tree(spec, lod=0):
    """One of the fourteen that stand somewhere else each time: a crooked tree up on its roots as on so many legs, a hollow under it big
    enough to sleep in, filled with leaves that have been shaken up like a pillow."""
    m, rnd, cols = begin(spec, lod)
    bark, leaf = flat('walkBark', '#6f6250', bands=True), [flat('walkLeaf%d' % k, c) for k, c in enumerate(('#5b6f34', '#7b8a3f', '#a19a4a'))]
    h, r, legs, lean = spec.get('h', 9.0), spec.get('r', 0.5), spec.get('legs', 9), spec.get('lean', 0.6)
    z = 1.75
    spine = [(0, 0, z - 0.1), (0.1, 0.05, z + 0.8), (0.1 + lean * 0.5, 0.1, z + 0.36 * h), (0.1 - lean * 0.3, -0.1, z + 0.62 * h), (lean, 0.1, h + 0.6)]
    radii = [r * 1.75, r * 1.25, r, r * 0.68, r * 0.22]
    m.tube([(p, q) for p, q in zip(spine, radii)], bark, n=(13, 8, 6)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    cols.append(((-r, -r, z), (r + 0.2, r, z + 0.5 * h)))
    for k in range(legs):  # legs: out, down, and a foot that grips; one or two still in the air
        a = 2 * math.pi * k / legs + rnd.uniform(-0.16, 0.16)
        if spec.get('door') and abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.42:
            continue
        far, up = rnd.uniform(1.75, 2.7), rnd.random() < 0.2
        c, s, b = math.cos(a), math.sin(a), a + rnd.uniform(-0.3, 0.3)
        foot = (far * math.cos(b), far * math.sin(b), 0.26 if up else -0.1)
        pts = [((0.5 * r * c, 0.5 * r * s, z + 0.55), r * 0.62), ((far * 0.52 * c, far * 0.52 * s, z + rnd.uniform(-0.05, 0.3)), r * 0.42), ((far * 0.9 * math.cos((a + b) / 2), far * 0.9 * math.sin((a + b) / 2), z * 0.52), r * 0.3), (foot, r * 0.26),
               ((far * 1.32 * math.cos(b + 0.1), far * 1.32 * math.sin(b + 0.1), 0.2 if up else -0.16), r * 0.1)]
        m.tube(pts, bark, n=(8, 5, 4)[lod], smooth=True, cap_end=True)
        if lod == 0:
            for e in (-0.5, 0.45):
                m.tube([(foot, r * 0.18), ((foot[0] + 0.55 * math.cos(b + e), foot[1] + 0.55 * math.sin(b + e), foot[2] + 0.02), r * 0.11), ((foot[0] + 0.85 * math.cos(b + e * 1.4), foot[1] + 0.85 * math.sin(b + e * 1.4), foot[2] - 0.1), r * 0.04)], bark, n=5, smooth=True)
        cols.append(((foot[0] * 0.92 - 0.14, foot[1] * 0.92 - 0.14, 0), (foot[0] * 0.92 + 0.14, foot[1] * 0.92 + 0.14, z * 0.7)))
    # the bed of leaves
    bed = [flat('dryLeaf%d' % k, c) for k, c in enumerate(('#8a6a3c', '#a5824a', '#74572f'))]
    m.lathe([(1.15, -0.06), (1.0, 0.14), (0.55, 0.2), (0, 0.15)], bed[0], n=(13, 8, 6)[lod])
    if lod == 0:
        for k in range(46):
            a, q = k * 2.399, 1.1 * math.sqrt((k + 0.5) / 46)
            G.leaf(m, (q * math.cos(a), q * math.sin(a), 0.2 - 0.1 * q * q * 0.8 + 0.02), (math.cos(a * 1.7), math.sin(a * 1.7), 0.001), 0.2, 0.09, bed[k % 3], droop=0.25, rise=0.15 + 0.3 * (k % 3 == 0), parts=2)
    W._boughs(m, rnd, [Vector(p) for p in spine[1:]], radii[1:], spec.get('boughs', 8), 0.34, 0.42 * h, 0.17 * h, 0.2 * h, Smooth(bark), leaf, lod, vines=0, lesser=True)
    return out(m, cols, h * 1.3, [point('hollow', (0, 0, 0.25), (0, -2.4, 0), 180), point('ribbon', (0.12, -r * 1.12, z + 1.5), (0, -2.2, 0), 180), point('bed', (0, 0, 0.2), (0, 0, 0.2), 90)])


# -- the Barrow of the Wood's Bride ---------------------------------------------------------------------------------------------

def bride_barrow(spec, lod=0):
    """The mound: twenty metres of turf with trees' roots over it like fingers, and in front, between two standing stones, a doorway all of
    plaited roots. Behind the door three metres of passage; the rooms are a place of their own."""
    m, rnd, cols = begin(spec, lod)
    turf, root, stone = flat('barrowTurf', '#66703f', bands=True), flat('barrowRoot', '#7a6248', bands=True), rock('#8b8f80')
    H, RX, RY = 5.2, 10.5, 8.5
    n, k_ = (30, 18, 10)[lod], (7, 4, 3)[lod]
    ph = [rnd.uniform(0.95, 1.06) for _ in range(n)]
    v, rows = [], []
    for j in range(k_ + 1):
        u = j / k_
        if j == k_:
            rows.append([len(v)])
            v.append((0, 0.5, H))
            continue
        row = []
        for i in range(n):
            a = -math.pi / 2 + 2 * math.pi * (i + 0.5) / n
            q = math.cos(u * math.pi / 2) ** 0.85
            x, y = RX * q * ph[i] * math.cos(a), 0.5 + RY * q * ph[i] * math.sin(a)
            z = H * math.sin(u * math.pi / 2) ** 1.1 if j else -0.5
            if y < -5.4 and abs(x) < 3.4:  # cut back flat for the way in
                y = -5.4
            row.append(len(v))
            v.append((x, y, z))
        rows.append(row)
    f = []
    for a, b in zip(rows, rows[1:]):
        for i in range(n):
            q = (i + 1) % n
            f.append((a[i], a[q], b[0]) if len(b) == 1 else (a[i], a[q], b[q], b[i]))
    m.add(v, f, turf, smooth=True, hint=lambda c: Vector((c.x, c.y, 6)))
    for x0, x1 in ((-10, -1.2), (1.2, 10)):
        for y0, y1, z in ((-5.2, 7.0, 1.2), (-4.2, 6.0, 2.6), (-3.0, 5.0, 3.8)):
            s = 1 - 0.13 * z
            cols.append(((max(x0, -10 * s) if x0 < 0 else x0, y0, -0.5), (x1 if x0 < 0 else min(x1, 10 * s), y1, z)))
    cols.append(((-1.3, -2.6, -0.5), (1.3, 6, 3.6)))
    cols.append(((-1.3, -7.2, 2.5), (1.3, -2.4, 3.2)))
    # the porch: standing stones, a capstone, the passage
    dark = dot('#241f1a')
    y0, y1 = -7.3, -5.0
    for s in (-1, 1):
        m.taper((s * 1.42, -6.5), -0.5, 2.75, (0.72, 1.7), (0.58, 1.45), stone, skip=('bottom',))
        cols.append(((s * 1.42 - 0.36, -7.35, -0.3), (s * 1.42 + 0.36, -5.4, 2.75)))
        if lod < 2:
            m.taper((s * 2.4, -6.05), -0.5, 1.75, (0.95, 0.9), (0.6, 0.6), stone, skip=('bottom',))
            m.taper((s * 3.3, -5.8), -0.5, 1.0, (0.9, 0.9), (0.55, 0.6), stone, skip=('bottom',))
    m.taper((0, -6.35), 2.7, 3.25, (3.9, 2.0), (3.4, 1.5), stone)
    for lo, hi in (((-1.15, -5.6, 0), (-1.08, -2.5, 2.7)), ((1.08, -5.6, 0), (1.15, -2.5, 2.7)), ((-1.1, -5.6, 2.62), (1.1, -2.5, 2.7)), ((-1.1, -2.56, 0), (1.1, -2.5, 2.7))):
        m.box(lo, hi, flat('barrowEarth', '#4a3c2e', bands=True))
    m.box((-1.12, -7.2, -0.3), (1.12, -2.5, 0.02), flat('barrowEarth', '#4a3c2e', bands=True), skip=('bottom',))
    m.box((-0.9, -2.58, 0), (0.9, -2.57, 2.3), dark)
    # roots: a plait on both sides of the way and over it, and long ones over the mound
    kinds = (9, 5, 3)[lod]
    for s in (-1, 1):
        for k in range(kinds):
            a, w = rnd.uniform(0.8, 1.5), rnd.uniform(0.07, 0.16)
            x = 1.02 + 0.13 * (k % 3)
            pts = [((s * (x + 0.5 + 0.35 * (k % 4)), -7.55 + 0.1 * (k % 3), -0.2), w * 0.8)]
            for j in range(1, 6):
                u = j / 5
                pts.append(((s * (x + 0.1 * math.sin(u * 7 + k * 1.9)), -7.42 + 0.09 * math.cos(u * 6 + k * 2.3), 2.6 * u), w))
            pts += [((s * 0.55, -7.4 + 0.08 * (k % 2), 2.98 + 0.08 * (k % 3)), w * 1.05), ((-s * (0.4 + 0.2 * (k % 3)), -7.38, 3.12 + 0.1 * (k % 3)), w * 0.9), ((-s * (1.4 + 0.35 * (k % 3)), -6.7, 3.4), w * 0.6)]
            m.tube(pts, root, n=(6, 4, 3)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    for k in range((13, 8, 5)[lod]):  # over the mound, down from its head
        a = -math.pi / 2 + 0.42 + (2 * math.pi - 0.84) * k / ((13, 8, 5)[lod] - 1)
        pts = []
        for j in range(7):
            u, b = j / 6, a + 0.16 * math.sin(j * 1.3 + k)
            q = math.sin(u * math.pi / 2)
            z = H * max(0, 1 - q * q * 1.0) ** 0.55
            pts.append(((RX * q * 0.99 * math.cos(b), 0.5 + RY * q * 0.99 * math.sin(b), z + 0.12 - (0.5 if j == 6 else 0)), 0.44 * (1 - 0.72 * u)))
        m.tube(pts, root, n=(6, 5, 3)[lod], smooth=True, cap_end=True, side_ref=(0, 0, 1))
    # what they belong to: an old trunk on the top, broken, and still in leaf
    m.tube([((0, 0.5, H - 0.9), 1.5), ((0.05, 0.5, H + 0.6), 1.0), ((0.25, 0.4, H + 2.8), 0.82), ((0.1, 0.6, H + 4.6), 0.7)], root, n=(12, 8, 6)[lod], smooth=True, cap_end=True, side_ref=(0, 1, 0))
    cols.append(((-0.9, -0.4, H - 1), (1.1, 1.4, H + 4.5)))
    leaf = [flat('walkLeaf%d' % k, c) for k, c in enumerate(('#5b6f34', '#7b8a3f', '#a19a4a'))]
    W._boughs(m, rnd, [Vector((0.05, 0.5, H + 0.6)), Vector((0.25, 0.4, H + 2.8)), Vector((0.1, 0.6, H + 4.6))], [1.0, 0.8, 0.7], 5, 0.5, 4.0, 1.9, 2.2, Smooth(root), leaf, lod, vines=0, lesser=True)
    if lod == 0:
        for k in range(30):
            a, q = k * 2.399, 0.45 + 0.5 * ((k * 7) % 10) / 10
            z = H * max(0, 1 - q * q) ** 0.55
            p = (RX * q * math.cos(a), 0.5 + RY * q * math.sin(a), z - 0.05)
            if p[1] > -5.0:
                tuft(m, p, [flat('graveGrass0', '#7f8a4a'), flat('graveGrass1', '#939a58')], n=5, h=0.4, w=0.04, seed=k)
    return out(m, cols, H + 9, [point('door', (-0.92, -7.0, 0.02), (0, -8.3, 0), 180), point('shoes', (0.62, -7.75, 0.02), (0.6, -8.5, 0), 180), point('in', (0, -3.4, 0.02), (0, -3.4, 0.02), 180)])


def root_door(spec, lod=0):
    """The barrow's door: a leaf of living roots, grown across one another. It opens on its left edge (x 0): turn it about z."""
    m, rnd, cols = begin(spec, lod)
    root, pale = flat('barrowRoot', '#7a6248', bands=True), flat('barrowRootPale', '#9a8260', bands=True)
    w, h = 1.84, 2.5
    m.box((0.03, 0.02, 0.05), (w - 0.05, 0.06, h - 0.08), dot('#3a2f24'))
    m.tube([((0, 0, 0), 0.085), ((0.02, 0, h * 0.5), 0.095), ((0, 0, h), 0.085)], root, n=(8, 6, 4)[lod], cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for k in range((13, 7, 5)[lod]):
        u = (k + 0.5) / (13, 7, 5)[lod]
        up = k % 2
        r = rnd.uniform(0.045, 0.085)
        a, b = (0.02, h * u), (w - 0.08, h * min(0.97, max(0.04, u + (0.36 if up else -0.36))))
        pts = [((a[0] + (b[0] - a[0]) * j / 5, -0.05 - 0.05 * math.sin(j * 1.9 + k), a[1] + (b[1] - a[1]) * j / 5 + 0.09 * math.sin(j * 1.4 + k)), r) for j in range(6)]
        pts = [((x, y, min(h - 0.03, max(0.05, z))), q) for (x, y, z), q in pts]
        m.tube(pts, pale if k % 4 == 1 else root, n=(6, 4, 3)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    m.tube([((w - 0.09, 0, 0.04), 0.06), ((w - 0.06, -0.02, h * 0.55), 0.075), ((w - 0.1, 0, h - 0.02), 0.06)], root, n=(7, 5, 4)[lod], cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    if lod == 0:
        m.lathe([(0.06, -0.018), (0.08, 0), (0.06, 0.018), (0.045, 0)], pale, n=12, loop=True, M=Matrix.Translation((w - 0.22, -0.16, 1.1)) @ tilt(90))
        for k in range(7):
            G.leaf(m, (w * (0.2 + 0.1 * k), -0.14, 0.7 + 0.24 * ((k * 3) % 6)), (math.sin(k * 2.0), -0.6, 0.001), 0.13, 0.06, flat('walkLeaf1', '#7b8a3f'), droop=0.6, rise=0.2, parts=2)
    cols.append(((0, -0.12, 0), (w, 0.08, h)))
    return out(m, cols, h)


# -- the Southern Wilds: small things ---------------------------------------------------------------------------------------------

def wilds_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 6))
    if what == 'loom':  # nine hundred years of cloth over the beam and down into a basket; the last row is missing
        root = flat('barrowRoot', '#7a6248', bands=True)
        for s in (-1, 1):  # its posts are roots that grew where she wanted them
            m.tube([((s * 0.82, 0.35, -0.05), 0.075), ((s * 0.78, 0.2, 0.8), 0.06), ((s * 0.8, 0.02, 1.75), 0.055), ((s * 0.7, -0.05, 2.0), 0.03)], root, n=7, cap_end=True, side_ref=(0, 1, 0))
            m.tube([((s * 0.8, -0.55, -0.05), 0.06), ((s * 0.79, -0.42, 0.62), 0.05), ((s * 0.79, 0.12, 0.98), 0.04)], root, n=6, cap_end=True, side_ref=(0, 1, 0))
        rod(m, T(), (-0.92, 0.04, 1.7), (0.92, 0.04, 1.7), 0.055, t['X'], n=9)
        rod(m, T(), (-0.9, -0.46, 0.66), (0.9, -0.46, 0.66), 0.05, t['X'], n=9)
        for k in range(41):  # the warp
            x = -0.6 + 0.03 * k
            m.strut((x, 0.0, 1.745), (x, -0.44, 0.71), 0.006, 0.006, flat('warpPale', '#d8cdb2'))
        rows = ('#8a3a30', '#5f7a42', '#c9a24a', '#4f6f8a', '#8a6a44')
        for k in range(8):  # what is woven
            y0, z0 = -0.44 + 0.027 * k, 0.712 + 0.0633 * k
            two(m, [(-0.62, y0, z0), (0.62, y0, z0), (0.62, y0 + 0.027, z0 + 0.0633), (-0.62, y0 + 0.027, z0 + 0.0633)], [(0, 1, 2, 3)], cloth(rows[k % 5]))
        m.box((-0.72, -0.26, 1.25), (0.72, -0.2, 1.31), t['X'])
        for s in (-1, 1):
            rod(m, T(), (s * 0.62, -0.23, 1.31), (s * 0.62, 0.02, 1.72), 0.008, dot(ROPE), n=4)
        # over the breast beam and down into the basket
        run = [(-0.46, 0.715), (-0.52, 0.68), (-0.525, 0.55), (-0.6, 0.4), (-0.78, 0.36)]
        for k, (a, b) in enumerate(zip(run, run[1:])):
            two(m, [(-0.62, a[0], a[1]), (0.62, a[0], a[1]), (0.6, b[0], b[1]), (-0.6, b[0], b[1])], [(0, 1, 2, 3)], cloth(rows[(k + 2) % 5]))
        m.lathe([(0, 0.0), (0.42, 0.0), (0.52, 0.34), (0.49, 0.34), (0.4, 0.05)], flat('weave0', '#a08a5c'), n=14, M=Matrix.Translation((0, -0.92, 0)) @ Matrix.Diagonal((1.35, 0.8, 1, 1)))
        for k in range(11):  # folds upon folds
            m.box((-0.42 + 0.02 * (k % 3), -1.12 + 0.02 * (k % 2), 0.05 + 0.032 * k), (0.42 - 0.03 * (k % 2), -0.74 - 0.02 * (k % 3), 0.078 + 0.032 * k), cloth(rows[k % 5]))
        m.lathe([(0.0, -0.09), (0.022, 0), (0, 0.09)], t['X'], n=7, M=Matrix.Translation((0.35, -0.4, 0.86)) @ tilt(90, 'Y'))
    elif what == 'leafBed':
        root = flat('barrowRoot', '#7a6248', bands=True)
        pts = [((1.0 * math.cos(a) * 0.62, 1.05 * math.sin(a), 0.2 + 0.05 * math.sin(3 * a)), 0.1 + 0.02 * math.sin(5 * a)) for a in [2 * math.pi * k / 18 for k in range(19)]]
        m.tube(pts, root, n=7, side_ref=(0, 0, 1))
        for k in range(6):
            a = 2 * math.pi * k / 6 + 0.3
            m.tube([((0.62 * math.cos(a), 1.05 * math.sin(a), 0.2), 0.07), ((0.78 * math.cos(a), 1.25 * math.sin(a), -0.05), 0.04)], root, n=6)
        bed = [flat('dryLeaf%d' % k, c) for k, c in enumerate(('#8a6a3c', '#a5824a', '#74572f'))]
        m.lathe([(1.0, 0.1), (0.9, 0.3), (0.5, 0.36), (0, 0.34)], bed[0], n=16, M=Matrix.Diagonal((0.6, 1.02, 1, 1)))
        for k in range(50):
            a, q = k * 2.399, 0.92 * math.sqrt((k + 0.5) / 50)
            G.leaf(m, (0.58 * q * math.cos(a), q * math.sin(a), 0.375 - 0.09 * q ** 4), (math.cos(a * 1.7), math.sin(a * 1.7), 0.001), 0.19, 0.085, bed[k % 3], droop=0.25, rise=0.12 + 0.25 * (k % 3 == 0), parts=2)
        m.box((-0.36, 0.58, 0.36), (0.36, 0.9, 0.46), cloth('#c9bfa6'))
    elif what == 'twoCups':
        m.box((-0.45, -0.14, -0.05), (0.45, 0.14, 0.0), t['X'])
        for s in (-1, 1):
            m.strut((s * 0.32, 0.12, -0.32), (s * 0.32, -0.08, -0.05), 0.04, 0.05, d['Z'])
        for s, c in ((-1, '#6f8a78'), (1, '#8a6f58')):
            m.lathe([(0, 0), (0.035, 0), (0.05, 0.05), (0.052, 0.085), (0.046, 0.085), (0.042, 0.03), (0, 0.022)], flat('cup' + c[1:], c), n=12, M=T(s * 0.14, 0))
        m.lathe([(0.03, 0.0235), (0.036, 0.0265)], dot('#5a3a22'), n=12, M=T(-0.14, 0), hint=(0, 0, 1))
        m.lathe([(0, 0.066), (0.047, 0.066)], water(), n=12, M=T(0.14, 0), hint=(0, 0, 1))
        G.leaf(m, (0.12, 0, 0.069), (1, 0.4, 0.001), 0.05, 0.026, flat('walkLeaf1', '#7b8a3f'), droop=0.0, rise=0.0, parts=2)
    elif what == 'rootWindow':  # a round pane that looks onto roots
        root, pale = flat('barrowRoot', '#7a6248', bands=True), flat('barrowRootPale', '#9a8260', bands=True)
        m.lathe([(0.52, -0.05), (0.62, -0.05), (0.62, 0.05), (0.52, 0.05)], t['X'], n=20, loop=True, M=tilt(90), smooth=False)
        m.lathe([(0, 0), (0.53, 0)], flat('barrowEarth', '#4a3c2e', bands=True), n=20, M=Matrix.Translation((0, 0.045, 0)) @ tilt(90), hint=(0, -1, 0))
        for k in range(9):
            x = -0.42 + 0.1 * k
            h = math.sqrt(max(0, 0.27 - x * x))
            m.tube([((x, 0.03, h), 0.028), ((x + 0.09 * math.sin(k * 2.0), 0.015, h * 0.2), 0.02), ((x + 0.16 * math.sin(k * 1.3 + 1), 0.025, -h * 0.85), 0.007)], (root, pale)[k % 2], n=5, side_ref=(0, 1, 0))
        for a in (0, 90):
            m.box((-0.53, -0.03, -0.015), (0.53, -0.005, 0.015), t['X'], M=tilt(a, 'Y'))
    elif what == 'ribbon':  # tied round a bole one metre across; scale to fit
        red = cloth('#b03a34')
        m.lathe([(0.5, -0.05), (0.508, 0), (0.5, 0.05)], red, n=18)
        for s in (-1, 1):
            two(m, [(0, -0.505, 0.01), (s * 0.16, -0.56, 0.09), (s * 0.19, -0.56, -0.02), (s * 0.02, -0.51, -0.02)], [(0, 1, 2, 3)], red)
            two(m, [(0, -0.51, 0), (s * 0.05, -0.52, 0), (s * 0.14, -0.53, -0.42), (s * 0.05, -0.55, -0.46)], [(0, 1, 2, 3)], red)
        P.ball(m, (0, -0.52, 0.0), 0.035, red, n=7, rings=4)
    elif what == 'turnedEarth':  # where a tree stood yesterday
        soil = flat('blackEarth', '#3a2f26', bands=True)
        for k in range(9):
            a, q = 2 * math.pi * k / 9 + 0.2, 1.9 + 0.35 * math.sin(k * 2.1)
            m.lathe([(0.42, -0.05), (0.32, 0.1), (0.17, 0.03), (0, -0.02)], soil, n=8, smooth=False, M=T(q * math.cos(a), q * math.sin(a), 0.0))
        m.lathe([(1.7, -0.05), (1.3, 0.03), (0.6, 0.05), (0, 0.02)], soil, n=13, smooth=False)
        for k in range(16):
            a = k * 2.4
            boulder(m, rnd, (1.5 * math.sqrt(k / 16) * math.cos(a), 1.5 * math.sqrt(k / 16) * math.sin(a), 0.05), (0.08, 0.07, 0.06), soil, n=5, foot=False)
    elif what == 'plateOfShell':
        sh = flat('turtlePlate', '#6f5a3a', bands=True)
        m.lathe([(0.0, 0.3), (0.3, 0.27), (0.52, 0.17), (0.62, 0.02)], sh, n=6, smooth=False, M=Matrix.Diagonal((1, 0.82, 1, 1)))
        m.lathe([(0.0, 0.26), (0.29, 0.235), (0.5, 0.14), (0.62, 0.019)], flat('turtleInner', '#c9b48a'), n=6, smooth=False, M=Matrix.Diagonal((1, 0.82, 1, 1)), hint=(0, 0, -1))
        for r, z in ((0.46, 0.204), (0.3, 0.275), (0.16, 0.291)):
            m.lathe([(r - 0.012, z), (r, z + 0.008), (r + 0.012, z - 0.006)], flat('turtleRing', '#4f3f28'), n=6, smooth=False, M=Matrix.Diagonal((1, 0.82, 1, 1)))
    elif what == 'oathPlank':
        m.box((-1.1, -0.04, 1.6), (1.1, 0.03, 2.05), flat('shipPlank', '#6a5a4a', bands=True), M=tilt(2, 'Y'))
        for s in (-1, 1):
            rod(m, T(), (s * 0.95, 0, 1.95), (s * 0.95, 0, 2.55), 0.014, dot(ROPE), n=5)
        for k in range(4):
            for j in range(12 - (k * 3) % 5):
                m.box((-0.95 + 0.155 * j, -0.048, 1.965 - 0.095 * k), (-0.85 + 0.155 * j, -0.04, 1.99 - 0.095 * k), dot('#c9bfa6'), M=tilt(2, 'Y'))
    elif what == 'coveSign':
        rod(m, T(), (0, 0.02, -0.4), (0.03, 0, 2.1), 0.06, d['Z'], n=7)
        m.box((-0.75, -0.09, 1.35), (0.75, -0.04, 1.95), flat('shipPlank', '#6a5a4a', bands=True), M=tilt(-3, 'Y'))
        for k in range(2):
            for j in range(10):
                m.box((-0.64 + 0.128 * j, -0.098, 1.74 - 0.2 * k), (-0.55 + 0.128 * j, -0.09, 1.78 - 0.2 * k), dot('#c9bfa6'), M=tilt(-3, 'Y'))
        for s in (-1, 1):  # two hands cut out of board, open
            m.box((s * 0.95 - 0.09, -0.08, 1.5), (s * 0.95 + 0.09, -0.05, 1.68), t['X'])
            for k in range(4):
                m.box((s * 0.95 - 0.09 + 0.047 * k, -0.08, 1.68), (s * 0.95 - 0.055 + 0.047 * k, -0.05, 1.84 + 0.02 * (k in (1, 2))), t['Z'])
            m.strut((s * 0.95 - s * 0.08, -0.065, 1.56), (s * 0.95 - s * 0.17, -0.065, 1.7), 0.04, 0.03, t['Z'])
            m.box((min(s * 0.7, s * 0.95), -0.05, 1.56), (max(s * 0.7, s * 0.95), -0.02, 1.62), t['X'])
    elif what == 'cartTree':  # a tree as thick as an arm has come up through a cart, and in no doubt about the rest
        M = Matrix.Translation((0, 0.9, 0.0)) @ tilt(9) @ Matrix.Translation((0, -0.9, 0))
        boards = P.planked('#7f7260', 0.2)
        for s in (-1, 1):
            for y in (0.9, -0.9):
                P.wheel(m, M @ Matrix.Translation((s * 0.78, y, 0.42)) @ tilt(90, 'Y'), 0.42, d['X'], spokes=8, t=0.06, rim=0.07, hub=0.08)
            m.box((min(s * 0.6, s * 0.66), -1.5, 0.62), (max(s * 0.6, s * 0.66), 1.5, 1.0), boards, M=M)
        for x0, x1 in ((-0.6, -0.16), (0.16, 0.6)):
            m.box((x0, -1.5, 0.58), (x1, 1.5, 0.64), boards, M=M)
        for y0, y1 in ((-1.5, -0.42), (0.02, 1.5)):
            m.box((-0.16, y0, 0.58), (0.16, y1, 0.64), boards, M=M)
        for y in (0.9, -0.9):
            rod(m, M, (-0.76, y, 0.42), (0.76, y, 0.42), 0.04, d['X'], n=6)
        m.box((-0.6, 1.44, 0.64), (0.6, 1.5, 0.95), boards, M=M)
        m.strut(tuple(M @ Vector((0, -1.45, 0.6))), tuple(M @ Vector((0.1, -2.9, 0.35))), 0.07, 0.07, d['Y'])
        bark = flat('pineBark', '#7d5f48', bands=True)
        m.tube([((0.0, -0.1, -0.2), 0.15), ((0.0, -0.08, 0.5), 0.085), ((0.02, -0.12, 1.4), 0.075), ((0.12, -0.05, 2.7), 0.06), ((0.02, 0, 4.0), 0.03), ((0.05, 0, 4.8), 0.01)], bark, n=8, side_ref=(1, 0, 0))
        leaf = [flat('walkLeaf%d' % k, c) for k, c in enumerate(('#5b6f34', '#7b8a3f', '#a19a4a'))]
        for k in range(8):
            a, z = k * 2.4, 2.2 + 0.32 * k
            e = (1.0 * (1.15 - 0.09 * k) * math.cos(a), 1.0 * (1.15 - 0.09 * k) * math.sin(a), z + 0.45)
            m.tube([((0.07, -0.05, z), 0.025), (e, 0.008)], bark, n=4)
            leafy(m, rnd, e, 0.42, leaf, n=20, size=0.26)
        leafy(m, rnd, (0.05, 0, 4.7), 0.45, leaf, n=20, size=0.26)
    elif what == 'handBoulder':
        boulder(m, rnd, (0, 0.1, 0), (0.95, 0.75, 1.5), rock('#a08a70'), n=9)
        red = flat('ochreHand', '#8f3f2a')
        M = Matrix.Translation((0.02, -0.615, 1.02)) @ tilt(-9)
        m.box((-0.05, -0.03, -0.055), (0.05, 0.02, 0.05), red, M=M)
        for k in range(4):
            m.box((-0.048 + 0.026 * k, -0.029, 0.05), (-0.028 + 0.026 * k, 0.02, 0.115 + 0.02 * (k in (1, 2))), red, M=M)
        m.strut(tuple(M @ Vector((0.045, -0.02, -0.03))), tuple(M @ Vector((0.105, -0.02, 0.03))), 0.024, 0.02, red)
    elif what == 'greenPole':  # the first pole over the Swallowing Green: a bag on a peg, a scoop
        rod(m, T(), (0, 0, -2.0), (0, 0, 2.6), 0.07, d['Z'], n=8)
        for z in (2.1, 2.35):
            m.lathe([(0.072, z), (0.076, z + 0.05), (0.072, z + 0.1)], flat('turnRed', '#a8322a'), n=8)
        rod(m, T(), (0, -0.05, 1.45), (0, -0.2, 1.5), 0.018, t['Z'], n=5)
        P.sack(m, cloth('#c2b28a'), w=0.26, h=0.34, M=T(0, -0.19, 1.1))
        rope(m, [(0, -0.19, 1.4), (0, -0.17, 1.5)], 0.01, n=4)
        rod(m, T(), (0.07, -0.02, 1.5), (0.16, -0.02, 1.52), 0.014, t['Z'], n=5)
        rod(m, T(), (0.14, -0.03, 1.5), (0.14, -0.05, 1.2), 0.012, wood(PALE)['Z'], n=5)
        m.lathe([(0, -0.03), (0.045, -0.01), (0.055, 0.03), (0.048, 0.03), (0, -0.015)], wood(PALE)['Z'], n=9, M=T(0.14, -0.06, 1.17))
    elif what == 'oldSkull':  # seventy or eighty, by the teeth. She lay down. No hole in it from any arrow
        bone, dk = flat('oldBone', '#cfc4a4', bands=True), dot('#3a3228')
        P.ball(m, (0, 0.75, 1.15), 0.95, bone, n=14, rings=9, squash=(1.02, 0.95, 1.05))
        P.ball(m, (0, -0.15, 0.95), 0.72, bone, n=12, rings=8, squash=(0.92, 1.0, 0.92))
        for s in (-1, 1):
            P.ball(m, (s * 0.52, 0.75, 1.62), 0.46, bone, n=9, rings=6, squash=(1, 1.1, 0.8))
            P.ball(m, (s * 0.72, 0.02, 1.0), 0.23, dk, n=10, rings=6, squash=(0.55, 1, 1.1))
            m.lathe([(0.2, -0.05), (0.29, 0), (0.2, 0.05)], bone, n=11, M=Matrix.Translation((s * 0.76, 0.02, 1.0)) @ tilt(90, 'Y'))
            m.tube([((s * 0.34, -0.35, 0.72), 0.24), ((s * 0.4, -0.95, 0.5), 0.19), ((s * 0.42, -1.2, 0.36), 0.165)], bone, n=9, cap_end=True, side_ref=(0, 0, 1))
            m.tube([((s * 0.42, -1.1, 0.4), 0.13), ((s * 0.48, -1.45, 0.26), 0.12), ((s * 0.52, -1.8, 0.19), 0.105), ((s * 0.52, -2.15, 0.2), 0.09), ((s * 0.48, -2.45, 0.3), 0.07), ((s * 0.41, -2.68, 0.46), 0.05), ((s * 0.33, -2.84, 0.66), 0.018)], flat('oldTusk', '#d8cba4', bands=True), n=9, cap_end=True, side_ref=(1, 0, 0))
            m.tube([((s * 0.62, 0.9, 0.45), 0.2), ((s * 0.56, 0.1, 0.14), 0.18), ((s * 0.2, -0.95, 0.12), 0.15)], bone, n=8, cap_end=True)
            for k in range(3):
                m.box((s * 0.36 - 0.1, -0.35 + 0.28 * k, 0.24), (s * 0.36 + 0.1, -0.11 + 0.28 * k, 0.5), flat('oldTooth', '#a89a78'))
        P.ball(m, (0, -0.55, 1.12), 0.2, dk, n=10, rings=5, squash=(1.35, 0.5, 0.8))
        for k in range(8):
            a = k * 0.8
            tuft(m, (1.0 * math.cos(a), 0.4 + 1.0 * math.sin(a), 0), [flat('graveGrass0', '#7f8a4a')], n=5, h=0.4, seed=k)
    elif what == 'oysterRack':  # five metres of it, legs in the mud; z 0 is the mud, high water at 1.1
        c = [flat('caneGreyA', '#8f8a66', bands=True), flat('caneGreyB', '#7d7a5e', bands=True)]
        for k in range(4):
            x = -2.4 + 1.6 * k
            for s in (-1, 1):
                rod(m, T(), (x, s * 0.55, -0.6), (x + 0.04, s * 0.5, 1.25), 0.045, c[k % 2], n=6)
            rod(m, T(), (x, -0.7, 0.95), (x, 0.7, 0.95), 0.035, c[1], n=6)
        for s in (-1, 1):
            rod(m, T(), (-2.7, s * 0.5, 1.02), (2.7, s * 0.5, 1.02), 0.04, c[0], n=6)
        rod(m, T(), (-2.7, 0, 1.0), (2.7, 0, 1.0), 0.035, c[1], n=6)
        shells = [flat('oysterA', '#6f6d62', bands=True), flat('oysterB', '#8f8c80', bands=True)]
        for k in range(16):
            x, y = -2.5 + 0.335 * k, (-0.5, 0.0, 0.5)[k % 3]
            low = 0.32 + 0.1 * (k % 4)
            rod(m, T(), (x, y, 1.02), (x, y, low), 0.009, dot(ROPE), n=3)
            for j in range(4):
                z = 0.88 - (0.88 - low) * j / 3
                for i in range(2):
                    a = k + j * 2.1 + i * 3
                    P.ball(m, (x + 0.05 * math.cos(a), y + 0.05 * math.sin(a), z + 0.03 * i), 0.075, shells[(i + j) % 2], n=5, rings=3, squash=(1, 0.75, 0.7))
        for k in range(5):
            x = -2.2 + 1.05 * k
            two(m, [(x - 0.05, 0.5, 1.02), (x + 0.05, 0.5, 1.02), (x + 0.03, 0.56, 0.45 + 0.1 * (k % 2))], [(0, 1, 2)], dot('#4a5236'))
    elif what == 'hangingBasket':  # beans, onions and lettuces, out over nothing: it hangs from its origin
        w = flat('weave0', '#a08a5c')
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            rod(m, T(), (0, 0, 0), (0.42 * math.cos(a), 0.42 * math.sin(a), -0.95), 0.01, dot(ROPE), n=4)
        m.lathe([(0, -1.35), (0.3, -1.33), (0.45, -1.05), (0.47, -0.95), (0.41, -0.95), (0.4, -1.0), (0, -0.98)], w, n=13)
        m.lathe([(0, -0.965), (0.41, -0.975)], flat('gardenSoil', '#5a4836', bands=True), n=13, hint=(0, 0, 1))
        kind = spec.get('grow', 'lettuce')
        green = [flat('gardenLeaf%d' % k, c) for k, c in enumerate(('#4f7a3a', '#6f9a4a', '#8fae5a'))]
        if kind == 'lettuce':
            for k in range(5):
                a = k * 1.257
                for j in range(9):
                    b = j * 2.4
                    G.leaf(m, (0.24 * math.cos(a) * (k > 0), 0.24 * math.sin(a) * (k > 0), -0.97), (math.cos(b), math.sin(b), 0.001), 0.15, 0.09, green[1 + (j % 2)], droop=0.4, rise=0.9, parts=2)
        elif kind == 'beans':
            for k in range(9):
                a = k * 0.7
                p = [(0.36 * math.cos(a), 0.36 * math.sin(a), -0.96), (0.52 * math.cos(a), 0.52 * math.sin(a), -0.98), (0.56 * math.cos(a), 0.56 * math.sin(a), -1.5 - 0.12 * (k % 3))]
                m.tube([(p[0], 0.008), (p[1], 0.008), (p[2], 0.004)], green[0], n=3)
                for j in range(5):
                    q = Vector(p[1]).lerp(Vector(p[2]), j / 4)
                    G.leaf(m, tuple(q), (math.cos(a + j * 2), math.sin(a + j * 2), 0.001), 0.14, 0.08, green[j % 3], droop=0.7, rise=0.2, parts=2)
                m.strut((0.57 * math.cos(a), 0.57 * math.sin(a), -1.2), (0.57 * math.cos(a), 0.57 * math.sin(a), -1.38), 0.018, 0.018, green[2])
        else:  # onions, planted upside down to see. They have not minded
            for k in range(9):
                a, q = k * 2.399, 0.31 * math.sqrt(k / 9)
                x, y = q * math.cos(a), q * math.sin(a)
                P.ball(m, (x, y, -0.93), 0.055, flat('onionSkin', '#b0743a'), n=7, rings=5)
                for j in range(4):
                    m.strut((x, y, -0.88), (x + 0.03 * math.cos(j * 1.6), y + 0.03 * math.sin(j * 1.6), -0.82), 0.006, 0.006, flat('warpPale', '#d8cdb2'))
            for k in range(8):
                a = k * 0.785
                m.strut((0.3 * math.cos(a), 0.3 * math.sin(a), -1.32), (0.36 * math.cos(a), 0.36 * math.sin(a), -1.7 + 0.08 * (k % 3)), 0.02, 0.008, green[k % 2])
    elif what == 'liftStone':  # the counterweight: a net of stones. It hangs from its origin
        for k in range(9):
            a = k * 2.399
            q = 0.26 if k < 6 else 0.14
            boulder(m, rnd, (q * math.cos(a), q * math.sin(a), -1.35 + 0.21 * (k // 3)), (0.24, 0.21, 0.19), rock('#8b8f80'), n=7, foot=False)
        for k in range(10):
            a = 2 * math.pi * k / 10
            m.tube([((0, 0, 0), 0.014), ((0.22 * math.cos(a), 0.22 * math.sin(a), -0.62), 0.014), ((0.48 * math.cos(a + 0.12), 0.48 * math.sin(a + 0.12), -1.1), 0.014), ((0.42 * math.cos(a + 0.3), 0.42 * math.sin(a + 0.3), -1.42), 0.014), ((0, 0, -1.66), 0.014)], dot(ROPE), n=4)
        for r, z in ((0.36, -0.86), (0.485, -1.1), (0.465, -1.34)):
            m.lathe([(r - 0.012, z), (r, z + 0.012), (r + 0.012, z), (r, z - 0.012)], dot(ROPE), n=12, loop=True)


# -- the Ember Wastes -------------------------------------------------------------------------------------------------------------

def _pill_furnace(m, rnd, x, y, z, lod, mark=0):
    """A small pill furnace on three legs, lid and all, no higher than one's chest."""
    br, dark = flat(('pillBronze', 'pillBronzeB')[mark % 2], ('#7a6038', '#66563f')[mark % 2], bands=True), dot('#2b2622')
    n = (12, 7, 5)[lod]
    M = T(x, y, z)
    m.lathe([(0, 0.14), (0.2, 0.14), (0.31, 0.3), (0.33, 0.48), (0.25, 0.62), (0.27, 0.66), (0.22, 0.68), (0.2, 0.78), (0.1, 0.86), (0.05, 0.88), (0.06, 0.96), (0, 0.98)], br, n=n, M=M)
    if lod == 2:
        return
    for k in range(3):
        a = math.radians(-90 + 60 + 120 * k)
        m.strut((x + 0.17 * math.cos(a), y + 0.17 * math.sin(a), z + 0.24), (x + 0.25 * math.cos(a), y + 0.25 * math.sin(a), z), 0.06, 0.06, br)
    m.box((x - 0.09, y - 0.345, z + 0.27), (x + 0.09, y - 0.25, z + 0.44), dark)
    if lod == 0:
        if mark % 3 != 2:
            m.box((x - 0.065, y - 0.35, z + 0.285), (x + 0.065, y - 0.3, z + 0.345), G.lit('#e08a3a'))
        for s in (-1, 1):
            m.tube([((x + s * 0.3, y, z + 0.5), 0.018), ((x + s * 0.4, y, z + 0.58), 0.018), ((x + s * 0.28, y, z + 0.63), 0.018)], br, n=5, side_ref=(0, 1, 0))


def furnace_row(spec, lod=0):
    """Five of the thirty small furnaces on a warm brick step, each with its slate for a name, a stool before every one. Rows go behind
    one another, 3.4 apart."""
    m, rnd, cols = begin(spec, lod)
    brick, t = P.stone(0.34, 0.12, hexcol='#7f4a3c'), wood(MID)
    solid(m, cols, (-4.0, -0.35, -0.3), (4.0, 0.75, 0.42), brick, skip=('bottom',))
    m.box((-4.06, -0.41, 0.42), (4.06, 0.81, 0.48), flat('furnaceSlab', '#6a625c', bands=True))
    m.box((-4.0, 0.62, 0.48), (4.0, 0.75, 0.95), brick, skip=('bottom',))
    for k in range(5):
        x = -3.2 + 1.6 * k
        _pill_furnace(m, rnd, x, 0.12, 0.48, lod, k + spec['seed'])
        cols.append(((x - 0.33, -0.2, 0.48), (x + 0.33, 0.45, 1.4)))
        if lod == 2:
            continue
        m.box((x - 0.24, -0.43, 0.1), (x + 0.24, -0.35, 0.34), dot('#3a3a3c'))
        if lod == 0:
            for j in range(3 + (k * 2) % 3):  # chalk
                m.box((x - 0.18 + 0.075 * j, -0.436, 0.19), (x - 0.135 + 0.075 * j, -0.43, 0.24), flat('chalk', '#d8d6cc'))
            stool(m, T(x + 0.1 * math.sin(k * 2), -1.05, 0), t, r=0.16, h=0.36)
            if k % 2:
                m.strut((x + 0.52, -0.28, 0.48), (x + 0.6, -0.18, 1.1), 0.02, 0.02, t['Z'])  # tongs, a fan of leaf
                m.lathe([(0, 0), (0.13, 0.01), (0, 0.012)], flat('weave0', '#a08a5c'), n=9, M=Matrix.Translation((x + 0.55, 0.2, 0.55)) @ tilt(20))
            else:
                bowl(m, T(x + 0.55, 0.0, 0.48), 0.09, flat('coinBowl', '#5f6f78'), n=8)
    if lod == 0:
        for k in range(5):
            drum(m, T(-4.45, 0.2 + 0.11 * (k % 3) - 0.1, 0.05 + 0.1 * (k // 3)) @ tilt(90, 'Y'), 0.05, -0.25, 0.25, wood(OLD)['Z'], n=6)
    return out(m, cols, 1.5, [point('furnace%d' % k, (-3.2 + 1.6 * k, -0.3, 0.8), (-3.2 + 1.6 * k, -1.5, 0), 180) for k in range(5)])


def ember_gate(spec, lod=0):
    """The top third of a sect's gate standing out of a lava flow that went cold in the middle of a wave: pillar heads, two beams, a blank
    board for the name, a roof. Under the beams somebody has dug down: steps into red light."""
    m, rnd, cols = begin(spec, lod)
    lava, crust = flat('coldLava', '#2f2a2a', bands=True), flat('lavaCrust', '#443a38', bands=True)
    red, dk = P.timber('#6f2f28'), wood('#3a302c')
    glow = G.lit('#e0622a')

    def high(x, y):
        e = (x / 13.5) ** 2 + ((y - 0.5) / 9.5) ** 2
        if e >= 1:
            return -0.7
        h = 2.3 * (1 - e ** 2) ** 0.7
        h += 0.16 * math.sin(1.1 * x + 0.8 * math.sin(0.7 * y)) + 0.1 * math.sin(2.3 * y + x)
        h += 1.5 * math.exp(-((x + 5.4) / 1.5) ** 2 - ((y - 0.9) / 2.2) ** 2) + 0.9 * math.exp(-((x - 5.6) / 1.3) ** 2 - ((y - 1.4) / 1.8) ** 2)  # it piled up against the pillars
        return max(-0.7, h)
    wide, y0, y1 = 1.9, -0.6, 4.6
    span = lambda a, b, k: [a + (b - a) * i / k for i in range(k + 1)]
    q = (9, 5, 3)[lod]
    xs = span(-13.5, -wide, q) + span(-wide, wide, 2)[1:-1] + span(wide, 13.5, q)
    ys = span(-9.0, y0, (7, 4, 2)[lod]) + span(y0, y1, (5, 3, 1)[lod])[1:] + span(y1, 10.0, (5, 3, 2)[lod])[1:]
    level = 2.15
    v = []
    for y in ys:
        for x in xs:
            rim = abs(x) <= wide + 0.01 and y0 - 0.01 <= y <= y1 + 0.01
            inner = 0 < xs.index(x) < len(xs) - 1 and 0 < ys.index(y) < len(ys) - 1
            jog = (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3)) if inner and not rim and lod < 2 else (0, 0)
            v.append((x + jog[0], y + jog[1], level if rim else high(x, y)))
    n, f = len(xs), []
    for j in range(len(ys) - 1):
        for i in range(n - 1):
            cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if abs(cx) < wide and y0 < cy < y1:
                continue
            c = [j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i]
            if all(v[k][2] <= -0.69 for k in c):
                continue
            f += [(c[0], c[1], c[2]), (c[0], c[2], c[3])] if (i + j) % 2 else [(c[0], c[1], c[3]), (c[1], c[2], c[3])]
    m.add(v, f, lava, smooth=False, hint=(0, 0, 1))
    if lod < 2:  # ropes of lava, wrinkled as cloth is where it was pushed
        for k in range(13 if lod == 0 else 5):
            r = 4.6 + 0.62 * k + 0.5 * math.sin(k * 2.6)
            pts, a0 = [], (-152, -118, -78)[k % 3] + 13 * math.sin(k * 1.7)
            for i in range(5 + (k * 3) % 4):
                a = math.radians(a0 + 9 * i)
                r += 0.16 * math.sin(i * 1.9 + k)
                x, y = r * 1.15 * math.cos(a) * 1.0, 0.8 + r * 0.8 * math.sin(a)
                if high(x, y) > 0:
                    pts.append(((x, y, high(x, y) - 0.01), 0.17 * math.sin(math.pi * (i + 0.7) / (6.4 + (k * 3) % 4))))
            if len(pts) > 2:
                m.tube(pts, crust, n=5, smooth=True, cap_start=True, cap_end=True)
    # the shaft: walls, nine steps, and light at the foot
    wall_ = flat('lavaCut', '#3a3130', bands=True)
    for x in (-wide, wide):
        m.box((min(x, x + (0.02 if x > 0 else -0.02)), y0, -1.2), (max(x, x + (0.02 if x > 0 else -0.02)), y1, level), wall_, skip=('top', 'bottom'))
    m.box((-wide, y1, -1.2), (wide, y1 + 0.02, level), wall_, skip=('bottom', 'top'))
    steps = (10, 5, 3)[lod]
    for k in range(steps):
        z1, a, b = level - (level + 0.9) * (k + 1) / steps, y0 + 3.9 * k / steps, y0 + 3.9 * (k + 1) / steps
        m.box((-wide, a, z1 - 0.6), (wide, y1 if k == steps - 1 else b + 0.02, z1), crust, skip=('bottom', 'back'))
    m.box((-1.25, y1 - 0.06, -0.9), (1.25, y1 - 0.02, 1.0), glow, skip=('back',))
    m.box((-1.5, y1 - 0.2, 1.0), (1.5, y1 - 0.01, 1.3), wall_)
    for s in (-1, 1):
        m.box((s * 1.38 - 0.13, y1 - 0.2, -0.9), (s * 1.38 + 0.13, y1 - 0.01, 1.0), wall_)
    # the gate: pillars, beams, brackets, board, roof
    for s in (-1, 1):
        x = s * 3.5
        rod(m, T(), (x, 0.9, 0.5), (x, 0.9, 5.6), 0.42, red['Z'], n=(14, 9, 6)[lod])
        cols.append(((x - 0.4, 0.5, 0), (x + 0.4, 1.3, 5.6)))
        if lod < 2:
            m.lathe([(0.44, 4.55), (0.5, 4.62), (0.5, 4.8), (0.44, 4.87)], flat('emberIronBand', '#3f3a38'), n=(14, 9)[lod], M=T(x, 0.9))
            m.box((x - 0.55, 0.35, 5.35), (x + 0.55, 1.45, 5.6), dk['X'])
    m.box((-5.1, 0.62, 4.0), (5.1, 1.18, 4.5), red['X'])
    m.box((-5.6, 0.55, 5.6), (5.6, 1.25, 6.05), red['X'])
    if lod < 2:
        for k in range(5):
            x = -2.4 + 1.2 * k
            if abs(x) > 1.4:
                m.box((x - 0.12, 0.74, 4.5), (x + 0.12, 1.06, 5.6), dk['Z'])
    m.box((-1.35, 0.36, 4.42), (1.35, 0.56, 5.66), dk['X'])
    m.box((-1.18, 0.33, 4.56), (1.18, 0.36, 5.52), flat('gateBoard', '#b08a46'))
    R = tiles('#3f3634', '#4a2a24')
    if lod == 2:
        TL.far_roof(m, T(0, 0.9), (6.6, 2.1), (6.4, 0.1), 6.0, 7.5, R['tile'])
    else:
        P.roof(m, (6.6, 2.1), (6.4, 0), 6.0, 7.5, R, sides='FB', at=(0, 0.9), turn=0, lift=0.45, cover='courses', courses=5 if lod == 0 else 1, horns=lod == 0)
        for s in (-1, 1):
            m.add([(s * 6.2, -0.95, 6.1), (s * 6.2, 2.75, 6.1), (s * 6.2, 0.9, 7.3)], [(0, 1, 2)], dk['Y'], smooth=False, hint=(s, 0, 0))
    M_ = ([(x, y, z) for x, y, z in v], [q for q in f if len(q) == 3])
    ramp = [(-wide, y0, level), (wide, y0, level), (wide, y0 + 3.9, -0.9), (-wide, y0 + 3.9, -0.9), (wide, y1, -0.9), (-wide, y1, -0.9)]
    b = len(M_[0])
    mesh = (M_[0] + ramp, M_[1] + [(b, b + 1, b + 2, b + 3), (b + 3, b + 2, b + 4, b + 5)])
    return out(m, cols, 7.6, [point('name', (0, 0.33, 5.0), (0, -3.6, round(high(0, -3.6), 2)), 180), point('way', (0, y1 - 0.4, -0.9), (0, y1 - 0.9, -0.9), 180), point('steps', (0, y0, level), (0, y0 - 0.8, level), 180)], mesh=mesh)


def _nest(m, rnd, x, y, z, lod, eggs=1, k=0):
    twig = [flat('twigNest', '#7a6242', bands=True), flat('twigAsh', '#8d8578', bands=True)]
    n = (13, 8, 5)[lod]
    s = rnd.uniform(0.9, 1.12)
    m.lathe([(0.62 * s, -0.05), (0.56 * s, 0.2), (0.44 * s, 0.32), (0.32 * s, 0.24), (0, 0.16)], twig[k % 2], n=n, M=T(x, y, z, k * 31))
    if lod == 0:
        for j in range(17):
            a, b = j * 2.399 + k, rnd.uniform(0.3, 0.55)
            p = (x + 0.5 * s * math.cos(a), y + 0.5 * s * math.sin(a), z + 0.15 + 0.09 * (j % 3) / 2)
            m.strut((p[0] - b * math.sin(a), p[1] + b * math.cos(a), p[2] + rnd.uniform(-0.07, 0.07)), (p[0] + b * math.sin(a), p[1] - b * math.cos(a), p[2] + rnd.uniform(-0.05, 0.1)), 0.026, 0.02, twig[(j + k) % 2])
    if lod < 2:
        for j in range(eggs):
            P.ball(m, (x + 0.09 * math.cos(j * 3.1 + k), y + 0.09 * math.sin(j * 3.1 + k), z + 0.245), 0.085, flat('craneEgg', '#c9ccc4'), n=8 if lod == 0 else 5, rings=5 if lod == 0 else 3, squash=(1.0, 0.78, 0.78))


def crane_ledge(spec, lod=0):
    """Twelve metres of warm black ledge with ten of the ash cranes' nests on it; four of them, turned about, make the forty. z 0 is the
    foot; the nests are at 1.7 and 2.3."""
    m, rnd, cols = begin(spec, lod)
    r1, ash = rock('#4a4442'), flat('ashFall', '#8d8880', bands=True)
    n = (15, 9, 5)[lod]
    for row, (y0, y1, top) in enumerate(((-1.9, 0.1, 1.7), (0.0, 2.4, 2.3))):  # two steps of columns, each its own height
        for k in range(n):
            a, b = -6.2 + 12.4 * k / n, -6.2 + 12.4 * (k + 1) / n
            z = top + (rnd.uniform(-0.09, 0.0) if lod < 2 else -0.03)
            f = y0 + rnd.uniform(-0.35, 0.25)
            m.taper(((a + b) / 2, (f + y1) / 2), -0.6, z, (b - a + 0.16, y1 - f + 0.2), (b - a - 0.02, y1 - f), r1, skip=('bottom',))
        m.box((-6.0, y0 + 0.3, top - 0.02), (6.0, y1 - (0.02 if row == 0 else 0.15), top + 0.02), ash, skip=('bottom',))
        cols.append(((-6.2, y0, -0.5), (6.2, y1, top)))
    spots = [(-5.0, -0.85, 1.7), (-2.6, -0.75, 1.7), (-0.2, -0.95, 1.7), (2.3, -0.75, 1.7), (4.9, -0.9, 1.7), (-4.2, 1.2, 2.3), (-1.8, 1.35, 2.3), (0.7, 1.15, 2.3), (3.2, 1.35, 2.3), (5.3, 1.1, 2.3)]
    for k, (x, y, z) in enumerate(spots):
        _nest(m, rnd, x, y, z, lod, eggs=(1, 2, 0, 2, 1, 2, 1, 0, 2, 1)[k], k=k)
    if lod == 0:
        for k in range(9):  # broken columns at the foot
            boulder(m, rnd, (-5.6 + 1.4 * k, -2.4 - 0.3 * (k % 2), 0.05), (0.32, 0.26, 0.24), r1, n=6, foot=False)
        for k in range(10):  # feathers, streaks
            x, y, z = spots[k]
            m.add([(x + 0.7, y - 0.3, z + 0.024), (x + 0.86, y - 0.28, z + 0.03), (x + 1.02, y - 0.2, z + 0.024), (x + 0.86, y - 0.2, z + 0.03)], [(0, 1, 2, 3)], flat('craneFeather', '#b5b3ac'), smooth=False, hint=(0, 0, 1))
    return out(m, cols, 2.6, [point('nest%d' % k, p, (p[0], p[1] - 0.9, p[2]), 180) for k, p in enumerate(spots)])


def ember_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 8))
    if what == 'nest':
        _nest(m, rnd, 0, 0, 0, 0, eggs=2)
    elif what == 'egg':
        P.ball(m, (0, 0, 0.066), 0.085, flat('craneEgg', '#c9ccc4'), n=11, rings=7, squash=(1.0, 0.78, 0.78))
    elif what in ('bedFrame', 'bedPanes'):  # a low glass house over a planting bed (3.3 by 2.3): the frame, and its panes apart
        W2, D2, z0, z1, zr = 1.78, 1.28, 0.22, 0.62, 1.15
        if what == 'bedFrame':
            for s in (-1, 1):
                m.box((-W2, s * D2 - 0.045, 0), (W2, s * D2 + 0.045, z0), t['X'])
                m.box((s * W2 - 0.045, -D2, 0), (s * W2 + 0.045, D2, z0), t['Y'])
                m.box((-W2 - 0.03, s * D2 - 0.035, z1 - 0.03), (W2 + 0.03, s * D2 + 0.035, z1 + 0.03), t['X'])
                for x in (-W2, -W2 / 3, W2 / 3, W2):
                    m.box((x - 0.03, s * D2 - 0.03, z0), (x + 0.03, s * D2 + 0.03, z1), t['Z'], skip=('bottom', 'top'))
            m.box((-W2 - 0.03, -0.04, zr - 0.03), (W2 + 0.03, 0.04, zr + 0.04), t['X'])
            for x in (-W2, -W2 / 3, W2 / 3, W2):
                for s in (-1, 1):
                    if s < 0 and abs(x) < 1:
                        continue
                    m.strut((x, s * D2, z1), (x, 0, zr), 0.05, 0.05, t['Y'])
                if abs(x) < 1:
                    m.strut((x, -D2, z1), (x, 0, zr), 0.05, 0.05, t['Y'])
            for s in (-1, 1):
                m.box((s * W2 - 0.03, -0.03, z0), (s * W2 + 0.03, 0.03, zr), t['Z'], skip=('bottom',))
            # the middle light in front stands open on a stick
            M = Matrix.Translation((0, 0.0, zr + 0.05)) @ tilt(-2)
            for x in (-W2 / 3 + 0.06, W2 / 3 - 0.06):
                m.box((x - 0.025, -1.38, -0.02), (x + 0.025, 0, 0.02), t['Y'], M=M)
            for y in (-1.38, -0.05):
                m.box((-W2 / 3 + 0.04, y, -0.02), (W2 / 3 - 0.04, y + 0.05, 0.02), t['X'], M=M)
            m.strut((0.35, -1.27, z1 + 0.03), (0.35, -1.27, zr + 0.06), 0.025, 0.025, t['Z'])
        else:
            g = [HW.glass('#8fae9c'), HW.glass('#9fb8b4')]
            q = 0
            for i in range(3):
                x0, x1 = -W2 + 0.03 + i * W2 * 2 / 3, -W2 - 0.03 + (i + 1) * W2 * 2 / 3
                for s in (-1, 1):
                    q += 1
                    if s < 0 and i == 1:
                        two(m, [(-0.5, -1.33, zr + 0.1), (0.5, -1.33, zr + 0.1), (0.5, -0.05, zr + 0.055), (-0.5, -0.05, zr + 0.055)], [(0, 1, 2, 3)], g[1])
                    else:
                        two(m, [(x0, s * D2, z1 + 0.01), (x1, s * D2, z1 + 0.01), (x1, 0, zr + 0.01), (x0, 0, zr + 0.01)], [(0, 1, 2, 3)], g[q % 2])
                    two(m, [(x0, s * D2, z0), (x1, s * D2, z0), (x1, s * D2, z1 - 0.03), (x0, s * D2, z1 - 0.03)], [(0, 1, 2, 3)], g[(q + 1) % 2])
            for s in (-1, 1):
                two(m, [(s * W2, -D2, z0), (s * W2, D2, z0), (s * W2, D2, z1), (s * W2, 0, zr), (s * W2, -D2, z1)], [(0, 1, 2, 3, 4)], g[s > 0])
    elif what == 'treeHole':  # where the lava went round a tree: the tree is gone, and the bark is on the inside
        lava, crust = flat('coldLava', '#2f2a2a', bands=True), flat('lavaCrust', '#443a38', bands=True)
        m.lathe([(1.35, -0.3), (1.2, 0.18), (0.75, 0.5), (0.46, 0.55), (0.42, 0.45)], lava, n=13, smooth=False, M=Matrix.Diagonal((1.15, 1, 1, 1)))
        m.lathe([(0.42, 0.46), (0.4, -1.2)], flat('barkCast', '#4a3f38', bands=True), n=13, M=Matrix.Diagonal((1.15, 1, 1, 1)), hint=lambda c: Vector((-c.x, -c.y, 0)))
        m.lathe([(0, -1.2), (0.4, -1.2)], dot('#171312'), n=9, M=Matrix.Diagonal((1.15, 1, 1, 1)), hint=(0, 0, 1))
        for k in range(13):  # ridges of bark, printed the wrong way round
            a = 2 * math.pi * k / 13 + 0.1
            m.strut((0.455 * math.cos(a), 0.395 * math.sin(a), 0.44), (0.44 * math.cos(a + 0.12), 0.385 * math.sin(a + 0.12), -1.1), 0.05, 0.03, flat('barkCastB', '#5f5048'))
        for k in range(3):
            r = 0.62 + 0.24 * k
            m.tube([((1.15 * r * math.cos(a), r * math.sin(a), 0.53 - 0.42 * (r - 0.6) ** 1.0), 0.05) for a in [math.radians(200 + 16 * i + 25 * k) for i in range(9)]], crust, n=5, cap_start=True, cap_end=True)
    elif what == 'beacon':  # a proper harbour lamp on wheels, out of a town that must be missing it
        brass, lit = flat('oldBrass', '#a88a4a'), spec.get('lit')
        for s in (-1, 1):
            P.wheel(m, Matrix.Translation((s * 0.72, 0.25, 0.48)) @ tilt(90, 'Y'), 0.48, t['X'], spokes=8, t=0.08, rim=0.08, hub=0.09, tyre=iron())
            m.box((s * 0.5 - 0.05, -1.7, 0.5), (s * 0.5 + 0.05, 0.85, 0.6), d['Y'])
            m.strut((s * 0.42, 0.65, 0.6), (s * 0.2, 0.2, 2.3), 0.08, 0.08, d['Z'])
            m.strut((s * 0.42, -0.35, 0.6), (s * 0.2, 0.05, 2.3), 0.08, 0.08, d['Z'])
            m.strut((s * 0.42, -0.62, 0.0), (s * 0.45, -0.62, 0.52), 0.06, 0.06, d['Z'])
        rod(m, T(), (-0.7, 0.25, 0.48), (0.7, 0.25, 0.48), 0.04, iron(), n=6)
        m.box((-0.5, -1.7, 0.5), (0.5, -1.62, 0.6), d['X'])
        m.box((-0.56, -0.7, 0.6), (0.56, 0.85, 0.66), P.planked('#7a5a3e', 0.18))
        m.box((-0.36, -0.2, 2.3), (0.36, 0.46, 2.38), d['X'])
        m.box((-0.33, -0.04, 1.3), (0.33, 0.0, 1.52), flat('boardWhite', '#d8d2bf'), M=T(0, -0.21))
        for k in range(8):
            m.box((-0.27 + 0.07 * k, -0.262, 1.39), (-0.23 + 0.07 * k, -0.25, 1.44), dot('#3f5a6e'))
        M = T(0, 0.13, 2.38)
        m.lathe([(0.3, 0), (0.3, 0.09), (0.2, 0.12)], brass, n=14, M=M)
        m.lathe([(0, 0.1), (0.2, 0.12), (0.255, 0.3), (0.2, 0.49), (0, 0.5)], G.lit('#f2d08a') if lit else HW.glass('#9fb8b4'), n=14, M=M)
        for z in (0.2, 0.3, 0.4):  # the lens's rings
            m.lathe([(0.262, z - 0.012), (0.275, z), (0.262, z + 0.012)], HW.glass('#8fae9c'), n=14, M=M)
        for k in range(6):
            a = k * math.pi / 3
            rod(m, M, (0.28 * math.cos(a), 0.28 * math.sin(a), 0.08), (0.28 * math.cos(a), 0.28 * math.sin(a), 0.52), 0.014, brass, n=5)
        m.lathe([(0.34, 0.5), (0.3, 0.55), (0.12, 0.74), (0.09, 0.86), (0.12, 0.9), (0, 0.93)], brass, n=14, M=M)
        m.lathe([(0, 0.5), (0.34, 0.5)], brass, n=14, M=M, hint=(0, 0, -1))
        rod(m, T(), (0.34, 0.6, 0.66), (0.34, 0.6, 1.0), 0.13, flat('emberCopperCan', '#8a5a3a'), n=10)
    elif what == 'figurehead':  # one of eleven, up to the chest in the sand, a shirt drying on it
        who = spec['who']
        paint, skin = flat('headPaint' + who, {'lady': '#4f7a86', 'dragon': '#5f7a4a', 'merchant': '#8a4a3a'}[who], bands=True), flat('headSkin', '#c9ad8c', bands=True)
        worn = flat('headWorn', '#a08a6c', bands=True)
        M = T(0, 0, 0) @ tilt({'lady': 13, 'dragon': 8, 'merchant': -6}[who]) @ tilt({'lady': 5, 'dragon': -4, 'merchant': 7}[who], 'Y')
        if who == 'dragon':
            m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, 0.2, -0.6), 0.4), ((0, 0.12, 0.4), 0.36), ((0, 0.0, 1.0), 0.29), ((0, -0.18, 1.5), 0.25), ((0, -0.42, 1.8), 0.24))], paint, n=11, side_ref=(1, 0, 0))
            m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, -0.36, 1.8), 0.27), ((0, -0.7, 1.86), 0.2), ((0, -1.05, 1.78), 0.15), ((0, -1.18, 1.78), 0.1))], paint, n=10, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
            m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, -0.4, 1.62), 0.15), ((0, -0.75, 1.55), 0.1), ((0, -1.0, 1.55), 0.06))], worn, n=8, cap_end=True, side_ref=(1, 0, 0))
            for s in (-1, 1):
                m.tube([(tuple(M @ Vector(p)), r) for p, r in (((s * 0.14, -0.3, 2.0), 0.05), ((s * 0.24, 0.05, 2.25), 0.04), ((s * 0.2, 0.3, 2.45), 0.012))], worn, n=6, cap_end=True)
                P.ball(m, tuple(M @ Vector((s * 0.16, -0.62, 1.96))), 0.06, worn, n=8, rings=5)
                P.ball(m, tuple(M @ Vector((s * 0.2, -0.65, 1.97))), 0.03, dot('#2b2622'), n=6, rings=4)
                P.ball(m, tuple(M @ Vector((s * 0.09, -1.12, 1.87))), 0.045, paint, n=6, rings=4)
            for k in range(9):  # its mane, and the scales down its breast
                z = 0.5 + 0.16 * k
                m.add([tuple(M @ Vector(p)) for p in ((0, 0.3 - 0.05 * k, z), (0, 0.62 - 0.06 * k, z + 0.16), (0, 0.24 - 0.05 * k, z + 0.22), (0.03, 0.3 - 0.05 * k, z + 0.1), (-0.03, 0.3 - 0.05 * k, z + 0.1))], [(0, 1, 3), (1, 2, 3), (1, 0, 4), (2, 1, 4)], worn, smooth=False, hint=lambda c: Vector((c.x * 50, 0.3, 0)))
                if k < 6:
                    m.lathe([(0.0, 0), (0.17 - 0.008 * k, 0.012), (0.18 - 0.008 * k, 0)], worn, n=8, M=M @ Matrix.Translation((0, -0.225 - 0.03 * k, 0.25 + 0.2 * k)) @ tilt(96))
        else:
            S = M @ Matrix.Diagonal((1, 0.8, 1, 1))
            m.lathe([(0.4, -0.6), (0.36, 0.2), (0.3, 0.62), (0.36, 0.98), (0.34, 1.16), (0.13, 1.32), (0.105, 1.42)], paint, n=14, M=S)
            P.ball(m, tuple(M @ Vector((0, -0.03, 1.6))), 0.19, skin, n=12, rings=8, squash=(0.88, 0.95, 1.18))
            m.box((-0.022, -0.235, 1.56), (0.022, -0.19, 1.65), skin, M=M)
            for s in (-1, 1):
                m.box((s * 0.075 - 0.035, -0.205, 1.64), (s * 0.075 + 0.035, -0.19, 1.655), dot('#2b2622'), M=M)
                if who == 'lady':  # hands behind her, breast to the sea
                    m.tube([(tuple(M @ Vector(p)), r) for p, r in (((s * 0.34, 0.02, 1.12), 0.095), ((s * 0.46, 0.18, 0.8), 0.08), ((s * 0.34, 0.33, 0.45), 0.065))], skin if s else paint, n=7, cap_end=True)
                elif s > 0:
                    m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0.35, 0, 1.12), 0.11), ((0.48, -0.12, 0.8), 0.105), ((0.1, -0.33, 0.93), 0.08))], paint, n=7, cap_end=True)
                    P.ball(m, tuple(M @ Vector((0.02, -0.34, 0.95))), 0.075, skin, n=8, rings=5, squash=(1.2, 0.6, 0.9))
                else:
                    m.tube([(tuple(M @ Vector(p)), r) for p, r in (((-0.35, 0, 1.12), 0.11), ((-0.48, 0.0, 0.7), 0.1), ((-0.46, -0.05, 0.3), 0.08))], paint, n=7, cap_end=True)
            if who == 'lady':
                P.ball(m, tuple(M @ Vector((0, 0.06, 1.66))), 0.2, dot('#3a2c26'), n=11, rings=7, squash=(0.95, 0.95, 1.05))
                P.ball(m, tuple(M @ Vector((0, 0.16, 1.88))), 0.1, dot('#3a2c26'), n=8, rings=5)
                m.tube([(tuple(M @ Vector(p)), 0.05) for p in ((-0.14, 0.12, 1.6), (-0.24, 0.12, 1.3), (-0.22, -0.12, 1.08), (-0.25, -0.17, 0.8))], dot('#3a2c26'), n=6, cap_end=True)
            else:
                m.lathe([(0.2, 1.72), (0.205, 1.78), (0.17, 1.92), (0, 1.94)], dot('#2f2a2c'), n=11, M=M)
                m.tube([(tuple(M @ Vector(p)), 0.025) for p in ((-0.1, -0.2, 1.53), (0, -0.215, 1.545), (0.1, -0.2, 1.53))], dot('#3a2c26'), n=5, cap_start=True, cap_end=True)
        m.lathe([(0.95, -0.05), (0.6, 0.1), (0.3, 0.18), (0, 0.19)], flat('shoreSand', '#b8a888', bands=True), n=12, M=T(0, 0.08), smooth=False)
        if who != 'dragon':  # the shirt
            c = cloth({'lady': '#c9bfa6', 'merchant': '#5f6e7a'}[who])
            two(m, [tuple(M @ Vector(p)) for p in ((-0.5, 0.33, 1.02), (0.5, 0.33, 1.02), (0.46, 0.42, 0.35), (-0.44, 0.45, 0.32))], [(0, 1, 2, 3)], c)
            two(m, [tuple(M @ Vector(p)) for p in ((0.5, 0.33, 1.02), (0.52, 0.36, 0.78), (0.82, 0.32, 0.5), (0.9, 0.3, 0.62))], [(0, 1, 2, 3)], c)
    elif what == 'masks':  # thirty-one masks on one string
        for s in (-1, 1):
            rod(m, T(), (s * 4.1, 0, -0.4), (s * 4.2, 0, 2.2), 0.05, d['Z'], n=7)
        line = slack((-4.2, 0, 2.1), (4.2, 0, 2.1), 0.32, 32)
        rope(m, line, 0.012, n=4)
        tones = ('#d8cdb2', '#8a3a30', '#4f5f6e', '#c9a24a', '#5f6f4a', '#3a3430', '#b58a6a')
        for k in range(31):
            p = line[k + 1]
            if k == 30 - 7 and spec.get('gap'):
                continue
            c, w = flat('mask%d' % (k % 7), tones[k % 7]), 0.088 + 0.01 * ((k * 3) % 3)
            M = Matrix.Translation(tuple(p)) @ kit.rot_z(8 * math.sin(k * 2.2))
            m.lathe([(0, -0.055), (w * 0.62, -0.04), (w, 0.0), (w * 0.9, 0.0), (0, -0.03)], c, n=9, M=M @ Matrix.Translation((0, 0, -0.15)) @ Matrix.Diagonal((1, 1, 1.32, 1)) @ tilt(-90) @ Matrix.Diagonal((1, 1, -1, 1)))
            for s in (-1, 1):
                m.box((s * 0.036 - 0.018, -0.062, -0.135), (s * 0.036 + 0.018, -0.038, -0.12 + 0.008 * (k % 3)), dot('#241f1c'), M=M)
                if k % 4 == 1:
                    m.taper((s * 0.05, -0.03), -0.05, 0.05, (0.025, 0.02), (0.004, 0.004), dot('#c9b48a'), M=M)
            m.box((-0.028, -0.062, -0.215), (0.028, -0.036, -0.203 + 0.01 * (k % 2)), dot('#241f1c'), M=M)
            m.box((-0.01, -0.075, -0.18), (0.01, -0.045, -0.13), c, M=M)
    elif what == 'greyBowls':  # the ash painter's greys
        m.box((-0.8, -0.16, 0.0), (0.8, 0.16, 0.05), t['X'])
        for s in (-1, 1):
            m.box((s * 0.7 - 0.03, -0.12, -0.6), (s * 0.7 + 0.03, 0.12, 0), d['Z'], skip=('bottom',))
        for k in range(7):
            x = -0.66 + 0.22 * k
            bowl(m, T(x, 0, 0.05), 0.09, flat('bowlPale', '#b5aa98'), n=10)
            g = 40 + 26 * k
            m.lathe([(0, 0.034), (0.074, 0.036)], flat('ashGrey%d' % k, '#%02x%02x%02x' % (g, g, g - 2)), n=10, M=T(x, 0, 0.05), hint=(0, 0, 1))
        rod(m, T(), (0.5, -0.1, 0.1), (0.74, 0.06, 0.13), 0.008, wood(PALE)['X'], n=5)
    elif what == 'offerings':
        for k in range(11):
            a = 2 * math.pi * k / 11
            boulder(m, rnd, (1.4 * math.cos(a), 1.4 * math.sin(a), 0.06), (0.24, 0.2, 0.17), rock('#4a4442'), n=7, foot=False)
        for x, y in ((0.3, 0.4), (0.42, 0.36), (0.35, 0.3), (-0.5, -0.3), (-0.1, 0.7)):
            P.ball(m, (x, y, 0.045), 0.045, flat('orangeFruit', '#d0802f'), n=8, rings=5)
        P.ball(m, (0.05, -0.35, 0.02), 0.02, dot('#241f1c'), n=6, rings=4)
        for s in (-0.05, 0.05):  # a very small pair of shoes
            m.box((s - 0.03 - 0.3, -0.06, 0), (s + 0.03 - 0.3, 0.07, 0.02), dot('#5a3a2c'))
            P.ball(m, (s - 0.3, -0.03, 0.03), 0.032, cloth('#8a3a30'), n=7, rings=4, squash=(0.9, 1.2, 0.8))
        m.box((0.05, 0.02, 0.0), (0.25, 0.17, 0.004), flat('mapA', '#e6dcc2'))
        boulder(m, rnd, (0.22, 0.14, 0.02), (0.035, 0.03, 0.025), rock('#4a4442'), n=6, foot=False)


# -- the Leviathan Coast -------------------------------------------------------------------------------------------------------------

def _puppet_mats():
    return flat('puppetWood', '#8a6a48', bands=True), flat('puppetDark', '#5f4a36', bands=True), flat('puppetBrass', '#a08648')


def garden_puppet(m, spec):
    """The wooden gardener, made of parts that turn. `part` body: feet to hat, without its right arm. `part` arm: that arm with the hoe, hung
    from its shoulder. `part` key: the great key in its back, on its axle (along y)."""
    w, dk, br = _puppet_mats()
    part = spec['part']
    if part == 'key':
        rod(m, T(), (0, -0.02, 0), (0, 0.2, 0), 0.018, br, n=8)
        for s in (-1, 1):
            m.lathe([(0.055, 0.17), (0.085, 0.17), (0.085, 0.2), (0.055, 0.2)], br, n=12, loop=True, M=Matrix.Translation((s * 0.085, 0.37, 0)) @ tilt(90), smooth=False)
        m.box((-0.03, 0.17, -0.02), (0.03, 0.2, 0.02), br)
        return
    if part == 'arm':
        P.ball(m, (0, 0, 0), 0.075, dk, n=10, rings=6)
        m.tube([((0, 0, 0), 0.045), ((0.05, -0.02, -0.33), 0.04)], w, n=8, side_ref=(1, 0, 0))
        P.ball(m, (0.05, -0.02, -0.35), 0.055, br, n=9, rings=6)
        m.tube([((0.05, -0.02, -0.35), 0.038), ((0.03, -0.32, -0.42), 0.032)], w, n=8)
        P.ball(m, (0.03, -0.35, -0.425), 0.05, dk, n=8, rings=5)
        rod(m, T(), (0.03, -0.3, 0.12), (0.03, -0.62, -1.18), 0.016, wood(PALE)['Z'], n=7)
        m.box((-0.07, -0.1, -0.015), (0.13, 0.0, 0.0), dot(IRON), M=Matrix.Translation((0, -0.61, -1.17)) @ tilt(22))
        return
    for s in (-1, 1):  # legs of three sticks and two brass knees, flat feet
        m.box((s * 0.13 - 0.07, -0.2, 0), (s * 0.13 + 0.07, 0.1, 0.06), dk)
        m.tube([((s * 0.13, 0, 0.05), 0.035), ((s * 0.14, -0.03, 0.45), 0.045)], w, n=8, side_ref=(1, 0, 0))
        P.ball(m, (s * 0.14, -0.03, 0.47), 0.06, br, n=9, rings=6)
        m.tube([((s * 0.14, -0.03, 0.48), 0.05), ((s * 0.11, 0, 0.86), 0.06)], w, n=8, side_ref=(1, 0, 0))
    m.lathe([(0.0, 0.8), (0.17, 0.82), (0.2, 0.92), (0.14, 1.0)], dk, n=12)
    m.lathe([(0.13, 0.98), (0.22, 1.08), (0.25, 1.3), (0.2, 1.46), (0.06, 1.53), (0.05, 1.58)], w, n=12, smooth=False, M=Matrix.Diagonal((1, 0.82, 1, 1)))
    for z, r in ((1.09, 0.223), (1.4, 0.226)):
        m.lathe([(r, z - 0.018), (r + 0.012, z), (r, z + 0.018)], br, n=12, M=Matrix.Diagonal((1, 0.82, 1, 1)))
    m.box((-0.07, 0.17, 1.17), (0.07, 0.225, 1.31), br)
    P.ball(m, (-0.29, 0, 1.4), 0.075, dk, n=10, rings=6)
    m.tube([((-0.29, 0, 1.4), 0.045), ((-0.34, -0.02, 1.08), 0.04)], w, n=8, side_ref=(1, 0, 0))
    P.ball(m, (-0.34, -0.02, 1.06), 0.055, br, n=9, rings=6)
    m.tube([((-0.34, -0.02, 1.06), 0.038), ((-0.3, -0.29, 0.98), 0.032)], w, n=8)
    m.box((-0.33, -0.4, 0.955), (-0.27, -0.28, 0.985), dk)
    G.leaf(m, (-0.3, -0.36, 0.985), (0.1, -1, 0.001), 0.2, 0.07, flat('gardenLeaf1', '#6f9a4a'), droop=0.4, rise=0.9, parts=2)  # one herb, held as one holds an egg
    P.ball(m, (0, -0.01, 1.7), 0.135, w, n=11, rings=8, squash=(0.9, 0.95, 1.15))
    for s in (-1, 1):
        P.ball(m, (s * 0.05, -0.122, 1.72), 0.021, dot('#241f1c'), n=7, rings=4)
    m.box((-0.012, -0.155, 1.65), (0.012, -0.12, 1.705), w)
    m.box((-0.045, -0.125, 1.615), (0.045, -0.105, 1.622), dot('#241f1c'))
    m.lathe([(0.34, 1.76), (0.33, 1.785), (0.14, 1.86), (0.05, 1.95), (0, 1.955)], flat('weave0', '#a08a5c'), n=15)
    m.lathe([(0, 1.77), (0.34, 1.76)], flat('weave0', '#a08a5c'), n=15, hint=(0, 0, -1))
    P.ball(m, (-0.17, 0.04, 1.87), 0.05, flat('oldMoss', '#6a7a45'), n=7, rings=4, squash=(1, 1, 0.4))
    rows = ((0.18, 1.0), (0.222, 0.91), (0.225, 0.75), (0.25, 0.53))  # the apron, tied round its middle
    v = [(r * 1.08 * math.cos(math.radians(a)), r * math.sin(math.radians(a)) - 0.006 * (k % 2) * i, z) for i, (r, z) in enumerate(rows) for k, a in enumerate(range(-152, -27, 31))]
    two(m, v, [(5 * i + k, 5 * i + k + 1, 5 * i + 6 + k, 5 * i + 5 + k) for i in range(3) for k in range(4)], cloth('#6f7a68'))
    m.lathe([(0.176, 0.975), (0.19, 0.99), (0.17, 1.005)], cloth('#5f6a5a'), n=12)


def leviathan_cradle(spec, lod=0):
    """The bones of a very small leviathan, five metres of it, laid along x in a cradle of whalebone, lashed as a harpooner lashes. Dry
    flowers at its head."""
    m, rnd, cols = begin(spec, lod)
    bone, old, lash = flat('smallBone', '#d8cfb4', bands=True), flat('cradleBone', '#b5a888', bands=True), dot('#8f7a52')
    n = (8, 5, 4)[lod]
    for s in (-1, 1):  # the cradle: two long jaw bones for runners, ribs up from them
        m.tube([((-2.7, s * 0.5, 0.42), 0.07), ((-1.4, s * 0.72, 0.12), 0.1), ((0, s * 0.78, 0.06), 0.11), ((1.4, s * 0.7, 0.12), 0.1), ((2.6, s * 0.45, 0.5), 0.06)], old, n=n, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    for k in range((8, 6, 4)[lod]):
        N = (8, 6, 4)[lod]
        x = -2.1 + 4.2 * k / (N - 1)
        w = 0.86 * math.sqrt(max(0.1, 1 - (x / 3.1) ** 2))
        m.tube([((x, w * math.cos(a) * 1.05, 0.98 - 0.86 * math.sin(a)), 0.055 if 0.3 < a < 2.8 else 0.035) for a in [math.pi * i / (8, 5, 4)[lod] for i in range((8, 5, 4)[lod] + 1)]], old, n=n - 2, smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        if lod == 0:
            for s in (-1, 1):  # the lashings
                for j in range(3):
                    m.lathe([(0.1, -0.012), (0.115, 0), (0.1, 0.012)], lash, n=8, M=Matrix.Translation((x + 0.03 * (j - 1), s * 0.73 * (0.99 if abs(x) < 1.5 else 0.88), 0.14)) @ tilt(90, 'Y'))
    cols.append(((-2.6, -0.85, 0), (2.6, 0.85, 1.05)))
    # moss and cloth under it
    m.lathe([(1.0, 0.42), (0.8, 0.5), (0, 0.44)], flat('cradleMoss', '#5f6a4a', bands=True), n=(18, 10, 7)[lod], M=Matrix.Diagonal((2.15, 0.62, 1, 1)))
    # the little one, on its side, curled a little
    spine, N = [], (20, 12, 6)[lod]
    for k in range(N + 1):
        u = k / N
        spine.append(Vector((-1.35 + 3.3 * u, 0.2 * math.sin(u * 3.4) - 0.05, 0.72 - 0.18 * u)))
    for k, p in enumerate(spine):
        u = k / N
        r = 0.085 * (1 - 0.75 * u) + 0.012
        P.ball(m, tuple(p), r, bone, n=(7, 5, 4)[lod], rings=(4, 3, 3)[lod], squash=(0.8, 1, 1))
        if lod < 2 and k:
            m.strut(tuple(p), tuple(p + Vector((0.03, 0.0, r * 2.0))), r * 0.5, r * 0.4, bone)
        if lod < 2 and 1 < k < N * 0.55:  # ribs. You could count them
            long = 0.42 * math.sin(math.pi * min(1, (u + 0.12) / 0.75))
            for s in (-1, 1):
                m.tube([(tuple(p), 0.02), (tuple(p + Vector((0.05, s * long * 0.8, -0.04))), 0.018), (tuple(p + Vector((0.12, s * long * 0.85, -0.22))), 0.009)], bone, n=4 if lod == 0 else 3)
    if lod == 0:
        q = spine[-1]
        for s in (-1, 1):  # flukes and hands
            m.tube([(tuple(q), 0.03), (tuple(q + Vector((0.3, s * 0.3, 0.02))), 0.022), (tuple(q + Vector((0.38, s * 0.52, 0.0))), 0.006)], bone, n=5)
            h = spine[5] + Vector((0, s * 0.3, -0.1))
            for j in range(4):
                m.tube([(tuple(h), 0.024), (tuple(h + Vector((0.18 + 0.05 * j, s * (0.2 - 0.05 * j), -0.03))), 0.016), (tuple(h + Vector((0.36 + 0.05 * j, s * (0.26 - 0.08 * j), -0.05))), 0.006)], bone, n=4)
    # the skull: a long blunt snout, big eyes, as young things have
    M = Matrix.Translation((-1.55, -0.06, 0.74))
    P.ball(m, tuple(M @ Vector((0, 0, 0.05))), 0.3, bone, n=(12, 8, 6)[lod], rings=(8, 5, 4)[lod], squash=(1.1, 0.95, 0.85))
    m.tube([(tuple(M @ Vector((-0.1, 0, 0.0))), 0.23), (tuple(M @ Vector((-0.5, 0, -0.06))), 0.17), (tuple(M @ Vector((-0.86, 0, -0.1))), 0.08)], bone, n=(10, 7, 5)[lod], smooth=True, cap_end=True, side_ref=(0, 0, 1))
    for s in (-1, 1):
        if lod < 2:
            P.ball(m, tuple(M @ Vector((-0.1, s * 0.225, 0.06))), 0.1, dot('#3a3228'), n=9, rings=5, squash=(1, 0.45, 0.95))
        m.tube([(tuple(M @ Vector((0.12, s * 0.2, -0.16))), 0.035), (tuple(M @ Vector((-0.4, s * 0.17, -0.24))), 0.035), (tuple(M @ Vector((-0.84, s * 0.02, -0.2))), 0.03)], bone, n=(6, 4, 3)[lod], cap_start=True)
    if lod == 0:  # who brings the flowers?
        for k in range(9):
            a = 2.4 + 0.2 * k
            p = (-2.0 + 0.3 * math.cos(a * 2), -1.25 + 0.12 * math.sin(a * 3), 0.02)
            rod(m, T(), p, (p[0] + 0.3, p[1] + 0.05 * math.sin(k), 0.035), 0.006, dot('#6a7a45'), n=4)
            c = (('#4f6f9a', 'blueFlower'), ('#c9b48a', 'dryFlower'), ('#a87a8a', 'driedPink'))[k % 3]
            for j in range(5):
                P.ball(m, (p[0] + 0.03 * math.cos(j * 1.26), p[1] + 0.03 * math.sin(j * 1.26), 0.035), 0.019, flat(c[1], c[0]), n=5, rings=3, squash=(1, 1, 0.5))
    return out(m, cols, 1.2, [point('flowers', (-2.0, -1.25, 0.05), (-2.0, -2.1, 0), 180), point('cradle', (0, -0.8, 0.9), (0, -1.7, 0), 180)])


def drowned_house(spec, lod=0):
    """A house of the street under the sea: coral lime walls, tiles gone green, its lamp lit beside the door. `kind` a: small, shut up, its
    door closed. `kind` b: a kitchen one can swim into, a cupboard, a calendar. `kind` c: with an upper floor's window and a child's height
    marked by the door."""
    m, rnd, cols = begin(spec, lod)
    how, (w, d, h) = spec['how'], spec['size']
    lime, frame = kit.painted('seaLime' + how, {'a': '#7f938c', 'b': '#86958a', 'c': '#758c8c'}[how], scale=2.4, depth=0.16), wood('#46504a')
    roof_ = tiles({'a': '#3f5a56', 'b': '#4a5f52', 'c': '#3a5058'}[how], '#3a423e')
    base, weed = P.stone(0.6, 0.26, hexcol='#5f706c'), [flat('seaWeed%d' % k, c) for k, c in enumerate(('#3f5a3a', '#5a6f3f', '#6a5a3a'))]
    solid(m, cols, (-w / 2 - 0.3, -d / 2 - 0.3, -0.8), (w / 2 + 0.3, d / 2 + 0.3, 0.3), base, skip=('bottom',))
    solid(m, cols, (-0.9, -d / 2 - 0.9, -0.8), (0.9, -d / 2 - 0.3, 0.14), base, skip=('bottom',))
    door = spec.get('door', 0.0)
    M, top = cabin(m, cols, lod, (0, 0), 0.3, 0, (w, d, h), lime, frame, roof_, door=None if how == 'a' else (door, 1.15, 2.1), wins='LRB', kind='gable', reach=0.75, courses=4, lift=0.18, gable=lime, t=0.16, win=(0.85, 0.9))
    f = -d / 2
    if lod == 2:
        return out(m, cols, top)
    if how == 'a':  # shut, and the bar still across
        m.box((-0.62, f - 0.05, 0.3), (0.62, f + 0.0, 2.45), P.planked('#5a6158', 0.2))
        for x in (-0.72, 0.72):
            m.box((x - 0.09, f - 0.1, 0.3), (x + 0.09, f + 0.02, 2.55), frame['Z'], skip=('bottom',))
        m.box((-0.95, f - 0.12, 2.5), (0.95, f + 0.02, 2.68), frame['X'])
        m.box((-0.75, f - 0.13, 1.3), (0.75, f - 0.05, 1.42), frame['X'])
        for x in (-w / 2 + 0.95, w / 2 - 0.95):
            m.box((x - 0.5, f - 0.05, 1.2), (x + 0.5, f, 2.1), P.planked('#5a6158', 0.16))
    # the lamp, lit, under the sea
    x = door + 1.05
    m.strut((x, f + 0.02, 2.42), (x, f - 0.52, 2.42), 0.05, 0.06, frame['Y'])
    glow = G.lit('#e8d48a')
    m.lathe([(0, 0), (0.1, 0.02), (0.13, 0.17), (0.1, 0.32), (0, 0.34)], glow, n=9, M=T(x, f - 0.46, 1.98))
    for z, r in ((1.97, 0.12), (2.31, 0.13)):
        drum(m, T(x, f - 0.46), r, z - 0.02, z + 0.02, dot('#3a4a44'), n=9)
    rod(m, T(), (x, f - 0.46, 2.3), (x, f - 0.46, 2.42), 0.01, dot('#3a4a44'), n=4)
    if lod == 0:  # what the sea put on it
        for k in range(22):
            a = k * 2.399
            on_roof = k % 2
            px, py = (w * 0.45 * math.cos(a), (d / 2 + 0.3) * math.sin(a) * 0.8) if on_roof else ((w / 2 + 0.35) * math.cos(a), (d / 2 + 0.35) * math.sin(a))
            if not on_roof and abs(px - door) < 1.3 and py < 0:
                continue
            z = (top - (top - h - 0.35) * abs(py) / (d / 2 + 0.75) - 0.04) if on_roof else 0.27
            long = rnd.uniform(0.5, 1.2)
            for j in range(3):
                b = a + j * 2.1
                bend = Vector((0.16 * math.cos(b), 0.16 * math.sin(b), 0))
                p = Vector((px, py, z)) + bend * 0.3
                q, r_ = p + bend + UP * long * 0.55, p + bend * 0.4 + UP * long
                s = Vector((-math.sin(b), math.cos(b), 0)) * 0.05
                two(m, [tuple(p - s), tuple(p + s), tuple(q + s), tuple(q - s), tuple(r_)], [(0, 1, 2, 3), (3, 2, 4)], weed[(k + j) % 3])
        for k in range(12):  # barnacles and a star or two
            s = (-1, 1)[k % 2]
            m.lathe([(0.05, 0), (0.028, 0.05), (0.015, 0.045)], flat('barnacle', '#a8aa9a'), n=6, M=Matrix.Translation((s * (w / 2 - 0.02 * 0), -d / 2 + 0.3 + 0.3 * k * d / 5 % (d - 0.4), 0.5 + 0.13 * (k % 5))) @ tilt(s * 90, 'Y'))
    pts = [point('door', (door, f, 1.4), (door, f - 1.6, 0), 180), point('lamp', (x, f - 0.46, 2.15))]
    if how == 'a':
        return out(m, cols, top, pts)
    # inside: what was left where it was
    t = wood('#5a5f54')
    m.box((-w / 2 + 0.16, -d / 2 + 0.16, 0.3), (w / 2 - 0.16, d / 2 - 0.16, 0.32), flat('drownedFloor', '#66726a', bands=True), skip=('bottom',))
    if how == 'b':
        zs = shelf(m, cols, T(-w / 2 + 1.0, d / 2 - 0.36, 0.32), 1.3, 1.8, 0.4, 4, t)
        for s in (-1, 1):  # the cupboard's doors, one of them open
            m.box((0, -0.03, 0.05), (0.64, 0.0, 1.78), P.planked('#5a6158', 0.16), M=T(-w / 2 + 1.0 + s * 0.65, d / 2 - 0.58, 0.32, 180 if s > 0 else -78))
        table(m, cols, T(0.5, 0.35, 0.32), 1.3, 0.85, 0.72, t)
        for s in (-1, 1):
            stool(m, T(0.5 + s * 0.95, 0.35, 0.32), t)
        solid(m, cols, (w / 2 - 1.5, d / 2 - 0.95, 0.32), (w / 2 - 0.2, d / 2 - 0.18, 1.1), base, skip=('bottom',))
        m.box((-0.35, d / 2 - 0.19, 1.45), (0.15, d / 2 - 0.165, 2.1), flat('mapA', '#e6dcc2'))  # the calendar, and the day it stops
        if lod == 0:
            for k in range(23):
                a, b = k % 7, k // 7
                m.box((-0.31 + 0.062 * a, d / 2 - 0.195, 1.92 - 0.1 * b), (-0.27 + 0.062 * a, d / 2 - 0.19, 1.96 - 0.1 * b), dot('#3a4a50' if k < 22 else '#8a3a30'))
            for k in range(3):
                bowl(m, T(0.2 + 0.3 * k, 0.35, 1.04), 0.09, flat('seaBowl', '#a5b5ac'), n=9)
            for k in range(5):
                pot(m, T(-w / 2 + 0.6 + 0.2 * k, d / 2 - 0.36, 0.32 + zs[1 + k % 2]), 0.075, 0.2, flat('seaBowl', '#a5b5ac'), n=8)
            pot(m, T(w / 2 - 0.85, d / 2 - 0.55, 1.1), 0.24, 0.3, dot('#3f4a48'), n=12, neck=0.9)
        pts += [point('calendar', (-0.1, d / 2 - 0.17, 1.8), (-0.1, d / 2 - 1.0, 0.32), 180), point('cupboard', (-w / 2 + 1.0, d / 2 - 0.5, 1.2), (-w / 2 + 1.0, d / 2 - 1.5, 0.32), 180)]
    else:
        cot(m, cols, T(-w / 2 + 0.75, d / 2 - 1.25, 0.32), quilt='#5a7a78', t=t)
        cot(m, cols, T(-w / 2 + 1.95, d / 2 - 1.0, 0.32), w=0.7, long=1.35, quilt='#7a7a5a', t=t)
        table(m, cols, T(w / 2 - 1.1, 0.3, 0.32), 1.1, 0.8, 0.72, t)
        x = door - 0.72  # three heights, a name and an age at each
        if lod == 0:
            for k, z in enumerate((0.88, 1.02, 1.17)):
                m.box((x - 0.08, f - 0.062, 0.3 + z), (x + 0.07, f - 0.048, 0.3 + z + 0.018), dot('#241f1c'))
                for j in range(4):
                    m.box((x - 0.07 + 0.035 * j, f - 0.062, 0.3 + z + 0.035), (x - 0.05 + 0.035 * j, f - 0.048, 0.3 + z + 0.06), dot('#241f1c'))
        pts += [point('marks', (x, f - 0.05, 1.3), (x, f - 1.3, 0), 180), point('beds', (-w / 2 + 1.3, d / 2 - 1.2, 0.8), (-w / 2 + 1.4, 0.0, 0.32), 180)]
    return out(m, cols, top, pts)


def coast_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 9))
    glow = G.lit('#e8d48a')
    if what == 'streetLamp':  # one of nine down the drowned street
        S = P.stone(0.4, 0.2, hexcol='#5f706c')
        m.taper((0, 0), -0.5, 0.5, (0.62, 0.62), (0.44, 0.44), S, skip=('bottom',))
        rod(m, T(), (0, 0, 0.5), (0.03, 0, 2.6), 0.07, wood('#46504a')['Z'], n=8)
        m.strut((0.03, 0.05, 2.45), (0.03, -0.55, 2.55), 0.06, 0.07, wood('#46504a')['Y'])
        m.lathe([(0, 0), (0.12, 0.02), (0.16, 0.2), (0.12, 0.38), (0, 0.4)], glow, n=11, M=T(0.03, -0.48, 2.02))
        for z, r in ((2.01, 0.14), (2.41, 0.15)):
            drum(m, T(0.03, -0.48), r, z - 0.025, z + 0.025, dot('#3a4a44'), n=11)
        rod(m, T(), (0.03, -0.48, 2.43), (0.03, -0.48, 2.54), 0.012, dot('#3a4a44'), n=4)
        for k in range(5):
            a = k * 1.26
            two(m, [(0.24 * math.cos(a), 0.24 * math.sin(a), 0.4), (0.24 * math.cos(a + 0.3), 0.24 * math.sin(a + 0.3), 0.4), (0.36 * math.cos(a + 0.15), 0.36 * math.sin(a + 0.15), 1.0 + 0.1 * (k % 2))], [(0, 1, 2)], flat('seaWeed%d' % (k % 3), ('#3f5a3a', '#5a6f3f', '#6a5a3a')[k % 3]))
    elif what == 'tank':  # the stone tank of the sheltered garden, its list cut in the front
        S, top = flat('tankStone', '#8a8f84', bands=True), flat('tankLip', '#a0a498', bands=True)
        hx, hy, h = 1.3, 0.75, 0.82
        for lo, hi in (((-hx, -hy, -0.2), (hx, -hy + 0.18, h)), ((-hx, hy - 0.18, -0.2), (hx, hy, h)), ((-hx, -hy + 0.18, -0.2), (-hx + 0.18, hy - 0.18, h)), ((hx - 0.18, -hy + 0.18, -0.2), (hx, hy - 0.18, h))):
            m.box(lo, hi, S, skip=('bottom',))
        for lo, hi in (((-hx - 0.05, -hy - 0.05, h), (hx + 0.05, -hy + 0.2, h + 0.09)), ((-hx - 0.05, hy - 0.2, h), (hx + 0.05, hy + 0.05, h + 0.09)), ((-hx - 0.05, -hy + 0.2, h), (-hx + 0.2, hy - 0.2, h + 0.09)), ((hx - 0.2, -hy + 0.2, h), (hx + 0.05, hy - 0.2, h + 0.09))):
            m.box(lo, hi, top)
        m.box((-hx + 0.18, -hy + 0.18, 0.66), (hx - 0.18, hy - 0.18, 0.7), water(), skip=('bottom',))
        for k in range(6):  # six lines, a number before each
            z = 0.7 - 0.1 * k
            m.box((-0.95, -hy - 0.008, z - 0.03), (-0.9, -hy, z), dot('#4a4f48'))
            for j in range(7 + (k * 5) % 6):
                m.box((-0.8 + 0.13 * j, -hy - 0.008, z - 0.035), (-0.72 + 0.13 * j, -hy, z), dot('#4a4f48'))
        m.box((hx - 0.02, -0.07, 0.42), (hx + 0.2, 0.07, 0.5), top)
        for k in range(7):
            P.ball(m, (-1.2 + 0.4 * k, -hy - 0.03 + 0.02 * (k % 2), 0.02), 0.14, flat('oldMoss', '#6a7a45'), n=7, rings=4, squash=(1.4, 0.6, 0.6))
        two(m, [(0.3, 0.2, 0.703), (0.5, 0.12, 0.703), (0.62, 0.28, 0.703), (0.45, 0.4, 0.703)], [(0, 1, 2, 3)], flat('gardenLeaf1', '#6f9a4a'))
    elif what == 'ironPost':  # one of twelve in standing water, `worn`: how many have marked it
        worn = spec.get('worn', 3)
        fe = flat('postIron', '#4a4340', bands=True)
        waist = 0.085 - 0.012 * min(worn, 4)
        m.lathe([(0.1, -2.0), (0.1, 0.6), (waist, 1.1), (waist, 1.35), (0.095, 1.75), (0.095, 2.3), (0.12, 2.32), (0.12, 2.42), (0.03, 2.55), (0, 2.56)], fe, n=10)
        for k in range(worn * 6):
            a, z = -1.57 + 0.55 * math.sin(k * 2.7), 1.0 + 0.022 * ((k * 7) % 22)
            r = waist + 0.006
            m.strut((r * math.cos(a - 0.25), r * math.sin(a - 0.25), z), (r * math.cos(a + 0.25), r * math.sin(a + 0.25), z + 0.02), 0.008, 0.008, flat('postBright', '#a09a90'))
        m.lathe([(0.105, -0.2), (0.12, 0.0), (0.103, 0.35)], flat('postRust', '#7a4a30', bands=True), n=10)
    elif what == 'halves':  # stones cut in half: grey outside, grey inside, a label under each
        zs = shelf(m, [], T(0, 0, 0), 2.0, 1.75, 0.36, 4, t)
        for r, z in enumerate(zs):
            for k in range(4):
                x = -0.72 + 0.48 * k
                s = 0.13 + 0.02 * ((k + r) % 3)
                g = rock(('#8a8a86', '#77746e')[(k + r) % 2])
                for q in (-1, 1):
                    M = T(x + q * 0.09, 0.02, z + s * 0.72, q * 16)
                    m.lathe([(0, s), (s * 0.6, s * 0.75), (s, 0.0)], g, n=8, smooth=False, M=M @ tilt(-90) @ Matrix.Diagonal((0.8, 0.72, 0.9, 1)))
                    m.lathe([(0, 0), (s, 0)], flat('cutGrey', '#a5a39c'), n=8, M=M @ tilt(-90) @ Matrix.Diagonal((0.8, 0.72, 1, 1)), hint=(0, -1, 0))
                m.box((x - 0.1, -0.2, z - 0.06), (x + 0.1, -0.197, z - 0.005), flat('mapA', '#e6dcc2'))
    elif what == 'driftShrine':  # no god in it: a coil of rope, dry socks, a bun
        drift = flat('driftWood', '#9a9284', bands=True)
        for s in (-1, 1):
            m.box((s * 0.4 - 0.05, -0.3, 0), (s * 0.4 + 0.05, -0.2, 1.75), drift, skip=('bottom',))
            m.box((s * 0.4 - 0.05, 0.2, 0), (s * 0.4 + 0.05, 0.3, 1.9), drift, skip=('bottom',))
            m.box((min(s * 0.4, s * 0.44), -0.3, 0.8), (max(s * 0.4, s * 0.44), 0.3, 1.72), drift)
        m.box((-0.44, 0.24, 0.8), (0.44, 0.28, 1.82), drift)
        m.box((-0.5, -0.36, 0.74), (0.5, 0.32, 0.8), drift)
        for k in range(4):
            y0 = -0.62 + 0.29 * k
            m.box((-0.72 + 0.03 * (k % 2), y0, 1.70 + 0.05 * k), (0.7 + 0.04 * (k % 2), y0 + 0.32, 1.74 + 0.05 * k), drift, M=tilt(4))
        for k in range(4):
            m.lathe([(0.12, 0.83 + 0.035 * k), (0.15, 0.85 + 0.035 * k), (0.12, 0.87 + 0.035 * k), (0.09, 0.85 + 0.035 * k)], dot(ROPE), n=11, loop=True, M=T(-0.2, 0.02))
        for s in (0, 1):
            m.tube([((0.1 + 0.1 * s, 0.18, 0.835), 0.035), ((0.1 + 0.1 * s, 0.02, 0.83), 0.032), ((0.12 + 0.1 * s, -0.08, 0.83), 0.03)], cloth('#8a6a5a'), n=7, cap_start=True, cap_end=True)
        m.lathe([(0, 0.8), (0.075, 0.805), (0.08, 0.84), (0.04, 0.88), (0, 0.885)], flat('steamBun', '#e0d4b8'), n=10, M=T(0.12, -0.2))


# -- the Mirage Sands -----------------------------------------------------------------------------------------------------------------

BRICKS = '#a8795a'


def nine_chain_kiln(spec, lod=0):
    """Forty metres of brick, shaped like a bottle and as warm as a cow, with an iron collar at its shoulder and nine lugs on it. Points
    lug0 to lug8 are where the chains begin; the posts stand 34 out and the same ways round. One door, bricked up, with a bowl's niche."""
    m, rnd, cols = begin(spec, lod)
    brick, old = P.stone(0.62, 0.24, hexcol=BRICKS), P.stone(0.62, 0.24, hexcol='#8f6248')
    fe, dark, glow = flat('kilnIron', '#4a403c', bands=True), dot('#2b2622'), G.lit('#e07a3a')
    n = (36, 20, 12)[lod]
    prof = [(10.4, -1.2), (10.4, 0.9), (9.8, 1.1), (9.7, 5.0), (9.25, 11.0), (8.4, 17.0), (7.1, 22.5), (5.7, 27.0), (4.5, 31.0), (3.7, 35.0), (3.4, 38.6), (3.9, 39.0), (3.9, 39.9), (2.9, 39.9), (2.7, 37.0)]

    def r_at(z):
        for (r0, z0), (r1, z1) in zip(prof[2:], prof[3:]):
            if z0 <= z <= z1:
                return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
        return 3.6
    use = prof if lod == 0 else prof[:3] + prof[4:8:2] + prof[8:14] if lod == 1 else [prof[0], prof[2], prof[4], prof[7], prof[10], prof[12], prof[13]]
    m.lathe(use[:3], old, n=n, smooth=False)
    m.lathe(use[2:-1] if lod < 2 else use[1:], brick, n=n, smooth=lod == 0)
    m.lathe([(0, 38.4), (3.0, 38.6)], glow, n=n // 2, hint=(0, 0, 1))
    if lod == 0:
        m.lathe(prof[-2:], dark, n=n, hint=lambda c: Vector((-c.x, -c.y, 0)))
    for z0, z1 in ((-1, 6), (6, 12), (12, 18), (18, 25), (25, 39.9)):
        r = r_at(max(1.1, z0)) if z0 > 0 else 10.2
        for a, b in ((1.0, 0.38), (0.92, 0.6), (0.78, 0.8), (0.6, 0.94), (0.38, 1.0)):
            cols.append(((-r * a, -r * b * 0.99, z0), (r * a, r * b * 0.99, z1)))
    for z in (8.2, 14.6, 20.4, 33.0) if lod < 2 else (20.4,):  # straps
        r = r_at(z)
        m.lathe([(r - 0.05, z - 0.28), (r + 0.09, z - 0.28), (r + 0.05, z + 0.28), (r - 0.12, z + 0.28)], fe, n=n, smooth=False)
    zc = 24.0
    r = r_at(zc)
    m.lathe([(r - 0.05, zc - 0.7), (r + 0.3, zc - 0.7), (r + 0.18, zc + 0.7), (r - 0.4, zc + 0.7)], fe, n=n, smooth=False)
    pts = [point('listen', (0, -9.75, 1.6), (0, -11.6, 0), 180)]
    for k in range(9):
        a = math.radians(-90 + 20 + 40 * k)
        c, s = math.cos(a), math.sin(a)
        M = Matrix.Translation((c * (r + 0.2), s * (r + 0.2), zc)) @ kit.rot_z(math.degrees(a))
        m.box((0, -0.35, -0.5), (0.55, 0.35, 0.5), fe, M=M)
        if lod < 2:
            m.lathe([(0.34, -0.09), (0.44, 0), (0.34, 0.09), (0.25, 0)], fe, n=(12, 7)[lod], loop=True, M=M @ Matrix.Translation((0.72, 0, -0.1)) @ tilt(90))
        pts.append(point('lug%d' % k, (c * (r + 1.2), s * (r + 1.2), zc - 0.25)))
    if lod < 2:  # slits where the warmth shows, by threes, climbing round
        for k in range(18):
            a, z = math.radians(-60 + 40 * k + 14 * (k // 9)), 12.8 + 5.0 * (k // 9)
            r = r_at(z)
            M = Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)) @ kit.rot_z(math.degrees(a)) @ tilt(-8, 'Y')
            m.box((-0.3, -0.17, -0.75), (0.03, 0.17, 0.75), glow, M=M, skip=('left',))
            m.box((-0.3, -0.42, 0.75), (0.16, 0.42, 1.0), old, M=M)
            m.box((-0.3, -0.42, -0.98), (0.2, 0.42, -0.75), old, M=M)
    # the door: an arch, bricked up long ago, and a small hole at the height of a mouth
    y = -10.4
    for s in (-1, 1):
        m.box((s * 1.7 - 0.45, y - 0.6, -0.8), (s * 1.7 + 0.45, y + 1.6, 3.6), old, skip=('bottom',))
        cols.append(((s * 1.7 - 0.45, y - 0.6, 0), (s * 1.7 + 0.45, y + 1.6, 4)))
    k_ = (9, 5, 3)[lod]
    for i in range(k_):  # the arch's stones
        a0, a1 = math.pi * i / k_, math.pi * (i + 1) / k_
        v = [(q * math.cos(a), yy, 3.55 + q * math.sin(a) * 0.9) for yy in (y - 0.62, y + 1.6) for q, a in ((1.25, a0), (2.15, a0), (2.15, a1), (1.25, a1))]
        am = (a0 + a1) / 2
        m.add(v, [(0, 1, 2, 3)], old, smooth=False, hint=(0, -1, 0))
        m.add(v, [(1, 5, 6, 2)], old, smooth=False, hint=(math.cos(am), 0, math.sin(am)))
        m.add(v, [(0, 3, 7, 4)], old, smooth=False, hint=(-math.cos(am), 0, -math.sin(am)))
    m.box((-1.3, y - 0.1, -0.5), (1.3, y + 0.7, 4.72), brick, skip=('bottom', 'back'))
    m.box((-0.12, y - 0.115, 1.5), (0.12, y - 0.09, 1.72), glow)
    m.box((-0.45, y - 0.45, 0.8), (0.45, y - 0.1, 0.92), old)
    bowl(m, T(0.0, y - 0.28, 0.92), 0.14, flat('coinBowl', '#5f6f78'), n=9)
    solid(m, cols, (-2.6, y - 1.9, -0.8), (2.6, y - 0.6, 0.14), old, skip=('bottom',))
    pts.append(point('bowl', (0, y - 0.28, 1.0), (0, y - 1.3, 0.14), 180))
    if lod == 0:  # sand blown up its foot, bricks fallen
        for k in range(12):
            a = k * 0.55 + 0.4
            mound(m, rnd, (10.9 * math.cos(a), 10.9 * math.sin(a), 0), (3.6, 3.2), 0.6 + 0.2 * math.sin(k), flat('kilnSand', '#c9ab7a', bands=True), n=9, rings=3) if not (-2.3 < a % (2 * math.pi) - 2 * math.pi < -0.95) else None
        for k in range(7):
            m.box((-0.3, -0.14, 0), (0.3, 0.14, 0.22), brick, M=T(5.2 + 0.7 * math.sin(k * 3), -10.6 - 0.5 * k * 0.6, 0.0, 47 * k))
    return out(m, cols, 40.0, pts)


def kiln_chain(spec, lod=0):
    """Ten metres of the kiln's chain along x, straight: ends join link into link. A hand can go through a link."""
    m, _, cols = begin(spec, lod)
    fe = flat('kilnIron', '#4a403c', bands=True)
    n = 16
    for k in range(n):
        x = -5 + 0.625 * (k + 0.5)
        if lod == 2:
            m.box((x - 0.31, -0.07 if k % 2 else -0.17, -0.17 if k % 2 else -0.07), (x + 0.31, 0.07 if k % 2 else 0.17, 0.17 if k % 2 else 0.07), fe)
            continue
        q = (10, 6)[lod]
        ring_ = []
        for i in range(q):
            a = 2 * math.pi * i / q
            u, w = 0.225 * math.copysign(1, math.cos(a)) * (1 if abs(math.cos(a)) > 0.3 else abs(math.cos(a)) / 0.3) + 0.135 * math.cos(a), 0.15 * math.sin(a)
            ring_.append((x + u, w * (0 if k % 2 else 1), w * (1 if k % 2 else 0)))
        _loop(m, ring_, 0.058, fe, (5, 4)[lod], (0, 1, 0) if k % 2 else (0, 0, 1))
    return out(m, cols, 0.2)


def _loop(m, pts, r, mat, n, side):
    """A closed bar through points that lie in one plane; `side`: that plane's normal."""
    q, S = len(pts), Vector(side)
    v, f = [], []
    for i in range(q):
        a, b, c = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % q])
        t = (c - a).normalized()
        o = t.cross(S).normalized()
        for j in range(n):
            w = 2 * math.pi * j / n
            v.append(tuple(b + (o * math.cos(w) + S * math.sin(w)) * r))
    for i in range(q):
        k = (i + 1) % q
        for j in range(n):
            l = (j + 1) % n
            f.append((i * n + j, k * n + j, k * n + l, i * n + l))
    mid = [Vector(p) for p in pts]
    m.add(v, f, mat, smooth=True, hint=lambda c: c - min(((mid[i] + mid[(i + 1) % q]) / 2 for i in range(q)), key=lambda p: (p - c).length))


def chain_post(spec, lod=0):
    """Where a chain comes to the ground: a brick block as high as a man, an iron post leaning back from the pull, a wheel to take up slack.
    The chain leaves towards -y, from 2.2 up."""
    m, rnd, cols = begin(spec, lod)
    brick, old, fe = P.stone(0.62, 0.24, hexcol=BRICKS), P.stone(0.62, 0.24, hexcol='#8f6248'), flat('kilnIron', '#4a403c', bands=True)
    m.taper((0, 0.5), -1.0, 1.4, (3.0, 3.6), (2.3, 2.6), old, skip=('bottom',))
    m.box((-1.25, -0.9, 1.4), (1.25, 1.9, 1.62), brick)
    cols.append(((-1.35, -1.1, -0.8), (1.35, 2.1, 1.62)))
    m.strut((0, -0.1, 1.5), (0, 0.55, 3.1), 0.42, 0.42, fe)
    cols.append(((-0.25, -0.35, 1.6), (0.25, 0.8, 3.1)))
    m.strut((0, 1.5, 1.6), (0, 0.42, 2.7), 0.26, 0.26, fe)
    if lod < 2:
        m.lathe([(0.3, -0.08), (0.39, 0), (0.3, 0.08), (0.22, 0)], fe, n=(12, 7)[lod], loop=True, M=Matrix.Translation((0, -0.32, 2.25)) @ tilt(90, 'Y'))
        rod(m, T(), (-0.62, 0.62, 2.35), (0.35, 0.62, 2.35), 0.07, fe, n=7)
        P.wheel(m, Matrix.Translation((-0.68, 0.62, 2.35)) @ tilt(90, 'Y'), 0.5, fe, spokes=6 if lod == 0 else 4, t=0.08, rim=0.08, hub=0.1)
    if lod == 0:
        for sx in (-1, 1):
            for y in (-0.6, 1.6):
                P.ball(m, (sx * 1.0, y, 1.64), 0.09, fe, n=7, rings=4, squash=(1, 1, 0.6))
        mound(m, rnd, (0.9, 2.0, 0), (1.6, 1.3), 0.6, flat('kilnSand', '#c9ab7a', bands=True), n=10, rings=3)
    return out(m, cols, 3.2, [point('chain', (0, -0.6, 2.2), (1.9, -0.6, 0), 270), point('wheel', (-0.72, 0.62, 2.35), (-1.7, 0.6, 0), 90)])


GLASSES = ('#8fb8b4', '#a9c9ba', '#c9a86a', '#7f9fb8', '#b88f8a', '#93b07a', '#cfc7a8', '#8f86a8', '#6f8f80')


def _pane(m, M, w, h, tone, lod, bars=2, y=0.0):
    """A window of glass, its lead, both sides seen."""
    two(m, [tuple(M @ Vector(p)) for p in ((-w / 2, y, 0), (w / 2, y, 0), (w / 2, y, h), (-w / 2, y, h))], [(0, 1, 2, 3)], HW.glass(tone))
    if lod == 0:
        lead = dot('#4a4640')
        for k in range(1, bars + 1):
            z = h * k / (bars + 1)
            m.box((-w / 2, y - 0.02, z - 0.02), (w / 2, y + 0.02, z + 0.02), lead, M=M)
        m.box((-0.02, y - 0.02, 0), (0.02, y + 0.02, h), lead, M=M, skip=('top', 'bottom'))


def glass_hall(spec, lod=0):
    """The furnace hall of the House of Unpoured Glass: white walls to the waist, glass above, a glass roof in iron with its ridge open for
    the heat, the round furnace in the middle that is never let out, and the one pot of glass nobody pours."""
    m, rnd, cols = begin(spec, lod)
    white, cap, fe = flat('glassLime', '#d8d0be'), flat('glassCap', '#b8a888', bands=True), dot('#4a4640')
    hx, hy, low, h, ridge, t = 6.0, 4.5, 1.0, 3.8, 6.6, 0.32
    m.box((-hx - 0.3, -hy - 0.3, -0.7), (hx + 0.3, hy + 0.3, 0.12), cap, skip=('bottom',))
    cols.append(((-hx - 0.3, -hy - 0.3, -0.7), (hx + 0.3, hy + 0.3, 0.12)))
    solid(m, cols, (-1.4, -hy - 0.75, -0.7), (1.4, -hy - 0.3, 0.0), cap, skip=('bottom',))
    for x0, x1 in ((-hx, -1.1), (1.1, hx)):
        m.box((x0, -hy, 0.12), (x1, -hy + t, low), white, skip=('bottom',))
        cols.append(((x0, -hy, 0), (x1, -hy + t, h)))
    m.box((-hx, hy - t, 0.12), (hx, hy, low), white, skip=('bottom',))
    cols.append(((-hx, hy - t, 0), (hx, hy, h)))
    for s in (-1, 1):
        a, b = sorted((s * hx, s * (hx - t)))
        m.box((a, -hy + t, 0.12), (b, hy - t, low), white, skip=('bottom',))
        cols.append(((a, -hy, 0), (b, hy, h)))
    q = 0
    for f, long, deep in ((0, 2 * hx, hy), (180, 2 * hx, hy), (90, 2 * hy, hx), (-90, 2 * hy, hx)):
        N = kit.rot_z(f) @ T(0, -deep + t / 2)
        k = round(long / 2.0)
        w = long / k
        for i in range(k + 1):
            x = -long / 2 + w * i
            if (i in (0, k) and f in (90, -90)):
                continue
            x += 0.09 if i == 0 else -0.09 if i == k else 0
            m.box((x - 0.09, -0.12, low if not (f == 0 and i in (k // 2 - 0,)) else h - 0.9), (x + 0.09, 0.12, h), white, M=N, skip=('bottom', 'top')) if not (f == 0 and abs(x) < 0.9) else None
        for i in range(k):
            x = -long / 2 + w * (i + 0.5)
            if f == 0 and abs(x) < 1.05:
                continue
            q += 1
            _pane(m, N @ T(x, 0, low), w - 0.2, h - low, GLASSES[(q * 5) % 9 if q % 3 == 0 else q % 2], lod)
        m.box((-long / 2 + (0.0 if f in (0, 180) else 0.16), -0.16, h), (long / 2 - (0.0 if f in (0, 180) else 0.16), 0.16, h + 0.22), white, M=N)
    if lod < 2:
        for s in (-1, 1):  # the way in: a tall frame, its leaves back
            m.box((s * 1.02 - 0.1, -hy - 0.04, 0.12), (s * 1.02 + 0.1, -hy + t + 0.04, h), white, skip=('bottom', 'top'))
            _pane(m, T(s * 1.0, -hy - 0.02, 0.16, s * -72) @ T(s * 0.46, 0, 0), 0.9, 2.5, GLASSES[1], lod, bars=3)
        _pane(m, T(0, -hy + t / 2, 2.75), 1.84, h - 2.75, GLASSES[2], lod, bars=1)
        m.box((-0.95, -hy, 2.66), (0.95, -hy + t, 2.76), white)
    # the roof: two slopes of panes, open along the ridge, a small roof over the gap
    for s in (-1, 1):
        nx = (8, 4, 1)[lod]
        a, b = Vector((0, s * (hy + 0.35), h + 0.05)), Vector((0, s * 0.55, ridge - 0.42))
        for i in range(nx):
            x0, x1 = -hx - 0.2 + (2 * hx + 0.4) * i / nx, -hx - 0.2 + (2 * hx + 0.4) * (i + 1) / nx
            two(m, [(x0 + 0.03, a.y, a.z), (x1 - 0.03, a.y, a.z), (x1 - 0.03, b.y, b.z), (x0 + 0.03, b.y, b.z)], [(0, 1, 2, 3)], HW.glass(GLASSES[(i + (s > 0)) % 2]))
        if lod < 2:
            for i in range(nx + 1):
                x = -hx - 0.2 + (2 * hx + 0.4) * i / nx
                m.strut((x, a.y, a.z), (x, b.y, b.z), 0.07, 0.1, fe)
            for u in (0.0, 0.34, 0.67, 1.0):
                p = a.lerp(b, u)
                m.box((-hx - 0.22, p.y - 0.035, p.z - 0.05), (hx + 0.22, p.y + 0.035, p.z + 0.05), fe)
        c, e = (0, s * 0.95, ridge - 0.12), (0, 0, ridge + 0.3)
        two(m, [(-hx - 0.2, c[1], c[2]), (hx + 0.2, c[1], c[2]), (hx + 0.2, 0, e[2]), (-hx - 0.2, 0, e[2])], [(0, 1, 2, 3)], HW.glass(GLASSES[0]))
        x = s * (hx - 0.1)  # the gable
        two(m, [(x, -hy, h + 0.2), (x, hy, h + 0.2), (x, 0.5, ridge - 0.45), (x, -0.5, ridge - 0.45)], [(0, 1, 2, 3)], HW.glass(GLASSES[3]))
        if lod == 0:
            for y in (-2.6, 0, 2.6):
                m.box((x - 0.05, y - 0.05, h + 0.2), (x + 0.05, y + 0.05, h + 0.2 + (ridge - 0.65 - h) * (1 - max(0, abs(y) - 0.5) / (hy - 0.5))), fe, skip=('bottom',))
    if lod < 2:
        for i in range(5):
            x = -hx + 0.3 + (2 * hx - 0.6) * i / 4
            for s in (-1, 1):
                m.strut((x, s * 0.55, ridge - 0.42), (x, s * 0.9, ridge - 0.14), 0.06, 0.06, fe)
            m.strut((x, -hy + 0.1, h + 0.12), (x, hy - 0.1, h + 0.12), 0.06, 0.08, fe)
        # inside: the furnace, the pot, irons, a bench
        brick, glow = P.stone(0.34, 0.12, hexcol='#a8795a'), G.lit('#f0a04a')
        m.lathe([(1.65, 0.12), (1.65, 0.7), (1.45, 0.75), (1.35, 1.7), (0.9, 2.35), (0.45, 2.7), (0.4, 5.6), (0, 5.6)], brick, n=(18, 10)[lod], smooth=False)
        cols += [((-1.5, -1.5, 0), (1.5, 1.5, 2.4))]
        for k in range(3):
            a = math.radians(-90 + 120 * k)
            M = Matrix.Translation((1.4 * math.cos(a), 1.4 * math.sin(a), 1.2)) @ kit.rot_z(math.degrees(a) + 90)
            m.box((-0.3, -0.06, -0.26), (0.3, 0.2, 0.3), glow, M=M)
            m.box((-0.46, -0.12, -0.38), (0.46, 0.12, -0.26), brick, M=M)
            m.box((-0.46, -0.12, 0.3), (0.46, 0.12, 0.42), brick, M=M)
            for s in (-1, 1):
                m.box((s * 0.38 - 0.08, -0.12, -0.26), (s * 0.38 + 0.08, 0.12, 0.3), brick, M=M)
        table(m, cols, T(-4.2, 2.6, 0.12), 2.4, 0.9, 0.85, wood(MID))
        if lod == 0:
            for k in range(6):
                rod(m, T(), (-5.3, -2.6 + 0.28 * k, 0.14), (-5.55, -2.6 + 0.28 * k, 1.75), 0.016, fe, n=5)
            for k in range(7):
                g = HW.glass(GLASSES[k])
                m.lathe([(0, 0), (0.07, 0), (0.1, 0.12 + 0.02 * (k % 3)), (0.045, 0.2 + 0.03 * (k % 2)), (0.05, 0.27), (0, 0.27)], g, n=9, M=T(-5.1 + 0.3 * k, 2.6 + 0.12 * (-1) ** k, 0.97))
            stool(m, T(1.9, -1.9, 0.12), wood(MID))
    return out(m, cols, ridge + 0.3, [point('door', (0, -hy, 1.4), (0, -hy - 1.6, 0), 180), point('fire', (0, -1.45, 1.2), (0, -2.5, 0.12), 180), point('pot', (3.6, 1.2, 0.12), (3.6, 0.0, 0.12), 180), point('light', (0, 0, 3.2))])


def glass_cells(spec, lod=0):
    """The cell row: five rooms two and a half metres wide, white walls between, and for every front a sheet of glass, each brother's own."""
    m, rnd, cols = begin(spec, lod)
    white, cap = flat('glassLime', '#d8d0be'), flat('glassCap', '#b8a888', bands=True)
    n, w, d, h, t = 5, 2.6, 3.6, 2.6, 0.24
    hx = n * w / 2 + t / 2
    m.box((-hx - 0.2, -1.5, -0.6), (hx + 0.2, d + 0.2, 0.1), cap, skip=('bottom',))
    cols.append(((-hx - 0.2, -1.5, -0.6), (hx + 0.2, d + 0.2, 0.1)))
    m.box((-hx, d - t, 0.1), (hx, d, h), white, skip=('bottom', 'top'))
    cols.append(((-hx, d - t, 0), (hx, d, h)))
    for k in range(n + 1):
        x = -n * w / 2 + w * k
        m.box((x - t / 2, 0, 0.1), (x + t / 2, d - t, h), white, skip=('bottom', 'top'))
        cols.append(((x - t / 2, 0, 0), (x + t / 2, d - t, h)))
        if lod < 2:
            m.box((x - 0.09, -1.35, 0.1), (x + 0.09, -1.17, h - 0.1), white, skip=('bottom',))
        cols.append(((x - 0.09, -1.35, 0), (x + 0.09, -1.17, h)))
    m.box((-hx - 0.25, -1.6, h), (hx + 0.25, d + 0.25, h + 0.2), cap)
    m.box((-hx, -0.0, h + 0.2), (hx, 0.18, h + 0.55), white, skip=('bottom',))
    m.box((-hx, d - 0.05, h + 0.2), (hx, d + 0.13, h + 0.55), white, skip=('bottom',))
    cols.append(((-hx - 0.25, -1.6, h), (hx + 0.25, d + 0.25, h + 0.2)))
    pts = []
    for k in range(n):
        x, tone = -n * w / 2 + w * (k + 0.5), GLASSES[(k * 4 + 1) % 9]
        a, b = x - w / 2 + t / 2, x + w / 2 - t / 2
        _pane(m, T((a + b - 0.95) / 2, 0.1, 0.1), b - a - 0.95, h - 0.1, tone, lod, bars=3)  # fixed glass, and a way in at its right
        cols.append(((a, 0.05, 0), (b - 0.95, 0.15, h)))
        pts.append(point('cell%d' % k, (b - 0.48, 0.1, 1.2), (b - 0.48, -0.8, 0.1), 0))
        if lod == 2:
            m.box((b - 0.95, 0.1, 0.1), (b, 0.12, h), dot('#4a4640'), skip=('back',))
            continue
        m.box((b - 1.0, 0.04, 0.1), (b - 0.93, 0.16, h), white, skip=('bottom', 'top'))
        _pane(m, T(b - 0.03, 0.1, 0.12, 96) @ T(0.45, 0, 0), 0.86, 2.2, tone, lod, bars=3)
        cot(m, cols, T(x - w / 2 + t / 2 + 0.55, d - t - 1.1, 0.1), w=0.85, quilt=('#5f6e7a', '#8a6a5a', '#6f7a5a', '#7a6a80', '#a08a62')[k])
        if lod == 0:
            m.box((b - 0.34, 1.5, 0.75), (b, 2.5, 0.8), wood(MID)['Y'])
            m.lathe([(0, 0), (0.07, 0), (0.09, 0.14), (0.04, 0.22), (0, 0.22)], HW.glass(GLASSES[(k * 2) % 9]), n=9, M=T(b - 0.17, 1.8 + 0.1 * k, 0.8))
            P.ball(m, (b - 0.17, 2.3, 0.86), 0.04, G.lit(LIVE), n=6, rings=4, squash=(1, 1, 1.4))
    return out(m, cols, h + 0.55, pts)


def window_hall(spec, lod=0):
    """The hall of windows: a white passage twenty metres long, open at both ends, with nine tall windows down one side, each of another
    glass, and a bench along the other wall to sit and look. Points window0 to window8."""
    m, rnd, cols = begin(spec, lod)
    white, cap, blue = flat('glassLime', '#d8d0be'), flat('glassCap', '#b8a888', bands=True), dot('#3f6a8c')
    hx, d, h, t = 10.0, 3.4, 3.9, 0.36
    m.box((-hx - 0.4, -0.3, -0.6), (hx + 0.4, d + 0.3, 0.1), cap, skip=('bottom',))
    cols.append(((-hx - 0.4, -0.3, -0.6), (hx + 0.4, d + 0.3, 0.1)))
    solid(m, cols, (-hx, d - t, 0.1), (hx, d, h), white, skip=('bottom', 'top'))
    w, pts = 2 * hx / 9, []
    m.box((-hx, 0, 0.1), (hx, t, 0.75), white, skip=('bottom',))
    m.box((-hx, 0, 3.35), (hx, t, h), white, skip=('top',))
    cols.append(((-hx, 0, 0), (hx, t, h)))
    for k in range(10):
        x = -hx + w * k
        a, b = max(-hx, x - 0.32), min(hx, x + 0.32)
        m.box((a, 0, 0.75), (b, t, 3.35), white, skip=('bottom', 'top'))
        if lod < 2:
            m.taper(((a + b) / 2, -0.12), -0.6, 3.0, (b - a, 0.5), (b - a, 0.2), white, skip=('bottom', 'back'))
    for k in range(9):
        x = -hx + w * (k + 0.5)
        half = w / 2 - 0.32
        _pane(m, T(x, t / 2, 0.75), 2 * half, 2.6, GLASSES[k], lod, bars=4)
        if lod < 2:  # pointed heads
            for s in (-1, 1):
                m.add([(x + s * half, y, z) for y in (0.06, t - 0.06) for z in (2.55, 3.35)] + [(x, y, 3.35) for y in (0.06, t - 0.06)], [(0, 1, 4), (2, 3, 5), (0, 2, 5, 4)], white, smooth=False,
                      hint=lambda c, s=s: Vector((-s * 0.4 if 0.1 < c.y < t - 0.1 else 0, (c.y - t / 2) * 9, -0.3)))
            m.box((x - half - 0.06, t - 0.02, 0.7), (x + half + 0.06, t + 0.1, 0.76), cap)
        pts.append(point('window%d' % k, (x, t / 2, 1.9), (x, 1.7, 0.1), 0))
    m.box((-hx - 0.35, -0.35, h), (hx + 0.35, d + 0.35, h + 0.22), cap)
    m.box((-hx, 0.0, h + 0.22), (hx, 0.2, h + 0.6), white, skip=('bottom',))
    m.box((-hx, d - 0.2, h + 0.22), (hx, d, h + 0.6), white, skip=('bottom',))
    cols.append(((-hx - 0.35, -0.35, h), (hx + 0.35, d + 0.35, h + 0.22)))
    solid(m, cols, (-hx + 0.6, d - t - 0.5, 0.1), (hx - 0.6, d - t, 0.55), white, skip=('bottom', 'back'))
    for s in (-1, 1):
        if lod < 2:  # an arch at either end
            m.box((min(s * hx, s * (hx - 0.3)), t, 3.0), (max(s * hx, s * (hx - 0.3)), d - t, h), white, skip=('top',))
    if lod < 2:
        m.box((-hx, d - t - 0.012, 1.5), (hx, d - t, 1.58), blue)
    if lod == 0:
        for k in range(9):  # the light each throws on the wall is Unity's; here only the cushions
            x = -hx + w * (k + 0.5)
            m.box((x - 0.24, d - t - 0.46, 0.55), (x + 0.24, d - t - 0.05, 0.63), cloth(('#8a4a3a', '#5f6e7a', '#a08a62')[k % 3]))
    return out(m, cols, h + 0.6, pts)


def shard_garden(spec, lod=0):
    """The garden of shards: whatever has cracked in a thousand years, stuck upright in raked sand inside a low white wall, with a path."""
    m, rnd, cols = begin(spec, lod)
    white, sand = flat('glassLime', '#d8d0be'), flat('kilnSand', '#c9ab7a', bands=True)
    hx, hy = 6.0, 4.6
    m.box((-hx, -hy, -0.4), (hx, hy, 0.05), sand, skip=('bottom',))
    cols.append(((-hx, -hy, -0.4), (hx, hy, 0.05)))
    for lo, hi in (((-hx, hy - 0.25, -0.4), (hx, hy, 0.6)), ((-hx, -hy + 0.25, -0.4), (-hx + 0.25, hy - 0.25, 0.6)), ((hx - 0.25, -hy + 0.25, -0.4), (hx, hy - 0.25, 0.6)), ((-hx, -hy, -0.4), (-1.0, -hy + 0.25, 0.6)), ((1.0, -hy, -0.4), (hx, -hy + 0.25, 0.6))):
        solid(m, cols, lo, hi, white, skip=('bottom',))
    if lod < 2:
        for k in range(9):  # flat stones to walk on: a bend through the middle
            u = k / 8
            m.lathe([(0.42, 0.03), (0.4, 0.09), (0, 0.1)], flat('glassCap', '#b8a888', bands=True), n=7, smooth=False, M=T(1.3 * math.sin(u * 4.4), -hy + 0.6 + (2 * hy - 1.5) * u, 0, 40 * k))
    n = (74, 40, 22)[lod]
    for k in range(n):
        x, y = -hx + 0.7 + (2 * hx - 1.4) * ((k * 0.6180) % 1), -hy + 0.7 + (2 * hy - 1.4) * ((k * 0.7549 + 0.3) % 1)
        u = (y + hy - 0.6) / (2 * hy - 1.5)
        if abs(x - 1.3 * math.sin(u * 4.4)) < 0.75:
            continue
        h, w = rnd.uniform(0.35, 1.0) * (1.75 if k % 9 == 0 else 1), rnd.uniform(0.12, 0.3)
        M = T(x, y, 0.02, rnd.uniform(0, 180)) @ tilt(rnd.uniform(-14, 14)) @ tilt(rnd.uniform(-12, 12), 'Y')
        a, b, e = rnd.uniform(-0.8, 0.2), rnd.uniform(0.3, 1.0), rnd.uniform(0.6, 0.9)
        v = [(-w, 0, -0.1), (w * 0.9, 0, -0.1), (w * b, 0, h * e), (w * a * 0.6, 0, h), (-w * 0.9, 0, h * 0.55)]
        q = [tuple(M @ Vector((p[0], yy, p[2]))) for yy in (-0.012, 0.012) for p in v]
        c = M @ Vector((0, 0, h / 2))
        m.add(q, [(0, 1, 2, 3, 4), (5, 6, 7, 8, 9)] + ([(i, (i + 1) % 5, (i + 1) % 5 + 5, i + 5) for i in range(1, 5)] if lod == 0 else []), HW.glass(GLASSES[k % 9]), smooth=False, hint=lambda p, c=c: p - c)
    return out(m, cols, 1.8, [point('look', (0, 0, 0.6), (0, -hy + 0.9, 0.05), 180)])


def oasis_pool(spec, lod=0):
    """The second oasis's pool, there on some days only: still water in a lip of wet sand and stones, rushes, the prints of whoever went on.
    Twelve of the game's date palms (`datePalm`) belong about it, at points palm0 to palm11: hide the lot together."""
    m, rnd, cols = begin(spec, lod)
    sand, wet = flat('oasisSand', '#cbb083', bands=True), flat('oasisWet', '#9a8058', bands=True)
    n = (28, 16, 10)[lod]
    shape = lambda a: 1 + 0.13 * math.sin(2 * a + 0.6) + 0.07 * math.sin(3 * a + 2)
    v, f = [], []
    rings = ((9.2, -0.25), (7.6, 0.1), (6.3, 0.16), (5.5, 0.02), (4.6, -0.4))
    for r, z in rings:
        for i in range(n):
            a = 2 * math.pi * i / n
            v.append((r * 1.15 * shape(a) * math.cos(a), r * 0.85 * shape(a) * math.sin(a), z))
    for j in range(4):
        for i in range(n):
            k = (i + 1) % n
            f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    m.add(v, f[:2 * n], sand, smooth=True, hint=(0, 0, 1))
    m.add(v, f[2 * n:], wet, smooth=True, hint=(0, 0, 1))
    w = [(p[0] * 1.005, p[1] * 1.005, -0.06) for p in v[4 * n:]]
    w = [(5.42 * 1.15 * shape(2 * math.pi * i / n) * math.cos(2 * math.pi * i / n), 5.42 * 0.85 * shape(2 * math.pi * i / n) * math.sin(2 * math.pi * i / n), -0.06) for i in range(n)]
    m.add(w, [tuple(range(n))], water(), smooth=False, hint=(0, 0, 1))
    pts = []
    for k in range(12):
        a = 2 * math.pi * k / 12 + 0.25 * math.sin(k * 2.3)
        q = 7.4 + 0.9 * math.sin(k * 1.7)
        pts.append(point('palm%d' % k, (q * 1.15 * math.cos(a), q * 0.85 * math.sin(a), 0.05)))
    if lod < 2:
        for k in range((11, 6)[lod]):
            a = k * 2.399
            boulder(m, rnd, (5.75 * 1.15 * shape(a) * math.cos(a), 5.75 * 0.85 * shape(a) * math.sin(a), 0.04), (0.42 + 0.2 * (k % 3), 0.36, 0.3), rock('#b08a62'), n=7)
        green = [flat('rushA', '#6f8a4a'), flat('rushB', '#8a9a55')]
        for k in range((22, 8)[lod]):
            a = 0.9 + 1.4 * (k % 3) / 2 + 2.1 * (k % 2) + 0.05 * k
            r = 5.1 + 0.05 * (k % 9)
            tuft(m, (r * 1.15 * shape(a) * math.cos(a), r * 0.85 * shape(a) * math.sin(a), -0.05), green, n=7 if lod == 0 else 4, h=1.0 + 0.4 * (k % 3) / 2, w=0.03, spread=0.22, seed=k)
    if lod == 0:
        for k in range(9):  # prints that go on, out over the lip and away
            x, y = -0.2 + 0.16 * (k % 2) + 0.03 * k, 4.9 + 0.42 * k
            z = 0.02 + 0.13 * min(1, k / 3) - (0.0 if k < 5 else 0.05 * (k - 4))
            m.lathe([(0, 0.0), (0.07, 0.004)], wet, n=8, M=T(x, y, z + 0.03) @ Matrix.Diagonal((1, 1.9, 1, 1)), hint=(0, 0, 1))
    for z0, z1, q in ((-0.6, 0.1, 1.0),):  # the lip is stood on as it is
        cols.append(((-5.0, -3.6, -1.4), (5.0, 3.6, -0.9)))
    return out(m, cols, 1.6, pts + [point('drink', (0, -4.75, -0.05), (0, -5.6, 0.12), 180), point('prints', (0.1, 7.5, 0.1), (0.8, 7.5, 0), 270)], mesh=(v, f))


def sands_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 10))
    if what == 'clearPot':  # the unpoured glass: one sees the bottom of the pot, better than any pot's bottom ever looked
        clay, fe = flat('crucible', '#8a7a68', bands=True), dot('#4a403c')
        for k in range(3):
            a = 2 * math.pi * k / 3 + 0.5
            m.strut((0.42 * math.cos(a), 0.42 * math.sin(a), 0.5), (0.55 * math.cos(a), 0.55 * math.sin(a), 0), 0.05, 0.05, fe)
        m.lathe([(0.46, 0.46), (0.5, 0.49), (0.46, 0.52), (0.42, 0.49)], fe, n=16, loop=True)
        m.lathe([(0, 0.36), (0.3, 0.38), (0.45, 0.6), (0.5, 0.95), (0.46, 1.0), (0.41, 0.95)], clay, n=18)
        m.lathe([(0.41, 0.95), (0.36, 0.62), (0.24, 0.46), (0, 0.45)], flat('crucibleIn', '#b59a80', bands=True), n=18, hint=lambda c: Vector((-c.x, -c.y, 0.2)))
        for k in range(5):  # what lies at the bottom, looking its best
            a = k * 1.3
            m.strut((0.05 * math.cos(a), 0.05 * math.sin(a), 0.462), (0.2 * math.cos(a + 0.4), 0.2 * math.sin(a + 0.4), 0.468), 0.01, 0.006, dot('#d8b04a'))
        rod(m, T(), (0.3, -0.1, 0.55), (0.75, -0.35, 1.7), 0.014, fe, n=6)
    elif what == 'cupPost':  # go on, then. But turn round at the flag
        rod(m, T(), (0, 0, -0.5), (0.02, 0, 1.6), 0.055, d['Z'], n=8)
        m.box((-0.36, -0.08, 1.12), (0.36, -0.05, 1.42), t['X'])
        for k in range(2):
            for j in range(7):
                m.box((-0.3 + 0.086 * j, -0.087, 1.32 - 0.1 * k), (-0.25 + 0.086 * j, -0.08, 1.35 - 0.1 * k), dot('#e6dcc2'))
        rope(m, [(0.05, 0, 1.55), (0.13, -0.02, 1.35), (0.14, -0.03, 1.02)], 0.006, n=4)
        m.lathe([(0, 0), (0.035, 0), (0.042, 0.085), (0.036, 0.085), (0.03, 0.01), (0, 0.01)], flat('tinCup', '#a5a49c'), n=10, M=T(0.15, -0.03, 0.93))
        m.box((0.188, -0.036, 0.95), (0.21, -0.024, 1.0), flat('tinCup', '#a5a49c'))
        for k in range(8):  # initials, and somebody's frog
            m.strut((-0.03 + 0.02 * (k % 4), -0.056, 0.55 + 0.1 * (k // 4)), (-0.02 + 0.02 * (k % 4), -0.056, 0.61 + 0.1 * (k // 4)), 0.006, 0.006, dot('#2b2622'))
    elif what == 'saddleThrone':  # a throne made out of a saddle, on a flat stone; beside it the court's hats
        r1 = rock('#b08a62')
        m.lathe([(0.95, -0.2), (0.9, 0.32), (0.75, 0.4), (0, 0.4)], r1, n=9, smooth=False, M=Matrix.Diagonal((1, 0.8, 1, 1)))
        red, lea = cloth('#8a3a30'), flat('saddleLeather', '#6a4430', bands=True)
        two(m, [(-0.62, -0.4, 0.33), (0.62, -0.4, 0.33), (0.55, 0.1, 0.415), (-0.55, 0.1, 0.415), (0.55, 0.42, 0.415), (-0.55, 0.42, 0.415)], [(0, 1, 2, 3), (3, 2, 4, 5)], red)
        P.ball(m, (0, 0.05, 0.52), 0.32, lea, n=13, rings=7, squash=(1.0, 1.3, 0.5))
        for w, h, y, lean in ((0.36, 0.62, 0.38, 0.2), (0.22, 0.34, -0.36, -0.1)):  # the high back, and the low front
            q = [(w * math.cos(math.pi * i / 10), 0.44 + h * max(0.0, math.sin(math.pi * i / 10)) ** 0.8) for i in range(11)]
            v = [(x, y + e + lean * (z - 0.44) / h, z) for e in (-0.035, 0.035) for x, z in q]
            m.add(v, [tuple(range(11)), tuple(range(11, 22))], lea, smooth=False, hint=lambda c, y=y, l=lean, h=h: Vector((0, c.y - y - l * (c.z - 0.44) / h, 0)))
            m.tube([((x, y + lean * (z - 0.44) / h, z), 0.045) for x, z in q], flat('saddleEdge', '#8a5a3a', bands=True), n=6, side_ref=(0, 1, 0))
            for i in range(1, 10):
                x, z = q[i]
                P.ball(m, (x * 0.84, y + lean * (z - 0.44) / h - 0.036, 0.44 + (z - 0.44) * 0.84), 0.016, flat('oldBrass', '#a88a4a'), n=5, rings=3)
        for s in (-1, 1):
            m.box((s * 0.34 - 0.02, -0.14, 0.24), (s * 0.34 + 0.02, 0.2, 0.52), lea)
            two(m, [(s * 0.37, -0.02, 0.5), (s * 0.37, 0.06, 0.5), (s * 0.44, 0.06, 0.1), (s * 0.44, -0.02, 0.1)], [(0, 1, 2, 3)], lea)
    elif what == 'courtHats':  # a general's, two bonnets, a lampshade, and something that was a tea cosy, each on its stone
        r1 = rock('#b08a62')
        for k in range(5):
            x = -1.6 + 0.8 * k
            m.lathe([(0.26, -0.1), (0.24, 0.12), (0, 0.14)], r1, n=7, smooth=False, M=T(x, 0.08 * (k % 2), 0, 30 * k))
            M = T(x, 0.08 * (k % 2), 0.14)
            if k == 0:
                m.lathe([(0.15, 0), (0.155, 0.05), (0.11, 0.17), (0.03, 0.22), (0.02, 0.3), (0, 0.31)], flat('oldPlate', '#7d7a78', bands=True), n=11, M=M)
                P.ball(m, tuple(M @ Vector((0, 0, 0.33))), 0.045, cloth('#8a3a30'), n=6, rings=4, squash=(1, 1, 1.5))
            elif k in (1, 3):
                m.lathe([(0.19, 0.0), (0.13, 0.03), (0.12, 0.12), (0.06, 0.17), (0, 0.175)], cloth(('#c9bfa6', '#7a8a9a')[k == 3]), n=11, M=M)
                m.lathe([(0.123, 0.03), (0.126, 0.05), (0.122, 0.07)], cloth('#8a3a30'), n=11, M=M)
            elif k == 2:
                m.lathe([(0.17, 0), (0.09, 0.2), (0.08, 0.2), (0.16, 0.0)], flat('shadePaper', '#d8c49a'), n=12, M=M, smooth=False)
            else:
                P.ball(m, tuple(M @ Vector((0, 0, 0.07))), 0.13, cloth('#a08a62'), n=10, rings=6, squash=(1, 1, 0.95))
                P.ball(m, tuple(M @ Vector((0, 0, 0.21))), 0.03, cloth('#8a3a30'), n=6, rings=4)
    elif what == 'lockedCart':  # slats, a padlock, and between the slats a very great deal of paper, squared off like bricks
        board = P.planked('#7a5f44', 0.16)
        for s in (-1, 1):
            P.wheel(m, Matrix.Translation((s * 0.85, 0.15, 0.52)) @ tilt(90, 'Y'), 0.52, t['X'], spokes=8, t=0.07, rim=0.07, hub=0.09, tyre=iron())
            m.box((s * 0.62 - 0.045, -2.1, 0.56), (s * 0.62 + 0.045, 1.2, 0.64), d['Y'])
            m.strut((s * 0.58, -1.7, 0), (s * 0.58, -1.7, 0.57), 0.05, 0.05, d['Z'])
        rod(m, T(), (-0.84, 0.15, 0.52), (0.84, 0.15, 0.52), 0.04, iron(), n=6)
        m.box((-0.62, -2.1, 0.56), (0.62, -2.02, 0.64), d['X'])
        m.box((-0.72, -0.95, 0.64), (0.72, 1.2, 0.71), board)
        paper = [flat('mapA', '#e6dcc2'), flat('mapB', '#dccfa8')]
        for x in range(4):
            for y in range(5):
                h = 1.0 + 0.05 * ((x * 3 + y) % 3)
                m.box((-0.6 + 0.302 * x, -0.82 + 0.385 * y, 0.71), (-0.31 + 0.302 * x, -0.45 + 0.385 * y, 0.71 + h), paper[(x + y) % 2], skip=('bottom',))
        for sx in (-1, 1):
            for y in (-0.9, 1.15):
                m.box((sx * 0.67 - 0.05, y - 0.05, 0.71), (sx * 0.67 + 0.05, y + 0.05, 1.95), d['Z'], skip=('bottom',))
        for k in range(6):
            z = 0.78 + 0.2 * k
            for s in (-1, 1):
                m.box((s * 0.68 - 0.015, -0.85, z), (s * 0.68 + 0.015, 1.1, z + 0.11), t['Y'])
            for y in (-0.92, 1.17):
                m.box((-0.62, y - 0.015, z), (0.62, y + 0.015, z + 0.11), t['X'])
        m.box((-0.82, -1.05, 1.95), (0.82, 1.3, 2.01), board)
        m.box((-0.09, 1.19, 1.28), (0.09, 1.25, 1.44), flat('oldBrass', '#a88a4a'))
        m.lathe([(0.045, -0.012), (0.057, 0), (0.045, 0.012), (0.035, 0)], iron(), n=10, loop=True, M=Matrix.Translation((0, 1.22, 1.46)) @ tilt(90))
    elif what == 'dunePost':
        for s in (-1, 1):
            m.strut((s * 0.55, 0, -0.5), (s * 0.12, 0, 2.6), 0.12, 0.12, d['Z'])
        m.box((-0.42, -0.07, 2.25), (0.42, 0.07, 2.37), d['X'])
        m.box((-0.3, -0.08, 2.58), (0.3, 0.08, 2.68), d['X'])
        L._bell(m, (0, 0, 2.02), 0.17)
        m.strut((0, 0, 2.02), (0, 0, 2.27), 0.03, 0.03, iron())
        m.box((-0.46, -0.05, 0.75), (0.46, -0.01, 1.55), t['X'])
        for k in range(9):  # nine names, burnt in
            x0 = -0.38 + 0.03 * math.sin(k * 2)
            for j in range(3 + (k * 5) % 4):
                m.box((x0 + 0.1 * j, -0.056, 1.46 - 0.077 * k), (x0 + 0.07 + 0.1 * j, -0.05, 1.485 - 0.077 * k), dot('#2b2622'))
        rope(m, [(0, -0.02, 1.66), (0.02, -0.05, 1.5), (0.02, -0.08, 0.95)], 0.012, n=5)
    elif what == 'mapFloor':  # all of the sands in grey and yellow stone, rubbed hollow; three metres and a half
        stones = [flat('floorA', '#b09a6a'), flat('floorB', '#8f8a7c'), flat('floorC', '#c9b07a'), flat('floorD', '#77766f')]
        m.lathe([(1.85, -0.1), (1.85, 0.035), (1.72, 0.035), (1.72, 0.02)], stones[3], n=28, smooth=False)
        N = 13
        for i in range(N):
            for j in range(N):
                x0, x1, y0, y1 = [-1.7 + 3.4 * q / N for q in (i, i + 1, j, j + 1)]
                if max(math.hypot(x, y) for x in (x0, x1) for y in (y0, y1)) > 1.72:
                    continue
                k = int(2 * math.sin(i * 0.8 + 0.5 * j) + 2 * math.sin(j * 0.9 - i * 0.3) + 4) % 4
                deep = 0.022 - 0.02 * math.exp(-((i - 6) ** 2 + (j - 6) ** 2) / 14)
                m.box((x0 + 0.006, y0 + 0.006, -0.05), (x1 - 0.006, y1 - 0.006, deep), stones[k], skip=('bottom',))
        m.lathe([(0, 0), (1.74, 0.0)], stones[3], n=28, hint=(0, 0, 1), M=T(0, 0, -0.012))
        for k in range(11):  # where the dunes are now, in pencil
            a = k * 2.4
            q = 1.35 * math.sqrt((k + 0.5) / 11)
            m.tube([((q * math.cos(a) - 0.13 + 0.065 * i, q * math.sin(a) + 0.05 * math.sin(i * 0.8), 0.028), 0.005) for i in range(5)], dot('#3a3a3c'), n=3)
        rod(m, T(), (0.9, -0.95, 0.034), (1.06, -0.85, 0.034), 0.008, dot('#a8322a'), n=5)
    elif what == 'towerStump':  # a tower's head, waist high out of the sand, plugged with stones; `open`: unplugged, a rope going down
        b = P.stone(0.34, 0.12, hexcol='#c2a274')
        m.lathe([(1.55, -1.0), (1.5, 0.8), (1.42, 1.0), (1.12, 0.96), (1.08, 0.5)], b, n=16, smooth=False)
        for k in range(8):
            a = 2 * math.pi * k / 8
            if k % 3 != 1:
                m.box((-0.24, -0.16, 0.94), (0.24, 0.16, 1.18 + 0.05 * (k % 2)), b, M=T(1.28 * math.cos(a), 1.28 * math.sin(a), 0, math.degrees(a) + 90), skip=('bottom',))
        if spec.get('open'):
            m.lathe([(1.1, 0.96), (1.05, -2.6)], b, n=16, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0)))
            m.lathe([(0, -2.6), (1.06, -2.6)], dot('#171312'), n=12, hint=(0, 0, 1))
            rod(m, T(), (-1.6, 0.1, 1.27), (1.6, 0.0, 1.27), 0.07, d['X'], n=7)
            rope(m, [(0.1, 0.05, 1.33), (0.1, -0.03, 0.6), (0.12, 0, -2.5)], 0.025, n=5)
            for k in range(6):
                P.ball(m, (0.1 + 0.005 * k, 0, 0.7 - 0.5 * k), 0.045, dot(ROPE), n=6, rings=4)
            for k in range(9):
                a = 0.4 + 0.35 * k
                boulder(m, rnd, (2.0 * math.cos(a), 1.95 * math.sin(a), 0.05), (0.26, 0.22, 0.2), rock('#b08a62'), n=7, foot=False)
        else:
            m.lathe([(0, 0.62), (1.1, 0.6)], flat('kilnSand', '#c9ab7a', bands=True), n=13, hint=(0, 0, 1))
            for k in range(17):
                a, q = k * 2.399, 0.92 * math.sqrt((k + 0.5) / 17)
                boulder(m, rnd, (q * math.cos(a), q * math.sin(a), 0.82 - 0.12 * q), (0.28, 0.24, 0.2), rock('#b08a62'), n=7, foot=False)
        for k in range(7):  # a caravan's name, and a joke
            m.box((-0.42 + 0.12 * k, -1.52, 0.5), (-0.34 + 0.12 * k, -1.4, 0.56 + 0.04 * (k % 3)), dot('#5a4636'))
        m.lathe([(2.4, -0.1), (1.8, 0.14), (1.45, 0.24)], flat('kilnSand', '#c9ab7a', bands=True), n=15)
    elif what == 'chessTable':
        for s in (-1, 1):
            m.box((s * 0.3 - 0.05, -0.28, 0), (s * 0.3 + 0.05, 0.28, 0.44), t['Z'], skip=('bottom',))
        m.box((-0.44, -0.44, 0.44), (0.44, 0.44, 0.5), t['X'])
        for i in range(8):
            for j in range(8):
                if (i + j) % 2:
                    m.box((-0.36 + 0.09 * i, -0.36 + 0.09 * j, 0.5), (-0.27 + 0.09 * i, -0.27 + 0.09 * j, 0.503), dot('#4a3424'), skip=('bottom',))
        for k, (i, j, side) in enumerate(((0, 0, 0), (2, 0, 0), (3, 0, 0), (4, 1, 0), (6, 0, 0), (1, 2, 0), (5, 2, 0), (7, 1, 0), (0, 7, 1), (3, 7, 1), (4, 7, 1), (6, 6, 1), (2, 6, 1), (7, 7, 1), (5, 5, 1))):
            c = flat(('chessPale', 'chessDark')[side], ('#d8cbaa', '#2f2a28')[side])
            M = T(-0.315 + 0.09 * i, -0.315 + 0.09 * j, 0.503)
            h = 0.06 + 0.025 * (k % 3)
            m.lathe([(0, 0), (0.028, 0), (0.026, 0.012), (0.013, 0.02), (0.012, h * 0.7), (0.02, h * 0.8), (0.012, h), (0, h)], c, n=8, M=M)
        M = T(-0.315 + 0.09 * 1, -0.315 + 0.09 * 5 - 0.02, 0.503)  # the horse that has been polished by all the hands that took it
        c = flat('chessHorse', '#4a4038')
        m.lathe([(0, 0), (0.03, 0), (0.027, 0.014), (0.016, 0.022), (0.02, 0.05), (0, 0.055)], c, n=9, M=M)
        m.tube([(tuple(M @ Vector(p)), r) for p, r in (((0, 0.008, 0.045), 0.019), ((0, 0.006, 0.08), 0.015), ((0, -0.012, 0.1), 0.013), ((0, -0.035, 0.086), 0.008))], c, n=7, cap_end=True, side_ref=(1, 0, 0))
        for s in (-1, 1):
            stool(m, T(0, s * 0.8, 0), t)


# -- the Thousand Isles -----------------------------------------------------------------------------------------------------------------

def isles_thing(m, spec):
    what, d, t, rnd = spec['thing'], wood(OLD), wood(MID), random.Random(spec.get('seed', 11))
    brass, green = flat('oldBrass', '#a88a4a'), flat('greenBrass', '#6f8a6a', bands=True)
    if what == 'shoes':  # odd shoes, sorted by size and not by pairs; at the end a soldier's boots, polished, straw in the toes
        zs = shelf(m, [], T(), 2.2, 1.3, 0.36, 3, t)
        tones = ('#6a4a38', '#8a3a30', '#4f5f6e', '#a08a62', '#3a3430', '#7a6a4a')
        for r in range(3):
            n = (9, 11, 13)[r]
            for k in range(n if r else 7):
                u = (k + 0.5) / n
                x, s = -1.0 + 2.0 * u, 0.62 + 0.75 * (1 - (r + (1 - u)) / 3)
                M = T(x, 0.0, zs[r], 6 * math.sin(k * 3 + r)) @ Matrix.Diagonal((s, s, s, 1))
                c = cloth(tones[(k * 5 + r) % 6])
                m.box((-0.045, -0.15, 0), (0.045, 0.12, 0.016), dot('#3a2c22'), M=M)
                P.ball(m, tuple(M @ Vector((0, -0.07, 0.04))), 0.055 * s, c, n=7, rings=4, squash=(0.9, 1.5, 0.75))
                m.lathe([(0.03, 0.015), (0.05, 0.02), (0.046, 0.085), (0.036, 0.085)], c, n=8, M=M @ Matrix.Translation((0, 0.06, 0)) @ Matrix.Diagonal((1, 1.3, 1, 1)))
        for s in (0, 1):
            M = T(0.66 + 0.22 * s, 0.02, zs[0])
            lea = flat('bootLeather', '#2f2624')
            m.box((-0.06, -0.2, 0), (0.06, 0.13, 0.025), dot('#1f1a18'), M=M)
            P.ball(m, tuple(M @ Vector((0, -0.09, 0.065))), 0.075, lea, n=8, rings=5, squash=(0.9, 1.6, 0.85))
            m.lathe([(0.055, 0.02), (0.07, 0.05), (0.06, 0.2), (0.075, 0.37), (0.062, 0.37), (0.05, 0.2)], lea, n=10, M=M @ Matrix.Translation((0, 0.06, 0)) @ Matrix.Diagonal((1, 1.15, 1, 1)))
            for k in range(6):
                a = k * 1.05
                m.strut(tuple(M @ Vector((0.03 * math.cos(a), 0.06 + 0.03 * math.sin(a), 0.33))), tuple(M @ Vector((0.05 * math.cos(a), 0.06 + 0.05 * math.sin(a), 0.44))), 0.008, 0.005, dot(STRAW))
    elif what == 'boatShrine':  # forty little boats, no longer than a finger, and a saucer of sea water
        blue = P.timber('#4f6a78')
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * 0.5 - 0.04, sy * 0.22 - 0.04, 0), (sx * 0.5 + 0.04, sy * 0.22 + 0.04, 1.85 + (0.08 if sy > 0 else 0)), blue['Z'], skip=('bottom',))
            m.box((min(sx * 0.5, sx * 0.53), -0.2, 0.85), (max(sx * 0.5, sx * 0.53), 0.24, 1.85), P.planked('#5f7a86', 0.14))
        m.box((-0.52, 0.22, 0.85), (0.52, 0.25, 1.87), P.planked('#5f7a86', 0.14))
        for k in range(4):
            m.box((-0.5, -0.24 + 0.0 * k, 0.82 + 0.235 * k), (0.5, 0.22, 0.845 + 0.235 * k), blue['X'])
        P.roof(m, (0.75, 0.5), (0.75, 0), 1.86, 2.18, tiles('#46606a'), sides='FB', at=(0, 0), turn=0, lift=0.06, cover='courses', courses=2, horns=False)
        hulls = [wood(PALE)['X'], wood(MID)['X'], flat('toyRed', '#8a3a30'), flat('toyBlue', '#4f7a8a')]
        for k in range(40):
            r, j = k // 14, k % 14
            x, y, z = -0.44 + 0.068 * j, -0.02 - 0.09 * (j % 2), 0.845 + 0.235 * r
            c = hulls[(k * 7) % 4]
            m.add([(x - 0.012, y - 0.035, z + 0.004), (x + 0.012, y - 0.035, z + 0.004), (x + 0.012, y + 0.03, z + 0.004), (x - 0.012, y + 0.03, z + 0.004), (x - 0.02, y - 0.03, z + 0.024), (x + 0.02, y - 0.03, z + 0.024), (x + 0.018, y + 0.034, z + 0.024), (x - 0.018, y + 0.034, z + 0.024), (x, y - 0.055, z + 0.032)],
                  [(3, 2, 1, 0), (0, 4, 7, 3), (1, 2, 6, 5), (2, 3, 7, 6), (0, 1, 5, 8, 4), (4, 8, 5, 6, 7)], c, smooth=False, hint=lambda p, o=Vector((x, y, z + 0.014)): p - o)
            if k % 3:
                m.strut((x, y, z + 0.02), (x, y, z + 0.085), 0.004, 0.004, dot(DARK))
                two(m, [(x, y, z + 0.08), (x, y + 0.03, z + 0.035), (x, y - 0.012, z + 0.035)], [(0, 1, 2)], flat('mapA', '#e6dcc2'))
        m.lathe([(0, 0.0), (0.05, 0.0), (0.085, 0.022), (0.08, 0.024), (0, 0.008)], flat('seaBowl', '#a5b5ac'), n=12, M=T(0, -0.31, 0.845))
        m.box((-0.2, -0.42, 0.8), (0.2, -0.24, 0.845), blue['X'])
        m.lathe([(0, 0.016), (0.07, 0.017)], water(), n=12, M=T(0, -0.31, 0.845), hint=(0, 0, 1))
    elif what == 'mooringRing':
        m.taper((0, 0), -0.8, 0.5, (0.9, 0.8), (0.72, 0.62), rock('#8a8f88'), skip=('bottom',))
        m.lathe([(0.1, -0.022), (0.125, 0), (0.1, 0.022), (0.08, 0)], iron(), n=14, loop=True, M=Matrix.Translation((0, -0.37, 0.24)) @ tilt(78))
        m.box((-0.03, -0.4, 0.3), (0.03, -0.32, 0.37), iron())
        m.box((-0.2, -0.392, -0.06), (0.2, -0.36, 0.06), flat('freshCut', '#b8bcb2'), M=tilt(-3))
        m.lathe([(0.0, 0.5), (0.05, 0.505)], flat('freshCut', '#b8bcb2'), n=7, hint=(0, 0, 1), M=T(0.2, 0.1, 0.002))
    elif what == 'oarWall':  # nine of the ninety, on their pegs; a name on every blade: ten lengths fill the room
        for z in (0.75, 1.75):
            m.box((-1.5, 0.0, z), (1.5, 0.05, z + 0.1), d['X'])
        for k in range(9):
            x, c = -1.33 + 0.333 * k, wood((PALE, MID, '#94785a', OLD)[(k * 3) % 4])
            for z in (0.8, 1.8):
                for s in (-1, 1):
                    rod(m, T(), (x + s * 0.045, 0.02, z), (x + s * 0.045, -0.11, z + 0.03), 0.011, d['Y'], n=5)
            h = 2.35 + 0.1 * math.sin(k * 2.3)
            rod(m, T(), (x, -0.05, 0.62), (x, -0.05, h), 0.024, c['Z'], n=7)
            m.box((x - 0.07, -0.064, 0.05), (x + 0.07, -0.036, 0.66), c['Z'])
            m.taper((x, -0.05), 0.66, 0.82, (0.14, 0.028), (0.045, 0.04), c['Z'], skip=('bottom', 'top'))
            m.taper((x, -0.05), h - 0.02, h + 0.1, (0.04, 0.04), (0.05, 0.05), c['Z'])
            for j in range(3 + (k * 2) % 3):
                m.box((x - 0.028, -0.068, 0.55 - 0.1 * j), (x + 0.028, -0.062, 0.6 - 0.1 * j), dot('#2b2622'))
    elif what == 'tideDoorFrame':  # a round way in, low down, where the tide only just lets go of it. The door rolls aside in the slot at +x
        s_ = flat('tombStone', '#6f7a74', bands=True)
        N = 20
        v, f = [], []
        for i in range(N):  # the face of the rock round a hole of one metre's radius
            a = 2 * math.pi * i / N
            c, s = math.cos(a), math.sin(a)
            k = min(2.6 / max(1e-6, abs(c)), 1.95 / max(1e-6, abs(s)))
            v += [(1.02 * c, -0.35, 1.0 + 1.02 * s), (k * c, -0.35 + 0.05 * math.sin(i * 3), 1.0 + k * s), (1.02 * c, 0.6, 1.0 + 1.02 * s), (k * c, 0.6, 1.0 + k * s)]
        for i in range(N):
            j = (i + 1) % N
            f += [(4 * i, 4 * j, 4 * j + 1, 4 * i + 1), (4 * i + 3, 4 * j + 3, 4 * j + 1, 4 * i + 1)]
        m.add(v, f[::2], s_, smooth=False, hint=(0, -1, 0))
        m.add(v, f[1::2], s_, smooth=False, hint=lambda c: Vector((c.x, 0, c.z - 1)))
        m.add(v, [(4 * i, 4 * ((i + 1) % N), 4 * ((i + 1) % N) + 2, 4 * i + 2) for i in range(N)], s_, smooth=False, hint=lambda c: Vector((-c.x, 0, 1 - c.z)))
        for i in range(12):  # the ring of dressed stones round it
            a0, a1 = 2 * math.pi * i / 12 + 0.02, 2 * math.pi * (i + 1) / 12 - 0.02
            q = [(r * math.cos(a), y, 1 + r * math.sin(a)) for y in (-0.5, -0.3) for r, a in ((1.03, a0), (1.36, a0), (1.36, a1), (1.03, a1))]
            o = Vector((1.2 * math.cos((a0 + a1) / 2), -0.4, 1 + 1.2 * math.sin((a0 + a1) / 2)))
            m.add(q, [(0, 1, 2, 3), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], flat('tombDressed', '#8a958c', bands=True), smooth=False, hint=lambda c, o=o: Vector(((c.x - o.x) * 1.2, (c.y - o.y) * 2, (c.z - o.z) * 1.2)))
        for k in range(16):
            a = 3.4 + 0.18 * k
            two(m, [(1.4 * math.cos(a), -0.37, 1 + 1.4 * math.sin(a)), (1.4 * math.cos(a) + 0.12, -0.37, 1 + 1.4 * math.sin(a)), (1.4 * math.cos(a) + 0.05, -0.42, 1 + 1.4 * math.sin(a) - 0.4)], [(0, 1, 2)], flat('seaWeed%d' % (k % 3), ('#3f5a3a', '#5a6f3f', '#6a5a3a')[k % 3]))
    elif what == 'tideDoor':  # the door itself: a stone wheel, its middle at the origin. It rolls along x. The hole is shaped like a key
        s_ = flat('tombDressed', '#8a958c', bands=True)
        N, v = 24, []
        for y in (-0.16, 0.16):
            v += [(1.0 * math.cos(2 * math.pi * i / N), y, 1.0 * math.sin(2 * math.pi * i / N)) for i in range(N)]
        m.add(v, [tuple(range(N, 2 * N))], s_, smooth=False, hint=(0, 1, 0))
        m.add(v, [(i, (i + 1) % N, (i + 1) % N + N, i + N) for i in range(N)], s_, smooth=False, hint=lambda c: Vector((c.x, 0, c.z)))
        m.lathe([(0.17, -0.16), (1.0, -0.16)], s_, n=N, M=tilt(90) @ Matrix.Diagonal((1, 1, -1, 1)), hint=(0, -1, 0))
        dark = dot('#171312')
        m.lathe([(0.17, -0.16), (0.16, 0.1)], dark, n=14, M=tilt(-90), hint=lambda c: Vector((-c.x, 0, -c.z)))
        m.lathe([(0, 0), (0.17, 0)], dark, n=14, M=Matrix.Translation((0, 0.09, 0)) @ tilt(90), hint=(0, -1, 0))
        m.box((-0.055, -0.165, -0.42), (0.055, -0.158, -0.13), dark)
        for r in (0.55, 0.85):
            m.lathe([(r - 0.03, 0), (r, 0.025), (r + 0.03, 0)], flat('tombStone', '#6f7a74', bands=True), n=N, M=Matrix.Translation((0, -0.16, 0)) @ tilt(90))
        for k in range(8):
            a = k * math.pi / 4 + 0.39
            m.strut((0.6 * math.cos(a), -0.165, 0.6 * math.sin(a)), (0.8 * math.cos(a + 0.12), -0.165, 0.8 * math.sin(a + 0.12)), 0.035, 0.014, flat('tombStone', '#6f7a74', bands=True))
    elif what == 'lockStand':  # one of three stands; its wheel is lockWheel, at 1.05, axle along y
        m.taper((0, 0.1), -0.05, 0.82, (0.7, 0.55), (0.44, 0.36), flat('tombDressed', '#8a958c', bands=True), skip=('bottom',))
        m.box((-0.14, 0.0, 0.82), (0.14, 0.22, 1.18), green)
        rod(m, T(), (0, -0.16, 1.05), (0, 0.2, 1.05), 0.045, green, n=9)
        m.box((-0.18, -0.13, 0.5), (0.18, -0.09, 0.64), green, M=tilt(-9))
        m.lathe([(0.34, 0.012), (0.2, -0.02), (0, -0.035)], flat('tombStone', '#6f7a74', bands=True), n=14, M=T(0, -0.72, 0.02), hint=(0, 0, 1))
        m.lathe([(0.42, 0.0), (0.38, 0.034), (0.34, 0.034)], flat('tombDressed', '#8a958c', bands=True), n=14, M=T(0, -0.72, 0))
    elif what == 'lockWheel':
        P.wheel(m, tilt(90), 0.42, green, spokes=5, t=0.05, rim=0.055, hub=0.075)
        for k in range(5):
            a = 2 * math.pi * k / 5
            rod(m, T(), (0.4 * math.cos(a), 0, 0.4 * math.sin(a)), (0.56 * math.cos(a), 0, 0.56 * math.sin(a)), 0.022, green, n=7)
    elif what == 'coffinBoat':  # the navigator lies under the thwarts, in a good coat, dressed for the weather
        N, v = 14, []
        side = P.planked('#5f5648', 0.16)
        sec = lambda u: (0.72 * math.sin(math.pi * min(1, max(0.0, u * 0.94 + 0.03))) ** 0.55, 0.0 + 0.32 * abs(2 * u - 1) ** 2.6)
        for inside in (0, 1):
            v = []
            for i in range(N + 1):
                u = i / N
                w, z = sec(u)
                w, y = max(0.03, w - 0.045 * inside), -2.6 + 5.2 * u
                v += [(-w, y, 0.78 + z), (-w * 0.86, y, 0.36 + z * 0.9), (-w * 0.4, y, 0.12 + z * 0.8 + 0.03 * inside), (w * 0.4, y, 0.12 + z * 0.8 + 0.03 * inside), (w * 0.86, y, 0.36 + z * 0.9), (w, y, 0.78 + z)]
            f = [(6 * i + j, 6 * i + j + 1, 6 * i + 7 + j, 6 * i + 6 + j) for i in range(N) for j in range(5)]
            sgn = -1 if inside else 1
            m.add(v, f, side, smooth=True, hint=lambda c, s=sgn: Vector((c.x * 2, 0, c.z - 0.95)) * s)
        for s in (0, 5):
            m.tube([((v[6 * i + s][0] * 1.03, v[6 * i + s][1], v[6 * i + s][2] + 0.01), 0.035) for i in range(N + 1)], d['Y'], n=5, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        for u in (0.24, 0.52, 0.8):
            w, z = sec(u)
            m.box((-w + 0.04, -2.6 + 5.2 * u - 0.12, 0.66 + z), (w - 0.04, -2.6 + 5.2 * u + 0.12, 0.7 + z), t['X'])
        for y in (-1.5, 1.5):  # on two stones, as a boat is in winter
            m.box((-0.6, y - 0.22, -0.3), (0.6, y + 0.22, 0.17), flat('tombDressed', '#8a958c', bands=True), skip=('bottom',))
        coat = cloth('#3f4a5f')  # he lies on his back, head to +y, and his face is under his hat
        m.lathe([(0, 0), (0.17, 0.02), (0.2, 0.35), (0.23, 0.8), (0.2, 1.15), (0.09, 1.28), (0, 1.29)], coat, n=11, M=Matrix.Translation((0, 0.0, 0.36)) @ tilt(-90) @ Matrix.Diagonal((1, 0.62, 1, 1)))
        for s in (-1, 1):
            m.tube([((s * 0.09, 0.05, 0.36), 0.085), ((s * 0.1, -0.75, 0.34), 0.07)], cloth('#4a4438'), n=7, cap_end=True, side_ref=(1, 0, 0))
            P.ball(m, (s * 0.1, -0.84, 0.4), 0.085, flat('bootLeather', '#2f2624'), n=7, rings=5, squash=(0.8, 0.9, 1.4))
            m.tube([((s * 0.24, 1.05, 0.4), 0.065), ((s * 0.27, 0.6, 0.44), 0.06), ((s * 0.05, 0.42, 0.53), 0.055)], coat, n=7, cap_end=True)
        m.lathe([(0.27, 0.0), (0.13, 0.03), (0.12, 0.12), (0, 0.13)], dot('#4a3a2c'), n=12, M=T(0, 1.42, 0.47) @ tilt(12))
        rod(m, T(), (0.38, -1.7, 0.78), (0.42, 1.9, 0.82), 0.022, wood(PALE)['Y'], n=6)
    elif what == 'lens':  # the great lens on its turntable, lit or not; its lamp's heart at 1.9
        lit = spec.get('lit')
        m.lathe([(0.75, 0), (0.75, 0.12), (0.55, 0.16), (0.5, 0.8), (0.72, 0.9), (0.72, 1.0), (0, 1.0)], green, n=18, smooth=False)
        g, g2 = HW.glass('#a9c9ba'), HW.glass('#8fb8b4')
        if lit:
            g = g2 = G.lit('#f2dc9a')
        m.lathe([(0.52, 1.0), (0.66, 1.5), (0.7, 1.9), (0.66, 2.3), (0.52, 2.78), (0, 2.8)], g, n=16, smooth=False)
        for k in range(9):  # the rings of the lens
            z = 1.12 + 0.195 * k
            r = 0.7 - 0.19 * ((z - 1.9) / 0.85) ** 2 + 0.015
            m.lathe([(r - 0.02, z - 0.07), (r + 0.055, z - 0.015), (r + 0.055, z + 0.015), (r - 0.02, z + 0.07)], g2, n=16, smooth=False)
        for k in range(8):
            a = 2 * math.pi * k / 8
            m.tube([((q * math.cos(a), q * math.sin(a), z), 0.022) for q, z in ((0.6, 1.0), (0.77, 1.5), (0.81, 1.9), (0.77, 2.3), (0.6, 2.82))], brass, n=5)
        m.lathe([(0.64, 2.78), (0.62, 2.86), (0.25, 3.05), (0.16, 3.2), (0, 3.22)], brass, n=16)
        m.lathe([(0.95, 0.94), (0.985, 0.96), (0.95, 0.98), (0.92, 0.96)], brass, n=20, loop=True)  # the rail, a clean cloth over it
        for k in range(5):
            a = 2 * math.pi * k / 5
            rod(m, T(), (0.95 * math.cos(a), 0.95 * math.sin(a), 0), (0.95 * math.cos(a), 0.95 * math.sin(a), 0.95), 0.02, brass, n=6)
        two(m, [(-0.13, -0.95, 0.99), (0.13, -0.95, 0.99), (0.13, -1.0, 0.7), (-0.13, -1.0, 0.7)], [(0, 1, 2, 3)], cloth('#dcd6c6'))
        two(m, [(-0.13, -0.95, 0.99), (0.13, -0.95, 0.99), (0.13, -0.9, 0.76), (-0.13, -0.9, 0.76)], [(0, 1, 2, 3)], cloth('#dcd6c6'))
    elif what == 'swordNest':  # a sword on a nail, a nest in the guard, a slip: back in a minute
        m.box((-0.3, 0, 0.18), (0.3, 0.03, 0.36), t['X'])
        for k in range(6):
            m.box((-0.24 + 0.083 * k, -0.006, 0.24), (-0.18 + 0.083 * k, 0.0, 0.31), dot('#2b2622'))
        rod(m, T(), (0, 0.03, 0.1), (0, -0.07, 0.12), 0.008, iron(), n=5)
        m.lathe([(0.018, -0.004), (0.024, 0), (0.018, 0.004)], dot('#8a3a30'), n=8, M=Matrix.Translation((0, -0.05, 0.085)) @ tilt(90))
        rod(m, T(), (0, -0.05, 0.06), (0, -0.05, -0.12), 0.015, cloth('#3a3430'), n=7)
        P.ball(m, (0, -0.05, 0.065), 0.022, brass, n=7, rings=4)
        m.box((-0.085, -0.066, -0.145), (0.085, -0.034, -0.12), brass)
        m.box((-0.022, -0.056, -0.8), (0.022, -0.044, -0.145), flat('oldPlate', '#7d7a78', bands=True), skip=('top',))
        m.add([(-0.022, -0.056, -0.8), (0.022, -0.056, -0.8), (0.022, -0.044, -0.8), (-0.022, -0.044, -0.8), (0, -0.05, -0.88)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], flat('oldPlate', '#7d7a78', bands=True), smooth=False, hint=lambda c: Vector((c.x, c.y + 0.05, -0.02)))
        m.lathe([(0.0, -0.05), (0.05, -0.04), (0.075, 0.02), (0.06, 0.035), (0.045, 0.01), (0, 0.0)], flat('twigNest', '#7a6242', bands=True), n=11, M=T(0.03, -0.11, -0.09))
        for k in range(9):
            a = k * 0.7
            m.strut((0.03 + 0.06 * math.cos(a), -0.11 + 0.06 * math.sin(a), -0.075), (0.03 + 0.1 * math.cos(a + 0.7), -0.11 + 0.1 * math.sin(a + 0.7), -0.065 + 0.02 * (k % 2)), 0.005, 0.004, dot(STRAW))
        m.box((-0.16, -0.045, -0.12), (-0.09, -0.043, -0.02), flat('mapA', '#e6dcc2'), M=tilt(6, 'Y'))
    elif what == 'cakeBox':
        m.box((-0.15, -0.15, 0), (0.15, 0.15, 0.13), flat('cakeBox', '#e0d2b4'))
        m.box((-0.156, -0.156, 0.095), (0.156, 0.156, 0.14), flat('cakeLid', '#c98a7a'))
        for a in (0, 90):
            m.box((-0.158, -0.006, -0.0), (0.158, 0.006, 0.144), dot('#a8322a'), M=kit.rot_z(a), skip=('bottom',))
        for s in (-1, 1):
            m.lathe([(0.026, -0.004), (0.031, 0), (0.026, 0.004), (0.021, 0)], dot('#a8322a'), n=9, loop=True, M=Matrix.Translation((s * 0.028, 0, 0.155)) @ tilt(70))
        m.box((-0.07, -0.153, 0.03), (0.07, -0.15, 0.08), flat('mapA', '#e6dcc2'))


# -- the list ----------------------------------------------------------------------------------------------------
# BUILDINGS: name, w, d, its own. Three levels of detail each. PROPS: name, w, d, its own, the boxes that stop you. One level each.

L.RECIPES.update({'flatPine': flat_pine, 'swingPine': swing_pine, 'graveRow': grave_row, 'openGrave': open_grave, 'dugout': dugout, 'tarpStreet': tarp_street,
                  'strawRank': straw_rank,
                  'upperTree': upper_tree, 'leafLiftHead': leaf_lift_head, 'leafLiftCage': leaf_lift_cage, 'walkTree': walk_tree, 'brideBarrow': bride_barrow, 'rootDoor': root_door,
                  'furnaceRow': furnace_row, 'emberGate': ember_gate, 'craneLedge': crane_ledge, 'leviathanCradle': leviathan_cradle, 'drownedHouse': drowned_house,
                  'nineChainKiln': nine_chain_kiln, 'kilnChain': kiln_chain, 'chainPost': chain_post, 'glassHall': glass_hall, 'glassCells': glass_cells, 'windowHall': window_hall,
                  'shardGarden': shard_garden, 'oasisPool': oasis_pool})
kits.PROPS.update({'kunlunThing': kunlun_thing, 'fieldThing': field_thing,
                   'wildsThing': wilds_thing,
                   'emberThing': ember_thing, 'gardenPuppet': garden_puppet, 'coastThing': coast_thing,
                   'sandsThing': sands_thing, 'islesThing': isles_thing})

BUILDINGS = [
    ('flatPineA', 40.0, 9.0, {'land': 'flatPine', 'long': 38.0, 'r': 0.46}),
    ('flatPineB', 24.0, 8.0, {'land': 'flatPine', 'long': 22.0, 'r': 0.4}),
    ('flatPineC', 15.0, 8.0, {'land': 'flatPine', 'long': 13.0, 'r': 0.32}),
    ('swingPine', 7.0, 7.0, {'land': 'swingPine'}),
    ('graveRow', 32.0, 2.2, {'land': 'graveRow', 'how': 'new'}),
    ('graveRowOld', 32.0, 2.2, {'land': 'graveRow', 'how': 'old'}),
    ('openGrave', 4.2, 3.2, {'land': 'openGrave'}),
    ('dugoutA', 6.4, 5.4, {'land': 'dugout', 'how': 'a', 'w_': 3.4, 'door': -0.5, 'quilt': '#6b5a4c'}),
    ('dugoutB', 6.2, 7.4, {'land': 'dugout', 'how': 'b', 'w_': 3.2, 'door': 0.0, 'quilt': '#5f6a5a'}),
    ('dugoutC', 7.4, 5.4, {'land': 'dugout', 'how': 'c', 'w_': 4.4, 'door': -0.9, 'quilt': '#4f5a6b'}),
    ('tarpStreet', 11.0, 6.8, {'land': 'tarpStreet'}),
    ('strawRank', 14.0, 0.6, {'land': 'strawRank'}),
    ('upperTreeMarket', 34.0, 34.0, {'land': 'upperTree', 'kind': 'market'}),
    ('upperTreeHomes', 34.0, 34.0, {'land': 'upperTree', 'kind': 'homes'}),
    ('upperTreeGarden', 34.0, 34.0, {'land': 'upperTree', 'kind': 'garden'}),
    ('leafLiftHead', 4.8, 4.2, {'land': 'leafLiftHead'}),
    ('leafLiftCage', 2.3, 2.3, {'land': 'leafLiftCage'}),
    ('walkTreeA', 9.0, 9.0, {'land': 'walkTree', 'h': 9.5, 'r': 0.52, 'legs': 9, 'lean': 0.8}),
    ('walkTreeB', 8.0, 8.0, {'land': 'walkTree', 'h': 7.6, 'r': 0.42, 'legs': 7, 'lean': -0.9}),
    ('walkTreeC', 10.0, 10.0, {'land': 'walkTree', 'h': 12.0, 'r': 0.6, 'legs': 10, 'lean': 0.35, 'boughs': 10}),
    ('brideBarrow', 22.0, 18.0, {'land': 'brideBarrow'}),
    ('brideRootDoor', 1.9, 0.4, {'land': 'rootDoor'}),
    ('pillFurnaceRow', 9.6, 2.6, {'land': 'furnaceRow'}),
    ('emberGateTop', 27.0, 19.0, {'land': 'emberGate'}),
    ('craneNestLedge', 12.6, 5.6, {'land': 'craneLedge'}),
    ('smallLeviathan', 5.6, 3.2, {'land': 'leviathanCradle'}),
    ('drownedHouseA', 6.6, 6.2, {'land': 'drownedHouse', 'how': 'a', 'size': (5.0, 4.2, 2.5)}),
    ('drownedHouseB', 7.6, 6.6, {'land': 'drownedHouse', 'how': 'b', 'size': (6.0, 4.6, 2.6), 'door': 0.4}),
    ('drownedHouseC', 7.2, 7.0, {'land': 'drownedHouse', 'how': 'c', 'size': (5.6, 5.0, 3.0), 'door': -0.5}),
    ('nineChainKiln', 24.0, 26.0, {'land': 'nineChainKiln'}),
    ('kilnChain', 10.0, 0.4, {'land': 'kilnChain'}),
    ('kilnChainPost', 3.4, 4.6, {'land': 'chainPost'}),
    ('glassHall', 13.0, 10.6, {'land': 'glassHall'}),
    ('glassCells', 14.0, 6.0, {'land': 'glassCells'}),
    ('windowHall', 21.0, 4.4, {'land': 'windowHall'}),
    ('shardGarden', 12.0, 9.2, {'land': 'shardGarden'}),
    ('oasisPool', 24.0, 18.0, {'land': 'oasisPool'}),
]
PROPS = [
    ('pineSwing', 0.8, 0.3, {'prop': 'kunlunThing', 'thing': 'swing'}, []),
    ('stickRack', 2.0, 0.5, {'prop': 'kunlunThing', 'thing': 'sticks'}, [((-0.95, -0.15, 0), (0.95, 0.16, 1.2))]),
    ('foldedRobe', 0.5, 0.4, {'prop': 'kunlunThing', 'thing': 'robes'}, []),
    ('bentRod', 1.0, 0.7, {'prop': 'kunlunThing', 'thing': 'rod'}, [((-0.1, -0.1, 0), (0.95, 0.1, 2.3))]),
    ('strawCrate', 2.0, 1.4, {'prop': 'kunlunThing', 'thing': 'crate'}, [((-0.97, -0.52, 0), (0.97, 0.52, 0.8))]),
    ('bowSentinel', 1.0, 0.9, {'prop': 'kunlunThing', 'thing': 'sentinel'}, [((-0.45, -0.3, 0), (0.45, 0.3, 2.3))]),
    ('strawSoldier', 1.1, 0.4, {'prop': 'fieldThing', 'thing': 'strawOne', 'k': 3}, [((-0.18, -0.15, 0), (0.18, 0.15, 1.7))]),
    ('spearFence', 3.0, 0.2, {'prop': 'fieldThing', 'thing': 'spearFence'}, [((-1.5, -0.06, 0), (1.5, 0.06, 1.5))]),
    ('armourScarecrow', 1.6, 0.6, {'prop': 'fieldThing', 'thing': 'armourCrow'}, [((-0.22, -0.18, 0), (0.22, 0.18, 1.95))]),
    ('woodenArmsRack', 2.5, 0.7, {'prop': 'fieldThing', 'thing': 'weapons'}, [((-1.2, -0.28, 0), (1.2, 0.25, 1.4))]),
    ('letterCart', 2.0, 2.9, {'prop': 'fieldThing', 'thing': 'pigeonholes'}, [((-0.95, -0.55, 0), (0.95, 0.8, 2.1))]),
    ('listeningJar', 0.9, 0.9, {'prop': 'fieldThing', 'thing': 'listenJar'}, [((-0.36, -0.36, 0), (0.36, 0.36, 0.8))]),
    ('washHooks', 3.1, 0.3, {'prop': 'fieldThing', 'thing': 'washHooks'}, [((-1.5, -0.02, 0), (1.5, 0.12, 1.75))]),
    ('twinAltars', 3.3, 1.8, {'prop': 'fieldThing', 'thing': 'twinAltars'}, [((-1.5, -0.2, 0), (1.5, 0.2, 2.2)), ((-1.05, -0.83, 0), (1.05, 0.83, 0.96))]),
    ('contractShrine', 1.4, 0.9, {'prop': 'fieldThing', 'thing': 'contract'}, [((-0.7, -0.4, 0), (0.7, 0.45, 1.2))]),
    ('pawStone', 0.9, 0.6, {'prop': 'fieldThing', 'thing': 'pawStone'}, [((-0.4, -0.25, 0), (0.4, 0.22, 0.8))]),
    ('onionBowl', 0.5, 0.3, {'prop': 'fieldThing', 'thing': 'onionBowl'}, []),
    ('leafLiftStone', 1.1, 1.1, {'prop': 'wildsThing', 'thing': 'liftStone'}, []),
    ('hangBasketBeans', 1.3, 1.3, {'prop': 'wildsThing', 'thing': 'hangingBasket', 'grow': 'beans'}, []),
    ('hangBasketLettuce', 1.0, 1.0, {'prop': 'wildsThing', 'thing': 'hangingBasket', 'grow': 'lettuce'}, []),
    ('hangBasketOnions', 1.0, 1.0, {'prop': 'wildsThing', 'thing': 'hangingBasket', 'grow': 'onions'}, []),
    ('walkRibbon', 1.1, 1.2, {'prop': 'wildsThing', 'thing': 'ribbon'}, []),
    ('turnedEarth', 5.2, 5.2, {'prop': 'wildsThing', 'thing': 'turnedEarth'}, []),
    ('brideLoom', 2.0, 2.0, {'prop': 'wildsThing', 'thing': 'loom'}, [((-0.95, -0.6, 0), (0.95, 0.45, 1.9)), ((-0.65, -1.35, 0), (0.65, -0.55, 0.5))]),
    ('brideLeafBed', 1.7, 2.6, {'prop': 'wildsThing', 'thing': 'leafBed'}, [((-0.68, -1.1, 0), (0.68, 1.1, 0.4))]),
    ('brideCups', 0.9, 0.4, {'prop': 'wildsThing', 'thing': 'twoCups'}, []),
    ('rootWindow', 1.3, 0.2, {'prop': 'wildsThing', 'thing': 'rootWindow'}, []),
    ('shellPlateOld', 1.3, 1.1, {'prop': 'wildsThing', 'thing': 'plateOfShell'}, []),
    ('oathPlank', 2.3, 0.2, {'prop': 'wildsThing', 'thing': 'oathPlank'}, []),
    ('emptyHandsSign', 2.3, 0.3, {'prop': 'wildsThing', 'thing': 'coveSign'}, [((-0.1, -0.1, 0), (0.1, 0.1, 2.1))]),
    ('cartWithTree', 2.6, 4.6, {'prop': 'wildsThing', 'thing': 'cartTree'}, [((-0.8, -1.5, 0), (0.8, 1.5, 1.1))]),
    ('handBoulder', 2.0, 1.7, {'prop': 'wildsThing', 'thing': 'handBoulder'}, [((-0.8, -0.55, 0), (0.8, 0.75, 1.4))]),
    ('greenFirstPole', 0.4, 0.5, {'prop': 'wildsThing', 'thing': 'greenPole'}, [((-0.08, -0.08, -2), (0.08, 0.08, 2.6))]),
    ('oldMotherSkull', 2.3, 4.6, {'prop': 'wildsThing', 'thing': 'oldSkull'}, [((-0.95, -0.7, 0), (0.95, 1.6, 2.0)), ((-0.6, -2.4, 0), (0.6, -0.7, 0.8))]),
    ('oysterRack', 5.5, 1.5, {'prop': 'wildsThing', 'thing': 'oysterRack'}, [((-2.7, -0.6, 0), (2.7, 0.6, 1.1))]),
    ('craneNest', 1.5, 1.5, {'prop': 'emberThing', 'thing': 'nest'}, []),
    ('craneEgg', 0.2, 0.2, {'prop': 'emberThing', 'thing': 'egg'}, []),
    ('glassBedFrame', 3.7, 2.8, {'prop': 'emberThing', 'thing': 'bedFrame'}, [((-1.8, -1.3, 0), (1.8, 1.3, 1.1))]),
    ('glassBedPanes', 3.6, 2.8, {'prop': 'emberThing', 'thing': 'bedPanes'}, []),
    ('lavaTreeHole', 3.2, 2.8, {'prop': 'emberThing', 'thing': 'treeHole'}, [((-1.1, -1.0, -0.3), (-0.5, 1.0, 0.5)), ((0.5, -1.0, -0.3), (1.1, 1.0, 0.5)), ((-0.5, -1.0, -0.3), (0.5, -0.45, 0.5)), ((-0.5, 0.45, -0.3), (0.5, 1.0, 0.5))]),
    ('falseBeaconLit', 1.7, 2.8, {'prop': 'emberThing', 'thing': 'beacon', 'lit': True}, [((-0.75, -0.7, 0), (0.75, 0.9, 3.2))]),
    ('falseBeaconOut', 1.7, 2.8, {'prop': 'emberThing', 'thing': 'beacon', 'lit': False}, [((-0.75, -0.7, 0), (0.75, 0.9, 3.2))]),
    ('figureheadLady', 1.9, 1.9, {'prop': 'emberThing', 'thing': 'figurehead', 'who': 'lady'}, [((-0.45, -0.7, 0), (0.45, 0.4, 1.8))]),
    ('figureheadDragon', 1.9, 2.2, {'prop': 'emberThing', 'thing': 'figurehead', 'who': 'dragon'}, [((-0.4, -0.9, 0), (0.4, 0.5, 2.1))]),
    ('figureheadMerchant', 1.9, 1.9, {'prop': 'emberThing', 'thing': 'figurehead', 'who': 'merchant'}, [((-0.5, -0.4, 0), (0.5, 0.5, 1.9))]),
    ('maskString', 8.5, 0.3, {'prop': 'emberThing', 'thing': 'masks'}, [((-4.25, -0.06, 0), (-4.05, 0.06, 2.2)), ((4.05, -0.06, 0), (4.25, 0.06, 2.2))]),
    ('ashGreyBowls', 1.6, 0.4, {'prop': 'emberThing', 'thing': 'greyBowls'}, [((-0.8, -0.16, -0.6), (0.8, 0.16, 0.1))]),
    ('grottoOfferings', 3.3, 3.3, {'prop': 'emberThing', 'thing': 'offerings'}, []),
    ('gardenPuppet', 0.8, 0.8, {'prop': 'gardenPuppet', 'part': 'body'}, [((-0.25, -0.22, 0), (0.25, 0.22, 1.9))]),
    ('gardenPuppetArm', 0.3, 0.9, {'prop': 'gardenPuppet', 'part': 'arm'}, []),
    ('gardenPuppetKey', 0.4, 0.3, {'prop': 'gardenPuppet', 'part': 'key'}, []),
    ('drownedLamp', 0.8, 0.9, {'prop': 'coastThing', 'thing': 'streetLamp'}, [((-0.3, -0.3, -0.5), (0.3, 0.3, 2.6))]),
    ('herbTank', 2.8, 1.7, {'prop': 'coastThing', 'thing': 'tank'}, [((-1.35, -0.8, 0), (1.35, 0.8, 0.9))]),
    ('ironTidePostWorn', 0.3, 0.3, {'prop': 'coastThing', 'thing': 'ironPost', 'worn': 5}, [((-0.12, -0.12, -2), (0.12, 0.12, 2.5))]),
    ('ironTidePost', 0.3, 0.3, {'prop': 'coastThing', 'thing': 'ironPost', 'worn': 2}, [((-0.12, -0.12, -2), (0.12, 0.12, 2.5))]),
    ('ironTidePostClean', 0.3, 0.3, {'prop': 'coastThing', 'thing': 'ironPost', 'worn': 0}, [((-0.12, -0.12, -2), (0.12, 0.12, 2.5))]),
    ('cutStoneShelf', 2.1, 0.5, {'prop': 'coastThing', 'thing': 'halves'}, [((-1.0, -0.2, 0), (1.0, 0.2, 1.75))]),
    ('driftShrine', 1.5, 1.2, {'prop': 'coastThing', 'thing': 'driftShrine'}, [((-0.5, -0.36, 0), (0.5, 0.32, 1.9))]),
    ('unpouredPot', 1.5, 1.3, {'prop': 'sandsThing', 'thing': 'clearPot'}, [((-0.48, -0.48, 0), (0.48, 0.48, 1.0))]),
    ('tinCupPost', 0.8, 0.3, {'prop': 'sandsThing', 'thing': 'cupPost'}, [((-0.08, -0.08, 0), (0.08, 0.08, 1.6))]),
    ('saddleThrone', 2.0, 1.6, {'prop': 'sandsThing', 'thing': 'saddleThrone'}, [((-0.8, -0.62, 0), (0.8, 0.62, 0.4))]),
    ('foxCourtHats', 3.8, 0.6, {'prop': 'sandsThing', 'thing': 'courtHats'}, []),
    ('paperCartLocked', 2.0, 3.6, {'prop': 'sandsThing', 'thing': 'lockedCart'}, [((-0.92, -1.05, 0), (0.92, 1.3, 2.0))]),
    ('duneBellPost', 1.2, 0.4, {'prop': 'sandsThing', 'thing': 'dunePost'}, [((-0.5, -0.1, 0), (0.5, 0.1, 2.7))]),
    ('sandMapFloor', 3.8, 3.8, {'prop': 'sandsThing', 'thing': 'mapFloor'}, []),
    ('towerStump', 5.0, 5.0, {'prop': 'sandsThing', 'thing': 'towerStump'}, [((-1.45, -1.0, -0.5), (1.45, 1.0, 1.0)), ((-1.0, -1.45, -0.5), (1.0, 1.45, 1.0))]),
    ('towerStumpOpen', 5.0, 5.0, {'prop': 'sandsThing', 'thing': 'towerStump', 'open': True}, [((-1.5, -1.0, -0.5), (-1.1, 1.0, 1.0)), ((1.1, -1.0, -0.5), (1.5, 1.0, 1.0)), ((-1.0, -1.5, -0.5), (1.0, -1.1, 1.0)), ((-1.0, 1.1, -0.5), (1.0, 1.5, 1.0))]),
    ('cellarChess', 1.0, 2.1, {'prop': 'sandsThing', 'thing': 'chessTable'}, [((-0.44, -0.44, 0), (0.44, 0.44, 0.5))]),
    ('oddShoeShelf', 2.3, 0.5, {'prop': 'islesThing', 'thing': 'shoes'}, [((-1.1, -0.2, 0), (1.1, 0.2, 1.35))]),
    ('unlaunchedShrine', 1.6, 1.1, {'prop': 'islesThing', 'thing': 'boatShrine'}, [((-0.55, -0.3, 0), (0.55, 0.28, 2.1))]),
    ('mooringRing', 0.9, 0.9, {'prop': 'islesThing', 'thing': 'mooringRing'}, [((-0.4, -0.35, -0.8), (0.4, 0.35, 0.5))]),
    ('namedOars', 3.0, 0.2, {'prop': 'islesThing', 'thing': 'oarWall'}, [((-1.5, -0.12, 0), (1.5, 0.06, 2.4))]),
    ('tideDoorFrame', 5.2, 1.2, {'prop': 'islesThing', 'thing': 'tideDoorFrame'}, [((-2.6, -0.4, -0.9), (-0.95, 0.6, 2.95)), ((0.95, -0.4, -0.9), (2.6, 0.6, 2.95)), ((-0.95, -0.4, 1.95), (0.95, 0.6, 2.95)), ((-0.95, -0.4, -0.9), (0.95, 0.6, 0.05))]),
    ('tideDoor', 2.0, 0.4, {'prop': 'islesThing', 'thing': 'tideDoor'}, [((-0.95, -0.16, -0.95), (0.95, 0.16, 0.95))]),
    ('tideLockStand', 0.9, 1.6, {'prop': 'islesThing', 'thing': 'lockStand'}, [((-0.34, -0.15, 0), (0.34, 0.38, 1.2))]),
    ('tideLockWheel', 1.2, 0.2, {'prop': 'islesThing', 'thing': 'lockWheel'}, []),
    ('coffinBoat', 1.6, 5.4, {'prop': 'islesThing', 'thing': 'coffinBoat'}, [((-0.75, -2.5, 0), (0.75, 2.5, 0.85))]),
    ('greatLensDark', 2.0, 2.1, {'prop': 'islesThing', 'thing': 'lens', 'lit': False}, [((-0.8, -0.8, 0), (0.8, 0.8, 3.1))]),
    ('greatLensLit', 2.0, 2.1, {'prop': 'islesThing', 'thing': 'lens', 'lit': True}, [((-0.8, -0.8, 0), (0.8, 0.8, 3.1))]),
    ('swordWithNest', 0.7, 0.3, {'prop': 'islesThing', 'thing': 'swordNest'}, []),
    ('cakeBox', 0.4, 0.4, {'prop': 'islesThing', 'thing': 'cakeBox'}, []),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
