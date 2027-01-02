"""The last pieces the lands wait for (main: ledger/BUILD-LEFT.md, 1 January 2027): a village temple, a guild hall, a pool under slabs, buried roofs,
a wall of shields, courts grown over, and the small things beside them. A set of its own with a sheet of its own. Feet at 0, front at -y.

    blender --background --factory-startup --python art/blender/steamkit/build.py -- --set lastpieces
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import hotworks as HW
import kit
import kits
import landmarks as L
import lastsmall as LS2
import lastlist as LS3
import parts as P
import wildwood as W
from rind import Rind, Smooth
from smallstories import T, both, disc, paint, quad, tube, turn, write
from wayside import lump

UP = Vector((0, 0, 1))
LEAF = ('#3f5a30', '#55743c', '#6f8f4a')


def _begin(spec, lod, tile=None, red=False):
    look = L._look(tile)
    return look, L.Stones(red=red), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


def solid(m, cols, lo, hi, stuff, **k):
    m.box(lo, hi, stuff, **k)
    cols.append((lo, hi))


def doors(m, look, x, y, z, w, h, lod):
    """A pair of shut doors on a wall that looks to -y, in a heavy frame."""
    P.panel(m, look.door if hasattr(look, 'door') else kit.decal('lastDoor', '#6e3a2a', P.door('#6e3a2a', leaves=2, planks=4, studs=True)), (x, y - 0.03, z + h / 2), w, h, depth=0.05)
    for s in (-1, 1):
        m.box((x + s * (w / 2 + 0.09) - 0.09, y - 0.14, z), (x + s * (w / 2 + 0.09) + 0.09, y + 0.02, z + h + 0.1), look.frame['Z'])
    m.box((x - w / 2 - 0.3, y - 0.17, z + h), (x + w / 2 + 0.3, y + 0.02, z + h + 0.2), look.frame['X'])


def censer(m, x, y, z, r=0.34):
    """A three-legged burner of old bronze with sticks in its ash."""
    iron = paint('#4f4a3c', True)
    for k in range(3):
        a = math.tau * k / 3 + 0.5
        m.strut((x + r * 0.9 * math.cos(a), y + r * 0.9 * math.sin(a), z), (x + r * 0.6 * math.cos(a), y + r * 0.6 * math.sin(a), z + 0.45), 0.09, 0.09, iron)
    m.lathe([(0, 0.36), (r * 0.8, 0.42), (r, 0.62), (r * 0.9, 0.8), (r * 1.08, 0.88), (r * 0.9, 0.88), (r * 0.86, 0.78)], iron, n=12, M=T(x, y, z), smooth=True)
    m.lathe([(r * 0.88, 0.8), (0, 0.84)], paint('#b9b2a4'), n=12, M=T(x, y, z), hint=(0, 0, 1))
    for k in range(5):
        a = 1.3 * k
        m.strut((x + 0.12 * math.cos(a), y + 0.12 * math.sin(a), z + 0.8), (x + 0.15 * math.cos(a), y + 0.15 * math.sin(a), z + 1.15), 0.014, 0.014, paint('#8f3328'))


# -- Willowmere: a village temple --------------------------------------------------------------------------------------

def village_temple(spec, lod=0):
    """A temple for one village: a hall of three bays on a stone terrace, red posts before its doors, a second small roof on the first, a burner
    in the court before it and a pair of tall banners."""
    look, S, m, rnd, cols = _begin(spec, lod)
    g, y0, hx = 0.64, 1.0, 4.2  # the hall's middle, its half width
    L._terrace(m, S, 11.0, 9.0, g, cols, lod, z0=-0.8)
    L._stair(m, S, 0, -4.5, 3.0, g, lod, cols)
    look.wall = P.flat('#b5533c', name='lpTempleRed', bands=True)
    m.box((-hx + 0.3, y0 - 1.5, g), (hx - 0.3, y0 + 2.6, g + 3.0), look.wall, skip=('bottom',))
    cols.append(((-hx + 0.3, y0 - 1.5, g), (hx - 0.3, y0 + 2.6, g + 3.0)))
    xs, ys = L._posts(m, look, S, (0, y0), (hx, 3.0), 3, 1, g, g + 3.1, 0.17, lod)
    cols += [((x - 0.2, ys[0] - 0.2, g), (x + 0.2, ys[0] + 0.2, g + 3.1)) for x in xs]
    L._eaves(m, look, xs, ys, g + 3.1, lod, n=2, reach=0.6)
    end = L._hip(m, look, (0, y0), (hx, 3.0), g + 3.1, 1.3, 1.5, lod, top=(2.5, 1.5), lift=0.5, horn=1.1)
    m.box((-2.3, y0 - 1.3, end - 0.25), (2.3, y0 + 1.3, end + 0.75), look.wall, skip=('bottom',))
    top = L._hip(m, look, (0, y0), (2.3, 1.3), end + 0.75, 0.9, 1.5, lod, lift=0.5, horn=1.2, ball=True)
    if lod < 2:
        doors(m, look, 0, y0 - 1.5, g, 2.0, 2.3, lod)
        for s in (-1, 1):
            quad(m, [(s * 2.75 - 0.6, y0 - 1.53, g + 0.9), (s * 2.75 + 0.6, y0 - 1.53, g + 0.9), (s * 2.75 + 0.6, y0 - 1.53, g + 2.2), (s * 2.75 - 0.6, y0 - 1.53, g + 2.2)], kit.decal('lpLattice', '#d8c79a', P.lattice(3, 3)), (0, -1, 0))
            P.lantern(m, (s * 1.4, y0 - 3.0, g + 3.08), r=0.24, paper='#d8532f')
            m.strut((s * 4.6, -4.1, 0), (s * 4.6, -4.1, 5.6), 0.13, 0.13, look.frame['Z'])
            m.strut((s * 4.6 - s * 0.05, -4.1, 5.35), (s * 3.75, -4.1, 5.35), 0.06, 0.06, look.frame['X'])
            both(m, [(s * 4.5, -4.1, 5.3), (s * 3.8, -4.1, 5.3), (s * 3.8, -4.06, 3.6), (s * 3.86, -4.14, 2.1), (s * 4.44, -4.08, 2.0), (s * 4.5, -4.1, 3.6)], [(0, 1, 2, 5), (5, 2, 3, 4)], paint('#c99a3a', True))
        m.box((-1.1, y0 - 3.32, g + 2.5), (1.1, y0 - 3.2, g + 3.05), paint('#2f3b52'))
        write(m, rnd, -0.85, 0.85, g + 2.55, g + 3.0, 1, paint('#d9b45a'), T(0, y0 - 3.33, 0), tall=0.34)
        censer(m, 0, -5.9 + 2.0, g)
        cols.append(((-0.4, -4.3, g), (0.4, -3.5, g + 0.9)))
    return L._out(m, cols, top)


# -- Red Dust City: the merchants' guild ------------------------------------------------------------------------------

def guild_hall(spec, lod=0):
    """The merchants' guild: a strong-house below of red stone, slit windows and bronze-bound doors; a long open gallery over it where prices are
    called; a green roof no neighbour may have, and over the door a pair of scales as wide as a cart."""
    look, S, m, rnd, cols = _begin(spec, lod, red=True)
    look.tile = '#3f6b57'
    hx, hy, h = 9.0, 5.6, 4.6
    L._terrace(m, S, 20.6, 13.6, 0.48, cols, lod, z0=-0.8)
    L._stair(m, S, 0, -6.8, 5.0, 0.48, lod, cols)
    g = 0.48
    v = [(sx * (hx + 0.5 * (1 - k)), sy * (hy + 0.4 * (1 - k)) + 0.3, g + h * k) for k in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    m.add(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], S.face, smooth=False, hint=lambda c: Vector((c.x * 0.5, c.y - 0.3, 0.05)))
    cols.append(((-hx - 0.3, -hy - 0.0, g), (hx + 0.3, hy + 0.6, g + h)))
    m.box((-hx - 0.35, -hy - 0.05, g + h), (hx + 0.35, hy + 0.65, g + h + 0.28), S.dressed)
    up = g + h + 0.28
    m.box((-hx + 1.6, -hy + 2.2, up), (hx - 1.6, hy - 0.8, up + 2.9), look.wall, skip=('bottom',))
    xs, ys = L._posts(m, look, S, (0, 0.3), (hx - 0.3, hy - 0.3), 8 if lod < 2 else 4, 3 if lod < 2 else 1, up, up + 3.0, 0.14, lod, feet=False)
    for z in (up + 0.5, up + 0.95):
        for y in (ys[0], ys[-1]):
            m.box((xs[0], y - 0.05, z), (xs[-1], y + 0.05, z + 0.09), look.frame['X'])
        for x in (xs[0], xs[-1]):
            m.box((x - 0.05, ys[0], z), (x + 0.05, ys[-1], z + 0.09), look.frame['Y'])
    L._eaves(m, look, xs, ys, up + 3.0, lod, n=2, reach=0.7)
    end = L._hip(m, look, (0, 0.3), (hx - 0.3, hy - 0.3), up + 3.0, 1.4, 2.9, lod, lift=0.6, horn=1.4)
    gold, iron = paint('#c39a45', True), paint('#4a3d30', True)
    if lod < 2:
        doors(m, look, 0, -hy - 0.13, g, 3.0, 3.0, lod)
        for s in (-1, 1):
            for x in (3.6, 5.6, 7.6):
                m.box((s * x - 0.24, -hy - 0.14, g + 2.2), (s * x + 0.24, -hy + 0.3, g + 3.5), paint('#241b17'))
                m.box((s * x - 0.34, -hy - 0.2, g + 3.5), (s * x + 0.34, -hy + 0.3, g + 3.68), S.dressed)
            # a coin as tall as a man on either side of the door
            M = T(s * 2.55, -hy - 0.2, g + 1.7) @ turn(90, 'X')
            m.lathe([(0.24, 0.02), (0.24, 0.08), (0.66, 0.08), (0.7, 0.13), (0.8, 0.13), (0.82, 0.0)], gold, n=20, M=M, smooth=False)
            P.lantern(m, (s * 1.9, -hy - 1.0, g + 4.38), r=0.34, paper='#e0a84a')
            m.strut((s * 1.9, -hy + 0.1, g + 4.4), (s * 1.9, -hy - 1.05, g + 4.4), 0.08, 0.08, iron)
        y, z = -hy - 0.7, up + 2.2  # the scales
        m.strut((0, y + 0.9, z + 0.5), (0, y, z + 0.5), 0.16, 0.16, iron)
        m.strut((-2.6, y, z + 0.32), (2.6, y, z + 0.56), 0.13, 0.16, gold)
        m.lathe([(0, -0.1), (0.3, -0.1), (0.3, 0.1), (0, 0.1)], gold, n=12, M=T(0, y, z + 0.44) @ turn(90, 'X'), smooth=False)
        for x, zz in ((-2.5, z + 0.3), (2.5, z + 0.54)):
            for k in range(3):
                a = math.tau * k / 3
                m.strut((x, y, zz), (x + 0.62 * math.cos(a), y + 0.62 * math.sin(a), zz - 1.3), 0.03, 0.03, iron)
            m.lathe([(0, zz - 1.55), (0.45, zz - 1.48), (0.72, zz - 1.28), (0.66, zz - 1.28), (0.4, zz - 1.4), (0, zz - 1.45)], gold, n=14, M=T(x, y), smooth=True)
        m.box((-2.0, ys[0] - 0.2, up + 0.1), (2.0, ys[0] - 0.08, up + 0.95), paint('#2b2320'))
        write(m, rnd, -1.7, 1.7, up + 0.18, up + 0.88, 1, gold, T(0, ys[0] - 0.21, 0), tall=0.5)
    return L._out(m, cols, end)


# -- the Soul Valley: the third pool -----------------------------------------------------------------------------------

def slab_pool(spec, lod=0):
    """A pool under fallen slabs: long grey stones laid one on another round pale water like a hand of cards put down, and out of the middle one
    slab standing, split from top to foot, with the sky in the crack."""
    _, S, m, rnd, cols = _begin(spec, lod)
    grey, pale, dark = P.flat('#77757c', name='lpSlab', bands=True), P.flat('#96929a', name='lpSlabPale', bands=True), P.flat('#4d4b55', name='lpSlabWet', bands=True)
    n = (26, 14, 9)[lod]
    edge = [(4.1 * (1 + 0.1 * math.sin(3 * a + 0.6) + 0.05 * math.sin(7 * a)) * math.cos(a), 3.5 * (1 + 0.1 * math.sin(2 * a + 2)) * math.sin(a)) for a in (math.tau * k / n for k in range(n))]
    m.add([(x, y, 0.1) for x, y in edge], [tuple(range(n))], kit.painted('lpPaleWater', '#8fa9a4', scale=2, depth=0.05, rough=0.15), smooth=False, hint=(0, 0, 1))
    k_ = 17 if lod == 0 else 11
    for k in range(k_):  # the cards, each lying on the one before; a gap at the front to go to the water by
        a = -math.pi / 2 + 0.42 + (math.tau - 0.84) * k / (k_ - 1)
        x, y = 4.9 * math.cos(a), 4.25 * math.sin(a)
        M = T(x, y, 0.3) @ turn(math.degrees(a) + 90 + rnd.uniform(-7, 7)) @ turn(-9 + rnd.uniform(-3, 2), 'Y') @ turn(rnd.uniform(-5, 5), 'X')
        w, d, t = rnd.uniform(1.0, 1.35), rnd.uniform(0.75, 1.1), rnd.uniform(0.17, 0.26)
        m.taper((0, 0), -t, t * 0.6, (w * 2, d * 2), (w * 1.86, d * 1.84), (grey, pale, grey, dark)[k % 4], M=M)
        cols.append(((x - 0.95, y - 0.85, -0.2), (x + 0.95, y + 0.85, 0.6)))
    for s, far in ((-1, 0.16), (1, 0.3)):  # the split one
        M = T(s * far, 0.5, 0) @ turn(s * 5.5, 'Y')
        v = [(s * 0.0, -0.28, -0.6), (s * 0.95, -0.24, -0.6), (s * 0.95, 0.24, -0.6), (0, 0.28, -0.6), (s * 0.05, -0.2, 3.9 + 0.3 * s), (s * 0.55, -0.16, 3.3 + 0.2 * s), (s * 0.55, 0.16, 3.3 + 0.2 * s), (s * 0.05, 0.2, 3.9 + 0.3 * s)]
        m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], grey if s < 0 else pale, smooth=False, M=M, hint=lambda c, s=s: Vector((c.x - s * (0.45 + far), (c.y - 0.5) * 2, 0.4 if c.z > 3 else 0)))
    cols.append(((-1.3, 0.15, 0), (1.5, 0.85, 3.6)))
    if lod < 2:
        disc(m, 1.5, 0.108, dark, n=14, x=0.1, y=0.5)
        for x, y, r in ((-0.7, -4.3, 0.55), (0.35, -3.4, 0.5), (-0.5, -2.5, 0.42)):  # three to stand on, out from the gap
            lump(m, rnd, (x, y, 0.12), (r, r * 0.8, 0.14), pale)
    return L._out(m, cols, 4.2)


# -- Mirage: a district under the sand ---------------------------------------------------------------------------------

SAND = '#cfae78'


def _drift(m, rnd, x, y, rx, ry, h, lod, stuff=None):
    """A low heap of sand that runs out to nothing."""
    n, rings = (18, 10, 7)[lod], 3
    v = [(x, y, h)]
    for j in range(1, rings + 1):
        q = j / rings
        v += [(x + rx * q * math.cos(math.tau * k / n), y + ry * q * math.sin(math.tau * k / n), h * (1 - q * q) ** 1.3 - 0.12 * (j == rings) + (rnd.uniform(-0.04, 0.04) if j < rings else 0)) for k in range(n)]
    m.add(v, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)] + [(1 + j * n + k, 1 + (j + 1) * n + k, 1 + (j + 1) * n + (k + 1) % n, 1 + j * n + (k + 1) % n) for j in range(rings - 1) for k in range(n)],
          stuff or P.flat(SAND, name='lpSand', bands=True), smooth=True, hint=(0, 0, 1))


def buried_roof(spec, lod=0):
    """Roofs that stand out of the sand. `kind`: 'a' a hipped one to its eaves, one corner gone; 'b' a long ridge, half its tiles slid; 'tower' the top
    storey of a tower with its window at one's feet."""
    look, S, m, rnd, cols = _begin(spec, lod)
    look.tile, look.wall = '#8c6a4f', P.flat('#c49a6c', name='lpMud', bands=True)
    kind, wood = spec['kind'], P.timber('#7a5c40')
    if kind == 'a':
        m.box((-3.4, -2.6, -0.9), (3.4, 2.6, 0.5), look.wall, skip=('bottom',))
        end = L._hip(m, look, (0, 0), (3.4, 2.6), 0.5, 0.9, 1.9, lod, lift=0.35, horn=0.8)
        cols += [((-4.0, -3.2, -0.5), (4.0, 3.2, 0.9)), ((-2.6, -1.7, 0.9), (2.6, 1.7, 1.9))]
        _drift(m, rnd, 2.6, 1.9, 4.2, 3.4, 1.5, lod)
        _drift(m, rnd, -3.6, -1.6, 2.8, 3.2, 0.75, lod)
    elif kind == 'b':
        m.box((-5.6, -2.2, -0.9), (5.6, 2.2, 0.25), look.wall, skip=('bottom',))
        end = C._gable_roof(m, look, 5.6, 2.2, 0.25, lod, thatch=False, reach=0.7, wall=look.wall)
        cols += [((-6.0, -2.9, -0.5), (6.0, 2.9, 0.5)), ((-5.9, -1.5, 0.5), (5.9, 1.5, 1.4))]
        _drift(m, rnd, 3.6, -1.9, 4.8, 3.0, 1.35, lod)
        _drift(m, rnd, -4.4, 2.0, 3.6, 2.8, 1.0, lod)
        if lod < 2:
            for k in range(14):  # tiles that slid down and lie on the sand
                x, y = rnd.uniform(-5.5, 0.5), -3.4 - abs(rnd.gauss(0, 0.5))
                m.box((-0.17, -0.12, 0), (0.17, 0.12, 0.045), paint('#8c6a4f', True), M=T(x, y, 0.02) @ turn(rnd.uniform(0, 180)) @ turn(rnd.uniform(-14, 14), 'X'))
    else:
        tilt = turn(4, 'X') @ turn(-5, 'Y')
        m.box((-2.0, -2.0, -1.0), (2.0, 2.0, 1.9), look.wall, M=tilt, skip=('bottom',))
        for x in (-2.0, 2.0):
            for y in (-2.0, 2.0):
                m.box((x - 0.15, y - 0.15, -1.0), (x + 0.15, y + 0.15, 1.95), wood['Z'], M=tilt)
        for s in (-1, 1):
            m.box((-2.1, s * 2.0 - 0.09, 1.7), (2.1, s * 2.0 + 0.09, 1.95), wood['X'], M=tilt)
        if lod < 2:
            m.box((-0.65, -2.06, 0.1), (0.65, -1.96, 1.25), paint('#1d1714'), M=tilt)
            for k in (-1, 0, 1):
                m.box((k * 0.33 - 0.035, -2.1, 0.1), (k * 0.33 + 0.035, -2.03, 1.25), wood['Z'], M=tilt)
        end = L._hip(m, look, (0, 0), (2.05, 2.05), 1.95, 0.8, 1.7, lod, lift=0.4, horn=0.9, ball=True)
        cols += [((-2.2, -2.2, -0.5), (2.2, 2.2, 2.2)), ((-1.4, -1.4, 2.2), (1.4, 1.4, 3.0))]
        _drift(m, rnd, 1.7, 1.9, 3.6, 3.0, 1.6, lod)
        _drift(m, rnd, -2.2, 0.6, 2.4, 3.2, 0.9, lod)
    return L._out(m, cols, end)


