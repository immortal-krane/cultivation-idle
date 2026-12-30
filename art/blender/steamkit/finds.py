"""What the forty-eight secrets are found in, one piece each, by the words of its own hint (src/data/explore.ts, SECRETS): `find_<id>`
as it stands, and `find_<id>Open` once somebody has searched it. A set of its own (--set finds), for the shared sheet is full.

Each keeps inside the 1.2 m its place holds free, its face to -Y, where one stands to search it. The kind stays what the engine says it is
(a cairn is searched, an urn opened, a hollow reached into): only the look is the place's own.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import country as C
from gathering import dot, turn, leaf, hollow_stone, TAU, UP

BUILDINGS = []  # this set has props only
DARK, STEEL, GOLD, RED, PAPER, BONE = '#241f1b', '#6d7276', '#c79a3e', '#a03a2e', '#e6dcc2', '#d8cdb2'
WOOD, STRAW = '#6f5a42', '#c9b06a'


def sand():
    """Mirage's sand, as the ground there is in the game. It keeps the name it was first given, so that the set's sheet stays laid out as it is."""
    return P.flat('#e0be78', name='dotcdb489', scale=5, depth=0.12)


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def rot(deg, axis='Z'):
    return Matrix.Rotation(math.radians(deg), 4, axis)


def slab(m, pts, mat, z0, z1, M=None):
    """A flat thing of any outline: its corners (x, y) in turn, from z0 up to z1."""
    M = M or Matrix()
    n, mid = len(pts), M @ Vector((sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts), (z0 + z1) / 2))
    v = [M @ Vector((x, y, z)) for z in (z0, z1) for x, y in pts]
    m.add(v, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, smooth=False, hint=lambda c: c - mid)


def cloth(m, at, w, d, mat, turned=0.0, sag=0.02):
    """A square of cloth lying where it was dropped, its corners up a little; seen from both sides."""
    M = T(*at) @ rot(turned)
    pts = [(-w / 2, -d / 2, sag * 2), (0, -d / 2, 0.012), (w / 2, -d / 2, sag), (-w / 2, 0, 0.012), (0, 0, 0.018), (w / 2, 0, 0.012), (-w / 2, d / 2, sag), (0, d / 2, 0.014), (w / 2, d / 2, sag * 2.4)]
    v = [M @ Vector(p) for p in pts]
    for s in (1, -1):
        m.add([tuple(p) for p in v], [(0, 1, 4, 3), (1, 2, 5, 4), (3, 4, 7, 6), (4, 5, 8, 7)], mat, smooth=False, hint=UP * s)


def thin(m, v, faces, mat):
    """A thin thing seen from both sides, whichever way it hangs."""
    a, b, c = (Vector(v[i]) for i in faces[0][:3])
    n = (b - a).cross(c - a)
    for s in (1, -1):
        m.add([tuple(p) for p in v], faces, mat, smooth=False, hint=n * s)


def flag(m, at, along, w, h, mat, torn=0.0):
    """Cloth hanging from `at` down and out along a flat direction, with a fold in it; `torn`: how much of its foot is gone."""
    along = Vector(along).normalized()
    out, v = Vector((along.y, -along.x, 0)), []
    for k in range(4):
        q = Vector(at) + along * (w * k / 3) + out * (0.05 * math.sin(k * 2.2))
        v += [q - UP * (0.03 * k), q - UP * (h * (1 - torn * (0.75 if k % 2 else 0.2)) + 0.05 * k)]
    thin(m, v, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(3)], mat)


def mound(m, r, h, mat, at=(0, 0, 0), n=13, wide=1.0):
    """Earth, sand or snow heaped over something: no two sides of it alike, its edge run out into the ground."""
    rnd, v = random.Random(int(r * 997 + h * 7919 + at[0] * 31 + at[1] * 17)), []
    for ring, z in ((1.0, -0.06), (0.8, 0.26), (0.52, 0.74), (0.24, 0.98)):
        for k in range(n):
            q = turn(TAU * k / n) * (r * ring * (1 - rnd.uniform(0, 0.17)))
            v.append((at[0] + q.x * wide, at[1] + q.y, at[2] + (z if z < 0 else z * h * rnd.uniform(0.88, 1.08))))
    v.append((at[0], at[1], at[2] + h))
    f = [(a * n + k, a * n + (k + 1) % n, (a + 1) * n + (k + 1) % n, (a + 1) * n + k) for a in range(3) for k in range(n)] + [(3 * n + k, 3 * n + (k + 1) % n, 4 * n) for k in range(n)]
    m.add(v, f, mat, smooth=True, hint=UP)


def stones(m, rnd, spots, mat):
    for x, y, s in spots:
        C._rock(m, rnd, (x, y, s * 0.3), (s, s * rnd.uniform(0.8, 1.0), s * 0.7), mat)


def about(rnd, n, r0, r1, s0, s1, front=True):
    """Spots round a thing; `front` leaves the side one stands on free."""
    out = []
    while len(out) < n:
        a = rnd.uniform(0, TAU)
        if front and math.sin(a) < -0.55:
            continue
        q = turn(a) * rnd.uniform(r0, r1)
        out.append((q.x, q.y, rnd.uniform(s0, s1)))
    return out


def scroll(m, at, turned=0.0, hexcol=PAPER, length=0.3, r=0.035):
    M = T(*at) @ rot(turned)
    a, b = M @ Vector((-length / 2, 0, r)), M @ Vector((length / 2, 0, r))
    P.pole(m, tuple(a), tuple(b), r, dot(hexcol), n=6)
    for s in (-1, 1):
        e = M @ Vector((s * length / 2, 0, r)), M @ Vector((s * (length / 2 + 0.035), 0, r))
        P.pole(m, tuple(e[0]), tuple(e[1]), r * 0.55, dot(WOOD), n=5)
    m.box((-0.02, -r * 1.12, -r * 0.1), (0.02, r * 1.12, r * 2.15), dot(RED), M=M)


def bag(m, at, s, mat, opened=False, turned=0.0):
    """A soft bag tied at the neck; opened, it lies on its side with its mouth dark."""
    if not opened:
        m.lathe([(0, 0), (0.16, 0.0), (0.21, 0.1), (0.17, 0.22), (0.05, 0.29), (0.09, 0.36), (0, 0.35)], mat, n=8, M=T(*at) @ rot(turned) @ Matrix.Scale(s, 4), smooth=False)
        return
    M = T(at[0], at[1], at[2] + 0.07 * s) @ rot(turned) @ rot(84, 'X') @ Matrix.Diagonal((s * 1.1, s * 0.42, s, 1))  # empty, so it lies flat
    m.lathe([(0, -0.02), (0.15, 0.0), (0.2, 0.12), (0.15, 0.25), (0.12, 0.33)], mat, n=8, M=M, smooth=False)
    m.lathe([(0.125, 0.33), (0, 0.3)], dot(DARK), n=8, M=M, smooth=False, hint=UP)


# ------------------------------------------------------------------ cairns

def _taken(m, rnd, z, r, rock, wrap=None):
    """The top of a searched cairn: a dark gap where its last stones were, those stones on the ground, and what the thing was wrapped in."""
    m.lathe([(r * 0.78, z + 0.034), (0, z + 0.026)], dot(DARK), n=8, smooth=False, hint=UP)
    for a, s in ((0.5, 0.42), (1.75, 0.5), (3.0, 0.38)):  # what was round it still lies at the back; one looks in from the front
        q = turn(a) * r * 0.74
        C._rock(m, rnd, (q.x, q.y, z + 0.01), (r * s, r * s * 0.8, r * 0.2), rock)
    stones(m, rnd, [(0.72, -0.18, 0.2), (0.6, 0.35, 0.15), (0.86, 0.12, 0.11)], rock)
    if wrap:
        cloth(m, (-0.62, -0.42, 0.01), 0.42, 0.34, dot(wrap), 24, 0.03)


def cairn(m, rnd, opened, rocks=('#8b8780', '#77736c'), sizes=(0.46, 0.38, 0.31, 0.25, 0.18, 0.12), flat=0.36, wrap='#8a7a5a', more=None):
    mats = [dot(h) for h in rocks]
    z, keep = 0.0, len(sizes) - (3 if opened else 0)
    for k, s in enumerate(sizes[:keep]):
        C._rock(m, rnd, (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), z + s * flat * 0.78), (s, s * 0.88, s * flat), mats[k % len(mats)])
        z += s * flat * 1.67
    if opened:
        _taken(m, rnd, z - 0.01, sizes[keep], mats[0], wrap)
    if more:
        more(m, rnd, opened, z, mats)


def _note(m, rnd, opened, z, mats):  # the purse, and the note under the top stone
    if opened:
        cloth(m, (-0.5, -0.62, 0.03), 0.2, 0.13, dot(PAPER), -12, 0.02)
    else:
        m.box((-0.1, -0.3, 0), (0.06, -0.12, 0.012), dot(PAPER), M=T(0, 0, z - 0.2) @ rot(14))


def _scout(m, rnd, opened, z, mats):  # Blood Moon's: three red cuts on a stake, low, on the lee side
    P.pole(m, (-0.5, 0.18, -0.1), (-0.54, 0.2, 0.5), 0.022, dot('#4c3b30'), n=5)
    for k in range(3):
        m.box((-0.565, 0.165, 0.3 + 0.06 * k), (-0.5, 0.23, 0.325 + 0.06 * k), dot(RED))


def _survey(m, rnd, opened, z, mats):  # the Hundred Pills Sect's: a staff with bands to read from afar, a clay disc with its number
    for k in range(6):
        P.pole(m, (0.22, 0.24, 0.27 * k), (0.22, 0.24, 0.27 * (k + 1)), 0.022, dot(RED if k % 2 else PAPER), n=5)
    flag(m, (0.235, 0.24, 1.6), (1, -0.25, 0), 0.4, 0.24, dot(RED))
    disc = T(-0.02, -0.4, 0.24) @ rot(72, 'X')
    m.lathe([(0, -0.02), (0.085, -0.02), (0.085, 0.02), (0, 0.02)], dot('#a35a42'), n=9, M=disc, smooth=False)
    for x, y in ((-0.03, 0.02), (0.0, -0.01), (0.03, 0.02)):
        m.box((x - 0.006, y - 0.035, 0.02), (x + 0.006, y + 0.025, 0.025), dot(DARK), M=disc)


def _snowy(m, rnd, opened, z, mats):  # snow on the shoulders, an ice staff left standing
    snow = dot('#eef2f5')
    for a, r, h in ((0.8, 0.34, 0.3), (2.6, 0.3, 0.32), (4.0, 0.4, 0.08), (5.6, 0.36, 0.1)):
        q = turn(a) * r
        P.ball(m, (q.x, q.y, h), 0.16, snow, n=7, rings=4, squash=(1.2, 1, 0.4))
    P.pole(m, (0.4, 0.3, -0.1), (0.3, 0.2, 1.3), 0.02, dot(WOOD), n=5)
    m.taper((0, 0), 0, 0.16, (0.03, 0.03), (0.09, 0.02), dot(STEEL), M=T(0.3, 0.2, 1.28))


def _quiet(m, rnd, opened, z, mats):  # orchids hung to dry, and a flat stone to sit on and listen
    slab(m, [(-0.95, -0.2), (-0.55, -0.3), (-0.5, 0.12), (-0.88, 0.2)], mats[1], -0.05, 0.16)
    P.pole(m, (0.44, 0.2, -0.1), (0.46, 0.2, 1.0), 0.018, dot(WOOD), n=5)
    P.pole(m, (0.4, 0.2, 0.98), (0.98, 0.1, 1.05), 0.014, dot(WOOD), n=5)
    for k in range(0 if opened else 3):
        x = 0.6 + 0.15 * k
        P.pole(m, (x, 0.165 - 0.026 * k, 0.8), (x, 0.165 - 0.026 * k, 1.01), 0.006, dot(STRAW), n=3)
        for j in range(4):
            leaf(m, (x, 0.165 - 0.026 * k, 0.82), turn(j * 1.6 + k), 0.13, 0.07, dot('#8f7a9c' if j % 2 else '#7f8a5c'), droop=1.4, rise=0.05, parts=2)


def _whistle(m, rnd, opened, z, mats):  # river stones; a shepherd's crook stuck in behind
    P.pole(m, (0.3, 0.28, -0.1), (0.36, 0.34, 1.25), 0.02, dot('#8a6f4a'), n=5)
    m.tube([((0.36, 0.34, 1.23), 0.02), ((0.35, 0.33, 1.36), 0.02), ((0.26, 0.28, 1.42), 0.018), ((0.17, 0.24, 1.36), 0.016), ((0.17, 0.24, 1.28), 0.014)], dot('#8a6f4a'), n=5)
    if opened:
        P.pole(m, (-0.7, -0.45, 0.05), (-0.58, -0.4, 0.05), 0.018, dot('#b98f5c'), n=5)


def standard(m, rnd, opened):
    """The standard-bearer's: a cairn the size of a man, lying as he lies, the foot of a banner staff at its head."""
    mats = [dot('#6f6a66'), dot('#5c5754'), dot('#837b74')]
    for row, (h, wide, half) in enumerate(((0.12, 0.42, 1.02), (0.32, 0.27, 0.84), (0.48, 0.1, 0.6))):
        n = 7 - row
        for k in range(n):
            for s in (-1, 1):
                x = -half + 2 * half * k / (n - 1)
                if opened and row and abs(x + 0.1) < 0.32 and s < 0:
                    continue
                C._rock(m, rnd, (x + rnd.uniform(-0.03, 0.03), s * wide * rnd.uniform(0.8, 1.05), h), (0.23, 0.2, 0.15), mats[(k + row) % 3])
    P.pole(m, (0.98, 0.1, 0.1), (1.08, 0.16, 1.15), 0.035, dot('#3f342c'), n=6)
    P.pole(m, (1.08, 0.16, 1.13), (1.1, 0.17, 1.24), 0.016, dot('#6f5a42'), n=4)  # broken off
    leaf(m, (1.06, 0.12, 1.02), (-0.3, -1, 0), 0.5, 0.26, dot('#7c2f2a'), droop=1.1, rise=0.05)
    if opened:
        m.lathe([(0.2, 0.3), (0, 0.24)], dot(DARK), n=8, M=T(-0.12, -0.24, 0) @ Matrix.Diagonal((1.3, 1, 1, 1)), smooth=False, hint=UP)
        stones(m, rnd, [(-0.5, -0.78, 0.18), (-0.18, -0.86, 0.15), (0.24, -0.8, 0.17)], mats[0])
        P.basket(m, (0.62, -0.72, 0), r=0.13, h=0.1, hexcol='#8f7a4a')
    else:
        m.box((-0.2, -0.36, 0.3), (0.02, -0.2, 0.42), dot('#7a4a34'), M=rot(5))


