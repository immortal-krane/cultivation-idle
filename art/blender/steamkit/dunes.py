"""The Mirage Sands' own: the buried court's face in its rock, the gate with the desert up to its shoulders, the queen's
watcher lying where it fell, the dead king's sundial, the caravan that arrived, a tomb mouth, the golden pagoda of Ninewells,
and the columns and red rocks that stand out of the sand.
Unity puts them out by the region's plan (Regions/mirageSands.json); the bazaar's awnings and the walls come from redland.py.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. The watcher also hands over a 'mesh'.
"""
import math

from mathutils import Matrix, Vector, noise

import kit
import kits
import parts as P
import landmarks as L
import sect
import gathering as G
import market
import frost
from cloudland import GOLD
import fallen as F
import redland as R
from soul import _begin as _start

STONE, PALE, DEEP = '#c9a468', '#dcc08a', '#8d6a44'  # sandstone, its worn edges, what is in its shadow
TEAL, GILT, RED = '#3f8f8a', '#c8962f', '#a8442c'  # what is left of its paint
SAND = '#d9b26a'


def _begin(spec, lod):
    _, m, rnd = _start(spec, lod)
    return m, rnd


def _block():
    return P.stone(1.7, 0.8, hexcol=STONE)


def _pale():
    return P.flat(PALE, name='dunePale', bands=True)


def _dark():
    return P.flat(DEEP, name='duneDeep', bands=True)


def _paint(hexcol):
    return P.flat(hexcol, name='dunePaint' + hexcol[1:])


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


def _drift(m, at, r, tall, lod, wobble=0.0, squash=0.7):
    """Sand heaped against something: a low mound, long one way, that a foot can climb."""
    n, rings = (20, 12, 8)[lod], 4
    v = [(at[0], at[1], at[2] + tall)]
    for j in range(1, rings + 1):
        q = j / rings
        z = at[2] + tall * (0.5 + 0.5 * math.cos(math.pi * q)) - (0.5 if j == rings else 0)
        for i in range(n):
            a = 2 * math.pi * i / n
            k = r * q * (1 + 0.1 * math.sin(3 * a + wobble))
            v.append((at[0] + k * math.cos(a), at[1] + squash * k * math.sin(a), z))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(rings - 1):
        f += [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for i in range(n)]
    m.add(v, f, P.flat(SAND, name='duneSand'), smooth=True, hint=(0, 0, 1))


def _crag(m, cols, rnd, at, half, tall, lod, foot=-2.0):
    """A red sandstone outcrop: beds of rock one on another, some standing out and some cut back, its top nearly flat."""
    mats = _beds()
    n, beds = (22, 13, 8)[lod], (8, 5, 3)[lod]
    seed = Vector((rnd.uniform(-40, 40), rnd.uniform(-40, 40), 0))

    def edge(a, w):
        d = Vector((math.cos(a), math.sin(a), 0))
        k = 1 + 0.22 * noise.noise(d * 1.6 + seed) + 0.12 * noise.noise(d * 4.5 + seed)
        return at[0] + half[0] * w * k * d.x, at[1] + half[1] * w * k * d.y
    z, ring = foot, [2 * math.pi * i / n for i in range(n)]
    for j in range(beds):
        up = foot + (tall - foot) * (j + 1) / beds * (1 if j == beds - 1 else rnd.uniform(0.94, 1.04))
        w0 = 1.08 - 0.34 * max(0, z) / tall + rnd.uniform(-0.05, 0.05)
        w1 = w0 - rnd.uniform(0.01, 0.05)
        v = [(*edge(a, w0), z) for a in ring] + [(*edge(a, w1), up) for a in ring]
        m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mats[j % 3], smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.1)))
        m.add(v[n:], [tuple(range(n))], mats[2], smooth=False, hint=(0, 0, 1))
        z = up
    for wx, wy, up in ((0.66, 0.66, 0.98), (0.92, 0.42, 0.6), (0.42, 0.92, 0.6)):
        cols.append(((at[0] - half[0] * wx, at[1] - half[1] * wy, foot), (at[0] + half[0] * wx, at[1] + half[1] * wy, tall * up)))


def _beds():
    return [P.flat(c, name='duneRock' + c[1:], bands=True) for c in ('#b27650', '#a1674a', '#c08a5e')]


def _pillar(m, cols, rnd, x, y, h, r, lod, whole=True, lean=0.0):
    """A column of the old kingdom: round, banded in worn paint, its head spread like a palm's."""
    n = (12, 8, 5)[lod]
    M = Matrix.Translation((x, y, 0)) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(lean, 4, 'X')
    m.lathe([(r * 1.35, -1.5), (r * 1.35, 0.35), (r * 1.02, 0.4), (r * 0.9, h)], _block(), n=n, smooth=lod == 0, M=M)
    if lod < 2:
        for k, c in ((0.2, TEAL), (0.82, RED)):
            m.lathe([(r * 1.06, h * k), (r * 1.06, h * k + 0.32)], _paint(c), n=n, smooth=True, M=M)
    if whole:
        m.lathe([(r * 0.9, h), (r * 1.05, h + 0.3), (r * 1.55, h + 1.0), (r * 1.5, h + 1.15), (0, h + 1.15)], _pale(), n=n, smooth=False, M=M)
    else:
        m.lathe([(r * 0.9, h), (r * 0.5, h + 0.35), (0, h + 0.2)], _pale(), n=n, smooth=False, M=M)
    cols.append(((x - r, y - r, -1.5), (x + r, y + r, h + (1.1 if whole else 0))))


