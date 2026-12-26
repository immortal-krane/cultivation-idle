"""Things worth a second look: what goes under the hammer in an auction house, blades that are blades, and a smith's tools. Used by cityrooms.py,
sect.py and goods.py. Each stands with its foot at the origin of `M` and faces -y, and wears only colours the shared sheet has.
"""
import math

import bpy
from mathutils import Matrix, Vector

import furniture
import jars
import kit
import parts as P
from furniture import shift

# The sheet's colours that go by a name and not by their hex, made here just as their own pieces make them: a room may be built before those.
NAMED = {'jadeVein': lambda: P.flat('#63b394', name='jadeVein'), 'kitGilt': lambda: P.flat(P.BRASS, name='kitGilt'), 'slitDark': lambda: P.flat('#2b2826', name='slitDark'),
         'hoopIron': lambda: P.flat('#3a3633', name='hoopIron'), 'kitSteel': lambda: kit.painted('kitSteel', '#8f9aa0', scale=4, depth=0.1, rough=0.45),
         'kitBronze': lambda: kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5), 'potGlaze3f5a6e': lambda: kit.painted('potGlaze3f5a6e', '#3f5a6e', scale=5, depth=0.14, rough=0.35),
         'straw': lambda: kit.painted('straw', '#b39c68', scale=9, depth=0.2, grain='Z')}


def mat(name):
    if bpy.data.materials.get(name) is None:
        if name in NAMED:
            return NAMED[name]()
        if name.startswith('dot'):
            return P.flat('#' + name[3:], name=name, scale=5, depth=0.12)
        if name.startswith('flat'):
            return P.flat('#' + name[4:])
        if name.startswith('timber'):
            return P.timber('#' + name[6:12])[name[-1]]
    return furniture.mat(name)


def rot(deg, axis):
    return Matrix.Rotation(math.radians(deg), 4, axis)


# -- blades ------------------------------------------------------------------------------------------------------------

def blade(m, M, long_, wide, steel, kind='jian'):
    """A blade standing up from the origin, its flats to -y and +y: ridged down the middle, thin at both edges, drawn to a point.
    'jian' straight and two-edged, 'dao' bent back and broad towards its point, 'spear' a leaf."""
    h, t = wide / 2, wide * 0.13
    if kind == 'dao':
        rows = [(0, -h, h), (0.35, -h * 1.02 + 0.006 * long_, h * 1.02 + 0.006 * long_), (0.7, -h * 1.05 + 0.04 * long_, h * 1.3 + 0.04 * long_), (0.88, -h * 0.5 + 0.075 * long_, h * 1.25 + 0.075 * long_)]
        tip = 0.115 * long_ + h
    elif kind == 'spear':
        rows, tip = [(0, -h * 0.4, h * 0.4), (0.22, -h, h), (0.5, -h * 0.75, h * 0.75)], 0
    else:
        rows, tip = [(0, -h, h), (0.88, -h * 0.72, h * 0.72)], 0
    v = [p for z, a, b in rows for p in ((a, 0, z * long_), ((a + b) / 2, -t, z * long_), (b, 0, z * long_), ((a + b) / 2, t, z * long_))] + [(tip, 0, long_)]
    n, e = len(rows), 4 * len(rows)
    f = [(4 * k + i, 4 * k + (i + 1) % 4, 4 * k + 4 + (i + 1) % 4, 4 * k + 4 + i) for k in range(n - 1) for i in range(4)]
    m.add(v, f + [(e - 4 + i, e - 4 + (i + 1) % 4, e) for i in range(4)] + [(3, 2, 1, 0)], steel, smooth=False, M=M)


def grip(m, M, long_, wrap, metal, guard=0.13):
    """What a hand holds, down from the origin: guard, wrapped grip, pommel."""
    m.box((-guard / 2, -0.018, -0.03), (guard / 2, 0.018, 0.006), metal, M=M)
    m.lathe([(0.014, -long_), (0.017, -long_ * 0.5), (0.014, -0.03)], wrap, n=6, M=M)
    m.lathe([(0, -long_ - 0.035), (0.022, -long_ - 0.025), (0.022, -long_), (0.0, -long_ + 0.004)], metal, n=6, M=M)


