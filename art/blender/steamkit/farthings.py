"""What the Soul Valley, the Leviathan Coast and the Southern Wilds still missed of their second layer (docs/world-plan/improve/record). A set of
its own (`--set farthings`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
BRASS = lambda: flat('lockBrass', BRONZE)


@piece('stakesTable', 1.0, 0.7)
def _(p):  # a small table with three stakes, a ball of string, and an empty snail's shell for a paperweight
    p.w((-0.48, -0.3, 0.6), (0.48, 0.3, 0.64), MID)
    p.legs(-0.44, 0.44, -0.26, 0.26, 0, 0.6, 0.03, OLD)
    for k in range(3):
        y = -0.17 + 0.1 * k
        p.m.tube([((-0.36, y, 0.662), 0.021), ((0.02, y + 0.015, 0.662), 0.021), ((0.12, y + 0.02, 0.662), 0.003)], wood(PALE)['X'], n=7, cap_start=True)
    p.ball((0.27, 0.13, 0.7), 0.062, flat('ropeNew', '#d8c088'), n=9)
    for a in (20, 80, 140):
        p.m.lathe([(0.06, -0.006), (0.0665, 0), (0.06, 0.006)], dot(ROPE), n=12, M=Matrix.Translation((0.27, 0.13, 0.7)) @ T(0, 0, 0, a) @ tilt(70))
    p.rope([(0.22, 0.1, 0.65), (0.1, 0.08, 0.645), (0.05, 0.17, 0.645), (-0.12, 0.2, 0.645)], 0.005, flat('ropeNew', '#d8c088'), n=4)
    shell = [(0.3 + 0.03 * (1 - t) * math.cos(9 * t), -0.13 - 0.012 * t, 0.672 + 0.03 * (1 - t) * math.sin(9 * t)) for t in [i / 14 for i in range(15)]]
    p.m.tube([(q, 0.017 * (1 - 0.7 * i / 14)) for i, q in enumerate(shell)], flat('snail', '#a5814f'), n=6, cap_start=True, cap_end=True)
    p.stop((-0.48, -0.3, 0), (0.48, 0.3, 0.66))
    p.at('hand', (0, -0.1, 0.68), (0, -0.85, 0))


@piece('tinLidSeat', 0.8, 0.7)
def _(p):  # a round tin lid nailed to two boards on blocks, a flat cushion on it
    for y in (-0.15, 0.15):
        p.w((-0.38, y - 0.1, 0.28), (0.38, y + 0.1, 0.32), OLD)
    for x in (-0.28, 0.28):
        p.w((x - 0.07, -0.24, 0), (x + 0.07, 0.24, 0.28), DARK)
    p.m.lathe([(0.3, 0.32), (0.31, 0.325), (0.305, 0.36), (0.28, 0.355), (0.0, 0.35)], flat('tinGrey', '#9aa3a6'), n=20, sharp_rings=(2, 3))
    for k in range(6):
        a = 2 * math.pi * k / 6
        p.ball((0.265 * math.cos(a), 0.265 * math.sin(a), 0.357), 0.011, dot(IRON), n=5, rings=3)
    p.ball((0, 0, 0.385), 0.22, cloth('#6b4f7a'), n=12, squash=(1, 1, 0.22), rings=6)
    p.stop((-0.38, -0.26, 0), (0.38, 0.26, 0.38))
    p.at('sit', (0, 0, 0.42), (0, -0.6, 0), 0)


@piece('walkerLegs', 1.4, 0.8)
def _(p):  # a pair of jointed wooden legs, as far as the hip, laid over a trestle to be worked on
    for x in (-0.5, 0.5):
        for s in (-1, 1):
            p.m.strut((x, s * 0.34, 0), (x, s * 0.05, 0.74), 0.05, 0.05, wood(OLD)['Z'])
        p.w((x - 0.05, -0.12, 0.5), (x + 0.05, 0.12, 0.55), OLD)
    p.w((-0.68, -0.07, 0.72), (0.68, 0.07, 0.8), DARK)
    lac, joint = wood('#8f6d4c'), BRASS()
    p.m.lathe([(0, -0.17), (0.11, -0.15), (0.13, 0), (0.11, 0.15), (0, 0.17)], lac['X'], n=12, M=Matrix.Translation((0, 0.0, 0.92)) @ tilt(90, 'Y'))
    for s in (-1, 1):
        x = s * 0.11
        hip, knee, foot = Vector((x, -0.08, 0.92)), Vector((x + s * 0.03, -0.42, 0.78)), Vector((x + s * 0.03, -0.46, 0.34))
        p.ball(tuple(hip), 0.066, joint, n=9)
        p.m.tube([(tuple(hip), 0.07), (tuple(hip.lerp(knee, 0.4)), 0.076), (tuple(hip.lerp(knee, 0.9)), 0.05)], lac['Y'], n=9, cap_end=True)
        p.ball(tuple(knee), 0.054, joint, n=9)
        p.m.tube([(tuple(knee.lerp(foot, 0.08)), 0.046), (tuple(knee.lerp(foot, 0.35)), 0.056), (tuple(foot), 0.032)], lac['Z'], n=9)
        p.ball(tuple(foot), 0.036, joint, n=7)
        p.m.taper((foot.x, foot.y - 0.055), foot.z - 0.08, foot.z - 0.015, (0.045, 0.12), (0.03, 0.06), lac['Y'])
    p.stop((-0.68, -0.36, 0), (0.68, 0.36, 0.8)), p.stop((-0.22, -0.55, 0.25), (0.22, 0.12, 1.05))
    p.at('hand', (0, -0.42, 0.8), (0, -1.05, 0))


@piece('plumJarRow', 2.4, 0.5)
def _(p):  # a shelf of eleven sealed jars and a gap where the twelfth stood, its ring in the dust
    for x in (-1.16, 1.16):
        p.w((x - 0.035, -0.2, 0), (x + 0.035, 0.22, 1.35), DARK)
    for z in (0.3, 0.88):
        p.w((-1.14, -0.21, z - 0.04), (1.14, 0.2, z), OLD)
    p.w((-1.14, 0.2, 0.1), (1.14, 0.23, 1.33), MID)
    for r, z in enumerate((0.3, 0.88)):
        for k in range(6):
            x = -0.94 + 0.376 * k
            if r and k == 3:
                p.m.lathe([(0.1, 0.0), (0.075, 0.0)], flat('dustGrey', '#a59c8c'), n=14, M=T(x, -0.02, z + 0.002), hint=(0, 0, 1))
                continue
            c = ('#6b4a3a', '#7d5a46', '#5b4038')[(k + r) % 3]
            p.turn((x, -0.02, z), [(0, 0), (0.09, 0), (0.135, 0.12), (0.13, 0.22), (0.08, 0.3), (0.07, 0.33), (0, 0.33)], flat('jar' + c.lstrip('#'), c), n=12)
            p.turn((x, -0.02, z + 0.31), [(0.085, -0.02), (0.09, 0.03), (0.06, 0.06), (0, 0.065)], cloth(('#8f3a30', '#d8cdb2')[k % 2]), n=10)
            p.m.lathe([(0.084, -0.008), (0.092, 0), (0.084, 0.008)], dot(ROPE), n=10, M=T(x, -0.02, z + 0.3))
    p.stop((-1.2, -0.21, 0), (1.2, 0.23, 1.35))
    p.at('hand', (0.188, -0.05, 0.95), (0.18, -0.9, 0))


@piece('longVat', 4.6, 1.8)
def _(p):  # a paper vat as long as a boat, which it once was: the hull chocked up and full of pulp, a screen across it with grips for four
    a, b = 2.2, 0.62
    xs = [-a + 2 * a * i / 8 for i in range(9)]
    wide = lambda x: b * (1 - 0.75 * abs(x / a) ** 3)
    rise = lambda x: 0.8 + 0.2 * abs(x / a) ** 2.5
    v, k = [], 5
    for x in xs:
        w, z = wide(x), rise(x)
        v += [(x, -w, z), (x * 0.96, -w * 0.72, 0.38), (x * 0.92, 0, 0.26 + 0.25 * abs(x / a) ** 3), (x * 0.96, w * 0.72, 0.38), (x, w, z)]
    p.sheet(v, wood('#7a6048')['X'], [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(8) for j in range(4)] + [(0, 1, 2, 3, 4), (40, 41, 42, 43, 44)])
    for s in (0, 4):
        for i in range(8):
            p.m.strut(v[i * k + s], v[(i + 1) * k + s], 0.07, 0.06, wood(DARK)['X'])
    for q in (0, 40):
        p.m.strut(v[q], v[q + 4], 0.09, 0.08, wood(DARK)['Y'])
    p.m.add([(x * 0.985, s * wide(x) * 0.86, 0.74) for s, row in ((-1, xs), (1, list(reversed(xs)))) for x in row], [tuple(range(18))], flat('pulpPale', '#cfd0c0'), smooth=False, hint=(0, 0, 1))
    for x in (-1.3, 1.3):
        p.w((x - 0.12, -0.6, 0), (x + 0.12, 0.6, 0.18), OLD)
        for s in (-1, 1):
            p.m.taper((x, s * 0.47), 0.18, 0.52, (0.1, 0.12), (0.07, 0.035), wood(OLD)['Z'])
    for y in (-0.74, 0.74):
        p.w((-0.85, y - 0.03, 0.88), (0.85, y + 0.03, 0.94), PALE)
    for x in (-0.6, 0.6):
        p.w((x - 0.03, -0.74, 0.89), (x + 0.03, 0.74, 0.93), PALE)
    p.b((-0.57, -0.71, 0.9), (0.57, 0.71, 0.915), flat('screenReed', '#d8c890'))
    p.stop((-2.2, -0.62, 0), (2.2, 0.62, 0.95)), p.stop((-0.85, -0.78, 0.85), (0.85, 0.78, 0.95))
    for n, (x, s) in enumerate(((-0.7, -1), (0.7, -1), (0.7, 1), (-0.7, 1))):
        p.at('hand' + 'ABCD'[n], (x, s * 0.74, 0.92), (x, s * 1.3, 0), 0 if s < 0 else 180)


def _slats(p, shut):
    """A gap in a stone wall hung with eleven black wooden slats on pins; each has a cord and a weight."""
    st = P.stone(0.5, 0.26, hexcol='#7d8486')
    for s in (-1, 1):
        a, b = sorted((s * 1.0, s * 1.9))
        p.b((a, -0.28, 0), (b, 0.28, 2.0), st, stop=True)
        p.b((a - 0.03, -0.31, 2.0), (b + 0.03, 0.31, 2.1), flat('kerbGrey', '#8f9698'))
        p.w((s * 0.96 - 0.05, -0.12, 0), (s * 0.96 + 0.05, 0.12, 2.0), '#2e2b2a')
    p.w((-1.0, -0.1, 1.95), (1.0, 0.1, 2.1), '#2e2b2a', stop=True)
    for k in range(11):
        z = 0.12 + 0.165 * k
        loose = not shut and k not in (0, 1, 4, 9)
        a = (0 if not loose else (58, 74, 40, 66, 81, 50, 70)[k % 7])
        M = Matrix.Translation((0, 0, z)) @ tilt(a)
        p.b((-0.9, -0.018, -0.082), (0.9, 0.018, 0.082), wood(('#33302e', '#3d3936')[k % 2])['X'], M)
        for s in (-1, 1):
            p.rod((s * 0.89, 0, z), (s * 0.98, 0, z), 0.016, BRASS(), n=6)
        x = -0.78 + 0.156 * k
        d = 0.06 if not loose else 0.14
        p.rope([tuple(M @ Vector((x, -0.02, -0.06))), (x, -0.05 - d * 0.5, z - 0.1), (x, -0.06 - d * 0.5, z - 0.15 if not loose else max(0.05, z - 0.45))], 0.005, dot(ROPE), n=3)
        p.ball((x, -0.06 - d * 0.5, (z - 0.16) if not loose else max(0.03, z - 0.47)), 0.026, flat('leadGrey', '#6f7478') if not loose else dot('#6f7d4f'), n=6, squash=(0.8, 0.8, 1.2), rings=4)
    if shut:
        p.stop((-0.9, -0.05, 0), (0.9, 0.05, 1.95))
    else:
        for k in range(4):
            p.boulder((-0.6 + 0.4 * k, -0.4, -0.02), (0.05, 0.05, 0.045), dot('#6f7d4f'), n=6)
        p.stop((-0.9, -0.12, 0), (0.9, 0.12, 1.95))
    p.at('hand', (0, -0.1, 1.1), (0, -0.95, 0))


@piece('slatGate', 3.9, 1.0)
def _(p):
    _slats(p, False)


@piece('slatsWhole', 3.9, 0.7)
def _(p):
    _slats(p, True)


@piece('streetBoard', 0.9, 0.3)
def _(p):  # a small blank board on a post at a street's corner, a rope's end round it: the client writes the street's name
    p.w((-0.045, -0.02, 0), (0.045, 0.07, 1.75), '#8d7f6d')
    p.w((-0.42, -0.055, 1.35), (0.42, -0.02, 1.6), PALE)
    p.w((-0.44, -0.06, 1.33), (0.44, -0.015, 1.36), DARK), p.w((-0.44, -0.06, 1.59), (0.44, -0.015, 1.62), DARK)
    for k in range(3):
        p.m.lathe([(0.075, 0), (0.09, -0.013), (0.075, 0.013)], dot(ROPE), n=8, M=T(0, 0.025, 1.18 + 0.026 * k))
    p.boulder((0.12, 0.05, 0), (0.15, 0.13, 0.12), n=7), p.boulder((-0.12, 0.0, 0), (0.13, 0.12, 0.1), n=7)
    p.stop((-0.42, -0.06, 1.33), (0.42, 0.07, 1.62)), p.stop((-0.07, -0.05, 0), (0.07, 0.08, 1.33))
    p.at('sign', (0, -0.056, 1.47), (0, -0.85, 0))


@piece('sandFigureSlab', 1.8, 1.4)
def _(p):  # a thin stone slab balanced on one block, sand on it drawn into a figure by a sound: rings crossed by a star of clear lines
    p.b((-0.22, -0.2, 0), (0.22, 0.2, 0.42), P.stone(0.3, 0.2, hexcol=GREY))
    p.m.lathe([(0.0, 0.42), (0.7, 0.42), (0.72, 0.45), (0.7, 0.5), (0.0, 0.5)], flat('drumSlab', '#4f5a5c', bands=True), n=22, sharp_rings=(1, 3))
    sand = flat('sandLight', '#c9b98f')
    k = 48 if p.lod == 0 else 20
    for r0, w, amp, m in ((0.16, 0.05, 0.03, 6), (0.33, 0.055, 0.05, 6), (0.52, 0.06, 0.06, 12)):
        ring = lambda i, d: ((r0 + d + amp * math.cos(m * 2 * math.pi * i / k)) * math.cos(2 * math.pi * i / k), (r0 + d + amp * math.cos(m * 2 * math.pi * i / k)) * math.sin(2 * math.pi * i / k))
        v = [(*ring(i, d), z) for d, z in ((-w / 2, 0.501), (0, 0.516), (w / 2, 0.501)) for i in range(k)]
        p.m.add(v, [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(2) for i in range(k)], sand, smooth=False, hint=(0, 0, 1))
    p.stop((-0.55, -0.55, 0), (0.55, 0.55, 0.5))
    p.at('hand', (0, -0.5, 0.52), (0, -1.15, 0))


@piece('ringedPool', 2.4, 2.4)
def _(p):  # a round pool in rock whose water stands in rings, as if a drum were struck under it
    n = 18
    ph = [p.rnd.uniform(0.94, 1.06) for _ in range(n)]
    st = flat('poolRock', '#5f6769', bands=True)
    prof = [(1.18, -0.1), (1.12, 0.2), (1.0, 0.26), (0.9, 0.2), (0.88, 0.05)]
    v = [(r * ph[i] * math.cos(2 * math.pi * i / n), r * ph[i] * math.sin(2 * math.pi * i / n), z) for r, z in prof for i in range(n)]
    for j in range(4):
        p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)], st, smooth=False, hint=(lambda c: Vector((c.x, c.y, 0.5))) if j < 2 else (lambda c: Vector((-c.x, -c.y, 0.5))))
    rings = [(0.96, 0.13)] + [(0.96 - 0.075 * i, 0.13 + (0.022 if i % 2 else 0)) for i in range(1, 12)] + [(0, 0.13)]
    p.m.lathe(rings, water(), n=24 if p.lod == 0 else 14, hint=(0, 0, 1), smooth=False)
    for a in range(8):
        c, s = 1.0 * math.cos(a * math.pi / 4), 1.0 * math.sin(a * math.pi / 4)
        p.stop((c - 0.2, s - 0.2, 0), (c + 0.2, s + 0.2, 0.25))
    p.at('look', (0, 0, 0.15), (0, -1.5, 0))


@piece('stoneStraws', 1.6, 1.0)
def _(p):  # a cave's thin stone straws: a cluster hanging from a boss of rock, three grown from the floor to meet them; z 0 is the floor
    rock, straw = flat('caveRock', '#77716a', bands=True), flat('dripStone', '#d8cdb2')
    n = 10
    p.m.lathe([(0.75, 2.62), (0.7, 2.4), (0.4, 2.26), (0, 2.22)], rock, n=n, M=Matrix.Diagonal((1, 0.6, 1, 1)), smooth=False)
    p.m.lathe([(0.75, 2.62), (0, 2.68)], rock, n=n, M=Matrix.Diagonal((1, 0.6, 1, 1)), hint=(0, 0, 1))
    for k in range(27 if p.lod == 0 else 11):
        a, r = k * 2.4, 0.11 * math.sqrt(k)
        x, y = r * math.cos(a), 0.6 * r * math.sin(a)
        long = 0.5 + 0.9 * ((k * 7) % 11) / 11
        p.m.tube([((x, y, 2.4), 0.016), ((x, y, 2.3 - long * 0.6), 0.011), ((x, y, 2.3 - long), 0.009)], straw, n=5, cap_end=True)
    for x, y, h in ((0.0, 0.0, 0.55), (0.32, 0.1, 0.32), (-0.3, -0.12, 0.24)):
        p.m.lathe([(0.09, 0), (0.045, h * 0.5), (0.02, h), (0, h + 0.01)], straw, n=8, M=T(x, y), smooth=False)
    p.boulder((0, 0, -0.03), (0.5, 0.3, 0.06), rock, n=9)
    p.stop((-0.12, -0.12, 0), (0.12, 0.12, 0.55))
    p.at('hand', (0, -0.25, 1.4), (0, -0.85, 0))


@piece('stringBasket', 4.0, 0.4)
def _(p):  # a small basket with a letter in it hanging by a ring on a string between two pegs, 2 m up; the string runs along x
    p.rope([Vector(q) for q in slack((-2.0, 0, 2.25), (0, 0, 2.05), 0.03)] + [Vector(q) for q in slack((0, 0, 2.05), (2.0, 0, 2.3), 0.03)][1:], 0.007)
    for x, z in ((-2.0, 2.25), (2.0, 2.3)):
        p.rod((x, -0.05, z), (x, 0.08, z + 0.02), 0.018, hexcol=OLD, n=6)
    p.m.lathe([(0.024, -0.004), (0.032, 0), (0.024, 0.004)], dot(IRON), n=10, M=Matrix.Translation((0, 0, 2.03)) @ tilt(90))
    for k in range(3):
        a = 2 * math.pi * k / 3
        p.rope([(0, 0, 2.0), (0.105 * math.cos(a), 0.105 * math.sin(a), 1.76)], 0.004, n=3)
    P.basket(p.m, (0, 0, 1.62), r=0.11, h=0.14)
    p.b((-0.05, -0.02, 1.68), (0.05, -0.012, 1.83), flat('sheete2d8bf', PAPER), T(0, 0, 0, 15))
    p.at('hand', (0, 0, 1.75), (0, -0.7, 0))


@piece('dottedBones', 2.0, 0.5)
def _(p):  # nine flat bones in a row on a ledge of clay, each dotted in red once more than the last
    p.b((-0.98, -0.2, 0), (0.98, 0.2, 0.1), flat('clayRed', '#a5523c', bands=True))
    bone, dotc = flat('boneOld', '#ddd3b8'), dot('#8f2f28')
    for k in range(9):
        x = -0.84 + 0.21 * k
        M = T(x, 0, 0.1, (-1) ** k * 5)
        o = [(-0.05, -0.15), (0.05, -0.15), (0.036, -0.08), (0.03, 0.05), (0.06, 0.13), (0.035, 0.16), (0.0, 0.14), (-0.035, 0.16), (-0.06, 0.13), (-0.03, 0.05), (-0.036, -0.08)]
        m = len(o)
        v = [tuple(M @ Vector((a, b, 0))) for a, b in o] + [tuple(M @ Vector((a * 0.86, b * 0.95, 0.022))) for a, b in o]
        p.m.add(v, [tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], bone, smooth=False, hint=lambda c, X=x: Vector((c.x - X, c.y, 0.05 if c.z < 0.115 else 1)))
        for j in range(k + 1):
            p.disc(tuple(M @ Vector((-0.012 + 0.024 * (j % 2), -0.12 + 0.024 * j, 0.0235))), 0.008, 0.002, dotc, n=5)
    p.stop((-0.98, -0.2, 0), (0.98, 0.2, 0.12))
    p.at('look', (0, 0, 0.12), (0, -0.95, 0))


@piece('paperCups', 1.8, 0.8)
def _(p):  # forty small paper cups in five rows on a low board, one turned over
    p.w((-0.85, -0.36, 0.2), (0.85, 0.36, 0.24), OLD)
    for x in (-0.7, 0.7):
        p.w((x - 0.04, -0.33, 0), (x + 0.04, 0.33, 0.2), DARK)
    for r in range(5):
        for k in range(8):
            x, y = -0.73 + 0.208 * k + 0.02 * (r % 2), -0.27 + 0.135 * r
            c = flat(('sheete2d8bf', 'sheetRed')[(k + r) % 5 == 0], (PAPER, '#c98a7a')[(k + r) % 5 == 0])
            over = (r, k) == (1, 5)
            z = 0.24
            p.m.lathe([(0.0, 0.004), (0.028, 0.0), (0.042, 0.06), (0.038, 0.06), (0.025, 0.008), (0.0, 0.01)] if not over else [(0.042, 0.0), (0.028, 0.06), (0.0, 0.056)], c, n=8 if p.lod == 0 else 5, M=T(x, y, z), smooth=False)
    p.stop((-0.85, -0.36, 0), (0.85, 0.36, 0.3))
    p.at('hand', (0.2, -0.3, 0.3), (0, -0.95, 0))


@piece('lowWaterRock', 3.6, 2.6)
def _(p):  # a rock that shows at low water: weed to one line, barnacles over it, a flat top one can stand on; z 0 is low water
    n = 14
    ph = [p.rnd.uniform(0.86, 1.1) for _ in range(n)]
    prof = [(1.0, -1.6), (0.98, -0.1), (0.9, 0.35), (0.78, 0.62), (0.55, 0.7)]
    v = [(1.7 * r * ph[i] * math.cos(2 * math.pi * i / n), 1.2 * r * ph[(i + j) % n] * math.sin(2 * math.pi * i / n), z + 0.05 * math.sin(3 * i + j)) for j, (r, z) in enumerate(prof) for i in range(n)] + [(0, 0, 0.7)]
    mats = (flat('seaRockDark', '#3f4a48', bands=True), flat('seaWeed', '#4f6442', bands=True), flat('seaRock', '#6b7472', bands=True), flat('seaRockPale', '#8b918a', bands=True))
    for j in range(4):
        p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)], mats[j], smooth=False, hint=lambda c: Vector((c.x, c.y, 0.5)))
    p.m.add(v, [(4 * n + i, 4 * n + (i + 1) % n, 5 * n) for i in range(n)], mats[3], smooth=False, hint=(0, 0, 1))
    for k in range(26):
        a = p.rnd.uniform(0, 2 * math.pi)
        i = int(a / (2 * math.pi) * n) % n
        q = Vector(v[2 * n + i]).lerp(Vector(v[3 * n + i]), p.rnd.uniform(0, 0.7))
        p.m.lathe([(0.035, -0.01), (0.012, 0.03), (0, 0.022)], dot('#d8d2c4'), n=5, M=T(q.x * 1.005, q.y * 1.005, q.z), smooth=False)
    p.stop((-1.3, -0.75, -1.6), (1.3, 0.75, 0.65)), p.stop((-0.9, -1.0, -1.6), (0.9, 1.0, 0.5))
    p.at('stand', (0, 0, 0.7), (0, 0, 0.7))


BUILDINGS = PIECES