def _sign(m, at, wide, lod):
    """The kingdom's sign, over its doors: the sun with a cloud curling away on either hand."""
    if lod == 2:
        return
    x, y, z = at
    gilt, teal = P.flat(GILT, name='duneGilt'), _paint(TEAL)
    m.lathe([(0, -0.16), (0.6, -0.16), (0.6, 0.1), (0, 0.1)], gilt, n=16, smooth=False, M=Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((wide * 0.14, wide * 0.14, 1, 1)))
    for s in (-1, 1):
        for far, r, up, c in ((0.19, 0.075, -0.02, teal), (0.33, 0.06, 0.015, gilt), (0.44, 0.042, -0.015, teal)):
            curl = [(x + s * wide * (far + r * (1 - 0.75 * t) * math.cos(5.6 * t + 0.6)), y - 0.1, z + wide * (up + r * (1 - 0.75 * t) * math.sin(5.6 * t + 0.6))) for t in (i / 12 for i in range(13))]
            m.tube([(p, 0.12 - 0.05 * i / 12) for i, p in enumerate(curl)], c, n=4)
        m.tube([((x + s * wide * 0.1, y - 0.1, z - wide * 0.085), 0.1), ((x + s * wide * 0.3, y - 0.1, z - wide * 0.07), 0.1), ((x + s * wide * 0.5, y - 0.1, z - wide * 0.045), 0.04)], gilt, n=4)


def _battered(m, cols, x0, x1, y0, y1, z0, z1, slope, mat):
    """A block whose sides lean in as they go up, as all that kingdom's walls do."""
    d, steps = slope * (z1 - z0), 3
    m.taper(((x0 + x1) / 2, (y0 + y1) / 2), z0, z1, (x1 - x0, y1 - y0), (x1 - x0 - 2 * d, y1 - y0 - 2 * d), mat)
    for k in range(steps):
        a = d * k / steps
        cols.append(((x0 + a, y0 + a, z0 + (z1 - z0) * k / steps), (x1 - a, y1 - a, z0 + (z1 - z0) * (k + 1) / steps)))


# -- the old kingdom ------------------------------------------------------------------------------------------------

