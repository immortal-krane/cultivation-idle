"""Myriad Beast Mountain's own, in the Myriad Venom Jungle: what it needs that no other sect has. Walls of laid logs under brown
thatch, crossed poles with tusks on every ridge, hides for curtains, iron baskets of fire, and living trees left standing in and
through all of it: a tree house, the great aviary, the bird loft, the gu keepers' jar hall, the serpent house, the beasts' sick
house, the core market, the kennels, two rings, the stand beside the track, the gate, and the nest and watch house of the
Dragon Perch.

A set of its own (`--set beastsect`, sheet steamKit_beastsect). Its rooms are in beastrooms.py; the houses' walls and roofs are
put together by sectframe.py, its trees by wildwood.py. What the rest of the sect is built from is today's kit:
docs/world-plan/night/SECTS-A.md.
All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. `things`: what can be used, as in
lampsect.py. `smoke`: where smoke leaves (0 white). `perches`: where a flying beast can come down, and how much room it has.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import country as C
import gathering as G
import hotworks as H
import lampsect as LS
import sectframe as F
import wildwood as W
from lampsect import _thing, _turned

LOG, BEAM, WOOD, STRAW, TURF = '#80603f', '#6e5236', '#96673a', '#8b7442', '#5f6b39'
FACE, FOOT, WORN = '#7d7a69', '#5a5a4c', '#a09a84'
BONE, IRON, HAY, SAND = '#d6cdb4', '#3a3633', '#c2a758', '#a08a5e'
HIDES = (('hideA', '#8a6a4a'), ('hideB', '#6e5440'))
UP = Vector((0, 0, 1))


class Look(kits.Look):
    """The sect's walls: logs laid level between dark posts, under thatch."""
    def __init__(self, straw=STRAW):
        super().__init__(0)
        self.straw, self.plain = straw, LOG
        self.wall, self.frame, self.wood = P.logged(LOG, 0.32), P.timber(BEAM), P.timber(WOOD)
        self.window = kit.decal('beastBars', BEAM, P.bars(5, BEAM, behind='#241d18'))
        self.door = kit.decal('beastDoor', BEAM, P.door(BEAM, leaves=2, planks=3, studs=True))
        self.sign = kit.decal('beastSign', BEAM, P.board(BEAM))

    def roof(self, lod, thatch=True):
        return P.plain_mats(self.straw, under=BEAM, name='beastThatch')


class Stones:
    """Grey-green stone of the mountain, moss at its foot."""
    def __init__(self):
        self.face, self.base = P.stone(1.0, 0.42, hexcol=FACE), P.stone(1.3, 0.5, hexcol=FOOT)
        self.dressed, self.dark = P.stone(1.6, 0.6, hexcol=WORN), P.flat(FOOT)


def _iron():
    return P.flat(IRON, name='hoopIron')


def _bone():
    return P.flat(BONE, name='bone')


def _hide(k=0):
    return kit.painted(*HIDES[k % 2], scale=4, depth=0.2)


def _hay():
    return P.flat(HAY, name='woodHay')


def _dark():
    return G.dot('#241f1b')


def _begin(spec, lod):
    return Look(), Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []


# -- logs, bone and hide ------------------------------------------------------------------------------------------------

def log(m, a, b, r, lod, mat=None, taper=0.9, end=True):
    """A trunk with its bark off, a little thinner at its far end, the cut ends pale."""
    a, b = Vector(a), Vector(b)
    m.tube([(tuple(a), r), (tuple(b), r * taper)], mat or P.flat(BEAM, name='beastLog', bands=True), n=(8, 6, 4)[lod], cap_start=end, cap_end=end, smooth=lod == 0,
           side_ref=(0, 1, 0) if abs((b - a).normalized().z) > 0.7 else (0, 0, 1))


def tusk(m, at, out, long, r, lod, curl=0.55):
    """A tusk from `at`, going the way of `out` and curling up."""
    at, out = Vector(at), Vector(out).normalized()
    pts, p, way, n = [], at, out, (6, 4, 2)[lod]
    for k in range(n + 1):
        t = k / n
        pts.append((tuple(p), max(0.012, r * (1 - t) ** 0.7)))
        p = p + way * (long / n)
        way = (way + UP * curl * 1.6 / n).normalized()
    m.tube(pts, _bone(), n=(7, 5, 3)[lod], smooth=True, cap_start=True, side_ref=(-out.y, out.x, 0) if abs(out.z) < 0.9 else (1, 0, 0))


def lashing(m, at, r, lod, axis='Z', high=0.16):
    """Rope wound where two logs meet."""
    if lod:
        return
    M = Matrix.Translation(at) @ {'Z': Matrix(), 'X': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'Y': Matrix.Rotation(math.pi / 2, 4, 'X')}[axis]
    m.lathe([(r * 0.98, -high), (r * 1.14, -high * 0.8), (r * 1.14, high * 0.8), (r * 0.98, high)], G.dot('#8f7a4c'), n=8, M=M, smooth=False)


def crossed(m, look, x, y, z, lod, s=1.0, bone=True):
    """Two poles crossed over the end of a ridge, a tusk on each: how the sect's roofs are known from far off."""
    for q in (-1, 1):
        a, b = Vector((x, y - q * 1.15 * s, z - 0.85 * s)), Vector((x, y + q * 1.0 * s, z + 1.15 * s))
        log(m, a, b, 0.1 * s, lod, look.frame['Z'], taper=0.75)
        if bone:
            tusk(m, b - Vector((0, q * 0.04, 0.05)) * s, (0, q * 0.8, 0.7), 0.85 * s, 0.085 * s, lod, curl=0.5)
    if lod == 0:
        lashing(m, (x, y, z + 0.17 * s), 0.17 * s, lod, 'X', 0.13 * s)


def ridge(b, half=None, at=None, s=1.0, reach=None):
    """The crossed poles at both ends of a house's ridge, and the log that lies along it."""
    m, look, lod = b.m, b.look, b.lod
    (hx, hy), (cx, cy) = half or b.lv[-1].half, at or b.sh.at
    r = b.sh.roof['reach'] if reach is None else reach
    q = max(0.25, hx + r - (hy + r) * 0.92)
    log(m, (cx - q - 0.35, cy, b.end + 0.02), (cx + q + 0.35, cy, b.end + 0.02), 0.13 * s, lod, look.frame['X'], taper=1)
    for e in (-1, 1):
        crossed(m, look, cx + e * (q + 0.02), cy, b.end, lod, s)


def fence(m, cols, p, q, lod, high=1.5, rails=3, z=0.0, step=2.0, r=0.09):
    """Log posts and rails from p to q."""
    a, b = Vector((*p, z)), Vector((*q, z))
    n = max(1, round((b - a).length / step))
    for k in range(n + 1):
        c = a.lerp(b, k / n)
        log(m, c - UP * 0.4, c + UP * (high + 0.12), r * 1.25, lod, end=lod < 2)
    for k in range(rails if lod < 2 else 1):
        h = high * (k + 0.75) / rails if lod < 2 else high * 0.75
        log(m, a + UP * h, b + UP * h, r * (0.8 if lod < 2 else 1.8), min(2, lod + 1), end=False, taper=1)
    n = max(1, round((b - a).length / 1.0)) if abs(p[0] - q[0]) > 0.05 and abs(p[1] - q[1]) > 0.05 else 1
    for k in range(n):
        c, d = a.lerp(b, k / n), a.lerp(b, (k + 1) / n)
        cols.append(((min(c.x, d.x) - r, min(c.y, d.y) - r, z), (max(c.x, d.x) + r, max(c.y, d.y) + r, z + high)))


def stretched(m, M, w, h, lod, k=0):
    """A hide laced into a frame of poles to dry. It stands on the ground of M, leaning a little back."""
    if lod == 2:
        m.box((-w / 2, -0.03, 0.3), (w / 2, 0.03, h), _hide(k), M=M)
        return
    dark = P.timber(BEAM)
    N = M @ Matrix.Rotation(-0.16, 4, 'X')
    for s in (-1, 1):
        m.strut(N @ Vector((s * w / 2, 0, 0)), N @ Vector((s * w / 2, 0, h + 0.15)), 0.08, 0.08, dark['Z'])
    for z in (0.35, h):
        m.strut(N @ Vector((-w / 2 - 0.12, 0, z)), N @ Vector((w / 2 + 0.12, 0, z)), 0.07, 0.07, dark['X'])
    a, b, c = w / 2 - 0.16, 0.5, h - 0.15
    ring = [(-a * 0.55, c), (0, c - 0.1), (a * 0.55, c), (a, c - 0.12), (a * 0.72, (b + c) / 2 + 0.1), (a * 0.96, b + 0.05), (a * 0.5, b + 0.12), (0, b - 0.03), (-a * 0.5, b + 0.12), (-a * 0.96, b + 0.05), (-a * 0.72, (b + c) / 2 + 0.1), (-a, c - 0.12)]
    for y, hint in ((-0.012, (0, -1, 0)), (0.012, (0, 1, 0))):
        m.add([(x, y, z) for x, z in ring], [tuple(range(12))], _hide(k), M=N, smooth=False, hint=hint)
    if lod == 0:
        for x, z in ring:
            e = (max(-w / 2, min(w / 2, x * 1.35)), 0, z) if abs(x) > a * 0.8 else (x, 0, h if z > 1 else 0.35)
            m.strut(N @ Vector((x * 0.97, 0, z)), N @ Vector(e), 0.014, 0.014, G.dot('#8f7a4c'))


def curtain(m, x0, x1, y, z0, z1, lod, k=0, gap=0.5):
    """Hides hung in a doorway, drawn aside. gap: how wide a way is left between."""
    if lod == 2:
        return
    c = (x0 + x1) / 2
    for s in (-1, 1):
        a, b = c + s * (x1 - x0) / 2, c + s * gap / 2
        n = 5
        for i in range(n):
            u0, u1 = a + (b - a) * i / n, a + (b - a) * (i + 1) / n
            lo, hi = sorted((u0, u1))
            d = 0.035 * (i % 2)
            m.box((lo, y - 0.02 - d, z0 + 0.12 + 0.05 * ((i * 3) % 4)), (hi, y + 0.02 - d, z1), _hide(k + (i == 2)), skip=('top',))


def basket(m, at, lod, s=1.0, cols=None, seed=1, foot=True):
    """An iron basket of fire on three legs: all the light the sect allows out of doors."""
    x, y, z = at
    M, iron = Matrix.Translation(at), _iron()
    top = 1.15 * s if foot else 0.0
    if foot:
        for k in range(3):
            a = math.tau * k / 3 + 0.4
            P.pole(m, (x + 0.42 * s * math.cos(a), y + 0.42 * s * math.sin(a), z), (x + 0.16 * s * math.cos(a), y + 0.16 * s * math.sin(a), z + top), 0.035 * s, iron, n=5 if lod == 0 else 4)
    m.lathe([(0, top - 0.02), (0.22 * s, top), (0.26 * s, top + 0.06 * s), (0.18 * s, top + 0.08 * s), (0, top + 0.08 * s)], iron, n=(10, 7, 5)[lod], M=M, smooth=False)
    if lod < 2:
        for k in range(9 if lod == 0 else 5):
            a = math.tau * k / (9 if lod == 0 else 5)
            m.strut((x + 0.24 * s * math.cos(a), y + 0.24 * s * math.sin(a), z + top), (x + 0.4 * s * math.cos(a), y + 0.4 * s * math.sin(a), z + top + 0.62 * s), 0.03 * s, 0.03 * s, iron)
        for h, r in ((0.3, 0.33), (0.6, 0.405)):
            m.lathe([(r * s, top + h * s), (r * s + 0.025, top + h * s), (r * s + 0.025, top + h * s + 0.04), (r * s, top + h * s + 0.04)], iron, n=9 if lod == 0 else 6, M=M, smooth=False)
    m.lathe([(0.24 * s, top + 0.08 * s), (0.31 * s, top + 0.34 * s), (0, top + 0.42 * s)], H.coals(), n=(8, 6, 5)[lod], M=M, smooth=False)
    H.flames(m, (x, y, z + top + 0.3 * s), 0.3 * s, 0.75 * s, lod, seed=seed)
    if cols is not None:
        cols.append(((x - 0.4 * s, y - 0.4 * s, z), (x + 0.4 * s, y + 0.4 * s, z + top + 0.6 * s)))


