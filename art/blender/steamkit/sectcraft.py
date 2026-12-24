"""Furniture the later rooms of the sects share (lamprooms2.py, starrooms.py, bloodrooms.py, azurerooms.py): a furnace built up to
the ceiling, benches with a craft's work on them, tubs, mirrors, pallets, jointed bodies, chairs round a great table. As in
furniture.py: each stands with its back to +y and faces -y, its foot at the origin of `M`, in materials the shared sheet has."""
import math

from mathutils import Matrix, Vector

import parts as P
import sectframe as F
from furniture import desk, mat, shift, stool, table
from sectpieces import chair, cushion

BRICK, STONE, SOOT, FIRE, GLOW = 'stone8a6a58_0.5_0.2_0', 'flat75807f', 'flat3d3a36', 'lanternPaperffa040', 'lanternPaperffcf7a'
TAU = math.tau


def _woods(name):
    return {a: mat(f'timber{name}{a}') for a in 'XYZ'}


def furnace(r, M, top, w=1.9, d=1.3, body=1.25, fire=FIRE):
    """A hearth of brick under a hood that goes up into the stack. `top`: the ceiling over its foot."""
    b = mat(BRICK)
    r.m.box((-w / 2, -d / 2, 0), (w / 2, d / 2, body), b, M=M, skip=('bottom',))
    r.m.box((-w / 2 - 0.06, -d / 2 - 0.06, body), (w / 2 + 0.06, d / 2, body + 0.1), mat(STONE), M=M)
    r.m.box((-0.34, -d / 2 - 0.02, 0.3), (0.34, -d / 2 + 0.03, 0.86), mat('slitDark'), M=M)
    r.m.box((-0.27, -d / 2 - 0.035, 0.32), (0.27, -d / 2, 0.56), mat(fire), M=M, skip=('bottom',))
    r.m.box((-0.46, -d / 2 - 0.07, 0.86), (0.46, -d / 2 + 0.02, 0.98), mat(STONE), M=M)
    for s in (-1, 1):
        r.m.box((s * (w / 2 - 0.12) - 0.09, -d / 2 + 0.05, body + 0.1), (s * (w / 2 - 0.12) + 0.09, -d / 2 + 0.23, body + 0.78), b, M=M, skip=('bottom', 'top'))
    r.m.taper((0, 0.05), body + 0.78, top - 0.02, (w + 0.08, d + 0.02), (w * 0.52, d * 0.6), b, M=M)
    r.solid(M, (-w / 2 - 0.05, -d / 2 - 0.06, 0), (w / 2 + 0.05, d / 2, 2.4))
    p = M @ Vector((0, -d / 2 - 0.5, 0.8))
    r.light(p.x, p.y, p.z, 4.5)


def crucible(r, M, s=1.0):
    r.m.lathe([(0, 0), (0.12 * s, 0), (0.19 * s, 0.22 * s), (0.17 * s, 0.32 * s), (0.14 * s, 0.32 * s), (0.13 * s, 0.24 * s), (0, 0.22 * s)], mat(SOOT), n=10, M=M)
    r.m.lathe([(0, 0.25 * s), (0.135 * s, 0.25 * s)], mat(FIRE), n=10, M=M, hint=(0, 0, 1))


def bench(r, M, w=2.0, d=0.75, h=0.84):
    """A craftsman's bench: a thick top on squared legs, a shelf under it."""
    t = r.brown
    r.m.box((-w / 2, -d / 2, h - 0.1), (w / 2, d / 2, h), t['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.1), sy * (d / 2 - 0.09)
            r.m.box((x - 0.06, y - 0.06, 0), (x + 0.06, y + 0.06, h - 0.1), t['Z'], M=M, skip=('bottom', 'top'))
    r.m.box((-w / 2 + 0.1, -d / 2 + 0.1, 0.2), (w / 2 - 0.1, d / 2 - 0.1, 0.25), t['X'], M=M)
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))
    return h


def worker(r, M, look='', side=-1, x=0.0, d=0.75):
    """Somebody stands at a bench and works, on its front (side -1) or its back."""
    r.spot('stand', M, x, side * (d / 2 + 0.36), 180 if side < 0 else 0, look=look)


def tools(r, M, h, xs):
    """Small tools laid on a bench: a mallet, chisels, a cup of awls."""
    iron, wood = mat(SOOT), mat('flat9a7a52')
    for k, x in enumerate(xs):
        N = shift(M, x, -0.05 + 0.07 * (k % 2), h) @ Matrix.Rotation(0.35 * (k % 3 - 1), 4, 'Z')
        if k % 3 == 0:
            r.m.box((-0.015, -0.16, 0), (0.015, 0.1, 0.03), wood, M=N)
            r.m.box((-0.06, 0.08, 0), (0.06, 0.15, 0.06), wood, M=N)
        elif k % 3 == 1:
            for j in range(3):
                r.m.box((-0.07 + 0.06 * j, -0.12, 0), (-0.05 + 0.06 * j, 0.02, 0.02), wood, M=N)
                r.m.box((-0.066 + 0.06 * j, 0.02, 0.004), (-0.054 + 0.06 * j, 0.14, 0.014), iron, M=N)
        else:
            r.m.lathe([(0, 0), (0.045, 0), (0.05, 0.1), (0.04, 0.1), (0, 0.03)], mat('kitBronze'), n=8, M=N)
            for j in range(3):
                P.pole(r.m, N @ Vector((0.015 * (j - 1), 0, 0.03)), N @ Vector((0.05 * (j - 1), 0.02, 0.22)), 0.007, wood, n=4)


