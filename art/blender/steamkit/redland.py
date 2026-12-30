"""Red Dust Crossroads' own: the tower where six roads meet, the red wall round its city, and what the caravans have left
along the ochre roads: the Milestone of All Roads, the Caravan Banners, the Old Customs House, the toll fort, the gutted
watchtower on the salt road, the Debtors' Well and the arches nobody remembers the use of.
Unity puts them out by the region's plan (Regions/redDust.json); the wall and its gates by its city (Editor/LandCity.cs).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import sect
import country as C
import gathering as G
import market
import memorial
from soul import _begin as _start
from soul import _broken_post, _ring_at, _standing

TILE, LACQUER, GILT = '#8a4a30', '#8f2f24', '#c8963a'  # the city's roofs, its posts, its signs
SANDSTONE, WORN, CRACK = '#a97f58', '#c4a077', '#4d382a'  # what the wind has left of older walls
CHAR, OLD = '#2d2724', '#6e5138'  # burnt timber; timber nobody oils
BANNERS = ('#a8342a', '#d0912f', '#2f6f73', '#d9c79c', '#6d3552')


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(LACQUER), TILE
    return look, m, rnd


def _sand():
    return P.stone(1.1, 0.5, hexcol=SANDSTONE)


def _worn():
    return P.flat(WORN, name='redWorn', bands=True)


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


def _jagged(m, cols, rnd, a, b, z, heights, mat, t=0.5):
    """A wall from a to b (along X or Y) whose top has come down: `heights` at even steps along it."""
    a, b, n = Vector((*a, 0)), Vector((*b, 0)), len(heights) - 1
    side = Vector((-(b - a).y, (b - a).x, 0)).normalized() * t / 2
    for i in range(n):
        p, q = a.lerp(b, i / n), a.lerp(b, (i + 1) / n)
        v = [(*(c + s)[:2], zz) for c, h in ((p, heights[i]), (q, heights[i + 1])) for s in (-side, side) for zz in (z - 0.8, z + h)]
        mid = sum((Vector(c) for c in v), Vector()) / 8
        m.add(v, [(0, 1, 5, 4), (2, 3, 7, 6), (1, 3, 7, 5), (0, 1, 3, 2), (4, 5, 7, 6)], mat, smooth=False, hint=lambda c, o=mid: c - o)
        lo, hi = [min(c[k] for c in v) for k in range(3)], [max(c[k] for c in v) for k in range(3)]
        cols.append((tuple(lo), (hi[0], hi[1], z + max(0.1, min(heights[i], heights[i + 1])))))


def _rubble(m, rnd, spots, mat, lod):
    if lod == 2:
        return
    for x, y, s in spots[:None if lod == 0 else 4]:
        M = Matrix.Translation((x, y, s * 0.2)) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.4, 0.4), 4, 'X')
        m.box((-s * 0.6, -s * 0.4, -s * 0.35), (s * 0.6, s * 0.4, s * 0.35), mat, M=M)


def _flag(m, pole, base, top, wide, tall, colour, lod, phase=0.0):
    """A banner as long as a man is tall, or three, on an arm at the head of its pole; it bellies a little in the wind."""
    x, y = base
    m.lathe([(0.13, -0.8), (0.1, top), (0, top + 0.1)], pole['Z'], n=7 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
    m.strut((x - 0.25, y, top - 0.3), (x + wide + 0.2, y, top - 0.3), 0.08, 0.08, pole['X'])
    if lod < 2:
        m.lathe([(0.16, 0), (0.2, 0.14), (0.08, 0.3), (0, 0.62)], G.dot(GILT), n=6, smooth=False, M=Matrix.Translation((x, y, top)))

    def at(u, v):
        return Vector((x + 0.14 + wide * u * (1 - 0.1 * v), y + 0.3 * math.sin(3.0 * v + phase) * v + 0.12 * math.sin(5 * u + phase), top - 0.36 - tall * v))
    market._sheet(m, [market.cloth(colour)], at, 3 if lod == 0 else 1, 8 if lod == 0 else 4, up=Vector((0, -1, 0)))
    if lod == 0:  # a paler stripe at its foot
        market._sheet(m, [market.cloth('#e3d3a8')], lambda u, v: at(u, 0.86 + 0.07 * v) + Vector((0, -0.02, 0)), 1, 2, up=Vector((0, -1, 0)))


# -- the city -------------------------------------------------------------------------------------------------

def cross_tower(spec, lod=0):
    """The Tower of Six Roads: a red battered keep on a round floor, a bronze disc as tall as two men on each face, and
    three galleried storeys over it. Every avenue of the city ends at its foot."""
    look, m, rnd = _begin(spec, lod)
    S, cols, z1, top = L.Stones(red=True), [], 1.5, 13.0
    stone, r, h = L.Stones(), spec['w'] / 2 - 2.4, 9.0
    sect._round(m, r, -3.0, z1 / 2, stone.base, lod, stone.dressed)
    sect._round(m, r - 2.2, 0.5, z1, stone.base, lod, stone.dressed)
    cols += sect._round_cols(r, -3.0, z1 / 2) + sect._round_cols(r - 2.2, 0.5, z1)
    for face in range(4):
        M = kit.rot_z(90 * face)
        for k in range(3):
            for reach, z in ((r + 0.9, z1 / 2), (r - 1.3, z1)):
                lo, hi = (-2.4, -reach + 0.32 * k - 0.2, z - z1 / 2 - 0.3), (2.4, -reach + 1.6, z - z1 / 8 * (3 - k))
                m.box(lo, hi, stone.dressed, skip=('bottom',), M=M)
                c = [M @ Vector(p) for p in (lo, hi)]
                cols.append((tuple(min(a, b) for a, b in zip(*c)), tuple(max(a, b) for a, b in zip(*c))))
    m.taper((0, 0), z1 - 0.2, 4.0, (2 * h + 1.6, 2 * h + 1.6), (2 * h + 0.9, 2 * h + 0.9), stone.base, skip=('bottom',))
    m.taper((0, 0), 4.0, 4.25, (2 * h + 1.1, 2 * h + 1.1), (2 * h + 0.8, 2 * h + 0.8), S.dressed, skip=('bottom',))
    m.taper((0, 0), 4.1, top - 0.5, (2 * h + 0.6, 2 * h + 0.6), (2 * h - 1.4, 2 * h - 1.4), S.face, skip=('bottom', 'top'))
    e = h - 0.55
    m.box((-e, -e, top - 0.5), (e, e, top), S.dressed)
    cols.append(((-h - 0.2, -h - 0.2, 0), (h + 0.2, h + 0.2, top)))
    bronze, gilt = sect._bronze(), G.dot(GILT)
    n = 36 if lod == 0 else 18 if lod == 1 else 10
    for face in range(4):
        # The disc: a wheel of six spokes, one for each road, as the city's coins have it.
        M = kit.rot_z(90 * face) @ Matrix.Translation((0, -h + 0.22, 7.9)) @ Matrix.Rotation(math.radians(90 - 5.6), 4, 'X')
        m.lathe([(0, 0.34), (2.15, 0.34), (2.3, 0.28)], P.flat('#e8dcc0', name='redDial', bands=True), n=n, smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, 0, 1))))
        m.lathe([(2.2, 0.2), (2.2, 0.5), (2.75, 0.5), (2.9, 0.3), (2.9, -0.3)], bronze, n=n, smooth=lod == 0, M=M)
        if lod < 2:
            m.lathe([(0.5, 0.3), (0.42, 0.5), (0, 0.62)], gilt, n=12, smooth=lod == 0, M=M)
            for k in range(6):
                m.box((-0.14, 0.4, 0.34), (0.14, 2.25, 0.42), G.dot(LACQUER), M=M @ Matrix.Rotation(math.pi * k / 3, 4, 'Z'))
            m.lathe([(1.1, 0.34), (1.1, 0.4), (1.3, 0.4), (1.3, 0.34)], G.dot(LACQUER), n=n, smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, 0, 1))))
            F = kit.rot_z(90 * face)
            for s in (-1, 1):  # long cloths down the wall beside it
                p = F @ Vector((s * 5.4, -h + 0.12, 10.6))
                L._cloth(m, p.x, p.y, p.z, 1.5, 6.2, 90 * face, BANNERS[2])  # red ones hardly showed on the red brick
            P.panel(m, look.sign, tuple(F @ Vector((0, -h - 0.28, 3.9))), 3.4, 0.9, face=90 * face, depth=0.14)
    if lod < 2:
        for a, b, out in (((-e, -e), (e, -e), -1), ((-e, e), (e, e), 1), ((-e, -e), (-e, e), -1), ((e, -e), (e, e), 1)):
            L._merlons(m, S, a, b, top, lod, out)
    z, halves, high, bays = top, (6.3, 5.0, 3.7), (4.0, 3.4, 3.0), (5, 5, 3)
    for k, (a, hh) in enumerate(zip(halves, high)):
        if lod < 2:
            m.box((-a - 0.35, -a - 0.35, z - 0.05), (a + 0.35, a + 0.35, z + 0.2), S.dressed if k == 0 else look.frame['X'])
            xs, ys = L._storey(m, look, S, (0, 0), (a, a), bays[k], bays[k], z, hh, lod, door='F' if k == 0 else None, r=0.2 - 0.02 * k)
            L._eaves(m, look, xs, ys, z + hh - 0.1, lod, reach=0.75 - 0.08 * k)
            if k:
                L._balcony(m, look, (0, 0), (a, a), z + 0.05, lod, out=0.6, deck=False)
        else:
            m.box((-a, -a, z), (a, a, z + hh), look.wall, skip=('bottom',))
        cols.append(((-a, -a, z), (a, a, z + hh)))
        z += hh
        if k < 2:
            b = halves[k + 1]
            end = L._hip(m, look, (0, 0), (a, a), z, 1.5, 1.3, lod, top=(b, b), lift=0.55, horn=1.3)
            m.box((-b, -b, end - 0.9), (b, b, end + 0.1), look.frame['X'], skip=('bottom',))
            z = end
        else:
            z = L._hip(m, look, (0, 0), (a, a), z, 1.7, 3.2, lod, lift=0.8, horn=1.6, ball=True)
    if lod == 0:
        for k, a in ((0, 6.3), (1, 5.0)):
            for x in (-a - 0.7, a + 0.7):
                for y in (-a - 0.7, a + 0.7):
                    P.lantern(m, (x, y, top + (2.9 if k == 0 else 7.9)), r=0.36, paper=kits.LANTERN_RED)
    return L._out(m, cols, z + 1.0)


def all_roads(spec, lod=0):
    """The Milestone of All Roads: a square pillar on three steps that gives the distance to every place there is, and has
    had to be made taller twice. Small stones stand round it, one for each road, each leaning the way its road goes."""
    look, m, rnd = _begin(spec, lod)
    cols, stone, worn, dark = [], _sand(), _worn(), G.dot(CRACK)
    for a, z in ((3.6, 0.3), (2.9, 0.6), (2.2, 0.9)):
        _solid(m, cols, (-a, -a, -1.4), (a, a, z), worn, skip=('bottom',))
    z = 0.9
    for w, h in ((1.7, 3.6), (1.36, 2.6), (1.06, 1.9)):  # as first cut, and the two lengths set on it since
        m.taper((0, 0), z, z + h, (w, w), (w * 0.9, w * 0.9), stone, skip=('bottom',))
        memorial.stone_roof(m, (0, 0, z + h - 0.02), w * 0.5, w * 1.28, 0.46, worn, lod=lod)
        cols.append(((-w / 2, -w / 2, z), (w / 2, w / 2, z + h)))
        if lod == 0:
            for face in range(4):
                for k in range(int(h / 0.24) - 2):  # columns of small characters: a stroke across, a stroke down
                    for c in range(4):
                        if rnd.random() < 0.12:
                            continue
                        x, zz, y = (c - 1.5) * w * 0.21, z + h - 0.4 - 0.24 * k, -w / 2 * (1 - 0.1 * (h - 0.4 - 0.24 * k) / h) - 0.008
                        a, b = rnd.uniform(0.045, 0.07) * w, rnd.uniform(-0.02, 0.02)
                        m.box((x - a, y, zz + b - 0.014), (x + a, y + 0.04, zz + b + 0.014), dark, M=kit.rot_z(90 * face))
                        m.box((x - 0.013 + b, y, zz - 0.075), (x + 0.013 + b, y + 0.04, zz + 0.075), dark, M=kit.rot_z(90 * face))
        z += h + 0.4
    z = memorial.stone_roof(m, (0, 0, z - 0.42), 0.16, 1.36, 0.95, worn, lod=lod) - 0.1
    memorial.gourd(m, (0, 0, z), 0.9, worn, lod)
    for k in range(6):
        a = math.pi / 6 + math.pi * k / 3
        x, y = 3.95 * math.cos(a), 3.95 * math.sin(a)
        _standing(m, rnd, (x, y, 0), 1.1, 0.62, stone, lod, lean=(0.16 * math.cos(a), 0.16 * math.sin(a)), yaw=math.degrees(a) + 90)
        cols.append(((x - 0.3, y - 0.3, 0), (x + 0.3, y + 0.3, 1.1)))
    return L._out(m, cols, z + 0.9)


def caravan_banners(spec, lod=0):
    """Where a caravan that came through leaves its colours: a row of poles on a mound of ballast stones, old cloth under new."""
    _, m, rnd = _begin(spec, lod)
    cols, pole, rock = [], P.timber(OLD), _sand()
    for k in range(9):
        x = -6.0 + 1.5 * k
        y, tall, long = 0.9 * math.sin(k * 2.1), 7.0 + 2.6 * math.sin(k * 1.7 + 0.6) ** 2, 3.2 + 1.5 * (k * 7 % 3)
        _flag(m, pole, (x, y), tall, 1.15, min(long, tall - 2.2), BANNERS[k * 3 % 5], lod, phase=k * 1.3)
        cols.append(((x - 0.14, y - 0.14, 0), (x + 0.14, y + 0.14, tall)))
        if lod < 2:
            for j in range(6 if lod == 0 else 3):
                a, s = 2 * math.pi * j / 6 + k, rnd.uniform(0.3, 0.55)
                m.box((-s / 2, -s / 2, -0.2), (s / 2, s / 2, s * 0.6), rock, M=Matrix.Translation((x + 0.42 * math.cos(a), y + 0.42 * math.sin(a), 0)) @ kit.rot_z(rnd.uniform(0, 90)))
            cols.append(((x - 0.6, y - 0.6, 0), (x + 0.6, y + 0.6, 0.3)))
    return L._out(m, cols, 10.0)


def customs_house(spec, lod=0):
    """The Old Customs House. The road went through it, then round it. One arch of the way through still stands, with half
    the counting room beside it; the great balance every load was hung on is in the yard, and one pan is still down."""
    look, m, rnd = _begin(spec, lod)
    S, cols, wall, worn, wood = L.Stones(), [], _sand(), _worn(), P.timber(OLD)
    _solid(m, cols, (-9.5, -6.0, -1.8), (9.5, 6.5, 0.3), worn, skip=('bottom',))
    z, A = 0.3, type('Arch', (), {'face': wall, 'dressed': worn, 'dark': worn})
    for x0, x1 in ((-8.6, -6.6), (-1.4, 0.6)):
        _solid(m, cols, (x0, -1.6, z - 0.4), (x1, 1.6, z + 6.2), wall, skip=('bottom',))
    L._arch(m, A, 2.6, z + 2.7, z + 6.2, -1.6, 1.6, lod, cx=-4.0)
    m.box((-8.8, -1.75, z + 6.2), (0.8, 1.75, z + 6.6), worn)
    cols.append(((-6.6, -1.6, z + 5.4), (-1.4, 1.6, z + 6.6)))
    _jagged(m, cols, rnd, (-8.4, 0), (0.4, 0), z + 6.6 + 0.8, (1.9, 2.1, 1.5, 0.9, 1.3, 0.4), wall, t=1.8)
    _jagged(m, cols, rnd, (0.6, 5.4), (8.6, 5.4), z, (5.0, 4.6, 4.9, 3.4, 2.1), wall)
    _jagged(m, cols, rnd, (8.6, 5.4), (8.6, -3.8), z, (2.1, 2.8, 1.4, 0.7), wall)
    _jagged(m, cols, rnd, (0.6, -3.8), (3.4, -3.8), z, (4.4, 3.8, 3.2), wall)
    _jagged(m, cols, rnd, (5.4, -3.8), (8.6, -3.8), z, (1.8, 1.1, 0.7), wall)
    _jagged(m, cols, rnd, (0.6, -3.8), (0.6, 5.4), z, (4.4, 4.9, 5.2, 5.0), wall)
    # What is left of the roof, over the corner that had the ledgers in it.
    for x, y in ((1.2, 1.0), (4.6, 1.0)):
        m.box((x - 0.14, y - 0.14, z), (x + 0.14, y + 0.14, z + 4.6), wood['Z'], skip=('bottom',))
        cols.append(((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 4.6)))
    v = [(0.2, 0.4, z + 4.5), (5.2, 0.4, z + 4.5), (4.7, 5.9, z + 6.0), (0.2, 5.9, z + 6.2)]
    m.add([*v, *((x, y, q + 0.16) for x, y, q in v)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5)], look.roof(1)['tile'], smooth=False,
          hint=lambda c: (0, -0.2, 1 if c.z > z + 5.35 else -1))
    if lod < 2:
        m.box((1.2, 3.9, z), (4.4, 4.9, z + 1.05), wood['X'])  # the counter
        cols.append(((1.2, 3.9, z), (4.4, 4.9, z + 1.05)))
        for k in range(4):
            m.box((1.0, 5.0, z + 1.3 + 0.7 * k), (5.6, 5.2, z + 1.36 + 0.7 * k), wood['X'])
    # The balance.
    bronze, x, y = sect._bronze(), 5.0, -5.0
    for s in (-1, 1):
        m.strut((x + s * 0.8, y, z), (x, y, z + 4.3), 0.22, 0.22, wood['Z'])
        m.strut((x, y + s * 0.7, z), (x, y, z + 4.3), 0.18, 0.18, wood['Z'])
    m.strut((x - 2.5, y, z + 3.55), (x + 2.5, y, z + 4.75), 0.2, 0.24, wood['X'])
    for px, pz, low in ((x - 2.4, z + 3.6, z + 0.75), (x + 2.4, z + 4.7, z + 2.0)):
        for k in range(3):
            a = 2 * math.pi * k / 3
            m.strut((px, y, pz), (px + 0.7 * math.cos(a), y + 0.7 * math.sin(a), low), 0.035, 0.035, G.dot('#4a4036'))
        m.lathe([(0, -0.16), (0.6, -0.1), (0.86, 0.06), (0.8, 0.08), (0, -0.04)], bronze, n=12 if lod == 0 else 8, smooth=False, M=Matrix.Translation((px, y, low)))
    cols.append(((x - 0.8, y - 0.6, z), (x + 0.8, y + 0.6, z + 4.3)))
    cols.append(((x - 3.2, y - 0.8, z), (x - 1.6, y + 0.8, z + 0.9)))
    _rubble(m, rnd, [(rnd.uniform(1.5, 8.2), rnd.uniform(-3.2, 2.6), rnd.uniform(0.3, 0.7)) for _ in range(16)], wall, lod)
    return L._out(m, cols, z + 8.6)


def toll_fort(spec, lod=0):
    """The Toll Fort: a wall of sharpened logs across a gap, a gate that is a tree trunk on a pivot, and a tower each side to
    shoot from. Red cloths on it, so nobody can say they did not see it."""
    look, m, rnd = _begin(spec, lod)
    cols, wood, dark, hw = [], P.timber(OLD), P.timber('#4f3b2a'), spec['w'] / 2
    step = 0.46 if lod == 0 else 0.92
    for a, b in ((-hw + 0.4, -7.4), (-3.6, -2.6), (2.6, 3.6), (7.4, hw - 0.4)):
        x = a
        while x < b:
            h, r = 3.6 + rnd.uniform(-0.25, 0.3), step * 0.5
            m.lathe([(r, -1.0), (r * 0.95, h), (0, h + 0.6)], wood['Z'], n=6 if lod == 0 else 4, smooth=False, M=Matrix.Translation((x, rnd.uniform(-0.08, 0.08), 0)))
            x += step
        if lod < 2:
            for z in (1.1, 2.7):
                m.box((a - 0.2, 0.24, z - 0.1), (b + 0.2, 0.42, z + 0.1), dark['X'])
        cols.append(((a - 0.3, -0.35, -1), (b + 0.3, 0.45, 4.0)))
    for s in (-1, 1):
        cx, w, z = s * 5.5, 1.9, 5.4
        for x in (cx - w, cx + w):
            for y in (-w, w):
                m.strut((x * 1.0 + (x - cx) * 0.16, y * 1.16, -0.8), (x, y, z + 2.6), 0.28, 0.28, wood['Z'])
                cols.append(((x - 0.35, y - 0.35, -0.8), (x + 0.35, y + 0.35, z)))
        if lod < 2:
            for y in (-w, w):
                m.strut((cx - w, y, 0.5), (cx + w, y, z - 0.6), 0.14, 0.14, dark['X'])
                m.strut((cx + w, y, 0.5), (cx - w, y, z - 0.6), 0.14, 0.14, dark['X'])
            P.ladder(m, (cx + 0.2, w + 1.3, 0), (cx + 0.2, w + 0.1, z + 0.2), 0.6, wood, rungs=12)
        _solid(m, cols, (cx - w - 0.5, -w - 0.5, z - 0.2), (cx + w + 0.5, w + 0.5, z), dark['X'])
        for x0, y0, x1, y1 in ((-1, -1, 1, -1), (-1, -1, -1, 1), (1, -1, 1, 1), (-1, 1, -0.2, 1)):  # a board wall to crouch behind
            lo = (cx + min(x0, x1) * (w + 0.4) - 0.06, min(y0, y1) * (w + 0.4) - 0.06, z)
            hi = (cx + max(x0, x1) * (w + 0.4) + 0.06, max(y0, y1) * (w + 0.4) + 0.06, z + 1.1)
            _solid(m, cols, lo, hi, wood['X'])
        end = C._gable_roof(m, C._look(0), w + 0.2, w + 0.2, z + 2.5, lod, thatch=True, reach=0.6, at=(cx, 0))
        if lod < 2:
            L._cloth(m, cx, -w - 0.5, z + 0.8, 1.5, 3.4, 0, BANNERS[0])
    # The gate: a pole with a cage of stones for a weight, half up, as it always is when you come to it.
    m.strut((2.9, -0.7, 1.15), (-3.2, -0.7, 2.3), 0.26, 0.26, P.timber('#a8342a')['X'])
    m.strut((2.9, -0.7, 1.15), (4.4, -0.7, 0.88), 0.3, 0.3, dark['X'])
    m.box((4.1, -1.15, 0.2), (5.0, -0.25, 1.0), _sand())
    m.box((2.65, -1.0, -0.6), (3.0, -0.4, 1.5), dark['Z'], skip=('bottom',))
    cols.append(((2.6, -1.2, 0), (5.0, -0.2, 1.4)))
    if lod < 2:
        m.box((-4.6, -2.6, 0.0), (-3.2, -1.8, 0.85), wood['X'])  # where the money is counted
        P.sack(m, market.cloth('#b79a66'), M=Matrix.Translation((-5.2, -2.5, 0)))
        cols.append(((-4.6, -2.6, 0), (-3.2, -1.8, 0.85)))
    return L._out(m, cols, 9.6)


def salt_tower(spec, lod=0):
    """The gutted watchtower on the old salt road, where Red Ledger keeps accounts: a square tower burnt out from inside, one
    corner down to the second floor, a rope of red cloth hanging where the stair was."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, worn, burnt, a = [], _sand(), _worn(), P.timber(CHAR), 3.7
    m.taper((0, 0), -1.5, 1.6, (2 * a + 1.8, 2 * a + 1.8), (2 * a + 0.8, 2 * a + 0.8), worn, skip=('bottom', 'top'))
    t = 0.7
    for lo, hi in (((-a - 0.8, -a - 0.8), (-1.2, -a + t)), ((1.2, -a - 0.8), (a + 0.8, -a + t)), ((-a - 0.8, a - t), (a + 0.8, a + 0.8)), ((-a - 0.8, -a), (-a + t, a)), ((a - t, -a), (a + 0.8, a))):
        m.box((*lo, 1.5), (*hi, 1.62), worn, skip=('bottom',))
        cols.append(((*lo, -1.5), (*hi, 1.6)))
    _solid(m, cols, (-1.2, -a - 0.8, -1.5), (1.2, -a + t, 1.61), worn, skip=('bottom',))  # and the sill, from the head of the steps in through the door
    o = a - t / 2
    front, back, left, right = (10.5, 11.6, 11.9, 12.4), (12.6, 12.2, 9.0, 5.2), (12.4, 12.9, 12.7, 12.6), (10.5, 8.2, 6.0, 5.2)
    for x0, x1, hs in ((-o, -1.1, (12.4, 11.9, 11.6)), (1.1, o, (11.0, 10.8, 10.5))):
        _jagged(m, cols, rnd, (x0, -o), (x1, -o), 1.6, [h - 1.6 for h in hs], stone, t=t)
    m.box((-1.15, -o - t / 2, 4.2), (1.15, -o + t / 2, 12.5), stone)
    cols.append(((-1.15, -o - t / 2, 4.2), (1.15, -o + t / 2, 12.5)))
    _jagged(m, cols, rnd, (-o, o), (o, o), 1.6, [h - 1.6 for h in back], stone, t=t)
    _jagged(m, cols, rnd, (-o, -o), (-o, o), 1.6, [h - 1.6 for h in left], stone, t=t)
    _jagged(m, cols, rnd, (o, -o), (o, o), 1.6, [h - 1.6 for h in right], stone, t=t)
    black = P.flat('#3a302a', name='redSoot', bands=True)
    for z, wide in ((6.2, 0.9), (9.4, 0.9)):  # windows, with the smoke still on the wall over them
        for M in (Matrix.Identity(4), kit.rot_z(-90)):
            m.box((-wide / 2, -a - 0.03, z), (wide / 2, -a + 0.05, z + 1.5), G.dot('#191513'), M=M)
            if lod < 2:
                m.add([(-wide / 2, -a - 0.04, z + 1.5), (wide / 2, -a - 0.04, z + 1.5), (wide * 0.8, -a - 0.04, z + 2.6), (0.1, -a - 0.04, z + 3.0), (-wide * 0.7, -a - 0.04, z + 2.4)], [(0, 1, 2, 3, 4)], black, smooth=False, M=M, hint=tuple(M.to_3x3() @ Vector((0, -1, 0))))
    m.box((-a - 0.12, -a - 0.12, 8.0), (a * 0.4, -a + 0.1, 8.3), worn)
    for x, y, z, u, v, w in ((-2.8, -2.6, 5.2, 2.9, -1.8, 5.2), (-2.8, 0.2, 5.2, 2.9, 0.6, 5.0), (-2.8, 2.4, 5.2, 1.0, 2.2, 1.7), (-2.8, -1.0, 8.6, 1.6, -0.4, 5.3)):
        m.strut((x, y, z), (u, v, w), 0.26, 0.26, burnt['X'])
    _solid(m, cols, (-a + t, -a + t, 1.2), (a - t, a - t, 1.62), black)
    L._stair(m, L.Stones(), 0, -a - 0.8, 2.4, 1.62, lod, cols)
    if lod < 2:
        red = market.cloth(BANNERS[0])
        market._sheet(m, [red], lambda u, v: Vector((-2.3 + 1.1 * u, -a - 0.1 - 0.12 * math.sin(4 * v), 11.2 - 5.6 * v)), 2, 6, up=Vector((0, -1, 0)))
        P.crate(m, (1.4, 1.2, 1.62), (2.5, 2.3, 2.6), P.timber(OLD)['X'], burnt['X'])
        cols.append(((1.4, 1.2, 1.62), (2.5, 2.3, 2.6)))
    _rubble(m, rnd, [(rnd.uniform(1.5, 6.5), rnd.uniform(3.2, 6.6), rnd.uniform(0.5, 1.1)) for _ in range(12)], stone, lod)
    return L._out(m, cols, 13.2)