def straw(m, rnd, x0, x1, y0, y1, z, lod, deep=0.16):
    """Bedding, higher in the corners than where something has lain."""
    n = (4, 2, 1)[lod]
    for i in range(n):
        for j in range(max(1, n // 2)):
            a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
            c, d = y0 + (y1 - y0) * j / max(1, n // 2), y0 + (y1 - y0) * (j + 1) / max(1, n // 2)
            m.taper(((a + b) / 2, (c + d) / 2), z, z + deep * rnd.uniform(0.6, 1.2), (b - a, d - c), ((b - a) * 0.7, (d - c) * 0.6), _hay(), skip=('bottom',))


def trough(m, look, at, w, lod, turn=0, water=False):
    """A log hollowed out, on two crossed feet."""
    M = Matrix.Translation(at) @ kit.rot_z(turn)
    n = (9, 7, 5)[lod]
    ring = [(0.28 * math.cos(math.pi * (1 + i / (n - 1))), 0.52 + 0.3 * math.sin(math.pi * (1 + i / (n - 1)))) for i in range(n)]
    inner = [(q * 0.76, 0.52 + (h - 0.52) * 0.66) for q, h in reversed(ring)]
    side = ring + inner
    k = len(side)
    m.add([(x, y, z) for x in (-w / 2, w / 2) for y, z in side], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [tuple(range(n)), tuple(range(k, k + n))], look.wood['X'], M=M, smooth=False)
    m.box((-w / 2 + 0.1, -0.19, 0.4), (w / 2 - 0.1, 0.19, 0.44), P.flat('#2e3b40', name='vatWater') if water else _hay(), M=M, skip=('bottom',))
    if lod < 2:
        for s in (-1, 1):
            x = s * (w / 2 - 0.3)
            m.box((x - 0.07, -0.34, 0), (x + 0.07, 0.34, 0.26), look.frame['Y'], M=M)
            m.box((-w / 2 + (0 if s < 0 else w - 0.1), -0.27, 0.3), (-w / 2 + (0.1 if s < 0 else w), 0.27, 0.5), look.wood['Y'], M=M)
    return _turned(M, (-w / 2, -0.32, 0), (w / 2, 0.32, 0.55))


def living(m, cols, rnd, at, lod, r=0.8, high=13.0, boughs=6, reach=4.6, size=2.8, start=0.62, lean=(0.4, 0.3), roots=True, vines=1, skip=()):
    """A living tree, left where it stood. Returns the points of its bole."""
    x, y = at
    bark = W._bark()
    spine = [(x, y, -1.2), (x, y, high * 0.14), (x + lean[0] * 0.6, y + lean[1] * 0.3, high * 0.45), (x + lean[0], y + lean[1], high * 0.78), (x + lean[0] * 0.5, y + lean[1] * 1.2, high)]
    radii = [r * 1.45, r, r * 0.84, r * 0.66, r * 0.42]
    W._bole(m, cols, spine, radii, bark, lod)
    if roots:
        W._roots(m, cols, rnd, at, r * 1.25, 7, r * 4.0, r * 1.5, bark, lod, skip=skip)
    W._boughs(m, rnd, spine[1:], radii[1:], boughs, start, reach, reach * 0.36, size, bark, W._leaf(W.JUNGLE), lod, vines=vines, lesser=True)
    return spine


def ladder(m, look, foot, top, lod, w=0.5):
    if lod == 0:
        P.ladder(m, foot, top, w, look.wood, rungs=max(4, round((Vector(top) - Vector(foot)).length / 0.34)), rail=0.05)


# -- in the trees --------------------------------------------------------------------------------------------------------

TREE = F.shape(15.0, 27.0, [dict(half=(3.3, 2.7), bays=(3, 2), h=2.9, win=(0.6, 0.42), r=0.13)], g=4.7, base='none', at=(0.0, -1.7), roof=dict(reach=0.95, rise=2.1, lift=0.25, horn=0.6), z0=0.0)


def tree_house(spec, lod=0):
    """A disciple's house in a living tree: a deck slung round the bole, a log room under thatch with its back to the trunk, and a
    crow's nest above it for whoever has the watch of the birds. The beasts have the ground."""
    b = F.raised(spec, lod, TREE, Look(), Stones())
    m, z, rnd, cols, look = b.m, b.g, b.rnd, b.cols, b.look
    at, bark = (0.0, 2.6), W._bark()
    spine = living(m, cols, rnd, at, lod, r=1.35, high=17.5, boughs=8, reach=6.0, size=3.3, start=0.64, vines=2)
    W._deck(m, cols, (0, 0), 6.7, z - 0.02, lod, gaps=((-math.pi / 2, 1.2),))
    for k in range(7):  # what holds the deck: struts from the bole, and three posts under the front
        a = math.tau * k / 7 + 0.35
        m.tube([((1.0 * math.cos(a), at[1] + 1.0 * math.sin(a), z - 3.0), 0.24), ((5.6 * math.cos(a), 5.6 * math.sin(a), z - 0.28), 0.14)], bark, n=(6, 4, 3)[lod], smooth=True, side_ref=(0, 0, 1))
    for x, y in ((-3.6, -4.6), (3.6, -4.6)):
        log(m, (x * 1.12, y * 1.1, -0.6), (x, y, z - 0.3), 0.2, lod)
        F.solid(b, (x * 1.06 - 0.25, y * 1.05 - 0.25, -0.6), (x * 1.06 + 0.25, y * 1.05 + 0.25, z - 0.3))
    W._flight(m, cols, 0, -6.6, z - 0.02, 1.8, lod, way=-1)
    ridge(b, s=0.85)
    up = 10.9  # the crow's nest
    W._deck(m, cols, (0.6, 2.7), 2.3, up, lod, inner=0.0)
    for k in range(4):
        a = math.tau * k / 4 + 0.6
        m.strut((0.5 + 0.8 * math.cos(a), 2.7 + 0.8 * math.sin(a), up - 1.5), (0.6 + 1.9 * math.cos(a), 2.7 + 1.9 * math.sin(a), up - 0.3), 0.14, 0.14, look.frame['Z'])
    ladder(m, look, (2.4, 3.9, z), (2.2, 3.4, up + 0.2), lod)
    if lod < 2:
        curtain(m, -0.95, 0.95, b.front - 0.16, z, z + 2.45, lod, 0, gap=1.25)
        for s in (-1, 1):
            tusk(m, (s * 1.35, b.front - 0.14, z + 2.45), (s * 0.3, -0.5, 0.35), 0.8, 0.075, lod)
        stretched(m, Matrix.Translation((-4.7, 0.5, z)) @ kit.rot_z(-70), 1.7, 2.0, lod, 0)
        W._lamp(m, (4.4, -3.4, z + 2.5), 0.24, lod)
        log(m, (4.4, -3.4, z), (4.4, -3.4, z + 2.55), 0.06, lod)
        F.jars(b, [(-2.6, -4.85, z)], scale=0.9, body='#6a5a40', lid='#8f7a4c')
        F.logs(b, 1.9, 3.2, -4.95, -4.5, z, rows=4)
    b.things.append(_thing('crowsNest', 'look', (0.6, 0.6, up + 1.0), (0.6, 1.1, up), 0))
    return F.done(b, top=20.0, perches=[[0.6, 2.7, up, 2.0]])


def aviary(spec, lod=0):
    """The great aviary: a cage as high as a hall, of bent poles tied to hoops, round a tree that goes out through its crown. One goes
    in by a small porch with a gate at each end, so that nothing slips past."""
    look, S, m, rnd, cols = _begin(spec, lod)
    R, top, ribs = 9.4, 12.2, (20, 14, 10)[lod]
    y0 = 0.8
    prof = [(1.0, 0.0), (1.045, 0.16), (1.03, 0.36), (0.93, 0.56), (0.74, 0.75), (0.5, 0.89), (0.26, 0.98)]
    prof = prof if lod == 0 else prof[::2]
    cane, dark = P.flat(WOOD, name='beastCane', bands=True), P.flat(BEAM, name='beastLog', bands=True)

    def at(a, r, z):
        return (r * R * math.cos(a), y0 + r * R * math.sin(a), z * top)
    door, half = -math.pi / 2, 0.15  # bearing of the way in, and half its width in radians
    for k in range(ribs):
        a = math.tau * (k + 0.5) / ribs + door
        m.tube([(at(a, r, z), 0.14 - 0.07 * z) for r, z in prof], dark, n=(6, 4, 3)[lod], smooth=True, side_ref=(-math.sin(a), math.cos(a), 0))
        if lod < 2:  # two thinner canes between
            for j in (1, 2) if lod == 0 else (1.5,):
                c = a + math.tau * j / 3 / ribs
                if abs((c - door + math.pi) % math.tau - math.pi) < half:
                    continue
                for (r, z), (q, h) in zip(prof, prof[1:]):
                    m.strut(at(c, r, z), at(c, q, h), 0.045, 0.045, cane)
    seg = (40, 20, 10)[lod]
    for r, z in ([(1.02, 0.08), (1.045, 0.2), (1.03, 0.34), (0.96, 0.5), (0.85, 0.65), (0.66, 0.8), (0.42, 0.93), (0.26, 0.98)] if lod < 2 else [(1.045, 0.2), (0.93, 0.56), (0.5, 0.89)]):  # the hoops
        for k in range(seg):
            a, c = math.tau * k / seg + door, math.tau * (k + 1) / seg + door
            if z < 0.3 and abs(((a + c) / 2 - door + math.pi) % math.tau - math.pi) < half + 0.02:
                continue
            m.strut(at(a, r, z), at(c, r, z), 0.09, 0.09, dark)
    n = 30  # a low wall of stones round its foot, and the ground inside
    for k in range(n if lod < 2 else 12):
        q = n if lod < 2 else 12
        a = math.tau * (k + 0.5) / q + door
        if abs((a - door + math.pi) % math.tau - math.pi) < half + 0.06:
            continue
        long = math.tau * R / q * 0.52
        M = Matrix.Translation(at(a, 1.0, 0)) @ kit.rot_z(math.degrees(a) + 90)
        m.box((-long, -0.3, -0.7), (long, 0.3, 0.55 + 0.05 * (k % 3)), S.face if k % 4 else S.base, M=M, skip=('bottom',))
        for j in (-1, 1):  # what stops one: the cage from the wall up
            c = a + j * math.tau / q / 4
            p = at(c, 1.0, 0)
            cols.append(((p[0] - 0.55, p[1] - 0.55, -0.7), (p[0] + 0.55, p[1] + 0.55, 4.0)))
    m.lathe([(R - 0.2, 0.03), (0, 0.05)], P.flat('#6f5d3f', name='beastEarth', bands=True), n=(30, 18, 10)[lod], M=Matrix.Translation((0, y0, 0)), hint=(0, 0, 1))
    # the tree, and the life of the place: boxes, poles to sit on, a pool
    spine = living(m, cols, rnd, (1.6, y0 + 1.4), lod, r=0.85, high=16.0, boughs=8, reach=5.2, size=2.7, start=0.5, lean=(-1.6, -1.2), vines=2)
    for k, (a, r, z) in enumerate(((0.4, 0.72, 3.4), (2.2, 0.66, 4.6), (3.6, 0.7, 2.8), (5.6, 0.6, 5.4), (1.4, 0.55, 6.6))):
        p, q = Vector(at(a, r, z / top)), Vector(at(a + 1.0, r * 1.08, (z + 0.4) / top))
        log(m, p, q, 0.075, lod, cane)
        if lod < 2:
            for e in (p, q):
                m.strut(tuple(e), (e.x, e.y, min(top * 0.72, e.z + 3.4)), 0.02, 0.02, G.dot('#8f7a4c'))
        if lod == 0:
            c = p.lerp(q, 0.35)
            nest(m, rnd, (c.x, c.y, c.z + 0.05), 0.42, 0)
    if lod < 2:
        for k in range(6):  # boxes on the bole
            a, z = 1.1 * k + 0.4, 2.4 + 0.75 * k
            c = Vector(spine[1]).lerp(Vector(spine[2]), min(1, (z - 2.2) / 5.0))
            M = Matrix.Translation((c.x, c.y, z)) @ kit.rot_z(math.degrees(a))
            m.box((-0.24, -1.12, 0), (0.24, -0.66, 0.5), look.wood['Z'], M=M)
            m.box((-0.3, -1.2, 0.5), (0.3, -0.62, 0.56), look.frame['X'], M=M)
            m.box((-0.09, -1.13, 0.2), (0.09, -1.115, 0.38), _dark(), M=M)
            m.box((-0.02, -1.3, 0.12), (0.02, -1.1, 0.15), look.frame['Y'], M=M)
        cols.append(trough(m, look, (-4.6, y0 + 1.2, 0), 2.4, lod, 70, water=True))
        cols.append(trough(m, look, (4.2, y0 - 4.4, 0), 2.0, lod, -20))
    m.lathe([(1.7, 0.02), (1.75, 0.22), (1.35, 0.24), (1.3, 0.1), (0, 0.1)], S.base, n=(14, 9, 6)[lod], M=Matrix.Translation((-3.6, y0 + 5.0, 0)), smooth=False)
    if lod < 2:
        m.lathe([(1.32, 0.17), (0, 0.17)], P.flat('#2e3b40', name='vatWater'), n=14, M=Matrix.Translation((-3.6, y0 + 5.0, 0)), hint=(0, 0, 1))
    # the porch
    ya, yb = y0 - R - 2.9, y0 - R + 0.6
    for x in (-1.25, 1.25):
        for y in (ya, yb):
            log(m, (x, y, -0.4), (x, y, 2.95), 0.13, lod)
        cols.append(((x - 0.13, ya - 0.13, 0), (x + 0.13, yb + 0.13, 2.9)))
        for k in range(9 if lod == 0 else 5 if lod == 1 else 0):
            y = ya + (yb - ya) * (k + 0.5) / (9 if lod == 0 else 5)
            m.box((x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 2.75), cane, skip=('top', 'bottom'))
        m.box((x - 0.07, ya, 2.75), (x + 0.07, yb, 2.9), look.frame['Y'])
        if lod == 0:
            m.box((x - 0.05, ya, 1.1), (x + 0.05, yb, 1.2), look.frame['Y'])
    end = LS._hip(m, look, (0, (ya + yb) / 2), (1.3, (yb - ya) / 2), 2.95, 0.5, 1.1, lod, lift=0.12, horn=0.4)
    crossed(m, look, 0, ya + 0.5, end - 0.25, lod, 0.6)
    if lod < 2:
        for y, s in ((ya, 1), (yb, -1)):  # two gates, both standing open
            for q in (-1, 1):
                M = Matrix.Translation((q * 1.12, y, 0)) @ kit.rot_z((-78 if q > 0 else 78) * -1 + (180 if q > 0 else 0))
                for k in range(4):
                    m.box((0.05 + 0.3 * k - 0.025, -0.025, 0.1), (0.05 + 0.3 * k + 0.025, 0.025, 2.35), cane, M=M)
                for z in (0.25, 1.2, 2.2):
                    m.box((0, -0.035, z), (1.02, 0.035, z + 0.07), look.frame['X'], M=M)
    things = [_thing('birdTrough', 'feed', (4.2, y0 - 4.4, 0.6), (4.0, y0 - 5.4, 0), 180), _thing('birdPool', 'look', (-3.6, y0 + 5.0, 0.3), (-3.0, y0 + 2.7, 0), 180)]
    return L._out(m, cols, 18.0, things=things, perches=[[2.0, y0 + 1.0, 5.0, 1.0]])


def nest(m, rnd, at, r, lod, eggs=0, deep=0.55, n=None):
    """Sticks laid round and round until they hold."""
    x, y, z = at
    M = Matrix.Translation(at)
    twig = P.flat('#6f5a3f', name='beastTwig', bands=True)
    k = (16, 10, 7)[lod]
    m.lathe([(r * 0.7, 0), (r, r * deep * 0.55), (r * 1.02, r * deep), (r * 0.8, r * deep * 1.02), (r * 0.55, r * deep * 0.45), (0, r * deep * 0.32)], twig, n=k, M=M, smooth=False)
    for i in range((n or 34) if lod == 0 else (n or 34) // 3 if lod == 1 else 0):
        a, h = i * 2.399, rnd.uniform(0.15, 1.05) * deep * r
        q, long = r * (0.82 + 0.2 * min(1, h / (deep * r))), r * rnd.uniform(0.5, 0.8)
        c = Vector((x + q * math.cos(a), y + q * math.sin(a), z + h))
        d = Vector((-math.sin(a), math.cos(a), rnd.uniform(-0.2, 0.2))).normalized() * long
        d += Vector((math.cos(a), math.sin(a), 0)) * rnd.uniform(-0.12, 0.2) * r
        m.strut(tuple(c - d), tuple(c + d), r * 0.05, r * 0.05, twig if i % 3 else P.flat(WOOD, name='beastCane', bands=True))
    for i in range(eggs if lod < 2 else 0):
        a = math.tau * i / eggs + 0.6
        P.ball(m, (x + r * 0.26 * math.cos(a), y + r * 0.26 * math.sin(a), z + r * deep * 0.32 + r * 0.17), r * 0.17, P.flat(('#c9c1a4', '#8fa08c')[i % 2], name=('dotc9c1a4', 'dot8fa08c')[i % 2]), n=9, rings=7, squash=(0.8, 0.8, 1.1))


# -- the houses ------------------------------------------------------------------------------------------------------------

LOFT = F.shape(13.0, 12.0, [dict(half=(4.3, 3.6), bays=(3, 3), h=4.0, skirt=(1.55, 0.58)), dict(half=(3.75, 3.0), bays=(3, 1), h=3.5, skirt=(1.45, 0.6), win=(0.5, 0.4)), dict(half=(2.9, 2.2), bays=(1, 1), h=2.9, win=(0.0, 0.0))],
               g=0.8, at=(0.0, 0.4), stair=2.6, roof=dict(reach=1.1, rise=2.3, lift=0.3, horn=0.7))


def bird_loft(spec, lod=0):
    """The message birds' tower: a room for the keeper, a room for the letters, and over them a loft with no window in it, only holes,
    row over row, each with its sill worn pale by feet."""
    b = F.raised(spec, lod, LOFT, Look(), Stones())
    m, look, v, (cx, cy) = b.m, b.look, b.lv[2], b.sh.at
    hx, hy = v.half
    for face, wide, deep in ((0, hx, hy), (180, hx, hy), (90, hy, hx), (-90, hy, hx)):
        M = Matrix.Translation((cx, cy, v.z)) @ kit.rot_z(face)
        n = round(2 * wide / 0.62)
        if lod == 2:
            m.box((-wide + 0.3, -deep - 0.03, 0.3), (wide - 0.3, -deep + 0.1, v.h - 0.6), _dark(), M=M)
            continue
        m.box((-wide + 0.14, -deep - 0.05, 0.12), (wide - 0.14, -deep + 0.02, v.h - 0.52), P.planked(WOOD, 0.3), M=M)
        for k in range(4 if lod == 0 else 2):
            z = 0.32 + 0.54 * k if lod == 0 else 0.5 + 1.0 * k
            m.box((-wide + 0.16, -deep - 0.26, z - 0.06), (wide - 0.16, -deep - 0.04, z), look.wood['X'], M=M)
            if lod == 1:
                m.box((-wide + 0.3, -deep - 0.06, z + 0.03), (wide - 0.3, -deep - 0.04, z + 0.3), _dark(), M=M)
                continue
            for i in range(n):
                x = -wide + 0.16 + (2 * wide - 0.32) * (i + 0.5) / n
                m.add([(x - 0.12, -deep - 0.056, z + 0.02), (x + 0.12, -deep - 0.056, z + 0.02), (x + 0.12, -deep - 0.056, z + 0.2), (x + 0.06, -deep - 0.056, z + 0.3), (x - 0.06, -deep - 0.056, z + 0.3), (x - 0.12, -deep - 0.056, z + 0.2)], [tuple(range(6))], _dark(), M=M, smooth=False, hint=(0, -1, 0))
    ridge(b, s=0.85)
    for k, (z, s) in enumerate(((b.lv[2].z + 0.15, 1), (b.lv[2].z + 0.15, -1))):  # long poles for those that wait their turn
        y = cy + s * 1.4
        log(m, (-5.6, y, z), (5.6, y, z), 0.075, lod, look.wood['X'], taper=1)
        for e in (-1, 1) if lod < 2 else ():
            m.strut((e * 5.3, y, z), (e * 3.6, y, z - 0.75), 0.07, 0.07, look.frame['X'])
    if lod < 2:
        tusk(m, (-1.4, b.front - 0.1, b.g + 2.75), (-0.35, -0.5, 0.3), 0.9, 0.08, lod)
        tusk(m, (1.4, b.front - 0.1, b.g + 2.75), (0.35, -0.5, 0.3), 0.9, 0.08, lod)
        curtain(m, -0.95, 0.95, b.front - 0.2, b.g, b.g + 2.5, lod, 1, gap=1.3)
        x, y = 5.4, -3.6  # crates that birds travel in
        for k, (dx, dy, dz) in enumerate(((0, 0, 0), (0, 0.85, 0), (0.05, 0.4, 0.62))):
            p = Vector((x + dx, y + dy, b.g + dz))
            m.box(tuple(p + Vector((-0.4, -0.36, 0))), tuple(p + Vector((0.4, 0.36, 0.58))), look.wood['X'])
            P.panel(m, look.window, tuple(p + Vector((0, -0.37, 0.29))), 0.66, 0.44, depth=0.02)
            P.panel(m, look.window, tuple(p + Vector((-0.41, 0, 0.29))), 0.6, 0.44, face=-90, depth=0.02)
        F.solid(b, (x - 0.45, y - 0.4, b.g), (x + 0.5, y + 1.25, b.g + 1.2))
    F.bench(b, -3.0, b.front - 0.5, b.g, w=1.7)
    return F.done(b, top=b.end + 1.5, perches=[[0, cy, b.end, 1.0]])


JARS = F.shape(16.0, 13.4, [dict(half=(6.2, 4.4), bays=(5, 3), h=3.3, stone=True, slits=(4, 2, 0.5, 0.34))], g=0.3, at=(0.0, 0.8), stair=2.4, roof=dict(reach=1.7, rise=2.5, lift=0.12, horn=0.4))


def jar_hall(spec, lod=0):
    """Where the gu are kept: thick low walls with slots for windows, a roof of living turf that keeps it one warmth all year, clay
    pipes for breath, and old jars set mouth down along the wall. A line of white is drawn before the door."""
    b = F.raised(spec, lod, JARS, Look(straw=TURF), Stones())
    m, g, rnd, look = b.m, b.g, b.rnd, b.look
    clay = P.flat('#7a5a40')
    for i, (x, y) in enumerate(((-4.2, 1.6), (0.0, 0.8), (4.2, 1.6), (-2.1, 0.0), (2.1, 0.0))):  # breathing pipes
        z = b.end - 0.9 if abs(x) > 3 else b.end - 0.35
        m.lathe([(0.24, z - 0.6), (0.2, z + 0.9), (0.27, z + 0.94), (0.27, z + 1.06), (0.13, z + 1.06), (0.13, z + 0.9)], clay, n=(10, 7, 5)[lod], M=Matrix.Translation((x, y, 0)), smooth=False)
        if lod < 2:
            m.lathe([(0.36, z + 1.22), (0, z + 1.42)], clay, n=8, M=Matrix.Translation((x, y, 0)), smooth=False)
            for k in range(3):
                a = math.tau * k / 3
                m.box((x + 0.2 * math.cos(a) - 0.025, y + 0.2 * math.sin(a) - 0.025, z + 1.02), (x + 0.2 * math.cos(a) + 0.025, y + 0.2 * math.sin(a) + 0.025, z + 1.26), clay)
    if lod < 2:
        for s in (-1, 1):  # jars mouth down, sunk along the foot of the wall
            for k in range(6):
                x = s * (1.9 + 0.74 * k)
                M = Matrix.Translation((x, b.front - 0.62, g))
                m.lathe([(0.2, 0), (0.24, 0.06), (0.33, 0.2), (0.3, 0.46), (0.16, 0.62), (0, 0.64)], P.flat(('#5a4636', '#7a5a40', '#4c5a52')[k % 3]), n=10 if lod == 0 else 6, M=M)
            F.solid(b, (min(s * 1.6, s * 5.95), b.front - 0.95, g), (max(s * 1.6, s * 5.95), b.front - 0.3, g + 0.64))
            log(m, (s * 1.62, b.front - 1.9, g - 0.3), (s * 1.5, b.front - 1.75, g + 3.2), 0.13, lod)  # the porch: two posts, a lintel, skulls of what the gu ate
            F.solid(b, (s * 1.56 - 0.16, b.front - 1.98, g), (s * 1.56 + 0.16, b.front - 1.66, g + 3.2))
            tusk(m, (s * 1.5, b.front - 1.78, g + 3.1), (s * 0.7, -0.2, 0.5), 1.05, 0.1, lod)
        log(m, (-2.1, b.front - 1.76, g + 2.95), (2.1, b.front - 1.76, g + 2.95), 0.12, lod, taper=1)
        for x in (-0.8, 0.0, 0.8):
            skull(m, (x, b.front - 1.92, g + 2.95), 0.3, lod)
        m.box((-1.25, b.front - 1.28, g - 0.002), (1.25, b.front - 1.14, g + 0.014), G.dot('#e4dcc8'), skip=('bottom',))
        tuft = W._leaf(W.JUNGLE)
        eave = P.eave_for(g + 3.3, 4.4, 6.1, 2.5, top=0.0)
        for k in range(90 if lod == 0 else 24):  # what has seeded itself in the turf
            x, y = rnd.uniform(-7.2, 7.2), rnd.uniform(-4.8, 6.4)
            z = eave + 2.5 * min((6.1 - abs(y - 0.8)) / 6.1, (7.9 - abs(x)) / 5.61) ** 1.4 - 0.08
            for j in range(3 if lod == 0 else 1):
                a, s = k + 2.1 * j, rnd.uniform(0.35, 0.6) * (1 if lod == 0 else 1.6)
                G.leaf(m, (x, y, z), (math.cos(a), math.sin(a), 0), s, 0.1 if lod == 0 else 0.2, tuft[(k + j) % 3], droop=0.2, rise=1.5, parts=2)
    basket(m, (-3.6, -5.0, g), lod, 1.0, b.cols, seed=3)
    return F.done(b, top=b.end + 1.2)


def skull(m, at, s, lod, face=0):
    """A beast's skull, long in the jaw, seen from the front."""
    M = Matrix.Translation(at) @ kit.rot_z(face)
    P.ball(m, M @ Vector((0, 0, 0.1 * s)), 0.5 * s, _bone(), n=8 if lod == 0 else 6, rings=5 if lod == 0 else 3, squash=(0.9, 0.8, 0.75))
    m.taper((0, -0.32 * s), -1.0 * s, 0.05 * s, (0.3 * s, 0.24 * s), (0.62 * s, 0.5 * s), _bone(), M=M)
    if lod == 0:
        for q in (-1, 1):
            m.box((q * 0.2 * s - 0.09 * s, -0.6 * s, -0.16 * s), (q * 0.2 * s + 0.09 * s, -0.5 * s, 0.06 * s), _dark(), M=M)


SERPENT = F.shape(21.0, 12.0, [dict(half=(8.2, 3.7), bays=(7, 3), h=3.5, win=(0.5, 0.3))], g=0.6, at=(0.0, 0.9), stair=2.6, roof=dict(reach=1.2, rise=2.3, lift=0.25, horn=0.6))


def serpent_house(spec, lod=0):
    """A long warm house. A fire at each end heats the stones they lie on, steam goes out along the ridge, and at the foot of the wall
    there are round ways, each with a worn log to come and go by."""
    b = F.raised(spec, lod, SERPENT, Look(), Stones())
    m, g, look, (cx, cy) = b.m, b.g, b.look, b.sh.at
    F.louvre(b, (4.6, 0.75), high=0.8, rise=0.9, reach=0.7)
    for e in (-1, 1):
        crossed(m, look, e * 5.0, cy, b.end - 0.1, lod, 0.7)
    smoke = []
    for s in (-1, 1):
        F.chimney(b, s * 7.6, cy + 2.2, g + 2.9, g + 7.2 - 0.7 * (s > 0), w=0.95)
        smoke.append([s * 7.6, cy + 2.2, g + 7.8 - 0.7 * (s > 0), 0])
        m.box((s * 8.25 - 0.55, cy + 1.3, g), (s * 8.25 + 0.55, cy + 3.1, g + 1.5), b.S.face, skip=('bottom',))  # the stoke hole, fed from outside
        m.box((s * 8.81 - 0.02, cy + 1.85, g + 0.3), (s * 8.81 + 0.02, cy + 2.55, g + 0.95), H.coals())
        F.solid(b, (s * 8.25 - 0.56, cy + 1.3, g), (s * 8.25 + 0.56, cy + 3.1, g + 1.5))
    if lod < 2:
        bay = 2 * 8.2 / 7
        for k in (0, 1, 2, 4, 5, 6):  # their ways, in the middle of each bay
            x = -8.2 + bay * (k + 0.5)
            M = Matrix.Translation((x, b.front, g + 0.42)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(0.36, -0.02), (0.36, 0.14), (0.26, 0.14), (0.26, 0.02), (0, 0.02)], look.frame['Z'], n=12 if lod == 0 else 8, M=M, smooth=False)
            m.lathe([(0.255, 0.05), (0, 0.05)], _dark(), n=12, M=M, hint=(0, -1, 0))
        for s in (-1, 1):  # a shelf of flat stones in the sun before them
            m.box((min(s * 2.0, s * 8.0), b.front - 1.0, g), (max(s * 2.0, s * 8.0), b.front - 0.16, g + 0.14), b.S.dressed, skip=('bottom',))
            for k in range(3):
                x = s * (2.9 + 2.0 * k)
                P.ball(m, (x, b.front - 0.62, g + 0.12), 0.5, b.S.dark, n=9, rings=4, squash=(1.3, 0.7, 0.32))
            F.solid(b, (min(s * 2.0, s * 8.0), b.front - 1.0, g), (max(s * 2.0, s * 8.0), b.front - 0.16, g + 0.3))
        curtain(m, -0.95, 0.95, b.front - 0.18, g, g + 2.5, lod, 0, gap=1.2)
        F.logs(b, -7.9, -5.7, 5.0, 5.5, g, rows=6, r=0.09)
    return F.done(b, top=b.end + 0.9, smoke=smoke)


SICKBEASTS = F.shape(23.0, 16.0, [dict(half=(8.6, 5.0), bays=(7, 3), h=4.7, win=(0.55, 0.34), r=0.19)], g=0.4, at=(0.0, 1.4), stair=6.0, door=(2.7, 3.0), roof=dict(reach=1.5, rise=3.0, lift=0.3, horn=0.8), ramp=False)


def beast_infirmary(spec, lod=0):
    """The beasts' sick house. A door a bear can use, a sling on a tripod for one that cannot stand, clean straw by the load; and they
    boil the cloths out here because of the smell."""
    b = F.raised(spec, lod, SICKBEASTS, Look(), Stones())
    m, g, look, rnd, (cx, cy) = b.m, b.g, b.look, b.rnd, b.sh.at
    ridge(b, s=1.15)
    F.chimney(b, -6.4, cy + 2.6, g + 4.0, g + 9.6, w=1.0)
    x, y, top = 6.8, -5.3, 5.2  # the tripod and its sling
    for k in range(3):
        a = math.tau * k / 3 + math.pi / 2
        log(m, (x + 1.9 * math.cos(a), y + 1.5 * math.sin(a), g - 0.1), (x - 0.18 * math.cos(a), y - 0.18 * math.sin(a), g + top), 0.13, lod)
        F.solid(b, (x + 1.8 * math.cos(a) - 0.2, y + 1.42 * math.sin(a) - 0.2, g), (x + 1.8 * math.cos(a) + 0.2, y + 1.42 * math.sin(a) + 0.2, g + 1.6))
    lashing(m, (x, y, g + top - 0.35), 0.3, lod)
    if lod < 2:
        P.pole(m, (x, y, g + 2.6), (x, y, g + top - 0.4), 0.03, G.dot('#8f7a4c'), n=4)
        log(m, (x - 0.85, y, g + 2.55), (x + 0.85, y, g + 2.55), 0.06, lod, look.wood['X'])
        n = 8
        pts = [(x - 0.8 + 1.6 * i / n, g + 2.45 - 1.25 * math.sin(math.pi * i / n) ** 0.7) for i in range(n + 1)]
        v = [(q, yy, z) for q, z in pts for yy in (y - 0.45, y + 0.45)]
        f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
        m.add(v, f, _hide(0), smooth=True, hint=(0, 0, 1))
        m.add([(q, yy, z - 0.03) for q, yy, z in v], f, _hide(1), smooth=True, hint=(0, 0, -1))
    if lod < 2:
        x = -7.0  # cloths boiling, and a line of them
        m.lathe([(0.62, 0), (0.62, 0.5), (0.5, 0.56), (0.42, 0.56)], b.S.face, n=12, M=Matrix.Translation((x, -5.4, g)), smooth=False)
        m.box((x - 0.18, -6.04, g + 0.08), (x + 0.18, -5.98, g + 0.36), H.coals())
        m.lathe([(0.3, 0.5), (0.52, 0.66), (0.56, 0.95), (0.5, 0.95), (0.46, 0.85), (0, 0.85)], _iron(), n=12, M=Matrix.Translation((x, -5.4, g)), smooth=False)
        F.solid(b, (x - 0.6, -6.0, g), (x + 0.6, -4.8, g + 0.95))
        for q in (-10.4, -8.4):
            log(m, (q, -5.8, g - 0.1), (q, -5.8, g + 2.3), 0.05, lod)
        m.box((-10.4, -5.81, g + 2.2), (-8.4, -5.79, g + 2.22), look.frame['X'])
        for k in range(3):
            m.box((-10.25 + 0.62 * k, -5.815, g + 0.9 + 0.2 * (k % 2)), (-9.78 + 0.62 * k, -5.785, g + 2.2), kit.painted('kitClothd8cdb2', '#d8cdb2', scale=3, depth=0.08))
        bales(b, 3.6, b.front - 0.55, g, 2)
        cols = trough(m, look, (-3.7, b.front - 0.6, g), 2.6, lod, 0, water=True)
        b.cols.append(cols)
        for s in (-1, 1):
            tusk(m, (s * 1.95, b.front - 0.2, g + 3.1), (s * 0.45, -0.5, 0.35), 1.5, 0.13, lod)
    b.things.append(_thing('beastSling', 'look', (6.8, -5.3, g + 1.6), (5.2, -5.9, g), 90))
    return F.done(b, top=b.end + 1.7, smoke=[[-6.4, cy + 2.6, round(g + 10.2, 2), 0]])


def bales(b, x, y, z, rows=2):
    """Straw tied in bales."""
    m = b.m
    for k in range(rows):
        for i in range(3 - k):
            a = x - 0.95 + 0.98 * i + 0.49 * k
            m.box((a - 0.46, y - 0.3, z + 0.46 * k), (a + 0.46, y + 0.3, z + 0.46 * (k + 1) - 0.02), _hay())
            if b.lod == 0:
                for q in (-0.22, 0.22):
                    m.box((a + q - 0.02, y - 0.315, z + 0.46 * k - 0.0), (a + q + 0.02, y + 0.315, z + 0.46 * (k + 1) - 0.008), G.dot('#8f7a4c'))
    F.solid(b, (x - 1.42, y - 0.32, z), (x + 1.5, y + 0.32, z + 0.46 * rows))


# -- where they are kept, tried and sold ---------------------------------------------------------------------------------------

def kennels(spec, lod=0):
    """Six pens under one long roof, barred with iron. Straw in all of them, and water. In the fifth the straw has not been lain on; a
    board with a name is over it, a collar on its hook, and somebody keeps the bowl full."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, n, hx, y0, y1 = spec['w'], spec['d'], 6, spec['w'] / 2 - 0.7, -1.5, spec['d'] / 2 - 0.7
    pen, h, iron, things = 2 * hx / n, 3.0, _iron(), []
    m.box((-hx - 0.4, y0 - 1.9, -0.8), (hx + 0.4, y1 + 0.35, 0.14), S.face, skip=('bottom',))
    cols.append(((-hx - 0.4, y0 - 1.9, -0.8), (hx + 0.4, y1 + 0.35, 0.14)))
    m.box((-hx - 0.1, y1 - 0.14, 0.14), (hx + 0.1, y1 + 0.14, h + 0.6), look.wall, skip=('bottom',))
    cols.append(((-hx - 0.1, y1 - 0.14, 0), (hx + 0.1, y1 + 0.14, h)))
    for k in range(n + 1):
        x = -hx + pen * k
        m.box((x - 0.1, y0, 0.14), (x + 0.1, y1 - 0.14, 2.0 if 0 < k < n else h + 0.3), look.wall if lod < 2 else look.wood['Y'], skip=('bottom', 'back'))
        cols.append(((x - 0.12, y0, 0), (x + 0.12, y1, 2.2)))
        log(m, (x, y0, -0.2), (x, y0, h), 0.15, lod)
        if lod < 2:
            log(m, (x, y0 - 1.55, -0.2), (x, y0 - 1.55, h - 0.35), 0.11, lod)
            cols.append(((x - 0.12, y0 - 1.67, 0), (x + 0.12, y0 - 1.43, h - 0.4)))
            m.strut((x, y0 - 2.0, h - 0.5), (x, y0 + 0.2, h + 0.22), 0.11, 0.13, look.frame['Y'])
    for k in range(n):
        a, b = -hx + pen * k + 0.16, -hx + pen * (k + 1) - 0.16
        c = (a + b) / 2
        if lod < 2:
            for i in range(9 if lod == 0 else 5):  # bars, and the gate in them
                x = a + (b - a) * (i + 0.5) / (9 if lod == 0 else 5)
                m.box((x - 0.022, y0 - 0.022, 0.2), (x + 0.022, y0 + 0.022, 2.35), iron, skip=('top', 'bottom'))
            for z in (0.24, 1.25, 2.3):
                m.box((a, y0 - 0.04, z), (b, y0 + 0.04, z + 0.07), iron)
            straw(m, rnd, a + 0.1, b - 0.1, y1 - 1.9, y1 - 0.25, 0.14, lod, 0.32 if k == 4 else 0.2)
            m.lathe([(0.2, 0), (0.27, 0.13), (0.23, 0.13), (0.18, 0.04), (0, 0.04)], P.flat('#5a5a4c'), n=9, M=Matrix.Translation((b - 0.45, y0 + 0.55, 0.14)), smooth=False)
            m.lathe([(0.22, 0.1), (0, 0.1)], P.flat('#2e3b40', name='vatWater'), n=9, M=Matrix.Translation((b - 0.45, y0 + 0.55, 0.14)), hint=(0, 0, 1))
        else:
            m.box((a, y0 - 0.03, 0.2), (b, y0 + 0.03, 2.35), look.window)
        cols.append(((a, y0 - 0.08, 0), (b, y0 + 0.08, 2.4)))
        if lod < 2:  # a tally on every pen; on the fifth a proper board
            if k == 4:
                m.box((c - 0.62, y0 - 0.2, 2.42), (c + 0.62, y0 - 0.12, 2.84), look.wood['X'])
                m.box((c - 0.68, y0 - 0.22, 2.84), (c + 0.68, y0 - 0.1, 2.9), look.frame['X'])
                for i, (p, q, r, s) in enumerate(((-0.42, 0.1, -0.12, 0.14), (-0.3, 0.02, -0.26, 0.34), (0.02, 0.2, 0.3, 0.24), (0.14, 0.06, 0.18, 0.34), (0.06, 0.05, 0.28, 0.09), (0.36, 0.08, 0.4, 0.3))):
                    m.box((c + p, y0 - 0.208, 2.42 + q), (c + r, y0 - 0.2, 2.42 + s), G.dot('#e4dcc8'))
                M = Matrix.Translation((a + 0.12, y0 - 0.16, 1.55)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
                m.lathe([(0.14, -0.03), (0.17, -0.03), (0.17, 0.03), (0.14, 0.03), (0.14, -0.03)], P.flat('#8a3a2a'), n=12, M=M, smooth=False)
            else:
                m.box((c - 0.2, y0 - 0.1, 1.55), (c + 0.2, y0 - 0.05, 1.82), look.wood['X'])
    # one roof, falling from the back to the front over the walk
    z0, z1, ya, yb = h - 0.52, h + 1.5, y0 - 2.35, y1 + 0.75
    ym, zm = y1 - 1.15, h + 1.72
    prof = [(ya, z0), (ym, zm), (yb, h + 0.62)]
    mats = look.roof(lod)
    for (a, p), (b, q) in zip(prof, prof[1:]):
        v = [(x, y, z) for y, z in ((a, p), (b, q)) for x in (-hx - 0.75, hx + 0.75)]
        t = 0.2
        m.add(v + [(x, y, z - t) for x, y, z in v], [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)], mats['tile'], smooth=False)
    for s in (-1, 1):
        x = s * (hx + 0.05)
        m.add([(x, y0, h), (x, y1, h + 0.55), (x, ym, zm - 0.15)], [(0, 1, 2)], look.wall, smooth=False, hint=(s, 0, 0))
        crossed(m, look, s * (hx + 0.55), ym, zm, lod, 0.9)
    log(m, (-hx - 0.9, ym, zm + 0.02), (hx + 0.9, ym, zm + 0.02), 0.13, lod, taper=1)
    if lod < 2:
        m.box((-hx, y0 - 1.62, h - 0.5), (hx, y0 - 1.48, h - 0.36), look.frame['X'])
        m.box((-hx, y0 - 0.1, h - 0.06), (hx, y0 + 0.1, h + 0.12), look.frame['X'])
        for x in (-hx + pen, 0.0, hx - pen):
            P.lantern(m, (x, y0 - 1.0, h - 0.18), r=0.18, paper='#efe2c0')
    c = -hx + pen * 4.5
    things.append(_thing('emptyPen', 'look', (c, y0, 2.6), (c, y0 - 1.0, 0.14), 0))
    things.append(_thing('kennelBowls', 'feed', (-hx + pen * 1.5, y0, 1.0), (-hx + pen * 1.5, y0 - 1.0, 0.14), 0))
    return L._out(m, cols, h + 3.2, things=things)


def ring(spec, lod=0):
    """A round of logs set on end, sand inside it, and one post in the middle with every tooth and claw it ever had put to it. The higher
    kind is the trial pen: its stakes lean in, and there is a stand over the gate for whoever judges."""
    look, S, m, rnd, cols = _begin(spec, lod)
    high, R = spec.get('high', False), spec['w'] / 2 - 1.3
    tall, door, half = (3.7 if high else 2.0), -math.pi / 2, 1.55 / R
    bark = P.flat(BEAM, name='beastLog', bands=True)
    n = round(math.tau * R / (0.44 if lod == 0 else 0.8 if lod == 1 else 1.9))
    r = math.pi * R / n * (0.98 if lod < 2 else 1.02)
    for k in range(n):
        a = math.tau * (k + 0.5) / n + door
        off = abs((a - door + math.pi) % math.tau - math.pi)
        if off < half:
            continue
        c, s, h = math.cos(a), math.sin(a), tall + 0.28 * math.sin(k * 2.7) + 0.16 * math.sin(k * 7.1)
        lean = 0.42 if high else 0.0
        a0, a1 = (R * c, R * s, -0.7), ((R - lean) * c, (R - lean) * s, h)
        if lod < 2:
            m.tube([(a0, r), (a1, r * 0.92), ((a1[0], a1[1], h + (0.42 if high else 0.02)), r * (0.08 if high else 0.9))], bark if k % 5 else P.flat(WOOD, name='beastCane', bands=True), n=6 if lod == 0 else 4, smooth=lod == 0, cap_end=not high, side_ref=(-s, c, 0))
        else:
            M = Matrix.Translation((R * c, R * s, 0)) @ kit.rot_z(math.degrees(a) + 90)
            m.box((-r, -0.2, -0.7), (r, 0.2, h), bark, M=M, skip=('bottom',))
    q = round(math.tau * R / 1.0)
    for k in range(q):  # what stops one
        a = math.tau * (k + 0.5) / q + door
        if abs((a - door + math.pi) % math.tau - math.pi) < half:
            continue
        cols.append(((R * math.cos(a) - 0.42, R * math.sin(a) - 0.42, -0.7), (R * math.cos(a) + 0.42, R * math.sin(a) + 0.42, tall)))
    for z in ((0.7, 1.55) if not high else (0.9, 2.6)) if lod < 2 else ():  # two withies bound round the outside
        seg = 36 if lod == 0 else 18
        rr = R + r + 0.05 - (0.42 * z / tall if high else 0)
        for k in range(seg):
            a, b = math.tau * k / seg + door, math.tau * (k + 1) / seg + door
            if abs(((a + b) / 2 - door + math.pi) % math.tau - math.pi) < half + 0.06:
                continue
            m.strut((rr * math.cos(a), rr * math.sin(a), z), (rr * math.cos(b), rr * math.sin(b), z), 0.09, 0.14, look.wood['X'])
    m.lathe([(R - 0.1, 0.04), (R * 0.5, 0.06), (0, 0.07)], P.flat(SAND, name='beastSand', bands=True), n=(34, 20, 12)[lod], hint=(0, 0, 1))
    if lod == 0:  # the tracks of the last one round
        for k in range(26):
            a = math.tau * k / 26 + 0.1 * math.sin(k * 3)
            q = R * 0.62 + 0.3 * math.sin(k * 1.7)
            m.box((-0.13, -0.09, 0.055), (0.13, 0.09, 0.075), P.flat(P.shade(SAND, 0.78)), M=Matrix.Translation((q * math.cos(a), q * math.sin(a), 0)) @ kit.rot_z(math.degrees(a)), skip=('bottom',))
    # the post
    log(m, (0, 0, -0.8), (0, 0, 4.4), 0.34, lod, look.frame['Z'], taper=0.88)
    cols.append(((-0.32, -0.32, 0), (0.32, 0.32, 4.4)))
    if lod < 2:
        for k in range(9 if lod == 0 else 4):  # clawed
            a, z = 2.2 * k, 0.6 + 0.24 * k
            for j in (-1, 0, 1):
                c, s = math.cos(a + 0.16 * j), math.sin(a + 0.16 * j)
                m.strut((0.335 * c, 0.335 * s, z), (0.33 * math.cos(a + 0.16 * j + 0.12), 0.33 * math.sin(a + 0.16 * j + 0.12), z + 0.4), 0.03, 0.035, G.dot('#d0a878'))
        for z in (1.5, 3.6):
            m.lathe([(0.33, z), (0.4, z + 0.02), (0.4, z + 0.14), (0.33, z + 0.16)], _iron(), n=10, smooth=False)
        for k in range(4):  # rings, and a length of chain from two of them
            a = math.tau * k / 4 + 0.5
            M = Matrix.Translation((0.5 * math.cos(a), 0.5 * math.sin(a), 1.5)) @ kit.rot_z(math.degrees(a)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(0.09, -0.018), (0.12, -0.018), (0.12, 0.018), (0.09, 0.018), (0.09, -0.018)], _iron(), n=8, M=M, smooth=False)
        for k in range(16 if lod == 0 else 8):
            t = k / (15 if lod == 0 else 7)
            x, y, z = 0.55 + 1.9 * t, 0.3 + 0.7 * math.sin(3 * t), max(0.09, 1.42 * (1 - t * 1.9))
            m.box((x - 0.07, y - 0.03, z - 0.025), (x + 0.07, y + 0.03, z + 0.025), _iron())
    skull(m, (0, -0.42, 3.9), 0.62, lod)
    for s in (-1, 1):
        tusk(m, (s * 0.25, -0.28, 4.2), (s * 0.9, 0, 0.35), 1.1, 0.12, lod)
    # the gate: two tusks as tall as a house on either side, its leaves open outward
    y = -R
    for s in (-1, 1):
        x = s * 1.75
        log(m, (x, y, -0.8), (x, y, 3.4 if not high else 4.9), 0.24, lod)
        cols.append(((x - 0.25, y - 0.25, 0), (x + 0.25, y + 0.25, 3.4)))
        run = [((x + s * (0.45 + 0.55 * math.sin(math.pi * t * 0.9)), y - 0.45, -0.3 + (5.0 if not high else 6.4) * t), max(0.03, 0.26 * (1 - t) ** 0.6)) for t in [i / (8, 5, 3)[lod] for i in range((8, 5, 3)[lod] + 1)]]
        m.tube(run, _bone(), n=(8, 6, 4)[lod], smooth=True, side_ref=(0, 1, 0))
        cols.append(((min(x + s * 0.2, x + s * 1.1), y - 0.7, 0), (max(x + s * 0.2, x + s * 1.1), y - 0.2, 3.0)))
        for z in (0.9, 2.1) if lod == 0 else ():
            m.strut((x, y - 0.2, z), (x + s * (0.45 + 0.5 * math.sin(math.pi * z / 5.4)), y - 0.42, z), 0.1, 0.12, G.dot('#8f7a4c'))
        if lod < 2:
            M = Matrix.Translation((s * 1.5, y - 0.1, 0)) @ kit.rot_z(-90 - s * 22)
            for k in range(3):
                m.box((0.02, -0.05, 0.35 + 0.6 * k), (1.5, 0.05, 0.5 + 0.6 * k), look.wood['X'], M=M)
            for q in (0.08, 1.42):
                m.box((q - 0.06, -0.07, 0.12), (q + 0.06, 0.07, 1.85), look.frame['Z'], M=M)
            m.strut(M @ Vector((0.1, 0, 0.3)), M @ Vector((1.4, 0, 1.7)), 0.05, 0.1, look.wood['X'])
            lo, hi = _turned(M, (0, -0.07, 0), (1.5, 0.07, 1.85))
            cols.append((lo, hi))
    for a in (0.0, math.pi, math.pi / 2):
        x, y = (R + 0.75) * math.cos(a), (R + 0.75) * math.sin(a)
        log(m, (x, y, -0.5), (x, y, tall + 0.35), 0.1, lod)
        basket(m, (x, y, tall + 0.35), lod, 0.95, None, seed=4 + int(a * 3), foot=False)
        cols.append(((x - 0.14, y - 0.14, 0), (x + 0.14, y + 0.14, tall + 0.9)))
    top = tall + 1.6
    if high:  # the judge's stand
        z, ya, yb = 5.0, -R - 0.9, -R + 1.7
        m.box((-2.6, ya, z), (2.6, yb, z + 0.16), look.wood['X'])
        for x in (-2.1, 2.1):
            for y in (ya + 0.25, yb - 0.25):
                log(m, (x * 1.08, y, -0.8), (x, y, z), 0.16, lod)
                cols.append(((x * 1.04 - 0.18, y - 0.18, 0), (x * 1.04 + 0.18, y + 0.18, z)))
                log(m, (x, y, z), (x, y, z + 2.5), 0.09, lod)
            if lod < 2:
                m.strut((x, ya + 0.25, z + 1.0), (x, yb - 0.25, z + 1.0), 0.07, 0.07, look.frame['Y'])
        if lod < 2:
            for y in (ya + 0.25, yb - 0.25):
                m.box((-2.3, y - 0.05, z + 0.95), (2.3, y + 0.05, z + 1.05), look.frame['X'])
                for x in (-1.4, -0.7, 0, 0.7, 1.4):
                    m.box((x - 0.03, y - 0.03, z + 0.16), (x + 0.03, y + 0.03, z + 0.95), look.wood['Z'], skip=('top', 'bottom'))
        end = LS._hip(m, look, (0, (ya + yb) / 2), (2.1, (yb - ya) / 2 - 0.25), z + 2.5, 0.75, 1.4, lod, lift=0.2, horn=0.5)
        for e in (-1, 1):
            crossed(m, look, e * 1.0, (ya + yb) / 2, end, lod, 0.65)
        cols.append(((-2.6, ya, z), (2.6, yb, end)))
        ladder(m, look, (2.75, -R - 2.0, 0), (2.75, -R - 0.7, z + 0.3), lod)
        top = end + 1.0
    return L._out(m, cols, top, things=[_thing('clawPost', 'touch', (0, 0, 1.4), (0, -1.0, 0.07), 0)])


def track_stand(spec, lod=0):
    """The stand beside the beast track: four steps of logs under thatch, long poles with streamers for the finish, and a gong of iron."""
    spec, look, S = dict(spec, w=spec['w'] - 6.0), Look(), Stones()  # poles and gong stand outside it
    b = F.stand(spec, lod, look, S, g=0.5, tiers=4)
    m, hx = b.m, b.xs[-1]
    y0, y1 = -spec['d'] / 2 + 0.6, spec['d'] / 2 - 0.5
    b.sh = F.NS(at=(0, (y0 + y1) / 2), roof={'reach': 1.0})
    for e in (-1, 1):
        crossed(m, look, e * (hx + 1.0 - (y1 - y0) / 2 * 0.92 - 0.9), (y0 + y1) / 2, b.end, lod, 1.0)
        x = e * (spec['w'] / 2 + 0.9)
        log(m, (x, -3.4, -0.9), (x, -3.4, 10.4 + 0.6 * e), 0.15, lod, taper=0.55)
        b.cols.append(((x - 0.2, -3.6, -0.9), (x + 0.2, -3.2, 9)))
        tusk(m, (x, -3.4, 10.3 + 0.6 * e), (e * 0.8, 0, 0.6), 1.2, 0.12, lod)
        for k in range(3 if lod < 2 else 1):  # streamers
            z = 9.7 + 0.6 * e - 1.35 * k
            n = 6 if lod == 0 else 3
            pts = [(x + e * 0.1 + e * 2.7 * i / n, -3.4 + 0.22 * math.sin(2.2 * i / n * 3 + k), z - 0.75 * (i / n) ** 1.6) for i in range(n + 1)]
            v = [(p[0], p[1], p[2] + s * (0.24 - 0.18 * i / n)) for i, p in enumerate(pts) for s in (-1, 1)]
            f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
            cloth = G.dot(('#9c3a2c', '#c9a24a', '#3f6f5a')[k])
            m.add(v, f, cloth, smooth=True, hint=(0, -1, 0))
            m.add([(q[0], q[1] + 0.006, q[2]) for q in v], f, cloth, smooth=True, hint=(0, 1, 0))
    if lod < 2:
        for i in range(len(b.xs) - 1):  # hides over the rail of the top step, one to a bay
            c = (b.xs[i] + b.xs[i + 1]) / 2
            m.box((c - 0.9, b.y0 - 0.16, b.beam - 0.9 - 0.1 * (i % 2)), (c + 0.9, b.y0 - 0.12, b.beam + 0.02), _hide(i))
        gx, gy = -spec['w'] / 2 - 2.4, -3.0
        for s in (-1, 1):
            log(m, (gx + s * 0.75, gy, -0.4), (gx + s * 0.62, gy, 2.2), 0.08, lod)
        log(m, (gx - 0.9, gy, 2.1), (gx + 0.9, gy, 2.1), 0.08, lod, taper=1)
        M = Matrix.Translation((gx, gy, 1.35)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(0, -0.03), (0.42, -0.03), (0.46, 0.03), (0.42, 0.06), (0.14, 0.05), (0, 0.09)], kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), n=16, M=M, smooth=False)
        for s in (-1, 1):
            m.strut((gx + s * 0.22, gy, 1.72), (gx + s * 0.26, gy, 2.1), 0.02, 0.02, G.dot('#8f7a4c'))
        b.cols.append(((gx - 0.85, gy - 0.12, 0), (gx + 0.85, gy + 0.12, 2.2)))
        b.things.append(_thing('trackGong', 'ring', (gx, gy, 1.35), (gx, gy - 0.9, 0), 0))
    return F.done(b, top=b.end + 1.6)


def core_market(spec, lod=0):
    """Where cores, hides and the shed things of beasts are sold: a wide roof on whole trunks, one of them still growing, open all round.
    What bites is sold from behind the iron at the back."""
    look, S, m, rnd, cols = _begin(spec, lod)
    w, d, g, h = spec['w'], spec['d'], 0.35, 4.1
    L._terrace(m, S, w, d, g, cols, lod)
    L._stair(m, S, 0, -d / 2, 7.0, g, lod, cols)
    hx, hy = w / 2 - 1.8, d / 2 - 1.7
    for x in [-hx + 2 * hx * i / 4 for i in range(5)]:
        for y in (-hy, hy):
            log(m, (x, y, g - 0.1), (x, y, g + h), 0.24, lod, taper=0.86)
            cols.append(((x - 0.24, y - 0.24, g), (x + 0.24, y + 0.24, g + h)))
            if lod == 0:
                for s in (-1, 1):  # knees: a natural fork
                    m.strut((x, y, g + h - 1.1), (x + s * 0.85, y, g + h - 0.1), 0.13, 0.15, look.frame['X'])
                lashing(m, (x, y, g + h - 0.3), 0.21, lod)
    for y in (-hy, hy):
        log(m, (-hx - 0.7, y, g + h), (hx + 0.7, y, g + h), 0.2, lod, look.frame['X'], taper=1)
    for x in (-hx, 0, hx) if lod < 2 else ():
        log(m, (x, -hy - 0.6, g + h + 0.18), (x, hy + 0.6, g + h + 0.18), 0.16, lod, look.frame['Y'], taper=1)
    end = LS._hip(m, look, (0, 0), (hx, hy), g + h + 0.3, 1.5, 3.1, lod, lift=0.3, horn=0.8)
    q = hx + 1.5 - (hy + 1.5) * 0.92
    for e in (-1, 1):
        crossed(m, look, e * q, 0, end, lod, 1.2)
    log(m, (-q - 0.4, 0, end + 0.02), (q + 0.4, 0, end + 0.02), 0.15, lod, look.frame['X'], taper=1)
    living(m, cols, rnd, (hx - 2.0, hy - 1.0), lod, r=0.62, high=13.5, boughs=6, reach=4.4, size=2.6, start=0.72, lean=(0.5, 0.6), roots=False)
    # counters: split trunks on trestles
    wares = []
    for k, (x, y, f) in enumerate(((-5.4, -1.2, 0), (-1.9, -1.2, 0), (1.9, -1.2, 0), (5.4, -1.2, 0))):
        M = Matrix.Translation((x, y, g))
        m.box((-1.25, -0.4, 0.78), (1.25, 0.4, 0.92), look.wood['X'], M=M)
        if lod < 2:
            for s in (-0.95, 0.95):
                for e in (-1, 1):
                    m.strut(M @ Vector((s, e * 0.34, 0)), M @ Vector((s, -e * 0.16, 0.8)), 0.08, 0.08, look.frame['Z'])
        cols.append(((x - 1.25, y - 0.4, g), (x + 1.25, y + 0.4, g + 0.92)))
        if lod == 2:
            continue
        for i in range(5):
            c = M @ Vector((-0.98 + 0.49 * i, 0.02 * (-1) ** i, 0.92))
            if k == 0:  # cores on moss, in bowls
                m.lathe([(0.1, 0), (0.17, 0.09), (0.14, 0.09), (0, 0.04)], look.frame['Z'], n=8, M=Matrix.Translation(c), smooth=False)
                P.ball(m, tuple(c + UP * 0.12), 0.075, G.lit(('#ffb35a', '#8fd0a8', '#9cc4ee', '#e88a6a', '#c9a6ff')[i]), n=8, rings=5)
            elif k == 1:  # horns, claws and teeth
                tusk(m, c + Vector((-0.12, 0.1, 0.05)), (0.7, -0.5, 0.1), 0.42 + 0.06 * (i % 3), 0.045, max(lod, 1), curl=0.5)
            elif k == 2:  # hides, folded
                m.box(tuple(c + Vector((-0.2, -0.26, 0))), tuple(c + Vector((0.2, 0.26, 0.12 + 0.07 * (i % 3)))), _hide(i))
            else:  # jars of what is better not opened here
                m.lathe([(0, 0), (0.1, 0), (0.14, 0.12), (0.11, 0.24), (0.07, 0.27), (0.08, 0.31), (0, 0.33)], P.flat(('#5a4636', '#4c5a52', '#7a5a40')[i % 3]), n=8, M=Matrix.Translation(c))
        P.lantern(m, (x, y - 0.7, g + h - 0.5), r=0.22, paper='#efe2c0')
    # iron cages at the back, one over another, empty this evening but for straw
    for k in range(3):
        x = -5.2 + 3.0 * k
        z1 = 1.5 if k != 1 else 1.9
        m.box((x - 1.1, hy - 1.75, g), (x + 1.1, hy - 0.45, g + 0.14), look.wood['X'], skip=('bottom',))
        m.box((x - 1.1, hy - 1.75, g + z1), (x + 1.1, hy - 0.45, g + z1 + 0.1), look.frame['X'])
        cols.append(((x - 1.1, hy - 1.75, g), (x + 1.1, hy - 0.45, g + z1 + 0.1)))
        if lod == 2:
            continue
        straw(m, rnd, x - 0.95, x + 0.95, hy - 1.6, hy - 0.6, g + 0.14, 1, 0.14)
        n = 11 if lod == 0 else 5
        for i in range(n + 1):
            a = x - 1.06 + 2.12 * i / n
            for y in (hy - 1.72, hy - 0.48):
                m.box((a - 0.018, y - 0.018, g + 0.14), (a + 0.018, y + 0.018, g + z1), _iron(), skip=('top', 'bottom'))
        for i in range(1, 6 if lod == 0 else 3):
            y = hy - 1.72 + 1.24 * i / (6 if lod == 0 else 3)
            for a in (x - 1.06, x + 1.06):
                m.box((a - 0.018, y - 0.018, g + 0.14), (a + 0.018, y + 0.018, g + z1), _iron(), skip=('top', 'bottom'))
    if lod < 2:
        for x in (-hx / 2 * 1.5, hx / 2 * 1.5):  # awnings of hide at the front, propped out
            for i in range(2):
                a = x - 1.7 + 1.75 * i
                b = a + 1.68
                v = [(a, -hy - 0.15, g + h - 0.35), (b, -hy - 0.15, g + h - 0.35), (b - 0.06, -hy - 1.35, g + h - 1.15), (a + 0.06, -hy - 1.35, g + h - 1.15)]
                m.add(v, [(0, 1, 2, 3)], _hide(i), smooth=False, hint=(0, -0.5, 1))
                m.add([(p, r, s - 0.02) for p, r, s in v], [(0, 1, 2, 3)], _hide(i + 1), smooth=False, hint=(0, 0.5, -1))
            for q in (-1.7, 1.75):
                m.strut((x + q, -hy - 0.05, g + h - 1.7), (x + q, -hy - 1.35, g + h - 1.15), 0.05, 0.05, look.wood['Y'])
        for s in (-1, 1):
            tusk(m, (s * hx, -hy - 0.2, g + h + 0.05), (s * 0.5, -0.7, 0.3), 1.5, 0.13, lod)
    basket(m, (-hx - 0.9, -hy - 0.8, g), lod, 1.1, cols, seed=6)
    basket(m, (hx + 0.9, -hy - 0.8, g), lod, 1.1, cols, seed=7)
    things = [_thing('coreCounter', 'trade', (-5.4, -1.2, g + 0.95), (-5.4, -2.2, g), 0), _thing('hideCounter', 'trade', (1.9, -1.2, g + 0.95), (1.9, -2.2, g), 0)]
    return L._out(m, cols, max(end + 1.6, 15.0), things=things)


# -- the gate and the Dragon Perch ---------------------------------------------------------------------------------------------

def beast_gate(spec, lod=0):
    """The gate of the mountain: two living trees, a trunk laid across between their forks, and under it the ribs of something that was
    longer than the road is wide. The top of the trunk is polished: the python lies there when it is at the gate. It is not there now."""
    look, S, m, rnd, cols = _begin(spec, lod)
    for s in (-1, 1):
        living(m, cols, rnd, (s * 7.0, 0.6), lod, r=1.35, high=15.5, boughs=8, reach=5.4, size=3.2, start=0.66, lean=(-s * 0.9, 0.3), vines=2, skip=((0.0 if s < 0 else math.pi, 0.7),))
        for y, h in ((-1.4, 1.0), (1.5, 0.8)):  # stones they have grown round
            m.taper((s * 5.7, y), -0.8, h, (1.7, 1.3), (1.2, 0.9), S.base, skip=('bottom',))
            cols.append(((s * 5.7 - 0.8, y - 0.6, -0.8), (s * 5.7 + 0.8, y + 0.6, h)))
        a, b = sorted((s * 8.6, s * 11.2))  # where the stockade joins
        for k in range(7 if lod < 2 else 3):
            q = 7 if lod < 2 else 3
            x = a + (b - a) * (k + 0.5) / q
            log(m, (x, 0.3, -0.8), (x, 0.3, 3.4 + 0.2 * math.sin(3 * k)), (b - a) / q / 2, lod)
        cols.append(((a, 0.05, -0.8), (b, 0.55, 3.3)))
    # the python's trunk
    n = (9, 6, 4)[lod]
    pts = [(-8.4 + 16.8 * i / n, 0.35 + 0.25 * math.sin(3 * i / n), 7.3 + 0.55 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    m.tube([(p, 0.72 - 0.12 * i / n) for i, p in enumerate(pts)], W._bark(W.OLD_BARK), n=(12, 8, 6)[lod], smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    if lod < 2:  # worn pale and smooth along the top
        m.tube([((p[0], p[1], p[2] + 0.16), 0.56) for p in pts[2:-2]] if lod == 0 else [((p[0], p[1], p[2] + 0.16), 0.56) for p in pts[1:-1]], P.flat('#c0a47a', name='beastWorn'), n=10, smooth=True, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    cols.append(((-8.4, -0.4, 6.7), (8.4, 1.2, 8.4)))
    # the ribs: five pairs that spring from the ground by the trees and nearly meet
    for k, y in enumerate((-3.0, -1.55, 0.0, 1.5, 2.9)):
        if lod == 2 and k % 2:
            continue
        for s in (-1, 1):
            f = 1 - 0.05 * abs(k - 2)
            run = []
            q = (9, 6, 4)[lod]
            for i in range(q + 1):
                t = i / q
                a = math.radians(-22 + 100 * t)
                run.append(((s * 4.05 * f * math.cos(a) * 1.05, y + 0.25 * math.sin(3 * t + k), 1.6 + 4.6 * f * math.sin(a)), max(0.05, 0.2 * (1 - 0.72 * t ** 1.5))))
            m.tube(run, _bone(), n=(8, 5, 4)[lod], smooth=True, side_ref=(0, 1, 0), cap_end=True)
            x = s * 4.1 * f
            cols.append(((x - 0.35, y - 0.3, -0.4), (x + 0.35, y + 0.3, 2.6)))
    if lod < 2:
        log(m, (0, -3.4, 6.55), (0, 3.3, 6.55), 0.16, lod, _bone(), taper=1)  # what is left of its back, under the trunk
        for k in range(12 if lod == 0 else 6):
            y = -3.3 + 6.5 * k / (11 if lod == 0 else 5)
            m.taper((0, y), 6.45, 7.0 - 0.1 * abs(y), (0.42, 0.26), (0.1, 0.1), _bone())
        for x in (-2.4, 2.4):  # ropes that carry it
            P.pole(m, (x * 0.1, -2.6 if x < 0 else 2.6, 6.6), (x, 0.4, 7.9), 0.03, G.dot('#8f7a4c'), n=4)
        skull(m, (0, -3.9, 6.2), 1.5, lod)
        for s in (-1, 1):
            tusk(m, (s * 0.35, -4.5, 5.35), (s * 0.25, -0.4, -0.75), 0.9, 0.1, lod, curl=0.3)
    for s in (-1, 1):
        x, y = s * 5.1, -4.3
        log(m, (x, y, -0.6), (x, y, 2.6), 0.13, lod)
        cols.append(((x - 0.15, y - 0.15, 0), (x + 0.15, y + 0.15, 2.6)))
        basket(m, (x, y, 2.6), lod, 1.25, None, seed=9 + s, foot=False)
    if lod < 2:  # a board on a post, blank
        x, y = -6.9, -3.9
        log(m, (x, y, -0.5), (x, y, 2.5), 0.11, lod)
        m.box((x - 0.9, y - 0.18, 1.5), (x + 0.9, y - 0.1, 2.2), look.wood['X'])
        cols.append(((x - 0.9, y - 0.2, 0), (x + 0.9, y + 0.12, 2.5)))
    return L._out(m, cols, 18.0, passages=[{'x': 0.0, 'w': 6.0}], perches=[[0, 0.4, 8.5, 2.5]], things=[_thing('pythonTrunk', 'look', (0, 0.4, 8.2), (0, -5.2, 0), 0)])


def nest_platform(spec, lod=0):
    """A nest of the Dragon Perch: whole trunks raked in to one another, bound with hide and bone, and on them a nest four people could
    lie across. A stair goes up behind for whoever brings the meat. Half a shell lies in it, and it is not a bird's."""
    look, S, m, rnd, cols = _begin(spec, lod)
    up, R = 7.2, 4.3
    legs = 6
    for k in range(legs):
        a = math.tau * (k + 0.5) / legs + math.pi / 2
        foot, head = Vector((6.6 * math.cos(a), 6.6 * math.sin(a), -1.0)), Vector((2.6 * math.cos(a), 2.6 * math.sin(a), up + 0.1))
        top = head + (head - foot).normalized() * 0.4
        log(m, foot, top, 0.42, lod, W._bark(W.OLD_BARK), taper=0.72)
        for j in range(5):
            p = foot.lerp(head, (j + 0.5) / 5)
            cols.append(((p.x - 0.55, p.y - 0.55, p.z - 0.85), (p.x + 0.55, p.y + 0.55, p.z + 0.85)))
        b = a + math.tau / legs
        for t, w in ((0.36, 0.15), (0.72, 0.13)):  # girts from leg to leg
            p = foot.lerp(head, t)
            q = Vector((6.6 * math.cos(b), 6.6 * math.sin(b), -1.0)).lerp(Vector((2.6 * math.cos(b), 2.6 * math.sin(b), up + 0.1)), t)
            log(m, p, q, w, lod, look.frame['X'], taper=1)
            if lod == 0:
                P.ball(m, tuple(p), 0.46 - 0.1 * t, _hide(k), n=8, rings=5, squash=(1, 1, 0.7))
    W._deck(m, cols, (0, 0), 5.4, up, lod, gaps=((math.pi / 2, 1.2), (-math.pi / 2, 1.5)))
    nest(m, rnd, (0, -0.5, up), 3.2, lod, eggs=0, deep=0.46, n=120)
    cols += [((-3.1, -2.0, up), (3.1, 1.0, up + 1.3)), ((-1.8, -3.6, up), (1.8, 2.6, up + 1.3))]
    # the shell: a cup with a broken edge
    n = (14, 9, 6)[lod]
    M = Matrix.Translation((0.7, -0.9, up + 0.55)) @ Matrix.Rotation(0.5, 4, 'Y')
    shell, inner = P.flat('#8fa08c', name='dot8fa08c'), G.dot('#e4dcc8')
    prof = [(0.0, 0.0), (0.42, 0.1), (0.68, 0.38), (0.74, 0.72)]
    v = [(r * math.cos(math.tau * i / n), r * math.sin(math.tau * i / n), z + (0.2 * math.sin(5 * i) if j == 3 else 0)) for j, (r, z) in enumerate(prof) for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)]
    m.add(v, f, shell, M=M, smooth=True, hint=lambda c: c - (M @ Vector((0, 0, 0.6))))
    m.add([(x * 0.94, y * 0.94, z + 0.03) for x, y, z in v], f, inner, M=M, smooth=True, hint=lambda c: (M @ Vector((0, 0, 0.6))) - c)
    # the beam it comes down on, clawed white, held up in the arms of two great tusks
    log(m, (0, -3.9, up + 0.35), (0, -9.4, up + 1.3), 0.34, lod, W._bark(W.OLD_BARK), taper=0.85)
    cols.append(((-0.4, -9.4, up + 0.2), (0.4, -3.9, up + 1.5)))
    log(m, (0, -5.0, up - 3.6), (0, -8.2, up + 0.9), 0.22, lod, look.frame['Z'])
    for k in range(7 if lod == 0 else 0):
        y = -6.0 - 0.45 * k
        m.strut((-0.24, y, up + 0.95 + 0.078 * k), (0.24, y - 0.2, up + 1.0 + 0.078 * k), 0.05, 0.06, G.dot('#d0a878'))
    for s in (-1, 1):
        run = [((s * (4.9 + 1.7 * math.sin(math.pi * t * 0.8)), 1.8 - 1.0 * t, up - 0.6 + 7.6 * t), max(0.05, 0.42 * (1 - t) ** 0.6)) for t in [i / (9, 6, 3)[lod] for i in range((9, 6, 3)[lod] + 1)]]
        m.tube(run, _bone(), n=(9, 6, 4)[lod], smooth=True, cap_start=True, side_ref=(0, 1, 0))
        lashing(m, (s * 5.05, 1.75, up + 0.2), 0.44, lod)
    W._flight(m, cols, 0, 5.3, up, 1.9, lod, way=1)
    return L._out(m, cols, up + 7.2, perches=[[0, -8.6, round(up + 1.5, 2), 3.0], [0, -0.5, round(up + 1.0, 2), 3.0]], things=[_thing('dragonNest', 'look', (0.7, -0.9, up + 1.0), (0, 3.9, up), 0)])


WATCH = F.shape(14.0, 13.0, [dict(half=(4.1, 3.3), bays=(3, 3), h=3.7, stone=True, slits=(3, 3, 0.7, 0.62))], g=1.6, at=(0.0, 0.7), stair=2.4, roof=dict(top='none', reach=1.0, rise=1.0))


def perch_watch(spec, lod=0):
    """The watch house of the Dragon Perch: a block of stone with small lights, an open loft on it where two people sit back to back, and a
    horn as long as a man, hung where either can reach it."""
    b = F.raised(spec, lod, WATCH, Look(), Stones())
    m, g, look, (cx, cy) = b.m, b.g, b.look, b.sh.at
    floor, beam = F.loft(b, (3.7, 2.9), high=2.5, bays=(3, 2), reach=1.25, rise=2.2)
    q = 3.7 + 1.25 - (2.9 + 1.25) * 0.92
    log(m, (cx - q - 0.35, cy, b.end + 0.02), (cx + q + 0.35, cy, b.end + 0.02), 0.13, lod, look.frame['X'], taper=1)
    for e in (-1, 1):
        crossed(m, look, cx + e * q, cy, b.end, lod, 1.1)
    if lod < 2:
        run = [((-1.2 + 2.6 * t, cy - 2.2, floor + 1.15 + 0.5 * (t - 0.35) ** 2 * 2.2), 0.05 + 0.2 * t ** 1.6) for t in [i / 8 for i in range(9)]]
        m.tube(run, _bone(), n=9 if lod == 0 else 6, smooth=True, cap_start=True, side_ref=(0, 1, 0))
        for x in (-0.6, 0.9):
            P.pole(m, (x, cy - 2.2, floor + 1.35), (x, cy - 2.2, beam), 0.015, G.dot('#8f7a4c'), n=4)
        m.lathe([(0.3, 0), (0.33, 0.42), (0, 0.45)], look.wood['Z'], n=10, M=Matrix.Translation((-0.5, cy + 0.4, floor)), smooth=False)
        m.lathe([(0.3, 0), (0.33, 0.42), (0, 0.45)], look.wood['Z'], n=10, M=Matrix.Translation((0.5, cy + 0.4, floor)), smooth=False)
        for s in (-1, 1):
            tusk(m, (s * 1.5, b.front - 0.12, g + 2.75), (s * 0.4, -0.5, 0.3), 1.0, 0.09, lod)
        ladder(m, look, (4.75, 2.6, g), (4.05, 2.6, floor + 0.2), lod)
    basket(m, (-5.6, -3.9, g), lod, 1.15, b.cols, seed=12)
    # the beam for whatever flies in with news
    log(m, (3.4, cy, floor - 0.5), (8.4, cy, floor + 0.3), 0.2, lod, W._bark(W.OLD_BARK))
    log(m, (4.1, cy, g + 1.4), (7.2, cy, floor), 0.13, lod, look.frame['Z'])
    b.things.append(_thing('perchHorn', 'sound', (0.2, cy - 2.2, floor + 1.2), (0.2, cy - 1.3, floor), 0))
    F.logs(b, -5.9, -4.5, 3.9, 4.4, g, rows=5, r=0.085)
    return F.done(b, top=b.end + 1.7, perches=[[7.6, cy, round(floor + 0.4, 2), 1.5]])


# -- small things ---------------------------------------------------------------------------------------------------------

def _fire_basket(m, spec):
    basket(m, (0, 0, 0), 0, 1.0, None, seed=spec['seed'])


def _trough(m, spec):
    trough(m, Look(), (0, 0, 0), 2.2, 0, water=True)


def _hay_rack(m, spec):
    """A rack for hay between two trestles, half eaten."""
    look, rnd = Look(), random.Random(spec['seed'])
    for s in (-1, 1):
        for e in (-1, 1):
            m.strut((s * 1.0, e * 0.55, 0), (s * 1.0, -e * 0.32, 1.5), 0.08, 0.08, look.frame['Z'])
    for e in (-1, 1):
        m.box((-1.15, e * 0.3 - 0.04, 1.38), (1.15, e * 0.3 + 0.04, 1.46), look.frame['X'])
        for k in range(11):
            x = -1.0 + 0.2 * k
            m.strut((x, e * 0.3, 1.42), (x, e * 0.04, 0.62), 0.03, 0.03, look.wood['Z'])
    m.taper((0, 0), 0.68, 1.36, (1.8, 0.1), (1.9, 0.46), _hay())
    for k in range(26):
        x, y = rnd.uniform(-0.95, 0.95), rnd.uniform(-0.22, 0.22)
        a = rnd.uniform(0, 6.28)
        m.strut((x, y, 1.3), (x + 0.28 * math.cos(a), y + 0.2 * math.sin(a), 1.3 + rnd.uniform(0.08, 0.3)), 0.025, 0.025, _hay())


def _gu_jar(m, spec):
    """A gu jar: clay to a child's shoulder, a stone on its lid, a red cord three times round, breath holes no wider than a needle."""
    clay = P.flat('#5a4636')
    m.lathe([(0, 0), (0.26, 0), (0.42, 0.3), (0.44, 0.52), (0.32, 0.82), (0.24, 0.88), (0.24, 0.94), (0, 0.94)], clay, n=16)
    m.lathe([(0.3, 0.94), (0.31, 1.0), (0, 1.03)], P.flat(BEAM, name='beastLog', bands=True), n=14, smooth=False)
    m.taper((0.02, 0), 1.02, 1.16, (0.26, 0.2), (0.2, 0.15), P.flat(FOOT))
    for z in (0.68, 0.72, 0.76):
        r = 0.44 - (z - 0.52) * 0.4
        m.lathe([(r - 0.01, z - 0.015), (r + 0.015, z), (r - 0.01, z + 0.015)], G.dot('#9c3a2c'), n=14, smooth=False)
    for k in range(9):
        a = math.tau * k / 9
        m.box((0.4 * math.cos(a) - 0.012, 0.4 * math.sin(a) - 0.012, 0.6), (0.418 * math.cos(a) + 0.012, 0.418 * math.sin(a) + 0.012, 0.62), _dark())


def _hide_frame(m, spec):
    stretched(m, Matrix.Translation((0, -0.12, 0)), 1.9, 2.0, 0, 1)
    look = Look()
    for s in (-1, 1):
        m.strut((s * 0.95, 0.22, 1.7), (s * 0.95, 0.72, 0), 0.06, 0.06, look.frame['Z'])


L.RECIPES.update({'beastTree': tree_house, 'beastCage': aviary, 'beastLoft': bird_loft, 'beastJars': jar_hall, 'beastSerpents': serpent_house, 'beastSick': beast_infirmary, 'beastKennel': kennels,
                  'beastRing': ring, 'beastStand': track_stand, 'beastCores': core_market, 'beastWay': beast_gate, 'beastNest': nest_platform, 'beastWatch': perch_watch})
kits.PROPS.update({'beastFire': _fire_basket, 'beastTrough': _trough, 'beastHay': _hay_rack, 'beastGu': _gu_jar, 'beastHide': _hide_frame})

# name, footprint, recipe
BUILDINGS = [
    ('beastTreeHouse', 15.0, 27.0, {'land': 'beastTree'}),
    ('beastAviary', 21.0, 24.0, {'land': 'beastCage'}),
    ('beastBirdLoft', 13.0, 12.0, {'land': 'beastLoft'}),
    ('beastJarHall', 16.0, 13.4, {'land': 'beastJars'}),
    ('beastSerpentHouse', 21.0, 12.0, {'land': 'beastSerpents'}),
    ('beastInfirmary', 23.0, 16.0, {'land': 'beastSick'}),
    ('beastKennels', 20.0, 8.6, {'land': 'beastKennel'}),
    ('beastTamingRing', 22.0, 22.0, {'land': 'beastRing'}),
    ('beastTrialPen', 20.0, 20.0, {'land': 'beastRing', 'high': True}),
    ('beastTrackStand', 24.0, 8.4, {'land': 'beastStand'}),
    ('beastCoreMarket', 20.0, 12.6, {'land': 'beastCores'}),
    ('beastMountainGate', 23.0, 9.0, {'land': 'beastWay'}),
    ('beastDragonNest', 18.0, 30.0, {'land': 'beastNest'}),
    ('beastPerchWatch', 14.0, 13.0, {'land': 'beastWatch'}),
]
PROPS = [
    ('beastFireBasket', 0.9, 0.9, {'prop': 'beastFire'}, [((-0.4, -0.4, 0), (0.4, 0.4, 1.75))]),
    ('beastLogTrough', 2.3, 0.8, {'prop': 'beastTrough'}, [((-1.1, -0.32, 0), (1.1, 0.32, 0.55))]),
    ('beastHayRack', 2.4, 1.2, {'prop': 'beastHay'}, [((-1.1, -0.5, 0), (1.1, 0.5, 1.5))]),
    ('beastGuJar', 0.9, 0.9, {'prop': 'beastGu'}, [((-0.42, -0.42, 0), (0.42, 0.42, 1.1))]),
    ('beastHideFrame', 2.2, 1.6, {'prop': 'beastHide'}, [((-1.05, -0.2, 0), (1.05, 0.75, 2.1))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
