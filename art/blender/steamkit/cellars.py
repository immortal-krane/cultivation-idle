"""Three rooms the owner said yes to on 29 December (unity/out/handover/world-overhaul/prep/SIX-YES.md), and the ways into two of them, a set of its
own (`--set cellars`): the hall in the hollow tree (Venom Jungle, card c74), the cells under Red Dust City's discipline house (c74) and the round
room under Soul Valley's Inward Circle (c75). It needs underparts.py, which came with the sixteen lands.

  cavernHollowTree  a hall as wide as a courtyard in the root crown of the hollow tree, dry, with a gallery round its wall and empty comb overhead
  cavernCells       a vaulted passage with three cells a side; the first on the left has boards, a chalk line and the rules on its wall
  cavernCircle      a round room in jade rock: thirteen low stones about a still pool, all of them facing in
  cellStair         a brick head with a dark arched door, its back to a wall
  circleStair       a round kerb with thirteen notches and steps going down into the dark; circleStairShut the plain turf over it

The way in is at the origin and leads to +y. Nothing in them can be taken and nothing makes anyone stronger.
"""
import math
import random

from mathutils import Matrix, Vector

import caves
import caverns
import country as C
import kit
import kits
import parts as P
from caves import mat, rockwall
from cave_parts import I, flight, hew, loose, oil_lamp

UP = Vector((0, 0, 1))
caves.OWN.setdefault('strawOld', ('#a08a55', 9, 0.2))


def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def turn(deg, axis='Z'):
    return Matrix.Rotation(math.radians(deg), 4, axis)


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='cl' + tag + hexcol.lstrip('#'), bands=bands)


def quad(m, pts, stuff, look):
    m.add([tuple(p) for p in pts], [tuple(range(len(pts)))], stuff, smooth=False, hint=look)


# -- Venom Jungle: the hall in the hollow tree ----------------------------------------------------------------------------------------------

TREE = (0.0, 26.0, -3.0)  # the hall's middle, on its floor


def _root(m, pts, r0, r1, stuff, n=8):
    ends = len(pts) - 1
    m.tube([(Vector(p), r0 + (r1 - r0) * k / ends) for k, p in enumerate(pts)], stuff, n=n, cap_start=True, cap_end=True)


def _ring(r, z, a0, a1, z0=None, step=12):
    """Points round the hall from one bearing to another (0 is +x, 90 +y), climbing from `z0` to `z` if that is given."""
    n = max(2, round(abs(a1 - a0) / step))
    at = lambda k: math.radians(a0 + (a1 - a0) * k / n)
    return [(TREE[0] + r * math.cos(at(k)), TREE[1] + r * math.sin(at(k)), z if z0 is None else z0 + (z - z0) * k / n) for k in range(n + 1)]


def _comb(m, rnd, x, y, top, levels, r):
    """Old comb hung from the wood: papery plates one under the other, as wide as a cart, the cells open below and all of them empty."""
    gold, brown, hole = paint('Comb', '#b48a42', True), paint('CombOld', '#8f6a34', True), paint('CombHole', '#2a2017')
    z = top - 0.5
    m.lathe([(0.12, top - z + 0.6), (0.2, 0.2), (0.42, 0)], brown, n=7, smooth=False, M=T(x, y, z))
    for k in range(levels):
        w = r * (1 - 0.13 * abs(k - 1)) * rnd.uniform(0.94, 1.05)
        q = (x + rnd.uniform(-0.12, 0.12), y + rnd.uniform(-0.12, 0.12))
        m.lathe([(0, 0.02), (w * 0.72, 0), (w, -0.1), (w * 0.97, -0.2), (0, -0.2)], (gold, brown)[k % 2], n=13, smooth=False, M=T(*q, z) @ turn(29 * k) @ Matrix.Diagonal((1, 0.86, 1, 1)))
        if k == levels - 1:  # one sees into the lowest from the floor
            s = w / 4.6
            for i in range(-4, 5):
                for j in range(-4, 5):
                    u, v = (i + 0.5 * (j % 2)) * s * 1.05, j * s * 0.9
                    if math.hypot(u, v / 0.86) < w * 0.84:
                        m.add([(q[0] + u + s * 0.42 * math.cos(math.pi * (b + 0.5) / 3), q[1] + v + s * 0.42 * math.sin(math.pi * (b + 0.5) / 3), z - 0.206) for b in range(6)], [tuple(range(6))], hole, smooth=False, hint=(0, 0, -1))
        for b in range(3):  # the stalks between two plates
            a = 2.1 * b + k
            m.box((q[0] + 0.3 * w * math.cos(a) - 0.04, q[1] + 0.3 * w * math.sin(a) - 0.04, z - 0.44), (q[0] + 0.3 * w * math.cos(a) + 0.04, q[1] + 0.3 * w * math.sin(a) + 0.04, z - 0.18), brown) if k < levels - 1 else None
        z -= 0.42


