"""The Mirage Sands' own: the buried court's face in its rock, the gate with the desert up to its shoulders, the queen's
watcher lying where it fell, the dead king's sundial, the caravan that arrived, a tomb mouth, the golden pagoda of Ninewells,
and the columns and red rocks that stand out of the sand.
Unity puts them out by the region's plan (Regions/mirageSands.json); the bazaar's awnings and the walls come from redland.py.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. The watcher also hands over a 'mesh'.
"""
import math
import random

from mathutils import Matrix, Vector, noise

import kit
import kits
import parts as P
import landmarks as L
import sect
import gathering as G
import market
import memorial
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


CLIFF = ('#bd9a62', '#ab8752', '#cdae78')  # the cliff the court is cut into: the sand's own stone


def _crag(m, cols, rnd, at, half, tall, lod, foot=-2.0, tones=('#b27650', '#a1674a', '#c08a5e')):
    """A red sandstone outcrop: beds of rock one on another, some standing out and some cut back, its top nearly flat."""
    mats = _beds(tones)
    n, beds = (26, 14, 8)[lod], (8, 5, 3)[lod]
    rnd = random.Random(rnd.randint(0, 9999))
    seed = Vector((rnd.uniform(-40, 40), rnd.uniform(-40, 40), 0))
    lean = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0)).normalized() * 0.05  # the whole rock's beds dip one way
    ring = [2 * math.pi * i / n for i in range(n)]
    cuts = [0.0]  # beds of their own thickness, thick and thin by turns
    for j in range(beds):
        cuts.append(cuts[-1] + (1.35 if j % 2 == 0 else 0.6) * rnd.uniform(0.75, 1.25))

    def row(w, z, own, rough=0.0):  # one line round a bed: the rock's own outline, and this bed's own difference from it
        out = []
        for a in ring:
            d = Vector((math.cos(a), math.sin(a), 0))
            gully = max(0.0, 0.3 - abs(noise.noise(d * 2.6 + seed + Vector((0, 0, 9))))) / 0.3  # clefts that run down through every bed
            k = 1.03 + 0.24 * noise.noise(d * 1.6 + seed) - 0.13 * gully ** 2 + 0.07 * noise.noise(d * 2.2 + seed + own) + 0.06 * noise.noise(d * 7.0 + seed + own)
            p = Vector((half[0] * w * k * d.x, half[1] * w * k * d.y, 0))
            up = min(1.0, max(0.0, z / tall)) * (p.dot(lean) + 0.5 * noise.noise(p * 0.5 + own)) + rough * noise.noise(p * 0.8 - own)
            out.append((at[0] + p.x, at[1] + p.y, min(z + up, tall + 0.35)))
        return out
    for j in range(beds):
        z0, z1 = (foot + (tall - foot) * cuts[j + q] / cuts[-1] for q in (0, 1))
        own = Vector((0, 0, 3.7 * j + 1.3))
        thick, soft, last = z1 - z0, j % 2, j == beds - 1
        w = 1.08 - 0.34 * max(0, z0) / tall - (0.045 if soft else 0) + rnd.uniform(-0.035, 0.035)  # the soft beds are worn back
        low = z0 - (0.3 if j else 0)  # each stands a little way down in the one below, so no light shows between
        rows = [row(w - 0.005, low, own), row(w, z0 + 0.45 * thick, own), row(w - 0.02, z1 - min(0.18, 0.2 * thick), own), row(w - 0.05, z1, own, 1.1 if last else 0.12)]
        if lod == 2:
            rows = [rows[0], rows[3]]
        v = [p for r in rows for p in r]
        f = [(q * n + i, q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n, (q + 1) * n + i) for q in range(len(rows) - 1) for i in range(n)]
        m.add(v, f, mats[(0, 1, 0, 2, 1)[j % 5]], smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.1)))
        # its top: a ring of broken ground inside the edge and a point in the middle, never one flat lid
        rim, mid = rows[-1], row((w - 0.05) * 0.55, z1 + (0.15 if last else 0.0), own + Vector((5, 0, 0)), 1.6 if last else 0.1)
        top = rim + mid + [(at[0], at[1], z1 - (0.25 if last else 0))]
        m.add(top, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], mats[2], smooth=False, hint=(0, 0, 1))
    for wx, wy, up in ((0.66, 0.66, 0.98), (0.92, 0.42, 0.6), (0.42, 0.92, 0.6)):
        cols.append(((at[0] - half[0] * wx, at[1] - half[1] * wy, foot), (at[0] + half[0] * wx, at[1] + half[1] * wy, tall * up)))