def _lion(m, cols, at, lod, way):
    """A guardian lion lying with its paws before it, as long as a house: a crown of curls, a face the wind has had."""
    stone, dark = P.flat(PALE, name='duneLion', bands=True), _dark()
    x, y = at
    n = (14, 9, 6)[lod]
    few = max(5, n - 4)
    m.box((x - 2.5, y - 5.2, -1.5), (x + 2.5, y + 5.4, 0.8), _block())
    m.tube([((x, y + 4.8, 1.9), 1.2), ((x, y + 3.6, 2.4), 1.75), ((x, y + 1.0, 2.5), 1.7), ((x, y - 1.6, 3.2), 1.75), ((x, y - 2.5, 4.4), 1.5)], stone, n=n, smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        m.tube([((x + s * 1.35, y - 1.6, 2.4), 0.8), ((x + s * 1.35, y - 2.8, 1.4), 0.66), ((x + s * 1.35, y - 4.4, 1.22), 0.6), ((x + s * 1.35, y - 5.2, 1.2), 0.68)], stone, n=few, smooth=True, cap_end=True, side_ref=(1, 0, 0))
        m.tube([((x + s * 1.6, y + 3.4, 2.1), 1.2), ((x + s * 1.9, y + 2.2, 1.5), 0.95), ((x + s * 1.75, y + 1.0, 1.2), 0.55)], stone, n=few, smooth=True, cap_end=True, side_ref=(0, 0, 1))
    P.ball(m, (x, y - 3.0, 6.0), 1.75, stone, n=n, rings=7 if lod == 0 else 4)
    P.ball(m, (x, y - 4.35, 5.6), 0.95, stone, n=few, rings=5, squash=(1.05, 0.8, 0.72))
    if lod < 2:
        curls = 14 if lod == 0 else 8
        for k in range(curls):  # the mane's curls, round the face
            a = math.radians(-35 + 250 * k / (curls - 1))
            P.ball(m, (x + 1.75 * math.cos(a), y - 3.35, 6.0 + 1.75 * math.sin(a)), 0.5, stone, n=7, rings=4)
            P.ball(m, (x + 1.55 * math.cos(a + 0.2), y - 2.1, 6.1 + 1.65 * math.sin(a + 0.2)), 0.62, stone, n=6, rings=4)
        for s in (-1, 1):
            P.ball(m, (x + s * 0.66, y - 4.5, 6.45), 0.24, dark, n=7, rings=4, squash=(1.2, 0.6, 0.7))
            m.box((-0.5, -0.2, -0.12), (0.5, 0.3, 0.16), stone, M=Matrix.Translation((x + s * 0.7, y - 4.5, 6.8)) @ Matrix.Rotation(s * 0.25, 4, 'Y'))
        P.ball(m, (x, y - 5.1, 5.85), 0.3, dark, n=6, rings=4, squash=(1.3, 0.6, 0.8))
        m.box((x - 0.62, y - 5.08, 5.22), (x + 0.62, y - 4.7, 5.32), dark)
        m.tube([((x + 1.0 * way, y + 5.2, 2.0), 0.28), ((x + 2.4 * way, y + 4.9, 1.3), 0.26), ((x + 2.7 * way, y + 3.2, 1.1), 0.3), ((x + 2.6 * way, y + 2.4, 1.15), 0.5)], stone, n=6, smooth=True, cap_end=True)
    cols += [((x - 2.5, y - 5.6, -1.5), (x + 2.5, y + 5.4, 0.8)), ((x - 2.2, y - 2.6, 0.8), (x + 2.2, y + 5.0, 4.0)), ((x - 2.0, y - 4.9, 0.8), (x + 2.0, y - 1.5, 7.8))]


def buried_court(spec, lod=0):
    """The Buried Court: a temple's whole face, cut into the red rock and half given back to it. Two leaning towers, a doorway a
    cart would be lost in, a hall behind it as far as the light goes, and a lion on either hand."""
    m, rnd = _begin(spec, lod)
    cols, block, pale, dark = [], _block(), _pale(), _dark()
    for s in (-1, 1):
        a, b = (3.6, 16.0) if s > 0 else (-16.0, -3.6)
        _battered(m, cols, a, b, -4.5, 5.0, -2.0, 15.5, 0.09, block)
        m.box((a + 1.2, -3.4, 15.5), (b - 1.2, 3.9, 16.2), pale)
        if lod == 2:
            continue
        for k in range(2):  # kings in their niches, worn to the knees
            x = s * (7.1 + 5.0 * k)
            m.box((x - 1.35, -4.35, 2.2), (x + 1.35, -3.6, 9.4), dark)
            m.lathe([(0.95, 2.4), (0.8, 5.2), (0.95, 6.4), (0.4, 7.2), (0.5, 7.6), (0.52, 8.2), (0.25, 8.8), (0, 8.9)], pale, n=10 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((x, -4.15, 0)) @ Matrix.Diagonal((1, 0.6, 1, 1)))
        for z, c in ((10.6, RED), (13.6, TEAL)):
            lean = 0.09 * (z + 2)
            m.box((a + lean - 0.1, -4.5 + lean - 0.14, z), (b - lean + 0.1, -4.0 + lean, z + 0.5), _paint(c))
    # The doorway: jambs, lintel, the sign over it, and a hall going back into the rock.
    _solid(m, cols, (-3.9, -3.6, 8.2), (3.9, 4.6, 12.6), block)
    m.box((-4.4, -4.4, 12.6), (4.4, 4.6, 13.5), pale)
    _sign(m, (0, -3.66, 10.4), 6.4, lod)
    for s in (-1, 1):
        _solid(m, cols, (min(s * 3.0, s * 3.9), -4.0, -2.0), (max(s * 3.0, s * 3.9), 12.0, 8.2), pale)
    _solid(m, cols, (-3.4, 4.6, 7.2), (3.4, 12.2, 8.6), block)
    _solid(m, cols, (-3.4, 12.0, -2.0), (3.4, 12.8, 8.2), dark)
    if lod < 2:
        m.box((-1.5, 11.85, 0), (1.5, 12.05, 4.6), P.flat('#2a2320', name='duneNight'))
        for s in (-1, 1):
            P.lantern(m, (s * 2.4, -3.2, 5.6), r=0.4, paper=kits.LANTERN_CREAM)
    for k in range(3):  # the steps up to it, under sand
        _solid(m, cols, (-5.2 + 0.5 * k, -8.2 + 1.2 * k, -2.0), (5.2 - 0.5 * k, 12.0, -0.34 + 0.17 * k), pale)
    # The rock it was cut from.
    _crag(m, cols, rnd, (-23.0, 5.5), (10.5, 9.0), 17.5, lod)
    _crag(m, cols, rnd, (23.5, 6.0), (10.5, 9.5), 15.0, lod)
    _crag(m, cols, rnd, (0.0, 18.0), (24.0, 7.5), 19.5, lod)
    for s in (-1, 1):
        _lion(m, cols, (s * 10.6, -11.6), lod, s)
        _drift(m, (s * 17.5, -5.5, 0), 8.5, 3.2 if s > 0 else 2.0, lod, s)
    for x, y, h in ((-7.4, -17.5, 5.6), (7.4, -17.5, 2.6), (-7.4, -23.0, 1.8), (7.4, -23.0, 5.2)):
        _pillar(m, cols, rnd, x, y, h, 0.85, lod, whole=h > 5)
    R._rubble(m, rnd, [(rnd.uniform(-20, 20), rnd.uniform(-20, -7), rnd.uniform(0.5, 1.4)) for _ in range(14)], block, lod)
    return L._out(m, cols, 20)


def half_buried_gate(spec, lod=0):
    """The Half-Buried Gate: the desert is up to its shoulders, so that one ducks under a lintel that stood ten metres in the
    air. The painted sun on it still looks at the same place."""
    m, rnd = _begin(spec, lod)
    cols, block, pale = [], _block(), _pale()
    for s in (-1, 1):
        a, b = (3.0, 8.6) if s > 0 else (-8.6, -3.0)
        tall = 6.4 if s > 0 else 5.0
        _battered(m, cols, a, b, -2.6, 2.6, -2.5, tall, 0.06, block)
        if s > 0:
            m.box((a + 0.5, -2.3, tall), (b - 0.5, 2.3, tall + 0.7), pale)
        else:  # the one that has lost its head
            R._jagged(m, cols, rnd, (a + 0.7, 0), (b - 0.6, 0), tall, (1.1, 0.5, 1.5, 0.7), block, t=1.7)
    _solid(m, cols, (-3.4, -2.2, 2.9), (3.4, 2.2, 4.9), block)
    m.box((-3.7, -2.5, 4.9), (3.7, 2.5, 5.6), pale)
    _sign(m, (0, -2.26, 3.95), 5.6, lod)
    if lod < 2:
        for x in (-5.9, 5.7):
            m.box((x - 1.5, -2.62, 1.2), (x + 1.5, -2.2, 1.6), _paint(TEAL))
            m.box((x - 1.5, -2.52, 2.3), (x + 1.5, -2.1, 2.6), _paint(RED))
    _drift(m, (-7.6, -2.0, 0), 6.2, 2.5, lod, 1.0)
    _drift(m, (8.4, 2.6, 0), 6.5, 3.0, lod, 2.0)
    _drift(m, (-5.5, 3.6, 0), 5.0, 1.6, lod, 4.0)
    for x, y, h in ((-5.2, -8.5, 2.2), (5.2, -8.5, 3.2), (-5.2, -13.5, 3.4), (5.2, -13.5, 1.2)):
        _pillar(m, cols, rnd, x, y, h, 0.7, lod, whole=h > 3, lean=rnd.uniform(-0.05, 0.05))
    R._rubble(m, rnd, [(rnd.uniform(-9, 9), rnd.uniform(-12, 5), rnd.uniform(0.4, 1.1)) for _ in range(10)], block, lod)
    return L._out(m, cols, 8)


def queens_watcher(spec, lod=0):
    """The Queen's Watcher: a colossus on her back in the sand, hands folded on her breast, looking where the queen told her to.
    Her robe falls in folds one can walk up, and her crown is the kingdom's sun."""
    m, rnd = _begin(spec, lod)
    stone, dark, gilt, teal = P.flat('#cfae74', name='duneQueen', bands=True), _dark(), P.flat(GILT, name='duneGilt'), _paint(TEAL)
    n = (48, 24, 12)[lod]

    def folds(x, off):  # the robe, gathered at the girdle and let go to the hem; and her breast
        deep = max(0.0, min(1.0, (x - 2) / 12))
        return 0.75 * deep * math.cos(off * 1.1 + 0.5 * math.sin(x * 0.16)) + 0.9 * math.exp(-((x + 9) / 3.2) ** 2 - ((abs(off) - 3.4) / 2.6) ** 2)
    body = F.Limb((-16.5, 0, 2.4, 2.1, 2.2, 2.0), (-14.5, 0, 2.3, 4.0, 3.0, 2.1), (-12, 0, 2.2, 7.8, 4.2, 2.3), (-8, 0, 2.2, 8.2, 5.0, 2.3), (-2, 0, 2.0, 6.3, 4.4, 2.3), (2, 0, 1.9, 6.4, 4.4, 2.3),
                  (9, 0, 1.6, 8.2, 4.6, 2.3), (20, 0, 1.0, 8.6, 4.2, 2.4), (30, 0, 0.4, 8.2, 3.7, 2.5), (35, 0, -0.4, 7.6, 2.9, 2.5), (37.5, 0, -1.6, 6.6, 1.4, 2.4), bump=folds)
    F._skin(m, body, [(x, 0) for x in F._spread(-16.5, 37.5, (0.9, 2.2, 6)[lod])], stone, n)

    def band(a, b, grow, mat):
        F._skin(m, body, [(a, -0.3), (a, grow), (b, grow), (b, -0.3)], mat, n, smooth=False)
    if lod < 2:
        band(0.4, 2.0, 0.2, gilt)  # her girdle, and the hem
        band(27.4, 28.2, 0.2, gilt)
        band(29.2, 30.6, 0.14, teal)
        for r, c in ((4.6, gilt), (3.5, teal)):  # her collar
            m.tube([(tuple(body.top(-14.2 + r * math.sin(a) * 0.95, 1.4 * r * math.cos(a), 0.12)), 0.34) for a in (math.pi * i / 16 for i in range(17))], c, n=4)
    for s in (-1, 1):  # the arms: down from the shoulder, and the forearm laid across
        arm = [((-11.6, s * 7.6, 3.4), 2.0), ((-7, s * 8.9, 3.4), 2.0), ((-2.6, s * 9.0, 3.8), 1.8), ((-0.8, s * 8.2, 5.0), 1.7), ((-2.2, s * 5.4, 6.5), 1.45), ((-4.2, s * 2.6, 7.6 + 0.4 * s), 1.2), ((-5.0, s * 0.6, 7.9 + 0.5 * s), 1.05), ((-5.6, s * -1.6, 7.9 + 0.5 * s), 0.7)]
        m.tube(arm, stone, n=(14, 9, 6)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        if lod < 2:
            d = (Vector(arm[4][0]) - Vector(arm[5][0])).normalized()
            for at, r in (((-3.9, s * 3.0, 7.4 + 0.4 * s), 1.42), ((-2.6, s * 4.8, 6.8 + 0.2 * s), 1.6)):
                m.tube([(tuple(Vector(at) - d * 0.3), r), (tuple(Vector(at) + d * 0.3), r)], gilt, n=12, smooth=False, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        # her feet, out of the hem
        m.tube([((35.5, s * 3.0, 0.6), 1.9), ((38.0, s * 3.1, 1.8), 1.7), ((39.2, s * 3.2, 3.6), 1.25), ((39.4, s * 3.2, 4.8), 0.8)], stone, n=(12, 8, 5)[lod], smooth=True, cap_end=True, side_ref=(0, 1, 0))
    head = (-21.0, 0, 3.5)
    F._face(m, head, (6.0, 4.5, 4.6), stone, dark, lod, 0.62)
    H = Vector(head)
    back, k = Matrix.Translation(H) @ Matrix.Rotation(-math.pi / 2, 4, 'Y'), (30, 16, 9)[lod]
    m.lathe([(0.0, 7.0), (3.0, 6.7), (4.6, 5.4), (5.0, 3.4), (5.1, 2.2)], dark, n=k, smooth=True, M=back)
    m.lathe([(4.7, 2.0), (5.35, 2.0), (5.5, 2.9), (5.2, 3.6), (4.5, 3.6)], gilt, n=k, smooth=False, M=back)
    strips = 7 if lod < 2 else 3
    for s in (-1, 1):  # her veil, down past her shoulders on either side, in folds
        for q in range(strips):
            o0, o1 = 4.3 + 3.4 * q / strips, 4.3 + 3.4 * (q + 1) / strips
            v = [(x, s * (o + 0.06 * (x + 24)), max(0.3, 3.6 - 0.9 * (o - 4.3)) + 0.25 * math.sin((x + 25) * 0.4) + (0.22 if (o == o0) == (q % 2 == 0) else 0)) for x in (-24.0, -20.5, -17.0, -13.6) for o in (o0, o1)]
            m.add(v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(3)], dark if q % 2 else stone, smooth=False, hint=(0, s * 0.6, 1))
    if lod < 2:  # the seven leaves of her crown
        for i in range(7):
            a = math.radians(-20 + 220 * i / 6)
            out, over = Vector((0, math.cos(a), math.sin(a))), Vector((0, -math.sin(a), math.cos(a)))
            o, tall = H + Vector((-2.7, 0, 0)) + out * 4.9, 2.6 if i % 2 else 3.4
            m.add([tuple(o - over * 0.85), tuple(o + out * tall * 0.55 - over), tuple(o + out * tall), tuple(o + out * tall * 0.55 + over), tuple(o + over * 0.85), tuple(o + Vector((0.5, 0, 0)) + out * tall * 0.4)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (0, 1, 2, 3, 4)], gilt, smooth=False)
    sun = Matrix.Translation(H + Vector((-8.6, 0, 0.4))) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')  # the kingdom's sun, stood up behind her crown
    m.lathe([(0, -0.35), (3.9, -0.35), (4.1, 0), (3.9, 0.35), (0, 0.35)], gilt, n=k, smooth=False, M=sun)
    if lod < 2:
        m.lathe([(2.6, -0.5), (3.0, -0.5), (3.0, 0.5), (2.6, 0.5)], teal, n=k, smooth=False, loop=True, M=sun)
        for x, y, r in ((6, 11, 8.5), (22, -11.5, 9.5), (-9, -12.5, 6.5), (-24, 8, 6)):
            _drift(m, (x, y, 0), r, 2.4, lod, x)
    R._rubble(m, rnd, [(rnd.uniform(-28, 40), rnd.choice((-1, 1)) * rnd.uniform(11, 15.5), rnd.uniform(0.5, 1.5)) for _ in range(16)], stone, lod)
    verts, faces = [], []
    if lod == 0:
        v, f = F._rings(body, [(x, 0.0) for x in F._spread(-16.5, 37.5, 1.8)], 28)
        verts, faces = [tuple(p) for p in v], [tuple(reversed(q)) for q in f]
    cols = [((-27.5, -4.4, -1), (-15.5, 4.4, 8.2)), ((-30.6, -4.0, -1), (-28.8, 4.0, 7.9)), ((-6.6, -6.0, 4), (-1.2, 6.0, 8.6)), ((35.5, -5.2, -1), (40.0, 5.2, 5.2)), ((-12, 6.4, -1), (-0.5, 10.4, 5.2)), ((-12, -10.4, -1), (-0.5, -6.4, 5.2))]
    model, sockets = L._out(m, cols, 12)
    sockets['mesh'] = (verts, faces)
    return model, sockets


def kings_dial(spec, lod=0):
    """The Dead King's Sundial: a floor of pale stone with the hours cut round it, twelve standing stones, and a leaning blade of
    rock to throw the shadow. At noon it points at nothing."""
    m, rnd = _begin(spec, lod)
    cols, block, pale, dark, gilt = [], _block(), _pale(), _dark(), P.flat(GILT, name='duneGilt')
    n = (40, 20, 12)[lod]
    sect._round(m, 10.5, -2.0, 0.34, block, lod, pale)
    cols += sect._round_cols(10.5, -2.0, 0.34)
    if lod < 2:
        for r0, r1, c in ((8.6, 9.0, dark), (5.2, 5.5, gilt), (2.6, 2.8, dark)):
            m.lathe([(r0, 0.345), (r0, 0.37), (r1, 0.37), (r1, 0.345)], c, n=n, smooth=False)
        hours = 24 if lod == 0 else 12
        for k in range(hours):
            m.box((-0.07, 5.6, 0.34), (0.07, 8.5 if k % 2 == 0 else 6.6, 0.365), dark, M=Matrix.Rotation(2 * math.pi * k / hours, 4, 'Z'))
    for k in range(12):
        a, h = 2 * math.pi * (k + 0.5) / 12, rnd.uniform(2.2, 3.4)
        x, y = 10.0 * math.cos(a), 10.0 * math.sin(a)
        if k in (4, 9):  # down
            m.box((-0.5, -0.32, 0), (0.5, 0.32, h), block, M=Matrix.Translation((x * 1.05, y * 1.05, 0.5)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.radians(82), 4, 'Y'))
            continue
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z') @ Matrix.Rotation(rnd.uniform(-0.06, 0.06), 4, 'X')
        m.taper((0, 0), -0.8, 0.34 + h, (1.3, 0.75), (0.95, 0.55), block, M=M)
        if lod < 2:
            m.box((-0.3, 0.3, h * 0.6), (0.3, 0.4, h * 0.6 + 0.6), gilt, M=M)
        cols.append(((x - 0.6, y - 0.6, -0.5), (x + 0.6, y + 0.6, h)))
    # The blade: a wedge leaning out over the floor.
    v = [(-0.8, 3.6, -1.5), (0.8, 3.6, -1.5), (0.8, -0.6, -1.5), (-0.8, -0.6, -1.5), (-0.28, -3.6, 11.0), (0.28, -3.6, 11.0), (0.28, -4.3, 10.8), (-0.28, -4.3, 10.8)]
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], pale, smooth=False, hint=lambda c: Vector((c.x, c.y - (1.5 - 0.42 * c.z), 0.02)))
    if lod < 2:
        m.add([(-0.3, -3.55, 11.02), (0.3, -3.55, 11.02), (0.3, -4.35, 10.82), (-0.3, -4.35, 10.82), (0, -4.3, 12.4)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], gilt, smooth=False, hint=lambda c: c - Vector((0, -4, 11)))
    for k in range(4):
        y = 1.5 - 0.42 * (2.5 * k + 1)
        cols.append(((-0.8, y - 1.9 + 0.3 * k, -1 + 2.8 * k), (0.8, y + 1.9 - 0.3 * k, 1.8 + 2.8 * k)))
    _drift(m, (8.8, 7.2, 0), 6.5, 1.5, lod, 2.0)
    return L._out(m, cols, 12)


