"""What the barns, stables, nurseries, drill halls and clinics of the fifty new kinds of house still missed (docs/world-plan/improve/HOUSES.md and
the two houses-*.json records): a horse's box, a loft of hay, tack, a low pen, bowls and eggs, and what a school of the fist or the sword stands
on. A set of its own (`--set houseyard`). See bench.py."""
from bench import *  # noqa: F403

PIECES, piece = pieces()
PROPS = []
STRAW = ['#c9ae62', '#b99a4e', '#d8c07a']


def _straw(p, x0, x1, y0, y1, z, n=26, long=0.2):
    for k in range(n if p.lod == 0 else n // 3):
        x, y, a = p.rnd.uniform(x0, x1), p.rnd.uniform(y0, y1), p.rnd.uniform(0, math.pi)
        dx, dy = math.cos(a) * long / 2, math.sin(a) * long / 2
        p.rod((max(x0, min(x1, x - dx)), max(y0, min(y1, y - dy)), z + 0.008), (max(x0, min(x1, x + dx)), max(y0, min(y1, y + dy)), z + 0.012 + 0.02 * (k % 3)), 0.006, dot(STRAW[k % 3]), n=3)


def _heap(p, at, half, mat, n=14, rough=0.12):
    """A loose heap: an uneven dome."""
    ph = [p.rnd.uniform(1 - rough, 1 + rough) for _ in range(n)]
    prof = [(1.0, 0.0), (0.93, 0.32), (0.72, 0.68), (0.4, 0.92)]
    v = [(at[0] + half[0] * r * ph[(i + j) % n] * math.cos(2 * math.pi * i / n), at[1] + half[1] * r * ph[(i + 2 * j) % n] * math.sin(2 * math.pi * i / n), at[2] + half[2] * z) for j, (r, z) in enumerate(prof) for i in range(n)] + [(at[0], at[1], at[2] + half[2])]
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(3) for i in range(n)] + [(3 * n + i, 3 * n + (i + 1) % n, 4 * n) for i in range(n)]
    p.m.add(v, f, mat, smooth=False, hint=lambda c: c - Vector(at) + Vector((0, 0, 0.02)))


@piece('horseBox', 1.5, 1.5)
def _(p):  # boards to the chest at three sides, a half door in front, a manger at the back with a rope ring, straw to the fetlock
    for x in (-0.71, 0.71):
        for y in (-0.71, 0.71):
            p.w((x - 0.045, y - 0.045, 0), (x + 0.045, y + 0.045, 1.55), DARK)
    for k in range(4):
        z = 0.12 + 0.3 * k
        for x in (-0.71, 0.71):
            p.w((x - 0.02, -0.67, z), (x + 0.02, 0.67, z + 0.25), MID)
        p.w((-0.67, 0.69, z), (0.67, 0.73, z + 0.25), MID)
        if k < 3:
            p.w((-0.2 - 0.47, -0.73, z), (0.62, -0.69, z + 0.25), OLD)
    p.m.strut((-0.64, -0.74, 0.18), (0.6, -0.74, 0.92), 0.02, 0.09, wood(DARK)['X'])
    for z in (0.24, 0.84):
        p.b((-0.74, -0.76, z), (-0.45, -0.735, z + 0.04), dot(IRON))
    p.b((0.56, -0.77, 0.6), (0.74, -0.735, 0.65), dot(IRON))
    for x in (-0.71, 0.71):
        p.w((x - 0.035, -0.72, 1.34), (x + 0.035, 0.72, 1.41), DARK)
    p.w((-0.72, 0.675, 1.34), (0.72, 0.745, 1.41), DARK)
    p.w((-0.5, 0.36, 0.62), (0.5, 0.4, 0.86), OLD)
    p.w((-0.5, 0.4, 0.58), (0.5, 0.69, 0.62), OLD)
    for x in (-0.5, 0.46):
        p.w((x, 0.4, 0.62), (x + 0.04, 0.69, 0.86), OLD)
    _heap(p, (0, 0.55, 0.66), (0.42, 0.12, 0.2), dot(STRAW[0]), n=10)
    p.b((-0.68, -0.68, 0.0), (0.68, 0.68, 0.05), dot('#a68b4a'), skip=('bottom',))
    _straw(p, -0.6, 0.6, -0.6, 0.3, 0.05, 34)
    p.stop((-0.75, -0.75, 0), (-0.67, 0.75, 1.41)), p.stop((0.67, -0.75, 0), (0.75, 0.75, 1.41)), p.stop((-0.67, 0.36, 0), (0.67, 0.75, 1.3)), p.stop((-0.67, -0.75, 0), (0.67, -0.68, 0.98))
    p.at('hand', (0.1, -0.7, 1.0), (0.1, -1.3, 0))
    p.at('beast', (0, -0.1, 0.05))