def _beds(tones=('#b27650', '#a1674a', '#c08a5e')):
    # Sandstone in three tones, painted plain with a deep grain. Never P.stone here: its blocks and joints read as brickwork.
    # The beds' own shapes (_crag) are what make it rock.
    return [P.flat(c, name='duneRock' + 'ABT'[k] + c[1:], scale=2.0, depth=0.3, bands=k < 2) for k, c in enumerate(tones)]


def _pillar(m, cols, rnd, x, y, h, r, lod, whole=True, lean=0.0):
    """A column of the old kingdom: round, on a lotus foot, and on its head the square block that carries a bracket's two arms."""
    n, stone = (12, 8, 5)[lod], _pale()
    M = Matrix.Translation((x, y, 0)) @ kit.rot_z(rnd.uniform(0, 360) if not whole else 0) @ Matrix.Rotation(lean, 4, 'X')
    m.box((-r * 1.6, -r * 1.6, -1.5), (r * 1.6, r * 1.6, 0.2), stone, M=M, skip=('bottom',))
    m.lathe([(r * 1.5, 0.2), (r * 1.55, 0.32), (r * 1.25, 0.6), (r * 1.02, 0.66)], stone, n=n, smooth=False, M=M)
    m.lathe([(r * 1.02, 0.6), (r * 0.9, h)], _block(), n=n, smooth=lod == 0, M=M)
    if whole:
        m.taper((0, 0), h, h + 0.5, (r * 1.7, r * 1.7), (r * 2.4, r * 2.4), stone, M=M)
        m.box((-r * 2.3, -r * 0.55, h + 0.5), (r * 2.3, r * 0.55, h + 0.85), stone, M=M)
        for s in (-1, 1) if lod < 2 else ():
            m.box((s * r * 1.75 - r * 0.5, -r * 0.7, h + 0.85), (s * r * 1.75 + r * 0.5, r * 0.7, h + 1.15), stone, M=M)
        m.box((-r * 0.6, -r * 0.7, h + 0.85), (r * 0.6, r * 0.7, h + 1.15), stone, M=M)
    else:
        m.lathe([(r * 0.9, h), (r * 0.5, h + 0.35), (0, h + 0.2)], stone, n=n, smooth=False, M=M)
    cols.append(((x - r, y - r, -1.5), (x + r, y + r, h + (1.1 if whole else 0))))