def _resin(c, rnd, a, up, reach, n=9):
    """Beads of resin that shine, on the wall of the hall at bearing `a`."""
    d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
    p = c.reach((TREE[0], TREE[1], TREE[2] + up), d, 16)
    side, amber = Vector((-d.y, d.x, 0)), mat('lanternPaperffcf7a')
    for k in range(n):
        q = p + side * rnd.uniform(-0.4, 0.4) + UP * rnd.uniform(-0.55, 0.45) - d * 0.03
        q = c.reach(q - d * 1.2, d, 4.0)
        P.ball(c.m, tuple(q), rnd.uniform(0.05, 0.13), amber, n=7, rings=4, squash=(0.85, 0.85, 1.4))
    c.light(*(p - d * 0.9), reach)


def hollow_tree(c):
    """In the root crown: a ramp of worn heartwood down into a round dry hall. Something large lived here, went round by the gallery, and slept in the
    corner behind the third pillar. The dead head of the tree is open, and the day falls down through it."""
    rnd, (x0, y0, z) = random.Random('hollow tree'), TREE
    c.tunnel([(0, 0, 0), (0.7, 5.0, -0.7), (-0.6, 10.0, -1.9), (0, 14.6, -3.0), (0, 17.5, -3.0)], 1.5, 2.9, 2.2)
    c.chamber(TREE, 11.0, 9.0)
    c.tunnel(_ring(11.9, z + 2.4, -22, 26, z), 1.35, 2.5, 3.0)    # the way up to the gallery, on the right as one comes in
    c.tunnel(_ring(11.9, z + 2.4, 26, 214), 1.35, 2.5, 3.0)       # the gallery
    c.tunnel(_ring(10.3, z + 5.4, 40, 150), 1.15, 2.2, 2.6)       # one above it that nobody without wings comes to
    c.shaft(2.2, 28.5, z + 6.0, 19.0, 1.25)
    c.carve(P.flat('#4c3b29', name='caveWoodFloor'), kit.painted('caveWood', '#6a5038', scale=2.2, depth=0.2))
    c.mouth(1.5, 2.9, 10.0, 2.0)
    c.daylight(0, 17)
    c.light(2.2, 28.5, z + 4.6, 12.0, day=True)
    bark, heart, fine = P.flat('#5c4f3a', name='miBark5c4f3a', bands=True), P.flat('#7c6a4e', name='miHeart7c6a4e', bands=True), paint('Fine', '#8b7a5a')
    # pillars of living wood, each root-footed, floor to roof
    for k, (a, r, s) in enumerate(((205, 6.6, 1.0), (98, 7.2, 0.85), (40, 6.4, 1.1), (-28, 6.8, 0.8))):
        x, y = x0 + r * math.cos(math.radians(a)), y0 + r * math.sin(math.radians(a))
        top = c.roof(x, y, z)
        up = lambda q, u=0.0, v=0.0: Vector((x + u, y + v, z + (top - z) * q))
        c.m.tube([(up(-0.05), 0.86 * s), (up(0.1, 0.06), 0.72 * s), (up(0.27, -0.12, 0.06), 0.56 * s), (up(0.45, -0.06, 0.14), 0.6 * s), (up(0.62, 0.12, 0.05), 0.53 * s), (up(0.8, 0.16, -0.06), 0.66 * s), (up(0.93, 0.1, -0.1), 0.98 * s), (up(1.1), 1.7 * s)],
                 heart if k % 2 else bark, n=12, cap_start=True, cap_end=True)
        for j in range(5):
            b = 0.7 * k + 2 * math.pi * j / 5
            d = Vector((math.cos(b), math.sin(b), 0))
            p = Vector((x, y, z))
            _root(c.m, [p + d * 0.35 * s + UP * 1.5 * s, p + d * 0.8 * s + UP * 0.6 * s, p + d * 1.35 * s + UP * 0.12, p + d * 1.9 * s - UP * 0.25], 0.32 * s, 0.1, heart if k % 2 else bark, 7)
        c.cols.append([x - 0.8 * s, y - 0.8 * s, z, x + 0.8 * s, y + 0.8 * s, z + 3.0])
    # the wood's own grain: swells of it down the wall on both sides of the way in
    for k in range(26):
        a = -78 + 13.2 * k
        if abs((a + 90 + 180) % 360 - 180) < 14:
            continue  # the way in
        d, low = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0)), -24 < a % 360 - (360 if a % 360 > 300 else 0) < 218
        if low:
            continue  # the gallery is there
        pts = [c.reach(Vector((x0, y0, z + h)), d, 16) for h in (8.3, 7.4, 5.6, 3.8, 2.0, 0.4)]
        pts[0] += d * 0.5  # its head is in the roof
        side = Vector((-d.y, d.x, 0)) * 0.25
        _root(c.m, [p + side * math.sin(1.9 * j + k) - d * 0.02 for j, p in enumerate(pts)] + [Vector((pts[-1].x, pts[-1].y, z - 0.25)) - d * 0.55], rnd.uniform(0.2, 0.34), 0.14, bark if k % 3 else heart, 7)
    # a living root goes up beside the ramp, and lies along the gallery's edge with gaps in it
    rail = lambda a0, a1, r, up, z1, z0=None: [Vector(p) + UP * (up + 0.09 * math.sin(2.3 * k)) for k, p in enumerate(_ring(r, z1, a0, a1, z0, 7))]
    _root(c.m, rail(-20, 34, 10.5, 0.2, z + 2.6, z), 0.24, 0.2, heart, 8)
    for q in (0.42, 0.78):  # two thinner ones grown over it, as high as a hand: nobody steps off the ramp
        _root(c.m, rail(-9, 35, 10.5, q, z + 2.55, z + 0.5), 0.13, 0.1, bark, 7)
    for p in _ring(10.5, z + 2.55, -9, 35, z + 0.5, 3):
        c.cols.append([p[0] - 0.3, p[1] - 0.32, p[2] - 0.6, p[0] + 0.3, p[1] + 0.32, p[2] + 1.0])
    for a0, a1 in ((36, 84), (97, 141), (156, 204)):
        _root(c.m, rail(a0, a1, 10.5, 0.16, z + 2.4), 0.22, 0.15, bark, 8)
        for p in rail(a0, a1, 10.5, 0, z + 2.4)[::1]:
            c.cols.append([p.x - 0.3, p.y - 0.3, z + 2.2, p.x + 0.3, p.y + 0.3, z + 2.8])
    # growth rings in the floor, worn, and the path trodden across them
    for r in (2.2, 3.5, 4.9, 8.1, 9.2):
        n = 40
        a0 = rnd.uniform(0, 6)
        pts = [Vector((x0 + r * (1 + 0.02 * math.sin(5 * t + r)) * math.cos(t), y0 + r * (1 + 0.02 * math.sin(5 * t + r)) * math.sin(t), z + 0.004)) for t in (a0 + 2 * math.pi * 0.86 * k / n for k in range(n + 1))]
        for p, q in zip(pts, pts[1:]):
            s = Vector((-(q - p).y, (q - p).x, 0)).normalized() * 0.035
            quad(c.m, (p - s, q - s, q + s, p + s), paint('Grain', '#3a2c1e'), (0, 0, 1))
    # comb
    for k, (a, r, lv, w) in enumerate(((160, 4.2, 5, 1.7), (75, 5.6, 4, 1.35), (10, 3.0, 3, 1.15), (250, 5.2, 4, 1.4))):
        x, y = x0 + r * math.cos(math.radians(a)), y0 + r * math.sin(math.radians(a))
        _comb(c.m, rnd, x, y, c.roof(x, y, z), lv, w)
    paper = paint('Comb', '#b48a42', True)
    for k in range(16):  # and scraps of it that came down
        a, r = rnd.uniform(0, 6.28), rnd.uniform(2.5, 9.0)
        c.m.lathe([(rnd.uniform(0.12, 0.3), 0.015), (0, 0.05)], paper, n=5, smooth=False, M=T(x0 + r * math.cos(a), y0 + r * math.sin(a), z) @ turn(50 * k))
    # the heap in the corner: brushwood and old leaves, trodden round, with a dent the size of what slept there
    hx, hy = x0 - 5.4, y0 + 6.6
    caverns.nest(c.m, hx, hy, z, 2.7, 74)
    leaf = [paint('Leaf', h) for h in ('#6b5a34', '#7d6a3e', '#54482c')]
    for k in range(70):
        a, r = rnd.uniform(0, 6.28), 3.4 * math.sqrt(rnd.random())
        b, s = rnd.uniform(0, 6.28), rnd.uniform(0.09, 0.17)
        p, d = Vector((hx + r * math.cos(a), hy + r * math.sin(a), z + (0.03 if r > 2.8 else 0.36 if r > 1.8 else 0.2))), Vector((math.cos(b), math.sin(b), rnd.uniform(-0.2, 0.25)))
        e = Vector((-d.y, d.x, 0)) * s * 0.45
        c.m.add([tuple(p - d * s), tuple(p + e), tuple(p + d * s), tuple(p - e)], [(0, 1, 2, 3)], leaf[k % 3], smooth=False, hint=(0, 0, 1))
    for u, v, w in ((-1.2, 0, 1.1), (0.8, 0, 1.6), (0, 1.1, 1.4), (0, -1.1, 1.4)):
        c.cols.append([hx + u - w * 0.6, hy + v - w * 0.5, z - 0.1, hx + u + w * 0.6, hy + v + w * 0.5, z + 0.24])
    c.spot('lair', I, hx + 1.7, hy - 3.0, 150, z=z, look='tree')
    # light: resin low on the wall, brightest by the heap
    for a, up, reach in ((-62, 1.5, 8.0), (-118, 1.5, 8.0), (-10, 4.0, 8.0), (62, 1.3, 9.0), (100, 4.2, 8.0), (128, 1.5, 9.5), (182, 1.4, 9.0), (205, 4.2, 7.5)):
        _resin(c, rnd, a, up, reach)
    for y, x, fz in ((5.4, 0.6, -0.8), (10.4, -0.5, -2.0)):  # and along the ramp
        p = c.reach((x, y, fz + 1.6), (1, 0, 0), 4.0)
        for k in range(5):
            P.ball(c.m, (p.x - 0.03, p.y + 0.16 * (k - 2), p.z + 0.1 * math.sin(k * 2.2)), 0.05 + 0.02 * (k % 2), mat('lanternPaperffcf7a'), n=7, rings=4, squash=(0.8, 0.8, 1.35))
        c.light(p.x - 0.5, p.y, p.z, 6.5)
    for k in range(30):  # hair roots under the roof
        a, q = rnd.uniform(0, 6.28), 9.0 * math.sqrt(rnd.random())
        px, py = x0 + q * math.cos(a), y0 + q * math.sin(a)
        if not c.open(px, py, z + 5.0) or math.hypot(px - 2.2, py - 28.5) < 1.8:
            continue
        t, ln = c.roof(px, py, z), rnd.uniform(0.6, 2.2)
        c.m.tube([(Vector((px, py, t + 0.1)), 0.03), (Vector((px + 0.08, py, t - ln * 0.5)), 0.02), (Vector((px, py + 0.08, t - ln)), 0.006)], fine, n=4)