@piece('hayLoft', 1.5, 0.9)
def _(p):  # a floor of poles over one's head with hay falling over its edge, a short ladder to it, a fork leaning
    for x in (-0.68, 0.68):
        for y in (-0.38, 0.38):
            p.w((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 1.72), OLD)
        p.w((x - 0.045, -0.45, 1.64), (x + 0.045, 0.45, 1.72), OLD)
    for k in range(9):
        p.rod((-0.75, -0.4 + 0.1 * k, 1.75), (0.75, -0.4 + 0.1 * k, 1.75), 0.045, hexcol=(MID, OLD)[k % 2], n=6)
    _heap(p, (0.0, 0.02, 1.78), (0.68, 0.42, 0.5), flat('hay', STRAW[1]), n=16)
    _heap(p, (0.42, -0.1, 1.78), (0.3, 0.3, 0.32), flat('hayPale', STRAW[2]), n=11)
    for k in range(22 if p.lod == 0 else 8):
        x = p.rnd.uniform(-0.6, 0.62)
        p.rope([(x, -0.32, 1.86), (x + 0.03, -0.45, 1.8), (x + p.rnd.uniform(-0.05, 0.05), -0.47, p.rnd.uniform(1.4, 1.68))], 0.009, dot(STRAW[k % 3]), n=3)
    P.ladder(p.m, (-0.4, -0.42 - 0.02, 0), (-0.4, -0.33, 1.9), 0.38, wood(PALE), rungs=6, rail=0.045)
    p.rod((0.5, -0.4, 0.0), (0.56, -0.32, 1.35), 0.015, hexcol=PALE)
    for s in (-1, 0, 1):
        p.rope([(0.56, -0.32, 1.33), (0.56 + 0.05 * s, -0.33, 1.42), (0.57 + 0.055 * s, -0.36, 1.62)], 0.008, dot(IRON))
    _heap(p, (0.25, 0.15, 0.0), (0.4, 0.25, 0.22), flat('hay', STRAW[1]), n=12)
    for x in (-0.68, 0.68):
        for y in (-0.38, 0.38):
            p.stop((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 1.72))
    p.stop((-0.75, -0.45, 1.68), (0.75, 0.45, 2.2))
    p.at('hand', (0, -0.4, 1.7), (0.05, -1.0, 0))


