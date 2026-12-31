"""The fourth set of the finish checklist (prep/KIT-D2.md): what the sixteen land plans (prep/d2) name as missing, best first. A set of its own
(--set yonder), so no sheet and no model that stands changes.

Fronts look to -Y, metres, zero at the ground's middle, unless a piece says otherwise:
  walkBay       zero is the deck, level with the walk; the walk runs along X in front of it, its middle at y -2.9. Brings the walk's far rail.
  ruinStairSunk zero is half a metre over the water; the stair goes down to -Y.
  stockade*     as long as stockadeWall and closed the same way: one may stand in another's place. The outside is -Y.
  terraceFoot   the earth is behind it, at +Y; set end to end along X.
  iceArch       runs along X; the way goes over it. lightIsland, riseSlab: zero is the water's face.
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P
import kits
import country as C
import hotworks as H
import landmarks as L
import mire
import places
from wayside import MOSS, T, UP, bark, grid, iron, lump, turn

SAND, MUD = '#cdb078', '#b8935f'


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='yo' + tag + hexcol.lstrip('#'), bands=bands)


def rope(m, pts, r=0.02, n=5, tone='#b39a6c'):
    m.tube([(p, r) for p in pts], paint('Rope', tone), n=n, cap_start=True, cap_end=True)


def sheet(m, pts, mat, look):
    n = Vector(look).normalized()
    for s in (1, -1):
        m.add([Vector(p) + n * 0.004 * s for p in pts], [tuple(range(len(pts)))], mat, smooth=False, hint=tuple(n * s))


def reed_roof(m, rnd, x, y0, half, low, top, tone='#94815a', layers=3):
    """Two slopes of reed over a ridge along X: `x` half its length, `half` how far each slope reaches from the ridge at y0."""
    reed = paint('Reed', tone, True)
    cuts = ((1.04, 0.62), (0.7, 0.3), (0.38, -0.03)) if layers == 3 else ((1.03, -0.03),)
    for s in (-1, 1):
        for j, (a, b) in enumerate(cuts):
            za, zb = low + (top - low) * (1 - a) + 0.035 * j, low + (top - low) * (1 - b) + 0.02 + 0.035 * j
            n = 6 if layers == 3 else 1
            xs = [-x + 2 * x * k / n for k in range(n + 1)]
            e = [rnd.uniform(-0.06, 0.06) for _ in xs]
            up = [(q, y0 + s * (half * a + w), za + 0.07) for q, w in zip(xs, e)] + [(q, y0 + s * half * b, zb + 0.07) for q in xs]
            dn = [(q[0], q[1], q[2] - 0.12) for q in up]
            f = [(k, k + 1, k + n + 2, k + n + 1) for k in range(n)]
            m.add(up, f, reed, smooth=False, hint=(0, s * 0.4, 1))
            m.add(dn, f, reed, smooth=False, hint=(0, -s * 0.4, -1))
            m.add(up[:n + 1] + dn[:n + 1], f, reed, smooth=False, hint=(0, s, 0))
            for k in (0, n):
                m.add([up[k], up[k + n + 1], dn[k + n + 1], dn[k]], [(0, 1, 2, 3)], reed, smooth=False, hint=(-1 if k == 0 else 1, 0, 0))
    m.tube([((-x - 0.02, y0, top + 0.09), 0.12), ((x + 0.02, y0, top + 0.09), 0.12)], reed, n=6, cap_start=True, cap_end=True)


# -- Blackwind Marsh ---------------------------------------------------------------------------------------------------------------------

def walk_bay(m, rnd):
    """A roofed bay beside the long walk, a bench along its back. Before it, across the walk, a length of the walk's own rail."""
    wood, post, red = P.timber(mire.DECK), P.timber(mire.POST), P.timber(mire.DECK)
    for k in range(10):
        y = -1.6 + 3.2 * (k + 0.5) / 10
        m.box((-2.0 - rnd.uniform(0, 0.06), y - 0.15, -0.07), (2.0 + rnd.uniform(0, 0.06), y + 0.15, rnd.uniform(-0.012, 0)), wood['X'], M=turn(rnd.uniform(-0.5, 0.5)))
    for x in (-1.5, 0, 1.5):
        m.box((x - 0.08, -1.6, -0.26), (x + 0.08, 1.6, -0.07), wood['Y'])
    for x in (-1.88, 1.88):
        for y in (-1.42, 1.42):
            m.lathe([(0.13, -4.6), (0.1, 2.42)], post['Z'], n=7, M=T(x, y, 0))
            m.strut((x, y, 1.95), (x * 0.76, y, 2.4), 0.07, 0.07, post['Z'])
    for y in (-1.42, 1.42):
        m.box((-2.15, y - 0.07, 2.36), (2.15, y + 0.07, 2.5), wood['X'])
    for x in (-1.88, 0, 1.88):
        m.box((x - 0.05, -1.42, 2.42), (x + 0.05, 1.42, 2.52), wood['Y'])
        m.strut((x, 0, 2.5), (x, 0, 3.3), 0.09, 0.09, wood['Z'])
        for s in (-1, 1):
            m.strut((x, s * 1.95, 2.33), (x, 0, 3.34), 0.08, 0.08, wood['Y'])
    reed_roof(m, rnd, 2.35, 0, 2.0, 2.42, 3.42)
    for s in (-1, 1):  # rails at both sides and the back
        for z, t in ((0.92, 0.05), (0.5, 0.035)):
            m.box((s * 1.88 - t, -1.42, z - t), (s * 1.88 + t, 1.42, z + t), red['Y'])
    for z, t in ((0.92, 0.05), (0.62, 0.035)):
        m.box((-1.88, 1.42 - t, z - t), (1.88, 1.42 + t, z + t), red['X'])
    m.box((-1.7, 0.92, 0.42), (1.7, 1.34, 0.48), wood['X'])
    for x in (-1.45, 0, 1.45):
        m.box((x - 0.05, 0.98, 0), (x + 0.05, 1.28, 0.42), wood['Z'], skip=('bottom', 'top'))
    P.lantern(m, (0, 0, 2.42), r=0.19, paper=kits.LANTERN_CREAM)
    for x in (-2.0, 0, 2.0):  # the far rail
        m.lathe([(0.13, -4.6), (0.1, 1.0)], post['Z'], n=6, M=T(x * 0.985, -4.25, 0))
    for z, t in ((0.92, 0.055), (0.5, 0.035)):
        m.box((-2.05, -4.25 - t, z - t), (2.05, -4.25 + t, z + t), red['X'])
    for x in (-1.5, -1.0, -0.5, 0.5, 1.0, 1.5):
        m.box((x - 0.03, -4.28, 0), (x + 0.03, -4.22, 0.9), red['Z'], skip=('bottom', 'top'))


def ruin_stair(m, rnd):
    """An old stair that goes down into the water, and what is left of the wall beside it."""
    st, slab = P.stone(0.8, 0.36, hexcol='#7f8078'), paint('Tread', '#8f9087', True)
    moss = paint('Moss', MOSS)
    m.box((-1.5, 0.9, -2.0), (1.5, 2.3, 0.0), st, skip=('bottom',))
    m.box((-1.56, 0.84, 0.0), (1.56, 2.3, 0.1), slab)
    for k in range(9):
        y, z = 0.9 - 0.33 * (k + 1), 0.1 - 0.2 * (k + 1)
        chip = 0.45 if k in (2, 5) else 0
        m.box((-1.4 + (chip if k == 5 else 0), y, -2.05), (1.4 - (chip if k == 2 else 0), y + 0.36, z + rnd.uniform(-0.02, 0)), slab, M=turn(rnd.uniform(-1, 1)))
    ys = [2.3, 1.7, 1.1, 0.5, -0.1, -0.8, -1.5, -2.3]
    hs = [0.6, 0.58, 0.4, 0.45, 0.1, -0.15, -0.7]
    for a, b, h in zip(ys, ys[1:], hs):
        m.box((-1.9, b, -2.0), (-1.42, a, h), st, skip=('bottom',))
    for a, b, h in ((2.3, 1.5, 0.35), (1.5, 0.7, 0.05), (0.7, -0.2, -0.5)):
        m.box((1.42, b, -2.0), (1.85, a, h), st, skip=('bottom',))
    for x, y, z, r in ((-1.66, 1.4, 0.56, 0.24), (-0.8, 2.0, 0.09, 0.3), (1.6, 1.85, 0.34, 0.2), (0.9, 0.62, -0.12, 0.22)):
        P.ball(m, (x, y, z), r, moss, n=7, rings=4, squash=(1.2, 0.9, 0.24))
    for x, y, z in ((1.15, -0.6, -0.55), (0.6, 1.95, 0.2), (-1.05, 1.2, 0.18)):
        m.box((-0.24, -0.16, -0.12), (0.24, 0.16, 0.12), st, M=T(x, y, z) @ turn(rnd.uniform(0, 90)) @ turn(12, 'X'))


