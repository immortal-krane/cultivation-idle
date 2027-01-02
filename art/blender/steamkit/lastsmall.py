"""The second half of lastpieces.py: what rooms, fields and cliffs still lacked. Same set, same sheet. What hangs on a wall has its back at y = 0."""
import math

from mathutils import Vector

import kit
import landmarks as L
import parts as P
import twolands as TL
import wildsouth as WS
from smallstories import T, both, disc, paint, quad, tube, turn, write
from wayside import lump

WATER = lambda: kit.painted('lpPaleWater', '#8fa9a4', scale=2, depth=0.05, rough=0.15)


# -- the bath, and the bounty office ----------------------------------------------------------------------------------

def bath_basin(m, rnd):
    """A bath for a room: a deep basin of grey stone that stands on the floor, full to two hands under its rim, a wooden step before it and a bamboo spout
    that runs into it; on the rim two pails, a ladle and folded cloths."""
    stone, rim, wet, wood, bam = P.stone(0.5, 0.25, hexcol='#8c8b86'), P.flat('#a9a79f', name='lpBathRim', bands=True), paint('#4f5a5a', True), P.timber('#8a6a48'), paint('#a79a52', True)
    hx, hy, h, t = 1.6, 1.15, 0.72, 0.22
    m.box((-hx, -hy, -0.05), (hx, hy, h - 0.08), stone, skip=('bottom', 'top'))
    for lo, hi in (((-hx - 0.04, -hy - 0.04), (hx + 0.04, -hy + t)), ((-hx - 0.04, hy - t), (hx + 0.04, hy + 0.04)), ((-hx - 0.04, -hy + t), (-hx + t, hy - t)), ((hx - t, -hy + t), (hx + 0.04, hy - t))):
        m.box((*lo, h - 0.08), (*hi, h), rim)
    a, b = hx - t, hy - t
    for p, q, n in (((-a, -b), (a, -b), (0, 1, 0)), ((a, -b), (a, b), (-1, 0, 0)), ((a, b), (-a, b), (0, -1, 0)), ((-a, b), (-a, -b), (1, 0, 0))):
        quad(m, [(*p, 0.5), (*q, 0.5), (*q, h - 0.07), (*p, h - 0.07)], wet, n)
    quad(m, [(-a, -b, 0.56), (a, -b, 0.56), (a, b, 0.56), (-a, b, 0.56)], WATER(), (0, 0, 1))
    m.box((-0.8, -hy - 0.46, 0.2), (0.8, -hy - 0.04, 0.27), wood['X'])
    for x in (-0.68, 0.68):
        m.box((x - 0.05, -hy - 0.42, 0), (x + 0.05, -hy - 0.08, 0.2), wood['Y'])
    m.strut((0.9, hy + 0.02, 0), (0.9, hy + 0.02, 1.25), 0.09, 0.09, wood['Z'])
    P.pole(m, (0.9, hy + 0.15, 1.2), (0.9, hy - 0.55, 1.06), 0.045, bam, n=8)
    both(m, [(0.87, hy - 0.54, 1.05), (0.93, hy - 0.54, 1.05), (0.94, hy - 0.66, 0.8), (0.95, hy - 0.68, 0.56), (0.85, hy - 0.68, 0.56), (0.86, hy - 0.66, 0.8)], [(0, 1, 2, 5), (5, 2, 3, 4)], WATER())
    disc(m, 0.2, 0.566, paint('#cfdcd8'), n=10, x=0.9, y=hy - 0.68, wob=0.15, rnd=rnd)
    for x, y in ((-1.38, -0.6), (-1.95, -0.75)):  # one pail on the rim, one on the floor
        z = h if x > -1.5 else 0
        m.lathe([(0, 0.01), (0.12, 0), (0.15, 0.22), (0.135, 0.22), (0.11, 0.04), (0, 0.04)], wood['Z'], n=10, M=T(x, y, z), smooth=False)
        for zz in (0.06, 0.17):
            m.lathe([(0.128 + 0.1 * zz, zz - 0.012), (0.14 + 0.1 * zz, zz), (0.128 + 0.1 * zz, zz + 0.012)], bam, n=10, M=T(x, y, z))
    for k, c in enumerate(('#d8d2c2', '#b9c4c0', '#d8d2c2')):
        m.box((1.42, -0.55, h + 0.055 * k), (1.62 - 0.01 * k, -0.2, h + 0.05 + 0.055 * k), paint(c))
    m.lathe([(0, 0), (0.07, 0.005), (0.08, 0.07), (0.07, 0.07), (0.06, 0.015), (0, 0.015)], wood['Z'], n=8, M=T(-0.5, -hy + 0.09, h))
    m.strut((-0.43, -hy + 0.09, h + 0.06), (-0.08, -hy + 0.13, h + 0.1), 0.02, 0.014, wood['X'])


