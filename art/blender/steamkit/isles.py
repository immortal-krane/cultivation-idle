"""The Thousand Isles' own: the limestone stacks with woods on their heads, the corals, the lighthouses on the reefs, the
harbour bell and the palace of Pearlhaven, the pearl divers' houses and their floats, the pirates' hulk, the wreck in its
pool, an island that breathes, and one that was not on last year's chart.
Unity puts them out by the region's plan (Regions/thousandIsles.json); boats, piers and stilt houses come from coast.py and willow.py.

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground, or from the water for what stands in it.
Those that are walked on as they lie also hand over a 'mesh'.
"""
import math

from mathutils import Matrix, Vector, noise

import kit
import kits
import parts as P
import landmarks as L
import memorial
import gathering as G
import market
import coast
from mire import _deck
from soul import _begin as _start

LIME, LIME_DARK, LIME_LIT = '#8d8e83', '#72746c', '#a5a596'
GREEN, GREEN_LIT, GREEN_DARK = '#5f8f45', '#7fa64f', '#476f3a'
WHITE, RED, GILT = '#e6e0d0', '#a8382c', '#d0a043'
DECK, POST, REED = '#94754f', '#574737', '#a8935c'
TILE = '#3f5f63'  # the isles' roofs are the sea's colour


def _begin(spec, lod):
    look, m, rnd = _start(spec, lod)
    look.frame, look.tile = P.timber(RED), TILE
    return look, m, rnd


def _solid(m, cols, lo, hi, mat, **more):
    m.box(lo, hi, mat, **more)
    cols.append((lo, hi))


def _lime():
    return [P.flat(h, name=f'isleLime{i}', bands=True) for i, h in enumerate((LIME, LIME_DARK, LIME_LIT))]


def _leaves():
    return [P.flat(h, name=f'isleLeaf{i}') for i, h in enumerate((GREEN_DARK, GREEN, GREEN_LIT))]


def _turn(a):
    return Vector((math.cos(a), math.sin(a), 0))


# -- limestone --------------------------------------------------------------------------------------------------

def _bush(m, rnd, at, r, lod, flat=0.62):
    """A clump of wood on a rock's head."""
    leaf = _leaves()
    memorial.ragged(m, rnd, at, r * 1.1, leaf, lod, flat, count=16)


def _karst(m, cols, rnd, at, r, tall, lod, foot=-5.0):
    """One stack of limestone: cut by the rain into flutes from head to foot, its sides sheer and its head broken, waisted at the
    tide, with woods on its head and wherever there is a ledge to hold them."""
    mats, n, rows = _lime(), 30 if lod == 0 else 16 if lod == 1 else 8, 9 if lod == 0 else 6 if lod == 1 else 3
    seed = Vector((rnd.uniform(-50, 50), rnd.uniform(-50, 50), 0))
    ledges = sorted(rnd.uniform(0.28, 0.85) for _ in range(3))

    def flute(a, up):  # how far a place stands out of the rock, -1 to 1: deep runnels, wandering a little on their way down
        d = _turn(a + 0.25 * noise.noise(Vector((up * 2.2, 3.1, 0)) + seed))
        return 1.5 * noise.noise(d * 2.9 + seed) + 0.6 * noise.noise(d * 7.5 + seed + Vector((0, 0, up * 1.2)))

    def head(a):  # its top is not level: one side has come down
        return tall * (1 - 0.16 * max(0.0, noise.noise(_turn(a) * 1.3 + seed + Vector((0, 0, 9)))) * 2 - 0.06 * (1 - flute(a, 1)))

    def side(a, t):
        z = foot + (head(a) - foot) * t
        up = max(0.0, z) / tall
        w = 1.04 - 0.22 * up - 0.16 * up ** 6
        for k, q in enumerate(ledges):  # a ledge runs only part of the way round
            part = max(0.0, math.cos(a - 2.1 * k - seed.x))
            w += part * (0.2 * math.exp(-((up - q) / 0.06) ** 2) - 0.08 * math.exp(-((up - q + 0.12) / 0.06) ** 2))
        w -= 0.14 * math.exp(-((z - 0.4) / 0.7) ** 2)  # where the sea has been at it
        w *= 1 + 0.2 * flute(a, up)
        return Vector((at[0], at[1], z)) + _turn(a) * r * w
    ring = [2 * math.pi * i / n for i in range(n)]
    v = [tuple(side(a, j / rows)) for j in range(rows + 1) for a in ring]
    tone = [0 if abs(q) < 0.22 else 1 if q < 0 else 2 for q in (flute(a + math.pi / n, 0.5) for a in ring)]  # dark down in the runnels, pale on the ribs
    for k in range(3):
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n) if tone[i] == k]
        if f:
            m.add(v, f, mats[k], smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], 0.2)))
    m.add(v[rows * n:] + [(at[0], at[1], tall * 0.97)], [(i, (i + 1) % n, n) for i in range(n)], _leaves()[0], smooth=False, hint=(0, 0, 1))
    for w, z0, z1 in ((0.78, foot, tall * 0.55), (0.55, tall * 0.55, tall * 0.95)):
        cols.append(((at[0] - r * w, at[1] - r * w, z0), (at[0] + r * w, at[1] + r * w, z1)))
    count = (15, 9, 5)[lod]
    for k in range(count):  # the wood on its head spills over the edge
        a, q = k * 2.399, 0.82 * math.sqrt((k + 0.2) / count)
        p = side(a, 1)
        _bush(m, rnd, (at[0] + (p.x - at[0]) * q, at[1] + (p.y - at[1]) * q, tall * 0.97 + (p.z - tall * 0.97) * q + 0.2), r * rnd.uniform(0.2, 0.36) * (1.1 - 0.4 * q), max(lod, int(r < 3)), flat=0.75)
    if lod < 2:
        for k, q in enumerate(ledges):
            for j in range(6):
                a = 2.1 * k + seed.x + rnd.uniform(-1.1, 1.1)
                p = side(a, ((q + 0.045) * tall - foot) / (head(a) - foot))
                _bush(m, rnd, (at[0] + (p.x - at[0]) * 0.97, at[1] + (p.y - at[1]) * 0.97, p.z), r * rnd.uniform(0.16, 0.27), 1, flat=0.7)


def karst(spec, lod=0):
    """Limestone stacks standing in the sea, one or a family, as the painting has them everywhere."""
    _, m, rnd = _begin(spec, lod)
    cols = []
    for x, y, r, h in spec['stacks']:
        _karst(m, cols, rnd, (x, y), r, h, lod)
    return L._out(m, cols, max(q[3] for q in spec['stacks']) + 2)


