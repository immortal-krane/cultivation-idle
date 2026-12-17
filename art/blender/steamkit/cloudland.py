"""Cloudpiercer Peaks' own: gold-roofed gates and pagodas for the Long Stair and the pillars it is bridged to, the stele the
stair begins at, the stone the lightning struck from below, the well that looks into the sky, and the landing the
Stair-Breaker sits on. Unity puts them out by the region's plan (Regions/cloudpiercer.json).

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
import frost
import memorial
from soul import _ring, _ring_at


def _solid(cols, x, y, r, z0, z1):
    cols.append(((x - r, y - r, z0), (x + r, y + r, z1)))


def peak_pagoda(spec, lod=0):
    """A slender pagoda of five gold roofs, as they stand on the pillars above the cloud."""
    look, m, _ = frost._begin(spec, lod)
    S, cols, z = L.Stones(True), [], 0.9
    sect._round(m, 5.4, -3.0, z, S.face, lod, S.dressed)
    cols += sect._round_cols(5.4, -3.0, z)
    frost._flight(m, S, cols, -5.3, 0, z, 2.6)
    half, end = 2.7, z
    for k in range(5):
        tall = 2.9 if k == 0 else 1.9
        P.shell(m, -half, half, -half, half, end, end + tall, look.wall, look.frame, post=0.13, round_posts=False, beam=0.2, posts_x=[0], posts_y=[0], sill=lod == 0)
        if lod < 2:
            for face in (0, 90, 180, 270):
                M = kit.rot_z(face)
                for x in (-half * 0.5, half * 0.5):
                    P.panel(m, look.window, tuple(M @ Vector((x, -half - 0.02, end + tall * 0.52))), half * 0.72, tall * 0.55, face=face)
        cols.append(((-half, -half, end), (half, half, end + tall)))
        last = k == 4
        nxt = half - 0.32
        end = L._hip(m, look, (0, 0), (half, half), end + tall, 1.15, 2.2 if last else 0.85, lod, top=None if last else (nxt + 0.1, nxt + 0.1), lift=0.5, horn=0.8, ball=False)
        half = nxt
    gilt, n = G.dot('#d0a03a'), 10 if lod == 0 else 6
    m.lathe([(0.34, 0), (0.12, 0.35), (0.3, 0.6), (0.1, 0.9), (0.24, 1.15), (0.08, 1.4), (0.18, 1.6), (0.04, 1.85), (0, 2.9)], gilt, n=n, smooth=lod == 0, M=Matrix.Translation((0, 0, end - 0.3)))
    if lod == 0:
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.lantern(m, (sx * 3.5, sy * 3.5, z + 2.35), r=0.22, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 2.6)


def stair_stele(spec, lod=0):
    """The Foot of the Long Stair: a stele on a stone tortoise under a small gold roof, and the hollow the pilgrims' knees
    have worn in the step before it."""
    look, m, rnd = frost._begin(spec, lod)
    S, cols, stone, dark = L.Stones(), [], P.flat('#a9a699', name='stairStone', bands=True), G.dot('#3c3a36')
    for h, d, z in ((3.6, 3.2, 0.3), (3.0, 2.6, 0.62)):
        m.box((-h, -d, -1.6 if z < 0.4 else 0.2), (h, d, z), S.dressed, skip=('bottom',))
        cols.append(((-h, -d, -1.6), (h, d, z)))
    if lod < 2:
        for x in (-0.45, 0.45):
            _ring_at(m, (x, -2.2, 0.632), 0.3, dark, n=10)
    n, T = 16 if lod == 0 else 9, Matrix.Translation((0, 0.35, 0.62)) @ Matrix.Diagonal((1.0, 1.35, 1, 1))
    m.lathe([(1.35, 0.25), (1.45, 0.5), (1.15, 0.95), (0.6, 1.2), (0, 1.25)], stone, n=n, smooth=True, M=T)
    m.lathe([(0, -0.35), (0.3, -0.1), (0.34, 0.2), (0.2, 0.5), (0, 0.6)], stone, n=8, smooth=True, M=Matrix.Translation((0, -1.65, 1.35)))
    m.tube([((0, -1.3, 1.1), 0.3), ((0, -1.6, 1.35), 0.24)], stone, n=7)
    for sx in (-1, 1):
        for y in (-0.75, 1.45):
            m.box((sx * 1.15 - 0.3, y - 0.3, 0.6), (sx * 1.15 + 0.3, y + 0.3, 1.0), stone)
    m.box((-0.95, 0.1, 1.7), (0.95, 0.6, 5.4), stone)
    m.lathe([(1.15, 0), (0.95, 0.5), (0.35, 0.85), (0, 0.9)], stone, n=8, smooth=False, M=Matrix.Translation((0, 0.35, 5.4)) @ Matrix.Diagonal((1, 0.34, 1, 1)))
    cols.append(((-1.5, -1.9, 0.6), (1.5, 2.2, 2.0)))
    cols.append(((-0.95, 0.1, 1.7), (0.95, 0.6, 6.2)))
    if lod < 2:
        for k in range(4):  # the climb itself, cut as a line of steps going up the face
            x0 = -0.62 + 0.31 * k
            m.box((x0, 0.06, 2.1 + 0.75 * k), (x0 + 0.31, 0.11, 2.2 + 0.75 * k), dark)
            m.box((x0 + 0.26, 0.06, 2.1 + 0.75 * k), (x0 + 0.31, 0.11, 2.95 + 0.75 * k), dark)
        L._censer(m, (0, -2.7, 0.3), 0.55)
        cols.append(((-0.5, -3.1, 0.3), (0.5, -2.3, 1.2)))
    for x in (-2.4, 2.4):
        for y in (-1.6, 2.0):
            m.box((x - 0.13, y - 0.13, 0.6), (x + 0.13, y + 0.13, 6.6), look.frame['Z'], skip=('bottom',))
            _solid(cols, x, y, 0.14, 0.6, 6.6)
    for y in (-1.6, 2.0):
        m.box((-2.7, y - 0.12, 6.3), (2.7, y + 0.12, 6.6), look.frame['X'])
    end = L._hip(m, look, (0, 0.2), (2.4, 1.8), 6.6, 1.0, 1.5, lod, lift=0.45, horn=0.9)
    return L._out(m, cols, end + 0.6)


def upstruck_stone(spec, lod=0):
    """A boulder as high as a house, burst open from below: the lightning here went up. Its halves lean apart, glass runs
    down their inner sides, and what it threw up still stands round it, point first."""
    _, m, rnd = frost._begin(spec, lod)
    cols, rock, glass, vein = [], C._rockmat(), P.flat('#3f4f6e', name='strikeGlass', bands=True), P.flat('#ffe27a', name='strikeVein')
    n, rows = 9 if lod < 2 else 6, 6 if lod == 0 else 4
    for s in (-1, 1):
        rings = []
        odd = [rnd.uniform(0.86, 1.14) for _ in range(n + 1)]
        for j in range(rows + 1):
            t = j / rows
            r = 2.5 * math.sin(math.pi * (0.28 + 0.62 * t)) ** 0.8
            gap = 0.35 + 2.1 * t ** 1.4
            z = -0.8 + 7.4 * t + (0.5 if s > 0 else 0) * t
            rings.append([(s * (gap + r * odd[i] * math.sin(math.pi * i / n)), -r * 1.25 * odd[i] * math.cos(math.pi * i / n), z + 0.35 * math.sin(i * 2.3 + j)) for i in range(n + 1)])
        v = [p for ring in rings for p in ring]
        out, inner, w = [], [], n + 1
        for j in range(rows):
            out += [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for i in range(n)]
            inner.append((j * w, j * w + n, (j + 1) * w + n, (j + 1) * w))
        out.append(tuple(rows * w + i for i in range(w)))
        mid = Vector((s * 2.0, 0, 2.5))
        m.add(v, out, rock, smooth=False, hint=lambda c, o=mid: c - o)
        m.add(v, inner, glass, smooth=False, hint=(-s, 0, 0.3))
        if lod < 2:
            for y0 in (-0.9, 0.2, 1.1):
                for j in range(rows):
                    a, b = rings[j], rings[j + 1]
                    xa, xb = (a[0][0] + a[-1][0]) / 2 - s * 0.03, (b[0][0] + b[-1][0]) / 2 - s * 0.03
                    m.strut((xa, y0 + 0.22 * math.sin(j * 2 + y0), a[0][2]), (xb, y0 + 0.22 * math.sin(j * 2 + 2 + y0), b[0][2]), 0.06, 0.06, vein)
        cols += [((min(s * 0.5, s * 3.4), -2.6, -0.5), (max(s * 0.5, s * 3.4), 2.6, 4.2)), ((min(s * 2, s * 5), -2.0, 3.0), (max(s * 2, s * 5), 2.0, 6.4))]
    _ring_at(m, (0, 0, 0.04), 1.0, G.dot('#1d1a1c'), n=12)
    for k in range(11 if lod < 2 else 5):
        a = 2 * math.pi * k / 11 + rnd.uniform(-0.2, 0.2)
        r, h, w = rnd.uniform(4.6, 6.2), rnd.uniform(0.9, 2.2), rnd.uniform(0.35, 0.7)
        if abs(math.cos(a)) < 0.35 and math.sin(a) < 0:
            continue  # the way in
        frost._shard(m, rnd, (r * math.cos(a), r * math.sin(a), 0), h, w, rock, lean=(0.28 * math.cos(a), 0.28 * math.sin(a)), n=5)
        if h > 1.2:
            _solid(cols, r * math.cos(a), r * math.sin(a), w * 0.5, 0, h)
    return L._out(m, cols, 7.2)


def sky_well(spec, lod=0):
    """The Well Into the Sky: a ring of white stone on the edge of nothing, and in it, not water, but a noon sky with its
    clouds, however late it is."""
    _, m, rnd = frost._begin(spec, lod)
    S, cols = L.Stones(True), []
    sect._round(m, 4.4, -2.0, 0.3, S.face, lod, S.dressed)
    cols += sect._round_cols(4.4, -2.0, 0.3)
    n = 24 if lod == 0 else 12
    m.lathe([(2.1, 0.3), (2.2, 0.95), (2.05, 1.12), (1.65, 1.12), (1.6, 0.9), (1.6, 0.3)], S.dressed, n=n, smooth=False)
    for k in range(8):
        a = math.pi * (k + 0.5) / 4
        _solid(cols, 1.85 * math.cos(a), 1.85 * math.sin(a), 0.55, 0.3, 1.12)
    cols.append(((-1.6, -1.6, 0.3), (1.6, 1.6, 0.9)))
    sky, white = kit.painted('skyWell', '#58b4ee', scale=1.4, depth=0.05, rough=0.2), P.flat('#f4f8ff', name='skyWellCloud')
    m.add([(1.6 * math.cos(2 * math.pi * k / n), 1.6 * math.sin(2 * math.pi * k / n), 0.92) for k in range(n)], [tuple(range(n))], sky, smooth=False, hint=(0, 0, 1))
    if lod < 2:
        for x, y, s in ((-0.5, 0.35, 0.42), (-0.1, 0.5, 0.34), (0.3, 0.38, 0.28), (0.6, -0.55, 0.32), (0.25, -0.62, 0.26), (-0.75, -0.6, 0.2)):
            m.lathe([(s, 0.0), (s * 0.8, 0.012), (0, 0.016)], white, n=10, smooth=False, M=Matrix.Translation((x, y, 0.925)) @ Matrix.Diagonal((1.4, 0.7, 1, 1)))
        _ring(m, 3.2, 0.12, 0.312, G.dot('#d0a03a'), lod)
        for k in range(8):
            a = math.pi * k / 4 + math.pi / 8
            x, y = 3.9 * math.cos(a), 3.9 * math.sin(a)
            h = 1.1 if k % 2 else 1.7
            m.lathe([(0.24, 0), (0.2, h * 0.7), (0.28, h * 0.8), (0, h)], S.dressed, n=6, smooth=False, M=Matrix.Translation((x, y, 0.3)))
            _solid(cols, x, y, 0.22, 0.3, 0.3 + h)
    return L._out(m, cols, 2.2)


def broken_landing(spec, lod=0):
    """The last landing below the summit, where the Stair-Breaker waits: the paving stove in, two of its four pillars thrown
    down, and the marks of one very large fist."""
    _, m, rnd = frost._begin(spec, lod)
    S, cols, red, dark = L.Stones(), [], G.dot('#7a3028'), G.dot('#2e2b29')
    for i in range(-3, 4):
        for j in range(-3, 4):
            d = math.hypot(i + 0.4, j - 0.3)
            drop, tip = (0.0, 0.0) if d > 2.3 else (0.34 * (2.3 - d) / 2.3 + 0.08, 0.3 * (2.3 - d) / 2.3)
            T = Matrix.Translation((i * 1.5, j * 1.5, 0.12 - drop)) @ kit.rot_z(rnd.uniform(-3, 3) if drop else 0) @ Matrix.Rotation(tip * rnd.uniform(-1, 1), 4, 'X') @ Matrix.Rotation(tip * rnd.uniform(-1, 1), 4, 'Y')
            m.box((-0.72, -0.72, -0.5), (0.72, 0.72, 0.1), S.dressed, M=T, skip=('bottom',))
    cols.append(((-5.3, -5.3, -0.6), (5.3, 5.3, 0.1)))
    for x, y, h in ((-4.4, 4.2, 5.2), (4.4, 4.2, 3.1), (4.4, -4.2, 1.1), (-4.4, -4.2, 0.8)):
        m.box((x - 0.55, y - 0.55, 0.1), (x + 0.55, y + 0.55, 0.6), S.dressed, skip=('bottom',))
        m.lathe([(0.42, 0.5), (0.4, h), (0.2, h + 0.25), (0, h + 0.05)], red, n=9 if lod == 0 else 6, smooth=False, M=Matrix.Translation((x, y, 0)))
        _solid(cols, x, y, 0.5, 0, h)
    for a, b in (((3.3, -3.0, 0.5), (-0.6, -4.6, 0.45)), ((-3.6, -2.6, 0.5), (-4.7, 1.4, 0.45))):
        d = Vector(b) - Vector(a)
        m.lathe([(0, 0), (0.4, 0), (0.4, d.length), (0, d.length)], red, n=8, smooth=False, M=Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        cols.append(((min(a[0], b[0]) - 0.3, min(a[1], b[1]) - 0.3, 0), (max(a[0], b[0]) + 0.3, max(a[1], b[1]) + 0.3, 0.9)))
    if lod < 2:
        for k in range(4):  # knuckles
            m.lathe([(0.34, 0), (0.2, 0.02), (0, 0.025)], dark, n=9, smooth=False, M=Matrix.Translation((-1.1 + 0.62 * k, 0.5 + 0.1 * (k % 2), -0.05)))
        for k in range(16):
            a, r = rnd.uniform(0, 6.28), rnd.uniform(2.0, 5.0)
            s = rnd.uniform(0.15, 0.42)
            C._rock(m, rnd, (r * math.cos(a), r * math.sin(a), 0.05), (s, s * 0.8, s * 0.7), C._rockmat())
        for k in range(7):  # cracks running out of the blow
            a, r, p = 2 * math.pi * k / 7, 1.8, None
            for j in range(4):
                q = (r * math.cos(a), r * math.sin(a), 0.235)
                if p:
                    m.strut(p, q, 0.06, 0.02, dark)
                p, r, a = q, r + rnd.uniform(0.6, 0.9), a + rnd.uniform(-0.25, 0.25)
    return L._out(m, cols, 5.4)


def cliff_hermitage(spec, lod=0):
    """A hermit's hut on timber legs, half of it over the drop: a bed, a lamp, and a rail to lean on while the cloud goes by."""
    look, m, rnd = frost._begin(spec, lod)
    cols, z, wood = [], 1.0, look.wood
    for x in (-3.2, 0, 3.2):
        for y in (-4.2, -1.0, 2.4):
            m.strut((x, y, z), (x * 0.82, y * 0.7 + 0.9, -5.0 if y > 0 else -1.2), 0.24, 0.24, look.frame['Z'])
    m.box((-3.7, -4.6, z - 0.22), (3.7, 2.9, z), wood['X'])
    cols.append(((-3.7, -4.6, z - 0.3), (3.7, 2.9, z)))
    frost._flight(m, L.Stones(), cols, -4.6, 0, z, 1.8)
    P.shell(m, -2.6, 2.6, -1.9, 2.1, z, z + 2.6, look.wall, look.frame, post=0.14, round_posts=False, beam=0.2, posts_x=[0], posts_y=[0], sill=lod == 0)
    cols.append(((-2.6, -1.9, z), (2.6, 2.1, z + 2.6)))
    if lod < 2:
        P.panel(m, look.window, (-1.4, -1.93, z + 1.4), 1.5, 1.2, face=0)
        m.box((0.55, -1.96, z), (1.75, -1.9, z + 2.1), wood['Z'])
        for x0, y0, x1, y1 in ((-3.6, -4.5, -1.1, -4.5), (1.1, -4.5, 3.6, -4.5), (-3.6, -4.5, -3.6, 2.8), (3.6, -4.5, 3.6, 2.8)):
            m.strut((x0, y0, z + 0.95), (x1, y1, z + 0.95), 0.08, 0.08, look.frame['X'])
            for k in range(5):
                t = k / 4
                x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                m.box((x - 0.05, y - 0.05, z), (x + 0.05, y + 0.05, z + 0.95), look.frame['Z'])
            cols.append(((min(x0, x1) - 0.06, min(y0, y1) - 0.06, z), (max(x0, x1) + 0.06, max(y0, y1) + 0.06, z + 1.0)))
        P.lantern(m, (-2.9, -2.4, z + 2.1), r=0.22, paper=kits.LANTERN_CREAM)
    end = L._hip(m, look, (0, 0.1), (2.8, 2.2), z + 2.6, 1.2, 1.6, lod, lift=0.45, horn=0.8)
    return L._out(m, cols, end + 0.5)


