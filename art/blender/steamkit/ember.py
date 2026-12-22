"""Ember Wastes' own: the furnace palace of Cinderforge on its rock in the earth-fire, the black needles round it, the smelters, the
gates on the crater's rim, the craters of glass, the Ash Colossus and the Furnace of the First Pill.
Unity puts them out by the region's plan (Regions/emberWastes.json).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P
import landmarks as L
import gathering as G
import frost
import redland as R
from soul import _begin as _start

BASALT, OBSIDIAN, BRICK, TRIM = '#4c474a', '#2e2a33', '#7d4034', '#b09a7a'
LACQUER, GILT, TILE = '#8f2f26', '#d09a3c', '#37343a'
ASH, GLASS, IRON = '#8a8583', '#3b4a45', '#3a3534'
FIRE, GLOW = '#ff8a2a', '#ffc25a'


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(LACQUER), TILE
    look.wall = P.flat('#b89a78', name='emberPlaster', bands=True)
    return look, m, rnd


class Works:
    """The Wastes' stone: black blocks, red brick, pale mouldings (what landmarks' builders call Stones)."""
    def __init__(self):
        self.face = P.stone(1.3, 0.6, hexcol=BASALT)
        self.base = P.flat(OBSIDIAN, name='emberObsidian', bands=True)
        self.dressed = P.flat(TRIM, name='emberTrim', bands=True)
        self.dark = P.stone(0.8, 0.3, hexcol=BRICK)


def _black():
    return P.flat(OBSIDIAN, name='emberObsidian', bands=True)


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


def _needle(m, rnd, at, tall, wide, lod, mat=None, lean=(0.0, 0.0)):
    """One blade of black glassy rock: five or six sides, stepping in as it goes up, to a point."""
    n, o = (6 if lod == 0 else 5 if lod == 1 else 4), Vector(at)
    turn, odd = rnd.uniform(0, 6.28), [rnd.uniform(0.72, 1.2) for _ in range(n)]
    v, f = [], []
    rows = ((0.0, 1.0), (0.3, 0.8), (0.34, 0.66), (0.66, 0.42), (0.7, 0.31)) if lod < 2 else ((0.0, 1.0), (0.5, 0.55))
    for t, s in rows:
        z = tall * t - (1.6 if t == 0 else 0)
        for i in range(n):
            a = turn + 2 * math.pi * i / n
            v.append((o.x + math.cos(a) * wide / 2 * s * odd[i] + lean[0] * z, o.y + math.sin(a) * wide / 2 * s * odd[i] + lean[1] * z, o.z + z + (rnd.uniform(-0.04, 0.04) * tall if 0 < t else 0)))
    for j in range(len(rows) - 1):
        f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    v.append((o.x + lean[0] * tall, o.y + lean[1] * tall, o.z + tall))
    last = (len(rows) - 1) * n
    f += [(last + i, last + (i + 1) % n, len(v) - 1) for i in range(n)]
    m.add(v, f, mat or _black(), smooth=False, hint=lambda c: Vector((c.x - o.x - lean[0] * (c.z - o.z), c.y - o.y - lean[1] * (c.z - o.z), 0.05)))


def black_needles(spec, lod=0):
    """A stand of black needles, the tallest in the middle; `fire`: the cracks at their feet still glow."""
    _, m, rnd = _begin(spec, lod)
    cols, tall, wide, count = [], spec['tall'], spec['wide'], spec['count']
    _needle(m, rnd, (0, 0, 0), tall, wide * 0.42, lod)
    cols.append(((-wide * 0.15, -wide * 0.15, -1), (wide * 0.15, wide * 0.15, tall * 0.7)))
    for k in range(count - 1):
        a, r = 2.4 * k + rnd.uniform(-0.4, 0.4), wide * (0.16 + 0.34 * ((k + 1) / count) ** 0.7)
        h = tall * rnd.uniform(0.3, 0.86) * (1.1 - 0.9 * r / wide)
        x, y, w = r * math.cos(a), r * math.sin(a), wide * rnd.uniform(0.16, 0.3)
        _needle(m, rnd, (x, y, 0), h, w, lod, lean=(0.05 * math.cos(a), 0.05 * math.sin(a)))
        cols.append(((x - w * 0.36, y - w * 0.36, -1), (x + w * 0.36, y + w * 0.36, h * 0.6)))
    if spec.get('fire') and lod < 2:
        for k in range(7):
            a = 0.9 * k + 0.2
            p, q = Vector((wide * 0.2 * math.cos(a), wide * 0.2 * math.sin(a), 0.06)), Vector((wide * 0.52 * math.cos(a + 0.25), wide * 0.52 * math.sin(a + 0.25), 0.05))
            m.strut(tuple(p), tuple(q), 0.34, 0.1, G.lit(FIRE))
    return L._out(m, cols, tall)


def furnace_palace(spec, lod=0):
    """The Furnace Palace of Cinderforge: three halls one over the other on two terraces of black stone, fires burning along
    their edges. The city's great furnace is under it, and its roofs steam when it rains."""
    look, m, rnd = _begin(spec, lod)
    S, cols = Works(), []
    z1, z2 = 4.2, 8.4
    for (a, b), lo, hi in (((21.0, 17.0), -4.0, z1), ((15.5, 12.0), z1, z2)):
        m.taper((0, 0), lo, hi - 0.35, (2 * a + 1.2, 2 * b + 1.2), (2 * a, 2 * b), S.face, skip=('bottom', 'top'))
        m.box((-a - 0.2, -b - 0.2, hi - 0.35), (a + 0.2, b + 0.2, hi), S.dressed)
        cols.append(((-a, -b, lo), (a, b, hi)))
        if lod < 2:  # slots in the stone with the furnace behind them
            for s in (-1, 1):
                for k in range(4):
                    x = s * (4.6 + (a - 7.0) * k / 3)
                    m.box((x - 0.45, -b - 0.45, lo + 0.9 if lo > 0 else 0.9), (x + 0.45, -b + 0.2, hi - 1.0), G.lit(FIRE))
                    for e in (-1, 1):
                        m.box((x + e * 0.6 - 0.15, -b - 0.65, lo if lo > 0 else 0), (x + e * 0.6 + 0.15, -b + 0.2, hi - 0.7), S.dark)
    frost._flight(m, S, cols, -17.0, 0, z1, 7.0)
    frost._flight(m, S, cols, -12.0, z1, z2, 5.5, run=0.3)
    for (a, b), z, gap in (((20.7, 16.7), z1, 4.1), ((15.2, 11.7), z2, 3.4)):
        for p, q in (((-a, -b), (-gap, -b)), ((gap, -b), (a, -b)), ((a, -b), (a, b)), ((a, b), (-a, b)), ((-a, b), (-a, -b))):
            if lod < 2:
                L._balustrade(m, S, p, q, z, lod)
            cols.append(((min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, z), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, z + 1.0)))
    z, door = z2, 'F'
    for (hx, hy), (nx, ny), h, reach, rise, up in (((12.2, 8.6), (7, 5), 5.4, 2.4, 2.1, (8.9, 5.9)), ((8.4, 5.5), (5, 3), 4.4, 2.1, 1.9, (5.3, 3.3)), ((4.9, 3.0), (3, 3), 4.0, 2.0, 3.0, None)):
        xs, ys = L._storey(m, look, S, (0, 0), (hx, hy), nx, ny, z, h, lod, door=door, r=0.26 if hx > 6 else 0.2)
        L._eaves(m, look, xs, ys, z + h, lod, n=2, reach=0.9)
        cols.append(((-hx, -hy, z), (hx, hy, z + h)))
        z = L._hip(m, look, (0, 0), (hx, hy), z + h, reach, rise, lod, top=up, lift=0.75, horn=1.9 if up else 1.6, pearl=up is None) - 0.15
        door = None
    if lod < 2:
        for s in (-1, 1):
            L._cloth(m, s * 6.9, -8.85, z2 + 4.6, 1.2, 3.6, 0, cloth='#7a1f1a')
            for x, y, zz in ((s * 5.6, -15.0, z1), (s * 4.6, -10.4, z2)):  # fire in bronze bowls at the heads of the stairs
                m.lathe([(0.5, zz), (0.32, zz + 0.5), (0.95, zz + 1.2), (1.05, zz + 1.35), (0.85, zz + 1.35), (0, zz + 1.15)], P.flat('#5c5236', name='emberBronze'), n=12, smooth=False, M=Matrix.Translation((x, y, 0)))
                m.lathe([(0.8, zz + 1.2), (0.5, zz + 2.0), (0.16, zz + 2.7), (0, zz + 3.2)], G.lit(GLOW), n=7, smooth=True, M=Matrix.Translation((x, y, 0)))
                cols.append(((x - 0.9, y - 0.9, zz), (x + 0.9, y + 0.9, zz + 1.4)))
    for s in (-1, 1):  # a chimney at each back corner, taller than the first roof
        M = Matrix.Translation((s * 17.6, 13.6, 0))
        m.lathe([(1.7, z1 - 0.4), (1.45, z1 + 1.0), (1.05, z1 + 14.0), (1.35, z1 + 14.5), (1.35, z1 + 15.1), (0.9, z1 + 15.1), (0.8, z1 + 13.8), (0, z1 + 13.8)], S.dark, n=14 if lod == 0 else 8, smooth=False, M=M)
        m.lathe([(0.85, z1 + 13.95), (0, z1 + 13.95)], G.lit(FIRE), n=8, smooth=False, M=M)
        cols.append(((s * 17.6 - 1.4, 12.2, z1), (s * 17.6 + 1.4, 15.0, z1 + 15)))
    return L._out(m, cols, z + 1.4)