def sword_drawn(m, M):
    """A jian on its stand, drawn a hand and a half out of its scabbard, with a red tassel. 1.02 m from end to end, on forks 0.44 m apart."""
    dark, gilt, steel = mat('timber6f4827Z'), mat('kitGilt'), mat('kitSteel')
    m.box((-0.27, -0.06, 0), (0.27, 0.06, 0.035), mat('timber6f4827X'), M=M)
    for s in (-1, 1):
        m.box((s * 0.22 - 0.016, -0.025, 0.035), (s * 0.22 + 0.016, 0.025, 0.2), dark, M=M, skip=('bottom',))
        for y in (-0.045, 0.029):
            m.box((s * 0.22 - 0.016, y, 0.18), (s * 0.22 + 0.016, y + 0.016, 0.25), dark, M=M)
    L = M @ Matrix.Translation((-0.3, 0, 0.222)) @ rot(90, 'Y')  # along +x
    blade(m, L, 0.78, 0.044, steel)
    grip(m, L, 0.15, mat('flat7a3b34'), gilt)
    m.box((-0.13, -0.016, 0.194), (0.5, 0.016, 0.25), mat('flat3f4a52'), M=M)  # the scabbard, its mouth, band and foot
    for a, b in ((-0.145, -0.09), (0.1, 0.13), (0.45, 0.515)):
        m.box((a, -0.021, 0.189), (b, 0.021, 0.255), gilt, M=M)
    m.lathe([(0, -0.2), (0.02, -0.19), (0.012, -0.05), (0.004, 0)], mat('kitCloth7a3b34'), n=6, M=M @ Matrix.Translation((-0.47, -0.024, 0.215)))


# -- lots ----------------------------------------------------------------------------------------------------------------

def stand(m, M, w=0.46, d=0.3, h=0.05):
    m.box((-w / 2, -d / 2, h - 0.022), (w / 2, d / 2, h), mat('timber6f4827X'), M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.035), sy * (d / 2 - 0.035)
            m.box((x - 0.022, y - 0.022, 0), (x + 0.022, y + 0.022, h - 0.022), mat('timber6f4827Z'), M=M, skip=('bottom', 'top'))


RIM = ((-0.2, 0.02), (-0.1, -0.005), (0.06, -0.01), (0.19, 0.03), (0.23, 0.13), (0.15, 0.24), (0.03, 0.3), (-0.1, 0.27), (-0.21, 0.17))


def raw_jade(m, M):
    """A river boulder with its face sawn off, so that a buyer sees what is inside: green, with a paler vein."""
    stand(m, M, 0.5, 0.32)
    N, n = shift(M, 0, 0, 0.055), len(RIM)
    rind, stone, jade, pale = mat('flatc4b899'), mat('flat6f6d68'), mat('jadeVein'), mat('dot8fd0b0')
    c = Vector((0.01, 0, 0.14))
    ring = lambda s, y, up=0: [((x - c.x) * s + c.x, y + 0.01 * math.sin(5 * k), (z - c.z) * s + c.z + up) for k, (x, z) in enumerate(RIM)]  # noqa: E731
    flat = lambda s, y: [((x - c.x) * s + c.x, y + 0.1 * (z - c.z) * s, (z - c.z) * s + c.z) for x, z in RIM]  # noqa: E731  the cut leans back
    a, b = flat(1.0, -0.075), flat(0.84, -0.077)
    m.add(a + b, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], rind, smooth=False, hint=(0, -1, 0), M=N)
    m.add(b, [tuple(range(n))], jade, smooth=False, hint=(0, -1, 0), M=N)
    at = lambda x, z: (x, -0.079 + 0.1 * (z - c.z), z)  # noqa: E731
    m.add([at(-0.13, 0.17), at(-0.02, 0.13), at(0.1, 0.16), at(0.17, 0.12), at(0.1, 0.185), at(-0.03, 0.165)], [(0, 1, 5), (1, 2, 4, 5), (2, 3, 4)], pale, smooth=False, hint=(0, -1, 0), M=N)
    d, e = ring(1.03, 0.03), ring(0.7, 0.13, 0.0)
    m.add(a + d + e + [(0.02, 0.165, 0.13)], [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(2) for k in range(n)] + [(2 * n + k, 2 * n + (k + 1) % n, 3 * n) for k in range(n)],
          stone, smooth=False, M=N, hint=lambda q, o=N @ Vector((0.01, 0.02, 0.14)): q - o)


