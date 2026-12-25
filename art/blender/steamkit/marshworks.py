"""What the Blackwind Marsh's second layer still missed (docs/world-plan/improve/record/blackwindMarsh.json): a drift in the peat, a drying stove,
bunks, baths, a door with eleven locks. A set of its own (`--set marshworks`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
BRASS = lambda: flat('lockBrass', BRONZE)


def _bank(p, half, deep, high, mat, turf, mouth=None, front=0.0, n=9):
    """A bank of earth behind y = `front`, its face steep, its back running down to the ground; `mouth` (x0, x1, top) is left open."""
    xs = [-half + 2 * half * i / (n - 1) for i in range(n)]
    if mouth:
        xs = sorted([x for x in xs if not mouth[0] - 0.1 < x < mouth[1] + 0.1] + [mouth[0], mouth[1]])
    top = lambda x: high * (1 - 0.55 * (abs(x) / half) ** 2.2) * (1 + 0.04 * math.sin(5 * x))
    fy = lambda x: front + 0.35 * (abs(x) / half) ** 2 + 0.05 * math.sin(7 * x)
    v, k = [], len(xs)
    for x in xs:
        v += [(x, fy(x), -0.2), (x, fy(x) + 0.22, top(x)), (x * 1.02, fy(x) + deep * 0.5, top(x) * 0.96), (x * 0.96, fy(x) + deep, -0.2)]
    for i in range(k - 1):
        a, b = 4 * i, 4 * (i + 1)
        if mouth and abs(xs[i] - mouth[0]) < 1e-6:
            h = len(v)
            v += [(mouth[0], fy(mouth[0]) + 0.22 * mouth[2] / top(mouth[0]), mouth[2]), (mouth[1], fy(mouth[1]) + 0.22 * mouth[2] / top(mouth[1]), mouth[2])]
            p.m.add(v, [(h, h + 1, b + 1, a + 1)], mat, smooth=False, hint=(0, -1, 0.2))
        else:
            p.m.add(v, [(a, b, b + 1, a + 1)], mat, smooth=False, hint=(0, -1, 0.2))
        p.m.add(v, [(a + 1, b + 1, b + 2, a + 2)], turf, smooth=False, hint=(0, 0, 1))
        p.m.add(v, [(a + 2, b + 2, b + 3, a + 3)], turf, smooth=False, hint=(0, 1, 1))
    for i, s in ((0, -1), (k - 1, 1)):
        a = 4 * i
        p.m.add(v, [(a, a + 1, a + 2, a + 3)], turf, smooth=False, hint=(s, 0, 0.1))
    return top


def _drift(p, done):
    """A low propped opening in a peat bank: four pairs of props, a lamp, a stool. Begun: two pairs stand and two lie outside."""
    peat, turf, dark = flat('peatFace', '#4f3f33', bands=True), flat('peatTurf', '#6f7448', bands=True), flat('peatDark', '#2c241e')
    x0, x1, top = -0.62, 0.62, 1.42
    _bank(p, 2.6, 3.6, 2.1, peat, turf, (x0, x1, top), -1.0)
    long = 2.6 if done else 1.35
    a, b = -0.85, -1.0 + long
    v = [(x, y, z) for y in (a, b) for x, z in ((x0, 0), (x1, 0), (x1, top), (x0, top))]
    p.m.add(v, [(0, 1, 5, 4)], dark, smooth=False, hint=(0, 0, 1)), p.m.add(v, [(1, 2, 6, 5)], peat, smooth=False, hint=(-1, 0, 0)), p.m.add(v, [(3, 0, 4, 7)], peat, smooth=False, hint=(1, 0, 0))
    p.m.add(v, [(2, 3, 7, 6)], dark, smooth=False, hint=(0, 0, -1)), p.m.add(v, [(4, 5, 6, 7)], peat if not done else dark, smooth=False, hint=(0, -1, 0))
    ys = [-0.95 + 0.7 * k for k in range(4 if done else 2)]
    for y in ys:
        for s in (-1, 1):
            p.m.strut((s * 0.54, y, 0), (s * 0.48, y, top - 0.1), 0.12, 0.12, wood(OLD)['Z'])
        p.w((-0.66, y - 0.07, top - 0.13), (0.66, y + 0.07, top), DARK)
    if not done:
        for k in range(4):
            p.rod((1.1 + 0.16 * (k % 2), -1.6 + 0.1 * k, 0.07 + 0.12 * (k // 2)), (2.35, -1.75 + 0.14 * k, 0.07 + 0.12 * (k // 2)), 0.06, hexcol=OLD, n=7)
        p.rod((-0.95, -1.3, 0.0), (-0.82, -0.99, 1.15), 0.018, hexcol=PALE), p.b((-0.86, -1.06, 1.12), (-0.78, -0.94, 1.17), dot(IRON)), p.rope([(-1.06, -1.0, 1.08), (-0.82, -1.0, 1.16), (-0.58, -1.0, 1.08)], 0.016, dot(IRON))
        p.boulder((-1.4, -1.35, 0), (0.42, 0.34, 0.3), dot('#3a2f27'), n=9), p.boulder((-1.0, -1.6, 0), (0.24, 0.2, 0.16), dot('#3a2f27'), n=8)
    else:
        p.boulder((-1.9, -1.45, 0), (0.62, 0.42, 0.46), dot('#6b4a35'), n=10)
        p.w((-0.25, -1.75, 0.0), (0.25, 0.9, 0.035), MID)
    P.lantern(p.m, (0.36, ys[0] - 0.12, top - 0.14), r=0.12, paper=LAMP)
    p.drum(1.05, -1.25 if done else -1.2, 0, 0.38, 0.17, wood(MID)['Z'], n=9)
    p.stop((-2.4, -0.85, -0.2), (x0, 1.9, 1.7)), p.stop((x1, -0.85, -0.2), (2.4, 1.9, 1.7)), p.stop((x0, -1.0 + long, 0), (x1, 1.9, 1.7)), p.stop((x0, -0.9, top), (x1, 1.9, 1.9))
    p.stop((0.9, -1.4, 0), (1.2, -1.05, 0.38))
    p.at('lamp', (0.36, ys[0] - 0.12, top - 0.3))
    p.at('sit', (1.05, -1.25, 0.38), (1.05, -1.75, 0), 0)
    p.at('drift', (0, -1.0 + long - 0.05, 0.7), (0, -1.0 + long - 0.85, 0.0 if not done else 0.035))


@piece('bogDriftMouth', 5.2, 4.8)
def _(p):
    _drift(p, False)


@piece('bogDriftMouthDone', 5.2, 4.8)
def _(p):
    _drift(p, True)


@piece('doorpostsNine', 1.8, 1.0)
def _(p):  # nine old doorposts leaning together under sacking, the notches of children's heights up each
    for k in range(9):
        x = -0.68 + 0.17 * k + 0.02 * (k % 2)
        tall = 1.76 + 0.11 * ((k * 5) % 4)
        foot, head = (x, -0.34 + 0.05 * (k % 3), 0), (0.55 * x + 0.05, 0.12, tall)
        p.m.strut(foot, head, 0.11, 0.1, wood((OLD, MID, DARK, '#8d7f6d')[k % 4])['Z'])
        for j in range(6 - k % 3):
            t = 0.3 + 0.075 * j + 0.012 * ((k * j) % 3)
            q = Vector(foot).lerp(Vector(head), t)
            p.b((q.x - 0.045, q.y - 0.062, q.z - 0.006), (q.x + 0.045, q.y - 0.05, q.z + 0.006), dot('#2a211b'))
    p.w((-0.85, 0.12, 0), (-0.73, 0.24, 1.62), DARK), p.w((0.73, 0.12, 0), (0.85, 0.24, 1.62), DARK), p.w((-0.85, 0.1, 1.55), (0.85, 0.24, 1.66), DARK)
    n = 9
    xs = [-0.8 + 1.6 * i / (n - 1) for i in range(n)]
    v = [(x, 0.36, 1.35 + 0.05 * (i % 2)) for i, x in enumerate(xs)] + [(x * 0.86, 0.17, 2.24 - 0.12 * abs(x) + 0.03 * (i % 2)) for i, x in enumerate(xs)] + [(x * 0.95, -0.14, 1.86 - 0.05 * (i % 3)) for i, x in enumerate(xs)] + [(x, -0.27, 1.5 - 0.09 * (i % 3)) for i, x in enumerate(xs)]
    p.sheet(v, cloth('#8d7a58'), [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(3) for i in range(n - 1)])
    p.stop((-0.85, -0.4, 0), (0.85, 0.3, 1.9))
    p.at('look', (0, -0.3, 0.9), (0, -1.05, 0))


@piece('atticRoofHatch', 2.2, 1.6)
def _(p):  # a hatch in a drowned roof: a slope of old tiles, a boarded lid standing half open on a stick, dark under it; z 0 is the water
    M = Matrix.Translation((0, -0.8, -0.1)) @ tilt(33)
    q = lambda x, y, z: tuple(M @ Vector((x, y, z)))
    bed = flat('oldTileBed', '#7d6a58')
    p.m.add([q(-1.1, 0, 0), q(1.1, 0, 0), q(1.1, 1.9, 0), q(-1.1, 1.9, 0), q(-1.1, 0, -0.08), q(1.1, 0, -0.08), q(1.1, 1.9, -0.08), q(-1.1, 1.9, -0.08)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], bed, smooth=False)
    for i in range(9):
        x = -0.98 + 0.245 * i
        for j in range(4 if p.lod < 2 else 1):
            y0, y1 = (0.475 * j - 0.02, 0.475 * (j + 1) + 0.02) if p.lod < 2 else (0, 1.9)
            if abs(x) < 0.42 and p.lod < 2 and j in (1, 2):
                continue
            v = [q(x + a, y0, b) for a, b in ((-0.1, 0), (-0.05, 0.07), (0.05, 0.07), (0.1, 0))] + [q(x + a * 0.9, y1, b * 0.8) for a, b in ((-0.1, 0), (-0.05, 0.07), (0.05, 0.07), (0.1, 0))]
            p.m.add(v, [(k, k + 1, 5 + k, 4 + k) for k in range(3)] + [(0, 1, 2, 3)], flat('tile' + ('4d5a60', '56646a')[(i + j) % 2], ('#4d5a60', '#56646a')[(i + j) % 2]), smooth=False, hint=lambda c, X=x: Vector((c.x - X, -0.5, 1)))
    for lo, hi in (((-0.42, 0.44, 0), (-0.35, 1.46, 0.1)), ((0.35, 0.44, 0), (0.42, 1.46, 0.1)), ((-0.35, 0.44, 0), (0.35, 0.51, 0.1)), ((-0.35, 1.39, 0), (0.35, 1.46, 0.1))):
        p.b(lo, hi, wood(OLD)['X'], M)
    p.b((-0.35, 0.51, 0), (0.35, 1.39, 0.012), dot('#12100e'), M)
    L = M @ Matrix.Translation((0, 1.42, 0.1)) @ tilt(-42)
    for k in range(3):
        p.b((-0.36 + 0.242 * k, -0.95, 0), (-0.36 + 0.242 * k + 0.235, 0.0, 0.035), wood(MID)['Y'], L)
    p.b((-0.34, -0.8, 0.035), (0.34, -0.7, 0.065), wood(DARK)['X'], L), p.b((-0.34, -0.25, 0.035), (0.34, -0.15, 0.065), wood(DARK)['X'], L)
    h = [tuple(L @ Vector(a)) for a in ((-0.09, -0.86, 0.035), (-0.08, -0.86, 0.1), (0.08, -0.86, 0.1), (0.09, -0.86, 0.035))]
    p.rope(h, 0.012, dot(IRON))
    p.rod(q(0.3, 0.52, 0.08), tuple(L @ Vector((0.3, -0.85, 0.0))), 0.018, hexcol=PALE)
    for s in range(3):
        p.stop((-1.1, -0.8 + 0.52 * s, -0.2), (1.1, -0.28 + 0.52 * s, 0.05 + 0.34 * s))
    p.at('hand', tuple(L @ Vector((0, -0.86, 0.1))), (0, -0.95, 0))


@piece('dryingStoveGreat', 3.4, 2.4)
def _(p):  # a broad clay stove waist high, nine lines over it in a frame, a rail for boots along its front, one long dark coat among what hangs
    clay, dark = flat('stoveClay', '#a5714f', bands=True), flat('stoveDark', '#7d4f38')
    p.b((-1.1, -0.45, 0), (1.1, 0.55, 0.14), P.stone(0.3, 0.15, hexcol=GREY))
    p.m.lathe([(0.0, 0.14), (1.0, 0.14), (1.06, 0.4), (1.0, 0.8), (0.8, 0.9), (0.0, 0.94)], clay, n=20, M=T(0, 0.05) @ Matrix.Diagonal((1, 0.46, 1, 1)), sharp_rings=(1,))
    p.m.lathe([(1.045, 0.46), (1.07, 0.5), (1.04, 0.54)], dark, n=20, M=T(0, 0.05) @ Matrix.Diagonal((1, 0.46, 1, 1)))
    for x in (-0.5, 0.5):
        p.b((x - 0.17, -0.475, 0.2), (x + 0.17, -0.36, 0.48), dot('#1b1512'))
        p.b((x - 0.13, -0.482, 0.21), (x + 0.13, -0.47, 0.32), HW.coals())
        p.b((x - 0.21, -0.485, 0.48), (x + 0.21, -0.36, 0.54), dark)
    p.m.tube([((0.75, 0.3, 0.7), 0.1), ((0.78, 0.42, 1.3), 0.09), ((0.8, 0.5, 2.55), 0.085)], dark, n=9, cap_end=True)
    for x in (-1.6, 1.6):
        for y in (-0.7, 0.85):
            p.w((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 2.12), OLD, stop=True)
        p.w((x - 0.05, -0.8, 2.08), (x + 0.05, 0.95, 2.17), OLD)
    lines = [(-0.66 + 0.18 * k) for k in range(9)]
    for y in lines:
        p.rod((-1.6, y, 2.14), (1.6, y, 2.14), 0.007, dot(ROPE), n=4)
    goods = ((0, -1.1, 0.5, 0.75, '#7a6a4e'), (0, -0.45, 0.32, 0.45, '#8f4a3c'), (0, 0.35, 0.62, 0.62, '#3f5873'), (4, -1.05, 0.62, 0.6, '#c9c0aa'), (3, 0.05, 0.6, 1.0, '#25262b'), (8, -0.7, 0.5, 0.7, '#5d6b4a'), (7, 0.4, 0.3, 0.42, '#c9a24a'), (1, 1.05, 0.4, 0.55, '#8c8f8a'))
    for j, x, w, long, c in goods:
        y, n = lines[j], 5
        v = [(x + w * (i / (n - 1) - 0.5) * k2, y + dy + 0.02 * (i % 2), z) for z, dy, k2 in ((2.02 - long * 0.7, 0.07, 1.0), (2.15, 0.012, 0.96), (2.15, -0.012, 0.96), (2.14 - long, -0.05, 1.05)) for i in range(n)]
        p.sheet(v, cloth(c), [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(3) for i in range(n - 1)])
    for s in (-1, 1):  # the coat's sleeves
        p.sheet([(0.05 + s * 0.29, lines[3] - 0.03, 2.1), (0.05 + s * 0.46, lines[3] - 0.04, 1.55), (0.05 + s * 0.36, lines[3] - 0.045, 1.5), (0.05 + s * 0.28, lines[3] - 0.04, 1.8)], cloth('#25262b'))
    p.rod((-1.5, -0.95, 0.42), (1.5, -0.95, 0.42), 0.022, hexcol=PALE), p.rod((-1.5, -0.84, 0.3), (1.5, -0.84, 0.3), 0.022, hexcol=PALE)
    for x in (-1.45, 0, 1.45):
        p.w((x - 0.03, -0.99, 0), (x + 0.03, -0.81, 0.46), DARK)
    for k in range(7):
        if k == 4:
            continue
        x = -1.2 + 0.38 * k
        for s in (-1, 1):
            u, c = x + s * 0.065, flat('bootHide' + str(k % 2), ('#4a3426', '#2f2b28')[k % 2])
            p.m.lathe([(0.0, 0.0), (0.046, 0.0), (0.05, 0.2), (0.0, 0.21)], c, n=7, M=Matrix.Translation((u, -0.96, 0.42)) @ tilt(-28))
            p.ball((u, -0.985, 0.66 - 0.0), 0.052, c, n=7, squash=(0.8, 1.5, 0.7), rings=4)
    p.stop((-1.1, -0.48, 0), (1.1, 0.58, 0.95)), p.stop((-1.5, -1.0, 0), (1.5, -0.8, 0.5))
    p.at('smoke', (0.8, 0.5, 2.6))
    p.at('hand', (0.05, lines[3], 1.7), (0.05, -1.3, 0))
    p.at('fire', (0.5, -0.5, 0.3), (0.5, -1.35, 0))


@piece('signalMastFlags', 2.4, 2.0)
def _(p):  # a boat's mast on a hilltop, stayed with rope to pegs, four flags on its halyard: three rolled, one flying toward +x
    p.m.taper((0, 0), 0, 6.2, (0.08, 0.08), (0.045, 0.045), wood(OLD)['Z'])
    p.ball((0, 0, 6.24), 0.08, BRASS(), n=8)
    p.w((-0.62, -0.035, 5.1), (0.62, 0.035, 5.18), OLD)
    for k in range(5):
        a = 2 * math.pi * k / 5
        p.boulder((0.24 * math.cos(a), 0.24 * math.sin(a), 0), (0.2, 0.18, 0.22), n=7)
    for x, y in ((-1.15, -0.9), (1.15, -0.9), (0, 0.98)):
        p.rope([(0, 0, 4.7), (x, y, 0.12)], 0.013)
        p.rod((x, y, -0.15), (x * 1.03, y * 1.03, 0.2), 0.03, hexcol=DARK, n=6)
    p.rope([(-0.55, 0, 5.1), (-0.55, -0.01, 1.2)], 0.009), p.rope([(0.55, 0, 5.1), (0.55, -0.01, 1.2)], 0.009)
    for x in (-0.55, 0.55):
        p.rope([(x, 0, 1.2), (0, -0.09, 1.0)], 0.009)
    p.w((-0.12, -0.12, 0.95), (0.12, -0.08, 1.02), DARK)
    n = 7
    v = [(0.56 + 1.25 * i / (n - 1), 0.12 * math.sin(i * 1.05) * (i / (n - 1)), z - 0.14 * (i / (n - 1)) ** 2 + 0.03 * math.sin(i)) for z in (4.95, 4.1) for i in range(n)]
    p.sheet(v, cloth('#b03a34'), [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
    for x, z, c in ((-0.55, 4.5, '#3f6fa8'), (-0.55, 3.6, '#e2d8bf'), (0.55, 3.2, '#2f3a34')):
        p.m.tube([((x, -0.01, z + 0.42), 0.02), ((x, -0.01, z + 0.3), 0.055), ((x, -0.01, z - 0.3), 0.05), ((x, -0.01, z - 0.42), 0.015)], cloth(c), n=7, cap_start=True, cap_end=True)
        p.m.lathe([(0.056, -0.015), (0.066, 0), (0.056, 0.015)], dot(ROPE), n=8, M=T(x, -0.01, z))
    p.stop((-0.3, -0.3, 0), (0.3, 0.3, 0.3)), p.stop((-0.09, -0.09, 0.3), (0.09, 0.09, 6.2))
    p.at('hand', (0, -0.1, 1.0), (0, -0.85, 0))
    p.at('look', (1.2, 0, 4.5), (0, -1.6, 0))


@piece('grassHollows', 3.0, 1.8)
def _(p):  # two hollows side by side in long grass, where two people have lain: the blades bent flat in them and standing round them
    tones = ('#7f8a4a', '#93a05a', '#6b7a42')
    for s in (-1, 1):
        n = 12
        v = [(s * 0.62 + 0.36 * math.cos(2 * math.pi * i / n), 0.72 * math.sin(2 * math.pi * i / n), 0.012) for i in range(n)]
        p.m.add(v, [tuple(range(n))], flat('grassBent', '#8f9660', bands=True), smooth=False, hint=(0, 0, 1))
        for k in range(26 if p.lod == 0 else 8):  # laid blades
            x, y = s * 0.62 + p.rnd.uniform(-0.28, 0.28), p.rnd.uniform(-0.55, 0.45)
            d = p.rnd.uniform(-0.05, 0.05)
            p.sheet([(x - 0.014, y, 0.02), (x + 0.014, y, 0.02), (x + d, y + 0.3, 0.035)], dot(tones[k % 3]))
    count = 190 if p.lod == 0 else 70 if p.lod == 1 else 26
    done = 0
    while done < count:
        x, y = p.rnd.uniform(-1.45, 1.45), p.rnd.uniform(-0.88, 0.88)
        q = min(math.hypot((x - s * 0.62) / 0.4, y / 0.76) for s in (-1, 1))
        if q < 1 or math.hypot(x / 1.5, y / 0.92) > 1:
            continue
        done += 1
        tall = p.rnd.uniform(0.35, 0.62) * (0.75 if q < 1.25 else 1)
        w, a = 0.02 if p.lod == 0 else 0.04 if p.lod == 1 else 0.08, p.rnd.uniform(0, math.pi)
        c, s2 = w * math.cos(a), w * math.sin(a)
        lx, ly = 0.13 + p.rnd.uniform(-0.05, 0.05), p.rnd.uniform(-0.05, 0.05)
        p.sheet([(x - c, y - s2, -0.02), (x + c, y + s2, -0.02), (x + c * 0.7 + lx * 0.4, y + s2 * 0.7 + ly * 0.4, tall * 0.6), (x + lx, y + ly, tall), (x - c * 0.7 + lx * 0.4, y - s2 * 0.7 + ly * 0.4, tall * 0.6)], dot(tones[done % 3]))
    p.at('sit', (-0.62, -0.1, 0.03), (-0.62, -0.1, 0.0), 0)
    p.at('sitTwo', (0.62, -0.1, 0.03), (0.62, -0.1, 0.0), 0)


@piece('saidCloth', 2.2, 0.4)
def _(p):  # a long grey cloth hung in folds over a rail, a stepped weave along it, one corner unfinished: its threads hang
    for x in (-1.02, 1.02):
        p.w((x - 0.04, -0.04, 0), (x + 0.04, 0.04, 1.95), DARK), p.w((x - 0.045, -0.2, 0), (x + 0.045, 0.2, 0.06), DARK)
    p.rod((-1.1, 0, 1.9), (1.1, 0, 1.9), 0.026, hexcol=PALE, n=8)
    n = 25 if p.lod == 0 else 13
    grey, step = cloth('#8d9296'), cloth('#5f676d')
    X = lambda i: -0.92 + 1.84 * i / (n - 1)
    fold = lambda i: 0.05 * math.sin(i * math.pi * (0.5 if n == 25 else 1) + 0.4)
    rows = [(0.62, 0.5, 1.0), (0.03, 1.9, 0.3), (0.0, 1.93, 0.3), (-0.03, 1.9, 0.3), (-0.05, 1.1, 1.0), (-0.055, 0.16, 1.25)]
    rows[0] = (0.05, 0.5, 1.0)
    v = [(X(i), dy + fold(i) * k, z) for dy, z, k in rows for i in range(n)]
    p.sheet(v, grey, [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(5) for i in range(n - 1)])
    for z0 in (0.24, 0.62, 1.0, 1.38):  # the steps, woven darker
        for i in range(n - 1):
            up = (0, 0.05, 0.1, 0.05)[(i * 24 // (n - 1)) % 4]
            t = lambda z: rows[4][0] + (rows[5][0] - rows[4][0]) * (1.1 - z) / 0.94 if z < 1.1 else -0.05 + 0.02 * (z - 1.1) / 0.8
            k = lambda z: 1.0 + 0.25 * (1.1 - z) / 0.94 if z < 1.1 else 1.0 - 0.7 * (z - 1.1) / 0.8
            a, b = z0 + up, z0 + up + 0.055
            p.sheet([(X(i), t(a) + fold(i) * k(a) - 0.004, a), (X(i + 1), t(a) + fold(i + 1) * k(a) - 0.004, a), (X(i + 1), t(b) + fold(i + 1) * k(b) - 0.004, b), (X(i), t(b) + fold(i) * k(b) - 0.004, b)], step)
    for k in range(9):
        x = 0.7 + 0.027 * k
        p.rope([(x, -0.06, 0.18), (x + 0.004, -0.065, 0.05 + 0.02 * (k % 3))], 0.0035, dot('#8d9296'), n=3)
    p.stop((-1.06, -0.2, 0), (-0.98, 0.2, 1.95)), p.stop((0.98, -0.2, 0), (1.06, 0.2, 1.95)), p.stop((-0.95, -0.12, 0.15), (0.95, 0.12, 1.9))
    p.at('hand', (0.7, -0.1, 0.9), (0.6, -0.85, 0))


@piece('caveDoorLatch', 0.5, 0.2, wall=True)
def _(p):  # a wooden bar latch for the inside of a door, its keeper and a thumb rest worn bright; z 0 is its middle
    p.b((-0.24, -0.02, -0.09), (-0.02, 0.0, 0.09), wood(DARK)['X'])
    p.b((0.13, -0.02, -0.09), (0.24, 0.0, 0.09), wood(DARK)['X'])
    p.b((-0.2, -0.055, -0.03), (0.22, -0.025, 0.03), wood(MID)['X'])
    for x in (-0.19, -0.07, 0.17):
        p.b((x - 0.018, -0.075, -0.055), (x + 0.018, -0.02, -0.03), dot(IRON)), p.b((x - 0.018, -0.075, 0.03), (x + 0.018, -0.02, 0.055), dot(IRON)), p.b((x - 0.018, -0.075, -0.03), (x + 0.018, -0.058, 0.03), dot(IRON))
    p.rod((0.05, -0.05, 0), (0.05, -0.13, 0), 0.014, hexcol=PALE), p.ball((0.05, -0.135, 0), 0.024, wood(PALE)['Y'], n=8)
    p.at('hand', (0.05, -0.12, 0), (0.05, -0.75, -1.1))


@piece('waterStairDoor', 3.0, 8.4)
def _(p):  # a stair in a stone cut: nine dry steps and twelve wet ones down 3.8 m to a door that opens inwards; its head is at -y, z 0 the ground
    st, wet, wall = flat('stepStone', '#8a877c', bands=True), flat('stepWet', '#4f5b58', bands=True), P.stone(0.6, 0.3, hexcol='#6d7370')
    wetWall = P.stone(0.6, 0.3, hexcol='#4a5452')
    rise, run = 0.18, 0.32
    y0 = -4.1
    for k in range(21):
        y, z = y0 + run * k, -rise * (k + 1)
        p.b((-0.8, y, z - 0.25), (0.8, y + run + 0.02, z), st if k < 9 else wet)
        p.stop((-0.8, y, z - 0.25), (0.8, y + run, z))
    end, floor = y0 + run * 21, -rise * 21
    p.b((-0.8, end, floor - 0.25), (0.8, 4.0, floor), wet, stop=True)
    for s in (-1, 1):
        a, b = (0.8, 1.2) if s > 0 else (-1.2, -0.8)
        for lo, hi, m in ((-1.9, 0.12, wall), (floor - 0.25, -1.9, wetWall)):
            p.b((a, y0, lo), (b, 4.0, hi), m)
        p.stop((a, y0, floor - 0.25), (b, 4.0, 0.5))
        p.b((a - 0.03, y0, 0.12), (b + 0.03, 4.0, 0.22), st)
    p.b((-1.2, 3.75, floor), (-0.55, 4.0, 0.12), wall), p.b((0.55, 3.75, floor), (1.2, 4.0, 0.12), wall), p.b((-0.55, 3.75, floor + 2.05), (0.55, 4.0, 0.12), wall)
    p.b((-0.6, 3.68, floor + 2.05), (0.6, 3.8, floor + 2.25), st)
    M = T(-0.52, 3.9, floor, 0)
    for k in range(4):
        p.b((0.26 * k, -0.03, 0), (0.26 * k + 0.253, 0.03, 2.03), wood('#3f3a33')['Z'], M)
    for z in (0.35, 1.55):
        p.b((0.02, -0.05, z), (0.98, -0.03, z + 0.09), dot(IRON), M)
    p.m.lathe([(0.055, -0.01), (0.07, 0), (0.055, 0.01), (0.045, 0)], BRASS(), n=10, M=Matrix.Translation((0.35, 3.84, floor + 1.0)) @ tilt(90), loop=True)
    p.stop((-1.2, 3.8, floor), (1.2, 4.0, 0.2))
    P.lantern(p.m, (0.66, 3.55, floor + 1.95), r=0.12, paper=LAMP)
    p.at('head', (0, y0, 0), (0, y0 - 0.6, 0))
    p.at('door', (0.1, 3.86, floor + 1.0), (0.1, 3.1, floor))


@piece('bunkRowLocked', 4.2, 1.2)
def _(p):  # a wall of bunks, two high, four long, on each a folded blanket and a pillow box with a small lock
    for k in range(3):
        x = -2.04 + 2.04 * k
        for y in (-0.5, 0.5):
            p.w((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 2.05), DARK)
    for z in (0.42, 1.38):
        p.w((-2.09, -0.52, z - 0.08), (2.09, 0.52, z), OLD)
        p.w((-2.09, -0.56, z - 0.1), (2.09, -0.52, z + 0.12), MID)
        p.stop((-2.09, -0.56, z - 0.1), (2.09, 0.55, z + 0.02))
        for k in range(2):
            x = -2.04 + 2.04 * k
            p.b((x + 0.08, -0.5, z), (x + 1.96, 0.48, z + 0.06), cloth('#b9a988'))
            p.b((x + 1.35, -0.42, z + 0.06), (x + 1.88, 0.4, z + 0.16), cloth(('#6b2f2c', '#4b4d50')[(k + (z > 1)) % 2]))
            p.w((x + 0.14, -0.22, z + 0.06), (x + 0.44, 0.22, z + 0.2), RED)
            p.b((x + 0.435, -0.045, z + 0.09), (x + 0.455, 0.045, z + 0.17), BRASS())
    p.b((-2.09, 0.52, 0.1), (2.09, 0.56, 2.05), P.planked('#5f4a38', 0.24))
    P.ladder(p.m, (0, -0.72, 0), (0, -0.57, 1.75), 0.36, wood(PALE), rungs=5, rail=0.04)
    p.at('look', (-1.75, -0.3, 0.55), (-1.4, -1.05, 0))


@piece('poolHouseBaths', 5.6, 1.6)
def _(p):  # five round basins of dark stone let into a kerb, each a little redder than the last, a blank board on a stake by each
    tones = ('#7f9a96', '#a58a7a', '#a5604f', '#8f3a34', '#6b1f20')
    kerb, rim = P.stone(0.5, 0.28, hexcol='#4d4a4c'), flat('rimDark', '#38363a', bands=True)
    p.b((-2.8, -0.35, 0), (2.8, 0.8, 0.44), kerb)
    p.stop((-2.8, -0.35, 0), (2.8, 0.8, 0.5))
    for k in range(5):
        x = -2.22 + 1.11 * k
        p.m.lathe([(0.5, 0.44), (0.5, 0.52), (0.42, 0.52), (0.4, 0.44)], rim, n=18, M=T(x, 0.24), sharp_rings=(1, 2))
        p.m.lathe([(0.41, 0.47), (0, 0.47)], flat('poolRed' + str(k), tones[k]), n=16, M=T(x, 0.24), hint=(0, 0, 1))
        p.w((x + 0.36, -0.6, 0), (x + 0.41, -0.55, 0.9), DARK)
        p.w((x + 0.22, -0.63, 0.62), (x + 0.55, -0.6, 0.86), PALE)
        p.at(f'pool{k}', (x, 0.24, 0.47), (x, -0.9, 0))
        p.at(f'sign{k}', (x + 0.385, -0.63, 0.74), (x + 0.385, -1.3, 0))


BUILDINGS = PIECES
