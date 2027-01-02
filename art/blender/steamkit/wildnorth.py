"""What the new places of the Valley of Wailing Souls, Frostpeak and Cloudpiercer need (shared/world/places.json, group 1): the rope
lifts up the cliffs, the Star Needle's round house and its brass ring, robes on poles, a paper umbrella, the roc's nest, the kite
ramp, a sled hung with bells, the officials who kneel before the Ghost King's door, and the holds up the Needle Ladder. The ropework
here (rope, wheel, drum, drum stand) is what the ferries and the basket lift of wildmire.py are worked with too.

A set of its own (--set wildnorth). What moves is a model of its own, made round the point it turns on or hangs from; where it goes on
the thing that stays is in that one's sockets, `points`: name, x, y, z and the way it faces in degrees.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground.
"""
import math

from mathutils import Matrix, Vector

import country as C
import gathering as G
import kit
import kits
import landmarks as L
import memorial
import parts as P
from soul import _begin as _start

UP = Vector((0, 0, 1))
TAU = math.tau
WOOD, OLD, DARK, PALE = '#74614c', '#584a40', '#3d3730', '#96673a'  # weathered deal, timber nobody oils, tarred posts, new wood
ROPE, HEMP, IRON, BRASS, BRONZE, VERDI = '#a08a5e', '#b39a6a', '#3b3a38', '#c9a13c', '#7a6a42', '#5f8a78'
SLATE, WORN, CRACK, MOSS = '#5f5a6b', '#8b8596', '#413c4c', '#5c6a58'  # the valley's stone (soul.py)
SNOW, BARK, SAWN = '#e8eef0', '#6a5847', '#b98f5c'


# -- what everything here is made with ------------------------------------------------------------------------------------------

def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    return look, m, rnd, []


def _pt(name, at, face=0):
    return dict(zip(('x', 'y', 'z'), (round(float(v), 3) for v in at)), name=name, face=face)


def _aim(a, b):
    """A frame at a, its Z along the way to b."""
    a, b = Vector(a), Vector(b)
    return Matrix.Translation(a) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()


def ropemat():
    return P.flat(ROPE, name='wildRope')


def iron():
    return P.flat(IRON, name='wildIron')


def rope(m, a, b, r=0.03, sag=0.0, lod=0, mat=None):
    """A rope from a to b, hanging `sag` in the middle."""
    a, b = Vector(a), Vector(b)
    k = (8, 5, 3)[lod] if sag else 1
    m.tube([(tuple(a.lerp(b, i / k) - UP * (4 * sag * (i / k) * (1 - i / k))), r) for i in range(k + 1)], mat or ropemat(), n=(5, 4, 3)[lod], side_ref=(0.31, 0.9, 0.2), cap_start=True, cap_end=True)


def lash(m, a, b, r, lod=0, mat=None):
    """Turns of cord round a post of radius r, from a to b along it."""
    if lod:
        return
    a, b = Vector(a), Vector(b)
    long_ = (b - a).length
    n = max(2, round(long_ / 0.045))
    prof = [(r * 0.9, 0)] + [q for k in range(n) for q in ((r + 0.022, long_ * (k + 0.5) / n), (r + 0.006, long_ * (k + 1) / n))] + [(r * 0.9, long_)]
    m.lathe(prof, mat or P.flat(HEMP, name='wildHemp'), n=8, M=_aim(a, b))