def tall_vase(m, M, glaze='potGlaze3f5a6e', s=1.0):
    """A vase high in the shoulder on a foot of dark wood, two gilt lines round it. 0.6 m."""
    m.lathe([(0, 0), (0.1 * s, 0), (0.115 * s, 0.03 * s), (0.09 * s, 0.045 * s), (0, 0.045 * s)], mat('flat3a2a22'), n=12, M=M, sharp_rings=(1, 2))
    N = shift(M, 0, 0, 0.045 * s)
    m.lathe([(q * s, z * s) for q, z in ((0, 0), (0.075, 0), (0.08, 0.02), (0.1, 0.16), (0.155, 0.33), (0.15, 0.41), (0.09, 0.465), (0.045, 0.485), (0.04, 0.53), (0.065, 0.56), (0.045, 0.555), (0, 0.5))], mat(glaze), n=14, M=N)
    for q, z in ((0.158, 0.335), (0.084, 0.03)):
        m.lathe([(q * s, (z - 0.007) * s), ((q + 0.004) * s, z * s), (q * s, (z + 0.007) * s)], mat('kitGilt'), n=14, M=N, hint=lambda c, o=N.translation: Vector((c.x - o.x, c.y - o.y, 0)))


def tripod(m, M, s=1.0):
    """An old bronze ding: three legs, a round belly with a raised band, two ears. 0.42 m."""
    br, old = mat('kitBronze'), mat('flat5a6b5a')
    for k in range(3):
        a = math.radians(90 + 120 * k)
        c, d = math.cos(a), math.sin(a)
        m.tube([(M @ Vector((0.1 * s * c, 0.1 * s * d, 0.17 * s)), 0.035 * s), (M @ Vector((0.115 * s * c, 0.115 * s * d, 0.06 * s)), 0.02 * s), (M @ Vector((0.125 * s * c, 0.125 * s * d, 0)), 0.028 * s)], br, n=6)
    m.lathe([(q * s, z * s) for q, z in ((0, 0.12), (0.1, 0.13), (0.155, 0.19), (0.16, 0.29), (0.175, 0.31), (0.175, 0.33), (0.145, 0.33), (0.135, 0.22), (0, 0.18))], br, n=12, M=M, sharp_rings=(4, 5, 6))
    m.lathe([(0.158 * s, 0.215 * s), (0.166 * s, 0.225 * s), (0.166 * s, 0.26 * s), (0.158 * s, 0.27 * s)], old, n=12, M=M, sharp_rings=True, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    for t in (-1, 1):
        for x in (-0.05, 0.034):
            m.box((x * s, t * 0.16 * s - 0.012 * s, 0.32 * s), ((x + 0.016) * s, t * 0.16 * s + 0.012 * s, 0.42 * s), br, M=M @ rot(90, 'Z'))
        m.box((-0.05 * s, t * 0.16 * s - 0.012 * s, 0.405 * s), (0.05 * s, t * 0.16 * s + 0.012 * s, 0.425 * s), br, M=M @ rot(90, 'Z'))


def casket(m, M):
    """A lacquer box standing open: silver shoes on blue silk, and three pearls."""
    red, gilt, w, d, h = mat('timber9c3027X'), mat('kitGilt'), 0.2, 0.13, 0.13
    m.box((-w, -d, 0), (w, d, 0.02), red, M=M)
    for lo, hi in (((-w, -d, 0.02), (w, -d + 0.018, h)), ((-w, d - 0.018, 0.02), (w, d, h)), ((-w, -d + 0.018, 0.02), (-w + 0.018, d - 0.018, h)), ((w - 0.018, -d + 0.018, 0.02), (w, d - 0.018, h))):
        m.box(lo, hi, red, M=M)
    m.box((-w + 0.018, -d + 0.018, 0.05), (w - 0.018, d - 0.018, 0.085), mat('kitCloth3f5873'), M=M, skip=('bottom',))
    lid = M @ Matrix.Translation((0, d, h)) @ rot(-105, 'X')  # hinged at the back
    m.box((-w, -2 * d, 0), (w, 0, 0.03), red, M=lid)
    m.box((-0.03, -2 * d - 0.006, -0.02), (0.03, -2 * d + 0.004, 0.034), gilt, M=lid)
    m.box((-0.03, -d - 0.006, 0.06), (0.03, -d, 0.1), gilt, M=M)
    for k, (x, y) in enumerate(((-0.11, -0.03), (-0.02, -0.05), (-0.07, 0.045))):  # a shoe of silver: high at both ends, low between
        N = M @ Matrix.Translation((x, y, 0.085)) @ rot(20 * k - 15, 'Z')
        v = [(-0.03, -0.016, 0), (0.03, -0.016, 0), (0.03, 0.016, 0), (-0.03, 0.016, 0), (-0.045, -0.02, 0.036), (0, -0.026, 0.02), (0.045, -0.02, 0.036), (0.045, 0.02, 0.036), (0, 0.026, 0.02), (-0.045, 0.02, 0.036)]
        m.add(v, [(3, 2, 1, 0), (0, 1, 6, 5, 4), (2, 3, 9, 8, 7), (1, 2, 7, 6), (3, 0, 4, 9), (4, 5, 8, 9), (5, 6, 7, 8)], mat('dota6aab0' if k else 'kitGilt'), smooth=False, M=N)
    for x, y in ((0.09, -0.02), (0.13, 0.03), (0.07, 0.045)):
        P.ball(m, (M @ Vector((x, y, 0.105))), 0.022, mat('dotf0ebdd'), n=8, rings=5)


def scrolls(m, M, n=5):
    """Rolled pictures, a pile of three and two, each with its ribbon and its roller's ends."""
    paper, silk = ('flate6dcc6', 'flatd8cdb2', 'flatc4b899'), ('flat3f5873', 'flat7a3b34', 'flat5d6b45')
    for k in range(n):
        x, z = ((-0.085 + 0.085 * k, 0.04) if k < 3 else (-0.0425 + 0.085 * (k - 3), 0.113))
        y = 0.02 * (-1) ** k
        P.pole(m, M @ Vector((x, y - 0.24, z)), M @ Vector((x, y + 0.24, z)), 0.04, mat(paper[k % 3]), n=8)
        P.pole(m, M @ Vector((x, y - 0.29, z)), M @ Vector((x, y + 0.29, z)), 0.016, mat('flat3a2a22'), n=6)
        P.pole(m, M @ Vector((x, y - 0.025, z)), M @ Vector((x, y + 0.025, z)), 0.0425, mat(silk[k % 3]), n=8)


def silks(m, M):
    """Three bolts of silk rolled on their boards, a green end of cloth laid between."""
    for x, z, c in ((-0.13, 0, 'kitCloth7a4f5a'), (0.13, 0, 'kitCloth3f5873'), (0, 0.115, 'kitClotha8864a')):
        v = [(x + 0.12 * math.cos(a), y, z + 0.06 + 0.06 * math.sin(a)) for y in (-0.22, 0.22) for a in [math.pi / 4 * q + 0.39 for q in range(8)]]
        m.add(v, [(q, (q + 1) % 8, 8 + (q + 1) % 8, 8 + q) for q in range(8)] + [tuple(range(8)), tuple(range(8, 16))], mat(c), smooth=False, M=M)
        m.box((x - 0.09, -0.235, z + 0.045), (x + 0.09, 0.235, z + 0.075), mat('flatb7a57c'), M=M)
    m.box((-0.06, -0.226, 0.03), (0.06, -0.222, 0.2), mat('kitCloth4f6650'), M=M)


def packed(m, M):
    """A crate with its lid off: straw, and the neck and shoulder of a vase that is already sold."""
    w, d, h, board, bar = 0.24, 0.21, 0.36, mat('plankedb98a52_0.12'), mat('flat6f4827')
    for lo, hi in (((-w, -d, 0), (w, -d + 0.02, h)), ((-w, d - 0.02, 0), (w, d, h)), ((-w, -d + 0.02, 0), (-w + 0.02, d - 0.02, h)), ((w - 0.02, -d + 0.02, 0), (w, d - 0.02, h))):
        m.box(lo, hi, board, M=M, skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * w - 0.02, sy * d - 0.02, 0), (sx * w + 0.02, sy * d + 0.02, h + 0.01), bar, M=M, skip=('bottom',))
    straw = mat('straw')
    m.lathe([(0.24, h - 0.09), (0.2, h - 0.02), (0.1, h + 0.03), (0, h + 0.02)], straw, n=9, smooth=False, M=M @ Matrix.Diagonal((0.95, 0.8, 1, 1)), hint=(0, 0, 1))
    for k in range(9):
        a = 2.4 * k
        p = Vector((0.13 * math.cos(a), 0.1 * math.sin(a), h - 0.01))
        q = p + Vector((0.12 * math.cos(a + 0.8), 0.12 * math.sin(a + 0.8), 0.05 + 0.02 * (k % 3)))
        P.pole(m, M @ p, M @ q, 0.007, straw, n=3)
    m.lathe([(0.1, h - 0.03), (0.105, h + 0.05), (0.05, h + 0.12), (0.042, h + 0.16), (0.066, h + 0.19), (0.045, h + 0.185), (0, h + 0.15)], mat('jar4c5a52'), n=12, M=M @ Matrix.Translation((0.02, 0, 0)))


