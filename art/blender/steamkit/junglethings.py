"""What the Venom Jungle still missed of its second layer (docs/world-plan/improve/record/venomJungle.json): the Sect of Beasts' troughs, rings and
perch, the hut's cups, blind doors, a gutter in the trees. A set of its own (`--set junglethings`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
BRASS = lambda: flat('lockBrass', BRONZE)


@piece('poleTops', 7.0, 3.0)
def _(p):  # nine poles in rust-red water, their tops sawn flat to stand on, no two of one height; z 0 is the water
    for k in range(9):
        x, y, h = -3.0 + 0.75 * k, (-0.95, 0.35, 1.0, -0.2)[k % 4], 0.45 + 0.17 * ((k * 4) % 7)
        p.drum(x, y, -1.4, h, 0.21, wood((OLD, DARK)[k % 2])['Z'], n=10, r1=0.19)
        p.drum(x, y, h, h + 0.012, 0.18, wood(PALE)['X'], n=10)
        p.m.lathe([(0.212, -0.08), (0.222, 0.06), (0.205, 0.12)], flat('rustStain', '#8a4a2c'), n=10, M=T(x, y))
        p.stop((x - 0.18, y - 0.18, -1.4), (x + 0.18, y + 0.18, h + 0.01))
        p.at(f'top{k}', (x, y, h + 0.012), (x, y, h + 0.012))


@piece('sampleGlass', 0.5, 0.4)
def _(p):  # a tall sample glass on a string from a forked stick: rust water in it, settled into three bands
    p.rod((-0.17, 0, 0), (-0.14, 0, 1.25), 0.02, hexcol=OLD, n=6), p.rod((-0.14, 0, 1.2), (0.12, 0, 1.32), 0.014, hexcol=OLD, n=5)
    p.boulder((-0.17, 0, 0), (0.11, 0.1, 0.09), n=6)
    p.rope([(0.1, 0, 1.31), (0.1, 0, 1.18)], 0.005, n=4)
    g = HW.glass('#c9dcd8')
    p.m.lathe([(0, 0.8), (0.036, 0.8), (0.04, 0.82), (0.04, 1.14), (0.046, 1.16), (0.038, 1.16)], g, n=12, M=T(0.1, 0))
    for z0, z1, c in ((0.812, 0.87, '#6b2f1c'), (0.87, 0.95, '#a5522c'), (0.95, 1.06, '#c98a5a')):
        p.m.lathe([(0.0, z0), (0.0405, z0), (0.0405, z1), (0, z1)], flat('sample' + c.lstrip('#'), c), n=12, M=T(0.1, 0), sharp_rings=(1, 2))
    p.m.lathe([(0.044, 1.13), (0.05, 1.138), (0.044, 1.146)], dot(ROPE), n=8, M=T(0.1, 0))
    for s in (-1, 1):
        p.rope([(0.1 + s * 0.046, 0, 1.14), (0.1, 0, 1.2)], 0.004, n=3)
    p.at('hand', (0.1, 0, 1.0), (0.1, -0.7, 0))


@piece('pinTable', 1.8, 1.2)
def _(p):  # an envoy's table: a tray of sand shaped into two hills and a river, eleven pins with coloured heads, threads between some
    p.w((-0.9, -0.58, 0.66), (0.9, 0.58, 0.72), MID)
    p.legs(-0.82, 0.82, -0.5, 0.5, 0, 0.66, 0.045, DARK)
    for lo, hi in (((-0.9, -0.58, 0.72), (0.9, -0.53, 0.8)), ((-0.9, 0.53, 0.72), (0.9, 0.58, 0.8)), ((-0.9, -0.53, 0.72), (-0.85, 0.53, 0.8)), ((0.85, -0.53, 0.72), (0.9, 0.53, 0.8))):
        p.w(lo, hi, DARK)
    nx, ny = (15, 9) if p.lod == 0 else (7, 5)
    zz = lambda x, y: 0.755 + 0.13 * math.exp(-((x + 0.4) ** 2 + (y - 0.15) ** 2) / 0.05) + 0.09 * math.exp(-((x - 0.45) ** 2 + (y + 0.12) ** 2) / 0.045) - 0.022 * math.exp(-((x - 0.25 * math.sin(3 * y)) ** 2) / 0.004)
    v = [(-0.85 + 1.7 * i / (nx - 1), -0.53 + 1.06 * j / (ny - 1)) for j in range(ny) for i in range(nx)]
    p.m.add([(x, y, zz(x, y)) for x, y in v], [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], flat('sandLight', '#c9b98f', bands=True), smooth=False, hint=(0, 0, 1))
    pins = [(-0.7, -0.3), (-0.45, 0.12), (-0.3, -0.2), (-0.1, 0.35), (0.1, -0.38), (0.2, 0.2), (0.42, -0.1), (0.55, 0.36), (0.7, -0.3), (-0.62, 0.4), (0.34, -0.4)]
    for k, (x, y) in enumerate(pins):
        z = zz(x, y)
        p.rod((x, y, z - 0.01), (x, y, z + 0.1), 0.0035, dot(IRON), n=4)
        p.ball((x, y, z + 0.108), 0.015, dot(('#b03a34', '#3f6fa8', '#e2d8bf')[k % 3]), n=6, rings=4)
    for a, b in ((0, 2), (2, 4), (4, 6), (6, 8), (1, 3), (3, 5)):
        (x, y), (u, w) = pins[a], pins[b]
        p.rope([(x, y, zz(x, y) + 0.09), (u, w, zz(u, w) + 0.09)], 0.0025, cloth('#b03a34'), n=3)
    p.stop((-0.9, -0.58, 0), (0.9, 0.58, 0.82))
    p.at('hand', (0, -0.4, 0.85), (0, -1.1, 0))


@piece('stoneBedLid', 2.6, 1.8)
def _(p):  # a stone bed with its lid drawn half aside, empty but for a folded cloak; a pair of boots stands neatly by it
    st, dark = P.stone(0.9, 0.45, hexcol='#7f7d74'), flat('tombDark', '#26241f')
    for lo, hi in (((-1.15, -0.5, 0.12), (1.15, -0.38, 0.72)), ((-1.15, 0.38, 0.12), (1.15, 0.5, 0.72)), ((-1.15, -0.38, 0.12), (-1.03, 0.38, 0.72)), ((1.03, -0.38, 0.12), (1.15, 0.38, 0.72))):
        p.b(lo, hi, st)
    p.b((-1.25, -0.6, 0), (1.25, 0.6, 0.12), st)
    p.b((-1.03, -0.38, 0.12), (1.03, 0.38, 0.2), dark)
    p.b((-0.8, -0.24, 0.2), (-0.35, 0.24, 0.32), cloth('#6b2f2c')), p.b((-0.79, -0.23, 0.32), (-0.37, 0.05, 0.35), cloth('#8f4a3c'))
    M = T(0.66, 0.3, 0.72, 13)
    p.b((-1.2, -0.52, 0), (1.2, 0.52, 0.13), st, M)
    p.b((-1.1, -0.42, 0.13), (1.1, 0.42, 0.17), flat('lidTop', '#8b887e', bands=True), M)
    for s in (-1, 1):
        u, c = -0.85 + s * 0.08, flat('bootHide0', '#4a3426')
        p.m.lathe([(0.058, 0.03), (0.055, 0.12), (0.064, 0.34), (0.055, 0.34), (0.045, 0.14)], c, n=9, M=T(u, -0.74))
        p.m.taper((u, -0.79), 0, 0.09, (0.05, 0.12), (0.04, 0.085), c)
    p.stop((-1.25, -0.6, 0), (1.25, 0.6, 0.85))
    p.at('look', (-0.6, -0.1, 0.4), (-0.35, -1.1, 0))
    p.at('boots', (-0.85, -0.76, 0.2), (-0.85, -1.35, 0))


@piece('metalFlakes', 1.8, 1.2)
def _(p):  # bright flakes of metal strewn on a patch of wet sand, thickest in one curl of it
    n = 14
    o = [(0.86 * p.rnd.uniform(0.9, 1.08) * math.cos(2 * math.pi * i / n), 0.56 * p.rnd.uniform(0.9, 1.08) * math.sin(2 * math.pi * i / n)) for i in range(n)]
    p.m.add([(x * 1.04, y * 1.04, -0.05) for x, y in o] + [(x, y, 0.012) for x, y in o], [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], flat('sandWet', '#a08a62', bands=True), smooth=False, hint=lambda c: Vector((c.x, c.y, 1)))
    for k in range(70 if p.lod == 0 else 24):
        t = k / 70
        a, r = 5.5 * t + p.rnd.uniform(-0.25, 0.25), 0.1 + 0.5 * t
        x, y, q, b = r * math.cos(a) * 1.25, r * math.sin(a) * 0.72, p.rnd.uniform(0.008, 0.022), p.rnd.uniform(0, 3)
        c, s = q * math.cos(b), q * math.sin(b)
        p.m.add([(x + c, y + s, 0.016 + 0.4 * q), (x - s, y + c, 0.015), (x - c * 0.8, y - s * 0.8, 0.018), (x + s, y - c, 0.016 + 0.3 * q)], [(0, 1, 2, 3)], BRASS() if k % 3 else flat('blade', '#b9c0c2'), smooth=False, hint=(0, 0, 1))
    p.at('look', (0, 0, 0.02), (0, -1.0, 0))


@piece('jarGlassSide', 0.9, 0.9)
def _(p):  # a waist-high jar with a pane of glass let into its side, a dim light behind the pane, its lid tied down
    c = flat('jar5b4038', '#5b4038', bands=True)
    prof = [(0, 0), (0.26, 0), (0.38, 0.25), (0.4, 0.5), (0.32, 0.78), (0.22, 0.86), (0.24, 0.92), (0, 0.92)]
    p.turn((0, 0, 0), prof, c, n=18)
    p.b((-0.17, -0.425, 0.28), (0.17, -0.3, 0.66), wood(DARK)['Z'])
    p.b((-0.13, -0.432, 0.32), (0.13, -0.42, 0.62), HW.glass('#9fc7a8'))
    p.b((-0.006, -0.437, 0.32), (0.006, -0.43, 0.62), wood(DARK)['Z'])
    p.turn((0, 0, 0.9), [(0.27, 0), (0.28, 0.04), (0.1, 0.1), (0, 0.1)], wood(OLD)['X'], n=14)
    p.rope([(-0.29, 0, 0.86), (-0.2, 0, 1.0), (0, 0, 1.02), (0.2, 0, 1.0), (0.29, 0, 0.86)], 0.013), p.rope([(0, -0.29, 0.86), (0, -0.2, 1.0), (0, 0, 1.02), (0, 0.2, 1.0), (0, 0.29, 0.86)], 0.013)
    p.stop((-0.36, -0.42, 0), (0.36, 0.36, 1.0))
    p.at('look', (0, -0.43, 0.47), (0, -1.0, 0))


@piece('jarToad', 1.1, 1.1)
def _(p):  # a wide low jar for a toad: wet moss in it, a flat stone, a cane lid leaning on its side
    c = flat('jar4b5a44', '#4b5a44', bands=True)
    p.m.lathe([(0, 0), (0.34, 0), (0.46, 0.14), (0.46, 0.3), (0.38, 0.42), (0.4, 0.46), (0.35, 0.46), (0.34, 0.41), (0.4, 0.28), (0.36, 0.2)], c, n=20)
    p.m.lathe([(0.41, 0.24), (0.2, 0.27), (0, 0.25)], flat('mossWet', '#5f7f3f', bands=True), n=14, hint=(0, 0, 1), smooth=False)
    p.boulder((0.1, 0.05, 0.25), (0.13, 0.1, 0.05), n=8, foot=False)
    M = Matrix.Translation((-0.47, -0.12, 0.28)) @ T(0, 0, 0, 14) @ tilt(-72, 'Y')
    p.m.lathe([(0, -0.012), (0.3, -0.012), (0.31, 0), (0.3, 0.012), (0, 0.03)], flat('wickerc9a55c', '#c9a55c'), n=16, M=M, sharp_rings=(1, 3))
    p.stop((-0.44, -0.44, 0), (0.44, 0.44, 0.46))
    p.at('look', (0, 0, 0.4), (0, -1.05, 0))


@piece('charcoalNet', 0.8, 0.8)
def _(p):  # a carrying net full of charcoal, its two loops drawn together
    n = 12
    ring = lambda r, z: [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    rows = [(0.2, 0.02), (0.34, 0.16), (0.36, 0.32), (0.26, 0.48)]
    for k in range(30 if p.lod == 0 else 12):
        a, r, z = k * 2.4, 0.055 * math.sqrt(k % 15), 0.08 + 0.36 * k / 30
        q = Vector((r * math.cos(a) * 1.35, r * math.sin(a) * 1.35, z))
        d = Vector((math.cos(k * 1.7), math.sin(k * 1.7), 0.4 * math.sin(k))).normalized() * 0.09
        p.rod(tuple(q - d), tuple(q + d), 0.036, flat('charcoal', '#2a2827'), n=6)
    p.m.lathe([(0, 0.02), (0.19, 0.03), (0.31, 0.16), (0.33, 0.3), (0.2, 0.42), (0, 0.46)], flat('charcoal', '#2a2827', bands=True), n=11, smooth=False)
    for j in range(3):
        a, b = ring(*rows[j]), ring(*rows[j + 1])
        for i in range(n):
            p.rope([a[i], b[(i + 1) % n]], 0.007, n=3), p.rope([a[i], b[(i - 1) % n]], 0.007, n=3)
    p.rope(ring(0.26, 0.48) + [ring(0.26, 0.48)[0]], 0.012)
    for s in (-1, 1):
        p.rope([(-0.13, s * 0.22, 0.48), (-0.06, s * 0.08, 0.68), (0, s * 0.015, 0.74), (0.06, s * 0.08, 0.68), (0.13, s * 0.22, 0.48)], 0.014)
    p.stop((-0.32, -0.32, 0), (0.32, 0.32, 0.5))
    p.at('hand', (0, 0, 0.72), (0, -0.75, 0))


@piece('nineCups', 1.6, 0.5)
def _(p):  # nine cups in a row on a plank over two stumps, each of another glaze, each with another drink, the fifth empty
    p.w((-0.78, -0.14, 0.5), (0.78, 0.14, 0.55), MID)
    for x in (-0.55, 0.55):
        p.drum(x, 0, 0, 0.5, 0.15, wood(OLD)['Z'], n=10)
    glaze = ('#5f7f96', '#d8cdb2', '#6f8f82', '#a5714f', '#3f4a52')
    drink = ('#6b2f24', '#c9a24a', '#4f6a3a', '#e6e2d6', None, '#2f2a44', '#8f3a34', '#7a8a4a', '#1f1c1a')
    for k in range(9):
        x, c = -0.66 + 0.165 * k, glaze[k % 5]
        p.m.lathe([(0, 0), (0.03, 0), (0.032, 0.012), (0.048, 0.04), (0.05, 0.075), (0.044, 0.075), (0.04, 0.04), (0, 0.02)], flat('cup' + c.lstrip('#'), c), n=11, M=T(x, 0, 0.55))
        if drink[k]:
            p.m.lathe([(0.0425, 0.058), (0, 0.058)], flat('drink' + drink[k].lstrip('#'), drink[k]), n=10, M=T(x, 0, 0.55), hint=(0, 0, 1))
    p.stop((-0.78, -0.16, 0), (0.78, 0.16, 0.6))
    p.at('hand', (0, -0.02, 0.62), (0, -0.8, 0))


@piece('hearthBanked', 1.4, 1.2)
def _(p):  # a ring of stones, the fire banked under ash for the night, a red seam in it, a hook and a kettle over
    for k in range(11):
        a = 2 * math.pi * k / 11
        p.boulder((0.48 * math.cos(a), 0.42 * math.sin(a), 0), (0.13, 0.11, 0.14 + 0.03 * (k % 3)), n=7)
    n = 12
    v = [(0.4 * r * math.cos(2 * math.pi * i / n), 0.34 * r * math.sin(2 * math.pi * i / n), z) for r, z in ((1, 0.02), (0.6, 0.12)) for i in range(n)] + [(0, 0, 0.17)]
    p.m.add(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], flat('ashGrey', '#8c8882', bands=True), smooth=False, hint=(0, 0, 1))
    p.m.tube([((-0.2, -0.13, 0.105), 0.008), ((-0.05, -0.1, 0.15), 0.017), ((0.08, -0.12, 0.137), 0.015), ((0.2, -0.08, 0.122), 0.006)], HW.coals(), n=5)
    p.rod((0.5, 0.3, 0), (0.34, 0.2, 1.05), 0.022, dot(IRON), n=6), p.rope([(0.34, 0.2, 1.05), (0.2, 0.12, 1.16), (0, 0, 1.12), (0, 0, 0.92)], 0.016, dot(IRON))
    p.rope([(-0.12, 0, 0.72), (-0.08, 0, 0.86), (0, 0, 0.91), (0.08, 0, 0.86), (0.12, 0, 0.72)], 0.009, dot(IRON))
    p.turn((0, 0, 0.5), [(0, 0), (0.12, 0), (0.16, 0.08), (0.14, 0.2), (0.07, 0.24), (0.02, 0.25), (0.02, 0.28), (0, 0.285)], dot(IRON), n=12)
    p.m.tube([((-0.13, 0, 0.6), 0.025), ((-0.21, 0, 0.66), 0.018), ((-0.25, 0, 0.74), 0.014)], dot(IRON), n=6, cap_end=True)
    p.stop((-0.58, -0.52, 0), (0.58, 0.52, 0.2))
    p.at('smoke', (0, 0, 0.25))
    p.at('hand', (0, -0.3, 0.25), (0, -1.0, 0))


@piece('doorsBlindSix', 6.4, 0.5)
def _(p):  # a wall with six doors in it that lead nowhere: each of another make, and a blank slip by each
    st = P.stone(0.6, 0.3, hexcol='#7d7f70')
    p.b((-3.2, 0.0, 0), (3.2, 0.24, 2.6), st, stop=True)
    p.b((-3.25, -0.06, 2.6), (3.25, 0.28, 2.72), flat('kerbGrey', '#8f9698'))
    tones = (RED, '#4f6a5a', MID, '#3f5873', DARK, '#8f7a4a')
    for k in range(6):
        x, w, h = -2.65 + 1.06 * k, 0.38, 1.85 + 0.12 * (k % 3)
        for s in (-1, 1):
            p.w((x + s * w - 0.05, -0.08, 0), (x + s * w + 0.05, 0.0, h), OLD)
        p.w((x - w - 0.1, -0.09, h), (x + w + 0.1, 0.0, h + 0.1), OLD)
        p.w((x - w + 0.05, -0.05, 0.05), (x + w - 0.05, 0.0, h), tones[k])
        p.w((x - w - 0.05, -0.12, 0), (x + w + 0.05, 0.0, 0.06), DARK)
        if k % 2:
            for z in (0.25, h * 0.55):
                p.w((x - w + 0.1, -0.062, z), (x + w - 0.1, -0.05, z + h * 0.32), OLD)
        else:
            p.w((x - 0.006, -0.056, 0.06), (x + 0.006, -0.049, h), '#1f1a17')
            for z in (0.4, h - 0.4):
                p.b((x - w + 0.06, -0.062, z), (x + w - 0.06, -0.05, z + 0.05), dot(IRON))
        p.m.lathe([(0.03, -0.006), (0.042, 0), (0.03, 0.006)], BRASS(), n=9, M=Matrix.Translation((x + 0.14, -0.07, 1.0)) @ tilt(90))
        p.b((x + w + 0.08, -0.006, 1.2), (x + w + 0.15, 0.0, 1.55), flat('sheete2d8bf', PAPER))
        p.stop((x - w - 0.05, -0.1, 0), (x + w + 0.05, 0, h + 0.1))
        p.at(f'door{k}', (x, -0.06, 1.0), (x, -0.85, 0))


@piece('coatHooks', 1.6, 0.4, wall=True)
def _(p):  # a board of five hooks: a long coat, a staff with a worn grip, a pair of round glasses on a cord; z 0 is the floor
    p.w((-0.75, -0.03, 1.6), (0.75, 0.0, 1.75), OLD)
    for k in range(5):
        x = -0.6 + 0.3 * k
        p.rope([(x, -0.02, 1.7), (x, -0.1, 1.68), (x, -0.12, 1.74)], 0.011, dot(IRON))
    c, n = cloth('#4f5a44'), 7
    X = lambda i, w: -0.45 + w * (i / (n - 1) - 0.5)
    rows = [(1.71, 0.05, -0.1), (1.62, 0.36, -0.1), (1.2, 0.44, -0.12), (0.42, 0.56, -0.13)]
    p.sheet([(X(i, w), y - 0.035 * (i % 2), z) for z, w, y in rows for i in range(n)], c, [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(3) for i in range(n - 1)])
    p.sheet([(X(i, w), -0.015, z) for z, w, y in rows for i in range(n)], c, [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(3) for i in range(n - 1)])
    for s in (-1, 1):
        p.m.tube([((-0.45 + s * 0.17, -0.09, 1.6), 0.05), ((-0.45 + s * 0.24, -0.1, 1.25), 0.055), ((-0.45 + s * 0.23, -0.11, 0.98), 0.062)], c, n=7)
    p.rod((0.33, -0.22, 0.0), (0.3, -0.05, 1.72), 0.018, hexcol=PALE, n=7), p.rod((0.3175, -0.15, 0.95), (0.314, -0.127, 1.15), 0.0215, hexcol=DARK, n=7)
    p.rope([(0.0, -0.11, 1.72), (-0.06, -0.1, 1.55), (-0.045, -0.095, 1.46)], 0.0035, dot(INK), n=3), p.rope([(0.0, -0.11, 1.72), (0.06, -0.1, 1.55), (0.045, -0.095, 1.46)], 0.0035, dot(INK), n=3)
    for s in (-1, 1):
        p.m.lathe([(0.026, -0.003), (0.031, 0), (0.026, 0.003)], BRASS(), n=12, M=Matrix.Translation((s * 0.036, -0.095, 1.435)) @ tilt(90), loop=False)
        p.m.lathe([(0.027, 0), (0, 0)], HW.glass('#cfe0e0'), n=10, M=Matrix.Translation((s * 0.036, -0.0955, 1.435)) @ tilt(90), hint=(0, -1, 0))
    p.stop((-0.75, -0.2, 0.4), (0.45, 0.0, 1.75))
    p.at('hand', (0, -0.1, 1.45), (0, -0.85, 0))


@piece('washTrough', 3.0, 0.9)
def _(p):  # an ore washer's trough on trestles, sloping toward +x, a gate board in slots two thirds along, water behind it
    a = 0.055
    M = Matrix.Translation((0, 0, 0.72)) @ tilt(math.degrees(a), 'Y')
    p.b((-1.45, -0.3, 0), (1.45, 0.3, 0.05), wood(MID)['X'], M)
    for y in (-0.3, 0.25):
        p.b((-1.45, y, 0.05), (1.45, y + 0.05, 0.34), wood(OLD)['X'], M)
    p.b((-1.45, -0.25, 0.05), (-1.4, 0.25, 0.34), wood(OLD)['Y'], M)
    p.b((-1.4, -0.25, 0.05), (0.45, 0.25, 0.2), water(), M, skip=('bottom',))
    p.b((0.45, -0.25, 0.05), (0.49, 0.25, 0.46), wood(PALE)['Y'], M)
    p.b((0.4, -0.31, 0.05), (0.45, -0.24, 0.42), wood(DARK)['Z'], M), p.b((0.4, 0.24, 0.05), (0.45, 0.31, 0.42), wood(DARK)['Z'], M)
    p.b((0.44, -0.08, 0.46), (0.5, 0.08, 0.52), wood(PALE)['Y'], M)
    for k in range(4):
        p.b((0.65 + 0.2 * k, -0.25, 0.05), (0.68 + 0.2 * k, 0.25, 0.08), wood(DARK)['Y'], M)
    p.b((0.5, -0.25, 0.05), (1.4, 0.25, 0.062), flat('sandWet', '#a08a62'), M, skip=('bottom',))
    for x in (-1.1, 1.1):
        z = 0.72 - x * a
        for s in (-1, 1):
            p.m.strut((x, s * 0.38, 0), (x, s * 0.2, z), 0.06, 0.06, wood(DARK)['Z'])
        p.w((x - 0.04, -0.33, z - 0.07), (x + 0.04, 0.33, z), DARK)
    p.stop((-1.45, -0.33, 0), (1.45, 0.33, 1.05))
    p.at('hand', (0.47, -0.05, 1.2), (0.45, -0.9, 0))


@piece('treeGutter', 6.0, 0.4)
def _(p):  # a rain gutter of split cane slung in the trees: it runs along x from 0.35 up at -x to z 0 at +x, on rope slings
    a = 0.35 / 6
    n = 7
    prof = [(0.075 * math.cos(math.pi + math.pi * i / (n - 1)), 0.075 * math.sin(math.pi + math.pi * i / (n - 1))) for i in range(n)]
    for x0, x1, up in ((-3.0, -0.95, 0.03), (-1.05, 1.05, 0.015), (0.95, 3.0, 0)):
        z = lambda x: 0.075 + (3.0 - x) * a + up
        v = [(x0, y, z(x0) + q) for y, q in prof] + [(x1, y, z(x1) + q) for y, q in prof]
        p.sheet(v, dot(CANE), [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
        for x in (x0 + 0.5, x0 + 1.5):
            p.m.lathe([(0.076, -0.012), (0.084, 0), (0.076, 0.012)], dot('#8f8248'), n=10, M=Matrix.Translation((x, 0, z(x) - 0.002)) @ tilt(90, 'Y'))
        p.sheet([(x0, -0.05, z(x0) - 0.045), (x0, 0.05, z(x0) - 0.045), (x1, 0.05, z(x1) - 0.045), (x1, -0.05, z(x1) - 0.045)], water())
    for x in (-2.4, 0.0, 2.4):
        z = 0.075 + (3.0 - x) * a
        p.rope([(x, -0.085, z + 0.05), (x, 0, z - 0.095), (x, 0.085, z + 0.05), (x, 0, z + 0.5), (x, -0.085, z + 0.05)], 0.011)
        p.rope([(x, 0, z + 0.5), (x, 0, z + 0.95)], 0.011)
    p.at('look', (0, 0, 0.25), (0, -0.9, -1.4))


@piece('washTubStool', 1.4, 1.0)
def _(p):  # a washing tub with a ribbed board in it and suds, a low stool before it
    p.m.lathe([(0, 0), (0.34, 0), (0.4, 0.36), (0.37, 0.36), (0.33, 0.05), (0, 0.05)], wood(MID)['Z'], n=16, M=T(0.15, 0.1), sharp_rings=(1, 2, 3))
    for z, r in ((0.07, 0.354), (0.28, 0.39)):
        p.m.lathe([(r - 0.004, z - 0.016), (r + 0.009, z - 0.016), (r + 0.013, z + 0.016), (r, z + 0.016)], dot(IRON), n=16, M=T(0.15, 0.1), loop=True)
    p.m.lathe([(0.37, 0.27), (0, 0.27)], water(), n=14, M=T(0.15, 0.1), hint=(0, 0, 1))
    for x, y, r in ((0.02, 0.22, 0.09), (0.12, 0.28, 0.07), (0.3, 0.26, 0.08), (-0.06, 0.1, 0.06)):
        p.ball((x, y, 0.275), r, flat('sudsPale', '#e6ebea'), n=7, squash=(1, 1, 0.45), rings=4)
    M = Matrix.Translation((0.2, 0.0, 0.1)) @ tilt(-24)
    p.b((-0.15, 0, 0), (0.15, 0.03, 0.62), wood(PALE)['Z'], M)
    for k in range(8):
        p.b((-0.13, -0.014, 0.16 + 0.05 * k), (0.13, 0.0, 0.185 + 0.05 * k), wood(PALE)['X'], M)
    p.w((-0.36, -0.44, 0.2), (0.0, -0.18, 0.24), OLD)
    for x in (-0.33, -0.06):
        p.w((x, -0.42, 0), (x + 0.03, -0.2, 0.2), OLD)
    p.stop((-0.23, -0.27, 0), (0.55, 0.5, 0.36)), p.stop((-0.36, -0.44, 0), (0.0, -0.18, 0.24))
    p.at('sit', (-0.18, -0.31, 0.24), (-0.18, -0.85, 0), 0)


@piece('sandRound', 9.0, 9.0)
def _(p):  # a round of raked sand nine metres across, its furrows in rings, a kerb of stones and a bench at its +y side; z 0 is the ground
    n = 40 if p.lod == 0 else 24
    sand, line = flat('sandRaked', '#cdb98a', bands=True), flat('sandLine', '#b5a070')
    p.m.lathe([(4.1, 0.03), (0, 0.03)], sand, n=n, hint=(0, 0, 1))
    for k in range(9 if p.lod < 2 else 0):
        r = 0.55 + 0.41 * k
        p.m.lathe([(r + 0.05, 0.031), (r, 0.055), (r - 0.05, 0.031)], line, n=n, smooth=False, hint=(0, 0, 1))
    m = 44
    for k in range(m):
        a = 2 * math.pi * (k + 0.5) / m
        M = T(4.25 * math.cos(a), 4.25 * math.sin(a), 0, math.degrees(a))
        p.b((-0.13, -0.29, -0.1), (0.13, 0.29, 0.13 + 0.02 * (k % 3)), flat(('kerbGrey', 'kerbTop')[k % 2], ('#8f9698', '#8f8576')[k % 2]), M)
    p.w((-1.0, 3.45, 0.42), (1.0, 3.8, 0.48), MID)
    for x in (-0.8, 0.8):
        p.w((x - 0.05, 3.48, 0), (x + 0.05, 3.77, 0.42), OLD)
    p.stop((-1.0, 3.45, 0), (1.0, 3.8, 0.48))
    p.at('sit', (0, 3.62, 0.48), (0, 3.05, 0.03), 180), p.at('middle', (0, 0, 0.05), (0, -1.0, 0.03))


@piece('kneadingTrough', 2.0, 0.8)
def _(p):  # a kneading trough hewn from one log, dough of meal and blood in it for the hounds, a scraper on its rim
    M = Matrix.Translation((0, 0, 0.62))
    k, n = 7, 7
    xs = [-0.95 + 1.9 * i / (n - 1) for i in range(n)]
    out_ = [(0.34 * math.cos(math.pi + math.pi * j / (k - 1)), 0.34 * math.sin(math.pi + math.pi * j / (k - 1)) * 0.95 + 0.62) for j in range(k)]
    in_ = [(y * 0.82, 0.62 + (z - 0.62) * 0.76) for y, z in out_]
    v = [(x, y, z) for x in (-0.95, 0.95) for y, z in out_] + [(x, y, z) for x in (-0.84, 0.84) for y, z in in_]
    f = [(j, j + 1, k + j + 1, k + j) for j in range(k - 1)]
    w = wood('#8a6a4a')
    p.m.add(v, f, w['X'], smooth=False, hint=lambda c: Vector((0, c.y, c.z - 0.62)))
    p.m.add(v, [(2 * k + j, 2 * k + j + 1, 3 * k + j + 1, 3 * k + j) for j in range(k - 1)], wood(PALE)['X'], smooth=False, hint=lambda c: Vector((0, -c.y, 0.62 - c.z)))
    for a, b, s in ((0, 2 * k, -1), (k, 3 * k, 1)):
        p.m.add(v, [tuple(range(a, a + k))], w['Y'], smooth=False, hint=(s, 0, 0))
        p.m.add(v, [tuple(range(b, b + k))], wood(PALE)['Y'], smooth=False, hint=(-s, 0, 0))
        x0, x1 = sorted((s * 0.84, s * 0.95))
        p.b((x0, -0.34, 0.6), (x1, 0.34, 0.625), w['Y'])
    for s in (-1, 1):
        y0, y1 = sorted((s * 0.279, s * 0.34))
        p.b((-0.95, y0, 0.6), (0.95, y1, 0.625), w['X'])
    p.ball((-0.1, 0, 0.5), 0.22, flat('doughMeat', '#b07a62'), n=11, squash=(2.6, 0.95, 0.62), rings=6)
    for x in (-0.62, 0.62):
        for s in (-1, 1):
            p.m.strut((x, s * 0.36, 0), (x, s * 0.14, 0.38), 0.07, 0.07, wood(DARK)['Z'])
    p.b((0.5, -0.36, 0.625), (0.72, -0.24, 0.633), flat('blade', '#b9c0c2'), T(0, 0, 0, -8)), p.rod((0.6, -0.38, 0.645), (0.62, -0.2, 0.645), 0.012, hexcol=PALE)
    p.stop((-0.95, -0.36, 0), (0.95, 0.36, 0.64))
    p.at('hand', (0, -0.1, 0.62), (0, -0.95, 0))


@piece('hangingRings', 9.0, 1.7)
def _(p):  # seven rings on ropes from a beam on three frames, a hand's height apart, to swing along x
    for x in (-4.35, 0, 4.35):
        for s in (-1, 1):
            p.m.strut((x, s * 0.75, 0), (x, s * 0.06, 3.6), 0.13, 0.13, wood(OLD)['Z'])
        p.stop((x - 0.08, -0.75, 0), (x + 0.08, 0.75, 1.0)), p.stop((x - 0.08, -0.35, 1.0), (x + 0.08, 0.35, 3.6))
    p.w((-4.5, -0.09, 3.55), (4.5, 0.09, 3.75), DARK, stop=True)
    for k in range(7):
        x, z = -3.6 + 1.2 * k + (0.2 if k == 3 else 0), 2.1 + 0.14 * (k % 3)
        p.rope([(x, 0, 3.56), (x, 0, z + 0.17)], 0.016)
        p.m.lathe([(0.125, -0.018), (0.16, -0.018), (0.16, 0.018), (0.125, 0.018)], (wood(PALE)['Z'], cloth('#8f3a30'))[k == 6], n=14, M=Matrix.Translation((x, 0, z)) @ tilt(90, 'Y'), loop=True)
        p.at(f'ring{k}', (x, 0, z), (x, 0, 0))


@piece('beastGuJarOpen', 1.3, 1.0)
def _(p):  # the sect's jar with its lid off and leaning by it, dark inside, scratches on the inner lip
    c = flat('jar4b3a44', '#4b3a44', bands=True)
    p.m.lathe([(0, 0), (0.24, 0), (0.4, 0.22), (0.42, 0.45), (0.3, 0.7), (0.27, 0.78), (0.33, 0.84), (0.27, 0.85), (0.23, 0.76), (0.27, 0.66)], c, n=18, M=T(-0.15, 0))
    p.m.lathe([(0.3, 0.62), (0, 0.6)], flat('jarDeep', '#17141a'), n=14, M=T(-0.15, 0), hint=(0, 0, 1))
    p.m.lathe([(0.4, 0.44), (0.436, 0.47), (0.405, 0.5)], BRASS(), n=18, M=T(-0.15, 0))
    for k in range(5):
        a = -1.9 + 0.13 * k
        p.b((0.274, -0.004, 0.782), (0.3, 0.004, 0.8455), dot('#b9a99a'), T(-0.15, 0, 0, math.degrees(a) + 180))
    M = Matrix.Translation((0.42, -0.08, 0.3)) @ T(0, 0, 0, 12) @ tilt(74, 'Y')
    p.m.lathe([(0, -0.02), (0.32, -0.02), (0.34, 0.0), (0.32, 0.03), (0.08, 0.07), (0.05, 0.11), (0.06, 0.13), (0, 0.14)], c, n=16, M=M)
    p.stop((-0.53, -0.38, 0), (0.23, 0.38, 0.85)), p.stop((0.3, -0.38, 0), (0.55, 0.24, 0.6))
    p.at('look', (-0.15, -0.1, 0.85), (-0.15, -0.95, 0))


@piece('gardenGateSmall', 2.2, 0.5)
def _(p):  # a small gate in a gap for the hens: two posts, a lath gate as high as a hip, a leather hinge, a loop of rope
    for x in (-0.6, 0.6):
        p.w((x - 0.05, -0.05, 0), (x + 0.05, 0.05, 1.15), OLD, stop=True)
        p.m.lathe([(0.075, 0), (0.0, 0.07)], wood(DARK)['Z'], n=4, M=T(x, 0, 1.15, 45), smooth=False)
    for k in range(8):
        x = -0.47 + 0.134 * k
        p.w((x - 0.028, -0.045, 0.08), (x + 0.028, -0.025, 0.84 + 0.05 * math.sin(math.pi * k / 7)), PALE)
    for z in (0.2, 0.66):
        p.w((-0.52, -0.025, z), (0.52, 0.01, z + 0.06), MID)
        p.b((-0.6, -0.055, z + 0.005), (-0.46, -0.045, z + 0.055), cloth('#5b3a2c'))
    p.m.strut((-0.48, -0.006, 0.24), (0.48, -0.006, 0.68), 0.03, 0.05, wood(MID)['X'])
    p.rope([(0.5, -0.05, 0.86), (0.58, -0.07, 0.9), (0.67, 0.0, 0.88), (0.58, 0.07, 0.9), (0.5, 0.02, 0.86), (0.5, -0.05, 0.86)], 0.011)
    for s in (-1, 1):  # where the thorn hedge begins at either side
        for k in range(26 if p.lod == 0 else 12):
            x, z = s * (0.7 + 0.3 * p.rnd.random()), p.rnd.uniform(0.0, 0.9)
            q = Vector((p.rnd.uniform(-0.2, 0.2), p.rnd.uniform(-0.18, 0.18), p.rnd.uniform(0.12, 0.34)))
            p.m.tube([((x, 0, z), 0.012), ((x + q.x, q.y, z + q.z), 0.003)], dot('#4f4030'), n=3)
            p.ball((x + q.x * 0.7, q.y * 0.7, z + q.z * 0.7), 0.055, dot(('#5f7440', '#4f6438')[k % 2]), n=5, rings=3)
        x0, x1 = sorted((s * 0.62, s * 1.05))
        p.stop((x0, -0.14, 0), (x1, 0.14, 1.1))
    p.stop((-0.52, -0.05, 0), (0.52, 0.02, 0.85))
    p.at('hand', (0.45, -0.05, 0.85), (0.3, -0.75, 0))


@piece('perchPlatform', 56.0, 56.0)
def _(p):  # the Perch: a round floor of stone eighty paces across, a kerb, a stone bowl a man could sit in at its middle, four lanterns; its rock goes 3 m under z 0
    n = 48 if p.lod == 0 else 32 if p.lod == 1 else 20
    tones = ('#8b8a7e', '#7f8075', '#949286', '#86877b')
    rs = [2.4 if p.lod < 2 else 0, 8, 14, 20, 26]
    for j in range(4):
        p.m.lathe([(rs[j + 1], 0.3), (rs[j], 0.3)], flat('perchStone' + str(j), tones[j], bands=True), n=n, hint=(0, 0, 1), smooth=False)
    if p.lod < 2:
        p.m.lathe([(2.4, 0.3), (0, 0.3)], flat('perchStone1', tones[1], bands=True), n=n, hint=(0, 0, 1))
    p.m.lathe([(28, -3), (27.6, 0.0), (27.6, 0.55), (26, 0.55), (26, 0.3)], flat('perchKerb', '#75766c', bands=True), n=n, smooth=False, hint=lambda c: Vector((c.x, c.y, 0)) if math.hypot(c.x, c.y) > 27 else Vector((0, 0, 1)) if c.z > 0.5 else Vector((-c.x, -c.y, 0)))
    for j, r in enumerate((8, 14, 20)):
        p.m.lathe([(r + 0.14, 0.303), (r - 0.14, 0.303)], flat('perchJoint', '#5b5c54'), n=n, hint=(0, 0, 1))
    if p.lod == 0:
        for j in range(4):
            m = (12, 20, 28, 36)[j]
            for k in range(m):
                a = 2 * math.pi * (k + 0.5 * (j % 2)) / m
                p.b((rs[j] + 0.1, -0.05, 0.3), (rs[j + 1] - 0.1, 0.05, 0.303), flat('perchJoint', '#5b5c54'), T(0, 0, 0, math.degrees(a)), skip=('bottom',))
    bowl = flat('bowlStone', '#6f726b', bands=True)
    p.m.lathe([(0.7, 0.3), (0.6, 0.6), (1.2, 1.0), (1.45, 1.35), (1.3, 1.35), (1.05, 1.08), (0.5, 0.86), (0, 0.82)], bowl, n=20, sharp_rings=(3, 4))
    p.m.lathe([(1.16, 1.2), (0, 1.2)], water(), n=18, hint=(0, 0, 1))
    p.stop((-1.1, -1.1, 0.3), (1.1, 1.1, 1.35))
    for k in range(4):
        a = math.pi / 4 + math.pi / 2 * k
        x, y = 21.5 * math.cos(a), 21.5 * math.sin(a)
        p.b((x - 0.35, y - 0.35, 0.3), (x + 0.35, y + 0.35, 0.55), flat('perchKerb', '#75766c', bands=True))
        p.b((x - 0.16, y - 0.16, 0.55), (x + 0.16, y + 0.16, 1.7), bowl)
        p.b((x - 0.3, y - 0.3, 1.7), (x + 0.3, y + 0.3, 1.82), bowl)
        p.b((x - 0.2, y - 0.2, 1.82), (x + 0.2, y + 0.2, 2.25), flat('lanternPaperf0c070', '#f0c070'))
        for s in (-1, 1):
            for t in (-1, 1):
                p.b((x + s * 0.24 - 0.04, y + t * 0.24 - 0.04, 1.82), (x + s * 0.24 + 0.04, y + t * 0.24 + 0.04, 2.25), bowl)
        p.m.lathe([(0.55, 2.25), (0.5, 2.35), (0.1, 2.7), (0, 2.75)], bowl, n=4, M=T(x, y, 0, 45), smooth=False)
        p.stop((x - 0.35, y - 0.35, 0.3), (x + 0.35, y + 0.35, 2.7))
        p.at(f'lamp{k}', (x, y, 2.0))
    m = 16
    for k in range(m):  # the floor to stand on: slabs across the round, by their chords
        y0, y1 = -27.6 + 55.2 * k / m, -27.6 + 55.2 * (k + 1) / m
        q = max(abs(y0), abs(y1))
        w = math.sqrt(max(27.6 ** 2 - min(q, 26.6) ** 2, 0))
        p.stop((-w, y0, -3), (w, y1, 0.3))
    p.at('bowl', (0, -0.8, 1.35), (0, -1.9, 0.3))


BUILDINGS = PIECES