def notice_wall(m, rnd):
    """What makes a room a bounty office: a board the breadth of a wall, its notices row over row, some under others, the grave ones with a red edge; iron
    numbers hang on a rail below for those who take one, and there are gaps."""
    wood, back = P.timber('#6e4f38'), paint('#8a6b4a', True)
    m.box((-1.5, -0.05, 0.75), (1.5, 0, 2.3), back)
    for lo, hi, g in (((-1.58, -0.09, 0.68), (1.58, 0, 0.77), 'X'), ((-1.58, -0.09, 2.28), (1.58, 0, 2.38), 'X'), ((-1.58, -0.09, 0.77), (-1.49, 0, 2.28), 'Z'), ((1.49, -0.09, 0.77), (1.58, 0, 2.28), 'Z')):
        m.box(lo, hi, wood[g])
    sheet = [paint(c) for c in ('#e4dbc2', '#d9cca8', '#cdbd95')]
    ink, red, pin = paint('#2d2824'), paint('#a8322a'), paint('#5a5550')
    k = 0
    for row in range(3):
        x = -1.38
        while x < 1.2:
            w, h = rnd.uniform(0.24, 0.38), rnd.uniform(0.34, 0.46)
            if rnd.random() < 0.12:
                x += w
                continue
            z, y = 2.2 - 0.48 * row - h + rnd.uniform(-0.03, 0.03), -0.056 - 0.006 * (k % 3)
            M = T(x + w / 2, y, z + h / 2) @ turn(rnd.uniform(-4, 4), 'Y')
            grave = k % 5 == 2
            if grave:
                quad(m, [(-w / 2 - 0.018, 0.002, -h / 2 - 0.018), (w / 2 + 0.018, 0.002, -h / 2 - 0.018), (w / 2 + 0.018, 0.002, h / 2 + 0.018), (-w / 2 - 0.018, 0.002, h / 2 + 0.018)], red, (0, -1, 0), M)
            curl = 0.0 if k % 3 else 0.035
            quad(m, [(-w / 2, -0.002 - curl, -h / 2), (w / 2, -0.002, -h / 2), (w / 2, -0.002, h / 2), (-w / 2, -0.002, h / 2)], sheet[k % 3], (0, -1, 0), M)
            write(m, rnd, -w * 0.36, w * 0.38, -h * 0.16, h * 0.4, 3, ink, M @ T(0, -0.009 - curl * 0.6, 0))
            s = 0.03
            quad(m, [(w * 0.2 - s, -0.012, -h * 0.34 - s), (w * 0.2 + s, -0.012, -h * 0.34 - s), (w * 0.2 + s, -0.012, -h * 0.34 + s), (w * 0.2 - s, -0.012, -h * 0.34 + s)], red, (0, -1, 0), M)
            m.lathe([(0.011, 0), (0.008, 0.012), (0, 0.014)], pin, n=5, M=M @ T(0, -0.003, h * 0.45) @ turn(90, 'X'))
            x, k = x + w + rnd.uniform(-0.03, 0.05), k + 1
    m.box((-1.4, -0.12, 0.56), (1.4, -0.07, 0.61), wood['X'])
    for j in range(16):
        x = -1.3 + 0.173 * j
        m.box((x - 0.008, -0.145, 0.585), (x + 0.008, -0.12, 0.6), pin)
        if j not in (2, 3, 7, 11, 14):
            m.box((x - 0.035, -0.142, 0.42), (x + 0.035, -0.132, 0.58), paint('#6b6a68', True))
            m.box((x - 0.012, -0.146, 0.46), (x + 0.012, -0.142, 0.53), paint('#c9a35a'))


# -- the hunter's hut ------------------------------------------------------------------------------------------------------

def _pelt(m, M, w, h, fur, inn, tail):
    """A skin hung by its upper edge: neck, four legs, and a tail if it had a long one."""
    pts = [(-0.18, 0), (0.18, 0), (0.24, -0.1), (0.5, -0.06), (0.56, -0.2), (0.38, -0.3), (0.34, -0.62), (0.52, -0.84), (0.44, -0.96), (0.22, -0.84), (0.06, -0.92), (-0.06, -0.92), (-0.22, -0.84), (-0.44, -0.96), (-0.52, -0.84), (-0.34, -0.62), (-0.38, -0.3), (-0.56, -0.2), (-0.5, -0.06), (-0.24, -0.1)]
    v = [(x * w, -0.03 - 0.05 * math.cos(3.1 * x) - 0.03 * (-z), z * h) for x, z in pts]
    c = [(0, -0.1, -0.2 * h), (0, -0.12, -0.55 * h), (0, -0.1, -0.8 * h)]
    n = len(v)
    def f(i):
        z = pts[i][1]
        return n if z > -0.38 else n + 1 if z > -0.7 else n + 2
    faces = [(i, (i + 1) % n, f(i)) for i in range(n)] + [(n, 6, n + 1), (n, n + 1, 16), (n + 1, 7, n + 2), (n + 1, n + 2, 15)]
    v += c
    keep = [q for q in faces if len(set(q)) == 3]
    m.add(v, keep, fur, smooth=False, M=M, hint=M.to_3x3() @ Vector((0, -1, 0)))
    m.add([(x, y + 0.012, z) for x, y, z in v], keep, inn, smooth=False, M=M, hint=M.to_3x3() @ Vector((0, 1, 0)))
    if tail:
        m.tube([(M @ Vector((0, -0.1, -0.9 * h)), 0.03), (M @ Vector((0.03, -0.1, -1.08 * h)), 0.05), (M @ Vector((0.0, -0.08, -1.24 * h)), 0.012)], fur, n=6, cap_end=True)