# -- the Battlefield: a wall of shields --------------------------------------------------------------------------------

def shield_wall(spec, lod=0):
    """Nine metres of tall shields, edge over edge, still standing as they were set: spears through the gaps, poles behind that hold them, one fallen
    out of the row. They look to -y. Lengths join end to end."""
    _, S, m, rnd, cols = _begin(spec, lod)
    wood, iron = P.timber('#5f4835'), paint('#5d5a55', True)
    face = [P.flat(h, name='lpShield' + h[1:], bands=True) for h in ('#6e2f26', '#7a5a34', '#4a4740')]
    for k in range(13):
        x, lean = -4.32 + 0.72 * k, rnd.uniform(5, 11)
        down = k == 9 and lod < 2
        tall = rnd.uniform(1.72, 1.9)
        M = T(x, 0.03 * (k % 2), -0.05) @ turn(rnd.uniform(-3, 3)) @ turn(-lean, 'X') @ turn(rnd.uniform(-2.5, 2.5), 'Y')
        if down:
            M = T(x + 0.1, -0.9, 0.1) @ turn(rnd.uniform(-25, 25)) @ turn(84, 'X') @ T(0, 0, -0.8)
        row = [(-0.43, 0.0), (-0.43, tall - 0.2), (-0.22, tall), (0.22, tall), (0.43, tall - 0.2), (0.43, 0.0)]
        v = [(a, 0.0 - 0.1 * (1 - (a / 0.43) ** 2), b) for a, b in row] + [(0, -0.12, 0), (0, -0.12, tall)]
        out = [(0, 6, 7, 2, 1), (6, 5, 4, 3, 7)]
        m.add(v, out, face[(k * 2) % 3], smooth=False, M=M, hint=M.to_3x3() @ Vector((0, -1, 0)))
        m.add([(a, b + 0.045, c) for a, b, c in v], out, wood['Z'], smooth=False, M=M, hint=M.to_3x3() @ Vector((0, 1, 0)))
        if lod < 2:
            m.add([(a * (1 if e else 0.9), 0.0 - 0.1 * (1 - (a / 0.43) ** 2) - 0.02, b if e else 0.1 + (b - 0.1) * 0.93) for e in (1, 0) for a, b in row], [(j, j + 1, 7 + j, 6 + j) for j in range(5)], iron, smooth=False, M=M, hint=M.to_3x3() @ Vector((0, -1, 0)))
            m.lathe([(0.15, 0), (0.12, 0.06), (0, 0.1)], iron, n=8, M=M @ T(0, -0.11, tall * 0.55) @ turn(90, 'X'), smooth=False)
            if not down and k % 2 == 0:
                m.strut((x + 0.1, 1.05, -0.1), (x, 0.16, 1.2), 0.06, 0.06, wood['Z'])
        if k % 3 == 1:  # a spear between two
            p, q = Vector((x + 0.36, 1.1, 0.5)), Vector((x + 0.4, -1.15, 1.95))
            m.strut(p, q, 0.045, 0.045, wood['Y'])
            if lod < 2:
                m.lathe([(0.0, 0.34), (0.055, 0.12), (0.02, 0)], iron, n=4, M=Matrix.Translation(q) @ (q - p).to_track_quat('Z', 'Y').to_matrix().to_4x4(), smooth=False)
    cols.append(((-4.75, -0.25, 0), (4.75, 0.35, 1.7)))
    return L._out(m, cols, 2.3)


