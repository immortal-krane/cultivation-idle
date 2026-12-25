"""Small things the places' second layer sets down once something has been done there (docs/world-plan/improve/record, src/steam/spots/more) and
two of the three pieces that last (LASTING.md: the gong, the hands). A set of its own (`--set spotthings`). A blank paper stays blank: what is
written on it is the client's. See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
BRASS = lambda: flat('lockBrass', BRONZE)


def _bow(p, at, size, mat, face=0):
    """A bow seen from -y: two loops, two tails, a knot."""
    M = T(*at, face)
    for s in (-1, 1):
        p.sheet([tuple(M @ Vector(v)) for v in ((0, -0.01, 0), (s * size * 0.55, -0.03, size * 0.3), (s * size, -0.015, size * 0.16), (s * size * 0.62, 0.0, -size * 0.14))], mat)
        p.sheet([tuple(M @ Vector(v)) for v in ((0, -0.012, 0), (s * size * 0.2, -0.012, -0.02 * size), (s * size * 0.62, -0.02, -size * 1.25), (s * size * 0.42, -0.02, -size * 1.4), (s * size * 0.26, -0.02, -size * 1.2))], mat)
    p.ball(tuple(M @ Vector((0, -0.015, 0))), size * 0.14, mat, n=6, rings=4)


@piece('gongStand', 1.1, 0.5)
def _(p):  # a gong as wide as a tray in a wooden frame, its beater on a hook
    for x in (-0.46, 0.46):
        p.w((x - 0.045, -0.045, 0.06), (x + 0.045, 0.045, 1.5), RED)
        p.w((x - 0.05, -0.25, 0), (x + 0.05, 0.25, 0.08), DARK)
        for s in (-1, 1):
            p.m.strut((x, s * 0.2, 0.07), (x, s * 0.03, 0.34), 0.04, 0.05, wood(DARK)['Z'])
    p.w((-0.44, -0.03, 0.24), (0.44, 0.03, 0.31), DARK)
    p.w((-0.62, -0.05, 1.44), (0.62, 0.05, 1.53), RED)
    for s in (-1, 1):  # the beam's ends turn up
        p.m.strut((s * 0.6, 0, 1.49), (s * 0.7, 0, 1.6), 0.08, 0.085, wood(RED)['X'])
    g, dull = BRASS(), flat('gongDull', '#8a6a34')
    M = Matrix.Translation((0, 0, 0.93)) @ tilt(90)
    p.m.lathe([(0, 0.045), (0.085, 0.04), (0.1, 0.022), (0.2, 0.018)], g, n=22, M=M, hint=lambda c: Vector((0, -1, 0)))
    p.m.lathe([(0.2, 0.018), (0.29, 0.012)], dull, n=22, M=M, hint=lambda c: Vector((0, -1, 0)))
    p.m.lathe([(0.29, 0.012), (0.31, 0.0), (0.305, -0.05), (0.28, -0.05), (0.27, 0.0), (0, 0.006)], g, n=22, M=M, sharp_rings=(1, 2, 3))
    for s in (-1, 1):
        p.rope([(s * 0.14, -0.0, 1.2), (s * 0.17, 0, 1.45)], 0.011, cloth('#8f3a30'))
    p.rod((0.5, -0.06, 1.2), (0.52, -0.06, 0.78), 0.012, hexcol=PALE), p.ball((0.522, -0.06, 0.74), 0.045, cloth('#d8cdb2'), n=8, squash=(1, 1, 1.1))
    p.rope([(0.5, -0.04, 1.27), (0.49, -0.07, 1.24), (0.5, -0.06, 1.19)], 0.006, dot(IRON))
    p.stop((-0.52, -0.25, 0), (0.52, 0.25, 0.1)), p.stop((-0.51, -0.06, 0.1), (0.51, 0.06, 1.54))
    p.at('hand', (0, -0.06, 0.93), (0, -0.85, 0))


@piece('clayHands', 0.62, 0.08, wall=True)
def _(p):  # two flat hands side by side to lie on a wall: a print in white clay, and one in red that is only its outline
    white, red = flat('clayWhite', '#e3dccb'), flat('clayRed', '#a5523c')
    hand = [(-0.05, -0.1), (0.045, -0.1), (0.075, -0.045), (0.125, 0.0), (0.138, 0.03), (0.118, 0.04), (0.065, 0.012), (0.063, 0.065), (0.072, 0.155), (0.05, 0.163), (0.034, 0.075), (0.026, 0.078), (0.022, 0.19), (-0.002, 0.19),
            (-0.004, 0.078), (-0.012, 0.077), (-0.026, 0.172), (-0.049, 0.167), (-0.04, 0.066), (-0.048, 0.06), (-0.08, 0.128), (-0.1, 0.118), (-0.075, 0.03), (-0.078, -0.04)]
    n = len(hand)
    fan = [(0, 1, 2, 23), (2, 6, 22, 23), (2, 3, 4, 5, 6), (6, 7, 10, 11, 14, 15, 18, 19, 22), (7, 8, 9, 10), (11, 12, 13, 14), (15, 16, 17, 18), (19, 20, 21, 22)]
    M = Matrix.Translation((-0.15, 0, 0.0)) @ tilt(-7, 'Y')
    P3 = lambda M, u, w, y: tuple(M @ Vector((u, y, w)))
    v = [P3(M, x, z, -0.026) for x, z in hand] + [P3(M, x * 1.12, z * 1.06, 0.0) for x, z in hand]
    p.m.add(v, fan, white, smooth=False, hint=(0, -1, 0))
    p.m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], white, smooth=False, hint=lambda c: Vector((c.x + 0.15, 0, c.z)))
    N = Matrix.Translation((0.15, 0, 0.0)) @ tilt(6, 'Y') @ Matrix.Diagonal((-1, 1, 1, 1))
    p.m.tube([(P3(N, x, z, -0.012), 0.0105) for x, z in hand + hand[:1]], red, n=5)
    p.at('look', (0, 0, 0), (0, -0.8, -1.35))


@piece('towelRail', 1.2, 0.3)
def _(p):  # a rail on two posts, four hooks, one towel
    for x in (-0.55, 0.55):
        p.w((x - 0.035, -0.035, 0), (x + 0.035, 0.035, 1.5), OLD)
        p.w((x - 0.04, -0.15, 0), (x + 0.04, 0.15, 0.05), DARK)
    p.w((-0.6, -0.03, 1.36), (0.6, 0.03, 1.44), MID)
    for k in range(4):
        x = -0.39 + 0.26 * k
        p.rope([(x, -0.02, 1.4), (x, -0.1, 1.39), (x, -0.115, 1.43)], 0.012, wood(PALE)['Y'], n=5)
    x, c = -0.13, cloth('#c9d2d6')
    n = 7
    top = [(x, -0.105, 1.41)] * n
    fold = lambda i, z, w: (x + w * (i / (n - 1) - 0.5), -0.1 - 0.028 * (i % 2), z)
    v = [fold(i, 1.41, 0.03) for i in range(n)] + [fold(i, 1.2, 0.2) for i in range(n)] + [fold(i, 0.72, 0.27) for i in range(n)]
    p.sheet(v, c, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(2) for i in range(n - 1)])
    v = [(a, b - 0.002, z) for a, b, z in (fold(i, zz, 0.262) for zz in (0.86, 0.81) for i in range(n))]
    p.sheet(v, cloth('#8f4a3c'), [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    p.stop((-0.6, -0.15, 0), (0.6, 0.15, 1.5))
    p.at('hand', (x, -0.1, 1.3), (x, -0.75, 0))


@piece('spyglassPost', 0.8, 0.8)
def _(p):  # a brass tube in a fork on a post, two pegs in the post at two heights: one for a grown eye, one for a small one
    p.w((-0.055, -0.055, 0), (0.055, 0.055, 1.16), OLD)
    for a in range(4):
        p.m.strut((0.3 * math.cos(a * math.pi / 2), 0.3 * math.sin(a * math.pi / 2), 0.02), (0.05 * math.cos(a * math.pi / 2), 0.05 * math.sin(a * math.pi / 2), 0.38), 0.045, 0.05, wood(DARK)['Z'])
    p.rope([(-0.07, 0, 1.36), (-0.065, 0, 1.24), (0, 0, 1.17), (0.065, 0, 1.24), (0.07, 0, 1.36)], 0.014, dot(IRON))
    M = Matrix.Translation((0, 0, 1.36)) @ tilt(96)
    for z0, z1, r, m in ((-0.36, -0.1, 0.03, BRASS()), (-0.14, 0.14, 0.038, flat('tubeLeather', '#5b3a2c')), (0.1, 0.4, 0.045, BRASS())):
        p.m.lathe([(0, z0), (r, z0), (r, z1), (0, z1)], m, n=11, M=M, sharp_rings=(1, 2))
    for z, r in ((-0.36, 0.037), (-0.12, 0.043), (0.12, 0.049), (0.38, 0.052)):
        p.m.lathe([(r * 0.9, z - 0.012), (r, z - 0.012), (r, z + 0.012), (r * 0.9, z + 0.012)], flat('gongDull', '#8a6a34'), n=11, M=M, loop=True)
    p.m.lathe([(0.036, 0.402), (0, 0.404)], HW.glass('#9fc0c8'), n=10, M=M, hint=(0, 1, 0))
    for x, z, c in ((1, 0.98, OLD), (1, 0.66, PALE)):
        p.rod((0.05, 0, z), (0.2, 0, z + 0.02), 0.018, hexcol=c)
    p.stop((-0.12, -0.12, 0), (0.12, 0.12, 1.2))
    p.at('eye', (0, -0.36, 1.32), (0, -0.62, 0), 0)


@piece('silkReel', 0.8, 0.6)
def _(p):  # a light wheel with nine arms on a low stand, a skein on it, a crank
    for y in (-0.2, 0.2):
        for s in (-1, 1):
            p.m.strut((s * 0.24, y, 0.03), (s * 0.02, y, 0.62), 0.035, 0.04, wood(MID)['Z'])
        p.w((-0.16, y - 0.02, 0.2), (0.16, y + 0.02, 0.24), MID)
    for x in (-0.24, 0.24):
        p.w((x - 0.025, -0.24, 0), (x + 0.025, 0.24, 0.05), OLD)
    p.rod((0, -0.33, 0.62), (0, 0.24, 0.62), 0.016, hexcol=PALE)
    p.rod((0, -0.32, 0.62), (0.1, -0.32, 0.56), 0.012, hexcol=PALE), p.rod((0.1, -0.31, 0.56), (0.1, -0.41, 0.56), 0.014, hexcol=PALE)
    p.m.lathe([(0.0, -0.15), (0.045, -0.15), (0.045, 0.15), (0.0, 0.15)], wood(MID)['Y'], n=9, M=Matrix.Translation((0, 0, 0.62)) @ tilt(90))
    tips = []
    for k in range(9):
        a = 2 * math.pi * k / 9 + 0.17
        for y in (-0.11, 0.11):
            p.rod((0.03 * math.cos(a), y, 0.62 + 0.03 * math.sin(a)), (0.31 * math.cos(a), y, 0.62 + 0.31 * math.sin(a)), 0.0085, hexcol=PALE, n=4)
        p.rod((0.31 * math.cos(a), -0.14, 0.62 + 0.31 * math.sin(a)), (0.31 * math.cos(a), 0.14, 0.62 + 0.31 * math.sin(a)), 0.01, hexcol=PALE, n=4)
        tips.append((0.322 * math.cos(a), 0.62 + 0.322 * math.sin(a)))
    silk = cloth('#e9dfc4')
    for y in (-0.05, 0.0, 0.05):
        p.m.tube([((x, y, z), 0.017) for x, z in tips + tips[:1]], silk, n=5)
    p.rope([(tips[2][0], 0.05, tips[2][1]), (tips[2][0] - 0.02, 0.06, 0.55), (-0.02, 0.1, 0.34)], 0.004, silk)
    p.stop((-0.28, -0.25, 0), (0.28, 0.25, 0.95))
    p.at('hand', (0.1, -0.38, 0.56), (0.05, -0.85, 0))


@piece('bridgeCramp', 1.2, 1.0)
def _(p):  # two paving stones, a crack, and an iron staple half a metre long let in across it
    st = P.stone(0.6, 0.5, hexcol='#8a8880')
    p.b((-0.6, -0.5, -0.1), (-0.008, 0.5, 0.02), st), p.b((0.008, -0.5, -0.1), (0.6, 0.5, 0.02), st)
    p.b((-0.01, -0.5, -0.1), (0.01, 0.5, 0.005), dot('#2a2622'))
    lead = flat('leadGrey', '#6f7478')
    p.b((-0.27, -0.045, 0.018), (0.27, 0.045, 0.0225), lead)
    p.b((-0.25, -0.022, 0.02), (0.25, 0.022, 0.046), flat('cageIron', '#4a4845'))
    for s in (-1, 1):
        p.m.lathe([(0.042, 0), (0.038, 0.03), (0.015, 0.04), (0, 0.04)], flat('cageIron', '#4a4845'), n=9, M=T(s * 0.25, 0, 0.018))
    p.at('look', (0, 0, 0.04), (0, -0.95, 0.02))


@piece('roofMended', 2.4, 1.6)
def _(p):  # a patch of newer clay tiles for an old roof: it slopes 28 degrees down toward -y, z 0 is its lower edge, its underside is flat to the slope
    M = Matrix.Translation((0, -0.8, 0)) @ tilt(28)
    q = lambda x, y, z: tuple(M @ Vector((x, y, z)))
    tones = ('#a5644c', '#b06f52', '#9a5a46')
    p.m.add([q(-1.18, 0.0, 0), q(1.18, 0.0, 0), q(1.18, 1.75, 0), q(-1.18, 1.75, 0), q(-1.18, 0, 0.035), q(1.18, 0, 0.035), q(1.18, 1.75, 0.035), q(-1.18, 1.75, 0.035)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], flat('oldTileBed', '#7d6a58'), smooth=False)
    rows, cols = (5, 10) if p.lod < 2 else (1, 10)
    for i in range(cols):
        x = -1.05 + 0.234 * i
        for j in range(rows):
            y0, y1 = 1.75 * j / rows - 0.02, 1.75 * (j + 1) / rows + 0.03
            up = 0.012
            arch = [(-0.085, 0.035), (-0.06, 0.09), (0, 0.112), (0.06, 0.09), (0.085, 0.035)]
            v = [q(x + a, y0, b + up) for a, b in arch] + [q(x + a * 0.9, y1, b * 0.92) for a, b in arch]
            p.m.add(v, [(k, k + 1, 6 + k, 5 + k) for k in range(4)] + [(0, 1, 2, 3, 4)], flat('tile' + tones[(i * 3 + j * 2) % 3].lstrip('#'), tones[(i * 3 + j * 2) % 3]), smooth=False, hint=lambda c, X=x: Vector((c.x - X, -0.6, 1.0)))
    p.at('look', (0, -0.4, 0.4), (0, -1.6, 0))


@piece('trackSand', 6.0, 2.0)
def _(p):  # a raked strip of sand between two boards; smooth in its middle, where prints are laid
    sand, line = flat('sandRaked', '#cdb98a', bands=True), flat('sandLine', '#b5a070')
    p.b((-3.0, -0.92, -0.05), (3.0, 0.92, 0.04), sand)
    for y in (-0.96, 0.96):
        p.w((-3.0, y - 0.04, -0.05), (3.0, y + 0.04, 0.09), OLD)
    for x in (-2.97, 2.97):
        p.w((x - 0.03, -0.92, -0.05), (x + 0.03, 0.92, 0.08), OLD)
    for s in (-1, 1):
        for k in range(4):
            y = s * (0.46 + 0.12 * k)
            p.m.add([(-2.9, y - 0.02, 0.042), (2.9, y - 0.02, 0.042), (2.9, y, 0.06), (-2.9, y, 0.06), (2.9, y + 0.02, 0.042), (-2.9, y + 0.02, 0.042)], [(0, 1, 2, 3), (3, 2, 4, 5)], line, smooth=False, hint=(0, 0, 1))
    p.rod((2.2, -0.75, 0.09), (3.0 - 0.15, 0.55, 0.11), 0.016, hexcol=PALE)
    p.w((1.95, -0.85, 0.05), (2.42, -0.79, 0.1), OLD, T(0, 0))
    p.at('prints', (0, 0, 0.045), (0, -1.35, 0))


@piece('doorNoNails', 1.7, 1.2)
def _(p):  # one of the sealed doors, standing open: a frame, the leaf swung in, the nail holes empty all round its edge and the frame's
    for x in (-0.62, 0.62):
        p.w((x - 0.07, -0.08, 0), (x + 0.07, 0.08, 2.15), OLD, stop=True)
    p.w((-0.78, -0.09, 2.15), (0.78, 0.09, 2.3), OLD)
    p.w((-0.55, -0.08, 0), (0.55, 0.08, 0.07), DARK)
    M = T(-0.55, 0.03, 0.07, 50)
    for k in range(4):
        p.b((0.27 * k, -0.025, 0), (0.27 * k + 0.262, 0.025, 2.05), wood((MID, OLD)[k % 2])['Z'], M)
    for z in (0.3, 1.7):
        p.b((0.02, -0.05, z), (1.05, -0.025, z + 0.1), wood(DARK)['X'], M)
    hole = dot('#1e1a17')
    for k in range(9):
        z = 0.2 + 0.23 * k
        for x in (-0.62, 0.62):
            p.b((x - 0.012, -0.0835, z - 0.012), (x + 0.012, -0.0795, z + 0.012), hole)
        p.b((1.02, -0.0275, z - 0.1), (1.045, -0.0245, z - 0.075), hole, M)
        p.b((1.02, 0.0245, z - 0.1), (1.045, 0.0275, z - 0.075), hole, M)
    for k in range(6):  # the nails, in a heap on the sill's end
        x = 0.42 + 0.02 * k
        p.rod((x, -0.06 + 0.015 * k, 0.075 + 0.004 * k), (x - 0.07, -0.05 + 0.013 * k, 0.078 + 0.004 * k), 0.005, dot(IRON), n=4)
    p.stop((-0.58, 0.05, 0.07), (-0.2, 0.5, 2.1)), p.stop((-0.2, 0.45, 0.07), (0.16, 0.88, 2.1))
    p.stop((-0.78, -0.09, 2.15), (0.78, 0.09, 2.3))
    p.at('door', (0.2, 0, 1.0), (0.2, -0.8, 0))


@piece('stoneCupLarge', 0.7, 0.6)
def _(p):  # a cup hollowed out of a field stone, purple inside from years of the same wine
    n = 12
    ph = [p.rnd.uniform(0.9, 1.08) for _ in range(n)]
    out_ = [(0.2, 0.0), (0.3, 0.1), (0.31, 0.25), (0.26, 0.38), (0.215, 0.4)]
    in_ = [(0.215, 0.4), (0.2, 0.36), (0.16, 0.2), (0.0, 0.16)]
    st, wine = flat('stepStone', '#8a877c', bands=True), flat('wineStain', '#6b3f5a')
    ring = lambda pr: [(r * ph[i] * math.cos(2 * math.pi * i / n), 0.86 * r * ph[i] * math.sin(2 * math.pi * i / n), z) for r, z in pr for i in range(n)]
    v = ring(out_)
    p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)], st, smooth=False, hint=lambda c: Vector((c.x, c.y, c.z - 0.2)))
    v = ring(in_)
    p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)], wine, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0.25)))
    p.m.lathe([(0.17, 0.25), (0, 0.25)], flat('wineDark', '#4a2440'), n=12, M=Matrix.Diagonal((1, 0.86, 1, 1)), hint=(0, 0, 1))
    p.stop((-0.29, -0.25, 0), (0.29, 0.25, 0.4))
    p.at('hand', (0, 0, 0.4), (0, -0.75, 0))


@piece('ribbonBlue', 1.6, 0.3)
def _(p):  # a flag pole with one long blue ribbon standing out along +x
    p.rod((-0.7, 0, 0), (-0.7, 0, 3.0), 0.03, hexcol=PALE, n=8)
    p.ball((-0.7, 0, 3.02), 0.045, BRASS(), n=7)
    for k in range(3):
        p.boulder((-0.7 + 0.13 * math.cos(2.1 * k), 0.13 * math.sin(2.1 * k), 0.0), (0.11, 0.1, 0.1), n=6)
    c, n = cloth('#3f6fa8'), 13
    for z0, long, w in ((2.86, 1.45, 0.11), (2.78, 1.05, 0.08)):
        v = [(-0.69 + long * i / (n - 1), 0.1 * math.sin(i * 0.9 + z0) * (i / (n - 1)) ** 0.6, z0 - 0.22 * (i / (n - 1)) ** 2 + 0.05 * math.sin(i * 0.8) + s * w * (1 - 0.3 * i / n)) for s in (0, -1) for i in range(n)]
        p.sheet(v, c, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    p.stop((-0.78, -0.08, 0), (-0.62, 0.08, 3.0))
    p.at('look', (0, 0, 2.7), (0, -1.0, 0))


@piece('poleSlips', 2.4, 0.3)
def _(p):  # a robe pole on two crotched sticks, four narrow blank slips of paper tied to it
    for x in (-1.05, 1.05):
        p.rod((x, 0, 0), (x, 0, 1.62), 0.028, hexcol=OLD)
        for s in (-1, 1):
            p.rod((x, 0, 1.56), (x, s * 0.08, 1.74), 0.02, hexcol=OLD, n=5)
    p.rod((-1.2, 0, 1.66), (1.2, 0, 1.66), 0.028, dot(CANE), n=8)
    pap = flat('sheete2d8bf', PAPER)
    for k in range(4):
        x = -0.72 + 0.48 * k
        a = 0.03 * (-1) ** k
        p.rope([(x, -0.03, 1.69), (x, 0.03, 1.69), (x, 0.03, 1.62), (x, -0.035, 1.6)], 0.005, cloth('#8f3a30'))
        p.sheet([(x - 0.035, -0.036, 1.61), (x + 0.035, -0.036, 1.61), (x + 0.035 + a, -0.06, 1.4), (x + 0.035 + a * 0.4, -0.036, 1.2), (x - 0.035 + a * 0.4, -0.036, 1.2), (x - 0.035 + a, -0.06, 1.4)], pap, [(0, 1, 2, 5), (5, 2, 3, 4)])
    for x in (-1.05, 1.05):
        p.stop((x - 0.05, -0.05, 0), (x + 0.05, 0.05, 1.7))
    p.at('sign', (0, -0.04, 1.4), (0, -0.85, 0))


@piece('wallPegs', 0.9, 0.18, wall=True)
def _(p):  # a short board with five pegs, one of them new; z 0 is the board's middle
    p.w((-0.45, -0.03, -0.07), (0.45, 0.0, 0.07), OLD)
    for k in range(5):
        new = k == 3
        x = -0.34 + 0.17 * k
        p.rod((x, -0.02, 0.0), (x, -0.14, 0.03), 0.013, hexcol='#d8bb84' if new else DARK, n=7)
        p.ball((x, -0.142, 0.031), 0.019, wood('#d8bb84' if new else DARK)['Y'], n=7, rings=5)
    for x in (-0.42, 0.42):
        p.ball((x, -0.03, 0.03), 0.009, dot(IRON), n=5, rings=3)
    p.at('hand', (0.17, -0.12, 0.03), (0.17, -0.75, -1.4))


@piece('iceSeal', 3.0, 0.3)
def _(p):  # a seal undone: nine fine blue threads hanging loose from two posts' heads, their ends curling on the ground
    ice, dim = flat('lanternPaperbfe6f2', '#bfe6f2'), flat('iceThread', '#7fb4cc')
    for s in (-1, 1):
        for k in range(5 if s < 0 else 4):
            y, z = -0.1 + 0.05 * k, 2.5 - 0.3 * k
            x = s * 1.42
            p.rope([(x, y, z), (x - s * (0.06 + 0.03 * k), y - 0.02, z * 0.7), (x - s * (0.03 + 0.05 * k), y + 0.02, z * 0.35), (x - s * (0.12 + 0.05 * k), y, 0.04), (x - s * (0.26 + 0.07 * k), y - 0.05, 0.012), (x - s * (0.24 + 0.07 * k), y - 0.12, 0.012)], 0.0065, ice if k % 2 else dim, n=4)
            p.m.lathe([(0, 0.05), (0.022, 0), (0, -0.05)], ice, n=5, M=T(x, y, z), smooth=False)
    p.at('look', (0, 0, 1.2), (0, -1.0, 0))


@piece('paperStrip', 0.16, 0.05, wall=True)
def _(p):  # one narrow blank strip, pinned at its top, its foot curling off the wall; z 0 is its middle
    v = [(-0.045, -0.006, 0.2), (0.045, -0.006, 0.2), (0.045, -0.01, -0.12), (-0.045, -0.01, -0.12), (0.045, -0.04, -0.2), (-0.045, -0.034, -0.2)]
    p.sheet(v, flat('sheete2d8bf', PAPER), [(0, 1, 2, 3), (3, 2, 4, 5)])
    p.ball((0, -0.01, 0.18), 0.012, BRASS(), n=6, rings=4)
    p.at('sign', (0, -0.01, 0.0), (0, -0.7, -0.9))


@piece('redRibbon', 0.6, 0.6)
def _(p):  # a ribbon to go round a cow's neck: a ring as wide as that, tilted, the bow toward -y; z 0 is the ring's middle
    c = cloth('#b03a34')
    n = 18 if p.lod == 0 else 9
    M = tilt(-18)
    ring = [tuple(M @ Vector((0.27 * math.cos(2 * math.pi * i / n), 0.27 * math.sin(2 * math.pi * i / n), z))) for z in (0.03, -0.03) for i in range(n)]
    p.sheet(ring, c, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    _bow(p, tuple(M @ Vector((0, -0.28, 0))), 0.15, c)


@piece('supperBowl', 0.4, 0.4)
def _(p):  # a bowl of rice and greens left on a step, sticks across it, a second bowl turned over it halfway against the flies
    blue = flat('bowl5f7f96', '#5f7f96')
    p.bowl((0, 0, 0), 0.125, blue, n=14, deep=0.62)
    p.ball((0, 0, 0.08), 0.094, flat('rice', '#ece6d6'), n=9, squash=(1, 1, 0.42), rings=5)
    for k in range(5):
        a = 0.6 * k + 2.6
        p.m.tube([((0.02 * math.cos(a), 0.02 * math.sin(a), 0.112), 0.012), ((0.085 * math.cos(a), 0.085 * math.sin(a), 0.102), 0.014)], dot(('#5f8a4a', '#7f9f52')[k % 2]), n=5, cap_start=True, cap_end=True)
    p.b((0.02, -0.06, 0.1), (0.07, -0.015, 0.128), dot('#b07a4a'))
    for d in (-0.012, 0.012):
        p.rod((-0.15, -0.08 + d, 0.105), (0.15, 0.03 + d * 2, 0.112), 0.004, hexcol=RED, n=4)
    p.at('hand', (0, 0, 0.1), (0, -0.65, -0.1))


@piece('wtNoticeBoard', 0.9, 0.3)
def _(p):  # a narrow board on one post for a guest's strip: seven strips pegged in a row, the last still blank and paler
    p.w((-0.05, -0.02, 0), (0.05, 0.08, 1.9), OLD)
    p.boulder((0.0, 0.03, 0.0), (0.2, 0.14, 0.11), n=7)
    p.w((-0.42, -0.05, 0.98), (0.42, -0.02, 1.62), MID)
    p.w((-0.46, -0.12, 1.66), (0.46, 0.1, 1.7), DARK)
    p.m.strut((-0.4, -0.03, 1.62), (-0.4, -0.03, 1.66), 0.04, 0.04, wood(OLD)['Z']), p.m.strut((0.4, -0.03, 1.62), (0.4, -0.03, 1.66), 0.04, 0.04, wood(OLD)['Z'])
    for k in range(7):
        x = -0.33 + 0.11 * k
        z = 1.02 + 0.02 * (k * 5 % 3)
        p.sheet([(x - 0.04, -0.055, 1.57), (x + 0.04, -0.055, 1.57), (x + 0.04, -0.06, z), (x - 0.04, -0.06, z)], flat('sheete2d8bf', PAPER) if k < 6 else flat('sheetNew', '#f0e9d8'))
        p.ball((x, -0.058, 1.555), 0.009, dot(IRON), n=5, rings=3)
        if k < 6:
            p.strokes(T(x, 0, 1.32), 0.045, 0.42, 7, k, y=-0.061)
    p.stop((-0.42, -0.08, 0.95), (0.42, 0.08, 1.7)), p.stop((-0.08, -0.04, 0), (0.08, 0.1, 0.95))
    p.at('sign', (0, -0.06, 1.3), (0, -0.75, 0))


@piece('chalkLines', 8.4, 7.2)
def _(p):  # a house's floor drawn out in chalk on what is left of its paving: four rooms, a gap for each door, the front door at -y
    chalk = flat('chalkWhite', '#dcdcd4')
    for k in range(26 if p.lod == 0 else 14):
        x, y, s = p.rnd.uniform(-3.7, 3.7), p.rnd.uniform(-3.1, 3.1), p.rnd.uniform(0.32, 0.5)
        p.b((-s, -s * 0.7, -0.06), (s, s * 0.7, 0.012), flat(('kerbGrey', 'kerbTop')[k % 2], ('#8f9698', '#8f8576')[k % 2]), T(x, y, 0.0003 * k, (k % 3 - 1) * 4))
    X, Y = 4.0, 3.4
    runs = [((-X, -Y), (0.6, -Y)), ((1.8, -Y), (X, -Y)), ((X, -Y), (X, Y)), ((X, Y), (-X, Y)), ((-X, Y), (-X, -Y)),
            ((-0.4, -Y), (-0.4, -2.0)), ((-0.4, -0.95), (-0.4, 1.6)), ((-0.4, 2.65), (-0.4, Y)), ((-X, 0.2), (-2.6, 0.2)), ((-1.55, 0.2), (1.6, 0.2)), ((2.65, 0.2), (X, 0.2))]
    for a, b in runs:
        long = math.dist(a, b)
        n = max(1, round(long / (0.75 if p.lod == 0 else 3)))
        d = ((b[0] - a[0]) / long, (b[1] - a[1]) / long)
        for i in range(n):  # drawn by hand, stroke after stroke
            t0, t1 = long * i / n - 0.02, long * (i + 0.97) / n
            o0, o1 = p.rnd.uniform(-0.02, 0.02), p.rnd.uniform(-0.02, 0.02)
            q = lambda t, o, w: (a[0] + d[0] * t - d[1] * (o + w), a[1] + d[1] * t + d[0] * (o + w), 0.024)
            p.m.add([q(t0, o0, -0.022), q(t1, o1, -0.026), q(t1, o1, 0.026), q(t0, o0, 0.022)], [(0, 1, 2, 3)], chalk, smooth=False, hint=(0, 0, 1))
    for name, x, y in (('roomA', -2.2, -1.6), ('roomB', 1.8, -1.6), ('roomC', -2.2, 1.8), ('roomD', 1.8, 1.8)):
        p.at(name, (x, y, 0.02), (x, y, 0.02))
    p.at('door', (1.2, -3.4, 0.02), (1.2, -4.1, 0))


@piece('signHooks', 3.4, 0.5)
def _(p):  # a low wall with seven signs cut into it, each a shape and no letter, under each a hole where its hook was: five high, two low
    st, cut, hole = P.stone(0.6, 0.3, hexcol='#8a877c'), flat('signCut', '#4a4842'), dot('#1e1a17')
    p.b((-1.65, -0.16, 0), (1.65, 0.16, 1.25), st, stop=True)
    p.b((-1.7, -0.2, 1.25), (1.7, 0.2, 1.33), flat('kerbTop', '#8f8576'))
    y = -0.163
    ring = lambda x, z, r: p.m.lathe([(r, 0), (r - 0.018, 0)], cut, n=14, M=Matrix.Translation((x, y, z)) @ tilt(90), hint=(0, -1, 0))
    bar = lambda x0, z0, x1, z1: p.b((x0, y - 0.001, z0), (x1, -0.158, z1), cut)
    for k in range(7):
        x = -1.38 + 0.46 * k
        z = 0.98 if k < 5 else 0.62
        if k == 0: ring(x, z, 0.085)
        elif k == 1: [bar(x - 0.08, z - 0.05 + 0.05 * j, x + 0.08, z - 0.032 + 0.05 * j) for j in range(3)]
        elif k == 2: [p.m.add([(x + a, y, z - 0.08), (x + a + 0.022, y, z - 0.08), (x + 0.011, y, z + 0.08), (x - 0.011, y, z + 0.08)], [(0, 1, 2, 3)], cut, smooth=False, hint=(0, -1, 0)) for a in (-0.1, 0.078)]
        elif k == 3: bar(x - 0.08, z - 0.009, x + 0.08, z + 0.009), bar(x - 0.009, z - 0.08, x + 0.009, z + 0.08)
        elif k == 4: ring(x - 0.045, z, 0.05), ring(x + 0.045, z, 0.05)
        elif k == 5: [bar(x + a, z - 0.07, x + a + 0.018, z + 0.07) for a in (-0.07, -0.009, 0.052)]
        else: ring(x, z, 0.085), p.disc((x, y + 0.003, z), 0.022, 0.008, cut, 'Y', n=8)
        p.disc((x, y + 0.004, z - 0.19), 0.02, 0.008, hole, 'Y', n=8)
        p.m.lathe([(0.02, 0), (0.034, 0)], flat('rustStain', '#8a4a2c'), n=8, M=Matrix.Translation((x, y + 0.001, z - 0.19)) @ tilt(90), hint=(0, -1, 0))
        p.at(f'sign{k}', (x, y, z), (x, -0.95, 0))


@piece('hookWall', 2.6, 0.45)
def _(p):  # a board wall behind a drawn curtain: twelve hooks in the dark with what may be borrowed: lamps, a coil, a cloak, a hammer, two hooks empty
    p.b((-1.25, 0.12, 0), (1.25, 0.18, 2.1), P.planked('#5f4a38', 0.21))
    p.w((-1.3, 0.1, 0), (-1.2, 0.2, 2.2), DARK), p.w((1.2, 0.1, 0), (1.3, 0.2, 2.2), DARK)
    for z in (1.72, 1.02):
        p.w((-1.2, 0.09, z - 0.05), (1.2, 0.13, z + 0.05), OLD)
        for k in range(6):
            x = -0.92 + 0.37 * k
            p.rope([(x, 0.1, z), (x, -0.0, z - 0.01), (x, -0.02, z + 0.05)], 0.011, dot(IRON))
    top = lambda k, z=1.72: (-0.92 + 0.37 * k, -0.005, z)
    for k in (0, 3):
        P.lantern(p.m, top(k), r=0.1, paper=LAMP if k else PAPER)
    x, _y, z = top(1); p.coil((x, -0.005, z - 0.17), 0.14, turns=3, axis='Y')
    x, _y, z = top(2)
    p.rod((x, -0.0, z - 0.42), (x, -0.0, z + 0.0), 0.014, hexcol=PALE), p.b((x - 0.085, -0.03, z - 0.03), (x + 0.075, 0.03, z + 0.03), dot(IRON))
    x, _y, z = top(5)
    n = 6
    v = [(x + w * (i / (n - 1) - 0.5), yy + 0.03 * (i % 2), zz) for zz, w, yy in ((z, 0.05, -0.02), (z - 0.12, 0.26, -0.03), (z - 0.95, 0.36, -0.04)) for i in range(n)]
    p.sheet(v, cloth('#3f5873'), [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(2) for i in range(n - 1)])
    x, _y, z = top(0, 1.02); p.disc((x, 0.03, z - 0.14), 0.15, 0.025, flat('wickerc9a55c', '#c9a55c'), 'Y', n=14)
    x, _y, z = top(1, 1.02); p.turn((x, 0.0, z - 0.3), [(0, 0), (0.07, 0.02), (0.09, 0.12), (0.03, 0.24), (0.04, 0.28), (0, 0.28)], cloth('#8f4a3c'), n=9)
    x, _y, z = top(3, 1.02); p.rod((x - 0.02, 0.0, z - 0.7), (x, 0.0, z + 0.02), 0.013, hexcol=PALE), p.b((x - 0.11, -0.012, z - 0.72), (x + 0.07, 0.012, z - 0.55), flat('blade', '#b9c0c2'))
    p.stop((-1.3, -0.08, 0), (1.3, 0.2, 2.2))
    p.at('hand', (0, 0.0, 1.5), (0, -0.8, 0))


@piece('iceFall', 4.0, 3.4)
def _(p):  # a stream that has frozen as it fell, 4.6 m: hanging ice between two shoulders of rock, a line of cut steps up its middle to a flat top
    ice, deep, pale, rock = flat('iceCut', '#b9d2da'), flat('iceDeep', '#86aebd', bands=True), flat('iceStar', '#e6f1f2'), flat('fallRock', '#6f7374', bands=True)
    n, front = 16, lambda x, z: -1.35 + 0.42 * z + 0.22 * math.cos(2.6 * x) * (1 - z / 9)
    zs = [-0.2, 0.9, 2.0, 3.1, 4.1, 4.6]
    xs = [-1.45 + 2.9 * i / (n - 1) for i in range(n)]
    v = [(x, front(x, z) + (0.09 if i % 2 else -0.05) + (0.35 if z == 4.6 else 0), z) for z in zs for i, x in enumerate(xs)]
    for j in range(len(zs) - 1):
        p.m.add(v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for i in range(n - 1)], (deep, ice, deep, ice, pale)[j], smooth=False, hint=(0, -1, 0.3))
    p.m.add([v[(len(zs) - 1) * n + i] for i in range(n)] + [(1.45, 1.7, 4.62), (-1.45, 1.7, 4.62)], [tuple(range(n + 2))], pale, smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):
        for k, (y, z, a, c, h) in enumerate(((-0.7, 0, 0.75, 0.95, 2.3), (0.15, 0, 0.8, 1.0, 3.9), (1.0, 0, 0.8, 0.8, 5.0))):
            p.boulder((s * (1.6 + 0.1 * k), y, z - 0.1), (a, c, h), rock, n=8)
    for k in range(13):  # icicles from the lip
        x = -1.3 + 0.217 * k
        if abs(x) < 0.42: continue
        long = 0.5 + 0.35 * ((k * 5) % 4)
        yy = front(x, 4.1) - 0.02
        p.m.tube([((x, yy, 4.15), 0.07), ((x, yy - 0.05, 4.15 - long * 0.5), 0.045), ((x, yy - 0.08, 4.15 - long), 0.006)], ice, n=6, cap_start=True)
    steps = 15
    for k in range(steps):  # cut steps, white where the axe went in
        z = 4.62 * (k + 1) / steps
        y = -1.95 + 0.17 * k
        p.b((-0.4, y, -0.15 if k < 4 else z - 0.7), (0.4, y + 0.6, z - 0.02), ice), p.b((-0.36, y, z - 0.02), (0.36, y + 0.17, z), pale)
    p.cols.append(((-0.42, -2.1, 0), (0.42, 0.6, 4.62), 'ramp'))
    p.stop((-2.2, -1.2, 0), (-0.42, 1.6, 4.4)), p.stop((0.42, -1.2, 0), (2.2, 1.6, 4.4)), p.stop((-1.45, 0.6, 0), (1.45, 1.7, 4.62))
    p.at('foot', (0, -1.7, 0.4), (0, -2.5, 0)), p.at('top', (0, 1.1, 4.62), (0, 1.1, 4.62))


@piece('brineTubPan', 2.6, 1.2)
def _(p):  # a tub of brine with a dipper, and beside it a flat iron pan over a slow fire with a crust of salt in it, a wooden rake across
    p.m.lathe([(0, 0), (0.4, 0), (0.46, 0.62), (0.42, 0.62), (0.37, 0.06), (0, 0.06)], wood(MID)['Z'], n=16, M=T(-0.78, 0), sharp_rings=(1, 2, 3))
    for z, r in ((0.12, 0.412), (0.5, 0.451)):
        p.m.lathe([(r - 0.004, z - 0.02), (r + 0.01, z - 0.02), (r + 0.013, z + 0.02), (r, z + 0.02)], dot(ROPE), n=16, M=T(-0.78, 0), loop=True)
    p.m.lathe([(0.415, 0.52), (0, 0.52)], flat('brine', '#7f9a9a'), n=16, M=T(-0.78, 0), hint=(0, 0, 1))
    p.rod((-0.6, 0.1, 0.5), (-0.42, 0.35, 0.95), 0.014, hexcol=PALE), p.bowl((-0.63, 0.06, 0.47), 0.075, wood(PALE)['Z'], n=9)
    for x in (0.02, 1.12):
        p.b((x, -0.45, 0), (x + 0.14, 0.45, 0.4), P.stone(0.26, 0.13, hexcol='#8a6a58'))
    p.b((0.16, 0.33, 0), (1.12, 0.45, 0.4), P.stone(0.26, 0.13, hexcol='#8a6a58'))
    p.b((0.2, -0.3, 0), (1.08, 0.25, 0.07), HW.coals())
    fe = flat('cageIron', '#4a4845')
    p.b((0.0, -0.5, 0.4), (1.28, 0.5, 0.425), fe)
    for lo, hi in (((0, -0.5, 0.425), (1.28, -0.47, 0.52)), ((0, 0.47, 0.425), (1.28, 0.5, 0.52)), ((0, -0.47, 0.425), (0.03, 0.47, 0.52)), ((1.25, -0.47, 0.425), (1.28, 0.47, 0.52))):
        p.b(lo, hi, fe)
    p.b((0.03, -0.47, 0.425), (1.25, 0.47, 0.455), flat('brine', '#7f9a9a'))
    n = 12
    p.m.add([(0.82 + 0.36 * math.cos(2 * math.pi * i / n) * (1 + 0.08 * (i % 3)), 0.02 + 0.36 * math.sin(2 * math.pi * i / n), 0.458) for i in range(n)] + [(0.82, 0.02, 0.53)], [(i, (i + 1) % n, n) for i in range(n)], flat('salte9e6de', '#e9e6de'), smooth=False, hint=(0, 0, 1))
    p.rod((0.3, 0.62, 0.62), (0.45, -0.1, 0.5), 0.014, hexcol=PALE), p.w((0.3, -0.13, 0.455), (0.6, -0.08, 0.53), OLD)
    p.stop((-1.22, -0.44, 0), (-0.34, 0.44, 0.62)), p.stop((0, -0.5, 0), (1.28, 0.5, 0.52))
    p.at('hand', (-0.7, -0.2, 0.6), (-0.7, -1.05, 0)), p.at('pan', (0.7, -0.2, 0.5), (0.7, -1.1, 0)), p.at('smoke', (0.65, 0, 0.6))


BUILDINGS = PIECES