def stock_pen(m, rnd):
    """A pen of stakes and withies for marsh beasts, empty; its gate stands open and the trough is dry."""
    stake, withy, w = paint('Stake', '#6d5c47', True), paint('Withy', '#8a7350', True), P.timber(mire.DECK)
    edge = [(-0.75, -2.9), (-3.35, -2.9), (-3.35, 2.9), (3.35, 2.9), (3.35, -2.9), (0.75, -2.9)]
    for a, b in zip(edge, edge[1:]):
        a, b = Vector((*a, 0)), Vector((*b, 0))
        n = max(2, round((b - a).length / 0.75))
        for k in range(n + 1):
            p = a.lerp(b, k / n)
            h = rnd.uniform(1.15, 1.45)
            m.lathe([(0.07, -0.45), (0.06, h - 0.12), (0, h)], stake, n=5, smooth=False, M=T(p.x, p.y, 0) @ turn(rnd.uniform(-3, 3), 'X'))
        side = (b - a).normalized().cross(UP)
        for z in (0.3, 0.62, 0.95):  # withies woven in and out
            pts = [(tuple(a.lerp(b, k / n) + side * 0.07 * (-1) ** (k + round(z * 3)) + UP * (z + rnd.uniform(-0.04, 0.04))), 0.034) for k in range(n + 1)]
            m.tube(pts, withy, n=4, cap_start=True, cap_end=True, smooth=False)
    for s in (-1, 1):
        m.lathe([(0.11, -0.5), (0.1, 1.75), (0, 1.8)], stake, n=6, M=T(s * 0.75, -2.9, 0))
    G = T(0.75, -2.9, 0) @ turn(-108)  # the gate, swung out
    for z in (0.22, 0.6, 1.0):
        m.box((-1.4, -0.03, z), (-0.08, 0.03, z + 0.1), w['X'], M=G)
    for x in (-1.36, -0.16):
        m.box((x - 0.05, -0.05, 0.12), (x + 0.05, 0.05, 1.2), w['Z'], M=G)
    m.strut(tuple(G @ Vector((-1.3, 0.05, 0.28))), tuple(G @ Vector((-0.2, 0.05, 1.05))), 0.06, 0.04, w['X'])
    for lo, hi in (((-0.9, -0.26, 0.1), (0.9, 0.26, 0.17)), ((-0.9, -0.3, 0.1), (0.9, -0.24, 0.48)), ((-0.9, 0.24, 0.1), (0.9, 0.3, 0.48)), ((-0.95, -0.3, 0.0), (-0.88, 0.3, 0.5)), ((0.88, -0.3, 0.0), (0.95, 0.3, 0.5))):
        m.box(lo, hi, w['X'], M=T(-1.9, 2.2, 0) @ turn(3))
    straw = C._straw()
    for k in range(5):  # old litter trodden flat
        a, r = 1.3 * k, 1.5
        m.lathe([(0.7, 0.012), (0.3, 0.05), (0, 0.055)], straw, n=7, smooth=False, M=T(r * math.cos(a), r * 0.8 * math.sin(a), 0) @ Matrix.Diagonal((1.2, 0.8, 1, 1)))


# -- Ember Wastes, Red Dust ------------------------------------------------------------------------------------------------------------------

def ash_drift(m, rnd):
    """Ash the wind has laid down, thin at its edge, steeper on the lee side at +Y."""
    n, rings = 20, ((1.0, 0.0), (0.8, 0.22), (0.58, 0.55), (0.34, 0.86), (0.14, 1.0))
    far = [1 + 0.1 * math.sin(2 * a + 1) + 0.07 * math.sin(5 * a) for a in (2 * math.pi * k / n for k in range(n))]

    def at(k, q, h):
        a = 2 * math.pi * k / n
        x, y = 2.3 * q * far[k] * math.cos(a), 1.3 * q * far[k] * math.sin(a) + 0.35 * (1 - q)
        return (x, y, -0.06 + 0.54 * h * (1 + 0.1 * math.sin(3.1 * x + 1.4 * y)))
    v = [at(k, q, h) for q, h in rings for k in range(n)] + [(0, 0.35, 0.48)]
    f = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(4) for k in range(n)]
    m.add(v, f + [(4 * n + k, 4 * n + (k + 1) % n, 5 * n) for k in range(n)], paint('Ash', '#79736d'), hint=(0, 0, 1))
    for k in range(6):  # cinders caught in it
        a = 1.1 * k + 0.4
        s = rnd.uniform(0.06, 0.12)
        lump(m, rnd, (1.75 * math.cos(a), 0.95 * math.sin(a), 0.03), (s, s * 0.8, s * 0.8), paint('Cinder', '#38332f'), n=5, rings=2)


def lava_crack(m, rnd):
    """The ground split open, a dull glow down in it; its lips are baked black and low enough to step over."""
    xs = [-3.0 + 6.0 * k / 12 for k in range(13)]
    mid = [0.2 * math.sin(1.7 * x + 0.5) + rnd.uniform(-0.1, 0.1) for x in xs]
    wide = [0.02] + [rnd.uniform(0.09, 0.2) * math.sin(math.pi * k / 12) ** 0.5 for k in range(1, 12)] + [0.02]
    lip, burnt = paint('Lip', '#2f2927'), paint('Burnt', '#4c423d')
    m.add([(x, y - w, 0.012) for x, y, w in zip(xs, mid, wide)] + [(x, y + w, 0.012) for x, y, w in zip(xs, mid, wide)], [(k, k + 1, k + 14, k + 13) for k in range(12)], H.coals(), smooth=False, hint=(0, 0, 1))
    for s in (-1, 1):
        inner = [(x, y + s * w, 0.012) for x, y, w in zip(xs, mid, wide)]
        top = [(x, y + s * (w + 0.07), 0.07 + rnd.uniform(-0.015, 0.03)) for x, y, w in zip(xs, mid, wide)]
        out = [(x, y + s * (w + rnd.uniform(0.24, 0.42) * (0.35 + math.sin(math.pi * k / 12))), -0.05) for k, (x, y, w) in enumerate(zip(xs, mid, wide))]
        q = [(k, k + 1, k + 14, k + 13) for k in range(12)]
        m.add(inner + top, q, lip, smooth=False, hint=(0, -s, 0.5))
        m.add(top + out, q, burnt, smooth=False, hint=(0, 0, 1))
    for k, s, a in ((3, 1, 60), (6, -1, -50), (9, 1, 115)):  # finer cracks that run off it
        d = Vector((math.cos(math.radians(a)), math.sin(math.radians(a)), 0))
        o = Vector((xs[k], mid[k] + s * wide[k], 0.075))
        e = Vector((-d.y, d.x, 0)) * 0.035
        m.add([o - e, o + e, o + d * 0.42 + UP * -0.05], [(0, 1, 2)], H.coals(), smooth=False, hint=(0, 0, 1))


def _dome(t):
    """How high a tipped load lies at `t` of the way from its middle to its foot: round above, running out below."""
    return max(0.0, 1 - t * t) ** 1.05 * (1 - 0.1 * t)


def _load(m, rnd, at, half, mat, n=17, rings=7):
    """One tipped load: a rounded heap, coarse all over, wider at its foot than a ball would be."""
    ribs = [rnd.uniform(0.9, 1.1) for _ in range(n)]
    v = [(at[0], at[1], at[2] + half[2] * rnd.uniform(0.94, 1.0))]
    for j in range(1, rings + 1):
        t = j / rings
        for k in range(n):
            a = 2 * math.pi * (k + 0.5 * (j % 2)) / n
            q = t ** 0.9 * (ribs[k] * 0.6 + 0.4 * ribs[k - 1]) * rnd.uniform(0.93, 1.07)
            z = half[2] * _dome(t) * rnd.uniform(0.93 - 0.08 * t, 1.03 + 0.07 * t) - (0.14 if j == rings else 0)
            v.append((at[0] + half[0] * q * math.cos(a), at[1] + half[1] * q * math.sin(a), at[2] + z))
    f = [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]
    for j in range(rings - 1):
        for k in range(n):
            a, b, c, e = 1 + j * n + k, 1 + j * n + (k + 1) % n, 1 + (j + 1) * n + (k + 1) % n, 1 + (j + 1) * n + k
            f += [(a, b, c), (a, c, e)]
    m.add(v, f, mat, smooth=False, hint=lambda c: Vector((c.x - at[0], c.y - at[1], half[0] * 0.9)))