def coil(m, at, r, turns=4, lod=0, thick=0.03):
    """A rope laid down in a coil."""
    if lod == 2:
        return
    x, y, z = at
    if lod == 1:
        m.lathe([(r * 0.5, z), (r + thick, z), (r, z + turns * thick * 1.4), (r * 0.5, z + turns * thick * 1.4)], ropemat(), n=8, smooth=False, loop=True, M=Matrix.Translation((x, y, 0)))
        return
    k = turns * 12
    m.tube([((x + (r - thick * 0.7 * (i // 24)) * math.cos(TAU * i / 12), y + (r - thick * 0.7 * (i // 24)) * math.sin(TAU * i / 12), z + thick + thick * 1.7 * i / 12), thick) for i in range(k + 1)], ropemat(), n=5, cap_start=True, cap_end=True)


def boards(m, rnd, lo, hi, z, mat, lod, along='X', w=0.28, thick=0.07, ragged=0.05):
    """A floor of boards that run `along` X or Y, its top at z: near by each board is its own; from further off, one slab."""
    (x0, y0), (x1, y1) = lo, hi
    if lod:
        m.box((x0, y0, z - thick), (x1, y1, z), mat[along])
        return
    a, b = (y0, y1) if along == 'X' else (x0, x1)
    n = max(1, round((b - a) / w))
    for k in range(n):
        p, q = a + (b - a) * k / n + 0.006, a + (b - a) * (k + 1) / n - 0.006
        e0, e1, top = rnd.uniform(-ragged, ragged), rnd.uniform(-ragged, ragged), z - rnd.uniform(0, 0.012)
        if along == 'X':
            m.box((x0 - e0, p, z - thick), (x1 + e1, q, top), mat['X'])
        else:
            m.box((p, y0 - e0, z - thick), (q, y1 + e1, top), mat['Y'])


def log(m, rnd, a, b, r, lod, bark=None, sawn=True, r1=None, bend=0.0, n=9):
    """A trunk lying from a to b, thinner toward b, its ends sawn pale."""
    a, b, r1 = Vector(a), Vector(b), r1 or r * 0.8
    side = (b - a).cross(UP).normalized() * bend if bend else Vector()
    k = 4 if bend and lod == 0 else 1
    n = (n, 6, 4)[lod]
    pts = [a.lerp(b, i / k) + side * math.sin(math.pi * i / k) for i in range(k + 1)]
    m.tube([(tuple(p), r + (r1 - r) * i / k) for i, p in enumerate(pts)], bark or P.flat(BARK, name='wildBark', bands=True), n=n, smooth=lod == 0, side_ref=(0.2, 0.3, 0.9))
    cut = P.flat(SAWN, name='wildSawn')
    for p, q, rad in ((pts[0], pts[1], r), (pts[-1], pts[-2], r1)):
        way = (p - q).normalized()
        m.lathe([(rad, 0), (0, 0.012 if sawn else 0.25)], cut, n=n, smooth=False, M=_aim(p, p + way), hint=tuple(Vector((0, 0, 1))))


def post(m, cols, at, r, z0, z1, mat, lod, square=False):
    x, y = at
    if square:
        m.box((x - r, y - r, z0), (x + r, y + r, z1), mat['Z'], skip=('bottom',))
    else:
        m.lathe([(r * 1.06, z0), (r, z0 + (z1 - z0) * 0.5), (r * 0.94, z1), (0, z1 + 0.012)], mat['Z'], n=(9, 6, 4)[lod], smooth=lod == 0, sharp_rings=(2,), M=Matrix.Translation((x, y, 0)))
    if cols is not None:
        cols.append(((x - r, y - r, z0), (x + r, y + r, z1)))


def rail(m, cols, a, b, z, wood, lod, high=0.95, every=1.5):
    """Posts and two round rails, pegged: what keeps one from the drop."""
    a, b = Vector((*a, 0)), Vector((*b, 0))
    n = max(1, round((b - a).length / every))
    ax = 'X' if abs(b.x - a.x) > abs(b.y - a.y) else 'Y'
    if lod < 2:
        for k in range(n + 1):
            p = a.lerp(b, k / n)
            m.box((p.x - 0.055, p.y - 0.055, z - 0.02), (p.x + 0.055, p.y + 0.055, z + high + 0.07), wood['Z'], skip=('bottom',))
        for h, r in ((high, 0.042), (high * 0.5, 0.032)):
            P.pole(m, tuple(a + UP * (z + h)), tuple(b + UP * (z + h)), r, wood[ax], n=6 if lod == 0 else 4)
    if cols is not None:
        cols.append(((min(a.x, b.x) - 0.06, min(a.y, b.y) - 0.06, z), (max(a.x, b.x) + 0.06, max(a.y, b.y) + 0.06, z + high)))


def board_roof(m, rnd, half, top, z0, z1, lod, at=(0, 0), turn=0, stones=True):
    """A roof of boards in courses with stones laid on it, as they are made where the wind is."""
    mats = P.plain_mats(WOOD, under=OLD, fascia=OLD, name='wildShingle', depth=0.22)
    P.roof(m, half, top, z0, z1, mats, sides='FB' if top[1] < 0.01 else 'FBLR', at=at, turn=turn, lift=0, curve=1.0, cover='courses', courses=(6, 3, 1)[lod], step=(0.045, 0.045, 0.0)[lod], ridge_r=0.07, thick=0.05, horns=False)
    if stones and lod < 2:
        M = Matrix.Translation((*at, 0)) @ kit.rot_z(turn)
        for s in (-1, 1):  # a pole along each slope, and the stones it holds up
            t = 0.52
            y, z = s * half[1] * t, z1 + (z0 - z1) * t
            P.pole(m, tuple(M @ Vector((-half[0] * 0.94, y + s * 0.13, z + 0.07))), tuple(M @ Vector((half[0] * 0.94, y + s * 0.13, z + 0.07))), 0.045, P.timber(OLD)['X'], n=5)
            for k in range(5 if lod == 0 else 3):
                x = half[0] * (-0.78 + 1.56 * k / (4 if lod == 0 else 2)) + rnd.uniform(-0.15, 0.15)
                C._rock(m, rnd, tuple(M @ Vector((x, y - s * 0.06, z + 0.17))), (rnd.uniform(0.15, 0.22), rnd.uniform(0.13, 0.17), 0.12), C._rockmat())


# -- ropework: one rope, one wheel and one drum for every lift and ferry ------------------------------------------------------------

def rope_length(spec, lod=0):
    """Ten metres of laid rope, hanging from its top: three strands, one turn in a hand and a half. Made to be put end to end, stretched or
    laid level: it looks the same at both ends."""
    _, m, _, _ = _begin(spec, lod)
    r, long_ = spec.get('r', 0.034), 10.0
    if lod:
        m.tube([((0, 0, 0), r), ((0, 0, -long_), r)], ropemat(), n=5 if lod == 1 else 3, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
        return L._out(m, [], 0)
    rows, turns, n = 120, 25, 6
    v = []
    for k in range(rows + 1):
        a0 = TAU * turns * k / rows / 3 * 1.0
        for i in range(n):
            q = r if i % 2 == 0 else r * 0.7
            a = a0 + TAU * i / n
            v.append((q * math.cos(a), q * math.sin(a), -long_ * k / rows))
    f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(rows) for i in range(n)]
    m.add(v, f, ropemat(), smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    for z, h in ((0, 1), (-long_, -1)):
        m.lathe([(r * 0.8, z), (0, z)], ropemat(), n=6, smooth=False, hint=(0, 0, h))
    return L._out(m, [], 0)


def rope_wheel(m, spec):
    """The wheel a rope runs over, 1.5 m across: elm, shod with iron, its groove polished. It turns about X, through its middle."""
    wood, r = P.timber(PALE), 0.75
    M = Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(r - 0.2, -0.075), (r, -0.085), (r, -0.05), (r - 0.07, -0.02), (r - 0.07, 0.02), (r, 0.05), (r, 0.085), (r - 0.2, 0.075)], wood['X'], n=24, smooth=False, loop=True, M=M)
    m.lathe([(r - 0.069, -0.021), (r - 0.062, 0), (r - 0.069, 0.021)], P.flat('#8d8a86', name='wildShine'), n=24, M=M, hint=lambda c: Vector((0, c.y, c.z)))
    for s in (-1, 1):
        m.lathe([(r - 0.04, s * 0.08), (r + 0.012, s * 0.088), (r + 0.012, s * 0.052), (r - 0.02, s * 0.05)], iron(), n=24, smooth=False, loop=True, M=M)
    m.lathe([(0, -0.17), (0.13, -0.17), (0.17, -0.09), (0.17, 0.09), (0.13, 0.17), (0, 0.17)], wood['X'], n=10, smooth=False, M=M)
    m.lathe([(0, -0.26), (0.055, -0.26), (0.055, 0.26), (0, 0.26)], iron(), n=8, smooth=False, M=M)
    for k in range(6):
        T = Matrix.Rotation(TAU * k / 6, 4, 'X')
        m.box((-0.045, -0.055, 0.14), (0.045, 0.055, r - 0.17), wood['Z'], M=T)
        m.box((-0.06, -0.035, r - 0.27), (0.06, 0.035, r - 0.19), iron(), M=T)


def rope_drum(m, spec):
    """The drum a rope is wound on: a trunk 2 m long with a wheel of spokes at each end to haul round by. It turns about X, through its
    middle; its stand is dressed in wherever it stands (`drumStand`)."""
    wood, dark, wear = P.timber(PALE), P.timber('#6f4827'), P.flat('#a47c4c', name='wildHandled')
    M = Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -1.0), (0.24, -1.0), (0.24, 1.0), (0, 1.0)], wood['X'], n=14, smooth=True, sharp_rings=True, M=M)
    n = 16  # the turns that are on it now, a little uneven
    prof = [(0.235, -0.5)] + [q for k in range(n) for q in ((0.3 if k % 5 else 0.31, -0.5 + (k + 0.5) / n), (0.262, -0.5 + (k + 1) / n))]
    m.lathe(prof, ropemat(), n=14, M=M)
    m.lathe([(0, -1.34), (0.07, -1.34), (0.07, 1.34), (0, 1.34)], iron(), n=8, smooth=False, M=M)
    for s in (-1, 1):
        for x in (0.62, 0.99):  # iron hoops
            m.lathe([(0.23, s * x - 0.03), (0.256, s * x - 0.03), (0.256, s * x + 0.03), (0.23, s * x + 0.03)], iron(), n=14, smooth=False, loop=True, M=M)
        for k in range(6):
            T = Matrix.Translation((s * 0.8, 0, 0)) @ Matrix.Rotation(TAU * k / 6 + (0.3 if s > 0 else 0), 4, 'X')
            m.lathe([(0.045, 0.1), (0.036, 0.72)], dark['Z'], n=6, M=T)
            m.lathe([(0.037, 0.72), (0.041, 0.86), (0.036, 1.02), (0, 1.04)], wear, n=6, M=T)


def _drum_stand(m, cols, at, lod, wood, high=1.15):
    """The two trestles a rope drum turns in, its middle over `at`. Returns the point of the drum."""
    x0, y0, z0 = at
    for s in (-1, 1):
        x = x0 + s * 1.2
        for e in (-1, 1):
            m.strut((x, y0 + e * 0.55, z0 + 0.05), (x, y0 + e * 0.05, z0 + high), 0.14, 0.12, wood['Z'])
        m.box((x - 0.09, y0 - 0.75, z0), (x + 0.09, y0 + 0.75, z0 + 0.13), wood['Y'])
        if lod < 2:
            m.box((x - 0.085, y0 - 0.17, z0 + high - 0.12), (x + 0.085, y0 + 0.17, z0 + high + 0.02), wood['Y'])
            m.box((x - 0.075, y0 - 0.32, z0 + 0.5), (x + 0.075, y0 + 0.32, z0 + 0.6), wood['Y'])
        if lod == 0:
            for e in (-1, 1):
                m.box((x - 0.05, y0 + e * 0.115 - 0.03, z0 + high), (x + 0.05, y0 + e * 0.115 + 0.03, z0 + high + 0.17), iron())
            m.box((x - 0.05, y0 - 0.15, z0 + high + 0.14), (x + 0.05, y0 + 0.15, z0 + high + 0.18), iron())
        cols.append(((x - 0.1, y0 - 0.6, z0), (x + 0.1, y0 + 0.6, z0 + high + 0.1)))
    cols.append(((x0 - 1.0, y0 - 0.4, z0 + 0.6), (x0 + 1.0, y0 + 0.4, z0 + high + 0.35)))
    return (x0, y0, z0 + high + 0.075)


def drum_stand(spec, lod=0):
    """A rope drum's stand by itself, pegged down on two sleepers with a coil beside it: at a ferry, or under a basket."""
    _, m, rnd, cols = _begin(spec, lod)
    wood = P.timber(OLD)
    for s in (-1, 1):
        m.box((-1.75, s * 0.52 - 0.13, -0.35), (1.75, s * 0.52 + 0.13, 0.1), wood['X'], skip=('bottom',))
    drum = _drum_stand(m, cols, (0, 0, 0.1), lod, wood)
    cols.append(((-1.75, -0.65, -0.35), (1.75, 0.65, 0.1)))
    if lod < 2:
        for s in (-1, 1):
            for e in (-1, 1):
                m.lathe([(0.05, -0.5), (0.045, 0.26), (0, 0.3)], wood['Z'], n=6, M=Matrix.Translation((s * 1.6, e * 0.69, 0)))
        coil(m, (0.35, 1.15, 0.0), 0.34, 5, lod)
    return L._out(m, cols, 1.5, points=[_pt('drum', drum), _pt('stand', (0, 1.3, 0), 0), _pt('stand1', (0, -1.3, 0), 180)])


# -- Lowcloud Landing: the lift ----------------------------------------------------------------------------------------------------

def lift_head(spec, lod=0):
    """The top of the lift: a deck built out over the cliff with two wells in it, a frame over them with the two wheels one rope runs across, and behind,
    under boards and stones, the water: a tank, and five barrels to put in whichever basket is up. Nobody turns anything. One goes up because the other
    comes down. The cliff's edge is at y 0; -Y is the drop."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, old, dark, z, W2 = P.timber(WOOD), P.timber(OLD), P.timber('#6f4827'), 0.5, 3.85
    for x in (-3.5, -1.75, 0, 1.75, 3.5):  # the beams the whole thing hangs on
        out = x in (-3.5, 0, 3.5)
        m.box((x - 0.15, -3.62 if out else 0.3, z - 0.42), (x + 0.15, 5.5, z - 0.08), old['Y'])
        if out:
            m.strut((x, -3.1, z - 0.4), (x, 0.75, z - 4.6), 0.24, 0.26, old['Z'])
            m.strut((x, -1.3, z - 0.4), (x, 0.7, z - 2.7), 0.18, 0.2, old['Z'])
        for y in (1.6, 5.0):
            m.box((x - 0.19, y - 0.19, -1.3), (x + 0.19, y + 0.19, z - 0.42), old['Z'], skip=('bottom', 'top'))
    if lod < 2:
        for y in (-3.45, -0.45):
            m.box((-W2, y - 0.12, z - 0.62), (W2, y + 0.12, z - 0.4), old['X'])
        for y in (1.2, 3.2, 5.2):
            m.box((-W2, y - 0.1, z - 0.6), (W2, y + 0.1, z - 0.41), old['X'])
    floor = [((-W2, -0.62), (W2, 5.5), 'X'), ((-W2, -3.7), (-3.05, -0.63), 'Y'), ((-0.45, -3.7), (0.45, -0.63), 'Y'), ((3.05, -3.7), (W2, -0.63), 'Y'), ((-3.04, -3.7), (-0.46, -3.25), 'X'), ((0.46, -3.7), (3.04, -3.25), 'X')]
    for lo, hi, way in floor:
        boards(m, rnd, lo, hi, z, wood, lod, way, ragged=0.04 if way == 'X' and hi[1] > 0 else 0.0)
        cols.append(((*lo, z - 0.4), (*hi, z)))
    for k in range(2):  # up from the ground
        box = ((-1.3, 5.5 + 0.34 * k, -0.6), (1.3, 5.84 + 0.34 * k, z - 0.17 * (k + 1)))
        m.box(*box, old['X'], skip=('bottom',))
        cols.append(box)
    for x, y in [(sx * 3.45, y) for sx in (-1, 1) for y in (-3.42, -0.4, 1.4, 5.1)] + [(0, -3.42)]:
        post(m, cols, (x, y), 0.13, z - 0.1, 5.95, dark, lod, square=True)
        if lod < 2 and x:
            for e in (-1, 1):
                m.strut((x, y, 5.05), (x, y + e * 0.72, 5.95), 0.085, 0.085, dark['Z'])
    for y in (-3.42, -0.4, 1.4, 5.1):
        m.box((-3.75, y - 0.11, 5.93), (3.75, y + 0.11, 6.16), dark['X'])
    for x in (-3.45, 3.45):
        m.box((x - 0.1, -3.95, 6.14), (x + 0.1, 5.75, 6.36), dark['Y'])
        if lod < 2:
            m.box((x - 0.08, -3.42, 2.95), (x + 0.08, -0.4, 3.11), dark['Y'])
            m.strut((x, -3.42, 3.1), (x, -0.55, 4.9), 0.1, 0.1, dark['Z'])
    for y in (-2.22, -1.68):  # the pair of beams the wheels lie between
        m.box((-3.45, y - 0.09, 5.86), (3.45, y + 0.09, 6.14), dark['X'])
    for x in (-1.05, 1.05):
        if lod < 2:
            for y in (-2.22, -1.68):
                m.box((x - 0.12, y - 0.1, 6.12), (x + 0.12, y + 0.1, 6.32), old['X'])
    rope(m, (-1.05, -1.95, 6.92), (1.05, -1.95, 6.92), 0.034, 0, lod)
    board_roof(m, rnd, (5.15, 4.5), (5.15, 0.0), 6.18, 8.6, lod, at=(0, 0.85), turn=90)
    under = [(-3.55, 6.36), (3.55, 6.36), (0, 8.3)]
    for y in (-3.42, 5.1):  # the ends of the roof, boarded
        m.add([(x, y - 0.03, zz) for x, zz in under] + [(x, y + 0.03, zz) for x, zz in under], [(0, 1, 2), (3, 4, 5)], old['Z'], smooth=False, hint=lambda c, y=y: (0, c.y - y, 0))
    if lod == 0:  # the weather side is boarded up to a head's height
        for k in range(15):
            y = 1.54 + k * 0.23
            m.box((-3.5, y, z - 0.02), (-3.42, y + 0.22, z + 2.35 + rnd.uniform(-0.09, 0.05)), old['Z'], skip=('bottom',))
    else:
        m.box((-3.5, 1.52, z), (-3.42, 4.98, z + 2.35), old['Z'], skip=('bottom',))
    m.box((-3.41, 1.52, z + 1.9), (-3.31, 4.98, z + 2.04), dark['Y'])
    cols.append(((-3.53, 1.52, z), (-3.33, 4.98, z + 2.35)))
    rail(m, cols, (3.74, -0.5), (3.74, 5.4), z, old, lod)
    rail(m, cols, (-3.74, -0.5), (-3.74, 1.3), z, old, lod, every=1.7)
    for s in (-1, 1):
        rail(m, cols, (s * 3.76, -3.6), (s * 3.76, -0.6), z, old, lod)
        rail(m, cols, (s * 1.4, 5.42), (s * 3.6, 5.42), z, old, lod)
        rail(m, cols, (s * 0.36, -3.2), (s * 0.36, -0.75), z, old, lod)
        cols.append(((s * 3.08 - 0.05, -3.25, z), (s * 3.08 + 0.05, -0.7, z + 0.95)))
    rail(m, cols, (-3.7, -3.62), (3.7, -3.62), z, old, lod, every=1.8)
    points = [_pt('wheel0', (-1.05, -1.95, 6.22), 90), _pt('wheel1', (1.05, -1.95, 6.22), 90), _pt('car0Top', (-1.75, -1.95, z)), _pt('car1Top', (1.75, -1.95, z)), _pt('rope0', (-1.75, -1.95, 6.22)), _pt('rope1', (1.75, -1.95, 6.22)),
              _pt('stand', (0, 0.6, z), 180), _pt('crew0', (-1.75, 0.2, z)), _pt('crew1', (1.4, 2.6, z)), _pt('bell', (0, -0.62, 2.9)), _pt('lean', (0, -3.0, z))]
    iron_ = iron()
    if lod < 2:
        m.strut((0, -0.4, 5.93), (0, -0.4, 3.1), 0.05, 0.05, iron_)
        m.strut((0, -0.36, 3.1), (0, -0.74, 3.1), 0.05, 0.05, iron_)
        L._bell(m, (0, -0.66, 3.08), 0.13)
        rope(m, (0, -0.66, 2.8), (0, -0.66, 1.9), 0.012, 0, lod)
        for k in range(5):  # the barrels: a grown body is one and a half
            x, y = -2.85 + 0.72 * (k % 3), 4.55 - 0.74 * (k // 3)
            P.barrel(m, wood['Z'], iron_, 0.33, 0.82, M=Matrix.Translation((x, y, z)))
        m.lathe([(0.95, 0), (1.02, 0.85), (0.94, 0.85), (0.9, 0.62), (0, 0.62)], wood['Z'], n=16 if lod == 0 else 9, smooth=False, M=Matrix.Translation((2.3, 4.0, z)))
        m.lathe([(0.905, 0.66), (0, 0.66)], P.flat('#6f8a90', name='wildWater'), n=16 if lod == 0 else 9, smooth=False, M=Matrix.Translation((2.3, 4.0, z)), hint=(0, 0, 1))
        for h in (0.2, 0.6):
            m.lathe([(0.98 + 0.08 * h, h - 0.03), (1.0 + 0.08 * h, h - 0.03), (1.0 + 0.08 * h, h + 0.03), (0.98 + 0.08 * h, h + 0.03)], iron_, n=16 if lod == 0 else 9, smooth=False, loop=True, M=Matrix.Translation((2.3, 4.0, z)))
        P.pole(m, (1.6, 3.6, z + 0.5), (1.2, 3.2, z + 1.35), 0.02, wood['Z'], n=5)
        coil(m, (2.9, 1.5, z), 0.36, 5, lod)
        P.lantern(m, (0.0, 1.4, 5.9), r=0.2, paper=kits.LANTERN_CREAM)
    cols += [((-3.2, 3.45, z), (-1.1, 4.95, z + 0.82)), ((1.4, 3.1, z), (3.2, 4.9, z + 0.85))]
    return L._out(m, cols, 8.7, points=points)


def lift_foot(spec, lod=0):
    """The lift's lower end, on the quay: a deck with two wells the baskets come down into on straw, guide posts to catch them when they swing, a bell to say
    one is loaded, and a bench for whoever is making up their mind. The cliff is behind it, at +Y."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, old, dark, z, W2 = P.timber(WOOD), P.timber(OLD), P.timber('#6f4827'), 0.5, 3.85
    for x in (-3.5, 0, 3.5):
        m.box((x - 0.14, -3.6, z - 0.38), (x + 0.14, 2.0, z - 0.08), old['Y'])
        for y in (-3.2, -1.55, 1.7):
            m.lathe([(0.17, -2.2), (0.15, z - 0.36)], old['Z'], n=(7, 5, 4)[lod], M=Matrix.Translation((x, y, 0)))
    floor = [((-W2, -3.8), (W2, -1.31), 'X'), ((-W2, -1.3), (-3.05, 1.35), 'Y'), ((-0.45, -1.3), (0.45, 1.35), 'Y'), ((3.05, -1.3), (W2, 1.35), 'Y'), ((-W2, 1.36), (W2, 2.1), 'X')]
    for lo, hi, way in floor:
        boards(m, rnd, lo, hi, z, wood, lod, way, ragged=0.04 if way == 'X' else 0.0)
        cols.append(((*lo, z - 0.4), (*hi, z)))
    for k in range(2):
        box = ((-1.4, -3.8 - 0.34 * (k + 1), -0.6), (1.4, -3.8 - 0.34 * k, z - 0.17 * (k + 1)))
        m.box(*box, old['X'], skip=('bottom',))
        cols.append(box)
    straw = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
    for s in (-1, 1):
        cx = s * 1.75
        m.box((cx - 1.28, -1.28, -0.7), (cx + 1.28, 1.33, 0.02), P.flat('#4a4136', name='wildMud'), skip=('bottom',))
        cols.append(((cx - 1.3, -1.3, -0.8), (cx + 1.3, 1.35, 0.14)))
        if lod < 2:  # what it lands on
            for x in (cx - 0.62, cx + 0.62):
                m.lathe([(0, -0.95), (0.1, -0.94), (0.15, -0.6), (0.15, 0.6), (0.1, 0.94), (0, 0.95)], straw, n=8, M=Matrix.Translation((x, 0, 0.13)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        x = s * 3.22  # the guide posts lean out at the top, so that a basket is let in
        for y in (-1.2, 1.5):
            m.strut((x, y, -0.9), (x, y, 3.0), 0.2, 0.2, dark['Z'])
            m.strut((x, y, 2.96), (x + s * 0.45, y + (0.35 if y > 0 else -0.35), 4.3), 0.17, 0.17, dark['Z'])
            lash(m, (x, y, 2.75), (x, y, 2.95), 0.14, lod)
            cols.append(((x - 0.12, y - 0.12, 0), (x + 0.12, y + 0.12, 3.2)))
        m.box((x - 0.09, -1.2, 2.3), (x + 0.09, 1.5, 2.48), dark['Y'])
        m.strut((x, 1.4, 0.6), (x, -1.1, 2.3), 0.1, 0.1, dark['Z'])
        cols.append(((x - 0.1, -1.2, z), (x + 0.1, 1.5, z + 1.6)))
        rail(m, cols, (s * 3.74, -3.7), (s * 3.74, 2.0), z, old, lod)
        rail(m, cols, (s * 1.5, -3.7), (s * 3.65, -3.7), z, old, lod)
    m.strut((0, 1.5, -0.9), (0, 1.5, 3.0), 0.22, 0.22, dark['Z'])  # the one between them
    m.strut((0, 1.5, 2.95), (0, 1.8, 4.2), 0.18, 0.18, dark['Z'])
    m.box((-3.22, 1.42, 2.31), (3.22, 1.58, 2.46), dark['X'])
    cols.append(((-0.13, 1.37, 0), (0.13, 1.63, 3)))
    rail(m, cols, (0, -0.95), (0, 1.2), z, old, lod)
    post(m, cols, (2.9, -2.3), 0.09, z - 0.4, 3.1, dark, lod)
    points = [_pt('car0Low', (-1.75, 0, z)), _pt('car1Low', (1.75, 0, z)), _pt('bell', (2.9, -2.65, 2.72)), _pt('stand', (0, -2.3, z)), _pt('crew0', (2.3, -2.6, z), 90), _pt('seat', (-2.7, -3.05, z + 0.45), 180)]
    if lod < 2:
        m.strut((2.9, -2.25, 2.8), (2.9, -2.8, 2.8), 0.07, 0.07, dark['Y'])
        L._bell(m, (2.9, -2.68, 2.76), 0.17)
        rope(m, (2.9, -2.68, 2.4), (2.9, -2.68, 1.6), 0.012, 0, lod)
        m.box((-3.4, -3.25, z + 0.38), (-2.0, -2.9, z + 0.45), wood['X'])
        for x in (-3.2, -2.2):
            m.box((x - 0.05, -3.2, z), (x + 0.05, -2.95, z + 0.38), old['Z'], skip=('bottom', 'top'))
        P.basket(m, (-2.95, 1.72, z), 0.28, 0.4)
        P.barrel(m, wood['Z'], iron(), 0.33, 0.82, M=Matrix.Translation((2.95, 1.75, z)))
        coil(m, (-3.4, -1.75, z), 0.3, 5, lod)
    return L._out(m, cols, 4.4, points=points)


def lift_car(spec, lod=0):
    """One of the two baskets, Coming or Also Coming: a floor of 2.4 by 2.2 m, wicker up to the elbows, a frame, four ropes to one ring. Its floor is at
    height 0 and it hangs from the ring at 3.35. +Y is the open side at the top of the cliff, with a bar across it. The board on the front is blank: the game
    puts the name on it. Barrels for the water go at `barrel0` to `barrel4`."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, dark = P.timber(PALE), P.timber('#6f4827')
    wick, rim = kit.painted('wickerb88f4f', '#b88f4f', scale=22, depth=0.2), P.flat('#8a6636', name='wildWickerRim')
    a, b, ring = 1.2, 1.1, 3.35
    boards(m, rnd, (-a, -b), (a, b), 0, wood, lod, 'X', ragged=0.0)
    for y in (-b + 0.12, 0, b - 0.12):
        m.box((-a - 0.06, y - 0.07, -0.21), (a + 0.06, y + 0.07, -0.072), dark['X'])
    cols.append(((-a, -b, -0.2), (a, b, 0)))
    for x in (-a + 0.07, a - 0.07):
        for y in (-b + 0.07, b - 0.07):
            m.box((x - 0.06, y - 0.06, -0.068), (x + 0.06, y + 0.06, 2.06), dark['Z'])
            rope(m, (x, y, 2.0), (0, 0, ring - 0.03), 0.028, 0, lod)
            lash(m, (x, y, 1.82), (x, y, 1.98), 0.075, lod)
        m.box((x - 0.045, -b + 0.13, 1.98), (x + 0.045, b - 0.13, 2.08), dark['Y'])
        cols.append(((x - 0.07, -b, 0), (x + 0.07, b, 1.1)))
    for y in (-b + 0.07, b - 0.07):
        m.box((-a + 0.13, y - 0.04, 1.97), (a - 0.13, y + 0.04, 2.07), dark['X'])
    panels = [((-a + 0.13, -b + 0.05), (a - 0.13, -b + 0.09), 'X')] + [((s * (a - 0.07) - 0.02, -b + 0.13), (s * (a - 0.07) + 0.02, b - 0.13), 'Y') for s in (-1, 1)]
    for lo, hi, way in panels:  # wicker, bellied a little by everybody who has leaned on it
        m.box((*lo, 0.02), (*hi, 1.0), wick)
        if lod < 2:
            i = 0 if way == 'X' else 1
            p, q = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2]
            p[i], q[i] = lo[i], hi[i]
            for z, r in ((1.02, 0.055), (0.5, 0.042), (0.05, 0.046)):
                m.tube([((*p, z), r), ((*q, z), r)], rim, n=6 if lod == 0 else 4, side_ref=(0, 0, 1))
            if lod == 0:
                n = 9
                for k in range(1, n):
                    c = [p[j] + (q[j] - p[j]) * k / n for j in (0, 1)]
                    P.pole(m, (*c, 0.03), (*c, 1.0), 0.034, rim, n=5)
    cols.append(((-a, -b, 0), (a, -b + 0.14, 1.1)))
    if lod < 2:
        m.box((-a + 0.02, b, 0.95), (a - 0.02, b + 0.05, 1.05), wood['X'])  # the bar, in its two hooks
        for s in (-1, 1):
            m.box((s * (a - 0.07) - 0.05, b - 0.02, 0.88), (s * (a - 0.07) + 0.05, b + 0.09, 0.96), iron())
        m.box((-0.62, -b - 0.005, 0.56), (0.62, -b + 0.03, 0.86), P.flat('#c2a878', name='wildSlip'))  # its name goes here
        m.tube([((0.09 * math.cos(TAU * k / 10), 0, ring + 0.06 + 0.09 * math.sin(TAU * k / 10)), 0.02) for k in range(11)], iron(), n=5, side_ref=(0, 1, 0))
        m.lathe([(0.03, ring - 0.12), (0.07, ring - 0.06), (0.07, ring), (0.02, ring + 0.03)], ropemat(), n=8)
    barrels = [(-0.75, -0.65), (0.0, -0.65), (0.75, -0.65), (-0.4, 0.1), (0.4, 0.1)]
    return L._out(m, cols, ring, points=[_pt('hang', (0, 0, ring + 0.1)), _pt('ride', (0, 0.1, 0), 180), _pt('name', (0, -b - 0.01, 0.71)), *[_pt(f'barrel{k}', (x, y, 0)) for k, (x, y) in enumerate(barrels)]])


# -- Undercliff: the goods rope ----------------------------------------------------------------------------------------------------

def goods_station(spec, lod=0):
    """Where the goods rope begins, and, turned about, where it ends: a loading deck a cart's height off the ground, a frame like a gallows with
    two saddles for the ropes, a drum, and a ramp worn hollow by barrows. The rope goes out over -Y, up or down."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, old, dark, z = P.timber(WOOD), P.timber(OLD), P.timber('#6f4827'), 1.1
    xs, ys = (-3.3, -1.1, 1.1, 3.3), (-3.0, 0.2, 3.4)
    for y in ys:
        m.box((-3.75, y - 0.13, z - 0.36), (3.75, y + 0.13, z - 0.08), old['X'])
        for x in xs:
            m.box((x - 0.14, y - 0.14, -1.2), (x + 0.14, y + 0.14, z - 0.36), old['Z'], skip=('bottom', 'top'))
        if lod == 0:
            for x0, x1 in zip(xs, xs[1:]):
                m.strut((x0 + 0.1, y + 0.17, 0.1), (x1 - 0.1, y + 0.17, z - 0.4), 0.05, 0.12, old['X'])
    boards(m, rnd, (-3.7, -3.4), (3.7, 3.8), z, wood, lod, 'Y')
    cols.append(((-3.7, -3.4, z - 0.36), (3.7, 3.8, z)))
    # the ramp at its side
    boards_m = P.planked(WOOD, 0.3)
    v = [(3.7, 0.9, z), (3.7, 3.3, z), (7.6, 3.3, -0.12), (7.6, 0.9, -0.12)]
    m.add(v + [(x, y, zz - 0.12) for x, y, zz in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 3, 7, 4), (1, 2, 6, 5), (2, 3, 7, 6)], boards_m, smooth=False)
    cols.append(((3.7, 0.9, -0.12), (7.6, 3.3, z), 'rampx-'))
    if lod < 2:
        for k in range(7):  # cleats, for the barrow's wheel and the horse's shoe
            t = (k + 0.7) / 7.4
            x, zz = 3.7 + 3.9 * t, z - (z + 0.12) * t
            m.box((x - 0.04, 1.0, zz - 0.05), (x + 0.04, 3.2, zz + 0.035), old['Y'])
    # the gallows
    top = z + 5.4
    for x in (-2.3, 2.3):
        for y0, y1 in ((-2.9, -1.95), (0.4, -1.5)):
            m.strut((x, y0, z - 0.3), (x, y1, top), 0.24, 0.24, dark['Z'])
        cols.append(((x - 0.14, -3.05, z), (x + 0.14, -2.2, z + 2.6)))
        cols.append(((x - 0.14, -0.5, z), (x + 0.14, 0.55, z + 2.4)))
        if lod < 2:
            m.box((x - 0.07, -2.4, z + 3.1), (x + 0.07, -0.75, z + 3.26), dark['Y'])
            m.strut((x, -1.72, top - 1.1), (x * 0.45, -1.72, top + 0.05), 0.13, 0.13, dark['Z'])
    m.box((-3.0, -1.88, top - 0.05), (3.0, -1.56, top + 0.27), dark['X'])
    rope_, points = ropemat(), []
    for i, x in enumerate((-1.25, 1.25)):  # the saddles, one rope up and one rope down
        m.box((x - 0.13, -2.35, top + 0.25), (x + 0.13, -1.1, top + 0.44), old['Y'])
        if lod < 2:
            m.lathe([(0.0, -0.09), (0.24, -0.09), (0.17, 0), (0.24, 0.09), (0, 0.09)], iron(), n=12, smooth=False, M=Matrix.Translation((x, -1.72, top + 0.62)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
            for s in (-1, 1):
                m.box((x + s * 0.115 - 0.02, -1.8, top + 0.4), (x + s * 0.115 + 0.02, -1.64, top + 0.7), iron())
        rope(m, (x, -1.72, top + 0.83), (x, 3.3, z - 0.1), 0.04, 0, lod, rope_)  # made fast behind
        if lod < 2:
            m.box((x - 0.16, 3.1, z - 0.02), (x + 0.16, 3.42, z + 0.4), old['Z'])
            lash(m, (x, 3.26, z + 0.1), (x, 3.26, z + 0.34), 0.2, lod)
        points.append(_pt(f'rope{i}', (x, -1.72, top + 0.83)))
    drum = _drum_stand(m, cols, (0, 1.75, z), lod, old)
    points += [_pt('drum', drum), _pt('car', (-1.25, -2.9, top + 0.8)), _pt('stand', (0, -2.2, z)), _pt('crew0', (0.8, 2.8, z)), _pt('crew1', (-0.8, 0.8, z), 180), _pt('sort', (2.9, -0.2, z), 90)]
    # its roof, over the drum only
    for x in (-3.35, 3.35):
        for y in (0.75, 3.55):
            post(m, cols, (x, y), 0.1, z - 0.1, z + 2.75, dark, lod, square=True)
        m.box((x - 0.09, 0.4, z + 2.72), (x + 0.09, 3.9, z + 2.9), dark['Y'])
    for y in (0.75, 3.55):
        m.box((-3.6, y - 0.09, z + 2.55), (3.6, y + 0.09, z + 2.73), dark['X'])
    board_roof(m, rnd, (3.95, 1.95), (3.95, 0.0), z + 2.72, z + 3.75, lod, at=(0, 2.15), stones=lod == 0)
    rail(m, cols, (-3.62, -3.3), (-3.62, 3.7), z, old, lod, every=1.75)
    rail(m, cols, (-3.55, 3.72), (3.6, 3.72), z, old, lod, every=1.8)
    rail(m, cols, (3.62, -3.3), (3.62, 0.75), z, old, lod, every=1.4)
    if lod < 2:
        ore = P.flat('#6d5a4e', name='wildOre')
        for x, y in ((2.75, -1.1), (2.75, -0.1)):  # what has come down: baskets of ore, not yet sorted
            P.basket(m, (x, y, z), 0.36, 0.42)
            for k in range(6):
                C._rock(m, rnd, (x + 0.17 * math.cos(k * 1.1), y + 0.17 * math.sin(k * 1.1), z + 0.38), (0.12, 0.1, 0.1), ore)
        cols += [((2.4, -1.45, z), (3.1, 0.25, z + 0.5))]
        P.crate(m, (-3.3, -1.7, z), (-2.55, -0.9, z + 0.6), wood['X'], old['Z'])
        coil(m, (-2.9, -0.35, z), 0.34, 4, lod)
        for x, s in ((-2.8, 0.7), (-3.05, 0.62)):
            P.sack(m, P.flat('#a89468', name='wildSack'), 0.55, s, M=Matrix.Translation((x, 0.45 if s > 0.65 else 1.35, z)), rope=ropemat())
    return L._out(m, cols, top + 0.9, points=points)


def goods_pylon(spec, lod=0):
    """A trestle for half way, where the goods rope would drag on the rock: two legs astride, two saddles on its arm, stays let into the stone."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark, H, points = P.timber(OLD), P.timber('#6f4827'), 7.4, []
    for s in (-1, 1):
        for e in (-1, 1):
            m.strut((s * 1.7, e * 1.2, -1.0), (s * 0.5, e * 0.18, H), 0.22, 0.2, dark['Z'])
            cols.append(((s * 1.5 - 0.35, e * 1.0 - 0.3, -0.5), (s * 1.5 + 0.35, e * 1.0 + 0.3, 2.2)))
            if lod == 0:
                C._rock(m, rnd, (s * 1.8, e * 1.35, 0.06), (0.36, 0.3, 0.22), C._rockmat())
        if lod < 2:
            for z in (2.2, 4.6):
                t = z / H
                y = 1.2 + (0.18 - 1.2) * (z + 1) / (H + 1)
                x = s * (1.7 + (0.5 - 1.7) * (z + 1) / (H + 1))
                m.box((x - 0.06, -y - 0.12, z - 0.08), (x + 0.06, y + 0.12, z + 0.08), old['Y'])
    if lod < 2:
        for e in (-1, 1):
            for z0, z1 in ((0.4, 3.4), (3.4, 6.0)):
                for s in (-1, 1):
                    def on(z, s=s, e=e):
                        t = (z + 1) / (H + 1)
                        return s * (1.7 - 1.2 * t), e * (1.2 - 1.02 * t + (0.1 if s > 0 else 0.03)), z
                    m.strut(on(z0), (-on(z1)[0], on(z1)[1], z1), 0.09, 0.08, old['Z'])
    m.box((-2.0, -0.14, H - 0.12), (2.0, 0.14, H + 0.18), dark['X'])
    for i, x in enumerate((-1.25, 1.25)):
        m.box((x - 0.12, -0.6, H + 0.16), (x + 0.12, 0.6, H + 0.34), old['Y'])
        if lod < 2:
            m.lathe([(0.0, -0.09), (0.24, -0.09), (0.17, 0), (0.24, 0.09), (0, 0.09)], iron(), n=12, smooth=False, M=Matrix.Translation((x, 0, H + 0.52)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
            for s in (-1, 1):
                m.box((x + s * 0.115 - 0.02, -0.08, H + 0.3), (x + s * 0.115 + 0.02, 0.08, H + 0.6), iron())
        points.append(_pt(f'rope{i}', (x, 0, H + 0.73)))
    if lod < 2:
        lash(m, (-0.5, 0, H + 0.0), (-0.36, 0, H + 0.0), 0.24, lod)
    return L._out(m, cols, H + 0.8, points=points)


def goods_car(spec, lod=0):
    """What rides the goods rope: a trolley of two small wheels, an iron hanger, and a basket with room for a load and one person holding it. It is made round
    the rope, at height 0; the basket's floor is 2.7 m below."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, dark, f = P.timber(PALE), P.timber('#6f4827'), -2.7
    wick, rim = kit.painted('wickerb88f4f', '#b88f4f', scale=22, depth=0.2), P.flat('#8a6636', name='wildWickerRim')
    if lod < 2:
        for y in (-0.42, 0.42):
            m.lathe([(0, -0.06), (0.17, -0.06), (0.12, 0), (0.17, 0.06), (0, 0.06)], iron(), n=12, smooth=False, M=Matrix.Translation((0, y, 0.15)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
            m.box((-0.13, y - 0.025, 0.125), (0.13, y + 0.025, 0.175), dark['X'])
            lash(m, (-0.128, y, 0.15), (-0.15, y, 0.15), 0.05, lod)
    for s in (-1, 1):
        m.box((s * 0.105 - 0.018, -0.55, 0.08), (s * 0.105 + 0.018, 0.55, 0.22), iron())
        m.box((s * 0.105 - 0.014, -0.05, -0.32), (s * 0.105 + 0.014, 0.05, 0.1), iron())
    m.box((-0.13, -0.07, -0.42), (0.13, 0.07, -0.28), iron())
    n, a, b = (22, 12, 8)[lod], 0.8, 1.15
    oval = [(math.copysign(abs(math.cos(t)) ** 0.7, math.cos(t)), math.copysign(abs(math.sin(t)) ** 0.7, math.sin(t))) for t in (TAU * i / n for i in range(n))]
    for k, way in ((1.0, 1), (0.94, -1)):
        v = [(x * a * k * q, y * b * k * q, f - 0.02 + 0.92 * t) for q, t in ((0.88, 0), (0.97, 0.45), (1.0, 1)) for x, y in oval]
        m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)], wick, smooth=lod == 0, hint=lambda c, way=way: Vector((c.x, c.y, 0)) * way)
    for h, k, r in ((0.9, 0.97, 0.045),) + (((0.42, 0.985, 0.026), (0.02, 0.9, 0.035)) if lod == 0 else ()):
        m.tube([((x * a * k, y * b * k, f + h), r) for x, y in oval + oval[:1]], rim, n=5 if lod == 0 else 3)
    m.add([(x * a * 0.86, y * b * 0.86, f) for x, y in oval], [tuple(range(n))], wood['Y'], smooth=False, hint=(0, 0, 1))
    m.add([(x * a * 0.9, y * b * 0.9, f - 0.03) for x, y in oval], [tuple(range(n))], wood['Y'], smooth=False, hint=(0, 0, -1))
    for sx in (-1, 1):
        for sy in (-1, 1):
            rope(m, (0, 0, -0.35), (sx * 0.6, sy * 0.86, f + 0.9), 0.024, 0, lod)
        if lod < 2:
            m.box((sx * 0.45 - 0.05, -1.05, f - 0.14), (sx * 0.45 + 0.05, 1.05, f - 0.025), dark['Y'])
    cols += [((-0.72, -1.02, f - 0.1), (0.72, 1.02, f)), ((-0.82, -0.9, f), (-0.7, 0.9, f + 0.9)), ((0.7, -0.9, f), (0.82, 0.9, f + 0.9)), ((-0.6, 1.0, f), (0.6, 1.15, f + 0.9)), ((-0.6, -1.15, f), (0.6, -1.0, f + 0.9)), ((-0.55, 0.15, f), (0.55, 0.9, f + 0.55))]
    if lod < 2:
        cloth = P.flat('#a89468', name='wildSack')
        for x, y, w, h in ((-0.3, 0.6, 0.55, 0.72), (0.3, 0.66, 0.52, 0.62)):
            P.sack(m, cloth, w, h, M=Matrix.Translation((x, y, f)), rope=ropemat())
    return L._out(m, cols, 0.3, points=[_pt('ride', (0, -0.4, f), 0)])


# -- the Star Needle ----------------------------------------------------------------------------------------------------------------

def _wall_round(m, cols, r, z0, z1, mat, lod, gaps=(), thick=0.24, n=None):
    """A round wall one can stand inside: straight pieces, open at each of `gaps` (bearing in degrees from the front, half width in metres, sill, head)."""
    n = n or (36, 24, 14)[lod]
    cuts = sorted((math.radians(g[0]), g[1] / r, g[2], g[3]) for g in gaps)

    def piece(a0, a1, lo, hi, solid=True):
        k = max(1, round((a1 - a0) / TAU * n))
        for i in range(k):
            b0, b1 = a0 + (a1 - a0) * i / k, a0 + (a1 - a0) * (i + 1) / k
            pts = [(q * math.sin(b), -q * math.cos(b)) for q in (r, r - thick) for b in (b0, b1)]
            (ax, ay), (bx, by), (cx, cy), (dx, dy) = pts
            v = [(ax, ay, lo), (bx, by, lo), (dx, dy, lo), (cx, cy, lo), (ax, ay, hi), (bx, by, hi), (dx, dy, hi), (cx, cy, hi)]
            f = [(0, 1, 5, 4), (2, 3, 7, 6)]
            if i == 0 and gaps:
                f.append((3, 0, 4, 7))
            if i == k - 1 and gaps:
                f.append((1, 2, 6, 5))
            if lo > z0 + 0.01:
                f.append((0, 1, 2, 3))
            if hi < z1 - 0.01:
                f.append((4, 5, 6, 7))
            mid = Vector(((ax + bx + cx + dx) / 4, (ay + by + cy + dy) / 4, (lo + hi) / 2))
            m.add(v, f, mat, smooth=False, hint=lambda c, o=mid: c - o)
            xs, ys = [p[0] for p in v], [p[1] for p in v]
            if lod == 0:
                cols.append(((min(xs), min(ys), lo), (max(xs), max(ys), hi)))
    if not cuts:
        piece(0, TAU, z0, z1)
        return
    for j, (a, w, sill, head) in enumerate(cuts):
        nxt = cuts[(j + 1) % len(cuts)]
        piece(a + w, nxt[0] - nxt[1] + (TAU if j == len(cuts) - 1 else 0), z0, z1)
        if sill > z0 + 0.01:
            piece(a - w, a + w, z0, sill)
        if head < z1 - 0.01:
            piece(a - w, a + w, head, z1)


def star_house(spec, lod=0):
    """Watcher Yin's house: round, because the wind has no corner to take hold of. A collar of stone down the needle, a walk with a low wall, one
    room with a bed, a stove, a table of charts and a stair to a hatch, and a roof of slates with a slot left open for the sky."""
    look, m, rnd, cols = _begin(spec, lod)
    S, dark, wood, wall = L.Stones(), P.timber('#6f4827'), P.timber(WOOD), P.flat(P.PLASTER)
    z, R, r, H = 0.7, 6.2, 3.7, 3.3
    n = (30, 18, 12)[lod]
    m.lathe([(R - 0.5, -7.0), (R - 0.25, -3.0), (R, -0.4), (R, z - 0.2)], S.face, n=n, smooth=False)
    m.lathe([(R, z - 0.2), (R + 0.16, z - 0.18), (R + 0.16, z), (0, z)], S.dressed, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)) if c.z < z - 0.01 and c.z > z - 0.17 else UP if c.z > z - 0.01 else -UP)
    for a, b in ((R * 0.95, R * 0.38), (R * 0.38, R * 0.95), (R * 0.73, R * 0.73), (R * 0.87, R * 0.56), (R * 0.56, R * 0.87)):
        cols.append(((-a, -b, -3.0), (a, b, z)))
    for k in range(20):  # the low wall round the walk, with a way through where the ladder comes up
        a, b = TAU * (k + 0.06) / 20, TAU * (k + 0.94) / 20
        if k in (0, 19):
            continue
        q = R - 0.14
        p0, p1 = Vector((q * math.sin(a), -q * math.cos(a), 0)), Vector((q * math.sin(b), -q * math.cos(b), 0))
        M = Matrix.Translation((p0 + p1) / 2) @ kit.rot_z(math.degrees((a + b) / 2))
        w = (p1 - p0).length / 2
        if lod < 2:
            m.box((-w, -0.13, z - 0.02), (w, 0.13, z + 0.62), S.face, M=M, skip=('bottom',))
            m.box((-w - 0.05, -0.18, z + 0.62), (w + 0.05, 0.18, z + 0.74), S.dressed, M=M)
        cols.append(((min(p0.x, p1.x) - 0.12, min(p0.y, p1.y) - 0.12, z), (max(p0.x, p1.x) + 0.12, max(p0.y, p1.y) + 0.12, z + 1.0)))
    # the house
    windows = [(a, 0.5, z + 1.05, z + 2.05) for a in (75, 140, 220, 285)]
    if lod < 2:
        _wall_round(m, cols, r, z, z + H, wall, lod, gaps=[(0, 0.62, z, z + 2.35)] + windows)
        for k in range(12):  # its posts, let into the plaster
            a = TAU * (k + 0.5) / 12
            m.box((-0.1, -0.1, z), (0.1, 0.1, z + H), dark['Z'], M=Matrix.Translation(((r - 0.02) * math.sin(a), -(r - 0.02) * math.cos(a), 0)) @ kit.rot_z(math.degrees(a)), skip=('bottom', 'top'))
        m.lathe([(r - 0.3, z + H - 0.05), (r + 0.1, z + H - 0.05), (r + 0.1, z + H + 0.18), (r - 0.3, z + H + 0.18)], dark['X'], n=24, smooth=False, loop=True)
        m.lathe([(r + 0.06, z - 0.03), (r + 0.06, z + 0.3), (r - 0.02, z + 0.34)], S.dark, n=24, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.3)))
        m.lathe([(r - 0.25, z + 0.012), (0, z + 0.012)], P.planked(WOOD, 0.3), n=24, smooth=False, hint=(0, 0, 1))
        for a, w, z0, z1 in [(0, 0.62, z, z + 2.35)] + windows:  # frames
            M = kit.rot_z(a)
            y = -math.sqrt(r * r - w * w) - 0.03
            for s in (-1, 1):
                m.box((s * w - 0.06, y - 0.02, z0), (s * w + 0.06, y + 0.3, z1), dark['Z'], M=M)
            m.box((-w - 0.14, y - 0.05, z1), (w + 0.14, y + 0.32, z1 + 0.12), dark['X'], M=M)
            if z0 > z + 0.1:
                m.box((-w - 0.12, y - 0.08, z0 - 0.1), (w + 0.12, y + 0.32, z0), dark['X'], M=M)
                if lod == 0:
                    for x in (-0.25, 0, 0.25):
                        m.box((x - 0.018, y + 0.08, z0), (x + 0.018, y + 0.12, z1), dark['Z'], M=M, skip=('bottom', 'top'))
        # the door stands open
        T = Matrix.Translation((0.6, -r - 0.02, 0)) @ kit.rot_z(-68)
        m.box((-0.0, -0.05, z + 0.03), (1.12, 0.0, z + 2.28), wood['Z'], M=T)
        for zz in (0.5, 1.8):
            m.box((0.04, -0.09, z + zz), (1.06, -0.045, z + zz + 0.12), dark['X'], M=T)
        m.box((0.42, -0.058, z + 1.2), (0.7, -0.05, z + 1.56), P.flat('#e2d6b8', name='wildPaper'), M=T)
    else:
        m.lathe([(r, z), (r, z + H + 0.1)], wall, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
        m.box((-0.55, -r - 0.05, z), (0.55, -r + 0.3, z + 2.2), G.dot('#2b2622'), skip=('bottom', 'top'))
        cols.append(((-r * 0.7, -r * 0.7, z), (r * 0.7, r * 0.7, z + H)))
    # the roof: slates in rings, eight ribs, and a slot toward the north
    tile, rows = look.roof(1), (8, 5, 2)[lod]
    ro, top, eave = r + 1.15, z + H + 3.1, z + H - 0.22
    prof = []
    for k in range(rows):
        for t, d in ((k / rows, 0.05 if lod < 2 else 0), ((k + 1) / rows, 0.0)):
            q = 1 - t
            prof.append((0.42 + (ro - 0.42) * q ** 1.0, eave + (top - eave) * (1 - q) ** 1.25 + d))
    m.lathe(prof, tile['tile'], n=(32, 20, 12)[lod], smooth=False, hint=lambda c: Vector((c.x, c.y, 2.5)))
    m.lathe([(ro, eave + 0.05), (ro, eave - 0.05), (r - 0.25, z + H + 0.02 + 0.12)], tile['under'], n=(32, 20, 12)[lod], smooth=False, hint=lambda c: Vector((c.x, c.y, -6)))
    if lod < 2:
        for k in range(8):
            a = TAU * (k + 0.5) / 8
            m.tube([(((0.42 + (ro - 0.42) * (1 - t)) * math.sin(a), -(0.42 + (ro - 0.42) * (1 - t)) * math.cos(a), eave + (top - eave) * t ** 1.25 + 0.05 + (0.18 if t == 0 else 0)), 0.085) for t in (0, 0.06, 0.35, 0.65, 1.0)], tile['ridge'], n=6, cap_start=True, cap_end=True, smooth=True)
        m.lathe([(0.5, top - 0.1), (0.56, top + 0.05), (0.3, top + 0.2), (0.24, top + 0.5), (0.34, top + 0.62), (0, top + 0.72)], tile['ridge'], n=10, smooth=False)
        gilt = P.flat(BRASS, name='kitGilt')
        P.pole(m, (0, 0, top + 0.6), (0, 0, top + 1.5), 0.035, gilt)
        for k in range(4):  # a star on a needle on a needle
            m.taper((0, 0), 0, 0.42, (0.15, 0.06), (0.012, 0.012), gilt, M=Matrix.Translation((0, 0, top + 1.55)) @ Matrix.Rotation(TAU * k / 4, 4, 'Y'))
        # the slot in the roof, its two boards slid back
        M = kit.rot_z(180) @ Matrix.Translation((0, -2.1, eave + (top - eave) * 0.41)) @ Matrix.Rotation(math.radians(37), 4, 'X')
        m.box((-0.5, -0.85, -0.02), (0.5, 0.85, 0.2), G.dot('#1f2430'), M=M)
        for s in (-1, 1):
            m.box((s * 0.56 - 0.06, -0.95, -0.1), (s * 0.56 + 0.06, 0.95, 0.3), dark['Y'], M=M)
            m.box((s * 0.95 - 0.33, -0.8, 0.2), (s * 0.95 + 0.33, 0.8, 0.26), wood['Y'], M=M)
        m.box((-0.62, 0.86, -0.1), (0.62, 0.98, 0.31), dark['X'], M=M)
        m.box((-0.62, -0.98, -0.1), (0.62, -0.86, 0.31), dark['X'], M=M)
    points = [_pt('ringStand', (-4.75, -1.0, z), 60), _pt('ladderTop', (0, -R - 0.05, z)), _pt('seat', (4.6, -1.9, z), 30), _pt('stand', (0, -4.9, z)), _pt('charts', (0.4, 1.1, z), 0), _pt('bed', (-1.9, 1.35, z), 0), _pt('stove', (2.35, -0.6, z), 90), _pt('note', (1.6, -5.2, z), 180), _pt('edge', (2.2, -5.6, z), 20)]
    if lod == 0:  # the one room
        quilt, paper, ink = G.dot('#4a5a78'), P.flat('#e2d6b8', name='wildPaper'), G.dot('#2d3345')
        T = Matrix.Translation((-2.05, 1.35, z)) @ kit.rot_z(-52)
        m.box((-0.95, -0.45, 0), (0.95, 0.45, 0.36), dark['X'], M=T, skip=('bottom',))
        m.box((-0.9, -0.42, 0.36), (0.9, 0.42, 0.47), quilt, M=T, skip=('bottom',))
        m.box((-0.88, -0.36, 0.47), (-0.55, 0.36, 0.57), paper, M=T, skip=('bottom',))
        cols.append(((-2.9, 0.4, z), (-1.3, 2.4, z + 0.5)))
        m.box((-0.75, 1.55, z + 0.68), (1.05, 2.5, z + 0.75), wood['X'])
        for x in (-0.65, 0.95):
            for y in (1.65, 2.4):
                m.box((x - 0.04, y - 0.04, z), (x + 0.04, y + 0.04, z + 0.68), dark['Z'], skip=('bottom', 'top'))
        m.box((-0.45, 1.68, z + 0.75), (0.75, 2.36, z + 0.758), paper)
        for k in range(9):  # this year's chart: eight stars and the place of the ninth
            a = 2.4 * k
            q = 0.05 + 0.028 * k
            m.box((0.15 + q * math.cos(a) * 1.7 - 0.012, 2.02 + q * math.sin(a) - 0.012, z + 0.758), (0.15 + q * math.cos(a) * 1.7 + 0.012, 2.02 + q * math.sin(a) + 0.012, z + 0.763), ink)
        cols.append(((-0.75, 1.55, z), (1.05, 2.5, z + 0.78)))
        for k in range(7):  # the years before it, rolled
            M = Matrix.Translation((1.75 + 0.02 * k, 1.75 - 0.0 * k, 0))
            x, zz = 1.62 + 0.17 * (k % 4) + 0.08 * (k // 4), z + 0.1 + 0.15 * (k // 4)
            m.lathe([(0, -0.42), (0.07, -0.42), (0.07, 0.42), (0, 0.42)], paper, n=7, smooth=False, M=Matrix.Translation((x, 1.75, zz)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        cols.append(((1.5, 1.3, z), (2.4, 2.2, z + 0.4)))
        m.lathe([(0, 0), (0.34, 0), (0.36, 0.5), (0.26, 0.62), (0, 0.62)], P.flat('#8a5a44', name='wildClay'), n=10, smooth=False, M=Matrix.Translation((2.6, -0.45, z)))
        m.box((2.5, -0.85, z + 0.1), (2.7, -0.74, z + 0.3), G.dot('#1f1a18'))
        m.lathe([(0.1, 0.6), (0.17, 0.66), (0.19, 0.82), (0.1, 0.86), (0, 0.87)], iron(), n=9, M=Matrix.Translation((2.6, -0.45, z)))
        cols.append(((2.2, -0.85, z), (3.0, -0.05, z + 0.9)))
        P.ladder(m, (1.35, -1.9, z), (1.0, -0.3, z + H + 0.9), 0.5, dark, rungs=11, rail=0.06)
        P.lantern(m, (0.1, 0.4, z + H + 0.3), r=0.17, paper=kits.LANTERN_CREAM)
        rope(m, (0.1, 0.4, z + H + 0.28), (0.1, 0.4, z + H + 1.6), 0.01)
    if lod == 0:
        m.box((-r + 0.1, 0.31, z + H - 0.02), (r - 0.1, 0.49, z + H + 0.17), dark['X'])  # the tie beam: the lamp hangs from it
    return L._out(m, cols, top + 2, points=points)


def ring_stand(spec, lod=0):
    """The foot of the sighting ring: a drum of stone with the twenty-eight houses of the sky cut round it, and a bronze fork the ring turns in."""
    _, m, rnd, cols = _begin(spec, lod)
    S, br, n = L.Stones(), P.flat(BRONZE, name='wildBronze', bands=True), (24, 14, 8)[lod]
    m.lathe([(1.05, -0.5), (1.05, 0.16), (0.92, 0.2), (0.8, 0.2)], S.dark, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 1)))
    m.lathe([(0.84, 0.19), (0.74, 0.3), (0.66, 0.42), (0.66, 0.62), (0.76, 0.7), (0.76, 0.82), (0, 0.82)], S.dressed, n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 1.0 if c.z > 0.8 else 0.1)))
    if lod == 0:
        for k in range(28):
            a = TAU * k / 28
            m.box((-0.012, -0.765, 0.72), (0.012, -0.72, 0.8), G.dot('#3c3a36'), M=kit.rot_z(math.degrees(a)))
    m.lathe([(0.3, 0.81), (0.3, 0.88), (0.12, 0.96), (0.1, 1.04), (0, 1.04)], br, n=12 if lod == 0 else 6, smooth=lod == 0)
    k = (10, 6, 4)[lod]
    m.tube([((1.24 * math.cos(a), 0, 2.2 + 1.24 * math.sin(a)), 0.05) for a in (math.pi + math.pi * i / k for i in range(k + 1))], br, n=6 if lod == 0 else 4, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    for s in (-1, 1):
        m.lathe([(0, -0.07), (0.085, -0.07), (0.085, 0.07), (0, 0.07)], br, n=8, smooth=False, M=Matrix.Translation((s * 1.24, 0, 2.2)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    cols += [((-0.95, -0.95, -0.4), (0.95, 0.95, 0.2)), ((-0.7, -0.7, 0), (0.7, 0.7, 0.82))]
    return L._out(m, cols, 2.4, points=[_pt('ring', (0, 0, 2.2)), _pt('stand', (0, -1.45, 0), 180)])


def sighting_ring(m, spec):
    """The sighting ring itself: a brass hoop cut in degrees, a second one set across it, a bar with two sights. Where hands take hold of it the
    brass is bright. It turns about X, through its middle, in the stand's fork."""
    brass, bright, ink = P.flat(BRASS, name='wildBrass', bands=True), P.flat('#ecd07e', name='wildBright'), G.dot('#4a3a1c')
    X = Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(1.0, -0.03), (1.13, -0.03), (1.13, 0.03), (1.0, 0.03)], brass, n=48, smooth=False, loop=True, M=X)
    m.lathe([(0.9, -0.018), (0.965, -0.018), (0.965, 0.018), (0.9, 0.018)], brass, n=40, smooth=False, loop=True, M=Matrix.Rotation(math.radians(23.5), 4, 'X'))
    for k in range(72):  # the degrees, a longer one each thirty
        a = TAU * k / 72
        long_ = 0.085 if k % 6 == 0 else 0.045
        m.box((-0.034, -0.005, 1.125 - long_), (0.034, 0.005, 1.127), ink, M=Matrix.Rotation(a, 4, 'X'))
    B = Matrix.Rotation(math.radians(-38), 4, 'X')
    m.box((-0.028, -1.07, -0.028), (0.028, 1.07, 0.028), brass, M=B)
    for y in (-0.8, 0.8):
        m.lathe([(0.03, -0.012), (0.07, -0.012), (0.07, 0.012), (0.03, 0.012)], bright, n=12, smooth=False, loop=True, M=B @ Matrix.Translation((0, y, 0.09)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        m.box((-0.012, y - 0.012, 0.02), (0.012, y + 0.012, 0.035), brass, M=B)
    for a0 in (0.55, 0.55 + math.pi):  # where it is held
        m.tube([((0, 1.075 * math.cos(a), 1.075 * math.sin(a)), 0.073) for a in (a0 + 0.055 * k for k in range(8))], bright, n=8, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
    for s in (-1, 1):  # the pins it turns on, on a stay across the hoop
        m.box((min(s * 0.02, s * 1.3), -0.02, -0.02), (max(s * 0.02, s * 1.3), 0.02, 0.02), brass)
    P.ball(m, (0, 0, 0), 0.085, brass, n=12, rings=8)
    for y in (-1, 1):
        m.box((-0.02, min(y * 0.05, y * 1.02), -0.02), (0.02, max(y * 0.05, y * 1.02), 0.02), brass)


def half_ladder(spec, lod=0):
    """The ladder that stops half way: 14 m of it pinned to the rock, then four rungs hanging by one side, then nothing. The rock's face is at y 0,
    the rungs stand out toward -Y; its foot is at height 0. `whole`: a length without the break, to put under it."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, dark, top = P.timber(WOOD), P.timber(OLD), 14.0
    whole = spec.get('whole')
    y, w = -0.42, 0.3
    end = top if whole else 11.6
    for s in (-1, 1):
        stop = end if whole or s < 0 else end - 1.1
        m.box((s * w - 0.05, y - 0.06, -0.0), (s * w + 0.05, y + 0.06, stop), dark['Z'])
        if not whole and lod < 2:  # torn, not sawn
            m.add([(s * w - 0.05, y - 0.06, stop), (s * w + 0.05, y - 0.06, stop), (s * w + 0.05, y + 0.06, stop), (s * w - 0.05, y + 0.06, stop), (s * w + 0.03, y + 0.02, stop + 0.5)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], P.timber(PALE)['Z'], smooth=False)
        for k in range(7 if whole else 6):  # irons let into the rock
            z = 0.9 + k * 1.9
            m.box((s * w - 0.075, y - 0.075, z - 0.035), (s * w + 0.075, y + 0.075, z + 0.035), iron())
            m.box((s * w - 0.025, y + 0.05, z - 0.025), (s * w + 0.025, 0.35, z + 0.025), iron(), skip=())
    n = round(end / 0.34)
    for k in range(n if lod < 2 else 0):
        z = 0.25 + k * 0.34
        if z > end - 0.15 or (not whole and k == n - 6):
            continue
        if not whole and z > end - 1.05:  # held by one side only
            m.strut((-w, y, z), (w * 0.9, y - 0.05, z - 0.28 - 0.1 * (k % 2)), 0.06, 0.05, wood['X'])
        else:
            P.pole(m, (-w - 0.03, y, z), (w + 0.03, y, z), 0.032, wood['X'], n=6 if lod == 0 else 4)
            if lod == 0 and k % 4 == 1:
                lash(m, (-w - 0.02, y, z), (-w + 0.08, y, z), 0.05, lod)
    if lod == 2:
        m.box((-w, y - 0.02, 0.2), (w, y + 0.02, end - 1.2), wood['X'])
    if not whole:
        rope(m, (-w, y - 0.07, end - 0.2), (-w - 0.12, y - 0.1, end - 4.2), 0.022, 0, lod)  # what somebody tried next
        for k in range(3 if lod == 0 else 0):
            lash(m, (-w - 0.03 * (k + 1), y - 0.075 - 0.008 * k, end - 1.3 - k), (-w - 0.03 * (k + 1), y - 0.075, end - 1.2 - k), 0.022, lod)
    cols.append(((-0.36, y - 0.06, 0), (0.36, y + 0.08, end - 1.1)))
    return L._out(m, cols, end + 0.4, points=[_pt('foot', (0, y - 0.3, 0), 180), _pt('top', (0, y, end - 1.2), 180)])


# -- the Field of Empty Robes ---------------------------------------------------------------------------------------------------------

ROBES = {  # cloth, its hem and collar, how long it is, how far the wind has it, what else hangs there
    'A': ('#6c7277', '#b8b6ae', 1.62, 0.3, 'sash'), 'B': ('#8d8578', '#5a5248', 1.5, 0.42, 'torn'), 'C': ('#b3b4b0', '#747d84', 1.66, 0.24, 'long'),
    'D': ('#7d6a68', '#a89a80', 1.52, 0.28, 'hat'), 'E': ('#7c837c', '#c4c0b2', 1.2, 0.3, 'small'),
    'Blue': ('#3f6a9a', '#d8dce0', 1.64, 0.27, 'sash'),  # number forty-one's, once he has it back
}


def empty_robe(spec, lod=0):
    """One robe of the ninety, on a pole and a crossbar with a cairn at its foot. The wind is from -X. Their hems have writing sewn round them;
    what is written is for the page, not the cloth."""
    _, m, rnd, cols = _begin(spec, lod)
    cloth, trim, long_, wind, kind = ROBES[spec['robe']]
    fab, edge, inside, wood = P.flat(cloth, name='wildRobe' + cloth[1:]), P.flat(trim, name='wildHem' + trim[1:]), P.flat(P.shade(cloth, 0.55), name='wildRobeIn' + cloth[1:]), P.timber(OLD)
    s = 0.76 if kind == 'small' else 1.0
    bar = 1.98 * s + (0.0 if kind == 'small' else 0.02)
    m.lathe([(0.05, -0.7), (0.038, bar + 0.3), (0, bar + 0.34)], wood['Z'], n=(7, 5, 3)[lod])
    cols.append(((-0.12, -0.12, 0), (0.12, 0.12, bar)))
    half = 0.78 * s
    P.pole(m, (-half, 0, bar), (half, 0, bar - 0.02), 0.026, wood['X'], n=5 if lod == 0 else 3)
    lash(m, (-0.05, 0, bar - 0.01), (0.05, 0, bar - 0.01), 0.055, lod)
    n, rows = (22, 12, 7)[lod], (9, 5, 2)[lod]
    phase, torn = rnd.uniform(0, 6), kind == 'torn'

    def at(i, j):
        """The body of the robe: shoulders on the bar, a waist, then a skirt that swings away and folds."""
        t, a = j / rows, TAU * i / n
        z = bar + 0.05 - long_ * s * t
        wide = s * (0.235 + 0.035 * math.sin(math.pi * min(1, t * 2.2)) - 0.05 * math.exp(-((t - 0.36) / 0.13) ** 2) + 0.17 * max(0, t - 0.36))
        deep = wide * (0.5 + 0.3 * t)
        fold = 1 + 0.16 * max(0, t - 0.3) * math.sin(a * 6 + phase + t * 2) + 0.05 * t * math.sin(a * 11 + phase)
        blow = wind * s * t ** 1.8
        x, y = wide * fold * math.cos(a) + blow * (1 + 0.16 * math.sin(a + phase)), deep * fold * math.sin(a) + 0.1 * t * t * math.sin(phase + a)
        if j == 0:
            x, y = x * 0.8, y * 0.7
            z += 0.02 * abs(math.cos(a)) - 0.03
        if torn and j == rows:
            z += s * 0.3 * abs(math.sin(i * 2.7 + phase)) ** 2
        else:
            z += 0.1 * t * t * math.sin(a * 2 + phase) + 0.12 * blow * math.cos(a)
        return Vector((x, y, z))
    P0 = [[at(i, j) for i in range(n)] for j in range(rows + 1)]
    v = [tuple(p) for row in P0 for p in row]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n)]
    mid = [sum((p for p in row), Vector()) / n for row in P0]
    out = lambda c: c - min(mid, key=lambda q: abs(q.z - c.z))  # noqa: E731
    last = (rows - 1) * n
    m.add(v, f[:last], fab, smooth=True, hint=out)
    m.add(v, f[last:], edge if lod < 2 and not torn else fab, smooth=True, hint=out)
    m.add([tuple(q + (o - q).normalized() * 0.012) for row, o in zip(P0, mid) for q in row], f, inside, smooth=True, hint=lambda c: -out(c))
    k = n  # the shoulders: closed over the bar
    m.add([tuple(p) for p in P0[0]] + [(0, 0, bar + 0.075)], [(i, (i + 1) % k, k) for i in range(k)], fab, smooth=True, hint=(0, 0, 1))
    q = (8, 5, 3)[lod]
    for e in (-1, 1):  # the sleeves, wide as sacks, hung on the bar's ends
        reach, drop = half * (1.0 if kind != 'long' else 1.04), s * (0.5 if kind != 'long' else 0.78)
        ring = []
        steps = (6, 3, 2)[lod]
        for j in range(steps + 1):
            t = j / steps
            x = e * (0.13 * s + (reach - 0.13 * s) * t)
            hang = s * 0.2 + (drop - s * 0.2) * t ** 1.4
            swing = wind * 0.5 * t * (0.5 if e < 0 else 1.0)
            row = []
            for i in range(q):
                a = TAU * i / q
                down = (1 - math.cos(a)) / 2  # 0 on the bar, 1 at the bottom of the sleeve
                row.append(Vector((x + swing * down * s + e * 0.05 * down * t, s * 0.055 * math.sin(a) * (1 + 0.7 * t) + 0.05 * t * down * math.sin(phase + 3 * t), bar + 0.055 - 0.02 * t - (hang + 0.05) * down)))
            ring.append(row)
        v = [tuple(p) for row in ring for p in row]
        g = [(j * q + i, j * q + (i + 1) % q, (j + 1) * q + (i + 1) % q, (j + 1) * q + i) for j in range(steps) for i in range(q)]
        cen = [sum(row, Vector()) / q for row in ring]
        far = lambda c, cen=cen: c - min(cen, key=lambda w: abs(w.x - c.x))  # noqa: E731
        m.add(v, g[:-q], fab, smooth=True, hint=far)
        m.add(v, g[-q:], edge if lod < 2 else fab, smooth=True, hint=far)
        m.add([tuple(p + (o - p) * 0.12) for row, o in zip(ring, cen) for p in row], g, inside, smooth=True, hint=lambda c, far=far: -far(c))
    if lod < 2:  # the collar, crossed left over right, as it is worn by the living
        for e, y in ((1, -0.012), (-1, 0.0)):
            pts = [Vector((e * 0.085 * s, 0.03, bar + 0.09)), Vector((e * 0.1 * s, -0.1 * s + y, bar - 0.02)), Vector((e * 0.02 * s, -0.155 * s + y, bar - 0.24 * s)), Vector((-e * 0.12 * s + wind * 0.05, -0.142 * s + y, bar - 0.5 * s))][:4 if e > 0 else 3]
            v = [tuple(p + Vector((d * 0.033 * s, 0, -d * 0.012))) for p in pts for d in (-1, 1)]
            v += [(x, y1 + 0.03, z) for x, y1, z in v]
            m.add(v, [f for i in range(0, 2 * len(pts) - 2, 2) for f in ((i, i + 1, i + 3, i + 2), (i, i + 2, i + 2 + 2 * len(pts), i + 2 * len(pts)), (i + 1, i + 3, i + 3 + 2 * len(pts), i + 1 + 2 * len(pts)))], edge, smooth=False, hint=lambda c: (0, -1, 0.1))
    if kind in ('sash', 'long', 'small', 'hat') and lod < 2:  # a sash, still tied in the knot its owner tied
        t = 0.36
        z = bar + 0.05 - long_ * s * t
        blow, w = wind * s * t ** 1.8, 0.238 * s
        m.lathe([(w * 1.0, z - 0.045), (w * 1.06, z - 0.03), (w * 1.06, z + 0.03), (w * 1.0, z + 0.045)], edge, n=16 if lod == 0 else 8, M=Matrix.Translation((blow, 0, 0)) @ Matrix.Diagonal((1, 0.66, 1, 1)))
        for e, d in ((-1, 0.55), (1, 0.42)):
            a = Vector((blow + 0.02 * e, -w * 0.72, z))
            pts = [a, a + Vector((0.05 + 0.07 * wind * 4 * 0.25, -0.05, -0.2 * s)), a + Vector((0.12 + wind * 0.7 * d, -0.03 - 0.03 * e, -d * s))]
            v = [tuple(p + Vector((g_ * 0.03 * s, 0, 0))) for p in pts for g_ in (-1, 1)]
            for h in (-1, 1):
                m.add([(x, y + h * 0.004, zz) for x, y, zz in v], [(0, 1, 3, 2), (2, 3, 5, 4)], edge, smooth=False, hint=(0, h, 0))
        P.ball(m, (blow, -w * 0.72, z), 0.04 * s, edge, n=6, rings=4)
    if kind == 'hat':
        straw = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
        M = Matrix.Translation((0, 0, bar + 0.2)) @ Matrix.Rotation(0.2, 4, 'Y')
        m.lathe([(0.36, -0.02), (0.2, 0.07), (0.06, 0.17), (0, 0.18)], straw, n=(14, 9, 6)[lod], smooth=False, M=M)
        m.lathe([(0.36, -0.022), (0.05, 0.13), (0, 0.13)], P.flat('#7d6a42', name='wildStrawIn'), n=(14, 9, 6)[lod], smooth=False, M=M, hint=(0, 0, -1))
    if kind == 'long' and lod == 0:  # a pack, hung where its owner's back would be
        P.sack(m, G.dot('#7d6a4a'), 0.34, 0.4, M=Matrix.Translation((0.02, 0.24, bar - 0.55)), rope=ropemat())
        rope(m, (0.02, 0.2, bar - 0.2), (0.0, 0.0, bar + 0.02), 0.012)
    if lod < 2:
        for i in range(7 if lod == 0 else 4):
            a = TAU * i / 7
            C._rock(m, rnd, (0.2 * math.cos(a), 0.2 * math.sin(a), 0.05), (rnd.uniform(0.12, 0.17), 0.12, rnd.uniform(0.09, 0.13)), C._rockmat())
    return L._out(m, cols, bar + 0.4, points=[_pt('hem', (0, -0.75, 0), 180)])


# -- Frostpeak: umbrella, nest, kites, sled ----------------------------------------------------------------------------------------------

def paper_umbrella(m, spec):
    """An umbrella of oiled paper, wide enough for two. Held where height 0 is; its paper is patched once, in a paper that nearly matches.
    `shut`: folded, to be carried."""
    paper, band, rib, dark = P.flat('#c0713a', name='wildOiled'), P.flat('#8f3a2e', name='wildOiledBand'), P.timber('#b98a52'), P.timber(P.WOOD_DARK)
    n, top = 24, 0.98
    m.lathe([(0, -0.32), (0.017, -0.32), (0.019, -0.1), (0.015, 0.12), (0.012, top + 0.02)], rib['Z'], n=8)
    m.lathe([(0.0195, -0.2), (0.024, -0.18), (0.024, 0.02), (0.0195, 0.04)], P.flat(HEMP, name='wildHemp'), n=8)
    m.lathe([(0, -0.35), (0.022, -0.345), (0.022, -0.31), (0, -0.305)], dark['Z'], n=8, smooth=False)
    if spec.get('shut'):
        prof = [(0.03, 0.18), (0.05, 0.2), (0.058, 0.5), (0.045, 0.8), (0.022, top - 0.03), (0.0, top + 0.02)]
        v, k = [], 24
        for r, z in prof[:-1]:
            v += [(r * (1 if i % 2 else 0.66) * math.cos(TAU * i / k), r * (1 if i % 2 else 0.66) * math.sin(TAU * i / k), z) for i in range(k)]
        for j in range(len(prof) - 2):
            m.add(v, [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for i in range(k)], band if j == 1 else paper, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
        m.add(v[:k] + [(0, 0, 0.2)], [(i, (i + 1) % k, k) for i in range(k)], paper, smooth=False, hint=(0, 0, -1))
        m.lathe([(0.03, top - 0.06), (0.034, top - 0.04), (0.018, top + 0.03), (0.012, top + 0.09), (0, top + 0.1)], dark['Z'], n=8)
        m.lathe([(0.056, 0.44), (0.063, 0.45), (0.063, 0.47), (0.056, 0.48)], P.flat(HEMP, name='wildHemp'), n=12)
        return
    R = 0.8

    def z_at(r):
        return top - 0.27 * (r / R) ** 1.25
    rings = [(0.05, paper), (0.2, paper), (0.44, paper), (0.56, band), (0.6, paper), (0.72, paper), (R, None)]
    for up in (1, -1):
        for (r0, mat), (r1, _) in zip(rings, rings[1:]):
            v = []
            for r in (r0, r1):
                for i in range(n * 2):  # each panel is drawn a little in between its ribs
                    q = r if i % 2 == 0 else r * 0.985
                    a = TAU * i / (2 * n)
                    v.append((q * math.cos(a), q * math.sin(a), z_at(r) - (0.012 * r / R if i % 2 else 0) - (0.0035 if up < 0 else 0)))
            k = 2 * n
            m.add(v, [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], mat if up > 0 else P.flat('#d59a62', name='wildOiledIn'), smooth=False, hint=(0, 0, up))
    for i in range(n):  # ribs, and the stretchers that push them open
        a = TAU * i / n
        c, s = math.cos(a), math.sin(a)
        m.tube([((r * c, r * s, z_at(r) - 0.012), 0.0055) for r in (0.02, 0.3, 0.55, R + 0.015)], rib['X'], n=3, side_ref=(0, 0, 1), cap_end=True)
        m.tube([((0.02 * c, 0.02 * s, top - 0.42), 0.0045), ((0.4 * c, 0.4 * s, z_at(0.4) - 0.016), 0.0045)], rib['Z'], n=3, side_ref=(0, 0, 1))
    m.lathe([(0.013, top - 0.46), (0.032, top - 0.45), (0.032, top - 0.4), (0.013, top - 0.39)], dark['Z'], n=10, smooth=False)
    m.lathe([(0.06, z_at(0.05) - 0.004), (0.045, top + 0.015), (0.02, top + 0.03), (0.014, top + 0.075), (0, top + 0.08)], dark['Z'], n=10, smooth=False)
    a = TAU * 5.5 / n  # the patch
    v = [(q * math.cos(b), q * math.sin(b), z_at(q) + 0.001) for q in (0.24, 0.37) for b in (a - 0.17, a, a + 0.17)]
    m.add(v, [(0, 1, 4, 3), (1, 2, 5, 4)], P.flat('#b8643a', name='wildOiledPatch'), smooth=False, hint=(0, 0, 1))


def roc_nest(spec, lod=0):
    """The Thunder Rocs' nest: whole pines, dragged up by the roots and laid round and round until they held each other, with a bowl of boughs and
    down in the middle. On the south side one trunk has slipped, and that is the way in."""
    _, m, rnd, cols = _begin(spec, lod)
    bark, grey, needle = P.flat(BARK, name='wildBark', bands=True), P.flat('#8a8177', name='wildDeadwood', bands=True), [P.flat(c, name='wildNeedle%d' % i) for i, c in enumerate(('#33452f', '#435a3a', '#6d6440'))]
    R = 6.4
    for layer, (count, r, z, tilt) in enumerate(((9, R, 0.12, 3), (9, R - 0.15, 0.72, 5), (9, R + 0.1, 1.3, 7), (8, R + 0.25, 1.86, 9), (7, R + 0.45, 2.36, 12))):
        for k in range(count):
            a = TAU * (k + 0.5 * (layer % 2)) / count + rnd.uniform(-0.07, 0.07) - math.pi / 2
            front = abs((a + math.pi / 2 + math.pi) % TAU - math.pi) < 0.42
            if front and layer > 1:
                continue
            long_ = rnd.uniform(4.0, 5.4) * (0.8 if front else 1)
            rad = rnd.uniform(0.27, 0.42) * (1 - 0.06 * layer)
            c = Vector(((r + rnd.uniform(-0.25, 0.25)) * math.cos(a), (r + rnd.uniform(-0.25, 0.25)) * math.sin(a), z + rad * 0.6))
            yaw, pitch = a + math.pi / 2 + math.radians(rnd.uniform(-13, 13)) * (1 if k % 2 else -1), math.radians(tilt * (1 if (k + layer) % 2 else -1) * rnd.uniform(0.5, 1))
            d = Vector((math.cos(yaw) * math.cos(pitch), math.sin(yaw) * math.cos(pitch), math.sin(pitch)))
            p, q = c - d * long_, c + d * long_
            if min(p.z, q.z) < 0:
                p.z, q.z = max(p.z, 0.05), max(q.z, 0.05)
            mat = grey if rnd.random() < 0.35 else bark
            log(m, rnd, p, q, rad, lod, bark=mat, r1=rad * 0.55, bend=rnd.uniform(-0.3, 0.3), n=8)
            for i in range((6, 2, 0)[lod]):  # broken boughs
                t = rnd.uniform(0.15, 0.9)
                o = p.lerp(q, t)
                side = (d.cross(UP).normalized() * rnd.uniform(-1, 1) + UP * rnd.uniform(-0.1, 1) + d * 0.6).normalized()
                P.pole(m, tuple(o), tuple(o + side * (rad + rnd.uniform(0.25, 0.9))), 0.05 * (1.2 - t * 0.6), mat, n=4)
            if lod == 0 and (k + layer) % 4 == 0:  # torn up with the root on
                for i in range(7):
                    b = TAU * i / 7
                    u = d.cross(UP).normalized()
                    w = u.cross(d)
                    e = p + (u * math.cos(b) + w * math.sin(b)) * rad * rnd.uniform(1.6, 2.7) - d * rnd.uniform(0.1, 0.7)
                    m.tube([(tuple(p + d * 0.15), rad * 0.42), (tuple(p.lerp(e, 0.55) - d * 0.12), rad * 0.24), (tuple(e), 0.03)], mat, n=4, side_ref=(0.2, 0.4, 0.8))
            if lod < 2 and layer > 1 and k % 2 == 0:  # some of it is still green at the tip
                memorial.ragged(m, rnd, tuple(q - d * 0.5), 1.0, needle, max(1, lod), 0.45, count=16)
    for k in range(9 if lod < 2 else 5):  # the first ones they laid, straight across
        x = -5.2 + 10.4 * k / (8 if lod < 2 else 4)
        w = math.sqrt(max(4.0, 7.2 ** 2 - x * x)) + rnd.uniform(-0.3, 0.8)
        log(m, rnd, (x + rnd.uniform(-0.4, 0.4), -w * (0.9 if abs(x) < 2 else 1), 0.22), (x + rnd.uniform(-0.4, 0.4), w, 0.26), rnd.uniform(0.32, 0.42), lod, bark=grey if k % 3 == 1 else bark, r1=0.22, n=8)
    n = (28, 16, 10)[lod]  # the bowl
    prof = [(R + 0.5, 1.35), (R - 0.4, 1.5), (R - 1.5, 1.0), (R - 3.0, 0.62), (0, 0.5)]
    v, f = [], []
    for j, (r, z) in enumerate(prof[:-1]):
        v += [((r + rnd.uniform(-0.12, 0.12)) * math.cos(TAU * i / n), (r + rnd.uniform(-0.12, 0.12)) * math.sin(TAU * i / n), z + rnd.uniform(-0.07, 0.07)) for i in range(n)]
    v.append((0, 0, 0.5))
    e = (len(prof) - 1) * n
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 2) for i in range(n)] + [(e - n + i, e - n + (i + 1) % n, e) for i in range(n)]
    m.add(v, f, P.flat('#6b5c40', name='wildNestBed', scale=8, depth=0.24), smooth=False, hint=(0, 0, 1))
    m.add([(x * 0.96, y * 0.96, z - 0.14) for x, y, z in v], f, P.flat('#4a4030', name='wildNestUnder'), smooth=False, hint=(0, 0, -1))
    down = [P.flat(c, name='wildDown%d' % i) for i, c in enumerate(('#d8d4cc', '#9fa6b4', '#6d7488'))]
    if lod < 2:
        for k in range(150 if lod == 0 else 40):  # twigs, needles and down
            a, r = rnd.uniform(0, TAU), (R - 0.9) * math.sqrt(rnd.random())
            z = 0.52 + (0.12 if r < R - 3 else 0.12 + 0.4 * (r - R + 3) / 2.2)
            at = Vector((r * math.cos(a), r * math.sin(a), z))
            if k % 3:
                b = rnd.uniform(0, TAU)
                d = Vector((math.cos(b), math.sin(b), rnd.uniform(-0.04, 0.12))) * rnd.uniform(0.4, 1.0)
                P.pole(m, tuple(at - d), tuple(at + d), rnd.uniform(0.018, 0.045), grey if k % 2 else bark, n=3)
            else:
                G.leaf(m, tuple(at + UP * 0.02), (math.cos(a * 7), math.sin(a * 7), 0), rnd.uniform(0.35, 0.8), rnd.uniform(0.14, 0.24), down[k // 3 % 3], droop=0.25, rise=0.3, parts=3)
    shell = P.flat('#6f9fc0', name='wildRocShell', scale=6, depth=0.16)
    for x, y, turn, cut in ((1.7, 1.6, 0.5, 0.55), (-0.4, 2.7, -0.7, 0.35)):  # one egg that hatched and one lid of it
        k, r = (12, 8, 5)[lod], 0.72
        prof = [(0, -r)] + [(r * math.sin(math.pi * (0.5 * i / 4)) * 1.0, -r * math.cos(math.pi * 0.5 * i / 4)) for i in range(1, 5)]
        prof = prof if cut > 0.5 else prof[:4]
        M = Matrix.Translation((x, y, 0.55 + r * (0.82 if cut > 0.5 else 0.9))) @ Matrix.Rotation(turn, 4, 'Y') @ Matrix.Rotation(turn * 0.6, 4, 'X')
        T = M.translation.copy()
        v, w = [], []
        for q, z in prof[1:]:
            jag = (0.1 if (q, z) == prof[-1] else 0)
            v += [(q * math.cos(TAU * i / k), q * math.sin(TAU * i / k), z + jag * (1 if i % 2 else -1)) for i in range(k)]
        v.append((0, 0, -r))
        rows = len(prof) - 1
        g = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(rows - 1) for i in range(k)] + [(i, (i + 1) % k, rows * k) for i in range(k)]
        m.add(v, g, shell, smooth=False, M=M, hint=lambda c, o=T: c - o)
        m.add([(a * 0.96, b * 0.96, c * 0.96) for a, b, c in v], g, P.flat('#dfe8ea', name='wildRocShellIn'), smooth=False, M=M, hint=lambda c, o=T: o - c)
    cols.append(((-R + 1.2, -R + 1.2, 0), (R - 1.2, R - 1.2, 0.6)))
    for k in range(16):
        a = TAU * k / 16 - math.pi / 2
        front = k in (0, 1, 15)
        x, y = R * math.cos(a), R * math.sin(a)
        cols.append(((x - 1.15, y - 1.15, 0), (x + 1.15, y + 1.15, 0.75 if k == 0 else 1.3 if front else 2.3)))
    cols.append(((-1.1, -R - 1.9, 0), (1.1, -R - 0.7, 0.4)))
    return L._out(m, cols, 3.4, points=[_pt('chick', (0.3, 0.6, 0.62)), _pt('roc0', (-3.0, 1.6, 0.8), 40), _pt('roc1', (0.2, 5.6, 2.6), 0), _pt('seat', (0, -8.6, 0), 180), _pt('feather', (2.4, -8.0, 0), 25)])


def roc_feather(m, spec):
    """One feather of a Thunder Roc, as long as a boat: 4.4 m from quill to tip, lying as it fell; its edge is the blue of a spark."""
    vane, edge, quill = P.flat('#4a5168', name='wildVane', scale=6, depth=0.14), P.flat('#8fb7e6', name='wildVaneEdge'), P.flat('#e2dccb', name='wildQuill')
    n, S = 18, 2.6

    def spine(t):
        return Vector((-0.85 + 1.7 * t, 0.12 * math.sin(math.pi * t), 0.012 + 0.1 * math.sin(math.pi * t) ** 1.5)) * S
    m.tube([(tuple(spine(k / n)), 0.04 * (1 - 0.85 * k / n) + 0.004) for k in range(n + 1)], quill, n=7, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    for s in (-1, 1):
        rows = []
        for k in range(n + 1):
            t = 0.16 + 0.84 * k / n
            w = (0.17 if s > 0 else 0.115) * math.sin(math.pi * min(0.985, 0.1 + 0.9 * (t - 0.16) / 0.84)) ** 0.55 * S
            c, back = spine(t), Vector((-0.1 * S, 0, 0))
            rows.append([c, c + Vector((0, s * w * 0.72, 0.03)) + back * 0.72, c + Vector((0, s * w, -0.01)) + back])
        for k in range(n):
            gap = 0.24 if (k * 5 + (s > 0)) % 7 == 0 else 0.0  # where the barbs have parted
            a, b = rows[k], [p - (rows[k + 1][0] - rows[k][0]) * gap for p in rows[k + 1]]
            for up in (1, -1):
                m.add([tuple(p + UP * 0.004 * up) for p in (a[0], a[1], b[1], rows[k + 1][0])], [(0, 1, 2, 3)], vane, smooth=False, hint=(0, 0, up))
                m.add([tuple(p + UP * 0.004 * up) for p in (a[1], a[2], b[2], b[1])], [(0, 1, 2, 3)], edge, smooth=False, hint=(0, 0, up))
    down = G.dot('#c9cbd2')
    for k in range(16):
        G.leaf(m, tuple(spine(0.06 + 0.008 * k)), (math.cos(k * 2.3), math.sin(k * 2.3), 0), 0.34, 0.07, down, droop=0.2, rise=0.25, parts=2)


def kite_ramp(spec, lod=0):
    """Where Luo Qingtian starts: a run of boards down a mountain's shoulder and out past it on long legs, turned up at the lip. The shoulder's edge is
    at y 0 and -Y is the air. Behind, a short stair and a cradle for the kite; at the lip, two poles with rags, to see what the wind does."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, old, dark = P.timber(WOOD), P.timber(OLD), P.timber('#6f4827')
    line = [(8.6, 3.3), (5.4, 3.3), (2.2, 2.35), (-1.6, 1.2), (-4.4, 0.72), (-6.4, 0.86), (-7.8, 1.3)]  # y, height of the boards
    half = 1.9

    def high(y):
        for (a, za), (b, zb) in zip(line, line[1:]):
            if b - 1e-6 <= y <= a + 1e-6:
                return za + (zb - za) * (a - y) / (a - b)
        return line[-1][1]
    for (a, za), (b, zb) in zip(line, line[1:]):
        L_ = math.hypot(a - b, za - zb)
        T = Matrix.Translation((0, a, za)) @ Matrix.Rotation(math.atan2(za - zb, a - b), 4, 'X')
        if lod == 0:
            k = round(L_ / 0.27)
            for i in range(k):
                y0, y1 = -L_ * i / k - 0.007, -L_ * (i + 1) / k + 0.007
                e = rnd.uniform(-0.05, 0.06)
                m.box((-half - e, y1, -0.075), (half + rnd.uniform(-0.05, 0.06), y0, -rnd.uniform(0, 0.01)), wood['X'], M=T)
        else:
            m.box((-half, -L_, -0.075), (half, 0, 0), wood['X'], M=T)
        for x in (-1.45, 0, 1.45) if lod < 2 else (-1.45, 1.45):
            m.strut((x, a, za - 0.2), (x, b, zb - 0.2), 0.16, 0.24, old['Y'])
        for s in (-1, 1):
            m.strut((s * (half - 0.05), a, za + 0.05), (s * (half - 0.05), b, zb + 0.05), 0.1, 0.12, old['Y'])  # a kerb for the feet
        cols.append(((-half, b, min(za, zb) - (0.0 if za != zb else 0.3)), (half, a, max(za, zb)), 'ramp') if za > zb else ((-half, b, za), (half, a, zb), 'ramp-') if zb > za else ((-half, b, za - 0.3), (half, a, za)))
    feet = ((8.3, -0.9), (5.2, -0.9), (2.3, -0.9), (0.2, -1.4), (-2.6, -5.0), (-5.6, -7.0))
    for y, ground in feet:
        z = high(y) - 0.3
        away = 0.0 if y > 0 else (0.35 - y) * 0.86  # legs past the edge rake back to the rock
        for s in (-1, 1):
            m.strut((s * 1.45, y, z), (s * (1.75 if y > 0 else 1.5), y + away, ground), 0.2, 0.2, old['Z'])
            if y > 0:
                cols.append(((s * 1.6 - 0.2, y - 0.12, -0.6), (s * 1.6 + 0.2, y + 0.12, z)))
        m.box((-1.75, y - 0.12, z - 0.06), (1.75, y + 0.12, z + 0.17), old['X'])
        if lod < 2 and z > 1.2 and y > 0:
            m.strut((-1.6, y + 0.12, 0.2), (1.45, y + 0.12, z - 0.1), 0.08, 0.11, old['X'])
            m.strut((1.6, y - 0.12, 0.2), (-1.45, y - 0.12, z - 0.1), 0.08, 0.11, old['X'])
    if lod < 2:
        for s in (-1, 1):  # the legs over the air are tied to one another
            m.strut((s * 1.5, -5.6 + 5.95 * 0.86 * 0.4, high(-5.6) - 0.3 - 7.55 * 0.4), (s * 1.48, -2.6, high(-2.6) - 0.35), 0.12, 0.12, old['Z'])
    if lod == 0:
        rub = P.flat('#8f7c63', name='wildWornDeck')
        lip = line[-1][0]
        for x, back, r in ((-0.14, 0.13, 0.075), (0.14, 0.13, 0.075), (0.62, 0.42, 0.042), (0.75, 0.42, 0.042), (1.02, 0.46, 0.036), (1.13, 0.46, 0.036)):
            m.lathe([(r, 0.006), (0, 0.008)], rub, n=8, smooth=False, M=Matrix.Translation((x, lip + back, high(lip + back))) @ Matrix.Rotation(math.atan2(-0.44, 1.4), 4, 'X') @ Matrix.Diagonal((0.8, 1.5, 1, 1)), hint=(0, 0, 1))
    n = 14  # the stair up the back
    for k in range(n):
        z = 3.3 - 3.3 * (k + 1) / n
        lo, hi = (-0.8, 8.6 + 0.3 * k, z - 0.07), (0.8, 8.6 + 0.3 * (k + 1) + 0.03, z)
        if lod < 2:
            m.box(lo, hi, wood['X'])
        cols.append(((lo[0], lo[1], z - 0.3), hi))
    for s in (-1, 1):
        m.strut((s * 0.86, 8.55, 3.12), (s * 0.86, 8.6 + 0.3 * n, -0.1), 0.1, 0.3, old['Y'])
        m.strut((s * 0.92, 8.65, 4.2), (s * 0.92, 8.6 + 0.3 * n - 0.3, 1.15), 0.06, 0.07, dark['Y'])
        for y, z in ((8.65, 3.2), (10.6, 1.35), (12.45, 0.0)):
            m.box((s * 0.92 - 0.045, y - 0.045, z - 0.4 if z > 0.1 else -0.5), (s * 0.92 + 0.045, y + 0.045, z + 1.02), dark['Z'])
        cols.append(((s * 0.92 - 0.06, 8.6, 0), (s * 0.92 + 0.06, 8.6 + 0.3 * n, 1.2), ))
        rail(m, cols, (s * 1.8, 5.45), (s * 1.8, 8.5), 3.3, dark, lod)
        rail(m, cols, (s * 0.98, 8.52), (s * 1.8, 8.52), 3.3, dark, lod)
    red = [P.flat(c, name='wildRag%d' % i) for i, c in enumerate(('#a83a2e', '#d6c08a', '#3f5a6e'))]
    for s in (-1, 1):
        P.pole(m, (s * 1.98, -7.3, 0.9), (s * 2.25, -7.75, 5.0), 0.045, dark['Z'], n=6)
        m.box((min(s * 1.6, s * 2.1), -7.42, 0.82), (max(s * 1.6, s * 2.1), -7.22, 0.98), old['X'])
        for k in range((6, 4, 2)[lod]):
            a = Vector((s * 2.24, -7.72, 4.9 - 0.34 * k))
            far = rnd.uniform(0.9, 1.7)
            v = [a, a - UP * 0.13, a + Vector((s * 0.1, far * 0.5, 0.16)), a + Vector((s * 0.1, far * 0.5, 0.02)), a + Vector((s * 0.02, far, 0.05)), a + Vector((s * 0.05, far, -0.05))]
            for h in (-1, 1):
                m.add([tuple(p + Vector((h * 0.004, 0, 0))) for p in v], [(0, 1, 3, 2), (2, 3, 5, 4)], red[k % 3], smooth=False, hint=(h, 0, 0))
    for y in (6.0, 7.9):  # the cradle
        for s in (-1, 1):
            m.strut((s * 0.95, y, 3.28), (s * 1.12, y, 4.15), 0.09, 0.09, dark['Z'])
            lash(m, (s * 1.085, y, 3.98), (s * 1.11, y, 4.11), 0.06, lod)
        m.box((-1.02, y - 0.05, 3.3), (1.02, y + 0.05, 3.41), dark['X'])
    if lod == 0:
        snow = P.flat(SNOW, name='wildSnow')
        for x0, x1, y0, y1, z in ((-1.85, -1.3, 6.4, 8.3, 3.3), (1.2, 1.86, 5.5, 6.9, 3.3)):
            m.add([(x0, y0, z + 0.004), (x1, y0 + 0.2, z + 0.004), (x1 - 0.1, y1, z + 0.004), (x0, y1 - 0.15, z + 0.004), ((x0 + x1) / 2, (y0 + y1) / 2, z + 0.11)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], snow, smooth=False, hint=(0, 0, 1))
    return L._out(m, cols, 5.1, points=[_pt('kite', (0, 6.9, 4.2)), _pt('start', (0, 5.8, 3.3)), _pt('lip', (0, -7.6, 1.25)), _pt('seat', (0, -7.4, 1.2)), _pt('stairFoot', (0, 13.2, 0), 180)])


def _kite_top(x, y):
    """How high the kite's upper skin is at a point: what is sewn on it lies on it."""
    front = [(0, -1.15), (0.5, -1.02), (1.3, -0.98), (2.1, -0.62), (2.75, 0.12)]
    back = [(0, 0.75), (0.45, 0.5), (1.2, 0.28), (2.0, 0.3), (2.75, 0.14)]
    for i in range(4):
        x0 = front[i][0]
        x1 = front[i + 1][0]
        if x0 <= x <= x1 + 1e-6:
            t = (x - x0) / (x1 - x0)
            lift = [0.97 + 0.16 * (q / 2.75) ** 1.4 for q in (x0, x1)]
            a, c = [Vector((0, p[i][1] + (p[i + 1][1] - p[i][1]) * t, 0)) for p in (front, back)]
            h = lift[0] + (lift[1] - lift[0]) * t
            u = max(0.0, min(1.0, (y - a.y) / max(1e-3, c.y - a.y)))
            crest = h - 0.07 * 0.62 + 0.07
            return h + (crest - h) * u / 0.62 if u < 0.62 else crest + (h - 0.07 - crest) * (u - 0.62) / 0.38
    return 1.1


def rider_kite(spec, lod=0):
    """A kite a person hangs from: a swallow five and a half metres across, paper on split bamboo and a good deal of somebody's quilt, a bar to hold, and on its tail, sewn small, the
    mends. Made round the middle of the bar, which is at height 0; it flies toward -Y."""
    _, m, rnd, _ = _begin(spec, lod)
    silk, pale, blue, cane = P.flat('#e3d8bd', name='wildSilk'), P.flat('#c8553a', name='wildSilkRed'), P.flat('#3a5370', name='wildSilkBlue'), P.timber('#b98a52')
    z = 0.95
    front = [(0, -1.15), (0.5, -1.02), (1.3, -0.98), (2.1, -0.62), (2.75, 0.12)]
    back = [(0, 0.75), (0.45, 0.5), (1.2, 0.28), (2.0, 0.3), (2.75, 0.14)]

    def sheet(pts, faces, mat):
        for h in (1, -1):
            m.add([(x, y, zz + 0.004 * h) for x, y, zz in pts], faces, mat, smooth=False, hint=(0, 0, h))
    for s in (-1, 1):
        lift = [z + 0.02 + 0.16 * (x / 2.75) ** 1.4 for x, _ in front]
        a = [(s * x, y, h) for (x, y), h in zip(front, lift)]
        c = [(s * x, y + 0.0, h - 0.07) for (x, y), h in zip(back, lift)]
        mid = [tuple(Vector(p).lerp(Vector(q), 0.62) + UP * 0.07) for p, q in zip(a, c)]
        n = len(front)
        sheet(a + mid, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], silk)
        sheet(mid + c, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], blue)
        tail = [(0, 0.62, z - 0.04), (s * 0.34, 0.5, z - 0.03), (s * 0.95, 2.0, z + 0.06), (s * 0.5, 1.75, z + 0.0), (s * 0.12, 1.25, z - 0.03)]
        sheet(tail, [(0, 1, 4), (1, 3, 4), (1, 2, 3)], blue if lod else pale)
        if lod < 2:
            m.tube([(p, 0.02 - 0.0028 * i) for i, p in enumerate(a)], cane['X'], n=5, cap_end=True)
            m.tube([((0, -0.1, z + 0.03), 0.017), ((s * 1.25, -0.22, z + 0.11), 0.014), ((s * 2.7, 0.1, z + 0.2), 0.008)], cane['X'], n=4)
            for i in (1, 2, 3):
                m.tube([(a[i], 0.01), (tuple(Vector(mid[i]) + UP * 0.012), 0.009), (c[i], 0.007)], cane['Y'], n=4, side_ref=(1, 0, 0))
            m.tube([((0, 0.5, z - 0.03), 0.013), ((s * 0.95, 2.0, z + 0.065), 0.006)], cane['Y'], n=4, side_ref=(1, 0, 0))
            m.lathe([(0, 0.014), (0.21, 0.012), (0.23, 0.0)], pale, n=14 if lod == 0 else 8, smooth=False, M=Matrix.Translation((s * 1.28, -0.5, lift[2] + 0.035)) @ Matrix.Rotation(-s * 0.05, 4, 'Y'), hint=(0, 0, 1))  # its eyes
            for e in (-0.55, 0.1):  # the cords down to the bar
                rope(m, (s * 0.5, e, z + 0.02), (s * 0.36, 0, 0.02), 0.008, 0, lod)
    m.tube([((0, -1.18, z + 0.02), 0.022), ((0, -0.2, z + 0.055), 0.022), ((0, 1.3, z - 0.02), 0.012)], cane['Y'], n=5, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
    m.lathe([(0, -0.16), (0.08, -0.1), (0.1, 0.02), (0.06, 0.12), (0, 0.15)], blue, n=8 if lod < 2 else 5, M=Matrix.Translation((0, -1.18, z + 0.02)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))  # its head
    P.pole(m, (-0.42, 0, 0), (0.42, 0, 0), 0.02, cane['X'], n=7 if lod == 0 else 4)
    for s in (-1, 1):
        lash(m, (s * 0.12, 0, 0), (s * 0.3, 0, 0), 0.021, lod)
    if lod < 2:
        quilt = [P.flat(c, name='wildQuilt%d' % i) for i, c in enumerate(('#b8643a', '#5f7f8f', '#d6c08a', '#7a5a7a'))]
        for i, (x, y, w, h) in enumerate(((0.62, -0.42, 0.3, 0.26), (0.92, -0.42, 0.3, 0.26), (0.62, -0.16, 0.3, 0.26), (-1.5, -0.3, 0.34, 0.3), (-1.16, -0.3, 0.34, 0.3), (-0.45, -0.75, 0.32, 0.3), (1.9, -0.2, 0.28, 0.26))):
            q = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
            m.add([(a, b, _kite_top(abs(a), b) + 0.012) for a, b in q], [(0, 1, 2, 3)], quilt[(i * 3) % 4], smooth=False, hint=(0, 0, 1))
    if lod == 0:
        for k in range(2):
            a = Vector((0.95 * (1 if k else -1), 2.0, z + 0.06))
            pts = [a, a + Vector((0.05, 0.5, -0.1)), a + Vector((-0.05, 1.0, 0.0)), a + Vector((0.04, 1.6, -0.12))]
            v = [tuple(p + Vector((d * 0.035, 0, 0))) for p in pts for d in (-1, 1)]
            for h in (-1, 1):
                m.add([(x, y, q + 0.003 * h) for x, y, q in v], [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)], pale, smooth=False, hint=(0, 0, h))
    return L._out(m, [], 1.2, points=[_pt('hands', (0, 0, 0))])


def kite_mark(spec, lod=0):
    """What a kite rider aims for: a ring stamped in the snow by somebody small, going round and round, with a rag on a stick at four sides of it and a flag in
    the middle so that it can be seen from the ramp."""
    _, m, rnd, cols = _begin(spec, lod)
    old, red, pale = P.timber(OLD), P.flat('#b8402f', name='wildMark'), P.flat('#e0cf9c', name='wildMarkPale')
    snow, trod = P.flat(SNOW, name='wildSnow'), P.flat('#b9c6d0', name='wildSnowTrod')
    n = (40, 24, 14)[lod]
    for r0, r1, h in ((3.55, 4.0, 0.13), (4.85, 5.35, 0.15)):  # what the feet pushed up on either side
        rows = ((r0, -0.03), (r0 + 0.12, h), (r1 - 0.12, h * 0.9), (r1, -0.03))
        v = [((r + rnd.uniform(-0.05, 0.05)) * math.cos(TAU * i / n), (r + rnd.uniform(-0.05, 0.05)) * math.sin(TAU * i / n), z + (rnd.uniform(-0.03, 0.03) if z > 0 else 0)) for r, z in rows for i in range(n)]
        m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)], snow, smooth=False, hint=(0, 0, 1))
    m.lathe([(4.86, 0.012), (3.99, 0.012)], trod, n=n, smooth=False, hint=(0, 0, 1))
    if lod == 0:
        for k in range(46):  # small boots, side by side
            a, r = TAU * k / 46, 4.43 + (0.13 if k % 2 else -0.13)
            m.lathe([(0.12, 0.0), (0.09, 0.007), (0, 0.007)], P.flat('#8f9fae', name='wildBootprint'), n=7, smooth=False, M=Matrix.Translation((r * math.cos(a), r * math.sin(a), 0.013)) @ kit.rot_z(math.degrees(a)) @ Matrix.Diagonal((0.62, 1.25, 1, 1)), hint=(0, 0, 1))
    for k in range(4):
        a = TAU * (k + 0.5) / 4
        x, y = 5.7 * math.cos(a), 5.7 * math.sin(a)
        P.pole(m, (x, y, -0.9), (x * 1.02, y * 1.02, 1.35), 0.03, old['Z'], n=5 if lod == 0 else 3)
        t, b = Vector((-math.sin(a), math.cos(a), 0)), Vector((x * 1.02, y * 1.02, 1.3))
        v = [b, b - UP * 0.5, b + t * 0.42 - UP * 0.15, b + t * 0.4 - UP * 0.52, b + t * 0.85 - UP * 0.3]
        for h in (-1, 1):
            m.add([tuple(p + Vector((h * 0.004 * math.cos(a), h * 0.004 * math.sin(a), 0))) for p in v], [(0, 1, 3, 2), (2, 3, 4)], pale if k % 2 else red, smooth=False, hint=(h * math.cos(a), h * math.sin(a), 0))
    P.pole(m, (0, 0, -0.9), (0.05, 0, 3.2), 0.045, old['Z'], n=6 if lod == 0 else 4)
    cols.append(((-0.07, -0.07, 0), (0.07, 0.07, 3.2)))
    v = [Vector((0.05, 0, 3.15)), Vector((0.05, 0, 2.55)), Vector((0.9, 0.12, 3.0)), Vector((0.9, 0.12, 2.6)), Vector((2.0, -0.08, 2.82))]
    for h in (-1, 1):
        m.add([tuple(p + Vector((0, h * 0.004, 0))) for p in v], [(0, 1, 3, 2), (2, 3, 4)], red, smooth=False, hint=(0, h, 0))
    return L._out(m, cols, 3.3, points=[_pt('land', (0, -1.2, 0))])