def debtors_well(spec, lod=0):
    """The Debtors' Well: a dry kerb in a ring of posts, hung all over with the wooden tallies of what was owed."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, worn, wood, n = [], _sand(), _worn(), P.timber(OLD), 14 if lod == 0 else 8
    sect._round(m, 4.2, -1.4, 0.24, worn, lod, stone)
    cols += sect._round_cols(4.2, -1.4, 0.24)
    m.lathe([(1.65, 0.2), (1.6, 1.0), (1.1, 1.0), (1.1, 0.3)], stone, n=n, smooth=False)
    m.lathe([(1.12, 0.45), (0, 0.45)], G.dot('#1d1a1c'), n=n, smooth=False, hint=(0, 0, 1))
    cols.append(((-1.5, -1.5, 0), (1.5, 1.5, 1.0)))
    spots = [(3.3 * math.cos(math.pi / 4 + math.pi / 3 * k), 3.3 * math.sin(math.pi / 4 + math.pi / 3 * k)) for k in range(6)]
    for k, (x, y) in enumerate(spots):
        m.box((x - 0.13, y - 0.13, -0.5), (x + 0.13, y + 0.13, 2.9), wood['Z'], skip=('bottom',))
        cols.append(((x - 0.15, y - 0.15, 0), (x + 0.15, y + 0.15, 2.9)))
        u, v = spots[(k + 1) % 6]
        if k == 4:
            continue  # the side one goes in by
        for z in (2.6, 1.9):
            m.strut((x, y, z), (u, v, z - 0.04), 0.05, 0.05, wood['X'])
            if lod == 2:
                continue
            for j in range(9 if lod == 0 else 4):
                t, long, a = (j + 0.6) / (9.4 if lod == 0 else 4.4), rnd.uniform(0.26, 0.46), math.degrees(math.atan2(v - y, u - x)) + rnd.uniform(-25, 25)
                m.box((-0.07, -0.015, -long), (0.07, 0.015, 0), G.dot(('#b98d58', '#8d6a45', '#c9a878', '#8f2f24')[(j * 3 + k) % 4]), M=Matrix.Translation((x + (u - x) * t, y + (v - y) * t, z - 0.06)) @ kit.rot_z(a))
    return L._out(m, cols, 3.0)


def red_arch(spec, lod=0):
    """An arch on its own, or two with a pier gone: what is left of something that went a long way across the plain."""
    _, m, rnd = _begin(spec, lod)
    two, cols, stone, worn = spec.get('two', False), [], _sand(), _worn()
    A = type('Arch', (), {'face': stone, 'dressed': worn, 'dark': worn})
    piers = (-7.0, 0.0, 7.0) if two else (-3.5, 3.5)
    top = 8.4 if two else 7.4
    for k, x in enumerate(piers):
        _solid(m, cols, (x - 1.5, -1.7, -1.6), (x + 1.5, 1.7, 0.7), worn, skip=('bottom',))
        h = top if k < 2 else 4.4
        _solid(m, cols, (x - 1.1, -1.25, 0.7), (x + 1.1, 1.25, h), stone, skip=('bottom',))
        m.box((x - 1.3, -1.45, 4.0), (x + 1.3, 1.45, 4.35), worn)
    cx = (piers[0] + piers[1]) / 2
    span = (piers[1] - piers[0]) / 2 - 1.1
    L._arch(m, A, span, 4.35, top, -1.25, 1.25, lod, cx=cx)
    m.box((piers[0] - 1.35, -1.5, top), (piers[1] + (1.35 if not two else 0.9), 1.5, top + 0.45), worn)
    cols.append(((piers[0] - 1.2, -1.3, top - 0.6), (piers[1] + 1.1, 1.3, top + 0.45)))
    _jagged(m, cols, rnd, (piers[0] - 1.0, 0), (piers[1] + 0.8, 0), top + 1.25, (1.2, 1.6, 0.7, 1.0, 0.3), stone, t=1.9)
    if two:  # the second arch, as far as it goes
        _jagged(m, cols, rnd, (1.0, 0), (3.0, 0), 6.0, (2.5, 1.6, 0.5), stone, t=2.3)
    _rubble(m, rnd, [(rnd.uniform(piers[0], piers[-1] + 2), rnd.choice((-1, 1)) * rnd.uniform(2.0, 4.2), rnd.uniform(0.5, 1.3)) for _ in range(10)], stone, lod)
    return L._out(m, cols, top + 2.0)


def caravanserai(spec, lod=0):
    """A caravan yard: a red wall round a court, an arch to bring the beasts in by, stalls for them below and a gallery of
    rooms for their drivers over it on three sides."""
    look, m, rnd = _begin(spec, lod)
    S, cols, hw, hd, z, up = L.Stones(red=True), [], spec['w'] / 2, spec['d'] / 2, 3.3, 2.9
    deep = 5.0
    _solid(m, cols, (-hw, hd - 0.5, -1.5), (hw, hd, z + up), S.face, skip=('bottom',))
    for s in (-1, 1):
        x0, x1 = sorted((s * hw, s * (hw - 0.5)))
        _solid(m, cols, (x0, -hd, -1.5), (x1, hd, z + up), S.face, skip=('bottom',))
        x0, x1 = sorted((s * 2.4, s * hw))
        _solid(m, cols, (x0, -hd, -1.5), (x1, -hd + 0.8, 4.6), S.face, skip=('bottom',))
        if lod < 2:
            L._merlons(m, S, (x0, -hd), (x1, -hd), 4.6, lod, -1)
            L._cloth(m, s * 4.2, -hd - 0.02, 4.2, 1.2, 2.8, 0, BANNERS[1 if s < 0 else 2])
    L._arch(m, S, 2.4, 2.1, 5.6, -hd, -hd + 0.8, lod)
    m.box((-3.4, -hd - 0.1, 5.5), (3.4, -hd + 0.9, 5.9), S.dressed)
    cols.append(((-2.4, -hd, 4.4), (2.4, -hd + 0.8, 5.9)))
    L._hip(m, look, (0, -hd + 0.4), (3.2, 0.9), 5.95, 0.7, 1.2, lod, lift=0.35, horn=0.8)
    P.panel(m, look.sign, (0, -hd - 0.12, 5.0), 2.6, 0.7, face=0, depth=0.12) if lod < 2 else None
    # The ranges: back, left and right, an open floor for beasts and one of rooms over it.
    ranges = [((-hw + 0.5, hd - 0.5 - deep), (hw - 0.5, hd - 0.5), 0)] + [(tuple(sorted((s * (hw - 0.5), s * (hw - 0.5 - deep)))), (-hd + 3.0, hd - 0.5 - deep), s) for s in (-1, 1)]
    for a, b, s in ranges:
        (x0, y0), (x1, y1) = (a, b) if s == 0 else ((a[0], b[0]), (a[1], b[1]))
        _solid(m, cols, (x0, y0, z - 0.25), (x1, y1, z), look.wood['X'])
        inner = ((x0, y0 + 1.3), (x1, y1)) if s == 0 else ((x0 if s < 0 else x0 + 1.3, y0), (x1 - 1.3 if s < 0 else x1, y1))
        _solid(m, cols, (*inner[0], z), (*inner[1], z + up - 0.1), look.wall)
        long, along_x = (x1 - x0, True) if s == 0 else (y1 - y0, False)
        n = max(2, round(long / 3.4))
        for k in range(n + 1):
            x, y = (x0 + 0.15 + (long - 0.3) * k / n, y0 + 0.15) if along_x else (x1 - 0.15 if s < 0 else x0 + 0.15, y0 + 0.15 + (long - 0.3) * k / n)
            m.box((x - 0.14, y - 0.14, 0), (x + 0.14, y + 0.14, z + up), look.frame['Z'], skip=('bottom',))
            cols.append(((x - 0.15, y - 0.15, 0), (x + 0.15, y + 0.15, z)))
            if lod < 2 and k < n:
                c = (x + long / n / 2, inner[0][1]) if along_x else ((inner[1][0] if s < 0 else inner[0][0]), y + long / n / 2)
                face = 0 if along_x else 90 if s < 0 else -90
                P.panel(m, look.door if k % 2 == 0 else look.window, (*c, z + (1.05 if k % 2 == 0 else 1.35)), 1.1 if k % 2 == 0 else 1.5, 2.0 if k % 2 == 0 else 1.1, face=face, depth=0.07)
        if lod < 2:
            p, q = ((x0, y0 + 0.15), (x1, y0 + 0.15)) if along_x else ((x1 - 0.15 if s < 0 else x0 + 0.15, y0), (x1 - 0.15 if s < 0 else x0 + 0.15, y1))
            P.railing(m, p, q, z, look.frame, height=0.9, posts=n + 1)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        half = (long / 2, deep / 2)
        P.roof(m, (half[0] + 0.5, half[1] + 0.7), (half[0] + 0.2, 0), z + up - 0.1, z + up + 1.7, look.roof(1), sides='FB', at=(cx, cy) if along_x else (cx, cy), turn=0 if along_x else 90, lift=0, cover='courses', courses=1, horns=False, ornate=lod < 2)
    if lod < 2:
        P.steps(m, hw - 0.5 - deep - 1.0, hd - 0.5 - deep - 0.2, 1.2, 14, z, look.wood['X'], run=0.3)
        m.lathe([(0.9, 0), (0.85, 0.7), (0.6, 0.7), (0.6, 0.2)], S.base, n=12, smooth=False, M=Matrix.Translation((-2.2, 0.4, 0)))
        for x, y in ((-hw + 2.0, 1.0), (hw - 2.4, -1.5), (-4.0, hd - 3.0)):
            m.box((x - 0.9, y - 0.35, 0.1), (x + 0.9, y + 0.35, 0.65), look.wood['X'])
        P.lantern(m, (-2.2, -hd - 0.4, 3.7), r=0.32, paper=kits.LANTERN_RED)
        P.lantern(m, (2.2, -hd - 0.4, 3.7), r=0.32, paper=kits.LANTERN_RED)
    cols.append(((-3.1, -0.5, 0), (-1.3, 1.3, 0.75)))
    return L._out(m, cols, z + up + 2.0)


def awning_row(spec, lod=0):
    """Cloth strung over an open stretch of market: patched lengths of every colour on crooked poles, shade for whoever comes."""
    _, m, rnd = _begin(spec, lod)
    cols, wood, hw, hd, n = [], P.timber(OLD), spec['w'] / 2, spec['d'] / 2, 4
    tops = [(x, y, 2.75 + (0.7 if y > 0 else 0) + rnd.uniform(-0.15, 0.2)) for x in (-hw + 2 * hw * k / n for k in range(n + 1)) for y in (-hd, hd)]
    for x, y, h in tops:
        m.strut((x + rnd.uniform(-0.08, 0.08), y, -0.4), (x, y, h + 0.15), 0.1, 0.1, wood['Z'])
        cols.append(((x - 0.1, y - 0.1, 0), (x + 0.1, y + 0.1, h)))
    for k in range(n):
        a, b, c, d = (Vector(tops[2 * k + i]) for i in (0, 1, 2, 3))

        def at(u, v, a=a, b=b, c=c, d=d):
            p = a.lerp(c, u).lerp(b.lerp(d, u), v)
            return p - Vector((0, 0, 0.42 * 4 * u * (1 - u) * (1 - 0.5 * abs(2 * v - 1))))
        hues = (BANNERS[k % 5], BANNERS[(k + 3) % 5]) if k % 2 else (BANNERS[k % 5],)
        market._sheet(m, [market.cloth(h) for h in hues], at, 6 if lod == 0 else 3, 4 if lod == 0 else 2)
        if lod == 0:
            market._valance(m, [market.cloth(BANNERS[(k + 1) % 5])], a, c, (0, -1, 0))
    return L._out(m, cols, 4.0)


RED = {'red': True, 'tile': TILE}
BUILDINGS = [
    ('redWall', 18.0, 5.0, {'land': 'cityWall', **RED}),
    ('redWallTower', 9.9, 9.9, {'land': 'wallTower', 'grand': False, **RED}),
    ('redCornerTower', 11.0, 11.0, {'land': 'wallTower', 'grand': True, **RED}),
    ('redGate', 36.0, 11.0, {'land': 'cityGate', 'cloth': BANNERS[2], **RED}),
    ('crossTower', 32.0, 32.0, {'land': 'crossTower'}),
    ('allRoads', 9.0, 9.0, {'land': 'allRoads'}),
    ('caravanBanners', 14.0, 4.0, {'land': 'caravanBanners'}),
    ('customsHouse', 19.0, 13.0, {'land': 'customsHouse'}),
    ('tollFort', 24.0, 6.0, {'land': 'tollFort'}),
    ('saltTower', 12.0, 13.0, {'land': 'saltTower'}),
    ('debtorsWell', 9.0, 9.0, {'land': 'debtorsWell'}),
    ('redArch', 11.0, 5.0, {'land': 'redArch'}),
    ('redArches', 18.0, 5.0, {'land': 'redArch', 'two': True}),
    ('caravanserai', 30.0, 26.0, {'land': 'caravanserai'}),
    ('awningRow', 14.0, 5.0, {'land': 'awningRow'}),
]
L.RECIPES.update({'crossTower': cross_tower, 'allRoads': all_roads, 'caravanBanners': caravan_banners, 'customsHouse': customs_house, 'tollFort': toll_fort,
                  'saltTower': salt_tower, 'debtorsWell': debtors_well, 'redArch': red_arch, 'caravanserai': caravanserai, 'awningRow': awning_row})