def karst_arch(spec, lod=0):
    """Two stacks the sea has not finished parting: a bridge of rock between them, with a wood on it, and room to row under."""
    _, m, rnd = _begin(spec, lod)
    cols = []
    _karst(m, cols, rnd, (-10.0, 0), 5.6, 13.0, lod)
    _karst(m, cols, rnd, (10.4, 0.8), 5.0, 10.5, lod)
    mats, n, rows = _lime(), 12 if lod == 0 else 8 if lod == 1 else 6, 10 if lod < 2 else 5

    def skin(i, j):
        t, a = j / rows, 2 * math.pi * i / n
        c = Vector((-9.0 + 18.6 * t, 0.8 * t, 8.6 + 1.6 * math.sin(math.pi * t) - 1.6 * t))
        w = (2.9 + 1.7 * (2 * t - 1) ** 2) * (1 + 0.25 * noise.noise(Vector((2 * math.cos(a) + 31.7, 2 * math.sin(a), 5 * t))))
        return tuple(c + Vector((0, w * math.cos(a), 0.72 * w * math.sin(a))))
    v = [skin(i, j) for j in range(rows + 1) for i in range(n)]
    for k in range(3):
        f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n) if (i * 5 // n + i) % 3 == k]
        m.add(v, f, mats[k], smooth=False, hint=lambda c: Vector((0, c.y - 0.4, c.z - 9.0)))
    count = 6 if lod < 2 else 3
    for k in range(count):
        _bush(m, rnd, (-6 + 12.4 * k / (count - 1), rnd.uniform(-0.7, 0.9), 11.4 - 0.2 * k), rnd.uniform(1.2, 1.7), lod)
    cols.append(((-7, -2.4, 7.4), (7, 2.8, 11.0)))
    return L._out(m, cols, 15)


# -- under the water ----------------------------------------------------------------------------------------------

def coral(spec, lod=0):
    """A coral head, seen down through clear water: branching, plated, round. It comes to a hand under the surface."""
    _, m, rnd = _begin(spec, lod)
    tones = [P.flat(c, name='isleCoral' + c[1:]) for c in spec['tones']]
    R, lowest, count = spec['w'] / 2, -2.7, (26, 14, 7)[lod]
    m.lathe([(R, lowest - 1), (R * 0.85, lowest), (R * 0.5, lowest + 0.5), (0, lowest + 0.65)], P.flat('#8f8a72', name='isleReef', bands=True), n=10 if lod == 0 else 6, smooth=False)
    for k in range(count):
        q = R * 0.92 * math.sqrt((k + 0.5) / count)
        x, y, _ = _turn(k * 2.399) * q
        z, tone = lowest + 0.55 * (1 - q / R) - 0.1, tones[k % len(tones)]
        tall = rnd.uniform(0.9, 2.2) * (1.05 - 0.45 * q / R)
        kind = k % 3 if lod < 2 else 1
        if kind == 0:  # branches
            for b in range(5 if lod == 0 else 3):
                lean = _turn(b * 2.4 + k) * tall * 0.42
                knee = Vector((x, y, z + tall * 0.45)) + lean * 0.5
                m.tube([((x, y, z), 0.13), (tuple(knee), 0.1), (tuple(Vector((x, y, z + tall)) + lean), 0.05)], tone, n=4, smooth=True, cap_end=True, side_ref=(1, 0.3, 0))
                if lod == 0:
                    m.tube([(tuple(knee), 0.08), (tuple(knee + Vector((-lean.y, lean.x, tall * 0.4)) * 0.8), 0.04)], tone, n=4, smooth=True, cap_end=True, side_ref=(1, 0.3, 0))
        elif kind == 1:  # a brain
            P.ball(m, (x, y, z + tall * 0.22), tall * 0.48, tone, n=8 if lod == 0 else 5, rings=4 if lod == 0 else 3, squash=(1, 1, 0.72))
        else:  # plates
            for b in range(3):
                h, w = z + tall * (0.35 + 0.28 * b), tall * (0.55 - 0.12 * b)
                m.lathe([(0.1, h - 0.16), (w, h), (w * 0.92, h + 0.07), (0, h - 0.02)], tone, n=9 if lod == 0 else 6, smooth=False, M=Matrix.Translation((x + 0.15 * b, y, 0)))
    return L._out(m, [], 0.1)


# -- lights -----------------------------------------------------------------------------------------------------

def reef_light(spec, lod=0):
    """A lighthouse on its own reef: coral stone below, limewash above with two bands of sea green, a gallery, a green tiled cap, a
    light that is never out."""
    _, m, rnd = _begin(spec, lod)
    cols, n, rock = [], 14 if lod == 0 else 9 if lod == 1 else 6, _lime()
    for k in range(9 if lod < 2 else 5):
        p, s = _turn(k * 2.399) * (1.2 + 0.42 * k), rnd.uniform(1.0, 1.9)
        m.taper((p.x, p.y), -4.0, rnd.uniform(0.3, 1.3) + 0.6 * (k < 3), (2.4 * s, 2.0 * s), (1.5 * s, 1.2 * s), rock[k % 3])
    _solid(m, cols, (-2.6, -2.6, -3), (2.6, 2.6, 1.5), P.stone(1.2, 0.55, hexcol=LIME_LIT), skip=('bottom',))
    white, red, trim = P.flat(WHITE, name='isleLimewash'), P.flat('#2f6f70', name='isleLightGreen'), P.flat('#c9c2ae', name='isleTrim', bands=True)
    H, r0, r1 = spec['tall'], 1.9, 1.25

    def r(z):
        return r0 + (r1 - r0) * (z - 1.5) / (H - 1.5)
    marks = [1.5 + (H - 1.5) * t for t in (0, 0.34, 0.37, 0.93, 0.965, 1)]  # stone, a thin band, limewash, a thin band, limewash
    for k, (a, b) in enumerate(zip(marks, marks[1:])):
        m.lathe([(r(a), a), (r(b), b)], red if k % 2 else white if k else P.stone(0.9, 0.42, hexcol=LIME_LIT), n=n, smooth=lod == 0)
    cols.append(((-1.5, -1.5, 1.5), (1.5, 1.5, H)))
    m.lathe([(r1, H - 0.1), (r1 + 0.85, H + 0.2), (r1 + 0.85, H + 0.45), (0, H + 0.45)], trim, n=n, smooth=False)
    if lod < 2:
        P.panel(m, kit.decal('isleDoor', RED, P.door(wood=RED, leaves=1)), (0, -r(2.5) - 0.03, 2.55), 1.0, 2.0, face=0, depth=0.1)
        ring = [_turn(2 * math.pi * k / n) * (r1 + 0.72) for k in range(n + 1)]
        for p, q in zip(ring, ring[1:]):
            m.strut((p.x, p.y, H + 1.25), (q.x, q.y, H + 1.25), 0.07, 0.07, red)
            m.strut((p.x, p.y, H + 0.45), (p.x, p.y, H + 1.25), 0.06, 0.06, red)
    for k in range(6):
        p = _turn(math.pi * k / 3) * 0.95
        m.strut((p.x, p.y, H + 0.45), (p.x, p.y, H + 2.0), 0.12, 0.12, red)
    m.lathe([(0.35, H + 0.45), (0.5, H + 0.9), (0.42, H + 1.5), (0, H + 1.8)], G.lit('#ffd27a'), n=8, smooth=True)
    m.lathe([(1.5, H + 1.95), (1.15, H + 2.5), (0.3, H + 3.1), (0.14, H + 3.7), (0, H + 4.1)], red, n=n, smooth=False)
    return L._out(m, cols, H + 4.1)


def lighthouse_stele(spec, lod=0):
    """The Lighthouse Stele: a slab of white stone as tall as a mast, cut with the name of everyone the light brought home, and
    the light itself held up over it in a bronze hand."""
    _, m, _ = _begin(spec, lod)
    S, cols, tall = L.Stones(True), [], 13.0
    for k, (h, z) in enumerate(((5.2, 0.5), (4.1, 1.0), (3.0, 1.5))):
        m.lathe([(h, -1.6 if k == 0 else z - 0.5), (h, z), (0, z)], S.face if k else S.base, n=8, smooth=False, M=kit.rot_z(22.5))
        w = h * 0.9
        cols.append(((-w, -w, -1.6), (w, w, z)))
    m.taper((0, 0), 1.5, 2.6, (4.2, 2.4), (3.6, 1.9), S.dark)
    m.taper((0, 0), 2.6, tall, (3.0, 1.2), (2.3, 0.85), P.flat('#dcd7c8', name='isleWhiteStone', bands=True))
    cols.append(((-1.7, -0.9, 1.5), (1.7, 0.9, tall)))
    m.taper((0, 0), tall, tall + 0.45, (2.9, 1.3), (3.3, 1.6), S.dark)
    m.taper((0, 0), tall + 0.45, tall + 1.2, (2.6, 1.2), (1.1, 0.8), S.dark)
    if lod < 2:
        for face in (0, 180):
            for z, h in ((5.0, 3.6), (9.6, 4.2)):
                at = kit.rot_z(face) @ Vector((0, -0.56 + 0.017 * (z - 5), z))
                P.panel(m, kit.decal('isleNames', '#dcd7c8', P.carved('#dcd7c8')), tuple(at), 1.7, h, face=face, depth=0.05)
        for k in range(8):  # a kerb of shells
            p = _turn(math.pi * (k + 0.5) / 4) * 3.5
            P.ball(m, (p.x, p.y, 1.1), 0.32, P.flat('#e4cfc0', name='isleShell'), n=7, rings=4, squash=(1, 1, 0.6))
    bronze, z = P.flat('#7b6a3c', name='isleBronze', bands=True), tall + 1.2
    m.lathe([(0.4, z - 0.2), (0.28, z + 0.5), (0.5, z + 0.9), (0, z + 0.95)], bronze, n=8, smooth=False)
    for k in range(5):
        d = _turn(2 * math.pi * k / 5)
        m.tube([(tuple(d * q + Vector((0, 0, z + h))), t) for q, h, t in ((0.35, 0.8, 0.17), (1.05, 1.5, 0.14), (0.95, 2.4, 0.1), (0.6, 2.9, 0.05))], bronze, n=5, smooth=True, side_ref=(-d.y, d.x, 0))
    P.ball(m, (0, 0, z + 1.9), 0.8, G.lit('#ffe0a0'), n=12 if lod == 0 else 7, rings=8 if lod == 0 else 4)
    return L._out(m, cols, z + 3)


# -- Pearlhaven -------------------------------------------------------------------------------------------------

def harbour_bell(spec, lod=0):
    """The harbour bell: a red tower of one open storey, taller than the masts, and a bell in it as big as a boat's cabin."""
    look, m, _ = _begin(spec, lod)
    S, cols, z = L.Stones(True), [], 2.2
    look.tile = GILT
    L._terrace(m, S, 12.4, 12.4, z, cols, lod, z0=-3.0)
    L._stair(m, S, 0, -6.2, 3.4, z, lod, cols)
    if lod < 2:
        e = 5.95
        for a, b in (((-e, -e), (-2.2, -e)), ((2.2, -e), (e, -e)), ((e, -e), (e, e)), ((e, e), (-e, e)), ((-e, e), (-e, -e))):
            L._balustrade(m, S, a, b, z, lod)
    a, H = 3.5, 10.5
    for x in (-a, a):
        for y in (-a, a):
            m.taper((x, y), z, z + 0.6, (1.3, 1.3), (1.0, 1.0), S.dark)
            m.lathe([(0.42, z + 0.6), (0.36, z + H)], look.frame['Z'], n=10 if lod == 0 else 6, smooth=lod == 0, M=Matrix.Translation((x, y, 0)))
            cols.append(((x - 0.5, y - 0.5, z), (x + 0.5, y + 0.5, z + H)))
    for h in (z + H - 0.35, z + H - 1.9):
        for s in (-a, a):
            m.box((-a - 0.7, s - 0.2, h - 0.25), (a + 0.7, s + 0.2, h + 0.25), look.frame['X'])
            m.box((s - 0.2, -a - 0.7, h - 0.25), (s + 0.2, a + 0.7, h + 0.25), look.frame['Y'])
    m.box((-a, -0.3, z + H - 0.7), (a, 0.3, z + H - 0.1), look.frame['X'])
    L._bell(m, (0, 0, z + H - 0.8), r=1.75)
    e = L._hip(m, look, (0, 0), (a, a), z + H, 1.7, 1.7, lod, top=(2.3, 2.3), lift=0.6, horn=1.5)
    if lod < 2:
        L._storey(m, look, S, (0, 0), (2.2, 2.2), 3, 3, e, 2.4, lod, r=0.14)
    else:
        m.box((-2.2, -2.2, e), (2.2, 2.2, e + 2.4), look.wall)
    top = L._hip(m, look, (0, 0), (2.2, 2.2), e + 2.4, 1.4, 2.8, lod, lift=0.6, horn=1.4, ball=True)
    if lod < 2:
        old = P.timber(POST)
        for s in (-1, 1):
            P.lantern(m, (s * a, -a - 1.3, z + H - 1.2), r=0.42, paper=kits.LANTERN_RED)
        m.strut((0.0, 4.6, z + 7.2), (0.0, 1.9, z + 7.4), 0.34, 0.34, old['Y'])  # the beam it is struck with
        for y in (2.2, 4.2):
            m.strut((0, y, z + 7.3), (0, y, z + H - 0.4), 0.05, 0.05, old['Z'])
    return L._out(m, cols, top)


def pearl_quay(spec, lod=0):
    """Pearl Quay: a stone mole out into the basin, lamps down both sides, and at its end a pearl the height of a child in a
    shell nobody has ever found the other half of. It runs out from its front, which is on land (+Y is the sea)."""
    look, m, _ = _begin(spec, lod)
    S, cols, z, half, long_ = L.Stones(True), [], 1.3, 3.2, 15.0
    _solid(m, cols, (-half, -long_, -5.0), (half, long_ - 4, z), S.face, skip=('bottom',))
    m.box((-half - 0.15, -long_, z - 0.3), (half + 0.15, long_ - 4, z + 0.01), S.dressed)
    if lod < 2:  # a deck of boards down the middle: each boat's crew paints one its own colour, and leaves a drowned crew's bare
        paint, n = ('#7d9a9b', '#b39186', '#c2ad83', '#8b9c86', '#cdc4b0', '#94a3a6'), 38  # sun and salt have had the colours a long time
        for k in range(n):
            y = -long_ + 0.35 + 0.5 * k
            bare = k % 9 == 4
            wood = P.timber('#86613f')['X'] if bare else P.flat(paint[(k * 5 + k // 7) % 6], name='islePaint' + paint[(k * 5 + k // 7) % 6][1:], bands=False)
            m.box((-2.35, y, z), (2.35, y + 0.46, z + (0.045 if bare else 0.06)), wood, skip=('bottom',))
    r, e = 5.4, long_ - 4.5
    m.lathe([(r + 0.2, -5), (r, z - 0.3), (r + 0.15, z - 0.3), (r + 0.15, z + 0.02), (0, z + 0.02)], S.dressed, n=12 if lod == 0 else 8, smooth=False, M=Matrix.Translation((0, e, 0)))
    for x, y in ((0.72, 0.72), (0.94, 0.38), (0.38, 0.94)):
        cols.append(((-x * r, e - y * r, -5), (x * r, e + y * r, z)))
    y0 = long_ - 4.0
    m.lathe([(1.9, z), (1.6, z + 0.7), (0, z + 0.7)], S.dark, n=8, smooth=False, M=Matrix.Translation((0, y0, 0)))
    cols.append(((-1.5, y0 - 1.5, z), (1.5, y0 + 1.5, z + 2.4)))
    shell, inner = P.flat('#d9b8a6', name='isleShellOut', bands=True), P.flat('#efe3da', name='isleShellIn')
    ribs = 11 if lod == 0 else 7
    for tilt, up in ((8, 0), (-62, 0.1)):  # the half that lies, and the half that stands behind it
        M = Matrix.Translation((0, y0 + (1.15 if up else 0.0), z + 0.85 + up)) @ Matrix.Rotation(math.radians(-tilt), 4, 'X')
        v = [(0, 1.3, 0)]
        for k in range(ribs):
            d = _turn(math.pi * k / (ribs - 1) + math.pi)
            v += [(q * 1.02 * d.x, 1.3 + q * 1.15 * d.y, h) for q, h in ((1.0, 0.16), (2.0, 0.5 + 0.14 * (k % 2)))]
        f = [(0, 1 + 2 * k, 3 + 2 * k) for k in range(ribs - 1)] + [(1 + 2 * k, 2 + 2 * k, 4 + 2 * k, 3 + 2 * k) for k in range(ribs - 1)]
        m.add(v, f, inner, smooth=False, M=M, hint=(0, -1, 0.3) if up else (0, 0, 1))
        m.add([(x, y, h - 0.1) for x, y, h in v], f, shell, smooth=False, M=M, hint=(0, 1, -0.3) if up else (0, 0, -1))
    P.ball(m, (0, y0 + 0.1, z + 1.65), 0.82, P.flat('#f4efe9', name='islePearl'), n=14 if lod == 0 else 8, rings=9 if lod == 0 else 5)
    for k in range(4):
        for s in (-1, 1):
            x, y = s * (half - 0.35), -long_ + 1.6 + 5.4 * k
            m.box((x - 0.2, y - 0.2, z), (x + 0.2, y + 0.2, z + 0.6), S.dark)
            m.box((x - 0.07, y - 0.07, z + 0.6), (x + 0.07, y + 0.07, z + 2.6), look.frame['Z'])
            cols.append(((x - 0.2, y - 0.2, z), (x + 0.2, y + 0.2, z + 2.6)))
            if lod < 2:
                P.lantern(m, (x, y, z + 2.95), r=0.3, paper=kits.LANTERN_CREAM)
    if lod < 2:  # mooring stones, and steps down to the water
        for y in (-9.0, -2.0, 4.0):
            for s in (-1, 1):
                m.lathe([(0.24, z), (0.17, z + 0.4), (0.27, z + 0.55), (0, z + 0.6)], S.dark, n=7, smooth=False, M=Matrix.Translation((s * (half - 0.4), y, 0)))
        for k in range(6):
            _solid(m, cols, (half, -6.5 - 0.4 * k, -1.2), (half + 1.2, -6.1 - 0.4 * k, z - 0.24 * (k + 1)), S.dressed, skip=('bottom',))
    return L._out(m, cols, z + 4)


# -- those who live on the water -----------------------------------------------------------------------------------

def divers_house(spec, lod=0):
    """A pearl divers' house: three reed roofs on one broad deck, the morning's shells in heaps, cloths on a line, ladders down
    into the water."""
    _, m, rnd = _begin(spec, lod)
    cols, z, wood, post, reed = [], 1.7, P.timber(DECK), P.timber(POST), P.flat(REED, name='isleReed', bands=True)
    _deck(m, cols, (-10, -7.5), (10, 7.5), z, lod, rail='FBLR', gaps=[('F', -2.0, 2.0), ('B', -2.0, 2.0), ('L', -1.6, 1.6), ('R', -1.6, 1.6)])
    thatch = P.plain_mats('#a38a55', under=POST)
    for (x, y), (a, b), h, up in (((-4.6, 1.8), (3.6, 3.2), 2.7, 2.6), ((4.8, 2.4), (3.0, 2.6), 2.4, 2.2), ((3.6, -4.2), (2.6, 1.8), 2.2, 1.8)):
        _solid(m, cols, (x - a, y - b, z), (x + a, y + b, z + h), reed, skip=('bottom',))
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((x + sx * a - 0.14, y + sy * b - 0.14, z), (x + sx * a + 0.14, y + sy * b + 0.14, z + h + 0.1), post['Z'])
        P.roof(m, (a + 1.0, b + 0.9), (a * 0.62, 0.0), z + h - 0.25, z + h + up, thatch, sides='FBLR', at=(x, y), lift=0.12, cover='plain')
        if lod < 2:
            P.panel(m, kit.decal('mireDoor', DECK, P.door(wood=DECK, leaves=1, planks=3, ring=False)), (x, y - b - 0.02, z + 0.95), 1.05, 1.85, face=0, depth=0.07)
            for s in (-1, 1):
                P.panel(m, kit.decal('isleShutter', DECK, P.lattice(wood=DECK)), (x + s * a * 0.62, y - b - 0.02, z + 1.3), 0.95, 0.8, face=0, depth=0.05)
    if lod < 2:
        for sx, y in ((-1, -5.4), (1, 6.2)):
            P.ladder(m, (sx * 10.6, y, -1.2), (sx * 10.05, y, z + 0.2), 0.7, wood)
        for k in range(7):
            P.ball(m, (-8.4 + 0.75 * (k % 4), -5.6 + 0.6 * (k // 4), z + 0.18), rnd.uniform(0.34, 0.46), P.flat('#cdb7a4', name='isleShellHeap'), n=6, rings=3, squash=(1, 1, 0.6))
        for x in (-5.0, -0.5):
            m.strut((x, -5.6, z), (x, -5.6, z + 2.3), 0.1, 0.1, wood['Z'])
        m.strut((-5.0, -5.6, z + 2.2), (-0.5, -5.6, z + 2.2), 0.06, 0.06, wood['X'])
        for k in range(4):
            x, cloth = -4.6 + k, P.flat(WHITE, name='isleLimewash') if k % 2 else P.flat('#5f8f98', name='isleCloth')
            m.box((x, -5.63, z + 1.1 + 0.15 * (k % 2)), (x + 0.75, -5.58, z + 2.2), cloth)
        m.strut((2.3, -7.3, z), (2.3, -7.3, z + 2.8), 0.1, 0.1, wood['Z'])
        m.strut((2.3, -7.3, z + 2.7), (1.6, -7.3, z + 2.7), 0.07, 0.07, wood['X'])
        P.lantern(m, (1.7, -7.3, z + 2.3), r=0.3, paper=kits.LANTERN_RED)
    return L._out(m, cols, z + 6)


def pearl_floats(spec, lod=0):
    """Where the pearls are grown: rafts of bamboo in rows, shells hung under them, glass floats along the lines."""
    _, m, _ = _begin(spec, lod)
    pole, glass, oyster = P.timber('#a89560'), P.flat('#dfe9e4', name='isleGlass'), P.flat('#b79f8d', name='isleOyster')
    bars = 4 if lod < 2 else 2
    for a in (-1, 0, 1):
        for b in (-1, 1):
            cx, cy = a * 6.2, b * 3.4
            for k in range(bars):
                t = -2.3 + 4.6 * k / (bars - 1)
                m.box((cx - 2.7, cy + t * 0.55 - 0.09, 0.02), (cx + 2.7, cy + t * 0.55 + 0.09, 0.2), pole['X'])
                m.box((cx + t - 0.09, cy - 1.5, 0.14), (cx + t + 0.09, cy + 1.5, 0.32), pole['Y'])
            for k in range((8, 4, 0)[lod]):
                x, y = cx - 2.3 + 4.6 * (k % 4) / 3, cy + (0.75 if k < 4 else -0.75)
                P.ball(m, (x, y, 0.28), 0.24, glass, n=7 if lod == 0 else 5, rings=4 if lod == 0 else 3)
                m.strut((x, y, 0), (x, y, -1.4), 0.04, 0.04, pole['Z'])
                P.ball(m, (x, y, -1.5), 0.22, oyster, n=5, rings=3, squash=(1, 0.5, 1))
    return L._out(m, [], 0.6)


def pirate_hulk(spec, lod=0):
    """The pirates' hall: a junk run up the beach years ago, roofed over with her own sails, a door cut through her ribs and
    lamps behind her ports. Her flag is black, and clean."""
    _, m, _ = _begin(spec, lod)
    hull, wood, half, beam = P.planked('#5b4433', 0.36), P.timber('#5b4433'), 12.0, 4.2
    coast._hull(m, half, beam, 1.2, 4.2, 1.6, (hull, wood['Y']), lod)
    m.box((-beam * 0.9, -half * 0.8, 3.4), (beam * 0.9, half * 0.85, 3.6), P.planked(DECK, 0.3))
    cols = [((-beam, -half * 0.75, -1.2), (beam, half * 0.8, 3.6)), ((-beam * 0.6, -half, 0), (beam * 0.6, half, 5))]
    sail, fine = market.cloth('#5d5349'), lod == 0
    for s in (-1, 1):  # sails over a spar for a roof
        market._sheet(m, [sail], lambda u, v, q=s: Vector((q * (0.1 + 4.5 * v), -7.6 + 15.4 * u, 8.0 - 3.6 * v - 0.35 * math.sin(math.pi * v) + 0.12 * math.sin(9 * u))), 8 if fine else 3, 4 if fine else 2, up=Vector((s * 0.7, 0, 1)))
    m.strut((0, -8.2, 8.0), (0, 8.2, 8.1), 0.24, 0.24, wood['Y'])
    for y in (-7.4, 0, 7.4):
        m.strut((0, y, 3.5), (0, y, 8.0), 0.26, 0.26, wood['Z'])
    m.strut((0, 4.0, 3), (0.5, 4.4, 15.5), 0.36, 0.36, wood['Z'])
    market._sheet(m, [market.cloth('#201d1f')], lambda u, v: Vector((0.5 + 0.35 * math.sin(3 * u), 4.5 + 3.6 * u, 15.2 - 2.4 * v - 0.5 * u + 0.15 * math.sin(5 * u))), 5 if fine else 2, 2, up=Vector((1, 0, 0)))
    if lod < 2:
        x = -beam * 0.99
        m.box((x - 0.35, -3.6, -0.4), (x + 0.4, -1.4, 2.2), G.dot('#171312'))
        for y in (-3.7, -1.3):
            m.box((x - 0.5, y - 0.16, -0.5), (x + 0.3, y + 0.16, 2.5), wood['Z'])
        m.box((x - 0.55, -3.95, 2.3), (x + 0.3, -1.05, 2.6), wood['Y'])
        P.lantern(m, (x - 0.6, -3.9, 1.9), r=0.28, paper=kits.LANTERN_RED)
        for s in (-1, 1):
            for y in (1.2, 3.6, 6.0):
                m.box((s * beam * 0.93 - 0.25, y - 0.4, 1.9), (s * beam * 0.93 + 0.25, y + 0.4, 2.6), G.lit('#f0a14a'))
            for k in range(5):  # props that keep her up
                m.strut((s * 5.6, -8 + 4 * k, -0.5), (s * beam * 0.9, -8 + 4 * k, 2.2), 0.22, 0.22, wood['Z'])
        for dx, dy in ((-5.4, 1.5), (-5.6, 2.7), (-5.0, 5.2)):
            m.lathe([(0.4, 0), (0.5, 0.5), (0.4, 1.0), (0, 1.0)], P.timber(DECK)['Z'], n=9, smooth=False, M=Matrix.Translation((dx, dy, 0)))
    return L._out(m, cols, 15.5)


def _figurehead(m, at, lod):
    """The wreck's figurehead: a sea dragon's head on a long neck, its nose a hand under the water and rubbed bright.
    at: the end of its nose. It looks out over the bow (-Y) and a little up."""
    n = 9 if lod == 0 else 6 if lod == 1 else 4
    old, dark, mane, bright = P.flat('#6d4f38', name='isleFigure', bands=True), P.flat('#3b2c22', name='isleFigureDark'), P.flat('#3f6f63', name='isleFigureMane', bands=True), P.flat('#e0b45c', name='isleFigureBright')
    T = Matrix.Translation(at) @ Matrix.Rotation(math.radians(-16), 4, 'X')  # from here on: its nose at nothing, its head behind it to +Y
    neck = [((0, 2.9, -2.9), 0.44), ((0, 2.55, -1.9), 0.42), ((0, 2.1, -1.05), 0.39), ((0, 1.6, -0.55), 0.38), ((0, 1.18, -0.38), 0.36)]
    m.tube([(tuple(T @ Vector(p)), r) for p, r in neck], old, n=n, smooth=lod == 0, side_ref=(1, 0, 0))

    def skull(rows, mat, k=n):  # (y, height of its middle, half width, half height)
        v = [tuple(T @ Vector((w * math.cos(2 * math.pi * i / k), y, z + h * math.sin(2 * math.pi * i / k)))) for y, z, w, h in rows for i in range(k)]
        f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rows) - 1) for i in range(k)]
        f += [tuple(range(k)), tuple((len(rows) - 1) * k + i for i in range(k))]
        mid = sum((Vector(p) for p in v), Vector()) / len(v)
        m.add(v, f, mat, smooth=lod == 0, hint=lambda c: c - mid)
    skull([(1.45, -0.28, 0.30, 0.30), (1.15, -0.24, 0.40, 0.34), (0.85, -0.24, 0.37, 0.28), (0.60, -0.30, 0.27, 0.19), (0.30, -0.29, 0.25, 0.16), (0.10, -0.27, 0.23, 0.15)], old)
    skull([(0.95, -0.56, 0.24, 0.08), (0.45, -0.60, 0.19, 0.07), (0.16, -0.60, 0.13, 0.05)], old)  # the lower jaw, a little open
    skull([(0.24, -0.20, 0.17, 0.12), (0.08, -0.15, 0.19, 0.145), (-0.04, -0.15, 0.15, 0.12), (-0.09, -0.16, 0.07, 0.06)], bright, max(n, 6))  # its nose
    if lod == 2:
        return
    for s in (-1, 1):
        m.lathe([(0, -0.02), (0.045, 0), (0, 0.03)], dark, n=6, smooth=False, M=T @ Matrix.Translation((s * 0.075, -0.075, -0.13)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))  # nostrils
        m.lathe([(0, -0.09), (0.085, -0.03), (0.085, 0.03), (0, 0.09)], P.flat('#e8dcc0', name='isleFigureEye'), n=8, smooth=lod == 0, M=T @ Matrix.Translation((s * 0.30, 0.86, -0.10)))
        m.lathe([(0, -0.045), (0.045, 0), (0, 0.045)], dark, n=6, smooth=False, M=T @ Matrix.Translation((s * 0.365, 0.82, -0.10)))
        m.tube([(tuple(T @ Vector((s * x, y, z))), r) for (x, y, z), r in (((0.18, 0.62, -0.02), 0.05), ((0.32, 0.82, 0.05), 0.075), ((0.36, 1.1, 0.03), 0.04))], mane, n=5, cap_start=True, cap_end=True, side_ref=(0, 0, 1))  # brows
        m.tube([(tuple(T @ Vector((s * x, y, z))), r) for (x, y, z), r in (((0.17, 1.2, 0.03), 0.085), ((0.26, 1.6, 0.10), 0.07), ((0.30, 1.95, 0.02), 0.05), ((0.40, 2.2, 0.12), 0.015))], P.flat('#c9b48a', name='isleFigureHorn'), n=6, cap_end=True, side_ref=(0, 0, 1))  # horns, laid back
        m.tube([(tuple(T @ Vector((s * x, y, z))), r) for (x, y, z), r in (((0.2, 0.18, -0.27), 0.035), ((0.42, 0.22, -0.38), 0.03), ((0.55, 0.55, -0.52), 0.022), ((0.62, 0.95, -0.5), 0.008))], old, n=4, cap_end=True, side_ref=(0, 0, 1))  # whiskers
        if lod == 0:
            for k in range(4):  # teeth
                y = 0.22 + 0.15 * k
                m.lathe([(0.028, 0), (0, -0.09)], P.flat('#e8dcc0', name='isleFigureEye'), n=4, smooth=False, hint=None, M=T @ Matrix.Translation((s * (0.17 + 0.012 * k), y, -0.41)))
        for k in range(5 if lod == 0 else 3):  # the mane, in carved locks down its neck
            y, z = 1.35 + 0.27 * k, -0.22 - 0.09 * k * k * 0.9
            m.tube([(tuple(T @ Vector((s * 0.24, y, z + 0.05))), 0.13), (tuple(T @ Vector((s * 0.44, y + 0.32, z - 0.02))), 0.1), (tuple(T @ Vector((s * 0.50, y + 0.62, z + 0.08))), 0.015)], mane, n=5, smooth=False, cap_start=True, side_ref=(0, 0, 1))


def _divers_stage(m, cols, lod):
    """The divers' own stage of planks beside the wreck's bow: where one stands to reach down to the figurehead's nose."""
    wood, plank = P.timber('#7a634a'), P.planked('#8a7354', 0.3)
    x0, x1, y0, y1, top = -5.0, -1.65, -13.3, -11.0, 0.5
    m.box((x0, y0, top - 0.09), (x1, y1, top), plank)
    for x in (x0 + 0.2, x1 - 0.2):
        m.box((x - 0.09, y0 - 0.05, top - 0.27), (x + 0.09, y1 + 0.05, top - 0.09), wood['Y'])
        for y in (y0 + 0.55, y1 - 0.2):
            m.tube([((x, y, -5.6), 0.1), ((x, y, top + (0.75 if x < -3 else 0.02)), 0.085)], wood['Z'], n=6 if lod == 0 else 4, smooth=False, cap_end=True, side_ref=(1, 0, 0))
    cols.append(((x0, y0, top - 0.3), (x1, y1, top)))
    if lod < 2:
        m.lathe([(0.24, top), (0.3, top + 0.16), (0.27, top + 0.3), (0.22, top + 0.3), (0.2, top + 0.06), (0, top + 0.06)], P.flat('#a88f5e', name='isleBasket', bands=True), n=9, smooth=False, M=Matrix.Translation((x0 + 0.6, y1 - 0.5, 0)))  # a basket, a coil of line
        for k in range(2):
            m.tube([((x0 + 0.75 + (0.24 - 0.05 * k) * math.cos(a), y0 + 0.55 + (0.24 - 0.05 * k) * math.sin(a), top + 0.04 + 0.06 * k), 0.035) for a in (2 * math.pi * i / 10 for i in range(11))], P.flat('#c9b48a', name='isleFigureHorn'), n=4, smooth=False, side_ref=(0, 0, 1))


def pearl_wreck(spec, lod=0):
    """What is in the Wreck Pool: the forward half of a treasure ship, down by the head, mast over the side, her ribs green."""
    _, m, rnd = _begin(spec, lod)
    wood, weed = P.timber('#4f4236'), P.flat('#56703f', name='isleWeed')
    M = Matrix.Translation((0, 0.5, -1.5)) @ Matrix.Rotation(math.radians(12), 4, 'X') @ Matrix.Rotation(math.radians(17), 4, 'Y')
    half, beam, count = 12.0, 4.0, 17 if lod < 2 else 9

    def shell(s, t, a, out=1.0):  # a place on her side: which side, how far along, how far round from the keel
        w = beam * (1 - 0.45 * abs(t) ** 2.4) * out
        return tuple(M @ Vector((s * w * math.sin(a), t * half, 3.6 - 4.6 * math.cos(a))))
    for k in range(count):  # ribs, some of them short now
        t = -1 + 1.9 * k / (count - 1)
        for s in (-1, 1):
            up = rnd.uniform(0.45, 1.0) if t > 0 else rnd.uniform(0.8, 1.0)
            m.tube([(shell(s, t, math.radians(6 + 86 * up * j / 4)), 0.2 - 0.02 * j) for j in range(5)], wood['Z'], n=4, smooth=False, cap_end=True, side_ref=(0, 1, 0))
    m.strut(tuple(M @ Vector((0, -half, -0.9))), tuple(M @ Vector((0, half * 0.9, -0.9))), 0.5, 0.5, wood['Y'])
    plank, rows, cuts = P.planked('#5c4c3d', 0.32), 4, 6
    for s in (-1, 1):  # planking left on her forward part
        v = [shell(s, -0.98 + 0.95 * i / cuts, math.radians(14 + 70 * j / rows), 1.04) for i in range(cuts + 1) for j in range(rows + 1)]
        f = [(i * (rows + 1) + j, (i + 1) * (rows + 1) + j, (i + 1) * (rows + 1) + j + 1, i * (rows + 1) + j + 1) for i in range(cuts) for j in range(rows) if not (i > 3 and j > 1) and (i * 3 + j) % 7 != 4]
        for way in (1, -1):
            m.add(v, f, plank, smooth=False, hint=(s * way, 0, 0))
    m.strut(tuple(M @ Vector((0, -3, 0))), (7.5, -6.0, 3.0), 0.42, 0.42, wood['X'])
    m.strut((5.5, -8.2, 2.2), (6.4, -3.0, 2.6), 0.16, 0.16, wood['Y'])
    if lod < 2:
        market._sheet(m, [market.cloth('#b7ab8f')], lambda u, v: Vector((5.6 + 0.9 * u, -8.0 + 4.8 * u, 2.2 + 0.35 * u - 2.4 * v * (0.6 + 0.4 * math.sin(7 * u) ** 2))), 5, 2, up=Vector((1, -0.2, 0)))
        for _ in range(12):
            x, y, z = shell(rnd.choice((-1, 1)), rnd.uniform(-0.8, 0.8), rnd.uniform(1.1, 1.5), 1.06)
            m.box((x - 0.12, y - 0.04, z - rnd.uniform(0.6, 1.4)), (x + 0.12, y + 0.04, z), weed)
        P.ball(m, (-1.8, -5.2, 0.3), 0.22, P.flat('#f4efe9', name='islePearl'), n=8)  # one the divers have left there
    cols = [((-3.2, -11, -4), (3.2, 0, 2.4)), ((-2.6, 0, -4), (2.6, 10, 0.6))]
    _divers_stage(m, cols, lod)
    _figurehead(m, (-0.75, -13.0, -0.12), lod)
    m.tube([(tuple(M @ Vector((0, -half * 0.98, -0.8))), 0.3), (tuple(M @ Vector((0, -half * 1.0, 0.5))), 0.34), ((-0.1, -10.6, -2.4), 0.42), ((-0.75, -10.2, -2.75), 0.42)], wood['Z'], n=6, smooth=False, cap_end=True, side_ref=(1, 0, 0))  # her stem, that carries it
    return L._out(m, cols, 4)


# -- two islands -----------------------------------------------------------------------------------------------------

def _dome(m, r, high, lod, mats, squash=1.0, plates=True, foot=-4.0):
    """An island's back: a low dome, with a turtle's scutes pressed into it if `plates`. `mats`: its top, its shoulders, its edge.
    Gives its height at a place, and its mesh."""
    n, rows = (36, 10) if lod == 0 else (18, 6) if lod == 1 else (10, 4)

    def z(x, y):
        far = math.hypot(x / r, y / (r * squash))
        h = high * (1 - far ** 2.4) if far < 1 else (1 - far) * 6
        if plates and 0.2 < far < 0.98:  # one row of plates down the middle, a ring of them round it
            seam = min(abs(math.sin(3 * math.atan2(y / squash, x) + 0.5)) * far * 1.6, abs(far - 0.42) * 3.2)
            h -= 0.5 * max(0.0, 1 - seam * 4.5)
        return h + 0.22 * noise.noise(Vector((x * 0.3, y * 0.3, 2)))
    v = [(0, 0, z(0, 0))]
    for j in range(1, rows + 1):
        q = r * 1.16 * (j / rows) ** 0.85
        for i in range(n):
            d = _turn(2 * math.pi * i / n)
            if not plates:  # rock has no such round edge
                q = r * 1.16 * (j / rows) ** 0.85 * (1 + 0.3 * noise.noise(d * 1.9) * j / rows)
            x, y = q * d.x, q * squash * d.y
            v.append((x, y, z(x, y) if j < rows else foot))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(rows - 1):
        f += [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for i in range(n)]
    parts = (f[:n * (rows - 3)], f[n * (rows - 3):n * (rows - 1)], f[n * (rows - 1):])
    for mat, some in zip(mats, parts):
        m.add(v, some, mat, smooth=lod == 0, hint=lambda c: Vector((c.x * 0.05, c.y * 0.05, 1)))
    return z, (v, f)


def turtle_isle(spec, lod=0):
    """The Island That Breathes: grass, one pine, a ring of old stones - and, if one rows right round it, four low rocks that
    are not rocks, and a head asleep on the water with barnacles on its brow."""
    _, m, rnd = _begin(spec, lod)
    cols, n = [((-1.8, -23, -2), (1.8, -13, 1.9))], 10 if lod == 0 else 6
    hide, grass = P.flat('#6c7a5c', name='isleHide', bands=True), P.flat('#7f9f55', name='isleTurf')
    z, mesh = _dome(m, 13.0, 5.4, lod, (grass, grass, P.flat('#6f6a50', name='isleShellBack', bands=True)), squash=1.15)
    m.tube([((0, -14.0, -1.4), 2.0), ((0, -17.0, -0.5), 2.1), ((0, -19.5, 0.2), 2.5), ((0, -22.2, 0.1), 1.9), ((0, -23.8, -0.2), 0.7)], hide, n=n, smooth=lod == 0, cap_end=True, side_ref=(1, 0, 0))
    for s in (-1, 1):
        m.box((s * 1.95 - 0.12, -21.6, 0.75), (s * 1.95 + 0.12, -20.6, 0.95), P.flat('#3d4434', name='isleLid'))  # lids, shut
        for y, k in ((-10.0, 1), (9.5, -1)):  # its arms and legs
            m.tube([((s * 10.5, y, -1.2), 1.9), ((s * 15.0, y - 2.2 * k, -0.7), 1.6), ((s * 19.0, y - 1.0 * k, -0.9), 0.9), ((s * 21.0, y + 0.6 * k, -1.6), 0.25)], hide, n=max(5, n - 3), smooth=lod == 0, cap_end=True, side_ref=(0, 0, 1))
    stone, ring = _lime(), 9 if lod < 2 else 5
    for k in range(ring):
        d, h = _turn(2 * math.pi * k / ring + 0.35), rnd.uniform(1.3, 2.6)
        x, y = 5.4 * d.x, 5.8 * d.y
        b = z(x, y)
        m.taper((x, y), b - 0.5, b + h, (1.1, 0.8), (0.75, 0.55), stone[k % 3])
        cols.append(((x - 0.5, y - 0.4, b - 0.5), (x + 0.5, y + 0.4, b + h)))
    top, bark, needles = Vector((0.6, 0.4, z(0.6, 0.4))), P.flat('#6a5240', name='coastBark'), P.flat('#4f6f45', name='coastPine', bands=True)
    m.tube([(tuple(top - Vector((0, 0, 0.5))), 0.34), (tuple(top + Vector((0.6, 0, 2.0))), 0.26), (tuple(top + Vector((0.2, 0.3, 4.4))), 0.14)], bark, n=6, side_ref=(0, 1, 0))
    for dx, dy, dz, w in ((1.9, 0.2, 2.5, 2.0), (-1.1, 0.7, 3.5, 1.7), (0.4, 0.2, 4.6, 1.6)):
        m.lathe([(w * 0.4, -0.15), (w, 0.03), (w * 0.6, 0.42), (0, 0.6)], needles, n=9 if lod == 0 else 6, smooth=True, M=Matrix.Translation(tuple(top + Vector((dx, dy, dz)))) @ Matrix.Diagonal((1, 0.75, 1, 1)))
    cols.append(((0.2, 0.1, top.z - 0.5), (1.1, 0.8, top.z + 3)))
    if lod < 2:
        for _ in range(11):
            d, q = _turn(rnd.uniform(0, 6.28)), rnd.uniform(7.5, 11.5)
            _bush(m, rnd, (q * d.x, q * 1.1 * d.y, z(q * d.x, q * 1.1 * d.y) + 0.1), rnd.uniform(0.45, 0.95), 1)
        for _ in range(9):
            x = rnd.uniform(-1.2, 1.2)
            P.ball(m, (x, -19.5 + rnd.uniform(-1.4, 1.4), 2.65 - 0.35 * x * x), rnd.uniform(0.14, 0.3), P.flat('#b9b3a0', name='isleBarnacle'), n=6, rings=3)
    model, sockets = L._out(m, cols, 11)
    sockets['mesh'] = mesh if lod == 0 else ([], [])
    return model, sockets


def grandfather_reef(spec, lod=0):
    """The island that was not on last year's chart: bare coral and black rock, other men's anchors and masts grown into it, and
    a hollow in the middle with the tide going in and out of it, slowly, when there is no tide."""
    _, m, rnd = _begin(spec, lod)
    cols, count = [], (34, 18, 9)[lod]
    rock = [P.flat(c, name=f'isleGrand{i}', bands=True) for i, c in enumerate(('#5d5850', '#776b5f', '#4b4a48'))]
    tones = [P.flat(c, name='isleCoral' + c[1:]) for c in ('#b9584c', '#c98563', '#8d5f7a')]
    z, mesh = _dome(m, 17.0, 2.6, lod, rock, plates=False)
    for k in range(count):  # a crown of horns about the hollow, leaning in
        a, q = 2 * math.pi * k / count + rnd.uniform(-0.08, 0.08), rnd.uniform(8.5, 13.5)
        if abs(a - 1.5 * math.pi) < 0.38:
            continue  # the way in, at the front
        d, h = _turn(a), rnd.uniform(2.5, 7.5) * (1.15 - 0.03 * q)
        b = d * q
        foot = z(b.x, b.y) - 0.6
        m.tube([((b.x, b.y, foot), rnd.uniform(0.8, 1.3)), (tuple(b - d * 0.2 + Vector((0, 0, foot + h * 0.5))), rnd.uniform(0.5, 0.75)), (tuple(b - d * rnd.uniform(1.2, 2.6) + Vector((0, 0, foot + h))), 0.1)], (rock + tones)[k % 6], n=6 if lod == 0 else 4, smooth=False, side_ref=(-d.y, d.x, 0))
        cols.append(((b.x - 0.8, b.y - 0.8, foot), (b.x + 0.8, b.y + 0.8, foot + h * 0.7)))
    n = 14 if lod < 2 else 7
    m.lathe([(5.6, 2.2), (4.6, 3.0), (3.6, 2.5), (0, 2.4)], rock[2], n=n, smooth=False)
    m.lathe([(4.3, 2.82), (0, 2.82)], P.flat('#1d4e55', name='isleGrandEye'), n=n, smooth=False)
    if lod < 2:
        iron, wood = P.flat('#4a3b33', name='isleRust'), P.timber('#5c4c3d')
        for x, y, yaw, lean in ((-7.5, -8.5, 30, 0.5), (9.5, -4.0, 120, -0.6), (3.5, 10.5, 200, 0.4)):  # anchors
            M = Matrix.Translation((x, y, z(x, y) + 0.1)) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'Y')
            for p, q, t in (((0, 0, -0.6), (0, 0, 3.4), 0.24), ((-1.0, 0, 3.0), (1.0, 0, 3.0), 0.18), ((0, 0, 0), (-1.2, 0, 0.8), 0.22), ((0, 0, 0), (1.2, 0, 0.8), 0.22)):
                m.strut(tuple(M @ Vector(p)), tuple(M @ Vector(q)), t, t, iron)
        for x, y, tx, ty, h in ((-11.5, 2.0, -13.5, 3.0, 9.0), (7.0, 8.0, 9.5, 10.5, 7.0)):  # masts
            m.strut((x, y, z(x, y) - 0.5), (tx, ty, h), 0.32, 0.32, wood['Z'])
            m.strut((tx - 1.5, ty - 0.8, h - 1.4), (tx + 1.4, ty + 0.8, h - 1.1), 0.14, 0.14, wood['X'])
        for k in range(22):
            p = _turn(rnd.uniform(0, 6.28)) * rnd.uniform(6.5, 15)
            P.ball(m, (p.x, p.y, z(p.x, p.y) + 0.1), rnd.uniform(0.3, 0.8), tones[k % 3], n=6, rings=3, squash=(1, 1, 0.65))
    model, sockets = L._out(m, cols, 9)
    sockets['mesh'] = mesh if lod == 0 else ([], [])
    return model, sockets


BUILDINGS = [
    ('karstA', 14.0, 14.0, {'land': 'karst', 'stacks': [(0, 0, 5.8, 22.0)]}),
    ('karstB', 24.0, 18.0, {'land': 'karst', 'stacks': [(-5.5, 1, 5.0, 17.0), (4.2, -1.5, 4.2, 12.0), (8.8, 4.0, 2.6, 6.5)]}),
    ('karstC', 10.0, 10.0, {'land': 'karst', 'stacks': [(0, 0, 3.6, 8.0), (3.0, 2.2, 1.7, 3.4)]}),
    ('karstArch', 32.0, 12.0, {'land': 'karstArch'}),
    ('coralPink', 9.0, 9.0, {'land': 'coral', 'tones': ('#d9788a', '#e0a08a', '#c65f6a', '#d9b36a')}),
    ('coralViolet', 8.0, 8.0, {'land': 'coral', 'tones': ('#9a74b5', '#c77fae', '#6fa3b5', '#d98a6a')}),
    ('reefLight', 8.0, 8.0, {'land': 'reefLight', 'tall': 11.0}),
    ('reefLightTall', 8.0, 8.0, {'land': 'reefLight', 'tall': 17.0}),
    ('lighthouseStele', 11.0, 11.0, {'land': 'lighthouseStele'}),
    ('harbourBell', 13.0, 16.0, {'land': 'harbourBell'}),
    ('pearlQuay', 11.0, 32.0, {'land': 'pearlQuay'}),
    ('pearlPalace', 44.0, 34.0, {'land': 'hall', 'body': (30.0, 18.0), 'tiers': 2, 'post': 5.2, 'bays': (7, 5), 'stair': 8.0, 'double': True, 'white': True, 'tile': '#c8963a'}),
    ('diversHouse', 21.5, 16.0, {'land': 'diversHouse'}),
    ('pearlFloats', 18.5, 10.5, {'land': 'pearlFloats'}),
    ('pirateHulk', 12.0, 26.0, {'land': 'pirateHulk'}),
    ('pearlWreck', 16.0, 26.0, {'land': 'pearlWreck'}),
    ('turtleIsle', 42.0, 48.0, {'land': 'turtleIsle'}),
    ('grandfatherReef', 36.0, 36.0, {'land': 'grandfatherReef'}),
]
L.RECIPES.update({'karst': karst, 'karstArch': karst_arch, 'coral': coral, 'reefLight': reef_light, 'lighthouseStele': lighthouse_stele, 'harbourBell': harbour_bell, 'pearlQuay': pearl_quay,
                  'diversHouse': divers_house, 'pearlFloats': pearl_floats, 'pirateHulk': pirate_hulk, 'pearlWreck': pearl_wreck, 'turtleIsle': turtle_isle, 'grandfatherReef': grandfather_reef})