def pelt_rack(m, rnd):
    """A drying frame that stands on its own feet, three skins on its rail: a grey one with a tail, a red one, a big brown one."""
    wood, cord = P.timber('#6a5039'), paint('#a08a5e')
    for x in (-1.25, 1.25):
        for s in (-1, 1):
            m.strut((x, s * 0.34, 0), (x, s * 0.02, 1.84), 0.06, 0.06, wood['Z'])
        m.box((x - 0.025, -0.24, 0.5), (x + 0.025, 0.24, 0.55), wood['Y'])
    P.pole(m, (-1.4, 0, 1.78), (1.4, 0, 1.78), 0.035, wood['X'])
    inn = paint('#c7ab86', True)
    for x, w, h, c, tail in ((-0.85, 0.66, 0.95, '#77736c', True), (-0.1, 0.56, 0.8, '#a0562f', True), (0.72, 0.92, 1.25, '#5b4331', False)):
        fur = P.flat(c, name='lpFur' + c[1:], scale=9, depth=0.3, bands=True)
        for s in (-1, 1):
            m.strut((x + s * 0.13 * w, 0, 1.8), (x + s * 0.15 * w, -0.06, 1.66), 0.012, 0.012, cord)
        _pelt(m, T(x, 0, 1.68), w, h, fur, inn, tail)


def bow_rack(m, rnd):
    """Three bows on pegs, one over the other on a board for the wall, unstrung but the last; a quiver hangs beside them, and arrows lie across the top."""
    wood, dark, horn, string = P.timber('#6e4f38'), paint('#4a3426', True), paint('#b09a70', True), paint('#d8cfb8')
    for x in (-0.55, 0.55):
        m.box((x - 0.05, -0.03, 0.8), (x + 0.05, 0, 2.0), wood['Z'])
    for k, (z, tone, bend) in enumerate(((1.02, dark, 0.13), (1.36, horn, 0.2), (1.7, dark, 0.26))):
        for x in (-0.55, 0.55):
            m.box((x - 0.018, -0.16, z - 0.06 + bend * 0.25), (x + 0.018, 0, z - 0.025 + bend * 0.25), wood['Y'])
        pts = [(Vector((0.82 * t, -0.09 - 0.01 * k, z + bend * (1 - t * t) * 0.9 + (0.06 * max(0, abs(t) - 0.8) * 5))), 0.022 * (1 - 0.5 * abs(t))) for t in (-1, -0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85, 1)]
        m.tube(pts, tone, n=5, cap_start=True, cap_end=True)
        m.lathe([(0.026, -0.07), (0.03, 0), (0.026, 0.07)], paint('#8f3328'), n=7, M=T(0, pts[4][0].y, pts[4][0].z) @ turn(90, 'Y'))
        if k == 2:
            m.strut(pts[0][0], pts[-1][0], 0.006, 0.006, string)
    leather, M = paint('#7a5236', True), T(0.98, -0.1, 1.08) @ turn(-9, 'Y')
    m.lathe([(0, 0), (0.07, 0.0), (0.085, 0.62), (0.07, 0.62), (0.06, 0.5), (0, 0.5)], leather, n=9, M=M)
    for k in range(6):
        x, y = 0.045 * math.cos(k * 1.05), 0.045 * math.sin(k * 1.05)
        p, q = M @ Vector((x, y, 0.5)), M @ Vector((x * 1.5, y * 1.5, 0.84 + 0.02 * (k % 3)))
        m.strut(p, q, 0.011, 0.011, wood['Z'])
        both(m, [q, q + Vector((0.03, 0, -0.03)), q + Vector((0.03, 0, -0.12)), q + Vector((0, 0, -0.14)), q + Vector((-0.03, 0, -0.12)), q + Vector((-0.03, 0, -0.03))], [(0, 1, 2, 3, 4, 5)], paint(('#e2dccb', '#8f3328')[k % 2]))
    m.strut((0.98, -0.02, 1.95), M @ Vector((0, 0, 0.6)), 0.014, 0.01, leather)


