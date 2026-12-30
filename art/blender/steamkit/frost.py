"""Frostpeak's own: the great bell over the frozen lake, the round terraces where its keepers read the sky, gates of red
lacquer on the mountain roads, hot springs, and what the cold has kept: the Frozen Sage, the Thunder-Split Pine, the Blank
Stele, the bell under the ice and the den above the last cairn. Unity puts them out by the region's plan (Regions/frostpeak.json).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. Snow is not modelled: the game lays it.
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
from soul import _ring, _ring_at
from soul import _begin as _start

ICE, RIME, GILT, LACQUER = '#9fd3de', '#dcecf0', '#d0a03a', '#9c3027'
GREAT = 1.75  # how much larger than life the bell is


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame = P.timber(LACQUER)  # its temples and gates are red against the snow
    look.tile = spec.get('tile') or look.tile
    return look, m, rnd


def _ice():
    return P.flat(ICE, name='frostIce', bands=True)


def _flight(m, S, cols, y, z0, z1, width, rise=0.2, run=0.34, bare=0):
    """Steps down toward the front, from height z1 at y to z0, between sloping cheeks. `bare`: so many of the lowest steps have no
    cheeks, and one can turn off them to either side."""
    n = max(1, round((z1 - z0) / rise))
    for k in range(1, n):
        box = ((-width / 2, y - run * k, z0 - 0.6), (width / 2, y - run * (k - 1) + 0.02, z1 - (z1 - z0) / n * k))
        m.box(*box, S.dressed, skip=('bottom',))
        cols.append(box)
    long = run * (n - 1)
    past, low = 0.5, z0 + 0.35  # how far the cheeks reach past the last step, and how high they end
    if bare:
        low = z1 + 0.35 - (z1 - z0) * (long - run * bare) / (long + 0.5)
        long, past = long - run * bare, 0
    for s in (-1, 1):
        x0, x1 = sorted((s * width / 2, s * (width / 2 + 0.45)))
        v = [(x, yy, z) for x in (x0, x1) for yy, z in ((y, z0 - 0.6), (y - long - past, z0 - 0.6), (y - long - past, low), (y, z1 + 0.35))]
        mid = sum((Vector(p) for p in v), Vector()) / 8
        m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (2, 3, 7, 6), (1, 2, 6, 5)], S.dressed, smooth=False, hint=lambda c, o=mid: c - o)
        for k in range(4):
            a, b = y - long * k / 4, y - long * (k + 1) / 4 - (past if k == 3 else 0)
            cols.append(((x0, b, z0 - 0.6), (x1, a, z1 + 0.35 - ((z1 + 0.35 - low) if bare else (z1 - z0)) * k / 4)))


def _icicles(m, rnd, a, b, n, longest, mat):
    """Ice hanging in a row between two points."""
    a, b = Vector(a), Vector(b)
    for k in range(n):
        p, h = a.lerp(b, (k + rnd.uniform(0.2, 0.8)) / n), longest * rnd.uniform(0.3, 1)
        m.lathe([(0.0, -h), (0.035 + 0.05 * h, -h * 0.35), (0.05 + 0.07 * h, 0.02)], mat, n=5, smooth=False, M=Matrix.Translation(p))


def _shard(m, rnd, at, tall, wide, mat, lean=(0, 0), n=6):
    """A block of ice standing up: six uneven sides and a slanting top."""
    v, faces, o = [], [], Vector(at)
    odd = [rnd.uniform(0.78, 1.15) for _ in range(n)]
    for j, (t, s) in enumerate(((0, 1), (0.6, 0.86), (1, 0.4))):
        for i in range(n):
            a = 2 * math.pi * i / n
            z = tall * t * (1 + (0.12 * math.cos(a) if j == 2 else 0)) - (0.5 if j == 0 else 0)
            v.append((o.x + math.cos(a) * wide / 2 * s * odd[i] + lean[0] * z, o.y + math.sin(a) * wide / 2 * s * odd[i] + lean[1] * z, o.z + z))
    for j in range(2):
        for i in range(n):
            p, q = j * n + i, j * n + (i + 1) % n
            faces.append((p, q, q + n, p + n))
    faces.append(tuple(2 * n + i for i in range(n)))
    m.add(v, faces, mat, smooth=False, hint=lambda c: (c - o) * Vector((1, 1, 0)) + Vector((0, 0, 0.4 if c.z > o.z + tall * 0.85 else 0)))


def _rail(m, S, cols, r, z, lod, n):
    """A balustrade round a terrace, open at the front."""
    for k in range(1, n - 1):
        p, q = ((r * math.cos(t), r * math.sin(t)) for t in (2 * math.pi * (k + e) / n - math.pi / 2 for e in (0, 1)))
        L._balustrade(m, S, p, q, z, lod)
        cols.append(((min(p[0], q[0]) - 0.1, min(p[1], q[1]) - 0.1, z), (max(p[0], q[0]) + 0.1, max(p[1], q[1]) + 0.1, z + 1.0)))


# -- the bell and its terraces ---------------------------------------------------------------------------------

def bell_temple(spec, lod=0):
    """The great bell of Frostpeak, hung in an open frame of red timber on two terraces of dressed stone. It is rung with a
    whole pine trunk on chains, and is heard at the bottom of the valley."""
    look, m, rnd = _begin(spec, lod)
    S, cols = L.Stones(True), []
    a1, a2, z1, z2 = 16.5, 11.2, 3.6, 7.2
    for a, lo, hi in ((a1, -3.0, z1), (a2, z1, z2)):
        m.box((-a, -a, lo), (a, a, hi), S.face, skip=('bottom',))
        m.box((-a - 0.18, -a - 0.18, hi - 0.3), (a + 0.18, a + 0.18, hi), S.dressed)
        cols.append(((-a, -a, lo), (a, a, hi)))
    _flight(m, S, cols, -a1, 0, z1, 5.0)
    _flight(m, S, cols, -a2, z1, z2, 4.0, run=0.27, bare=4)  # so that one can step off onto the lower terrace
    for a, z, gap in ((a1 - 0.3, z1, 3.1), (a2 - 0.3, z2, 2.6)):  # rails round both, open at the stairs
        for p, q in (((-a, -a), (-gap, -a)), ((gap, -a), (a, -a)), ((a, -a), (a, a)), ((a, a), (-a, a)), ((-a, a), (-a, -a))):
            if lod < 2:
                L._balustrade(m, S, p, q, z, lod)
            cols.append(((min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, z), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, z + 1.0)))
    f, top, n = 4.4, z2 + 8.6, 12 if lod == 0 else 8  # the frame, and the bell in it
    points, boxes = len(m.bm.verts), len(cols)
    for x in (-f, f):
        for y in (-f, f):
            at = Matrix.Translation((x, y, 0))
            m.lathe([(0.85, z2), (0.85, z2 + 0.35), (0.62, z2 + 0.5)], S.dressed, n=n, smooth=False, M=at)
            m.lathe([(0.5, z2 + 0.4), (0.46, top)], look.frame['Z'], n=n, smooth=lod == 0, M=at)
            cols.append(((x - 0.6, y - 0.6, z2), (x + 0.6, y + 0.6, top)))
    for z, t in ((top - 0.35, 0.36), (top - 1.75, 0.26)):
        for y in (-f, f):
            m.box((-f - 0.9, y - t, z - t), (f + 0.9, y + t, z + t), look.frame['X'])
        for x in (-f, f):
            m.box((x - t, -f - 0.9, z - t), (x + t, f + 0.9, z + t), look.frame['Y'])
    if lod < 2:
        for face in (0, 90, 180, 270):
            M = kit.rot_z(face)
            for k in range(5):
                m.box((-3.6 + 1.8 * k - 0.1, -f - 0.1, top - 1.5), (-3.6 + 1.8 * k + 0.1, -f + 0.1, top - 0.7), look.frame['Z'], M=M)
    end = L._hip(m, look, (0, 0), (f + 0.5, f + 0.5), top + 0.1, 1.9, 1.9, lod, top=(3.1, 3.1), lift=0.8, horn=1.4)
    m.box((-3.0, -3.0, end - 0.1), (3.0, 3.0, end + 1.5), look.wall, skip=('bottom',))
    if lod < 2:
        for face in (0, 90, 180, 270):
            for x in (-1.45, 1.45):
                P.panel(m, look.window, tuple(kit.rot_z(face) @ Vector((x, -3.02, end + 0.75))), 2.2, 1.05, face=face)
    end = L._hip(m, look, (0, 0), (3.0, 3.0), end + 1.5, 1.5, 2.9, lod, lift=0.75, horn=1.3, ball=True)
    bronze, n, zb = sect._bronze(), 28 if lod == 0 else 14, z2 + 2.1
    B = Matrix.Translation((0, 0, zb))
    m.lathe([(2.3, 0), (2.36, 0.22), (2.12, 0.5), (1.98, 1.6), (1.86, 2.9), (1.5, 3.7), (0.8, 4.05), (0, 4.12)], bronze, n=n, smooth=True, M=B)
    m.lathe([(2.3, 0), (2.02, 0.05), (1.8, 1.6), (1.6, 3.2), (0, 3.5)], G.dot('#2a2533'), n=n, smooth=True, M=B, hint=lambda c: Vector((-c.x, -c.y, -0.5)))
    if lod < 2:
        for z, r in ((0.75, 2.12), (1.75, 2.0), (2.85, 1.89)):
            m.lathe([(r, z - 0.06), (r + 0.06, z), (r, z + 0.06)], bronze, n=n, smooth=False, M=B)
        m.lathe([(0.3, zb + 4.0), (0.42, zb + 4.4), (0.3, zb + 4.8), (0.12, top - 0.5)], bronze, n=8, smooth=False)
    if lod == 0:
        for ring in range(2):  # the rows of bosses
            for k in range(16):
                a, r = 2 * math.pi * (k + 0.5 * ring) / 16, 1.9 - 0.05 * ring
                out = Matrix.Translation((r * math.cos(a), r * math.sin(a), 2.15 + 0.4 * ring)) @ kit.rot_z(math.degrees(a)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
                m.lathe([(0.1, 0), (0.06, 0.1), (0, 0.13)], bronze, n=5, smooth=False, M=B @ out)
        for s in (-1, 1):
            P.lantern(m, (s * 3.4, -f - 0.7, top - 2.4), r=0.42, paper=kits.LANTERN_CREAM)
    # the pine trunk it is rung with, hung from a beam across the side
    m.tube([((6.1, 0, zb + 1.1), 0.27), ((2.75, 0, zb + 1.1), 0.3)], P.timber('#6e5236')['X'], n=8)
    if lod < 2:
        m.box((2.6, -0.2, top - 2.2), (6.0, 0.2, top - 1.8), look.frame['X'])
        for x in (3.4, 5.6):
            m.strut((x, 0, zb + 1.35), (x, 0, top - 2.0), 0.06, 0.06, G.dot('#4a4d4c'))
    cols.append(((-2.3, -2.3, zb), (2.3, 2.3, zb + 4)))
    # Drawn at a size a hand could ring, then raised to the size the whole valley sees.
    def grown(p):
        return Vector((p[0] * GREAT, p[1] * GREAT, z2 + (p[2] - z2) * GREAT))
    m.bm.verts.ensure_lookup_table()
    for v in m.bm.verts[points:]:
        v.co = grown(v.co)
    cols[boxes:] = [(tuple(grown(a)), tuple(grown(b))) for a, b in cols[boxes:]]
    end = grown((0, 0, end)).z
    if lod < 2:
        for x in (-4.8, 4.8):  # either side of the stair, not on it
            L._censer(m, (x, -a1 + 2.8, z1), 1.0)
            cols.append(((x - 0.8, -a1 + 2.1, z1), (x + 0.8, -a1 + 3.5, z1 + 1.6)))
        for x0, x1 in ((-a1, -3.4), (3.4, a1)):
            _icicles(m, rnd, (x0, -a1 - 0.19, z1 - 0.3), (x1, -a1 - 0.19, z1 - 0.3), 16 if lod == 0 else 7, 0.9, _ice())
    return L._out(m, cols, end + 1.0)


def star_terrace(spec, lod=0):
    """A round terrace for reading the sky: rings let into the floor, a lantern post for each of the eight directions, and a
    bronze sphere of hoops in the middle."""
    look, m, rnd = _begin(spec, lod)
    S, cols, r, z = L.Stones(True), [], spec['w'] / 2 - 1.6, 1.4
    sect._round(m, r, -4.0, z, S.face, lod, S.dressed)
    cols += sect._round_cols(r, -4.0, z)
    _flight(m, S, cols, -r + 0.1, 0, z, 3.4)
    red, gilt, bronze = G.dot('#8c4134'), G.dot(GILT), sect._bronze()
    if lod < 2:
        for q, w, c in ((r - 1.5, 0.34, red), (r - 3.4, 0.16, gilt), (r - 5.0, 0.3, red), (2.2, 0.16, gilt)):
            _ring(m, q, w, z + 0.012, c, lod)
        for k in range(8):
            m.add([(2.4, -0.16, z + 0.012), (r - 5.2, -0.05, z + 0.012), (r - 5.2, 0.05, z + 0.012), (2.4, 0.16, z + 0.012)], [(0, 1, 2, 3)], gilt, smooth=False, M=kit.rot_z(45 * k), hint=(0, 0, 1))
        _rail(m, S, cols, r - 0.3, z, lod, 24)
    for k in range(8):
        a = math.pi * (k + 0.5) / 4
        x, y = (r - 1.1) * math.cos(a), (r - 1.1) * math.sin(a)
        hang = (x - 0.5 * math.cos(a), y - 0.5 * math.sin(a))
        m.box((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 3.4), look.frame['Z'], skip=('bottom',))
        cols.append(((x - 0.18, y - 0.18, z), (x + 0.18, y + 0.18, z + 3.4)))
        if lod < 2:
            m.lathe([(0.5, 3.4), (0.12, 3.75), (0, 3.95)], G.dot('#3f3a4a'), n=4, smooth=False, M=Matrix.Translation((x, y, z)) @ kit.rot_z(45))
            P.lantern(m, (*hang, z + 2.75), r=0.24, paper=kits.LANTERN_CREAM)
            m.strut((x, y, z + 3.2), (*hang, z + 3.2), 0.07, 0.07, look.frame['X'])
    m.lathe([(1.15, z), (1.0, z + 0.3), (0.55, z + 0.45), (0.5, z + 1.0), (0.8, z + 1.15), (0, z + 1.15)], S.dressed, n=12, smooth=False)
    cols.append(((-0.9, -0.9, z), (0.9, 0.9, z + 3.4)))
    centre, steps = Vector((0, 0, z + 2.4)), 24 if lod == 0 else 10
    if lod < 2:
        for turn in (Matrix.Rotation(math.pi / 2, 4, 'X'), Matrix.Rotation(math.pi / 2, 4, 'Y'), Matrix.Rotation(0.41, 4, 'X'), Matrix.Rotation(-0.9, 4, 'Y')):
            m.tube([(tuple(centre + turn @ Vector((1.15 * math.cos(2 * math.pi * k / steps), 1.15 * math.sin(2 * math.pi * k / steps), 0))), 0.045) for k in range(steps + 1)], bronze, n=4)
        m.lathe([(0, -0.28), (0.26, -0.1), (0.26, 0.1), (0, 0.28)], gilt, n=8, smooth=True, M=Matrix.Translation(centre))
    else:
        m.lathe([(0, -1.1), (0.9, -0.5), (0.9, 0.5), (0, 1.1)], bronze, n=8, smooth=True, M=Matrix.Translation(centre))
    return L._out(m, cols, z + 4.0)


def frost_gate(spec, lod=0):
    """The gate on the mountain roads: two great red posts and two small ones, a long roof over a name board, ice along its
    eave. A road of six metres goes through."""
    look, m, rnd = _begin(spec, lod)
    S, cols, wings = L.Stones(), [], spec.get('wings', True)  # without them it stands across a stair
    for x, r, h in ((-6.0, 0.26, 5.4), (-3.8, 0.36, 7.4), (3.8, 0.36, 7.4), (6.0, 0.26, 5.4))[0 if wings else 1:4 if wings else 3]:
        m.box((x - r - 0.3, -0.8, -1.5), (x + r + 0.3, 0.8, 0.8), S.dressed, skip=('bottom',))
        m.lathe([(r, 0.8), (r * 0.9, h)], look.frame['Z'], n=10 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((x, 0, 0)))
        cols += [((x - r - 0.3, -0.8, -1.5), (x + r + 0.3, 0.8, 0.8)), ((x - r, -r, 0.8), (x + r, r, h))]
    for a, z in ((6.6 if wings else 4.2, 4.6 if wings else 5.0), (4.6, 5.8), (4.6, 7.1)):
        m.box((-a, -0.2, z - 0.24), (a, 0.2, z + 0.24), look.frame['X'])
    if lod < 2:
        for s in (-1, 1):
            face = 0 if s < 0 else 180
            for x in (-3.8, 3.8):
                m.strut((x, s * 0.75, 0.75), (x, s * 0.25, 3.4), 0.18, 0.18, look.frame['Z'])
            m.box((-1.5, s * 0.1 - 0.06, 6.02), (1.5, s * 0.1 + 0.06, 6.88), G.dot('#2f3238'))
            for k in range(3):  # what the board says, as three gilded squares
                m.box((-0.9 + 0.9 * k - 0.2, s * 0.17 - 0.012, 6.25), (-0.9 + 0.9 * k + 0.2, s * 0.17 + 0.012, 6.65), G.dot(GILT))
            for x in (-2.5, 2.5):
                P.panel(m, look.window, (x, s * 0.07, 6.45), 1.5, 0.75, face=face)
            if spec.get('ice', True):
                _icicles(m, rnd, (-5.2, s * 1.62, 7.2), (5.2, s * 1.62, 7.2), 22 if lod == 0 else 9, 0.55, _ice())
    end = L._hip(m, look, (0, 0), (4.7, 0.5), 7.4, 1.15, 1.35, lod, lift=0.42, horn=1.1, plate=False)
    for s in (-1, 1):
        if wings:
            L._hip(m, look, (s * 5.75, 0), (1.0, 0.35), 5.45, 0.8, 0.8, lod, lift=0.3, horn=0.7, plate=False)
        if lod == 0:
            for y in (-0.5, 0.5):
                P.lantern(m, (s * 2.9, y, 5.0), r=0.3, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 0.8)


def ice_pavilion(spec, lod=0):
    """The pavilion on the lake's island: open below, a closed room above with light in its windows."""
    look, m, rnd = _begin(spec, lod)
    S, cols, a, z = L.Stones(True), [], 3.0, 0.9
    sect._round(m, 5.2, -2.2, z, S.face, lod, S.dressed)
    cols += sect._round_cols(5.2, -2.2, z)
    _flight(m, S, cols, -5.1, 0, z, 2.4)
    for x in (-a, -a / 3, a / 3, a):
        for y in (-a, -a / 3, a / 3, a):
            if abs(x) < a and abs(y) < a:
                continue
            m.box((x - 0.15, y - 0.15, z), (x + 0.15, y + 0.15, z + 3.2), look.frame['Z'], skip=('bottom',))
            cols.append(((x - 0.16, y - 0.16, z), (x + 0.16, y + 0.16, z + 3.2)))
    m.box((-a - 0.2, -a - 0.2, z + 3.1), (a + 0.2, a + 0.2, z + 3.3), look.wood['X'])
    top = L._hip(m, look, (0, 0), (a, a), z + 3.3, 1.4, 1.2, lod, top=(2.1, 2.1), lift=0.55, horn=1.0)
    P.shell(m, -2.0, 2.0, -2.0, 2.0, top, top + 2.0, look.wall, look.frame, post=0.12, round_posts=False, beam=0.18, posts_x=[0], posts_y=[0], sill=lod == 0)
    if lod < 2:
        for face in (0, 90, 180, 270):
            M = kit.rot_z(face)
            for x in (-1.0, 1.0):
                P.panel(m, look.window, tuple(M @ Vector((x, -2.02, top + 1.05))), 1.5, 1.1, face=face)
            if spec.get('ice', True):
                _icicles(m, rnd, M @ Vector((-3.6, -4.32, z + 3.02)), M @ Vector((3.6, -4.32, z + 3.02)), 11 if lod == 0 else 5, 0.45, _ice())
        m.lathe([(0.7, z), (0.7, z + 0.68), (0, z + 0.68)], S.dressed, n=10, smooth=False)
        cols.append(((-0.6, -0.6, z), (0.6, 0.6, z + 0.68)))
    end = L._hip(m, look, (0, 0), (2.0, 2.0), top + 2.0, 1.25, 2.1, lod, lift=0.55, horn=1.0, ball=True)
    if lod == 0:
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.lantern(m, (sx * 3.7, sy * 3.7, z + 2.75), r=0.26, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, end + 0.8)