def slag_heap(m, rnd):
    """What a smelter throws out: three loads tipped over one another, coarse and black-brown, clinker run down to the foot, and here and there a
    broken edge that is still glass."""
    slag, glass, dust = paint('Slag', '#3b3432'), H.glass('#26262b'), paint('SlagDust', '#574b46')
    loads = (((-0.05, 0.12, 0), (1.55, 1.36, 0.82), dust), ((0.42, 0.2, 0.32), (1.16, 1.03, 0.95), slag), ((-0.72, -0.48, 0.0), (0.95, 0.86, 0.84), slag))
    for at, half, mat in loads:
        _load(m, rnd, at, half, mat)

    def top(x, y):  # about how high the loads lie here
        far = [math.hypot((x - at[0]) / half[0], (y - at[1]) / half[1]) for at, half, _ in loads]
        return max([0] + [at[2] + half[2] * _dome(q) for q, (at, half, _) in zip(far, loads) if q < 1])
    for k in range(34):  # lumps on the loads, and more of them about the foot
        a = 2.39996 * k
        q = rnd.uniform(0.35, 1.05) if k % 3 == 0 else rnd.uniform(1.1, 1.62)
        x, y, s = q * math.cos(a), 0.05 + q * 0.88 * math.sin(a), rnd.uniform(0.09, 0.2) if k % 3 else rnd.uniform(0.14, 0.27)
        lump(m, rnd, (x, y, top(x, y) - s * 0.15), (s, s * rnd.uniform(0.7, 0.95), s * rnd.uniform(0.6, 0.85)), (slag, dust, slag, slag)[k % 4], n=5, rings=2)
    for k in range(7):  # shards of glass, small, edge up
        a = 0.6 + 0.93 * k
        q = rnd.uniform(0.75, 1.35)
        x, y, s = q * math.cos(a), 0.05 + q * 0.88 * math.sin(a), rnd.uniform(0.07, 0.12)
        lump(m, rnd, (x, y, top(x, y) + s * 0.25), (s * 1.3, s * 0.4, s), glass, n=4, rings=2)


ORES = {'Rust': ('#6f4f3c', '#a4562c', '#7a5b45'), 'Red': ('#7d5247', '#b03a2c', '#8f5b4b')}  # rock, seam, dust


def _ores(land):
    rock, seam, dust = ORES[land]
    return kit.painted('yoOreRock' + land, rock, scale=2.2, depth=0.16), kit.painted('yoOreSeam' + land, seam, scale=5, depth=0.2, rough=0.5), kit.painted('yoOreDust' + land, dust, scale=5, depth=0.2)


def ore_heap(m, rnd, land):
    """country.oreHeap, in the colour of the land's own ore."""
    (rock, seam, dust), R = _ores(land), 1.3
    m.lathe([(R, -0.15), (R * 0.72, 0.3), (R * 0.28, 0.62), (0, 0.7)], dust, n=10, smooth=False)
    for k in range(22):
        a, r, s = rnd.uniform(0, 6.28), R * 0.96 * math.sqrt(rnd.random()), rnd.uniform(0.1, 0.24)
        C._rock(m, rnd, (r * math.cos(a), r * math.sin(a), 0.68 * (1 - r / (R * 1.1)) + 0.03), (s, s * 0.85, s * 0.8), seam if k % 3 == 0 else rock)


def ore_cart(m, rnd, land):
    """country.oreCart with that ore in it."""
    rock, seam, _ = _ores(land)
    was = C._rockmat, C._seam
    C._rockmat, C._seam = (lambda: rock), (lambda: seam)
    try:
        C._cart(m, {'seed': 5})
    finally:
        C._rockmat, C._seam = was


def brick_stack(m, rnd):
    """Fired bricks stacked to be carted off, straw between, one corner already taken."""
    tones = [paint('Brick', h) for h in ('#a35a41', '#94503a', '#ad6a4e')]
    straw = C._straw()
    L_, W_, H_ = 0.34, 0.18, 0.14
    for row in range(8):
        along = row % 2 == 0
        a, b = (L_, W_) if along else (W_, L_)
        nx, ny = (6, 6) if along else (11, 3)
        z = row * H_
        if row < 5:  # the body, one course at a time; its faces are drawn by the bricks at the edge
            m.box((-nx * a / 2 + 0.03, -ny * b / 2 + 0.03, z), (nx * a / 2 - 0.03, ny * b / 2 - 0.03, z + H_), tones[1], skip=('bottom',))
        for i in range(nx):
            for j in range(ny):
                rim = i in (0, nx - 1) or j in (0, ny - 1)
                if row < 5 and not rim:
                    continue
                x, y = (i - (nx - 1) / 2) * a, (j - (ny - 1) / 2) * b
                if row >= 5 and x > 0.55 - 0.25 * (row - 5) or row == 7 and y > 0.1:
                    continue
                m.box((x - a / 2 + 0.006, y - b / 2 + 0.006, z + 0.004), (x + a / 2 - 0.006, y + b / 2 - 0.006, z + H_ - 0.004), tones[(i * 5 + j * 3 + row * 7) % 3], skip=('bottom',))
    for x, y, a, z in ((1.35, -0.62, 20, 0), (1.42, -0.28, 75, 0), (1.3, -0.5, 130, H_), (-1.3, -0.72, 12, 0)):
        m.box((-L_ / 2, -W_ / 2, 0), (L_ / 2, W_ / 2, H_), tones[0], M=T(x * 0.85, y, z) @ turn(a), skip=('bottom',))
    for k in range(9):
        a = 0.7 * k
        m.box((-0.2, -0.012, 0), (0.2, 0.012, 0.02), straw, M=T(1.1 * math.cos(a), 0.72 * math.sin(a), 0.0) @ turn(47 * k))


def lots_board(m, rnd):
    """The auction's board: a tag for each lot, a seal on those already sold, and a gong with its beater to open the sale. No letters."""
    w, board = P.timber(P.WOOD_DARK), P.planked('#5d4531', 0.32)
    for s in (-1, 1):
        m.box((s * 1.2 - 0.07, -0.07, -0.4), (s * 1.2 + 0.07, 0.07, 2.25), w['Z'], skip=('bottom',))
        m.strut((s * 1.2, 0.3, 0), (s * 1.2, 0.04, 0.75), 0.07, 0.07, w['Z'])
    m.box((-1.13, -0.03, 0.75), (1.13, 0.03, 2.0), board)
    for z in (0.7, 1.98):
        m.box((-1.13, -0.055, z), (1.13, 0.055, z + 0.08), w['X'])
    for s in (-1, 1):  # a little roof
        m.add([(-1.42, 0, 2.52), (1.42, 0, 2.52), (1.42, s * 0.36, 2.22), (-1.42, s * 0.36, 2.22)], [(0, 1, 2, 3)], P.planked('#4b3a2c', 0.2), smooth=False, hint=(0, s * 0.5, 1))
        m.add([(-1.42, 0, 2.47), (1.42, 0, 2.47), (1.42, s * 0.36, 2.17), (-1.42, s * 0.36, 2.17)], [(0, 1, 2, 3)], w['X'], smooth=False, hint=(0, -s * 0.5, -1))
        m.add([(-1.42, s * 0.36, 2.22), (1.42, s * 0.36, 2.22), (1.42, s * 0.36, 2.17), (-1.42, s * 0.36, 2.17)], [(0, 1, 2, 3)], w['X'], smooth=False, hint=(0, s, 0))
    m.box((-1.45, -0.05, 2.47), (1.45, 0.05, 2.56), w['X'])
    tag, dull, seal, ink = paint('Tag', '#dccb9c'), paint('TagOld', '#c4ae7c'), paint('Seal', '#a5342a'), paint('Ink', '#3a332c')
    for r in range(3):
        for c in range(7):
            if (r, c) in ((2, 5), (2, 6), (1, 4)):
                continue
            x, z, t = -0.92 + 0.27 * c, 1.86 - 0.36 * r, rnd.uniform(-3, 3)
            M = T(x, -0.045, z) @ turn(t, 'Y')
            m.box((-0.075, -0.012, -0.27), (0.075, 0.0, 0.0), tag if (r + c) % 3 else dull, M=M)
            m.box((-0.012, -0.03, -0.035), (0.012, 0.0, -0.011), iron(), M=M)
            for k in range(1 + (c * 3 + r) % 4):  # strokes that count
                m.box((-0.04, -0.0145, -0.085 - 0.035 * k), (0.04, -0.012, -0.073 - 0.035 * k), ink, M=M, skip=('back',))
            if r == 0 or (r, c) == (1, 1):
                m.lathe([(0.038, 0), (0.038, 0.012), (0, 0.014)], seal, n=8, smooth=False, M=M @ T(0, -0.012, -0.225) @ turn(90, 'X'))
    m.strut((1.2, 0, 1.62), (1.2, -0.42, 1.62), 0.05, 0.05, w['Y'])  # the gong, on an arm of the post
    rope(m, [(1.2, -0.3, 1.6), (1.2, -0.3, 1.42)], 0.012, 4)
    m.lathe([(0, -0.02), (0.17, -0.02), (0.19, 0.03), (0.16, 0.0), (0.05, 0.015), (0, 0.03)], paint('Bronze', '#9c7a3c'), n=12, M=T(1.2, -0.3, 1.24) @ turn(90, 'Y'))


