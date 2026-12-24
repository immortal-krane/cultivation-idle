"""Willowmere under the ground (undergrounds.py).

`cavern_sluiceUnderTheDyke`: 190 m of round brick tunnel under the old dyke. In from the bank to the room of the three wheels, where the
ways part: west to the lake gate, east to the marsh gate, straight on through the middle gate to the drowned office. Behind them the two
outer ways meet again at the office, past the crabs' hoard on the one side and the foot of a ladder to the day on the other.

`cavern_tipsyHeron`: the inn's cellar, forty metres of jars under a brick vault, with the wall of labels, one's own shelf, and at the very
back a wall that is cool on the wrong side. Behind it lies an older cellar; `coolWallPlug` is the brickwork that fills the hole until then.

`cavern_roofsBelow`: the dry room under the first roof, its stair going down into green water, and the street of the village that stands on
the lake's bed, where in each house the air has kept to one room. One walks there; nobody swims in this game.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P
from cave_parts import bowl, box, flight, hew, oil_lamp
from caves import bigjar, mat, rockwall
from furniture import books, desk, table
from underparts import (ROCK, blank, book, chair, crate, crowd, cup, door_in, frame, ground, hang, hand_wheel, hoop, hoops, jars, mark, person, pole, pool, rib,
                        rope, rubbly, sconce, scribble, scroll, sheet, shelf, sluice_gate, stream, strokes, thing, vault, view)

brick = ground('Brick', '7d5a4a', '4b4a41', 0.12)
cellar = ground('Cellar', '86705c', '5d4f41', 0.12)

from furniture import cabinet, stool, stove
from underparts import boards, clay_dog, deep, disc, drowned_house, fish, lined, plank_leaf, street_lamp, weed

lake = deep('Lake', '6a6a4e')


def dressed():
    return P.flat('#8f887a', name='underDressed', scale=1.2, depth=0.16)


def tunnels(c):
    r, h, sq = 2.05, 3.0, 2.3
    hub, lake, marsh, office, nest, up = (0, 31, -0.6), (-29, 52, -1.0), (28, 53, -1.0), (0, 65, -0.8), (-18, 71.5, -1.2), (17.5, 74, -1.0)
    entry, west, east = [(0, 0, 0), (0, 31, -0.6)], [hub, (-15, 35, -0.8), (-25, 43, -1.0), lake], [hub, (14, 36, -0.8), (24, 44, -1.0), marsh]
    middle = [hub, (0, 65, -0.8)]
    back_w, back_e = [lake, (-25, 63, -1.3), nest, (-9, 69, -1.0), office], [marsh, (25, 65, -1.3), up, (8, 69, -0.9), office]
    for way in (entry, west, east, middle, back_w, back_e):
        c.tunnel(way, r, h, sq)
    for at, q, top in ((hub, 6.2, 5.4), (lake, 4.9, 4.6), (marsh, 4.9, 4.6), (nest, 4.0, 3.8), (up, 3.0, 3.6)):
        c.tunnel([at], q, top, 2.4)
    c.tunnel([office], 5.2, 3.9, 3.4)
    c.shaft(17.5, 75.2, 1.5, 11.0, 0.9)
    c.carve(*brick())
    c.mouth(r, h)
    c.daylight(0, 10)
    st = dressed()
    for way, first in ((entry, 0.5), (west, 0.6), (east, 0.6), (middle, 0.5), (back_w, 0.55), (back_e, 0.55)):
        hoops(c, way, r, h, sq, st, every=6.4, first=first)
    for way in ([(-25, 60.5, -1.24), (-25, 63, -1.3), (-21.2, 67.4, -1.25)], [(25, 60.5, -1.18), (25, 65, -1.3), (21, 69.8, -1.13)], [(-6, 32.6, -0.68), (-15, 35, -0.8), (-22, 40.5, -0.94)]):
        stream(c, way, r * 0.98, 0.09)

    # .. the room of the three wheels
    x, y, z = hub
    for wx, f, card in ((-4.4, 90, 3), (4.4, -90, 4), (2.9, -35, 5)):
        wy = y - 0.6 if card < 5 else y + 4.0
        M = hand_wheel(c, wx, wy, z, f)
        q = M @ Vector((0, 0.04, 0.62))
        c.m.box((-0.14, -0.012, -0.09), (0.14, 0.0, 0.09), mat('flate6dcc6'), M=c.at(q.x, q.y, q.z, f))
        scribble(c, q.x, q.y, q.z + 0.02, f, 0.22, 1, size=0.05, off=0.016)
    thing(c, 'wheels', 0.9, y + 1.0, z, 205)
    mark(c, 'lakeWheel', -3.1, y - 0.6, z, -90)
    mark(c, 'marshWheel', 3.1, y - 0.6, z, 90)
    mark(c, 'lakeWheel2', -3.0, y + 0.9, z, -100)
    mark(c, 'fork', 0, y - 3.4, z, 180)
    mark(c, 'middleGate', 0, 41.2, -0.65, 180)
    c.light(0.5, 40.4, 1.3, 6.0)
    hang(c, 0, y - 0.4, z, 12, low=3.3)
    sluice_gate(c, 0, 43.5, -0.68, 0, 2.5, 2.3, up=2.32, stone=st)
    crate(c, -3.6, y + 3.6, z, 30)
    rope(c, [(-3.2, y + 3.2, z + 0.02), (-2.9, y + 3.5, z + 0.03), (-3.0, y + 3.9, z + 0.02), (-3.4, y + 4.1, z + 0.03)], 0.03)
    P.ladder(c.m, (3.9, y + 2.6, z), (4.9, y + 3.2, z + 2.4), 0.5, P.timber(P.WOOD), rungs=6)

    # .. the lake gate: oak, four hundred years old, and the lines drawn round it
    x, y, z = lake
    G = sluice_gate(c, x - 3.9, y, z, 90, 3.4, 3.0, stone=st)
    ink = mat('jar3f5563')
    for k, (ra, mid) in enumerate(((0.62, 0.95), (0.86, 1.55), (0.62, 2.15))):  # three rings, one across the other
        for i in range(22):
            a, b = (math.tau * (i + e) / 22 for e in (0.04, 0.96))
            if k == 2 and i == 7:
                continue  # the one that has been cut through
            p, q = (G @ Vector((1.55 * ra * math.cos(t), -0.11, mid + 0.6 * ra * math.sin(t))) for t in (a, b))
            c.m.strut(p, q, 0.02, 0.02, ink)
    thing(c, 'lakeGate', x - 2.6, y, z, -90)
    mark(c, 'low', x - 2.7, y - 1.1, z, -90)
    mark(c, 'middle', x - 2.7, y + 1.1, z, -90)
    mark(c, 'high', x - 2.1, y + 0.3, z, -90)
    hang(c, x, y + 0.6, z, 10)
    pole(c, (x - 1.0, y + 4.1, z), (x - 1.3, y + 4.6, z + 2.3), 0.03, P.timber(P.WOOD)['Z'])  # a boat hook against the wall

    # .. the marsh gate
    x, y, z = marsh
    sluice_gate(c, x + 3.9, y, z, -90, 3.0, 2.7, stone=st)
    hand_wheel(c, x + 2.6, y - 2.9, z, -135, m='hoopIron')
    hang(c, x, y + 0.4, z, 10)
    c.rubble([(x - 3.4, y + 1.6, z)], 0.45)

    # .. the crabs' hoard: all that shines, laid out by size on a clean stone
    x, y, z = nest
    M = c.at(x, y + 1.9, z, 0)
    c.m.box((-1.6, -0.75, -0.05), (1.6, 0.75, 0.22), st, M=M)
    c.solid(M, (-1.6, -0.75, 0), (1.6, 0.75, 0.22))
    b, g = mat('kitBronze'), mat('kitGilt')
    c.m.lathe([(0, 0.24), (0.3, 0.24), (0.33, 0.3), (0.24, 0.5), (0.2, 0.52), (0.26, 0.31), (0, 0.27)], b, n=12, M=M @ kit_shift(-1.2, 0.1))  # half of a bell
    c.m.box((-0.72, -0.2, 0.22), (-0.42, 0.22, 0.26), b, M=M)  # a hinge
    pole(c, M @ Vector((-0.57, -0.24, 0.27)), M @ Vector((-0.57, 0.26, 0.27)), 0.03, b)
    pole(c, M @ Vector((-0.15, -0.16, 0.24)), M @ Vector((-0.15, 0.08, 0.24)), 0.012, g)  # a spoon
    P.ball(c.m, (-0.15, 0.14, 0.24), 0.05, g, n=7, squash=(1, 1.4, 0.4), M=M, rings=4)
    for k in range(9):
        pole(c, M @ Vector((0.12 + 0.12 * k, -0.12 + 0.006 * k, 0.235)), M @ Vector((0.12 + 0.12 * k, 0.12 - 0.008 * k, 0.235)), 0.014 - 0.0008 * k, 'hoopIron', 5)
    for k in range(5):
        P.ball(c.m, (1.28 + 0.06 * (k % 2), -0.4 + 0.18 * k, 0.24), 0.03, b, n=6, squash=(1, 1, 0.4), M=M, rings=4)
    mark(c, 'nest', x, y + 0.5, z)
    mark(c, 'button', x + 1.1, y + 0.6, z)
    mark(c, 'copper', x - 1.3, y + 0.5, z)
    mark(c, 'greedy', x - 1.9, y - 0.9, z)
    mark(c, 'crabs', -23.4, 65.0, -1.3)
    hang(c, x, y - 0.4, z, 9)

    # .. the drowned office
    x, y, z = office
    D = c.at(x - 2.6, y + 3.1, z, 0)
    desk(c, D)
    c.m.box((-0.62, 0.3, 0.05), (0.62, 0.52, 0.72), P.timber(P.WOOD_DARK)['X'], M=D)  # deeper outside than in
    mark(c, 'desk', x - 2.6, y + 1.9, z)
    mark(c, 'book', x - 1.6, y + 2.5, z, 160)
    books(c, c.at(x + 2.6, y + 3.7, z, 0), w=1.3)
    book(c, x - 2.4, y + 3.0, z + 0.77, 12, 'flat7a3b34')
    for k in range(3):  # what the water left: papers on the floor, a chair on its side
        sheet(c, x - 0.6 + 0.5 * k, y + 2.4 + 0.3 * (k % 2), z + 0.01, turn=33 * k)
    wall = c.at(x + 4.55, y + 0.2, z, -90)
    c.m.box((-1.5, 0.0, 0.1), (1.5, 0.5, 3.0), mat('flatd8cdb2'), M=wall)
    c.solid(wall, (-1.5, 0.0, 0.1), (1.5, 0.5, 3.0))
    for k in range(11):  # how high it came, year by year, up to the ceiling
        zz = 0.5 + 0.235 * k + 0.04 * (k % 3)
        c.m.box((-1.45, -0.012, zz), (0.5 + 0.08 * (k % 4), 0.0, zz + 0.018), mat('flat4f5d6a'), M=wall)
        q = wall @ Vector((1.0, 0, zz))
        scribble(c, q.x, q.y, q.z, -90, 0.55, 1, size=0.07, m='flat4f5d6a' if k < 10 else 'flat3a342c')
    thing(c, 'marksOnWall', x + 3.2, y + 0.2, z, 90)
    hang(c, x, y + 0.9, z, 11)

    # .. the foot of the ladder
    x, y, z = up
    P.ladder(c.m, (x, y + 0.9, z), (x, y + 1.5, 10.0), 0.6, P.timber(P.WOOD), rungs=24)
    c.cols.append([x - 0.4, y + 0.8, z, x + 0.4, y + 1.7, z + 2.4])
    mark(c, 'ladder', x, y - 0.2, z)

    for x, y, z, q in ((0, 9, -0.17, 9), (0, 20, -0.39, 9), (-11, 34, -0.75, 9), (-22.5, 41, -0.95, 9), (12, 35.3, -0.77, 9), (22, 42.4, -0.96, 9), (0, 50, -0.71, 9), (-26, 60, -1.2, 9), (25.7, 61.5, -1.24, 9), (-9.5, 69.2, -1.0, 9), (9, 69.4, -0.92, 9)):
        hang(c, x, y, z, q)
    view(c, 0, 38, -0.65, 180)
    view(c, -25, 58, -1.1, 180)


def kit_shift(x, y, z=0.0):
    return Matrix.Translation((x, y, z))


# -- the Tipsy Heron's cellar ----------------------------------------------------------------------------------------------

Z = -2.4
BACK = 50.6


def heron(c):
    down, foot = flight('y', 5.4, 1, (-1.1, 1.1), 0.0, Z, 2.75)
    hall = (-2.7, 2.7, foot, BACK, Z, Z + 3.4)
    bays = [(-5.0, -2.7, a, a + 3.0, Z, Z + 2.3) for a in (15.0, 27.0, 37.0)] + [(2.7, 5.0, a, a + 3.0, Z, Z + 2.3) for a in (21.0, 32.0, 42.0)]
    old = (-3.4, 3.4, BACK + 0.9, BACK + 6.9, Z - 0.6, Z + 2.9)
    hollows = [(-1.1, 1.1, 0.0, 5.5, 0.0, 2.75)] + down + [(-1.1, 1.1, foot - 0.02, foot + 0.4, Z, Z + 2.75), hall, old, (-0.65, 0.65, BACK - 0.1, BACK + 1.0, Z, Z + 2.0)] + bays
    fl, wall = cellar()
    hew(c, hollows, [], fl, P.stone(0.42, 0.16, hexcol='#86705c'))
    door_in(c, 1.4, 2.1)
    st = P.flat('#7a5f4b', name='underRib', scale=1.2, depth=0.14)
    vault(c, -2.7, 2.7, foot, BACK, Z + 2.35, Z + 3.4, P.stone(0.42, 0.16, hexcol='#86705c'))
    for k in range(8):
        rib(c, -2.7, 2.7, foot + 1.2 + k * 5.35, Z + 2.35, Z + 3.4, st, foot=Z)
        for s in (-1, 1):
            y = foot + 1.2 + k * 5.35
            c.cols.append([min(s * 2.54, s * 2.7), y - 0.2, Z, max(s * 2.54, s * 2.7), y + 0.2, Z + 2.4])
    vault(c, -3.4, 3.4, old[2], old[3], Z + 1.6, Z + 2.9, P.stone(0.6, 0.24, hexcol='#7d857e'))
    # .. jars down both sides, an aisle between them wide enough for two and a barrow
    kinds = (('#7a3226', '#5a2f24', '#8a5a3c'), ('#4a2f24', '#7a3226', '#6a4a34'), ('#5f6e5a', '#8a5a3c', '#4a2f24'))
    for k in range(44):
        y = foot + 2.1 + 0.86 * k
        if y > BACK - 1.6:
            break
        for s in (-1, 1):
            bay = any(b[0] * s > 0 and b[2] - 0.7 < y < b[3] + 0.7 for b in bays)
            if bay or (s > 0 and 11.0 < y < 17.0) or (s < 0 and 42.0 < y < 47.5) or abs((y - foot - 1.2 + 2.67) % 5.35 - 2.67) < 0.42:
                continue
            for i, (u, up, size) in enumerate(((2.3, 0.0, 1.0), (1.66, 0.0, 0.82), (2.28, 0.7, 0.85))):
                if (up and k % 4 == 2) or (i == 1 and k % 5 == 3):
                    continue
                q = size * c.rnd.uniform(0.92, 1.06)
                P.jar(c.m, (s * u, y + 0.12 * (i % 2), Z + up), q, body=kinds[k // 15][(k + i) % 3], lid=('#a83a2a', '#c2a27a')[(k // 3) % 2])
                if i < 2:
                    c.m.box((-0.055, -0.004, -0.08), (0.055, 0.0, 0.08), mat('flate6dcc6'), M=c.at(s * u - s * 0.335 * q, y + 0.12 * (i % 2), Z + up + 0.36 * q, -90 * s))
            c.cols.append([min(s * 1.36, s * 2.7), y - 0.43, Z, max(s * 1.36, s * 2.7), y + 0.5, Z + 1.35])
    for k, b in enumerate(bays):  # great jars in the bays, the older the further in
        s = -1 if b[0] < 0 else 1
        for i in range(2):
            bigjar(c, s * 4.35, b[2] + 0.75 + 1.5 * i, Z, 1.25 - 0.1 * (i % 2), mat(('jar4a2f24', 'jar7a3226', 'jar8a5a3c')[(k + i) % 3]), mat('flatc2a27a'))
        frame(c, s * 2.62, b[2] + 1.5, Z, 90, 2.9, 2.2, st, t=0.12, d=0.35)
    # .. the wall of old labels
    M = c.at(2.62, 14.2, Z, -90)
    c.m.box((-1.9, -0.03, 0.55), (1.9, 0.02, 2.2), P.planked('#8a6a48', 0.2), M=M)
    for k in range(38):
        u, v = -1.7 + 0.38 * (k % 10) + c.rnd.uniform(-0.05, 0.05), 0.72 + 0.37 * (k // 10) + c.rnd.uniform(-0.05, 0.05)
        t = c.rnd.uniform(-7, 7)
        q = M @ Vector((u, -0.035, v))
        N = c.at(q.x, q.y, q.z, -90)
        c.m.box((-0.12, -0.008, -0.13), (0.12, 0.0, 0.13), mat(('flate6dcc6', 'flatc9b48a', 'flatd8cdb2')[k % 3]), M=N @ Matrix.Rotation(math.radians(t), 4, 'Y'))
        scribble(c, q.x, q.y, q.z + 0.03, -90, 0.16, 2, size=0.05, line=0.07, off=0.014)
    thing(c, 'labels', 1.3, 14.2, Z, 90)
    # .. one's own shelf: room for six, scrubbed, a wedge under the one end
    S, tops = shelf(c, -2.42, 44.6, Z, 90, w=2.6, h=1.55, d=0.5, levels=2)
    for k in range(2):
        q = S @ Vector((-0.85 + 0.85 * k, 0.0, tops[0]))
        P.jar(c.m, tuple(q), 0.9, body='#5a2f24', lid='#a83a2a')
    c.m.box((-1.3, -0.3, 0), (-1.05, 0.2, 0.05), mat('plankedb98a52_0.12'), M=S)
    thing(c, 'ownShelf', -1.2, 44.6, Z, -90)
    thing(c, 'cellar', 0.0, 47.6, Z, 180, act='stand')
    bowl(c, 1.9, 48.3, Z + 0.45, 0.09)
    box(c, (1.6, 48.0, Z), (2.2, 48.6, Z + 0.45), P.timber(P.WOOD)['X'])
    # .. the wall at the back, and what is behind it
    thing(c, 'coolWall', -0.2, BACK - 1.2, Z, 180)
    mark(c, 'stones', 0.7, BACK - 1.3, Z, 180)
    frame(c, 0, BACK + 0.45, Z, 0, 1.3, 2.0, dressed(), t=0.2, d=0.95)
    z = Z - 0.6
    box(c, (-0.9, BACK + 0.88, z - 0.02), (0.9, BACK + 1.42, z + 0.3), dressed())
    mark(c, 'room', 0, BACK + 2.6, z, 180)
    c.m.box((-3.39, old[2] + 0.01, z + 1.5), (-3.385, old[3] - 0.01, z + 1.66), mat('flat6f5a42'))  # the mud line, at the height of one's eyes
    c.m.box((3.385, old[2] + 0.01, z + 1.5), (3.39, old[3] - 0.01, z + 1.66), mat('flat6f5a42'))
    c.m.box((-3.39, old[3] - 0.015, z + 1.5), (3.39, old[3] - 0.01, z + 1.66), mat('flat6f5a42'))
    S = c.at(0.4, old[3] - 0.2, z, 0)  # above the line, three jars
    c.m.box((-1.3, -0.24, 1.82), (1.3, 0.18, 1.9), P.timber(P.WOOD_DARK)['X'], M=S)
    for s in (-1, 1):
        c.m.strut(S @ Vector((s * 0.9, 0.18, 1.5)), S @ Vector((s * 0.9, -0.18, 1.82)), 0.07, 0.07, P.timber(P.WOOD_DARK)['Z'])
    for k in range(3):
        P.jar(c.m, tuple(S @ Vector((-0.75 + 0.75 * k, 0, 1.9))), 0.62, body='#3f4a52', lid='#c2a27a')
    mark(c, 'jars', 0.4, old[3] - 1.3, z, 180)
    for k, (x, y, r) in enumerate(((-2.6, BACK + 5.9, 0.4), (-1.9, BACK + 6.2, 0.3), (2.5, BACK + 2.2, 0.35))):  # what the lake broke
        c.m.lathe([(r * 0.7, 0), (r, r * 0.55), (r * 0.92, r * 0.6), (r * 0.6, 0.03)], mat('jar4a2f24'), n=7, M=c.at(x, y, z, 40 * k), smooth=False)
        c.cols.append([x - r, y - r, z, x + r, y + r, z + r])
    oil_lamp(c, 2.7, BACK + 6.1, z, 7.0)
    # .. light
    for y in (11.6, 18.3, 24.9, 30.5, 36.0, 41.0, 46.6):
        k = round(y)
        c.m.box((-0.008, y - 0.008, Z + 2.6), (0.008, y + 0.008, Z + 3.4), P.timber(P.WOOD_DARK)['Z'])
        P.lantern(c.m, (0, y, Z + 2.62 + 0.3), r=0.15)
        c.light(0, y, Z + 2.2, 8.0)
    P.barrel(c.m, mat('planked96673a_0.14'), mat('flat3d3a36'), M=c.at(-1.95, 11.5, Z, 0))
    c.cols.append([-2.35, 11.1, Z, -1.55, 11.9, Z + 0.95])
    crate(c, 2.1, 11.2, Z, 5)
    person(c, 'chun', -0.9, 17.6, Z, 60)
    mark(c, 'jar', 0.6, 47.0, Z, 150)
    view(c, 0, 24, Z, 0)


def cool_plug(m, spec):
    """The brickwork that fills the hole at the back of the cellar until its stones are taken out (mark `stones`)."""
    m.box((-0.66, -0.2, 0), (0.66, 0.2, 2.02), P.stone(0.42, 0.16, hexcol='#86705c'))


# -- the Roofs Below ------------------------------------------------------------------------------------------------------------

def roofs(c):
    Z = -3.0
    up = (-3.6, 3.6, 0.0, 8.0, 0.0, 2.9)
    low = (-3.6, 3.6, 14.2, 20.2, Z, Z + 2.7)
    bed = (-13.0, 13.0, 21.2, 62.0, Z, Z + 9.0)
    st = (1.7, 3.1)
    down, foot = flight('y', 7.9, 1, st, 0.0, Z, 2.7)
    out = (-2.1, -0.8)
    P.stone(0.5, 0.2, hexcol='#8a6a58')
    hew(c, [up] + down + [(*st, foot - 0.05, 14.3, Z, Z + 2.2), low, (*out, 20.1, 21.3, Z, Z + 2.1), bed, (-4.2, -3.5, 4.6, 5.8, 0.9, 2.0)], [], *lake())
    plaster, damp = P.flat('#b3ab96', name='underRoomWall', scale=1.4, depth=0.12), P.flat('#7f8f86', name='underRoomDamp', scale=1.4, depth=0.18)
    wood, dark = P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    lined(c, *up, plaster, [('n', st[0], st[1], 2.2), ('w', 4.6, 5.8, 2.0)])
    c.m.box((-3.6, 4.6, 0), (-3.56, 5.8, 0.9), plaster)
    lined(c, st[0], st[1], 7.98, 14.25, Z, 2.7, damp, [('s', st[0], st[1], 2.7), ('n', st[0], st[1], 2.7)])
    lined(c, *low, damp, [('s', st[0], st[1], Z + 2.1), ('n', *out, Z + 2.1)])
    for b in (up, low):
        c.m.box((b[0], b[2], b[5] - 0.04), (b[1], b[3], b[5] - 0.01), wood['Y'])
        for k in range(4):
            v = b[2] + (b[3] - b[2]) * (k + 0.5) / 4
            c.m.box((b[0], v - 0.09, b[5] - 0.22), (b[1], v + 0.09, b[5] - 0.04), dark['X'])
        for x in (b[0] + 0.08, b[1] - 0.08):
            for y in (b[2] + 0.08, b[3] - 0.08):
                c.m.box((x - 0.08, y - 0.08, b[4]), (x + 0.08, y + 0.08, b[5]), dark['Z'])
    boards(c, *up[:4], 0.0)
    boards(c, *low[:4], Z, '#55564a')
    door_in(c, 1.4, 2.1, light=False)
    # .. a bed, made; a kettle on a folded sheet; a chair that has been sat in
    M = c.at(-2.7, 1.9, 0, 0)
    for lo, hi, m in (((-0.6, -1.0, 0), (0.6, 1.0, 0.34), wood['Y']), ((-0.56, -0.96, 0.34), (0.56, 0.96, 0.46), mat('kitClothd8cdb2')), ((-0.58, -0.98, 0.46), (0.58, 0.45, 0.52), mat('kitCloth3f5873')), ((-0.3, 0.62, 0.46), (0.3, 0.9, 0.56), mat('kitClothc2b28a'))):
        c.m.box(lo, hi, m, M=M)
    c.solid(M, (-0.6, -1.0, 0), (0.6, 1.0, 0.5))
    T = c.at(-1.1, 6.1, 0, 0)
    table(c, T, w=1.1, d=0.8, only=())
    q = T @ Vector((0.2, 0.05, 0.762))
    sheet(c, q.x, q.y, q.z, 0.24, 0.24, 8, 'flate6dcc6')
    c.m.lathe([(0, 0), (0.1, 0), (0.13, 0.07), (0.09, 0.14), (0.03, 0.16), (0.02, 0.18), (0, 0.185)], mat('hoopIron'), n=12, M=Matrix.Translation(q + Vector((0, 0, 0.004))))
    chair(c, -1.15, 5.3, 0, 180)
    mark(c, 'kettle', -0.05, 6.0, 0, -90)
    mark(c, 'unfold', 0.2, 6.8, 0, -120)
    thing(c, 'dryRoom', 0.2, 3.3, 0, 180)
    # .. the lamp in the window that is seen from the lake, its scissors, the oil
    c.m.box((1.2, 0.02, 0.86), (2.8, 0.42, 0.92), wood['X'])
    c.m.box((1.35, 0.03, 0.95), (2.65, 0.06, 2.0), mat('slitDark'))
    for u in (1.32, 2.0, 2.64):
        c.m.box((u - 0.03, 0.04, 0.92), (u + 0.03, 0.09, 2.04), dark['Z'])
    for h in (0.94, 1.98):
        c.m.box((1.3, 0.04, h), (2.68, 0.09, h + 0.05), dark['X'])
    c.m.lathe([(0, 0), (0.09, 0), (0.06, 0.05), (0.08, 0.1), (0, 0.12)], mat('kitBronze'), n=11, M=Matrix.Translation((2.0, 0.24, 0.92)))
    c.m.lathe([(0.055, 0.12), (0.075, 0.2), (0.045, 0.32), (0.04, 0.34)], mat('lanternPaperffd9a0'), n=11, M=Matrix.Translation((2.0, 0.24, 0.92)))
    c.light(2.0, 0.75, 1.5, 9.0)
    c.lights[-1]['id'] = 'lamp'
    c.m.strut((2.3, 0.2, 0.93), (2.48, 0.28, 0.93), 0.02, 0.008, mat('hoopIron'))
    c.m.strut((2.3, 0.28, 0.93), (2.48, 0.2, 0.93), 0.02, 0.008, mat('hoopIron'))
    jars(c, [(3.1, 0.6)], 0, 0.6, ('#5a4a38',))
    thing(c, 'lamp', 2.0, 1.3, 0, 0)
    for name, x, y, f in (('blown', 1.5, 1.4, 0), ('waited', 2.9, 2.0, -20), ('flour', 0.6, 1.8, 0), ('oil', 2.6, 1.3, 20), ('knock', 0.3, 1.8, 0)):
        mark(c, name, x, y, 0, f)
    person(c, 'shuYin', -0.9, 1.9, 0, 180)
    # .. room on the floor for seven leaves, if one moves the chair
    for k in range(7):
        sheet(c, 1.55 + 0.32 * (k % 4) + 0.12 * (k // 4), 3.2 + 0.42 * (k // 4), 0.026, 0.28, 0.38, 3 * k - 9, ('flate6dcc6', 'scroll')[k % 2])
    thing(c, 'sevenLeaves', 1.1, 2.6, 0, 140)
    for name, x, y in (('first', 1.1, 3.6), ('bend', 2.0, 4.3), ('mouth', 2.9, 4.2)):
        mark(c, name, x, y, 0, 0)
    # .. a wall of writing, large under the ceiling and smaller as he saw how much there would be
    top = 2.55
    for k in range(9):
        s = 0.17 - 0.013 * k
        scribble(c, 3.58, 5.4, top, -90, 3.6, 1, size=s, line=s * 1.4, off=0.02)
        top -= s * 1.75
    thing(c, 'wallOfWriting', 2.2, 5.6, 0, 90)
    for k in range(4):
        mark(c, f'line{k + 1}', 2.3, 4.7 + 0.5 * k, 0, 90)
    # .. a window under the lake with no glass in it: the water stands in the frame
    c.m.add([(-3.62, 4.6, 0.9), (-3.62, 5.8, 0.9), (-3.62, 5.8, 2.0), (-3.62, 4.6, 2.0)], [(0, 1, 2, 3)], mat('pondWater'), smooth=False, hint=(1, 0, 0))
    for lo, hi in (((-3.64, 4.5, 0.8), (-3.5, 5.9, 0.9)), ((-3.64, 4.5, 2.0), (-3.52, 5.9, 2.1)), ((-3.64, 4.5, 0.9), (-3.52, 4.6, 2.0)), ((-3.64, 5.8, 0.9), (-3.52, 5.9, 2.0))):
        c.m.box(lo, hi, dark['Y'])
    c.cols.append([-4.3, 4.5, 0.6, -3.5, 5.9, 2.2])
    fish(c, -3.95, 5.35, 1.5, 0, 0.24)
    for name, x, y in (('window', -2.6, 5.2), ('level', -2.5, 5.7), ('changed', -2.5, 4.7)):
        mark(c, name, x, y, 0, -90)
    # .. the stair into green water
    treads = P.timber('#5f6250')['X']
    for k in range(15):
        y0, z = 7.9 + 0.42 * k, -0.2 * (k + 1)
        c.m.box((st[0], y0, z - 0.05), (st[1], y0 + 0.44, z + 0.015), treads)
    pool(c, st[0], st[1], 10.4, 14.3, -1.35)
    thing(c, 'waterStair', 2.4, 7.2, 0, 180)
    mark(c, 'stair', 2.1, 7.0, 0, 180)
    mark(c, 'landing', 2.4, 13.9, Z, 180)
    fish(c, 2.0, 12.6, -1.9, 170, 0.22)
    c.light(2.4, 9.6, -0.4, 4.0, day=True)
    c.light(2.4, 12.9, -1.7, 4.0, day=True)
    frame(c, 2.4, 14.25, Z, 0, 1.3, 2.05, dark['Z'], t=0.12, d=0.3)
    # .. behind the lower door the table is laid for one, with the other chair pulled out
    T = c.at(-0.4, 16.9, Z, 0)
    table(c, T, w=1.3, d=0.85, only=())
    q = T @ Vector((-0.1, -0.15, 0.762))
    bowl(c, q.x, q.y, q.z)
    for u, m, s in ((0.14, 'flatd8cdb2', 1.0), (0.3, 'jarc4b08a', 1.0)):
        q = T @ Vector((u, -0.1, 0.762))
        cup(c, q.x, q.y, q.z, m, s)
    q = T @ Vector((-0.32, -0.15, 0.768))
    pole(c, q, q + Vector((0.02, 0.24, 0)), 0.006, wood['Y'], 4)
    chair(c, -0.45, 16.0, Z, 180)
    chair(c, 0.2, 18.2, Z, 25)
    mark(c, 'lowerDoor', 0.9, 15.6, Z, -140)
    cabinet(c, c.at(-3.2, 17.4, Z, 90))
    weed(c, 3.0, 19.6, Z, 0.9, 4, 1)
    c.light(-0.6, 17.4, Z + 1.9, 7.5, day=True)
    c.spots = [s for s in c.spots if s.get('id') or s['act'] in ('arrive', 'leave')]
    frame(c, -1.45, 20.7, Z, 0, 1.3, 2.1, dark['Z'], t=0.14, d=1.3)
    # .. the street
    front, tile = P.flat('#8d8c7c', name='underPlaster8d8c7c', scale=1.3, depth=0.16), P.flat('#46565a', name='underTile46565a', scale=3, depth=0.2, bands=True)
    c.m.box((-4.2, 21.18, Z), (out[0] - 0.14, 21.3, Z + 2.7), front)
    c.m.box((out[1] + 0.14, 21.18, Z), (4.2, 21.3, Z + 2.7), front)
    c.m.box((out[0] - 0.14, 21.18, Z + 2.24), (out[1] + 0.14, 21.3, Z + 2.7), front)
    c.m.add([(-4.9, 22.1, Z + 2.6), (4.9, 22.1, Z + 2.6), (4.6, 21.2, Z + 3.5), (-4.6, 21.2, Z + 3.5)], [(0, 1, 2, 3)], tile, smooth=False, hint=(0, 1, 1))
    c.m.add([(-4.9, 22.1, Z + 2.6), (4.9, 22.1, Z + 2.6), (4.9, 21.2, Z + 2.62), (-4.9, 21.2, Z + 2.62)], [(0, 1, 2, 3)], tile, smooth=False, hint=(0, 0, -1))
    mark(c, 'street', -1.0, 23.6, Z, 180)
    pave = P.flat('#7a7c6a', name='underPaving', scale=1.6, depth=0.16)
    for k in range(34):
        c.m.taper((0.75 * math.sin(k * 2.3), 22.6 + 1.05 * k), Z - 0.05, Z + 0.025, (1.1 + 0.3 * (k % 3), 0.95), (1.0 + 0.3 * (k % 3), 0.85), pave)
    # a shop: scales, and an iron box with four wheels on it for a lock
    M = drowned_house(c, -7.6, 27.6, Z, 90, 7.0, 6.4)
    c.m.box((-2.4, 0.2, 0), (1.6, 0.75, 0.95), wood['X'], M=M)
    c.solid(M, (-2.4, 0.2, 0), (1.6, 0.75, 0.95))
    br = mat('kitBronze')
    c.m.lathe([(0, 0.95), (0.13, 0.95), (0.03, 1.0), (0.025, 1.45), (0, 1.47)], br, n=9, M=M @ Matrix.Translation((-1.3, 0.48, 0)))
    pole(c, M @ Vector((-1.62, 0.48, 1.42)), M @ Vector((-0.98, 0.48, 1.42)), 0.012, br)
    for s in (-1, 1):
        q = M @ Vector((-1.3 + 0.31 * s, 0.48, 1.42))
        for t in range(3):
            pole(c, q, q + Vector((0.1 * math.cos(t * 2.09), 0.1 * math.sin(t * 2.09), -0.3)), 0.004, br, 3)
        c.m.lathe([(0, -0.33), (0.08, -0.32), (0.12, -0.3), (0, -0.315)], br, n=10, M=Matrix.Translation(q))
    c.m.box((0.4, 0.3, 0.95), (0.95, 0.68, 1.3), mat('hoopIron'), M=M)
    for k in range(4):
        c.m.lathe([(0, 0), (0.05, 0), (0.05, 0.03), (0, 0.035)], br, n=10, M=M @ Matrix.Translation((0.48 + 0.13 * k, 0.3, 1.12)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), smooth=False)
    q = M @ Vector((0.68, -0.75, 0))
    mark(c, 'shop', q.x, q.y, Z, -90)
    for k, u in enumerate((-2.2, 0.0, 2.2)):
        q = M @ Vector((u, 2.8, 0))
        S, tops = shelf(c, q.x, q.y, Z, 90, w=1.8, h=1.8, levels=4)
        for j in range(8):
            w = S @ Vector((-0.65 + 0.42 * (j % 4), 0, tops[1 + j // 4]))
            P.jar(c.m, tuple(w), 0.42, body=('#5a4a38', '#7a3226', '#3f4a52')[(j + k) % 3], lid='#c2a27a')
    # a school: nineteen small benches, and a sum in chalk that nobody has rubbed out
    M = drowned_house(c, 7.8, 28.6, Z, -90, 8.0, 7.0, door=-2.2)
    for k in range(19):
        c.m.box((-0.36, -0.13, 0.22), (0.36, 0.13, 0.27), wood['X'], M=M @ Matrix.Translation((-2.9 + 1.28 * (k % 5), -0.9 + 0.78 * (k // 5), 0)))
        for s in (-1, 1):
            c.m.box((s * 0.29 - 0.03, -0.11, 0), (s * 0.29 + 0.03, 0.11, 0.22), wood['Z'], M=M @ Matrix.Translation((-2.9 + 1.28 * (k % 5), -0.9 + 0.78 * (k // 5), 0)))
    B = M @ Matrix.Translation((3.82, 0.4, 0)) @ kit.rot_z(-90)
    c.m.box((-1.3, -0.04, 0.8), (1.3, 0.02, 2.0), P.flat('#2c3130', name='underBoard'), M=B)
    q = B @ Vector((0, -0.04, 1.75))
    scribble(c, q.x, q.y, q.z, -90 - 90, 2.1, 4, m='flate6dfcd', size=0.13, line=0.24)
    q = M @ Vector((2.9, -2.0, 0))
    mark(c, 'school', q.x, q.y, Z, 150)
    q = M @ Vector((-2.2, -2.5, 0))
    view(c, q.x, q.y, Z, 60)
    # a kitchen: a row of hooks, and a very old smell of onions
    M = drowned_house(c, -7.4, 38.4, Z, 90, 6.6, 6.0, wall='#85897a')
    stove(c, M @ Matrix.Translation((-1.6, 2.35, 0)))
    c.m.box((0.0, 2.72, 1.75), (2.9, 2.82, 1.85), dark['X'], M=M)
    for k in range(8):
        a = M @ Vector((0.25 + 0.34 * k, 2.72, 1.8))
        pole(c, a, a + ahead_of(M) * 0.12 + Vector((0, 0, -0.03)), 0.01, mat('hoopIron'), 4)
        pole(c, a + ahead_of(M) * 0.12 + Vector((0, 0, -0.03)), a + ahead_of(M) * 0.13 + Vector((0, 0, 0.05)), 0.01, mat('hoopIron'), 4)
    for k in range(6):  # onions, still on their string
        P.ball(c.m, M @ Vector((0.25 + 0.06 * (-1) ** k, 2.55, 1.62 - 0.11 * k)), 0.06, P.flat('#a8794a', scale=3), n=7, rings=4)
    q = M @ Vector((1.2, 1.0, 0))
    table(c, c.at(q.x, q.y, Z, 90), w=1.2, d=0.75, only=())
    q = M @ Vector((0.0, -0.4, 0))
    mark(c, 'kitchen', q.x, q.y, Z, -90)
    # and a fourth, which is dry, and ought not to be: three pegs and some soot have been holding up a lake
    M = drowned_house(c, 7.6, 40.4, Z, -90, 7.0, 6.6, wall='#a39d88', lit=True)
    c.m.box((-3.3, -3.1, 0.0), (3.3, 3.1, 0.03), wood['X'], M=M, skip=('bottom',))
    stove(c, M @ Matrix.Translation((1.7, 2.65, 0)))
    black = mat('flat2b2826')
    pegs = [(-3.32, 0.3, 1.0, -90), (-1.2, 3.12, 1.0, 0), (2.9, 3.12, 1.05, 0)]
    for k, (u, v, h, f) in enumerate(pegs):
        a = M @ Vector((u, v, h))
        d = (M.to_3x3() @ Vector((0.0 if f == 0 else 1.0, -1.0 if f == 0 else 0.0, 0))).normalized()
        pole(c, a - d * 0.05, a + d * 0.16, 0.03, black, 7)
        q = M @ (Vector((-2.2, 0.3, 0)) if k == 0 else Vector((-1.2, 2.0, 0)) if k == 1 else Vector((2.9, 1.5, 0)))
        mark(c, f'stake{k + 1}', q.x, q.y, Z, 90 if k else 180)
    line = [Vector((-3.32, 0.3, 1.0)), Vector((-3.32, 1.7, 1.12)), Vector((-3.32, 3.1, 0.96)), Vector((-3.32, 3.12, 0.96)), Vector((-1.2, 3.12, 1.0)), Vector((0.9, 3.12, 1.12)), Vector((2.9, 3.12, 1.05))]
    for p, q in zip(line, line[1:]):
        if (p - q).length > 0.1:
            c.m.strut(M @ (p + Vector((0.0, -0.012, 0))), M @ (q + Vector((0.0, -0.012, 0))), 0.03, 0.03, black)
    q = M @ Vector((-0.6, 0.2, 0))
    thing(c, 'breathingWall', q.x, q.y, Z, 90)
    q = M @ Vector((1.6, -0.2, 0))
    stool(c, c.at(q.x, q.y, Z, 0), wood)
    c.light(q.x + 0.2, q.y + 0.9, Z + 2.0, 7.5)
    # .. two more with their doors shut, and the rest is lake
    drowned_house(c, -7.8, 48.8, Z, 90, 7.0, 6.4, open_=False, inner=False, wall='#7f8576')
    drowned_house(c, 7.6, 51.2, Z, -90, 7.4, 6.2, open_=False, inner=False)
    for x, y, f in ((-7.6, 31.0, 200), (7.6, 44.0, 160), (-7.8, 52.2, 180)):
        clay_dog(c, x, y, Z + 2.6 + 0.32 * 6.2 + 0.16, f, 1.1)
    c.m.lathe([(1.0, 0), (1.0, 0.62), (0.74, 0.62), (0.74, 0.1), (0, 0.1)], P.stone(0.4, 0.22, hexcol='#7d8272'), n=14, M=Matrix.Translation((0.6, 55.6, Z)), smooth=False)  # the well at the street's end, full of course
    c.cols.append([-0.4, 54.6, Z, 1.6, 56.6, Z + 0.62])
    clay_dog(c, 0.6, 54.75, Z + 0.62, 0, 1.2)
    for k in range(46):
        side = 1 if k % 2 else -1
        x, y = side * (2.9 + 9.6 * ((k * 7) % 23) / 23), 23.4 + 37 * ((k * 11) % 46) / 46
        if any(abs(x - hx) < 4.4 and abs(y - hy) < 4.6 for hx, hy in ((-7.6, 27.6), (7.8, 28.6), (-7.4, 38.4), (7.6, 40.4), (-7.8, 48.8), (7.6, 51.2))):
            continue
        weed(c, x, y, Z, 1.3 + 1.6 * ((k * 5) % 9) / 9, 5, k)
    for k in range(13):
        fish(c, -2.4 + 0.5 * (k % 5), 33.4 + 0.42 * (k // 3) + 0.2 * (k % 2), Z + 2.3 + 0.22 * (k % 4), 160, 0.22 + 0.03 * (k % 3))
    c.rubble([(-3.4, 59.4, Z), (4.4, 58.8, Z), (10.6, 34.6, Z)], 0.7)
    for x, y, r in ((0, 25, 13.0), (0, 34, 14.0), (0, 44, 14.0), (0, 54, 13.0)):
        c.light(x, y, Z + 4.4, r, day=True)
        c.lights[-1]['id'] = 'sea'
    for M_, r in (((-6.8, 27.6), 6.5), ((7.0, 28.6), 7.5), ((-6.8, 38.6), 6.5)):
        c.light(M_[0], M_[1], Z + 1.9, r, day=True)
    c.spots = [s for s in c.spots if s.get('id') or s['act'] in ('arrive', 'leave')]
    view(c, 0, 26.0, Z, 180)
    view(c, 0, 36.0, Z, 180)


def ahead_of(M):
    return (M.to_3x3() @ Vector((0, -1, 0))).normalized()


PLANS = {'sluiceUnderTheDyke': (rubbly('Brick', '8a6654')(tunnels), 'cavern_sluiceUnderTheDyke', 0.04),
         'tipsyHeron': (rubbly('Cellar', '86705c')(heron), 'cavern_tipsyHeron', 0.1),
         'roofsBelow': (rubbly('Lake', '6f7466')(roofs), 'cavern_roofsBelow', 0.08)}
PROPS = [('coolWallPlug', 1.4, 0.5, {'prop': 'coolWallPlug'}, [((-0.66, -0.2, 0), (0.66, 0.2, 2.02))])]
MAKES = {'coolWallPlug': cool_plug}
