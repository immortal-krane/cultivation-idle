"""Blackwind Marsh under the ground (undergrounds.py).

`cavern_coldRow`: nine caves cut in the only hill, off one long passage: where the contracts are read, where they are washed, the chapel, the
stores, four where the Row stands at night, and behind a curtain at the end the ninth, with a table laid for two.
`cavern_tombOfTheNinthSerpent`: a stair under the coil on the islet, four small rooms with a serpent of stone in each, and the clear pool.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from cave_parts import I, bowl, box, flight, hew, oil_lamp
from caves import mat
from furniture import altar, stool, table, vat
from underparts import (ahead, arc, bench, book, brazier, candles, crate, crowd, cup, deg, disc, frame, ground, hang, jars, mark, pallet, person, plank_leaf, pole, pool, rib, rope,
                        rubbly, scribble, scroll, sconce, serpent, sheet, shelf, slab, strokes, thing, vault, view)

moor = ground('Moor', '5f645a', '47443a', 0.14)
tomb = ground('Marsh', '6b7566', '4c5146', 0.12)


def limed():
    return P.flat('#9a988a', name='underWash', scale=1.4, depth=0.14)


def cold_row(c):
    lane = (-23.0, 23.0, 9.0, 12.4)
    north = {'pair': (-19.4, 5.4), 'dorm': (-12.2, 5.4), 'wash': (-4.6, 6.0), 'papers': (3.4, 6.0), 'chapel': (12.2, 7.6), 'far': (20.2, 5.0)}
    south = {'stores': (-12.4, 5.2), 'near': (12.4, 5.2)}
    y0, y1, top = 13.2, 19.8, 3.1
    rooms = {k: (x - w / 2, x + w / 2, y0, y1 + (2.0 if k == 'chapel' else 0), 0.0, top + (0.6 if k == 'chapel' else 0)) for k, (x, w) in north.items()}
    rooms |= {k: (x - w / 2, x + w / 2, 2.6, 8.2, 0.0, top) for k, (x, w) in south.items()}
    rooms['ninth'] = (-30.4, -24.0, 8.0, 13.4, 0.0, 2.9)
    doors = [(x - 0.62, x + 0.62, 12.3, 13.3, 0.0, 2.1) for x, _ in north.values()] + [(x - 0.62, x + 0.62, 8.1, 9.1, 0.0, 2.1) for x, _ in south.values()] + [(-24.1, -22.9, 10.1, 11.4, 0.0, 2.1)]
    fl, wall = moor()
    lime = limed()
    hew(c, [(-1.4, 1.4, 0.0, 9.1, 0.0, 3.0), (*lane, 0.0, 3.4)] + list(rooms.values()) + doors, [], fl, wall)
    c.mouth(1.4, 3.0)
    vault(c, -1.4, 1.4, 0.3, 9.0, 2.0, 3.0, wall)
    vault(c, lane[0], lane[1], lane[2], lane[3], 2.2, 3.4, wall, axis='x')
    for k, b in rooms.items():
        if k == 'ninth':
            vault(c, b[0], b[1], b[2], b[3], 1.9, 2.9, lime, axis='x')
        else:
            vault(c, b[0], b[1], b[2], b[3], 1.9, b[5], lime if k in ('wash', 'papers', 'chapel') else wall)
    for d in doors:
        side = d[0] < -23.5
        frame(c, (d[0] + d[1]) / 2, (d[2] + d[3]) / 2, 0, 90 if side else 0, 1.3 if side else 1.24, 2.1, P.timber(P.WOOD_DARK)['Z'], t=0.13, d=1.2)
    for x in (-19.4, -12.2, -4.6, 3.4, 12.2, 20.2):  # over each door a small board, and a lamp between every two
        c.m.box((x - 0.3, 12.36, 2.42), (x + 0.3, 12.4, 2.66), P.timber(P.WOOD)['X'])
    for x in (-21.6, -15.8, -8.4, -0.6, 7.6, 16.6):
        sconce(c, x, 12.4, 1.75, 0, 7.5)
    sconce(c, 7.6, 9.0, 1.75, 180, 6.5)
    for x in (-8.0, 8.0, 18.0):
        bench(c, x, 9.25, 0, 180, 1.8)
    for k in range(6):  # spades in a rack, each handle worn in its own place
        pole(c, (-3.6 - 0.22 * k, 9.3, 0.05), (-3.6 - 0.22 * k, 9.04, 1.45), 0.02, P.timber(P.WOOD)['Z'])
        c.m.box((-3.68 - 0.22 * k, 9.27, 0.0), (-3.52 - 0.22 * k, 9.31, 0.26), mat('hoopIron'))
    c.m.box((-4.9, 9.02, 1.2), (-3.4, 9.1, 1.28), P.timber(P.WOOD_DARK)['X'])

    # .. where the contracts are kept
    x = 3.4
    S, tops = shelf(c, x - 1.5, 19.55, 0, 0, w=2.4, h=2.0, levels=5)
    for k in range(40):
        q = S @ Vector((-1.05 + 0.23 * (k % 10), 0, tops[k // 10]))
        scroll(c, q.x, q.y, q.z, turn=90, w=0.26)
        if k % 3:
            scroll(c, q.x + 0.05, q.y, q.z + 0.05, turn=90, w=0.24, r=0.026)
    T = c.at(x + 0.4, 16.6, 0, 0)
    table(c, T, w=2.6, d=0.8, only=(1,), woods=P.timber(P.WOOD_DARK))
    for k, name in enumerate(('porter', 'mother', 'young', 'fourth')):
        u = -0.96 + 0.62 * k
        q = T @ Vector((u, -0.08, 0.762))
        sheet(c, q.x, q.y, q.z, 0.3, 0.4, 3 * k - 4, 'flate6dcc6' if k < 3 else 'scroll')
        if k < 3:
            for r in range(5):
                c.m.box((q.x - 0.11, q.y + 0.13 - 0.06 * r, 0.768), (q.x + 0.1 - 0.05 * (r == 4), q.y + 0.14 - 0.06 * r, 0.77), mat('flat3a342c'))
        mark(c, name, q.x, 15.5, 0, 180)
    P.crate(c.m, (x + 2.2, 18.7, 0.7), (x + 2.6, 19.0, 0.85), mat('plankedb98a52_0.12'), mat('flat6f4827'))  # the box of nails
    box(c, (x + 2.0, 18.5, 0), (x + 2.8, 19.3, 0.7), P.timber(P.WOOD)['X'])
    B = c.at(x + 2.94, 15.6, 1.4, -90)  # a contract with no number in it, hung by itself
    c.m.box((-0.3, -0.04, -0.35), (0.3, 0.02, 0.35), P.timber(P.WOOD_DARK)['X'], M=B)
    c.m.box((-0.24, -0.05, -0.29), (0.24, -0.03, 0.29), mat('flate6dcc6'), M=B)
    q = B @ Vector((0, -0.05, 0.16))
    scribble(c, q.x, q.y, q.z, -90, 0.36, 3, size=0.055, line=0.13)
    thing(c, 'blank', x + 1.9, 15.6, 0, 90)
    person(c, 'qi', x + 0.4, 17.75, 0, 0)
    candles(c, x + 1.55, 16.8, 0.76, 2, 0)
    hang(c, x - 0.3, 16.1, 0, 8)

    # .. where they are washed, once a week, with warm water
    x = -4.6
    for k in range(3):
        stool(c, c.at(x - 1.6 + 1.6 * k, 17.0, 0, 0), P.timber(P.WOOD))
    M = c.at(x - 2.3, 19.3, 0, 0)
    c.m.box((-0.55, -0.35, 0), (0.55, 0.35, 0.6), mat('flat7b786f'), M=M)
    c.m.box((-0.2, -0.37, 0.06), (0.2, -0.33, 0.36), mat('slitDark'), M=M)
    for k in range(5):
        P.ball(c.m, (-0.13 + 0.065 * k, -0.36, 0.09), 0.045, mat('lanternPaperff8a3c'), n=6, M=M, rings=4)
    c.m.lathe([(0, 0.6), (0.2, 0.6), (0.27, 0.74), (0.22, 0.88), (0.09, 0.92), (0, 0.96)], mat('hoopIron'), n=12, M=M)  # the kettle
    c.solid(M, (-0.55, -0.37, 0), (0.55, 0.35, 0.95))
    c.light(x - 2.1, 18.4, 0.7, 5.0)
    mark(c, 'kettle', x - 2.0, 18.2, 0, 180)
    vat(c, c.at(x + 2.35, 19.2, 0), 1.15)
    bench(c, x + 0.4, 19.4, 0, 0, 2.2)
    for k in range(4):
        c.m.box((x - 0.4 + 0.42 * k, 19.25, 0.44), (x - 0.08 + 0.42 * k, 19.5, 0.52 + 0.05 * (k % 2)), mat(('kitClothd8cdb2', 'kitClothc2b28a')[k % 2]))
    for a, b in (((x + 2.95, 14.2, 1.9), (x + 2.95, 17.8, 1.9)),):  # cloths drying along the wall
        pole(c, a, b, 0.012, 'flatb59a6a', 4)
        for k in range(5):
            c.m.box((x + 2.9, 14.4 + 0.68 * k, 1.2), (x + 2.94, 14.9 + 0.68 * k, 1.92), mat('kitClothd8cdb2'))
    bowl(c, x + 0.0, 16.4, 0.0, 0.2, 'kitBronze')
    person(c, 'bo', x + 0.9, 16.2, 0, 150)
    mark(c, 'hands', x - 0.4, 15.9, 0, 180)
    mark(c, 'face', x + 0.45, 15.7, 0, 180)
    mark(c, 'cloth', x + 1.9, 15.4, 0, 90)
    hang(c, x + 0.2, 15.6, 0, 8)

    # .. the chapel: one long bench, half worn and half only clean
    x = 12.2
    altar(c, c.at(x, 21.35, 0, 0))
    M = bench(c, x, 17.3, 0, 0, 5.4, 0.42)
    c.m.box((-2.7, -0.2, 0.44), (0.0, 0.2, 0.447), P.timber('#a88f6a')['X'], M=M)
    bench(c, x, 15.0, 0, 0, 5.4, 0.42)
    thing(c, 'bench', x + 0.6, 17.16, 0, 0, act='sit')
    mark(c, 'hall', x, 19.2, 0, 180)
    person(c, 'ji', x + 1.6, 19.9, 0, -30)
    c.light(x, 20.7, 1.7, 6.0)
    hang(c, x, 16.2, 0, 9)
    for k in range(3):  # the notice boards where a name goes up
        c.m.box((x - 3.78, 14.4 + 1.8 * k, 1.0), (x - 3.72, 15.5 + 1.8 * k, 1.9), P.timber(P.WOOD)['Y'])
        for i in range(8):
            c.m.box((x - 3.72, 14.55 + 1.8 * k + 0.24 * (i % 4), 1.5 - 0.35 * (i // 4)), (x - 3.705, 14.7 + 1.8 * k + 0.24 * (i % 4), 1.76 - 0.35 * (i // 4)), mat('flate6dcc6'))

    # .. where the Row stands at night: a place each, a hook, a folded blanket nobody needs
    for name in ('pair', 'dorm', 'far', 'near'):
        b = rooms[name]
        m, wood = (b[0] + b[1]) / 2, P.timber(P.WOOD)
        for s in (-1, 1):
            X = b[0] + 0.02 if s < 0 else b[1] - 0.02
            lo, hi = sorted((X, X - s * 0.5))
            c.m.box((lo, b[2] + 0.5, 0.0), (hi, b[3] - 0.4, 0.14), wood['Y'])  # a low step of boards to stand on, off the cold
            c.cols.append([lo, b[2] + 0.5, 0, hi, b[3] - 0.4, 0.14])
            c.m.box((min(X, X - s * 0.06), b[2] + 0.5, 1.72), (max(X, X - s * 0.06), b[3] - 0.4, 1.82), wood['Y'])
            for k in range(5):
                y = b[2] + 0.95 + (b[3] - b[2] - 1.7) * k / 4
                pole(c, (X, y, 1.77), (X - s * 0.16, y, 1.8), 0.015, wood['X'], 5)
                if (k + (s > 0) + len(name)) % 3:
                    c.m.lathe([(0.24, 0), (0.1, 0.1), (0.0, 0.16)], mat('straw'), n=10, M=Matrix.Translation((X - s * 0.14, y, 1.62)) @ Matrix.Rotation(-s * 1.2, 4, 'Y'))
                c.m.box((min(X, X - s * 0.4), y - 0.18, 0.14), (max(X, X - s * 0.4), y + 0.18, 0.24), mat(('kitCloth5f6e7a', 'kitClothc2b28a')[k % 2]))
        yy = b[3] - 0.35 if name != 'near' else b[2] + 0.4
        oil_lamp(c, m, yy, 0.0)
        c.light(m, (b[2] + b[3]) / 2, 1.7, 6.0)
    crowd(c, [(-20.9, 15.6, 0, 90), (-17.9, 17.0, 0, -90), (-13.6, 15.4, 0, 90), (-10.8, 17.2, 0, -90), (18.9, 16.4, 0, 90), (21.4, 15.0, 0, -90), (11.1, 5.0, 0, 90), (13.7, 6.2, 0, -90)])

    # .. the stores: clay, cloth, straw and forty pairs of gloves
    b = rooms['stores']
    S, tops = shelf(c, b[0] + 0.25, 5.4, 0, 90, w=3.6, h=1.9, d=0.42, levels=4)
    for k in range(16):
        q = S @ Vector((-1.55 + 0.44 * (k % 8), 0, tops[k // 8 * 2]))
        c.m.box((-0.16, -0.13, 0), (0.16, 0.13, 0.14 + 0.05 * (k % 3)), mat(('kitClothd8cdb2', 'kitCloth5f6e7a', 'kitClothc2b28a')[k % 3]), M=Matrix.Translation(q))
    for k in range(10):
        q = S @ Vector((-1.5 + 0.33 * k, 0, tops[3]))
        for e in (-0.05, 0.05):
            c.m.box((e - 0.04, -0.12, 0), (e + 0.04, 0.1, 0.03), mat('flat6f5a42'), M=Matrix.Translation(q))
    jars(c, [(b[1] - 0.45, 3.2), (b[1] - 0.5, 4.0), (b[1] - 1.15, 3.1)], 0, 1.0)
    crate(c, b[1] - 0.6, 6.2, 0, 5)
    crate(c, b[1] - 0.6, 6.9, 0, -8)
    oil_lamp(c, b[1] - 0.6, 6.55, 0.42)
    c.light(b[0] + 2.8, 5.6, 1.7, 6.5)

    # .. the ninth cave
    b, wood = rooms['ninth'], P.timber(P.WOOD_DARK)
    pole(c, (-23.9, 9.95, 2.02), (-23.9, 11.55, 2.02), 0.025, wood['Y'])
    c.m.box((-23.94, 9.98, 0.08), (-23.88, 10.4, 2.02), mat('kitCloth7a3b34'))  # the curtain, half drawn
    T = c.at(-27.4, 10.9, 0, 0)
    table(c, T, w=1.0, d=0.9, only=(2, 3))
    for u in (-0.27, 0.27):
        q = T @ Vector((u, 0, 0.76))
        bowl(c, q.x, q.y, q.z, 0.09, 'jarc4b08a')
        P.ball(c.m, (q.x, q.y, q.z + 0.05), 0.075, mat('flate6dfcd'), n=8, squash=(1, 1, 0.6), rings=4)
        cup(c, q.x, q.y + 0.2, q.z, 'flatd8cdb2')
        for e in (-0.012, 0.012):
            pole(c, (q.x + e, q.y - 0.32, q.z + 0.01), (q.x + e, q.y - 0.12, q.z + 0.01), 0.006, P.timber(P.WOOD)['Y'], 4)
    person(c, 'hai', -26.48 - 0.1, 10.9, 0, -90, 'sit')
    mark(c, 'wife', -28.32 + 0.1, 10.9, 0, 90, 'person', 'sit')
    mark(c, 'curtain', -24.6, 10.8, 0, -90)
    mark(c, 'cup', -26.9, 9.6, 0, 160)
    slab(c, -24.35, 12.8, 0, 90, 0.75, 1.2, mat('flat8d857a'), t=0.18, lean=7)  # behind the door, its face to the wall
    mark(c, 'stone', -25.5, 12.5, 0, 90)
    pallet(c, -29.6, 12.2, 0, 0, 'kitCloth7a3b34')
    S, tops = shelf(c, -28.0, 13.2, 0, 0, w=1.3, h=1.3, levels=3)
    q = S @ Vector((0.2, 0, tops[2]))
    c.m.box((-0.05, -0.012, 0), (0.05, 0.012, 0.09), P.timber(P.WOOD)['X'], M=Matrix.Translation(q))  # a comb
    jars(c, [(-29.9, 8.45)], 0, 0.8)
    hang(c, -27.4, 10.6, 0, 7.5)
    mark(c, 'grave', 0, 6.4, 0, 0)
    view(c, -16.0, 10.7, 0, 90)
    view(c, 14.0, 10.7, 0, -90)


def ninth(c):
    Z = -3.4
    down, foot = flight('y', 5.2, 1, (-1.1, 1.1), 0.0, Z, 2.7)
    ante = (-2.6, 2.6, foot, foot + 4.4, Z, Z + 3.0)
    a = ante[3]
    nave = (-1.3, 1.3, a - 0.02, a + 13.0, Z, Z + 3.0)
    cells = [(s * 2.1, s * 7.1, a + 1.0 + 6.0 * k, a + 5.6 + 6.0 * k) for k in (0, 1) for s in (-1, 1)]
    cells = [(min(p, q), max(p, q), u, v, Z, Z + 3.0) for p, q, u, v in cells]
    doors = [(min(math.copysign(1.2, b[0]), math.copysign(2.2, b[0])), max(math.copysign(1.2, b[0]), math.copysign(2.2, b[0])), (b[2] + b[3]) / 2 - 0.65, (b[2] + b[3]) / 2 + 0.65, Z, Z + 2.1) for b in cells]
    y = a + 13.7
    hall = (-7.2, 7.2, y, y + 14.4, Z, Z + 4.4)
    cx, cy = 0.0, y + 7.2
    fl, wall = tomb()
    ash = P.stone(0.9, 0.4, hexcol='#6b7566')
    hew(c, [(-1.1, 1.1, 0.0, 5.3, 0.0, 2.7)] + down + [(-1.1, 1.1, foot - 0.02, foot + 0.05, Z, Z + 2.7), ante, nave, (-0.9, 0.9, a + 12.9, y + 0.1, Z, Z + 2.4), hall, (cx - 3.5, cx + 3.5, cy - 3.5, cy + 3.5, Z - 1.1, Z + 1)] + cells + doors, [], fl, ash)
    c.mouth(1.1, 2.7)
    st = P.flat('#8a9282', name='underPale', scale=1.2, depth=0.14)
    vault(c, *nave[:4], Z + 2.1, Z + 3.0, ash)
    vault(c, *hall[:4], Z + 2.4, Z + 4.4, ash)
    for b in cells:
        vault(c, *b[:4], Z + 2.1, Z + 3.0, ash, axis='x')
    for k, b in enumerate(cells):
        s = 1 if b[0] > 0 else -1
        F = frame(c, s * 1.7, (b[2] + b[3]) / 2, Z, 90, 1.3, 2.1, st, t=0.2, d=1.0)
        if k < 3:  # the word over the door; the fourth has none
            scribble(c, s * 1.18, (b[2] + b[3]) / 2, Z + 2.18, -90 * s, 0.6, 1, size=0.12, off=0.02)
    for q in (a + 0.2, a + 6.6, a + 12.7):
        rib(c, -1.3, 1.3, q, Z + 2.1, Z + 3.0, st, foot=Z, proud=0.12)
    frame(c, 0, a + 13.35, Z, 0, 1.7, 2.3, st, t=0.2, d=0.9)
    # .. a place to wipe one's feet
    c.m.box((-0.8, foot + 0.5, Z), (0.8, foot + 1.5, Z + 0.03), mat('straw'))
    c.m.box((-1.0, foot + 0.38, Z), (1.0, foot + 0.5, Z + 0.06), st)
    bench(c, -2.2, foot + 2.3, Z, 90, 2.0, m=st)
    bench(c, 2.2, foot + 2.3, Z, -90, 2.0, m=st)
    thing(c, 'rooms', 0, a + 1.0, Z, 180)
    stone = P.flat('#7f8b7c', name='underSerpent', scale=1.6, depth=0.16)
    names = {}
    for k, b in enumerate(cells):
        s = 1 if b[0] > 0 else -1
        mx, my = (b[0] + b[1]) / 2, (b[2] + b[3]) / 2
        names[k] = (s, mx, my, serpent(c, mx + s * 1.05, my, Z, stone, coils=2.4 + 0.2 * (k % 2), r=1.0, thick=0.19 + 0.015 * k, turn=180 if s > 0 else 0, reach=1.15, way=1 if k % 2 else -1))
    s, mx, my, head = names[0]  # cold: a brazier with nothing in it, and room for a pan by the jaw
    M = Matrix.Translation((mx - 0.9 * s, b[2] * 0 + my - 1.7, Z))
    c.m.lathe([(0.1, 0.42), (0.34, 0.5), (0.42, 0.66), (0.37, 0.66), (0.3, 0.56), (0, 0.54)], mat('kitBronze'), n=14, M=M)
    for k in range(3):
        t = k * math.tau / 3
        pole(c, M @ Vector((0.3 * math.cos(t), 0.3 * math.sin(t), 0)), M @ Vector((0.22 * math.cos(t), 0.22 * math.sin(t), 0.52)), 0.035, 'kitBronze', 5)
    c.cols.append([mx - 0.9 * s - 0.4, my - 2.1, Z, mx - 0.9 * s + 0.4, my - 1.3, Z + 0.7])
    mark(c, 'brazier', mx - 1.8 * s, my - 1.3, Z, 90 * s - 40 * s)
    mark(c, 'jaw', head.x - 0.75 * s, my + 0.4, Z, 90 * s)
    c.m.box((mx - 2.0, my + 2.28, Z + 0.7), (mx + 2.0, my + 2.3, Z + 1.0), P.flat('#c9d4d6', name='underFrost', scale=2))
    c.light(mx - 1.2 * s, my, Z + 2.0, 5.5)
    s, mx, my, head = names[1]  # dazzled: three lamps too many
    for k, (u, v) in enumerate(((-1.7, -1.5), (-0.5, -1.85), (-1.2, 1.7))):
        q = Vector((mx + u * s, my + v, Z))
        c.m.lathe([(0, 0), (0.17, 0), (0.06, 0.08), (0.045, 0.95), (0.16, 1.02), (0.19, 1.1), (0, 1.06)], mat('kitBronze'), n=10, M=Matrix.Translation(q))
        c.m.lathe([(0, 1.08), (0.07, 1.16), (0.04, 1.3), (0, 1.42)], mat('lanternPaperffcf7a'), n=8, M=Matrix.Translation(q))
        c.cols.append([q.x - 0.17, q.y - 0.17, Z, q.x + 0.17, q.y + 0.17, Z + 1.4])
        c.light(q.x, q.y, Z + 1.7, 5.5)
        c.lights[-1]['id'] = f'lamp{k + 1}'
        mark(c, f'lamp{k + 1}', q.x - 0.45 * s, q.y - math.copysign(0.65, v), Z, 90 * s)
    s, mx, my, head = names[2]  # disturbed: somewhere to sit and be no trouble
    c.m.box((mx + 0.9 - 0.4, my - 1.95, Z), (mx + 0.9 + 0.4, my - 1.25, Z + 0.05), mat('straw'))
    mark(c, 'sit', mx + 1.2, my - 1.5, Z, -120)
    mark(c, 'still', mx + 1.6, my + 1.3, Z, -60)
    c.light(mx + 1.2, my - 0.8, Z + 1.6, 4.5)
    oil_lamp(c, mx + 1.9, my + 2.0, Z)
    s, mx, my, head = names[3]  # no name: what it answered lies in pieces on the floor
    for k in range(5):
        u, v = (-1.9, -1.45, -0.7, -1.7, -1.0)[k], (-1.0, -1.65, -1.75, 1.3, 1.75)[k]
        c.m.box((-0.17 + 0.03 * (k % 2), -0.13, 0), (0.17, 0.13, 0.05), st, M=c.at(mx + u, my + v, Z, 37 * k))
        q = c.at(mx + u, my + v, Z, 37 * k)
        for e in (-0.05, 0.03):
            c.m.box((-0.1, e, 0.05), (0.09, e + 0.018, 0.053), mat('flat3a342c'), M=q)
    mark(c, 'pieces', mx - 1.5, my + 0.75, Z, 90)
    oil_lamp(c, mx - 2.1, my + 2.0, Z)
    c.light(mx - 1.4, my, Z + 1.7, 5.0)
    # .. the pool: no water is drawn, for one is to put a hand in to find it
    N = Matrix.Translation((cx, cy, Z))
    c.m.lathe([(5.15, 0.012), (3.95, 0.012)], st, n=32, M=N, smooth=False, hint=(0, 0, 1))
    c.m.lathe([(3.95, 0.0), (3.95, 0.3), (3.45, 0.3), (3.4, 0.0), (3.2, -0.55), (2.4, -0.92), (0, -1.0)], st, n=32, M=N, smooth=False,
              hint=lambda q, o=Vector((cx, cy, Z)): Vector((q.x - o.x, q.y - o.y, 0)) if q.z > Z + 0.02 and (q - o).to_2d().length > 3.7 else Vector((o.x - q.x, o.y - q.y, 0.8 + 3 * (q.z > Z + 0.29))))
    for k in range(12):
        t = math.tau * k / 12
        x, yy = cx + 3.6 * math.cos(t), cy + 3.6 * math.sin(t)
        c.cols.append([x - 0.62, yy - 0.62, Z - 0.5, x + 0.62, yy + 0.62, Z + 0.9])
    ink, t, r = mat('flat3f4a40'), 0.0, 2.75
    while r > 0.35:  # the writing: one long coil, begun at the outside
        z = Z - (0.55 + 0.37 * (3.2 - r) / 0.8 if r > 2.4 else 0.92 + 0.08 * (2.4 - r) / 2.4) + 0.012
        d, e = Vector((-math.sin(t), math.cos(t), 0)), Vector((math.cos(t), math.sin(t), 0))
        o = Vector((cx, cy, z)) + e * r
        for _ in range(2):
            u, v = c.rnd.uniform(-0.05, 0.05), c.rnd.uniform(-0.07, 0.07)
            w, h = (0.055, 0.014) if c.rnd.random() < 0.5 else (0.014, 0.055)
            c.m.add([o + d * (u - w) + e * (v - h), o + d * (u + w) + e * (v - h), o + d * (u + w) + e * (v + h), o + d * (u - w) + e * (v + h)], [(0, 1, 2, 3)], ink, smooth=False, hint=(0, 0, 1))
        t += 0.19 / r
        r -= 0.3 * 0.19 / r / math.tau
    thing(c, 'pool', cx, cy - 4.9, Z, 180)
    for k, t in enumerate((-50, 25, 110, 195)):
        x, yy = cx + 5.4 * math.cos(deg(t)), cy + 5.4 * math.sin(deg(t))
        mark(c, f'turn{k + 1}', x, yy, Z, math.degrees(math.atan2(cx - x, -(cy - yy))))
    # .. seven pythons (`beasts` of the layout, School.Beasts.cs): two at the top of the stair, five along the walls below it, each clear of the
    # middle; and where one stands to greet the smallest, the middle one and the largest
    for k, (x, yy, z, f) in enumerate(((0.72, 1.7, 0, 180), (-0.72, 3.9, 0, 180), (2.0, foot + 0.9, Z, -90), (-2.0, foot + 3.7, Z, 90), (2.0, foot + 3.7, Z, -90), (-0.9, a + 1.0, Z, 180), (0.9, a + 9.6, Z, 180))):
        mark(c, f'python{k + 1}', x, yy, z, f)
    mark(c, 'smallest', 0.0, 2.2, 0, 55)  # in the room: before y 1.7 one is put outside
    mark(c, 'middlePy', -0.9, foot + 3.0, Z, 120)
    mark(c, 'largest', 0.3, a + 8.6, Z, -150)
    for x, yy in ((-6.7, y + 0.6), (6.7, y + 0.6), (-6.7, y + 13.8), (6.7, y + 13.8)):
        brazier(c, x, yy, Z, 8.0, 0.9)
    c.light(cx, cy, Z + 0.6, 6.0)
    for yy in (a + 4.0, a + 9.6):
        hang(c, 0, yy, Z, 6.5)
    c.light(0, foot + 2.2, Z + 2.0, 6.0)
    oil_lamp(c, 2.2, foot + 3.6, Z + 0.0)
    view(c, 0, y + 0.8, Z, 180)


PLANS = {'coldRow': (rubbly('Moor', '666b60')(cold_row), 'cavern_coldRow', 0.1),
         'tombOfTheNinthSerpent': (rubbly('Moor', '666b60')(ninth), 'cavern_tombOfTheNinthSerpent', 0.1)}
