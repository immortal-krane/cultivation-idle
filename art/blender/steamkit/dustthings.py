"""What the Fallen Battlefield and the Red Dust still missed of their second layer (docs/world-plan/improve/record): grave gifts, a bell with two
ropes, a cloth map; well kerbs, cloth on a line, salt, a model of the aqueduct. A set of its own (`--set dustthings`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
BRASS = lambda: flat('lockBrass', BRONZE)


def _mound(p, at=(0, 0, 0), half=(0.42, 0.8, 0.24), mat=None):
    n = 12
    v = [(at[0] + half[0] * r * math.cos(2 * math.pi * i / n), at[1] + half[1] * r * math.sin(2 * math.pi * i / n), at[2] + z) for r, z in ((1, -0.08), (0.86, half[2] * 0.6), (0.5, half[2] * 0.95)) for i in range(n)] + [(at[0], at[1], at[2] + half[2])]
    p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)] + [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)], mat or flat('dugEarth', '#7f6d52', bands=True), smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.4)))


def _grave(p):
    _mound(p)
    p.w((-0.13, 0.74, -0.1), (0.13, 0.79, 0.62), '#8d7f6d')
    p.stop((-0.36, -0.7, 0), (0.36, 0.8, 0.22))
    p.at('look', (0, 0, 0.25), (0, -1.25, 0))


@piece('graveDrumsticks', 0.9, 1.7)
def _(p):  # a small grave with two drumsticks laid crosswise on it, a red thread round them
    _grave(p)
    for s in (-1, 1):
        a, b = Vector((-s * 0.17, -0.22, 0.255)), Vector((s * 0.15, 0.2, 0.262 + 0.022 * (s > 0)))
        p.rod(a, b, 0.012, hexcol=PALE, n=6), p.ball(tuple(b), 0.024, wood(PALE)['X'], n=7, squash=(1, 1, 0.9), rings=5)
    p.m.lathe([(0.028, -0.01), (0.034, 0), (0.028, 0.01)], cloth('#b03a34'), n=7, M=Matrix.Translation((0, 0, 0.268)) @ tilt(90))


@piece('graveSpoons', 0.9, 1.7)
def _(p):  # a grave with seven spoons stood in the earth like a fence of flowers
    _grave(p)
    for k in range(7):
        a = math.radians(-60 + 50 * k)
        x, y = 0.2 * math.cos(a), 0.34 * math.sin(a)
        z = 0.2
        M = T(x, y, z, math.degrees(a)) @ tilt(8, 'Y')
        p.rod((0, 0, -0.05), (0, 0, 0.13), 0.007, hexcol=PALE, M=M, n=5)
        p.ball(tuple(M @ Vector((0, 0, 0.16))), 0.026, wood((PALE, MID)[k % 2])['Z'], n=8, squash=(0.45, 1, 1.35), rings=5)


@piece('graveKeel', 0.9, 1.9)
def _(p):  # a grave with a plank set into it on edge, lengthwise, like a keel, its ends rising
    _mound(p, half=(0.42, 0.85, 0.2))
    ys = [-0.92 + 0.23 * i for i in range(9)]
    top = [0.27 + 0.34 * (y / 0.92) ** 2 for y in ys]
    v = [(s * 0.035, y, z) for s in (-1, 1) for y, t in zip(ys, top) for z in (-0.02, t)]
    f = []
    for s in (0, 18):
        f += [(s + 2 * i, s + 2 * i + 2, s + 2 * i + 3, s + 2 * i + 1) for i in range(8)]
    f += [(2 * i + 1, 2 * i + 3, 21 + 2 * i, 19 + 2 * i) for i in range(8)] + [(0, 1, 19, 18), (16, 17, 35, 34)]
    p.m.add(v, f, wood('#8d7f6d')['Y'], smooth=False)
    p.stop((-0.36, -0.75, 0), (0.36, 0.75, 0.2)), p.stop((-0.05, -0.92, 0), (0.05, 0.92, 0.5))
    p.at('look', (0, 0, 0.3), (-1.0, 0, 0), 90)


@piece('shirtHook', 0.9, 0.35)
def _(p):  # a shirt on a cross bar on a post: the wind can lift its arms
    p.w((-0.035, 0.05, 0), (0.035, 0.12, 1.95), OLD), p.w((-0.25, 0.0, 0), (0.25, 0.17, 0.05), DARK)
    p.rope([(0, 0.05, 1.8), (0, -0.04, 1.8), (0, -0.05, 1.86)], 0.012, dot(IRON))
    p.rod((-0.24, -0.04, 1.77), (0.24, -0.04, 1.77), 0.013, hexcol=PALE)
    c = cloth('#c9c0aa')
    n = 12
    def ring(w, d, z):
        return [(w * math.cos(2 * math.pi * i / n), -0.04 + d * math.sin(2 * math.pi * i / n) * (1 + 0.15 * (i % 2)), z) for i in range(n)]
    v = ring(0.08, 0.04, 1.82) + ring(0.23, 0.055, 1.77) + ring(0.24, 0.085, 1.5) + ring(0.27, 0.11, 1.08)
    p.sheet(v, c, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)])
    for s, z1, z2 in ((-1, 1.5, 1.32), (1, 1.68, 1.72)):
        a, b, e = (s * 0.2, -0.04, 1.7), (s * 0.33, -0.05, z1), (s * 0.43, -0.07, z2)
        p.m.tube([(a, 0.075), (b, 0.068), (e, 0.08)], c, n=8)
    p.sheet([(-0.012, -0.108, 1.78), (0.012, -0.108, 1.78), (0.02, -0.16, 1.1), (-0.004, -0.16, 1.1)], cloth('#8d7a58'))
    p.stop((-0.25, -0.12, 0), (0.25, 0.17, 1.95))
    p.at('hand', (0.3, -0.05, 1.6), (0.1, -0.85, 0))


@piece('bellTwoRopes', 1.8, 0.9)
def _(p):  # a bronze bell in a frame with a striking beam and two ropes, one to each side: it is only rung with both
    for x in (-0.75, 0.75):
        for s in (-1, 1):
            p.m.strut((x, s * 0.4, 0), (x, s * 0.05, 2.1), 0.09, 0.09, wood(DARK)['Z'])
        p.w((x - 0.04, -0.28, 0.62), (x + 0.04, 0.28, 0.7), OLD)
        p.stop((x - 0.06, -0.42, 0), (x + 0.06, 0.42, 2.1))
    p.w((-0.92, -0.08, 2.05), (0.92, 0.08, 2.2), DARK, stop=True)
    b, r = BRASS(), flat('gongDull', '#8a6a34')
    p.m.lathe([(0.3, 0.0), (0.34, 0.02), (0.31, 0.12), (0.27, 0.4), (0.22, 0.56), (0.1, 0.64), (0, 0.66)], b, n=20, M=T(0, 0, 1.2), sharp_rings=(1,))
    p.m.lathe([(0.3, 0.0), (0.25, 0.3), (0, 0.5)], flat('bellDark', '#3a2f20'), n=16, M=T(0, 0, 1.2), hint=(0, 0, -1))
    for z, q in ((0.16, 0.318), (0.38, 0.283)):
        p.m.lathe([(q - 0.012, -0.014), (q + 0.004, -0.014), (q + 0.004, 0.014), (q - 0.012, 0.014)], r, n=20, M=T(0, 0, 1.2 + z), loop=True)
    p.rope([(0, 0, 1.84), (-0.05, 0, 1.95), (0, 0, 2.06), (0.05, 0, 1.95), (0, 0, 1.84)], 0.02, dot(IRON))
    p.rod((0, 0, 1.45), (0, 0, 1.12), 0.018, dot(IRON)), p.ball((0, 0, 1.1), 0.05, dot(IRON), n=8)
    for s, c in ((-1, '#8f3a30'), (1, '#3f5f86')):
        p.rope([(0, 0, 1.1), (s * 0.3, -0.05, 1.0), (s * 0.55, -0.1, 1.1), (s * 0.58, -0.12, 0.75)], 0.014, cloth(c))
        p.m.tube([((s * 0.58, -0.12, 0.76), 0.016), ((s * 0.58, -0.12, 0.7), 0.032), ((s * 0.58, -0.12, 0.56), 0.036)], cloth(c), n=7, cap_end=True)
    p.at('hand', (-0.58, -0.12, 0.85), (-0.5, -0.9, 0)), p.at('handTwo', (0.58, -0.12, 0.85), (0.5, -0.9, 0))


@piece('clothMap', 2.4, 0.2, wall=True)
def _(p):  # a wall map sewn from tablecloths: patches of four stuffs, hills quilted in, a red thread along the roads; z 0 is its middle
    tones = ('#c9b98a', '#b7a878', '#a9b08a', '#c2a58a', '#9fb0b0')
    xs, zs = [-1.15, -0.7, -0.2, 0.35, 0.8, 1.15], [-0.7, -0.2, 0.25, 0.7]
    wob = lambda x, z: -0.02 - 0.012 * math.sin(4 * x + 3 * z)
    for i in range(5):
        for j in range(3):
            a, b, c, d = xs[i], xs[i + 1], zs[j], zs[j + 1]
            p.sheet([(a, wob(a, c), c), (b, wob(b, c), c), (b, wob(b, d), d), (a, wob(a, d), d)], cloth(tones[(i * 2 + j * 3) % 5]))
    p.rod((-1.22, -0.02, 0.72), (1.22, -0.02, 0.72), 0.018, hexcol=PALE)
    y = -0.042
    p.rope([(-1.0, y, -0.4), (-0.55, y, -0.05), (-0.1, y, 0.1), (0.4, y, 0.02), (0.95, y, 0.4)], 0.009, cloth('#b03a34'), n=4)
    p.rope([(-0.1, y, 0.1), (0.05, y, -0.3), (0.3, y, -0.55)], 0.009, cloth('#b03a34'), n=4)
    p.rope([(-1.1, y, 0.45), (-0.6, y, 0.3), (0.2, y, 0.48), (0.7, y, 0.1), (1.05, y, -0.2)], 0.018, cloth('#3f6a8c'), n=4)
    for x, z, s in ((-0.75, -0.42, 0.16), (-0.58, -0.45, 0.12), (0.62, -0.42, 0.17), (0.82, -0.38, 0.13), (-0.35, 0.5, 0.11)):
        p.m.add([(x - s, y + 0.008, z - s * 0.5), (x + s, y + 0.008, z - s * 0.5), (x, y + 0.008, z + s * 0.7), (x, y - 0.028, z - s * 0.1)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], cloth('#7d8a62'), smooth=False, hint=(0, -1, 0))
    for x, z in ((-1.0, -0.4), (-0.1, 0.1), (0.95, 0.4), (0.3, -0.55)):
        p.disc((x, y - 0.012, z), 0.032, 0.014, cloth('#e2d8bf'), 'Y', n=9)
    p.at('look', (0, 0, 0), (0, -1.0, -1.4))


@piece('greatCake', 1.3, 1.3)
def _(p):  # a round cake as wide as a cartwheel on a board on two trestles, one slice out, dates in rings
    for x in (-0.38, 0.38):
        for s in (-1, 1):
            p.m.strut((x, s * 0.36, 0), (x, s * 0.08, 0.7), 0.05, 0.05, wood(OLD)['Z'])
        p.w((x - 0.04, -0.4, 0.68), (x + 0.04, 0.4, 0.74), OLD)
    p.drum(0, 0, 0.74, 0.78, 0.64, wood(PALE)['X'], n=22)
    n, cut = 24, 3
    crust, crumb = flat('cakeCrust', '#b8763c'), flat('cakeCrumb', '#e8cf96')
    ang = [2 * math.pi * i / n - math.pi / 2 + math.pi * cut / n for i in range(n - cut + 1)]
    prof = [(0.58, 0.78), (0.6, 0.86), (0.56, 0.93), (0.0, 0.95)]
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in prof[:3] for a in ang] + [(0, 0, 0.95), (0, 0, 0.78)]
    k = len(ang)
    p.m.add(v, [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(2) for i in range(k - 1)] + [(2 * k + i, 2 * k + i + 1, 3 * k) for i in range(k - 1)], crust, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.3 + (c.z - 0.86) * 9)))
    for i, s in ((0, -1), (k - 1, 1)):
        a = ang[i]
        p.m.add(v, [(i, k + i, 2 * k + i, 3 * k, 3 * k + 1)], crumb, smooth=False, hint=(-s * math.sin(a), s * math.cos(a), 0))
    for r, m in ((0.46, 14), (0.3, 9), (0.14, 4)):
        for j in range(m):
            a = 2 * math.pi * j / m + 0.2
            if abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < math.pi * cut / n + 0.07:
                continue
            p.ball((r * math.cos(a), r * math.sin(a), 0.95), 0.026, dot('#6b2f24'), n=6, squash=(1.3, 0.8, 0.6), rings=4)
    p.stop((-0.5, -0.5, 0), (0.5, 0.5, 0.95))
    p.at('hand', (0, -0.4, 0.95), (0, -1.05, 0))


@piece('clothOnePlant', 1.0, 0.8)
def _(p):  # a white cloth spread on the ground, a stone at each corner, one small red-stemmed plant laid on it
    n = 6
    v = [(-0.46 + 0.92 * i / (n - 1), -0.36 + 0.72 * j / (n - 1), 0.012 + 0.012 * p.rnd.random()) for j in range(n) for i in range(n)]
    p.sheet(v, cloth('#e6e2d6'), [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)])
    for x in (-0.42, 0.42):
        for y in (-0.32, 0.32):
            p.boulder((x, y, 0.02), (0.05, 0.045, 0.04), n=6, foot=False)
    p.rope([(-0.2, -0.02, 0.035), (0, 0.0, 0.05), (0.2, 0.03, 0.04)], 0.007, dot('#a5433a'), n=5)
    for k in range(7):
        t, s = -0.1 + 0.045 * k, 1 if k % 2 else -1
        p.sheet([(t, 0.0, 0.05), (t + 0.03, s * 0.035, 0.06), (t + 0.08, s * 0.085, 0.045), (t + 0.055, s * 0.03, 0.055)], dot(('#7f9a5a', '#5f7f4a')[k % 2]))
    for k in range(4):
        p.rope([(-0.2, -0.02, 0.035), (-0.27, -0.05 + 0.025 * k, 0.03), (-0.33, -0.08 + 0.045 * k, 0.025)], 0.0035, dot('#c9b48a'), n=3)
    p.at('look', (0, 0, 0.04), (0, -0.95, 0))


@piece('handCompass', 0.36, 0.36)
def _(p):  # a hand compass: a round lacquered case, its lid beside the bowl, a needle over a ring of twenty four marks
    p.m.lathe([(0, 0), (0.13, 0), (0.15, 0.015), (0.15, 0.05), (0.135, 0.055), (0.13, 0.035), (0.0, 0.035)], wood(RED)['X'], n=22, M=T(0, 0), sharp_rings=(3, 4, 5))
    p.m.lathe([(0.128, 0.038), (0, 0.038)], flat('sheete2d8bf', PAPER), n=22, hint=(0, 0, 1))
    for k in range(24):
        a = 2 * math.pi * k / 24
        p.b((0.095, -0.002, 0.038), (0.122 if k % 6 else 0.127, 0.002, 0.04), dot(INK if k % 6 else '#8f3a30'), T(0, 0, 0, math.degrees(a)), skip=('bottom',))
    p.m.lathe([(0.012, 0.038), (0.004, 0.056), (0, 0.057)], BRASS(), n=8)
    M = T(0, 0, 0.056, 28)
    for s, c in ((1, '#b03a34'), (-1, '#2f3a44')):
        p.m.add([tuple(M @ Vector(v)) for v in ((0, -0.01, 0), (0, 0.01, 0), (0, 0, 0.006), (s * 0.085, 0, 0.001))], [(0, 3, 2), (1, 2, 3), (0, 1, 3)], dot(c), smooth=False, hint=lambda c_: Vector((0, 0, 1)) if c_.z > 0.0565 else Vector((0, 0, -1)))
    p.at('hand', (0, 0, 0.05), (0, -0.6, 0))


@piece('sashCurtain', 1.8, 0.4)
def _(p):  # a doorway of two poles hung with grey sashes, nineteen of them, each knotted once
    for x in (-0.82, 0.82):
        p.rod((x, 0, 0), (x, 0, 2.2), 0.045, hexcol=OLD, n=7)
        p.boulder((x, 0, 0), (0.18, 0.16, 0.12), n=6)
        p.stop((x - 0.06, -0.06, 0), (x + 0.06, 0.06, 2.2))
    p.rod((-0.95, 0, 2.12), (0.95, 0, 2.12), 0.032, hexcol=OLD, n=7)
    for k in range(19):
        x = -0.72 + 0.08 * k
        c = cloth(('#8c8f90', '#7a7d80', '#9da09f')[k % 3])
        long, sway = 0.35 + 0.22 * ((k * 7) % 4), 0.02 * ((k * 5) % 5 - 2)
        kn = 1.5 - 0.17 * (k * 3 % 3)
        pts = [(x, 0.035, 2.02), (x, 0.0, 2.158), (x, -0.036, 2.02), (x + sway * 0.4, -0.02, kn), (x + sway, -0.025 + sway, kn - 0.35), (x + sway * 1.4, -0.02, long)]
        p.sheet([(a - 0.034, b, z) for a, b, z in pts] + [(a + 0.034, b, z) for a, b, z in pts], c, [(i, i + 1, 7 + i, 6 + i) for i in range(5)])
        p.ball((x + sway * 0.4, -0.022, kn), 0.03, c, n=6, squash=(1.2, 1, 0.9), rings=4)
    p.at('hand', (0, 0, 1.2), (0, -0.9, 0))


@piece('walnutBell', 0.3, 0.12)
def _(p):  # a bell as large as a walnut on a collar of red leather: for a sash's end, or a hound
    ring = [(0.14 * math.cos(math.radians(20 * i)), y, 0.16 + 0.14 * math.sin(math.radians(20 * i))) for y in (-0.016, 0.016) for i in range(18)]
    p.sheet(ring, cloth('#8f3a30'), [(i, (i + 1) % 18, 18 + (i + 1) % 18, 18 + i) for i in range(18)])
    p.b((0.125, -0.022, 0.135), (0.15, 0.022, 0.185), BRASS())
    p.ball((0, 0, -0.012), 0.032, BRASS(), n=10, rings=7)
    p.b((-0.004, -0.0275, -0.034), (0.004, 0.0275, -0.0265), dot('#241d14'))
    p.m.lathe([(0.008, -0.004), (0.013, 0), (0.008, 0.004)], BRASS(), n=7, M=Matrix.Translation((0, 0, 0.022)) @ tilt(90), loop=False)


@piece('aqueductModel', 2.2, 0.6)
def _(p):  # a clay model of the aqueduct as long as a man, seven arches on a board, the sixth broken, a thumb's channel along its top
    p.w((-1.1, -0.3, 0), (1.1, 0.3, 0.05), OLD)
    for x in (-0.9, 0.9):
        p.w((x - 0.05, -0.26, -0.0), (x + 0.05, 0.26, 0.012), DARK)
    clay = flat('modelClay', '#b5714e', bands=True)
    n, w, top = 7, 0.3, 0.42
    for k in range(n):
        x0 = -1.05 + w * k
        p.b((x0 - 0.035, -0.08, 0.05), (x0 + 0.035, 0.08, top), clay)
        if k == 5:
            p.boulder((x0 + 0.13, -0.02, 0.05), (0.06, 0.05, 0.04), clay, n=6, foot=False), p.boulder((x0 + 0.2, 0.05, 0.05), (0.04, 0.035, 0.03), clay, n=6, foot=False)
            continue
        m = 7
        arc = [(x0 + w / 2 - (w / 2 - 0.035) * math.cos(math.pi * i / (m - 1)), 0.27 + 0.1 * math.sin(math.pi * i / (m - 1))) for i in range(m)]
        for y, h in ((-0.08, -1), (0.08, 1)):
            for i in range(m - 1):
                p.m.add([(arc[i][0], y, arc[i][1]), (arc[i + 1][0], y, arc[i + 1][1]), (arc[i + 1][0], y, top), (arc[i][0], y, top)], [(0, 1, 2, 3)], clay, smooth=False, hint=(0, h, 0))
        for i in range(m - 1):
            p.m.add([(arc[i][0], -0.08, arc[i][1]), (arc[i + 1][0], -0.08, arc[i + 1][1]), (arc[i + 1][0], 0.08, arc[i + 1][1]), (arc[i][0], 0.08, arc[i][1])], [(0, 1, 2, 3)], clay, smooth=False, hint=(0, 0, -1))
    p.b((1.015, -0.08, 0.05), (1.085, 0.08, top), clay)
    for a, b in ((-1.085, 0.48), (0.72, 1.085)):
        p.b((a, -0.09, top), (b, 0.09, top + 0.02), clay)
        for y in (-0.09, 0.06):
            p.b((a, y, top + 0.02), (b, y + 0.03, top + 0.05), clay)
        p.b((a, -0.06, top + 0.02), (b, 0.06, top + 0.028), water(), skip=('bottom',))
    p.stop((-1.1, -0.3, 0), (1.1, 0.3, 0.47))
    p.at('hand', (0.55, -0.1, 0.4), (0.4, -0.9, 0))


@piece('cartWheelRoll', 0.3, 1.3)
def _(p):  # a cart wheel standing on its rim, to roll along y; its middle is over the origin, z 0 is the ground
    W = Matrix.Translation((0, 0, 0.62)) @ tilt(90, 'Y')
    p.m.lathe([(0.52, -0.045), (0.61, -0.045), (0.61, 0.045), (0.52, 0.045)], wood(MID)['Y'], n=24, M=W, loop=True, smooth=False)
    p.m.lathe([(0.605, -0.04), (0.622, -0.04), (0.622, 0.04), (0.605, 0.04)], dot(IRON), n=24, M=W, loop=True, smooth=False)
    p.m.lathe([(0, -0.12), (0.075, -0.12), (0.1, -0.05), (0.1, 0.05), (0.075, 0.12), (0, 0.12)], wood(OLD)['X'], n=12, M=W)
    for k in range(10):
        a = 2 * math.pi * k / 10
        c, s = math.cos(a), math.sin(a)
        p.m.strut((0, 0.08 * c, 0.62 + 0.08 * s), (0, 0.54 * c, 0.62 + 0.54 * s), 0.035, 0.045, wood(PALE)['Z'])
    p.stop((-0.06, -0.55, 0), (0.06, 0.55, 1.24))


@piece('melonCorners', 0.6, 0.6)
def _(p):  # a melon grown square in a box, on its leaves
    skin, stripe = flat('melonSkin', '#5f8a4a'), flat('melonStripe', '#2f5a34')
    h = 0.15
    p.m.box((-h, -h, 0.02), (h, h, 0.32), skin)
    for k in range(5):
        x = -0.12 + 0.06 * k
        p.b((x - 0.008, -h - 0.002, 0.03), (x + 0.008, h + 0.002, 0.3215), stripe)
        p.b((-h - 0.002, x - 0.008, 0.03), (h + 0.002, x + 0.008, 0.31), stripe)
    p.rope([(0, 0, 0.32), (0.02, 0.01, 0.37), (0.07, 0.03, 0.39), (0.1, 0.08, 0.36)], 0.012, dot('#7f9a5a'))
    for a in (0.4, 2.4, 4.1):
        M = T(0.2 * math.cos(a), 0.2 * math.sin(a), 0.015, math.degrees(a))
        p.sheet([tuple(M @ Vector(q)) for q in ((-0.1, 0, 0), (-0.04, -0.09, 0.02), (0.08, -0.06, 0.0), (0.11, 0, 0.03), (0.08, 0.06, 0.0), (-0.04, 0.09, 0.02))], dot('#6f8f4a'))
    p.stop((-h, -h, 0), (h, h, 0.32))
    p.at('hand', (0, 0, 0.32), (0, -0.8, 0))


@piece('knotString', 0.9, 0.2)
def _(p):  # a post with a string hung on it, forty knots along it, big ones for the big things
    p.w((-0.045, -0.045, 0), (0.045, 0.045, 1.7), OLD), p.boulder((0, 0, 0), (0.2, 0.18, 0.13), n=7)
    p.rod((-0.38, -0.05, 1.5), (0.38, -0.05, 1.5), 0.016, hexcol=PALE)
    pts = []
    for k in range(5):
        x = -0.32 + 0.16 * k
        pts += [(x - 0.0, -0.075, 1.5), (x + 0.03, -0.08, 0.95 - 0.03 * k), (x + 0.1, -0.08, 0.92 - 0.03 * k)] if k < 4 else [(x, -0.075, 1.5), (x, -0.08, 0.6)]
        for j in range(8):
            z = 1.42 - 0.06 * j
            p.ball((x + 0.004 * j * (k < 4), -0.078, z), 0.011 + 0.007 * ((j * k) % 5 == 3), dot(('#a5433a', ROPE)[(j + k) % 6 > 0]), n=6, rings=4)
    p.rope(pts, 0.006, n=4)
    p.stop((-0.06, -0.06, 0), (0.06, 0.06, 1.7))
    p.at('hand', (0.32, -0.08, 1.1), (0.2, -0.8, 0))


for _k, (_name, _tone) in enumerate((('Ochre', '#c08a3a'), ('Red', '#a54a34'), ('White', '#d8d2c4'), ('Green', '#6f8a6a'), ('Black', '#3a3835'), ('Blue', '#5f7f96'), ('Rust', '#8a5a3a'))):
    def _kerb(p, tone=_tone, k=_k):  # a well's kerb of field stone, one of seven, stained by its own water
        st, stain = P.stone(0.42, 0.22, hexcol='#a09684'), flat('kerbStain' + tone.lstrip('#'), tone)
        p.m.lathe([(0.78, 0), (0.76, 0.6), (0.52, 0.6), (0.52, 0.0)], st, n=16, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)) if math.hypot(c.x, c.y) > 0.68 else Vector((0, 0, 1)) if c.z > 0.55 else Vector((-c.x, -c.y, 0)))
        p.m.lathe([(0.8, 0.58), (0.8, 0.68), (0.5, 0.68), (0.5, 0.56)], stain, n=16, smooth=False, sharp_rings=(1, 2))
        p.m.lathe([(0.51, 0.22), (0, 0.22)], flat('wellDeep', '#1f2a2c'), n=16, hint=(0, 0, 1))
        for j in range(5):  # runs down the outside
            a = 2 * math.pi * j / 5 + 0.7 * k
            c, s, w, low = math.cos(a), math.sin(a), 0.07 + 0.02 * (j % 3), 0.12 + 0.09 * ((j + k) % 4)
            q = lambda u, z, r: (r * c - u * s, r * s + u * c, z)
            p.m.add([q(-w, 0.59, 0.781), q(w, 0.59, 0.781), q(w * 0.6, low + 0.1, 0.795), q(0, low, 0.8), q(-w * 0.6, low + 0.1, 0.795)], [(0, 1, 2, 3, 4)], stain, smooth=False, hint=(c, s, 0))
        p.bowl((0.64, 0.1, 0.68), 0.075, wood(OLD)['Z'], n=8)
        p.stop((-0.78, -0.78, 0), (0.78, 0.78, 0.68))
        p.at('hand', (0, -0.6, 0.7), (0, -1.25, 0))
    piece('wellKerb' + _name, 1.6, 1.6)(_kerb)


@piece('clothLengths', 6.0, 0.8)
def _(p):  # five long dyed cloths drying on a line between three poles, they belly toward -y
    for x in (-2.9, 0, 2.9):
        p.rod((x, 0, 0), (x, 0, 2.7), 0.045, hexcol=OLD, n=7)
        p.stop((x - 0.06, -0.06, 0), (x + 0.06, 0.06, 2.7))
    for a, b in ((-2.9, 0), (0, 2.9)):
        p.rope([Vector(q) for q in slack((a, 0, 2.62), (b, 0, 2.62), 0.06)], 0.012)
    n = 6
    for x, w, z0, c in ((-2.3, 0.85, 0.35, '#b5522f'), (-1.3, 0.8, 0.6, '#d8a13a'), (-0.55, 0.6, 0.3, '#8f3a30'), (0.75, 0.9, 0.45, '#c9813a'), (1.95, 1.2, 0.32, '#a5433a')):
        X = lambda i: x + w * (i / (n - 1) - 0.5)
        up = 2.57
        rows = [(0.03, 2.2, 0.4), (0.0, up, 0.1), (-0.03, 2.2, 0.4), (-0.2, 1.4, 1), (-0.12, z0, 1.3)]
        p.sheet([(X(i), y + 0.035 * k * math.sin(i * 2.2 + x), z) for y, z, k in rows for i in range(n)], cloth(c), [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(4) for i in range(n - 1)])
    p.at('look', (0, 0, 1.4), (0, -1.3, 0))


@piece('brickWallNamed', 3.2, 0.5)
def _(p):  # a low wall of bricks, each pressed with somebody's stamp, one place still empty
    tones = ('#a5604a', '#b56c50', '#8f5140', '#b07a5a')
    w, h = 0.38, 0.17
    p.b((-1.58, -0.13, 0), (1.58, 0.13, 1.36), flat('brickFar', '#a0563f')) if p.lod else p.b((-1.57, -0.1, 0), (1.57, 0.1, 1.35), dot('#6b5346'))
    p.b((-1.62, -0.17, 1.36), (1.62, 0.17, 1.43), flat('kerbTop', '#8f8576'))
    for r in range(8 if p.lod == 0 else 0):
        x, k = -1.58 - (w / 2 if r % 2 else 0), 0
        while x < 1.57:
            a, b = max(-1.58, x + 0.006), min(1.58, x + w - 0.006)
            if b - a > 0.05 and not (r == 5 and k == 5):
                t = tones[(r * 5 + k * 3) % 4]
                p.b((a, -0.135, r * h + 0.006), (b, 0.135, r * h + h - 0.006), flat('brick' + t.lstrip('#'), t), skip=('bottom', 'top'))
                if b - a > 0.3:
                    c = (a + b) / 2
                    p.b((c - 0.05, -0.1385, r * h + 0.05), (c + 0.05, -0.1345, r * h + 0.12), dot('#5b3a2e'), skip=('back',))
            x += w
            k += 1
    p.stop((-1.6, -0.15, 0), (1.6, 0.15, 1.43))
    p.at('sign', (0.4, -0.14, 0.93), (0.4, -0.95, 0))


@piece('saltHeaps', 4.4, 1.4)
def _(p):  # four heaps of salt on mats: white, grey, pink and black, a wooden scoop in the second
    for k, c in enumerate(('#e9e6de', '#a9a8a4', '#d8a59a', '#3f3d3f')):
        x = -1.62 + 1.08 * k
        p.b((x - 0.5, -0.5, 0), (x + 0.5, 0.5, 0.02), dot('#c9ae62'), skip=('bottom',))
        n = 12
        q = [p.rnd.uniform(0.92, 1.06) for _ in range(n)]
        v = [(x + 0.44 * r * q[i] * math.cos(2 * math.pi * i / n), 0.44 * r * q[(i + 3) % n] * math.sin(2 * math.pi * i / n), z) for r, z in ((1, 0.02), (0.55, 0.32)) for i in range(n)] + [(x, 0, 0.56)]
        p.m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], flat('salt' + c.lstrip('#'), c), smooth=False, hint=lambda cc, X=x: Vector((cc.x - X, cc.y, 0.3)))
        p.stop((x - 0.36, -0.36, 0), (x + 0.36, 0.36, 0.4))
        p.at(f'heap{k}', (x, -0.2, 0.35), (x, -1.05, 0))
    p.rod((-0.4, -0.3, 0.42), (-0.26, -0.62, 0.62), 0.016, hexcol=PALE), p.bowl((-0.42, -0.24, 0.33), 0.09, wood(PALE)['Z'], n=9)


@piece('moonCups', 1.6, 0.4)
def _(p):  # seven small cups on a plank on the well's edge, each with a moon in it
    p.w((-0.78, -0.13, 0.42), (0.78, 0.13, 0.46), OLD)
    for x in (-0.6, 0.6):
        p.boulder((x, 0, 0), (0.16, 0.14, 0.42), n=7)
    for k in range(7):
        x = -0.63 + 0.21 * k
        p.bowl((x, 0, 0.46), 0.062, flat('bowl5f7f96' if k % 2 else 'bowld8cdb2', '#5f7f96' if k % 2 else '#d8cdb2'), n=10, deep=0.7, full=flat('nightWater', '#26323f'))
        p.m.lathe([(0.02, 0), (0, 0)], flat('lanternPaperf4f0d8', '#f4f0d8'), n=9, M=T(x + 0.012, 0.008, 0.46 + 0.062 * 0.7 * 0.93), hint=(0, 0, 1))
    p.stop((-0.78, -0.14, 0), (0.78, 0.14, 0.5))
    p.at('look', (0, 0, 0.5), (0, -0.85, 0))


BUILDINGS = PIECES