def tall(m, rnd, opened):
    """The miners' of Ramstone: a stone for every rich vein struck, higher than a man, and in its foot a nugget from each, left for the mountain."""
    mats, z = [dot('#a39d90'), dot('#8d877b'), dot('#b5aea0')], 0.0
    for k in range(17):
        s = 0.62 - 0.028 * k
        C._rock(m, rnd, (0.05 * math.sin(k * 1.9), 0.05 * math.cos(k * 2.3), z + 0.07), (s, s * 0.9, 0.105), mats[k % 3])
        z += 0.128
    P.pole(m, (0.5, 0.2, -0.05), (0.27, 0.08, 1.0), 0.022, dot('#7a5f42'), n=5)  # a pick set down against it
    m.tube([((0.02, 0.0, 0.9), 0.012), ((0.27, 0.08, 1.0), 0.032), ((0.5, 0.2, 0.93), 0.012)], dot(STEEL), n=5)
    m.box((-0.16, -0.62, -0.05), (0.16, -0.3, 0.24), dot(DARK))  # the place in its foot, two stones and a lintel round it
    for x in (-0.31, 0.16):
        m.box((x, -0.72, -0.1), (x + 0.15, -0.3, 0.23), mats[1], M=rot(1.5 if x < 0 else -2))
    m.box((-0.37, -0.76, 0.22), (0.36, -0.28, 0.34), mats[2], M=rot(1, 'Y'))
    if opened:
        stones(m, rnd, [(-0.42, -0.86, 0.17), (0.36, -0.9, 0.15)], mats[0])
    else:
        for x, y, s in ((-0.09, -0.69, 0.05), (0.02, -0.72, 0.06), (0.1, -0.68, 0.045), (-0.02, -0.65, 0.07)):
            C._rock(m, rnd, (x, y, s * 0.7), (s, s * 0.8, s * 0.8), dot(GOLD))


def thousand(m, rnd, opened):
    """The pilgrims' of Cloudpiercer: a thousand small stones in a heap, slips of cloth and paper let go among them."""
    mats = [dot('#b9b6b0'), dot('#9f9c98'), dot('#cdc9c0'), dot('#8d8a87')]
    m.lathe([(1.04, -0.1), (0.9, 0.16), (0.58, 0.48), (0.24, 0.76), (0, 0.84)], mats[3], n=13, smooth=False)
    n = 230
    for k in range(n):
        t = (k + 0.5) / n
        r, a = 1.12 * math.sqrt(1 - t * 0.99), k * 2.39996
        q = turn(a) * r
        if opened and q.y < -0.3 and abs(q.x) < 0.3 and r < 0.9:
            continue
        s = rnd.uniform(0.085, 0.14)
        m.lathe([(s, -0.3 * s), (s * 0.8, s * 0.5), (0, s * 0.75)], mats[k % 3], n=5, smooth=False, M=T(q.x, q.y, 0.88 * (1 - r / 1.14) + 0.02) @ rot(rnd.uniform(0, 360)) @ rot(rnd.uniform(-14, 14), 'X') @ Matrix.Diagonal((1.15, 0.85, 1, 1)))
    for k, h in enumerate((RED, PAPER, '#4f6f8a', GOLD, PAPER, RED)):
        q = turn(0.5 + k * 1.03) * (0.3 + 0.1 * (k % 4))
        flag(m, (q.x, q.y, 0.88 * (1 - q.length / 1.14) + 0.3), turn(k * 2.2), 0.2, 0.14, dot(h))
        P.pole(m, (q.x, q.y, 0.3), (q.x, q.y, 0.88 * (1 - q.length / 1.14) + 0.32), 0.008, dot(WOOD), n=3)
    if opened:
        m.lathe([(0.2, 0.012), (0, 0.006)], dot(DARK), n=9, M=T(0, -0.575, 0.47) @ rot(40, 'X'), smooth=False, hint=UP)
        stones(m, rnd, [(-0.62, -0.98, 0.12), (0.52, -1.02, 0.13), (0.72, -0.88, 0.1)], mats[0])
        cloth(m, (-0.3, -1.05, 0.01), 0.34, 0.26, dot('#8a7a5a'), 15)


# ------------------------------------------------------------------ jars

def jar(m, at, s=1.0, body='#5a2f24', cover='#c2b28a', opened=False, off=(0.5, -0.32, 0.01), lean=0.0, lid=True):
    """A jar with cloth tied over its mouth; opened, one looks into it and the cloth lies by."""
    M = T(*at) @ rot(lean, 'Y') @ Matrix.Scale(s, 4)
    clay = kit.painted('jar' + body.lstrip('#'), body, scale=6, depth=0.14, rough=0.5)
    m.lathe([(0, 0), (0.2, 0), (0.3, 0.14), (0.34, 0.32), (0.3, 0.5), (0.2, 0.6), (0.215, 0.66), (0.17, 0.66)], clay, n=11, M=M)
    m.lathe([(0.17, 0.66), (0.15, 0.56), (0, 0.5)], dot(DARK), n=11, M=M, smooth=False, hint=UP)
    if not lid:
        return
    if opened:
        cloth(m, (at[0] + off[0], at[1] + off[1], off[2] if len(off) > 2 else 0.01), 0.42 * s, 0.4 * s, dot(cover), 31, 0.035)
    else:
        m.lathe([(0.26, 0.58), (0.235, 0.66), (0.2, 0.7), (0, 0.715)], dot(cover), n=11, M=M)
        m.lathe([(0.225, 0.6), (0.24, 0.615), (0.225, 0.63)], dot('#8a6a44'), n=11, M=M)


def roots(m, spots, mat):
    for pts in spots:
        n = len(pts)
        m.tube([((p[0], p[1], p[2] - (0.1 if k in (0, n - 1) else 0)), 0.1 * (1 - 0.6 * k / (n - 1))) for k, p in enumerate(pts)], mat, n=6)


def urn_roots(m, rnd, opened):
    mound(m, 0.7, 0.1, dot('#6b5a44'))
    jar(m, (0, 0, -0.06), 1.1, '#7a5638', '#b8482f', opened)
    roots(m, [[(-1.1, 0.35, -0.05), (-0.62, 0.32, 0.24), (-0.2, 0.42, 0.34), (0.3, 0.42, 0.2), (0.8, 0.3, -0.06)], [(-0.9, -0.5, -0.08), (-0.5, -0.38, 0.14), (-0.42, 0.0, 0.2), (-0.5, 0.35, 0.05)],
              [(1.05, -0.15, -0.08), (0.62, -0.1, 0.18), (0.42, 0.2, 0.26), (0.46, 0.5, 0.02)]], dot('#5d4a38'))
    if opened:
        for k in range(7):  # seed, spilt
            P.ball(m, (0.36 + 0.05 * (k % 3), -0.56 + 0.04 * k, 0.03), 0.02, dot('#b98f4a'), n=5, rings=3)


def urn_step(m, rnd, opened):
    """The drowned shrine's store: a jar kept dry under a stone step."""
    stone = dot('#7d8076')
    for x in (-0.72, 0.72):
        m.box((x - 0.2, -0.22, -0.2), (x + 0.2, 0.5, 0.86), stone)
    m.box((-1.02, -0.34, 0.86), (1.02, 0.58, 1.04), dot('#8d9085'))
    m.box((-0.52, 0.42, -0.1), (0.52, 0.52, 0.86), dot('#4d5048'))
    m.box((-0.52, -0.2, -0.1), (0.52, 0.42, 0.08), stone)
    jar(m, (0, 0.02, 0.08), 1.0, '#8a8f86', '#b9b38f', opened, (0.0, -0.62))
    for k, x in enumerate((-0.6, 0.1, 0.55)):
        leaf(m, (x, -0.34, 1.0), (0.1 * k, -1, 0), 0.24, 0.07, dot('#5f6f42'), droop=1.5, rise=0.1)
    P.ball(m, (0.62, -0.04, 1.09), 0.07, dot('#c8803a'), n=7, rings=4)  # today's offering
    P.ball(m, (0.5, 0.06, 1.09), 0.065, dot('#b8482f'), n=7, rings=4)


def urn_snow(m, rnd, opened):
    """A hermit's jar, sunk to its shoulder in snow, straw wound round it."""
    snow = dot('#eef2f5')
    jar(m, (0, 0, -0.16), 1.1, '#6a4a3a', '#7a5038', opened, (0.82, -0.76, 0.01))
    m.lathe([(0.405, 0.12), (0.43, 0.2), (0.4, 0.34), (0.35, 0.36)], kit.painted('straw', STRAW, scale=14, depth=0.2), n=11, smooth=False)
    m.lathe([(1.05, -0.12), (0.85, 0.12), (0.58, 0.22), (0.44, 0.17), (0.36, 0.05)], snow, n=12, hint=UP)
    P.ball(m, (0.1, 0.62, 0.14), 0.4, snow, n=8, rings=5, squash=(1.5, 0.8, 0.6))
    if opened:
        for a in (0.2, 0.9, 1.7):
            q = Vector((-0.45, -0.52, 0.21))
            P.pole(m, tuple(q), tuple(q + turn(a) * 0.3), 0.012, dot(STRAW), n=3)
    else:
        P.ball(m, (0, 0, 0.62), 0.2, snow, n=8, rings=4, squash=(1, 1, 0.35))


def urn_jaw(m, rnd, opened):
    """Half under a leviathan's tooth, in black sand; the water in it is still sweet."""
    mound(m, 1.0, 0.2, dot('#3d3c40'))
    jar(m, (-0.06, -0.12, 0.02), 1.05, '#4f6f78', '#a89c82', opened, (0.56, -0.5), lean=-9)
    m.tube([((0.75, 0.45, -0.1), 0.24), ((0.55, 0.36, 0.55), 0.2), ((0.18, 0.2, 1.02), 0.12), ((-0.3, 0.04, 1.2), 0.02)], dot(BONE), n=7)
    if opened:
        m.lathe([(0.17, 0.6), (0, 0.605)], dot('#8fc4cc'), n=9, M=T(-0.06, -0.12, 0.02) @ rot(-9, 'Y') @ Matrix.Scale(1.05, 4), smooth=False, hint=UP)