def buried_caravan(spec, lod=0):
    """The Caravan That Arrived: five wagons in good order, drawn up for the night, with the sand up to their beds and the cloth
    still bright where it was under it."""
    m, rnd = _begin(spec, lod)
    cols, wood, dark = [], P.flat('#7d5b3c', name='duneWood'), G.dot('#4b3526')
    cloths = (RED, TEAL, '#c99b3e', '#6d4a78', '#b9a98a')
    ribs = 5 if lod < 2 else 3
    for k, (x, y, turn, deep) in enumerate(((-8.4, -2.6, 12, 0.3), (-4.2, 2.2, -6, 0.75), (0.8, -2.4, 4, 0.45), (5.2, 2.4, 14, 0.95), (9.2, -2.0, -10, 0.6))):
        M = Matrix.Translation((x, y, -deep)) @ kit.rot_z(turn) @ Matrix.Rotation(rnd.uniform(-0.08, 0.1), 4, 'Y') @ Matrix.Rotation(rnd.uniform(-0.06, 0.06), 4, 'X')
        m.box((-1.15, -2.3, 1.0), (1.15, 2.3, 1.2), wood, M=M)
        for s in (-1, 1):
            m.box((s * 1.15 - 0.06, -2.3, 1.2), (s * 1.15 + 0.06, 2.3, 1.75), wood, M=M)
            if lod < 2:
                for wy in (-1.45, 1.45):
                    P.wheel(m, M @ Matrix.Translation((s * 1.42, wy, 0.85)) @ kit.rot_z(90), 0.85, dark, spokes=10 if lod == 0 else 6)
            m.strut(tuple(M @ Vector((s * 0.5, -2.3, 1.0))), tuple(M @ Vector((s * 0.4, -4.6, 0.55))), 0.1, 0.1, wood)

        def tilt(u, v, M=M, long_=3.0 if k in (1, 4) else 4.5):  # the cloth over it: a half round on hoops, sagging between them
            a = math.pi * u
            sag = 0.12 * abs(math.sin(math.pi * v * (ribs - 1)))
            return M @ Vector((-1.18 * math.cos(a), -2.25 + long_ * v, 1.7 + (1.55 - sag) * math.sin(a)))
        market._sheet(m, [market.cloth(cloths[k])], tilt, 10 if lod == 0 else 5, 12 if lod == 0 else 4, up=Vector((0, 0, 1)))
        if lod == 0:
            for j in range(ribs):
                v = -2.25 + 4.5 * j / (ribs - 1)
                m.tube([(tuple(M @ Vector((-1.2 * math.cos(math.pi * i / 8), v, 1.68 + 1.58 * math.sin(math.pi * i / 8)))), 0.045) for i in range(9)], dark, n=4)
        cols.append(((x - 1.6, y - 2.4, -1), (x + 1.6, y + 2.4, 2.9 - deep)))
        _drift(m, (x + 1.2, y + 1.0, -0.05), 3.4, 1.15, lod, k)
    if lod < 2:
        for k in range(9):
            at = (rnd.uniform(-9, 9), rnd.uniform(-6.2, -4.6), -0.2)
            if k % 3:
                P.jar(m, at, rnd.uniform(0.7, 1.0))
            else:
                P.basket(m, at, r=0.35, h=0.45)
        R._flag(m, {'X': wood, 'Z': wood}, (-11.6, 0.5), 5.4, 1.5, 2.6, RED, lod)
    cols.append(((-11.8, 0.3, 0), (-11.4, 0.7, 5.4)))
    return L._out(m, cols, 6)