@piece('saddleWall', 1.4, 0.5)
def _(p):  # two saddles on arms, bridles, a girth, a brush shelf
    p.b((-0.7, 0.2, 0.4), (0.7, 0.245, 2.0), P.planked('#7d6145', 0.23))
    for x in (-0.62, 0.62):
        p.w((x - 0.035, 0.16, 0), (x + 0.035, 0.25, 2.04), DARK)
    red, tan = flat('saddleRed', '#8f3a30'), flat('saddleTan', '#8a6238')
    for x, c, felt in ((-0.36, red, '#c9a24a'), (0.3, tan, '#3f5873')):
        z = 1.16
        p.w((x - 0.04, -0.2, z - 0.07), (x + 0.04, 0.2, z), OLD)
        p.m.strut((x, 0.18, z - 0.36), (x, -0.08, z - 0.06), 0.04, 0.04, wood(OLD)['Z'])
        n = 9
        arch = lambda r, drop, y: [(x + r * math.sin(t), y, z + 0.0 + r * 0.55 * math.cos(t) - max(0, abs(t) - 1.2) * drop) for t in [math.radians(-110 + 220 * i / (n - 1)) for i in range(n)]]
        rows = [(-0.2, 0.2, 0.16), (-0.17, 0.2, 0.05), (0.02, 0.17, 0.02), (0.14, 0.18, 0.05), (0.18, 0.2, 0.14)]
        cloth_ = [q for y in (-0.22, 0.19) for q in arch(0.235, 0.42, y)]
        p.sheet(cloth_, cloth(felt), [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)])
        seat = [(a, y, b + up) for y, w, up in rows for a, _, b in arch(w * 1.0, 0.1, y)]
        p.sheet(seat, c, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(4) for i in range(n - 1)])
        for s in (-1, 1):
            p.rope([(x + s * 0.21, 0.0, z), (x + s * 0.225, -0.01, z - 0.34)], 0.009, dot(DARK))
            p.m.lathe([(0.045, -0.006), (0.055, -0.006), (0.055, 0.006), (0.045, 0.006)], dot(IRON), n=10, M=Matrix.Translation((x + s * 0.225, -0.01, z - 0.39)) @ tilt(90, 'Y'), loop=True)
    for k, x in enumerate((-0.5, -0.24, 0.02, 0.44)):  # bridles
        p.rod((x, 0.21, 1.84), (x, 0.1, 1.87), 0.014, hexcol=PALE)
        c = dot(('#4a3426', '#6b3a2c')[k % 2])
        p.rope([(x, 0.12, 1.86), (x - 0.07, 0.15, 1.72), (x - 0.05, 0.16, 1.52), (x + 0.04, 0.15, 1.5), (x + 0.08, 0.15, 1.7), (x, 0.12, 1.86)], 0.009, c)
        p.m.lathe([(0.024, 0), (0.03, -0.006), (0.036, 0), (0.03, 0.006)], dot(IRON), n=8, M=Matrix.Translation((x - 0.05, 0.15, 1.52)) @ tilt(90), loop=True)
    p.w((-0.62, 0.02, 0.56), (0.62, 0.2, 0.59), OLD)
    for x in (-0.45, -0.3):
        p.w((x - 0.05, 0.05, 0.59), (x + 0.05, 0.14, 0.63), PALE), p.b((x - 0.045, 0.055, 0.63), (x + 0.045, 0.135, 0.655), dot('#3a3430'))
    p.turn((0.1, 0.1, 0.59), [(0, 0), (0.05, 0), (0.055, 0.09), (0.045, 0.09), (0, 0.07)], flat('jar3f4a52', '#3f4a52'), n=9)
    p.stop((-0.7, -0.22, 0), (0.7, 0.25, 2.04))
    p.at('look', (0, 0, 1.3), (0, -0.95, 0))