def hot_spring(spec, lod=0):
    """A hot spring walled round with boulders: a changing shelter behind, towels on its rail and a tub for cold water. The
    steam is the game's."""
    look, m, rnd = _begin(spec, lod)
    S, cols, rock = L.Stones(), [], C._rockmat()
    sect._round(m, 6.6, -1.6, 0.12, S.face, lod, S.dressed)
    cols += sect._round_cols(6.6, -1.6, 0.12)

    def rim(a, out):  # the pool's uneven edge
        return (4.3 + out + 0.35 * math.sin(3 * a)) * math.cos(a), 0.6 + (3.4 + out + 0.3 * math.sin(2 * a + 1)) * math.sin(a)
    n = 22 if lod == 0 else 12
    v = [(0, 0.6, 0.36)] + [(*rim(2 * math.pi * k / n, 0), 0.36) for k in range(n)]
    m.add(v, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)], kit.painted('springWater', '#6fc3c4', scale=2, depth=0.06, rough=0.25), smooth=False, hint=(0, 0, 1))
    stones = 19 if lod < 2 else 10
    for k in range(stones):
        a = 2 * math.pi * k / stones
        if abs(a - math.pi * 1.5) < 0.3:
            continue  # the way in, over a low stone
        (x, y), s = rim(a, 0.4), rnd.uniform(0.55, 0.95)
        C._rock(m, rnd, (x, y, 0.05), (s, s * 0.85, rnd.uniform(0.5, 1.05)), rock)
        cols.append(((x - s * 0.7, y - s * 0.6, 0), (x + s * 0.7, y + s * 0.6, 0.8)))
    box = ((-1.1, -3.5, 0), (1.1, -2.75, 0.3))
    m.box(*box, S.dressed, skip=('bottom',))
    cols.append(box)
    y0 = 5.0
    for x in (-2.6, 2.6):
        for y in (y0 - 0.4, y0 + 1.2):
            m.box((x - 0.11, y - 0.11, 0), (x + 0.11, y + 0.11, 2.5), look.frame['Z'], skip=('bottom',))
            cols.append(((x - 0.12, y - 0.12, 0), (x + 0.12, y + 0.12, 2.5)))
    L._hip(m, look, (0, y0 + 0.4), (2.7, 0.9), 2.5, 0.8, 1.0, lod, lift=0.3, horn=0.7)
    m.box((-2.5, y0 + 1.1, 0.1), (2.5, y0 + 1.22, 2.3), look.wood['X'])
    m.box((-2.3, y0 + 0.55, 0.45), (2.3, y0 + 1.05, 0.55), look.wood['X'])
    cols += [((-2.5, y0 + 1.05, 0.1), (2.5, y0 + 1.27, 2.3)), ((-2.3, y0 + 0.5, 0.1), (2.3, y0 + 1.1, 0.55))]
    if lod == 0:
        m.strut((-2.5, y0 - 0.4, 1.5), (2.5, y0 - 0.4, 1.5), 0.06, 0.06, look.wood['X'])
        for k, c in enumerate(('#d8cdb2', '#7f9ab0', '#d8cdb2')):
            m.box((-1.6 + 1.1 * k, y0 - 0.46, 0.85), (-0.95 + 1.1 * k, y0 - 0.34, 1.55), G.dot(c))
        m.lathe([(0.34, 0.12), (0.42, 0.72), (0.36, 0.72), (0.34, 0.6), (0, 0.6)], look.wood['Z'], n=10, smooth=False, M=Matrix.Translation((3.5, y0 - 0.3, 0)))
        for s in (-1, 1):
            P.lantern(m, (s * 2.6, y0 - 0.75, 2.05), r=0.24, paper=kits.LANTERN_CREAM)
    return L._out(m, cols, 3.9)


