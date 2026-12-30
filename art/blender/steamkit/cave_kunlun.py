"""The Ramstone diggings (Kunlun): `cavern_kunlun`, a quarry underground.

Whole gate pillars were cut here. Square halls, sawn out course by course, with great blocks left standing to carry the hill, and day
falling down two shafts. In the first light lies a finished pillar with its ram's horns that nobody ever came to fetch.
Round: the hall - down the north-east stair - the lower hall, where one block is still half in the wall - up the long stair on its west
side, with windows on the hall - the gallery - the upper bench, and down its steps again. Off the gallery, easy to walk past, is the
masons' room with a line on the wall for every year. The way in is at the origin and leads to +y.
"""
import math
import random

from mathutils import Matrix, Vector

import caverns
import parts as P
from cave_parts import I, bowl, box, courses, flight, hew, loose, oil_lamp, sheerlegs, way_out
from caves import mat, rockwall
from furniture import table

TOP = 2.4      # the upper bench and the gallery
LOW = -3.0     # the lower hall
HALL = (-12.0, 12.0, 12.0, 28.0)
DEEP = (-7.6, 12.0, 35.0, 51.0)
BLOCKS = [(x0, x0 + 3.0, y0, y0 + 3.0, 0.0, 9.0) for x0 in (-7.0, 4.0) for y0 in (15.0, 22.0)] + [
    (4.0, 7.0, 37.5, 40.5, LOW, 5.6), (-4.0, -1.0, 43.0, 46.0, LOW, 5.6),
    (4.0, 9.0, 48.0, 50.4, LOW, 2.6)]  # the last: a pillar's stone, cut free behind and not yet beneath
SHAFTS = [(-1.6, 1.6, 18.4, 21.6, 8.9, 17.0), (1.0, 4.2, 41.4, 44.6, 5.4, 15.0)]


def pale():
    return P.flat('#b9ae96', name='ramDressed', bands=True)


def horns(c, x, y, z, s, r=0.42):
    """A ram's horn carved on a stone's side that looks to `s` along y: thick at the brow, thin where it has wound itself in."""
    pts = []
    for k in range(19):
        a, q = math.radians(200 - 30 * k), r * (1 - 0.043 * k)
        pts.append((Vector((x + q * math.cos(a), y, z + q * math.sin(a))), 0.12 - 0.0045 * k))
    c.m.tube(pts, pale(), n=7, cap_start=True, cap_end=True, side_ref=(0, 1, 0))


def finished(c):
    """The pillar nobody fetched: on its rollers, dressed on every side, its horned head to the east."""
    x0, x1, y, z = -3.5, 3.5, 20.0, 0.26
    wood = P.timber(P.WOOD)['Y']
    for k in range(6):
        x = x0 + 0.6 + 1.16 * k
        P.pole(c.m, (x, y - 1.0, 0.13), (x, y + 1.0, 0.13), 0.13, wood, n=8)
    c.m.box((x0, y - 0.62, z), (x0 + 0.7, y + 0.62, z + 1.24), pale())
    c.m.box((x0 + 0.7, y - 0.5, z + 0.12), (x1 - 1.5, y + 0.5, z + 1.12), pale())
    c.m.box((x1 - 1.5, y - 0.66, z), (x1, y + 0.66, z + 1.32), pale())
    for s in (-1, 1):
        horns(c, x1 - 0.75, y + s * 0.68, z + 0.66, s, 0.48)
    c.cols.append([x0, y - 0.66, 0, x1, y + 0.66, 1.6])
    rope = mat('flatb59a6a')
    for x in (-2.0, 0.6):  # the ropes it was to be drawn by, still on it
        for a, b in (((x, y - 0.53, z + 0.1), (x, y - 0.53, z + 1.15)), ((x, y - 0.53, z + 1.15), (x, y + 0.53, z + 1.15)), ((x, y + 0.53, z + 1.15), (x, y + 0.53, z + 0.1))):
            P.pole(c.m, a, b, 0.035, rope, n=5)