def cinder_gate(spec, lod=0):
    """A gate on the crater's rim: two black towers with fire in their heads and a red gallery between them. A road of six metres goes through."""
    look, m, rnd = _begin(spec, lod)
    S, cols = Works(), []
    for s in (-1, 1):
        m.taper((s * 6.0, 0), -3.0, 8.6, (5.0, 5.6), (3.7, 4.2), S.face, skip=('bottom',))
        m.box((s * 6.0 - 2.1, -2.4, 8.6), (s * 6.0 + 2.1, 2.4, 9.0), S.dressed)
        cols.append(((s * 6.0 - 2.2, -2.5, -3), (s * 6.0 + 2.2, 2.5, 9.0)))
        for x in (-1.5, 1.5):
            for y in (-1.7, 1.7):
                m.box((s * 6.0 + x - 0.15, y - 0.15, 9.0), (s * 6.0 + x + 0.15, y + 0.15, 11.4), look.frame['Z'])
        m.lathe([(0.95, 9.0), (1.15, 9.8), (0.95, 9.8), (0, 9.7)], P.flat(IRON, name='emberIron'), n=10, smooth=False, M=Matrix.Translation((s * 6.0, 0, 0)))
        m.lathe([(0.85, 9.7), (0.45, 10.5), (0, 11.1)], G.lit(GLOW), n=7, smooth=True, M=Matrix.Translation((s * 6.0, 0, 0)))
        L._hip(m, look, (s * 6.0, 0), (1.7, 1.9), 11.4, 1.3, 1.9, lod, lift=0.6, horn=1.2, plate=False)
        if lod < 2:
            L._cloth(m, s * 6.0, -2.35, 7.6, 1.5, 4.6, 0, cloth='#7a1f1a')
            m.box((s * 6.0 - 0.3, -2.9, 0.8), (s * 6.0 + 0.3, -2.2, 2.2), G.lit(FIRE))
    m.box((-4.2, -1.5, 6.3), (4.2, 1.5, 6.7), look.frame['X'])
    cols.append(((-4.2, -1.5, 6.3), (4.2, 1.5, 9.2)))
    L._storey(m, look, S, (0, 0), (3.9, 1.35), 3, 1, 6.7, 2.4, lod, r=0.14)
    end = L._hip(m, look, (0, 0), (3.9, 1.35), 9.1, 1.2, 1.6, lod, lift=0.5, horn=1.2)
    return L._out(m, cols, max(end, 13.4) + 0.6)