def tomb_mouth(spec, lod=0):
    """A tomb mouth that only shows at noon: a black doorway in a hump of sand, three studs of old paint on its lintel."""
    m, rnd = _begin(spec, lod)
    cols, block, pale, black = [], _block(), _pale(), P.flat('#171312', name='duneBlack')
    _battered(m, cols, -5.5, 5.5, 0.5, 8.5, -2.0, 4.6, 0.12, block)
    for s in (-1, 1):
        _solid(m, cols, (min(s * 1.7, s * 2.9), -1.6, -2), (max(s * 1.7, s * 2.9), 1.6, 3.5), pale)
        _solid(m, cols, (min(s * 2.9, s * 3.7), -6.6, -2), (max(s * 2.9, s * 3.7), 0.6, 1.3), block)
    _solid(m, cols, (-3.2, -1.8, 3.5), (3.2, 1.6, 4.7), pale)
    m.box((-1.7, 0.9, -0.5), (1.7, 1.2, 3.5), black)
    cols.append(((-1.7, 0.8, -0.5), (1.7, 1.4, 3.5)))
    if lod < 2:
        for k in range(3):
            x = -1.9 + 1.9 * k
            P.ball(m, (x, -1.84, 4.1), 0.42, _paint(TEAL if k == 1 else RED), n=10, rings=5, squash=(1, 0.3, 1))
            P.ball(m, (x, -1.95, 4.1), 0.2, black, n=8, rings=4, squash=(1, 0.35, 1))
        for k in range(5):  # what people have left, hoping
            P.jar(m, (-2.2 + 1.1 * k + rnd.uniform(-0.2, 0.2), -7.4 + rnd.uniform(-0.4, 0.4), 0), rnd.uniform(0.5, 0.8))
    _drift(m, (-5.5, 4.5, 0), 7.0, 4.2, lod, 1.0, 0.95)
    _drift(m, (5.8, 5.0, 0), 7.2, 4.4, lod, 3.0, 0.95)
    _drift(m, (0, 9.5, 0), 8.5, 4.9, lod, 5.0, 0.7)
    return L._out(m, cols, 6)