def mould(r, M, s=1.0):
    """Two halves of a clay mould, strapped."""
    r.m.lathe([(0, 0), (0.2 * s, 0), (0.23 * s, 0.2 * s), (0.17 * s, 0.42 * s), (0.08 * s, 0.48 * s), (0, 0.48 * s)], mat('flat7a5a3a'), n=10, M=M)
    r.m.lathe([(0.225 * s, 0.16 * s), (0.245 * s, 0.16 * s), (0.245 * s, 0.2 * s), (0.22 * s, 0.2 * s)], mat(SOOT), n=10, M=M, loop=True)


def body(r, M, s=1.0, arms=((-0.15, 0.2), (0.15, 0.2)), legs=(0.04, -0.04), n=7):
    """A jointed wooden body in pale wood and dark joints (sectframe.figure)."""
    F.figure(r.m, M, {a: mat('flat9a7a52') for a in 'XYZ'}, r.dark, s=s, arms=arms, legs=legs, n=n)


def limbs(r, M, h):
    """Arms and legs laid out on a bench, one after another, and two heads."""
    pale, dark = mat('flat9a7a52'), r.dark
    for k in range(4):
        x = -0.75 + 0.3 * k
        a, b, c = (Vector((x, -0.24, h + 0.05)), Vector((x + 0.04, 0.02, h + 0.06)), Vector((x + 0.02, 0.27, h + 0.05)))
        P.pole(r.m, M @ a, M @ b, 0.045, pale, n=6)
        P.pole(r.m, M @ b, M @ c, 0.036, pale, n=6)
        for p in (a, b, c):
            P.ball(r.m, M @ p, 0.05, dark['Z'], n=6, rings=4)
    for k in range(2):
        P.ball(r.m, M @ Vector((0.55 + 0.27 * k, 0.06 - 0.12 * k, h + 0.11)), 0.11, pale, n=9, rings=6)


def tub(r, M, s=1.0, water='springWater'):
    """A round bath of staves, two hoops, a step to climb in by."""
    a = 0.78 * s
    r.m.lathe([(0, 0.05), (a * 0.94, 0.05), (a, 0.72), (a - 0.07, 0.72), (a - 0.1, 0.56)], mat('planked7d6145_0.34'), n=18, M=M, smooth=False)
    r.m.lathe([(a - 0.09, 0.6), (0, 0.6)], mat(water), n=18, M=M, hint=(0, 0, 1))
    for z in (0.16, 0.52):
        q = a * (0.94 + 0.06 * (z - 0.05) / 0.67)
        r.m.lathe([(q, z), (q + 0.02, z), (q + 0.02, z + 0.05), (q, z + 0.05)], mat('hoopIron'), n=18, M=M, loop=True)
    r.m.box((-0.3, -a - 0.36, 0), (0.3, -a - 0.04, 0.3), r.brown['X'], M=M, skip=('bottom',))
    r.solid(M, (-a, -a, 0), (a, a, 0.72))
    r.solid(M, (-0.3, -a - 0.36, 0), (0.3, -a, 0.34))


def pool(r, M, w, d, water, h=0.5, rim=0.32, curb='stonea6a196_1.2_0.45_0'):
    """A sunk-looking basin in a stone kerb, its water a hand below the rim."""
    c = mat(curb) if isinstance(curb, str) else curb
    for lo, hi in (((-w / 2, -d / 2, 0), (w / 2, -d / 2 + rim, h)), ((-w / 2, d / 2 - rim, 0), (w / 2, d / 2, h)), ((-w / 2, -d / 2 + rim, 0), (-w / 2 + rim, d / 2 - rim, h)), ((w / 2 - rim, -d / 2 + rim, 0), (w / 2, d / 2 - rim, h))):
        r.m.box(lo, hi, c, M=M, skip=('bottom',))
    r.m.box((-w / 2 + rim, -d / 2 + rim, 0), (w / 2 - rim, d / 2 - rim, h - 0.12), mat(water), M=M, skip=('bottom', 'left', 'right', 'front', 'back'))
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, h))


def pallet(r, M, cloth='kitCloth4f6470', somebody=True):
    """A thin mattress on the floor, its head to +y, a folded quilt."""
    r.m.box((-0.5, -1.0, 0), (0.5, 1.0, 0.05), mat('reedMat'), M=M, skip=('bottom',))
    r.m.box((-0.42, -0.92, 0.05), (0.42, 0.92, 0.15), mat('kitClothd8cdb2'), M=M, skip=('bottom',))
    r.m.box((-0.45, -0.94, 0.15), (0.45, 0.25, 0.2), mat(cloth), M=M, skip=('bottom',))
    r.m.box((-0.24, 0.56, 0.15), (0.24, 0.86, 0.24), mat('kitClothc2b28a'), M=M, skip=('bottom',))
    r.solid(M, (-0.5, -1.0, 0), (0.5, 1.0, 0.3))
    if somebody:
        r.spot('sleep', M, 0, 0.75, 0, z=0.17)