def waiting(r, M, w=1.3):
    """What is sold and waits to be fetched, on a low bench: a packed vase, pictures, silk, and a casket on top. Takes the room furniture.stores takes."""
    m = r.m
    m.box((-w / 2, -0.25, 0.1), (w / 2, 0.25, 0.15), r.brown['X'], M=M)
    for sx in (-1, 0, 1):
        m.box((sx * (w / 2 - 0.06) - 0.03, -0.22, 0), (sx * (w / 2 - 0.06) + 0.03, 0.22, 0.1), r.brown['Y'], M=M, skip=('bottom', 'top'))
    packed(m, shift(M, -w / 2 + 0.27, 0, 0.15))
    scrolls(m, shift(M, 0.01, 0, 0.15) @ rot(4, 'Z'))
    silks(m, shift(M, w / 2 - 0.27, 0, 0.15))
    r.solid(M, (-w / 2, -0.25, 0), (w / 2, 0.25, 0.6))


def gavel(m, M):
    """The auctioneer's block, and the mallet that comes down on it."""
    m.lathe([(0, 0), (0.07, 0), (0.07, 0.025), (0, 0.025)], mat('flat3a2a22'), n=10, M=M, sharp_rings=True)
    P.pole(m, M @ Vector((-0.045, 0, 0.06)), M @ Vector((0.045, 0, 0.06)), 0.032, mat('timber9c3027X'), n=8)
    for x in (-0.03, 0.03):
        P.pole(m, M @ Vector((x - 0.006, 0, 0.06)), M @ Vector((x + 0.006, 0, 0.06)), 0.035, mat('kitGilt'), n=8)
    P.pole(m, M @ Vector((0, -0.02, 0.055)), M @ Vector((0.02, -0.22, 0.014)), 0.011, mat('timber6f4827Y'), n=6)