def sand_columns(spec, lod=0):
    """A street of columns nobody has dug out: some to their heads, some to their knees."""
    m, rnd = _begin(spec, lod)
    cols, block, pale = [], _block(), _pale()
    for y, row in ((-2.9, (6.6, 6.6, 3.0, 1.4)), (2.9, (2.0, 6.4, 6.6, 0.9))):
        for k, h in enumerate(row):
            _pillar(m, cols, rnd, -7.2 + 4.8 * k, y, h, 0.75, lod, whole=h > 6, lean=0 if h > 6 else rnd.uniform(-0.09, 0.09))
    for x0, x1, y in ((-8.3, -1.3, -2.9), (-3.5, 3.5, 2.9)):
        _solid(m, cols, (x0, y - 0.8, 7.72), (x1, y + 0.8, 8.7), block)
        m.box((x0 - 0.2, y - 1.0, 8.7), (x1 + 0.2, y + 1.0, 9.1), pale)
    _drift(m, (4.5, -2.2, 0), 4.8, 1.2, lod, 1.0)
    _drift(m, (-6.5, 3.4, 0), 4.5, 1.3, lod, 2.0)
    R._rubble(m, rnd, [(rnd.uniform(-8, 9), rnd.uniform(-4.5, 4.5), rnd.uniform(0.4, 1.2)) for _ in range(9)], block, lod)
    return L._out(m, cols, 9.5)


