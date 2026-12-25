"""What the halls of the fifty new kinds of house still missed (docs/world-plan/improve/HOUSES.md): figures for the five kinds of shrine, a sutra
chest, a story teller's stage, an auctioneer's stand, the ladder with a rope across it, the lever of a cultivation chamber, the things of a
debate, an exam and a clan's hall, the pill cabinet, a bath and its towels. A set of its own (`--set househall`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []


def _seated(p, at, h, robe, skin, hands, halo=None, hair='#2e2a28', beard=False, crown=None):
    """A figure of painted wood, sitting with its legs crossed: knees, body, sleeves, a head. `h`: from seat to crown."""
    q = h / 0.95
    M = Matrix.Translation(at) @ Matrix.Diagonal((q, q, q, 1))
    hint = None
    p.m.lathe([(0, 0), (0.36, 0), (0.4, 0.05), (0.36, 0.13), (0.22, 0.2)], robe, n=16, M=M @ Matrix.Diagonal((1, 0.72, 1, 1)), hint=hint)
    for s in (-1, 1):  # knees
        p.ball(tuple(M @ Vector((s * 0.27, -0.1, 0.1))), 0.12 * q, robe, n=9, squash=(1.25, 1.1, 0.8))
    p.m.lathe([(0.24, 0.1), (0.21, 0.3), (0.235, 0.5), (0.2, 0.6), (0.075, 0.66), (0.06, 0.7)], robe, n=14, M=M @ Matrix.Diagonal((1, 0.72, 1, 1)))
    p.m.tube([(tuple(M @ Vector(v)), 0.02 * q) for v in ((-0.1, -0.12, 0.62), (0.0, -0.17, 0.46), (0.03, -0.18, 0.3))], dot('#c9a24a'), n=4)  # the robe's edge
    lap = hands == 'lap'
    for s in (-1, 1):
        lift = hands == 'raised' and s > 0
        elbow, hand = (s * 0.31, -0.03, 0.33), (s * 0.05, -0.27, 0.2) if lap else (s * 0.23, -0.24, 0.52) if lift else (s * 0.2, -0.27, 0.19)
        p.m.tube([(tuple(M @ Vector(v)), r * q) for v, r in (((s * 0.2, 0.0, 0.56), 0.07), (elbow, 0.085), (((elbow[0] + hand[0]) / 2, (elbow[1] + hand[1]) / 2, (elbow[2] + hand[2]) / 2), 0.09), ((hand[0] * 1.02, hand[1] * 0.96, hand[2]), 0.075))], robe, n=8, cap_start=True, cap_end=True)
        p.ball(tuple(M @ Vector((hand[0], hand[1] - 0.045, hand[2] + (0.06 if lift else 0.01)))), 0.042 * q, skin, n=7, squash=(0.8, 0.7, 1.5) if lift else (1.2, 1, 0.7))
    p.ball(tuple(M @ Vector((0, -0.02, 0.81))), 0.115 * q, skin, n=12, squash=(0.88, 0.95, 1.12), rings=7)
    p.ball(tuple(M @ Vector((0, 0.022, 0.845))), 0.12 * q, dot(hair), n=10, squash=(0.92, 0.9, 0.98))
    p.ball(tuple(M @ Vector((0, 0.01, 0.975))), 0.045 * q, dot(hair), n=7)
    for s in (-1, 1):  # the ears' long lobes
        p.ball(tuple(M @ Vector((s * 0.104, -0.01, 0.785))), 0.026 * q, skin, n=5, squash=(0.5, 0.8, 1.7), rings=4)
    p.ball(tuple(M @ Vector((0, -0.13, 0.8))), 0.017 * q, skin, n=5, squash=(0.8, 1, 1.4), rings=4)
    if p.lod == 0:  # brows and closed eyes: two short cuts each side
        for s in (-1, 1):
            for z, t in ((0.838, 0.004), (0.815, 0.005)):
                p.m.tube([(tuple(M @ Vector((s * x, -0.122 + 0.25 * x * x * 6, z + dz))), t * q) for x, dz in ((0.022, 0), (0.045, 0.004), (0.066, -0.004))], dot(hair), n=3)
        p.m.tube([(tuple(M @ Vector((x, -0.122, 0.752))), 0.005 * q) for x in (-0.022, 0, 0.022)], dot('#8f4a3c'), n=3)
    if beard:
        p.m.lathe([(0, -0.17), (0.02, -0.1), (0.05, -0.02), (0.045, 0.02)], dot('#d9d5cc'), n=7, M=M @ Matrix.Translation((0, -0.1, 0.735)) @ Matrix.Diagonal((1, 0.5, 1, 1)))
    if crown:
        p.m.lathe([(0.1, 0.0), (0.115, 0.05), (0.1, 0.05), (0.09, 0.0)], dot(crown), n=10, M=M @ Matrix.Translation((0, 0, 0.9)), loop=True)
    if halo:
        p.disc(tuple(M @ Vector((0, 0.13, 0.82))), 0.24 * q, 0.02 * q, dot(halo), 'Y', n=20)


def _lotus(p, z, r, mat, n=14, up=0.12):
    """A ring of petals a figure sits in."""
    for k in range(n if p.lod == 0 else n // 2):
        a = 2 * math.pi * k / (n if p.lod == 0 else n // 2)
        M = T(r * 1.1 * math.cos(a), 0.03 + r * 0.74 * math.sin(a), z, math.degrees(a))
        p.sheet([tuple(M @ Vector(v)) for v in ((-0.04, -0.085, 0), (0.05, -0.07, up * 0.55), (0.085, 0, up), (0.05, 0.07, up * 0.55), (-0.04, 0.085, 0))], mat)


def _shrine(p, robe, hands, base='lotus', **more):
    wood_, gold = OLD, dot('#c9a24a')
    p.w((-0.55, -0.33, 0), (0.55, 0.33, 0.08), DARK)
    p.w((-0.5, -0.3, 0.08), (0.5, 0.3, 0.62), wood_)
    for k in range(3):
        p.w((-0.44 + 0.3 * k, -0.312, 0.16), (-0.16 + 0.3 * k, -0.3, 0.54), MID)
    p.w((-0.55, -0.33, 0.62), (0.55, 0.33, 0.69), DARK)
    z = 0.69
    if base == 'lotus':
        p.m.lathe([(0, 0), (0.34, 0), (0.4, 0.05), (0, 0.05)], gold, n=18, M=T(0, 0.03, z) @ Matrix.Diagonal((1.1, 0.74, 1, 1)), sharp_rings=(1, 2))
        _lotus(p, z + 0.02, 0.4, flat('petal', '#c98a7a'))
        z += 0.07
    elif base == 'rock':
        p.boulder((0, 0.03, z + 0.02), (0.42, 0.27, 0.12), n=9, foot=False)
        z += 0.09
    else:
        p.w((-0.4, -0.24, z), (0.4, 0.28, z + 0.08), RED)
        z += 0.08
    _seated(p, (0, 0.05, z), 1.0, robe, more.pop('skin', None) or flat('figureGold', '#b9924a'), hands, **more)
    p.turn((0, -0.25, 0.69), [(0, 0), (0.045, 0), (0.06, 0.05), (0.05, 0.05), (0, 0.035)], flat('lockBrass', BRONZE), n=9)
    for k in range(3):
        p.rod((-0.012 + 0.012 * k, -0.25, 0.72), (-0.02 + 0.02 * k, -0.25, 0.84), 0.003, dot(RED), n=3)
    p.stop((-0.55, -0.33, 0), (0.55, 0.33, 0.69))
    p.stop((-0.36, -0.2, 0.69), (0.36, 0.3, 1.7))
    p.at('look', (0, -0.2, 1.4), (0, -0.95, 0))
    p.at('smoke', (0, -0.25, 0.85))


@piece('seatedFigure', 1.1, 0.7)
def _(p):  # the plain one, for any shrine: gilt, on a lotus, its hands in its lap
    _shrine(p, flat('figureGold', '#b9924a'), 'lap', halo='#c9a24a')


@piece('seatedHealer', 1.1, 0.7)
def _(p):  # the healer: blue robe, one hand up, a jar in the other
    _shrine(p, flat('robeBlue', '#3f6a8c'), 'raised', skin=flat('figureSkin', '#d2a77e'), halo='#c9a24a')
    p.pot((-0.21, -0.27, 1.02), 0.05, 0.11, flat('jadePale', '#9fb89a'), n=8)


@piece('seatedEarth', 1.1, 0.7)
def _(p):  # the ground's own old man: white beard, brown robe, a gnarled stick, on a low red seat
    _shrine(p, flat('robeBrown', '#7d5a3a'), 'knees', base='seat', skin=flat('figureSkin', '#d2a77e'), hair='#c9c5bc', beard=True)
    p.rope([(0.36, -0.2, 0.7), (0.38, -0.18, 1.1), (0.35, -0.16, 1.45), (0.4, -0.18, 1.6), (0.36, -0.2, 1.68)], 0.018, wood(OLD)['Z'])


@piece('seatedWater', 1.1, 0.7)
def _(p):  # the one who looks after boats: white robe, sea green sash, on a rock in cut waves
    _shrine(p, flat('robeWhite', '#dcdcd2'), 'raised', base='rock', skin=flat('figureSkin', '#d2a77e'), crown='#c9a24a')
    sea = flat('waveCut', '#4f8a8c')
    for k in range(5):
        M = T(-0.4 + 0.2 * k, -0.2 + 0.03 * (k % 2), 0.69)
        p.sheet([tuple(M @ Vector(v)) for v in ((-0.12, 0, 0), (-0.07, 0, 0.07), (0.0, -0.01, 0.12), (0.06, -0.02, 0.1), (0.04, -0.02, 0.065), (0.1, 0, 0))], sea, [(0, 1, 4, 5), (1, 2, 3, 4)])


@piece('seatedWarden', 1.1, 0.7)
def _(p):  # the one who guards: red robe, dark face, a sword over the knees
    _shrine(p, flat('robeRed', '#8f3a30'), 'knees', base='seat', skin=flat('figureDark', '#6f4a3a'), crown='#c9a24a')
    p.b((-0.46, -0.3, 0.985), (0.36, -0.285, 1.02), flat('blade', '#b9c0c2'))
    p.b((0.35, -0.315, 0.965), (0.375, -0.27, 1.04), dot('#c9a24a'))
    p.rod((0.375, -0.292, 1.002), (0.5, -0.292, 1.002), 0.016, hexcol=DARK)


@piece('sutraChest', 1.2, 0.5)
def _(p):  # a long low chest with a rounded lid, brass at its corners, a cloth over it and one book left on top
    p.w((-0.6, -0.25, 0.0), (0.6, 0.25, 0.09), DARK)
    p.w((-0.56, -0.22, 0.09), (0.56, 0.22, 0.52), RED)
    n = 8
    ring = [(-0.23 * math.cos(math.pi * i / n), 0.52 + 0.19 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    v = [(x, y, z) for x in (-0.58, 0.58) for y, z in ring]
    p.m.add(v, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)] + [tuple(range(n + 1)), tuple(range(n + 1, 2 * n + 2)), (0, n, 2 * n + 1, n + 1)], wood(RED)['X'], smooth=False)
    brass = flat('lockBrass', BRONZE)
    for x in (-0.5, 0.5):
        v = [(x + s * 0.035, y * 1.03, 0.52 + (z - 0.52) * 1.05) for s in (-1, 1) for y, z in ring]
        p.m.add(v, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], brass, smooth=False, hint=(0, 0, 1))
        p.b((x - 0.035, -0.228, 0.09), (x + 0.035, -0.22, 0.52), brass)
    p.b((-0.07, -0.245, 0.4), (0.07, -0.22, 0.58), brass)
    p.rod((-0.04, -0.255, 0.44), (0.04, -0.255, 0.44), 0.01, dot(IRON))
    c = cloth('#c9a24a')
    v = [(x, y * 1.05, 0.525 + (z - 0.52) * 1.08) for x in (-0.24, 0.24) for y, z in ring]
    p.sheet(v, c, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)])
    p.b((-0.12, -0.07, 0.725), (0.12, 0.08, 0.76), cloth('#3f5873'))
    p.b((-0.115, -0.075, 0.732), (0.115, 0.07, 0.754), flat('sheete2d8bf', PAPER))
    p.stop((-0.58, -0.24, 0), (0.58, 0.24, 0.72))
    p.at('hand', (0, -0.24, 0.55), (0, -0.8, 0))


@piece('storyStage', 1.5, 1.2)
def _(p):  # a low stage: a small table with the block he strikes, a fan, a cup; a stool behind; a screen with a blank panel
    p.b((-0.75, -0.6, 0.0), (0.75, 0.6, 0.26), P.planked('#6b4f38', 0.25), skip=('bottom', 'top'))
    p.w((-0.77, -0.62, 0.26), (0.77, 0.62, 0.32), MID)
    p.b((-0.6, -0.45, 0.32), (0.6, 0.42, 0.332), cloth('#7a3b34'))
    p.w((-0.34, -0.2, 0.92), (0.34, 0.12, 0.96), OLD)
    p.legs(-0.31, 0.31, -0.17, 0.09, 0.332, 0.92, 0.025, OLD)
    p.sheet([(-0.33, -0.205, 0.93), (0.33, -0.205, 0.93), (0.33, -0.212, 0.42), (-0.33, -0.212, 0.42)], cloth('#3f5873'))
    p.w((0.12, -0.1, 0.96), (0.2, -0.06, 1.0), DARK)
    fan = [(-0.12, -0.02, 0.968)] + [(-0.12 + 0.15 * math.cos(a), -0.02 + 0.15 * math.sin(a), 0.968) for a in [math.pi * (0.9 + 0.1 * i) for i in range(9)]]
    p.sheet(fan, flat('sheete2d8bf', PAPER), [(0, i, i + 1) for i in range(1, 9)])
    p.turn((0.02, 0.03, 0.96), [(0, 0), (0.025, 0), (0.035, 0.05), (0.028, 0.05), (0, 0.02)], flat('jar3f4a52', '#3f4a52'), n=8)
    p.drum(0, 0.32, 0.74, 0.79, 0.17, wood(MID)['X'], n=12)
    for k in range(4):
        a = math.pi / 4 + math.pi / 2 * k
        p.rod((0.12 * math.cos(a), 0.32 + 0.12 * math.sin(a), 0.75), (0.16 * math.cos(a), 0.32 + 0.16 * math.sin(a), 0.332), 0.017, hexcol=OLD, n=5)
    p.w((-0.62, 0.5, 0.32), (-0.56, 0.56, 1.95), DARK), p.w((0.56, 0.5, 0.32), (0.62, 0.56, 1.95), DARK)
    p.w((-0.64, 0.5, 1.9), (0.64, 0.56, 1.96), DARK), p.w((-0.56, 0.5, 0.42), (0.56, 0.56, 0.48), DARK)
    p.b((-0.56, 0.52, 0.48), (0.56, 0.54, 1.9), flat('sheete2d8bf', PAPER))
    p.stop((-0.77, -0.62, 0), (0.77, 0.62, 0.32)), p.stop((-0.34, -0.2, 0.32), (0.34, 0.12, 0.96)), p.stop((-0.64, 0.5, 0.32), (0.64, 0.56, 1.96))
    p.at('stand', (0, 0.0, 0.96), (0, 0.3, 0.33), 0)
    p.at('listen', (0, 0.1, 1.2), (0, -1.3, 0))


@piece('rostrum', 1.0, 0.7)
def _(p):  # the auctioneer's: a sloped top, a ledge, a small gong at one side, a mallet, a step to stand on behind
    p.w((-0.36, -0.22, 0), (0.36, 0.12, 0.08), DARK)
    p.w((-0.33, -0.19, 0.08), (0.33, 0.1, 1.02), RED)
    p.w((-0.25, -0.205, 0.22), (0.25, -0.19, 0.88), OLD)
    p.disc((0, -0.21, 0.56), 0.13, 0.016, flat('lockBrass', BRONZE), 'Y', n=16)
    M = T(0, -0.05, 1.07) @ tilt(-14)
    p.w((-0.4, -0.23, -0.03), (0.4, 0.22, 0.01), DARK, M)
    p.w((-0.4, 0.19, 0.01), (0.4, 0.22, 0.04), DARK, M)
    p.b((-0.2, -0.13, 0.01), (0.2, 0.15, 0.022), flat('sheete2d8bf', PAPER), M)
    for x in (0.37, 0.47):
        p.w((x - 0.012, -0.1, 0.8), (x + 0.012, -0.07, 1.42), DARK) if x < 0.4 else None
    p.w((0.33, -0.1, 1.4), (0.5, -0.07, 1.43), DARK)
    p.w((0.33, -0.1, 0.8), (0.38, -0.07, 0.84), DARK)
    p.rope([(0.46, -0.085, 1.4), (0.46, -0.085, 1.33)], 0.005)
    p.disc((0.46, -0.085, 1.24), 0.09, 0.014, flat('gongBrass', '#b08a3e'), 'X', n=16)
    p.rod((-0.3, -0.1, 1.09), (-0.1, -0.16, 1.07), 0.01, hexcol=PALE), p.ball((-0.08, -0.166, 1.075), 0.026, wood(MID)['X'], n=6)
    p.w((-0.38, 0.14, 0), (0.38, 0.35, 0.2), MID)
    p.stop((-0.36, -0.22, 0), (0.36, 0.12, 1.1)), p.stop((-0.38, 0.12, 0), (0.38, 0.35, 0.2))
    p.at('stand', (0, 0, 1.1), (0, 0.32, 0.2), 0)
    p.at('strike', (0.46, -0.1, 1.24))


@piece('ropedStair', 0.9, 0.7)
def _(p):  # a steep stair to where the books are that one may not have yet: a red rope across it, a blank card on the rope
    tread = 8
    for s in (-1, 1):
        p.m.strut((s * 0.36, -0.32, 0.0), (s * 0.36, 0.33, 2.3), 0.055, 0.16, wood(OLD)['Z'])
    for k in range(tread):
        y, z = -0.27 + 0.6 * k / tread, 0.2 + 0.265 * k
        p.w((-0.345, y - 0.07, z), (0.345, y + 0.1, z + 0.035), MID)
    for s in (-1, 1):
        p.w((s * 0.4 - 0.03, -0.35, 0), (s * 0.4 + 0.03, -0.29, 1.0), DARK)
        p.ball((s * 0.4, -0.32, 1.03), 0.045, dot('#c9a24a'), n=8)
    p.rope([Vector(q) for q in slack((-0.4, -0.34, 0.9), (0.4, -0.34, 0.9), 0.13)], 0.022, cloth(RED), n=7)
    p.b((-0.09, -0.372, 0.6), (0.09, -0.365, 0.74), flat('sheete2d8bf', PAPER))
    p.rope([(-0.06, -0.36, 0.78), (-0.06, -0.368, 0.73)], 0.004), p.rope([(0.06, -0.36, 0.78), (0.06, -0.368, 0.73)], 0.004)
    p.stop((-0.43, -0.35, 0), (0.43, 0.35, 2.3))
    p.at('look', (0, -0.36, 0.7), (0, -0.95, 0))
    p.at('sign', (0, -0.374, 0.67))


@piece('qiLever', 0.7, 0.5)
def _(p):  # an iron arm in a stone block with four notches, a stone set in the slab over each: how strong the hall's qi runs
    p.b((-0.34, -0.25, 0), (0.34, 0.25, 0.09), P.stone(0.9, 0.9, hexcol='#5c6066'))
    p.b((-0.27, -0.18, 0.06), (0.27, 0.18, 0.86), P.stone(0.9, 0.9, hexcol='#6f7378'))
    p.b((-0.3, -0.21, 0.82), (0.3, 0.21, 0.9), P.stone(0.9, 0.9, hexcol='#5c6066'))
    fe, slot = flat('cageIron', '#4a4845'), dot('#221f1c')
    arc = lambda a, r: (r * math.sin(a), 0.62 + r * math.cos(a) * 0.92)
    turnby = [math.radians(d) for d in (-39, -13, 13, 39)]
    for i in range(6):
        a0, a1 = math.radians(-45 + 15 * i), math.radians(-30 + 15 * i)
        p.m.add([(x, -0.183, z - 0.3) for x, z in (arc(a0, 0.38), arc(a1, 0.38), arc(a1, 0.33), arc(a0, 0.33))], [(0, 1, 2, 3)], slot, smooth=False, hint=(0, -1, 0))
    for k, a in enumerate(turnby):
        x, z = arc(a, 0.43)
        p.ball((x, -0.18, z - 0.3), 0.026, HW.glass(('#5f8a9c', '#5f8a9c', '#7fd0d8', '#5f8a9c')[k]), n=7, rings=4)
    x, z = arc(turnby[2], 0.44)
    p.rod((0, -0.2, 0.34), (x * 1.0, -0.3, z - 0.2), 0.022, fe, n=7)
    p.ball((x, -0.302, z - 0.19), 0.045, flat('lockBrass', BRONZE), n=8)
    p.disc((0, -0.195, 0.34), 0.07, 0.05, fe, 'Y', n=12)
    p.stop((-0.3, -0.21, 0), (0.3, 0.21, 0.92))
    p.at('hand', (x, -0.3, z - 0.19), (0, -0.8, 0))
    p.at('lampStone', (0.1, -0.19, 0.66))


@piece('questionPost', 0.6, 0.4)
def _(p):  # the day's question for the pavilion: a carved post with a hood, one card hung on it, blank
    p.boulder((0, 0, 0.0), (0.24, 0.2, 0.09), n=8)
    p.w((-0.055, -0.055, 0), (0.055, 0.055, 1.78), RED)
    p.m.taper((0, 0), 1.78, 1.9, (0.56, 0.36), (0.12, 0.08), flat('hoodTile', '#4a4f52'))
    p.w((-0.26, -0.03, 1.68), (0.26, 0.03, 1.74), DARK)
    p.b((-0.17, -0.085, 1.12), (0.17, -0.07, 1.58), flat('sheete2d8bf', PAPER))
    for z in (1.1, 1.57):
        p.rod((-0.19, -0.078, z), (0.19, -0.078, z), 0.014, hexcol=DARK)
    for s in (-1, 1):
        p.rope([(s * 0.14, -0.04, 1.69), (s * 0.14, -0.078, 1.58)], 0.005, cloth(RED))
    p.w((-0.12, -0.14, 0.82), (0.12, -0.05, 0.85), DARK)
    p.turn((-0.04, -0.1, 0.85), [(0, 0), (0.028, 0), (0.034, 0.08), (0.026, 0.08), (0, 0.06)], flat('jar3f4a52', '#3f4a52'), n=7)
    p.rod((-0.04, -0.1, 0.86), (0.0, -0.11, 1.03), 0.005, hexcol=PALE, n=4)
    p.stop((-0.1, -0.1, 0), (0.1, 0.1, 1.9))
    p.at('sign', (0, -0.09, 1.35), (0, -0.85, 0))


@piece('questionJar', 0.6, 0.6)
def _(p):  # a wide blue jar on a stand, its mouth full of folded slips: one draws without looking
    p.w((-0.24, -0.24, 0.42), (0.24, 0.24, 0.47), DARK)
    p.legs(-0.22, 0.22, -0.22, 0.22, 0, 0.42, 0.025, DARK)
    c = flat('jarBlue', '#3f5f86')
    p.turn((0, 0, 0.47), [(0, 0), (0.13, 0), (0.22, 0.16), (0.23, 0.28), (0.17, 0.4), (0.185, 0.45), (0.16, 0.45), (0.15, 0.38)], c, n=16)
    p.m.lathe([(0.152, 0.38), (0, 0.4)], flat('sheetd8d2c0', '#d8d2c0'), n=12, M=T(0, 0, 0.47), hint=(0, 0, 1))
    for z, r in ((0.13, 0.205), (0.3, 0.23)):
        p.m.lathe([(r, z), (r + 0.006, z + 0.012), (r, z + 0.024)], flat('jarWhite', '#d9dcd8'), n=16, M=T(0, 0, 0.47))
    for k in range(14):
        a, r = k * 2.4, 0.03 + 0.1 * math.sqrt(k / 14)
        M = T(r * math.cos(a), r * math.sin(a), 0.86, math.degrees(a)) @ tilt(20 + 25 * (k % 3), 'Y')
        p.b((-0.012, -0.004, 0), (0.012, 0.004, 0.11), flat('sheete2d8bf', PAPER), M)
    p.stop((-0.24, -0.24, 0), (0.24, 0.24, 0.92))
    p.at('hand', (0, 0, 0.97), (0, -0.8, 0))


@piece('answerStone', 0.8, 0.5)
def _(p):  # a tall dark stone, rough but for a band at the height of a hand, worn smooth and paler by all who laid theirs there
    dark, worn = flat('answerStone', '#3f4348', bands=True), flat('answerWorn', '#727a80')
    n = 9
    ph = [p.rnd.uniform(0.9, 1.08) for _ in range(n)]
    prof = [(0.36, -0.05), (0.35, 0.3), (0.33, 0.85), (0.325, 1.25), (0.3, 1.6), (0.2, 1.9), (0.07, 2.0)]
    v = [(r * ph[i] * math.cos(2 * math.pi * i / n) * 1.0, r * 0.62 * ph[(i + 2) % n] * math.sin(2 * math.pi * i / n), z + (0.05 * ((i * 3) % 4 - 1.5) / 1.5 if 1.4 < z else 0)) for r, z in prof for i in range(n)]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)] + [tuple((len(prof) - 1) * n + i for i in range(n)), tuple(reversed(range(n)))]
    p.m.add(v, f, dark, smooth=False)
    p.m.lathe([(0, -0.02), (0.17, -0.02), (0.2, 0.0), (0.17, 0.02), (0, 0.02)], worn, n=16, M=Matrix.Translation((0, -0.2, 1.12)) @ tilt(90) @ Matrix.Diagonal((0.95, 1.15, 1, 1)))
    p.b((-0.4, -0.25, 0), (0.4, 0.25, 0.09), P.stone(0.9, 0.9, hexcol='#6f7378'))
    p.stop((-0.34, -0.22, 0), (0.34, 0.22, 2.0))
    p.at('hand', (0, -0.23, 1.12), (0, -0.75, 0))


@piece('nameBoards', 1.5, 0.35)
def _(p):  # rows of narrow boards on pegs, one a person: some turned to the wall, some gone, a lamp shelf under them
    p.w((-0.75, 0.08, 0.5), (0.75, 0.13, 2.2), OLD)
    for x in (-0.68, 0.68):
        p.w((x - 0.04, 0.04, 0), (x + 0.04, 0.17, 2.25), DARK)
    p.w((-0.78, -0.04, 2.2), (0.78, 0.17, 2.27), DARK)
    for r in range(3):
        z = 2.1 - 0.47 * r
        p.w((-0.66, 0.04, z - 0.01), (0.66, 0.08, z + 0.03), DARK)
        for k in range(12):
            x, what = -0.605 + 0.11 * k, (r * 5 + k * 7) % 11
            if what == 3:
                p.b((x - 0.006, -0.01, z + 0.005), (x + 0.006, 0.05, z + 0.017), dot(IRON), skip=('back',))
                continue
            tone = PALE if what != 7 else DARK
            p.w((x - 0.043, 0.01, z - 0.37), (x + 0.043, 0.03, z), tone)
            if what != 7:
                p.strokes(T(x, 0.01, z - 0.19) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), 0.3, 0.05, 1, seed=k + r + 1)
    p.w((-0.7, -0.12, 0.56), (0.7, 0.08, 0.6), DARK)
    for x in (-0.45, 0.0, 0.45):
        p.turn((x, -0.04, 0.6), [(0, 0), (0.035, 0), (0.05, 0.035), (0.042, 0.035), (0, 0.02)], flat('lockBrass', BRONZE), n=8)
        p.ball((x, -0.04, 0.655), 0.012, HW.flame(), n=5, squash=(1, 1, 2), rings=4)
    p.stop((-0.75, -0.1, 0), (0.75, 0.17, 2.27))
    p.at('look', (0, 0, 1.6), (0, -0.85, 0))
    p.at('light', (0, -0.1, 0.75))


@piece('pillCabinet', 1.5, 0.6)
def _(p):  # a wall of small doors to over one's head, a ladder on a rail before it, a few doors standing open on jars
    p.w((-0.75, -0.02, 0), (0.75, 0.28, 0.14), DARK)
    p.w((-0.73, 0.0, 0.14), (0.73, 0.28, 2.28), OLD)
    p.w((-0.77, -0.04, 2.28), (0.77, 0.3, 2.35), DARK)
    brass = flat('lockBrass', BRONZE)
    rows, cols = 12, 12
    for r in range(rows):
        for k in range(cols):
            x, z = -0.66 + 0.12 * k, 0.232 + 0.177 * r
            if (r, k) in ((5, 3), (7, 8), (2, 9)):  # open: dark inside, a jar in it
                p.b((x - 0.05, -0.004, z - 0.075), (x + 0.05, 0.002, z + 0.075), dot('#2b2622'))
                p.b((x - 0.056, -0.11, z - 0.078), (x - 0.048, 0.0, z + 0.078), wood(MID)['Z'])
                p.pot((x, -0.03, z - 0.075), 0.034, 0.09, flat('jadePale', '#9fb89a'), n=7)
                continue
            p.b((x - 0.054, -0.014, z - 0.08), (x + 0.054, 0.0, z + 0.08), wood(MID if (r + k) % 5 else PALE)['Z'], skip=('back',))
            if p.lod == 0:
                p.b((x - 0.008, -0.022, z - 0.008), (x + 0.008, -0.014, z + 0.008), brass, skip=('back',))
    p.rod((-0.74, -0.06, 2.14), (0.74, -0.06, 2.14), 0.014, brass)
    for s in (-1, 1):
        p.b((s * 0.72 - 0.01, -0.06, 2.13), (s * 0.72 + 0.01, 0.0, 2.15), brass)
    for x in (0.2, 0.52):
        p.m.strut((x, -0.28, 0), (x, -0.07, 2.2), 0.035, 0.05, wood(PALE)['Z'])
    for k in range(7):
        t = (0.28 + 0.27 * k) / 2.2
        p.rod((0.2, -0.28 + 0.21 * t, 2.2 * t), (0.52, -0.28 + 0.21 * t, 2.2 * t), 0.015, hexcol=PALE)
    p.stop((-0.75, -0.02, 0), (0.75, 0.3, 2.35)), p.stop((0.17, -0.3, 0), (0.55, -0.02, 2.2))
    p.at('work', (-0.3, 0, 1.2), (-0.3, -0.75, 0))


@piece('warmPool', 1.5, 1.6)
def _(p):  # a sunk tub's rim to the knee: boards round it in stone, warm water, a step to it, a cane spout, a bucket and a folded cloth
    st = P.stone(0.5, 0.2, hexcol='#8d8a80')
    for lo, hi in (((-0.75, -0.6, 0), (0.75, -0.46, 0.5)), ((-0.75, 0.46, 0), (0.75, 0.6, 0.5)), ((-0.75, -0.46, 0), (-0.61, 0.46, 0.5)), ((0.61, -0.46, 0), (0.75, 0.46, 0.5))):
        p.b(lo, hi, st)
        p.cols.append((lo, hi))
    for lo, hi in (((-0.77, -0.62, 0.5), (0.77, -0.44, 0.55)), ((-0.77, 0.44, 0.5), (0.77, 0.62, 0.55)), ((-0.77, -0.44, 0.5), (-0.59, 0.44, 0.55)), ((0.59, -0.44, 0.5), (0.77, 0.44, 0.55))):
        p.w(lo, hi, PALE)
    p.b((-0.61, -0.46, 0.38), (0.61, 0.46, 0.44), water(), skip=('bottom',))
    p.b((-0.61, -0.46, 0.0), (0.61, 0.46, 0.05), st)
    p.stop((-0.61, -0.46, 0), (0.61, 0.46, 0.05))
    p.turn((-0.62, 0.52, 0.55), [(0, 0), (0.07, 0), (0.085, 0.13), (0.075, 0.13), (0.065, 0.02), (0, 0.02)], wood(MID)['Z'], n=10)
    p.b((0.42, 0.46, 0.55), (0.66, 0.6, 0.61), cloth('#d8cdb2'))
    p.rod((0.3, 0.72, 0.86), (0.3, 0.26, 0.76), 0.035, dot(CANE), n=8)
    p.w((0.26, 0.54, 0.55), (0.34, 0.6, 0.86), DARK)
    p.w((-0.4, -0.8, 0), (0.4, -0.6, 0.24), MID, stop=True)
    p.m.lathe([(0.03, 0), (0.02, -0.3)], water(), n=6, M=Matrix.Translation((0.3, 0.255, 0.75)), hint=lambda c: Vector((c.x - 0.3, c.y - 0.255, 0)))
    p.at('sit', (0, 0.3, 0.1), (0, 0.25, 0.05), 0)
    p.at('stand', (0, -0.5, 0.5), (0, -0.95, 0))
    p.at('steam', (0, 0, 0.5))


@piece('towelRack', 1.0, 0.4)
def _(p):  # three rails with towels, white, blue and one striped, and a basket under them for the wet ones
    for x in (-0.46, 0.46):
        p.w((x - 0.025, -0.025, 0.04), (x + 0.025, 0.025, 1.3), OLD)
        p.w((x - 0.03, -0.18, 0), (x + 0.03, 0.18, 0.05), OLD)
        p.w((x - 0.022, -0.16, 1.02), (x + 0.022, 0.16, 1.06), OLD)
    p.w((-0.46, -0.02, 0.2), (0.46, 0.02, 0.24), OLD)
    rails = ((0.0, 1.27), (-0.14, 1.05), (0.14, 1.05))
    for y, z in rails:
        p.rod((-0.48, y, z), (0.48, y, z), 0.014, hexcol=PALE)
    tones = ('#dcdcd2', '#5f7f96', '#c2b28a')
    for k, (r, x, w, dz) in enumerate(((0, -0.24, 0.3, 0.36), (0, 0.16, 0.34, 0.42), (1, -0.05, 0.36, 0.5), (1, 0.3, 0.2, 0.34), (2, 0.0, 0.5, 0.45))):
        y, z = rails[r]
        c = cloth(tones[k % 3])
        p.sheet([(x - w / 2, y - 0.03, z - dz), (x + w / 2, y - 0.03, z - dz + 0.02), (x + w / 2, y - 0.017, z + 0.005), (x + w / 2, y + 0.017, z + 0.005), (x + w / 2, y + 0.028, z - dz * 0.8), (x - w / 2, y + 0.028, z - dz * 0.8), (x - w / 2, y + 0.017, z + 0.005), (x - w / 2, y - 0.017, z + 0.005)], c, [(0, 1, 2, 7), (7, 2, 3, 6), (6, 3, 4, 5)])
    P.basket(p.m, (0.0, 0.0, 0.0), r=0.17, h=0.22)
    p.ball((0.0, 0.0, 0.2), 0.13, cloth('#dcdcd2'), n=7, squash=(1, 1, 0.5))
    p.stop((-0.48, -0.18, 0), (0.48, 0.18, 1.3))


BUILDINGS = PIECES
