"""The rooms of a teacher's hall (Willow Staff Hall's, first; docs/world-plan/WILLOW-STAFF-HALL-BUILD.md), in the water town's houses:

  school         the hall: the master's place, the pupils' benches, the staff rack from the partition to the door, the broom behind it
  bookroom       a room for one shelf, and twelve thin books on it
  schoolKitchen  the range, two long tables, and the cook's bed over them
  bathhouse      the tub, its four baskets, three nails; and over it whoever keeps it warm
  pupils         nine beds in a row, a chest to each

rooms.py takes them by a house's `household`; Unity puts one in only where a place of a land's plan asks for it by `use`, so no other
house changes its room. A spot's `look` names who has it: one of the school's own people (School.cs says when they are there), "cook",
or, for the act "use", a thing one can press: "shelf" and "rack".
"""
import math

import kits
import parts as P
import halls as H
import rooms as R  # it imports this file in turn: nothing of it is used until a room is built
from furniture import (HERBS, bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, shift, stool, stores, stove,
                       table, tea_things, vat)


# -- the school's own things ---------------------------------------------------------------------------------------

def bench(r, M, w=1.6):
    """A plank on two boards."""
    r.m.box((-w / 2, -0.16, 0.4), (w / 2, 0.16, 0.46), r.brown['X'], M=M)
    for s in (-1, 1):
        r.m.box((s * (w / 2 - 0.18) - 0.03, -0.14, 0), (s * (w / 2 - 0.18) + 0.03, 0.14, 0.4), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-w / 2, -0.16, 0), (w / 2, 0.16, 0.46))


def shoes(r, M, pairs=1):
    for k in range(pairs):
        for s in (-1, 1):
            r.m.box((k * 0.34 + s * 0.06 - 0.045, -0.13, 0), (k * 0.34 + s * 0.06 + 0.045, 0.13, 0.055), mat('flat3d3a36'), M=M, skip=('bottom',))


def staff(r, M, a, b, t=0.017, wood=None):
    P.pole(r.m, tuple(M @ P.Vector(a)), tuple(M @ P.Vector(b)), t, wood or r.brown['Z'], n=7)


def staff_rack(r, M, w=2.8, n=14):
    """Staves upright along a wall, each in its own notch: no two of them are of a length, and one place is empty."""
    for z in (0.12, 1.12):
        r.m.box((-w / 2, -0.12, z), (w / 2, -0.07, z + 0.07), r.dark['X'], M=M)
        r.m.box((-w / 2, 0.02, z), (w / 2, 0.07, z + 0.07), r.dark['X'], M=M)
    r.m.box((-w / 2, -0.13, 0), (w / 2, 0.08, 0.05), r.dark['X'], M=M, skip=('bottom',))
    for x in (-w / 2, 0, w / 2):
        r.m.box((x - 0.035, -0.13, 0), (x + 0.035, 0.08, 1.24), r.dark['Z'], M=M, skip=('bottom',))
    for k in range(n):
        if k == n - 4:
            continue  # nobody has said whose it was
        x = -w / 2 + 0.12 + (w - 0.24) * k / (n - 1)
        tall = 1.5 + 0.1 * ((k * 5) % 6) - (0.35 if k == 2 else 0)
        staff(r, M, (x, -0.03, 0.05), (x + 0.012 * ((k % 3) - 1), -0.02, tall), t=0.016 + 0.002 * (k % 3), wood=(r.brown['Z'], r.dark['Z'], r.brown['Z'], mat('plankedb98a52_0.12'))[k % 4])
    r.solid(M, (-w / 2, -0.13, 0), (w / 2, 0.08, 1.25))


def broom(r, M):
    """Leaning, its twigs down."""
    P.pole(r.m, tuple(M @ P.Vector((0, -0.24, 0.42))), tuple(M @ P.Vector((0.05, 0.02, 1.55))), 0.014, r.brown['Z'], n=6)
    r.m.lathe([(0.02, 0.5), (0.05, 0.42), (0.13, 0.02), (0, 0.02)], mat('plankedb98a52_0.12'), n=9, M=shift(M, 0, -0.26), smooth=False)
    r.m.lathe([(0.045, 0.47), (0.055, 0.45), (0.048, 0.42)], mat('flat7a3b34'), n=9, M=shift(M, 0, -0.26))


