"""What is gathered in the Mortal World, standing where it grows: a patch for every herb, an outcrop for every ore
and a felled stump for every wood of the sixteen regions (src/data/explore.ts, GATHER_BY_REGION), and what the
secret caches are found in. `node_<action>` is the spot where that action is done, so a region's builder only has
to ask for its own list. Also the small things of a reserved place: a seat worn into a stone, a fisher's bank, the
band a woodcutter ties round a marked tree, the stones that mark a way nobody talks about.

Everything here is a prop: one near model, its colours on the shared sheet's smallest squares (`dot`).
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import country as C

TAU = math.tau
UP = Vector((0, 0, 1))


def dot(hexcol):
    """A plain colour for something small: an eighth of a square of the sheet each way (atlas.py)."""
    return P.flat(hexcol, name='dot' + hexcol.lstrip('#'), scale=5, depth=0.12)


def lit(hexcol):
    """A colour that holds its own light after dark, as lantern paper does."""
    return kit.painted('lanternPaper' + hexcol.lstrip('#'), hexcol, scale=7, depth=0.05)


# What a thing glows with: few, for each is a material of its own in the game.
JADE, MIST, RED, FIRE, GOLD, PALE, VIOLET, SKY = '#8fc9b8', '#9fdcc8', '#c2442f', '#ffa040', '#ffcf7a', '#e8d9b4', '#b99ae0', '#9cc4ee'


def turn(a):
    return Vector((math.cos(a), math.sin(a), 0))


def leaf(m, at, along, length, width, mat, droop=0.3, rise=0.6, cup=0.18, parts=3):
    """One leaf from `at`, going out along a flat direction: up by `rise`, then over by `droop`. Seen from both sides."""
    along = Vector(along).normalized()
    side = Vector((-along.y, along.x, 0))
    spine = []
    for k in range(parts + 1):
        t = k / parts
        spine.append(Vector(at) + along * (length * t * (1 - 0.15 * rise)) + UP * (length * (rise * t - droop * t * t)))
    verts, faces = [], []
    for k, p in enumerate(spine):
        t = k / parts
        w = width * math.sin(math.pi * min(0.97, 0.16 + 0.84 * t)) * 0.5
        verts += [p - side * w + UP * (w * cup * 2), p, p + side * w + UP * (w * cup * 2)]
    for k in range(parts):
        a = 3 * k
        faces += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    sheet(m, verts, faces, mat)


def sheet(m, verts, faces, mat):
    """A thin thing with two sides: a face cannot share its corners with its own back, so each side has its own."""
    for look in (UP, -UP):
        m.add([tuple(v) for v in verts], faces, mat, smooth=False, hint=look)


def petal_ring(m, at, n, length, width, mat, rise, start=0.0, droop=0.35):
    for k in range(n):
        leaf(m, at, turn(start + TAU * k / n), length, width, mat, droop=droop, rise=rise, cup=0.35, parts=2)


def stalk(m, a, b, r, mat, bend=0.0):
    a, b = Vector(a), Vector(b)
    mid = (a + b) / 2 + Vector((bend, bend * 0.6, 0))
    m.tube([(tuple(a), r), (tuple(mid), r * 0.85), (tuple(b), r * 0.6)], mat, n=4, cap_end=True, side_ref=(1, 0, 0))
    return b


def spread(rnd, n, r, gap):
    """Places for n plants in a patch: no two closer than `gap`, the first near the middle."""
    got = []
    for _ in range(400):
        p = turn(rnd.uniform(0, TAU)) * (r * math.sqrt(rnd.random()))
        if all((p - q).length > gap for q in got):
            got.append(p)
            if len(got) == n:
                break
    return got


# ------------------------------------------------------------------ herbs

def grass(m, rnd, blade, tip=None, n=8, tall=0.42, bead=None):
    """Tufts of a fine grass; some blades carry a bead of what makes it worth picking."""
    for p in spread(rnd, n, 0.95, 0.34):
        h = tall * rnd.uniform(0.75, 1.15)
        for k in range(7):
            a = TAU * k / 7 + rnd.uniform(-0.3, 0.3)
            leaf(m, p + turn(a) * 0.02, turn(a), h * rnd.uniform(0.85, 1.1), 0.045, dot(blade) if k % 3 or not tip else dot(tip), droop=0.75, rise=1.45, cup=0.5)
        if bead:
            top = stalk(m, p, p + UP * h * 1.15, 0.012, dot(blade), rnd.uniform(-0.04, 0.04))
            P.ball(m, tuple(top), 0.034, lit(bead) if bead in (JADE, MIST, RED, FIRE, GOLD, PALE, VIOLET, SKY) else dot(bead), n=6, rings=4)


def lotus(m, rnd, pad, petal, heart=GOLD, layers=2, n=4):
    """Round leaves close to the ground and a flower held above them, layer in layer."""
    for p in spread(rnd, n, 0.75, 0.6):
        for k in range(4):
            q = p + turn(k * 1.7 + p.x * 5) * (0.16 + 0.06 * k)
            m.lathe([(0.19, 0.035), (0.1, 0.005), (0, 0.015)], dot(pad), n=8, M=Matrix.Translation(q + UP * (0.05 + 0.03 * k)), smooth=False, hint=UP)
        top = stalk(m, p, p + UP * rnd.uniform(0.3, 0.42), 0.016, dot(pad))
        for k in range(layers):
            petal_ring(m, top, 6, 0.17 - 0.035 * k, 0.085, dot(petal), 0.55 + 0.5 * k, k * 0.5, droop=0.1)
        P.ball(m, tuple(top + UP * 0.05), 0.04, lit(heart), n=6, rings=4)


def ginseng(m, rnd, leafc, berry, root='#c9a878', n=5):
    """A stem of five leaflets three ways, a knot of berries over them and the shoulder of the root showing."""
    for p in spread(rnd, n, 0.85, 0.5):
        h = rnd.uniform(0.3, 0.42)
        P.ball(m, tuple(p + UP * 0.02), 0.07, dot(root), n=7, rings=5, squash=(1, 1, 1.2))
        for a in (0.6, 2.9, 4.6):
            m.tube([(tuple(p), 0.03), (tuple(p + turn(a + p.x) * 0.13 + UP * 0.02), 0.014), (tuple(p + turn(a + p.x) * 0.2 - UP * 0.04), 0.006)], dot(root), n=4)
        top = stalk(m, p, p + UP * h, 0.013, dot(leafc))
        for a in range(3):
            d = turn(TAU * a / 3 + p.y * 4)
            q = top + d * 0.1 + UP * 0.02
            for s in (-1.1, -0.55, 0, 0.55, 1.1):
                e = math.atan2(d.y, d.x) + s
                leaf(m, q, turn(e), 0.17 - 0.03 * abs(s), 0.07, dot(leafc), droop=0.4, rise=0.25, parts=2)
        fruit = stalk(m, top, top + UP * 0.12, 0.008, dot(leafc))
        for k in range(6):
            P.ball(m, tuple(fruit + turn(k * 1.1) * 0.028 + UP * (0.012 * (k % 3))), 0.021, dot(berry), n=5, rings=3)


def orchid(m, rnd, leafc, petal, heart, n=5):
    """Arching strap leaves and a spray of small flowers."""
    for p in spread(rnd, n, 0.85, 0.5):
        for k in range(6):
            leaf(m, p, turn(TAU * k / 6 + p.x * 3), rnd.uniform(0.28, 0.4), 0.05, dot(leafc), droop=0.9, rise=1.15, cup=0.5)
        d = turn(p.y * 7)
        top = stalk(m, p, p + UP * 0.46 + d * 0.12, 0.012, dot(leafc))
        for k in range(4):
            q = p + (top - p) * (0.55 + 0.15 * k) + turn(k * 2.1) * 0.03
            petal_ring(m, q, 5, 0.075, 0.04, dot(petal), 0.35, k, droop=0.2)
            P.ball(m, tuple(q + UP * 0.012), 0.014, lit(heart), n=5, rings=3)


def lily(m, rnd, leafc, petal, heart, n=5):
    """A trumpet of six petals thrown back, on a leafy stem."""
    for p in spread(rnd, n, 0.8, 0.5):
        h = rnd.uniform(0.38, 0.55)
        top = stalk(m, p, p + UP * h, 0.016, dot(leafc), 0.03)
        for k in range(6):
            leaf(m, p + UP * (h * 0.14 * k), turn(k * 2.4), 0.17, 0.045, dot(leafc), droop=0.6, rise=0.7, parts=2)
        petal_ring(m, top, 6, 0.19, 0.075, dot(petal), 1.15, p.x, droop=0.95)
        P.ball(m, tuple(top + UP * 0.07), 0.035, lit(heart), n=6, rings=4, squash=(0.7, 0.7, 1.6))


def daisy(m, rnd, leafc, petal, heart, n=6):
    """Heads of many thin petals."""
    for p in spread(rnd, n, 0.85, 0.42):
        h = rnd.uniform(0.28, 0.42)
        top = stalk(m, p, p + UP * h, 0.014, dot(leafc), 0.02)
        for k in range(4):
            leaf(m, p + UP * (h * 0.2 * k), turn(k * 1.9 + p.x), 0.15, 0.07, dot(leafc), droop=0.5, rise=0.5, parts=2)
        petal_ring(m, top, 11, 0.13, 0.034, dot(petal), 0.3, 0, droop=0.15)
        petal_ring(m, top + UP * 0.012, 8, 0.085, 0.032, dot(petal), 0.8, 0.2, droop=0.1)
        P.ball(m, tuple(top + UP * 0.03), 0.034, lit(heart), n=7, rings=4, squash=(1, 1, 0.6))


def vine(m, rnd, stem, leafc, n=5):
    """A creeper over a few stones."""
    rock = C._rockmat()
    for p in spread(rnd, 4, 0.7, 0.5):
        s = rnd.uniform(0.2, 0.34)
        C._rock(m, rnd, (p.x, p.y, s * 0.3), (s, s * 0.85, s * 0.8), rock)
    for k in range(n):
        a, pts = TAU * k / n + rnd.uniform(-0.3, 0.3), []
        for j in range(8):
            t = j / 7
            q = turn(a + 1.3 * math.sin(t * 3 + k)) * (0.12 + 0.85 * t)
            pts.append((q.x, q.y, 0.05 + 0.34 * math.sin(math.pi * min(1, t * 1.15)) * (1 - 0.4 * t)))
        m.tube([(q, 0.026 * (1 - 0.6 * j / 7)) for j, q in enumerate(pts)], dot(stem), n=5, cap_end=True)
        for j in range(1, 8):
            for s in (-1, 1):
                leaf(m, pts[j], turn(a + s * 1.2 + j), 0.12, 0.09, dot(leafc), droop=0.5, rise=0.55, parts=2)


def root(m, rnd, bark, inner, n=5, scale=1.0):
    """Roots as thick as a wrist, heaving out of the ground and back into it."""
    for k in range(n):
        a = TAU * k / n + rnd.uniform(-0.4, 0.4)
        c, d, s = turn(a) * 0.36, turn(a + 1.3), rnd.uniform(0.3, 0.5) * scale
        pts = []
        for j in range(9):
            t = j / 8
            q = c + d * (s * 1.7 * (t - 0.5)) + turn(a) * (0.12 * math.sin(t * 9))
            pts.append(((q.x, q.y, -0.06 + 0.3 * scale * math.sin(math.pi * t) + 0.03 * math.sin(t * 14)), (0.075 - 0.03 * abs(t - 0.4)) * scale))
        m.tube(pts, dot(bark), n=7, cap_start=True, cap_end=True)
        q = Vector(pts[4][0])
        P.ball(m, tuple(q + UP * 0.055 * scale), 0.035 * scale, lit(inner), n=6, rings=4, squash=(1.6, 1, 0.6))
    for k in range(6):
        leaf(m, turn(k) * 0.12, turn(k * 1.05), 0.24, 0.1, dot('#6f8a4a'), droop=0.5, rise=0.9, parts=2)


def shelf(m, rnd, cap, rim, log='#5d5145', glow=None):
    """Lingzhi in steps along a fallen trunk."""
    M = Matrix.Translation((0, 0, 0.16)) @ Matrix.Rotation(0.2, 4, 'Z')
    P.pole(m, (M @ Vector((-1.0, 0, 0))), (M @ Vector((1.0, 0, 0.03))), 0.19, dot(log), n=8)
    for k in range(11):
        x = -0.85 + 1.7 * k / 10 + rnd.uniform(-0.05, 0.05)
        s, side = rnd.uniform(0.11, 0.2), rnd.choice((-1, 1))
        at = M @ Vector((x, side * rnd.uniform(0.06, 0.16), 0.12 + rnd.uniform(-0.02, 0.06)))
        M2 = Matrix.Translation(at) @ Matrix.Rotation(-side * 0.25, 4, 'X')
        m.lathe([(0, 0.05), (s * 0.55, 0.045), (s * 0.9, 0.012), (s, -0.012)], dot(cap), n=9, M=M2, smooth=False, hint=UP)
        m.lathe([(s, -0.012), (s * 0.94, -0.032), (0, -0.02)], lit(glow) if glow and k % 3 == 0 else dot(rim), n=9, M=M2, smooth=False, hint=-UP)


def clover(m, rnd, leafc, mark):
    for p in spread(rnd, 17, 0.95, 0.2):
        top = stalk(m, p, p + UP * rnd.uniform(0.1, 0.22), 0.008, dot(leafc))
        petal_ring(m, top, 9, 0.085, 0.05, dot(leafc), 0.18, p.x * 9, droop=0.1)
        P.ball(m, tuple(top + UP * 0.012), 0.014, lit(mark), n=5, rings=3)


def struck(m, rnd, bark, crack):
    """A trunk that lightning split: what is left of it still holds the light."""
    for s in (-1, 1):
        pts = [((s * 0.13, 0, -0.1), 0.24), ((s * 0.18, 0.03, 0.5), 0.17), ((s * 0.3, 0.02, 1.05), 0.11), ((s * 0.36, -0.06, 1.5 + 0.2 * s), 0.02)]
        m.tube(pts, dot(bark), n=7, smooth=False)
        for k in range(5):
            z = 0.2 + 0.22 * k
            P.pole(m, (s * (0.06 + 0.04 * k) - 0.02, -0.14 + 0.02 * k, z), (s * (0.08 + 0.05 * k) + 0.03, -0.13 + 0.02 * k, z + 0.2), 0.016, lit(crack), n=4)
    for k in range(7):  # the bark that came away
        q = turn(rnd.uniform(0, TAU)) * rnd.uniform(0.45, 0.95)
        M = Matrix.Translation(q + UP * 0.03) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.15, 0.25), 4, 'Y')
        m.box((-0.2, -0.07, -0.015), (0.2, 0.07, 0.025), dot(bark) if k % 3 else dot(P.shade(bark, 1.35)), M=M)


def sapling(m, rnd, bark, blossom, heart=None, fallen=True):
    """A young tree no taller than its picker, heavy with what is picked."""
    top = Vector((0.05, 0, 0.95))
    m.tube([((0, 0, -0.1), 0.075), ((0.06, 0.02, 0.45), 0.055), (tuple(top), 0.04)], dot(bark), n=6)
    for k in range(5):
        a = TAU * k / 5 + 0.3
        tip = top + turn(a) * rnd.uniform(0.42, 0.6) + UP * rnd.uniform(0.2, 0.6)
        m.tube([(tuple(top - UP * 0.08 * k), 0.03), (tuple((top + tip) / 2 + UP * 0.07), 0.02), (tuple(tip), 0.008)], dot(bark), n=4)
        for j in range(8):
            q = top + (tip - top) * rnd.uniform(0.4, 1.05) + Vector((rnd.uniform(-0.15, 0.15), rnd.uniform(-0.15, 0.15), rnd.uniform(-0.04, 0.14)))
            petal_ring(m, q, 5, 0.085, 0.062, dot(blossom), 0.35, j, droop=0.15)
            if heart and j % 3 == 0:
                P.ball(m, tuple(q + UP * 0.015), 0.018, lit(heart), n=5, rings=3)
    if fallen:
        for k in range(16):
            q = turn(rnd.uniform(0, TAU)) * rnd.uniform(0.2, 0.95)
            leaf(m, q + UP * 0.015, turn(k), 0.07, 0.05, dot(blossom), droop=0.0, rise=0.05, parts=1)


# ------------------------------------------------------------------ ores

def outcrop(m, rnd, rock, ore, form='seam', glow=None, n=16):
    """A shoulder of rock with the ore showing in it: lumps along a seam, or crystals standing out of it."""
    stone = dot(rock)
    for at, s in (((0, 0.1, 0.35), (0.85, 0.6, 0.85)), ((-0.62, 0.0, 0.18), (0.5, 0.45, 0.52)), ((0.66, -0.05, 0.15), (0.48, 0.42, 0.46)), ((0.15, 0.5, 0.5), (0.6, 0.45, 0.95))):
        C._rock(m, rnd, at, s, stone)
    for k in range(6):
        q = turn(rnd.uniform(0, TAU)) * rnd.uniform(0.85, 1.15)
        s = rnd.uniform(0.07, 0.15)
        C._rock(m, rnd, (q.x, q.y - 0.1, s * 0.4), (s, s * 0.9, s * 0.8), dot(ore) if k % 2 else stone)
    metal = dot(ore)
    for k in range(n):
        t = k / (n - 1)
        x, z = -0.75 + 1.5 * t, 0.32 + 0.42 * math.sin(t * 2.6) + rnd.uniform(-0.08, 0.08)
        y = -0.36 - 0.12 * math.sin(math.pi * t) + 0.16 * max(0, z - 0.5)
        mat = lit(glow) if glow and k % 3 == 0 else metal
        if form == 'seam':
            s = rnd.uniform(0.07, 0.14)
            C._rock(m, rnd, (x, y, z), (s * 1.4, s, s * 0.85), mat)
        else:
            d = Vector((rnd.uniform(-0.5, 0.5), -0.75, rnd.uniform(0.1, 1.0))).normalized()
            crystal(m, Vector((x, y + 0.1, z)), d, rnd.uniform(0.3, 0.62), rnd.uniform(0.05, 0.1), mat)


def crystal(m, at, d, length, r, mat):
    M = Matrix.Translation(at) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    m.lathe([(r * 0.8, 0), (r, length * 0.72), (0, length)], mat, n=6, M=M, smooth=False)


# ------------------------------------------------------------------ woods

def felled(m, rnd, bark, heart, glow=None):
    """Where a wood is cut: a stump with its rings, two lengths ready to carry, and the chips."""
    b, h = dot(bark), lit(glow) if glow else dot(heart)
    m.lathe([(0.52, -0.1), (0.36, 0.08), (0.32, 0.42), (0.31, 0.44)], b, n=10, smooth=False)
    m.lathe([(0.31, 0.44), (0.0, 0.45)], dot(heart), n=10, smooth=False, hint=UP)
    m.lathe([(0.17, 0.452), (0.13, 0.455)], dot(P.shade(heart, 0.72)), n=10, smooth=False, hint=UP)
    for k in range(5):
        a = TAU * k / 5 + 0.4
        m.tube([(tuple(turn(a) * 0.3 + UP * 0.08), 0.12), (tuple(turn(a) * 0.46 + UP * 0.02), 0.085), (tuple(turn(a) * 0.6 - UP * 0.07), 0.05)], b, n=5)
    for y, z, r in ((-0.72, 0.13, 0.14), (-1.02, 0.12, 0.13), (-0.87, 0.36, 0.13)):
        a, c = Vector((-0.75 + rnd.uniform(-0.1, 0.1), y, z)), Vector((0.75 + rnd.uniform(-0.1, 0.1), y, z))
        m.tube([(tuple(a), r), (tuple(c), r)], b, n=8, smooth=False)
        for q, d in ((a, -1), (c, 1)):
            m.lathe([(r * 0.98, 0), (0, 0.004)], h, n=8, M=Matrix.Translation(q) @ Matrix.Rotation(d * math.pi / 2, 4, 'Y'), smooth=False, hint=Vector((d, 0, 0)))
    for k in range(11):
        q = turn(rnd.uniform(0, TAU)) * rnd.uniform(0.45, 1.0)
        m.box((-0.05, -0.025, 0), (0.05, 0.025, 0.018), dot(heart), M=Matrix.Translation(q) @ kit.rot_z(rnd.uniform(0, 360)))


LEAF, DEEP, DARK = '#6f8f4a', '#4f7a4a', '#3f5f48'
GREY, WARM, BLACK, BLUE, ASH, SAND = '#7f7b72', '#8a6f58', '#4a4a4e', '#77828c', '#6a625c', '#b09468'
NODES = {
    # herbs
    'gather_spirit_grass': (grass, dict(blade='#6fa65a', tip='#a6cf7a', bead=JADE)),
    'gather_dew_lotus': (lotus, dict(pad='#5f8f5a', petal='#ecdfe6', heart=PALE)),
    'gather_jade_ginseng': (ginseng, dict(leafc='#5f9a62', berry='#8fd0a8', root='#b9cfa6')),
    'gather_immortal_peach_blossom': (sapling, dict(bark='#6b4a3c', blossom='#f0a9bc', heart=PALE)),
    'gather_heaven_dao_grass': (grass, dict(blade='#8fae5a', tip='#e0cf7a', bead=GOLD, tall=0.55)),
    'gather_bloodvine': (vine, dict(stem='#7a2430', leafc='#a8384a')),
    'gather_flame_lily': (lily, dict(leafc='#6f6a3a', petal='#e2602e', heart=FIRE)),
    'gather_earth_marrow': (root, dict(bark='#8a6a44', inner=GOLD)),
    'gather_ember_ginseng': (ginseng, dict(leafc='#9a6a3a', berry='#e8622e', root='#b5623a')),
    'gather_sunfire_chrysanthemum': (daisy, dict(leafc='#7a7a3a', petal='#f2b23a', heart=FIRE)),
    'gather_frost_orchid': (orchid, dict(leafc='#6a9490', petal='#cfe4f2', heart=SKY)),
    'gather_thunderwood': (struck, dict(bark='#4a4450', crack=VIOLET)),
    'gather_snow_lotus': (lotus, dict(pad='#7f9a8c', petal='#f4f6f8', heart=SKY, layers=3)),
    'gather_starlight_dew_grass': (grass, dict(blade='#5f7f9a', tip='#a6bfe0', bead=SKY, tall=0.5)),
    'gather_dragon_blood': (grass, dict(blade='#8f2f3a', tip='#d05a4a', bead=RED, tall=0.48)),
    'gather_blood_jade_ginseng': (ginseng, dict(leafc='#5f7f5a', berry='#d8404a', root='#c98a7a')),
    'gather_primordial_ginseng': (ginseng, dict(leafc='#6a8a78', berry='#f0d890', root='#d8c49a', n=3)),
    'gather_soul_orchid': (orchid, dict(leafc='#5a6f78', petal='#b7a6dc', heart=VIOLET)),
    'gather_moonshadow_grass': (grass, dict(blade='#4a5670', tip='#8f9ac0', bead=PALE, tall=0.46)),
    'gather_bodhi_leaf': (sapling, dict(bark='#7a6a50', blossom='#9ac05a', heart=GOLD)),
    'gather_purple_lingzhi': (shelf, dict(cap='#7a4a86', rim='#c9a6cf', glow=VIOLET)),
    'gather_nine_leaf_clover': (clover, dict(leafc='#5aa05a', mark=GOLD)),
    'gather_coiling_dragon_root': (root, dict(bark='#6f5a3f', inner=JADE, n=6, scale=1.35)),
    'gather_tribulation_lotus': (lotus, dict(pad='#4f5a6a', petal='#a99ae0', heart=VIOLET, layers=3)),
    'gather_nine_turn_lotus': (lotus, dict(pad='#4f7a6a', petal='#f0c9a0', heart=GOLD, layers=4, n=3)),
    'gather_cloudsea_lingzhi': (shelf, dict(cap='#c9d4dc', rim='#f0f2f0', log='#7a7468', glow=SKY)),
    # ores
    'mine_copper': (outcrop, dict(rock=GREY, ore='#b8683a')),
    'mine_iron': (outcrop, dict(rock=GREY, ore='#5f7488')),
    'mine_spirit_jade': (outcrop, dict(rock=GREY, ore='#63b394', glow=JADE)),
    'mine_sky_mending_stone': (outcrop, dict(rock='#8f8a94', ore='#c98ab0', form='crystal', glow=SKY)),
    'mine_spirit_vein': (outcrop, dict(rock=GREY, ore='#8fc4c0', form='crystal', glow=MIST)),
    'mine_scorch_iron': (outcrop, dict(rock=ASH, ore='#a8482e', glow=FIRE)),
    'mine_black_iron': (outcrop, dict(rock=GREY, ore='#2f3238')),
    'mine_earth_marrow': (outcrop, dict(rock=WARM, ore='#d8a24a', form='crystal', glow=GOLD)),
    'mine_cinnabar': (outcrop, dict(rock=WARM, ore='#c23a30')),
    'mine_sun_gold': (outcrop, dict(rock=SAND, ore='#f0b83a', glow=GOLD)),
    'mine_star_core_ore': (outcrop, dict(rock=BLACK, ore='#c98a4a', form='crystal', glow=FIRE)),
    'mine_frost_jade': (outcrop, dict(rock=BLUE, ore='#a6d4e0', form='crystal', glow=SKY)),
    'mine_thunder_crystal': (outcrop, dict(rock=BLUE, ore='#8f7ad0', form='crystal', glow=VIOLET)),
    'mine_starsilver_ore': (outcrop, dict(rock=BLUE, ore='#d0d8e4', glow=SKY)),
    'mine_moonsilver': (outcrop, dict(rock=BLUE, ore='#e4e4ee', form='crystal', glow=PALE)),
    'mine_eternal_frost_iron': (outcrop, dict(rock='#9aa6b0', ore='#4f7494', glow=SKY)),
    'mine_golden_essence': (outcrop, dict(rock=GREY, ore='#d0a03a')),
    'mine_dragonvein_jade': (outcrop, dict(rock=GREY, ore='#3f9a78', form='crystal', glow=JADE)),
    'mine_dao_pattern_ore': (outcrop, dict(rock='#5a5664', ore='#e0cf9a', glow=GOLD)),
    'mine_primordial_crystal': (outcrop, dict(rock=WARM, ore='#b08a5a', form='crystal', glow=PALE)),
    'mine_chaos_crystal': (outcrop, dict(rock=BLACK, ore='#6a4a8a', form='crystal', glow=VIOLET)),
    'mine_violet_gold_ore': (outcrop, dict(rock=GREY, ore='#9a6aa8', glow=VIOLET)),
    'mine_nether_iron': (outcrop, dict(rock=BLACK, ore='#4f6a5a', glow=MIST)),
    'mine_starfall_iron': (outcrop, dict(rock=BLACK, ore='#7a86a0', glow=SKY)),
    'mine_chaos_gold': (outcrop, dict(rock=BLACK, ore='#d8a83a', glow=GOLD)),
    'mine_cloud_silver': (outcrop, dict(rock='#a6aab0', ore='#eef2f6', glow=SKY)),
    # woods: bark and heart
    'cut_spirit_wood': (felled, dict(bark='#6f5a42', heart='#d8b98a')),
    'cut_cloud_pine': (felled, dict(bark='#7a5a44', heart='#e8d8b0')),
    'cut_peach_wood': (felled, dict(bark='#6b4a3c', heart='#e0a88a')),
    'cut_world_tree_heartwood': (felled, dict(bark='#5a5a48', heart='#c9d08a', glow=MIST)),
    'cut_primeval_jianmu_core': (felled, dict(bark='#4f5f58', heart='#8fd0b0', glow=JADE)),
    'cut_ironwood': (felled, dict(bark='#4a4844', heart='#8a7a6a')),
    'cut_blood_maple': (felled, dict(bark='#6a4038', heart='#c25a48')),
    'cut_ember_wood': (felled, dict(bark='#3f3632', heart='#c2683a', glow=FIRE)),
    'cut_phoenix_parasol': (felled, dict(bark='#8a8a6a', heart='#e8c27a')),
    'cut_wutong_heartwood': (felled, dict(bark='#7a8468', heart='#f0d08a', glow=GOLD)),
    'cut_frost_pine': (felled, dict(bark='#6f7478', heart='#dfe6e6')),
    'cut_lightning_jujube': (felled, dict(bark='#3f3438', heart='#a84a3a', glow=VIOLET)),
    'cut_heaven_reaching_pine': (felled, dict(bark='#6a5a50', heart='#f0e2bc')),
    'cut_moon_laurel': (felled, dict(bark='#8a8f94', heart='#f0f0e0', glow=PALE)),
    'cut_dragon_blood_tree': (felled, dict(bark='#8a7468', heart='#b83a34')),
    'cut_fusang_wood': (felled, dict(bark='#7a4a2e', heart='#f0a04a', glow=FIRE)),
    'cut_ghost_willow': (felled, dict(bark='#6a706c', heart='#c4d0c8')),
    'cut_soul_nurturing_wood': (felled, dict(bark='#4a4658', heart='#b0a0d0', glow=VIOLET)),
    'cut_jianmu_branch': (felled, dict(bark='#5f6a58', heart='#b0d0a0')),
    'cut_immortal_bodhi_wood': (felled, dict(bark='#7a6a50', heart='#e4c87a', glow=GOLD)),
    'cut_purple_bamboo': (felled, dict(bark='#5a3f5f', heart='#c9b0c4')),
    'cut_golden_silk_nanmu': (felled, dict(bark='#7a6238', heart='#e8bc4a')),
    'cut_iron_blood_cypress': (felled, dict(bark='#4a3a36', heart='#8a3f38')),
    'cut_cloudsea_pine_heart': (felled, dict(bark='#7f8688', heart='#f2ecd8', glow=SKY)),
}


# ------------------------------------------------------------------ secrets

def cairn(m, rnd):
    z = 0.0
    for k, s in enumerate((0.46, 0.38, 0.31, 0.25, 0.18, 0.12)):
        C._rock(m, rnd, (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), z + s * 0.28), (s, s * 0.88, s * 0.36), C._rockmat() if k % 2 else dot(GREY))
        z += s * 0.6
    P.pole(m, (0.12, -0.2, 0.2), (0.17, -0.26, 1.15), 0.014, dot('#7a6a50'), n=4)
    leaf(m, (0.17, -0.26, 1.1), (1, -0.2, 0), 0.34, 0.1, dot('#a8584a'), droop=0.6, rise=0.2)


def urn(m, rnd):
    P.jar(m, (0, 0, -0.08), 1.25, body='#5a2f24', lid='#c2b28a')
    for a in (0.3, 1.5, 2.7, 4.1, 5.2):
        m.tube([(tuple(turn(a) * 0.72 - UP * 0.06), 0.07), (tuple(turn(a + 0.35) * 0.4 + UP * 0.16), 0.055), (tuple(turn(a + 0.8) * 0.3 + UP * 0.02), 0.035), (tuple(turn(a + 1.3) * 0.34 - UP * 0.1), 0.02)], dot('#6b4a3c'), n=6)


def chest(m, rnd):
    M = Matrix.Translation((0, 0, 0.02)) @ Matrix.Rotation(0.12, 4, 'X')
    m.box((-0.36, -0.22, 0), (0.36, 0.22, 0.3), dot('#6b2f2a'), M=M)
    m.box((-0.38, -0.24, 0.3), (0.38, 0.24, 0.39), dot('#7a3a30'), M=M)
    for x in (-0.3, 0.3):
        m.box((x - 0.03, -0.25, -0.01), (x + 0.03, 0.25, 0.4), dot('#b08a46'), M=M)
    m.box((-0.05, -0.262, 0.22), (0.05, -0.24, 0.34), dot('#b08a46'), M=M)
    for k in range(7):
        q = turn(rnd.uniform(0, TAU)) * rnd.uniform(0.42, 0.7)
        s = rnd.uniform(0.08, 0.18)
        C._rock(m, rnd, (q.x, q.y, s * 0.3), (s, s * 0.9, s * 0.7), dot(GREY))


def bones(m, rnd):
    b = dot('#d8cdb2')
    P.ball(m, (0.28, -0.12, 0.1), 0.115, b, n=9, rings=6, squash=(1, 1.2, 0.95))
    for s in (-1, 1):
        P.ball(m, (0.28 + s * 0.045, -0.235, 0.11), 0.028, dot('#3a342c'), n=6, rings=4)
    for k in range(6):
        x = -0.3 + 0.09 * k
        for s in (-1, 1):
            m.tube([((x, 0, 0.03), 0.015), ((x, s * 0.16, 0.16), 0.014), ((x + 0.02, s * 0.2, 0.02), 0.01)], b, n=4)
    P.pole(m, (-0.42, 0, 0.035), (0.2, -0.04, 0.035), 0.028, b, n=6)
    for a, c in (((-0.5, 0.35, 0.03), (-0.1, 0.5, 0.03)), ((-0.55, -0.4, 0.03), (-0.15, -0.35, 0.05))):
        P.pole(m, a, c, 0.022, b, n=5)
        for q in (a, c):
            P.ball(m, q, 0.038, b, n=6, rings=4)
    m.box((0.35, 0.18, 0), (0.75, 0.42, 0.1), dot('#7a5a3a'), M=kit.rot_z(14))


def hollow(m, rnd):
    bark = dot('#5d5145')
    m.lathe([(0.62, -0.1), (0.46, 0.2), (0.4, 0.75), (0.43, 1.0), (0.34, 1.02), (0.3, 0.7), (0.0, 0.6)], bark, n=11, smooth=False)
    m.lathe([(0.17, 0), (0, 0.004)], dot('#241f1b'), n=9, M=Matrix.Translation((0, -0.475, 0.36)) @ Matrix.Rotation(math.pi / 2 - 0.1, 4, 'X') @ Matrix.Diagonal((0.8, 1.35, 1, 1)), smooth=False, hint=Vector((0, -1, 0)))
    for k in range(6):
        a = TAU * k / 6 + 0.2
        m.tube([(tuple(turn(a) * 0.42 + UP * 0.12), 0.15), (tuple(turn(a) * 0.64 + UP * 0.02), 0.1), (tuple(turn(a) * 0.82 - UP * 0.09), 0.05)], bark, n=5)
    for k in range(5):
        leaf(m, turn(k * 1.3) * 0.36 + UP * 1.0, turn(k * 1.3), 0.26, 0.1, dot(LEAF), droop=0.7, rise=0.6, parts=2)


def hollow_stone(m, rnd):
    """The Inward Circle's thirteenth stone: a standing stone of the ring's own rock, leaning back from it, with a hollow in its
    face (to -Y) deep enough for an arm, and the masters' box on the hollow's floor."""
    rock, dark = P.flat('#5f5a6b', name='soulStone', bands=True), dot('#241f1b')
    n, tall = 14, 4.4
    rows = [(-0.8, 1.0), (0.0, 1.0), (0.55, 1.03), (0.85, 1.0), (1.3, 0.98), (1.75, 0.95), (2.1, 0.92), (3.0, 0.82), (3.75, 0.68), (tall, 0.5)]
    odd = [rnd.uniform(0.9, 1.1) for _ in range(n)]

    def at(i, j):
        z, s = rows[j]
        a = TAU * (i + 0.5) / n - math.pi / 2
        k = s * odd[i % n] * (1 + 0.05 * math.sin(3 * i + 2.1 * j))
        top = 0.28 * math.cos(a + 0.7) if j == len(rows) - 1 else 0
        return Vector((0.98 * k * math.cos(a), 0.6 * k * math.sin(a) + 0.05 * z, z + top))
    gap = {(i, j) for j in (3, 4, 5) for i in (n - 2, n - 1, 0)} | {(n - 1, 2), (n - 1, 6)}
    v = [at(i, j) for j in range(len(rows)) for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n) if (i, j) not in gap]
    m.add(v, f + [tuple((len(rows) - 1) * n + i for i in range(n))], rock, smooth=False, hint=lambda c: Vector((c.x, c.y, 0.15 if c.z < 4 else 3)))
    mid = Vector((0, 0.1, 1.45))  # the hollow: from each edge of the gap in to a smaller back wall
    for i, j in sorted(gap):
        q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
        back = [Vector((p.x * 0.72, 0.22 + 0.05 * p.z, 1.45 + (p.z - 1.45) * 0.82)) for p in q]
        m.add(back, [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0))
        for k, near in enumerate(((i, j - 1), ((i + 1) % n, j), (i, j + 1), ((i - 1) % n, j))):
            if near not in gap:
                a, b = k, (k + 1) % 4
                m.add([q[a], q[b], back[b], back[a]], [(0, 1, 2, 3)], rock if k == 0 else dark, smooth=False, hint=lambda c: mid - c)
    m.box((-0.2, -0.22, 0.72), (0.2, 0.1, 0.98), dot('#6b4a3c'))
    m.box((-0.23, -0.25, 0.96), (0.23, 0.13, 1.03), dot('#d0a03a'))
    for a, s in ((2.5, 0.2), (3.9, 0.14), (0.4, 0.17)):
        q = turn(a) * 1.25
        C._rock(m, rnd, (q.x, q.y * 0.8, s * 0.3), (s, s * 0.85, s * 0.7), rock)


# ------------------------------------------------------------------ a reserved place's own things

def seat(m, rnd):
    """A flat stone, worn in the middle by everybody who has sat there; a straw round to sit on."""
    m.lathe([(0.98, -0.3), (1.02, 0.02), (0.94, 0.12), (0.5, 0.105), (0, 0.1)], C._rockmat(), n=11, smooth=False)
    straw = kit.painted('straw', '#c9b06a', scale=14, depth=0.2)
    m.lathe([(0.4, 0.1), (0.42, 0.135), (0.36, 0.165), (0, 0.16)], straw, n=14, smooth=False)
    for r in (0.15, 0.28):
        m.lathe([(r + 0.02, 0.164), (r, 0.172)], dot('#a88a4a'), n=14, smooth=False, hint=UP)
    for a, s in ((2.2, 0.16), (2.6, 0.1), (5.6, 0.13)):
        q = turn(a) * 1.15
        C._rock(m, rnd, (q.x, q.y, s * 0.35), (s, s * 0.85, s * 0.7), dot(GREY))


def bank(m, rnd):
    """A fisher's bank: a flat stone at the brim, the fork a rod rests in, a creel and a stool."""
    m.lathe([(0.82, -0.4), (0.86, 0.02), (0.78, 0.09), (0, 0.08)], C._rockmat(), n=9, smooth=False)
    wood = dot('#6f5a42')
    P.pole(m, (-0.28, -0.62, 0.0), (-0.28, -0.72, 0.62), 0.02, wood, n=5)
    for s in (-1, 1):
        P.pole(m, (-0.28, -0.72, 0.6), (-0.28 + s * 0.09, -0.75, 0.78), 0.015, wood, n=4)
    P.basket(m, (0.95, 0.15, 0.0), r=0.19, h=0.3, hexcol='#a6824a')
    m.lathe([(0.17, 0.3), (0.18, 0.26), (0.14, 0.26)], wood, n=9, M=Matrix.Translation((0.1, 0.35, 0.08)), smooth=False)
    m.lathe([(0.17, 0.3), (0, 0.3)], wood, n=9, M=Matrix.Translation((0.1, 0.35, 0.08)), smooth=False, hint=UP)
    for a in (0.4, 2.5, 4.6):
        P.pole(m, tuple(Vector((0.1, 0.35, 0.08)) + turn(a) * 0.15), tuple(Vector((0.1, 0.35, 0.35)) + turn(a) * 0.1), 0.017, wood, n=4)