def smelter(spec, lod=0):
    """A smelting works: a domed furnace as big as a house with its mouth open, two chimneys, a charging ramp and the ore beside it."""
    look, m, rnd = _begin(spec, lod)
    S, cols, n = Works(), [], 18 if lod == 0 else 10
    m.lathe([(4.6, -1.0), (4.5, 0.8), (4.2, 0.9), (4.0, 2.6), (3.3, 4.6), (2.2, 5.9), (1.3, 6.4), (1.2, 7.6), (1.5, 7.9), (1.5, 8.4), (1.0, 8.4), (0.9, 7.4), (0, 7.4)], S.dark, n=n, smooth=False)
    m.lathe([(0.95, 7.5), (0, 7.5)], G.lit(FIRE), n=8, smooth=False)
    cols += [((-4.0, -3.0, -1), (4.0, 3.0, 4.6)), ((-3.0, -4.0, -1), (3.0, 4.0, 4.6)), ((-2, -2, 4.6), (2, 2, 8))]
    if lod < 2:
        for z, r in ((1.0, 4.28), (2.7, 4.05)):
            m.lathe([(r, z), (r + 0.1, z + 0.05), (r + 0.1, z + 0.3), (r - 0.05, z + 0.35)], P.flat(IRON, name='emberIron'), n=n, smooth=False)
    # the mouth, arched, with the melt running out of it into a channel of moulds
    m.box((-1.7, -5.2, -0.6), (-1.0, -3.2, 2.5), S.face)
    m.box((1.0, -5.2, -0.6), (1.7, -3.2, 2.5), S.face)
    m.box((-1.9, -5.3, 2.5), (1.9, -3.2, 3.1), S.dressed)
    m.box((-1.0, -4.5, 0.0), (1.0, -4.3, 2.5), G.lit(FIRE))
    cols.append(((-1.9, -5.3, -0.6), (1.9, -3.2, 3.1)))
    m.box((-0.5, -9.0, -0.3), (0.5, -4.4, 0.18), G.lit(GLOW))
    for s in (-1, 1):
        m.box((s * 0.75 - 0.25, -9.2, -0.4), (s * 0.75 + 0.25, -5.3, 0.4), S.face)
    cols.append(((-1.0, -9.2, -0.4), (1.0, -5.3, 0.4)))
    for x, y, h in ((-5.6, 2.6, 11.5), (5.2, 3.4, 9.6)):
        M = Matrix.Translation((x, y, 0))
        m.lathe([(1.15, -1.0), (1.0, 0.6), (0.66, h), (0.9, h + 0.25), (0.9, h + 0.7), (0.55, h + 0.7), (0, h + 0.2)], S.dark, n=n - 6, smooth=False, M=M)
        cols.append(((x - 0.9, y - 0.9, -1), (x + 0.9, y + 0.9, h)))
        if lod < 2:
            m.strut((x * 0.95, y * 0.95, 3.2), (x * 0.55, y * 0.55, 4.2), 0.8, 0.8, P.flat(IRON, name='emberIron'))
    # the still: two copper vessels on their fires, the steam of one led down a long neck into the other
    copper, band = P.flat('#b0703a', name='emberCopper', bands=True), P.flat('#d09a3c', name='emberBrass')
    for x, y, s in ((-7.6, -5.6, 1.0), (-4.2, -6.3, 0.68)):
        M = Matrix.Translation((x, y, 0))
        m.lathe([(1.75 * s, -0.6), (1.6 * s, 1.0 * s), (0, 1.0 * s)], S.dark, n=(10, 8, 6)[lod], smooth=False, M=M)
        m.lathe([(0.9 * s, 0.95 * s), (1.6 * s, 1.7 * s), (1.7 * s, 2.5 * s), (1.25 * s, 3.4 * s), (0.55 * s, 3.9 * s), (0.42 * s, 4.6 * s), (0.62 * s, 4.9 * s), (0, 5.3 * s)], copper, n=(14, 9, 6)[lod], smooth=lod == 0, M=M)
        if lod < 2:
            m.lathe([(1.68 * s, 2.2 * s), (1.8 * s, 2.25 * s), (1.8 * s, 2.45 * s), (1.66 * s, 2.5 * s)], band, n=(14, 9)[lod], smooth=False, M=M)
            m.box((x - 0.45 * s, y - 1.72 * s, 0.1), (x + 0.45 * s, y - 1.4 * s, 0.75 * s), G.lit(FIRE))
        cols.append(((x - 1.4 * s, y - 1.4 * s, -0.6), (x + 1.4 * s, y + 1.4 * s, 3.8 * s)))
    m.tube([((-7.6, -5.6, 4.9), 0.34), ((-6.9, -5.75, 5.5), 0.3), ((-5.6, -6.0, 4.9), 0.2), ((-4.2, -6.3, 3.3), 0.14)], copper, n=(7, 5, 3)[lod], smooth=lod == 0)
    # the shed over the hammers, and the ore heaps
    for x in (7.4, 12.0):
        for y in (-3.0, 2.4):
            m.box((x - 0.15, y - 0.15, -0.6), (x + 0.15, y + 0.15, 3.1), look.frame['Z'])
            cols.append(((x - 0.15, y - 0.15, 0), (x + 0.15, y + 0.15, 3.1)))
    L._hip(m, look, (9.7, -0.3), (2.5, 2.9), 3.1, 0.9, 1.5, lod, lift=0.25, horn=0.5, plate=False)
    if lod < 2:
        m.box((8.8, -1.4, 0), (9.9, -0.6, 0.75), P.timber('#5a4636')['X'])
        m.box((8.95, -1.25, 0.75), (9.75, -0.75, 1.1), P.flat(IRON, name='emberIron'))
        cols.append(((8.8, -1.4, 0), (9.9, -0.6, 1.1)))
        for x, y, s, c in ((-9.0, -2.0, 1.9, '#5b4338'), (-9.8, 1.6, 1.4, '#3d3a3c'), (10.6, 1.0, 0.9, '#2d2a2c')):
            m.lathe([(s, -0.1), (s * 0.62, s * 0.45), (0, s * 0.78)], P.flat(c, name='emberOre' + c[1:], bands=True), n=9, smooth=False, M=Matrix.Translation((x, y, 0)))
            cols.append(((x - s * 0.7, y - s * 0.7, 0), (x + s * 0.7, y + s * 0.7, s * 0.5)))
    return L._out(m, cols, 12.6)


