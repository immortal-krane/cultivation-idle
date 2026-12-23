"""Inside the lamp makers' hall of Lampwick (fens.lamp_hall): two floors, and a lamp goes through every room of them.

  the front       one room from end to end: the counter and its board of prices on the right, the benches where frames are bent and
                  papered on the left
  the back        bamboo and paper; the stair; and the kitchen, where they also boil the paste
  the loft        the day's lamps drying in rows under the roof, and the finished ones on their shelves; at the end, three beds

They sell to travellers at a price that depends on where one is going: beside the counter hang the places, and the lamp each needs.
"""
import math

import parts as P
from furniture import bed, chest, desk, lamp, lamp_stand, mat, rack, stove, table, tea_things, vat
from insides import House, roof_end, storey_windows
from sectpieces import counter

Z, HALF, UPPER, TALL = 1.6, (7.4, 4.6), (5.6, 3.2), (3.3, 2.7)  # the closed hall's own numbers (fens.py)
UP = roof_end(Z + TALL[0], HALF[1], 1.7, 1.5, top=UPPER[1])
F1, TOP0, TOP1 = UP - 0.09, Z + TALL[0] - 0.4, UP + TALL[1] - 0.05
AX, AY, BX, BY = HALF[0] - 0.26, HALF[1] - 0.26, UPPER[0] - 0.26, UPPER[1] - 0.26
WALL_Y = 0.2                                                   # between the front and the back
LANE, FOOT, HEAD = (1.72, 2.9), -2.35, 2.95                    # the stair, along the back, up to the right
WAY = (HEAD - 4.75, HEAD, LANE[0], BY)

h = HOUSE = House('lampHall', 'fens')
h.apart = 'it stands on posts in the water; the boardwalk, which the land builds, comes to its deck'
h.windows += storey_windows(HALF, 5, 3, Z, TALL[0], door='F') + storey_windows(UPPER, 5, 3, UP, TALL[1])

h.wing('hall', hours=(6, 22))
h.way_in(0.0, -(HALF[1] - 0.06), Z, 1.9, 2.5, wall=0.2)
h.space(-AX, AX, -AY, AY, Z, TOP0, shafts=[WAY])
h.wall_x(-AX, AX, WALL_Y, Z, TOP0, gaps=[(-4.6, 1.3), (0.6, 1.4), (5.2, 1.3)])
h.wall_y(WALL_Y, AY, -3.3, Z, TOP0)
h.wall_y(WALL_Y, AY, 3.75, Z, TOP0, gaps=[(1.0, 1.2)])
h.stairs('x', LANE, FOOT, HEAD, Z, F1, rails=(-1, 1))
h.shaft(*WAY, TOP0, F1)
h.space(-BX, BX, -BY, BY, F1, TOP1, wells=[WAY])
h.slab(-BX, BX, -BY, BY, F1, holes=[WAY])
h.rails_round(*WAY, F1, 'RB')
h.wall_y(-BY, BY, -2.2, F1, TOP1, gaps=[(-1.2, 1.2)])

CREAM, RED, GOLD, GREEN = '#e8d9b4', '#b8402e', '#ffcf7a', '#9fdcc8'


def bare(r, x, y, z, s=1.0, ribs=8):
    """A lamp before its paper: hoops and ribs of split bamboo."""
    rib = mat('flatb59a6a')
    prof = [(0.12, 0), (0.22, 0.09), (0.26, 0.23), (0.22, 0.38), (0.12, 0.47)]
    for k in range(ribs):
        a = 2 * math.pi * k / ribs
        for (p, u), (q, v) in zip(prof, prof[1:]):
            r.m.strut((x + p * s * math.cos(a), y + p * s * math.sin(a), z + u * s), (x + q * s * math.cos(a), y + q * s * math.sin(a), z + v * s), 0.012, 0.012, rib)
    for p, u in (prof[0], prof[-1]):
        r.m.lathe([(p * s - 0.012, u * s), (p * s + 0.012, u * s), (p * s, u * s + 0.02)], mat('flat84604a'), n=10, M=r.at(x, y, z), smooth=False)


def papered(r, x, y, z, s=1.0, what='flate6dcc6'):
    """The same with its paper on, standing: no light in it yet."""
    r.m.lathe([(0.12 * s, 0), (0.22 * s, 0.09 * s), (0.26 * s, 0.23 * s), (0.22 * s, 0.38 * s), (0.12 * s, 0.47 * s)], mat(what), n=10, M=r.at(x, y, z), smooth=False)
    for u in (0, 0.45):
        r.m.lathe([(0, u * s), (0.125 * s, u * s), (0.125 * s, (u + 0.03) * s), (0, (u + 0.03) * s)], mat('flat5a4030'), n=8, M=r.at(x, y, z), smooth=False)