def trap_wall(m, rnd):
    """Traps on a board for the wall: two iron jaws, shut; snares of wire in loops; a wicker drop-basket; a mallet."""
    wood, iron, wire, wick = P.timber('#6e4f38'), paint('#55504a', True), paint('#8d8678'), paint('#a98d56', True)
    m.box((-0.95, -0.035, 1.72), (0.95, 0, 1.86), wood['X'])
    for x in (-0.75, -0.3, 0.1, 0.4, 0.78):
        m.box((x - 0.014, -0.12, 1.77), (x + 0.014, -0.03, 1.8), wood['Y'])
    for x in (-0.75, -0.3):
        m.tube([(Vector((x + 0.01 * (k % 2), -0.09, 1.78 - 0.05 * k)), 0.012) for k in range(6)], iron, n=4)
        for s in (-1, 1):
            arc = [Vector((x + 0.17 * math.cos(a), -0.08 - s * 0.018, 1.33 + 0.17 * math.sin(a))) for a in (math.pi * j / 9 for j in range(10))]
            m.tube([(p, 0.012) for p in arc], iron, n=4, cap_start=True, cap_end=True)
            for j in range(1, 9):
                p = arc[j]
                m.lathe([(0.016, 0), (0, 0.05)], iron, n=3, smooth=False, M=T(p.x, p.y, p.z) @ turn(90 - 20 * j, 'Y') @ turn(s * 14, 'X') @ turn(0))
        m.box((x - 0.22, -0.11, 1.29), (x + 0.22, -0.05, 1.335), iron)
        m.lathe([(0, 0), (0.06, 0), (0.06, 0.012), (0, 0.012)], iron, n=8, M=T(x, -0.11, 1.24) @ turn(90, 'X'), smooth=False)
    for k in range(3):
        r = 0.12 + 0.03 * k
        m.tube([(Vector((0.1 + 0.02 * k + r * math.sin(a), -0.07 - 0.02 * k, 1.78 - r + r * math.cos(a))), 0.006) for a in (math.tau * j / 14 for j in range(15))], wire, n=3)
    M = T(0.42, -0.2, 1.62) @ turn(180, 'X')
    m.lathe([(0.05, 0), (0.15, 0.06), (0.19, 0.24), (0.2, 0.42)], wick, n=10, M=M, smooth=False)
    m.lathe([(0.2, 0.415), (0.14, 0.06), (0, 0.04)], paint('#3a3022'), n=10, M=M, hint=(0, 0, -1))
    for z in (0.1, 0.22, 0.34):
        m.lathe([(0.168 + 0.1 * z, z - 0.012), (0.18 + 0.1 * z, z), (0.17 + 0.1 * z, z + 0.012)], paint('#7d6538'), n=10, M=M)
    m.strut((0.78, -0.08, 1.8), (0.8, -0.08, 1.38), 0.03, 0.03, wood['Z'])
    m.box((0.7, -0.14, 1.3), (0.9, -0.02, 1.42), wood['X'])


# -- Cinderforge: what the fire left on a wall ---------------------------------------------------------------------------

def soot(m, rnd, which='a'):
    """Scorch for a wall that stands: soot in tongues, black at the heart and brown at the edge, and boards burnt through. `a` a tall tongue from the
    ground; `b` round a door one and a fifth wide; `c` low along the foot of a wall, with ash and a burnt beam."""
    tone = [P.flat(c, name='lpSoot' + c[1:], bands=True) for c in ('#5a4536', '#3b2f28', '#1f1b19')]
    def tongue(x, w, z0, z1, y, mat):
        n, left, right = 6, [], []
        for k in range(n + 1):
            t = k / n
            half = w / 2 * (1 - t) ** 0.55 * (1 + 0.16 * math.sin(5 * t + x * 3)) if k < n else 0.01
            o = x + 0.08 * math.sin(4 * t + 2 * x) * t
            left.append((o - half, y, z0 + (z1 - z0) * t))
            right.append((o + half, y, z0 + (z1 - z0) * t))
        m.add(left + right, [(k, n + 1 + k, n + 2 + k, k + 1) for k in range(n)], mat, smooth=False, hint=(0, -1, 0))
    def fire(x, w, z0, z1):
        for layer, (q, y) in enumerate(((1.0, -0.006), (0.74, -0.014), (0.46, -0.022))):
            for s in (-0.3, 0.32, 0):
                tongue(x + s * w * q, w * q * (0.62 if s else 0.8), z0, z0 + (z1 - z0) * q * (rnd.uniform(0.7, 0.86) if s else 1) ** 1, y - 0.0015 * (3 * (s > 0) + (s == 0) * 1.5), tone[layer])
    def char(x0, z0, x1, z1, w=0.13):
        m.strut((x0, -0.05, z0), (x1, -0.06, z1), w, 0.035, paint('#2a2421', True))
    if which == 'a':
        fire(0, 1.9, 0, 2.75)
        char(-0.7, 0.9, 0.25, 1.15)
        char(-0.4, 1.5, 0.62, 1.38)
    elif which == 'b':
        for s in (-1, 1):
            fire(s * 0.92, 0.6, 0, 2.2)
        for x, top in ((-0.55, 3.0), (0, 3.3), (0.5, 2.9)):
            fire(x, 0.8, 2.12, top)
        m.box((-0.68, -0.1, 2.06), (0.5, -0.03, 2.18), paint('#2a2421', True), M=T() @ turn(2, 'Y'))
    else:
        for x, top in ((-1.6, 0.7), (-0.8, 1.15), (0.1, 0.9), (0.95, 1.3), (1.7, 0.6)):
            fire(x, 1.1, 0, top)
        m.strut((-1.3, -0.5, 0.08), (0.7, -0.22, 0.5), 0.19, 0.17, paint('#2a2421', True))
        for k in range(7):
            x = -1.5 + 0.5 * k
            lump(m, rnd, (x, -0.28 - 0.14 * (k % 2), 0.0), (0.34, 0.24, 0.1), paint(('#6d6660', '#3b2f28')[k % 2], True))


# -- Kunlun: pale steps --------------------------------------------------------------------------------------------------

