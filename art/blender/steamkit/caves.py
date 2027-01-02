"""What lies behind a mine's mouth where it is not the Foothills' mine: Kilnrow's (Red Dust), a set with its own colour sheet, `--set caves`.
Carved and lit as the Foothills' caverns are (caverns.py); `cavern_<village>` lies behind that village's mouth.
"""
import importlib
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


# -- Red Dust: the Kilnrow diggings --------------------------------------------------------------------------------

def bricks(c, x, y, z, face, n=6, rows=5, raw=True):
    """Bricks stacked to dry with gaps for the air, each course across the last."""
    M = c.at(x, y, z, face)
    tones = [mat(t) for t in (('flat9a5a3c', 'flat8f5236') if raw else ('flat7f3626', 'flat8a3e2c'))]
    w = n * 0.17
    for k in range(rows):
        for i in range(n if k % 2 == 0 else 3):
            if k == rows - 1 and i % 3 == 2:
                continue
            u = -w / 2 + 0.17 * (i + 0.5) if k % 2 == 0 else (-w / 2 + 0.13 + (w - 0.26) * i / 2)
            a, b = (0.06, 0.26) if k % 2 == 0 else (0.13, 0.055)
            if k % 2 == 0:
                c.m.box((u - a, -b, k * 0.1), (u + a, b, k * 0.1 + 0.095), tones[(i + k) % 2], M=M)
            else:
                for v in (-0.17, 0.0, 0.17):
                    c.m.box((u - a, v - b, k * 0.1), (u + a, v + b, k * 0.1 + 0.095), tones[(i + k) % 2], M=M)
    c.solid(M, (-w / 2, -0.27, 0), (w / 2, 0.27, rows * 0.1))


def bigjar(c, x, y, z, s, m, lid=None):
    c.m.lathe([(0, 0), (0.22 * s, 0), (0.42 * s, 0.38 * s), (0.44 * s, 0.62 * s), (0.27 * s, 0.92 * s), (0.25 * s, 1.0 * s), (0.31 * s, 1.05 * s), (0.24 * s, 1.05 * s), (0.2 * s, 0.95 * s), (0, 0.93 * s)], m, n=12, M=Matrix.Translation((x, y, z)))
    if lid:
        c.m.lathe([(0.32 * s, 1.05 * s), (0.3 * s, 1.1 * s), (0.06 * s, 1.14 * s), (0.05 * s, 1.2 * s), (0, 1.21 * s)], lid, n=10, M=Matrix.Translation((x, y, z)), smooth=False)
    c.cols.append([x - 0.4 * s, y - 0.4 * s, z, x + 0.4 * s, y + 0.4 * s, z + 1.05 * s])