# -- Red Dust: the cells under the discipline house -------------------------------------------------------------------------------------------

LOW = -2.0      # their floor
FIRST, WIDE, STEP = 12.6, 2.4, 2.8   # where the first pair begins, how wide a cell is, and from one to the next
BRICK, DUST = '#8a6a58', ('caveRedLoose', '#96503a')


def _bars(c, y0, y1, x, shut, side):
    """The front of a cell: iron uprights in two rails, and a door of the same, shut or standing open inward."""
    iron, z, h = mat('hoopIron'), LOW, 2.0
    gate0, gate1 = y0 + 0.1, y0 + 1.22  # the door's end is the one nearer the stair
    for lo, hi in ((gate1, y1),):
        n = round((hi - lo) / 0.15)
        for k in range(n + 1):
            y = lo + (hi - lo) * k / n
            c.m.box((x - 0.016, y - 0.016, z), (x + 0.016, y + 0.016, z + h), iron, skip=('bottom', 'top'))
        for q in (0.12, 1.05, h - 0.1):
            c.m.box((x - 0.026, lo, z + q), (x + 0.026, hi, z + q + 0.05), iron)
        c.cols.append([x - 0.06, lo - 0.03, z, x + 0.06, hi, z + h])
    c.m.box((x - 0.04, y0, z), (x + 0.04, y0 + 0.1, z + h), iron)
    c.m.box((x - 0.045, y0, z + h - 0.05), (x + 0.045, y1, z + h + 0.02), iron)
    w = gate1 - gate0 - 0.04
    M = T(x, gate0, z) @ turn(90 if shut else (90 - side * 90))  # hung by the pier; along +x of its own frame
    for k in range(7):
        u = 0.03 + (w - 0.06) * k / 6
        c.m.box((u - 0.015, -0.015, 0.06), (u + 0.015, 0.015, h - 0.1), iron, M=M)
    for q in (0.06, 1.0, h - 0.14):
        c.m.box((0, -0.024, q), (w, 0.024, q + 0.05), iron, M=M)
    c.m.box((w - 0.2, -0.05, 0.98), (w + 0.02, 0.05, 1.18), iron, M=M)
    c.solid(M, (0, -0.05, 0), (w, 0.05, h))


