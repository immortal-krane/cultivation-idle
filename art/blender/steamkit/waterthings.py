"""Things by and in the water that the places' second layer asks for (docs/world-plan/improve/record, src/steam/spots/more): locks, runnels, ice,
cast skins, tracks, lamps on the water, market boats. A set of its own (`--set waterthings`). A boat's z 0 is the water. See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []


def _slab(p, pts, z0, z1, mat, hint=None):
    """A flat shape with sides: `pts` its outline from above, against the clock."""
    n = len(pts)
    p.m.add([(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts], [tuple(range(n, 2 * n)), tuple(reversed(range(n)))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, smooth=False)


def _blob(p, rx, ry, n=14, rough=0.1):
    return [(rx * q * math.cos(2 * math.pi * i / n), ry * q * math.sin(2 * math.pi * i / n)) for i in range(n) for q in (p.rnd.uniform(1 - rough, 1 + rough),)]


@piece('greenVein', 6.0, 0.8)
def _(p):  # a line of green light a finger wide lying along the rock, forking twice; it burns after dark as lamp paper does
    glow = flat('lanternPaper7fe0a0', '#7fe0a0')
    y = lambda x: 0.22 * math.sin(1.3 * x) + 0.08 * math.sin(3.1 * x + 1)
    p.m.tube([((x, y(x), 0.012), 0.012 + 0.006 * math.sin(2.1 * x) ** 2) for x in [-3 + 0.25 * i for i in range(25)]], glow, n=5, cap_start=True, cap_end=True)
    for x0, s in ((-1.2, 1), (1.1, -1)):
        p.m.tube([((x0 + 0.17 * i, y(x0) + s * 0.055 * i ** 1.1, 0.01), 0.012 - 0.0022 * i) for i in range(6)], glow, n=4, cap_start=True, cap_end=True)
    p.at('look', (0, 0, 0.02), (0, -1.2, 0))


@piece('iceHole', 3.4, 2.8)
def _(p):  # a black square cut in white ice, its blocks set aside on the snow, the saw standing in the last of them
    ice, snow = flat('iceCut', '#b9d2da'), flat('snowFlat', SNOW)
    out_ = _blob(p, 1.65, 1.35, 16, 0.06)
    sq = [(-0.95, -0.85), (0.95, -0.85), (0.95, 0.85), (-0.95, 0.85)]
    ring = [out_[(i + 10) % 16] for i in range(16)]
    near = []
    for i in range(16):  # the square's edge, met by sixteen corners
        x, y = ring[i]
        q = min(0.95 / max(abs(x), 1e-6), 0.85 / max(abs(y), 1e-6))
        near.append((x * q, y * q))
    n = 16
    p.m.add([(x, y, -0.05) for x, y in ring] + [(x, y, 0.24) for x, y in near], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], snow, smooth=False, hint=(0, 0, 1))
    p.m.add([(x, y, 0.24) for x, y in near] + [(x, y, 0.02) for x, y in near], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], ice, smooth=False, hint=lambda c: Vector((-c.x, -c.y, 0)))
    p.m.add([(x, y, 0.06) for x, y in near], [tuple(range(n))], flat('iceWaterDark', '#1f2c34'), smooth=False, hint=(0, 0, 1))
    for x, y, a, w in ((1.32, 0.75, 12, 0.42), (1.35, 0.2, -7, 0.36), (1.3, 0.5, 30, 0.3)):
        z = 0.05 if w > 0.3 else 0.33
        p.b((-w / 2, -w * 0.42, z), (w / 2, w * 0.42, z + 0.27), ice, T(x, y, 0, a), stop=w > 0.3)
    st = flat('blade', '#b9c0c2')
    M = T(1.36, 0.02, 0.2, 20) @ tilt(12, 'Y')
    v = [(-0.03, 0, 0), (0.05, 0, 0.0), (0.075, 0, 0.75), (-0.06, 0, 0.75)]
    p.sheet([tuple(M @ Vector(q)) for q in v], st)
    for k in range(9):
        z = 0.06 + 0.075 * k
        p.sheet([tuple(M @ Vector(q)) for q in ((0.05 + 0.0033 * k * 0.9, 0, z), (0.075 + 0.0033 * k, 0, z + 0.035), (0.05 + 0.0033 * k, 0, z + 0.06))], st)
    p.rod((-0.12, 0, 0.77), (0.13, 0, 0.77), 0.018, hexcol=PALE, M=M)
    for s in (-1, 1):
        p.stop((-1.2, s * 1.05 - 0.2, 0), (1.2, s * 1.05 + 0.2, 0.22)), p.stop((s * 1.2 - 0.22, -1.0, 0), (s * 1.2 + 0.22, 1.0, 0.22))
    p.at('look', (0, -0.8, 0.1), (0, -1.7, 0))


@piece('emptyBasin', 4.0, 3.4)
def _(p):  # the lowest pool let out: a bowl of pink stone in two steps, the hole and its plug on a chain, a tide line, no picture on its floor
    pink, pale, dark = flat('poolPink', '#c59a90', bands=True), flat('poolPale', '#d8bcb0'), flat('poolDark', '#8f6a62')
    prof = [(1.0, -0.3), (1.0, 0.44), (0.95, 0.48), (0.86, 0.46), (0.8, 0.26), (0.62, 0.24), (0.56, 0.06), (0.0, 0.04)]
    n = 20
    ph = [p.rnd.uniform(0.94, 1.05) for _ in range(n)]
    v = [(1.9 * r * ph[i] * math.cos(2 * math.pi * i / n), 1.7 * r * ph[i] * math.sin(2 * math.pi * i / n), z) for r, z in prof[:-1] for i in range(n)] + [(0, 0, 0.04)]
    for j in range(len(prof) - 2):
        p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)], (pink, pale, pale, pink, pale, pink)[j], smooth=False, hint=(lambda c: Vector((c.x, c.y, 0.3))) if j < 2 else (lambda c: Vector((-c.x, -c.y, 1.5))))
    p.m.add(v, [((len(prof) - 2) * n + i, (len(prof) - 2) * n + (i + 1) % n, len(v) - 1) for i in range(n)], pale, smooth=False, hint=(0, 0, 1))
    p.m.lathe([(0.17, 0.004), (0.1, 0.006), (0, 0.007)], dark, n=12, M=T(0.3, -0.2, 0.05), hint=(0, 0, 1))
    p.turn((0.62, -0.3, 0.045), [(0, 0), (0.085, 0), (0.11, 0.09), (0.04, 0.1), (0.03, 0.14), (0, 0.14)], wood(OLD)['Z'], n=10)
    p.rope([(0.62, -0.3, 0.19), (0.8, -0.42, 0.08), (1.15, -0.7, 0.3), (1.3, -0.85, 0.5)], 0.012, dot(IRON))
    for k in range(5):  # wet patches
        a = k * 1.3
        p.m.add([(0.35 * k * 0.4 * math.cos(a) - 0.3 + x, 0.3 * math.sin(a) + y, 0.066) for x, y in _blob(p, 0.12, 0.08, 8)], [tuple(range(8))], dark, smooth=False, hint=(0, 0, 1)) if p.lod == 0 else None
    for a0 in range(12):
        a = 2 * math.pi * a0 / 12
        c, s = 1.9 * 0.92 * math.cos(a), 1.7 * 0.92 * math.sin(a)
        p.stop((c - 0.3, s - 0.3, 0), (c + 0.3, s + 0.3, 0.46)) if a0 % 3 else None
    p.at('look', (0, 0, 0.1), (0, -2.2, 0))


@piece('eelLockOpen', 2.2, 1.0)
def _(p):  # an eel lock in its ditch, the slatted gate drawn up between two posts and pinned, the water going through
    for x in (-0.82, 0.82):
        p.w((x - 0.09, -0.09, -0.7), (x + 0.09, 0.09, 2.0), OLD)
        p.stop((x - 0.12, -0.12, -0.7), (x + 0.12, 0.12, 2.0))
        p.w((x + (0.09 if x > 0 else -0.35), -0.045, -0.7), (x + (0.35 if x > 0 else -0.09), 0.045, 0.45), DARK)
    p.w((-1.0, -0.08, 1.92), (1.0, 0.08, 2.06), OLD)
    p.w((-0.73, -0.06, 0.38), (0.73, 0.06, 0.5), DARK)
    for k in range(9):  # the gate, up
        x = -0.62 + 0.155 * k
        p.w((x - 0.02, -0.02, 0.86), (x + 0.02, 0.02, 1.7), PALE)
    for z in (0.92, 1.28, 1.62):
        p.w((-0.72, -0.045, z), (0.72, -0.02, z + 0.07), MID)
    p.w((-0.05, -0.05, 1.6), (0.05, 0.02, 2.36), MID)
    for z in (2.12, 2.25):
        p.rod((0, -0.06, z), (0, 0.04, z), 0.014, dot(IRON))
    p.rod((-0.12, 0, 2.1), (0.12, 0, 2.1), 0.02, dot(IRON))
    p.b((-0.7, -0.5, -0.12), (0.7, 0.5, -0.06), water(), skip=('bottom',))
    for y in (0.16, 0.3):
        p.rod((-0.68, y, -0.05), (0.68, y, -0.05), 0.02, flat('foamPale', '#cfd8d6'), n=5)
    p.w((-1.05, -0.34, 0.5), (1.05, -0.1, 0.55), MID)  # the plank one stands on
    for x in (-0.9, 0.9):
        p.w((x - 0.04, -0.3, -0.5), (x + 0.04, -0.14, 0.5), DARK)
    p.stop((-1.05, -0.34, 0.45), (1.05, -0.1, 0.55))
    p.at('hand', (0, -0.05, 2.1), (0, -0.22, 0.55))


@piece('lockGateBeam', 4.2, 0.5)
def _(p):  # a new balance beam on a lock gate, squared and still yellow, iron strapped, its end rounded by nobody yet
    p.m.taper((0, 0), 0, 0.001, (0.01, 0.01), (0.01, 0.01), wood(PALE)['X'])
    new = '#c9a56a'
    p.w((-2.1, -0.15, 0.86), (2.1, 0.15, 1.16), new)
    p.b((-2.115, -0.12, 0.89), (-2.1, 0.12, 1.13), flat('endGrain', '#d8bb84'))
    p.b((2.1, -0.12, 0.89), (2.115, 0.12, 1.13), flat('endGrain', '#d8bb84'))
    for x in (0.95, 1.6):
        for lo, hi in (((x, -0.165, 0.85), (x + 0.09, -0.15, 1.175)), ((x, 0.15, 0.85), (x + 0.09, 0.165, 1.175)), ((x, -0.165, 1.16), (x + 0.09, 0.165, 1.175))):
            p.b(lo, hi, dot(IRON))
    p.w((1.2, -0.12, 0), (1.46, 0.12, 0.86), OLD)
    p.w((1.24, -0.09, 1.16), (1.42, 0.09, 1.34), OLD)
    for k in range(3):
        x = -1.8 + 0.5 * k
        p.rod((x, -0.17, 0.98), (x, -0.3, 0.98), 0.022, hexcol=OLD)
    p.w((-1.75, -0.1, 0), (-1.55, 0.1, 0.86), DARK)
    p.stop((-2.1, -0.15, 0.86), (2.1, 0.15, 1.16)), p.stop((1.2, -0.12, 0), (1.46, 0.12, 0.86)), p.stop((-1.75, -0.1, 0), (-1.55, 0.1, 0.86))
    p.at('hand', (-1.3, -0.2, 1.0), (-1.3, -0.85, 0))


@piece('springRunnel', 3.2, 1.0)
def _(p):  # water running again: a stone lip, a bed of pebbles, the thread of water falling twice on its way to -y
    M = T(0, 0, 0, 90)
    st = flat('runnelStone', '#7f7d74', bands=True)
    zs = lambda x: 0.26 if x < -0.9 else 0.14 if x < 0.4 else 0.02
    for a, b in ((-1.6, -0.9), (-0.9, 0.4), (0.4, 1.6)):
        z = zs((a + b) / 2)
        p.b((a, -0.2, -0.3), (b, 0.2, z - 0.03), st)
        p.b((a - 0.02, -0.14, z - 0.03), (b + 0.03, 0.14, z), water(), skip=('bottom',))
        p.b((b, -0.11, zs(b + 0.1) - 0.02 if b < 1.5 else -0.05), (b + 0.05, 0.11, z), flat('foamPale', '#cfd8d6'), skip=('bottom',))
    for s in (-1, 1):
        x = -1.55
        while x < 1.55:
            q = p.rnd.uniform(0.1, 0.19)
            p.boulder((x, s * (0.24 + q * 0.4), zs(x) - 0.04), (q * 1.1, q * 0.8, q * 0.85), n=6)
            x += q * 1.8
    p.at('look', (0, 0, 0.15), (0, -0.95, 0))


@piece('paperLampRow', 6.0, 1.4)
def _(p):  # seven paper lamps on the water, each a square of oiled paper on a leaf of wood, strung out as the stream has them; z 0 is the water
    for k in range(7):
        x, y = -2.6 + 0.87 * k, 0.42 * math.sin(1.7 * k)
        M = T(x, y, 0, 23 * k)
        q = 0.15 + 0.02 * (k % 3)
        p.w((-q * 1.15, -q * 1.15, -0.02), (q * 1.15, q * 1.15, 0.02), OLD, M)
        c = flat('lanternPaper' + ('f0c070', 'f2dfae', 'e8a06a')[k % 3], '#' + ('f0c070', 'f2dfae', 'e8a06a')[k % 3])
        for a in range(4):
            N = M @ T(0, 0, 0, 90 * a)
            p.sheet([tuple(N @ Vector(v)) for v in ((-q, -q, 0.02), (q, -q, 0.02), (q * 0.86, -q * 0.9, 0.3), (-q * 0.86, -q * 0.9, 0.3))], c)
        p.ball(tuple(M @ Vector((0, 0, 0.09))), 0.028, HW.flame(), n=6, squash=(1, 1, 1.8), rings=4)
        if k in (0, 3, 6):
            p.at(f'lamp{k}', (x, y, 0.2))
    p.at('look', (0, 0, 0.2), (0, -2.2, 0))


def _skin(p, line, r, wide=1.0):
    """A cast skin lying along `line`: thin, ringed, open along the belly, flatter than what wore it."""
    n, k = len(line), 9 if p.lod == 0 else 6
    pale, band = flat('castSkin', '#d3cfb8'), flat('castSkinBand', '#a8ab94')
    v = []
    for i, (x, y, z) in enumerate(line):
        a, b = line[max(0, i - 1)], line[min(n - 1, i + 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], 0)).normalized()
        side = Vector((-d.y, d.x, 0))
        t = i / (n - 1)
        q = r * (0.55 + 0.45 * math.sin(math.pi * min(1, t * 2.2 + 0.18))) if t < 0.4 else r * (1 - ((t - 0.4) / 0.6) ** 1.6 * 0.92)
        q *= 1 + 0.07 * (-1) ** i
        for j in range(k):
            g = math.radians(-118 + 236 * j / (k - 1))
            v.append(tuple(Vector((x, y, z)) + side * q * wide * math.sin(g) + Vector((0, 0, max(0.012, q * 0.42 * (math.cos(g) + 0.47)) + 0.01))))
    for i in range(n - 1):
        p.sheet(v, band if i % 3 == 1 else pale, [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for j in range(k - 1)])
    return v


@piece('serpentSkinSmall', 4.6, 1.5)
def _(p):  # one shed skin as long as a rowing boat, thin, open along the belly, its mouth still wide, the eyes' caps in it
    line = [(-2.1 + 0.2 * i, 0.38 * math.sin(0.62 * i), 0) for i in range(22)]
    _skin(p, line, 0.27)
    x, y, _z = line[0]
    pale = flat('castSkin', '#d3cfb8')
    d = Vector((line[1][0] - x, line[1][1] - y, 0)).normalized()
    M = T(x, y, 0, math.degrees(math.atan2(d.y, d.x)))
    for z, up in ((0.03, 0.0), (0.16, 0.09)):  # the two jaws
        p.sheet([tuple(M @ Vector(v)) for v in ((0.06, -0.17, z), (-0.16, -0.12, z + up * 0.8), (-0.25, 0, z + up), (-0.16, 0.12, z + up * 0.8), (0.06, 0.17, z))], pale)
    for s in (-1, 1):
        p.ball(tuple(M @ Vector((-0.06, s * 0.1, 0.225))), 0.035, HW.glass('#cfd6c4'), n=7, squash=(1, 1, 0.5))
    p.at('look', (0, 0, 0.15), (0, -1.0, 0))


@piece('serpentSkinLong', 9.0, 2.0)
def _(p):  # a skin as long as a boat, laid down a stair: it drops 2.4 m from its head at -x to its tail; z 0 is the stair's foot
    line = [(-4.3 + 0.36 * i, 0.3 * math.sin(0.5 * i), max(0.0, 2.4 - 0.3 * round((0.36 * i) / 1.08) * 1.0)) for i in range(25)]
    _skin(p, line, 0.5, 1.05)
    p.at('look', (0, 0, 1.3), (0, -1.6, 0.0))


@piece('mudPrints', 5.0, 3.0)
def _(p):  # a flat of wet mud with three trails over it: a heron's, a turtle's with its tail between, a boot that turned back
    mud, dark = flat('mudFlat', '#6b5c48', bands=True), flat('mudPrint', '#463b2f')
    _slab(p, _blob(p, 2.45, 1.45, 18, 0.07), -0.12, 0.012, mud)
    z = 0.0155
    def patch(x, y, a, outline, s=1.0):
        M = T(x, y, z, a)
        p.m.add([tuple(M @ Vector((u * s, w * s, 0))) for u, w in outline], [tuple(range(len(outline)))], dark, smooth=False, hint=(0, 0, 1))
    toe = lambda a, l: [(0.012 * math.sin(a), -0.012 * math.cos(a)), (l * math.cos(a), l * math.sin(a)), (-0.012 * math.sin(a), 0.012 * math.cos(a))]
    for k in range(10):
        for a in (-0.6, 0, 0.6, math.pi):
            patch(-2.0 + 0.4 * k, 0.75 + 0.1 * (-1) ** k - 0.05 * k, -8, toe(a, 0.13 if a < 3 else 0.07))
    for k in range(12):
        x, y = -1.9 + 0.33 * k, -0.2 + 0.018 * k * k * 0.5
        for s in (-1, 1):
            patch(x + 0.1 * (s > 0), y + s * 0.2, 12 * s, [(-0.07, -0.05), (0.06, -0.07), (0.11, 0), (0.06, 0.07), (-0.07, 0.05)])
        patch(x, y, 4, [(-0.12, -0.012), (0.12, -0.012), (0.12, 0.012), (-0.12, 0.012)])
    sole = [(-0.13, -0.035), (-0.03, -0.04), (0.06, -0.055), (0.13, -0.03), (0.14, 0.02), (0.06, 0.05), (-0.03, 0.035), (-0.13, 0.035)]
    for k in range(5):
        patch(0.0 + 0.36 * k, -0.95 + 0.09 * (-1) ** k + 0.05 * k, 8, sole)
        patch(1.5 - 0.36 * k, -0.65 + 0.09 * (-1) ** k + 0.02 * k, 186, sole)
    p.at('look', (0, 0, 0.02), (0, -1.9, 0))


@piece('paperFootmarks', 5.0, 0.9)
def _(p):  # a double row of prints hardly there: shallow, close together, as something would leave that weighs what paper does
    pale = flat('sandLight', '#c9b98f')
    for row, y0 in enumerate((-0.24, 0.24)):
        for k in range(15):
            M = T(-2.35 + 0.335 * k + 0.1 * row, y0 + 0.07 * (-1) ** k, 0.006, 4 * (-1) ** k)
            v = [(-0.1, -0.026), (0.0, -0.03), (0.09, -0.024), (0.11, 0.0), (0.09, 0.024), (0.0, 0.03), (-0.1, 0.026)]
            p.m.add([tuple(M @ Vector((x, y, 0))) for x, y in v], [tuple(range(7))], pale, smooth=False, hint=(0, 0, 1))
    p.at('look', (0, 0, 0.01), (0, -1.2, 0))


@piece('lotusBasins', 2.4, 0.7)
def _(p):  # three wide bowls on a plank over two stones, one pale flower in each, a stone on the rim of the middle one
    p.w((-1.2, -0.26, 0.26), (1.2, 0.26, 0.32), OLD)
    for x in (-0.85, 0.85):
        p.boulder((x, 0, 0.08), (0.24, 0.26, 0.2), n=8)
    for k in range(3):
        x = -0.76 + 0.76 * k
        p.bowl((x, 0, 0.32), 0.29, flat(('basinGreen', 'basinBlue', 'basinClay')[k], ('#6f8f82', '#5f7f96', '#a5714f')[k]), n=16, deep=0.62, full=water())
        for j in range(3):
            a = 2.1 * j + k
            p.m.lathe([(0.075, 0.002), (0, 0.0)], flat('lotusLeaf', '#5f8a5a'), n=9, M=T(x + 0.15 * math.cos(a), 0.15 * math.sin(a), 0.478), hint=(0, 0, 1))
        for ring, (r, up, n) in enumerate(((0.035, 0.07, 7), (0.06, 0.045, 8))):
            for j in range(n):
                a = 2 * math.pi * (j + 0.5 * ring) / n
                c, s = math.cos(a), math.sin(a)
                q = lambda u, w, z: (x + 0.0 + u * c - w * s, u * s + w * c, 0.482 + z)
                p.sheet([q(0.005, 0, 0), q(r * 0.8, -0.016, up * 0.45), q(r * 1.35, 0, up), q(r * 0.8, 0.016, up * 0.45)], flat(('lotusPink', 'lotusPale')[ring], ('#e3b6b8', '#ead9d6')[ring]))
        p.ball((x, 0, 0.5), 0.018, dot('#c9b04a'), n=6, rings=4)
    p.boulder((0.0, -0.265, 0.505), (0.06, 0.05, 0.035), n=7, foot=False)
    p.stop((-1.2, -0.28, 0), (1.2, 0.28, 0.5))
    p.at('look', (0, 0, 0.5), (0, -0.95, 0))


@piece('shieldLid', 2.4, 2.4)
def _(p):  # six shields laid over a well as a lid, each on the next one's rim, a rope through their grips
    tones = ('#8f4a3c', '#3f5f86', '#6b5a47', '#5d6b4a', '#a5813e', '#4b4d50')
    for k in range(6):
        a = math.radians(60 * k)
        M = T(0.58 * math.cos(a), 0.58 * math.sin(a), 0.1 + 0.006 * k, 60 * k) @ tilt(-7, 'Y') @ tilt(4)
        c = flat('shield' + tones[k].lstrip('#'), tones[k])
        p.m.lathe([(0, -0.02), (0.54, -0.035), (0.56, -0.01), (0.54, 0.015), (0.4, 0.05), (0.12, 0.075), (0.11, 0.1), (0.05, 0.13), (0, 0.13)], c, n=16, M=M, smooth=False)
        p.m.lathe([(0.5, 0.02), (0.55, 0.012), (0.565, -0.012), (0.53, -0.03)], flat('cageIron', '#4a4845'), n=16, M=M, smooth=False)
        p.m.lathe([(0.115, 0.078), (0.12, 0.1), (0.05, 0.14), (0, 0.142)], flat('cageIron', '#4a4845'), n=10, M=M)
    p.rope([(1.12 * math.cos(math.radians(60 * k)), 1.12 * math.sin(math.radians(60 * k)), 0.13 + 0.03 * (k % 2)) for k in range(7)], 0.018)
    p.stop((-0.95, -0.95, 0), (0.95, 0.95, 0.2))
    p.at('look', (0, 0, 0.2), (0, -1.45, 0))


@piece('wellHouse', 3.4, 2.8)
def _(p):  # a small shingled roof on four posts over a well of field stone, a windlass, a bench under the eave
    st = P.stone(0.4, 0.2, hexcol=GREY)
    p.m.lathe([(0.62, 0), (0.62, 0.7), (0.66, 0.72), (0.66, 0.8), (0.44, 0.8), (0.44, -0.4)], st, n=14, M=T(0.35, 0.1), smooth=False)
    p.m.lathe([(0.46, 0.25), (0, 0.25)], flat('iceWaterDark', '#1f2c34'), n=12, M=T(0.35, 0.1), hint=(0, 0, 1))
    for x in (-1.35, 1.35):
        for y in (-0.95, 0.95):
            p.w((x - 0.07, y - 0.07, 0), (x + 0.07, y + 0.07, 2.1), OLD, stop=True)
            p.boulder((x, y, 0.0), (0.17, 0.17, 0.1), n=6)
        p.w((x - 0.06, -1.15, 2.08), (x + 0.06, 1.15, 2.2), OLD)
    for y in (-0.95, 0.95):
        p.w((-1.55, y - 0.06, 2.0), (1.55, y + 0.06, 2.12), OLD)
    n, rise = 6, 0.85
    for s in (-1, 1):  # shingles in lapped rows, with a little snow left on the upper ones
        for k in range(n):
            t0, t1 = k / n, (k + 1) / n
            y0, y1 = s * 1.38 * (1 - t0), s * 1.38 * (1 - t1)
            z0, z1 = 2.12 + rise * t0, 2.12 + rise * t1
            v = [(-1.7, y0, z0), (1.7, y0, z0), (1.7, y1, z1 + 0.0), (-1.7, y1, z1 + 0.0), (-1.7, y0, z0 + 0.07), (1.7, y0, z0 + 0.07), (1.7, y1, z1 + 0.03), (-1.7, y1, z1 + 0.03)]
            p.m.add(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)], flat(('shingleA', 'shingleB')[k % 2], ('#6f6354', '#7d705f')[k % 2]), smooth=False)
        for x in (-1.6, 1.6):
            p.m.add([(x, s * 1.2, 2.12), (x, 0, 2.12), (x, 0, 2.12 + rise * 0.98)], [(0, 1, 2)], wood(OLD)['Z'], smooth=False, hint=(x, 0, 0))
            p.m.add([(x * 0.985, s * 1.2, 2.12), (x * 0.985, 0, 2.12), (x * 0.985, 0, 2.12 + rise * 0.98)], [(0, 1, 2)], wood(OLD)['Z'], smooth=False, hint=(-x, 0, 0))
    p.w((-1.75, -0.08, 2.95), (1.75, 0.08, 3.04), DARK)
    for x in (-0.38, 1.08):
        p.w((x - 0.05, 0.05, 0.6), (x + 0.05, 0.15, 1.3), OLD)
    p.rod((-0.5, 0.1, 1.24), (1.25, 0.1, 1.24), 0.055, hexcol=MID, n=8)
    p.rod((1.25, 0.1, 1.24), (1.25, -0.16, 1.1), 0.02, hexcol=PALE), p.rod((1.23, -0.16, 1.1), (1.42, -0.16, 1.1), 0.02, hexcol=PALE)
    p.rope([(0.35, 0.045, 1.24), (0.35, 0.045, 0.98)], 0.014)
    p.turn((0.35, 0.045, 0.74), [(0, 0), (0.1, 0), (0.12, 0.22), (0.105, 0.22), (0.09, 0.03), (0, 0.03)], wood(PALE)['Z'], n=10)
    p.w((-1.2, -0.75, 0.4), (-0.8, 0.75, 0.46), MID, stop=True)
    for y in (-0.6, 0.6):
        p.w((-1.14, y - 0.04, 0), (-0.86, y + 0.04, 0.4), OLD)
    p.stop((-0.3, -0.55, 0), (1.0, 0.75, 0.8))
    p.at('hand', (0.35, 0.1, 1.0), (0.35, -0.95, 0))
    p.at('sit', (-1.0, 0, 0.46), (-0.55, 0, 0), 90)


@piece('ferryRopeNew', 4.0, 0.8)
def _(p):  # the new rope: turned three times round a post at the landing, its end running off along +x toward the water, a spare coil beside
    p.w((-1.8, -0.1, -0.4), (-1.6, 0.1, 1.25), OLD, stop=True)
    p.w((-1.83, -0.13, 1.25), (-1.57, 0.13, 1.31), DARK)
    new = flat('ropeNew', '#d8c088')
    for k in range(3):
        p.m.lathe([(0.135, 0), (0.165, -0.03), (0.195, 0), (0.165, 0.03)], new, n=10, M=T(-1.7, 0, 0.86 + 0.062 * k), loop=True)
    p.rope([Vector(q) for q in slack((-1.62, -0.15, 0.9), (2.0, 0.0, 0.5), 0.12)], 0.03, new, n=7)
    p.coil((-1.15, 0.2, 0.03), 0.26, new, turns=4, t=0.03)
    p.at('hand', (-1.6, -0.15, 0.95), (-1.5, -0.85, 0))
    p.at('end', (2.0, 0, 0.5))


def _punt(p, long, wide, high, tone=OLD):
    """A flat boat along X, its floor a hand under the water."""
    a, b = long / 2, wide / 2
    v = [(-a, -b * 0.7, high + 0.08), (-a, b * 0.7, high + 0.08), (a, b * 0.7, high + 0.08), (a, -b * 0.7, high + 0.08), (-a * 0.7, -b * 0.85, -0.12), (-a * 0.7, b * 0.85, -0.12), (a * 0.7, b * 0.85, -0.12), (a * 0.7, -b * 0.85, -0.12),
         (-a * 0.68, -b, high), (-a * 0.68, b, high), (a * 0.68, b, high), (a * 0.68, -b, high)]
    f = [(4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (4, 7, 11, 8), (5, 9, 10, 6), (0, 4, 8), (3, 11, 7), (1, 9, 5), (2, 6, 10)]
    p.sheet(v, wood(tone)['X'], f)
    rim = [0, 8, 11, 3, 2, 10, 9, 1, 0]
    for i, j in zip(rim, rim[1:]):
        p.m.strut(v[i], v[j], 0.06, 0.05, wood(DARK)['X'])
    p.w((-a * 0.7, -b * 0.8, -0.02), (a * 0.7, b * 0.8, 0.02), MID)
    p.stop((-a * 0.8, -b, -0.12), (a * 0.8, b, 0.02))
    for s in (-1, 1):
        p.stop((-a * 0.8, s * b - 0.05, 0), (a * 0.8, s * b + 0.05, high))


@piece('eelMarketBoatShop', 4.6, 1.2)
def _(p):  # a narrow boat that is a shop: two poles, a line between them with ladles, bags and a lantern, baskets along the floor
    _punt(p, 4.6, 1.1, 0.34)
    for x in (-1.45, 1.45):
        p.rod((x, 0.3, 0.0), (x, 0.3, 1.9), 0.03, hexcol=OLD)
    p.rope([Vector(q) for q in slack((-1.45, 0.3, 1.85), (1.45, 0.3, 1.85), 0.1)], 0.012)
    for k in range(9):
        x = -1.2 + 0.3 * k
        z = 1.85 - 0.1 * (1 - (x / 1.45) ** 2)
        kind = k % 4
        p.rope([(x, 0.3, z), (x, 0.3, z - 0.12)], 0.005)
        if k == 4:
            P.lantern(p.m, (x, 0.3, z - 0.08), r=0.13, paper=LAMP)
        elif kind == 0:
            p.rod((x, 0.3, z - 0.1), (x, 0.3, z - 0.42), 0.011, hexcol=PALE), p.bowl((x, 0.3, z - 0.48), 0.06, wood(PALE)['Z'], n=8)
        elif kind == 1:
            p.turn((x, 0.3, z - 0.42), [(0, 0), (0.08, 0.02), (0.1, 0.14), (0.035, 0.27), (0.045, 0.31), (0, 0.31)], cloth(('#8f4a3c', '#3f6a8c')[k % 8 == 1]), n=8)
        elif kind == 2:
            p.disc((x, 0.3, z - 0.26), 0.12, 0.02, flat('wickerc9a55c', '#c9a55c'), 'Y', n=12)
        else:
            p.m.tube([((x, 0.3, z - 0.1), 0.022), ((x + 0.02, 0.29, z - 0.3), 0.026), ((x - 0.01, 0.3, z - 0.55), 0.006)], flat('eel', '#4b5248'), n=6, cap_start=True, cap_end=True)
    for k in range(5):
        x = -1.1 + 0.52 * k
        P.basket(p.m, (x, -0.18 + 0.05 * (k % 2), 0.02), r=0.2, h=0.24)
        p.ball((x, -0.18 + 0.05 * (k % 2), 0.2), 0.15, dot(('#8fae5a', '#c9854a', '#4b5248', '#d8cdb2', '#a5433a')[k]), n=7, squash=(1, 1, 0.5))
    p.at('stand', (1.0, 0, 0.02), (1.75, -0.05, 0.02), 0)
    p.at('lampLine', (0.0, 0.3, 1.55))
    p.at('look', (0, -0.3, 0.6), (0, -1.2, 0.0))


@piece('eelMarketBoatSoup', 2.2, 1.1)
def _(p):  # a boat no bigger than a door with a fire at one end: a clay stove and its pot, three bowls, a seat, a mat roof on two hoops over the cook
    _punt(p, 2.2, 1.05, 0.3)
    p.turn((-0.62, 0, 0.02), [(0, 0), (0.17, 0), (0.22, 0.3), (0.18, 0.32), (0.15, 0.1), (0, 0.1)], flat('stoveClay', '#a5714f'), n=12)
    p.m.lathe([(0.16, 0.12), (0, 0.16)], HW.coals(), n=9, M=T(-0.62, 0, 0.02), hint=(0, 0, 1))
    p.b((-0.7, -0.215, 0.07), (-0.54, -0.18, 0.2), HW.coals())
    p.pot((-0.62, 0, 0.3), 0.2, 0.22, dot(IRON), n=12, neck=0.8)
    p.m.lathe([(0.15, 0), (0, 0.004)], flat('soup', '#c98f4a'), n=12, M=T(-0.62, 0, 0.485), hint=(0, 0, 1))
    p.rod((-0.62, 0.05, 0.48), (-0.45, 0.16, 0.78), 0.011, hexcol=PALE)
    p.w((-0.32, -0.38, 0.28), (-0.12, 0.38, 0.32), MID)
    for k in range(3):
        p.bowl((-0.22, -0.24 + 0.24 * k, 0.32), 0.075, flat('bowl5f7f96', '#5f7f96'), n=9, full=flat('soup', '#c98f4a') if k else None)
    p.w((0.3, -0.36, 0.26), (0.55, 0.36, 0.31), MID)
    n = 8
    for x in (0.12, 0.78):
        p.rope([(x, 0.5 * math.cos(math.pi * i / n), 0.32 + 0.98 * math.sin(math.pi * i / n) ** 0.7) for i in range(n + 1)], 0.016, dot(CANE))
    mat = [(x, 0.515 * math.cos(math.pi * i / n), 0.33 + 1.0 * math.sin(math.pi * i / n) ** 0.7) for x in (0.05, 0.85) for i in range(2, n - 1)]
    k = n - 3
    p.sheet(mat, flat('wickerc9a55c', '#c9a55c'), [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)])
    p.at('smoke', (-0.62, 0, 0.6))
    p.at('cook', (-0.6, 0, 0.5), (0.42, 0, 0.3), 270)
    p.at('look', (-0.2, -0.3, 0.4), (-0.2, -1.1, 0.0))


@piece('tenthStone', 1.6, 1.2)
def _(p):  # a flat stone, hollowed in the middle by feet: to lie under clear water
    n = 14
    o = _blob(p, 0.78, 0.58, n, 0.08)
    st, worn = flat('stepStone', '#8a877c', bands=True), flat('stepWorn', '#a19d90')
    rows = [(1.0, -0.2), (1.02, 0.02), (0.9, 0.08), (0.55, 0.06), (0.25, 0.035)]
    v = [(x * r, y * r, z) for r, z in rows for x, y in o] + [(0, 0, 0.03)]
    for j in range(4):
        p.m.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)], st if j < 2 else worn, smooth=False, hint=lambda c: Vector((c.x * 0.5, c.y * 0.5, 0.6)))
    p.m.add(v, [(4 * n + i, 4 * n + (i + 1) % n, 5 * n) for i in range(n)], worn, smooth=False, hint=(0, 0, 1))
    p.stop((-0.7, -0.5, -0.2), (0.7, 0.5, 0.06))
    p.at('stand', (0, 0, 0.05), (0, 0, 0.05))


BUILDINGS = PIECES