def pale_step(m, rnd, broad=False):
    """One step of pale stone that comes straight out of the rock: zero is the middle of its top, the rock is at +y. `broad`: every sixth, to rest on."""
    pale, under = P.flat('#d6d9d4', name='lpPale', bands=True), P.flat('#a9afae', name='lpPaleUnder', bands=True)
    w, d = (1.3, 0.8) if broad else (0.85, 0.5)
    v = [(-w, -d, 0), (w, -d, 0), (w * 0.97, d, 0), (-w * 0.97, d, 0), (-w * 0.93, -d + 0.06, -0.15), (w * 0.93, -d + 0.06, -0.15), (w * 0.8, d, -0.46), (-w * 0.8, d, -0.46)]
    m.add(v, [(0, 1, 2, 3)], pale, smooth=False, hint=(0, 0, 1))
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], pale, smooth=False, hint=lambda c: Vector((c.x if abs(c.x) > 0.3 else 0, -0.3 if abs(c.x) < 0.3 else 0, 0)))
    m.add(v, [(4, 5, 6, 7)], under, smooth=False, hint=(0, -0.3, -1))
    m.box((-w * 0.78, d - 0.02, -0.42), (w * 0.78, d + 0.5, -0.02), under)
    if broad:
        disc(m, 0.2, 0.006, under, n=14)
        disc(m, 0.14, 0.01, pale, n=14)


def pale_ledge(m, rnd):
    """The ledge the steps go to: five metres of the same pale stone, its outer edge broken, a seat at the rock, a bowl of rain. Zero is its top."""
    pale, under, grey = P.flat('#d6d9d4', name='lpPale', bands=True), P.flat('#a9afae', name='lpPaleUnder', bands=True), P.flat('#77757c', name='lpSlab', bands=True)
    rim = [(-2.9, 1.9), (-2.8, 0.2), (-2.35, -0.9), (-1.5, -1.25), (-0.6, -1.75), (0.5, -1.6), (1.3, -1.8), (2.2, -1.1), (2.75, -0.1), (2.9, 1.9)]
    n = len(rim)
    m.add([(x, y, 0) for x, y in rim], [tuple(range(n))], pale, smooth=False, hint=(0, 0, 1))
    low = [(x * 0.9, y * 0.85 + 0.15, -0.35) for x, y in rim]
    deep = [(x * 0.5, 1.9 if i in (0, n - 1) else y * 0.3 + 1.1, -1.7 + 0.25 * math.sin(3 * i)) for i, (x, y) in enumerate(rim)]
    m.add([(x, y, 0) for x, y in rim] + low, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], pale, smooth=False, hint=lambda c: Vector((c.x, c.y - 1.5, 0)))
    m.add(low + deep, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], under, smooth=False, hint=lambda c: Vector((c.x, c.y - 2, -1.2)))
    m.add(deep, [tuple(range(n))], under, smooth=False, hint=(0, -0.3, -1))
    m.box((-1.1, 1.3, 0), (1.1, 1.9, 0.42), grey)
    m.box((-1.2, 1.22, 0.42), (1.2, 1.9, 0.5), pale)
    m.lathe([(0.2, 0), (0.26, 0.2), (0.24, 0.22), (0.16, 0.12)], grey, n=10, M=T(-1.9, 1.1))
    disc(m, 0.19, 0.16, WATER(), n=10, x=-1.9, y=1.1)


# -- the Battlefield: two hosts of straw ------------------------------------------------------------------------------------

HOSTS = {'red': ('#a3322a', '#d9b45a'), 'blue': ('#2f5276', '#d6d3c6')}


def straw_one(m, M, k, lod, rnd, side):
    """One straw soldier in his side's colour: a tabard, a band round his head, a stick for a spear; every fifth one has a flag at his back."""
    WS.straw_man(m, M, k, lod, rnd)
    cloth, trim = P.flat(HOSTS[side][0], name='lpHost' + side, bands=True), paint(HOSTS[side][1])
    for s in (-1, 1):
        y = s * 0.168
        v = [(-0.19, y * 0.85, 1.38), (0.19, y * 0.85, 1.38), (0.215, y, 1.0), (0.23, y * 1.12, 0.52 + 0.04 * ((k * 3) % 4)), (0.0, y * 1.2, 0.46), (-0.23, y * 1.12, 0.5 + 0.03 * (k % 3)), (-0.215, y, 1.0)]
        both(m, [M @ Vector(p) for p in v], [(0, 1, 2, 6), (6, 2, 3, 4, 5)], cloth)
        if lod < 2:
            quad(m, [(-0.2, y * 1.16, 0.66), (0.2, y * 1.16, 0.66), (0.2, y * 1.14, 0.72), (-0.2, y * 1.14, 0.72)], trim, M.to_3x3() @ Vector((0, s, 0)), M)
    m.lathe([(0.118, 1.64), (0.126, 1.665), (0.116, 1.7)], cloth, n=8 if lod == 0 else 5, M=M)
    m.strut(M @ Vector((0.5, -0.03, 0.05)), M @ Vector((0.5, -0.03, 2.0 + 0.06 * (k % 3))), 0.03, 0.03, P.timber('#6a5039')['Z'])
    if k % 5 == 0:
        m.strut(M @ Vector((0, 0.14, 0.9)), M @ Vector((0, 0.16, 2.5)), 0.03, 0.03, P.timber('#6a5039')['Z'])
        both(m, [M @ Vector(p) for p in ((0, 0.16, 2.46), (0.5, 0.19, 2.42), (0.38, 0.14, 2.2), (0.52, 0.2, 1.98), (0, 0.16, 2.0))], [(0, 1, 2), (0, 2, 4), (2, 3, 4)], cloth)