def kilnrow(c):
    """Where the city's red walls came out of the ground. Dry red rock cut in round vaults, for there is no wood in Red Dust to prop
    it with: a hall held up by two pillars left standing, the clay face, and a long cool vault where the potters keep what they fired."""
    c.tunnel([(0, 0, 0), (0, 21, -0.6)], 2.0, 3.1, 2.0)
    c.chamber((0, 28, -0.6), 7.6, 6.2)
    c.tunnel([(0, 28, -0.6), (12, 31, -1.6), (19, 37, -2.4)], 2.0, 3.0, 2.0)
    c.chamber((20.5, 38.5, -2.4), 5.0, 4.6)
    c.tunnel([(0, 28, -0.6), (-9, 31, -0.8)], 1.8, 2.8, 2.0)
    c.tunnel([(-10, 25, -0.8), (-12, 45, -0.8)], 2.9, 3.6, 2.0)
    c.tunnel([(-12, 45, -0.8), (-2, 47.5, -1.2), (9, 45, -2.0), (20.5, 38.5, -2.4)], 1.75, 2.8, 2.0)
    c.tunnel([(20.5, 38.5, -2.4), (22.4, 33.0, -2.3), (26.0, 27.0, -1.5), (27.0, 19.0, -0.4), (27.0, 11.0, 0.2)], 1.4, 2.6, 2.0)  # out at the back
    c.shaft(1.2, 29.5, 3.0, 12.0, 1.3)
    c.pillar(-3.5, 28.4, 1.0)
    c.pillar(3.9, 31.0, 0.9)
    c.carve(P.flat('#6b3a28', name='caveRedFloor'), rockwall('caveRed', '#8a4430', 0.24))
    c.mouth(2.0, 3.1)
    c.daylight(0, 16)
    # The hall: bricks drying round the light, a barrow way kept clear.
    for x, y, f, raw in ((-1.0, 33.4, 0, True), (1.6, 33.7, 0, True), (5.4, 27.0, 80, True), (5.7, 24.9, 95, False), (-5.6, 25.0, -60, False)):
        bricks(c, x, y, -0.6, f, raw=raw)
    c.cart(-2.6, 23.6, -0.6, 60)
    # The clay face: a bed of ochre in the rock, cut back in scoops, the wet clay in heaps under mats.
    ochre, clay = kit.painted('ochreSeam', '#b8763a', scale=4, depth=0.16), kit.painted('clayRaw', '#a4603e', scale=4, depth=0.14)
    for to in ((1, 0.1), (0.5, 1)):
        c.vein((20.5, 38.5, -2.4), to, 'iron', ochre, n=24, wide=1.8)
    for x, y, s in ((18.0, 41.4, 1.0), (22.6, 35.2, 0.8)):
        c.m.lathe([(0.95 * s, -0.05), (0.8 * s, 0.32 * s), (0.42 * s, 0.62 * s), (0, 0.7 * s)], clay, n=10, M=Matrix.Translation((x, y, -2.4)), smooth=False)
        c.cols.append([x - 0.75 * s, y - 0.75 * s, -2.4, x + 0.75 * s, y + 0.75 * s, -2.4 + 0.5 * s])
    # The cold vault: jars taller than a child down both sides, each kiln's own glaze, one broken.
    glaze = [mat(g) for g in ('jar7a3226', 'jar4a2f24', 'jarc4b08a', 'jar8a5a3c')]
    lid = mat('flatc2a27a')
    for k in range(12):
        t = (k % 6) / 5
        cx, cy = -10.25 - 1.5 * t, 27.4 + 15.2 * t
        side = -1 if k < 6 else 1
        if side > 0 and k % 6 in (1,):  # the way in from the hall
            continue
        s = c.rnd.uniform(1.0, 1.3)
        x = cx + side * 1.95
        bigjar(c, x, cy, -0.8, s, glaze[(k * 3 + (k // 6)) % 4], lid if k % 3 else None)
        if k % 2 == 0:
            bigjar(c, x + side * 0.05, cy + 1.25, -0.8, s * 0.68, glaze[(k + 1) % 4], lid)
    for k in range(5):  # sherds
        a = k * 1.3
        c.m.lathe([(0.2, 0.0), (0.24, 0.1), (0.21, 0.1), (0.17, 0.02)][: 4], glaze[0], n=5, M=Matrix.Translation((-12.6 + 0.4 * math.cos(a), 45.6 + 0.35 * math.sin(a), -0.78)) @ kit.rot_z(k * 71) @ Matrix.Rotation(0.6, 4, 'X'), smooth=False)
    for x, y, z, r, low in ((0, 11, -0.3, 9, 2.6), (-2.2, 25.8, -0.6, 10, 2.8), (4.6, 26.6, -0.6, 9, 2.8), (0.8, 31.9, -0.6, 9, 2.8), (12.0, 31.0, -1.6, 8, 2.45), (19.4, 37.4, -2.4, 9, 2.7), (-10.4, 29.4, -0.8, 9, 2.7), (-11.3, 35.7, -0.8, 9, 2.7), (-11.6, 40.6, -0.8, 9, 2.7), (3.4, 46.2, -1.6, 9, 2.35)):
        c.hang(x, y, z, r, low=low)
    # One set down against the wall where the way comes into the hall: it lights whoever stands there from behind.
    P.lantern(c.m, (1.45, 20.3, -0.58 + 0.62), r=0.16, paper=kits.LANTERN_CREAM)
    c.light(1.45, 20.3, -0.58 + 0.95, 6.0)
    c.rubble([(-6.2, 31.4, -0.6), (24.0, 40.6, -2.4)], 0.5)
    from lastcaves import second_mouth
    second_mouth(c, 27.0, 11.0, 0.2, 0, 1.4, 2.6)
    c.hang(26.3, 24.5, -1.15, 8, low=2.45)
    for x, y, z, f, look in ((2.8, 24.6, -0.6, 160, 'miner'), (-0.2, 32.4, -0.6, 180, 'miner'), (19.0, 39.8, -2.4, 215, 'miner'), (-10.9, 34.2, -0.8, 90, 'miner')):
        c.spot('stand', I, x, y, f, z=z, look=look)


def red(plan):
    """`plan` with the country's loose stone, and what lies in its carts, in the red of this ground and not the Foothills' grey and green."""
    def dug(c):
        was = C._rockmat, C._seam
        C._rockmat, C._seam = lambda: rockwall('caveRedLoose', '#96503a', 0.16), lambda: kit.painted('ochreSeam', '#b8763a', scale=4, depth=0.16)
        try:
            plan(c)
        finally:
            C._rockmat, C._seam = was
    return dug


PLANS = {'kilnrow': (red(kilnrow), 'cavern_kilnrow', 0.24)}
for land in ('kunlun', 'fallenBattlefield', 'soulValley'):  # a land's own mine, `cavern_<land>`, each in a file of its own
    PLANS.update(importlib.import_module('cave_' + land).PLANS)
caverns.PLANS.update({k: v[0] for k, v in PLANS.items()})
CAVERNS = [(v[1], 10.0, 10.0, {'cavern': k, 'rough': v[2]}) for k, v in PLANS.items()]
BUILDINGS = []