def _mitten(m, M, mat, cuff, thumb=1):
    """One mitten, its cuff at the origin of M and its tip along Y."""
    m.lathe([(0.036, 0), (0.044, 0.03), (0.05, 0.09), (0.046, 0.14), (0.026, 0.178), (0, 0.188)], mat, n=8, M=M @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((1, 0.45, 1, 1)))
    m.lathe([(0.018, 0), (0.02, 0.035), (0.014, 0.06), (0, 0.066)], mat, n=6, M=M @ Matrix.Translation((thumb * 0.036, 0.055, 0)) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Rotation(thumb * 0.7, 4, 'Y') @ Matrix.Diagonal((1, 0.62, 1, 1)))
    m.lathe([(0.038, -0.004), (0.05, 0.0), (0.052, 0.026), (0.04, 0.036)], cuff, n=8, M=M @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((1, 0.56, 1, 1)))


GLOVES = {'A': ('#8f3a2e', '#e3d8bd'), 'B': ('#3f5a6e', '#c9a24a'), 'C': ('#6d5a44', '#d8d4cc')}  # felt red, dyed blue, deerskin with fur


def lost_glove(m, spec):
    """One glove without its fellow, lying palm down."""
    body, cuff = GLOVES[spec['glove']]
    _mitten(m, Matrix.Translation((0, -0.09, 0.0225)), P.flat(body, name='wildGlove' + spec['glove']), P.flat(cuff, name='wildCuff' + spec['glove']), 1 if spec['glove'] != 'B' else -1)
    if spec['glove'] == 'B':  # darned at the tip, in the wrong wool
        m.lathe([(0.0275, 0.176), (0.03, 0.17), (0.044, 0.15), (0.047, 0.145)], G.dot('#b8643a'), n=8, M=Matrix.Translation((0, -0.09, 0.0225)) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Diagonal((1.02, 0.47, 1, 1)))


