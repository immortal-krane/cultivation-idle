# NOT APPROVED. The owner agreed on 2026-12-19 to build no mines in these lands for now (OWNER-DECISIONS.md item 14).
# Never built or looked at. Kept only in case they change their mind; no build list names it.
"""A cavern for each land that names a mine and had none, and Kilnrow's own (Red Dust): a set with its own colour sheet, `--set caves`.
Carved and lit as the Foothills' caverns are (caverns.py); `cavern_<place>` lies behind the mouth of that name.
"""
import math
import sys

import bpy
from mathutils import Matrix, Vector

import caverns
import country as C
import furniture
import kit
import kits
import parts as P
from furniture import table

_kit_mat = furniture.mat
OWN = {'pondWater': ('#35504a', 2, 0.05), 'straw': (C.STRAW, 9, 0.2), 'hoopIron': ('#3c3a38', 5, 0.14)}


def mat(name):
    """A material by its name, made here if no other piece of the set has made it."""
    m = bpy.data.materials.get(name)
    if m is not None:
        return m
    if name in OWN:
        h, s, d = OWN[name]
        return kit.painted(name, h, scale=s, depth=d)
    if name.startswith('flat'):
        return P.flat('#' + name[4:10])
    if name.startswith('planked'):
        return P.planked('#' + name[7:13], float(name.split('_')[1]))
    if name.startswith('timber'):
        return P.timber('#' + name[6:12])[name[-1]]
    if name.startswith('lanternPaper'):
        return kit.painted(name, '#' + name[12:18], scale=7, depth=0.05)
    if name.startswith('kitCloth'):
        return kit.painted(name, '#' + name[8:14], scale=3, depth=0.08)
    if name.startswith('jar'):
        return kit.painted(name, '#' + name[-6:], scale=6, depth=0.14, rough=0.5)
    return _kit_mat(name)


for mod in list(sys.modules.values()):
    if getattr(mod, 'mat', None) is _kit_mat:
        mod.mat = mat

I = Matrix.Identity(4)


def rockwall(name, hexcol, depth=0.2):
    return kit.painted(name, hexcol, scale=2.2, depth=depth)


def root(c, pts, r0, r1, bark, n=7):
    """A root: thick where it comes in, thin where it ends."""
    pts = [Vector(p) for p in pts]
    c.m.tube([(p, r0 + (r1 - r0) * k / (len(pts) - 1)) for k, p in enumerate(pts)], bark, n=n, cap_start=True, cap_end=True, side_ref=(1, 0, 0) if abs((pts[-1] - pts[0]).z) > 0.7 * (pts[-1] - pts[0]).length else (0, 0, 1))


def hangings(c, n, where, long, r, m, keep=0.0):
    """Thin roots or vines from the roof. `where`: (x, y, floor, how far about); `keep`: clear of the middle."""
    x0, y0, z, far = where
    for _ in range(n):
        a, d = c.rnd.uniform(0, 6.28), keep + (far - keep) * math.sqrt(c.rnd.random())
        x, y = x0 + d * math.cos(a), y0 + d * math.sin(a)
        if not c.open(x, y, z + 1.0):
            continue
        top = c.roof(x, y, z)
        ln = min(c.rnd.uniform(0.4, 1.0) * long, top - z - 2.5)
        if ln < 0.3:
            continue
        pts = [Vector((x, y, top + 0.3))]
        for k in range(3):
            pts.append(pts[-1] + Vector((c.rnd.uniform(-0.12, 0.12), c.rnd.uniform(-0.12, 0.12), -(ln + 0.3) / 3)))
        root(c, pts, r * c.rnd.uniform(0.7, 1.3), r * 0.25, m, n=5)


def lump(c, at, size, m):
    C._rock(c.m, c.rnd, at, size, m)


# -- the Southern Wilds: the old amber pits ------------------------------------------------------------------------