# -- what the cold has kept ------------------------------------------------------------------------------------

def frozen_sage(spec, lod=0):
    """A stone figure sitting with its hands in its sleeves, grown into blue ice. Somebody sweeps the snow from the step in
    front of it."""
    _, m, rnd = _begin(spec, lod)
    S, cols, ice, rime = L.Stones(), [], _ice(), G.dot(RIME)
    for h, z in ((3.3, 0.3), (2.6, 0.62)):
        m.box((-h, -h, -1.4 if z < 0.4 else 0.2), (h, h, z), S.dressed, skip=('bottom',))
        cols.append(((-h, -h, -1.4), (h, h, z)))
    robe, skin, n = P.flat('#7f95a6', name='frostRobe', bands=True), P.flat('#a9bcc6', name='frostSkin', bands=True), 16 if lod == 0 else 9
    B, H = Matrix.Translation((0, 0.25, 0.62)) @ Matrix.Diagonal((1.15, 0.95, 1, 1)), Matrix.Translation((0, 0.12, 4.0))
    m.lathe([(1.75, 0), (1.85, 0.45), (1.5, 1.0), (1.05, 1.5), (0.98, 2.4), (0.82, 2.95), (0.3, 3.25), (0.26, 3.45)], robe, n=n, smooth=True, M=B)
    for s in (-1, 1):  # sleeves, meeting in the lap
        m.tube([((s * 0.95, 0.2, 3.35), 0.4), ((s * 1.2, -0.45, 2.5), 0.42), ((s * 0.35, -1.0, 2.0), 0.36)], robe, n=8 if lod == 0 else 5)
    m.lathe([(0, -0.1), (0.26, 0.02), (0.4, 0.35), (0.38, 0.68), (0.2, 0.92), (0, 0.97)], skin, n=n, smooth=True, M=H)
    m.lathe([(0.17, 0.92), (0.22, 1.08), (0.1, 1.25), (0, 1.28)], rime, n=8, smooth=True, M=H)
    if lod < 2:
        m.add([(-0.26, -0.22, 4.28), (0.26, -0.22, 4.28), (0.16, -0.5, 3.6), (0, -0.52, 3.0), (-0.16, -0.5, 3.6)], [(0, 1, 2, 3, 4)], rime, smooth=False, hint=(0, -1, 0.2))  # the beard, white with frost
        for s in (-1, 1):
            m.strut((s * 0.22, -0.275, 4.5), (s * 0.06, -0.3, 4.47), 0.03, 0.03, G.dot('#4f6a78'))
        m.lathe([(0.45, 0.3), (0.5, 0.62), (0.36, 0.7), (0, 0.66)], sect._bronze(), n=10, smooth=False, M=Matrix.Translation((0, -2.85, 0)))
        cols.append(((-0.5, -3.3, 0.3), (0.5, -2.4, 0.72)))
        _icicles(m, rnd, (-0.9, -0.62, 2.05), (0.9, -0.62, 2.05), 7, 0.5, ice)
    for x, y, tall, wide in ((-1.75, 0.5, 2.9, 1.7), (1.8, 0.35, 2.5, 1.6), (-1.1, 1.75, 3.9, 1.7), (0.7, 1.9, 4.5, 1.9), (1.7, 1.5, 3.3, 1.4), (-1.35, -1.15, 1.35, 1.2), (1.3, -1.2, 1.05, 1.1), (0, -1.55, 0.6, 1.3)):
        _shard(m, rnd, (x, y, 0.6), tall, wide, ice, lean=(0.05 if x > 0 else -0.05, 0.04))
    cols.append(((-2.3, -1.6, 0.5), (2.3, 2.5, 4.6)))
    if lod == 0:
        m.strut((2.2, -2.95, 0.34), (2.75, -2.5, 1.75), 0.05, 0.05, P.timber('#8a6238')['Z'])  # the broom
        m.lathe([(0.02, 0.5), (0.2, 0)], G.dot('#8a7a4a'), n=7, smooth=False, M=Matrix.Translation((2.16, -2.98, 0.32)))
    return L._out(m, cols, 5.4)