def thin_books(r, M, n, x=0.0):
    """Thin books, one on another, none quite square with the last."""
    for k in range(n):
        z, t = k * 0.024, 0.02 * ((k * 7) % 5 - 2)
        r.m.box((x - 0.1 + t, -0.13 + t / 2, z), (x + 0.1 + t, 0.13 + t / 2, z + 0.021), mat(('flat3f5563', 'flatb7a57c', 'flat4f5d6a', 'flat7a3b34')[k % 4]), M=M)


def low_shelf(r, M, w=2.6):
    """A shelf for a great many books. There are twelve."""
    for x in (-w / 2, 0, w / 2):
        r.m.box((x - 0.03, -0.19, 0), (x + 0.03, 0.19, 1.3), r.dark['Z'], M=M, skip=('bottom',))
    for z in (0.12, 0.5, 0.88, 1.28):
        r.m.box((-w / 2, -0.19, z - 0.035), (w / 2, 0.19, z), r.dark['X'], M=M)
    thin_books(r, shift(M, -w * 0.25, 0, 0.88), 12)
    r.solid(M, (-w / 2, -0.19, 0), (w / 2, 0.19, 1.3))
    r.spot('use', M, -w * 0.25, -0.75, 180, look='shelf')


def tub(r, M, s=0.92):
    """A tub for one, hooped, its water brown with bark; a step up to it."""
    wall, water = mat('planked7d6145_0.34'), mat('vatWater')
    r.m.lathe([(s, 0), (s * 1.06, 0.72), (s * 0.97, 0.72), (s * 0.93, 0.1)], wall, n=20, M=M, sharp_rings=(1, 2))
    r.m.lathe([(0, 0.6), (s * 0.965, 0.6)], water, n=20, M=M, hint=(0, 0, 1))
    for z, k in ((0.14, 1.012), (0.55, 1.047)):
        r.m.lathe([(s * k, z), (s * k + 0.018, z + 0.02), (s * k, z + 0.05)], mat('flat3d3a36'), n=20, M=M)
    r.m.box((-0.35, -s - 0.42, 0), (0.35, -s - 0.08, 0.24), r.brown['X'], M=M, skip=('bottom',))
    r.solid(M, (-s, -s, 0), (s, s, 0.72))
    r.solid(M, (-0.35, -s - 0.42, 0), (0.35, -s - 0.08, 0.24))


def herb_basket(r, M, k):
    P.basket(r.m, M.translation, r=0.2, h=0.24, hexcol='#a6824a')
    r.m.box((-0.13, -0.13, 0.14), (0.13, 0.13, 0.255), mat(HERBS[k] if k < 3 else 'planked7d6145_0.34'), M=M)


def nails(r, M, towels=(True, True, True)):
    """Nails in a board, a towel to a nail."""
    r.m.box((-0.75, -0.03, 1.5), (0.75, 0, 1.6), r.dark['X'], M=M)
    for k, has in enumerate(towels):
        x = -0.5 + 0.5 * k
        P.pole(r.m, tuple(M @ P.Vector((x, 0, 1.56))), tuple(M @ P.Vector((x, -0.1, 1.58))), 0.012, mat('flat3d3a36'), n=5)
        if has:
            r.m.box((x - 0.14, -0.11, 0.86 + 0.06 * k), (x + 0.14, -0.06, 1.55), mat(('kitClothd8cdb2', 'kitClothc2b28a', 'kitCloth5f6e7a')[k]), M=M)