def cloud_gate(spec, lod=0):
    """The memorial gate over the Long Stair's road: red posts, beams painted blue and gold, gold roofs. A road of six metres goes
    through; without its wings it stands across a stair."""
    look, m, _ = frost._begin(spec, lod)
    cols, wings = [], spec.get('wings', True)
    end = memorial.paifang(m, look, cols, 3.8, 7.0, lod, side=6.2 if wings else None, low=5.2, lamps=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 0.6)


GOLD = {'tile': sect.GOLD, 'ice': False}
BUILDINGS = [
    ('peakPagoda', 11.0, 13.0, {'land': 'peakPagoda', **GOLD}),
    ('cloudGate', 15.0, 3.0, {'land': 'cloudGate', **GOLD}),
    ('stairGate', 10.0, 3.0, {'land': 'cloudGate', 'wings': False, **GOLD}),
    ('cloudPavilion', 11.0, 13.0, {'land': 'icePavilion', **GOLD}),
    ('stairStele', 7.0, 7.0, {'land': 'stairStele', **GOLD}),
    ('upstruckStone', 13.0, 13.0, {'land': 'upstruckStone'}),
    ('skyWell', 9.0, 9.0, {'land': 'skyWell'}),
    ('brokenLanding', 11.0, 11.0, {'land': 'brokenLanding'}),
    ('cliffHermitage', 8.0, 10.0, {'land': 'cliffHermitage'}),
]
L.RECIPES.update({'peakPagoda': peak_pagoda, 'stairStele': stair_stele, 'upstruckStone': upstruck_stone, 'skyWell': sky_well, 'brokenLanding': broken_landing, 'cliffHermitage': cliff_hermitage, 'cloudGate': cloud_gate})