# -- a smith's --------------------------------------------------------------------------------------------------------------

def anvil(m, M, low, high, face, horn, wide=0.27):
    """An anvil on a block: its worn face from x `face[0]` to `face[1]` at height `high`, the horn out to x `horn`; the block's top is at `low`."""
    fe, steel, dark = mat('hoopIron'), mat('kitSteel'), mat('slitDark')
    a, b = face
    c, h, s = (a + b) / 2, wide / 2, 1 if horn > b else -1
    root = b if s > 0 else a
    m.taper((c, 0), low, low + 0.05, ((b - a) * 0.72, wide * 1.15), ((b - a) * 0.66, wide * 1.02), fe, M=M, skip=('bottom',))
    m.taper((c, 0), low + 0.05, high - 0.12, ((b - a) * 0.56, wide * 0.8), ((b - a) * 0.4, wide * 0.55), fe, M=M, skip=('bottom', 'top'))
    m.taper((c, 0), high - 0.12, high - 0.075, ((b - a) * 0.4, wide * 0.55), (b - a, wide), fe, M=M, skip=('top',))
    m.box((a, -h, high - 0.075), (b, h, high - 0.016), fe, M=M, skip=('top', 'bottom'))
    # The face: a plate let in, its edge chipped at two places, its middle beaten bright and a little hollow.
    n = 6
    xs = [a + (b - a) * k / n for k in range(n + 1)]
    dip = lambda x: 0.007 * math.sin(math.pi * (x - a) / (b - a)) ** 2  # noqa: E731
    edge = [(x, y * (h - (0.012 if k in (2, 5) else 0)), high - dip(x) * 0.4) for y in (-1, 1) for k, x in enumerate(xs)]
    inner = [(min(max(x, a + 0.03), b - 0.03), y * h * 0.62, high - dip(x)) for y in (-1, 1) for x in xs]
    m.add(edge + [(x, y, high - 0.018) for x, y, _ in edge], [(k + j * (n + 1), k + 1 + j * (n + 1), k + 1 + (j + 2) * (n + 1), k + (j + 2) * (n + 1)) for j in (0, 1) for k in range(n)] + [(0, n + 1, 3 * n + 3, 2 * n + 2), (n, 2 * n + 1, 4 * n + 3, 3 * n + 2)], fe, smooth=False, M=M,
          hint=lambda q, o=M @ Vector((c, 0, high)): Vector((q.x - o.x, q.y - o.y, 0)))
    o = 2 * (n + 1)
    m.add(edge + inner, [(k, k + 1, o + k + 1, o + k) for k in range(n)] + [(n + 1 + k, n + 2 + k, o + n + 2 + k, o + n + 1 + k) for k in range(n)] + [(0, n + 1, o + n + 1, o), (n, 2 * n + 1, o + 2 * n + 1, o + n)], fe, smooth=False, hint=(0, 0, 1), M=M)
    m.add(inner, [(k, k + 1, n + 2 + k, n + 1 + k) for k in range(n)], steel, smooth=False, hint=(0, 0, 1), M=M)
    heel = a + 0.06 if s > 0 else b - 0.06
    m.box((heel - 0.014, -0.014, high - 0.004), (heel + 0.014, 0.014, high + 0.001), dark, M=M, skip=('bottom',))  # the hole for tools
    d = abs(horn - root)
    m.box(tuple(sorted((root, root + s * 0.05))[:1]) + (-h * 0.7, high - 0.1), (max(root, root + s * 0.05), h * 0.7, high - 0.028), fe, M=M)  # the step before the horn
    line = [(0.04, 0.088), (0.35, 0.078), (0.65, 0.055), (0.88, 0.03), (1.0, 0.012)]
    m.tube([(M @ Vector((root + s * d * t, 0, high - 0.026 - q + 0.012 * t)), q) for t, q in line], fe, n=8, cap_end=True)