def ash_colossus(spec, lod=0):
    """The Ash Colossus: someone of great size who sat down in the ash and has been filling up with it since. The lap is a hill
    now; one hand still lies open on the knee."""
    _, m, rnd = _begin(spec, lod)
    cols, stone, dark = [], P.flat(ASH, name='emberAsh', bands=True), P.flat('#6c6765', name='emberAshDark', bands=True)
    n = 14 if lod == 0 else 9 if lod == 1 else 6

    def lump(rings, mat=stone, at=(0, 0, 0), squash=(1, 1), turn=0.0):
        M = Matrix.Translation(at) @ kit.rot_z(turn) @ Matrix.Diagonal((squash[0], squash[1], 1, 1))
        m.lathe(rings, mat, n=n, smooth=False, M=M)
    lump([(8.6, -1.0), (8.2, 1.6), (6.9, 3.2), (5.6, 4.4), (0, 4.8)], squash=(1.15, 0.9))  # the lap, and the robe over it
    lump([(5.3, 3.6), (5.0, 6.4), (4.5, 9.4), (5.2, 12.6), (4.6, 14.2), (2.2, 15.4), (0, 15.5)], squash=(1.12, 0.72), at=(0, 1.2, 0))  # chest and shoulders
    lump([(1.5, 14.6), (1.55, 16.0), (2.3, 16.7), (2.65, 18.4), (2.45, 20.2), (1.5, 21.6), (0, 22.0)], squash=(0.92, 1.0), at=(0, 0.5, 0))  # the head
    lump([(0.9, 21.4), (1.1, 22.2), (0.8, 23.0), (0, 23.3)], at=(0, 0.9, 0))  # its topknot
    for s in (-1, 1):
        lump([(1.2, 11.4), (2.3, 12.6), (2.2, 13.8), (1.2, 14.7), (0, 14.9)], at=(s * 4.9, 1.0, 0))  # shoulders
        m.tube([((s * 5.0, 1.0, 13.4), 1.8), ((s * 6.8, 0.2, 9.8), 1.5), ((s * 6.4, -3.6, 6.2), 1.25), ((s * 5.2, -6.0, 4.9), 1.0)], stone, n=8 if lod == 0 else 5, cap_start=True, cap_end=True)  # arms down to the knees
        m.tube([((s * 2.2, 2.0, 2.6), 2.6), ((s * 6.4, -2.6, 3.0), 2.5), ((s * 6.9, -5.0, 2.4), 2.1)], stone, n=8 if lod == 0 else 5, cap_start=True, cap_end=True)  # the folded knees
        cols.append(((min(s * 4.6, s * 9.0), -7.0, -1), (max(s * 4.6, s * 9.0), 2.0, 5.4)))
        if lod < 2:
            m.box((s * 0.95 - 0.5, -2.1, 18.6), (s * 0.95 + 0.5, -1.7, 18.85), dark)  # closed eyes
            lump([(0.3, 17.4), (0.36, 18.6), (0.2, 19.4), (0, 19.5)], at=(s * 2.35, 0.7, 0), squash=(0.6, 1.2))  # ears
    if lod < 2:
        m.box((-0.3, -2.45, 17.6), (0.3, -1.7, 18.8), stone)
        m.box((-0.7, -2.1, 17.0), (0.7, -1.7, 17.15), dark)
        # the open hand, palm up, big enough to lie down in
        m.box((4.0, -8.4, 4.4), (6.6, -5.8, 5.1), stone)
        for k in range(4):
            m.strut((4.3 + 0.68 * k, -8.2, 4.8), (4.2 + 0.68 * k, -9.9, 5.3 + 0.1 * (k % 2)), 0.56, 0.5, stone)
        cols.append(((3.9, -9.8, 3.6), (6.7, -5.6, 5.1)))
        for p in (((-2.2, -2.25, 11.4), (-3.2, -1.95, 9.0), (-2.4, -2.45, 7.2)), ((2.4, -2.1, 8.6), (1.5, -2.5, 7.0))):  # cracks, still hot
            for a, b in zip(p, p[1:]):
                m.strut(a, b, 0.16, 0.2, G.lit(FIRE))
    for k in range(9):  # ash drifted against it
        a = 2 * math.pi * k / 9
        lump([(3.4, -0.4), (2.2, 0.9), (0, 1.5)], mat=dark, at=(9.2 * math.cos(a), 7.6 * math.sin(a), 0))
    cols += [((-7.6, -5.0, -1), (7.6, 6.6, 4.4)), ((-5.4, -2.2, 4.4), (5.4, 4.6, 14.8)), ((-2.4, -2.0, 14.8), (2.4, 3.0, 22.4))]
    return L._out(m, cols, 23.6)