def workbench(r, x, y, w, face=0):
    M = r.at(x, y, Z, face)
    r.m.box((-w / 2, -0.4, 0.66), (w / 2, 0.4, 0.74), r.brown['X'], M=M)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * (w / 2 - 0.12) - 0.05, sy * 0.3 - 0.05, 0), (sx * (w / 2 - 0.12) + 0.05, sy * 0.3 + 0.05, 0.66), r.dark['Z'], M=M, skip=('bottom',))
    r.solid(M, (-w / 2, -0.4, 0), (w / 2, 0.4, 0.74))


def bundle(r, x, y, z, long_, n=9):
    """Bamboo as it comes from the raft, tied, standing in a corner."""
    for k in range(n):
        a = k * 2.4
        q = 0.05 * math.sqrt(k)
        P.pole(r.m, (x + q * math.cos(a), y + q * math.sin(a), z), (x + 1.5 * q * math.cos(a), y + 1.5 * q * math.sin(a), z + long_ * (0.88 + 0.12 * ((k * 7) % 5) / 5)), 0.028, mat(('flata08a5c', 'flat8a7a4a')[k % 2]), n=5)
    r.m.lathe([(0.19, 0.9), (0.2, 0.95), (0.19, 1.0)], mat('flat5a4030'), n=8, M=r.at(x, y, z), smooth=False)
    r.solid(r.at(x, y, z), (-0.2, -0.2, 0), (0.2, 0.2, long_))


def places(r, x, y, z):
    """The board of prices: a long scroll for each place one may be going to, and under it the lamp that is wanted there."""
    M = r.at(x, y, z)
    r.m.box((-1.55, -0.05, 2.32), (1.55, 0.0, 2.42), r.dark['X'], M=M)
    for k, (cloth, glow) in enumerate((('kitCloth5d6b55', CREAM), ('kitCloth3f5a6e', CREAM), ('kitClotha8864a', GOLD), ('kitCloth8f3a2e', RED), ('kitCloth4f6470', GREEN))):
        u = -1.24 + 0.62 * k
        r.m.box((u - 0.16, -0.03, 1.45), (u + 0.16, -0.015, 2.32), mat('flate6dcc6'), M=M)
        r.m.box((u - 0.16, -0.034, 2.18), (u + 0.16, -0.012, 2.32), mat(cloth), M=M)
        for j in range(3):  # the strokes of its name
            r.m.box((u - 0.05, -0.037, 1.6 + 0.18 * j), (u + 0.05, -0.03, 1.7 + 0.18 * j), mat('flat3a2a22'), M=M)
        P.lantern(r.m, (x + u, y - 0.2, z + 1.62), r=0.13, paper=glow)
        r.m.box((u - 0.012, -0.22, 1.6), (u + 0.012, 0.0, 1.63), r.dark['Y'], M=M)