def thunder_pine(spec, lod=0):
    """A pine the lightning went down: split from crown to root in two halves that lean away from each other, black inside,
    and still blue along the crack."""
    _, m, rnd = _begin(spec, lod)
    bark, char, vein, cols = P.flat('#5a4c44', name='frostBark', bands=True), G.dot('#241f1b'), P.flat('#8fd4ff', name='frostSpark'), []
    rows, n = (7, 7) if lod == 0 else (4, 5)
    for s in (-1, 1):
        pts = []
        for j in range(rows + 1):
            t = j / rows
            r = (1.25 * (1 - t) ** 0.7 + 0.16) * (1.35 if j == 0 else 1)
            pts.append((r, s * (0.14 + 2.9 * t ** 1.5), 11.5 * t - (1.0 if j == 0 else 0) + (0.9 if s > 0 and j == rows else 0)))
        v, skin, flat = [], [], []
        for r, x, z in pts:  # half a trunk: round outside, flat in the break
            for i in range(n + 1):
                a = -math.pi / 2 + math.pi * i / n
                v.append((x + s * r * math.cos(a), r * math.sin(a) * 1.05, z))
        for j in range(rows):
            k = j * (n + 1)
            skin += [(k + i, k + i + 1, k + i + n + 2, k + i + n + 1) for i in range(n)]
            flat.append((k, k + n, k + 2 * n + 1, k + n + 1))
        m.add(v, skin, bark, smooth=False, hint=lambda c, q=s: Vector((q * 0.6, c.y, 0)))
        m.add(v, flat, char, smooth=False, hint=(-s, 0, 0.2))
        if lod < 2:
            for j in range(rows - 1):
                (r0, x0, z0), (r1, x1, z1) = pts[j], pts[j + 1]
                m.strut((x0 - s * 0.02, 0.3 * math.sin(j * 2.1) * r0, max(z0, 0)), (x1 - s * 0.02, 0.3 * math.sin((j + 1) * 2.1) * r1, z1), 0.07, 0.07, vein)
            for k in range(6 if lod == 0 else 3):  # what is left of the branches
                r, x, z = pts[2 + k % (rows - 2)]
                a, long = rnd.uniform(-1.1, 1.1), rnd.uniform(1.4, 3.2)
                d, p = Vector((s * math.cos(a), math.sin(a), rnd.uniform(-0.05, 0.35))), Vector((x + s * r * 0.8, r * 0.7 * math.sin(a), z))
                m.tube([(tuple(p), 0.2), (tuple(p + d * long * 0.55), 0.13), (tuple(p + d * long + Vector((0, 0, 0.35))), 0.03)], bark, n=5)
        cols.append(((min(0, s * 1.7), -1.2, -0.5), (max(0, s * 1.7), 1.2, 5.0)))
    for k in range(6):  # roots
        a = 2 * math.pi * (k + 0.3) / 6
        m.tube([((1.0 * math.cos(a), 1.0 * math.sin(a), 0.75), 0.34), ((2.0 * math.cos(a), 2.0 * math.sin(a), 0.2), 0.22), ((3.1 * math.cos(a + 0.2), 3.1 * math.sin(a + 0.2), -0.3), 0.07)], bark, n=5)
    if lod == 0:
        for k in range(14):  # splinters
            a, r = rnd.uniform(0, 6.28), rnd.uniform(2.2, 4.0)
            x, y = r * math.cos(a), r * math.sin(a)
            m.strut((x, y, 0.06), (x + rnd.uniform(-0.8, 0.8), y + rnd.uniform(-0.8, 0.8), 0.1), 0.1, 0.07, char if k % 3 else bark)
    return L._out(m, cols, 12.4)