def bell_sled(spec, lod=0):
    """Granny Mo's sled: runners bent out of one ash tree, a bed of slats, a high painted back, room for two under the furs, and bells on everything that
    moves. A line of gloves hangs along its side, each with no fellow. It goes toward -Y; its shafts end where two reindeer stand."""
    _, m, rnd, cols = _begin(spec, lod)
    ash, dark, red, brass = P.timber('#b98a52'), P.timber('#6f4827'), P.flat('#9a3a2c', name='wildSledRed'), P.flat(BRASS, name='wildBrass', bands=True)
    n = (6, 4, 3)[lod]
    for s in (-1, 1):  # the runners
        x = s * 0.52
        pts = [(x, 1.75, 0.045), (x, 0.4, 0.035), (x, -1.1, 0.035), (x, -1.55, 0.09), (x, -1.86, 0.3), (x, -1.98, 0.62), (x, -1.86, 0.88), (x, -1.66, 0.92)]
        m.tube([(p, 0.042 - 0.002 * i) for i, p in enumerate(pts)], ash['Y'], n=n, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
        if lod < 2:
            m.box((x - 0.022, -1.15, -0.008), (x + 0.022, 1.7, 0.012), iron())
        for y in (-1.0, -0.1, 0.8, 1.5):
            m.strut((x, y, 0.05), (s * 0.46, y, 0.46), 0.06, 0.05, dark['Z'])
            lash(m, (x * 0.99, y, 0.1), (x * 0.97, y, 0.16), 0.036, lod)
        m.box((s * 0.46 - 0.035, -1.35, 0.42), (s * 0.46 + 0.035, 1.68, 0.5), ash['Y'])
        m.tube([((s * 0.46, -1.3, 0.46), 0.03), ((s * 0.5, -1.6, 0.6), 0.026), ((x, -1.93, 0.72), 0.022)], ash['Y'], n=n, side_ref=(1, 0, 0))
    for y in (-1.0, -0.1, 0.8, 1.5):
        m.box((-0.53, y - 0.035, 0.36), (0.53, y + 0.035, 0.43), dark['X'])
    k = 7
    for i in range(k if lod == 0 else 1):  # the slats
        w = 0.88 / k if lod == 0 else 0.88
        x0 = -0.44 + i * w
        m.box((x0 + (0.008 if lod == 0 else 0), -1.32, 0.5), (x0 + w - (0.008 if lod == 0 else 0), 1.7, 0.535), ash['Y'])
    cols += [((-0.56, -1.4, 0), (0.56, 1.72, 0.54)), ((-0.5, 1.2, 0.5), (0.5, 1.8, 1.45))]
    # the seat: sides that rise to the back, painted, with a flower nobody can name on each
    for s in (-1, 1):
        prof = [(0.05, 0.535), (0.02, 0.72), (0.55, 0.86), (1.15, 1.2), (1.55, 1.52), (1.72, 1.5), (1.66, 0.535)]
        m.add([(s * 0.455 + e * 0.018, y, z) for e in (-1, 1) for y, z in prof], [tuple(range(7)), tuple(range(7, 14))] + [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)], red, smooth=False)
        if lod < 2:
            m.tube([((s * 0.455, y, z + 0.012), 0.026) for y, z in prof[1:6]], ash['Y'], n=5, side_ref=(1, 0, 0), cap_start=True, cap_end=True)
            for i in range(6):
                a = TAU * i / 6
                m.lathe([(0.032, 0), (0, 0.012)], P.flat('#e0cf9c', name='wildMarkPale'), n=6, smooth=False, M=Matrix.Translation((s * 0.474, 1.1 + 0.055 * math.cos(a), 0.85 + 0.055 * math.sin(a))) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y'), hint=(s, 0, 0))
            m.lathe([(0.03, 0), (0, 0.018)], brass, n=6, smooth=False, M=Matrix.Translation((s * 0.474, 1.1, 0.85)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y'), hint=(s, 0, 0))
    m.add([(x, y + e, z) for e in (-0.02, 0.02) for x, y, z in ((-0.45, 1.66, 0.535), (0.45, 1.66, 0.535), (0.45, 1.72, 1.5), (0.22, 1.735, 1.66), (0, 1.74, 1.71), (-0.22, 1.735, 1.66), (-0.45, 1.72, 1.5))], [tuple(range(7)), tuple(range(7, 14))] + [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)], red, smooth=False)
    m.box((-0.435, 1.12, 0.535), (0.435, 1.63, 0.86), dark['X'], skip=('bottom',))
    fur = [P.flat(c, name='wildFur%d' % i, scale=8, depth=0.22) for i, c in enumerate(('#7a6552', '#a3917a'))]
    m.add([(x, y, z) for x in (-0.43, 0, 0.43) for y, z in ((1.64, 1.28), (1.5, 0.98), (1.1, 0.94), (1.0, 0.7), (0.85, 0.6), (0.2, 0.56))], [(6 * i + j, 6 * i + j + 1, 6 * i + j + 7, 6 * i + j + 6) for i in range(2) for j in range(5)], fur[0], smooth=False, hint=(0, -0.4, 1))
    if lod == 0:
        for i in range(70):  # tufts, or it is a carpet
            j = rnd.randrange(5)
            row = ((1.64, 1.28), (1.5, 0.98), (1.1, 0.94), (1.0, 0.7), (0.85, 0.6), (0.2, 0.56))
            t = rnd.random()
            y, z = (row[j][q] + (row[j + 1][q] - row[j][q]) * t for q in (0, 1))
            G.leaf(m, (rnd.uniform(-0.42, 0.42), y, z), (rnd.uniform(-0.6, 0.6), -1, 0), 0.13, 0.05, fur[i % 2], droop=0.45, rise=0.35, parts=2)
    # what she carries: two baskets of gloves and a bundle
    if lod < 2:
        for x, y in ((-0.2, -0.85), (0.2, -0.45)):
            P.basket(m, (x, y, 0.535), 0.25, 0.3)
            for i in range(9 if lod == 0 else 0):
                a = 2.4 * i
                g = 'ABC'[i % 3]
                M = Matrix.Translation((x + 0.1 * math.cos(a), y + 0.1 * math.sin(a), 0.8 + 0.02 * (i % 3))) @ kit.rot_z(math.degrees(a * 3)) @ Matrix.Rotation(rnd.uniform(-0.1, 0.7), 4, 'X')
                _mitten(m, M, P.flat(GLOVES[g][0], name='wildGlove' + g), P.flat(GLOVES[g][1], name='wildCuff' + g))
        P.sack(m, P.flat('#a89468', name='wildSack'), 0.4, 0.42, M=Matrix.Translation((-0.17, -0.27, 0.535)), rope=ropemat())
    # the crook with its lamp, and the line of gloves from it to the front
    m.tube([((0.5, 1.62, 0.5), 0.022), ((0.53, 1.66, 1.75), 0.018), ((0.53, 1.5, 2.05), 0.016), ((0.53, 1.25, 2.08), 0.014), ((0.53, 1.12, 1.98), 0.012)], ash['Z'], n=n, side_ref=(1, 0, 0), cap_end=True)
    if lod < 2:
        P.lantern(m, (0.53, 1.12, 2.0), r=0.13, paper=kits.LANTERN_CREAM)
        P.pole(m, (-0.48, -1.28, 0.45), (-0.5, -1.33, 1.35), 0.018, ash['Z'], n=5)
        a, b = Vector((-0.5, -1.33, 1.33)), Vector((-0.47, 1.56, 1.5))
        rope(m, a, b, 0.007, 0.16, lod)
        for i in range(6 if lod == 0 else 0):
            t = (i + 0.8) / 7
            p = a.lerp(b, t) - UP * (4 * 0.16 * t * (1 - t))
            g = 'ACB'[i % 3]
            _mitten(m, Matrix.Translation(p - UP * 0.01) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ Matrix.Rotation(math.pi / 2 + rnd.uniform(-0.3, 0.3), 4, 'Y'), P.flat(GLOVES[g][0], name='wildGlove' + g), P.flat(GLOVES[g][1], name='wildCuff' + g), 1 if i % 2 else -1)
    # shafts and the bow over them, hung with bells
    for s in (-1, 1):
        m.tube([((s * 0.5, -1.5, 0.5), 0.03), ((s * 0.62, -2.6, 0.62), 0.027), ((s * 0.62, -4.3, 0.86), 0.02)], ash['Y'], n=n, side_ref=(1, 0, 0), cap_end=True)
    m.tube([((0.0, -1.5, 0.5), 0.03), ((0, -2.6, 0.62), 0.027), ((0, -4.3, 0.86), 0.02)], ash['Y'], n=n, side_ref=(1, 0, 0), cap_end=True)
    m.box((-0.58, -1.56, 0.46), (0.58, -1.47, 0.54), dark['X'])
    arc = [(0.62 * math.cos(a), -4.15, 0.84 + 1.02 * math.sin(a)) for a in (math.pi * i / 10 for i in range(11))]
    m.tube([(p, 0.026) for p in (arc if lod == 0 else arc[::2])], red, n=n + 1, side_ref=(0, 1, 0), cap_start=True, cap_end=True)

    def bell(at, r):
        m.lathe([(0, 0.0), (r * 0.5, -r * 0.2), (r * 0.9, -r * 0.95), (r, -r * 1.7), (r * 0.8, -r * 1.7), (0, -r * 0.9)], brass, n=8, M=Matrix.Translation(at))
    if lod < 2:
        for i, p in enumerate(arc[1:-1]):
            if lod == 0 or i % 2 == 0:
                bell((p[0], p[1], p[2] - 0.022), 0.045 if i != 4 else 0.075)
        for s in (-1, 1):
            for i in range(5 if lod == 0 else 2):
                t = (i + 0.5) / 5
                bell((s * (0.5 + 0.12 * min(1, t * 2.4)), -1.7 - 2.2 * t, 0.485 + 0.32 * t), 0.036)
    return L._out(m, cols, 2.1, points=[_pt('deer0', (-0.31, -3.4, 0)), _pt('deer1', (0.31, -3.4, 0)), _pt('ride', (0.2, 1.35, 0.9)), _pt('driver', (-0.2, 1.35, 0.9)), _pt('lamp', (0.53, 1.12, 1.7)), _pt('gloves', (-1.1, 0.2, 0), 90)])


# -- the Valley of Wailing Souls: the kneeling officials, the ladder up the needle ---------------------------------------------------------

def _plinth(m, rnd, cols, lod, stone, worn):
    m.box((-0.95, -1.05, -0.9), (0.95, 1.05, 0.14), stone, skip=('bottom',))
    m.taper((0, 0), 0.14, 0.24, (1.8, 2.0), (1.62, 1.82), worn)
    m.box((-0.78, -0.88, 0.24), (0.78, 0.88, 0.46), stone, skip=('bottom',))
    m.box((-0.86, -0.96, 0.46), (0.86, 0.96, 0.56), worn)
    cols.append(((-0.95, -1.05, -0.9), (0.95, 1.05, 0.24)))
    cols.append(((-0.86, -0.96, 0), (0.86, 0.96, 0.56)))
    if lod == 0:
        dark = P.flat(CRACK, name='wildCut')
        for s in (-1, 1):  # a cloud cut on each long side
            for y in (-0.5, 0.0, 0.5):
                m.lathe([(0.08, 0), (0.05, 0.012), (0, 0.012)], dark, n=8, smooth=False, M=Matrix.Translation((s * 0.782, y, 0.35)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y'), hint=(s, 0, 0))


def kneeling_official(spec, lod=0):
    """One of the Ghost King's officials in stone, half as large again as life, on his knees with his tablet before his face. Rank can be read off him
    three ways, as it could off the living: the ridges on his crown (1 to 7), the rings at his belt (1 or 2), and how long his tablet is. `rank` 1 is
    the groom's and 12 the chancellor's. The moss is on his left shoulder (+X), so one that has been moved to the other row wears it on the wrong side."""
    _, m, rnd, cols = _begin(spec, lod)
    rank = spec['rank']
    ridges, rings = (rank + 1) // 2, 2 - rank % 2
    stone, worn, dark, moss = P.flat(SLATE, name='soulStone', bands=True), P.flat(WORN, name='soulWorn', bands=True), P.flat(CRACK, name='wildCut'), P.flat(MOSS, name='soulMoss')
    _plinth(m, rnd, cols, lod, stone, worn)
    _tablet(m, lod, worn, dark)
    n, z = (18, 11, 7)[lod], 0.55
    bow = math.radians(6 + rnd.uniform(-2, 5))  # each bows as low as he felt he should
    B = Matrix.Translation((0, 0.18, z)) @ Matrix.Rotation(bow, 4, 'X')

    def body(prof, sy, y=0.0, mat=stone, M=B):
        m.lathe(prof, mat, n=n, smooth=lod == 0, M=M @ Matrix.Translation((0, y, 0)) @ Matrix.Diagonal((1, sy, 1, 1)))
    # the skirts of the robe, spread over the knees and the heels
    k = n
    v, rows = [], ((0.0, 0.72, 0.84, 0.0), (0.12, 0.72, 0.83, 0.0), (0.34, 0.6, 0.68, 0.02), (0.52, 0.46, 0.46, 0.08), (0.66, 0.38, 0.34, 0.12))
    for q, (h, a, b, y) in enumerate(rows):
        for i in range(k):
            t = TAU * i / k
            f = 1 + (0.045 * math.sin(6 * t + rank) if q < 3 else 0)
            v.append((a * f * math.cos(t), y - 0.02 + b * f * math.sin(t) * (1.0 if math.sin(t) < 0 else 0.86), z + h))
    m.add(v, [(q * k + i, q * k + (i + 1) % k, (q + 1) * k + (i + 1) % k, (q + 1) * k + i) for q in range(len(rows) - 1) for i in range(k)], stone, smooth=lod == 0, hint=lambda c: Vector((c.x, c.y, 0.25)))
    if lod < 2:
        for s in (-1, 1):  # the knees, polished by hands
            P.ball(m, (s * 0.3, -0.52, z + 0.2), 0.26, worn, n=9 if lod == 0 else 6, rings=6 if lod == 0 else 4, squash=(1, 1.2, 0.86))
    body([(0.36, 0.5), (0.37, 0.72), (0.42, 0.98), (0.44, 1.12), (0.34, 1.26), (0.16, 1.33), (0.13, 1.42)], 0.66)
    if lod < 2:
        body([(0.375, 0.66), (0.39, 0.67), (0.39, 0.75), (0.375, 0.76)], 0.68, mat=worn)  # the belt
        for i in range(rings):  # his rings of jade, in stone
            M = B @ Matrix.Translation((0.16 + 0.13 * i, -0.3 + 0.03 * i, 0.55)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(0.035, -0.02), (0.062, -0.02), (0.062, 0.02), (0.035, 0.02)], worn, n=12 if lod == 0 else 7, smooth=False, loop=True, M=M)
            m.box((0.147 + 0.13 * i, -0.31 + 0.03 * i, 0.6), (0.173 + 0.13 * i, -0.24 + 0.03 * i, 0.69), worn, M=B)
    hands = Vector((0, -0.46, 1.0))
    for s in (-1, 1):  # the sleeves come together before him and hang
        ring, q = [], (10, 7, 5)[lod]
        for t, (c, up, down, wide) in enumerate((((s * 0.4, 0.0, 1.12), 0.13, 0.15, 0.15), ((s * 0.46, -0.2, 0.92), 0.13, 0.22, 0.14), ((s * 0.27, -0.4, 0.96), 0.11, 0.42, 0.12), ((s * 0.05, -0.45, 1.0), 0.1, 0.6, 0.11))):
            c = Vector(c)
            along = Vector((-s, -0.35, 0)) if t > 1 else Vector((s * 0.2, -1, 0))
            side = along.cross(UP).normalized()
            ring.append([c + side * wide * math.cos(TAU * i / q) + UP * (up if math.sin(TAU * i / q) > 0 else down) * math.sin(TAU * i / q) for i in range(q)])
        v = [tuple(p) for r in ring for p in r]
        cen = [sum(r, Vector()) / q for r in ring]
        w = [B @ c for c in cen]
        m.add(v, [(a * q + i, a * q + (i + 1) % q, (a + 1) * q + (i + 1) % q, (a + 1) * q + i) for a in range(3) for i in range(q)] + [tuple(3 * q + i for i in range(q))], stone, smooth=lod == 0, M=B, hint=lambda c, w=w: c - min(w, key=lambda o: (o - c).length))
        if lod < 2:
            P.ball(m, (s * 0.045, -0.5, 1.04), 0.075, worn, n=7, rings=5, M=B)
    long_ = 0.34 + 0.025 * rank  # his tablet
    m.box((-0.055, -0.565, 0.94), (0.055, -0.525, 1.06 + long_), worn, M=B)
    if lod == 0:
        for i in range(4):
            m.box((-0.022, -0.571, 1.12 + long_ * 0.2 * i), (0.022, -0.564, 1.12 + long_ * 0.2 * i + 0.035), dark, M=B)
    # the head
    H = B @ Matrix.Translation((0, -0.05, 1.42)) @ Matrix.Rotation(math.radians(10), 4, 'X')
    m.lathe([(0.1, 0.0), (0.15, 0.05), (0.185, 0.16), (0.18, 0.27), (0.17, 0.36), (0, 0.38)], stone, n=n, smooth=lod == 0, M=H @ Matrix.Diagonal((0.92, 1.06, 1, 1)))
    if lod < 2:
        m.add([(-0.022, -0.185, 0.235), (0.022, -0.185, 0.235), (0.034, -0.19, 0.135), (-0.034, -0.19, 0.135), (0, -0.245, 0.145)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], stone, smooth=False, M=H)
        for s in (-1, 1):
            m.box((s * 0.075 - 0.05, -0.197, 0.225), (s * 0.075 + 0.05, -0.15, 0.252), worn, M=H @ Matrix.Rotation(s * -0.12, 4, 'Y'))  # brows
            m.box((s * 0.07 - 0.032, -0.192, 0.196), (s * 0.07 + 0.032, -0.15, 0.206), dark, M=H)  # eyes lowered
            m.box((s * 0.165 - 0.018, -0.03, 0.13), (s * 0.165 + 0.018, 0.04, 0.24), stone, M=H)
        m.box((-0.045, -0.19, 0.098), (0.045, -0.15, 0.107), dark, M=H)
        if rank > 4:  # those who had been in office long enough to grow one
            d = 0.12 + 0.012 * rank
            m.add([(-0.07, -0.16, 0.085), (0.07, -0.16, 0.085), (0.06, -0.205, 0.06), (-0.06, -0.205, 0.06), (0, -0.19, 0.06 - d)], [(0, 1, 2, 3), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], worn, smooth=False, M=H)
    # the crown: a band, a high front swept back, and its ridges
    m.lathe([(0.19, 0.27), (0.2, 0.27), (0.2, 0.37), (0.175, 0.38), (0, 0.4)], stone, n=n, smooth=False, M=H @ Matrix.Diagonal((0.95, 1.06, 1, 1)))
    prof = [(-0.19, 0.37), (-0.1, 0.62), (0.02, 0.7), (0.16, 0.66), (0.2, 0.52), (0.2, 0.37)]
    m.add([(e * (0.15 if y < 0.17 else 0.13), y, h) for e in (-1, 1) for y, h in prof], [tuple(range(6)), tuple(range(6, 12))] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], stone, smooth=False, M=H)
    for i in range(ridges if lod < 2 else 0):
        x = (i - (ridges - 1) / 2) * min(0.075, 0.26 / max(1, ridges - 1) if ridges > 1 else 1)
        _tube_in(m, H, [((x, y - (0.012 if y < 0 else 0), h + 0.01), 0.016) for y, h in prof[:5]], worn, 5 if lod == 0 else 3)
    if lod < 2:
        m.box((-0.33, 0.1, 0.42), (0.33, 0.125, 0.448), worn, M=H)  # the long pin through it
        for s in (-1, 1):
            P.ball(m, (s * 0.33, 0.112, 0.434), 0.03, worn, n=6, rings=4, M=H)
    if lod < 2:  # moss down the side the needle keeps wet, so that it can be read across the court
        for i, (x, y, h, r) in enumerate(((0.36, 0.06, 1.25, 0.13), (0.47, -0.03, 1.235, 0.12), (0.55, -0.13, 1.12, 0.1), (0.25, 0.1, 1.31, 0.09))):
            P.ball(m, (x, y, h), r, moss, n=8 if lod == 0 else 5, rings=5 if lod == 0 else 4, squash=(1.1, 1, 0.42), M=B @ Matrix.Translation((x, y, h)) @ Matrix.Rotation(0.5 + 0.2 * (i == 2), 4, 'Y') @ Matrix.Translation((-x, -y, -h)))
        c, w = 9 if lod == 0 else 5, []
        for q, (h, ra, rb, y) in enumerate(rows):
            half = math.radians((62, 58, 47, 38, 24)[q])
            for i in range(c):
                t = -0.1 + half * (2 * i / (c - 1) - 1) * (rnd.uniform(0.82, 1.12) if i in (0, c - 1) else 1)
                f = 1 + (0.045 * math.sin(6 * t + rank) if q < 3 else 0)
                w.append(((ra * f + 0.016) * math.cos(t), y - 0.02 + (rb * f + 0.016) * math.sin(t) * (1.0 if math.sin(t) < 0 else 0.86), z + h + 0.004))
        m.add(w, [(q * c + i, q * c + i + 1, (q + 1) * c + i + 1, (q + 1) * c + i) for q in range(4) for i in range(c - 1) if not (q == 3 and i in (0, c - 2))], moss, smooth=lod == 0, hint=lambda c: Vector((c.x, c.y, 0.25)))
    if lod == 0:
        for i in range(5):
            a = rnd.uniform(-1.2, 1.2)
            P.ball(m, (0.74 * math.cos(a), 0.8 * math.sin(a), 0.565), rnd.uniform(0.07, 0.13), moss, n=6, rings=4, squash=(1, 1, 0.3))
    cols.append(((-0.66, -0.75, 0.56), (0.66, 0.75, 1.25)))
    cols.append(((-0.46, -0.55, 1.2), (0.46, 0.45, 2.75)))
    return L._out(m, cols, 2.9, points=[_pt('tablet', (0, -1.55, 0), 180)])


def _tube_in(m, M, stations, mat, n):
    m.tube([(tuple(M @ Vector(p)), r) for p, r in stations], mat, n=n, side_ref=tuple(M.to_3x3() @ Vector((1, 0, 0))), cap_start=True, cap_end=True)


def empty_plinth(spec, lod=0):
    """The thirteenth plinth, that has nobody: a dent worn in the top by whoever has always sat on it, half a bun in a cloth, and before it a tablet as smooth as
    a river stone."""
    _, m, rnd, cols = _begin(spec, lod)
    stone, worn, dark = P.flat(SLATE, name='soulStone', bands=True), P.flat(WORN, name='soulWorn', bands=True), P.flat(CRACK, name='wildCut')
    _plinth(m, rnd, cols, lod, stone, worn)
    _tablet(m, lod, worn, None)
    if lod < 2:
        m.lathe([(0.46, 0.563), (0.3, 0.566), (0, 0.566)], stone, n=16 if lod == 0 else 9, smooth=False, M=Matrix.Translation((0, -0.2, 0)) @ Matrix.Diagonal((1.05, 0.85, 1, 1)), hint=(0, 0, 1))
        m.lathe([(0.52, 0.561), (0.46, 0.59), (0.4, 0.566)], worn, n=16 if lod == 0 else 9, smooth=False, M=Matrix.Translation((0, -0.2, 0)) @ Matrix.Diagonal((1.05, 0.85, 1, 1)), hint=(0, 0, 1))
        cloth, bun = G.dot('#b8643a'), P.flat('#e8dcc0', name='wildBun')
        for k, turn in enumerate((12, 55)):  # the cloth, its corners out
            v = [(0.17 * math.cos(math.radians(turn + 90 * i)), 0.17 * math.sin(math.radians(turn + 90 * i)), 0.572 + 0.01 * k + 0.02 * (i % 2)) for i in range(4)]
            m.add([(x + 0.1, y - 0.22, z) for x, y, z in v], [(0, 1, 2, 3)], cloth, smooth=False, hint=(0, 0, 1))
        M = Matrix.Translation((0.1, -0.22, 0.585)) @ kit.rot_z(30)
        k = 9 if lod == 0 else 6
        arc = [(0.075 * math.cos(math.pi * i / k), 0.075 * math.sin(math.pi * i / k)) for i in range(k + 1)]
        v = [(x, y, 0) for x, y in arc] + [(x * 0.75, y * 0.75, 0.045) for x, y in arc] + [(0, 0.0, 0.065)]
        m.add(v, [(i, i + 1, k + 2 + i, k + 1 + i) for i in range(k)] + [(k + 1 + i, k + 2 + i, 2 * k + 2) for i in range(k)] + [(0, k, 2 * k + 1, 2 * k + 2, k + 1)], bun, smooth=False, M=M)
        P.ball(m, tuple(M @ Vector((0, -0.002, 0.028))), 0.024, G.dot('#5a2f24'), n=6, rings=4, squash=(1.2, 0.3, 0.8))
        P.ball(m, (-0.6, 0.6, 0.565), 0.14, P.flat(MOSS, name='soulMoss'), n=6, rings=4, squash=(1, 1, 0.3))
    return L._out(m, cols, 0.8, points=[_pt('stand', (0, -1.7, 0), 180), _pt('place', (0, -0.2, 0.56)), _pt('tablet', (0, -1.55, 0), 180)])


def needle_rungs(spec, lod=0):
    """Ten metres of bronze rungs let into the rock, one a foot, green where nobody holds them and bright in the middle where everybody does. The rock's
    face is at y 0 and the rungs stand out toward -Y. Put one length over another."""
    _, m, rnd, cols = _begin(spec, lod)
    green, bright = P.flat(VERDI, name='wildVerdigris', bands=True), P.flat('#b9964c', name='wildHeld')
    n = 30
    for k in range(n):
        z, x, w, y = 0.2 + k * 10 / n, 0.03 * math.sin(k * 1.7), 0.24, -0.17
        if lod == 2:
            if k % 2 == 0:
                m.box((x - w, y - 0.02, z - 0.02), (x + w, y + 0.02, z + 0.02), green)
            continue
        c = 5 if lod == 0 else 3
        for s in (-1, 1):
            m.tube([((x + s * w, 0.2, z), 0.02), ((x + s * w, y + 0.03, z), 0.02), ((x + s * (w - 0.03), y, z), 0.019), ((x + s * 0.13, y, z), 0.018)], green, n=c)
            if lod == 0:
                m.box((x + s * w - 0.05, -0.02, z - 0.05), (x + s * w + 0.05, 0.1, z + 0.05), green)
        m.tube([((x - 0.131, y, z), 0.0185), ((x + 0.131, y, z), 0.0185)], bright, n=c)
    # two rails that carry the rungs, and every two and a half metres a pair of arms from them deep into the rock: where the face draws back, one sees what holds
    for s in (-1, 1):
        m.box((s * 0.27 - 0.03, -0.03, 0.0), (s * 0.27 + 0.03, 0.05, 10.0), iron())
        for k in range(4):
            z = 0.9 + 2.5 * k
            m.strut((s * 0.27, 0.02, z), (s * 0.5, 2.9, z + 0.25), 0.07, 0.07, iron())
            if lod < 2:
                m.strut((s * 0.27, 0.02, z - 0.75), (s * 0.44, 2.2, z + 0.15), 0.05, 0.05, iron())
                m.box((s * 0.27 - 0.06, -0.05, z - 0.07), (s * 0.27 + 0.06, 0.07, z + 0.07), green)
    cols.append(((-0.28, -0.2, 0), (0.28, 0.1, 10)))
    return L._out(m, cols, 10, points=[_pt('foot', (0, -0.5, 0), 180), _pt('top', (0, -0.2, 10), 180)])


def needle_ledge(spec, lod=0):
    """A place to breathe: two slabs on iron arms, a chain at hand height, a gourd of water somebody fills. The rock is behind it, at y 0 and beyond;
    the rungs come up through the gap at its left end (x -1.2) and go on from there."""
    _, m, rnd, cols = _begin(spec, lod)
    stone, green = P.flat(WORN, name='soulWorn', bands=True), P.flat(VERDI, name='wildVerdigris', bands=True)
    for x0, x1 in ((-0.85, 0.55), (0.57, 1.9)):
        m.box((x0, -1.25 + rnd.uniform(-0.05, 0.05), -0.16), (x1, 0.45, -rnd.uniform(0, 0.015)), stone)
    cols.append(((-0.85, -1.25, -0.16), (1.9, 0.45, 0)))
    for x in (-0.6, 0.56, 1.65):
        m.strut((x, -1.1, -0.2), (x, 0.4, -0.2), 0.08, 0.08, iron())
        m.strut((x, -1.0, -0.2), (x, 0.3, -1.25), 0.07, 0.07, iron())
    posts = [(-0.8, -1.15), (0.55, -1.15), (1.82, -1.15)]
    for x, y in posts:
        m.box((x - 0.03, y - 0.03, -0.18), (x + 0.03, y + 0.03, 1.0), iron())
        if lod < 2:
            P.ball(m, (x, y, 1.02), 0.05, green, n=7, rings=5)
    ends = [(-0.8, 0.3)] + posts + [(1.82, 0.3)]
    ends[0], ends[-1] = (-0.8, 0.25), (1.82, 0.25)
    for (ax, ay), (bx, by) in zip(ends[1:], ends[2:]):
        a, b = Vector((ax, ay, 0.96)), Vector((bx, by, 0.96))
        if lod == 0:  # links, turned one across the next
            c = max(6, round((b - a).length / 0.085))
            for i in range(c):
                t = (i + 0.5) / c
                p = a.lerp(b, t) - UP * (0.52 * t * (1 - t))
                d = (b - a).normalized() + UP * (-0.52 * (1 - 2 * t)) / (b - a).length
                T = Matrix.Translation(p) @ d.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Rotation(math.pi / 2 * (i % 2), 4, 'X')
                m.tube([(tuple(T @ Vector((0.062 * math.cos(q), 0.028 * math.sin(q), 0))), 0.0095) for q in (TAU * j / 8 for j in range(9))], iron(), n=3, side_ref=tuple(T.to_3x3() @ Vector((0, 0, 1))))
        elif lod == 1:
            rope(m, a, b, 0.02, 0.13, lod, iron())
        cols.append(((min(ax, bx) - 0.05, min(ay, by) - 0.05, 0), (max(ax, bx) + 0.05, max(ay, by) + 0.05, 1.0)))
    if lod < 2:
        m.tube([((0.95 + 0.0, 0.02, 1.35), 0.018), ((0.95, -0.14, 1.35), 0.016), ((0.95, -0.16, 1.41), 0.014)], iron(), n=5, side_ref=(1, 0, 0), cap_end=True)
        m.lathe([(0, 0), (0.085, 0.02), (0.1, 0.09), (0.05, 0.17), (0.062, 0.23), (0.03, 0.29), (0, 0.3)], P.flat('#a87a3c', name='wildGourd'), n=9, M=Matrix.Translation((0.95, -0.135, 1.03)))
        rope(m, (0.95, -0.135, 1.31), (0.95, -0.15, 1.38), 0.008)
        m.box((0.6, -0.1, 0.0), (1.55, 0.3, 0.36), stone, skip=('bottom',))  # a block to sit on
        cols.append(((0.6, -0.1, 0), (1.55, 0.3, 0.36)))
    return L._out(m, cols, 1.4, points=[_pt('rungsIn', (-1.2, 0, 0)), _pt('rungsOn', (-1.2, 0, 0)), _pt('seat', (1.05, -0.05, 0.36)), _pt('stand', (0, -0.6, 0))])


def needle_bell(spec, lod=0):
    """The bell at the top of the Needle Ladder: two leaning posts let into the rock, a hat of boards, and room under it for one person and the wind.
    The bell itself is `ladderBellSwing`, hung at the point `bell`."""
    _, m, rnd, cols = _begin(spec, lod)
    old, dark = P.timber(OLD), P.timber('#6f4827')
    for s in (-1, 1):
        m.strut((s * 1.0, 0, -0.7), (s * 0.68, 0, 2.62), 0.19, 0.19, dark['Z'])
        cols.append(((s * 0.95 - 0.16, -0.12, 0), (s * 0.85 + 0.16, 0.12, 2.6)))
        for e in (-1, 1):
            m.strut((s * 0.97, e * 0.75, -0.5), (s * 0.84, 0, 1.15), 0.12, 0.12, old['Z'])
            if lod < 2:
                C._rock(m, rnd, (s * 1.0, e * 0.8, 0.05), (0.26, 0.22, 0.17), P.flat(SLATE, name='soulStone', bands=True))
        lash(m, (s * 0.853, 0, 0.98), (s * 0.838, 0, 1.12), 0.15, lod)
    m.box((-1.05, -0.09, 2.36), (1.05, 0.09, 2.56), dark['X'])
    for y in (-0.42, 0.42):
        m.box((-1.02, y - 0.04, 2.6), (1.02, y + 0.04, 2.69), old['X'])
    for s in (-1, 1):
        m.box((s * 0.69 - 0.05, -0.55, 2.54), (s * 0.69 + 0.05, 0.55, 2.63), old['Y'])
    board_roof(m, rnd, (1.3, 0.78), (1.3, 0.0), 2.6, 3.12, lod, stones=False)
    if lod < 2:
        m.lathe([(0, -0.045), (0.05, -0.045), (0.05, 0.045), (0, 0.045)], iron(), n=8, smooth=False, M=Matrix.Translation((0, 0, 2.33)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        m.box((-0.06, -0.075, 2.3), (0.06, 0.075, 2.38), iron())
        for i in range(9):  # strips of cloth, one for each first climb
            x = -0.85 + 0.21 * i
            c = ('#a83a2e', '#d6c08a', '#3f5a6e')[i % 3]
            h = rnd.uniform(0.3, 0.6)
            for f in (-1, 1):
                m.add([(x, -0.465 + 0.003 * f, 2.62), (x + 0.07, -0.465 + 0.003 * f, 2.62), (x + 0.1, -0.5 + 0.003 * f, 2.62 - h), (x + 0.04, -0.5 + 0.003 * f, 2.62 - h * 0.9)], [(0, 1, 2, 3)], P.flat(c, name='wildRag%d' % (i % 3)), smooth=False, hint=(0, f, 0))
    return L._out(m, cols, 3.2, points=[_pt('bell', (0, 0, 2.3)), _pt('stand', (0, -1.0, 0), 180), _pt('seat', (0, 1.3, 0), 180)])


def bell_swing(m, spec):
    """The Needle Ladder's bell, with its clapper and the cord the climbers pull. It swings about X from the point it hangs by, height 0."""
    br, green = P.flat(BRONZE, name='wildBronze', bands=True), P.flat(VERDI, name='wildVerdigris', bands=True)
    m.tube([((0, 0.055 * math.cos(a), -0.075 + 0.055 * math.sin(a)), 0.018) for a in (TAU * k / 12 for k in range(13))], br, n=6, side_ref=(1, 0, 0))
    m.lathe([(0, -0.12), (0.14, -0.125), (0.21, -0.17), (0.235, -0.3), (0.25, -0.5), (0.285, -0.68), (0.345, -0.8), (0.345, -0.84), (0.31, -0.84), (0.25, -0.68), (0.21, -0.3), (0.12, -0.17), (0, -0.165)], br, n=24)
    for z, r in ((-0.27, 0.231), (-0.55, 0.258), (-0.74, 0.31)):
        m.lathe([(r - 0.006, z + 0.022), (r + 0.016, z + 0.012), (r + 0.018, z - 0.012), (r + 0.002, z - 0.022)], green, n=24)
    for k in range(12):
        a = TAU * k / 12
        for z, r in ((-0.36, 0.238), (-0.45, 0.246)):
            m.lathe([(0.017, -0.004), (0.012, 0.016), (0, 0.02)], br, n=6, M=Matrix.Translation((r * math.cos(a), r * math.sin(a), z)) @ kit.rot_z(math.degrees(a)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
    P.pole(m, (0, 0, -0.15), (0, 0, -0.74), 0.012, iron(), n=5)
    P.ball(m, (0, 0, -0.78), 0.055, iron(), n=8, rings=6)
    m.tube([((0, 0, -0.8), 0.011), ((0.01, -0.02, -1.15), 0.011), ((0, 0, -1.4), 0.011)], ropemat(), n=5, side_ref=(1, 0, 0), cap_end=True)
    lash(m, (0, 0, -1.42), (0, 0, -1.3), 0.012)


def straw_mat(spec, lod=0):
    """The mat at the foot: straw four hands deep in a net, with the hollow in the middle that says it has been needed."""
    _, m, rnd, cols = _begin(spec, lod)
    straw, pale = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2), P.flat('#d0b878', name='wildStrawPale')
    nx, ny = (13, 11) if lod == 0 else (7, 6) if lod == 1 else (4, 4)
    a, b = 2.3, 1.9

    def at(i, j, out=0.0):
        x, y = -a + 2 * a * i / (nx - 1), -b + 2 * b * j / (ny - 1)
        edge = min(1.0, 4.0 * min(1 - abs(x) / (a + 0.02), 1 - abs(y) / (b + 0.02)))
        rr = math.hypot(x / 1.1, (y + 0.1) / 0.9)
        h = 0.06 + 0.4 * math.sqrt(max(0, edge)) - 0.16 * math.exp(-rr * rr * 2.2)
        bow = 1 - 0.07 * (abs(x) / a) ** 2 * (abs(y) / b) ** 2 * 2
        return Vector((x * bow, y * bow, h + out + 0.02 * math.sin(i * 2.1 + j * 1.3)))
    v = [tuple(at(i, j)) for j in range(ny) for i in range(nx)]
    m.add(v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], straw, smooth=False, hint=(0, 0, 1))
    rim = [at(i, 0) for i in range(nx)] + [at(nx - 1, j) for j in range(1, ny)] + [at(i, ny - 1) for i in range(nx - 2, -1, -1)] + [at(0, j) for j in range(ny - 2, 0, -1)]
    k = len(rim)
    m.add([tuple(p) for p in rim] + [(p.x * 0.985, p.y * 0.985, -0.3) for p in rim], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], straw, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    if lod == 0:
        for i in range(1, nx - 1, 2):
            m.tube([(tuple(at(i, j, 0.012)), 0.011) for j in range(ny)], ropemat(), n=3, side_ref=(1, 0, 0))
        for j in range(1, ny - 1, 2):
            m.tube([(tuple(at(i, j, 0.016)), 0.011) for i in range(nx)], ropemat(), n=3)
        for q in range(110):
            x, y, t = rnd.uniform(-a, a) * 0.97, rnd.uniform(-b, b) * 0.97, rnd.uniform(0, TAU)
            if q % 3 == 0:  # round the edge, where it comes out
                p = rim[rnd.randrange(k)]
                x, y, z = p.x, p.y, rnd.uniform(0.03, max(0.04, p.z))
                t = math.atan2(y, x) + rnd.uniform(-0.8, 0.8)
            else:
                i, j = (x + a) / (2 * a) * (nx - 1), (y + b) / (2 * b) * (ny - 1)
                z = at(round(i), round(j)).z
                p = at(round(i), round(j))
                x, y = p.x, p.y
            d = Vector((math.cos(t), math.sin(t), rnd.uniform(-0.05, 0.4))) * rnd.uniform(0.14, 0.3)
            P.pole(m, tuple(Vector((x, y, z)) - d * 0.3), tuple(Vector((x, y, z)) + d), 0.007, pale, n=3)
    cols.append(((-a * 0.95, -b * 0.95, -0.3), (a * 0.95, b * 0.95, 0.34)))
    return L._out(m, cols, 0.5, points=[_pt('stand', (0, 0, 0.34), 180)])


def water_barrel(m, spec):
    """A barrel of water for the basket at the top, a dipper hung on its rim."""
    wood = P.timber(WOOD)
    P.barrel(m, wood['Z'], iron(), 0.33, 0.82)
    m.lathe([(0.225, 0.785), (0, 0.785)], P.flat('#6f8a90', name='wildWater'), n=12, smooth=False, hint=(0, 0, 1))
    P.pole(m, (0.24, -0.1, 0.86), (0.33, -0.12, 0.5), 0.011, wood['Z'], n=5)
    m.lathe([(0, 0), (0.05, 0), (0.055, 0.08), (0.045, 0.08), (0.04, 0.015), (0, 0.015)], P.flat('#a87a3c', name='wildGourd'), n=9, smooth=False, M=Matrix.Translation((0.375, -0.13, 0.42)))


def robe_pole(spec, lod=0):
    """Number forty-one: a pole with its crossbar and nothing on it, a peg polished where somebody has hung things up and taken them away."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, bar = P.timber(OLD), 2.0
    m.lathe([(0.05, -0.7), (0.038, bar + 0.3), (0, bar + 0.34)], wood['Z'], n=(7, 5, 3)[lod])
    P.pole(m, (-0.78, 0, bar), (0.78, 0, bar - 0.02), 0.026, wood['X'], n=5 if lod == 0 else 3)
    lash(m, (-0.05, 0, bar - 0.01), (0.05, 0, bar - 0.01), 0.055, lod)
    if lod < 2:
        for i in range(7 if lod == 0 else 4):
            a = TAU * i / 7
            C._rock(m, rnd, (0.2 * math.cos(a), 0.2 * math.sin(a), 0.05), (rnd.uniform(0.12, 0.17), 0.12, rnd.uniform(0.09, 0.13)), C._rockmat())
    cols.append(((-0.12, -0.12, 0), (0.12, 0.12, bar)))
    return L._out(m, cols, bar + 0.4, points=[_pt('hem', (0, -0.75, 0), 180)])


def mender_bench(spec, lod=0):
    """Ying Suyi's bench among the robes: a plank to sit on, a sleeve across it with the needle left in, and a board with nine greys on nine pegs and a tenth
    peg that has blue."""
    _, m, rnd, cols = _begin(spec, lod)
    wood, old = P.timber(WOOD), P.timber(OLD)
    m.box((-0.85, -0.2, 0.4), (0.85, 0.2, 0.46), wood['X'])
    for x in (-0.65, 0.65):
        m.box((x - 0.04, -0.17, -0.1), (x + 0.04, 0.17, 0.4), old['Z'], skip=('bottom', 'top'))
    m.box((-0.62, -0.02, 0.18), (0.62, 0.02, 0.26), old['X'])
    for x in (-0.6, 0.6):
        m.strut((x, 0.26, -0.2), (x, 0.36, 1.32), 0.06, 0.05, old['Z'])
    m.box((-0.72, 0.28, 0.82), (0.72, 0.32, 1.3), wood['X'], M=Matrix.Rotation(-0.06, 4, 'X') @ Matrix.Translation((0, 0.03, 0)))
    if lod < 2:
        greys = ['#c9c9c4', '#b5b7b4', '#a3a6a5', '#93979a', '#858a8f', '#777c80', '#686c6e', '#8f8a82', '#a8a090', '#4a6a9a']
        for k in range(10):
            x, z = -0.56 + 0.28 * (k % 5), 1.17 - 0.24 * (k // 5)
            P.pole(m, (x, 0.3, z), (x, 0.13, z + 0.015), 0.009, old['Y'], n=5)
            m.lathe([(0.012, -0.05), (0.035, -0.04), (0.042, 0), (0.035, 0.04), (0.012, 0.05)], G.dot(greys[k]), n=8 if lod == 0 else 5, M=Matrix.Translation((x, 0.2, z + 0.008)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
        cloth = P.flat('#8f9496', name='wildSleeve')
        for h in (1, -1):
            m.add([(x, y, z + 0.004 * h) for x, y, z in ((-0.75, -0.24, 0.3), (-0.4, -0.25, 0.26), (-0.75, -0.2, 0.475), (-0.36, -0.2, 0.48), (-0.72, 0.14, 0.472), (-0.3, 0.17, 0.476))], [(0, 1, 3, 2), (2, 3, 5, 4)], cloth, smooth=False, hint=(0, -0.3 * h, h))
        P.pole(m, (-0.5, -0.05, 0.49), (-0.45, -0.02, 0.53), 0.003, iron(), n=3)
        P.basket(m, (0.55, 0.0, 0.46), 0.13, 0.14)
    cols += [((-0.85, -0.2, 0), (0.85, 0.2, 0.46)), ((-0.72, 0.24, 0), (0.72, 0.38, 1.3))]
    return L._out(m, cols, 1.35, points=[_pt('seat', (0.1, -0.02, 0.46)), _pt('stand', (0, -0.8, 0), 180)])


def roc_crag(spec, lod=0):
    """What the nest stands on: three horns of rock leaning together, the wind side open, so that there is a dry place under it as big as a room. `rocNest` goes
    at the point `nest`. Under it lies what has been dropped: down, a cow's skull, half a mast, and a blue eggshell to keep the snow off."""
    _, m, rnd, cols = _begin(spec, lod)
    rock, bark = C._rockmat(), P.flat('#8a8177', name='wildDeadwood', bands=True)
    top = 4.2
    for a, r, w, lean in ((95, 5.2, 3.3, 0.9), (205, 5.4, 2.7, 1.1), (335, 5.4, 2.7, 1.1)):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        n, rows = (11, 8, 6)[lod], (5, 4, 3)[lod]
        ring = []
        for j in range(rows + 1):
            t = j / rows
            q = r - lean * 1.5 * t
            size = w * (1.15 - 0.42 * t)
            ring.append([(q * c + size * rnd.uniform(0.82, 1.14) * math.cos(TAU * i / n) * (1.0 if abs(c) > 0.5 else 1.25), q * s + size * rnd.uniform(0.82, 1.14) * math.sin(TAU * i / n) * 0.85, -1.6 + (top + 1.6) * t + (rnd.uniform(-0.25, 0.25) if 0 < j < rows else 0)) for i in range(n)])
        v = [p for q in ring for p in q]
        mid = [(sum(p[0] for p in q) / n, sum(p[1] for p in q) / n) for q in ring]
        m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n)], rock, smooth=False, hint=lambda k, mid=mid, rows=rows: Vector((k.x - mid[min(rows, int((k.z + 1.6) / (top + 1.6) * rows))][0], k.y - mid[min(rows, int((k.z + 1.6) / (top + 1.6) * rows))][1], 0)))
        m.add(ring[-1], [tuple(range(n))], rock, smooth=False, hint=(0, 0, 1))
        for z0, z1, k in ((-1.6, 1.4, 1.0), (1.4, top, 0.8)):
            x, y = (r - lean * (0.4 if z0 < 0 else 1.1)) * c, (r - lean * (0.4 if z0 < 0 else 1.1)) * s
            cols.append(((x - w * k, y - w * k * 0.8, z0), (x + w * k, y + w * k * 0.8, z1)))
    if lod < 2:
        shell, inner, bone = P.flat('#6f9fc0', name='wildRocShell', scale=6, depth=0.16), P.flat('#dfe8ea', name='wildRocShellIn'), P.flat('#d9cfb4', name='wildSkull')
        k, r = 14 if lod == 0 else 8, 1.05
        rows = [(r * math.sin(math.pi * 0.62 * i / 6), r * 1.2 * math.cos(math.pi * 0.62 * i / 6)) for i in range(1, 7)]
        T = Matrix.Translation((-1.5, 0.9, 0.62)) @ Matrix.Rotation(math.radians(58), 4, 'Y') @ kit.rot_z(20)
        v = [(q * math.cos(TAU * i / k), q * math.sin(TAU * i / k), z - (0.14 * (i % 2) + 0.1 * math.sin(i * 2.3) if (q, z) == rows[-1] else 0)) for q, z in rows for i in range(k)] + [(0, 0, r * 1.2)]
        g = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(5) for i in range(k)] + [(i, (i + 1) % k, 6 * k) for i in range(k)]
        o = T.translation.copy()
        m.add(v, g, shell, smooth=False, M=T, hint=lambda c: c - o)
        m.add([(a * 0.965, b * 0.965, c * 0.965) for a, b, c in v], g, inner, smooth=False, M=T, hint=lambda c: o - c)
        cols.append(((-2.5, 0.0, 0), (-0.9, 1.9, 1.4)))
        log(m, rnd, (0.6, 2.0, 0.16), (3.0, -2.8, 0.3), 0.17, lod, bark=P.timber('#6e5236')['Y'], r1=0.14, n=9)  # half of a mast, with its band and a rag of its rope
        m.lathe([(0.17, 0), (0.2, 0), (0.2, 0.1), (0.17, 0.1)], iron(), n=9, smooth=False, loop=True, M=_aim((1.3, 0.6, 0.2), (1.7, -0.2, 0.225)))
        rope(m, (1.5, 0.1, 0.36), (2.5, 0.8, 0.03), 0.02, 0, lod)
        S = Matrix.Translation((0.3, -1.6, 0.2)) @ kit.rot_z(28) @ Matrix.Rotation(0.12, 4, 'X')  # the skull
        m.add([(-0.13, 0.22, 0.02), (0.13, 0.22, 0.02), (0.15, 0.0, 0.0), (0.075, -0.32, -0.06), (-0.075, -0.32, -0.06), (-0.15, 0.0, 0.0), (-0.11, 0.2, 0.2), (0.11, 0.2, 0.2), (0.1, 0.0, 0.17), (0.05, -0.3, 0.05), (-0.05, -0.3, 0.05), (-0.1, 0.0, 0.17)],
              [(0, 1, 2, 3, 4, 5), (6, 7, 8, 11), (11, 8, 9, 10), (0, 1, 7, 6), (1, 2, 8, 7), (2, 3, 9, 8), (3, 4, 10, 9), (4, 5, 11, 10), (5, 0, 6, 11)], bone, smooth=False, M=S)
        for s in (-1, 1):
            m.tube([(tuple(S @ Vector(p)), q) for p, q in (((s * 0.1, 0.17, 0.17), 0.045), ((s * 0.3, 0.2, 0.2), 0.038), ((s * 0.43, 0.1, 0.33), 0.022), ((s * 0.42, 0.02, 0.45), 0.005))], bone, n=6, side_ref=(0.1, 0.9, 0.2), cap_end=True)
            m.lathe([(0.04, 0), (0, 0.006)], G.dot('#2b2622'), n=7, smooth=False, M=S @ Matrix.Translation((s * 0.128, 0.0, 0.1)) @ Matrix.Rotation(s * 1.25, 4, 'Y'))
        down = [P.flat(c, name='wildDown%d' % i) for i, c in enumerate(('#d8d4cc', '#9fa6b4', '#6d7488'))]
        for i in range(70 if lod == 0 else 20):
            a, q = rnd.uniform(0, TAU), 3.1 * math.sqrt(rnd.random())
            G.leaf(m, (q * math.cos(a), q * math.sin(a), 0.02), (math.cos(a * 5), math.sin(a * 5), 0), rnd.uniform(0.3, 0.75), rnd.uniform(0.12, 0.24), down[i % 3], droop=0.25, rise=0.3, parts=2)
    return L._out(m, cols, top, points=[_pt('nest', (0, 0, top - 0.1)), _pt('under', (-0.3, -0.4, 0)), _pt('seat', (0.9, -0.6, 0)), _pt('mouth', (0, -5.5, 0), 180), _pt('climb', (3.6, -3.4, 0), 180)])