def red_crag(spec, lod=0):
    """Red rock standing out of the sand: one, or a family of them."""
    m, rnd = _begin(spec, lod)
    cols = []
    for x, y, hx, hy, h in spec['rocks']:
        _crag(m, cols, rnd, (x, y), (hx, hy), h, lod)
        _drift(m, (x + hx * 0.6, y - hy * 0.7, 0), hx, 1.4, lod, x)
    return L._out(m, cols, max(q[4] for q in spec['rocks']) + 1)


def rock_window(spec, lod=0):
    """A natural arch in the red rock, big enough for the caravan road to have been tempted through it."""
    m, rnd = _begin(spec, lod)
    cols, mats = [], _beds()
    _crag(m, cols, rnd, (-11.5, 0), (6.0, 5.2), 13.5, lod)
    _crag(m, cols, rnd, (11.5, 0.5), (5.4, 5.0), 12.5, lod)
    n, rows = (12, 8, 6)[lod], (12, 8, 5)[lod]

    def skin(i, j):
        t, a = j / rows, 2 * math.pi * i / n
        c = Vector((-10.5 + 21 * t, 0.4 * t, 9.4 + 2.6 * math.sin(math.pi * t)))
        w = (2.3 + 1.9 * (2 * t - 1) ** 2) * (1 + 0.16 * noise.noise(Vector((2 * math.cos(a) + 7.3, 2 * math.sin(a), 4 * t))))
        return tuple(c + Vector((0, w * 1.15 * math.cos(a), 0.85 * w * math.sin(a))))
    v = [skin(i, j) for j in range(rows + 1) for i in range(n)]
    for k in range(3):
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n) if i * 3 // n == k]
        m.add(v, f, mats[(1, 0, 2)[k]], smooth=False, hint=lambda c: Vector((0, c.y, c.z - 11)))
    cols.append(((-7.5, -2.4, 9.2), (7.5, 2.6, 13.0)))
    _drift(m, (-10.0, -4.2, 0), 6.5, 1.8, lod, 1.0)
    return L._out(m, cols, 15)


# -- Ninewells --------------------------------------------------------------------------------------------------------