def urn_array(m, rnd, opened):
    """A formation master's half-finished pattern: flags where he got to, holes where he did not, the jar in the middle."""
    jar(m, (0, 0, -0.04), 0.95, '#4b4560', '#7d6fa8', opened, (0.5, -0.4))
    m.lathe([(0.98, 0.012), (0.93, 0.012)], dot('#b9b0c8'), n=18, smooth=False, hint=UP)
    for k in range(8):
        q = turn(TAU * k / 8 + 0.35) * 0.95
        if k in (5, 6, 7):  # not yet: the side one comes in by
            m.lathe([(0.05, 0.016), (0, 0.016)], dot(DARK), n=6, M=T(q.x, q.y, 0), smooth=False, hint=UP)
            continue
        P.pole(m, (q.x, q.y, -0.1), (q.x, q.y, 0.95), 0.016, dot('#3f3a48'), n=5)
        leaf(m, (q.x, q.y, 0.9), turn(0.5 + 0.1 * k), 0.36, 0.26, dot(('#7d6fa8', '#c9b9d8', '#5a4f86')[k % 3]), droop=0.5, rise=0.08)
    if not opened:
        for a, s in ((0.6, 0.12), (2.2, 0.09)):
            q = turn(a) * 0.46
            m.lathe([(s * 0.4, -0.02), (s * 0.5, s), (0, s * 2)], dot('#b99ae0'), n=5, M=T(q.x, q.y, 0) @ rot(12, 'X'), smooth=False)


def urn_venom(m, rnd, opened):
    """Behind the idol: a jar under a crack in the stone, green where it has run down for longer than anybody knows."""
    stone, green = dot('#6d7360'), dot('#6f9a38')
    m.box((-0.8, 0.32, -0.2), (0.8, 0.7, 1.45), stone)
    m.box((-0.95, 0.24, -0.2), (0.95, 0.78, 0.12), dot('#5b614f'))
    for a, b in (((0.1, 1.4), (-0.06, 1.12)), ((-0.06, 1.12), (0.06, 0.9)), ((0.06, 0.9), (0.0, 0.74))):
        m.strut((a[0], 0.315, a[1]), (b[0], 0.315, b[1]), 0.05, 0.03, dot(DARK))
        m.strut((a[0] + 0.03, 0.3, a[1] - 0.05), (b[0] + 0.02, 0.3, b[1] - 0.03), 0.025, 0.02, green)
    jar(m, (0, 0.02, 0), 0.95, '#4f5a34', '#8a8a5a', opened, (0.56, -0.4), lid=opened)
    m.lathe([(0.16, 0.6), (0, 0.605)], green, n=9, M=T(0, 0.02, 0) @ Matrix.Scale(0.95, 4), smooth=False, hint=UP)
    for k, (x, y) in enumerate(((-0.4, -0.2), (0.34, -0.3), (-0.2, -0.42))):
        m.lathe([(0.12 - 0.02 * k, 0.012), (0, 0.016)], green, n=7, M=T(x, y, 0), smooth=False, hint=UP)
    for k in range(5):
        leaf(m, (-0.9 + 0.44 * k, 0.4, 1.42 if k % 2 else 0.1), (0.3 - 0.15 * k, -1, 0), 0.4, 0.16, dot('#4f7038'), droop=1.2, rise=0.4)


def urn_bowls(m, rnd, opened):
    """The Rice Mother's: every winter's first bowl, stacked behind her, and among them a farmer's jar."""
    slab(m, [(-0.95, -0.35), (0.95, -0.4), (0.9, 0.5), (-0.9, 0.5)], dot('#a39a86'), -0.1, 0.1)
    jar(m, (0.05, -0.02, 0.1), 0.85, '#8a5a34', '#c9b06a', opened, (0.0, -0.66))
    for x, y, n, h in ((-0.56, 0.05, 7, '#d9d3c2'), (-0.3, 0.36, 5, '#8fa39a'), (0.52, 0.22, 8, '#d9d3c2'), (0.72, -0.14, 3, '#b5784e')):
        side = [(0.075, 0.1)]
        for k in range(n):  # each standing in the one below: only its rim and a little of its side show
            side += [(0.118, 0.115 + 0.05 * k), (0.15, 0.16 + 0.05 * k), (0.143, 0.165 + 0.05 * k)]
        top = 0.165 + 0.05 * (n - 1)
        lean = T(x, y, 0) @ rot(1.5 * (n - 5), 'Y')
        m.lathe(side, dot(h), n=9, M=lean, smooth=False, hint=lambda c, x=x, y=y: Vector((c.x - x, c.y - y, 0)))
        m.lathe([(0.143, top), (0.07, top - 0.055), (0, top - 0.058)], dot('#8d8674'), n=9, M=lean, smooth=False, hint=UP)
    for k in range(4):
        P.pole(m, (-0.2 + 0.03 * k, -0.32, 0.11), (0.25 + 0.03 * k, -0.3 + 0.03 * k, 0.12), 0.01, dot(STRAW), n=3)


def urn_salt(m, rnd, opened):
    """A smuggler's: a jar in a broken crate, salt all round it, a cloth the colour of the hill to throw over."""
    wood = P.timber('#8a6238')
    for x0, x1, y0, y1 in ((-0.56, -0.51, -0.42, 0.42), (0.51, 0.56, -0.42, 0.42), (-0.56, 0.56, 0.37, 0.42), (-0.56, 0.56, -0.42, -0.37)):
        for k in range(2):
            m.box((x0, y0, 0.02 + 0.19 * k), (x1, y1, 0.18 + 0.19 * k), wood['X' if x1 - x0 > 0.2 else 'Y'])
    m.lathe([(0.55, 0.2), (0.36, 0.33), (0, 0.32)], dot('#ece8df'), n=8, M=Matrix.Diagonal((1.0, 0.76, 1, 1)) @ rot(22.5), smooth=False, hint=UP)
    jar(m, (0, 0, 0.02), 0.9, '#7a3f2a', '#8f5a3c', opened, (0.1, -0.68))
    if opened:
        stones(m, rnd, [(-0.35, -0.6, 0.05), (-0.2, -0.7, 0.04), (0.45, -0.58, 0.04)], dot('#ece8df'))
    else:
        for k in range(3):
            leaf(m, (-0.3 + 0.3 * k, 0.4, 0.42), (0.1, -1, 0), 0.5, 0.34, dot('#a5673f'), droop=0.5, rise=0.1)


def urn_tomb(m, rnd, opened):
    """The queen's own: tomb gold to its shoulders in the sand at her back."""
    gold = kit.painted('tombGold', '#c9973a', scale=6, depth=0.12, rough=0.35)
    M = T(0, 0, -0.14) @ rot(7, 'Y')
    m.lathe([(0.16, 0), (0.34, 0.3), (0.38, 0.52), (0.3, 0.74), (0.17, 0.84), (0.2, 0.95), (0.15, 0.95)], gold, n=12, M=M)
    m.lathe([(0.15, 0.95), (0, 0.8)], dot(DARK), n=12, M=M, smooth=False, hint=UP)
    for z, r in ((0.5, 0.377), (0.7, 0.318)):
        m.lathe([(r, z), (r + 0.012, z + 0.02), (r - 0.01, z + 0.045)], dot('#2f5f6e'), n=12, M=M, smooth=False, hint=lambda c: (Vector((c.x, c.y, 0))))
    m.box((-0.075, -0.4, 0.52), (0.075, -0.33, 0.66), dot('#8c2f26'), M=M)  # her seal
    lid = M if not opened else T(0.66, -0.5, 0.21) @ rot(-20) @ rot(101, 'Y') @ T(0, 0, -0.95)
    m.lathe([(0.22, 0.94), (0.2, 1.0), (0.1, 1.08), (0.03, 1.12), (0.055, 1.18), (0, 1.22)], gold, n=12, M=lid)
    m.lathe([(0.22, 0.94), (0, 0.95)], dot('#8a6a2c'), n=12, M=lid, smooth=False, hint=-UP)
    m.lathe([(1.1, -0.1), (0.85, 0.1), (0.55, 0.24), (0.3, 0.2)], sand(), n=13, M=Matrix.Diagonal((1, 0.9, 1, 1)), hint=UP)


def urn_founders(m, rnd, opened):
    """The free cultivators': a glazed jar on a slab, one small thing before it for each character on the stele."""
    slab(m, [(-0.85, -0.55), (0.85, -0.5), (0.8, 0.5), (-0.8, 0.45)], dot('#8d9085'), -0.12, 0.12)
    jar(m, (0, 0.12, 0.12), 1.0, '#2f6a6e', '#d9c9a0', opened, (0.02, -0.82))
    for k in range(8):
        x, y = -0.68 + 0.195 * k, -0.34 + 0.04 * math.sin(k * 2.1)
        if k % 4 == 0:
            m.lathe([(0.06, 0.12), (0.05, 0.16), (0, 0.19)], dot('#e8dcc8'), n=6, M=T(x, y, 0), smooth=False)
        elif k % 4 == 1:
            P.ball(m, (x, y, 0.16), 0.045, dot('#c86a5a'), n=6, rings=4)
        elif k % 4 == 2:
            m.box((x - 0.05, y - 0.04, 0.12), (x + 0.05, y + 0.04, 0.17), dot('#6b8f7a'))
        else:
            m.lathe([(0.05, 0.12), (0.055, 0.135), (0, 0.137)], dot(GOLD), n=7, M=T(x, y, 0), smooth=False)
    if opened:
        cloth(m, (-0.42, -0.72, 0.01), 0.24, 0.16, dot(PAPER), -9)


def reliquary(m, rnd, opened):
    """The sunken shrine's: a small gilt house on the ridge tiles, its two doors sealed with paper."""
    tile = dot('#46565f')
    for k in range(6):  # the roof it stands on
        m.box((-0.95 + 0.32 * k, -0.62, -0.1), (-0.67 + 0.32 * k, 0.62, 0.06 + 0.03 * (k % 2)), tile)
    red, gold = dot('#8f2f26'), dot(GOLD)
    m.box((-0.4, -0.3, 0.06), (0.4, 0.3, 0.16), dot('#4c3b30'))
    m.box((-0.33, 0.18, 0.16), (0.33, 0.24, 0.72), red)
    for x in (-0.33, 0.27):
        m.box((x, -0.24, 0.16), (x + 0.06, 0.24, 0.72), red)
    m.box((-0.27, -0.2, 0.16), (0.27, 0.18, 0.17), dot(DARK))
    m.box((-0.27, 0.16, 0.17), (0.27, 0.185, 0.72), dot('#5a2420'))
    for s in (-1, 1):
        door = T(s * 0.27, -0.225, 0) @ rot(-s * 118 if opened else 0)
        m.box((min(0, -s * 0.265), -0.018, 0.17), (max(0, -s * 0.265), 0.018, 0.71), gold, M=door)
    if not opened:
        m.box((-0.05, -0.255, 0.3), (0.05, -0.243, 0.62), dot(PAPER))
    else:
        cloth(m, (0.05, -0.12, 0.165), 0.3, 0.2, dot('#7a3f6a'), 0, 0.015)
    m.taper((0, 0), 0.72, 0.8, (1.0, 0.8), (0.86, 0.66), dot('#2f4a50'))
    m.taper((0, 0), 0.8, 1.06, (0.86, 0.66), (0.16, 0.1), dot('#3d5d64'))
    m.lathe([(0.06, 1.05), (0.075, 1.12), (0.02, 1.18), (0.045, 1.24), (0, 1.32)], gold, n=7, smooth=False)


def urn_tea(m, rnd, opened):
    """The monks' at the stair's foot: a glazed jar on a low stand, a cup to every climber."""
    wood = P.timber('#7a5638')
    m.box((-0.62, -0.32, 0.26), (0.62, 0.34, 0.33), wood['X'])
    for x in (-0.54, 0.46):
        for y in (-0.27, 0.2):
            m.box((x, y, -0.1), (x + 0.08, y + 0.08, 0.26), wood['Z'])
    jar(m, (-0.18, 0.06, 0.33), 0.85, '#6f8f86', '#d8c79a', opened, (0.1, -0.7))
    for k, (x, y) in enumerate(((0.24, -0.12), (0.42, 0.0), (0.26, 0.12))):
        m.lathe([(0.04, 0.33), (0.075, 0.41), (0.062, 0.41), (0.035, 0.36), (0, 0.36)], dot('#d9d3c2'), n=8, M=T(x, y, 0), smooth=False)
    m.box((0.5, 0.272, 0.33), (0.54, 0.31, 0.78), wood['Z'])
    m.box((0.34, 0.24, 0.55), (0.7, 0.27, 0.8), dot(PAPER))  # their honest word about it
    for z in (0.6, 0.66, 0.72):
        m.box((0.4, 0.232, z), (0.64, 0.24, z + 0.02), dot('#3a332c'))
    if opened:
        for k in range(6):
            leaf(m, (-0.05 + 0.05 * k, -0.62 + 0.03 * (k % 3), 0.03), turn(k), 0.09, 0.03, dot('#55683a'), parts=1, rise=0.2)