def children_kite(m, spec):
    """Dong and Little Sparrow's: a sheet, two broom handles and the washing line, some pegs still on it. Lying flat, 2 m across."""
    sheet, stripe, cane, straw = P.flat('#e3dccb', name='wildSheet'), P.flat('#7d9ab0', name='wildSheetStripe'), P.timber('#b98a52'), P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)

    def z(x, y):
        return 0.05 + 0.035 * math.sin(x * 4 + y * 2) * math.cos(y * 3)
    n = 9
    pts = [[(-1.0 + 2.0 * i / n) * (1 - 0.1 * abs(j / n - 0.5)) for i in range(n + 1)] for j in range(n + 1)]
    v = [(pts[j][i], -0.75 + 1.5 * j / n + 0.03 * math.sin(i), z(pts[j][i], -0.75 + 1.5 * j / n)) for j in range(n + 1) for i in range(n + 1)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    for h in (1, -1):
        w = [(x, y, q + 0.003 * h) for x, y, q in v]
        m.add(w, [k for i, k in enumerate(f) if i // n not in (1, 7)], sheet, smooth=False, hint=(0, 0, h))
        m.add(w, [k for i, k in enumerate(f) if i // n in (1, 7)], stripe, smooth=False, hint=(0, 0, h))
    for a, b in (((-0.98, -0.72), (1.0, 0.74)), ((0.98, -0.72), (-0.86, 0.66))):
        P.pole(m, (*a, 0.12), (*b, 0.125 if a[0] < 0 else 0.155), 0.016, cane['X'], n=6)
    M = _aim((1.0, 0.74, 0.125), (1.3, 0.96, 0.1))  # one of them is still a broom
    m.lathe([(0.02, 0), (0.05, 0.05), (0.11, 0.36), (0, 0.33)], straw, n=9, smooth=False, M=M)
    lash(m, tuple(M @ Vector((0, 0, 0.02))), tuple(M @ Vector((0, 0, 0.09))), 0.045)
    m.tube([((0.0, 0.0, 0.16), 0.006), ((0.3, -0.5, 0.12), 0.006), ((0.1, -0.95, 0.03), 0.006), ((-0.5, -1.05, 0.02), 0.006), ((-0.7, -0.9, 0.02), 0.006)], ropemat(), n=4, cap_end=True)
    for x, y in ((0.12, -0.94), (-0.2, -1.0), (-0.45, -1.05)):
        m.box((x - 0.008, y - 0.03, 0.02), (x + 0.008, y + 0.03, 0.045), cane['Y'])


def sled_track(spec, lod=0):
    """Six metres of where the sled has been, along Y, to be laid end to end: two runners' lines and between them the feet of two deer. `spur`: small round
    footprints that go off to +X and come back deeper."""
    _, m, rnd, _ = _begin(spec, lod)
    deep, lip, foot = P.flat('#b9c6d0', name='wildSnowTrod'), P.flat(SNOW, name='wildSnow'), P.flat('#8f9fae', name='wildBootprint')
    if not spec.get('spur'):
        k = (8, 4, 1)[lod]
        for s in (-1, 1):
            x = s * 0.52
            for a, b, h0, h1, mat in ((-0.055, 0.055, 0.012, 0.012, deep), (-0.14, -0.054, 0.0, 0.045, lip), (0.054, 0.14, 0.045, 0.0, lip)):
                v = [(x + q, -3 + 6 * i / k, h + (rnd.uniform(-0.012, 0.012) if mat is lip and 0 < i < k and h > 0 else 0)) for i in range(k + 1) for q, h in ((a, h0), (b, h1))]
                m.add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(k)], mat, smooth=False, hint=(0, 0, 1))
        spots = [(s * 0.3 + (0.1 if (i + (s > 0)) % 2 else -0.1), -2.75 + 0.5 * i, 0) for s in (-1, 1) for i in range(12)]
        for x, y, _ in spots if lod < 2 else ():
            for e in (-1, 1):  # cloven
                m.lathe([(0.04, 0.0), (0, 0.006)], foot, n=6 if lod == 0 else 4, smooth=False, M=Matrix.Translation((x + e * 0.026, y, 0.008)) @ kit.rot_z(e * 9) @ Matrix.Diagonal((0.55, 1.4, 1, 1)), hint=(0, 0, 1))
    else:
        for i in range(9):
            for way, r in ((0.16, 0.085), (-0.16, 0.105)):
                m.lathe([(r, 0.004), (r * 0.7, 0.01), (0, 0.01)], foot, n=(9, 6, 4)[lod], smooth=False, M=Matrix.Translation((0.8 + 0.42 * i, way + (0.09 if i % 2 else -0.09), 0.003)) @ Matrix.Diagonal((1.2, 0.9, 1, 1)), hint=(0, 0, 1))
                if lod == 0:
                    m.lathe([(r + 0.05, 0.0), (r + 0.02, 0.03), (r, 0.004)], lip, n=9, smooth=False, M=Matrix.Translation((0.8 + 0.42 * i, way + (0.09 if i % 2 else -0.09), 0)) @ Matrix.Diagonal((1.2, 0.9, 1, 1)), hint=(0, 0, 1))
    return L._out(m, [], 0)


def _tablet(m, lod, worn, dark):
    """The tablet before a plinth: a slab on edge, leaning back, cut with words or worn of them."""
    M = Matrix.Translation((0, -1.2, 0)) @ Matrix.Rotation(-0.2, 4, 'X')
    m.box((-0.42, -0.05, -0.4), (0.42, 0.05, 0.52), worn, M=M, skip=('bottom',))
    if lod == 0:
        m.box((-0.36, -0.062, 0.02), (0.36, -0.048, 0.46), P.flat(SLATE, name='soulStone', bands=True) if dark else P.flat('#9a94a4', name='wildRubbed'), M=M)
        if dark:
            for i in range(5):
                for j in range(4 if i else 3):
                    m.box((0.25 - 0.13 * i - 0.03, -0.066, 0.37 - 0.1 * j), (0.25 - 0.13 * i + 0.03, -0.061, 0.43 - 0.1 * j), dark, M=M)


def hunters_book(m, spec):
    """The hunters' book, in its tin, on its nail: a flat box with the lid hung open, a book of ninety years in it, and the knotted string of those who came before
    there was writing. Its back is at y 0 and it is hung with its middle at height 0."""
    tin, page, cover = P.flat('#8d9296', name='wildTin'), P.flat('#e2d6b8', name='wildPaper'), G.dot('#7a4a34')
    m.box((-0.17, -0.09, -0.22), (0.17, -0.003, 0.22), tin)
    m.box((-0.145, -0.112, -0.19), (0.145, -0.085, 0.19), cover)
    m.box((-0.13, -0.13, -0.175), (0.137, -0.108, 0.175), page)
    m.box((-0.15, -0.14, -0.193), (-0.138, -0.09, 0.193), cover)
    m.box((0.0, -0.01, -0.22), (0.34, 0.006, 0.22), tin, M=Matrix.Translation((0.17, -0.09, 0)) @ kit.rot_z(-62))
    m.tube([((0, 0.03, 0.31), 0.012), ((0, -0.06, 0.32), 0.012)], iron(), n=6, side_ref=(1, 0, 0), cap_end=True)
    for s in (-1, 1):
        rope(m, (s * 0.14, -0.04, 0.215), (0, -0.045, 0.325), 0.005)
    m.tube([((-0.1, -0.045, 0.29), 0.006), ((-0.21, -0.06, 0.12), 0.006), ((-0.22, -0.06, -0.38), 0.006)], ropemat(), n=4, side_ref=(1, 0, 0), cap_end=True)
    for k in range(7):
        P.ball(m, (-0.2195, -0.06, 0.05 - 0.062 * k), 0.015 + 0.004 * (k % 2), ropemat(), n=6, rings=4)


def wind_shrine_gifts(m, spec):
    """What has blown into the wind shrine's bowl at Undercliff: a hat, a child's kite, half a letter."""
    m.lathe([(0, 0), (0.14, 0), (0.18, 0.05), (0.34, 0.15), (0.35, 0.19), (0.31, 0.18), (0.16, 0.07), (0, 0.06)], P.flat('#6f776f', name='wildShrineBowl', bands=True), n=16, smooth=False)
    T = Matrix.Translation((-0.08, 0.06, 0.17)) @ Matrix.Rotation(0.5, 4, 'X') @ Matrix.Rotation(-0.25, 4, 'Y')
    straw = P.flat('#b59a5e', name='wildStraw', scale=9, depth=0.2)
    m.lathe([(0.25, 0), (0.12, 0.07), (0.02, 0.15), (0, 0.152)], straw, n=14, smooth=False, M=T)
    m.lathe([(0.248, -0.006), (0, 0.13)], P.flat('#8a7340', name='wildStrawIn'), n=14, smooth=False, M=T, hint=lambda c: Vector((0, 0, -1)))
    red, blue = P.flat('#b8402f', name='wildMark'), G.dot('#5f7f8f')
    K = Matrix.Translation((0.2, -0.05, 0.27)) @ kit.rot_z(-30) @ Matrix.Rotation(1.0, 4, 'X')
    for h in (-1, 1):
        m.add([(0, 0.24, 0.002 * h), (0.16, 0.05, 0.002 * h), (0, 0.05, 0.002 * h), (-0.16, 0.05, 0.002 * h)], [(0, 1, 2), (0, 2, 3)], red, smooth=False, M=K, hint=tuple(K.to_3x3() @ Vector((0, 0, h))))
        m.add([(0.16, 0.05, 0.002 * h), (0, -0.22, 0.002 * h), (0, 0.05, 0.002 * h), (-0.16, 0.05, 0.002 * h)], [(0, 1, 2), (1, 3, 2)], blue, smooth=False, M=K, hint=tuple(K.to_3x3() @ Vector((0, 0, h))))
    for a, b in (((0, 0.24, 0.006), (0, -0.22, 0.006)), ((-0.16, 0.05, 0.007), (0.16, 0.05, 0.007))):
        P.pole(m, tuple(K @ Vector(a)), tuple(K @ Vector(b)), 0.005, P.timber('#b98a52')['X'], n=4)
    m.tube([(tuple(K @ Vector((0, -0.22, 0.0))), 0.004), ((0.12, -0.34, 0.12), 0.004), ((0.05, -0.42, 0.01), 0.004), ((-0.1, -0.44, 0.005), 0.004)], ropemat(), n=4, cap_end=True, side_ref=(1, 0, 0))
    L_ = Matrix.Translation((-0.12, -0.2, 0.2)) @ kit.rot_z(20) @ Matrix.Rotation(0.55, 4, 'X')
    edge = [(-0.09, -0.12), (0.09, -0.12), (0.09, 0.03), (0.05, 0.015), (0.02, 0.045), (-0.03, 0.02), (-0.06, 0.05), (-0.09, 0.03)]  # the half there is
    m.add([(x, y, z) for z in (0, 0.003) for x, y in edge], [tuple(range(8)), tuple(range(8, 16))] + [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)], P.flat('#e2d6b8', name='wildPaper'), smooth=False, M=L_)
    for k in range(4):
        m.box((-0.065 + 0.04 * k, -0.1, 0.002), (-0.055 + 0.04 * k, -0.01, 0.0045), G.dot('#2b2622'), M=L_)


def tomb_door_ajar(spec, lod=0):
    """The Ghost King's door when it is no longer shut: laid over `sealedDoor`, at the same spot and the same turn. The dark of the doorway stands before the old shut
    leaves, and in front of that both leaves, each with its half of the seal, one open by a hand and the other by an arm. What is in there keeps a lamp."""
    _, m, rnd, cols = _begin(spec, lod)
    S = L.Stones()
    H, w = 5.6, 2.33
    m.box((-w, -0.34, 0.31), (w, -0.13, H - 0.01), G.dot('#141518'), skip=('bottom', 'top'))
    if lod < 2:
        m.box((-0.5, -0.352, 0.31), (0.75, -0.335, H - 0.6), G.lit('#f0c070') if lod == 0 else G.dot('#f0c070'), skip=('bottom',))
        m.box((-0.52, -0.37, 0.31), (-0.2, -0.33, H - 0.55), G.dot('#141518'), skip=('bottom',))
    n = 28 if lod == 0 else 14
    for s, open_ in ((-1, 9), (1, 27)):
        M = Matrix.Translation((s * w, -0.4, 0)) @ kit.rot_z(s * open_)
        lo, hi = sorted((0.0, -s * (w - 0.02)))
        m.box((lo, -0.24, 0.34), (hi, 0.0, H - 0.06), S.face, M=M)
        c, d = math.cos(math.radians(open_)) * w * 0.9, math.sin(math.radians(open_)) * w
        xs = sorted((s * w, s * (w - c)))
        cols.append(((xs[0], -0.66 - d, 0.3), (xs[1], -0.36, H)))
        if lod == 2:
            continue
        R = M @ Matrix.Translation((-s * w, -0.24, 3.1)) @ Matrix.Rotation(math.radians(90), 4, 'X')
        half = n // 2
        for r0, r1, t in ((1.55, 1.8, 0.14), (0.95, 1.1, 0.12), (0.0, 0.48, 0.16)):  # its half of the rings
            v = []
            for i in range(half + 1):
                a = -math.pi / 2 + math.pi * i / half
                x, z = s * math.cos(a), math.sin(a)
                x0 = s * 0.03
                v += [(x * r + x0, z * r, h) for r, h in ((r0, 0), (r0, t), (r1, t), (r1, 0))]
            f = [(4 * i + j, 4 * i + j + 1, 4 * i + j + 5, 4 * i + j + 4) for i in range(half) for j in ((0, 1, 2) if r0 else (1, 2))] + [(0, 1, 2, 3), tuple(4 * half + j for j in range(4))]
            m.add(v, f, S.dark if r0 else S.dressed, smooth=False, M=R)
        if lod == 0:
            for k in range(8):
                a = math.pi * k / 4 + math.pi / 8
                if math.cos(a) * s < 0:
                    continue
                for j in range(3):
                    T = M @ Matrix.Translation((-s * w + 1.32 * math.cos(a), -0.28, 3.1 + 1.32 * math.sin(a))) @ Matrix.Rotation(-a + math.pi / 2, 4, 'Y')
                    zz = (j - 1) * 0.11
                    for x0, x1 in (((-0.17, 0.17),) if (k >> j) & 1 else ((-0.17, -0.04), (0.04, 0.17))):
                        m.box((x0, -0.04, zz - 0.03), (x1, 0.05, zz + 0.03), S.dressed, M=T)
            P.ball(m, tuple(M @ Vector((-s * 0.5, -0.2, 0.36))), 0.3, P.flat('#5d6b45'), n=7, squash=(1, 0.7, 0.25), rings=4)
    return L._out(m, cols, H, points=[_pt('gap', (0.4, -1.3, 0.3), 180), _pt('light', (0.3, -0.5, 1.8))])


RECIPES = {'ropeLength': rope_length, 'drumStand': drum_stand, 'cliffLiftHead': lift_head, 'cliffLiftFoot': lift_foot, 'cliffLiftCar': lift_car,
           'goodsStation': goods_station, 'goodsPylon': goods_pylon, 'goodsRopeCar': goods_car, 'starHouse': star_house, 'ringStand': ring_stand, 'halfLadder': half_ladder,
           'emptyRobe': empty_robe, 'rocNest': roc_nest, 'kiteRamp': kite_ramp, 'riderKite': rider_kite, 'kiteMark': kite_mark, 'bellSled': bell_sled,
           'kneelingOfficial': kneeling_official, 'emptyPlinth': empty_plinth, 'needleRungs': needle_rungs, 'needleLedge': needle_ledge, 'ladderBell': needle_bell, 'strawMat': straw_mat, 'robePole': robe_pole, 'menderBench': mender_bench, 'rocCrag': roc_crag, 'tombDoorAjar': tomb_door_ajar, 'sledTrack': sled_track}
L.RECIPES.update(RECIPES)
kits.PROPS.update({'ropeWheel': rope_wheel, 'ropeDrum': rope_drum, 'waterBarrel': water_barrel, 'childrenKite': children_kite, 'huntersBook': hunters_book, 'windShrineGifts': wind_shrine_gifts, 'sightingRing': sighting_ring, 'paperUmbrella': paper_umbrella, 'rocFeather': roc_feather,
                   'lostGlove': lost_glove, 'ladderBellSwing': bell_swing})

BUILDINGS = [
    ('ropeLength', 0.1, 0.1, {'land': 'ropeLength'}),
    ('drumStand', 3.6, 1.7, {'land': 'drumStand'}),
    ('cliffLiftHead', 9.0, 11.0, {'land': 'cliffLiftHead'}),
    ('cliffLiftFoot', 8.4, 6.8, {'land': 'cliffLiftFoot'}),
    ('cliffLiftCar', 2.6, 2.4, {'land': 'cliffLiftCar'}),
    ('goodsStation', 11.4, 7.6, {'land': 'goodsStation'}),
    ('goodsPylon', 4.2, 3.0, {'land': 'goodsPylon'}),
    ('goodsRopeCar', 1.7, 2.4, {'land': 'goodsRopeCar'}),
    ('starNeedleHouse', 12.8, 12.8, {'land': 'starHouse'}),
    ('sightingRingStand', 2.6, 2.1, {'land': 'ringStand'}),
    ('halfLadder', 0.9, 0.9, {'land': 'halfLadder'}),
    ('halfLadderLength', 0.9, 0.9, {'land': 'halfLadder', 'whole': True}),
    *[('emptyRobe' + k, 1.8, 1.0, {'land': 'emptyRobe', 'robe': k}) for k in 'ABCDE'],
    ('emptyRobeBlue', 1.8, 1.0, {'land': 'emptyRobe', 'robe': 'Blue'}),
    ('emptyRobePole', 1.6, 0.5, {'land': 'robePole'}),
    ('robeMenderBench', 1.7, 0.7, {'land': 'menderBench'}),
    ('rocNestCrag', 17.0, 15.0, {'land': 'rocCrag'}),
    ('rocNest', 19.0, 19.0, {'land': 'rocNest'}),
    ('kiteRamp', 4.8, 21.0, {'land': 'kiteRamp'}),
    ('riderKite', 5.5, 4.8, {'land': 'riderKite'}),
    ('kiteMark', 11.8, 11.8, {'land': 'kiteMark'}),
    ('bellSled', 1.4, 6.2, {'land': 'bellSled'}),
    ('sledTrack', 1.4, 6.0, {'land': 'sledTrack'}),
    ('sledTrackSpur', 4.5, 0.8, {'land': 'sledTrack', 'spur': True}),
    *[('stoneOfficial%02d' % k, 1.9, 2.5, {'land': 'kneelingOfficial', 'rank': k}) for k in range(1, 13)],
    ('officialPlinthEmpty', 1.9, 2.1, {'land': 'emptyPlinth'}),
    ('tombDoorAjar', 4.8, 2.0, {'land': 'tombDoorAjar'}),
    ('needleRungs', 0.6, 0.5, {'land': 'needleRungs'}),
    ('needleLedge', 3.2, 1.8, {'land': 'needleLedge'}),
    ('ladderBell', 2.6, 2.0, {'land': 'ladderBell'}),
    ('strawMat', 4.6, 3.8, {'land': 'strawMat'}),
]
PROPS = [
    ('ropeWheel', 0.6, 1.5, {'prop': 'ropeWheel'}, []),
    ('ropeDrum', 2.7, 2.1, {'prop': 'ropeDrum'}, []),
    ('waterBarrel', 0.7, 0.7, {'prop': 'waterBarrel'}, [((-0.3, -0.3, 0), (0.3, 0.3, 0.82))]),
    ('childrenKite', 2.4, 1.8, {'prop': 'childrenKite'}, []),
    ('huntersBook', 0.5, 0.4, {'prop': 'huntersBook'}, []),
    ('windShrineGifts', 0.8, 0.9, {'prop': 'windShrineGifts'}, []),
    ('sightingRing', 2.6, 2.3, {'prop': 'sightingRing'}, []),
    ('paperUmbrella', 1.6, 1.6, {'prop': 'paperUmbrella'}, []),
    ('paperUmbrellaShut', 0.12, 0.12, {'prop': 'paperUmbrella', 'shut': True}, []),
    ('rocFeather', 4.5, 1.0, {'prop': 'rocFeather'}, []),
    *[('lostGlove' + k, 0.12, 0.2, {'prop': 'lostGlove', 'glove': k}, []) for k in GLOVES],
    ('ladderBellSwing', 0.7, 0.7, {'prop': 'ladderBellSwing'}, []),
]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