def _sign(m, at, wide, lod):
    """The kingdom's sign, over its doors: a framed stone, and cut in it the sun with a cloud curling on either hand."""
    if lod == 2:
        return
    x, y, z = at
    gilt, red, tall = P.flat(GILT, name='duneGilt'), _paint(RED), wide * 0.3
    m.box((x - wide / 2, y - 0.16, z - tall / 2), (x + wide / 2, y + 0.1, z + tall / 2), _pale())
    m.box((x - wide / 2 + 0.16, y - 0.2, z - tall / 2 + 0.16), (x + wide / 2 - 0.16, y, z + tall / 2 - 0.16), red)
    m.lathe([(0, 0), (1, 0), (1, 0.1), (0, 0.1)], gilt, n=16 if lod == 0 else 9, smooth=False, M=Matrix.Translation((x, y - 0.2, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((tall * 0.3, tall * 0.3, 1, 1)))
    for s in (-1, 1) if lod == 0 else ():
        curl = [(x + s * (wide * 0.31 + tall * 0.26 * (1 - 0.8 * t) * math.cos(6.6 * t + 2.6)), y - 0.24, z + tall * 0.26 * (1 - 0.8 * t) * math.sin(6.6 * t + 2.6)) for t in (i / 13 for i in range(14))]
        m.tube([(p, 0.06) for p in curl], gilt, n=4)


def _que(m, at, half, z, lod, reach=1.0, rise=1.5):
    """A gate tower's roof, cut from the same stone as its walls: rows of brackets, then tiles, its corners turned up."""
    look = L._look('#b08a58')
    look.frame = {a: _pale() for a in 'XYZ'}
    x, y = at
    if lod < 2:
        k = max(2, round(half[0] * 2 / 1.5))
        for i in range(k + 1):
            px = x - half[0] + 2 * half[0] * i / k
            for s in (-1, 1):
                m.taper((px, y + s * (half[1] + reach * 0.3)), z - 0.75, z - 0.1, (0.3, reach * 0.5), (0.8, reach * 1.1), _pale())
    return L._hip(m, look, at, half, z, reach, rise, lod, lift=0.5, horn=1.1)


def _battered(m, cols, x0, x1, y0, y1, z0, z1, slope, mat):
    """A block whose sides lean in as they go up, as all that kingdom's walls do."""
    d, steps = slope * (z1 - z0), 3
    m.taper(((x0 + x1) / 2, (y0 + y1) / 2), z0, z1, (x1 - x0, y1 - y0), (x1 - x0 - 2 * d, y1 - y0 - 2 * d), mat)
    for k in range(steps):
        a = d * k / steps
        cols.append(((x0 + a, y0 + a, z0 + (z1 - z0) * k / steps), (x1 - a, y1 - a, z0 + (z1 - z0) * (k + 1) / steps)))


# -- the old kingdom ------------------------------------------------------------------------------------------------

def _lion(m, cols, at, lod, way):
    """A guardian lion as tall as a house, sitting up at a door as stone lions do: a crown of curls, a forepaw on its ball. The
    wind has had most of its face."""
    stone, dark = P.flat(PALE, name='duneLion', bands=True), _dark()
    x, y = at
    n = (16, 10, 6)[lod]
    few = max(5, n - 5)
    for a, z0, z1 in ((3.0, -1.5, 0.5), (2.5, 0.5, 1.5), (2.8, 1.5, 1.9)):
        m.box((x - a, y - a * 1.35, z0), (x + a, y + a * 1.35, z1), _block() if a == 2.5 else _pale(), skip=('bottom',))
    z = 1.9
    m.tube([((x, y + 2.6, z + 0.9), 1.3), ((x, y + 1.7, z + 1.9), 2.0), ((x, y + 0.6, z + 3.4), 2.0), ((x, y - 0.6, z + 5.0), 1.85), ((x, y - 1.1, z + 6.3), 1.5)], stone, n=n, smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        on = s == way  # the paw on the ball
        foot = (x + s * 1.5, y - 3.0, z + (1.9 if on else 0.45))
        m.tube([((x + s * 1.25, y - 1.3, z + 4.6), 1.0), ((x + s * 1.5, y - 2.1, z + (3.2 if on else 2.6)), 0.75), (foot, 0.66), ((foot[0], foot[1] - 0.7, foot[2] - 0.05), 0.62)], stone, n=few, smooth=True, cap_end=True, side_ref=(1, 0, 0))
        m.tube([((x + s * 1.5, y + 1.9, z + 1.9), 1.35), ((x + s * 1.95, y + 0.7, z + 1.5), 1.2), ((x + s * 1.95, y - 0.3, z + 0.5), 0.6), ((x + s * 1.95, y - 1.2, z + 0.4), 0.5)], stone, n=few, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        if on:
            P.ball(m, (x + s * 1.5, y - 3.2, z + 0.85), 0.9, stone, n=n, rings=6 if lod == 0 else 4)
    h = z + 7.3
    P.ball(m, (x, y - 1.7, h), 1.9, stone, n=n, rings=8 if lod == 0 else 4, squash=(1.05, 0.95, 0.95))
    m.box((x - 1.0, y - 4.0, h - 0.75), (x + 1.0, y - 2.4, h + 0.15), stone)  # a broad square muzzle, the mouth open under it
    m.box((x - 0.85, y - 3.75, h - 1.6), (x + 0.85, y - 2.2, h - 1.2), stone)
    if lod < 2:
        m.box((x - 0.8, y - 3.5, h - 1.22), (x + 0.8, y - 2.3, h - 0.72), dark)
        P.ball(m, (x, y - 4.0, h + 0.1), 0.45, stone, n=8, rings=4, squash=(1.5, 0.7, 0.8))
        rows = ((2.0, -1.9, 13), (2.05, -0.9, 12), (1.7, 0.0, 9)) if lod == 0 else ((2.0, -1.4, 8), (1.8, -0.2, 6))
        for r, dy, many in rows:  # the mane: close rows of snail curls
            for k in range(many):
                a = math.radians(-50 + 280 * k / (many - 1))
                P.ball(m, (x + r * math.cos(a), y + dy, h + 0.15 + r * math.sin(a)), 0.5, stone, n=6, rings=4)
        for s in (-1, 1):
            P.ball(m, (x + s * 0.78, y - 3.25, h + 0.62), 0.36, stone, n=8, rings=4)
            P.ball(m, (x + s * 0.78, y - 3.5, h + 0.62), 0.2, dark, n=6, rings=4)
            m.box((-0.6, -0.25, -0.14), (0.6, 0.35, 0.2), stone, M=Matrix.Translation((x + s * 0.85, y - 3.2, h + 1.05)) @ Matrix.Rotation(s * -0.35, 4, 'Y'))
        m.tube([((x - 1.5, y - 1.2, h - 2.0), 0.16), ((x - 0.8, y - 2.4, h - 2.5), 0.16), ((x + 0.8, y - 2.4, h - 2.5), 0.16), ((x + 1.5, y - 1.2, h - 2.0), 0.16)], dark, n=5)
        P.ball(m, (x, y - 2.65, h - 2.75), 0.36, _paint(GILT), n=8, rings=5)  # the bell on its collar
    cols += [((x - 3.0, y - 4.0, -1.5), (x + 3.0, y + 4.0, 1.9)), ((x - 2.7, y - 3.9, 1.9), (x + 2.7, y + 3.4, 5.4)), ((x - 2.1, y - 4.2, 5.4), (x + 2.1, y + 0.6, 11.4))]


def _official(m, at, tall, lod):
    """One of the stone courtiers who stand along a tomb's way: long robe, hands in his sleeves, a winged cap."""
    x, y, z = at
    s, stone, n = tall / 6.6, _pale(), 10 if lod == 0 else 6
    M = Matrix.Translation((x, y, z)) @ Matrix.Diagonal((s, s * 0.72, s, 1))
    m.lathe([(1.15, 0), (0.9, 1.4), (0.82, 3.2), (1.05, 4.5), (0.8, 5.0), (0.34, 5.15), (0, 5.2)], stone, n=n, smooth=lod == 0, M=M)
    P.ball(m, (0, 0, 5.6), 0.55, stone, n=n, rings=6, squash=(0.9, 1.1, 1.1), M=M)
    m.box((-0.62, -0.7, 5.95), (0.62, 0.7, 6.25), stone, M=M)
    m.box((-0.45, -0.2, 6.25), (0.45, 0.7, 6.75), stone, M=M)
    if lod == 0:
        for q in (-1, 1):
            m.box((q * 1.0 - 0.5, -0.05, 6.1), (q * 1.0 + 0.5, 0.1, 6.25), stone, M=M)
            m.strut(tuple(M @ Vector((q * 1.0, -0.2, 4.2))), tuple(M @ Vector((q * 0.2, -1.15, 3.3))), 0.6 * s, 0.6 * s, stone)
        m.box((-0.6, -1.5, 1.7), (0.6, -0.95, 3.4), stone, M=M)  # the sleeves, hanging together


def buried_court(spec, lod=0):
    """The Buried Court: a temple's whole face, cut into the red rock and half given back to it. Two leaning gate towers
    under roofs of cut stone, an arched way a cart would be lost in, stone courtiers in their niches, and a lion on either hand."""
    m, rnd = _begin(spec, lod)
    cols, block, pale, dark = [], _block(), _pale(), _dark()
    for s in (-1, 1):
        a, b = (3.6, 16.0) if s > 0 else (-16.0, -3.6)
        _battered(m, cols, a, b, -4.5, 5.0, -2.0, 15.5, 0.09, block)
        _que(m, ((a + b) / 2, 0.25), ((b - a) / 2 - 1.6, 3.2), 15.5, lod, reach=1.7, rise=2.6)
        if lod == 2:
            continue
        for k in range(2):  # courtiers in their niches, worn to the knees
            x = s * (7.1 + 5.0 * k)
            m.box((x - 1.35, -4.35, 2.2), (x + 1.35, -3.6, 8.3), dark)
            m.lathe([(0, 0), (1.35, 0), (1.35, 0.5), (0, 0.5)], dark, n=14 if lod == 0 else 8, smooth=False, M=Matrix.Translation((x, -3.75, 8.3)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
            _official(m, (x, -4.35, 2.2), 6.6, lod)
            m.lathe([(0.95, 2.4), (0.8, 5.2), (0.95, 6.4), (0.4, 7.2), (0.5, 7.6), (0.52, 8.2), (0.25, 8.8), (0, 8.9)], pale, n=10 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((x, -4.15, 0)) @ Matrix.Diagonal((1, 0.6, 1, 1)))
        for z, c in ((10.9, RED), (11.6, GILT)):
            lean = 0.09 * (z + 2)
            m.box((a + lean - 0.1, -4.5 + lean - 0.14, z), (b - lean + 0.1, -4.0 + lean, z + (0.5 if c == RED else 0.16)), _paint(c))
    # The doorway: jambs, lintel, the sign over it, and a hall going back into the rock.
    A = type('Cut', (), {'face': block, 'dressed': pale, 'dark': dark})
    L._arch(m, A, 3.0, 5.2, 12.6, -3.6, 4.6, lod)
    cols.append(((-3.9, -3.6, 8.2), (3.9, 4.6, 12.6)))
    for s in (-1, 1):
        m.box((min(s * 3.0, s * 3.9), -3.6, 8.2), (max(s * 3.0, s * 3.9), 4.6, 12.6), block)
    _que(m, (0, 0.4), (3.5, 3.8), 12.6, lod, reach=1.5, rise=2.2)
    _sign(m, (0, -3.66, 10.2), 5.4, lod)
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
    _crag(m, cols, rnd, (-23.0, 5.5), (10.5, 9.0), 17.5, lod, tones=CLIFF)
    _crag(m, cols, rnd, (23.5, 6.0), (10.5, 9.5), 15.0, lod, tones=CLIFF)
    _crag(m, cols, rnd, (0.0, 18.0), (24.0, 7.5), 19.5, lod, tones=CLIFF)
    for s in (-1, 1):
        _lion(m, cols, (s * 9.6, -11.6), lod, s)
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
            _que(m, ((a + b) / 2, 0), ((b - a) / 2 - 0.9, 1.7), tall, lod, reach=1.1, rise=1.6)
        else:  # the one that has lost its head
            R._jagged(m, cols, rnd, (a + 0.7, 0), (b - 0.6, 0), tall, (1.1, 0.5, 1.5, 0.7), block, t=1.7)
    _solid(m, cols, (-3.4, -2.2, 2.9), (3.4, 2.2, 4.9), block)
    m.box((-3.7, -2.5, 4.9), (3.7, 2.5, 5.3), pale)
    _sign(m, (0, -2.26, 3.95), 4.4, lod)
    if lod < 2:
        for k in range(6):  # the ends of rafters that were stone too
            for y in (-2.6, 2.6):
                m.box((-3.3 + 1.2 * k, y - 0.35, 5.3), (-2.85 + 1.2 * k, y + 0.35, 5.6), pale)
    _drift(m, (-7.6, -2.0, 0), 6.2, 2.5, lod, 1.0)
    _drift(m, (8.4, 2.6, 0), 6.5, 3.0, lod, 2.0)
    _drift(m, (-5.5, 3.6, 0), 5.0, 1.6, lod, 4.0)
    for x, y, h in ((-5.2, -8.5, 2.2), (5.2, -8.5, 3.2), (-5.2, -13.5, 3.4), (5.2, -13.5, 1.2)):
        _pillar(m, cols, rnd, x, y, h, 0.7, lod, whole=h > 3, lean=rnd.uniform(-0.05, 0.05))
    R._rubble(m, rnd, [(rnd.uniform(-9, 9), rnd.uniform(-12, 5), rnd.uniform(0.4, 1.1)) for _ in range(10)], block, lod)
    return L._out(m, cols, 8)


def queens_watcher(spec, lod=0):
    """The Queen's Watcher: a colossus on her back in the sand, her hands folded in her wide sleeves, looking where the queen
    told her to. Her robe falls in folds one can walk up, and she wears a phoenix crown."""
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
        for s, lift in ((-1, 0.3), (1, 0.14)):  # the two edges of her robe, crossed over her breast and gone under the girdle
            edge = [(tuple(body.top(-14.6 + 14.8 * t, s * (3.9 * (1 - t) ** 0.8 - 2.4 * t), lift)), 0.42) for t in (i / 12 for i in range(13))]
            m.tube(edge, gilt if s < 0 else teal, n=5)
        for s in (-1, 1):  # the ends of her sash, down the front of it
            for x0, x1, o in ((2.0, 24.0 if s > 0 else 19.0, 0.9),):
                at = [body.top(x0 + (x1 - x0) * t, s * o + 0.35 * math.sin(5 * t + s), 0.22) for t in (i / 10 for i in range(11))]
                v = [tuple(p + Vector((0, q, 0))) for p in at for q in (-0.62, 0.62)]
                m.add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(10)], _paint(RED), smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):  # the arms, and the wide sleeves that meet over her girdle with her hands in them
        sleeve = [((-11.6, s * 7.4, 3.2), 1.9), ((-7.5, s * 8.9, 3.5), 2.05), ((-3.2, s * 8.6, 4.4), 2.1), ((-0.6, s * 6.2, 5.8), 2.15), ((0.6, s * 3.4, 7.0), 2.1), ((0.8, s * 0.5, 7.5), 1.95)]
        m.tube(sleeve, stone, n=(14, 9, 6)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        if lod < 2:
            m.tube([((0.8, s * 1.05, 7.42), 2.16), ((0.8, s * 0.45, 7.5), 2.12)], gilt, n=14 if lod == 0 else 9, smooth=False, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
        # her feet, out of the hem
        m.tube([((35.5, s * 3.0, 0.6), 1.9), ((38.0, s * 3.1, 1.8), 1.7), ((39.2, s * 3.2, 3.6), 1.25), ((39.4, s * 3.2, 4.8), 0.8)], stone, n=(12, 8, 5)[lod], smooth=True, cap_end=True, side_ref=(0, 1, 0))
    head = (-21.0, 0, 3.5)
    F._face(m, head, (6.0, 4.5, 4.6), stone, dark, lod, 0.62)
    H = Vector(head)
    back, k = Matrix.Translation(H) @ Matrix.Rotation(-math.pi / 2, 4, 'Y'), (30, 16, 9)[lod]
    m.lathe([(0.0, 7.0), (3.0, 6.7), (4.6, 5.4), (5.0, 3.4), (5.1, 2.2)], dark, n=k, smooth=True, M=back)
    m.lathe([(4.7, 2.0), (5.35, 2.0), (5.5, 2.9), (5.2, 3.6), (4.5, 3.6)], gilt, n=k, smooth=False, M=back)
    for s in (-1, 1):  # her hair, let down past her shoulders on either side
        strips = 4 if lod < 2 else 2
        for q in range(strips):
            o0, o1 = 4.2 + 2.6 * q / strips, 4.2 + 2.6 * (q + 1) / strips
            v = [(x, s * (o + 0.05 * (x + 24)), max(0.3, 3.4 - 1.1 * (o - 4.2)) + 0.16 * math.sin((x + 25) * 0.4 + o)) for x in (-24.0, -20.5, -17.0, -13.6, -10.5 - 0.5 * q) for o in (o0, o1)]
            m.add(v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(4)], dark, smooth=True, hint=(0, s * 0.6, 1))
    if lod < 2:  # the seven leaves of her crown
        for i in range(7):
            a = math.radians(-20 + 220 * i / 6)
            out, over = Vector((0, math.cos(a), math.sin(a))), Vector((0, -math.sin(a), math.cos(a)))
            o, tall = H + Vector((-2.7, 0, 0)) + out * 4.9, 2.6 if i % 2 else 3.4
            m.add([tuple(o - over * 0.85), tuple(o + out * tall * 0.55 - over), tuple(o + out * tall), tuple(o + out * tall * 0.55 + over), tuple(o + over * 0.85), tuple(o + Vector((0.5, 0, 0)) + out * tall * 0.4)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (0, 1, 2, 3, 4)], gilt, smooth=False)
    P.ball(m, tuple(H + Vector((-7.6, 0, 1.2))), 2.5, dark, n=k, rings=(10, 7, 5)[lod], squash=(0.9, 1.25, 1))  # her hair, coiled up behind the crown
    if lod < 2:
        for s in (-1, 1):  # pins through it, a string of beads from each
            a, b = H + Vector((-7.4, s * 1.2, 2.2)), H + Vector((-6.6, s * 6.6, 2.4))
            m.tube([(tuple(a), 0.2), (tuple(b), 0.2)], gilt, n=6, cap_end=True)
            P.ball(m, tuple(b), 0.62, gilt, n=10, rings=6)
            for j in range(3):
                P.ball(m, (b.x + 0.9 + 0.9 * j, b.y + s * 0.1 * j, max(1.2, b.z - 0.9 * (j + 1))), 0.34, teal if j % 2 else gilt, n=7, rings=4)
        for x, y, r in ((6, 11, 8.5), (22, -11.5, 9.5), (-9, -12.5, 6.5), (-24, 8, 6)):
            _drift(m, (x, y, 0), r, 2.4, lod, x)
    R._rubble(m, rnd, [(rnd.uniform(-28, 40), rnd.choice((-1, 1)) * rnd.uniform(11, 15.5), rnd.uniform(0.5, 1.5)) for _ in range(16)], stone, lod)
    verts, faces = [], []
    if lod == 0:
        v, f = F._rings(body, [(x, 0.0) for x in F._spread(-16.5, 37.5, 1.8)], 28)
        verts, faces = [tuple(p) for p in v], [tuple(reversed(q)) for q in f]
    cols = [((-27.5, -4.4, -1), (-15.5, 4.4, 8.2)), ((-31.2, -3.2, -1), (-27.4, 3.2, 7.0)), ((-2.6, -6.0, 4), (2.6, 6.0, 9.3)), ((35.5, -5.2, -1), (40.0, 5.2, 5.2)), ((-12, 6.4, -1), (-0.5, 10.4, 5.2)), ((-12, -10.4, -1), (-0.5, -6.4, 5.2))]
    model, sockets = L._out(m, cols, 12)
    sockets['mesh'] = (verts, faces)
    return model, sockets


def kings_dial(spec, lod=0):
    """The Dead King's Sundial: a floor of pale stone with the hours cut round it, twelve standing stones, and in the middle
    a great stone dial tipped to the sky with a bronze needle through it. At noon it points at nothing."""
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
    # The dial: a stepped stone stand, the round plate leaning back on it, hours cut on both its faces, the needle square through it.
    for a, z0, z1 in ((2.9, 0.3, 0.8), (2.3, 0.8, 1.2)):
        _solid(m, cols, (-a, -a * 0.8, z0), (a, a * 0.8, z1), pale, skip=('bottom',))
    m.taper((0, 0), 1.2, 4.6, (2.6, 2.0), (1.7, 1.2), block)
    m.box((-1.25, -0.95, 4.4), (1.25, 0.95, 4.8), pale)
    cols.append(((-1.3, -1.0, 1.2), (1.3, 1.0, 4.8)))
    T, r = Matrix.Translation((0, 0.3, 7.4)) @ Matrix.Rotation(math.radians(52), 4, 'X'), 3.7
    m.lathe([(0, -0.28), (r - 0.12, -0.28), (r, -0.16), (r, 0.16), (r - 0.12, 0.28), (0, 0.28)], pale, n=(36, 20, 12)[lod], smooth=False, M=T)
    m.lathe([(0, -3.6), (0.17, -2.4), (0.2, 0), (0.17, 2.4), (0, 3.6)], gilt, n=8 if lod == 0 else 5, smooth=False, M=T)
    if lod < 2:
        for s in (-1, 1):
            for r0, r1, c in ((3.1, 3.22, dark), (2.1, 2.2, dark), (0.5, 0.75, gilt)):
                m.lathe([(r0, s * 0.28), (r0, s * 0.31), (r1, s * 0.31), (r1, s * 0.28)], c, n=36 if lod == 0 else 18, smooth=False, M=T)
            for k in range(24 if lod == 0 else 12):
                m.box((-0.04, 2.2, min(s * 0.28, s * 0.305)), (0.04, 3.1 if k % 2 == 0 else 2.65, max(s * 0.28, s * 0.305)), dark, M=T @ Matrix.Rotation(2 * math.pi * k / (24 if lod == 0 else 12), 4, 'Z'))
        for s in (-1, 1):  # clouds cut either side, which it rests on
            m.add([(s * x, y, z) for y in (-0.3, 0.9) for x, z in ((0.8, 4.8), (2.5, 4.8), (2.9, 5.5), (2.3, 5.9), (1.7, 5.5), (0.9, 5.9))], [(0, 1, 2, 3, 4, 5), (6, 7, 8, 9, 10, 11), *((i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6))], block, smooth=False)
    c, q = math.cos(math.radians(52)), math.sin(math.radians(52))
    for k in range(5):
        e = -0.8 + 0.4 * k
        cols.append(((-r * (1 - 0.35 * abs(e)), 0.3 + r * c * (e - 0.22) - 0.3, 7.4 + r * q * (e - 0.2)), (r * (1 - 0.35 * abs(e)), 0.3 + r * c * (e + 0.22) + 0.3, 7.4 + r * q * (e + 0.2))))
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
    """A tomb mouth that only shows at noon: a black doorway in a hump of sand, three red studs on its lintel and a stone roof over them."""
    m, rnd = _begin(spec, lod)
    cols, block, pale, black = [], _block(), _pale(), P.flat('#171312', name='duneBlack')
    _battered(m, cols, -5.5, 5.5, 0.5, 8.5, -2.0, 4.6, 0.12, block)
    for s in (-1, 1):
        _solid(m, cols, (min(s * 1.7, s * 2.9), -1.6, -2), (max(s * 1.7, s * 2.9), 1.6, 3.5), pale)
        _solid(m, cols, (min(s * 2.9, s * 3.7), -6.6, -2), (max(s * 2.9, s * 3.7), 0.6, 1.3), block)
    _solid(m, cols, (-3.2, -1.8, 3.5), (3.2, 1.6, 4.7), pale)
    _que(m, (0, -0.1), (2.9, 1.5), 4.7, lod, reach=0.9, rise=1.2)
    m.box((-1.7, 0.9, -0.5), (1.7, 1.2, 3.5), black)
    cols.append(((-1.7, 0.8, -0.5), (1.7, 1.4, 3.5)))
    if lod < 2:
        for k in range(3):
            x = -1.9 + 1.9 * k
            m.lathe([(0, 0), (0.4, 0), (0.4, 0.16), (0.28, 0.26), (0, 0.26)], _paint(GILT if k == 1 else RED), n=6, smooth=False, M=Matrix.Translation((x, -1.8, 4.1)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        for k in range(5):  # what people have left, hoping
            P.jar(m, (-2.2 + 1.1 * k + rnd.uniform(-0.2, 0.2), -7.4 + rnd.uniform(-0.4, 0.4), 0), rnd.uniform(0.5, 0.8))
    _drift(m, (-5.5, 4.5, 0), 7.0, 4.2, lod, 1.0, 0.95)
    _drift(m, (5.8, 5.0, 0), 7.2, 4.4, lod, 3.0, 0.95)
    _drift(m, (0, 9.5, 0), 8.5, 4.9, lod, 5.0, 0.7)
    return L._out(m, cols, 7)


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
        w = (2.3 + 1.9 * (2 * t - 1) ** 2) * (1 + 0.16 * noise.noise(Vector((2 * math.cos(a) + 7.3, 2 * math.sin(a), 4 * t))) + 0.09 * noise.noise(Vector((3.1 * math.cos(a), 3.1 * math.sin(a) + 2.7, 11 * t))))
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
    S, cols, z = L.Stones(), [], 1.5
    S.face, S.dressed, S.dark, S.base = _block(), _pale(), _dark(), _block()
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