# -- the Venom Jungle: the courts behind the gate -----------------------------------------------------------------------

def leaf(m, rnd, c, s, stuff):
    """One broad leaf that hangs from c, its face to -y."""
    a = rnd.uniform(-0.7, 0.7)
    e, d = Vector((math.cos(a), 0, math.sin(a))), Vector((math.sin(a) * 0.5, -0.45, -0.9))
    both(m, [c - e * s, c + d * s * 0.2 + Vector((0, -0.03, s * 0.5)), c + e * s, c + d * s * 1.5], [(0, 1, 2, 3)], stuff)


def _overgrown(m, rnd, x0, x1, y, z0, z1, count, lod, green, thick='#4b4231'):
    """Stems that climb a wall looking to -y from its foot to over its top, with leaves along them."""
    bark = P.flat(thick, name='lpVineStem', bands=True)
    for k in range(count):
        x = x0 + (x1 - x0) * (k + rnd.uniform(0.2, 0.8)) / count
        end = z0 + (z1 - z0) * rnd.uniform(0.55, 1.08)
        pts = [(x + 0.28 * math.sin(1.7 * j + k), y - 0.07, z0 + (end - z0) * j / 5) for j in range(6)]
        m.tube([(Vector(p), 0.09 * (1 - 0.13 * j)) for j, p in enumerate(pts)], bark, n=(5, 4, 3)[lod])
        for j in range((9, 4, 2)[lod]):
            t = (j + rnd.random()) / (9, 4, 2)[lod]
            p = Vector(pts[min(4, int(t * 5))]).lerp(Vector(pts[min(5, int(t * 5) + 1)]), t * 5 % 1)
            s = rnd.uniform(0.22, 0.5) * (1, 1.4, 1.9)[lod]
            c = p + Vector((rnd.uniform(-0.25, 0.25), -0.03, 0))
            lump(m, rnd, tuple(c), (s * (0.6 if lod == 0 else 1), 0.1, s * (0.42 if lod == 0 else 0.7)), green[(j + k) % 3], n=6, rings=2)
            for _ in range(7 if lod == 0 else 0):
                leaf(m, rnd, c + Vector((rnd.uniform(-0.45, 0.45), -0.08 - rnd.uniform(0, 0.08), rnd.uniform(-0.35, 0.35))), rnd.uniform(0.09, 0.17), green[rnd.randrange(3)])