def band(m, rnd):
    """The straw rope round a tree that may be cut, for a trunk of 1 m radius: the builder sizes it to the tree."""
    straw = kit.painted('straw', '#c9b06a', scale=14, depth=0.2)
    m.lathe([(1.0, -0.14), (1.16, -0.1), (1.18, 0.02), (1.1, 0.1), (1.0, 0.12)], straw, n=14, smooth=False)
    for k in range(5):
        d = turn(TAU * k / 5)
        s = Vector((-d.y, d.x, 0))
        q = d * 1.2 - UP * 0.08
        v = []
        for j in range(4):
            c = q + d * (0.05 * j) + s * (0.12 * (1 if j % 2 else -1)) - UP * (0.2 * j)
            v += [c - s * 0.12, c + s * 0.12]
        sheet(m, v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(3)], dot('#efe8d6'))


def waymark(m, rnd):
    """A knee-high stone with one cut across it: whoever knows what it means knows the way."""
    C._rock(m, rnd, (0, 0, 0.2), (0.24, 0.17, 0.46), dot(GREY))
    for k, (x, z) in enumerate(((-0.05, 0.42), (0.02, 0.34))):
        m.box((x - 0.09, -0.185, z), (x + 0.09, -0.15, z + 0.022), dot('#3f3d3a'), M=Matrix.Rotation(0.18, 4, 'Y'))
    for a, s in ((0.5, 0.09), (3.6, 0.12)):
        q = turn(a) * 0.32
        C._rock(m, rnd, (q.x, q.y, s * 0.35), (s, s * 0.9, s * 0.7), dot(GREY))