def sun_pagoda(spec, lod=0):
    """The Sun Pagoda of Ninewells: four broad gold roofs, on a round of pale stone. Caravans steer for it."""
    look, m, _ = frost._begin(spec, lod)
    S, cols, z = L.Stones(True), [], 1.5
    sect._round(m, 8.2, -3.0, z, _block(), lod, _pale())
    cols += sect._round_cols(8.2, -3.0, z)
    frost._flight(m, S, cols, -8.0, 0, z, 3.4)
    half, end = 4.6, z
    for k in range(4):
        tall = 3.6 if k == 0 else 2.5
        xs, ys = L._storey(m, look, S, (0, 0), (half, half), 3, 3, end, tall, lod, door=k == 0, r=0.17, solid=True)
        L._eaves(m, look, xs, ys, end + tall - 0.3, lod, n=2, reach=0.6)
        cols.append(((-half, -half, end), (half, half, end + tall)))
        last, nxt = k == 3, half - 0.75
        end = L._hip(m, look, (0, 0), (half, half), end + tall, 1.7, 2.9 if last else 1.15, lod, top=None if last else (nxt + 0.12, nxt + 0.12), lift=0.7, horn=1.1, ball=False)
        half = nxt
    m.lathe([(0.5, 0), (0.2, 0.5), (0.5, 0.9), (0.16, 1.35), (0.38, 1.75), (0.12, 2.1), (0.28, 2.4), (0.05, 2.75), (0, 4.2)], P.flat('#d0a03a', name='duneSpire'), n=12 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((0, 0, end - 0.35)))
    if lod < 2:
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.lantern(m, (sx * 5.6, sy * 5.6, z + 3.0), r=0.34, paper=kits.LANTERN_RED)
    return L._out(m, cols, end + 3.8)


def nine_well(spec, lod=0):
    """One of the nine wells the town is named for: a round kerb of pale stone, a red frame with its own small roof, a trough."""
    look, m, _ = frost._begin(spec, lod)
    cols, pale, block = [], _pale(), _block()
    sect._round(m, 3.4, -1.2, 0.18, block, lod, pale)
    cols += sect._round_cols(3.4, -1.2, 0.18)
    m.lathe([(1.25, 0.18), (1.25, 0.95), (0.85, 0.95), (0.85, -0.2)], pale, n=14 if lod == 0 else 8, smooth=False)
    m.lathe([(0, 0.3), (0.86, 0.3)], P.flat('#2c6f73', name='duneWater'), n=12 if lod == 0 else 7, smooth=False, hint=(0, 0, 1))
    cols.append(((-1.2, -1.2, 0), (1.2, 1.2, 0.95)))
    post, wood = P.flat('#8f3527', name='duneRedPost'), P.flat('#7d5b3c', name='duneWood')
    for x in (-1.75, 1.75):
        for y in (-1.25, 1.25):
            m.lathe([(0.11, 0.18), (0.1, 3.0)], post, n=8 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
            cols.append(((x - 0.12, y - 0.12, 0), (x + 0.12, y + 0.12, 3.0)))
    L._hip(m, look, (0, 0), (1.8, 1.3), 3.0, 0.7, 1.2, lod, lift=0.4, horn=0.6, ball=False)
    if lod < 2:
        m.lathe([(0, -1.75), (0.14, -1.75), (0.14, 1.75), (0, 1.75)], wood, n=8, smooth=False, M=Matrix.Translation((0, 0, 2.2)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        m.strut((0, 0, 2.1), (0, 0, 1.3), 0.03, 0.03, wood)
        m.lathe([(0.16, 0), (0.22, 0.34), (0.19, 0.34), (0.14, 0.04)], wood, n=8, smooth=False, M=Matrix.Translation((0, 0, 0.98)))
        m.box((-1.0, -3.0, 0.18), (1.0, -2.4, 0.62), block)
    return L._out(m, cols, 5)


BUILDINGS = [
    ('buriedCourt', 68.0, 50.0, {'land': 'buriedCourt'}),
    ('halfBuriedGate', 24.0, 22.0, {'land': 'halfBuriedGate'}),
    ('queensWatcher', 74.0, 34.0, {'land': 'queensWatcher'}),
    ('kingsDial', 25.0, 25.0, {'land': 'kingsDial'}),
    ('buriedCaravan', 27.0, 14.0, {'land': 'buriedCaravan'}),
    ('tombMouth', 24.0, 22.0, {'land': 'tombMouth'}),
    ('sandColumns', 20.0, 9.0, {'land': 'sandColumns'}),
    ('redCragA', 26.0, 20.0, {'land': 'redCrag', 'rocks': [(-1, 0, 11, 8.5, 15.0)]}),
    ('redCragB', 34.0, 24.0, {'land': 'redCrag', 'rocks': [(-8, 2, 8, 7, 12.0), (7.5, -3, 6.5, 6, 7.5), (9, 6.5, 4, 3.5, 4.0)]}),
    ('redCragC', 14.0, 12.0, {'land': 'redCrag', 'rocks': [(0, 0, 5.5, 4.5, 5.5)]}),
    ('rockWindow', 38.0, 14.0, {'land': 'rockWindow'}),
    ('sunPagoda', 18.0, 20.0, {'land': 'sunPagoda', **GOLD}),
    ('nineWell', 7.0, 7.0, {'land': 'nineWell'}),
]
L.RECIPES.update({'buriedCourt': buried_court, 'halfBuriedGate': half_buried_gate, 'queensWatcher': queens_watcher, 'kingsDial': kings_dial, 'buriedCaravan': buried_caravan,
                  'tombMouth': tomb_mouth, 'sandColumns': sand_columns, 'redCrag': red_crag, 'rockWindow': rock_window, 'sunPagoda': sun_pagoda, 'nineWell': nine_well})