def first_furnace(spec, lod=0):
    """The Furnace of the First Pill: a three-legged pill furnace nobody living could lift the lid of, on a round of old stone. It has
    never been let go out."""
    _, m, rnd = _begin(spec, lod)
    S, cols, n = Works(), [], 28 if lod == 0 else 14
    bronze, gilt = P.flat('#6a5a38', name='emberBronzeOld', bands=True), P.flat(GILT, name='emberGilt')
    for r, lo, hi in ((11.0, -3.0, 0.9), (8.6, 0.9, 1.8)):
        m.lathe([(r + 0.2, lo), (r, hi - 0.25), (r + 0.15, hi - 0.22), (r + 0.15, hi), (0, hi)], S.face, n=n, smooth=False)
        for k in range(4):
            c, s = math.cos(math.pi * k / 8 + math.pi / 16) * r * 0.98, math.sin(math.pi * k / 8 + math.pi / 16) * r * 0.98
            cols.append(((-c, -s, lo), (c, s, hi)))
        for k in range(4):
            c, s = math.cos(math.pi * (k + 4) / 8 + math.pi / 16), math.sin(math.pi * (k + 4) / 8 + math.pi / 16)
            cols.append(((-abs(c) * r * 0.98, -s * r * 0.98, lo), (abs(c) * r * 0.98, s * r * 0.98, hi)))
    frost._flight(m, S, cols, -10.9, 0, 0.9, 4.0)
    frost._flight(m, S, cols, -8.5, 0.9, 1.8, 3.4)
    z = 1.8
    for k in range(3):  # legs like a beast's, with claws
        a = math.radians(90 + 120 * k)
        c, s = math.cos(a), math.sin(a)
        m.tube([((4.0 * c, 4.0 * s, z + 5.4), 1.05), ((4.7 * c, 4.7 * s, z + 3.6), 0.95), ((4.2 * c, 4.2 * s, z + 1.6), 0.6), ((4.6 * c, 4.6 * s, z + 0.4), 0.85)], bronze, n=8, cap_start=True, cap_end=True, side_ref=(-s, c, 0))
        cols.append(((4.4 * c - 0.9, 4.4 * s - 0.9, z), (4.4 * c + 0.9, 4.4 * s + 0.9, z + 5)))
    m.lathe([(0, z + 3.4), (2.4, z + 3.5), (4.2, z + 4.5), (4.9, z + 6.2), (4.7, z + 7.8), (3.9, z + 8.7), (4.4, z + 9.1), (4.4, z + 9.6), (3.4, z + 9.7), (3.0, z + 10.8), (1.7, z + 11.7), (0.8, z + 12.0), (0.9, z + 12.5), (1.2, z + 13.0), (0.8, z + 13.8), (0, z + 14.1)], bronze, n=n, smooth=lod == 0)
    cols.append(((-4.2, -4.2, z + 3.4), (4.2, 4.2, z + 12)))
    if lod < 2:
        for k in range(8):  # its windows, with the fire in them
            a = 2 * math.pi * (k + 0.5) / 8
            M = kit.rot_z(math.degrees(a))
            m.box((4.6, -0.55, z + 5.6), (4.95, 0.55, z + 7.1), G.lit(FIRE), M=M)
            m.box((4.65, -0.75, z + 5.4), (5.02, -0.55, z + 7.3), gilt, M=M)
            m.box((4.65, 0.55, z + 5.4), (5.02, 0.75, z + 7.3), gilt, M=M)
        for s in (-1, 1):
            m.tube([((s * 4.2, 0, z + 9.2), 0.3), ((s * 5.6, 0, z + 9.6), 0.34), ((s * 5.9, 0, z + 11.4), 0.34), ((s * 4.9, 0, z + 12.0), 0.22)], gilt, n=7, cap_end=True)
    m.lathe([(2.4, z), (1.9, z + 1.0), (0.9, z + 2.4), (0, z + 3.3)], G.lit(GLOW), n=9, smooth=True)
    return L._out(m, cols, z + 14.2)