@piece('beastFence', 1.5, 1.2)
def _(p):  # a low pen indoors: rails at the knee and the thigh, a gate of lath, straw, a trough
    for x, y in ((-0.72, -0.57), (0.72, -0.57), (-0.72, 0.57), (0.72, 0.57), (0.28, -0.57), (-0.72, 0), (0.72, 0)):
        p.w((x - 0.03, y - 0.03, 0), (x + 0.03, y + 0.03, 0.8), OLD)
    for z in (0.22, 0.46, 0.7):
        p.w((-0.74, -0.585, z), (0.28, -0.555, z + 0.055), MID)
        p.w((-0.74, 0.555, z), (0.74, 0.585, z + 0.055), MID)
        for x in (-0.72, 0.72):
            p.w((x - 0.015, -0.57, z), (x + 0.015, 0.57, z + 0.055), MID)
    for k in range(5):
        x = 0.335 + 0.082 * k
        p.w((x - 0.018, -0.6, 0.06), (x + 0.018, -0.585, 0.76), PALE)
    for z in (0.18, 0.62):
        p.w((0.3, -0.585, z), (0.7, -0.565, z + 0.05), PALE)
    p.rope([(0.68, -0.6, 0.66), (0.72, -0.62, 0.68), (0.75, -0.58, 0.66), (0.72, -0.53, 0.67)], 0.01)
    p.b((-0.69, -0.54, 0), (0.69, 0.54, 0.035), dot('#a68b4a'), skip=('bottom',))
    _straw(p, -0.62, 0.62, -0.5, 0.45, 0.035, 34)
    p.w((-0.6, 0.28, 0.03), (0.0, 0.31, 0.2), DARK), p.w((-0.6, 0.47, 0.03), (0.0, 0.5, 0.2), DARK), p.w((-0.6, 0.31, 0.03), (0.0, 0.47, 0.08), DARK)
    for x in (-0.6, -0.03):
        p.w((x, 0.31, 0.03), (x + 0.03, 0.47, 0.2), DARK)
    p.b((-0.57, 0.31, 0.08), (-0.03, 0.47, 0.14), dot('#c9a86a'))
    p.stop((-0.74, -0.6, 0), (0.74, -0.55, 0.78)), p.stop((-0.74, 0.55, 0), (0.74, 0.6, 0.78)), p.stop((-0.75, -0.55, 0), (-0.69, 0.55, 0.78)), p.stop((0.69, -0.55, 0), (0.75, 0.55, 0.78))
    p.at('look', (0, -0.57, 0.7), (0, -1.15, 0))
    p.at('beast', (0.1, 0, 0.04))


@piece('nineBowls', 1.2, 0.4)
def _(p):  # nine bowls on a stepped shelf, no two of a size, each for another mouth, filled or licked clean
    for s in (-1, 1):
        p.w((s * 0.57 - 0.02, -0.18, 0), (s * 0.57 + 0.02, 0.2, 0.3), OLD)
        p.w((s * 0.57 - 0.02, -0.04, 0.3), (s * 0.57 + 0.02, 0.2, 0.6), OLD)
        p.w((s * 0.57 - 0.02, 0.09, 0.6), (s * 0.57 + 0.02, 0.2, 0.9), OLD)
    for y0, y1, z in ((-0.2, 0.2, 0.3), (-0.05, 0.2, 0.6), (0.08 - 0.05, 0.2, 0.9)):
        p.w((-0.6, y0, z - 0.03), (0.6, y1, z), MID)
    p.w((-0.55, 0.18, 0.0), (0.55, 0.2, 0.87), OLD)
    food = ('#8f5a3a', '#c9a86a', '#6b7f45', '#a5433a')
    clay = ('#5f7f96', '#a5714f', '#d8cdb2', '#4b5248')
    for r, (y, z) in enumerate(((-0.12, 0.3), (0.03, 0.6), (0.11, 0.9))):
        for k in range(3):
            i = r * 3 + k
            q = (0.135, 0.09, 0.115, 0.1, 0.125, 0.07, 0.08, 0.06, 0.09)[i]
            q = min(q, 0.13 if r == 0 else 0.1 if r == 1 else 0.085)
            p.bowl((-0.38 + 0.38 * k, y + (0.05 if r == 0 else 0.03 if r == 1 else 0), z), q, flat('bowl' + clay[i % 4].lstrip('#'), clay[i % 4]), n=12, full=dot(food[i % 4]) if i not in (4, 7) else None)
    p.stop((-0.6, -0.2, 0), (0.6, 0.2, 0.9))
    p.at('hand', (0, -0.1, 0.65), (0, -0.8, 0))