def straw_host(spec, lod=0):
    """Fourteen metres of one host, ten in a row, looking to -y."""
    import random
    m, rnd, cols = kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    for k in range(10):
        x = -6.3 + 1.4 * k
        straw_one(m, T(x, rnd.uniform(-0.12, 0.12)) @ turn(rnd.uniform(-8, 8)) @ turn(rnd.uniform(-4, 4), 'Y'), k, lod, rnd, spec['side'])
        cols.append(((x - 0.2, -0.2, 0), (x + 0.2, 0.2, 1.7)))
    return L._out(m, cols, 2.5)


# -- Red Dust: the saints, each on its own -------------------------------------------------------------------------------------

def saint(m, rnd, which):
    """One of the three clay saints on a foot of its own, so that it can stand elsewhere the next time one looks."""
    wide, h, tone = {'fat': (1.38, 1.62, '#b07a58'), 'thin': (0.76, 1.98, '#a56d4a'), 'mild': (0.95, 1.75, '#bd8a68')}[which]
    clay = P.flat(tone, name='saint' + tone[1:], bands=True)
    m.lathe([(0.52, -0.05), (0.52, 0.1), (0.47, 0.14), (0, 0.14)], P.flat('#94684a', name='lpSaintFoot', bands=True), n=12, smooth=False)
    TL.robed(m, T(0, 0, 0.14), h, clay, wide=wide)
    if which == 'mild':
        P.ball(m, (0, 0.07, 0.14 + 1.62), 0.13, clay, n=8, rings=5, squash=(1.15, 0.8, 1))


# -- Cloudpiercer: the monastery's hall -------------------------------------------------------------------------------------------

