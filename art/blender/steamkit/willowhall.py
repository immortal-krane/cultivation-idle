"""What stands outside at Willow Staff Hall (docs/world-plan/WILLOW-STAFF-HALL-BUILD.md): the eight posts of the yard, a stretch of
the living hedge round it, and the bell at the gate. The houses are the water town's own (watertown.py) and their rooms are
schoolrooms.py. A set of its own (--set willowhall), so that no model of the shared kit is touched.

The posts stand in one ring, 3.6 m from its middle, each a hand higher than the one before: 1.0 m to 1.7 m. The first is at 202.5
degrees and the rest follow clockwise, seen with north (+y) up, when the model faces south. build/willow_layout.py puts the marks of
the tasks where these are: change neither without the other.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import gathering as G
import kit
import kits
import landmarks as L
import parts as P

RING, LOW, STEP, THICK = 3.6, 1.0, 0.1, 0.2  # to the posts' middles; the first one's height; how much each gains; a post's half width
BARK, WORN, PALE = '#5f4a36', '#8a6c4a', '#b8996a'
LEAVES = ('#5d7a3e', '#6f8c47', '#4c6836')


def post_at(k):
    """Where post k (0 to 7) stands, and how high its top is."""
    a = math.radians(202.5 + 45 * k)
    return Vector((RING * math.sin(a), RING * math.cos(a), 0)), LOW + STEP * k


def willow_posts(spec, lod=0):
    m, rnd = kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    bark, worn, top = P.timber(BARK), P.timber(WORN), P.flat(PALE, name='postTop', bands=True)
    n, cols = (14, 9, 6)[lod], []
    for k in range(8):
        at, h = post_at(k)
        lean = Matrix.Rotation(math.radians(2.0), 4, 'X') if k == 3 else Matrix.Identity(4)  # broken once, and put back
        M = Matrix.Translation(at) @ lean @ kit.rot_z(rnd.uniform(0, 360))
        m.lathe([(0.19, -0.7), (0.205, 0.05), (0.19, h * 0.45)], bark['Z'], n=n, M=M)
        m.lathe([(0.19, h * 0.45), (0.172, h * 0.62), (0.176, h * 0.8), (0.196, h - 0.03), (0.18, h)], worn['Z'], n=n, M=M)  # struck thin where the staves land
        m.lathe([(0.18, h), (0, h)], top, n=n, M=M, hint=(0, 0, 1))
        if lod == 0:
            for j in range(3):  # two old splits and a dent, each its own
                a, z = rnd.uniform(0, 6.28), h * rnd.uniform(0.5, 0.75)
                c, s = math.cos(a), math.sin(a)
                m.box((-0.012, -0.012, -0.11), (0.004, 0.012, 0.11), G.dot('#4a3a2a'), M=M @ Matrix.Translation((c * 0.176, s * 0.176, z)) @ kit.rot_z(math.degrees(a)))
        if k == 3 and lod < 2:  # a rope round the mend, and two wedges at its foot
            for z in (0.36, 0.41, 0.46):
                m.lathe([(0.2, z), (0.222, z + 0.025), (0.2, z + 0.05)], G.dot('#b39a6a'), n=n, M=M)
            for s in (-1, 1):
                m.box((s * 0.17 - 0.06, -0.3, -0.1), (s * 0.17 + 0.06, -0.14, 0.13), worn['Z'], M=M)
        cols.append(((at.x - THICK * 0.9, at.y - THICK * 0.9, -0.4), (at.x + THICK * 0.9, at.y + THICK * 0.9, h)))
    return L._out(m, cols, LOW + 7 * STEP)


def willow_hedge(spec, lod=0):
    """Willow wands set in the ground, woven while they were green, and grown on: a wall of leaves on a wicker foot."""
    m, rnd = kit.Model(L._name(spec, lod)), random.Random(spec['seed'])
    half, wand, dark = spec['w'] / 2, P.timber('#8a7850'), P.flat(LEAVES[2], name='hedgeDeep')
    greens = [P.flat(c, name='hedge%d' % i) for i, c in enumerate(LEAVES)]
    cols = [((-half, -0.32, -0.4), (half, 0.32, 2.3))]
    if lod == 2:  # one long lump
        v = [(x, y, z) for z, w in ((0.0, 0.2), (0.8, 0.42), (1.95, 0.24)) for x, y in ((-half, -w), (half, -w), (half, w), (-half, w))]
        for a in (0, 4):
            m.add(v, [(a, a + 1, a + 5, a + 4), (a + 2, a + 3, a + 7, a + 6)], dark, smooth=False)
        m.add(v, [(8, 9, 10, 11)], greens[1], smooth=False, hint=(0, 0, 1))
        return L._out(m, cols, 2.0)
    stakes = 9 if lod == 0 else 5
    for k in range(stakes):
        x = -half + 0.2 + (2 * half - 0.4) * k / (stakes - 1)
        P.pole(m, (x, 0, -0.4), (x + rnd.uniform(-0.05, 0.05), 0, 1.2), 0.036, wand['Z'], n=5 if lod == 0 else 4)
    if lod == 0:  # the wands go over and under
        for row in range(11):
            z = 0.06 + row * 0.062
            line = [((-half + 2 * half * i / 16, 0.065 * math.sin(math.pi * i / 2 + math.pi * (row % 2)), z + rnd.uniform(-0.012, 0.012)), 0.027) for i in range(17)]
            m.tube(line, wand['X'], n=4)
    else:
        m.box((-half, -0.06, 0.03), (half, 0.06, 0.78), wand['X'], skip=('bottom', 'top'))
    _leafy(m, rnd, half, greens, *((21, 11) if lod == 0 else (9, 7)))
    for k in range(330 if lod == 0 else 60):  # leaves standing out of it, long and narrow, hanging
        x, side, t = rnd.uniform(-half, half), rnd.choice((-1, 1)), rnd.uniform(-0.75, 1.35)
        y, z = side * 0.3 * math.cos(min(t, 1.3)), 1.27 + 0.72 * math.sin(t)
        big = 1.0 if lod == 0 else 2.0
        G.leaf(m, (x, y, z), (rnd.uniform(-1.1, 1.1), side, 0), 0.24 * big * rnd.uniform(0.8, 1.3), 0.06 * big, greens[rnd.randrange(3)], droop=1.05, rise=0.4, parts=2)
    for k in range(16 if lod == 0 else 4):  # this year's shoots, straight up
        x = rnd.uniform(-half + 0.1, half - 0.1)
        a, b = Vector((x, rnd.uniform(-0.12, 0.12), 1.75)), Vector((x + rnd.uniform(-0.12, 0.12), rnd.uniform(-0.18, 0.18), 2.2 + rnd.uniform(-0.12, 0.14)))
        P.pole(m, tuple(a), tuple(b), 0.01, wand['Z'], n=4)
        for j in range(6 if lod == 0 else 2):
            p, t = a.lerp(b, 0.25 + 0.15 * j), j * 2.4
            G.leaf(m, tuple(p), (math.cos(t), math.sin(t), 0), 0.2, 0.05, greens[j % 2], droop=0.7, rise=0.6, parts=2)
    return L._out(m, cols, 2.3)


def _leafy(m, rnd, half, greens, along, round_):
    """The thick of it: one long ragged body, every facet its own green, so that no light and no gap shows through."""
    rows = []
    for i in range(along):
        x = -half + 2 * half * i / (along - 1)
        rise, wide = 0.05 * math.sin(x * 2.1), 1 + 0.1 * math.sin(x * 3.3 + 1)
        row = []
        for k in range(round_):
            t, r = 2 * math.pi * k / round_, rnd.uniform(0.86, 1.14)
            row.append((x + (0 if i in (0, along - 1) else rnd.uniform(-0.05, 0.05)), 0.31 * wide * r * math.cos(t), 1.27 + rise + 0.7 * r * math.sin(t)))
        rows.append(row)
    for i in range(along - 1):
        for k in range(round_):
            q = (k + 1) % round_
            v = [rows[i][k], rows[i + 1][k], rows[i + 1][q], rows[i][q]]
            t = 2 * math.pi * (k + 0.5) / round_
            g = greens[2 if math.sin(t) < -0.2 else rnd.choice((0, 0, 1, 2))]
            m.add(v, [(0, 1, 2), (0, 2, 3)], g, smooth=False, hint=(0, math.cos(t), math.sin(t)))
    for i, s in ((0, -1), (along - 1, 1)):
        m.add(rows[i], [tuple(range(round_))], greens[2], smooth=False, hint=(s, 0, 0))


def gate_bell(m, spec):
    """The bell of the night watch: no bigger than a rice pot, under a roof no bigger than a hat, with a mallet on a cord."""
    old, dark, bronze = P.timber('#6e5236'), P.timber('#4a4136'), P.flat('#7a6a42', name='hallBell', bands=True)
    for s in (-1, 1):
        m.box((s * 0.34 - 0.05, -0.05, -0.3), (s * 0.34 + 0.05, 0.05, 1.86), old['Z'], skip=('bottom',))
        m.box((s * 0.34 - 0.06, -0.26, 0), (s * 0.34 + 0.06, 0.26, 0.1), dark['Y'])
        m.strut((s * 0.34, -0.22, 0.08), (s * 0.34, 0, 0.5), 0.05, 0.05, dark['Z'])
        m.strut((s * 0.34, 0.22, 0.08), (s * 0.34, 0, 0.5), 0.05, 0.05, dark['Z'])
    m.box((-0.46, -0.05, 1.74), (0.46, 0.05, 1.84), old['X'])
    for s in (-1, 1):  # two boards for a roof
        v = [(-0.56, 0, 2.1), (0.56, 0, 2.1), (0.56, s * 0.36, 1.88), (-0.56, s * 0.36, 1.88), (-0.56, 0, 2.06), (0.56, 0, 2.06), (0.56, s * 0.36, 1.84), (-0.56, s * 0.36, 1.84)]
        m.add(v, [(0, 1, 2, 3)], dark['X'], smooth=False, hint=(0, 0, 1))
        m.add(v, [(4, 5, 6, 7)], dark['X'], smooth=False, hint=(0, 0, -1))
        m.add(v, [(2, 3, 7, 6)], old['X'], smooth=False, hint=(0, s, 0))
        for x, a, b, c, d in ((-1, 0, 3, 7, 4), (1, 1, 2, 6, 5)):
            m.add(v, [(a, b, c, d)], old['Y'], smooth=False, hint=(x, 0, 0))
    m.box((-0.58, -0.045, 2.07), (0.58, 0.045, 2.13), old['X'])
    P.pole(m, (0, 0, 1.76), (0, 0, 1.58), 0.02, G.dot('#3d3a36'), n=6)
    m.lathe([(0, 1.6), (0.07, 1.6), (0.13, 1.54), (0.15, 1.4), (0.165, 1.28), (0.2, 1.2), (0.19, 1.19), (0.15, 1.27), (0.12, 1.5), (0, 1.52)], bronze, n=18)
    for z in (1.31, 1.47):
        m.lathe([(0.158 if z < 1.4 else 0.145, z), (0.17 if z < 1.4 else 0.155, z + 0.012), (0.156 if z < 1.4 else 0.142, z + 0.025)], G.dot('#5d5030'), n=18)
    P.pole(m, (0.26, -0.07, 1.74), (0.26, -0.07, 1.36), 0.008, G.dot('#b39a6a'), n=4)
    P.pole(m, (0.26, -0.07, 1.38), (0.26, -0.07, 1.08), 0.016, old['Z'], n=6)
    P.pole(m, (0.19, -0.07, 1.08), (0.33, -0.07, 1.08), 0.04, dark['X'], n=8)


L.RECIPES.update({'willowPosts': willow_posts, 'willowHedge': willow_hedge})
kits.PROPS.update({'gateBell': gate_bell})

BUILDINGS = [('willowPosts', 8.0, 8.0, {'land': 'willowPosts'}), ('willowHedge', 4.1, 0.9, {'land': 'willowHedge'})]
PROPS = [('gateBell', 0.8, 0.8, {'prop': 'gateBell'}, [((-0.42, -0.26, 0), (0.42, 0.26, 2.0))])]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
