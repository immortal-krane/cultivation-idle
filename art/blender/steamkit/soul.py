"""The Valley of Wailing Souls' own: stones older than the valley's name, and what later hands put up among its needles.
The Circle That Faces Inward, the pool with no reflection, the Weeping Stele, the Stone of the Last Word, the ruined
yamen, the hall of empty armour, the gate of three roofs that stands over its roads, and the small pavilions beside them.
Unity puts them out by the region's plan (Regions/soulValley.json).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import sect
import country as C
import gathering as G

SLATE, DARK, PALE = '#5f5a6b', '#413c4c', '#8b8596'  # the valley's stone: on a face, in a crack, where feet have worn it
GLOW, STAIN, MOSS = '#a884e0', '#2d2838', '#5c6a58'
OLD = '#584a40'  # timber nobody has oiled for a hundred years


def _begin(spec, lod):
    look = C._look(1)
    look.tile = P.TILE
    return look, kit.Model(L._name(spec, lod)), random.Random(spec['seed'])


def _face():
    return P.flat(SLATE, name='soulStone', bands=True)


def _worn():
    return P.flat(PALE, name='soulWorn', bands=True)


def _standing(m, rnd, at, tall, wide, mat, lod, lean=(0.0, 0.0), yaw=0.0, thick=0.55):
    """A stone set on end: five-sided, narrowing, its top broken off aslant."""
    n, rows = 7 if lod == 0 else 5, 5 if lod == 0 else 2
    M = Matrix.Translation(at) @ kit.rot_z(yaw)
    v, faces = [], []
    odd = [rnd.uniform(0.84, 1.14) for _ in range(n)]
    for j in range(rows + 1):
        t = j / rows
        s = (1 - 0.5 * t ** 1.5) * (1 + (rnd.uniform(-0.05, 0.05) if 0 < j < rows else 0))
        for i in range(n):
            a = 2 * math.pi * i / n
            x, y = math.cos(a) * wide / 2 * s * odd[i], math.sin(a) * wide / 2 * thick * s * odd[i]
            z = tall * t if j < rows else tall * (0.93 + 0.11 * math.cos(a + 0.6))
            v.append((x + lean[0] * z, y + lean[1] * z, z - (0.8 if j == 0 else 0)))
    for j in range(rows):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    faces.append(tuple(rows * n + i for i in range(n)))
    turn, back = M.to_3x3(), M.inverted()

    def out(c):  # away from the stone's own line, which leans: measured from upright, the upper faces of a leaning stone turned inside out
        q = back @ c
        return turn @ Vector((q.x - lean[0] * q.z, q.y - lean[1] * q.z, 0.2 if q.z > tall * 0.9 else 0))

    m.add(v, faces, mat, smooth=False, M=M, hint=out)


def _ring(m, r, w, z, mat, lod, sweep=(0.0, 1.0), n=48):
    """A flat band let into a floor: part of a circle."""
    n = n if lod == 0 else n // 2
    v, f = [], []
    for k in range(n + 1):
        a = 2 * math.pi * (sweep[0] + (sweep[1] - sweep[0]) * k / n)
        for q in (r - w / 2, r + w / 2):
            v.append((q * math.cos(a), q * math.sin(a), z))
        if k:
            f.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
    m.add(v, f, mat, smooth=False, hint=(0, 0, 1))


def _steps(m, cols, r, n, z, width, mat, face):
    """Steps up to a round floor of radius r and height z, on the side `face` degrees round from the front."""
    for k in range(n):
        h = z - z / n * k - 0.01
        lo, hi = (-width / 2, -r - 0.42 * (k + 1), -0.8), (width / 2, -r + 0.9, h)
        M = kit.rot_z(face)
        m.box(lo, hi, mat, skip=('bottom',), M=M)
        c = [M @ Vector(p) for p in (lo, hi)]
        cols.append((tuple(min(a, b) for a, b in zip(*c)), tuple(max(a, b) for a, b in zip(*c))))


# -- the old stones -------------------------------------------------------------------------------------------

def inward_circle(spec, lod=0):
    """Twelve stones on a round floor, every one of them leaning toward the middle, where there is nothing. A spiral of pale
    stone goes round between them and never closes. The place where a thirteenth would stand is left open."""
    _, m, rnd = _begin(spec, lod)
    face, worn, dark = _face(), _worn(), G.dot(DARK)
    r1, r2, cols = 15.2, 12.6, []
    sect._round(m, r1, -2.5, 0.55, face, lod, worn)
    sect._round(m, r2, 0.5, 1.0, worn, lod, face)
    cols += sect._round_cols(r1, -2.5, 0.55) + sect._round_cols(r2, 0.5, 1.0)
    for face_to in (0, 90, 180, 270):
        _steps(m, cols, r1, 3, 0.55, 3.4, worn, face_to)
        _steps(m, cols, r2, 2, 1.0, 3.0, worn, face_to)
    n = 13
    for k in range(n):
        if k == 9:  # the thirteenth: a socket in the floor
            a = 2 * math.pi * (k + 0.5) / n - math.pi / 2
            _ring_at(m, (9.6 * math.cos(a), 9.6 * math.sin(a), 1.012), 0.85, dark)
            continue
        a = 2 * math.pi * (k + 0.5) / n - math.pi / 2
        x, y, tall = 9.6 * math.cos(a), 9.6 * math.sin(a), rnd.uniform(4.6, 6.4)
        lean = 0.13 + rnd.uniform(-0.03, 0.05)
        _standing(m, rnd, (x, y, 1.0), tall, rnd.uniform(1.7, 2.3), face, lod, lean=(0, lean), yaw=math.degrees(a) + 90, thick=0.5)
        cols.append(((x - 0.75, y - 0.75, 1.0), (x + 0.75, y + 0.75, 1.0 + tall)))
    if lod < 2:
        glow = P.flat(GLOW, name='soulGlow')
        for k in range(60 if lod == 0 else 24):  # the spiral, in short lengths
            t = k / (60 if lod == 0 else 24)
            dt = 1 / (60 if lod == 0 else 24)
            a0, a1 = (2 * math.pi * 2.4 * q for q in (t, t + dt * 0.86))
            q0, q1 = 1.2 + 6.2 * t, 1.2 + 6.2 * (t + dt * 0.86)
            w = 0.07
            v = [((q0 + s * w) * math.cos(a0), (q0 + s * w) * math.sin(a0), 1.014) for s in (-1, 1)] + [((q1 + s * w) * math.cos(a1), (q1 + s * w) * math.sin(a1), 1.014) for s in (1, -1)]
            m.add(v, [(0, 1, 2, 3)], glow, smooth=False, hint=(0, 0, 1))
        _ring(m, 12.0, 0.14, 1.012, face, lod)
        _ring(m, 7.7, 0.1, 1.012, face, lod)
    if lod == 0:
        for k in range(16):  # what the needles drop, along the kerb
            a = rnd.uniform(0, 2 * math.pi)
            C._rock(m, rnd, (13.9 * math.cos(a), 13.9 * math.sin(a), 0.6), (rnd.uniform(0.12, 0.34), rnd.uniform(0.12, 0.3), rnd.uniform(0.08, 0.2)), dark)
    return L._out(m, cols, 8.0)


def _ring_at(m, at, r, mat, n=10):
    m.lathe([(r, 0), (0, 0)], mat, n=n, smooth=False, hint=(0, 0, 1), M=Matrix.Translation(at))


def still_pool(spec, lod=0):
    """A round basin cut in one piece of rock, full to the lip. The water is black and shows nothing, not the sky either.
    Four low stones to sit on, and a lantern nobody can keep alight."""
    _, m, rnd = _begin(spec, lod)
    face, worn, cols = _face(), _worn(), []
    r, n = 4.6, 28 if lod == 0 else 14
    sect._round(m, 7.2, -1.8, 0.22, worn, lod, face)
    cols += sect._round_cols(7.2, -1.8, 0.22)
    m.lathe([(r + 0.75, 0.2), (r + 0.62, 0.72), (r + 0.1, 0.8), (r, 0.7), (r - 0.15, 0.2)], face, n=n, smooth=False,
            hint=lambda c: Vector((c.x, c.y, 0)).normalized() * (1 if math.hypot(c.x, c.y) > r + 0.4 else -1) + Vector((0, 0, 1.2 if c.z > 0.6 else 0)))
    m.lathe([(r, 0.62), (0, 0.62)], kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), n=n, smooth=False, hint=(0, 0, 1))
    for k in range(8):
        a = math.pi * (k + 0.5) / 4
        x, y = (r + 0.3) * math.cos(a), (r + 0.3) * math.sin(a)
        cols.append(((x - 0.95, y - 0.95, 0.2), (x + 0.95, y + 0.95, 0.8)))
    cols.append(((-3.3, -3.3, 0.2), (3.3, 3.3, 0.6)))
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        x, y = 6.35 * math.cos(a), 6.35 * math.sin(a)
        m.box((-0.75, -0.3, 0.2), (0.75, 0.3, 0.64), face, skip=('bottom',), M=Matrix.Translation((x, y, 0)) @ kit.rot_z(math.degrees(a) + 90))
        cols.append(((x - 0.55, y - 0.55, 0.2), (x + 0.55, y + 0.55, 0.64)))
    if lod < 2:
        M = Matrix.Translation((1.9, -6.3, 0.22))
        m.lathe([(0.36, 0), (0.3, 0.2), (0.13, 0.28), (0.12, 1.0), (0.34, 1.1), (0.34, 1.2)], worn, n=8, smooth=False, M=M)
        for x in (-0.24, 0.24):
            for y in (-0.24, 0.24):
                m.box((x - 0.05, y - 0.05, 1.2), (x + 0.05, y + 0.05, 1.62), worn, M=M)
        m.lathe([(0.5, 1.6), (0.44, 1.72), (0.1, 1.98), (0, 2.06)], face, n=8, smooth=False, M=M)
        cols.append(((1.55, -6.65, 0.2), (2.25, -5.95, 2.2)))
    if lod == 0:
        for k in range(12):
            a = rnd.uniform(0, 2 * math.pi)
            C._rock(m, rnd, (7.4 * math.cos(a), 7.4 * math.sin(a), 0.0), (rnd.uniform(0.2, 0.55), rnd.uniform(0.2, 0.5), rnd.uniform(0.14, 0.4)), G.dot(DARK))
    return L._out(m, cols, 2.2)


def weeping_stele(spec, lod=0):
    """A tall dark slab on a high place. Water comes out of its face a hand below the top, though no spring is above it, and
    has stained it down to the basin at its foot."""
    _, m, rnd = _begin(spec, lod)
    face, worn, stain = _face(), _worn(), G.dot(STAIN)
    cols = []
    for h, z in ((2.9, 0.25), (2.2, 0.55)):
        m.box((-h, -h, -1.2 if z < 0.3 else 0.2), (h, h, z), worn if z > 0.3 else face, skip=('bottom',))
        cols.append(((-h, -h, -1.2), (h, h, z)))
    m.taper((0, 0.55), 0.5, 1.05, (2.5, 1.2), (2.3, 1.05), worn)
    m.taper((0, 0.55), 1.05, 5.5, (1.95, 0.6), (1.6, 0.46), face)
    v = [(-0.8, 0.32, 5.5), (0.8, 0.32, 5.5), (0.8, 0.78, 5.5), (-0.8, 0.78, 5.5), (-0.45, 0.35, 6.0), (0.62, 0.35, 5.78), (0.62, 0.75, 5.78), (-0.45, 0.75, 6.0)]
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], face, smooth=False, hint=lambda c: c - Vector((0, 0.55, 5.5)))
    cols.append(((-1.25, -0.05, 0), (1.25, 1.15, 6.0)))
    m.lathe([(0.75, 0.5), (1.0, 1.05), (0.88, 1.05), (0.66, 0.78), (0, 0.78)], worn, n=14 if lod == 0 else 8, smooth=False, M=Matrix.Translation((0, -1.0, 0)),
            hint=lambda c, o=Vector((0, -1.0, 0)): ((c - o) * Vector((1, 1, 0))).normalized() * (1 if (c - o).to_2d().length > 0.8 and c.z < 1.0 else -0.6) + Vector((0, 0, 1 if c.z > 0.7 else 0)))
    cols.append(((-0.9, -1.9, 0.5), (0.9, -0.1, 1.05)))
    if lod < 2:
        _ring_at(m, (0, -1.0, 0.98), 0.87, kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), n=14)

        def front(z):  # the slab leans back as it goes up
            return 0.55 - (0.3 + (0.23 - 0.3) * (z - 1.05) / 4.45) - 0.012
        for k in range(9 if lod == 0 else 4):  # tears
            x, top, long = rnd.uniform(-0.6, 0.6), rnd.uniform(4.6, 5.2), rnd.uniform(1.8, 3.7)
            w = rnd.uniform(0.03, 0.08)
            a, b = top, max(1.15, top - long)
            m.add([(x - w, front(a), a), (x + w, front(a), a), (x + w * 0.4, front(b), b), (x - w * 0.4, front(b), b)], [(0, 1, 2, 3)], stain, smooth=False, hint=(0, -1, 0))
    if lod == 0:
        cut = G.dot('#8d86a0')
        for c in range(3):  # what is left of the writing: the tears have had most of it
            for r in range(8):
                if rnd.random() < 0.35:
                    continue
                z = 4.3 - 0.34 * r
                for _ in range(3):
                    dx, dz, flat = rnd.uniform(-0.07, 0.07), rnd.uniform(-0.08, 0.08), rnd.random() < 0.6
                    a, b = (0.07, 0.014) if flat else (0.014, 0.075)
                    x, y = 0.42 - 0.42 * c + dx, front(z) - 0.004
                    m.box((x - a, y, z + dz - b), (x + a, y + 0.03, z + dz + b), cut)
        for s in (-1, 1):
            for k in range(3):  # cairns, three stones each
                C._rock(m, rnd, (s * 2.35, -2.3, 0.35 + 0.27 * k), (0.34 - 0.08 * k, 0.3 - 0.07 * k, 0.17), worn)
    return L._out(m, cols, 6.1)


def last_word(spec, lod=0):
    """A stone with one line cut in it, which stops half way along. The chisel is still there."""
    _, m, rnd = _begin(spec, lod)
    face, worn, cols = _face(), _worn(), []
    _standing(m, rnd, (0, 0.3, 0), 2.9, 2.3, face, lod, lean=(0.03, 0.04), thick=0.42)
    cols.append(((-1.05, -0.2, 0), (1.05, 0.8, 2.8)))
    _standing(m, rnd, (1.75, -0.35, -0.15), 1.1, 1.2, face, lod, lean=(0.5, -0.2), yaw=25, thick=0.5)  # the piece that came off
    cols.append(((1.2, -0.9, -0.2), (2.5, 0.2, 0.8)))
    m.box((-1.5, -1.45, -0.6), (1.2, -0.35, 0.12), worn, skip=('bottom',))
    cols.append(((-1.5, -1.45, -0.6), (1.2, -0.35, 0.12)))
    if lod < 2:
        cut = G.dot('#a79fba')
        for k in range(9):
            x, z = -0.5 + 0.11 * k, 1.75 + 0.04 * math.sin(k * 0.8)
            m.box((x - 0.05, -0.04, z - 0.018), (x + 0.055, 0.2, z + 0.018), cut)
        m.strut((-0.2, -0.9, 0.16), (0.12, -0.8, 0.16), 0.05, 0.05, G.dot('#4a4650'))  # the chisel
        m.strut((0.45, -1.05, 0.2), (0.72, -0.82, 0.2), 0.05, 0.05, P.timber(OLD)['X'])
        m.box((0.66, -0.9, 0.12), (0.82, -0.7, 0.3), G.dot('#4a4650'))
    if lod == 0:
        for k in range(9):
            C._rock(m, rnd, (rnd.uniform(-1.6, 2.2), rnd.uniform(-1.7, 1.0), 0.0), (rnd.uniform(0.1, 0.26), rnd.uniform(0.1, 0.24), rnd.uniform(0.06, 0.16)), face)
    return L._out(m, cols, 3.0)


# -- what later hands built --------------------------------------------------------------------------------------

def _gate_roof(m, look, x, half, z, lod, rise=1.0, horn=0.8):
    m.box((x - half + 0.1, -0.22, z - 0.62), (x + half - 0.1, 0.22, z - 0.02), look.frame['X'])
    L._hip(m, look, (x, 0), (half, 0.32), z, 0.95, rise, lod, lift=0.36, horn=horn, plate=False)


def soul_gate(spec, lod=0):
    """The gate over the valley's roads: four posts on stone feet, three roofs, the middle one highest. The board between
    the posts has been left blank on purpose. A road of six metres goes through."""
    look, m, rnd = _begin(spec, lod)
    S, cols = L.Stones(), []
    posts = (-6.4, -3.7, 3.7, 6.4)
    for i, x in enumerate(posts):
        inner = i in (1, 2)
        top = 7.6 if inner else 5.6
        m.box((x - 0.62, -0.95, -1.5), (x + 0.62, 0.95, 0.9), S.face, skip=('bottom',))
        m.box((x - 0.72, -1.05, 0.9), (x + 0.72, 1.05, 1.08), S.dressed)
        m.box((x - 0.28, -0.28, 1.08), (x + 0.28, 0.28, top), look.frame['Z'], skip=('bottom',))
        cols.append(((x - 0.72, -1.05, -1.5), (x + 0.72, 1.05, 1.08)))
        cols.append(((x - 0.3, -0.3, 1.0), (x + 0.3, 0.3, top)))
        if lod < 2:
            for s in (-1, 1):  # a slanting stay each way
                m.strut((x, s * 0.9, 1.05), (x, s * 0.2, 3.1), 0.16, 0.16, look.frame['Z'])
    for a, b, z in ((posts[0], posts[1], 4.5), (posts[2], posts[3], 4.5), (posts[1], posts[2], 5.3), (posts[1], posts[2], 6.6)):
        m.box((a, -0.16, z - 0.24), (b, 0.16, z + 0.24), look.frame['X'])
    if lod < 2:
        m.box((-1.7, -0.14, 5.58), (1.7, 0.14, 6.34), G.dot('#2a2533'))
        for s in (-1, 1):
            P.panel(m, look.window, (s * 2.6, -0.06, 5.95), 1.5, 0.72)
            P.panel(m, look.window, (s * 2.6, 0.06, 5.95), 1.5, 0.72, face=180)
    _gate_roof(m, look, 0, 4.3, 7.7, lod, rise=1.35, horn=1.0)
    for s in (-1, 1):
        _gate_roof(m, look, s * 5.2, 2.0, 5.6, lod, rise=1.0)
    if lod == 0:
        for s in (-1, 1):
            P.lantern(m, (s * 3.1, -0.45, 4.95), r=0.27, paper=kits.LANTERN_CREAM)
            P.lantern(m, (s * 3.1, 0.45, 4.95), r=0.27, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, 9.4)


def soul_pavilion(spec, lod=0):
    """A small pavilion of two roofs on a stone foot, open all round: a bench, a lamp, a bell on a cord for whoever comes next."""
    look, m, _ = _begin(spec, lod)
    S, cols, a, z = L.Stones(), [], 2.1, 0.75
    m.box((-2.9, -2.9, -1.6), (2.9, 2.9, z), S.face, skip=('bottom',))
    cols.append(((-2.9, -2.9, -1.6), (2.9, 2.9, z)))
    L._stair(m, S, 0, -2.9, 1.8, z, lod, cols)
    for x in (-a, a):
        for y in (-a, a):
            m.box((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + 2.9), look.frame['Z'], skip=('bottom',))
            cols.append(((x - 0.17, y - 0.17, z), (x + 0.17, y + 0.17, z + 2.9)))
    if lod < 2:
        for x0, y0, x1, y1 in ((-a, a, a, a), (-a, -a, -a, a), (a, -a, a, a)):
            P.railing(m, (x0, y0), (x1, y1), z, look.frame, height=0.75, posts=2)
            cols.append(((min(x0, x1) - 0.08, min(y0, y1) - 0.08, z), (max(x0, x1) + 0.08, max(y0, y1) + 0.08, z + 0.85)))
    top = L._hip(m, look, (0, 0), (a, a), z + 2.95, 1.15, 0.95, lod, top=(1.2, 1.2), lift=0.45, horn=0.9)
    m.box((-1.15, -1.15, top - 0.1), (1.15, 1.15, top + 0.75), look.wall, skip=('bottom',))
    if lod < 2:
        for f in (0, 90, 180, 270):
            c = kit.rot_z(f) @ Vector((0, -1.17, top + 0.34))
            P.panel(m, look.window, tuple(c), 1.6, 0.55, face=f)
    end = L._hip(m, look, (0, 0), (1.15, 1.15), top + 0.8, 0.95, 1.25, lod, lift=0.42, horn=0.8, ball=True)
    if lod == 0:
        m.box((-1.5, 1.1, z + 0.36), (1.5, 1.55, z + 0.46), look.wood['X'])
        for x in (-1.3, 1.3):
            m.box((x - 0.08, 1.15, z), (x + 0.08, 1.5, z + 0.36), look.wood['Z'])
        L._bell(m, (0, 0, z + 2.5), r=0.3)
        P.lantern(m, (a + 0.75, -a - 0.75, z + 2.75), r=0.24, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 0.8)


def _broken_post(m, x, y, z, h, mat, rnd, lod):
    m.box((x - 0.2, y - 0.2, z), (x + 0.2, y + 0.2, z + h), mat['Z'], skip=('bottom', 'top') if h < 3.4 else ('bottom',))
    if h < 3.4 and lod < 2:
        m.add([(x - .2, y - .2, z + h), (x + .2, y - .2, z + h), (x + .2, y + .2, z + h), (x - .2, y + .2, z + h), (x + rnd.uniform(-.15, .15), y + rnd.uniform(-.15, .15), z + h + rnd.uniform(0.25, 0.6))],
              [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], mat['Z'], smooth=False, hint=lambda c, o=Vector((x, y, z + h)): c - o)


def ruined_yamen(spec, lod=0):
    """A magistrate's court with half its roof down. The desk is where it was, dry and swept, though the hall is open to the
    sky; the drum petitioners beat lies on its side by the steps."""
    look, m, rnd = _begin(spec, lod)
    S, wood, cols = L.Stones(), P.timber(OLD), []
    a, b, z = 8.2, 5.4, 1.0
    m.box((-a - 0.9, -b - 0.9, -1.8), (a + 0.9, b + 0.9, z), S.face, skip=('bottom',))
    cols.append(((-a - 0.9, -b - 0.9, -1.8), (a + 0.9, b + 0.9, z)))
    L._stair(m, S, 0, -b - 0.9, 4.4, z, lod, cols)
    xs, ys = (-a, -a * 0.6, -a * 0.2, a * 0.2, a * 0.6, a), (-b, 0, b)
    tall = {}
    for i, x in enumerate(xs):
        for j, y in enumerate(ys):
            if j == 1 and 0 < i < 5:
                continue
            h = 4.2 if i <= 2 else rnd.uniform(0.7, 3.1)
            tall[i, j] = h
            _broken_post(m, x, y, z, h, wood, rnd, lod)
            cols.append(((x - 0.22, y - 0.22, z), (x + 0.22, y + 0.22, z + h)))
    for y in (-b, b):  # the roof beams that still hold, and one end down on the floor
        m.box((-a, y - 0.16, z + 3.95), (-a * 0.2, y + 0.16, z + 4.3), wood['X'])
    m.box((-a - 0.16, -b, z + 3.95), (-a + 0.16, b, z + 4.3), wood['Y'])
    m.strut((-a * 0.2, -b * 0.3, z + 4.1), (a * 0.45, -b * 0.55, z + 0.2), 0.32, 0.32, wood['X'])
    cols.append(((a * 0.1, -b * 0.65, z), (a * 0.5, -b * 0.4, z + 1.2)))
    # the walls: whole at the back left, broken down toward the right
    wall = P.flat('#8d8592', name='soulPlaster', bands=True)
    heights = (3.9, 3.9, 3.4, 2.2, 1.0)
    for i in range(5):
        h0, h1 = heights[i], heights[min(4, i + 1)] if i < 4 else 0.5
        v = [(xs[i], y, zz) for y in (b - 0.14, b + 0.14) for zz in (z,)] + [(xs[i + 1], y, z) for y in (b - 0.14, b + 0.14)]
        v += [(xs[i], b - 0.14, z + h0), (xs[i], b + 0.14, z + h0), (xs[i + 1], b - 0.14, z + h1), (xs[i + 1], b + 0.14, z + h1)]
        m.add(v, [(0, 2, 6, 4), (1, 3, 7, 5), (4, 6, 7, 5), (0, 1, 5, 4), (2, 3, 7, 6)], wall, smooth=False, hint=lambda c, o=sum((Vector(p) for p in v), Vector()) / 8: c - o)
        cols.append(((xs[i], b - 0.16, z), (xs[i + 1], b + 0.16, z + max(h0, h1))))
    m.box((-a - 0.14, -b * 0.2, z), (-a + 0.14, b, z + 3.9), wall)
    cols.append(((-a - 0.16, -b * 0.2, z), (-a + 0.16, b, z + 3.9)))
    # the half of the roof that stayed up
    P.roof(m, (a * 0.4 + 0.9, b + 1.1), (a * 0.4 + 0.2, 0), z + 4.15, z + 6.7, look.roof(1), sides='FBL', at=(-a * 0.6, 0), lift=0.3 if lod < 2 else 0, cover='courses', courses=1, horns=lod < 2, horn=0.9, ornate=lod < 2)
    if lod < 2:
        # the desk of office, on its dais
        m.box((-5.6, b - 2.9, z), (-1.0, b - 0.3, z + 0.28), S.dressed, skip=('bottom',))
        m.box((-4.5, b - 2.5, z + 1.05), (-2.1, b - 1.7, z + 1.15), wood['X'])
        for x in (-4.35, -2.25):
            m.box((x - 0.08, b - 2.4, z + 0.28), (x + 0.08, b - 1.8, z + 1.05), wood['Z'])
        m.box((-3.75, b - 1.15, z + 0.28), (-2.85, b - 0.5, z + 0.75), wood['X'])
        m.box((-3.75, b - 0.6, z + 0.75), (-2.85, b - 0.5, z + 1.6), wood['Z'])
        cols += [((-5.6, b - 2.9, z), (-1.0, b - 0.3, z + 0.28)), ((-4.5, b - 2.5, z), (-2.1, b - 1.7, z + 1.15)), ((-3.8, b - 1.2, z), (-2.8, b - 0.4, z + 1.5))]
        red = G.dot('#6d2f2a')
        M = Matrix.Translation((3.4, -b + 0.9, z + 0.68)) @ kit.rot_z(24) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(0.55, -0.5), (0.68, 0), (0.55, 0.5)], red, n=14, smooth=True, M=M)  # the drum
        for s in (-1, 1):
            m.lathe([(0.55, s * 0.5), (0, s * 0.5)], G.dot('#b7a88c'), n=14, smooth=False, M=M, hint=(M.to_3x3() @ Vector((0, 0, s))))
        cols.append(((2.6, -b + 0.2, z), (4.2, -b + 1.6, z + 1.3)))
    if lod == 0:
        tile = G.dot('#3f3a4a')
        for k in range(70):  # tiles where the other half came down
            x, y = rnd.uniform(-0.5, a), rnd.uniform(-b, b - 0.4)
            M = Matrix.Translation((x, y, z + rnd.uniform(0.03, 0.1))) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.5, 0.5), 4, 'X')
            m.box((-0.16, -0.11, -0.02), (0.16, 0.11, 0.02), tile, M=M)
        for k in range(5):
            x, y = rnd.uniform(1, a - 1), rnd.uniform(-b + 1.5, b - 1)
            m.strut((x, y, z + 0.1), (x + rnd.uniform(-2, 2), y + rnd.uniform(-1.5, 1.5), z + rnd.uniform(0.12, 0.6)), 0.14, 0.14, wood['X'])
        for k in range(6):  # papers, squared up on the desk
            m.box((-4.1 + 0.12 * k, b - 2.3, z + 1.15), (-3.85 + 0.12 * k, b - 1.95, z + 1.16 + 0.012 * k), G.dot('#d8d2c2'))
        P.lantern(m, (-a * 0.6, -b + 0.5, z + 3.7), r=0.3, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, z + 6.9)


def _armour(m, at, yaw, rnd, lod, spear):
    """A suit of lamellar standing on its own: nothing in the collar, nothing in the sleeves."""
    iron, lace, dark = G.dot('#4d5560'), G.dot('#5d3a4c'), G.dot('#1c1822')
    M = Matrix.Translation(at) @ kit.rot_z(yaw)
    n = 10 if lod == 0 else 6
    D = M @ Matrix.Diagonal((1, 0.66, 1, 1))
    m.lathe([(0.36, 0.42), (0.3, 0.95), (0.27, 1.05)], lace, n=n, smooth=False, M=D)  # skirts
    m.lathe([(0.27, 1.0), (0.33, 1.3), (0.31, 1.5), (0.14, 1.58)], iron, n=n, smooth=False, M=D)
    m.lathe([(0.13, 1.57), (0, 1.57)], dark, n=n, smooth=False, M=D, hint=(0, 0, 1))
    for s in (-1, 1):
        m.tube([(tuple(M @ Vector(p)), r) for p, r in (((s * 0.33, 0, 1.47), 0.13), ((s * 0.47, -0.02, 1.2), 0.11), ((s * 0.44, -0.2, 0.96), 0.075))], lace, n=6 if lod == 0 else 4)
        m.box((s * 0.12 - 0.085, -0.16, 0), (s * 0.12 + 0.085, 0.12, 0.5), iron, skip=('bottom',), M=M)
    m.lathe([(0.2, 1.74), (0.17, 1.9), (0.08, 2.0), (0.02, 2.14)], iron, n=n, smooth=False, M=M)  # the helmet, on nothing
    m.lathe([(0.19, 1.75), (0, 1.75)], dark, n=n, smooth=False, M=M, hint=(0, 0, -1))
    if spear and lod < 2:
        P.pole(m, tuple(M @ Vector((0.46, -0.24, 0))), tuple(M @ Vector((0.46, -0.24, 2.5))), 0.022, P.timber(OLD)['Z'], n=5)
        m.lathe([(0.0, 2.5), (0.05, 2.58), (0, 2.86)], iron, n=4, smooth=False, M=M @ Matrix.Translation((0.46, -0.24, 0)))


def _bare_wall(m, lo, hi, side, S, plaster, rnd):
    """One length of a wall that has lost most of its plaster: stone in courses, a top broken in steps, and the plaster still on in patches."""
    i, (x, y, z) = (1 if side else 0), lo
    long, tall, cells = hi[i] - lo[i], hi[2] - z, 4
    m.box(lo, hi, S.face, skip=('bottom',))

    def put(s0, s1, z0, z1, thick, mat, skip=()):  # a box along the wall, standing `thick` proud of both faces
        p, q = [lo[0], lo[1], z0], [hi[0], hi[1], z1]
        p[i], q[i] = lo[i] + s0, lo[i] + s1
        p[1 - i] -= thick
        q[1 - i] += thick
        m.box(tuple(p), tuple(q), mat, skip=skip)

    step = long / cells
    for k in range(cells):
        rise = rnd.choice((0.0, 0.0, 0.17, 0.17, 0.34)) if k in (0, cells - 1) else 0.0
        if rise:  # a course or two that still stand on it
            put(k * step + 0.02, (k + 1) * step - 0.02, z + tall, z + tall + rise, -0.02, S.face, ('bottom',))
        if tall > 0.8 and rnd.random() < 0.8:
            # short of the wall's own ends, or the two faces lie in one plane there and flicker
            put(max(0.02, k * step), min(long - 0.02, (k + 1) * step), z, z + tall * rnd.uniform(0.3, 0.85), 0.025, plaster, ('bottom',))


def empty_armoury(spec, lod=0):
    """A long hall without a roof. Two ranks of armour face each other down the middle, at attention, and nobody is in it."""
    look, m, rnd = _begin(spec, lod)
    S, wood, cols = L.Stones(), P.timber(OLD), []
    a, b, z = 7.6, 4.6, 0.5
    m.box((-a - 0.6, -b - 0.6, -1.8), (a + 0.6, b + 0.6, z), S.face, skip=('bottom',))
    cols.append(((-a - 0.6, -b - 0.6, -1.8), (a + 0.6, b + 0.6, z)))
    for k in range(2):
        box = ((-1.7, -b - 0.6 - 0.36 * (k + 1), -0.8), (1.7, -b + 0.2, z - 0.17 * (k + 1)))
        m.box(*box, S.dressed, skip=('bottom',))
        cols.append(box)
    wall = P.flat('#8d8592', name='soulPlaster', bands=True)
    own = random.Random(spec['seed'] + 7)  # the walls' own dice for what is new on them: the posts keep theirs
    for x0, y0, x1, y1, h in ((-a, b, a, b, 2.9), (-a, -b, -a, b, 2.4), (a, -b, a, b, 1.5), (-a, -b, -2.2, -b, 1.9), (2.2, -b, a, -b, 1.1)):
        n, side = 5, x0 == x1  # the same lengths at every distance, so the ruin keeps its shape and its posts as one walks up
        for k in range(n):  # in lengths, each broken off at its own height
            p, q = (Vector((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0)) for t in (k / n, (k + 1) / n))
            hh = h * rnd.uniform(0.62, 1.08)
            if side and k == (1 if x0 < 0 else 3):  # one length of each side wall is down to its lowest courses
                hh = 0.68
            lo, hi = (min(p.x, q.x) - (0.15 if x0 == x1 else 0), min(p.y, q.y) - (0.15 if y0 == y1 else 0), z), (max(p.x, q.x) + (0.15 if x0 == x1 else 0), max(p.y, q.y) + (0.15 if y0 == y1 else 0), z + hh)
            if lod < 2:
                _bare_wall(m, lo, hi, side, S, wall, own)
            else:
                m.box(lo, hi, S.face, skip=('bottom',))
            cols.append((lo, hi))
        if side and lod == 0:  # what fell out of it, at its foot on the terrace and just inside
            fell = random.Random(spec['seed'] + (8 if x0 < 0 else 9))
            y, out = -b + (b * 2) * (0.3 if x0 < 0 else 0.7), -1 if x0 < 0 else 1
            for j in range(9):
                w, d, t = fell.uniform(0.14, 0.27), fell.uniform(0.1, 0.17), fell.uniform(0.08, 0.14)
                M = Matrix.Translation((x0 + (out * fell.uniform(0.32, 0.42) if j % 3 else -out * fell.uniform(0.4, 0.8)), y + fell.uniform(-1.1, 1.1), z + t - 0.02)) @ kit.rot_z(fell.uniform(0, 180))
                m.box((-w * 0.6, -d * 0.6, -t), (w * 0.6, d * 0.6, t), S.dressed, M=M)
    for x in (-a, -a / 3, a / 3, a):
        for y in (-b, b):
            h = rnd.uniform(2.6, 4.4)
            _broken_post(m, x, y, z, min(h, 3.35), wood, rnd, lod)
    if lod < 2:
        for i in range(5):
            x = -5.4 + 2.7 * i
            for s in (-1, 1):
                _armour(m, (x, s * 2.3, z), 0 if s > 0 else 180, rnd, lod, spear=(i + (s > 0)) % 2 == 0)
                cols.append(((x - 0.4, s * 2.3 - 0.35, z), (x + 0.4, s * 2.3 + 0.35, z + 2.1)))
        m.box((-5.9, -0.8, z), (5.9, 0.8, z + 0.02), G.dot('#4a3040'))  # the carpet between them
    return L._out(m, cols, 4.2)


BUILDINGS = [
    ('inwardCircle', 32.0, 32.0, {'land': 'inwardCircle'}),
    ('stillPool', 15.0, 15.0, {'land': 'stillPool'}),
    ('weepingStele', 6.0, 6.0, {'land': 'weepingStele'}),
    ('lastWordStone', 5.0, 4.0, {'land': 'lastWord'}),
    ('soulGate', 15.0, 3.0, {'land': 'soulGate'}),
    ('soulPavilion', 6.0, 7.0, {'land': 'soulPavilion'}),
    ('ruinedYamen', 18.4, 14.0, {'land': 'ruinedYamen'}),
    ('emptyArmoury', 16.6, 11.0, {'land': 'emptyArmoury'}),
]
L.RECIPES.update({'inwardCircle': inward_circle, 'stillPool': still_pool, 'weepingStele': weeping_stele, 'lastWord': last_word, 'soulGate': soul_gate,
                  'soulPavilion': soul_pavilion, 'ruinedYamen': ruined_yamen, 'emptyArmoury': empty_armoury})