def works(h, r):
    z, door = Z, [(0, -HALF[1] - 0.4), (0, -2.9)]

    # .. the counter: one buys on the right
    places(r, 3.7, WALL_Y - 0.07, z)
    counter(r, r.at(3.9, -1.75, z), 2.6)
    r.spot('keep', r.at(3.9, -1.0, z), 0, 0, 0, way=[*door, (1.7, -2.6), (1.7, -0.95)], look='host')
    papered(r, 3.1, -1.75, z + 1.0, 0.8, 'flatd8cdb2')
    papered(r, 4.7, -1.72, z + 1.0, 0.62, 'flatd2b456')
    rack(r, r.at(AX - 0.24, -2.3, z, -90), 2.6, 'box', h=1.9)
    lamp(r, 3.9, -2.6, TOP0, drop=0.5, reach=7.0)

    # .. the benches: bend, bind, paper, paint
    workbench(r, -3.1, -1.5, 2.6)
    for x, s in ((-4.0, 1.0), (-3.35, 0.8)):
        bare(r, x, -1.45, z + 0.74, s)
    papered(r, -2.5, -1.4, z + 0.74, 0.9)
    r.m.lathe([(0, 0), (0.09, 0), (0.12, 0.1), (0.1, 0.1), (0, 0.06)], mat('jar52604e'), n=9, M=r.at(-2.9, -1.7, z + 0.74))  # the paste
    r.spot('stand', r.at(-3.1, -0.75, z), 0, 0, 0, way=[*door, (-1.35, -2.4), (-1.35, -0.75)], look='')
    workbench(r, -3.6, -3.55, 3.0)
    for k in range(4):  # paper, cut and laid out
        r.m.box((-4.9 + 0.55 * k, -3.8, z + 0.74), (-4.42 + 0.55 * k, -3.3, z + 0.75 + 0.02 * (k % 3)), mat(('flate6dcc6', 'flatd8cdb2')[k % 2]))
    papered(r, -2.5, -3.6, z + 0.74, 1.0, 'flate6dcc6')
    r.spot('stand', r.at(-3.9, -2.8, z, 0), 0, 0, 0, way=[*door, (-1.9, -2.55)], look='')
    desk(r, r.at(-6.1, -1.6, z, -90), way=[*door, (-1.35, -2.5), (-4.95, -2.5), (-4.95, -1.6)])  # she paints them
    r.spots[-1]['look'] = 'clerk'
    for k, s in enumerate((1.25, 0.85, 1.0)):
        papered(r, -6.75, -3.95 + 0.62 * k, z, s, ('flate6dcc6', 'flatc27a3a', 'flatd8cdb2')[k])
    r.cols.append([-7.1, -4.3, z, -6.4, -2.4, z + 0.6])
    lamp(r, -3.3, -2.5, TOP0, drop=0.5, reach=7.5)
    lamp(r, -6.1, -1.7, TOP0, drop=0.5, reach=4.5)

    # .. the store: bamboo on its feet, paper lying flat
    for k, x in enumerate((-6.8, -6.25, -5.7)):
        bundle(r, x, AY - 0.32, z, 2.45 - 0.2 * k)
    rack(r, r.at(-6.88, 1.75, z, 90), 2.2, 'cloth', h=1.8, d=0.46)
    for k in range(5):
        r.m.box((-4.55, AY - 0.75, z + 0.05 + 0.09 * k), (-3.55 - 0.04 * (k % 2), AY - 0.1, z + 0.12 + 0.09 * k), mat(('flate6dcc6', 'flatd8cdb2', 'flatc4b899')[k % 3]))
    r.cols.append([-4.6, AY - 0.8, z, -3.45, AY, z + 0.5])
    lamp(r, -5.0, 2.0, TOP0, drop=0.4, reach=5.0)

    # .. behind the stair: long poles, for the lamps that go on boats
    for k in range(6):
        P.pole(r.m, (-1.2, AY - 0.13 - 0.12 * (k % 3), z + 0.08 + 0.1 * (k // 3)), (3.3, AY - 0.13 - 0.12 * (k % 3), z + 0.08 + 0.1 * (k // 3)), 0.045, r.brown['X'], n=6)
    r.cols.append([-1.3, AY - 0.45, z, 3.4, AY, z + 0.3])
    lamp(r, -2.7, 1.0, TOP0, drop=0.4, reach=4.5)

    # .. the kitchen, and the paste
    way = [*door, (1.4, -2.7), (0.6, -0.7), (0.6, 1.0), (4.5, 1.0)]
    stove(r, r.at(5.0, AY - 0.45, z), w=1.3, way=way)
    vat(r, r.at(6.7, AY - 0.4, z), 1.0)
    table(r, r.at(6.05, 1.85, z), w=0.95, d=0.95, seats=2, sitters=[(0, way)])
    tea_things(r, r.at(6.05, 1.85, z))
    lamp(r, 5.6, 2.2, TOP0, drop=0.4, reach=5.0)

    # .. the loft: rows of them, drying
    z = F1
    up = [(3.6, 2.3)]  # from the stair's head: nobody but the player climbs it
    for j, y in enumerate((-2.35, -0.55, 0.7)):
        P.pole(r.m, (-2.1, y, TOP1 - 0.36), (4.6, y, TOP1 - 0.36), 0.03, mat('flata08a5c'), n=6)
        for k in range(8 if j != 1 else 7):
            x = -1.75 + 0.84 * k + 0.4 * (j % 2)
            P.lantern(r.m, (x, y, TOP1 - 0.33), r=0.17, paper=(CREAM, CREAM, RED, CREAM, GREEN)[(k + 2 * j) % 5])
    rack(r, r.at(BX - 0.26, -0.9, z, -90), 2.6, 'basket', h=1.7)
    for k in range(5):
        papered(r, 0.0 + 0.6 * k, -BY + 0.36, z, 0.9 - 0.1 * (k % 3), ('flate6dcc6', 'flatd8cdb2', 'flatc27a3a')[k % 3])
    r.cols.append([-0.35, -BY, z, 2.7, -BY + 0.65, z + 0.45])
    r.spot('stand', r.at(1.2, -1.4, z, 0), 0, 0, 0, way=[*up, (4.0, 1.0), (4.0, -1.4)], look='')
    r.light(-0.9, -0.6, TOP1 - 0.8, 6.0)
    r.light(2.8, -0.6, TOP1 - 0.8, 6.0)

    # .. where the apprentices sleep
    rest = [*up, (4.0, 1.0), (0.0, 0.1), (-1.6, -1.2), (-2.75, -1.2)]
    for k, cloth in enumerate(('kitCloth5f6e7a', 'kitCloth8f6a4a', 'kitCloth5d6b55')):
        bed(r, r.at(-BX + 1.05, -2.35 + 2.33 * k, z, 90), w=0.95, cloth=cloth, way=rest)
    chest(r, r.at(-2.62, 2.62, z), w=0.7)
    lamp_stand(r, r.at(-2.5, -2.68, z))


h.furnish = [works]