def long_table(r, M, w, sit=()):
    """A table with a bench either side. `sit`: the places somebody may take: (along it, which side, who, the way there)."""
    r.m.box((-w / 2, -0.36, 0.7), (w / 2, 0.36, 0.76), r.brown['X'], M=M)
    for s in (-1, 1):
        r.m.box((s * (w / 2 - 0.25) - 0.04, -0.3, 0), (s * (w / 2 - 0.25) + 0.04, 0.3, 0.7), r.dark['Z'], M=M, skip=('bottom', 'top'))
        bench(r, shift(M, 0, s * 0.62), w=w - 0.1)
    r.solid(M, (-w / 2, -0.36, 0), (w / 2, 0.36, 0.76))
    for k in range(int(w / 0.5)):
        x, y = -w / 2 + 0.3 + 0.5 * k, 0.2 * (-1) ** k
        r.m.lathe([(0, 0), (0.035, 0), (0.075, 0.055), (0.066, 0.055), (0, 0.02)], mat('flatd8cdb2'), n=8, M=shift(M, x, y, 0.76))
    for x, side, who, way in sit:
        r.spot('sit', M, x, side * 0.6, 0 if side > 0 else 180, way=way, look=who)


# -- the rooms -------------------------------------------------------------------------------------------------------

def school(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx = H.frame(spec, sockets, r)
    bx, yd = spec['w'] / sockets['bays'][0], y0 + H.WAY
    a, b = -spec['w'] / 2 + bx, spec['w'] / 2 - bx  # the hall is all but the end bays
    for x in (a, b):
        R.wall(r, x - 0.05, x + 0.05, y0, y1, z, top - 0.02, [(yd, 1.3)], plaster)
    way = [(dx, y0 + 0.5), (dx, yd)]
    # The master's place: a step up, a plain desk, and on the wall behind it one old staff.
    r.m.box((-1.7, y1 - 1.9, z), (1.7, y1, z + 0.14), r.dark['X'], skip=('bottom',))
    r.cols.append([-1.7, y1 - 1.9, z, 1.7, y1, z + 0.14])
    k = len(r.spots)
    desk(r, r.at(0, y1 - 1.45, z + 0.14), way=way + [(0, y0 + 2.0), (1.25, y1 - 2.3), (1.25, y1 - 0.8)])
    r.spots[k]['look'] = 'qiu'
    over = max(w[2] + w[4] / 2 for w in sockets['windows']) + 0.24  # clear of the windows' heads
    for s in (-1, 1):
        r.m.box((s * 0.62 - 0.03, y1 - 0.12, over - 0.08), (s * 0.62 + 0.03, y1, over), r.dark['Y'])
    P.pole(r.m, (-1.0, y1 - 0.08, over + 0.02), (1.0, y1 - 0.08, over + 0.02), 0.02, r.brown['X'], n=8)
    for s in (-1, 1):
        pot(r, r.at(s * 2.25, y1 - 0.4, z), 1.1)
        for j in range(3):  # benches down both sides, and the middle left bare
            bench(r, r.at(s * (b - 0.45), y1 - 1.3 - j * 1.55, z, -90 * s), w=1.3)
    shoes(r, r.at(-(b - 0.45), y1 - 1.3, z, 90))  # somebody's, left under the first
    # Along the front wall, from the partition to the door: the staves.
    end = b - 0.35
    M = r.at((1.45 + end) / 2, y0 + 0.16, z, 180)
    staff_rack(r, M, w=end - 1.45)
    r.spot('use', M, 0, -0.7, 180, look='rack')
    broom(r, r.at(dx - 1.5, y0 + 0.08, z, 180))
    lamp(r, -1.6, y0 + 2.6, top - 0.2, reach=7.0)
    lamp(r, 1.6, y0 + 4.4, top - 0.2, reach=7.0)
    # One end room is the master's own: a bed, a chest, a stool to pull boots off on.
    to = way + [(a + 0.5, yd), (a - 0.7, yd)]
    k = len(r.spots)
    bed(r, r.at(-X + 0.6, y1 - 1.06, z), w=1.0, way=to)
    r.spots[k]['look'] = 'qiu'
    chest(r, r.at(-X + 0.3, y1 - 2.8, z, 90), w=0.85)
    stool(r, r.at(a - 0.5, y1 - 2.4, z), r.dark)
    shoes(r, r.at(-X + 1.35, y1 - 1.7, z))
    lamp_stand(r, r.at(a - 0.35, y1 - 0.35, z))
    cabinet(r, r.at(a - 0.34, y0 + 3.4, z, -90), w=1.0)
    # The other keeps what has not been used up yet: new staves, sacking, a spare door.
    for j in range(11):
        t = 0.24 + 0.055 * (j % 6)
        P.pole(r.m, (X - t, y1 - 0.12, z + 1.95 - 0.05 * (j % 4)), (X - t - 0.12, y1 - 0.75 - 0.05 * (j // 6), z), 0.018, r.brown['Z'], n=6)
    stores(r, r.at(X - 0.32, y0 + 3.4, z, -90), w=2.0)
    rack(r, r.at(b + 0.3, y1 - 1.6, z, 90), 1.8, 'box', h=1.8, levels=3)
    lamp(r, (b + X) / 2, y0 + 2.2, top - 0.2, reach=5.0)


def bookroom(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx = H.frame(spec, sockets, r)
    way = [(dx, y0 + 0.5), (dx, y0 + 1.5)]
    low_shelf(r, r.at(0, y1 - 0.24, z))
    in_ = way + [(1.2, 0.0)]
    r.spot('stand', r.at(0, 0, z), 1.05, y1 - 1.25, 200, way=in_ + [(1.2, y1 - 1.8)], look='sang')
    # Where Ji Xiaolan writes in the margins.
    M = r.at(-X + 1.35, y1 - 2.2, z, 90)
    desk(r, M)
    r.spots.pop()
    r.spot('stand', r.at(0, 0, z), -X + 2.6, y1 - 2.2, -90, way=way + [(-X + 2.9, 0.2)], look='ji')
    T = r.at(X - 1.7, 0.2, z)
    table(r, T, w=1.4, d=0.9, seats=1, woods=r.dark)
    thin_books(r, shift(T, 0.3, 0.1, 0.76), 1)
    rug(r, r.at(0, y1 - 1.5, z + 0.016), 3.2, 1.5)
    # The room is dry, so other things have come to live in it: herbs from the garden, and what is
    # being kept for the winter. No cloth on a rack: folded, it looks like a great many books.
    stores(r, r.at(X - 0.32, y0 + 1.75, z, -90), w=1.9)
    rack(r, r.at(X - 0.24, y1 - 1.9, z, -90), 2.2, 'herbs', h=1.7, levels=3)
    for k in range(7):
        x = X - 0.7 - 0.34 * k
        P.pole(r.m, (x, y0 + 0.75, top - 0.25), (x, y0 + 0.75, top - 0.42), 0.006, mat('flat3d3a36'), n=4)
        r.m.lathe([(0.02, 0), (0.09, -0.3), (0, -0.34)], mat(HERBS[k % 3]), n=6, M=r.at(x, y0 + 0.75, top - 0.4), smooth=False)
    P.pole(r.m, (X - 0.5, y0 + 0.75, top - 0.24), (X - 3.0, y0 + 0.75, top - 0.24), 0.018, r.brown['X'], n=6)
    chest(r, r.at(-X + 0.3, y0 + 1.4, z, 90), w=1.0)
    cabinet(r, r.at(-X + 0.3, y0 + 3.0, z, 90))
    lamp_stand(r, r.at(-X + 0.35, y1 - 0.4, z))
    lamp(r, 0.6, 1.2, top - 0.2, reach=7.0)
    lamp(r, -1.0, y0 + 2.2, top - 0.2, reach=6.0)


def loft(spec, sockets, r):
    """What both tall houses have: the floor, the stair, the floor over it, and the way up."""
    X, y0, y1 = spec['w'] / 2 - R.IN, -spec['d'] / 2 + R.IN, spec['d'] / 2 - R.IN
    z = sockets['storeys'][0]
    top, dx, well = z + kits.STOREY, sockets['doors'][0]['x'], kits.stairwell(spec)
    z2, t2 = top + 0.02, top + kits.STOREY
    R.floor(r, -X, X, y0, y1, z, 'wood')
    R.joists(r, -X, X, y0, y1, top - 0.18, well)
    R.stair(r, well, z, z2)
    R.floor_over(r, -X, X, y0, y1, z2, well)
    R.ceiling(r, -X, X, y0, y1, t2 - 0.02)
    s = 1 if well[0] > 0 else -1  # the stair's side
    mid = (well[0] + well[1]) / 2
    way = [(dx, y0 + 0.5), (dx, y0 + 1.0)]
    return X, y0, y1, z, top, z2, t2, dx, well, s, way, way + [(mid, y0 + 0.55), (mid, well[2])]


def school_kitchen(spec, sockets, r, plaster):
    X, y0, y1, z, top, z2, t2, dx, well, s, way, up = loft(spec, sockets, r)
    tx, aisle = -s * (X - 1.05), -s * (X - 2.15)  # the tables stand along the wall, well back from the door; one walks beside them
    way = way + [(aisle, y0 + 1.65)]
    # The range is at the back. Anybody may cook there (Acts.cs).
    stove(r, r.at(-s * (X - 0.85), y1 - 0.45, z), w=1.4, way=way + [(aisle, y1 - 1.85)], logs=s)
    vat(r, r.at(s * (X - 0.42), y1 - 0.42, z), 1.0)
    M = r.at(s * 0.95, y1 - 0.32, z)
    r.m.box((-0.6, -0.28, 0.78), (0.6, 0.28, 0.84), r.brown['X'], M=M)  # the board the cook works at
    for q in (-0.52, 0.52):
        r.m.box((q - 0.04, -0.24, 0), (q + 0.04, 0.24, 0.78), r.dark['Z'], M=M, skip=('bottom', 'top'))
    r.solid(M, (-0.6, -0.28, 0), (0.6, 0.28, 0.84))
    for q in range(4):
        r.m.lathe([(0, 0), (0.05, 0), (0.09, 0.07), (0.08, 0.07), (0, 0.03)], mat('flatd8cdb2'), n=9, M=shift(M, -0.42 + 0.2 * q, 0.08, 0.84))
    r.spot('stand', M, 0, -0.62, 180, way=way + [(aisle, y1 - 1.85), (s * 0.6, y1 - 1.7)], look='cook')
    long_table(r, r.at(tx, y0 + 2.95, z, 90), 1.75, sit=[(0.3, -s, 'dou', way + [(aisle, y0 + 3.2)])])
    long_table(r, r.at(tx, y0 + 4.8, z, 90), 1.75)
    lamp(r, tx + s * 0.7, y0 + 2.6, top - 0.2, reach=6.0)
    lamp(r, 0, y1 - 1.7, top - 0.2, reach=5.5)
    # Over it: the cook's bed, and all that has to be kept from the damp and from Mo Er.
    k = len(r.spots)
    bed(r, r.at(-s * (X - 0.6), y1 - 1.06, z2), w=1.0, way=up)
    r.spots[k]['look'] = 'cook'
    chest(r, r.at(-s * (X - 0.3), y1 - 2.7, z2, 90 * s), w=0.85)
    lamp_stand(r, r.at(-s * (X - 1.4), y1 - 0.3, z2))
    bed(r, r.at(s * (X - 0.6), y1 - 1.06, z2), w=0.9, cloth='kitCloth8f6a4a')
    r.spots.pop()  # for whoever is ill, and nobody is
    stores(r, r.at(-s * (X - 0.32), y0 + 2.2, z2, 90 * s), w=2.6)
    rack(r, r.at(0, y1 - 0.24, z2), 1.4, 'pottery', h=1.7, levels=3)
    lamp(r, -s * 0.9, y0 + 3.0, t2 - 0.2, reach=6.0)


def bathhouse(spec, sockets, r, plaster):
    X, y0, y1, z, top, z2, t2, dx, well, s, way, up = loft(spec, sockets, r)
    c = -s * (X - 1.35)
    M = r.at(c, 0.95, z, 0)
    tub(r, M)
    for k in range(4):  # what goes into the water: one of them is wrong today
        herb_basket(r, r.at(c - 0.72 + 0.48 * k, y1 - 0.42, z), k)
    nails(r, r.at(-s * (X - 0.005), 0.95, z, 90 * s))
    stove(r, r.at(s * 0.95, y1 - 0.45, z), w=1.2, logs=s)
    r.spots.pop()  # nobody cooks here
    vat(r, r.at(s * (X - 0.42), y1 - 0.45, z), 1.0)
    bench(r, r.at(-s * (X - 0.22), y0 + 1.7, z, 90 * s), w=1.4)
    shoes(r, r.at(-s * (X - 0.22), y0 + 1.7, z, 90 * s), 2)
    lamp(r, c, 0.2, top - 0.2, reach=6.0)
    lamp(r, 0.2 * s, y1 - 1.6, top - 0.2, reach=5.0)
    # Over it, where it is always warm.
    k = len(r.spots)
    bed(r, r.at(-s * (X - 0.7), y1 - 1.06, z2), w=1.1, cloth='kitCloth5d6b55', way=up)
    r.spots[k]['look'] = 'sang'
    chest(r, r.at(-s * (X - 0.3), y1 - 2.7, z2, 90 * s), w=0.85)
    rack(r, r.at(-s * (X - 0.24), y0 + 2.2, z2, 90 * s), 2.0, 'herbs', h=1.7, levels=3)
    table(r, r.at(0.4 * s, y1 - 1.0, z2), w=0.8, d=0.8, seats=1, woods=r.dark)
    tea_things(r, r.at(0.4 * s, y1 - 1.0, z2), cups=2)
    lamp_stand(r, r.at(-s * (X - 1.55), y1 - 0.3, z2))
    lamp(r, -s * 0.9, y0 + 3.0, t2 - 0.2, reach=6.0)


def pupils(spec, sockets, r, plaster):
    X, y0, y1, z, top, dx = H.frame(spec, sockets, r)
    way, n = [(dx, y0 + 0.5), (dx, y0 + 1.75)], 9
    gap = (2 * X - 0.2) / n
    for k in range(n):
        x = -X + 0.1 + gap * (k + 0.5)
        bed(r, r.at(x, y1 - 1.06, z), w=0.88, cloth=('kitCloth5f6e7a', 'kitCloth8f6a4a', 'kitCloth5d6b55')[k * 4 % 3], way=way + [(x + 0.55 if k == 0 else x - 0.6, y0 + 1.75)])
        chest(r, r.at(x, y1 - 2.36, z), w=0.66, d=0.36, h=0.38, woods=(r.brown, r.dark)[k % 2])
        P.pole(r.m, (x + gap * 0.42, y1 - 0.05, z + 1.62), (x + gap * 0.42 + 0.05, y1 - 0.22, z + 0.02), 0.016, r.brown['Z'], n=6)  # a staff by the head of it
    for s in (-1, 1):
        T = r.at(dx + s * 3.1, y0 + 0.95, z)
        side = 2 if s > 0 else 3
        table(r, T, w=0.9, d=0.8, only=(2, 3), sitters=[(side, way + [(dx + s * 1.5, y0 + 1.75)])])
        tea_things(r, T, cups=3)
        lamp(r, s * X * 0.52, 0.2, top - 0.2, reach=7.0)
    for x in (-1.2, 1.4, 3.4):  # on their feet of an evening: the young have no way of sitting down yet
        r.spot('stand', r.at(0, 0, z), dx + x, y1 - 2.95, 0, way=way + [(dx + x, y0 + 1.75)])
    shoes(r, r.at(dx + 0.95, y0 + 0.2, z), 3)
    vat(r, r.at(-X + 0.42, y0 + 0.45, z), 0.8)
    books(r, r.at(X - 0.7, y0 + 0.2, z, 180), w=0.8, h=1.2)


PLANS = {'school': school, 'bookroom': bookroom, 'schoolKitchen': school_kitchen, 'bathhouse': bathhouse, 'pupils': pupils}
