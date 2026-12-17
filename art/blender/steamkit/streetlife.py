"""What fills the open middle of Cloudrest's market: a tea seller under a striped awning with low tables set out before it,
a herb gatherer's trays drying in the sun, and the board where notices are pinned. Unity puts them out (FoothillsMarket.cs).

Every colour here is one the market already has. Front to -Y, heights from the ground. Seats are at 0.5 m, as the stone
bench's is, for the people who sit on them.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P
import market as M

STRIPE = M.C['red']


def _pot(m, x, y, z, s=1.0):
    """A squat brown teapot: its body, lid, spout and handle."""
    clay, T = P.flat('#8a5a3a'), Matrix.Translation((x, y, z)) @ Matrix.Scale(s, 4)
    m.lathe([(0, 0), (0.07, 0), (0.11, 0.05), (0.1, 0.11), (0.05, 0.14), (0.05, 0.155), (0.015, 0.16), (0.015, 0.185), (0, 0.19)], clay, n=10, M=T)
    for pts in (((0.09, 0.05, 0.02), (0.15, 0.08, 0.016), (0.18, 0.13, 0.011)), ((-0.09, 0.04, 0.012), (-0.16, 0.08, 0.012), (-0.09, 0.12, 0.012))):
        m.tube([((x + px * s, y, z + pz * s), r * s) for px, pz, r in pts], clay, n=5)


def _cup(m, x, y, z):
    m.lathe([(0, 0), (0.022, 0), (0.038, 0.045), (0.03, 0.045), (0, 0.02)], P.flat('#c4b899'), n=8, M=Matrix.Translation((x, y, z)))


def _stool(m, x, y, wood):
    m.box((x - 0.17, y - 0.17, 0.45), (x + 0.17, y + 0.17, 0.5), wood['X'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.strut((x + sx * 0.16, y + sy * 0.16, 0), (x + sx * 0.12, y + sy * 0.12, 0.45), 0.035, 0.035, wood['Z'])
        m.box((x + sx * 0.14 - 0.012, y - 0.13, 0.2), (x + sx * 0.14 + 0.012, y + 0.13, 0.23), wood['Y'])


def _awning(m, mats, wood, w, d, h, reach=0.75):
    """Striped cloth over four posts: it hangs slack between the front beam and the back one, and lies on both."""
    hx, front, back = w / 2 + 0.18, -d / 2 + 0.1, d / 2 - 0.1

    def at(u, v):
        y = -d / 2 - reach + (d + reach + 0.12) * v
        t = (y - front) / (back - front)  # 0 over the front beam, 1 over the back
        slack = 0.16 * math.sin(math.pi * min(1, max(0, t))) * (0.5 + 0.5 * math.sin(math.pi * u)) if 0 < t < 1 else -0.05 * t * t if t < 0 else 0
        return (-hx + 2 * hx * u, y, h + 0.42 * t - slack + 0.01)
    M._sheet(m, mats, at, 18, 8)
    z = at(0.5, 0)[2] + 0.01
    M._valance(m, mats, (-hx, -d / 2 - reach, z), (hx, -d / 2 - reach, z), (0, -1, 0))
    for y, top in ((front, h), (back, h + 0.42)):
        for x in (-w / 2 + 0.1, w / 2 - 0.1):
            m.box((x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, top - 0.02), wood['Z'], skip=('bottom',))
        m.box((-w / 2 - 0.05, y - 0.035, top - 0.09), (w / 2 + 0.05, y + 0.035, top - 0.015), wood['X'])


def tea_awning(m, rnd):
    """The tea seller's: a clay stove with two kettles, a counter of jars and steamers, under a cloth that sags between its posts."""
    wood, w, d, h = P.timber(P.WOOD_DARK), 5.0, 3.6, 2.5
    _awning(m, [M.cloth(STRIPE), M.cloth(M.CREAM)], wood, w, d, h)
    for x in (-w / 2 + 0.1, w / 2 - 0.1):  # braces, and a rope to a peg behind
        m.strut((x, -d / 2 + 0.1, h - 0.6), (x + (0.5 if x < 0 else -0.5), -d / 2 + 0.1, h - 0.06), 0.05, 0.05, wood['X'])
        m.tube([((x, d / 2 - 0.1, h + 0.35), 0.012), ((x * 1.22, d / 2 + 0.95, 0.04), 0.012)], P.flat(M.BAMBOO, name='bambooRing'), n=4)
        P.lantern(m, (x * 0.94, -d / 2 - 0.1, h - 0.08), r=0.17, paper='#efe2c0')
    # the counter along the back, its cloth, and what is on it
    y0, y1, top = 0.55, 1.15, 0.86
    m.box((-2.2, y0, top - 0.06), (1.1, y1, top), wood['X'])
    for x in (-2.12, -0.55, 1.02):
        for y in (y0 + 0.06, y1 - 0.06):
            m.box((x - 0.035, y - 0.035, 0), (x + 0.035, y + 0.035, top - 0.06), wood['Z'], skip=('bottom', 'top'))
    M.strip(m, M.cloth(M.C['sage']), -2.18, 1.08, y0 - 0.02, top - 0.01, 0.62, 1.3, n=3)
    M.steamers(m, rnd, dict(x0=-2.2, x1=-1.0, y=0.85, z=top), wood)
    M.tea(m, rnd, dict(x0=-0.95, x1=1.05, y=0.88, z=top, back=1.72), wood)
    # the stove: clay, its fire, two kettles
    clay = kit.painted('jar8a5a3c', '#8a5a3c', scale=6, depth=0.14, rough=0.5)
    m.taper((1.8, 0.75), 0, 0.72, (0.95, 0.8), (0.86, 0.7), clay)
    m.box((1.6, 0.325, 0.14), (2.0, 0.37, 0.4), kit.painted('lanternPaperd8662c', '#d8662c', scale=7, depth=0.05))
    iron = P.flat('#3f4a52')
    for x, s in ((1.58, 1.0), (2.02, 0.85)):
        m.lathe([(0, 0), (0.12, 0), (0.17, 0.08), (0.15, 0.2), (0.06, 0.25), (0.02, 0.27), (0.02, 0.31), (0, 0.31)], iron, n=12, M=Matrix.Translation((x, 0.75, 0.72)) @ Matrix.Scale(s, 4))
        m.tube([((x, 0.75 - 0.14 * s, 0.82), 0.025), ((x, 0.75 - 0.27 * s, 0.93), 0.016)], iron, n=5)
        m.tube([((x - 0.13 * s, 0.75, 0.9), 0.01), ((x - 0.09 * s, 0.75, 1.1), 0.01), ((x + 0.09 * s, 0.75, 1.1), 0.01), ((x + 0.13 * s, 0.75, 0.9), 0.01)], iron, n=4)
    for k in range(6):  # firewood beside it
        z, x = 0.05 + 0.09 * (k // 3), 1.55 + 0.11 * (k % 3) + 0.05 * (k // 3)
        P.pole(m, (x, 1.2, z), (x + 0.02, 1.68, z), 0.045, wood['Y'])
    P.jar(m, (2.2, -0.1, 0), scale=0.95, body='#3f5563', lid='#c9bfa4')
    P.basket(m, (-2.25, 0.1, 0), r=0.24, h=0.3)


def tea_table(m, rnd):
    """A low table with its pot and cups, and four stools."""
    wood = P.timber(P.WOOD_DARK)
    m.box((-0.42, -0.42, 0.66), (0.42, 0.42, 0.71), wood['X'])
    m.box((-0.36, -0.36, 0.58), (0.36, 0.36, 0.66), wood['Y'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.35 - 0.03, sy * 0.35 - 0.03, 0), (sx * 0.35 + 0.03, sy * 0.35 + 0.03, 0.6), wood['Z'], skip=('bottom', 'top'))
    for x, y in ((0, -0.78), (0, 0.78), (-0.78, 0), (0.78, 0)):
        _stool(m, x, y, wood)
    _pot(m, 0.05, 0.04, 0.71)
    for x, y in ((0.02, -0.27), (-0.05, 0.28), (-0.28, 0.03), (0.28, -0.08)):
        _cup(m, x, y, 0.71)
    m.lathe([(0, 0), (0.07, 0), (0.1, 0.02), (0, 0.012)], P.flat('#c4b899'), n=10, M=Matrix.Translation((-0.2, -0.2, 0.71)))


def herb_trays(m, rnd):
    """A gatherer's rack: round trays of leaf, root and flower tilted to the sun, and bundles hung head down along the rail."""
    bamboo, rim = P.flat(M.BAMBOO, name='bambooRing'), P.flat('#a88a52', name='bambooLid')
    tones = ('#6b7a4a', '#8a7a4a', '#5a6b42', '#7a5a3a', '#a8643a', '#b8954e', '#8f4a3c')
    for x in (-1.45, 0, 1.45):  # three trestles
        m.strut((x, -0.55, 0), (x, 0.4, 1.85), 0.05, 0.05, bamboo)
        m.strut((x, 0.7, 0), (x, 0.36, 1.85), 0.05, 0.05, bamboo)
        m.strut((x, -0.28, 0.5), (x, 0.6, 0.5), 0.035, 0.035, bamboo)
    slope = math.atan2(1.85, 0.95)
    for z in (0.42, 1.02):
        y = -0.55 + 0.95 * z / 1.85
        for dz in (0.0, 0.42):
            yy = y + 0.95 * dz / 1.85
            P.pole(m, (-1.6, yy - 0.04, z + dz), (1.6, yy - 0.04, z + dz), 0.022, bamboo)
    P.pole(m, (-1.65, 0.38, 1.85), (1.65, 0.38, 1.85), 0.03, bamboo)
    k = 0
    for row, z in enumerate((0.64, 1.24)):
        for x in (-1.08, -0.36, 0.36, 1.08):
            y = -0.55 + 0.95 * z / 1.85 - 0.09
            T = Matrix.Translation((x + rnd.uniform(-0.03, 0.03), y, z)) @ Matrix.Rotation(slope - 0.35, 4, 'X')
            m.lathe([(0, 0), (0.32, 0), (0.34, 0.06), (0.315, 0.06), (0.305, 0.02), (0, 0.02)], rim, n=16, M=T, sharp_rings=True)
            leaf = P.flat(tones[(k * 3 + row) % len(tones)])
            m.lathe([(0.29, 0.02), (0.24, 0.045), (0.1, 0.06), (0, 0.055)], leaf, n=11, M=T, smooth=False)
            for _ in range(9):  # a few pieces lying proud of the heap
                a, r, s = rnd.uniform(0, 6.28), 0.24 * math.sqrt(rnd.random()), rnd.uniform(0.02, 0.035)
                m.box((-s * 1.6, -s * 0.5, 0), (s * 1.6, s * 0.5, s * 0.6), leaf, M=T @ Matrix.Translation((r * math.cos(a), r * math.sin(a), 0.05)) @ Matrix.Rotation(a * 2.3, 4, 'Z'))
            k += 1
    x = -1.5
    while x < 1.55:
        ln, leaf = rnd.uniform(0.28, 0.44), P.flat(tones[rnd.randrange(4)])
        m.lathe([(0, 0), (0.018, -0.02), (0.03, -0.1), (0.085, -ln * 0.75), (0.05, -ln), (0, -ln * 0.9)], leaf, n=6, smooth=False, M=Matrix.Translation((x, 0.38, 1.83)))
        x += rnd.uniform(0.2, 0.3)
    # what is still to be sorted, and the stool she works from
    for bx, by, tone in ((1.95, -0.35, tones[0]), (2.05, 0.3, tones[4])):
        P.basket(m, (bx, by, 0), r=0.3, h=0.32)
        m.lathe([(0.27, 0.26), (0.16, 0.38), (0, 0.42)], P.flat(tone), n=9, smooth=False, M=Matrix.Translation((bx, by, 0)))
    _stool(m, -2.0, -0.3, P.timber(P.WOOD_DARK))


def notice_board(m, rnd):
    """A roofed board by the crossing, with papers pinned over older papers. No writing that can be read."""
    wood, dark = P.timber(P.WOOD_DARK), P.flat('#4a3a2c')
    for x in (-1.15, 1.15):
        P.foot(m, x, 0, 0, P.stone(0.5, 0.25), size=0.14, height=0.18)
        m.box((x - 0.07, -0.07, 0.15), (x + 0.07, 0.07, 2.25), wood['Z'])
    m.box((-1.08, -0.03, 0.8), (1.08, 0.03, 2.05), dark)
    for z in (0.76, 2.05):
        m.box((-1.12, -0.05, z), (1.12, 0.05, z + 0.07), wood['X'])
    P.roof(m, (1.45, 0.45), (1.45, 0), 2.2, 2.55, P.plain_mats('#a8925f', name='kitThatch'), sides='FB', lift=0.0, cover='courses', courses=2, horns=False)
    ink = P.flat('#3f4a52')
    for k, (x, z) in enumerate(((-0.8, 1.5), (-0.36, 1.62), (0.1, 1.42), (0.5, 1.6), (0.85, 1.35), (-0.55, 1.08), (0.32, 1.02))):
        w, h, a = rnd.uniform(0.14, 0.2), rnd.uniform(0.18, 0.24), rnd.uniform(-0.06, 0.06)
        T = Matrix.Translation((x, -0.034 - 0.004 * (k % 3), z)) @ Matrix.Rotation(a, 4, 'Y')
        m.box((-w, -0.004, -h), (w, 0.0, h), M.cloth(M.CREAM), M=T)
        for c in range(5):  # columns of brush marks: a long stroke, short ones across it, never a word
            cx, z1 = w * (0.74 - 0.37 * c), h * 0.84
            for _ in range(rnd.randint(4, 7)):
                s = rnd.uniform(0.012, 0.026)
                m.box((cx - 0.003, -0.007, z1 - s), (cx + 0.004, -0.004, z1), ink, M=T)
                for e in range(rnd.randint(1, 2)):
                    a, z = rnd.uniform(0.006, 0.014), z1 - s * rnd.uniform(0.1, 0.95)
                    m.box((cx - a, -0.007, z - 0.003), (cx + a * rnd.uniform(0.5, 1), -0.004, z + 0.003), ink, M=T)
                z1 -= s + 0.014
        if k % 3 == 0:
            m.box((-w * 0.75, -0.008, -h * 0.85), (-w * 0.35, -0.004, -h * 0.55), P.flat('#a83a2a'), M=T)  # a seal


def _limb(m, at, turn, wood, brass, leg=False, s=1.0):
    """A puppet's arm or leg, off the puppet: two turned lengths with a brass ball between, and a hand or a foot."""
    M = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Y') @ Matrix.Scale(s, 4)
    for z in (0.0, -0.31):
        m.lathe([(0, z - 0.02), (0.035, z - 0.03), (0.052, z - 0.1), (0.04, z - 0.25), (0.028, z - 0.27), (0, z - 0.27)], wood['Z'], n=7, M=M)
    for z in (0.0, -0.29):
        P.ball(m, (0, 0, z), 0.04, brass, n=7, rings=4, M=M)
    if leg:
        m.box((-0.04, -0.15, -0.64), (0.04, 0.05, -0.57), wood['X'], M=M)
    else:
        m.box((-0.035, -0.018, -0.68), (0.035, 0.018, -0.58), wood['X'], M=M)
        for k in range(3):
            m.box((-0.033 + 0.024 * k, -0.01, -0.75), (-0.015 + 0.024 * k, 0.01, -0.68), wood['Z'], M=M)


def puppet_bench(m, rnd):
    """A puppet maker's bench: a body half built lying on it, arms and legs hung up along the rail, a head on its post
    with the face not yet cut. Whoever works here stands at the front."""
    cut = P.flat('#c2a366')  # fresh wood, not yet oiled: it shows against the bench
    dark, pale, brass, iron = P.timber(P.WOOD_DARK), {'X': cut, 'Y': cut, 'Z': cut}, P.flat('#b8954e'), P.flat('#3f4a52')
    m.box((-1.1, -0.38, 0.8), (1.1, 0.38, 0.88), dark['X'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 1.0 - 0.05, sy * 0.3 - 0.05, 0), (sx * 1.0 + 0.05, sy * 0.3 + 0.05, 0.8), dark['Z'], skip=('bottom', 'top'))
        m.box((sx * 1.0 - 0.03, -0.3, 0.2), (sx * 1.0 + 0.03, 0.3, 0.26), dark['Y'])
        m.box((sx * 1.04 - 0.04, 0.3, 0.88), (sx * 1.04 + 0.04, 0.38, 1.95), dark['Z'])
    m.box((-0.95, 0.24, 0.26), (0.95, 0.3, 0.3), dark['X'])
    m.box((-1.18, 0.3, 1.9), (1.18, 0.38, 1.98), dark['X'])
    for k, x in enumerate((-0.86, -0.6, -0.34, 0.2, 0.5, 0.82)):  # limbs, each by a loop from its peg
        m.tube([((x, 0.28, 1.94), 0.008), ((x, 0.25, 1.82), 0.008)], iron, n=3)
        _limb(m, (x, 0.25, 1.79), 0.06 * (-1) ** k, pale, brass, leg=k % 2 == 1, s=1.0 + 0.04 * (k % 3))
    T = Matrix.Translation((-0.1, -0.08, 1.02)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Diagonal((0.72, 1, 1, 1))  # the body, on its back
    m.lathe([(0, -0.3), (0.13, -0.3), (0.15, -0.22), (0.1, -0.02), (0.17, 0.2), (0.13, 0.28), (0.05, 0.31), (0, 0.31)], pale['X'], n=10, M=T)
    for z in (-0.02, 0.22):
        m.lathe([(0.12 if z < 0 else 0.172, z - 0.018), (0.135 if z < 0 else 0.18, z), (0.12 if z < 0 else 0.172, z + 0.018)], brass, n=10, M=T)
    for y in (-0.22, 0.06):
        P.ball(m, (0.09, y, 1.02), 0.035, brass, n=6, rings=4)
    m.lathe([(0, 0.88), (0.1, 0.88), (0.1, 0.91), (0.02, 0.92), (0.02, 1.08), (0, 1.08)], dark['Z'], n=8, M=Matrix.Translation((0.72, 0.02, 0)))  # the head
    P.ball(m, (0.72, 0.02, 1.2), 0.11, pale['Z'], n=10, rings=7, squash=(0.88, 1, 1.18))
    m.box((0.70, -0.11, 1.17), (0.74, -0.085, 1.22), pale['Z'])
    P.ball(m, (0.72, 0.04, 1.36), 0.04, dark['Z'], n=7, rings=4)
    for k, (x, y) in enumerate(((-0.78, -0.22), (-0.66, -0.18), (-0.54, -0.24))):  # a chisel, a file, an awl
        m.box((x - 0.012, y - 0.02, 0.88), (x + 0.012, y + 0.1, 0.9), iron)
        P.pole(m, (x, y - 0.13, 0.895), (x, y - 0.02, 0.895), 0.015, pale['Y'])
    _limb(m, (0.36, -0.24, 0.93), math.pi / 2, pale, brass, s=0.8)
    P.basket(m, (-0.5, 0.02, 0), r=0.2, h=0.26)
    for k in range(5):  # blanks to be turned, standing in it
        a = k * 1.3
        P.pole(m, (-0.5 + 0.06 * math.cos(a), 0.02 + 0.06 * math.sin(a), 0.05), (-0.5 + 0.14 * math.cos(a), 0.02 + 0.14 * math.sin(a), rnd.uniform(0.44, 0.6)), 0.025, pale['Z'])


def planting_bed(m, rnd):
    """A bed of one's own, edged with boards: three ridges of dark earth, what is coming up in them, a bamboo frame for what
    climbs, a pail with its dipper and a tally stuck in the corner."""
    wood, bamboo, earth = P.timber('#6f4827'), P.flat(M.BAMBOO, name='bambooRing'), P.flat('#5a4030')
    w, d = 1.6, 1.1
    for s in (-1, 1):
        m.box((-w - 0.05, s * d - 0.04, -0.15), (w + 0.05, s * d + 0.04, 0.26), wood['X'])
        m.box((s * w - 0.04, -d, -0.15), (s * w + 0.04, d, 0.26), wood['Y'])
        for t in (-1, 1):
            m.box((s * w - 0.06, t * d - 0.06, -0.2), (s * w + 0.06, t * d + 0.06, 0.34), wood['Z'])
    n, ridge = 12, []
    for j in range(13):  # the earth, raked up in three ridges
        y = -d + 2 * d * j / 12
        for i in range(n + 1):
            ridge.append((-w + 2 * w * i / n, y, 0.17 + 0.07 * math.cos(2 * math.pi * 1.5 * (y / d)) * -1 + (rnd.uniform(-0.012, 0.012) if 0 < j < 12 else 0)))
    m.add(ridge, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(12) for i in range(n)], earth, smooth=False, hint=(0, 0, 1))
    greens = [P.flat(c) for c in ('#6b7a4a', '#5a6b42', '#8a7a4a')]
    for row, y in enumerate((-d * 2 / 3, 0.0, d * 2 / 3)):
        for k in range(7):
            x, s = -w + 0.28 + 0.44 * k + rnd.uniform(-0.04, 0.04), (0.2, 0.28, 0.16)[row] * rnd.uniform(0.8, 1.2)
            for q in range(5 if row < 2 else 4):
                a = q * 1.257 + k
                o, f = Vector((x, y, 0.22)), Vector((math.cos(a), math.sin(a), 0))
                p = Vector((-f.y, f.x, 0)) * s * 0.28
                mid, tip = o + f * s * 0.5 + Vector((0, 0, s * 0.75)), o + f * s + Vector((0, 0, s * 0.62))
                for hint in (1, -1):
                    m.add([tuple(o), tuple(mid - p), tuple(tip), tuple(mid + p)], [(0, 1, 2, 3)], greens[(row + (k + q) % 5 // 4) % 3], smooth=False, hint=(0, 0, hint))
    for x in (-1.3, -0.45, 0.4, 1.25):  # the frame at the back
        P.pole(m, (x - 0.14, d * 0.5, 0.1), (x + 0.04, d * 0.72, 1.35), 0.016, bamboo)
        P.pole(m, (x - 0.14, d * 0.92, 0.1), (x + 0.04, d * 0.7, 1.35), 0.016, bamboo)
    P.pole(m, (-1.45, d * 0.71, 1.3), (1.45, d * 0.71, 1.3), 0.018, bamboo)
    m.box((-w + 0.16, -d + 0.12, 0.15), (-w + 0.24, -d + 0.14, 0.62), P.timber('#96673a')['Z'])
    P.basket(m, (w + 0.35, -0.5, 0), r=0.2, h=0.32)
    m.lathe([(0.17, 0.27), (0, 0.27)], P.flat('#3f5563'), n=10, M=Matrix.Translation((w + 0.35, -0.5, 0)), hint=(0, 0, 1))
    P.pole(m, (w + 0.3, -0.5, 0.2), (w + 0.62, -0.62, 0.62), 0.015, bamboo)


YARD = [
    ('teaAwning', 5.4, 4.6, {'prop': 'gather', 'make': (tea_awning, {})}, [((-2.25, .5, 0), (1.15, 1.2, .9)), ((1.3, .35, 0), (2.3, 1.2, .8)), ((-2.46, -1.76, 0), (-2.34, -1.64, 2.5)), ((2.34, -1.76, 0), (2.46, -1.64, 2.5))]),
    ('teaTable', 2.0, 2.0, {'prop': 'gather', 'make': (tea_table, {})}, [((-.42, -.42, 0), (.42, .42, .71))]),
    ('herbTrays', 4.6, 1.5, {'prop': 'gather', 'make': (herb_trays, {})}, [((-1.6, -.5, 0), (1.6, .65, 1.8))]),
    ('puppetBench', 2.4, 0.9, {'prop': 'gather', 'make': (puppet_bench, {})}, [((-1.1, -.38, 0), (1.1, .38, .9)), ((-1.1, .28, .9), (1.1, .4, 2.0))]),
    ('plantingBed', 4.0, 2.4, {'prop': 'gather', 'make': (planting_bed, {})}, [((-1.66, -1.16, -.2), (1.66, 1.16, .24)), ((1.76, -.7, 0), (2.14, -.3, .34))]),
    ('noticeBoard', 2.9, 0.9, {'prop': 'gather', 'make': (notice_board, {})}, [((-1.2, -.1, 0), (1.2, .1, 2.2))]),
]