# ------------------------------------------------------------------ boxes

def box(m, M, w, d, h, mat, band=None, opened=False, dome=False, inside=DARK, bands=2, thick=0.04, lid=0.09, back=112):
    """A box with a lid on hinges at its back; opened, the lid is thrown over and one looks in."""
    m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, 0.03), mat, M=M)
    for lo, hi in (((-w / 2, -d / 2), (w / 2, -d / 2 + thick)), ((-w / 2, d / 2 - thick), (w / 2, d / 2)), ((-w / 2, -d / 2 + thick), (-w / 2 + thick, d / 2 - thick)), ((w / 2 - thick, -d / 2 + thick), (w / 2, d / 2 - thick))):
        m.box((*lo, 0.0), (*hi, h), mat, M=M)
    m.box((-w / 2 + thick, -d / 2 + thick, 0.03), (w / 2 - thick, d / 2 - thick, h * 0.3), dot(inside), M=M)
    L = M @ T(0, d / 2, h) @ (rot(-back, 'X') if opened else Matrix()) @ T(0, -d / 2, 0)
    o = 0.015
    if dome:
        pts = [(-d / 2 - o, 0), (-d / 2 - o, lid * 0.7), (-d * 0.3, lid * 1.7), (d * 0.3, lid * 1.7), (d / 2 + o, lid * 0.7), (d / 2 + o, 0)]
        side = L @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        slab(m, pts, mat, -w / 2 - o, w / 2 + o, side)
        bump = [(a * 1.03, b * 1.05 + (0.004 if b else -0.004)) for a, b in pts]
    else:
        m.box((-w / 2 - o, -d / 2 - o, 0), (w / 2 + o, d / 2 + o, lid), mat, M=L)
    for k in range(bands if band else 0):
        x = -w * 0.36 + w * 0.72 * k / max(1, bands - 1)
        for y in (-d / 2 - 0.012, d / 2):  # outside only: one looks into it
            m.box((x - 0.028, y, -0.005), (x + 0.028, y + 0.012, h), dot(band), M=M)
        if dome:
            slab(m, bump, dot(band), x - 0.028, x + 0.028, side)
        else:
            m.box((x - 0.028, -d / 2 - 0.028, -0.004), (x + 0.028, d / 2 + 0.028, lid + 0.012), dot(band), M=L)
    if band:
        m.box((-0.055, -d / 2 - 0.035, h - 0.1), (0.055, -d / 2, h + 0.0), dot(band), M=M)
        m.box((-0.03, -d / 2 - 0.04, -0.05), (0.03, -d / 2 - 0.012, 0.05), dot(band), M=L)


def chest_fisher(m, rnd, opened):
    """Lacquer in the mud of a bank, wedged with stones; a hook and line left on it."""
    mound(m, 1.0, 0.1, dot('#6b5a44'), wide=1.1)
    mound(m, 0.6, 0.42, dot('#65543f'), (0, 0.72, 0), wide=1.75)
    box(m, T(0, -0.12, 0.1) @ rot(9, 'X') @ rot(4, 'Y'), 0.78, 0.46, 0.27, dot('#6b2f2a'), '#b08a46', opened)
    stones(m, rnd, [(-0.6, -0.3, 0.2), (0.62, -0.22, 0.24), (0.5, -0.55, 0.13), (-0.78, 0.1, 0.25)], dot('#8b8780'))
    for k in range(6):
        leaf(m, (-0.62 + 0.25 * k, 0.62, 0.36 * (1 - (-0.62 + 0.25 * k) ** 2) - 0.1), turn(1.2 + 0.25 * k), 0.5, 0.05, dot('#6f8a4e'), droop=0.4, rise=1.3)
    if opened:  # hooks of spirit copper, in their cloth
        cloth(m, (0.15, -0.72, 0.01), 0.36, 0.2, dot('#7a8a8f'), 8)
        for k in range(4):
            m.tube([((0.03 + 0.07 * k, -0.76, 0.03), 0.007), ((0.03 + 0.07 * k, -0.68, 0.03), 0.007), ((0.06 + 0.07 * k, -0.67, 0.03), 0.005)], dot('#c07a4a'), n=3)


def chest_furnace(m, rnd, opened):
    """A dreg tin under somebody's first furnace: firebricks over it, black from years of heat."""
    brick, soot = dot('#8a4a38'), dot('#4a3a36')
    for x in (-0.74, 0.5):
        for k in range(5):
            m.box((x, -0.36 + 0.02 * (k % 2), 0.13 * k - 0.1), (x + 0.24, 0.44, 0.13 * k + 0.02), brick if (k + (x > 0)) % 3 else soot)
    for k in range(5):
        m.box((-0.8 + 0.32 * k, -0.4, 0.56), (-0.5 + 0.32 * k, 0.46, 0.68), soot if k % 2 else brick)
    m.box((-0.5, 0.36, -0.1), (0.5, 0.44, 0.56), soot)
    m.box((-0.5, -0.3, -0.05), (0.5, 0.36, 0.05), dot('#8a8583'))
    out = -0.36 if opened else -0.02
    box(m, T(0, out, 0.05), 0.56, 0.36, 0.2, dot('#7d8488'), '#5a5f63', opened, lid=0.05, back=100)
    if opened:
        cloth(m, (0.5, -0.72, 0.01), 0.36, 0.26, dot('#b8a0a8'), 20)  # the silk
    else:
        mound(m, 0.4, 0.07, dot('#8a8583'), (0.1, -0.62, 0))


def sea_chest(m, rnd, opened, wood='#5d4a3a', band='#4a4c4c', ground='#4a494c', kelp=True, coins=False):
    mound(m, 0.95, 0.12, dot(ground), wide=1.15)
    box(m, T(0, 0, 0.04) @ rot(-6, 'Y') @ rot(5, 'X'), 0.95, 0.52, 0.34, P.timber(wood)['X'], band, opened, dome=True, bands=3, lid=0.12)
    if kelp:
        for k, x in enumerate((-0.36, -0.29, 0.2, 0.41)):  # weed over it, or slid off with the lid
            w = [((x + 0.06, 0.0, 0.62), 0.02), ((x + 0.02, -0.2, 0.55), 0.026), ((x - 0.02, -0.315, 0.38), 0.026)] if not opened else []
            m.tube(w + [((x + 0.03, -0.33, 0.24), 0.026), ((x - 0.02, -0.38, 0.13), 0.024), ((x + 0.05, -0.55 - 0.05 * k, 0.1), 0.018), ((x + 0.12, -0.7 - 0.04 * k, 0.07), 0.006)], dot('#51603f' if k % 2 else '#5f6a3a'), n=4)
        for k in range(8):
            q = Vector((-0.4 + 0.11 * k, -0.3, 0.1 + 0.05 * (k % 3)))
            m.lathe([(0.04, 0), (0.02, 0.035), (0, 0.02)], dot('#cfd2c4'), n=5, M=T(*q) @ rot(90, 'X'), smooth=False)
    if coins:
        P.pole(m, (0.75, 0.35, -0.1), (0.7, 0.3, 0.85), 0.022, dot(WOOD), n=5)
        m.box((0.6, 0.27, 0.28), (0.8, 0.33, 0.33), dot('#3a332c'))
        flag(m, (0.7, 0.28, 0.84), (1, -0.35, 0), 0.34, 0.24, dot('#2f2b2b'), 0.5)
    if opened:
        m.box((0.32, -0.62, 0.0), (0.44, -0.5, 0.05), dot(band), M=rot(8))  # the lock, on the third try
        m.tube([((0.35, -0.5, 0.03), 0.012), ((0.35, -0.44, 0.03), 0.012), ((0.43, -0.44, 0.03), 0.012), ((0.43, -0.5, 0.03), 0.012)], dot(STEEL), n=4)
        for k in range(3 if coins else 0):
            m.lathe([(0.03, 0.0), (0.03, 0.012), (0, 0.013)], dot(GOLD), n=6, M=T(-0.5 + 0.11 * k, -0.56 - 0.04 * (k % 2), 0.03), smooth=False)


def chest_pay(m, rnd, opened):
    """The paymaster's: oak and iron, as heavy as an army's wages, a wheel of his cart beside it."""
    mound(m, 0.95, 0.08, dot('#5a3f36'), wide=1.15)
    box(m, T(-0.08, -0.05, 0.03) @ rot(6), 0.98, 0.56, 0.42, P.timber('#5a4230')['X'], '#4a4d50', opened, bands=5, lid=0.1)
    for a in range(12):
        p, q = turn(TAU * a / 12), turn(TAU * (a + 1) / 12)
        at = lambda v: (0.4 + v.x * 0.56, 0.56 + 0.1 * v.y, 0.5 + v.y * 0.56)
        if a not in (1, 2):
            m.strut(at(p), at(q), 0.07, 0.05, dot('#4c3b30'))
        if a % 2 == 0:
            m.strut(at(Vector()), at(p), 0.04, 0.04, dot('#5f4a3a'))
    m.lathe([(0.07, -0.05), (0.08, 0.05), (0, 0.06)], dot('#4a4d50'), n=7, M=T(0.4, 0.54, 0.5) @ rot(90, 'X'), smooth=False)
    if opened:
        for k in range(5):
            m.lathe([(0.03, 0.02), (0.03, 0.032), (0, 0.033)], dot('#a8814a'), n=6, M=T(-0.42 + 0.13 * k, -0.5 - 0.06 * (k % 3), 0), smooth=False)


def chest_miller(m, rnd, opened):
    """The miller's strongbox: sunk in the bank's mud, a rope from its ring to a willow root."""
    mud = dot('#5a4a38')
    mound(m, 1.0, 0.07, mud, wide=1.12)
    mound(m, 0.5, 0.34, mud, (0, 0.66, 0), wide=2.0)
    box(m, T(0, -0.06, -0.04) @ rot(7, 'X') @ rot(-7, 'Y'), 0.8, 0.5, 0.34, P.timber('#4c3b2c')['X'], '#5a5450', opened, bands=2, lid=0.08)
    m.lathe([(0.72, -0.05), (0.62, 0.1), (0.5, 0.13), (0.44, 0.08)], mud, n=11, M=T(0, -0.02, 0) @ Matrix.Diagonal((1.05, 0.8, 1, 1)), hint=UP)
    roots(m, [[(1.1, 0.5, 0.0), (0.78, 0.22, 0.32), (0.62, -0.12, 0.2), (0.7, -0.5, -0.06)], [(1.05, 0.7, 0.1), (0.4, 0.62, 0.42), (-0.3, 0.7, 0.3), (-0.8, 0.6, -0.05)]], dot('#6b5a44'))
    m.tube([((0.38, 0.1, 0.34), 0.018), ((0.52, 0.12, 0.42), 0.018), ((0.72, 0.1, 0.34), 0.018)], dot(STRAW), n=4)
    m.lathe([(0.12, -0.03), (0.13, 0.03)], dot(STRAW), n=7, M=T(0.72, 0.08, 0.28), smooth=False)


def chest_customs(m, rnd, opened):
    """The strongroom under the old customs house: a stone trap with a ring in it, let into the paving."""
    pave, edge = dot('#a98f74'), dot('#8a7058')
    for x0, x1, y0, y1 in ((-1.05, -0.5, -0.7, 0.7), (0.5, 1.05, -0.7, 0.7), (-0.5, 0.5, 0.42, 0.7), (-0.5, 0.5, -0.7, -0.42)):
        m.box((x0, y0, -0.2), (x1, y1, 0.07), pave)
    m.box((-0.5, -0.42, -0.2), (0.5, 0.42, 0.012), dot(DARK))
    hatch = T(0, 0, 0) if not opened else T(0.78, 0.1, 0.09) @ rot(-9, 'Y') @ rot(14)
    m.box((-0.47, -0.39, 0.02 if not opened else 0), (0.47, 0.39, 0.1), edge, M=hatch)
    ring = [hatch @ Vector((0.1 * math.cos(a), -0.12 + 0.1 * math.sin(a), 0.115)) for a in (TAU * k / 8 for k in range(9))]
    m.tube([(tuple(p), 0.016) for p in ring], dot(STEEL), n=4)
    m.box((-0.03, -0.05, 0.1), (0.03, 0.02, 0.13), dot(STEEL), M=hatch)
    if opened:  # the first steps down, and what the light finds
        for k in range(3):
            m.box((-0.44, -0.4 + 0.2 * k, 0.013), (0.24, -0.22 + 0.2 * k, 0.05 - 0.012 * k), dot(('#8a7058', '#6b5746', '#4a3d32')[k]))
        for k in range(4):
            m.lathe([(0.035, 0.012), (0.035, 0.03), (0, 0.032)], dot(GOLD), n=6, M=T(-0.3 + 0.12 * k, 0.26 + 0.05 * (k % 2), 0), smooth=False)
    else:
        for x, w in ((-0.2, 0.2), (0.12, 0.14)):
            m.box((x, 0.18, 0.1), (x + w, 0.21, 0.106), dot('#5b4a3a'))