def amber(c):
    """Earth, not rock: brown loam held up by the roots of trees that were old when the pits were dug. A crooked way in, a round hall
    with a taproot down its middle and the day falling beside it, a sorters' room, and at the bottom the lump nobody would break."""
    c.tunnel([(0, 0, 0), (1.0, 8, -0.4), (-1.8, 15, -1.5), (0, 22, -2.2)], 1.7, 2.8)
    c.chamber((0, 28.5, -2.2), 7.4, 6.6)
    c.tunnel([(0, 28.5, -2.2), (10, 31.5, -3.4), (17, 38, -4.6)], 1.75, 2.8)
    c.chamber((18, 40.5, -4.6), 4.8, 4.4)
    c.tunnel([(0, 28.5, -2.2), (-10.5, 34, -2.6)], 1.6, 2.7)
    c.chamber((-11.5, 35, -2.6), 3.7, 3.4)
    c.tunnel([(18, 40.5, -4.6), (9, 48.5, -5.4)], 1.7, 2.8)
    c.tunnel([(7, 49, -5.4), (-4, 44, -4.0), (-11.5, 35, -2.6)], 1.65, 2.8)
    c.chamber((6.5, 50, -5.4), 4.8, 5.2)
    c.shaft(3.6, 30.5, 2.5, 11.0, 1.35)
    c.pillar(-1.2, 29.8, 0.9)
    loam, bark, pale = rockwall('caveLoam', '#55422f', 0.24), kit.painted('rootBark', '#6b553d', scale=5, depth=0.22, grain='Z'), kit.painted('rootFine', '#8a7455', scale=6, depth=0.16)
    c.carve(P.flat('#3f3226', name='caveLoamFloor'), loam)
    c.mouth(1.7, 2.8)
    c.daylight(0, 15)
    # The taproot, and what it holds up.
    for k in range(9):
        a = k * 0.698 + 0.2
        u = Vector((math.cos(a), math.sin(a), 0))
        o = Vector((-1.2, 29.8, 0))
        r, out = c.rnd.uniform(0.2, 0.36), c.rnd.uniform(1.7, 3.0)
        root(c, [o + u * 2.6 + Vector((0, 0, 4.9)), o + u * 1.15 + Vector((0, 0, 3.0)), o + u * 0.98 + Vector((0, 0, 0.2)), o + u * 1.35 + Vector((0, 0, -1.7)), o + u * out + Vector((0, 0, -2.42))], r * 1.2, r * 0.45, bark)
    c.cols.append([-2.45, 28.55, -2.3, 0.05, 31.05, 3.0])
    # Roots across the ways, over your head, and down the walls.
    for x, y, z, r, tilt in ((0.4, 5.5, -0.2, 0.17, 0.3), (0.2, 11.4, -0.9, 0.24, -0.4), (-1.0, 18.4, -1.8, 0.2, 0.2), (6.2, 30.4, -2.8, 0.26, 0.3), (14, 35.0, -4.0, 0.2, -0.3), (-6.2, 31.7, -2.4, 0.2, 0.2), (1.0, 46.4, -4.7, 0.25, 0.3)):
        top = z + 2.55
        root(c, [(x - 2.3, y - tilt, top - 0.9), (x - 0.9, y, top + 0.12), (x + 0.8, y + tilt, top + 0.05), (x + 2.3, y + tilt * 2, top - 1.2)], r, r * 0.6, bark)
    for k in range(16):
        x, y, z, far = ((0, 28.5, -2.2, 7.4), (18, 40.5, -4.6, 4.8), (6.5, 50, -5.4, 4.8), (-11.5, 35, -2.6, 3.7))[k % 4]
        a = c.rnd.uniform(0, 6.28)
        d = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-d.y, d.x, 0))
        hi = c.reach((x, y, z + 2.6), d)
        lo = c.reach(Vector((x, y, z + 0.7)) + side * 0.6, d)
        if (hi - Vector((x, y, hi.z))).length > far + 1.2 or (lo - Vector((x, y, lo.z))).length > far + 1.2:
            continue  # a way out, not a wall
        root(c, [hi + d * 0.2 + Vector((0, 0, 0.8)), hi - d * 0.1, (hi + lo) / 2 - d * 0.12, lo - d * 0.12, lo - d * 0.7 + Vector((0, 0, -0.75))], c.rnd.uniform(0.1, 0.2), 0.05, bark, n=6)
    hangings(c, 22, (0, 28.5, -2.2, 6.4), 2.6, 0.035, pale)
    hangings(c, 9, (18, 40.5, -4.6, 3.8), 1.4, 0.03, pale)
    hangings(c, 9, (6.5, 50, -5.4, 4.0), 1.6, 0.03, pale, keep=1.6)
    # Amber: most of it dull in the earth, a few lumps lit through by a lamp set behind them.
    dull, deep, lit = kit.painted('amberDull', '#b8752c', scale=4, depth=0.14, rough=0.3), kit.painted('amberDeep', '#8a4a1c', scale=4, depth=0.14, rough=0.3), mat('lanternPaperffa040')
    for at, to in (((18, 40.5, -4.6), (1, 0.2)), ((18, 40.5, -4.6), (0.35, 1)), ((6.5, 50, -5.4), (1, 0.35))):
        c.vein(at, to, 'amber', dull, n=20, wide=1.6)
        p = c.reach((at[0], at[1], at[2] + 1.6), (*to, 0))
        d = Vector((*to, 0)).normalized()
        for k in range(5):
            q = p + Vector((-d.y, d.x, 0)) * c.rnd.uniform(-1.6, 1.6) + Vector((0, 0, c.rnd.uniform(-0.8, 1.0)))
            q = c.reach(q - d * 1.4, d, 4.0)
            s = c.rnd.uniform(0.1, 0.24)
            lump(c, tuple(q), (s * 1.4, s, s), lit if k < 2 else deep)
    # The great lump, sitting on the earth it was dug from, a frond folded in it.
    X, Y, Z = 6.2, 52.2, -5.4
    c.m.lathe([(0, -0.25), (0.95, -0.2), (1.22, 0.45), (1.12, 1.25), (0.78, 1.95), (0.34, 2.3), (0, 2.38)], lit, n=11, smooth=False, M=Matrix.Translation((X, Y, Z)) @ kit.rot_z(17) @ Matrix.Diagonal((1.0, 0.72, 1.0, 1)))
    c.cols.append([X - 1.2, Y - 0.85, Z - 0.2, X + 1.2, Y + 0.85, Z + 2.2])
    leaf = mat('flat3a2412')
    stem = [Vector((X - 0.38, Y - 0.86, Z + 0.35)), Vector((X - 0.16, Y - 0.9, Z + 0.85)), Vector((X + 0.12, Y - 0.86, Z + 1.3)), Vector((X + 0.42, Y - 0.72, Z + 1.62))]
    c.m.tube([(p, 0.022 - 0.004 * k) for k, p in enumerate(stem)], leaf, n=4, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    for k in range(13):
        t = k / 12 * 2.98
        i = min(2, int(t))
        p, way = stem[i].lerp(stem[i + 1], t - i), (stem[i + 1] - stem[i]).normalized()
        out = Vector((way.z, 0, -way.x))
        ln = 0.34 * (1 - k / 15)
        for s in (-1, 1):
            tip = p + (out * s + way * 0.6) * ln + Vector((0, 0.05 * ln, 0))
            c.m.add([p - way * 0.03, p + way * 0.04, tip], [(0, 1, 2)], leaf, smooth=False, hint=(0, -1, 0))
    c.light(X, Y - 1.5, Z + 1.4, 7)
    c.spot('stand', I, X - 0.2, Y - 2.6, 180, z=Z)
    lump(c, (X - 1.75, Y - 0.2, Z + 0.1), (0.4, 0.34, 0.3), dull)
    lump(c, (X + 1.7, Y - 0.35, Z + 0.08), (0.3, 0.3, 0.24), deep)
    # The sorters' room.
    T = c.at(-12.4, 36.6, -2.6, -20)
    table(c, T, w=2.0, d=0.8, seats=0)
    for k in range(14):
        s = c.rnd.uniform(0.03, 0.075)
        lump(c, tuple(T @ Vector((-0.8 + 0.12 * k, c.rnd.uniform(-0.25, 0.22), 0.77 + s * 0.6))), (s * 1.3, s, s), (dull, deep, lit)[k % 3])
    wick = kit.painted('wickerPit', '#8f7148', scale=9, depth=0.25)
    for x, y in ((-13.9, 35.0), (-9.6, 36.9), (-13.4, 33.4)):
        c.m.lathe([(0, 0.02), (0.26, 0.0), (0.36, 0.42), (0.33, 0.42), (0.25, 0.3), (0, 0.33)], wick, n=11, M=Matrix.Translation((x, y, -2.6)), smooth=False)
        for k in range(5):
            lump(c, (x + c.rnd.uniform(-0.18, 0.18), y + c.rnd.uniform(-0.18, 0.18), -2.24), (0.09, 0.08, 0.07), dull if k % 2 else deep)
        c.cols.append([x - 0.36, y - 0.36, -2.6, x + 0.36, y + 0.36, -2.18])
    c.hang(-11.3, 34.6, -2.6, 8, low=2.5)
    c.hang(-3.4, 25.6, -2.2, 10)
    c.hang(17.2, 39.4, -4.6, 9)
    c.hang(0.5, 9.0, -0.5, 8, low=2.35)
    c.hang(3.2, 47.2, -5.0, 7, low=2.35)
    # Where a pit was sunk and filled again, a ladder left standing in it; spoil about.
    lad = P.timber('#7d5a36')
    a, b = Vector((5.9, 26.2, -2.2)), Vector((7.3, 25.4, 1.3))
    side = Vector((b - a).cross(Vector((0, 0, 1)))).normalized() * 0.26
    for s in (-1, 1):
        P.pole(c.m, a + side * s, b + side * s, 0.045, lad['Z'], n=5)
    for k in range(9):
        q = a.lerp(b, (k + 0.6) / 9.6)
        P.pole(c.m, q - side * 1.15, q + side * 1.15, 0.03, lad['X'], n=5)
    c.rubble([(-5.2, 24.6, -2.2), (5.4, 33.6, -2.2), (20.8, 38.0, -4.6), (9.6, 52.4, -5.4)], 0.5)
    for x, y, z, f, look in ((-10.6, 36.0, -2.6, 70, 'miner'), (3.0, 26.0, -2.2, 150, 'miner')):
        c.spot('stand', I, x, y, f, z=z, look=look)


PLANS = {'amber': (amber, 'cavern_amberPits', 0.42)}
caverns.PLANS.update({k: v[0] for k, v in PLANS.items()})
CAVERNS = [(v[1], 10.0, 10.0, {'cavern': k, 'rough': v[2]}) for k, v in PLANS.items()]
BUILDINGS = []