def loading_ramp(m, rnd):
    """A plank ramp up to a dock against a store's wall at +Y: carts come up from -X."""
    st, w, d = P.stone(0.6, 0.28, hexcol='#8f7a66'), P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    m.box((0.75, -1.15, -0.3), (2.0, 1.2, 0.84), st, skip=('bottom', 'top'))
    for k in range(5):
        x = 0.72 + 0.262 * k
        m.box((x, -1.2, 0.84), (x + 0.25, 1.2, 0.92), w['Y'])
    n = 9
    for k in range(n):
        a, b = k / n, (k + 0.94) / n
        p, q = Vector((-2.0 + 2.72 * a, 0, 0.9 * a)), Vector((-2.0 + 2.72 * b, 0, 0.9 * b))
        g = rnd.uniform(0, 0.05)
        v = [(p.x, -0.95 - g, p.z), (q.x, -0.95 - g, q.z), (q.x, 1.12, q.z), (p.x, 1.12, p.z)]
        lo = [(x, y, z - 0.07) for x, y, z in v]
        m.add(v + lo, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], w['Y'], smooth=False)
        if k % 2 and k < 8:  # cleats, so nothing slides
            c = p.lerp(q, 0.5)
            m.box((c.x - 0.03, -0.75, c.z), (c.x + 0.03, 0.9, c.z + 0.035), d['Y'], skip=('bottom',))
    for y in (-0.8, 0.95):
        m.strut((-2.0, y, -0.12), (0.76, y, 0.79), 0.14, 0.12, d['X'])
        m.box((-0.5, y - 0.07, -0.2), (-0.36, y + 0.07, 0.4), d['Z'], skip=('bottom',))
    for x in (0.85, 1.9):
        m.box((x - 0.06, -1.14, 0.92), (x + 0.06, -1.02, 1.75), d['Z'], skip=('bottom',))
    m.box((0.85, -1.11, 1.62), (1.9, -1.05, 1.7), d['X'])
    P.sack(m, paint('Sack', '#c2ab7d'), w=0.5, h=0.66, M=T(1.6, 0.82, 0.92))
    P.sack(m, paint('Sack', '#c2ab7d'), w=0.5, h=0.62, M=T(1.1, 0.88, 0.92) @ turn(40))


# -- Frostpeak -----------------------------------------------------------------------------------------------------------------------------------

def terrace_foot(m, rnd, lod=0):
    """A battered wall of great blocks that holds up a terrace, buttressed, snow on its ledges. Lengths join end to end."""
    st, cope, snow = P.stone(1.3, 0.55, hexcol='#8d949b'), paint('Cope', '#a3aab0', True), paint('Snow', '#e9eef2')
    face = lambda z: -0.95 + 0.2 * z  # noqa: E731
    v = [(x, y, z) for x in (-4, 4) for y, z in ((face(-1.2), -1.2), (1.0, -1.2), (1.0, 2.75), (face(2.75), 2.75))]
    m.add(v, [(0, 4, 7, 3), (0, 3, 2, 1), (4, 5, 6, 7), (3, 7, 6, 2), (1, 2, 6, 5)], st, smooth=False, hint=lambda c: Vector((c.x if abs(c.x) > 3.9 else 0, 0 if abs(c.x) > 3.9 or c.z > 2.7 else 1 if c.y > 0.5 else -1, 1 if c.z > 2.7 else 0.1)))
    m.box((-4, face(2.75) - 0.12, 2.75), (4, 0.95, 3.0), cope)
    for x in (-3, 0, 3) if lod < 2 else ():
        b = [(x + s * w, y, z) for s in (-1, 1) for y, z, w in ((face(-1.2) - 0.62, -1.2, 0.42), (face(2.3) - 0.03, 2.3, 0.34), (face(2.3) + 0.3, 2.3, 0.34), (face(-1.2) + 0.3, -1.2, 0.42))]
        m.add(b, [(0, 1, 5, 4), (0, 3, 2, 1), (4, 5, 6, 7), (1, 2, 6, 5)], st, smooth=False)
    if lod == 0:
        m.box((-4, face(2.75) - 0.06, 3.0), (4, 0.85, 3.05), snow, skip=('bottom',))
        for x, w, h in ((-1.55, 1.12, 0.42), (1.5, 1.15, 0.3), (3.55, 0.45, 0.2)):  # snow that slid and lies at the foot, between the buttresses
            grid(m, 7, 3, lambda u, q, x=x, w=w, h=h: (x + w * (2 * u - 1), -1.95 + 1.1 * q + 0.12 * math.sin(5 * u + x) * (1 - q), -0.06 + h * (0.7 + 0.3 * math.sin(4 * u + x)) * q ** 1.7), snow)
        for k in range(5):
            x = -3.6 + 1.7 * k + rnd.uniform(-0.2, 0.2)
            m.lathe([(0, -0.1), (0.022, 0.1), (0.05, 0.3)], paint('Ice', '#c3d6e0'), n=5, smooth=False, M=T(x, face(2.75) - 0.08, 2.47))
    return [((-4, -1.05, -1.2), (4, 0.98, 0.9)), ((-4, -0.7, 0.9), (4, 0.98, 3.0))]


ARCH = lambda x: 2.35 * (1 - (x / 7.3) ** 2) - 0.05  # noqa: E731  the way over the arch: how high at x