def bundle(m, rnd, opened):
    """A grave robber's: a rolled bundle pushed in among the reeds at the oasis's edge."""
    for k in range(17):
        a = 0.15 + 2.85 * k / 16
        q = turn(a) * rnd.uniform(0.6, 1.02)
        h = rnd.uniform(1.0, 1.7)
        P.pole(m, (q.x, q.y, -0.1), (q.x + 0.12 * math.cos(a), q.y + 0.08, h), 0.012, dot('#7d8a4a'), n=3)
        leaf(m, (q.x, q.y, h * 0.3), turn(a + rnd.uniform(-1, 1)), 0.6, 0.05, dot('#8f9a56'), droop=0.7, rise=1.0, parts=2)
        if k % 3 == 0:
            P.pole(m, (q.x + 0.12 * math.cos(a), q.y + 0.08, h - 0.05), (q.x + 0.13 * math.cos(a), q.y + 0.08, h + 0.16), 0.025, dot('#7a5a3a'), n=5)
    sack = dot('#8f6a48')
    if opened:
        cloth(m, (0, -0.1, 0.02), 0.95, 0.72, sack, 12, 0.05)
        for x, y, h in ((-0.2, 0.0, '#2f5f6e'), (0.12, 0.08, GOLD), (0.2, -0.16, BONE)):
            m.box((x - 0.05, y - 0.03, 0.03), (x + 0.05, y + 0.03, 0.07), dot(h), M=rot(20))
    else:
        m.lathe([(0, -0.56), (0.13, -0.6), (0.055, -0.46), (0.15, -0.36), (0.2, -0.12), (0.19, 0.14), (0.14, 0.34), (0.05, 0.43), (0.12, 0.56), (0, 0.52)], sack, n=9, M=T(0, -0.08, 0.19) @ rot(8) @ rot(90, 'Y'), smooth=False)
        for x, r in ((-0.46, 0.06), (0.43, 0.055), (0.0, 0.2)):  # tied at both ends and round the middle
            m.lathe([(r, -0.018), (r + 0.018, 0), (r, 0.018)], dot('#4c3b30'), n=9, M=T(0, -0.08, 0.19) @ rot(8) @ T(x, 0, 0) @ rot(90, 'Y'), smooth=False)


def egg_box(m, rnd, opened):
    """A beast tamer's: a wide padded box, quilted and strawed for eggs no sect keeps."""
    quilt = dot('#7a8a5a')
    box(m, T(0, 0, 0.04), 0.98, 0.66, 0.34, P.timber('#9a744a')['X'], '#6b4a30', opened, bands=2, inside='#c9b06a', lid=0.07)
    top = 0.45
    if not opened:
        for i in range(3):
            for j in range(2):
                P.ball(m, (-0.31 + 0.31 * i, -0.15 + 0.3 * j, top + 0.01), 0.17, quilt, n=8, rings=4, squash=(1, 0.95, 0.38))
    else:
        for i in range(4):  # the hollows the eggs would have lain in, empty
            for j in range(2):
                m.lathe([(0.12, 0.2), (0.105, 0.23), (0.06, 0.17), (0, 0.155)], quilt, n=8, M=T(-0.33 + 0.22 * i, -0.14 + 0.28 * j, 0), smooth=False)
    for k in range(14):
        a = rnd.uniform(0, TAU)
        q = Vector((0.56 * math.cos(a), 0.42 * math.sin(a), 0.03))
        P.pole(m, tuple(q), tuple(q + turn(a + rnd.uniform(-1, 1)) * 0.22), 0.009, dot(STRAW), n=3)
    P.pole(m, (0.62, 0.3, -0.1), (0.66, 0.34, 0.9), 0.02, dot(WOOD), n=5)  # a feather lure on its rod
    for k in range(3):
        leaf(m, (0.66, 0.34, 0.88), turn(2.4 + 0.7 * k), 0.34, 0.09, dot(('#c86a3a', '#3f7f8a', '#e6dcc2')[k]), droop=1.1, rise=0.3)


# ------------------------------------------------------------------ those who did not come back

# How they lie, joint by joint, seen from -Y: neck, hips, which way the chest looks, head, which way it looks, then arms (shoulder, elbow,
# hand) and legs (hip, knee, ankle), the near or left one first; and which way the toes point.
POSES = {
    'prone': ((-0.42, 0.02, 0.14), (0.22, 0.05, 0.11), (0, 0, -1), (-0.58, -0.02, 0.1), (-0.3, -1, -0.15),
              ((-0.38, -0.13, 0.11), (-0.55, -0.36, 0.05), (-0.72, -0.6, 0.03)), ((-0.38, 0.17, 0.11), (-0.18, 0.4, 0.05), (-0.36, 0.62, 0.03)),
              ((0.24, -0.04, 0.07), (0.6, -0.14, 0.09), (0.98, -0.05, 0.04)), ((0.24, 0.14, 0.07), (0.52, 0.38, 0.05), (0.88, 0.42, 0.04)), (1, 0, -0.2)),
    'supine': ((-0.4, 0.04, 0.06), (0.22, 0.06, 0.07), (0, 0, 1), (-0.57, 0.0, 0.1), (0.1, -0.75, 0.65),
               ((-0.36, -0.14, 0.07), (-0.6, -0.34, 0.04), (-0.84, -0.5, 0.03)), ((-0.36, 0.22, 0.07), (-0.46, 0.5, 0.05), (-0.2, 0.68, 0.03)),
               ((0.24, -0.04, 0.07), (0.5, -0.12, 0.34), (0.74, -0.14, 0.04)), ((0.24, 0.15, 0.07), (0.6, 0.26, 0.08), (0.98, 0.34, 0.04)), (0.6, -0.1, 0.5)),
    'curled': ((-0.38, 0.14, 0.13), (0.24, 0.24, 0.13), (0, -1, 0), (-0.53, -0.02, 0.1), (-0.1, -1, -0.25),
               ((-0.34, 0.1, 0.24), (-0.26, -0.2, 0.13), (0.0, -0.34, 0.12)), ((-0.36, 0.1, 0.05), (-0.22, -0.14, 0.04), (0.06, -0.28, 0.03)),
               ((0.24, 0.2, 0.19), (0.42, -0.2, 0.15), (0.66, 0.14, 0.09)), ((0.24, 0.2, 0.07), (0.36, -0.28, 0.04), (0.64, 0.02, 0.03)), (0.3, -1, 0)),
    'seated': ((0, 0.42, 0.55), (0, 0.28, 0.1), (0, -1, 0.3), (0.03, 0.35, 0.7), (0.25, -1, -0.5),
               ((-0.17, 0.4, 0.51), (-0.27, 0.26, 0.27), (-0.2, 0.0, 0.08)), ((0.17, 0.4, 0.51), (0.28, 0.28, 0.27), (0.36, 0.04, 0.04)),
               ((-0.09, 0.24, 0.1), (-0.18, -0.12, 0.38), (-0.16, -0.46, 0.04)), ((0.09, 0.24, 0.1), (0.2, -0.18, 0.1), (0.28, -0.6, 0.04)), (0, -0.7, 0.7)),
    'lotus': ((0, 0.4, 0.57), (0, 0.28, 0.1), (0, -1, 0.2), (-0.02, 0.32, 0.71), (-0.2, -1, -0.6),
              ((-0.17, 0.38, 0.53), (-0.28, 0.24, 0.3), (-0.3, -0.02, 0.17)), ((0.17, 0.38, 0.53), (0.28, 0.24, 0.3), (0.3, -0.02, 0.17)),
              ((-0.09, 0.24, 0.1), (-0.4, -0.03, 0.12), (-0.04, -0.17, 0.06)), ((0.09, 0.24, 0.1), (0.4, -0.03, 0.12), (0.04, -0.09, 0.1)), (0, -0.3, 0.1)),
}


def _skull(m, at, face, b, k):
    f = Vector(face).normalized()
    side = f.cross(UP).normalized()
    up = side.cross(f)
    M = Matrix([[side[i], -f[i], up[i], at[i]] for i in range(3)] + [[0, 0, 0, 1]])  # it looks to its own -Y
    P.ball(m, (0, 0.025, 0.015), 0.1, b, n=9, rings=6, squash=(0.8, 1.05, 0.88), M=M)
    m.taper((0, -0.05), -0.1, -0.02, (0.075, 0.075), (0.115, 0.1), b, M=M)
    for s in (-1, 1):
        P.ball(m, (0.034 * s, -0.066, 0.0), 0.0225, k, n=7, rings=4, M=M)
    m.box((-0.01, -0.104, -0.045), (0.01, -0.098, -0.02), k, M=M)
    m.box((-0.026, -0.0905, -0.078), (0.026, -0.0875, -0.07), k, M=M)


def dead(m, rnd, pose='prone', coat=None, flip=False, hand=None, move=(0, 0, 0)):
    """Somebody lying or sitting where they stopped. `coat`: the colour of what is left of it; `flip`: the other way about; `hand`: where the
    first hand reached. Gives back that hand."""
    b, k, sx = dot(BONE), dot('#3a342c'), -1 if flip else 1
    at = lambda p: Vector((p[0] * sx + move[0], p[1] + move[1], p[2] + move[2]))
    way = lambda p: Vector((p[0] * sx, p[1], p[2])).normalized()
    neck, hips, front, head, face, *limbs, toes = POSES[pose]
    neck, hips, front, toes, limbs = at(neck), at(hips), way(front), way(toes), [[at(p) for p in l] for l in limbs]
    if hand:
        limbs[0][1] = limbs[0][0].lerp(Vector(hand), 0.5) + Vector((0, 0, 0.03))
        limbs[0][2] = Vector(hand)
    _skull(m, at(head), way(face), b, k)
    P.pole(m, tuple(at(head)), tuple(neck), 0.022, b, n=5)
    P.pole(m, tuple(neck), tuple(hips), 0.025, b, n=6)
    side = (hips - neck).normalized().cross(front).normalized()
    for i in range(6):
        p, w = neck.lerp(hips, 0.08 + 0.105 * i), 0.13 + 0.035 * math.sin(0.5 * i + 0.4)
        for s in (-1, 1):
            q = [p, p + side * s * w + front * 0.02, p + side * s * w * 0.9 + front * 0.12, p + side * s * w * 0.35 + front * 0.17]
            m.tube([(tuple(Vector((c.x, c.y, max(c.z, 0.012)))), r) for c, r in zip(q, (0.013, 0.013, 0.011, 0.008))], b, n=4)
    for s in (-1, 1):
        P.pole(m, tuple(neck + front * 0.03), tuple(limbs[0 if s < 0 else 1][0]), 0.012, b, n=4)
        P.ball(m, tuple(hips + side * s * 0.07), 0.075, b, n=7, rings=4, squash=(0.8, 0.9, 0.75))
    for i, (p, q, r) in enumerate(limbs):
        P.pole(m, tuple(p), tuple(q), 0.022, b, n=5)
        P.pole(m, tuple(q), tuple(r), 0.017, b, n=5)
        P.ball(m, tuple(q), 0.031, b, n=6, rings=4)
        if i > 1:
            P.pole(m, tuple(r), tuple(r + toes * 0.13), 0.02, b, n=4)
            continue
        on = (r - q).normalized()
        off = on.cross(UP).normalized()
        for j in range(4):
            P.pole(m, tuple(r), tuple(r + on * 0.12 + off * (0.045 * j - 0.068) - UP * 0.012), 0.008, b, n=3)
    if coat and pose in ('seated', 'lotus'):  # off the shoulders and down behind them
        v, rows, cols = [], 5, 9
        for i in range(rows):
            t = i / (rows - 1)
            for j in range(cols):
                a = math.radians(-112 + 224 * j / (cols - 1))
                fold = 1 + 0.13 * t * math.cos(j * math.pi) + rnd.uniform(-0.03, 0.03)
                hem = rnd.uniform(0.0, 0.07) if i == rows - 1 else 0
                v.append(at(((0.2 + 0.19 * t ** 1.5) * fold * math.sin(a), 0.42 - 0.08 * t + (0.07 + 0.1 * t) * fold * math.cos(a), 0.54 * (1 - t) + 0.015 + hem - 0.03 * abs(math.sin(a)) * (1 - t))))
        thin(m, v, [(cols * i + j, cols * i + j + 1, cols * i + j + cols + 1, cols * i + j + cols) for i in range(rows - 1) for j in range(cols - 1)], dot(coat))
    elif coat:  # over the hips and what is under them, short at the hem
        top, y0, long = hips.z - move[2] + 0.085, hips.y - move[1] - 0.05, 0.36 if pose == 'supine' else 0.74
        across = ((-0.33, 0.012), (-0.2, 0.11), (-0.07, top), (0.1, top - 0.02), (0.2, top), (0.36, 0.05), (0.45, 0.012))
        v = []
        for i in range(6):
            x = -0.14 + long * i / 5
            for j, (y, z) in enumerate(across):
                torn = rnd.uniform(0.62, 1.0) if j in (0, 6) else 1.0
                v.append(at((x + (rnd.uniform(-0.1, 0.1) if i in (0, 5) else rnd.uniform(-0.02, 0.02)), y0 + y * torn, z + (0.05 if torn < 0.85 else 0) + (0.018 * math.sin(i * 2.3 + j * 1.7) if 0 < j < 6 else 0))))
        thin(m, v, [(7 * i + j, 7 * i + j + 1, 7 * i + j + 8, 7 * i + j + 7) for i in range(5) for j in range(6)], dot(coat))
    return limbs[0][2]