def block(m, M, r_, h):
    """A length of trunk to stand an anvil on, two hoops round it."""
    m.lathe([(r_ * 1.06, 0), (r_, 0.08), (r_ * 0.98, h)], mat('timber6f4827Z'), n=11, M=M, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))
    m.lathe([(r_ * 0.98, h), (0, h)], mat('flat7a5a40'), n=11, M=M, smooth=False, hint=(0, 0, 1))
    for z in (0.12, h - 0.1):
        m.lathe([(r_ * 1.04, z), (r_ * 1.04, z + 0.05)], mat('hoopIron'), n=11, M=M, smooth=False, hint=lambda c, o=M.translation: Vector((c.x - o.x, c.y - o.y, 0)))


def hammer(m, M, long_=0.62):
    """Standing on its head, the haft up along +z."""
    m.box((-0.075, -0.035, 0), (0.06, 0.035, 0.07), mat('hoopIron'), M=M)
    m.box((0.06, -0.028, 0.008), (0.085, 0.028, 0.062), mat('kitSteel'), M=M)
    P.pole(m, M @ Vector((0, 0, 0.06)), M @ Vector((0, 0, long_)), 0.017, mat('timber7d5a36X'), n=6)


def tongs(m, M, long_=0.7):
    """Hanging from the origin, jaws down."""
    for s in (-1, 1):
        m.tube([(M @ Vector(p), 0.011) for p in ((s * 0.035, 0, 0), (s * 0.028, 0, -0.62 * long_), (-s * 0.026, 0, -0.8 * long_), (-s * 0.006, 0, -long_))], mat('hoopIron'), n=4, cap_start=True, cap_end=True)
    m.box((-0.018, -0.016, -0.72 * long_), (0.018, 0.016, -0.67 * long_), mat('hoopIron'), M=M)