def blank_stele(spec, lod=0):
    """A tall stele on the top of the pass, dressed, polished and framed, and never written on. Lightning has struck its cap
    so often that the stone there is glass."""
    _, m, rnd = _begin(spec, lod)
    S, cols, face = L.Stones(), [], P.flat('#b9c6cf', name='frostStele', bands=True)
    for h, z in ((3.2, 0.35), (2.6, 0.75), (2.0, 1.15)):
        box = ((-h, -h * 0.8, -1.6 if z < 0.4 else 0.2), (h, h * 0.8, z))
        m.box(*box, S.dressed, skip=('bottom',))
        cols.append(box)
    m.taper((0, 0), 1.15, 1.95, (2.9, 1.5), (2.6, 1.25), S.face)
    m.taper((0, 0), 1.95, 7.0, (2.0, 0.7), (1.86, 0.6), face)
    m.box((-1.25, -0.5, 7.0), (1.25, 0.5, 7.85), S.dressed)
    m.lathe([(1.0, 0), (0.75, 0.45), (0.25, 0.8), (0, 0.95)], G.dot('#4f6a78'), n=9, smooth=False, M=Matrix.Translation((0, 0, 7.85)) @ Matrix.Diagonal((1.15, 0.5, 1, 1)))
    cols.append(((-1.35, -0.75, 1), (1.35, 0.75, 8.6)))
    if lod < 2:
        for s in (-1, 1):
            for x in (-0.86, 0.86):
                m.box((x - 0.05, s * 0.36 - 0.03, 2.1), (x + 0.05, s * 0.36 + 0.03, 6.8), S.dressed)
            for k in range(5):  # clouds on the cap
                m.lathe([(0.17, 0), (0.1, 0.05), (0, 0.06)], face, n=8, smooth=False, M=Matrix.Translation((-0.9 + 0.45 * k, s * 0.5, 7.4 + 0.1 * (k % 2))) @ Matrix.Rotation(s * -math.pi / 2, 4, 'X'))
    if lod == 0:
        _icicles(m, rnd, (-1.2, -0.52, 7.0), (1.2, -0.52, 7.0), 9, 0.4, _ice())
        for k in range(8):
            a = rnd.uniform(0, 6.28)
            C._rock(m, rnd, (3.4 * math.cos(a), 2.8 * math.sin(a), 0.0), (rnd.uniform(0.2, 0.5), rnd.uniform(0.2, 0.45), rnd.uniform(0.12, 0.35)), C._rockmat())
    return L._out(m, cols, 8.8)