@loose(DUST, ('flat6b3a28', '#6b3a28'))
def cells(c):
    """Under the discipline house: a stair of brick, a vaulted passage, three cells a side with nobody in any of them. In the first on the left somebody
    goes in of their own will: boards are laid there, with a line of chalk across that has been stepped over until it is half gone."""
    import underparts as U
    z, half, end = LOW, 1.3, FIRST + 2 * STEP + WIDE + 1.6
    steps, foot = flight('y', 5.4, 1, (-1.0, 1.0), 0.0, z, 2.6)
    hollows = [(-1.2, 1.2, 0.0, 5.4, 0.0, 2.7), *steps, (-2.7, 2.7, foot, foot + 2.3, z, z + 3.0), (-half, half, foot + 2.3, end, z, z + 3.0), (-0.5, 0.5, end, end + 1.5, z + 1.45, z + 2.35)]
    for k in range(3):
        a = FIRST + k * STEP
        for s in (-1, 1):
            x0, x1 = sorted((s * half, s * 1.5))
            hollows.append((x0, x1, a, a + WIDE, z, z + 2.0))
            x0, x1 = sorted((s * 1.5, s * 4.1))
            hollows.append((x0, x1, a, a + WIDE, z, z + 2.35))
    brick, flag = P.stone(1.5, 0.24, hexcol=BRICK), P.flat('#6b3a28', name='caveRedFloor')
    hew(c, hollows, [], flag, brick)
    U.door_in(c, 1.3, 2.15, reach=7.5)
    U.vault(c, -half, half, foot + 2.3, end, z + 2.05, z + 2.92, brick, n=10)
    U.vault(c, -2.7, 2.7, foot, foot + 2.3, z + 2.05, z + 2.96, brick, n=12)
    for y in [foot + 2.45] + [FIRST - 0.2 + k * STEP for k in range(1, 3)] + [FIRST + 2 * STEP + WIDE + 0.2]:
        U.rib(c, -half, half, y, z + 2.05, z + 2.92, P.stone(1.5, 0.24, hexcol='#a07a64'), wide=0.3, proud=0.09, foot=z)
    # the drain down the middle, and the daylight at the far end behind three bars
    c.m.box((-0.09, foot + 0.6, z - 0.02), (0.09, end - 0.05, z + 0.006), paint('Drain', '#2a211d'), skip=('bottom',))
    for s in (-1, 1):
        c.m.box((s * 0.14 - 0.05, foot + 0.6, z - 0.02), (s * 0.14 + 0.05, end - 0.05, z + 0.016), paint('Kerb', '#7a5a4a'), skip=('bottom',))
    quad(c.m, [(-0.5, end + 1.45, z + 1.4), (0.5, end + 1.45, z + 1.4), (0.5, end + 1.45, z + 2.4), (-0.5, end + 1.45, z + 2.4)], P.flat('#cfdbe0', name=caverns.SKY), (0, -1, 0))
    for k in range(5):
        x = -0.36 + 0.18 * k
        c.m.box((x - 0.018, end + 0.2, z + 1.45), (x + 0.018, end + 0.236, z + 2.35), mat('hoopIron'), skip=('bottom', 'top'))
    c.light(0, end - 0.8, z + 1.8, 8.5, day=True)
    c.light(0, end - 3.8, z + 1.4, 6.0, day=True)
    # the cells
    for k in range(3):
        for s in (-1, 1):
            a = FIRST + k * STEP
            _bars(c, a, a + WIDE, s * 1.4, (k, s) in ((1, 1), (2, -1)), s)
            if (k, s) == (0, -1):
                continue
            x = s * 3.72  # a shelf of brick to lie on, and old straw on it
            c.m.box((x - 0.37, a + 0.15, z), (x + 0.37, a + WIDE - 0.05, z + 0.42), P.stone(1.5, 0.24, hexcol=BRICK), skip=('bottom',))
            c.m.box((x - 0.34, a + 0.3, z + 0.42), (x + 0.34, a + WIDE - 0.2, z + 0.47), mat('strawOld' if (k + s) % 2 else 'straw'), skip=('bottom',))
            c.cols.append([x - 0.38, a + 0.15, z, x + 0.38, a + WIDE - 0.05, z + 0.42])
            c.m.lathe([(0, 0), (0.13, 0), (0.16, 0.24), (0.14, 0.24), (0.11, 0.03), (0, 0.03)], P.timber(P.WOOD)['Z'], n=9, smooth=False, M=T(s * 2.0, a + WIDE - 0.3, z))
    # the tally, in the middle cell on the left, whose door stands open
    U.strokes(c, -4.1 + 0.0, FIRST + STEP + 0.55, z + 1.35, 90, 4, 15, h=0.12, gap=0.075, line=0.2, m='flatcdbba6')
    # the first on the left: boards, the line, the rules
    a = FIRST
    U.boards(c, -4.08, -1.52, a + 0.02, a + WIDE - 0.02, z + 0.03, m='#7a5f42', wide=0.2)
    c.cols.append([-4.1, a, z - 0.1, -1.5, a + WIDE, z + 0.05])
    chalk, rnd = paint('Chalk', '#dcd6c8'), random.Random(33)
    y, x = a + 0.12, -2.35
    while y < a + WIDE - 0.12:  # thin and broken where feet have gone over it, which is before the door
        worn = math.exp(-((y - (a + 0.7)) / 0.42) ** 2)
        long = rnd.uniform(0.08, 0.2) * (1 - 0.6 * worn)
        w = 0.026 * (1 - 0.65 * worn)
        quad(c.m, [(x - w, y, z + 0.053), (x + w, y, z + 0.053), (x + w * 0.9, y + long, z + 0.053), (x - w * 0.9, y + long, z + 0.053)], chalk, (0, 0, 1))
        y += long + 0.01 + 0.17 * worn
    n = 14  # and the boards worn hollow there: a paler, smoother place
    c.m.add([(x + 0.42 * math.cos(math.tau * k / n), a + 0.7 + 0.3 * math.sin(math.tau * k / n), z + 0.0515) for k in range(n)], [tuple(range(n))], paint('Worn', '#a08560'), smooth=False, hint=(0, 0, 1))
    M = c.at(-3.0, a + WIDE - 0.1, z, 0)  # the rules: a board that stands on the floor against the side wall
    dark = P.timber(P.WOOD_DARK)
    for s in (-1, 1):
        c.m.box((s * 0.56 - 0.05, -0.05, 0.02), (s * 0.56 + 0.05, 0.07, 2.2), dark['Z'], M=M)
    c.m.box((-0.52, -0.02, 0.85), (0.52, 0.05, 2.0), P.timber('#8a6a46')['X'], M=M)
    c.m.box((-0.62, -0.08, 2.1), (0.62, 0.09, 2.18), dark['X'], M=M)
    U.scribble(c, -3.0, a + WIDE - 0.12, z + 1.75, 0, 0.84, 6, m='flat2f2a28', line=0.155, size=0.085)
    c.solid(M, (-0.62, -0.09, 0), (0.62, 0.095, 2.2))
    c.spot('stand', I, -3.25, a + 0.95, 90, z=z + 0.05)
    oil_lamp(c, -3.85, a + 0.25, z + 0.05, 0)
    c.light(-3.4, a + 0.6, z + 1.35, 4.5)
    # at the foot of the stair: a table with a lamp, a bench, keys on a hook
    from furniture import table
    table(c, c.at(1.95, foot + 1.3, z, 90), w=1.2, d=0.68, only=(1,))
    oil_lamp(c, 1.95, foot + 1.65, z + 0.76, 8.0)
    U.cup(c, 1.8, foot + 1.0, z + 0.76)
    U.book(c, 2.0, foot + 1.2, z + 0.76, 12, 'flat6a3a30')
    U.bench(c, -2.45, foot + 1.15, z, 90, 1.5, 0.3)
    for k in range(3):
        c.m.strut((2.66, foot + 0.5 + 0.12 * k, z + 1.62), (2.56, foot + 0.5 + 0.12 * k, z + 1.64), 0.02, 0.02, mat('hoopIron'))
    for k in range(6):
        a0 = math.tau * k / 6
        a1 = math.tau * (k + 1) / 6
        o = Vector((2.58, foot + 0.62, z + 1.54))
        c.m.strut(o + Vector((0, 0.075 * math.cos(a0), 0.075 * math.sin(a0))), o + Vector((0, 0.075 * math.cos(a1), 0.075 * math.sin(a1))), 0.012, 0.012, mat('hoopIron'))
    for k in range(4):
        c.m.strut((2.58, foot + 0.58 + 0.03 * k, z + 1.47), (2.58, foot + 0.55 + 0.05 * k, z + 1.3), 0.012, 0.03, mat('hoopIron'))
    U.sconce(c, -1.0, 7.6, z + 2.3 + 0.5, 90, 6.5)
    U.sconce(c, half, FIRST + STEP - 0.2, z + 1.55, -90, 7.0)
    U.sconce(c, -half, FIRST + 2 * STEP - 0.2, z + 1.55, 90, 7.0)