@piece('eggBasket', 0.7, 0.6)
def _(p):  # a flat basket on a warming brick, seven eggs of three kinds bedded in down, a cloth half over them
    p.b((-0.3, -0.25, 0), (0.3, 0.25, 0.3), P.stone(0.24, 0.1, hexcol='#8a6a58'))
    p.b((-0.1, -0.26, 0.05), (0.1, -0.245, 0.17), HW.coals())
    P.basket(p.m, (0, 0, 0.3), r=0.29, h=0.2)
    _heap(p, (0, 0, 0.36), (0.2, 0.2, 0.09), flat('down', '#e6e0d0'), n=11)
    for k in range(7):
        a, r = k * 2.4, 0.055 + 0.055 * math.sqrt(k)
        c = (('#d9c9a8', 1.0), ('#8fa79a', 1.25), ('#b98a72', 0.85))[k % 3]
        p.ball((r * math.cos(a), r * math.sin(a), 0.475 - 0.2 * r), 0.052 * c[1], flat('egg' + c[0].lstrip('#'), c[0]), n=9, squash=(0.82, 0.82, 1.12), rings=6)
    rim = [(0.3 * math.cos(a), 0.3 * math.sin(a), 0.515) for a in [math.radians(10 + 32 * i) for i in range(6)]]
    p.sheet([(0.1, -0.02, 0.56), (-0.12, 0.05, 0.55)] + [(x * 1.03, y * 1.03, z) for x, y, z in reversed(rim)] , cloth('#7f95a8'))
    p.sheet([v for x, y, z in rim for v in ((x * 1.03, y * 1.03, z), (x * 1.07, y * 1.07, z - 0.12 - 0.02 * p.rnd.random()))], cloth('#7f95a8'), [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(5)])
    p.stop((-0.3, -0.29, 0), (0.3, 0.29, 0.52))
    p.at('hand', (0, 0, 0.55), (0, -0.8, 0))


@piece('swordStand', 0.9, 0.35)
def _(p):  # one plain sword lying in two forks on a low stand, its sheath under it: it faces the mats
    p.w((-0.4, -0.14, 0), (0.4, 0.14, 0.06), DARK)
    for x in (-0.28, 0.28):
        p.w((x - 0.025, -0.035, 0.06), (x + 0.025, 0.035, 0.66), DARK)
        for z in (0.44, 0.62):
            p.w((x - 0.022, -0.1, z - 0.03), (x + 0.022, 0.035, z), DARK)
            p.w((x - 0.022, -0.1, z), (x + 0.022, -0.08, z + 0.05), DARK)
    p.w((-0.28, -0.012, 0.22), (0.28, 0.012, 0.28), DARK)
    y = -0.045
    st = flat('blade', '#b9c0c2')
    p.m.add([(-0.43, y, 0.645), (-0.36, y - 0.006, 0.625), (0.2, y - 0.006, 0.622), (0.2, y - 0.006, 0.668), (-0.36, y - 0.006, 0.665), (-0.36, y + 0.006, 0.645), (0.2, y + 0.006, 0.645)],
            [(0, 1, 2, 3, 4), (0, 5, 6, 2, 1), (0, 4, 3, 6, 5), (2, 6, 3)], st, smooth=False)
    p.b((0.2, y - 0.02, 0.605), (0.225, y + 0.02, 0.685), flat('lockBrass', BRONZE))
    p.rod((0.225, y, 0.645), (0.41, y, 0.645), 0.016, cloth('#2f3a44'), n=7)
    p.ball((0.42, y, 0.645), 0.024, flat('lockBrass', BRONZE), n=7)
    p.b((-0.42, y - 0.016, 0.44), (0.22, y + 0.012, 0.492), wood('#3a2f28')['X'])
    p.stop((-0.4, -0.14, 0), (0.4, 0.14, 0.7))
    p.at('look', (0, -0.05, 0.65), (0, -0.85, 0))