STOOD = 2.35  # how far from the middle of the Glass Field each of the two stood (Wonders.cs lights the fire over the same spots)


def _stood(m, s, lod):
    """Where one of the two stood, `s` -1 on the side one comes in by and 1 across from it: the glass ran up to them and froze in a
    ring, the ash under their feet never melted, and behind them lies their shadow, where they kept the fire off."""
    ash, rim = P.flat('#b7b0a2', name='emberAsh', bands=True), P.flat('#64877a', name='emberGlassRim', bands=True)
    dark = P.flat('#1f2625', name='emberGlassDeep')
    at = Matrix.Translation((0, s * STOOD, 0)) @ Matrix.Rotation(0 if s > 0 else math.pi, 4, 'Z')  # +Y is away from the other
    n = 18 if lod == 0 else 9
    run = [1 + 0.07 * math.sin(math.tau * 2 * k / n + s) + 0.05 * math.sin(math.tau * 5 * k / n + 2 * s) for k in range(n)]  # it stopped where it stopped

    def ring(rows, mat):
        v = [at @ Vector((r * run[k] * math.cos(math.tau * k / n), r * run[k] * math.sin(math.tau * k / n), z * (run[k] if z > 0.2 else 1))) for r, z in rows for k in range(n)]
        m.add(v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(rows) - 1) for k in range(n)], mat, smooth=False, hint=(0, 0, 1))
        return v[-n:]
    inner = ring([(1.06, 0.1), (0.95, 0.2), (0.85, 0.235), (0.77, 0.185)], rim)
    m.add(inner, [tuple(range(n))], dark, smooth=False, hint=(0, 0, 1))

    def flat(pts, z, mat):
        v = [at @ Vector((x, y, z)) for x, y in pts]
        m.add(v, [tuple(range(len(v)))], mat, smooth=False, hint=(0, 0, 1))
    for x, y, a in ((-0.2, 0.12, 0.28), (0.2, -0.14, -0.12)) if lod < 2 else ():  # one foot back, one towards the other
        for part in ([(-0.045, 0.21), (0.03, 0.22), (0.075, 0.14), (0.075, 0.05), (0.05, -0.035), (-0.035, -0.045), (-0.068, 0.05), (-0.07, 0.14)], [(-0.045, -0.09), (0.045, -0.085), (0.058, -0.17), (0.02, -0.235), (-0.03, -0.23), (-0.058, -0.16)]):  # the ball of the foot, and the heel
            flat([(x + 1.15 * (p * math.cos(a) - q * math.sin(a)), y + 1.15 * (p * math.sin(a) + q * math.cos(a))) for p, q in part], 0.2, ash)
    # the shadow, clear of the ring: legs, coat, sleeves held out, a head
    for q in (-1, 1):
        flat([(q * 0.1, 1.0), (q * 0.3, 1.0), (q * 0.27, 1.5), (q * 0.04, 1.5)], 0.206, ash)
        flat([(q * 0.2, 1.8), (q * 0.24, 1.95), (q * 0.55, 2.06), (q * 0.82, 2.02), (q * 0.86, 1.86), (q * 0.6, 1.9)], 0.206, ash)
    flat([(-0.42, 1.38), (0.36, 1.33), (0.22, 1.66), (0.27, 1.96), (0.1, 2.0), (-0.1, 2.0), (-0.27, 1.96), (-0.22, 1.66)], 0.207, ash)
    flat([(0.125 * math.cos(math.tau * k / 8), 2.12 + 0.125 * math.sin(math.tau * k / 8)) for k in range(8)], 0.208, ash)