def stacked(c, x, y, z, rows, face=0, w=1.1, d=0.8, h=0.62):
    """Dressed stones piled for carting, a lath between each two. `rows`: how many in each course from the ground."""
    M = c.at(x, y, z, face)
    for k, n in enumerate(rows):
        for i in range(n):
            u = (i - (n - 1) / 2) * (w + 0.08)
            t = c.rnd.uniform(-0.03, 0.03)
            c.m.box((u - w / 2, -d / 2 + t, k * (h + 0.05) + 0.05), (u + w / 2, d / 2 + t, k * (h + 0.05) + 0.05 + h), pale(), M=M)
        c.m.box((-n * w / 2, -0.06, k * (h + 0.05)), (n * w / 2, 0.06, k * (h + 0.05) + 0.05), P.timber(P.WOOD)['X'], M=M)
    n = max(rows)
    c.solid(M, (-n * (w + 0.08) / 2, -d / 2, 0), (n * (w + 0.08) / 2, d / 2, len(rows) * (h + 0.05)))


def day(c, b, reach):
    """The sky over a square shaft, and what falls from it."""
    x0, x1, y0, y1, z0, z1 = b
    c.m.add([(x0 - 0.5, y0 - 0.5, z1 - 0.3), (x1 + 0.5, y0 - 0.5, z1 - 0.3), (x1 + 0.5, y1 + 0.5, z1 - 0.3), (x0 - 0.5, y1 + 0.5, z1 - 0.3)], [(0, 1, 2, 3)],
            P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    c.light((x0 + x1) / 2, (y0 + y1) / 2, z0 - 2.6, reach, day=True)


def seam(c, x, y, z, face, wide):
    """Where the next stone is to part: a row of wooden wedges in their slots, a mallet, a lamp, and room to work."""
    M, wood, dark = c.at(x, y, z, face), P.timber(P.WOOD)['Y'], mat('flat3a342c')
    n = round(wide / 0.42)
    for k in range(n):
        u = -wide / 2 + wide * (k + 0.5) / n
        c.m.box((u - 0.09, -0.02, 0.5), (u + 0.09, 0.02, 0.6), dark, M=M)
        c.m.box((u - 0.045, -0.2 + 0.05 * (k % 3), 0.515), (u + 0.045, 0.02, 0.585), wood, M=M)
    c.m.box((-wide / 2 - 0.1, -0.012, 0.535), (wide / 2 + 0.1, 0.012, 0.56), dark, M=M)
    q = M @ Vector((wide / 2 + 0.1, -0.75, 0))
    P.lantern(c.m, (q.x, q.y, z + 0.62), r=0.16, paper='#e8d9b4')
    c.light(q.x, q.y, z + 0.95, 7.0)
    c.m.box((-wide / 2 - 0.35, -0.75, 0.0), (-wide / 2 - 0.05, -0.55, 0.18), wood, M=M)
    P.pole(c.m, tuple(M @ Vector((-wide / 2 - 0.2, -0.65, 0.1))), tuple(M @ Vector((-wide / 2 + 0.35, -1.1, 0.05))), 0.03, wood, n=5)
    c.spot('ore', M, 0, -1.15, 180, look='ramstone')


def years(c, x, y0, y1, z):
    """A line cut for every year they worked here, each tenth longer, on the wall that looks to +x. The newest is still white."""
    dark, new = mat('flat5a5042'), mat('flate6dfcd')
    rows, each = 5, 36
    for r in range(rows):
        for k in range(each if r < rows - 1 else 21):
            y, top = y0 + (y1 - y0) * (k + 0.5) / each, z + 0.42 * (rows - r)
            h = 0.32 if (r * each + k) % 10 == 9 else 0.22
            last = r == rows - 1 and k == 20
            c.m.add([(x + 0.012, y - 0.017, top - h), (x + 0.012, y + 0.017, top - h), (x + 0.012, y + 0.017, top), (x + 0.012, y - 0.017, top)], [(0, 1, 2, 3)], new if last else dark, smooth=False, hint=(1, 0, 0))


def black_iron(c):
    """A small vein that the sawing laid open, low in the lower hall's west wall under the long stair. The game shows
    the few seam lumps in the two carts as the same iron (MineOre.cs). It comes last, with dice of its own, so nothing else moves."""
    was, c.rnd = c.rnd, random.Random(4169)
    try:
        c.vein((-6.0, 42.2, LOW), (-1, 0), 'blackIron', P.flat('#2f3238', name='blackIron'), n=20, wide=1.2)
    finally:
        c.rnd = was


def quarry(c):
    west = flight('x', -12.0, -1, (12.6, 15.2), 0.0, 1.2, 4.0, 0.4)[0][:-1] + flight('x', -16.0, -1, (12.6, 15.2), 1.2, TOP, 4.0, 0.4)[0][:-1]
    down, foot = flight('y', 28.0, 1, (8.0, 11.0), 0.0, LOW, 3.4, 0.45)
    up, head = flight('y', 49.2, -1, (-11.0, -8.0), LOW, TOP, 3.2)
    east = flight('x', 12.0, 1, (36.3, 38.7), LOW, LOW + 1.2, 4.0, 0.4)[0][:-1]
    hollows = [(-2.0, 2.0, 0.0, 12.3, 0.0, 3.4)] + courses(*HALL, 0.0, 9.0) + courses(*DEEP, LOW, 5.5) + SHAFTS + west + down + up + east + [
        (-16.0, -11.8, 12.0, 28.0, 1.2, 9.0), (-20.0, -15.8, 12.0, 28.0, TOP, 9.0),               # the benches
        (8.0, 11.0, 27.7, 28.0, 0.0, 3.4), (8.0, 11.0, foot, 35.2, LOW, 0.4),                       # head and foot of the stair down
        (12.0, 15.8, 36.0, 51.0, LOW + 1.2, 5.5),                                                   # the lower hall's bench
        (-11.0, -7.4, 49.2, 51.0, LOW, 0.2),                                                        # to the long stair
        (-8.1, -7.4, 40.0, 41.6, 2.5, 3.9), (-8.1, -7.4, 44.0, 45.6, 0.6, 2.0),                     # its windows
        (-20.0, -8.0, 33.3, head, TOP, 5.5), (-19.6, -16.6, 27.7, 33.4, TOP, 5.3),                  # the gallery
        (-21.3, -19.4, 30.0, 31.5, TOP, 4.7), (-26.5, -21.2, 28.4, 34.0, TOP, 5.5)]                 # the masons' room
    hew(c, hollows, BLOCKS, P.flat('#74695a', name='caveTanFloor'), rockwall('caveTan', '#958d7a', 0.18))
    c.mouth(2.0, 3.4)
    day(c, SHAFTS[0], 15.0)
    day(c, SHAFTS[1], 13.0)

    # .. the hall
    finished(c)
    way_out(c, 0, 12.0, 0, 2.55)
    stacked(c, 9.6, 14.0, 0, (3, 2), 0)
    stacked(c, 10.6, 24.6, 0, (2, 2, 1), 90)
    stacked(c, -19.35, 18.4, TOP, (2, 1), 90)
    c.cart(-9.6, 24.6, 0, 65)
    c.rubble([(-14.6, 26.6, 1.2), (3.0, 26.6, 0)], 0.45)
    for x, y, z, r, low in ((0, 7.5, 0, 9, 2.75), (-9.4, 19.0, 0, 11, 3.2), (9.4, 19.4, 0, 11, 3.2), (-18.0, 21.0, TOP, 10, 2.9), (9.5, 29.6, -0.6, 9, 2.8)):
        c.hang(x, y, z, r, low=low)

    # .. the lower hall
    seam(c, 6.5, 48.0, LOW, 0, 4.2)
    seam(c, 15.8, 45.0, LOW + 1.2, -90, 3.0)
    hook = sheerlegs(c, 1.4, 48.2, LOW, 4.4, 1.35)
    P.pole(c.m, tuple(hook), (1.4, 48.2, LOW + 1.0), 0.03, mat('flatb59a6a'), n=5)
    box(c, (0.9, 47.8, LOW + 0.3), (1.9, 48.6, LOW + 1.0), pale())  # a stone left hanging a hand above the floor
    stacked(c, -5.6, 37.0, LOW, (3, 3, 1), 0)
    c.cart(9.6, 42.4, LOW, 95)
    c.rubble([(-6.2, 47.2, LOW), (14.6, 49.8, LOW + 1.2)], 0.5)
    for x, y, z, r, low in ((9.4, 45.4, LOW, 11, 3.0), (-2.4, 39.4, LOW, 11, 3.0), (-5.0, 46.4, LOW, 9, 3.6), (13.9, 40.6, LOW + 1.2, 9, 2.8)):
        c.hang(x, y, z, r, low=low)

    # .. the long stair, the gallery and the masons' room
    for x, y, z, r, low in ((-9.5, 46.3, -1.6, 9, 2.75), (-9.5, 39.4, 1.7, 9, 2.75), (-14.6, 34.8, TOP, 9, 2.75)):
        c.hang(x, y, z, r, low=low)
    years(c, -26.5, 28.8, 33.6, TOP + 0.75)
    table(c, c.at(-23.4, 32.6, TOP, 0), w=1.2, d=0.8, only=(0,))
    for k, (x, y) in enumerate(((-23.75, 32.7), (-23.3, 32.45), (-23.1, 32.75))):  # chisels laid out as they were left
        P.pole(c.m, (x, y, TOP + 0.78), (x + 0.26, y + 0.05 * (k - 1), TOP + 0.78), 0.018, mat('hoopIron'), n=5)
    oil_lamp(c, -23.0, 32.5, TOP + 0.76, 7.5)
    box(c, (-22.0, 28.5, TOP), (-21.4, 29.8, TOP + 0.42), pale())
    oil_lamp(c, -25.9, 31.2, TOP, 5.5)
    for x, y, z, f in ((-3.0, 17.4, 0, 20), (6.0, 46.2, LOW, 200), (-1.4, 47.0, LOW, 60), (-13.6, 20.0, 1.2, 90)):
        c.spot('stand', I, x, y, f, z=z, look='miner')
    black_iron(c)


PLANS = {'kunlun': (loose(('caveTanLoose', '#a0967f'), ('ramSeam', '#b9ae96'))(quarry), 'cavern_kunlun', 0.2)}


# -- the ninth well (undergrounds.py) ---------------------------------------------------------------------------------------
# `cavern_wellDiggersHouse`: the bottom of the finest dry well on Kunlun, and the way its digger went after a sound he could hear.

def ninth(c):
    from underparts import bench, coil, disc, ground, jars, ladder_in, lining, mark, oil_lamp as lamp, panel, pole, rope, rubbly, sacks, view
    c.tunnel([(0, 0.95, 0), (0, 3.2, 0)], 1.15, 2.8, 3)
    c.tunnel([(0, 6.4, 0)], 3.2, 3.2, 2.6)
    c.tunnel([(0, 6.4, 0), (-3.4, 11.5, 0), (-2.4, 16.0, 0)], 1.2, 2.45, 2.6)
    c.tunnel([(-2.2, 17.2, 0)], 2.1, 2.8, 2.4)
    c.tunnel([(0, 6.4, 0), (4.6, 8.6, 0)], 1.2, 2.4, 2.6)
    c.tunnel([(5.2, 8.9, 0)], 1.7, 2.5, 2.4)
    c.shaft(0, 1.5, 2.0, 17.0, 1.2)
    c.carve(*ground('Clay', '958d7a', '74695a', 0.18)())
    st = P.stone(0.42, 0.24, hexcol='#a59c86')
    lining(c, 0, 1.5, 2.75, 16.6, 1.06, st)
    ladder_in(c, 17.0, reach=12.0)
    for a in range(0, 181, 12):  # the stones fit so well that no leaf goes in between: the first courses of the wall
        if 66 < a < 114:
            continue
        b = math.radians(a)
        p = c.reach((0, 6.4, 0.7), Vector((math.cos(b), math.sin(b), 0)))
        M = c.at(p.x, p.y, 0, math.degrees(math.atan2(-math.cos(b), math.sin(b))))
        if (Vector((p.x, p.y, 0)) - Vector((0, 6.4, 0))).length < 3.6:
            for k in range(4):
                c.m.box((-0.33, -0.1, 0.32 * k), (0.33, 0.4, 0.32 * k + 0.315), st, M=M)
    # .. the basket on its rope, half way up; what comes up in it
    rope(c, [(0.62, 1.95, 16.4), (0.62, 1.95, 3.4)], 0.02)
    c.m.lathe([(0, 0), (0.2, 0), (0.28, 0.28), (0.25, 0.28), (0.18, 0.05), (0, 0.04)], mat('flatb59a6a'), n=12, M=Matrix.Translation((0.62, 1.95, 3.0)))
    c.rubble([(2.2, 5.0, 0), (-2.4, 14.4, 0)], 0.36)
    wood = P.timber(P.WOOD)
    for x, y, f in ((1.9, 7.9, 20), (2.25, 7.7, -12)):  # a pick and a spade against the wall
        pole(c, (x, y, 0.03), (x + 0.12, y + 0.42, 1.25), 0.022, wood['Z'])
    c.m.box((1.72, 7.86, 0.0), (2.08, 7.92, 0.07), mat('hoopIron'))
    c.m.box((2.16, 7.66, 0.0), (2.34, 7.7, 0.28), mat('hoopIron'))
    bench(c, -2.2, 5.2, 0, 90, 1.2)
    bowl(c, -2.2, 5.35, 0.45)
    lamp(c, -2.2, 4.9, 0.45)
    c.light(-1.6, 5.2, 1.1, 7.0)
    # .. to the right he tried first, and stopped; it is good for keeping things in
    sacks(c, 5.9, 8.2, 0, 90, ((-0.3, 0), (0.28, 0), (0, 0.4)))
    jars(c, [(5.5, 10.0), (6.1, 9.7)], 0, 0.7)
    coil(c, 4.6, 9.8, 0)
    lamp(c, 5.0, 10.1, 0)
    c.light(5.0, 9.3, 1.3, 5.5)
    # .. and to the left he went after the sound, and the clay at the end of it is dark
    q, f = panel(c, -2.2, 17.2, 0, 90, 1.9, 1.7, 0.25, P.flat('#4f5048', name='underDamp', scale=1.4, depth=0.2), 0.1)
    disc(c, q.x, q.y - 0.5, 0.03, 0.55, mat('pondWater'), 12)
    lamp(c, -0.9, 16.4, 0)
    c.light(-1.6, 16.4, 1.3, 6.0)
    lamp(c, -4.3, 11.2, 0)
    c.light(-3.6, 11.4, 1.4, 5.5)
    mark(c, 'floor', 0, 3.3, 0, 0)
    mark(c, 'still', 1.2, 6.4, 0, 180)
    mark(c, 'steps', -1.2, 7.6, 0, 150)
    mark(c, 'under', -2.2, 17.0, 0, 180)
    view(c, 0, 7.6, 0, 0)


MORE = {'wellDiggersHouse': (loose(('underClayLoose', '#a29a86'), ('underClaySeam', '#7b7668'))(ninth), 'cavern_wellDiggersHouse', 0.16)}