def ring(m, at, r=0.03, tilt=20):
    m.lathe([(r, -0.012), (r * 1.35, 0), (r, 0.012), (r * 0.8, 0)], dot('#e0b04a'), n=8, M=T(*at) @ rot(tilt, 'X'), smooth=False)
    P.ball(m, (at[0], at[1] - r * 1.1, at[2] + 0.008), r * 0.5, dot('#6fb8a8'), n=5, rings=3)


def reeds(m, rnd, spots, h0, h1, mat, blade):
    for x, y in spots:
        h = rnd.uniform(h0, h1)
        P.pole(m, (x, y, -0.1), (x * 1.05, y, h), 0.012, mat, n=3)
        for j in range(2):
            leaf(m, (x * 1.02, y, h * (0.25 + 0.3 * j)), turn(rnd.uniform(0, TAU)), 0.5, 0.05, blade, droop=0.6, rise=1.1, parts=2)


def bones(m, rnd, opened, what):
    if what == 'marsh':  # died reaching for the ring on their own hand, in the reeds
        hand = dead(m, rnd, 'prone', '#4f5a48')
        reeds(m, rnd, [tuple(turn(0.2 + 0.24 * k) * rnd.uniform(0.75, 1.1))[:2] for k in range(13)], 0.8, 1.5, dot('#6f7a48'), dot('#7d8a4f'))
        if not opened:
            ring(m, (hand.x - 0.05, hand.y - 0.09, 0.05), 0.034)
    elif what == 'ember':  # the pick still in his hand, and the seam he found under it
        rock = dot('#4c474a')
        C._rock(m, rnd, (-0.62, -0.52, 0.04), (0.46, 0.34, 0.2), rock)
        C._rock(m, rnd, (-0.98, -0.2, 0.06), (0.24, 0.26, 0.26), rock)
        hand = dead(m, rnd, 'prone', '#6a5040', hand=(-0.42, -0.42, 0.25), move=(0.22, 0.18, 0))
        for a, c in (((-0.95, -0.66, 0.1), (-0.76, -0.72, 0.2)), ((-0.76, -0.72, 0.2), (-0.58, -0.7, 0.23)), ((-0.58, -0.7, 0.23), (-0.4, -0.74, 0.16)), ((-0.68, -0.6, 0.25), (-0.6, -0.45, 0.26))):
            m.strut(a, c, 0.075, 0.075, dot('#e07a34' if not opened else '#3a2a28'))
        P.pole(m, (-0.36, -0.46, 0.28), (0.12, -0.62, 0.05), 0.02, dot(WOOD), n=5)  # its haft, and the head on the stone
        m.tube([((-0.44, -0.62, 0.22), 0.01), ((-0.38, -0.45, 0.3), 0.03), ((-0.3, -0.3, 0.2), 0.01)], dot(STEEL), n=5)
        if opened:
            stones(m, rnd, [(-0.2, -0.86, 0.07), (-0.05, -0.76, 0.05), (-0.36, -0.92, 0.05)], rock)
    elif what == 'coast':  # curled round the scroll, his own coat off his back and round it; his harpoon, a turn of its line
        dead(m, rnd, 'curled')
        P.pole(m, (-0.95, -0.72, 0.03), (0.95, -0.52, 0.03), 0.022, dot(WOOD), n=5)
        m.taper((0, 0), 0, 0.24, (0.09, 0.03), (0.01, 0.01), dot(STEEL), M=T(0.95, -0.52, 0.03) @ rot(84 - 90) @ rot(90, 'Y'))
        m.tube([((-0.93, -0.72, 0.05), 0.013), ((-1.02, -0.5, 0.02), 0.013), ((-0.9, -0.36, 0.02), 0.013), ((-0.76, -0.46, 0.02), 0.013), ((-0.86, -0.6, 0.02), 0.013), ((-1.0, -0.3, 0.02), 0.012), ((-0.92, 0.1, 0.02), 0.012)], dot(STRAW), n=4)
        if opened:
            cloth(m, (0.1, -0.4, 0.03), 0.6, 0.36, dot('#3f5560'), 8, 0.05)
        else:
            m.lathe([(0, -0.27), (0.07, -0.25), (0.1, -0.08), (0.095, 0.1), (0.07, 0.24), (0, 0.27)], dot('#3f5560'), n=8, M=T(0.08, -0.34, 0.09) @ rot(12) @ rot(90, 'Y'), smooth=False)
            scroll(m, (0.38, -0.275, 0.055), 12, length=0.16)
    elif what == 'jungle':  # he sat down to prove it, bare-armed, iron rings on his wrists, and is sitting there yet
        C._rock(m, rnd, (0.05, 0.93, 0.3), (0.68, 0.36, 0.62), dot('#5f6552'))
        dead(m, rnd, 'lotus')
        for s in (-1, 1):
            m.lathe([(0.03, -0.035), (0.045, 0), (0.03, 0.035)], dot(STEEL), n=8, M=T(0.297 * s, 0.03, 0.193) @ rot(65, 'X'), smooth=False)
        for x, y in ((-0.78, 0.3), (-0.62, 0.66), (0.72, 0.34), (0.8, 0.02)):
            for k in range(4):
                leaf(m, (x, y, -0.03), turn(1.55 * k + x), 0.38, 0.18, dot('#4f7038' if k % 2 else '#6f8f3c'), droop=0.75, rise=1.0)
        for x, y, h in ((-0.17, 0.1, 0.14), (-0.1, 0.02, 0.1), (0.14, 0.08, 0.16), (0.05, 0.14, 0.11)):  # what did it, come up where he sits
            m.lathe([(0.018, 0), (0.015, h * 0.6), (0.055, h * 0.65), (0.03, h * 0.95), (0, h)], dot('#a04a8c'), n=7, M=T(x, y, 0), smooth=False)
        if not opened:
            scroll(m, (0.02, -0.42, 0.01), -14, '#c9a86a')
        else:
            cloth(m, (0.02, -0.42, 0.0), 0.3, 0.12, dot('#8a6a44'), -14)
    elif what == 'redDust':  # sat down against a rock with an arrow in him, his purse still on his belt, his staff of bells beside him
        C._rock(m, rnd, (0.06, 0.8, 0.26), (0.7, 0.36, 0.6), dot('#a3603f'))
        dead(m, rnd, 'seated', '#9a5a3a')
        P.pole(m, (-0.82, -0.7, 0.03), (-0.44, 0.66, 0.03), 0.02, dot(WOOD), n=5)
        for k in range(3):
            m.lathe([(0.05, -0.05), (0.035, 0.03), (0, 0.045)], dot(GOLD), n=6, M=T(-0.88 + 0.03 * k, -0.62 + 0.12 * k, 0.05) @ rot(80, 'Y'), smooth=False)
        P.pole(m, (0.07, 0.36, 0.42), (0.2, -0.1, 0.62), 0.009, dot(WOOD), n=3)
        leaf(m, (0.18, -0.03, 0.59), (0.27, -0.96, 0), 0.13, 0.07, dot('#e6dcc2'), droop=-0.2, rise=0.3, parts=2)
        bag(m, (-0.02, -0.02, 0.0), 0.62, dot('#7a4a2f'), opened, 30)
        if opened:
            for x, y in ((-0.06, -0.3), (0.04, -0.34)):
                m.lathe([(0.03, 0.0), (0.03, 0.012), (0, 0.013)], dot(GOLD), n=6, M=T(x, y, 0.005), smooth=False)
    elif what == 'kunlun':  # he ran with the manual instead of his sword: the empty scabbard says so
        dead(m, rnd, 'prone', '#5a6f8f', flip=True)
        P.pole(m, (-0.05, -0.4, 0.05), (-0.85, -0.56, 0.04), 0.028, dot('#2f3a4a'), n=6)
        m.box((-0.06, -0.43, 0.02), (0.0, -0.36, 0.085), dot(GOLD))
        if not opened:
            m.box((0.16, -0.5, 0.01), (0.42, -0.31, 0.065), dot('#2f4a6a'), M=rot(-6))
            m.box((0.18, -0.505, 0.018), (0.425, -0.32, 0.057), dot(PAPER), M=rot(-6))
        else:
            cloth(m, (0.28, -0.42, 0.0), 0.34, 0.26, dot('#8a7a5a'), -10)
    elif what == 'sand':  # his water skin is full
        mound(m, 0.95, 0.12, sand(), (0.25, 0.22, 0), wide=1.05)
        dead(m, rnd, 'prone', '#a8926a')
        skin = dot('#8a5a3a')
        if opened:
            m.lathe([(0, -0.24), (0.1, -0.2), (0.14, 0), (0.07, 0.2), (0.03, 0.28), (0, 0.28)], skin, n=8, M=T(0.0, -0.44, 0.06) @ rot(14) @ rot(90, 'Y') @ Matrix.Diagonal((0.35, 1, 1, 1)), smooth=False)
            m.lathe([(0.17, 0.045), (0, 0.05)], dot('#a88a60'), n=9, M=T(0.36, -0.44, 0.0), smooth=False, hint=UP)
        else:
            m.lathe([(0, -0.24), (0.1, -0.21), (0.14, 0), (0.08, 0.17), (0.03, 0.23), (0.04, 0.28), (0, 0.28)], skin, n=9, M=T(0.0, -0.44, 0.13) @ rot(14) @ rot(90, 'Y'), smooth=False)
            m.tube([((-0.17, -0.48, 0.2), 0.009), ((0.0, -0.5, 0.31), 0.009), ((0.2, -0.4, 0.2), 0.009)], dot('#4c3b30'), n=3)
    elif what == 'isle':  # she is still holding it
        hand = dead(m, rnd, 'supine', hand=(-0.5, -0.66, 0.05))
        for k, (x, y, h) in enumerate(((0.5, 0.62, '#c86a5a'), (0.82, 0.6, '#d98a9a'), (-0.88, 0.42, '#c86a5a'), (-0.98, 0.06, '#8f6fa8'))):
            for j in range(4):
                a = j * 1.6 + k
                m.tube([((x, y, -0.05), 0.05), (tuple(Vector((x, y, 0.2)) + turn(a) * 0.1), 0.035), (tuple(Vector((x, y, 0.36)) + turn(a) * 0.2), 0.02)], dot(h), n=5)
        P.pole(m, (0.0, -0.42, 0.03), (0.4, -0.5, 0.03), 0.014, dot(STEEL), n=4)
        P.basket(m, (0.66, -0.6, 0.0), r=0.18, h=0.16, hexcol='#a98a5a')
        if not opened:
            P.ball(m, (hand.x - 0.02, hand.y - 0.07, 0.075), 0.07, dot('#f3ece4'), n=10, rings=7)
    elif what == 'fen':  # followed it as far as anyone has: a dead lantern, a scroll case
        hand = dead(m, rnd, 'prone', '#4a5a6a', flip=True)
        lx, ly = hand.x + 0.05, hand.y - 0.2
        for z, r in ((0.02, 0.08), (0.27, 0.085)):
            m.lathe([(r, z - 0.015), (r, z + 0.015), (0, z + 0.02)], dot('#3a332c'), n=7, M=T(lx, ly, 0), smooth=False)
        for k in range(5):
            q = turn(TAU * k / 5) * 0.075 + Vector((lx, ly, 0))
            P.pole(m, (q.x, q.y, 0.02), (q.x, q.y, 0.27), 0.008, dot('#3a332c'), n=3)
        P.pole(m, (lx, ly, 0.02), (lx, ly, 0.11), 0.022, dot(PAPER), n=6)  # burnt down
        case = dot('#6b3a2a')
        P.pole(m, (-0.46, -0.46, 0.06), (0.0, -0.4, 0.06), 0.05, case, n=8)
        if opened:
            m.lathe([(0.058, 0), (0.058, 0.09), (0, 0.092)], case, n=8, M=T(0.18, -0.52, 0.05) @ rot(80, 'X'), smooth=False)
            m.lathe([(0.042, 0), (0, 0.004)], dot(DARK), n=8, M=T(0.003, -0.4, 0.06) @ rot(8) @ rot(90, 'Y'), smooth=False, hint=UP)
        else:
            P.pole(m, (-0.06, -0.408, 0.06), (0.04, -0.395, 0.06), 0.06, dot(GOLD), n=8)
        reeds(m, rnd, [(-0.7 + 0.24 * k, 0.7 + 0.1 * (k % 2)) for k in range(7)], 0.4, 0.8, dot('#5f7a5a'), dot('#6f8f6a'))
    elif what == 'peak':  # they nearly made it; the ring did, on the ledge above them
        dead(m, rnd, 'supine', '#8a6a4a', flip=True)
        rock = dot('#a9a6a0')
        for at, wide, prof in (((0.2, 0.9, 0), (0.86, 0.34), [(0.92, -0.15), (1.0, 0.25), (0.86, 0.55), (1.03, 0.8), (0.95, 0.9), (0, 0.92)]), ((0.42, 1.12, 0), (0.62, 0.2), [(1.0, 0.0), (1.0, 0.95), (0.8, 1.35), (0.3, 1.5), (0, 1.5)])):
            m.lathe([(q * rnd.uniform(0.96, 1.04), z) for q, z in prof], rock, n=8, smooth=False, M=T(*at) @ Matrix.Diagonal((*wide, 1, 1)) @ rot(12))
        m.tube([((-0.22, 0.05, 0.14), 0.014), ((-0.45, 0.3, 0.06), 0.014), ((-0.5, 0.5, 0.3), 0.014), ((-0.34, 0.6, 0.84), 0.014), ((-0.2, 0.8, 0.95), 0.014)], dot(STRAW), n=4)
        for k in range(3):
            m.taper((0, 0), 0, 0.16, (0.03, 0.03), (0.008, 0.008), dot(STEEL), M=T(-0.5 - 0.1 * k, -0.4 - 0.06 * k, 0.03) @ rot(35 * k) @ rot(90, 'X'))
        if not opened:
            ring(m, (0.12, 0.66, 0.95), 0.05)
    elif what == 'wilds':  # tied his cord here and sat down under it. His bow is broken; his pack is not
        bark = dot('#5d5145')
        m.tube([((0.02, 0.74, -0.15), 0.27), ((0.0, 0.74, 0.5), 0.19), ((0.06, 0.78, 1.2), 0.16), ((0.02, 0.8, 1.75), 0.1), ((-0.06, 0.8, 1.98), 0.02)], bark, n=8)
        m.tube([((0.05, 0.78, 1.25), 0.09), ((0.34, 0.7, 1.55), 0.055), ((0.52, 0.72, 1.86), 0.01)], bark, n=6)
        for z in (1.0, 1.05):
            m.lathe([(0.175, z - 0.025), (0.195, z), (0.175, z + 0.025)], dot('#c0392b'), n=9, M=T(0.045, 0.77, 0), smooth=False)
        for s in (-1, 1):
            leaf(m, (0.045 + 0.04 * s, 0.57, 1.0), (0.25 * s, -1, 0), 0.34, 0.06, dot('#c0392b'), droop=1.1, rise=0.05)
        dead(m, rnd, 'seated', '#5f5a3a', flip=True)
        for a, c, d in (((-0.98, -0.34, 0.03), (-0.72, -0.5, 0.03), (-0.44, -0.46, 0.04)), ((-0.4, -0.62, 0.04), (-0.12, -0.78, 0.03), (0.16, -0.68, 0.03))):
            m.tube([(a, 0.012), (c, 0.022), (d, 0.014)], dot('#7a4a2f'), n=5)
        m.tube([((-0.98, -0.34, 0.03), 0.005), ((-0.6, -0.36, 0.012), 0.005), ((-0.4, -0.62, 0.03), 0.005)], dot(PAPER), n=3)
        if opened:
            bag(m, (0.66, 0.0, 0), 1.2, dot('#8a6a44'), True, 20)
            cloth(m, (0.5, -0.62, 0.01), 0.3, 0.24, dot('#7a7050'), 20)
        else:
            bag(m, (0.62, 0.12, 0), 1.2, dot('#8a6a44'), False)
            for s in (-1, 1):
                m.strut((0.62 + s * 0.1, -0.12, 0.04), (0.62 + s * 0.08, -0.06, 0.28), 0.035, 0.012, dot('#4c3b30'))