def ice_arch(m, rnd, lod=0):
    """The river's own bridge: old ice left standing in a low arch, its back trodden flat and white, blue where the light comes through."""
    ice, deep, snow = H.glass('#b4d0de'), H.glass('#7fa9c0'), paint('Snow', '#e9eef2')
    n = (22, 12, 7)[lod]
    xs = [-7 + 14 * k / n for k in range(n + 1)]
    own = random.Random(3)
    rag = [own.uniform(-0.22, 0.22) for _ in range(4 * (n + 1))]
    rows = []
    for k, x in enumerate(xs):
        z, w = ARCH(x), 1.75 + 0.55 * (abs(x) / 7) ** 2
        low = max(-1.0, 1.62 * (1 - (x / 4.9) ** 2)) if abs(x) < 6.4 else -1.0
        e = rag[4 * k:4 * k + 4]
        rows.append([(x, -w, z), (x, -w - 0.3 + e[0], z - 0.22), (x, -w * 0.78 + e[1], min(z - 0.45, low + 0.25)), (x, 0, low - 0.02 if abs(x) >= 4.9 else low + 0.1), (x, w * 0.78 + e[2], min(z - 0.45, low + 0.25)), (x, w + 0.3 + e[3], z - 0.22), (x, w, z)])
    v = [p for r in rows for p in r]
    for j in range(6):
        m.add(v, [(7 * k + j, 7 * k + j + 1, 7 * k + j + 8, 7 * k + j + 7) for k in range(n)], ice if j in (0, 5) else deep, smooth=False,
              hint=lambda c: Vector((0, c.y, -0.9 if abs(c.y) < 1.9 else -0.05)))
    m.add([r[0] for r in rows] + [(x, 0, ARCH(x) + 0.0) for x in xs] + [r[6] for r in rows], [(a + k, a + k + 1, a + n + 2 + k, a + n + 1 + k) for a in (0, n + 1) for k in range(n)], snow, hint=(0, 0, 1))
    for s in (0, n):
        m.add(rows[s], [tuple(range(7))], deep, smooth=False, hint=(-1 if s == 0 else 1, 0, 0))
    if lod == 0:
        for k in range(16):
            x, s = -4.2 + 8.4 * (k // 2 + 0.5) / 8 + own.uniform(-0.3, 0.3), 1 if k % 2 else -1
            h = own.uniform(0.3, 0.75) * (1 - (x / 5.6) ** 2)
            m.lathe([(0, -h), (0.045, -h * 0.4), (0.1, 0.2)], ice, n=5, smooth=False, M=T(x, s * 1.42, max(-0.9, 1.62 * (1 - (x / 4.9) ** 2)) + 0.3))
        for x, y, r in ((-6.3, -2.35, 0.7), (6.1, 2.35, 0.8), (5.9, -2.45, 0.5), (-6.0, 2.4, 0.55)):
            lump(m, own, (x, y, -0.15), (r, r * 0.75, r * 0.9), ice, n=6, rings=2)
    cols = []
    for k in range(28):
        a, b = -7 + 0.5 * k, -6.5 + 0.5 * k
        z = ARCH((a + b) / 2)
        cols.append(((a, -1.75, z - 0.45 if abs(a + b) < 9 else -1.0), (b, 1.75, z)))
    return cols


def jade_blocks(m, rnd):
    """A cutter's yard: blocks of green stone on timbers, one sawn half through with the saw still in it."""
    skin, jade, pale, w = paint('Skin', '#6b7f7a', True), H.glass('#648f80'), H.glass('#8fae9f'), P.timber(P.WOOD_DARK)
    for x, y, a, s in ((-1.05, 0.45, 8, (0.62, 0.45, 0.42)), (0.85, 0.6, -14, (0.7, 0.42, 0.36)), (1.15, -0.72, 22, (0.4, 0.32, 0.27))):
        M = T(x, y, 0) @ turn(a)
        for q in (-0.6, 0.6):
            m.box((q * s[0] - 0.07, -s[1] - 0.1, 0), (q * s[0] + 0.07, s[1] + 0.1, 0.12), w['Y'], M=M, skip=('bottom',))
        z = 0.12 + s[2]
        c = [(sx * s[0] * rnd.uniform(0.88, 1.05), sy * s[1] * rnd.uniform(0.88, 1.05), z + sz * s[2] * rnd.uniform(0.92, 1.0)) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        o = M @ Vector((0, 0, z))
        out = lambda q, o=o: q - o  # noqa: E731
        m.add(c, [(1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1)], skin, smooth=False, M=M, hint=out)
        m.add(c, [(0, 1, 5, 4)], pale, smooth=False, M=M, hint=out)
        m.add(c, [(4, 5, 6, 7)], jade, smooth=False, M=M, hint=out)
    M = T(-0.55, -0.6, 0) @ turn(-6)  # the one on the trestle
    for x in (-0.55, 0.55):
        m.box((x - 0.08, -0.42, 0), (x + 0.08, 0.42, 0.34), w['Y'], M=M, skip=('bottom',))
    for a, b in ((-0.72, 0.02), (0.05, 0.72)):
        m.box((a, -0.36, 0.34), (b, 0.36, 0.98), jade, M=M)
    m.box((0.01, -0.34, 0.34), (0.06, 0.34, 0.62), pale, M=M)
    m.box((0.02, -0.62, 0.86), (0.048, 0.62, 1.12), iron(), M=M)  # the saw and its frame
    for y in (-0.62, 0.62):
        m.box((0.0, y - 0.03, 0.8), (0.07, y + 0.03, 1.62), w['Z'], M=M)
    m.box((0.015, -0.62, 1.34), (0.055, 0.62, 1.4), w['Y'], M=M)
    rope(m, [tuple(M @ Vector(p)) for p in ((0.035, -0.62, 1.58), (0.035, 0, 1.52), (0.035, 0.62, 1.58))], 0.014, 4)
    P.basket(m, (-1.5, -0.75, 0), r=0.17, h=0.26)
    for k in range(9):
        a, s = 2.4 * k, rnd.uniform(0.05, 0.11)
        lump(m, rnd, (-0.4 + 1.1 * math.cos(a) * (k + 3) / 11, -0.75 + 0.35 * math.sin(a), 0), (s, s * 0.8, s * 0.7), jade if k % 2 else pale, n=5, rings=2)


# -- Mirage Sands ----------------------------------------------------------------------------------------------------------------------------------

def water_dome(m, rnd, lod=0):
    """A village's water, kept cool under a dome of mud brick: three steps down to its door, a spout and a basin at the side."""
    mud, pale, dark, wood = P.stone(0.5, 0.2, hexcol=MUD, joint='#94703f'), paint('Pale', SAND, True), paint('Dark', '#33291f'), P.timber('#7a5a3c')
    n = (20, 12, 8)[lod]
    m.lathe([(2.3, -0.8), (2.2, 1.45), (2.32, 1.5), (2.32, 1.66), (2.05, 1.68)], mud, n=n, smooth=False)
    m.lathe([(2.08, 1.66), (1.92, 2.3), (1.55, 2.9), (1.0, 3.35), (0.42, 3.58), (0, 3.62)], pale, n=n, smooth=lod == 0)
    m.lathe([(0.3, 3.5), (0.34, 3.86), (0.2, 3.94), (0, 3.96)], mud, n=8 if lod < 2 else 5, smooth=False)
    # The door, in a porch of its own.
    for s in (-1, 1):
        m.box((min(s * 0.52, s * 0.86), -2.5, -0.6), (max(s * 0.52, s * 0.86), -1.7, 1.75), mud, skip=('bottom',))
    m.box((-0.95, -2.55, 1.75), (0.95, -1.6, 2.0), pale)
    m.add([(-0.52, -2.08, -0.02), (0.52, -2.08, -0.02), (0.52, -2.08, 1.75), (-0.52, -2.08, 1.75)], [(0, 1, 2, 3)], dark, smooth=False, hint=(0, -1, 0))
    m.box((-0.52, -2.5, -0.4), (0.52, -2.05, 0.03), pale, skip=('bottom', 'back'))
    if lod < 2:
        m.box((-0.5, -2.16, 0.05), (0.5, -2.1, 1.7), P.planked('#5a3f2a', 0.2))  # the door
        m.box((0.28, -2.2, 0.85), (0.36, -2.15, 0.97), iron())
        for k in range(8):  # holes the air goes through
            a = 2 * math.pi * (k + 0.5) / 8
            M = turn(math.degrees(a)) @ T(1.78, 0, 2.55) @ turn(-32, 'Y')
            m.box((-0.05, -0.12, -0.12), (0.03, 0.12, 0.12), dark, M=M)
        M = turn(0) @ T(2.18, 0.2, 0)  # the spout to +X and its basin
        m.box((-0.1, -0.09, 0.86), (0.32, 0.09, 0.96), pale, M=M)
        m.box((0.02, -0.62, -0.2), (0.32, 0.62, 0.0), mud, M=M)
    if lod == 0:
        for lo, hi in (((2.2, -0.4, -0.1), (2.3, 0.8, 0.5)), ((2.42, -0.4, -0.1), (2.52, 0.8, 0.5)), ((2.3, -0.4, -0.1), (2.42, -0.3, 0.5)), ((2.3, 0.7, -0.1), (2.42, 0.8, 0.5))):
            m.box(lo, hi, pale, skip=('bottom',))
        m.add([(2.3, -0.3, 0.38), (2.42, -0.3, 0.38), (2.42, 0.7, 0.38), (2.3, 0.7, 0.38)], [(0, 1, 2, 3)], kit.painted('pondWater', '#3f6266', scale=2, depth=0.1), smooth=False, hint=(0, 0, 1))
        for x, y, s in ((-1.25, -2.3, 0.9), (-1.72, -1.95, 0.72), (1.3, -2.22, 0.8)):
            P.jar(m, (x, y, 0), s, '#a5714a', '#c9b48a')
    return [((-1.65, -1.65, -0.8), (1.65, 1.65, 3.3)), ((-2.25, -0.95, -0.8), (2.25, 0.95, 1.7)), ((-0.95, -2.5, -0.6), (0.95, -1.5, 2.0)), ((-0.95, 1.5, -0.8), (0.95, 2.25, 1.7))]


def mud_tower(m, rnd, lod=0):
    """A watchtower of beaten earth, its beams' ends left standing out to climb and plaster by, a mat for shade on top."""
    mud, pale, dark, w = paint('Mud', MUD, True), paint('Pale', SAND, True), paint('Dark', '#33291f'), P.timber('#7a5a3c')
    half = lambda z: 2.3 - 0.085 * z  # noqa: E731
    m.taper((0, 0), -0.8, 7.0, (2 * half(-0.8), 2 * half(-0.8)), (2 * half(7), 2 * half(7)), mud, skip=('bottom', 'top'))
    m.taper((0, 0), -0.8, 0.7, (4.95, 4.95), (4.7, 4.7), pale, skip=('bottom',))
    h = half(7)
    m.box((-h - 0.12, -h - 0.12, 7.0), (h + 0.12, h + 0.12, 7.2), pale)
    for a in range(4):
        M = turn(90 * a)
        m.box((-h - 0.08, -h - 0.08, 7.2), (h - 0.17, -h + 0.17, 7.75), mud, M=M, skip=('bottom',))
        for k in range(4) if lod < 2 else ():
            x = -h + 0.1 + k * (2 * h - 0.35) / 3.4
            m.taper((x + 0.12, -h + 0.045), 7.75, 8.2, (0.52, 0.25), (0.3, 0.2), mud, M=M, skip=('bottom',))
        if lod < 2:
            for z in (2.6, 4.7, 6.3):  # the beams
                for x in (-1.1, 0, 1.1):
                    y = -half(z)
                    m.box((x - 0.07, y - 0.38, z), (x + 0.07, y + 0.1, z + 0.14), w['Y'], M=M, skip=('back',))
            for z in (3.4, 5.4):
                if a or z > 4:
                    m.box((-0.13, -half(z) - 0.035, z), (0.13, -half(z) + 0.1, z + 0.75), dark, M=M, skip=('back',))
    y = -half(1.0)
    m.box((-0.85, y - 0.32, -0.3), (0.85, y + 0.3, 2.25), pale, skip=('bottom', 'back'))
    m.box((-0.55, y - 0.34, 0.05), (0.55, y - 0.3, 1.9), P.planked('#6b4c31', 0.22), skip=('back',))
    m.box((-0.75, y - 0.4, 1.9), (0.75, y - 0.24, 2.05), w['X'])
    for x in (-1.2, 1.2) if lod < 2 else ():  # the shade
        for yy in (-1.0, 1.2):
            P.pole(m, (x, yy, 7.2), (x, yy, 9.25 - 0.12 * yy), 0.05, w['Z'], n=5)
    if lod < 2:
        s = [(-1.5, -1.4, 9.38), (1.5, -1.4, 9.38), (1.5, 1.6, 9.02), (-1.5, 1.6, 9.02)]
        m.add(s, [(0, 1, 2, 3)], C._straw(), smooth=False, hint=(0, 0, 1))
        m.add([(a, b, c - 0.06) for a, b, c in s], [(0, 1, 2, 3)], C._straw(), smooth=False, hint=(0, 0, -1))
        m.add(s + [(a, b, c - 0.06) for a, b, c in s], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], C._straw(), smooth=False, hint=lambda c: Vector((c.x, c.y, 0)))
    return [((-2.35, -2.35, -0.8), (2.35, 2.35, 4.0)), ((-1.95, -1.95, 4.0), (1.95, 1.95, 7.7)), ((-0.85, -2.55, -0.3), (0.85, -2.2, 2.25))]


def ridge_sand(m, rnd, broken=False):
    """The ridge of a great roof, and the tiles nearest it, standing out of the sand that has the rest."""
    tile, rib, under, sand, w = paint('Tile', '#8d7a62', True), paint('Rib', '#a08c70'), paint('Under', '#4d4032'), paint('Sand', '#d2b57d'), P.timber('#6b533b')
    L_, top = (2.5, 0.85) if broken else (3.4, 1.15)
    tilt = 0.09 if broken else 0.05
    lift = lambda x: top + tilt * x  # noqa: E731  it lies a little on one side
    M = turn(4, 'X')
    n = round(L_ / 0.24)
    for s in (-1, 1):
        for k in range(-n, n):
            a, b = k * L_ / n, (k + 1) * L_ / n
            if broken and s < 0 and -0.6 < a < 1.0:
                continue  # here the tiles have gone and the rafters show
            m.add([(a, s * 0.1, lift(a) - 0.06), (b, s * 0.1, lift(b) - 0.06), (b, s * 1.35, lift(b) - 1.05 - 0.35), (a, s * 1.35, lift(a) - 1.4)], [(0, 1, 2, 3)], tile, smooth=False, M=M, hint=(0, s * 0.7, 1))
            if k % 2 == 0:
                m.tube([((a, s * 0.1, lift(a) - 0.03), 0.055), ((a, s * 0.7, lift(a) - 0.6), 0.055), ((a, s * 1.35, lift(a) - 1.37), 0.055)] if False else [(tuple(M @ Vector((a, s * 0.1, lift(a) - 0.05))), 0.055), (tuple(M @ Vector((a, s * 1.35, lift(a) - 1.38))), 0.055)], rib, n=5, smooth=False)
    m.add([(-L_, -0.13, lift(-L_) - 0.12), (L_, -0.13, lift(L_) - 0.12), (L_, 0.13, lift(L_) - 0.12), (-L_, 0.13, lift(-L_) - 0.12), (-L_, -0.1, lift(-L_) + 0.2), (L_, -0.1, lift(L_) + 0.2), (L_, 0.1, lift(L_) + 0.2), (-L_, 0.1, lift(-L_) + 0.2)],
          [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], rib, smooth=False, M=M)
    for s in (-1, 1):  # the ends of the ridge turn up; one has been lost
        if s > 0 or not broken:
            x, z = s * L_, lift(s * L_)
            pts = ((0, 0.05, 0.13), (0.28, 0.25, 0.13), (0.42, 0.6, 0.1), (0.28, 0.85, 0.05))
            m.tube([(tuple(M @ Vector((x + s * (a - 0.15), 0, z + b))), r) for a, b, r in pts], rib, n=6, cap_start=True, cap_end=True)
        m.add([(s * L_, 0.1, lift(s * L_) - 0.06), (s * L_, -0.1, lift(s * L_) - 0.06), (s * L_, -1.35, lift(s * L_) - 1.4), (s * L_, 1.35, lift(s * L_) - 1.4)], [(0, 1, 2, 3)], under, smooth=False, M=M, hint=(s, 0, 0))
    if broken:
        m.add([(-0.7, -0.02, lift(-0.7) - 0.2), (1.1, -0.02, lift(1.1) - 0.2), (1.1, -1.2, lift(1.1) - 1.4), (-0.7, -1.2, lift(-0.7) - 1.4)], [(0, 1, 2, 3)], under, smooth=False, M=M, hint=(0, -0.7, 1))
        for x in (-0.5, -0.1, 0.3, 0.7):
            m.strut(tuple(M @ Vector((x, -0.08, lift(x) - 0.08))), tuple(M @ Vector((x, -1.3, lift(x) - 1.36))), 0.08, 0.08, w['Y'])
    for y, long_, high in ((-1.0, 1.0, 0.36), (0.95, 0.9, 0.52)):  # sand heaped against it
        grid(m, 10, 4, lambda u, v, y=y, q=long_, h=high: ((L_ + 0.35) * (2 * u - 1), y + 0.75 * (2 * v - 1), -0.06 + h * math.sin(math.pi * u) ** 0.6 * math.sin(math.pi * v) * (1 + 0.15 * math.sin(7 * u))), sand)
    for k in range(4):
        m.box((-0.16, -0.1, -0.02), (0.16, 0.1, 0.03), tile, M=T(rnd.uniform(-L_ * 0.8, L_ * 0.8), -1.5, 0.0) @ turn(rnd.uniform(0, 90)) @ turn(12, 'X'))


# -- the Coast -------------------------------------------------------------------------------------------------------------------------------------------

def bone_hut(m, rnd, lod=0):
    """A shelter from storms on the open black sand: ribs for rafters, old sailcloth and hide over them, stones on the hem; a bench each side within."""
    bone, old, st = paint('Bone', '#d9d0ba', True), paint('BoneOld', '#a89c82', True), P.stone(0.6, 0.28, hexcol='#5f6063')
    hide, inner, w = paint('Hide', '#857259', True), paint('HideIn', '#4d4234', True), P.timber(P.WOOD_DARK)
    arc = [(-2.45, 0.35), (-2.3, 1.15), (-1.85, 1.9), (-1.1, 2.45), (0, 2.7), (1.1, 2.45), (1.85, 1.9), (2.3, 1.15), (2.45, 0.35)]
    ys = (-2.0, -1.0, 0.0, 1.0, 2.0)
    for s in (-1, 1):
        a, b = sorted((s * 2.15, s * 2.75))
        m.box((a, -2.15, -0.5), (b, 2.15, 0.62), st, skip=('bottom',))
    sag = lambda j: -0.06 if j % 2 else 0.0  # noqa: E731
    rows = [[(x, -2.1 + 4.2 * j / 8, z + sag(j) * (z > 1)) for x, z in arc] for j in range(9)]
    f = [(9 * j + i, 9 * j + i + 1, 9 * j + i + 10, 9 * j + i + 9) for j in range(8) for i in range(8)]
    m.add([p for r in rows for p in r], f, hide, smooth=lod == 0, hint=lambda c: Vector((c.x, 0, c.z)))
    m.add([(x * 0.985, y, z - 0.03) for r in rows for x, y, z in r], f, inner, smooth=False, hint=lambda c: Vector((-c.x, 0, 0.9 - c.z)))
    m.add([(x, 2.08, z) for x, z in arc] + [(2.45, 2.08, -0.3), (-2.45, 2.08, -0.3)], [tuple(range(11))], P.planked('#5d5142', 0.3), smooth=False, hint=(0, 1, 0))
    m.add([(x, 2.03, z) for x, z in arc] + [(2.45, 2.03, -0.3), (-2.45, 2.03, -0.3)], [tuple(range(11))], P.planked('#4d4234', 0.3), smooth=False, hint=(0, -1, 0))
    if lod < 2:
        for k, y in enumerate(ys):  # the ribs, outside, their ends crossing over the ridge
            for s in (-1, 1):
                pts = [(s * 2.62, y, -0.35, 0.13), (s * 2.55, y, 0.6, 0.13), (s * 2.36, y, 1.25, 0.12), (s * 1.92, y, 1.98, 0.1), (s * 1.12, y, 2.55, 0.085), (0, y, 2.84, 0.065), (-s * 0.4, y + 0.06 * s, 3.05 + 0.04 * k % 0.1, 0.02)]
                m.tube([(p[:3], p[3]) for p in pts], bone if (k + (s > 0)) % 3 else old, n=6 if lod == 0 else 4, cap_end=True)
        m.tube([((0, -2.3, 2.92), 0.09), ((0, 2.3, 2.92), 0.09)], old, n=6, cap_start=True, cap_end=True)
        for s in (-1, 1):  # half the front is hung with hide
            m.add([(s * 2.44, -2.12, 0.3), (s * 0.85, -2.12, 0.0), (s * 0.75, -2.12, 2.5), (s * 1.1, -2.12, 2.44), (s * 1.85, -2.12, 1.9), (s * 2.3, -2.12, 1.15)], [tuple(range(6))], hide, smooth=False, hint=(0, -1, 0))
            m.add([(s * 2.44, -2.08, 0.3), (s * 0.85, -2.08, 0.0), (s * 0.75, -2.08, 2.5), (s * 1.1, -2.08, 2.44), (s * 1.85, -2.08, 1.9), (s * 2.3, -2.08, 1.15)], [tuple(range(6))], inner, smooth=False, hint=(0, 1, 0))
    if lod == 0:
        for s in (-1, 1):
            m.box((min(s * 1.65, s * 2.1), -1.5, 0.38), (max(s * 1.65, s * 2.1), 1.7, 0.45), w['Y'])
            for y in (-1.2, 0.1, 1.4):
                m.box((s * 1.88 - 0.12, y - 0.1, 0), (s * 1.88 + 0.12, y + 0.1, 0.38), old, skip=('bottom', 'top'))
            for k in range(5):
                lump(m, rnd, (s * 2.92, -1.8 + 0.9 * k, 0), (0.26, 0.22, 0.24), paint('Stone', '#55565a'), n=6, rings=2)
        for k in range(8):
            a = 2 * math.pi * k / 8
            lump(m, rnd, (0.42 * math.cos(a), 0.3 + 0.42 * math.sin(a), 0), (0.13, 0.11, 0.12), paint('Stone', '#55565a'), n=5, rings=2)
        m.lathe([(0.36, 0.02), (0.15, 0.05), (0, 0.06)], paint('Ash', '#79736d'), n=8, smooth=False, M=T(0, 0.3, 0))
        for k in range(6):
            P.pole(m, (-0.95 + 0.14 * k, 1.5, 0.08 + 0.13 * (k % 2)), (-0.95 + 0.14 * k, 1.98, 0.08 + 0.13 * (k % 2)), 0.06, w['Y'], n=5)
        P.lantern(m, (0, 0.9, 2.62), r=0.17, paper=kits.LANTERN_CREAM)
    side = [(((s * 2.1 if s > 0 else -2.8), -2.15, -0.5), ((2.8 if s > 0 else -2.1), 2.15, 1.7)) for s in (-1, 1)]
    return side + [((-2.5, 1.98, -0.4), (2.5, 2.15, 2.8)), ((-2.1, -2.12, 2.35), (2.1, 2.1, 2.95))] + [((min(s * 0.85, s * 2.4), -2.17, 0), (max(s * 0.85, s * 2.4), -2.05, 2.3)) for s in (-1, 1)]


# -- the Fens ----------------------------------------------------------------------------------------------------------------------------------------------

def light_island(m, rnd):
    """A bare pale rock hardly out of the water. In its middle a round floor is worn smooth, with nine small hollows about it."""
    pale, wet, worn, hole = paint('Isle', '#b9bab0', True), paint('IsleWet', '#6d726c', True), paint('IsleWorn', '#d3d3c8'), paint('Hollow', '#7b7d75')
    n = 26
    far = [1 + 0.11 * math.sin(2 * a + 0.6) + 0.07 * math.sin(3 * a + 2) + 0.04 * math.sin(7 * a) for a in (2 * math.pi * k / n for k in range(n))]
    rings = ((1.0, -1.3), (0.95, -0.35), (0.88, 0.1), (0.72, 0.5), (0.53, 0.78), (0.43, 0.86))
    v = []
    for j, (q, z) in enumerate(rings):
        for k in range(n):
            a = 2 * math.pi * k / n
            f = far[k] if j < 5 else 1
            v.append((5.4 * q * f * math.cos(a), 4.5 * q * f * math.sin(a), z + (0.1 * math.sin(4 * a + j) if 0 < j < 5 else 0)))
    face = lambda j: [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]  # noqa: E731
    m.add(v, face(0) + face(1), wet, smooth=False, hint=lambda c: Vector((c.x, c.y, 2)))
    m.add(v, face(2) + face(3) + face(4), pale, smooth=False, hint=(0, 0, 1))
    m.add(v, [tuple(5 * n + k for k in range(n))], worn, smooth=False, hint=(0, 0, 1))
    for k in range(9):
        a, q = 2 * math.pi * k / 9 + math.pi / 2 + rnd.uniform(-0.13, 0.13), rnd.uniform(0.84, 1.08)
        m.lathe([(0.19, 0.866), (0.13, 0.873), (0, 0.87)], hole, n=7, smooth=False, M=T(1.75 * q * math.cos(a), 1.45 * q * math.sin(a), 0) @ turn(47 * k) @ Matrix.Diagonal((rnd.uniform(0.7, 1.15), rnd.uniform(0.6, 0.9), 1, 1)), hint=(0, 0, 1))
    lump(m, rnd, (0.15, 0.1, 0.8), (0.62, 0.42, 0.22), pale, n=8, rings=2)  # a flat stone to sit on
    for a, b in (((-3.4, -0.6), (-1.1, 0.5)), ((1.2, -0.4), (2.9, -1.9))):  # old cracks
        d = (Vector((*b, 0)) - Vector((*a, 0)))
        e = Vector((-d.y, d.x, 0)).normalized() * 0.035
        inner = min((a, b), key=lambda p: math.hypot(*p))
        o = Vector((*inner, 0.868))
        w = (o - Vector((0, 0, 0.868))).normalized()
        m.add([o - e, o + e, o + w * 0.75], [(0, 1, 2)], hole, smooth=False, hint=(0, 0, 1))
    for a, q, r in ((200, 0.9, 0.75), (235, 0.97, 0.5), (35, 0.92, 0.85), (62, 1.0, 0.45), (120, 0.95, 0.6), (318, 0.98, 0.4)):
        t = math.radians(a)
        lump(m, rnd, (5.1 * q * math.cos(t), 4.2 * q * math.sin(t), -0.15), (r, r * 0.8, r * 1.05), pale if r > 0.55 else wet, n=7, rings=3)


def rise_slab(m, rnd):
    """One pale slab, worn on its upper face; water stands under it."""
    edge = [(-0.74, -0.2), (-0.52, -0.52), (-0.08, -0.6), (0.2, -0.5), (0.6, -0.56), (0.8, -0.12), (0.66, 0.3), (0.22, 0.42), (0.02, 0.66), (-0.4, 0.58), (-0.6, 0.24)]
    n = len(edge)
    v = [(x * 0.86, y * 0.86, -0.3) for x, y in edge] + [(x, y, -0.04) for x, y in edge] + [(x * 0.93, y * 0.93, 0.06 + 0.02 * math.sin(3 * x + 5 * y)) for x, y in edge]
    ring = lambda j: [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]  # noqa: E731
    m.add(v, ring(0) + [tuple(range(n))], paint('IsleWet', '#6d726c', True), smooth=False, hint=lambda c: Vector((c.x, c.y, -1 if c.z < -0.29 else 0)))
    v.append((0.05, 0.0, 0.03))  # worn a little hollow
    m.add(v, ring(1) + [(2 * n + k, 2 * n + (k + 1) % n, 3 * n) for k in range(n)], paint('IsleWorn', '#d3d3c8'), smooth=False, hint=lambda c: Vector((c.x, c.y, 1)))
    m.add([(-0.28, -0.5, 0.055), (-0.24, -0.51, 0.055), (0.12, 0.05, 0.05), (0.36, 0.33, 0.075), (0.08, 0.07, 0.05)], [(0, 1, 2, 4), (2, 3, 4)], paint('Hollow', '#7b7d75'), smooth=False, hint=(0, 0, 1))


# -- the Southern Wilds ------------------------------------------------------------------------------------------------------------------------------------------

def _stockade(m, rnd, lod, state):
    """wildwood.stockade's wall in another state: `mended` with raw new stakes and planks, or `leaning` outward on props."""
    log, new, dark = paint('Log', '#80603c', True), paint('LogNew', '#b58e58', True), paint('LogDark', '#5f452d', True)
    deck, cord = paint('Deck', '#9a7a50', True), paint('Cord', '#a5342a')
    n = (26, 13, 6)[lod]
    wide = 12.1 / n
    lean = lambda x: 16 * math.exp(-((x + 1.0) / 2.6) ** 2) if state == 'leaning' else 0  # noqa: E731  degrees, most a little left of the middle
    for k in range(n):
        x, h = -6.05 + wide * (k + 0.5), 4.2 + rnd.uniform(-0.22, 0.22)
        fresh = state == 'mended' and -2.9 < x < 0.4
        if fresh:
            h = 3.75 + rnd.uniform(-0.3, 0.3)
        m.lathe([(wide * 0.53, -1.2), (wide * 0.5, h - 0.5), (0, h + 0.15)], new if fresh else log, n=(7, 5, 4)[lod], smooth=lod == 0, M=T(x, 0, 0) @ turn(lean(x), 'X'))
    for z in (1.2, 3.0):
        for a, b in ((-6.05, -3.0), (-3.0, 0.5), (0.5, 6.05)):
            t = math.radians(lean((a + b) / 2)) if state == 'leaning' else 0
            m.box((a, 0.18 - z * math.sin(t), z), (b, 0.38 - z * math.sin(t) * 0.9, z + 0.22), new if state == 'mended' and a == -3.0 else dark)
    if lod < 2:
        m.box((-6.05, 0.3 if state == 'mended' else 0.42, 2.55), (6.05, 1.7, 2.7), deck)
        for x in (-4.5, 0, 4.5):
            m.box((x - 0.1, 1.5, -0.8), (x + 0.1, 1.7, 2.55), dark)
        run = [(x, -0.36 - 3.5 * math.sin(math.radians(lean(x))), 3.5 - 0.24 * abs(math.sin(math.pi * x / 6))) for x in [-6 + 12 * i / 16 for i in range(17)]]
        m.tube([(p, 0.07) for p in run], cord, n=5 if lod == 0 else 3, cap_start=True, cap_end=True)
        if state == 'mended':
            for z, a, b, t in ((0.75, -3.3, 0.9, 2), (1.7, -3.1, 0.6, -3), (2.5, -3.4, 0.8, 1.5)):  # planks nailed over the seam
                m.box((a, -0.36, -0.13), (b, -0.28, 0.13), new, M=T(0, 0, z) @ turn(t, 'Y'))
                for x in (a + 0.2, (a + b) / 2, b - 0.2) if lod == 0 else ():
                    m.box((x - 0.03, -0.375, -0.03), (x + 0.03, -0.36, 0.03), iron(), M=T(0, 0, z) @ turn(t, 'Y'))
            if lod == 0:
                for k in range(4):  # stakes left over
                    P.pole(m, (1.2 + 0.05 * k, -0.7 - 0.26 * k, 0.12), (4.6 + 0.1 * k, -0.62 - 0.24 * k, 0.12), 0.12, new, n=6)
        else:
            for x in (-2.7, -0.9, 0.8):  # props against the lean, a stone under each
                y = -0.32 - 2.4 * math.sin(math.radians(lean(x)))
                m.strut((x - 0.1, -2.15, -0.2), (x, min(y, -0.95), 2.5), 0.2, 0.2, new)
                lump(m, rnd, (x - 0.1, -2.25, -0.05), (0.38, 0.3, 0.24), paint('Stone', '#77766d'), n=6, rings=2)
            m.box((-3.0, -1.14, 2.42), (1.1, -0.96, 2.6), new)
    front = -1.2 if state == 'leaning' else -0.3
    out = [((-6.05, -0.3, -1), (6.05, 0.3, 4.2)), ((-6.05, 0.3, 2.4), (6.05, 1.7, 2.7))]
    return out + ([((-3.4, front, 1.6), (1.4, -0.3, 4.0))] + [((x - 0.35, -2.35, 0), (x + 0.15, -1.2, 1.5)) for x in (-2.7, -0.9, 0.8)] if state == 'leaning' else [((1.1, -1.6, 0), (4.8, -0.5, 0.26))])


_OPEN = ()  # nobody bumps into it
_PEN = [((-3.45, -3.0, 0), (-0.65, -2.8, 1.3)), ((0.65, -3.0, 0), (3.45, -2.8, 1.3)), ((-3.45, 2.8, 0), (3.45, 3.0, 1.3)), ((-3.45, -2.8, 0), (-3.25, 2.8, 1.3)), ((3.25, -2.8, 0), (3.45, 2.8, 1.3)), ((-2.9, 1.85, 0), (-0.9, 2.55, 0.5))]
_SMALL = [
    ('walkBay', walk_bay, 4.8, 8.7, [((-2.05, -1.62, -0.3), (2.05, 1.62, 0)), ((-1.98, -1.55, 0), (-1.78, 1.55, 1.0)), ((1.78, -1.55, 0), (1.98, 1.55, 1.0)), ((-1.98, 1.33, 0), (1.98, 1.53, 1.0)), ((-1.7, 0.92, 0), (1.7, 1.34, 0.48)),
                                     ((-2.05, -4.32, 0), (2.05, -4.18, 1.0)), *[((x - 0.12, y - 0.12, 1.0), (x + 0.12, y + 0.12, 2.4)) for x in (-1.88, 1.88) for y in (-1.42, 1.42)]]),
    ('ruinStairSunk', ruin_stair, 4.0, 5.0, [((-1.56, 0.84, -2.0), (1.56, 2.3, 0.1)), *[((-1.4, 0.9 - 0.33 * (k + 1), -2.05), (1.4, 0.9 - 0.33 * k, 0.1 - 0.2 * (k + 1))) for k in range(9)], ((-1.9, 0.5, -2.0), (-1.42, 2.3, 0.5)), ((-1.9, -2.3, -2.0), (-1.42, 0.5, -0.1)), ((1.42, 0.7, -2.0), (1.85, 2.3, 0.2))]),
    ('stockPen', stock_pen, 7.0, 8.6, _PEN),
    ('ashDrift', ash_drift, 5.4, 3.4, _OPEN),
    ('lavaCrack', lava_crack, 6.0, 1.7, _OPEN),
    ('slagHeap', slag_heap, 3.7, 3.4, [((-1.3, -1.05, 0), (1.35, 1.2, 0.75)), ((-0.45, -0.5, 0.75), (1.05, 0.85, 1.5))]),
    ('oreHeapRust', lambda m, rnd: ore_heap(m, rnd, 'Rust'), 2.6, 2.6, [((-0.9, -0.9, 0), (0.9, 0.9, 0.55))]),
    ('oreHeapRed', lambda m, rnd: ore_heap(m, rnd, 'Red'), 2.6, 2.6, [((-0.9, -0.9, 0), (0.9, 0.9, 0.55))]),
    ('oreCartRed', lambda m, rnd: ore_cart(m, rnd, 'Red'), 1.7, 1.2, [((-0.8, -0.5, 0), (0.8, 0.5, 1.05))]),
    ('brickStack', brick_stack, 2.8, 1.8, [((-1.05, -0.6, 0), (1.05, 0.6, 0.75)), ((-1.05, -0.6, 0.75), (0.5, 0.6, 1.0))]),
    ('lotsBoard', lots_board, 2.9, 1.0, [((-1.27, -0.1, 0), (1.27, 0.12, 2.2))]),
    ('loadingRamp', loading_ramp, 4.0, 2.4, [((-2.0 + 2.72 * k / 9, -0.95, -0.2), (-2.0 + 2.72 * (k + 1) / 9, 1.12, 0.1 * (k + 0.5))) for k in range(9)] + [((0.72, -1.2, -0.3), (2.03, 1.2, 0.92)), ((0.8, -1.14, 0.92), (1.96, -1.02, 1.7)), ((0.85, 0.58, 0.92), (1.85, 1.13, 1.5))]),
    ('jadeBlocks', jade_blocks, 3.8, 2.6, [((-1.7, 0.0, 0), (-0.4, 0.95, 0.95)), ((0.1, 0.1, 0), (1.6, 1.1, 0.84)), ((0.7, -1.1, 0), (1.55, -0.3, 0.66)), ((-1.3, -1.0, 0), (0.2, -0.2, 1.0))]),
    ('ridgeSandA', ridge_sand, 7.9, 3.8, [((-3.4, -0.75, -0.2), (3.4, 0.75, 0.55)), ((-3.4, -0.22, 0.55), (3.4, 0.22, 1.25))]),
    ('ridgeSandB', lambda m, rnd: ridge_sand(m, rnd, True), 6.1, 3.8, [((-2.5, -0.65, -0.2), (2.5, 0.65, 0.4)), ((-2.5, -0.2, 0.4), (2.5, 0.2, 0.9))]),
    ('lightIsland', light_island, 13.0, 10.6, [((-4.9, -2.4, -1.3), (4.9, 2.4, 0.12)), ((-3.6, -3.8, -1.3), (3.6, 3.8, 0.12)), ((-3.9, -2.1, 0), (3.9, 2.1, 0.45)), ((-2.7, -3.0, 0), (2.7, 3.0, 0.45)), ((-2.9, -1.6, 0), (2.9, 1.6, 0.7)), ((-1.9, -2.2, 0), (1.9, 2.2, 0.7)), ((-2.1, -1.25, 0), (2.1, 1.25, 0.86)), ((-1.3, -1.75, 0), (1.3, 1.75, 0.86))]),
    ('riseSlab', rise_slab, 1.7, 1.5, [((-0.62, -0.5, -0.3), (0.62, 0.5, 0.05))]),
]
_LAND = [
    ('terraceFoot', terrace_foot, 8.0, 3.9), ('iceArch', ice_arch, 14.4, 6.2), ('waterDome', water_dome, 5.2, 5.4), ('mudTower', mud_tower, 5.4, 5.8), ('boneHut', bone_hut, 6.5, 4.8),
    ('stockadeMended', lambda m, rnd, lod: _stockade(m, rnd, lod, 'mended'), 12.2, 3.6), ('stockadeLeaning', lambda m, rnd, lod: _stockade(m, rnd, lod, 'leaning'), 12.2, 5.4),
]
MAKE = {row[0]: row[1] for row in _SMALL}
STAND = {row[0]: row[1] for row in _LAND}


def standing(spec, lod=0):
    m = kit.Model(L._name(spec, lod))
    cols = STAND[spec['name']](m, random.Random(spec['name']), lod)
    return L._out(m, list(cols), max(b[1][2] for b in cols))


L.RECIPES['yonder'] = standing
kits.PROPS['yonder'] = lambda m, spec: MAKE[spec['name']](m, random.Random(spec['seed']))
BUILDINGS = [(name, w, d, {'land': 'yonder'}) for name, _, w, d in _LAND]
PROPS = [(name, w, d, {'prop': 'yonder'}, list(cols)) for name, _, w, d, cols in _SMALL]
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