def vine_court(spec, lod=0):
    """The temple's courts behind the Vine-Eaten Gate. `kind`: 'hall' a hall of three bays with its roof fallen in at one end and a tree's roots over the
    other; 'wall' ten metres of court wall; 'broken' the same with a breach one can walk through."""
    look, S, m, rnd, cols = _begin(spec, lod)
    look.tile, look.wall = '#5d6350', P.flat('#8d8468', name='lpOldPlaster', bands=True)
    green = [P.flat(c, name='lpLeaf' + c[1:]) for c in LEAF]
    bark = Rind('#5d5340')
    if spec['kind'] == 'hall':
        g, hx, hy, h = 0.5, 6.0, 3.6, 3.3
        L._terrace(m, S, 15.0, 10.4, g, cols, lod, z0=-0.9)
        L._stair(m, S, 0, -5.2, 3.4, g, lod, cols)
        for lo, hi in (((-hx, hy - 0.3, g), (hx, hy, g + h)), ((-hx, -hy + 1.0, g), (-hx + 0.3, hy - 0.3, g + h)), ((hx - 0.3, -hy + 1.0, g), (hx, 0.4, g + 1.2)), ((hx - 0.3, 0.4, g), (hx, hy - 0.3, g + 2.3)),
                       ((-hx + 0.3, -hy + 1.0, g), (-1.3, -hy + 1.3, g + h)), ((1.3, -hy + 1.0, g), (3.6, -hy + 1.3, g + h)), ((3.6, -hy + 1.0, g), (hx, -hy + 1.3, g + 1.5)), ((-1.3, -hy + 1.0, g + 2.5), (1.3, -hy + 1.3, g + h))):
            solid(m, cols, lo, hi, look.wall, skip=('bottom',))
        for x in (-6.0, -3.6, -1.3, 1.3, 3.6):
            m.box((x - 0.17, -hy - 0.17, g), (x + 0.17, -hy + 0.17, g + h), look.frame['Z'])
            cols.append(((x - 0.2, -hy - 0.2, g), (x + 0.2, -hy + 0.2, g + h)))
        m.box((-6.3, -hy - 0.14, g + h), (3.9, -hy + 0.14, g + h + 0.3), look.frame['X'])
        m.box((-6.3, hy - 0.3, g + h), (6.1, hy, g + h + 0.3), look.frame['X'])
        ry, rise = hy + 1.0, 0.55 * (hy + 1.0) + 0.2
        eave = P.eave_for(g + h + 0.3, hy, ry, rise)
        under = P.roof(m, (5.3, ry), (5.3, 0), eave, eave + rise, look.roof(1, False), sides='FB', at=(-1.3, 0), lift=0.0, cover='courses', courses=1, horns=False, ornate=False)
        for x, face in ((-6.0, -1), (3.45, 1)):
            P.gable(m, x, hy, g + h + 0.28, under, look.wall, wood=look.frame if lod == 0 else None, face=face)
        end = eave + rise
        cols.append(((-6.6, -hy - 1.0, g + h), (3.9, hy + 1.0, end - 0.6)))
        for k in range(5):  # what fell at the open end
            m.strut((4.1 + 0.4 * k, -2.4 + 1.3 * k, g + 0.1 + 0.1 * (k % 2)), (5.6, -2.9 + 1.35 * k, g + 0.5 + 0.9 * (k % 3)), 0.16, 0.16, look.frame['X'])
            lump(m, rnd, (4.7 + 0.3 * (k % 3), -1.8 + 1.1 * k, g + 0.1), (0.7, 0.55, 0.3), paint('#5d6350', True))
        cols.append(((4.0, -2.6, g), (5.7, 3.2, g + 0.5)))
        for k, (x, far) in enumerate(((-5.4, 2.0), (-3.0, 1.2), (-0.8, 1.7))):  # roots that came over the ridge
            pts = [(x + 0.5, 1.6, end - 0.5), (x + 0.15, 0.0, end + 0.16), (x - 0.1, -2.3, g + h + 1.55), (x - 0.2, -hy - 1.15, g + h + 0.35), (x - 0.5, -hy - 1.35, g + 1.5), (x - 0.9, -hy - far, g - 0.5)]
            bark.tube(m, [(Vector(p), (0.1, 0.24, 0.26, 0.24, 0.2, 0.13)[j]) for j, p in enumerate(pts)], n=(7, 5, 4)[lod], lod=lod)
        for c, r in (((-3.6, -1.2, end - 0.1), 1.5), ((-1.0, 1.4, end - 0.3), 1.3), ((2.6, -1.7, g + h + 1.4), 1.1)):
            W._crown(m, rnd, c, r, green, max(lod, 1))
        _overgrown(m, rnd, -5.8, -1.5, -hy + 0.98, g, g + h, 4, lod, green)
        _overgrown(m, rnd, 1.5, 5.9, -hy + 0.98, g, g + 2.0, 3, lod, green)
        return L._out(m, cols, end)
    broken, h = spec['kind'] == 'broken', 2.5
    parts = ((-5.0, -1.7, h), (-1.7, -1.05, 1.3), (1.15, 1.75, 0.8), (1.75, 5.0, h)) if broken else ((-5.0, 5.0, h),)
    for x0, x1, top in parts:
        solid(m, cols, (x0, -0.24, -0.9), (x1, 0.24, top), look.wall, skip=('bottom',))
        m.box((x0, -0.32, -0.9), (x1, 0.32, 0.45), S.base, skip=('bottom',))
        if top == h:  # its little roof of tiles
            tile = paint('#5d6350', True)
            m.add([(x, y, z) for x in (x0, x1) for y, z in ((-0.55, h - 0.02), (0, h + 0.34), (0.55, h - 0.02), (0, h - 0.06))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 1, 2, 3), (4, 5, 6, 7)], tile, smooth=False, hint=lambda c, o=(x0 + x1) / 2: Vector(((c.x - o) * 0.15, c.y, c.z - h - 0.05)))
        _overgrown(m, rnd, x0 + 0.1, x1 - 0.1, -0.24, 0, top, max(1, round((x1 - x0) / 1.7)), lod, green)
    if broken:
        for k in range(9 if lod < 2 else 3):
            x, y = rnd.uniform(-1.3, 1.5), rnd.choice((-1, 1)) * rnd.uniform(0.5, 1.5)
            lump(m, rnd, (x, y, 0.02), (rnd.uniform(0.15, 0.34), 0.2, 0.15), look.wall)
    for k in range(3 if lod < 2 else 2):
        x = (-3.7, 3.4, 2.4)[k] if broken else (-3.4, 0.6, 3.9)[k]
        W._crown(m, rnd, (x, 0.1, h + 0.35), rnd.uniform(0.6, 0.95), green, max(lod, 1))
    return L._out(m, cols, h + 0.6)