# -- Soul Valley: the round room under the Circle ---------------------------------------------------------------------------------------------

@loose(('caveGreenLoose', '#6a8375'), ('jadeSeam', '#63b394'))
def circle_room(c):
    """Under the Inward Circle: a round room in jade rock with thirteen low stones about a still pool, and the sky a long way up. Above, twelve lean in
    and one looks away. Here all of them look in."""
    c.tunnel([(0, 0, 0), (0.3, 4.5, -0.3), (-0.2, 9.5, -0.8)], 1.05, 2.7, 2.2)
    c.chamber((0, 14.6, -0.8), 4.7, 4.9)
    c.shaft(0, 14.6, 3.0, 11.0, 0.85)
    c.bowl(0, 14.6, -0.8, 1.35, 0.45)
    c.carve(P.flat('#4a5246', name='caveGreenFloor'), rockwall('caveGreen', '#5c7567', 0.24))
    c.mouth(1.05, 2.7, 7.0)
    c.daylight(0, 13)
    c.water(0, 0.12)
    z, jade, stone = -0.8, P.flat('#63b394', name='jadeVein'), paint('Ring', '#87938a', True)
    for k in range(13):
        a = math.radians(-90 + 27 + (360 - 54) * k / 12)
        x, y = 2.9 * math.cos(a), 14.6 + 2.9 * math.sin(a)
        M = T(x, y, z) @ turn(math.degrees(a) + 90)  # its face to the pool
        c.m.taper((0, 0), -0.2, 0.42, (0.46, 0.4), (0.36, 0.3), stone, M=M, skip=('bottom',))
        quad(c.m, [M @ Vector(p) for p in ((-0.045, 0.192, 0.08), (0.045, 0.192, 0.08), (0.035, 0.168, 0.36), (-0.035, 0.168, 0.36))], jade, tuple(M.to_3x3() @ Vector((0, 1, 0.1))))
        c.cols.append([x - 0.22, y - 0.22, z, x + 0.22, y + 0.22, z + 0.42])
        oil = T(x, y, z + 0.42)
        c.m.lathe([(0, 0), (0.05, 0), (0.09, 0.04), (0.075, 0.04), (0, 0.02)], mat('jar6f7f72'), n=8, M=oil)
        if k % 2 == 0:
            c.m.lathe([(0, 0.025), (0.026, 0.055), (0.016, 0.1), (0, 0.15)], mat('lanternPaperffcf7a'), n=5, M=oil)
    for a in (0, 90, 180):
        c.light(2.5 * math.cos(math.radians(a)), 14.6 + 2.5 * math.sin(math.radians(a)), z + 1.0, 5.0)
    for q in range(9):  # jade in the walls, in patches along a band that climbs and falls as it goes round
        a0 = math.radians(-90 + 40 + 280 * q / 8 + c.rnd.uniform(-9, 9))
        for k in range(c.rnd.choice((5, 8, 10))):
            a = a0 + c.rnd.uniform(-0.2, 0.2)
            d = Vector((math.cos(a), math.sin(a), 0))
            p = c.reach((0, 14.6, z + 1.3 + 0.5 * math.sin(2 * a) + 1.1 * (a - a0) + c.rnd.uniform(-0.13, 0.13)), d, 8)
            s = c.rnd.choice((0.09, 0.14, 0.2, 0.28)) * (1.2 - 2.5 * abs(a - a0))
            C._rock(c.m, c.rnd, tuple(p - d * s * 0.3), (s * 1.2, s * 1.2, s * 0.7), jade)