@piece('wristTable', 0.9, 0.6)
def _(p):  # the clinic's: a small table with a cushion for the wrist, a closed box of needles, a slip and a brush, a stool at either side
    p.w((-0.4, -0.27, 0.7), (0.4, 0.27, 0.74), MID)
    p.legs(-0.37, 0.37, -0.24, 0.24, 0, 0.7, 0.028, OLD)
    p.w((-0.35, -0.23, 0.62), (0.35, 0.23, 0.7), OLD)
    p.ball((-0.05, -0.1, 0.775), 0.085, cloth('#3f5873'), n=10, squash=(1.45, 0.85, 0.5))
    for s in (-1, 1):
        p.m.lathe([(0.02, 0), (0.026, 0.008), (0.02, 0.016)], cloth('#c9a24a'), n=8, M=Matrix.Translation((-0.05 + s * 0.123, -0.1, 0.778)) @ tilt(90, 'Y'))
    p.w((0.14, 0.02, 0.74), (0.34, 0.12, 0.785), RED)
    p.b((0.235, 0.01, 0.755), (0.245, 0.02, 0.775), flat('lockBrass', BRONZE))
    p.b((-0.3, 0.02, 0.74), (-0.1, 0.2, 0.744), flat('sheete2d8bf', PAPER))
    p.rod((-0.05, 0.03, 0.747), (0.02, 0.19, 0.747), 0.006, hexcol=PALE, n=5)
    p.stop((-0.4, -0.27, 0), (0.4, 0.27, 0.78))
    p.at('hand', (-0.05, -0.1, 0.8), (0, -0.7, 0))
    p.at('keep', (0, 0.1, 0.75), (0, 0.72, 0), 0)


@piece('sleeveRack', 1.4, 0.4)
def _(p):  # a drill hall's rack: iron sleeves in pairs on pegs, hand weights of stone with loops, a belt with pockets of sand
    fe = flat('cageIron', '#4a4845')
    for x in (-0.66, 0.66):
        p.w((x - 0.035, 0.05, 0), (x + 0.035, 0.13, 1.8), DARK)
        p.w((x - 0.035, -0.18, 0), (x + 0.035, 0.18, 0.06), DARK)
    for z in (1.6, 0.95):
        p.w((-0.68, 0.06, z), (0.68, 0.11, z + 0.1), OLD)
    for k in range(4):  # sleeves: a tapering tube of three plates
        for s in (-1, 1):
            x = -0.48 + 0.32 * k + s * 0.065
            p.rod((x, 0.06, 1.65), (x, -0.06, 1.68), 0.012, hexcol=PALE)
            for j in range(3):
                p.m.lathe([(0.052 - 0.005 * j, 0), (0.047 - 0.005 * j, -0.13), (0.04 - 0.005 * j, -0.13), (0.045 - 0.005 * j, 0)], fe if (k + j) % 2 else flat('sleeveBrass', BRONZE), n=9, M=Matrix.Translation((x, -0.02, 1.64 - 0.12 * j)), loop=True)
    p.rope([Vector(q) for q in slack((-0.5, -0.02, 0.98), (0.12, -0.02, 0.98), 0.12)], 0.02, cloth('#5b5145'))
    for k in range(5):
        t = (k + 0.5) / 5
        p.b((-0.5 + 0.62 * t - 0.045, -0.06, 0.93 - 0.48 * t * (1 - t) - 0.075), (-0.5 + 0.62 * t + 0.045, 0.0, 0.93 - 0.48 * t * (1 - t) + 0.045), cloth('#7a6a4e'))
    p.w((-0.68, -0.14, 0.3), (0.68, 0.13, 0.34), OLD)
    st = flat('gritstone', '#9a8f7a')
    for k in range(5):
        x, r = -0.52 + 0.25 * k, 0.06 + 0.012 * k
        p.b((x - r, -0.06, 0.34), (x + r, 0.06, 0.34 + r * 1.5), st)
        p.m.lathe([(r * 0.5, -0.012), (r * 0.72, -0.012), (r * 0.72, 0.012), (r * 0.5, 0.012)], st, n=10, M=Matrix.Translation((x, 0, 0.34 + r * 1.75)) @ tilt(90), loop=True)
    p.stop((-0.69, -0.18, 0), (0.69, 0.14, 1.8))
    p.at('hand', (0, -0.05, 1.5), (0, -0.85, 0))