def ruined_hall(spec, lod=0):
    """The monastery's great hall as the years left it: the terrace whole, half its posts, the back wall, and roof over one end only; the rest of the roof
    lies where the monks sat. In the middle the bronze bell, which came down through the floor, mouth in the rubble."""
    import random
    look, S, m, rnd, cols = L._look(), L.Stones(), kit.Model(L._name(spec, lod)), random.Random(spec['seed']), []
    look.tile, look.wall, grey = '#59605f', P.flat('#9a9488', name='lpOldWash', bands=True), P.timber('#6b6157')
    look.frame = grey
    g, hx, hy, h = 1.0, 8.4, 4.8, 4.2
    L._terrace(m, S, 20.0, 13.4, g, cols, lod, z0=-1.2)
    L._stair(m, S, 0, -6.7, 4.4, g, lod, cols)
    xs, roofed = [-hx + 2.8 * k for k in range(7)], 2
    broken = {(3, -1): 2.3, (4, -1): 0.9, (5, -1): 3.1, (6, -1): 1.5, (4, 1): 3.0, (6, 1): 2.2}
    for i, x in enumerate(xs):
        for s in (-1, 1):
            top = h if (i, s) not in broken else broken[i, s]
            m.lathe([(0.34, g), (0.34, g + 0.18), (0.24, g + 0.22)], S.dressed, n=8 if lod < 2 else 5, M=T(x, s * hy), smooth=False)
            m.lathe([(0.2, g + 0.2), (0.19, g + top)] + ([(0.07, g + top + 0.28), (0, g + top + 0.1)] if top < h else []), grey['Z'], n=8 if lod == 0 else 5, M=T(x, s * hy))
            cols.append(((x - 0.25, s * hy - 0.25, g), (x + 0.25, s * hy + 0.25, g + top)))
    for x0, x1, top in ((-hx, -2.8, h), (-2.8, 0.4, 3.1), (0.4, 2.8, 2.0), (2.8, 5.0, 2.7), (6.4, hx, 1.3)):  # the back wall steps down
        lo, hi = (x0, hy - 0.16, g), (x1, hy + 0.16, g + top)
        m.box(lo, hi, look.wall, skip=('bottom',))
        cols.append((lo, hi))
    lo, hi = (-hx - 0.16, -hy, g), (-hx + 0.16, hy, g + h)
    m.box(lo, hi, look.wall, skip=('bottom',))
    cols.append((lo, hi))
    for s in (-1, 1):
        m.box((-hx - 0.7, s * hy - 0.16, g + h), (xs[roofed] + 0.9, s * hy + 0.16, g + h + 0.32), grey['X'])
    ry, rise = hy + 1.2, 0.62 * (hy + 1.2) + 0.2
    eave = P.eave_for(g + h + 0.32, hy, ry, rise)
    half = (xs[roofed] + hx) / 2 + 0.6
    mid = (xs[roofed] - hx) / 2
    under = P.roof(m, (half, ry), (half, 0), eave, eave + rise, look.roof(1, False), sides='FB', at=(mid, 0), lift=0.0, cover='courses', courses=1, horns=False, ornate=False)
    P.gable(m, -hx, hy, g + h + 0.3, under, look.wall, wood=grey if lod == 0 else None, face=-1)
    cols.append(((mid - half, -ry, eave), (mid + half, ry, eave + rise - 1)))
    for k in range(4 if lod < 2 else 1):  # rafters that hold nothing any more
        x = xs[roofed] + 1.3 + 0.8 * k
        long = (0.95, 0.7, 0.42, 0.2)[k]
        ridge = Vector((x, 0, eave + rise - 0.25))
        m.strut(ridge, ridge.lerp(Vector((x, hy, g + h + 0.3)), long), 0.14, 0.14, grey['Y'])
    m.strut((mid, 0, eave + rise - 0.25), (xs[roofed] + 4.0, 0, eave + rise - 0.4), 0.22, 0.22, grey['X'])
    for k in range((9, 6, 3)[lod]):  # the roof, where it fell
        x, y = 1.2 + 6.4 * rnd.random(), rnd.uniform(-3.4, 3.4)
        if abs(x - 2.4) < 1.5 and abs(y + 0.4) < 1.6:
            x += 2.6
        lump(m, rnd, (x, y, g), (rnd.uniform(0.7, 1.3), rnd.uniform(0.6, 1.0), rnd.uniform(0.25, 0.5)), P.flat('#59605f', name='lpTileHeap', bands=True) if k % 3 else S.face)
        a = rnd.uniform(0, 3)
        m.strut((x - 1.3 * math.cos(a), y - 1.3 * math.sin(a), g + 0.15), (x + 1.5 * math.cos(a), y + 1.5 * math.sin(a), g + rnd.uniform(0.4, 1.3)), 0.2, 0.2, grey['X'])
        cols.append(((x - 0.7, y - 0.6, g), (x + 0.7, y + 0.6, g + 0.4)))
    bronze = P.flat('#5d7366', name='lpBellGreen', bands=True)
    M = T(2.4, -0.4, g + 0.1) @ turn(17, 'Y') @ turn(8, 'X')
    m.lathe([(1.0, -0.3), (0.98, 0.1), (0.86, 0.5), (0.8, 1.3), (0.66, 1.72), (0.3, 1.95), (0, 2.0)], bronze, n=(18, 12, 8)[lod], M=M)
    if lod < 2:
        for z, r in ((0.3, 0.94), (0.75, 0.86), (1.45, 0.79)):
            m.lathe([(r, z - 0.05), (r + 0.045, z), (r - 0.01, z + 0.05)], bronze, n=18, M=M)
        m.tube([(M @ Vector((-0.2, 0, 1.95)), 0.06), (M @ Vector((-0.16, 0, 2.25)), 0.07), (M @ Vector((0.16, 0, 2.25)), 0.07), (M @ Vector((0.2, 0, 1.95)), 0.06)], bronze, n=6)
        for k in range(11):
            a = math.tau * k / 11
            lump(m, rnd, (2.4 + 1.15 * math.cos(a), -0.4 + 1.1 * math.sin(a), g), (0.3, 0.26, 0.2), S.face)
        moss = P.flat('#6f7d4c', name='lpHallMoss', bands=True)
        for k in range(16):
            i = k % 7
            lump(m, rnd, (rnd.uniform(-9, 9), rnd.choice((-6.0, 5.9, -5.5)) + rnd.uniform(-0.3, 0.3), g), (rnd.uniform(0.3, 0.8), 0.3, 0.07), moss, n=7, rings=2)
        for x0, x1, top in ((-2.6, 0.3, 3.1), (0.5, 2.7, 2.0), (2.9, 4.9, 2.7)):
            lump(m, rnd, ((x0 + x1) / 2, hy, g + top), ((x1 - x0) * 0.42, 0.22, 0.13), moss, n=8, rings=2)
    cols.append(((1.5, -1.3, g), (3.3, 0.5, g + 1.9)))
    return L._out(m, cols, eave + rise)


# -- leaves for the towns' gates --------------------------------------------------------------------------------------------------