# -- the Southern Wilds: the old wood ----------------------------------------------------------------------------------

def stilt_tree(spec, lod=0):
    """A tree of the old wood that stands on its roots as on a dozen bent legs, for the log it once grew on is gone: one can look through under it. A flat
    dark crown in three floors, grey beards from every one."""
    _, S, m, rnd, cols = _begin(spec, lod)
    bark = Rind('#5a5146')
    n = (9, 7, 5)[lod]
    spine, radii = [(0, 0, 3.0), (0.25, 0.1, 5.2), (0.1, 0.5, 8.5), (0.7, 0.7, 12.0), (0.3, 0.3, 15.6)], [1.35, 1.0, 0.85, 0.66, 0.34]
    bark.tube(m, [(Vector(p), r) for p, r in zip(spine, radii)], n=(14, 9, 6)[lod], lod=lod, cap_start=True, cap_end=True)
    cols.append(((-1.0, -1.0, 2.6), (1.2, 1.3, 12.0)))
    for k in range((11, 11, 6)[lod]):
        a = math.tau * k / (11, 11, 6)[lod] + rnd.uniform(-0.15, 0.15)
        if abs((a - 1.5 * math.pi + math.pi) % math.tau - math.pi) < 0.28:
            a += 0.35  # the way in under it
        d, far = Vector((math.cos(a), math.sin(a), 0)), rnd.uniform(3.3, 4.8)
        side = Vector((-d.y, d.x, 0)) * rnd.uniform(-0.6, 0.6)
        pts = [d * 0.55 + UP * 4.3, d * 1.25 + UP * 3.5, d * (far * 0.62) + side + UP * 2.5, d * (far * 0.85) + side + UP * 1.0, d * far + side * 1.4 - UP * 0.5]
        bark.tube(m, [(p, (0.5, 0.46, 0.34, 0.28, 0.24)[j]) for j, p in enumerate(pts)], n=n, lod=lod)
        q = pts[3]
        cols.append(((q.x - 0.35, q.y - 0.35, -0.3), (q.x + 0.35, q.y + 0.35, 2.3)))
    leaf = [P.flat(c, name='lpOld' + c[1:]) for c in ('#2f4430', '#41593b', '#587049')]
    moss = P.flat('#8b9678', name='lpBeard', bands=True)
    for z, count, far, size in ((8.3, 5, 5.2, 2.3), (11.6, 5, 4.4, 2.2), (14.8, 4, 2.8, 2.0)):
        for k in range(count):
            a = math.tau * k / count + z
            tip = Vector((far * math.cos(a), far * math.sin(a), z + 1.1 + 0.5 * math.sin(3 * k + z)))
            base = Vector((0.3, 0.4, z - 0.9))
            bark.tube(m, [(base, 0.34), (base.lerp(tip, 0.55) + UP * 0.5, 0.22), (tip, 0.09)], n=max(3, n - 3), lod=lod)
            W._crown(m, rnd, tip + UP * 0.2, size * rnd.uniform(0.85, 1.1), leaf, max(lod, 1))
            for j in range((3, 2, 0)[lod]):
                p = tip + Vector((rnd.uniform(-1.2, 1.2), rnd.uniform(-1.2, 1.2), -0.3))
                long, w = rnd.uniform(1.4, 3.2), rnd.uniform(0.14, 0.26)
                both(m, [p + Vector((-w, 0, 0)), p + Vector((w, 0.08, 0)), p + Vector((w * 0.7, 0.12, -long * 0.6)), p + Vector((0, 0.05, -long)), p + Vector((-w * 0.8, 0, -long * 0.5))], [(0, 1, 2, 3, 4)], moss)
    W._crown(m, rnd, (0.3, 0.3, 16.6), 2.3, leaf, max(lod, 1))
    return L._out(m, cols, 17.6)


def root_mat(m, rnd, bank=False):
    """Roots over roots over roots: a thick net of them, the young ones pale and on top. `bank`: the same over a step in the ground as high as a man's chest,
    which looks to -y."""
    lay = [Smooth(P.flat(h, name='lpRoot' + h[1:], bands=True)) for h in ('#463c30', '#5f5140', '#85745a')]
    high = (lambda x, y: 1.25 * min(1.0, max(0.0, (y + 0.9) / 1.5)) ** 0.7) if bank else (lambda x, y: 0.0)
    if bank:
        g = P.flat('#4a4030', name='lpRootEarth', bands=True)
        xs, ys = [-3.1 + 0.62 * k for k in range(11)], (-1.3, -0.9, -0.55, -0.2, 0.25, 0.6, 1.4, 2.3)
        v = [(x, y, high(x, y) - 0.1 - (0.5 if x in (xs[0], xs[-1]) else 0) - (0.35 if y == ys[-1] else 0)) for y in ys for x in xs]
        m.add(v, [(j * 11 + i, j * 11 + i + 1, (j + 1) * 11 + i + 1, (j + 1) * 11 + i) for j in range(7) for i in range(10)], g, smooth=True, hint=(0, -0.4, 1))
    for layer, (count, r, up) in enumerate(((13, 0.19, 0.02), (12, 0.14, 0.17), (11, 0.085, 0.3))):
        for k in range(count):
            a = rnd.uniform(-0.55, 0.55) + (math.pi / 2 if bank or k % 3 else 0.15)
            d = Vector((math.cos(a), math.sin(a), 0))
            s = Vector((-d.y, d.x, 0))
            o = s * (-2.7 + 5.4 * (k + rnd.random()) / count) * (1 if bank or k % 3 else 0.8)
            long, ph = (2.0 if bank else 2.7) * rnd.uniform(0.75, 1.0), rnd.uniform(0, 6)
            pts = []
            for j in range(9):
                t = -1 + j / 4
                p = o + d * (long * t) + s * (0.22 * math.sin(2.6 * t + ph))
                e = abs(t) ** 3
                pts.append((Vector((p.x, p.y + (0.3 if bank else 0), high(p.x, p.y + (0.3 if bank else 0)) + (up + 0.06 * math.sin(5 * t + ph)) * (1 - e) - 0.16 * e)), r * (1 - 0.45 * abs(t))))
            lay[layer].tube(m, pts, n=6 if layer < 2 else 5)