def glass_crater(spec, lod=0):
    """The Glass Crater: where something fell hot enough to turn the ash to glass. Blades of it lean out from the middle all the way
    round, green and black, and a drop of fire is still in the bottom."""
    _, m, rnd = _begin(spec, lod)
    cols, r, count = [], spec['r'], spec['count']
    glass, pale = P.flat(GLASS, name='emberGlass', bands=True), P.flat('#6f8f80', name='emberGlassPale', bands=True)
    for ring, (far, tall, many) in enumerate(((1.0, 1.0, count), (0.72, 0.62, count * 2 // 3))):
        for k in range(many):
            a = 2 * math.pi * (k + 0.5 * ring) / many + rnd.uniform(-0.07, 0.07)
            if abs(math.atan2(math.sin(a + math.pi / 2), math.cos(a + math.pi / 2))) < (0.2 if ring == 0 else 0.3):  # the way in
                continue
            h, w, d = spec['tall'] * tall * rnd.uniform(0.5, 1.1), r * rnd.uniform(0.1, 0.17), r * far * rnd.uniform(0.93, 1.06)
            lean = rnd.uniform(0.25, 0.5)
            c, s = math.cos(a), math.sin(a)
            _needle(m, rnd, (d * c, d * s, 0), h, w, lod, mat=glass if k % 3 else pale, lean=(lean * c, lean * s))
            cols.append(((d * c - w * 0.4, d * s - w * 0.4, -1), (d * c + w * 0.4 + max(0, lean * c * h * 0.5), d * s + w * 0.4 + max(0, lean * s * h * 0.5), h * 0.55)))
    n = 20 if lod == 0 else 12
    m.lathe([(r * 0.56, 0.02), (r * 0.5, 0.2), (r * 0.3, 0.14), (r * 0.16, 0.05), (0, 0.05)], glass, n=n, smooth=False)
    if spec.get('fire'):
        m.lathe([(r * 0.17, 0.09), (0, 0.12)], G.lit(FIRE), n=n, smooth=False)
        if lod < 2:
            for k in range(9):
                a = 0.7 * k + 0.3
                m.strut((r * 0.17 * math.cos(a), r * 0.17 * math.sin(a), 0.12), (r * 0.45 * math.cos(a + 0.2), r * 0.45 * math.sin(a + 0.2), 0.2), 0.16, 0.06, G.lit(FIRE))
    if not spec.get('marks'):
        return L._out(m, cols, spec['tall'] * 1.1)
    for side in (-1, 1):
        _stood(m, side, lod)
    made = L._out(m, cols, spec['tall'] * 1.1)
    if lod == 0:  # the glass is stood on
        rows = [(r * 0.58, -0.1), (r * 0.5, 0.2), (r * 0.3, 0.15)]
        v = [(q * math.cos(math.tau * i / n), q * math.sin(math.tau * i / n), z) for q, z in rows for i in range(n)]
        made[1]['mesh'] = (v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [tuple(range(2 * n, 3 * n))])
    return made


def widow_crater(spec, lod=0):
    """The Cinder Widow's: needles leaning together over a hole in the ground with light in it, and lines of drawn slag from one to
    the next, thin as thread and stronger than chain. Things are hung in them."""
    _, m, rnd = _begin(spec, lod)
    cols, heads, count, r = [], [], 11, 9.5
    thread = P.flat('#c9b9b0', name='emberThread')
    for k in range(count):
        a = 2 * math.pi * k / count - math.pi / 2 + math.pi / count
        h, w, c, s = rnd.uniform(7.5, 13.5), rnd.uniform(2.2, 3.4), math.cos(a), math.sin(a)
        _needle(m, rnd, (r * c, r * s, 0), h, w, lod, lean=(-0.3 * c, -0.3 * s))
        heads.append(Vector((r * c - 0.3 * c * h * 0.8, r * s - 0.3 * s * h * 0.8, h * 0.8)))
        cols.append(((r * c - w * 0.4, r * s - w * 0.4, -1), (r * c + w * 0.4, r * s + w * 0.4, h * 0.6)))
    if lod < 2:
        for ring, t in enumerate((1.0, 0.62, 0.34)):  # the web between them
            mid = Vector((0, 0, 6.4))
            spots = [mid.lerp(h, t) for h in heads]
            for p, q in zip(spots, spots[1:] + spots[:1]):
                m.strut(tuple(p), tuple(q), 0.06, 0.06, thread)
        for h in heads:
            m.strut(tuple(h), (0, 0, 6.4), 0.07, 0.07, thread)
        for k in (1, 4, 6, 9):  # what she has put by
            p = Vector((0, 0, 6.4)).lerp(heads[k], 0.62)
            m.strut(tuple(p), (p.x, p.y, p.z - 1.2), 0.05, 0.05, thread)
            m.lathe([(0, -2.9), (0.42, -2.5), (0.5, -1.8), (0.2, -1.15), (0, -1.1)], P.flat('#a3968c', name='emberWrapped', bands=True), n=8, smooth=True, M=Matrix.Translation(tuple(p)))
    m.lathe([(4.2, 0.25), (3.2, 0.3), (2.6, -1.4), (0, -1.6)], _black(), n=14 if lod == 0 else 8, smooth=False, hint=(0, 0, 1))
    m.lathe([(2.7, -0.7), (0, -0.7)], G.lit(FIRE), n=14 if lod == 0 else 8, smooth=False, hint=(0, 0, 1))
    return L._out(m, cols, 13.6)


def vent_cone(spec, lod=0):
    """A vent: a small cone of crust with fire down its throat and yellow salts round its lip."""
    _, m, rnd = _begin(spec, lod)
    cols, n = [], 11 if lod == 0 else 7
    s = spec.get('size', 1.0)
    odd = [rnd.uniform(0.85, 1.18) for _ in range(n)]
    rings = [[(r * s * odd[i] * math.cos(2 * math.pi * i / n), r * s * odd[i] * math.sin(2 * math.pi * i / n), z * s * (odd[i] if z > 1 else 1)) for i in range(n)] for r, z in ((3.4, -0.6), (2.3, 0.9), (1.35, 2.5), (1.15, 2.9), (0.8, 2.6))]
    v = [p for ring in rings for p in ring]
    for j, mat in enumerate((P.flat(BASALT, name='emberBasalt', bands=True), P.flat('#5a4a42', name='emberCrust', bands=True), P.flat('#c2a53f', name='emberSalt', bands=True), G.lit(FIRE))):
        m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)], mat, smooth=False, hint=(lambda c: Vector((c.x, c.y, 1.0))) if j < 3 else (lambda c: Vector((-c.x, -c.y, 1.0))))
    m.add(rings[4], [tuple(range(n))], G.lit(GLOW), smooth=False, hint=(0, 0, 1))
    cols.append(((-1.9 * s, -1.9 * s, -0.6), (1.9 * s, 1.9 * s, 2.2 * s)))
    return L._out(m, cols, 3.2 * s)