def gate_leaf(m, rnd, side=1, black=False):
    """One leaf of a town's gate, shut: zero is the hinge's foot, the leaf runs to +x (`side` 1) or -x (-1), its front looks to -y. Two of them leave a way
    of 2.6 m between them. Under the arch of cityGateGrand and redGate their tops follow the arch; `black`: the iron leaves of cinderGate, straight above."""
    long, planks = (2.25, 5) if black else (3.42, 7)
    wood = P.timber('#332e2c' if black else P.RED_DARK)
    iron, knob = paint('#57524d' if black else '#3a3532', True), paint('#8a7f70' if black else '#c39a45', True)
    high = (lambda x: 6.0) if black else (lambda x: 2.4 + math.sqrt(25 - (4.72 - x) ** 2) - 0.12)
    w = long / planks
    X = lambda a, b: (min(side * a, side * b), max(side * a, side * b))
    for k in range(planks):
        a, b = X(k * w + 0.006, (k + 1) * w - 0.006)
        za, zb = (high(k * w), high((k + 1) * w))[::side]
        v = [(x, y, z) for x, t in ((a, za), (b, zb)) for y in (-0.07, 0.07) for z in (0.06, t)]
        o = Vector(((a + b) / 2, 0, (za + 0.06) / 2))
        m.add(v, [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (1, 3, 7, 5), (0, 2, 6, 4)], wood['Z'], smooth=False, hint=lambda c, o=o: Vector(((c.x - o.x) * 9, (c.y - o.y) * 9, (c.z - o.z) * 0.02 if 0.1 < c.z < min(za, zb) - 0.3 else (c.z - o.z))))
    low = high(0.0) - 0.2
    for z in (0.45, 2.3) + ((4.2, 5.6) if black else (3.0,)):
        a, b = X(0.0, long)
        m.box((a, -0.1, z), (b, 0.11, z + 0.2), iron)
    if not black:
        a, b = X(1.5, long)
        m.box((a, -0.1, 4.9), (b, 0.11, 5.1), iron)
    m.strut((side * 0.15, 0.1, 0.7), (side * (long - 0.15), 0.1, 2.3), 0.14, 0.1, wood['X'])
    m.lathe([(0.1, 0.0), (0.1, low + 0.2)], iron, n=8, M=T(0, 0.02, 0), smooth=True)
    for z in [0.55, 2.4] + ([4.3] if black else [3.1]):
        for k in range(planks):
            m.lathe([(0.055, 0), (0.05, 0.03), (0, 0.055)], knob, n=7, M=T(side * (k + 0.5) * w, -0.1, z) @ turn(90, 'X'))
    for row in range(3):  # bosses
        for k in range(1, planks):
            z = 1.0 + 0.42 * row
            m.lathe([(0.075, 0), (0.06, 0.04), (0, 0.07)], knob, n=8, M=T(side * k * w, -0.07, z) @ turn(90, 'X'))
    x = side * (long - 0.3)
    m.tube([(Vector((x + 0.13 * math.sin(a), -0.13, 1.35 - 0.0 + 0.13 * math.cos(a))), 0.02) for a in (math.tau * k / 12 for k in range(13))], knob, n=5)


B = lambda lo, hi: [(lo, hi)]
SMALL = [
    ('gateLeafA', gate_leaf, 3.5, 0.3, [((0, -0.1, 0), (3.42, 0.1, 5.5))]), ('gateLeafB', lambda m, r: gate_leaf(m, r, -1), 3.5, 0.3, [((-3.42, -0.1, 0), (0, 0.1, 5.5))]),
    ('cinderLeafA', lambda m, r: gate_leaf(m, r, 1, True), 2.4, 0.3, [((0, -0.1, 0), (2.25, 0.1, 6.0))]), ('cinderLeafB', lambda m, r: gate_leaf(m, r, -1, True), 2.4, 0.3, [((-2.25, -0.1, 0), (0, 0.1, 6.0))]),
    ('bathBasin', bath_basin, 4.2, 3.2, B((-1.64, -1.19, 0), (1.64, 1.19, 0.72))), ('noticeWall', notice_wall, 3.2, 0.3, []),
    ('peltRack', pelt_rack, 2.9, 0.8, B((-1.35, -0.3, 0), (1.35, 0.3, 1.8))), ('bowRack', bow_rack, 2.1, 0.4, []), ('trapWall', trap_wall, 2.0, 0.5, []),
    ('sootWallA', lambda m, r: soot(m, r, 'a'), 2.4, 0.2, []), ('sootWallB', lambda m, r: soot(m, r, 'b'), 2.7, 0.2, []), ('sootWallC', lambda m, r: soot(m, r, 'c'), 4.6, 0.8, []),
    ('paleStep', pale_step, 1.7, 1.5, B((-0.84, -0.5, -0.3), (0.84, 0.5, 0))), ('paleStepBroad', lambda m, r: pale_step(m, r, True), 2.6, 2.1, B((-1.29, -0.8, -0.3), (1.29, 0.8, 0))),
    ('paleLedge', pale_ledge, 5.8, 3.8, [((-2.8, -0.9, -0.4), (2.8, 1.9, 0)), ((-1.5, -1.5, -0.4), (1.6, -0.9, 0)), ((-1.2, 1.22, 0), (1.2, 1.9, 0.5))]),
    ('strawSoldierRed', lambda m, r: straw_one(m, T(), 3, 0, r, 'red'), 1.2, 0.5, B((-0.2, -0.2, 0), (0.2, 0.2, 1.7))), ('strawSoldierBlue', lambda m, r: straw_one(m, T(), 2, 0, r, 'blue'), 1.2, 0.5, B((-0.2, -0.2, 0), (0.2, 0.2, 1.7))),
    ('claySaintFat', lambda m, r: saint(m, r, 'fat'), 1.1, 1.1, B((-0.5, -0.5, 0), (0.5, 0.5, 1.8))), ('claySaintThin', lambda m, r: saint(m, r, 'thin'), 1.1, 1.1, B((-0.5, -0.5, 0), (0.5, 0.5, 2.1))),
    ('claySaintMild', lambda m, r: saint(m, r, 'mild'), 1.1, 1.1, B((-0.5, -0.5, 0), (0.5, 0.5, 1.9))),
]
BUILDINGS = [('strawRankRed', 14.0, 1.0, {'land': 'lpHost', 'side': 'red'}), ('strawRankBlue', 14.0, 1.0, {'land': 'lpHost', 'side': 'blue'}), ('ruinedMonkHall', 21.0, 15.5, {'land': 'lpMonkHall'})]
L.RECIPES.update({'lpHost': straw_host, 'lpMonkHall': ruined_hall})