# -- the ways in ------------------------------------------------------------------------------------------------------------------------------

def cell_stair(m, rnd):
    """The head of the cells' stair, built against a wall (its back at y 0.9): brick, a dark arched door, an iron gate folded back. The dark is at 0.25."""
    brick, edge, dark, iron = P.stone(1.5, 0.24, hexcol=BRICK), P.stone(1.5, 0.24, hexcol='#a07a64'), paint('Pit', '#1d1916'), mat('hoopIron')
    w, spring, top, n = 0.62, 1.55, 2.12, 8
    arch = [(-w * math.cos(math.pi * k / n), spring + (top - spring) * math.sin(math.pi * k / n)) for k in range(n + 1)]
    for s in (-1, 1):
        x0, x1 = sorted((s * w, s * 1.2))
        m.box((x0, -0.5, -0.3), (x1, 0.9, 2.5), brick, skip=('bottom', 'top'))
    face = [(-w, 2.5)] + arch + [(w, 2.5)]
    for (a, za), (b, zb) in zip(arch, arch[1:]):  # the wall over the arch, and the arch's underside
        quad(m, [(a, -0.5, za), (b, -0.5, zb), (b, -0.5, 2.5), (a, -0.5, 2.5)], brick, (0, -1, 0))
        quad(m, [(a, -0.5, za), (b, -0.5, zb), (b, 0.3, zb), (a, 0.3, za)], edge, (0, 0, -1))
        o = Vector((0, 0, spring))
        p, q = Vector((a, 0, za)), Vector((b, 0, zb))
        p1, q1 = o + (p - o) * 1.22, o + (q - o) * 1.22
        quad(m, [(p.x, -0.54, p.z), (q.x, -0.54, q.z), (q1.x, -0.54, q1.z), (p1.x, -0.54, p1.z)], edge, (0, -1, 0))
    quad(m, [(-w, 0.25, 0), (w, 0.25, 0), (w, 0.25, top + 0.1), (-w, 0.25, top + 0.1)], dark, (0, -1, 0))
    for k in range(2):  # what one sees of the steps before it is too dark
        quad(m, [(-w, -0.1 + 0.17 * k, 0.016), (w, -0.1 + 0.17 * k, 0.016), (w, 0.07 + 0.17 * k, 0.016), (-w, 0.07 + 0.17 * k, 0.016)], paint('Tread', ('#5a443a', '#3a2d27')[k]), (0, 0, 1))
    m.box((-1.3, -0.62, 2.5), (1.3, 0.9, 2.64), edge)
    m.add([(-1.3, -0.62, 2.64), (1.3, -0.62, 2.64), (1.3, 0.9, 3.0), (-1.3, 0.9, 3.0)], [(0, 1, 2, 3)], P.flat('#5a4438', name='clTile5a4438', bands=True), smooth=False, hint=(0, -0.3, 1))
    for s in (-1, 1):
        m.add([(s * 1.3, -0.62, 2.64), (s * 1.3, 0.9, 2.64), (s * 1.3, 0.9, 3.0)], [(0, 1, 2)], edge, smooth=False, hint=(s, 0, 0))
    m.box((-0.8, -0.95, -0.2), (0.8, -0.5, 0.06), edge, skip=('bottom',))
    G = T(w + 0.02, -0.53, 0) @ turn(-8)  # the gate, folded back along the wall
    for k in range(5):
        m.box((0.03 + 0.12 * k, -0.045, 0.1), (0.055 + 0.12 * k, -0.02, 1.95), iron, M=G)
    for q in (0.12, 1.0, 1.85):
        m.box((0, -0.055, q), (0.56, -0.012, q + 0.045), iron, M=G)
    P.lantern(m, (-0.92, -0.72, 2.12), r=0.15, paper=kits.LANTERN_CREAM)
    m.box((-0.94, -0.74, 2.12), (-0.9, -0.5, 2.15), iron)