@piece('tieredBench', 1.5, 1.2)
def _(p):  # three steps of plank benches to look on from, open under them
    for k in range(3):
        y, z = -0.42 + 0.4 * k, 0.42 + 0.3 * k
        p.w((-0.75, y - 0.17, z - 0.05), (0.75, y + 0.17, z), MID, stop=True)
        if k:
            p.w((-0.72, y - 0.19, z - 0.3), (0.72, y - 0.165, z - 0.05), OLD)
        for x in (-0.62, 0.0, 0.62):
            p.w((x - 0.035, y - 0.03, 0), (x + 0.035, y + 0.04, z - 0.05), OLD)
    for x in (-0.62, 0.62):
        p.m.strut((x, -0.4, 0.2), (x, 0.42, 0.82), 0.05, 0.07, wood(OLD)['Y'])
    p.stop((-0.72, 0.1, 0), (0.72, 0.5, 0.95)), p.stop((-0.72, -0.35, 0), (0.72, 0.1, 0.38))
    for k, x in enumerate((-0.4, 0.4)):
        p.at('sit', (x, -0.42 + 0.4 * k, 0.42 + 0.3 * k), (x, -1.0, 0), 0)


@piece('footBoards', 1.4, 1.0)
def _(p):  # five boards let into a frame on the floor, on each a pair of soles worn hollow by years of the same stance
    p.w((-0.7, -0.5, 0), (0.7, 0.5, 0.045), DARK)
    worn = wood(PALE)['Y']
    for k in range(5):
        x = -0.54 + 0.27 * k
        p.w((x - 0.125, -0.46, 0.045), (x + 0.125, 0.46, 0.07), MID)
        for s in (-1, 1):
            y, a = 0.1 * s * (k % 2) + 0.05 * (k - 2) * s, s * (4 + 9 * k)
            M = T(x + s * 0.055, y, 0.0705, a)
            sole = [(-0.03, -0.11), (0.03, -0.11), (0.036, -0.04), (0.026, 0.02), (0.042, 0.09), (0.028, 0.13), (-0.02, 0.135), (-0.036, 0.08), (-0.028, 0.0), (-0.034, -0.06)]
            p.m.add([(u, v, 0.0015) for u, v in sole], [tuple(range(len(sole)))], worn, smooth=False, M=M, hint=(0, 0, 1))
            if p.lod == 0:
                p.m.add([(u * 0.72, v * 0.72, 0.0025) for u, v in sole], [tuple(range(len(sole)))], wood('#c9a87a')['Y'], smooth=False, M=M, hint=(0, 0, 1))
    p.stop((-0.7, -0.5, 0), (0.7, 0.5, 0.07))
    p.at('stand', (0, 0, 0.07), (0, 0, 0.07))


@piece('measureBlock', 0.8, 0.6)
def _(p):  # the armourer's: a low round block to stand on, a post behind it with a knotted string and marks at hip, chest and crown
    p.drum(0, -0.05, 0, 0.18, 0.26, wood(OLD)['Z'], n=16)
    p.drum(0, -0.05, 0.18, 0.186, 0.23, wood(PALE)['X'], n=16)
    p.w((-0.05, 0.22, 0), (0.05, 0.28, 2.1), DARK)
    p.w((-0.25, 0.18, 0), (0.25, 0.3, 0.06), DARK)
    for z, w in ((1.05, 0.16), (1.45, 0.16), (1.8, 0.2)):
        p.w((-w, 0.205, z - 0.012), (w, 0.225, z + 0.012), RED)
    p.rod((0, 0.24, 2.02), (0, 0.14, 2.04), 0.012, hexcol=PALE)
    p.rope([(0.0, 0.16, 2.03), (0.02, 0.15, 1.5), (0.015, 0.15, 0.9)], 0.008)
    for k in range(8):
        p.ball((0.004 + 0.02 * min(1, k / 3), 0.152, 1.95 - 0.14 * k), 0.016, dot(ROPE), n=5, rings=4)
    p.stop((-0.24, -0.29, 0), (0.24, 0.19, 0.18)), p.stop((-0.05, 0.2, 0), (0.05, 0.28, 2.1))
    p.at('stand', (0, -0.05, 0.18), (0, -0.05, 0.18), 0)