def frozen_bell(spec, lod=0):
    """A bronze bell the lake took, and gave back half way: it stands tilted in the ice, its crown out in the air. The ice
    has broken in plates round it and frozen again."""
    _, m, rnd = _begin(spec, lod)
    ice, bronze, cols, n = _ice(), P.flat('#4f7a6a', name='frostBronze', bands=True), [], 20 if lod == 0 else 10
    T = Matrix.Translation((0, 0.1, -0.75)) @ Matrix.Rotation(0.34, 4, 'Y') @ Matrix.Rotation(-0.16, 4, 'X')
    m.lathe([(1.35, 0), (1.38, 0.15), (1.2, 0.35), (1.1, 1.3), (1.0, 1.9), (0.72, 2.3), (0.3, 2.45), (0, 2.46)], bronze, n=n, smooth=True, M=T)
    for z, r in ((1.0, 1.14), (1.7, 1.04)):
        m.lathe([(r, z - 0.05), (r + 0.05, z), (r, z + 0.05)], bronze, n=n, smooth=False, M=T)
    if lod < 2:
        m.tube([(tuple(T @ Vector((0.42 * math.cos(math.pi * k / 8), 0, 2.4 + 0.45 * math.sin(math.pi * k / 8)))), 0.09) for k in range(9)], bronze, n=6)
    _ring_at(m, (0, 0, 0.03), 2.1, G.dot('#2f5f70'), n=14)  # clear ice, and the dark under it
    plates = 9 if lod < 2 else 5
    for k in range(plates):
        a, r = 2 * math.pi * k / plates + rnd.uniform(-0.15, 0.15), rnd.uniform(1.75, 2.35)
        w, d = rnd.uniform(0.45, 0.85), rnd.uniform(0.5, 0.95)
        m.box((-w, -d, -0.12), (w, d, 0.13), ice, M=Matrix.Translation((r * math.cos(a), r * math.sin(a), 0.0)) @ kit.rot_z(math.degrees(a)) @ Matrix.Rotation(-rnd.uniform(0.15, 0.6), 4, 'Y'))
    cols += [((-1.3, -1.2, -0.5), (1.6, 1.3, 1.75)), ((-2.2, -2.2, -0.5), (2.2, 2.2, 0.22))]
    if lod == 0:
        line = G.dot(RIME)
        for k in range(11):  # cracks running out
            a, r, p = 2 * math.pi * k / 11 + 0.2, 2.2, None
            for j in range(3):
                q = (r * math.cos(a), r * math.sin(a), 0.03)
                if p is not None:
                    m.strut(p, q, 0.045, 0.02, line)
                p, r, a = q, r + rnd.uniform(0.6, 0.85), a + rnd.uniform(-0.16, 0.16)
    return L._out(m, cols, 1.9)