NOTCHES = 13


def circle_stair(m, rnd):
    """Thirteen notches round a low kerb of the Circle's own stone, and steps going down from -y into the dark. One goes in at its middle."""
    stone, worn, moss = paint('Ring', '#87938a', True), paint('RingWorn', '#6f7a72', True), paint('Moss', '#66743f')
    R0, R1, h, n = 0.98, 1.42, 0.34, 39
    at = lambda r, k, z: (r * math.cos(math.tau * k / n - math.pi / 2), r * math.sin(math.tau * k / n - math.pi / 2), z)
    low = lambda k: min(k % n, n - 1 - k % n) < 4  # worn low on the side one comes in by
    tall = lambda k: (0.13 if low(k) else h) - ((0.05 if low(k) else 0.13) if k % 3 == 1 else 0)  # every third stone is cut down: a notch
    for k in range(n):
        z, mid = tall(k), Vector(at(1.0, k + 0.5, 0))
        quad(m, [at(R0, k, z), at(R1, k, z), at(R1, k + 1, z), at(R0, k + 1, z)], worn if k % 3 == 1 else stone, (0, 0, 1))
        quad(m, [at(R1, k, -0.25), at(R1, k + 1, -0.25), at(R1, k + 1, z), at(R1, k, z)], stone, tuple(mid))
        quad(m, [at(R0, k, 0), at(R0, k + 1, 0), at(R0, k + 1, z), at(R0, k, z)], worn, tuple(-mid))
        was = tall((k - 1) % n)
        if abs(was - z) > 0.001:  # the side of the higher of the two
            quad(m, [at(R0, k, min(z, was)), at(R1, k, min(z, was)), at(R1, k, max(z, was)), at(R0, k, max(z, was))], worn, tuple(Vector(at(1, k + (0.5 if was > z else -0.5), 0)) - Vector(at(1, k, 0))))
    # the steps: three one can see, each darker, then nothing
    tones = [paint('Down', x) for x in ('#5b655e', '#3f4742', '#272c29', '#121413')]
    for k, (y0, y1) in enumerate(((-0.98, -0.55), (-0.55, -0.15), (-0.15, 0.2), (0.2, 0.98))):
        z = (0.07, 0.05, 0.03, 0.012)[k]
        w0, w1 = (math.sqrt(max(0.0, 0.97 ** 2 - y * y)) for y in (y0, y1))
        ring = [(-w0, y0, z), (w0, y0, z)] + [(math.sqrt(max(0.0, 0.97 ** 2 - y * y)), y, z) for y in (y0 + (y1 - y0) * q / 4 for q in range(1, 4))] + [(w1, y1, z), (-w1, y1, z)]
        ring += [(-math.sqrt(max(0.0, 0.97 ** 2 - y * y)), y, z) for y in (y1 + (y0 - y1) * q / 4 for q in range(1, 4))]
        ring = [p for i, p in enumerate(ring) if (Vector(p) - Vector(ring[i - 1])).length > 1e-3]
        quad(m, ring, tones[k], (0, 0, 1))
        if k < 3:
            quad(m, [(-w1, y1, 0), (w1, y1, 0), (w1, y1, z), (-w1, y1, z)], tones[min(3, k + 1)], (0, 1, 0))
    for a, r, s in ((40, 1.46, 0.16), (150, 1.45, 0.2), (205, 1.48, 0.13), (310, 1.44, 0.17)):
        P.ball(m, (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), 0.03), s, moss, n=7, rings=4, squash=(1.3, 1.1, 0.7))