# ------------------------------------------------------------------ hollows

def _mouth(m, at, w, h, depth, bark, tilt=0.0):
    """A hole to put an arm in: a dark oval set back in a raised lip, facing -Y."""
    M = T(*at) @ rot(90 + tilt, 'X') @ Matrix.Diagonal((w, h, 1, 1))
    m.lathe([(2.3, -0.42), (1.36, -0.07), (1.22, 0.05), (1.0, 0.04)], bark, n=11, M=M, smooth=False, hint=UP)
    m.lathe([(1.0, 0.04), (0.8, -depth), (0, -depth)], dot(DARK), n=11, M=M, smooth=False, hint=UP)


def pine_split(m, rnd, opened):
    """Of the thunder-split pine's own wood: a limb's stub split to the heart, talismans pushed into every crack."""
    bark, heart, char = dot('#4a4038'), dot('#c09a68'), dot('#2b2523')
    for s in (-1, 1):  # two halves of one limb leaning from each other, ends torn, the inside of the wood bare
        M = T(s * 0.05, 0.05, 0) @ rot(s * 8, 'Y')
        ang = [math.radians(-90 + 30 * k) for k in range(7)]
        rows = [[(s * r * math.cos(a), r * math.sin(a), z) for a in ang] for r, z in ((0.42, -0.15), (0.36, 0.5), (0.33, 1.05))]
        rows.append([(s * 0.3 * math.cos(a), 0.3 * math.sin(a), (1.3 if s < 0 else 1.5) + rnd.uniform(-0.16, 0.32)) for a in ang])
        v = [p for row in rows for p in row]
        m.add(v, [(7 * i + k, 7 * i + k + 1, 7 * i + k + 8, 7 * i + k + 7) for i in range(3) for k in range(6)], bark, smooth=False, M=M, hint=lambda c, s=s: Vector((s, 0, 0)) if abs(c.y - 0.05) < 0.1 else Vector((s * 0.3, c.y - 0.05, 0)))
        cut = [(0.0, p[1], p[2]) for row in rows for p in (row[0], row[6])]
        m.add(cut, [(0, 1, 3, 2)], char, smooth=False, M=M, hint=(-s, 0, 0))
        m.add(cut, [(2, 3, 5, 4), (4, 5, 7, 6)], heart, smooth=False, M=M, hint=(-s, 0, 0))
        top = rows[3] + [(0.0, 0.0, 1.12)]
        m.add(top, [(k, k + 1, 7) for k in range(6)] + [(6, 0, 7)], heart, smooth=False, M=M, hint=UP)
    m.box((-0.2, 0.12, -0.1), (0.2, 0.2, 0.62), char)
    for x, y, t in ((-0.5, -0.45, 40), (0.55, -0.3, -25), (0.7, 0.35, 70)):  # splinters
        m.taper((0, 0), 0, 0.5, (0.06, 0.04), (0.01, 0.01), heart, M=T(x, y, 0.03) @ rot(t) @ rot(86, 'X'))
    spots = [(-0.25, -0.31, 0.5, -8), (0.27, -0.3, 0.72, 12), (-0.3, -0.27, 0.95, 5), (0.2, -0.36, 0.34, -14), (0.35, -0.24, 1.1, 9), (-0.16, -0.37, 0.24, 20)]
    for k, (x, y, z, t) in enumerate(spots):
        burnt = k % 3 == 2
        m.box((-0.05, -0.012, -0.13), (0.05, 0.0, 0.13), dot('#6a5a44' if burnt else '#d9b84a'), M=T(x, y, z) @ rot(t, 'Y') @ rot(-8, 'X'))
        m.box((-0.012, -0.018, -0.09), (0.012, -0.01, 0.07), dot('#3a2a22' if burnt else RED), M=T(x, y, z) @ rot(t, 'Y') @ rot(-8, 'X'))
    if not opened:  # the two that still hum, and the crystal between them
        for s in (-1, 1):
            m.box((-0.055, -0.012, -0.16), (0.055, 0, 0.16), kit.painted('lanternPaperffe08a', '#ffe08a', scale=7, depth=0.05), M=T(s * 0.062, -0.24, 0.62 + 0.04 * s) @ rot(7 * s, 'Y'))
        m.lathe([(0.03, 0), (0.05, 0.1), (0, 0.22)], dot('#9cc4ee'), n=5, M=T(0, -0.3, 0.12), smooth=False)
    else:
        for x, y in ((-0.32, -0.62), (0.2, -0.7), (0.42, -0.55)):
            m.box((-0.05, -0.12, 0), (0.05, 0.12, 0.01), dot('#6a5a44'), M=T(x, y, 0.01) @ rot(x * 90))


def root_hollow(m, rnd, opened, bark='#6b5a48', moss='#5f7a42', what='roots'):
    """A great tree's root come up out of the ground, and a hollow under its knee."""
    b = dot(bark)
    m.tube([((-1.15, 0.5, -0.2), 0.26), ((-0.7, 0.3, 0.35), 0.3), ((0.0, 0.25, 0.72), 0.34), ((0.7, 0.35, 0.42), 0.28), ((1.15, 0.6, -0.15), 0.2)], b, n=8)
    m.tube([((-0.2, 0.7, 1.3), 0.12), ((-0.05, 0.45, 0.95), 0.26), ((-0.42, 0.0, 0.42), 0.2), ((-0.62, -0.42, -0.1), 0.12)], b, n=7)
    m.tube([((0.25, 0.6, 1.2), 0.1), ((0.12, 0.42, 0.9), 0.24), ((0.46, 0.02, 0.4), 0.18), ((0.64, -0.38, -0.1), 0.11)], b, n=7)
    m.lathe([(0.62, -0.1), (0.5, 0.35), (0.38, 0.75), (0, 0.95)], b, n=9, M=T(0, 0.82, 0), smooth=False)
    _mouth(m, (0, -0.02, 0.3), 0.27, 0.27, 0.3, b, -8)
    for x, y, z, w in ((-0.78, 0.33, 0.5, 0.2), (-0.36, 0.24, 0.84, 0.17), (0.1, 0.2, 1.0, 0.2), (0.66, 0.33, 0.68, 0.22), (-0.5, -0.12, 0.42, 0.12)):
        P.ball(m, (x, y, z), w, dot(moss), n=8, rings=4, squash=(1.25, 0.9, 0.42))
    if what == 'oil':  # the lamp-maker's jars, a small light in one
        for x, h in ((-0.14, 0.13), (0.1, 0.16), (-0.5, 0.2), (0.52, 0.18)):
            y = -0.1 if abs(x) < 0.3 else -0.5
            z = 0.12 if abs(x) < 0.3 else 0.0
            if opened and abs(x) < 0.3:
                continue
            m.lathe([(0, 0), (0.05, 0), (0.08, h * 0.5), (0.04, h * 0.85), (0.05, h), (0, h)], dot('#d9cfae'), n=8, M=T(x, y, z), smooth=False)
        if not opened:
            P.ball(m, (0.1, -0.1, 0.32), 0.035, kit.painted('lanternPaperffe9b0', '#ffe9b0', scale=7, depth=0.05), n=6, rings=4)
    elif what == 'hoard':  # horn, and the hunters' knots
        for k, z in enumerate((0.62, 0.7)):
            m.lathe([(0.21, z - 0.03), (0.225, z), (0.21, z + 0.03)], dot('#c0392b'), n=8, M=T(-0.24, 0.2, 0) @ rot(20, 'Y'), smooth=False)
        if not opened:
            m.tube([((-0.1, 0.0, 0.18), 0.05), ((0.0, -0.12, 0.26), 0.04), ((0.12, -0.2, 0.42), 0.012)], dot(BONE), n=6)
            P.ball(m, (0.12, 0.0, 0.18), 0.06, dot('#c86a3a'), n=7, rings=5)
        else:
            P.pole(m, (-0.35, -0.6, 0.02), (-0.2, -0.75, 0.02), 0.012, dot('#c0392b'), n=4)
    elif not opened:  # ginseng older than the sect
        for s in (-1, 1):
            m.tube([((0.02 * s, 0.0, 0.32), 0.05), ((0.05 * s, -0.08, 0.22), 0.035), ((0.12 * s, -0.12, 0.1), 0.01)], dot('#d9b98a'), n=5)
        for k in range(4):
            leaf(m, (0, -0.02, 0.34), turn(-1.6 + (k - 1.5) * 0.6), 0.22, 0.08, dot('#7f9f4a'), droop=0.4, rise=0.7, parts=2)
    if opened:
        stones(m, rnd, [(-0.3, -0.62, 0.07), (0.28, -0.66, 0.06)], b)
        cloth(m, (0.02, -0.7, 0.01), 0.3, 0.2, dot('#8a7a5a'), 12)