def ice_den(spec, lod=0):
    """The den above the last cairn: a mouth in the rock hung with ice as long as a spear, bones at the sill, and the dark
    going back further than it looks."""
    _, m, rnd = _begin(spec, lod)
    rock, ice, cols = C._rockmat(), _ice(), []
    r, n, teeth = 3.3, 11 if lod < 2 else 7, 15 if lod == 0 else 7
    for k in range(n):  # an arch of boulders, two deep
        a = math.pi * k / (n - 1)
        for deep in range(2 if lod < 2 else 1):
            s = rnd.uniform(1.15, 1.6)
            C._rock(m, rnd, ((r + 0.9) * math.cos(a), 0.4 + 2.6 * deep, (r + 0.55) * math.sin(a) - 0.5), (s * 1.1, s * 1.35, s), rock)
    for x, y, z, s in ((-4.8, 2.2, -0.4, 2.2), (4.9, 2.4, -0.5, 2.4), (0, 4.6, 2.2, 3.1), (-3.0, 4.6, 0.6, 2.8), (3.1, 4.7, 0.5, 2.8), (0, 3.2, 3.9, 2.1)):
        C._rock(m, rnd, (x, y, z), (s * 1.15, s, s), rock)
    m.lathe([(r + 0.3, -0.9), (r + 0.2, 1.2), (r * 0.72, 3.0), (0.4, 3.75), (0, 3.8)], G.dot('#1c1822'), n=14, smooth=True, M=Matrix.Translation((0, 2.2, 0)) @ Matrix.Diagonal((1, 0.75, 1, 1)), hint=lambda c: Vector((-c.x, 2.2 - c.y, -0.4)))
    m.box((-3.2, -1.4, -1.0), (3.2, 4.0, 0.06), G.dot('#8a8f94'), skip=('bottom',))
    cols += [((-6.4, -0.8, -0.8), (-2.6, 5.5, 4.6)), ((2.6, -0.8, -0.8), (6.5, 5.5, 4.6)), ((-2.6, 3.6, -0.8), (2.6, 6.5, 5.0)), ((-2.6, -0.9, 3.0), (2.6, 4.0, 5.4)), ((-3.2, -1.4, -1.0), (3.2, 4.0, 0.06))]
    for k in range(teeth):
        a = math.pi * (0.1 + 0.8 * (k + 0.5) / teeth)
        h = rnd.uniform(0.5, 1.9) * (0.6 + 0.7 * math.sin(a))
        m.lathe([(0, -h), (0.07, -h * 0.5), (0.2, 0.15)], ice, n=6, smooth=False, M=Matrix.Translation(((r - 0.1) * math.cos(a), -0.55 + rnd.uniform(0, 0.8), (r - 0.05) * math.sin(a) - 0.35)))
    for x, tall in ((-2.75, 1.5), (2.8, 1.1), (-3.5, 0.8)):
        _shard(m, rnd, (x, -1.0, 0), tall, 0.9, ice, lean=(0.1 if x < 0 else -0.1, 0))
    if lod == 0:
        bone = G.dot('#d8d2c2')
        for k in range(9):
            x, y, a = rnd.uniform(-2.2, 2.2), rnd.uniform(-1.2, 0.6), rnd.uniform(0, 3.14)
            m.strut((x, y, 0.1), (x + 0.6 * math.cos(a), y + 0.6 * math.sin(a), 0.13), 0.07, 0.06, bone)
        for k in range(5):
            m.tube([((1.2 + 0.22 * k, 0.9, 0.1), 0.05), ((1.2 + 0.22 * k, 0.65, 0.65), 0.045), ((1.2 + 0.22 * k, 0.15, 0.75), 0.03)], bone, n=4)
    return L._out(m, cols, 6.6)


BUILDINGS = [
    ('bellTemple', 34.0, 46.0, {'land': 'bellTemple'}),
    ('starTerrace', 24.0, 25.0, {'land': 'starTerrace'}),
    ('frostGate', 15.0, 3.0, {'land': 'frostGate'}),
    ('icePavilion', 11.0, 13.0, {'land': 'icePavilion'}),
    ('hotSpring', 14.0, 14.0, {'land': 'hotSpring'}),
    ('frozenSage', 7.0, 7.0, {'land': 'frozenSage'}),
    ('thunderPine', 8.0, 8.0, {'land': 'thunderPine'}),
    ('blankStele', 7.0, 6.0, {'land': 'blankStele'}),
    ('frozenBell', 8.0, 8.0, {'land': 'frozenBell'}),
    ('iceDen', 13.0, 11.0, {'land': 'iceDen'}),
]
L.RECIPES.update({'bellTemple': bell_temple, 'starTerrace': star_terrace, 'frostGate': frost_gate, 'icePavilion': ice_pavilion, 'hotSpring': hot_spring, 'frozenSage': frozen_sage,
                  'thunderPine': thunder_pine, 'blankStele': blank_stele, 'frozenBell': frozen_bell, 'iceDen': ice_den})