def circle_shut(m, rnd):
    """What is there before: turf, as everywhere round it. A little grass and nothing else, for the thirteenth stone is not to be given away."""
    n, turf = 22, kit.painted('grassBlade', '#66843f', scale=3, depth=0.1)
    for k in range(150):
        a, r = rnd.uniform(0, 6.28), 1.5 * math.sqrt(rnd.random())
        x, y, h, b, w = r * math.cos(a), r * math.sin(a), rnd.uniform(0.09, 0.2), rnd.uniform(0, 6.28), 0.014
        dx, dy = math.cos(b), math.sin(b)
        m.add([(x - dx * w, y - dy * w, -0.02), (x + dx * w, y + dy * w, -0.02), (x + dy * h * 0.4, y - dx * h * 0.4, h)], [(0, 1, 2), (0, 2, 1)], turf, smooth=False)


PLANS = {'hollowTree': hollow_tree, 'cells': cells, 'circleRoom': circle_room}
caverns.PLANS.update(PLANS)
CAVERNS = [('cavernHollowTree', 10.0, 10.0, {'cavern': 'hollowTree', 'rough': 0.32}), ('cavernCells', 10.0, 10.0, {'cavern': 'cells', 'rough': 0.0}),
           ('cavernCircle', 10.0, 10.0, {'cavern': 'circleRoom', 'rough': 0.3})]
BUILDINGS = []
_SMALL = [('cellStair', cell_stair, 2.6, 1.9, [((-1.2, -0.5, -0.3), (-0.62, 0.9, 2.5)), ((0.62, -0.62, -0.3), (1.2, 0.9, 2.5)), ((-0.62, 0.6, -0.3), (0.62, 0.9, 2.5)), ((-0.8, -0.95, -0.2), (0.8, -0.5, 0.06))]),
          ('circleStair', circle_stair, 2.9, 2.9, [((-1.42, -0.7, -0.2), (-0.98, 0.7, 0.34)), ((0.98, -0.7, -0.2), (1.42, 0.7, 0.34)), ((-0.8, 0.98, -0.2), (0.8, 1.42, 0.34))]),
          ('circleStairShut', circle_shut, 2.9, 2.9, [])]
MAKE = {row[0]: row[1] for row in _SMALL}
kits.PROPS['cellars'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['name']))
PROPS = [(name, w, d, {'prop': 'cellars'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