@piece('chalkSlate', 0.7, 0.3)
def _(p):  # a slate in a frame on two legs by a door, chalk and a rag on its ledge: wiped, so the words are the client's
    p.b((-0.27, -0.025, 0.55), (0.27, 0.0, 1.15), flat('slateFace', '#3c4447'))
    for x in (-0.29, 0.29):
        p.w((x - 0.025, -0.035, 0.0), (x + 0.025, 0.015, 1.18), OLD)
        p.m.strut((x, 0.0, 1.05), (x, 0.13, 0.0), 0.03, 0.03, wood(OLD)['Z'])
    p.w((-0.31, -0.035, 1.15), (0.31, 0.015, 1.2), OLD)
    p.w((-0.31, -0.09, 0.5), (0.31, 0.015, 0.55), OLD)
    for k in range(3):
        p.rod((-0.2 + 0.07 * k, -0.065, 0.558), (-0.15 + 0.07 * k, -0.06, 0.558), 0.008, dot('#e6e2d6'), n=5)
    p.ball((0.17, -0.06, 0.565), 0.04, cloth('#8c8f8a'), n=7, squash=(1.3, 0.7, 0.5))
    p.stop((-0.31, -0.09, 0), (0.31, 0.14, 1.2))
    p.at('sign', (0, -0.028, 0.85), (0, -0.75, 0))


@piece('boxBellows', 1.4, 0.55)
def _(p):  # a forge's box bellows: a long chest, its rod with a cross handle at one end, a clay pipe at the other
    p.b((-0.55, -0.2, 0.12), (0.55, 0.2, 0.62), P.planked('#8a6a4a', 0.16))
    p.w((-0.58, -0.23, 0.62), (0.58, 0.23, 0.67), DARK)
    for x in (-0.54, 0.0, 0.54):
        p.w((x - 0.035, -0.225, 0), (x + 0.035, 0.225, 0.64), DARK)
    for z in (0.3, 0.46):
        p.rod((-0.98 + 0.28, -0.0, z), (-0.5, 0.0, z), 0.018, hexcol=PALE)
    p.w((-0.72, -0.05, 0.24), (-0.68, 0.05, 0.52), DARK)
    p.rod((-0.7, -0.13, 0.38), (-0.7, 0.13, 0.38), 0.022, hexcol=PALE)
    p.m.tube([((0.55, 0.0, 0.2), 0.055), ((0.62, 0.0, 0.18), 0.05), ((0.7, 0.0, 0.15), 0.04)], flat('pipeClay', '#a5714f'), n=9, cap_start=True, cap_end=True)
    p.b((0.56, -0.03, 0.42), (0.575, 0.03, 0.52), dot('#221f1c'))
    p.stop((-0.58, -0.23, 0), (0.58, 0.23, 0.67))
    p.at('hand', (-0.7, -0.05, 0.4), (-0.75, -0.75, 0))


@piece('brassStuds', 1.5, 1.5)
def _(p):  # nine brass studs in a square of dark boards let into a floor: where one stands to be told what one is
    p.w((-0.75, -0.75, 0), (0.75, 0.75, 0.025), DARK)
    for k in range(5):
        p.w((-0.71, -0.7 + 0.284 * k, 0.025), (0.71, -0.7 + 0.284 * k + 0.272, 0.04), OLD)
    pts = [(0, 0)] + [(0.52 * math.cos(math.radians(45 * k + 22.5 * (k % 2) * 0)), 0.52 * math.sin(math.radians(45 * k))) for k in range(8)]
    for k, (x, y) in enumerate(pts):
        r = 0.05 if k else 0.075
        p.m.lathe([(r * 1.25, 0), (r * 1.2, 0.006), (r, 0.01), (r * 0.6, 0.022), (0, 0.026)], flat('lockBrass', BRONZE), n=14, M=T(x, y, 0.04))
    p.stop((-0.75, -0.75, 0), (0.75, 0.75, 0.04))
    p.at('stand', (0, 0, 0.06), (0, 0, 0.06))


BUILDINGS = PIECES