BUILDINGS = [
    ('furnacePalace', 46.0, 44.0, {'land': 'furnacePalace'}),
    ('cinderGate', 18.0, 7.0, {'land': 'cinderGate'}),
    ('smelter', 24.0, 16.0, {'land': 'smelter'}),
    ('needlesA', 20.0, 20.0, {'land': 'needles', 'tall': 30.0, 'wide': 18.0, 'count': 17, 'fire': True}),
    ('needlesB', 14.0, 14.0, {'land': 'needles', 'tall': 19.0, 'wide': 12.0, 'count': 11}),
    ('needlesC', 7.0, 7.0, {'land': 'needles', 'tall': 9.0, 'wide': 6.0, 'count': 7}),
    ('ashColossus', 24.0, 20.0, {'land': 'ashColossus'}),
    ('firstFurnace', 24.0, 27.0, {'land': 'firstFurnace'}),
    ('glassCrater', 46.0, 46.0, {'land': 'glassCrater', 'r': 17.0, 'tall': 12.0, 'count': 24, 'fire': True}),
    ('glassField', 24.0, 24.0, {'land': 'glassCrater', 'r': 9.0, 'tall': 4.6, 'count': 18, 'marks': True}),
    ('widowCrater', 25.0, 25.0, {'land': 'widowCrater'}),
    ('ventCone', 7.5, 7.5, {'land': 'ventCone'}),
    ('ventConeSmall', 4.5, 4.5, {'land': 'ventCone', 'size': 0.55}),
]
L.RECIPES.update({'furnacePalace': furnace_palace, 'cinderGate': cinder_gate, 'smelter': smelter, 'needles': black_needles, 'ashColossus': ash_colossus,
                  'firstFurnace': first_furnace, 'glassCrater': glass_crater, 'widowCrater': widow_crater, 'ventCone': vent_cone})