def mirror(r, M, s=1.0):
    """A round mirror of polished steel, as tall as whoever looks into it, in a dark frame."""
    a, z = 0.72 * s, 1.12 * s + 0.1
    for sx in (-1, 1):
        r.m.box((sx * (a + 0.12) - 0.05, -0.05, 0), (sx * (a + 0.12) + 0.05, 0.05, z + 0.45), r.dark['Z'], M=M, skip=('bottom',))
        r.m.box((sx * (a + 0.12) - 0.06, -0.3, 0), (sx * (a + 0.12) + 0.06, 0.3, 0.1), r.dark['Y'], M=M, skip=('bottom',))
    r.m.box((-a - 0.12, -0.03, 0.16), (a + 0.12, 0.03, 0.24), r.dark['X'], M=M)
    N = shift(M, 0, 0, z) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    r.m.lathe([(a, -0.05), (a + 0.09, -0.04), (a + 0.09, 0.05), (a - 0.02, 0.06)], mat('kitBronze'), n=22, M=N, loop=True, smooth=False)
    r.m.lathe([(a, 0.035), (0, 0.05)], mat('kitSteel'), n=22, M=N)
    r.m.lathe([(a, -0.03), (0, -0.04)], mat(SOOT), n=22, M=N)
    r.solid(M, (-a - 0.18, -0.3, 0), (a + 0.18, 0.3, z + 0.5))


def council_table(r, M, w, d, elders=6, look='elder', chairs=3):
    """A great table with high chairs down both sides and one at its head (+y); every other chair is somebody's."""
    r.m.box((-w / 2, -d / 2, 0.68), (w / 2, d / 2, 0.78), r.dark['Y' if d > w else 'X'], M=M)
    r.m.box((-w / 2 + 0.12, -d / 2 + 0.12, 0.58), (w / 2 - 0.12, d / 2 - 0.12, 0.68), r.red['Y' if d > w else 'X'], M=M, skip=('top',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * (w / 2 - 0.2) - 0.09, sy * (d / 2 - 0.2) - 0.09, 0), (sx * (w / 2 - 0.2) + 0.09, sy * (d / 2 - 0.2) + 0.09, 0.58), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-w / 2, -d / 2, 0), (w / 2, d / 2, 0.78))
    n = 0
    for k in range(chairs):
        y = -d / 2 + d * (k + 0.5) / chairs
        for s in (-1, 1):
            chair(r, shift(M, s * (w / 2 + 0.42), y) @ Matrix.Rotation(math.radians(90 if s < 0 else -90), 4, 'Z'), look if (n % 2 == 0 and n // 2 < elders) else None)
            n += 1


def ring_seats(r, M, radius, n, cloth, looks, a0=200, a1=340):
    """Cushions in an arc, all looking at its middle."""
    for k in range(n):
        a = math.radians(a0 + (a1 - a0) * k / max(1, n - 1))
        x, y = radius * math.cos(a), radius * math.sin(a)
        N = shift(M, x, y) @ Matrix.Rotation(math.atan2(y, x) - math.pi / 2, 4, 'Z')
        cushion(r, N, cloth, looks[k % len(looks)])


def scratches(r, M, w, h, n=60):
    """Strokes scored on a wall in bundles of five: somebody has counted days."""
    c = mat('flatc4b899')
    per = max(1, int(w / 0.42))
    for k in range(n // 5):
        x, z = -w / 2 + 0.42 * (k % per) + 0.08, h - 0.3 * (k // per)
        for j in range(4):
            r.m.box((x + 0.06 * j, -0.008, z), (x + 0.06 * j + 0.012, 0, z + 0.17 + 0.02 * ((j * 3 + k) % 3)), c, M=M)
        r.m.add([(x - 0.03, -0.009, z + 0.03), (x - 0.03, -0.009, z + 0.05), (x + 0.24, -0.009, z + 0.17), (x + 0.24, -0.009, z + 0.15)], [(0, 1, 2, 3)], c, smooth=False, M=M, hint=tuple((M.to_3x3() @ Vector((0, -1, 0)))))


def hatch_ladder(r, M, top, w=0.5):
    """A ladder up to a closed hatch in the ceiling."""
    P.ladder(r.m, M @ Vector((0, -0.55, 0)), M @ Vector((0, 0.0, top - 0.1)), w, r.brown, rungs=max(5, round(top / 0.33)), rail=0.05)
    r.m.box((-0.5, -0.45, top - 0.06), (0.5, 0.55, top - 0.01), r.dark['Y'], M=M, skip=('top',))
    r.solid(M, (-w / 2 - 0.05, -0.62, 0), (w / 2 + 0.05, 0.1, 2.0))