def sword_grave(m, rnd, opened):
    """Five swords in the ground, rusted to the hilt but one."""
    mound(m, 1.05, 0.14, dot('#5a3f36'), n=12)

    def sword(at, lean, turned, blade, grip, guard, wrap):
        M = T(*at) @ rot(turned) @ rot(lean, 'X')
        m.taper((0, 0), -0.1, 0.72, (0.05, 0.014), (0.062, 0.018), blade, M=M)
        m.box((-0.11, -0.028, 0.72), (0.11, 0.028, 0.76), guard, M=M)
        m.lathe([(0.02, 0.76), (0.024, 0.96), (0.036, 0.98), (0.03, 1.03), (0, 1.04)], grip, n=6, M=M, smooth=False)
        if wrap:
            m.lathe([(0.045, 0.79), (0.05, 0.86), (0.045, 0.93)], wrap, n=7, M=M, smooth=False)
        return M
    rust, old = dot('#8a4a2c'), dot('#4a362c')
    for at, lean, turned in (((-0.72, 0.2, 0), 14, 30), ((-0.36, 0.56, 0), -11, -20), ((0.42, 0.6, 0), 9, 60), ((0.78, 0.16, 0), 17, -45)):
        sword(at, lean, turned, rust, old, rust, None)
    M = sword((0, -0.12, 0.08), 3, 4, dot('#c9d2d6'), dot('#2f3a5a'), dot(GOLD), None if opened else dot(PAPER))
    if opened:  # the cord undone, the grip bare
        m.tube([(tuple(M @ Vector((0.04, 0, 0.78))), 0.008), (tuple(M @ Vector((0.14, -0.05, 0.5))), 0.008), (tuple(M @ Vector((0.1, -0.1, 0.2))), 0.008)], dot(RED), n=3)
    else:
        for z in (0.81, 0.86, 0.91):
            m.lathe([(0.049, z - 0.008), (0.054, z), (0.049, z + 0.008)], dot(RED), n=7, M=M, smooth=False)


def loose_stone(m, rnd, opened):
    """A length of the fallen gate's own wall, and in it one stone that does not sit like the rest."""
    mats = [dot('#b5aea0'), dot('#a39d90'), dot('#c4bdae')]
    k = 0
    for row in range(5):
        z0, z1, half = 0.3 * row - 0.1, 0.3 * row + 0.185, 1.0 - 0.02 * row
        cuts = [-half, -0.42, 0.3, half] if row % 2 else [-half, -0.72, -0.2, 0.26, half]
        for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
            k += 1
            if row == 3 and i == 1:
                hole = (a, b, z0, z1)
                continue
            if row == 4 and i == 3:
                continue  # fallen
            j = rnd.uniform(-0.015, 0.015)
            m.box((a + 0.01, -0.2 + j, z0 + 0.008), (b - 0.01, 0.34 + j, z1 + 0.008), mats[k % 3])
    a, b, z0, z1 = hole
    m.box((a, 0.1, z0), (b, 0.3, z1), dot(DARK))
    m.box((a, -0.16, z0), (b, 0.1, z0 + 0.012), dot('#4a453d'))
    if opened:
        m.box((a + 0.03, -0.14, 0), (b - 0.03, 0.14, 0.27), mats[0], M=T(-0.42, -0.62, 0) @ rot(24))
        cloth(m, ((a + b) / 2, -0.06, z0 + 0.012), 0.34, 0.16, dot('#5a6f8f'), 6, 0.03)
    else:
        m.box((a + 0.035, -0.27, z0 + 0.02), (b - 0.035, 0.08, z1 - 0.012), mats[0], M=T(0, 0, 0.0))
    stones(m, rnd, [(0.8, -0.42, 0.18), (0.62, -0.6, 0.11), (-0.9, -0.38, 0.13)], mats[1])


def thirteenth(m, rnd, opened):
    """The Inward Circle's hollow stone (gathering.py); searched, the masters' box stands open on the hollow's floor."""
    keep = m.box
    if opened:
        m.box = lambda *a, **k: None  # its box, not this one
    try:
        hollow_stone(m, rnd)
    finally:
        m.box = keep
    if opened:
        box(m, T(0, -0.06, 0.72), 0.4, 0.3, 0.2, dot('#6b4a3c'), None, True, lid=0.05, back=96)


# ------------------------------------------------------------------ which secret is which

C_ROCK, LOW = [((-0.4, -0.4, 0), (0.4, 0.4, 0.8))], [((-0.45, -0.28, 0), (0.45, 0.28, 0.4))]
JAR = [((-0.3, -0.3, 0), (0.3, 0.3, 0.7))]
ROCKS = {'azure': ('#8b8780', '#77736c'), 'marsh': ('#6f7066', '#5c5e54'), 'ember': ('#4c474a', '#6a6264'), 'frost': ('#8f979d', '#7a8288'), 'soul': ('#6b6478', '#585266'), 'willow': ('#a39a86', '#7f8a88', '#b5a488')}
FINDS = {
    'azureCairn': (cairn, {'rocks': ROCKS['azure'], 'more': _note}, C_ROCK), 'marshCairn': (cairn, {'rocks': ROCKS['marsh'], 'sizes': (0.5, 0.4, 0.3, 0.2, 0.14), 'wrap': '#5a5638', 'more': _scout}, C_ROCK),
    'emberCairn': (cairn, {'rocks': ROCKS['ember'], 'wrap': RED, 'more': _survey}, C_ROCK), 'frostCairn': (cairn, {'rocks': ROCKS['frost'], 'sizes': (0.5, 0.42, 0.36, 0.3, 0.24, 0.17, 0.12), 'wrap': '#7a8a9a', 'more': _snowy}, C_ROCK),
    'soulCairn': (cairn, {'rocks': ROCKS['soul'], 'more': _quiet}, C_ROCK), 'willowCairn': (cairn, {'rocks': ROCKS['willow'], 'flat': 0.5, 'sizes': (0.36, 0.3, 0.26, 0.2, 0.15, 0.1), 'more': _whistle}, C_ROCK),
    'fieldCairn': (standard, {}, [((-1.05, -0.45, 0), (1.05, 0.45, 0.6))]), 'kunlunCairn': (tall, {}, [((-0.5, -0.5, 0), (0.5, 0.5, 2.0))]), 'peakCairn': (thousand, {}, [((-0.75, -0.75, 0), (0.75, 0.75, 0.6))]),
    'azureUrn': (urn_roots, {}, JAR), 'marshUrn': (urn_step, {}, [((-1.0, -0.3, 0), (1.0, 0.55, 1.04))]), 'frostUrn': (urn_snow, {}, JAR), 'coastUrn': (urn_jaw, {}, [((-0.35, -0.4, 0), (0.8, 0.6, 1.0))]),
    'soulUrn': (urn_array, {}, JAR), 'jungleUrn': (urn_venom, {}, [((-0.9, 0.25, 0), (0.9, 0.75, 1.4)), ((-0.3, -0.25, 0), (0.3, 0.3, 0.65))]), 'willowUrn': (urn_bowls, {}, [((-0.8, -0.3, 0), (0.85, 0.5, 0.6))]),
    'redDustUrn': (urn_salt, {}, [((-0.55, -0.42, 0), (0.55, 0.42, 0.6))]), 'sandUrn': (urn_tomb, {}, JAR), 'isleUrn': (urn_founders, {}, [((-0.8, -0.5, 0), (0.8, 0.45, 0.12)), ((-0.3, -0.2, 0), (0.3, 0.4, 0.8))]),
    'fenUrn': (reliquary, {}, [((-0.4, -0.3, 0), (0.4, 0.3, 1.0))]), 'peakUrn': (urn_tea, {}, [((-0.62, -0.32, 0), (0.62, 0.34, 0.8))]),
    'azureChest': (chest_fisher, {}, LOW), 'emberChest': (chest_furnace, {}, [((-0.8, -0.36, 0), (0.8, 0.44, 0.68))]), 'coastChest': (sea_chest, {}, LOW), 'fieldChest': (chest_pay, {}, [((-0.6, -0.35, 0), (0.45, 0.25, 0.55))]),
    'willowChest': (chest_miller, {}, LOW), 'customsChest': (chest_customs, {}, []), 'sandChest': (bundle, {}, []), 'isleChest': (sea_chest, {'wood': '#6b3a2a', 'band': '#a8843c', 'ground': '#d8c79a', 'kelp': False, 'coins': True}, LOW),
    'wildsChest': (egg_box, {}, [((-0.5, -0.34, 0), (0.5, 0.34, 0.45))]),
    'marshBones': (bones, {'what': 'marsh'}, []), 'emberBones': (bones, {'what': 'ember'}, []), 'coastBones': (bones, {'what': 'coast'}, []), 'jungleBones': (bones, {'what': 'jungle'}, [((-0.6, 0.5, 0), (0.7, 1.1, 0.8))]), 'redDustBones': (bones, {'what': 'redDust'}, [((-0.6, 0.5, 0), (0.7, 1.1, 0.8))]),
    'kunlunBones': (bones, {'what': 'kunlun'}, []), 'sandBones': (bones, {'what': 'sand'}, []), 'isleBones': (bones, {'what': 'isle'}, []), 'fenBones': (bones, {'what': 'fen'}, []),
    'peakBones': (bones, {'what': 'peak'}, [((-0.6, 0.6, 0), (1.0, 1.15, 0.9))]), 'wildsBones': (bones, {'what': 'wilds'}, [((-0.2, 0.55, 0), (0.24, 0.95, 1.8))]),
    'frostHollow': (pine_split, {}, [((-0.6, -0.2, 0), (0.6, 0.4, 1.6))]), 'soulStones': (thirteenth, {}, [((-0.95, -0.6, -0.3), (0.95, 0.75, 4.3))]), 'jungleHollow': (root_hollow, {'bark': '#5d5145', 'moss': '#4f7038'}, [((-0.8, 0.0, 0), (0.8, 0.8, 0.9))]),
    'fieldSword': (sword_grave, {}, [((-0.1, -0.2, 0), (0.1, 0.0, 1.0))]), 'kunlunHollow': (loose_stone, {}, [((-1.0, -0.2, 0), (1.0, 0.34, 1.4))]), 'fenHollow': (root_hollow, {'bark': '#6f6a5a', 'moss': '#6f8f6a', 'what': 'oil'}, [((-0.8, 0.0, 0), (0.8, 0.8, 0.9))]),
    'wildsHollow': (root_hollow, {'bark': '#5f4c3a', 'moss': '#6b7a3a', 'what': 'hoard'}, [((-0.8, 0.0, 0), (0.8, 0.8, 0.9))]),
}


def _make(m, spec):
    make, look = FINDS[spec['find']]
    make(m, random.Random(spec['find']), spec['opened'], **look)


kits.PROPS['find'] = _make
FINDS, BOXES = {k: v[:2] for k, v in FINDS.items()}, {k: v[2] for k, v in FINDS.items()}
PROPS = [('find_' + k + ('Open' if o else ''), 2.2, 2.2, {'prop': 'find', 'find': k, 'opened': o}, BOXES[k]) for k in FINDS for o in (False, True)]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