# -- Ember: glass on the ground ----------------------------------------------------------------------------------------

def glass_crust(m, rnd, far=2.9):
    """A skin of black glass over the ground where it ran and set: plates with cracks between, the rim of each turned up, splinters round the edge. Nothing of it
    is higher than a boot's sole."""
    glass, edge, soot = HW.glass('#26262b'), P.flat('#3a383f', name='lpGlassEdge', bands=True), P.flat('#463f3a', name='lpScorch', bands=True)
    n = 20
    rim = [far * (1 + 0.13 * math.sin(3 * a + 1) + 0.08 * math.sin(7 * a) + rnd.uniform(-0.05, 0.05)) for a in (math.tau * k / n for k in range(n))]
    pt = lambda k, q, z: (q * rim[k % n] * math.cos(math.tau * k / n), q * rim[k % n] * math.sin(math.tau * k / n), z)
    m.add([(0, 0, 0.03)] + [pt(k, 1.04, -0.03) for k in range(n)], [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)], soot, smooth=False, hint=(0, 0, 1))
    for j, (q0, q1, step) in enumerate(((0.0, 0.34, 5), (0.36, 0.67, 2), (0.69, 0.98, 2))):
        for k in range(j, n + j, step if j else 4):
            w = step if j else 4
            cells = [pt(k + e, q1 * rnd.uniform(0.95, 1.0), 0) for e in range(w + 1)] + ([pt(k + e, q0, 0) for e in range(w, -1, -1)] if q0 else [(0.02, 0.02, 0)])
            o = sum((Vector(c) for c in cells), Vector()) / len(cells)
            cells = [o + (Vector(c) - o) * 0.93 for c in cells]
            tip = Vector((rnd.uniform(-0.025, 0.025), rnd.uniform(-0.025, 0.025), 1))
            lay = [Vector((c.x, c.y, 0.07 + (c - o).x * tip.x + (c - o).y * tip.y)) for c in cells]
            m.add(lay, [tuple(range(len(lay)))], glass, smooth=False, hint=(0, 0, 1))
            c_ = len(lay)
            m.add([p for p in lay] + [Vector((p.x, p.y, 0.0)) for p in lay], [(i, (i + 1) % c_, c_ + (i + 1) % c_, c_ + i) for i in range(c_)], edge, smooth=False, hint=lambda c, o=o: Vector((c.x - o.x, c.y - o.y, 0)))
    for k in range(18):
        a, q = rnd.uniform(0, math.tau), rnd.uniform(0.9, 1.16) * far
        m.lathe([(0.0, rnd.uniform(0.09, 0.26)), (rnd.uniform(0.05, 0.13), -0.02)], glass if k % 3 else edge, n=4, smooth=False, M=T(q * math.cos(a), q * math.sin(a), 0) @ turn(rnd.uniform(0, 90)) @ turn(rnd.uniform(-22, 22), 'X'))


# -- the Ghostlight Fens: small white shrines --------------------------------------------------------------------------

def white_shrine(m, rnd, lamp=True):
    """A small shrine, limewashed white from foot to ridge, a dark niche in it with one light and a cup; the wash has run down and pooled round its foot."""
    white, worn, slate, dark = P.flat('#e4e0d4', name='lpLime', bands=True), P.flat('#c9c6ba', name='lpLimeWorn', bands=True), P.flat('#565c60', name='lpSlateRoof', bands=True), paint('#1f2022')
    m.taper((0, 0), -0.3, 0.3, (1.5, 1.4), (1.3, 1.2), worn, skip=('bottom',))
    for s in (-1, 1):
        m.box((s * 0.36 - 0.14, -0.36, 0.3), (s * 0.36 + 0.14, 0.42, 1.32), white)
    m.box((-0.5, 0.26, 0.3), (0.5, 0.42, 1.32), white)
    m.box((-0.5, -0.36, 1.16), (0.5, 0.42, 1.34), white)
    m.box((-0.24, 0.2, 0.3), (0.24, 0.27, 1.17), dark)
    m.box((-0.3, -0.42, 0.3), (0.3, 0.2, 0.4), worn)
    for s in (-1, 1):
        m.add([(s * 0.0, -0.58, 1.78), (s * 0.0, 0.62, 1.78), (s * 0.78, 0.62, 1.3), (s * 0.78, -0.58, 1.3)] + [(s * 0.0, -0.58, 1.68), (s * 0.0, 0.62, 1.68), (s * 0.74, 0.62, 1.22), (s * 0.74, -0.58, 1.22)],
              [(0, 1, 2, 3), (4, 5, 6, 7), (3, 2, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5)], slate, smooth=False, hint=lambda c, s=s: Vector((s * 0.4 if c.z > 1.45 else s * 0.3, (c.y - 0.02) * 0.9, 1 if c.z > 1.5 else -0.4)))
    m.add([(0, y, 1.74) for y in (-0.37, 0.43)] + [(s * 0.5, y, 1.33) for s in (-1, 1) for y in (-0.37, 0.43)], [(0, 2, 4), (1, 3, 5)], white, smooth=False, hint=lambda c: Vector((0, c.y, 0)))
    m.box((-0.07, -0.6, 1.72), (0.07, 0.64, 1.86), white)
    disc(m, 0.95, 0.012, worn, n=14, y=-0.1, wob=0.14, rnd=rnd)
    m.lathe([(0.05, 0.4), (0.075, 0.47), (0.06, 0.47), (0, 0.43)], paint('#7d8f8a'), n=8, M=T(0.17, -0.25))
    if lamp:
        P.lantern(m, (0, -0.1, 1.17), r=0.13, paper='#cfe3d0')


# -- small things --------------------------------------------------------------------------------------------------------

def low_wall(m, rnd):
    """Six metres of low dry wall, flat stones without mortar, its two ends stepping down to the ground; for the edge of a terrace step."""
    tones = [P.flat(h, name='lpDry' + h[1:], bands=True) for h in ('#8f8b80', '#a19c8e', '#79766d')]
    z, row = -0.15, 0
    while row < 6:
        half, x, h = 3.0 - 0.16 * row - (0.35 if row > 3 else 0), None, rnd.uniform(0.15, 0.19)
        x = -half
        while x < half - 0.05:
            w = min(rnd.uniform(0.35, 0.75), half - x)
            d = 0.34 - 0.018 * row + rnd.uniform(-0.03, 0.03)
            m.box((x + 0.008, -d, z), (x + w - 0.008, d, z + h), tones[rnd.randrange(3)], M=T() @ turn(rnd.uniform(-1, 1), 'X'))
            x += w
        z, row = z + h - 0.005, row + 1


