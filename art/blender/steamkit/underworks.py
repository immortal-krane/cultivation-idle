"""Locks, tables and tolls of the marsh, and the sappers' and the soldiers' things of the Fallen Battlefield (docs/world-plan/improve/record). A set
of its own (`--set underworks`). A sheet or a board that says something stays blank: the words are the client's. See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
STRAW = '#c9ae62'
BRASS = lambda: flat('lockBrass', BRONZE)
SHEET = lambda: flat('sheete2d8bf', PAPER)


def _lock(p, at, M=None, s=1.0, tone=0):
    """A Chinese padlock: a brass barrel lying level, its shackle a straight bar above it."""
    M = (M or Matrix.Identity(4)) @ Matrix.Translation(at)
    c = (BRASS(), dot(IRON), flat('gongDull', '#8a6a34'))[tone % 3]
    p.b((-0.055 * s, -0.022 * s, -0.022 * s), (0.055 * s, 0.022 * s, 0.022 * s), c, M)
    for x in (-0.05, 0.044):
        p.b((x * s, -0.008 * s, 0.022 * s), ((x + 0.006) * s, 0.008 * s, 0.055 * s), dot(IRON), M, skip=('bottom',))
    p.b((-0.062 * s, -0.007 * s, 0.05 * s), (0.062 * s, 0.007 * s, 0.062 * s), dot(IRON), M)


def _eleven(p, on):
    """A narrow door in its frame, eleven hasps down its edge from the outside; the locks on them, or in a row on the sill."""
    for x in (-0.62, 0.62):
        p.w((x - 0.08, -0.1, 0), (x + 0.08, 0.1, 2.25), DARK, stop=True)
    p.w((-0.78, -0.11, 2.25), (0.78, 0.11, 2.42), DARK)
    p.w((-0.7, -0.24, 0), (0.7, 0.1, 0.1), OLD, stop=True)
    M = T(-0.54, 0.02, 0.1, 0 if on else 38)
    for k in range(4):
        p.b((0.27 * k, -0.03, 0), (0.27 * k + 0.264, 0.03, 2.14), wood((RED, '#9a3a30')[k % 2])['Z'], M)
    for k in range(11):
        z = 0.14 + 0.18 * k
        p.b((0.9, -0.045, z), (1.06, -0.03, z + 0.035), dot(IRON), M)
        p.b((0.54, -0.118, 0.1 + z), (0.6, -0.1, 0.135 + z), dot(IRON))
        if on:
            _lock(p, (0.53, -0.13, 0.1 + z - 0.045), s=0.95 + 0.25 * (k % 3), tone=k)
        else:
            _lock(p, (-0.6 + 0.12 * k, -0.18, 0.122), T(0, 0, 0), s=0.9, tone=k)
    if on:
        p.stop((-0.54, -0.05, 0.1), (0.54, 0.06, 2.25))
    else:
        p.stop((-0.56, 0.0, 0.1), (-0.12, 0.36, 2.2)), p.stop((-0.12, 0.3, 0.1), (0.32, 0.72, 2.2))
    p.stop((-0.78, -0.11, 2.25), (0.78, 0.11, 2.42))
    p.at('hand', (0.5, -0.12, 1.15), (0.35, -0.95, 0))


@piece('doorElevenLocks', 1.6, 0.5)
def _(p):
    _eleven(p, True)


@piece('doorElevenLocksOff', 1.6, 1.4)
def _(p):
    _eleven(p, False)


@piece('lanternRings', 1.6, 0.4)
def _(p):  # a dusty shelf with five lanterns' places on it: one lantern, and four clean rings
    for x in (-0.76, 0.76):
        p.w((x - 0.035, -0.17, 0), (x + 0.035, 0.19, 1.32), DARK)
    for z in (0.45, 1.05):
        p.w((-0.74, -0.18, z - 0.04), (0.74, 0.18, z), OLD)
    p.w((-0.74, 0.16, 0.1), (0.74, 0.19, 1.3), MID)
    dust, clean = flat('dustGrey', '#a59c8c'), wood(DARK)['X']
    p.b((-0.72, -0.17, 1.05), (0.72, 0.16, 1.056), dust, skip=('bottom',))
    p.b((-0.72, -0.17, 0.45), (0.72, 0.16, 0.455), dust, skip=('bottom',))
    for k in range(4):
        p.m.lathe([(0.105, 0.0), (0.075, 0.0)], clean, n=16, M=T(-0.54 + 0.29 * k, 0, 1.0575), hint=(0, 0, 1))
    P.lantern(p.m, (0.58, 0.0, 1.5), r=0.13, paper=LAMP)
    p.drum(0.58, 0, 1.055, 1.09, 0.09, wood(DARK)['Z'], n=10)
    p.stop((-0.8, -0.18, 0), (0.8, 0.19, 1.32))
    p.at('look', (-0.1, 0, 1.06), (-0.1, -0.85, 0))


@piece('petitionTable', 1.6, 0.9)
def _(p):  # a low table with a lamp, three piles of paper under stones, an ink stone, a kneeling mat before it
    p.w((-0.75, -0.2, 0.34), (0.75, 0.42, 0.38), MID)
    p.legs(-0.7, 0.7, -0.15, 0.37, 0, 0.34, 0.035, DARK)
    for k, (x, n) in enumerate(((-0.52, 9), (-0.14, 5), (0.22, 2))):
        for j in range(n if p.lod == 0 else 1):
            h = 0.014 if p.lod == 0 else 0.014 * n
            p.b((-0.1, -0.14, 0.38 + 0.014 * j), (0.1, 0.14, 0.38 + 0.014 * j + h * 0.86), SHEET(), T(x, 0.12, 0, (j * 7 % 5 - 2) * 2))
        p.boulder((x, 0.12, 0.38 + 0.014 * n), (0.045, 0.035, 0.03), n=6, foot=False)
    p.drum(0.55, 0.2, 0.38, 0.4, 0.075, dot(IRON), n=10), p.rod((0.55, 0.2, 0.4), (0.55, 0.2, 0.62), 0.01, dot(IRON))
    p.bowl((0.55, 0.2, 0.62), 0.05, dot(IRON), n=8), p.ball((0.55, 0.17, 0.675), 0.018, HW.flame(), n=6, squash=(1, 1, 1.9), rings=4)
    p.b((0.38, -0.12, 0.38), (0.5, -0.02, 0.4), dot(INK))
    p.rod((0.56, -0.1, 0.39), (0.6, 0.06, 0.39), 0.006, hexcol=PALE, n=5)
    p.b((-0.35, -0.45, 0), (0.35, -0.22, 0.03), dot(STRAW))
    p.stop((-0.75, -0.2, 0), (0.75, 0.42, 0.4))
    p.at('sit', (0, -0.35, 0.03), (0, -0.7, 0), 180)
    p.at('papers', (0.22, 0.1, 0.42), (0.22, -0.6, 0))


@piece('rushBeds', 6.0, 4.0)
def _(p):  # three rows of tall rushes in shallow water, a coloured rag tied to a stake at each row's head
    mud = flat('mudFlat', '#6b5c48', bands=True)
    tones = ('#6f8a4c', '#839a58', '#5b7440')
    for r in range(3):
        y = -1.45 + 1.45 * r
        o = [(2.75 * math.cos(2 * math.pi * i / 14) + 0.1, y + 0.4 * math.sin(2 * math.pi * i / 14)) for i in range(14)]
        p.m.add([(x, q, 0.05) for x, q in o] + [(x * 1.03, y + (q - y) * 1.3, -0.25) for x, q in o], [tuple(range(14))] + [(i, 14 + i, 14 + (i + 1) % 14, (i + 1) % 14) for i in range(14)], mud, smooth=False, hint=lambda c, Y=y: Vector((c.x * 0.1, (c.y - Y), 0.5)))
        for k in range(34 if p.lod == 0 else 12 if p.lod == 1 else 5):
            x, yy = p.rnd.uniform(-2.3, 2.5), y + p.rnd.uniform(-0.28, 0.28)
            tall, w = p.rnd.uniform(1.4, 2.1), 0.028 if p.lod == 0 else 0.07 if p.lod == 1 else 0.17
            a, lx, ly = p.rnd.uniform(0, 3.1), p.rnd.uniform(-0.15, 0.25), p.rnd.uniform(-0.12, 0.12)
            c, s = w * math.cos(a), w * math.sin(a)
            p.sheet([(x - c, yy - s, 0), (x + c, yy + s, 0), (x + c * 0.7 + lx * 0.35, yy + s * 0.7 + ly * 0.35, tall * 0.65), (x + lx, yy + ly, tall), (x - c * 0.7 + lx * 0.35, yy - s * 0.7 + ly * 0.35, tall * 0.65)], dot(tones[k % 3]))
            if k % 3 == 0 and p.lod < 2:
                p.m.tube([((x + lx * 0.4, yy + ly * 0.4, tall * 0.7), 0.022), ((x + lx * 0.6, yy + ly * 0.6, tall * 0.84), 0.022)], dot('#6b4a30'), n=5, cap_start=True, cap_end=True)
        c = cloth(('#b03a34', '#3f6fa8', '#c9a24a')[r])
        p.rod((-2.78, y, -0.2), (-2.78, y, 1.5), 0.03, hexcol=OLD, n=6)
        p.m.lathe([(0.034, -0.03), (0.045, 0), (0.034, 0.03)], c, n=7, M=T(-2.78, y, 1.32))
        p.sheet([(-2.78, y - 0.03, 1.34), (-2.55, y - 0.07, 1.28), (-2.42, y - 0.05, 1.14), (-2.62, y - 0.04, 1.16), (-2.75, y - 0.03, 1.28)], c)
        p.at(f'row{r}', (-2.3, y, 0.9), (-2.4, y - 0.7, 0))


@piece('tollBox', 0.6, 0.5)
def _(p):  # a slotted box on a post, a lock at its side, a bowl of change under a stone beside it
    p.w((-0.05, -0.05, 0), (0.05, 0.05, 0.9), OLD)
    p.boulder((0, 0, 0), (0.22, 0.2, 0.14), n=8)
    p.w((-0.25, -0.17, 0.9), (0.25, 0.17, 0.95), DARK)
    p.w((-0.2, -0.14, 0.95), (0.2, 0.14, 1.24), RED)
    p.w((-0.23, -0.17, 1.24), (0.23, 0.17, 1.28), DARK)
    p.b((-0.07, -0.012, 1.279), (0.07, 0.012, 1.283), dot('#0f0d0c'))
    _lock(p, (0.0, -0.165, 1.13), s=1.0)
    p.b((-0.035, -0.15, 1.16), (0.035, -0.14, 1.25), dot(IRON))
    p.stop((-0.25, -0.17, 0), (0.25, 0.17, 1.28))
    p.at('hand', (0, 0, 1.28), (0, -0.75, 0))
    p.at('sign', (0, -0.145, 1.05), (0, -0.75, 0))


@piece('scalesNineWeights', 1.3, 0.6)
def _(p):  # a balance on a counter board, a block with ten holes before it: nine weights, each smaller, and one hole empty
    p.w((-0.65, -0.3, 0.78), (0.65, 0.3, 0.83), MID)
    p.legs(-0.6, 0.6, -0.25, 0.25, 0, 0.78, 0.035, OLD)
    p.w((-0.12, 0.02, 0.83), (0.12, 0.22, 0.88), DARK), p.rod((0, 0.12, 0.88), (0, 0.12, 1.5), 0.018, BRASS(), n=8), p.ball((0, 0.12, 1.52), 0.03, BRASS(), n=8)
    p.rod((-0.42, 0.12, 1.45), (0.42, 0.12, 1.43), 0.012, BRASS(), n=6)
    for s, z in ((-1, 1.45), (1, 1.43)):
        for k in range(3):
            a = 2 * math.pi * k / 3 + 0.5
            p.rope([(s * 0.42, 0.12, z), (s * 0.42 + 0.12 * math.cos(a), 0.12 + 0.12 * math.sin(a), z - 0.36)], 0.004, dot(ROPE), n=3)
        p.m.lathe([(0.0, 0.0), (0.09, 0.008), (0.135, 0.04), (0.125, 0.04), (0.08, 0.016), (0, 0.01)], BRASS(), n=14, M=T(s * 0.42, 0.12, z - 0.4))
    p.w((-0.5, -0.24, 0.83), (0.5, -0.1, 0.87), OLD)
    for k in range(10):
        x, r = -0.44 + 0.098 * k, 0.038 - 0.0026 * k
        if k == 6:
            p.disc((x, -0.17, 0.871), r, 0.002, dot('#141110'), n=10)
            continue
        p.m.lathe([(0, 0), (r, 0), (r, r * 1.6), (r * 0.5, r * 1.8), (r * 0.5, r * 2.3), (0, r * 2.4)], BRASS() if k % 2 else flat('gongDull', '#8a6a34'), n=10, M=T(x, -0.17, 0.87), sharp_rings=(1, 2, 3))
    p.stop((-0.65, -0.3, 0), (0.65, 0.3, 0.9))
    p.at('hand', (0, -0.17, 0.9), (0, -0.85, 0))


@piece('slagHeapWall', 1.6, 1.2)
def _(p):  # a knee-high ring of blue slag lumps round a patch of earth with two leeks in it
    p.m.lathe([(0.55, 0.05), (0, 0.08)], flat('dugEarth', '#7f6d52', bands=True), n=14, M=Matrix.Diagonal((1.05, 0.75, 1, 1)), hint=(0, 0, 1))
    for row in range(2):
        n = (13 - row) // (1 if p.lod < 2 else 2)
        for k in range(n):
            a = 2 * math.pi * (k + 0.5 * row) / n
            q = (p.rnd.uniform(0.12, 0.17) - 0.02 * row) * (1 if p.lod < 2 else 1.5)
            c = ('#4f6a80', '#5f8296', '#3f5566')[(k * 2 + row) % 3]
            p.boulder((0.62 * math.cos(a), 0.44 * math.sin(a), 0.02 + 0.15 * row), (q, q * 0.85, q * 0.8), HW.glass(c) if k % 4 == 0 else flat('slag' + c.lstrip('#'), c), n=7, foot=row == 0)
    for x in (-0.16, 0.17):
        p.m.tube([((x, 0, 0.05), 0.022), ((x, 0, 0.26), 0.02)], flat('leekPale', '#e6e8d2'), n=7, cap_end=True)
        for j in range(6):
            a = j * math.pi / 3 + x
            c, s = math.cos(a), math.sin(a)
            p.sheet([(x - 0.018 * s, 0.018 * c, 0.24), (x + 0.018 * s, -0.018 * c, 0.24), (x + 0.11 * c + 0.014 * s, 0.11 * s - 0.014 * c, 0.48), (x + 0.2 * c, 0.2 * s, 0.44 - 0.05 * (j % 2)), (x + 0.11 * c - 0.014 * s, 0.11 * s + 0.014 * c, 0.48)], dot(('#5f8a4a', '#4f7a50')[j % 2]))
    p.stop((-0.78, -0.58, 0), (0.78, 0.58, 0.3))
    p.at('look', (0, 0, 0.3), (0, -1.05, 0))


@piece('boatNoOarsBow', 1.5, 1.0)
def _(p):  # the second seat for the boat with no oars: a thwart laid across the bow with a cushion on it, its fellow of another cloth beside; z 0 is the boat's floor
    p.w((-0.75, -0.2, 0.3), (0.75, 0.2, 0.35), MID)
    for x in (-0.68, 0.68):
        p.w((x - 0.03, -0.17, 0), (x + 0.03, 0.17, 0.3), OLD)
    for x, c in ((-0.32, '#3f5873'), (0.32, '#8f4a3c')):
        p.ball((x, 0, 0.395), 0.2, cloth(c), n=10, squash=(1.0, 0.92, 0.26))
        p.ball((x, 0, 0.446), 0.018, cloth('#c9a24a'), n=6, rings=4)
    p.stop((-0.75, -0.2, 0), (0.75, 0.2, 0.42))
    p.at('sit', (-0.32, 0, 0.44), (-0.32, -0.6, 0), 0), p.at('sitTwo', (0.32, 0, 0.44), (0.32, -0.6, 0), 0)


@piece('bunkThree', 2.2, 1.0)
def _(p):  # the sappers' bunk: three high in a frame of props, sacking on rope, a helmet's hook
    for x in (-1.04, 1.04):
        for y in (-0.42, 0.42):
            p.rod((x, y, 0), (x, y, 2.12), 0.055, hexcol=OLD, n=7)
        p.w((x - 0.04, -0.46, 2.06), (x + 0.04, 0.46, 2.14), DARK)
    for k in range(3):
        z = 0.36 + 0.66 * k
        for y in (-0.42, 0.42):
            p.w((-1.08, y - 0.03, z - 0.05), (1.08, y + 0.03, z + 0.05), MID)
        n = 7
        v = [(-1.0 + 2.0 * i / (n - 1), y, z + 0.02 - 0.07 * math.sin(math.pi * i / (n - 1)) * f) for y, f in ((-0.4, 0.3), (0, 1), (0.4, 0.3)) for i in range(n)]
        p.sheet(v, cloth('#8d7a58'), [(r * n + i, r * n + i + 1, (r + 1) * n + i + 1, (r + 1) * n + i) for r in range(2) for i in range(n - 1)])
        p.b((-0.98, -0.3, z + 0.0), (-0.68, 0.3, z + 0.09), cloth('#b9a988'))
        p.b((0.35, -0.34, z - 0.01), (0.92, 0.34, z + 0.08), cloth(('#5d6b4a', '#6b5a47', '#4b4d50')[k]))
        p.stop((-1.08, -0.45, z - 0.06), (1.08, 0.45, z + 0.05))
    for x in (-1.04, 1.04):
        for y in (-0.42, 0.42):
            p.stop((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 2.14))
    p.at('look', (0, -0.42, 1.0), (0, -1.0, 0))


@piece('lowOven', 1.4, 1.2)
def _(p):  # a low clay oven to cook at on one's knees where there is no headroom, its smoke led off in a pipe along the back
    clay = flat('stoveClay', '#a5714f', bands=True)
    p.m.lathe([(0.6, 0), (0.6, 0.2), (0.5, 0.42), (0.27, 0.54), (0.0, 0.57)], clay, n=16, M=Matrix.Diagonal((1.0, 0.8, 1, 1)))
    p.b((-0.2, -0.5, 0.05), (0.2, -0.36, 0.3), dot('#1b1512')), p.b((-0.16, -0.508, 0.06), (0.16, -0.49, 0.16), HW.coals())
    p.m.tube([((-0.25, -0.44, 0.05), 0.04), ((-0.25, -0.43, 0.3), 0.04), ((0.0, -0.4, 0.38), 0.04), ((0.25, -0.43, 0.3), 0.04), ((0.25, -0.44, 0.05), 0.04)], flat('stoveDark', '#7d4f38'), n=6)
    p.m.tube([((0.0, 0.3, 0.42), 0.08), ((0.1, 0.52, 0.44), 0.075), ((0.7, 0.54, 0.5), 0.07)], flat('stoveDark', '#7d4f38'), n=8, cap_end=True)
    p.pot((0, 0, 0.5), 0.17, 0.17, dot(IRON), n=11, neck=0.86)
    p.b((-0.72 + 0.1, -0.55, 0), (-0.3, -0.42, 0.06), wood(OLD)['X'])
    p.stop((-0.58, -0.46, 0), (0.58, 0.55, 0.56))
    p.at('hand', (0, -0.4, 0.5), (0, -0.95, 0))
    p.at('smoke', (0.72, 0.54, 0.52))


@piece('handPump', 1.8, 0.8)
def _(p):  # a two-handled pump: a barrel in a trough box, a rocking beam with a grip for one at either end, a spout toward -y
    p.w((-0.4, -0.24, 0), (0.4, 0.24, 0.34), OLD)
    p.b((-0.36, -0.2, 0.3), (0.36, 0.2, 0.32), water())
    p.m.lathe([(0.11, 0.05), (0.11, 0.86), (0.13, 0.86), (0.13, 0.92), (0, 0.92)], BRASS(), n=12, M=T(-0.14, 0), sharp_rings=(1, 2, 3)), p.m.lathe([(0.11, 0.05), (0.11, 0.86), (0.13, 0.86), (0.13, 0.92), (0, 0.92)], BRASS(), n=12, M=T(0.14, 0), sharp_rings=(1, 2, 3))
    p.m.tube([((0, -0.05, 0.62), 0.05), ((0, -0.26, 0.64), 0.045), ((0, -0.36, 0.56), 0.045)], BRASS(), n=8, cap_end=True)
    for y in (-0.16, 0.16):
        p.w((-0.045, y - 0.03, 0.3), (0.045, y + 0.03, 1.3), DARK)
    p.rod((0, -0.2, 1.24), (0, 0.2, 1.24), 0.022, dot(IRON))
    a = 0.13
    p.m.strut((-0.84, 0, 1.24 - 0.84 * a), (0.84, 0, 1.24 + 0.84 * a), 0.06, 0.08, wood(MID)['X'])
    for s in (-1, 1):
        z = 1.24 + s * 0.84 * a
        p.rod((s * 0.84, -0.28, z), (s * 0.84, 0.28, z), 0.022, hexcol=PALE)
        p.rod((s * 0.14, 0, 0.9), (s * 0.14, 0, 1.24 + s * 0.14 * a), 0.014, dot(IRON))
    p.stop((-0.4, -0.24, 0), (0.4, 0.24, 1.0)), p.stop((-0.85, -0.05, 1.05), (0.85, 0.05, 1.4))
    p.at('hand', (-0.84, 0, 1.13), (-1.3, 0, 0), 90), p.at('handTwo', (0.84, 0, 1.35), (1.3, 0, 0), 270)


@piece('railTruck', 3.0, 1.1)
def _(p):  # a truck of planks with four wooden wheels on wooden rails, spoil heaped in it
    for y in (-0.36, 0.36):
        p.w((-1.5, y - 0.05, 0.06), (1.5, y + 0.05, 0.16), OLD)
    for k in range(6):
        x = -1.35 + 0.54 * k
        p.w((x - 0.07, -0.52, -0.02), (x + 0.07, 0.52, 0.07), DARK)
    for x in (-0.36, 0.36):
        p.rod((x, -0.46, 0.34), (x, 0.46, 0.34), 0.025, dot(IRON))
        for y in (-0.36, 0.36):
            p.disc((x, y, 0.34), 0.18, 0.07, wood(MID)['Z'], 'Y', n=12), p.disc((x, y, 0.34), 0.05, 0.1, dot(IRON), 'Y', n=8)
            p.disc((x, y - math.copysign(0.05, y), 0.34), 0.215, 0.03, wood(DARK)['Z'], 'Y', n=12)
    z0, z1 = 0.5, 1.0
    p.w((-0.6, -0.4, z0 - 0.05), (0.6, 0.4, z0), DARK)
    v = [(-0.56, -0.36, z0), (0.56, -0.36, z0), (0.56, 0.36, z0), (-0.56, 0.36, z0), (-0.72, -0.48, z1), (0.72, -0.48, z1), (0.72, 0.48, z1), (-0.72, 0.48, z1)]
    p.sheet(v, wood(MID)['X'], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    for i in range(4):
        p.m.strut(v[4 + i], v[4 + (i + 1) % 4], 0.05, 0.05, wood(DARK)['X']), p.m.strut(v[i], v[4 + i], 0.05, 0.05, wood(DARK)['Z'])
    n = 12
    ring = [(0.66 * max(-1, min(1, 1.3 * math.cos(2 * math.pi * i / n))), 0.43 * max(-1, min(1, 1.3 * math.sin(2 * math.pi * i / n))), z1 - 0.05) for i in range(n)]
    mid = [(x * 0.5 + p.rnd.uniform(-0.04, 0.04), y * 0.5, z1 + 0.13 + p.rnd.uniform(-0.03, 0.03)) for x, y, z in ring]
    p.m.add(ring + mid + [(0.03, 0, z1 + 0.2)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], flat('dugEarth', '#7f6d52', bands=True), smooth=False, hint=(0, 0, 1))
    p.rod((-0.72, -0.3, 0.85), (-0.95, -0.3, 1.05), 0.02, hexcol=PALE), p.rod((-0.72, 0.3, 0.85), (-0.95, 0.3, 1.05), 0.02, hexcol=PALE), p.rod((-0.95, -0.34, 1.05), (-0.95, 0.34, 1.05), 0.024, hexcol=PALE)
    p.stop((-0.75, -0.5, 0), (0.75, 0.5, 1.15))
    p.at('hand', (-0.95, 0, 1.05), (-1.4, 0, 0.0), 90)


@piece('tunnelProp', 1.8, 0.5)
def _(p):  # one pair of props with its cap and lagging boards; a child's height is notched on one, a lamp hangs from a nail
    for s in (-1, 1):
        p.m.strut((s * 0.78, 0, 0), (s * 0.68, 0, 1.92), 0.15, 0.15, wood(OLD)['Z'])
        p.b((s * 0.84 - 0.05, -0.2, 0), (s * 0.84 + 0.05, 0.2, 0.05), wood(DARK)['Y'])
        p.stop((s * 0.74 - 0.12, -0.09, 0), (s * 0.74 + 0.12, 0.09, 1.92))
    p.w((-0.9, -0.09, 1.9), (0.9, 0.09, 2.08), DARK, stop=True)
    for k in range(5):
        x = -0.78 + 0.335 * k
        p.w((x, -0.25, 2.08), (x + 0.29, 0.25, 2.12), MID)
    for k in range(4):
        p.b((-0.83 + 0.02 * k, -0.082, 0.72 + 0.12 * k), (-0.72 + 0.01 * k, -0.074, 0.735 + 0.12 * k), dot('#241d18'))
    P.lantern(p.m, (0.55, -0.02, 1.9), r=0.1, paper=LAMP)
    p.at('hand', (-0.74, -0.08, 1.1), (-0.6, -0.75, 0))
    p.at('lamp', (0.55, -0.02, 1.75))


BUILDINGS = PIECES