def stake(m, rnd):
    """A surveyor's stake and cord: ground kept for somebody who has not come yet."""
    P.pole(m, (0, 0, -0.2), (0, 0, 0.85), 0.04, dot('#8a6f4a'), n=6)
    m.box((-0.047, -0.047, 0.62), (0.047, 0.047, 0.72), dot('#a8483a'))


def _make(m, spec):
    rnd = random.Random(spec['seed'])
    make, look = spec['make']
    make(m, rnd, **look)
    if spec['name'].startswith('node_gather'):  # a little over life size, to be seen from where one walks
        for v in m.bm.verts:
            v.co *= 1.25


kits.PROPS['gather'] = _make

ROCKY = [((-1.0, -0.4, 0), (1.0, 0.75, 1.15))]
STUMP = [((-0.35, -0.35, 0), (0.35, 0.35, 0.45)), ((-0.8, -1.15, 0), (0.8, -0.6, 0.45))]
YARD = [('node_' + act, 2.4, 2.4, {'prop': 'gather', 'make': row}, ROCKY if act.startswith('mine_') else STUMP if act.startswith('cut_') else []) for act, row in NODES.items()]
YARD += [
    ('secretCairn', 1.0, 1.0, {'prop': 'gather', 'make': (cairn, {})}, [((-.4, -.4, 0), (.4, .4, .9))]),
    ('secretUrn', 1.2, 1.2, {'prop': 'gather', 'make': (urn, {})}, [((-.25, -.25, 0), (.25, .25, .6))]),
    ('secretChest', 1.0, 0.8, {'prop': 'gather', 'make': (chest, {})}, [((-.38, -.25, 0), (.38, .25, .4))]),
    ('secretBones', 1.4, 1.2, {'prop': 'gather', 'make': (bones, {})}, []),
    ('secretHollow', 1.6, 1.6, {'prop': 'gather', 'make': (hollow, {})}, [((-.42, -.42, 0), (.42, .42, 1.0))]),
    ('seatStone', 2.1, 2.1, {'prop': 'gather', 'make': (seat, {})}, [((-.8, -.8, -.3), (.8, .8, .11))]),
    ('fisherBank', 2.0, 1.8, {'prop': 'gather', 'make': (bank, {})}, [((-.7, -.7, -.4), (.7, .7, .085))]),
    ('markBand', 2.4, 2.4, {'prop': 'gather', 'make': (band, {})}, []),
    ('wayMark', 0.7, 0.6, {'prop': 'gather', 'make': (waymark, {})}, [((-.2, -.15, 0), (.2, .15, .6))]),
    ('landStake', 0.2, 0.2, {'prop': 'gather', 'make': (stake, {})}, []),
    ('secretStone', 2.4, 1.7, {'prop': 'gather', 'make': (hollow_stone, {})}, [((-.95, -.6, -.3), (.95, .75, 4.3))]),
]
C.YARD_COLS.update({row[0]: row[4] for row in YARD})