def rock_vine(m, rnd, wide=3.4, drop=4.6, count=13):
    """A curtain of creeper for a cliff's edge or a broken wall: zero is the edge, the stems come over it from behind, cling to the face (which looks to -y)
    and hang free at their ends."""
    stem, green = P.flat('#4b4231', name='lpVineStem', bands=True), [P.flat(c, name='lpLeaf' + c[1:]) for c in LEAF]
    for k in range(count):
        x, long = -wide / 2 + wide * (k + rnd.random()) / count, drop * rnd.uniform(0.35, 1.0)
        pts = [(x + rnd.uniform(-0.3, 0.3), rnd.uniform(0.5, 1.1), 0.02), (x, 0.1, 0.09), (x + 0.05, -0.12, -0.12)] + [(x + 0.16 * math.sin(2 * j + k), -0.14 - 0.02 * j, -long * (j + 1) / 5) for j in range(5)]
        m.tube([(Vector(p), 0.045 * (1 - 0.09 * j)) for j, p in enumerate(pts)], stem, n=4)
        for j in range(3 + int(long * 3.2)):
            t = rnd.random() ** 0.8
            z = -long * t + 0.05
            s = rnd.uniform(0.1, 0.2)
            c = Vector((x + rnd.uniform(-0.2, 0.2), -0.17 - rnd.uniform(0, 0.1), z))
            leaf(m, rnd, c, s, green[rnd.randrange(3)])
    for k in range(7):
        lump(m, rnd, (-wide / 2 + wide * (k + 0.5) / 7, rnd.uniform(0.1, 0.5), 0.02), (rnd.uniform(0.25, 0.45), 0.3, 0.2), green[k % 3], n=6, rings=2)


def pebbles(m, rnd, count=46, far=1.5, big=0.09):
    """Loose stones on the ground, thick in the middle, a few apart."""
    tones = [P.flat(h, name='lpPeb' + h[1:]) for h in ('#8d887c', '#a59f90', '#6f6b63', '#9a8a76')]
    for k in range(count):
        a, q = rnd.uniform(0, math.tau), far * rnd.random() ** 0.75
        s = big * rnd.uniform(0.3, 1.0) * (1.9 if k % 11 == 0 else 1)
        lump(m, rnd, (q * math.cos(a), q * math.sin(a) * 0.8, s * 0.2), (s, s * rnd.uniform(0.65, 1), s * 0.6), tones[rnd.randrange(4)], n=5, rings=2)


def finds_tray(m, rnd):
    """A flat wooden tray with a divided bottom, and what was dug up laid out in it: shards, a bent key, two coins on a thread, a comb, teeth, a small lamp."""
    wood, inn = paint('#7a5c40', True), paint('#a98d66', True)
    m.box((-0.42, -0.28, 0.0), (0.42, 0.28, 0.02), inn)
    for a, b in (((-0.44, -0.3), (0.44, -0.27)), ((-0.44, 0.27), (0.44, 0.3)), ((-0.44, -0.27), (-0.41, 0.27)), ((0.41, -0.27), (0.44, 0.27)), ((-0.14, -0.27), (-0.125, 0.27)), ((0.14, -0.27), (0.155, 0.27)), ((-0.41, -0.008), (0.41, 0.008))):
        m.box((*a, 0), (*b, 0.065), wood)
    z = 0.022
    for k in range(6):  # shards
        M = T(-0.33 + 0.1 * (k % 3), 0.08 + 0.1 * (k // 3), z) @ turn(50 * k)
        m.add([(-0.04, -0.03, 0.006), (0.045, -0.02, 0.016), (0.02, 0.04, 0.008), (-0.03, 0.025, 0.014)], [(0, 1, 2, 3)], paint(('#9a5a3c', '#7f9a8c', '#c9bfa6')[k % 3]), smooth=False, M=M, hint=(0, 0, 1))
    iron, brass = paint('#4a423a'), paint('#b08a3e')
    m.lathe([(0.018, -0.006), (0.032, -0.006), (0.032, 0.006), (0.018, 0.006)], iron, n=8, M=T(-0.07, 0.15, z + 0.006), smooth=False)
    m.box((-0.045, 0.144, z), (0.08, 0.156, z + 0.011), iron)
    m.box((0.055, 0.12, z), (0.066, 0.146, z + 0.011), iron)
    for x in (0.23, 0.3):
        m.lathe([(0.01, 0), (0.01, 0.006), (0.034, 0.006), (0.034, 0)], brass, n=10, M=T(x, 0.16, z), smooth=False)
    tube(m, [(0.2, 0.11, z + 0.012), (0.23, 0.16, z + 0.014), (0.3, 0.16, z + 0.014), (0.36, 0.2, z + 0.008)], 0.004, paint('#8f3328'), n=3)
    m.box((-0.34, -0.12, z), (-0.2, -0.09, z + 0.012), paint('#d8ceb2'))
    for k in range(8):
        m.box((-0.336 + 0.0175 * k, -0.17, z), (-0.327 + 0.0175 * k, -0.12, z + 0.009), paint('#d8ceb2'))
    for k in range(5):
        m.lathe([(0.012, 0), (0.009, 0.02), (0, 0.03)], paint('#e3dcc6'), n=5, M=T(-0.07 + 0.035 * k, -0.15 + 0.03 * (k % 2), z) @ turn(70, 'X'))
    m.lathe([(0, 0), (0.05, 0.004), (0.06, 0.03), (0.045, 0.034), (0.02, 0.018), (0, 0.018)], paint('#6a7f77'), n=10, M=T(0.27, -0.14, z))


def saucer_slate(m, rnd, lit=True):
    """A slate leaned on a stone, chalk on it, and before it a saucer of oil with a wick: what one reads the page by."""
    slate, stone = paint('#33383c', True), P.flat('#8b887f', name='lpPebStone', bands=True)
    lump(m, rnd, (0.02, 0.17, 0.08), (0.2, 0.1, 0.13), stone)
    M = T(0, 0.02, 0) @ turn(-16, 'X')
    m.box((-0.2, 0, 0), (0.2, 0.014, 0.29), slate, M=M)
    for lo, hi in (((-0.22, -0.006, -0.01), (-0.195, 0.02, 0.305)), ((0.195, -0.006, -0.01), (0.22, 0.02, 0.305)), ((-0.22, -0.006, 0.28), (0.22, 0.02, 0.305))):
        m.box(lo, hi, paint('#7a5c40', True), M=M)
    write(m, rnd, -0.17, 0.17, 0.03, 0.26, 4, paint('#e6e2d6'), M @ T(0, -0.003, 0))
    m.lathe([(0, 0), (0.05, 0), (0.085, 0.022), (0.078, 0.024), (0.045, 0.008), (0, 0.008)], paint('#8c5a40', True), n=12, M=T(0.04, -0.16))
    m.lathe([(0.07, 0.019), (0, 0.019)], paint('#b08d3a'), n=12, M=T(0.04, -0.16), hint=(0, 0, 1))
    m.strut((0.04, -0.16, 0.012), (0.1, -0.2, 0.035), 0.008, 0.008, paint('#2b2826'))
    if lit:
        m.lathe([(0, -0.012), (0.012, 0.004), (0.007, 0.03), (0, 0.052)], kit.painted('lanternPaperffb45a', '#ffb45a', scale=7, depth=0.05), n=6, M=T(0.1, -0.2, 0.04))


def gate_sign(m, rnd, which=0):
    """A low stone set at a gate's foot with one sign cut deep in it, washed with chalk so it shows: ring, three strokes, a wave, an open hand of five lines."""
    stone, cut = P.flat('#6d6a72', name='lpSignStone', bands=True), paint('#dcd7c8')
    m.taper((0, 0), -0.2, 0.62, (0.62, 0.3), (0.5, 0.22), stone, skip=('bottom',))
    M = T(0, -0.135, 0.3) @ turn(-3.5, 'X')
    bar = lambda x0, z0, x1, z1, w=0.035: quad(m, [(x0 - w * (z1 - z0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2, 0, z0 + w * (x1 - x0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2), (x0 + w * (z1 - z0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2, 0, z0 - w * (x1 - x0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2),
                                                          (x1 + w * (z1 - z0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2, 0, z1 - w * (x1 - x0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2), (x1 - w * (z1 - z0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2, 0, z1 + w * (x1 - x0) / max(1e-6, math.hypot(x1 - x0, z1 - z0)) / 2)], cut, M.to_3x3() @ Vector((0, -1, 0)), M @ T(0, -0.012, 0))
    line = {0: [(0.14 * math.cos(math.tau * k / 14), 0.14 * math.sin(math.tau * k / 14)) for k in range(14)] + [(0.14, 0.0)], 2: [(-0.18 + 0.03 * k, 0.07 * math.sin(k * 1.05)) for k in range(13)]}.get(which)
    if line:
        for (a, b), (c, d) in zip(line, line[1:]):
            bar(a, b, c, d)
        if which == 2:
            bar(-0.18, -0.15, 0.18, -0.15)
    elif which == 1:
        for x in (-0.11, 0.0, 0.11):
            bar(x - 0.03, -0.15, x + 0.03, 0.16)
    else:
        for a in (-62, -31, 0, 31, 62):
            bar(0, -0.13, 0.27 * math.sin(math.radians(a)), -0.13 + 0.27 * math.cos(math.radians(a)))


def turf_patch(m, rnd):
    """Turf laid over a boarded pit: squares of sod that do not quite meet, the grass on them paler than what grows round, one board's end showing."""
    earth, top = P.flat('#5b4a38', name='lpSod', bands=True), [P.flat(h, name='lpTurf' + h[1:], bands=True) for h in ('#7f8750', '#8e915c', '#737c48')]
    for i in range(4):
        for j in range(4):
            x, y = -0.93 + 0.62 * i + rnd.uniform(-0.02, 0.02), -0.93 + 0.62 * j + rnd.uniform(-0.02, 0.02)
            M, h = T(x, y, 0) @ turn(rnd.uniform(-4, 4)), rnd.uniform(0.07, 0.11)
            m.taper((0, 0), -0.04, h * 0.7, (0.61, 0.61), (0.59, 0.59), earth, M=M, skip=('bottom', 'top'))
            m.taper((0, 0), h * 0.7, h, (0.6, 0.6), (0.52, 0.52), top[(i * 3 + j) % 3], M=M, skip=('bottom',))
            for _ in range(5):
                u, v, t = rnd.uniform(-0.24, 0.24), rnd.uniform(-0.24, 0.24), rnd.uniform(0.06, 0.16)
                both(m, [(x + u - 0.02, y + v, h), (x + u + 0.02, y + v, h), (x + u + rnd.uniform(-0.05, 0.05), y + v + 0.03, h + t)], [(0, 1, 2)], top[(i + j) % 3])
    m.box((-0.2, -1.5, -0.03), (0.05, -1.2, 0.035), P.timber('#8a7257')['Y'])


def dog_bell(m, rnd):
    """A little brass bell on a red band, for a dog's neck: zero is the middle of the band, 11 cm across, the bell under its front."""
    m.lathe([(0.055, -0.01), (0.06, -0.01), (0.06, 0.01), (0.055, 0.01), (0.055, -0.01)], paint('#a8322a'), n=16, smooth=False)
    brass = paint('#c39a45', True)
    m.lathe([(0, 0.0), (0.011, -0.003), (0.017, -0.016), (0.019, -0.03), (0.024, -0.036), (0.019, -0.036), (0, -0.02)], brass, n=10, M=T(0, -0.062, -0.01), smooth=True)
    P.ball(m, (0, -0.062, -0.043), 0.006, paint('#4a423a'), n=6, rings=4)


W_ = lambda lo, hi: [(lo, hi)]
# name, recipe, width, depth, boxes (what lies flat or hangs has none)
_SMALL = [
    ('rootMatA', root_mat, 5.8, 5.8, []), ('rootMatB', lambda m, r: root_mat(m, r, True), 6.4, 4.4, W_((-2.8, -0.3, 0), (2.8, 2.0, 1.2))),
    ('glassCrustA', glass_crust, 6.6, 6.6, []), ('glassCrustB', lambda m, r: glass_crust(m, r, 1.7), 4.0, 4.0, []),
    ('whiteShrine', white_shrine, 1.9, 1.9, W_((-0.7, -0.62, 0), (0.7, 0.62, 1.8))), ('lowWallDry', low_wall, 6.1, 0.8, W_((-2.9, -0.34, 0), (2.9, 0.34, 0.8))),
    ('vineRockA', rock_vine, 3.8, 1.5, []), ('vineRockB', lambda m, r: rock_vine(m, r, 1.9, 2.6, 8), 2.3, 1.5, []),
    ('pebblesA', pebbles, 3.2, 2.6, []), ('pebblesB', lambda m, r: pebbles(m, r, 26, 0.8, 0.07), 1.8, 1.5, []), ('pebblesC', lambda m, r: pebbles(m, r, 40, 2.3, 0.2), 4.8, 4.0, []),
    ('findsTray', finds_tray, 0.9, 0.62, []), ('saucerSlate', saucer_slate, 0.46, 0.55, []),
    ('gateSignRing', lambda m, r: gate_sign(m, r, 0), 0.64, 0.34, W_((-0.3, -0.15, 0), (0.3, 0.15, 0.62))), ('gateSignThree', lambda m, r: gate_sign(m, r, 1), 0.64, 0.34, W_((-0.3, -0.15, 0), (0.3, 0.15, 0.62))),
    ('gateSignWave', lambda m, r: gate_sign(m, r, 2), 0.64, 0.34, W_((-0.3, -0.15, 0), (0.3, 0.15, 0.62))), ('gateSignHand', lambda m, r: gate_sign(m, r, 3), 0.64, 0.34, W_((-0.3, -0.15, 0), (0.3, 0.15, 0.62))),
    ('turfPatch', turf_patch, 2.7, 3.0, []),
]
_SMALL += LS2.SMALL + LS3.SMALL
MAKE = {row[0]: row[1] for row in _SMALL}
BUILDINGS = [
    ('villageTemple', 11.0, 11.0, {'land': 'lpTemple'}), ('guildHallRed', 21.0, 16.0, {'land': 'lpGuild'}), ('slabPool', 12.5, 11.0, {'land': 'lpSlabPool'}),
    ('buriedRoofA', 13.0, 10.0, {'land': 'lpBuried', 'kind': 'a'}), ('buriedRoofB', 17.0, 10.0, {'land': 'lpBuried', 'kind': 'b'}), ('buriedTower', 10.0, 10.0, {'land': 'lpBuried', 'kind': 'tower'}),
    ('shieldWall', 9.4, 3.0, {'land': 'lpShields'}), ('vineHall', 15.5, 13.0, {'land': 'lpVine', 'kind': 'hall'}), ('vineCourtWall', 10.0, 1.6, {'land': 'lpVine', 'kind': 'wall'}),
    ('vineCourtBreach', 10.0, 3.2, {'land': 'lpVine', 'kind': 'broken'}), ('stiltTree', 15.0, 15.0, {'land': 'lpStilt'}),
]
BUILDINGS += LS2.BUILDINGS
L.RECIPES.update({'lpTemple': village_temple, 'lpGuild': guild_hall, 'lpSlabPool': slab_pool, 'lpBuried': buried_roof, 'lpShields': shield_wall, 'lpVine': vine_court, 'lpStilt': stilt_tree})
kits.PROPS['lastpieces'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'lastpieces'}, cols) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
