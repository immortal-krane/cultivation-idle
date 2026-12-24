"""The Ghostlight Fens under the ground (undergrounds.py).

`cavern_candleCellar`: five dry rooms under a chandler's burnt shop, more tallow than anybody could explain, and a low tunnel to the creek.
`cavern_barrowThatFloats`: under the turf of the island that moves: a passage, the room of the twelve clay oarsmen, and Rao Duzi's.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from cave_parts import bowl, box, hew, oil_lamp
from caves import mat
from furniture import stool, table
from underparts import (bench, book, candles, chair, crate, crowd, fence, frame, ground, ladder_in, mark, pallet, person, pole, pool, rubbly, sconce, shelf, sky, statue, strokes, thing, vault, view, ways)

clay = ground('Cellar', '66685f', '4f4c42', 0.12)


def candle_crate(c, x, y, z, turn=0, full=True):
    """A crate of candles with its lid off."""
    M = c.at(x, y, z, turn)
    t = P.timber(P.WOOD)
    c.m.box((-0.42, -0.28, 0), (0.42, 0.28, 0.04), t['X'], M=M)
    for lo, hi in (((-0.42, -0.28, 0.04), (0.42, -0.24, 0.36)), ((-0.42, 0.24, 0.04), (0.42, 0.28, 0.36)), ((-0.42, -0.24, 0.04), (-0.38, 0.24, 0.36)), ((0.38, -0.24, 0.04), (0.42, 0.24, 0.36))):
        c.m.box(lo, hi, t['X'], M=M)
    if full:
        c.m.box((-0.38, -0.24, 0.2), (0.38, 0.24, 0.26), mat('candle'), M=M)
        for k in range(9):
            c.m.box((-0.35 + 0.078 * k, -0.22, 0.26), (-0.3 + 0.078 * k, 0.22, 0.3), mat('candle'), M=M)
    c.solid(M, (-0.42, -0.28, 0), (0.42, 0.28, 0.36))


def cellar(c):
    talk = (-3.4, 3.4, 5.6, 12.0, 0.0, 2.9)
    dip = (-10.2, -4.4, 6.0, 12.4, 0.0, 2.8)
    store = (4.4, 10.4, 6.4, 12.6, 0.0, 2.8)
    more = (4.6, 10.0, 13.8, 18.4, 0.0, 2.7)
    sleep = (-3.0, 3.4, 13.2, 18.2, 0.0, 2.7)
    hollows = [(-0.9, 0.9, 0.3, 2.7, 0.0, 6.0), (-1.1, 1.1, 0.3, 5.7, 0.0, 2.5), talk, dip, store, more, sleep, (-4.5, -3.3, 8.4, 9.7, 0.0, 2.0), (3.3, 4.5, 8.6, 9.9, 0.0, 2.0),
               (-0.5, 0.8, 11.9, 13.3, 0.0, 2.0), (6.6, 7.9, 12.5, 13.9, 0.0, 2.0), (3.3, 4.7, 15.4, 16.7, 0.0, 2.0),
               (-8.0, -6.6, 12.3, 24.0, 0.0, 2.05), (-8.0, 1.0, 23.9, 25.3, 0.0, 2.05), (0.4, 1.9, 23.9, 36.0, 0.0, 2.05)]
    fl, wall = clay()
    brick = P.stone(0.46, 0.18, hexcol='#7a6f62')
    hew(c, hollows, [], fl, brick)
    ladder_in(c, 6.0, reach=7.0, half=0.9)
    for b in (talk, dip, store, more, sleep):
        vault(c, *b[:4], 1.9, b[5], brick)
    for x, y, f in ((-3.9, 9.05, 90), (3.9, 9.25, 90), (0.15, 12.6, 0), (7.25, 13.2, 0), (4.0, 16.05, 90)):
        frame(c, x, y, 0, f, 1.3, 2.0, P.timber(P.WOOD_DARK)['Z'], t=0.14, d=1.3)
    # .. where they talk: a table, the ledger in two colours, a stamp
    T = c.at(-0.2, 9.2, 0, 0)
    table(c, T, w=1.8, d=0.95, only=(0, 2, 3))
    q = T @ Vector((-0.3, 0, 0.762))
    book(c, q.x, q.y, q.z, 6, t=0.08)
    q = T @ Vector((0.4, 0.1, 0.762))
    c.m.lathe([(0.05, 0), (0.05, 0.03), (0.02, 0.05), (0.025, 0.12), (0, 0.13)], P.timber(P.WOOD)['Z'], n=8, M=Matrix.Translation(q), smooth=False)
    candles(c, *(T @ Vector((0.05, 0.25, 0.762))), 4, 0)
    c.light(-0.2, 9.0, 1.7, 8.5)
    person(c, 'ma', -0.6, 10.5, 0, 0)
    mark(c, 'nail', 1.9, 6.6, 0, -40, 'person', 'sit')
    crate(c, 2.6, 6.4, 0, 10)
    crowd(c, [(-2.4, 7.4, 0, 130)])
    mark(c, 'deal', -0.2, 7.5, 0, 180)
    # .. where they are dipped: a pan of tallow on bricks, and a frame with candles hanging to dry
    x, y = -7.3, 9.4
    M = Matrix.Translation((x - 1.6, y + 1.6, 0))
    c.m.box((-0.65, -0.65, 0), (0.65, 0.65, 0.5), brick, M=M)
    c.m.box((-0.25, -0.67, 0.05), (0.25, -0.62, 0.32), mat('lanternPaperff8a3c'), M=M)
    c.m.lathe([(0.35, 0.5), (0.55, 0.75), (0.5, 0.75), (0.32, 0.55), (0, 0.55)], mat('hoopIron'), n=14, M=M, smooth=False)
    c.m.lathe([(0.47, 0.7), (0, 0.7)], mat('candle'), n=14, M=M, hint=(0, 0, 1))
    c.solid(M, (-0.65, -0.65, 0), (0.65, 0.65, 0.75))
    c.light(x - 1.4, y + 0.6, 0.9, 6.0)
    person(c, 'gan', x - 1.2, y + 0.3, 0, 180)
    for v in (7.0, 7.9):
        for s in (-1, 1):
            pole(c, (x + s * 1.3, v, 0), (x + s * 1.3, v, 1.7), 0.035, P.timber(P.WOOD)['Z'])
        pole(c, (x - 1.35, v, 1.68), (x + 1.35, v, 1.68), 0.03, P.timber(P.WOOD)['X'])
        for k in range(15):
            u = x - 1.2 + 0.17 * k
            c.m.lathe([(0, 1.24), (0.022, 1.25), (0.018, 1.55), (0, 1.56)], mat('candle'), n=6, M=Matrix.Translation((u, v, 0)))
    c.cols.append([x - 1.4, 6.95, 0, x + 1.4, 7.95, 1.7])
    sconce(c, -4.4, 11.2, 1.65, -90, 6.5)
    # .. crates and crates of them; one has a hole at the left-hand side
    for k, (u, v, n) in enumerate(((5.2, 7.2, 3), (6.2, 7.2, 4), (7.2, 7.2, 4), (9.8, 8.2, 3), (9.8, 9.4, 4), (9.8, 10.6, 2), (5.4, 11.9, 3), (9.0, 11.9, 3))):
        for j in range(n):
            crate(c, u + 0.03 * (-1) ** j, v, 0.42 * j, 90 if u > 9.5 else 0, w=0.86, d=0.55)
    candle_crate(c, 7.2, 10.4, 0, 20)
    for k in range(5):
        c.m.lathe([(0.035, 0.0), (0.03, 0.008), (0, 0.01)], mat('candle'), n=7, M=Matrix.Translation((6.5 - 0.35 * k, 9.9 - 0.12 * k, 0)))
    person(c, 'sun', 6.4, 10.9, 0, -60)
    sconce(c, 7.4, 12.6, 1.65, 0, 7.5)
    x0, x1, y0, y1 = more[:4]
    for k in range(3):
        S, tops = shelf(c, x0 + 1.0 + 1.75 * k, y1 - 0.2, 0, 0, w=1.5, h=1.8, levels=4)
        for j in range(24):
            q = S @ Vector((-0.6 + 0.24 * (j % 6), 0, tops[j // 6]))
            c.m.box((q.x - 0.09, q.y - 0.12, q.z), (q.x + 0.09, q.y + 0.12, q.z + 0.07), mat('candle'))
    candle_crate(c, x1 - 0.7, y0 + 0.6, 0, 90)
    candle_crate(c, x1 - 0.7, y0 + 1.6, 0, 80, False)
    sconce(c, x1, 16.4, 1.65, -90, 7.0)
    # .. where three brothers sleep who are not brothers, and a boy
    for k, cloth in enumerate(('kitCloth5f6e7a', 'kitCloth7a3b34', 'kitCloth3f5873')):
        pallet(c, -2.2 + 1.25 * k, 17.0, 0, 0, cloth, w=0.9)
    pallet(c, 2.6, 17.4, 0, 0, 'kitClothc2b28a', w=0.7)
    strokes(c, -2.0, 13.2, 1.3, 180, 2, 16)
    bowl(c, 2.9, 14.0, 0)
    oil_lamp(c, 2.4, 13.7, 0)
    c.light(1.6, 14.4, 1.5, 6.5)
    # .. the tunnel to the creek: the tall one has worn a groove in the roof, and at the far end is a very small piece of daylight
    c.m.box((-7.36, 12.4, 2.03), (-7.24, 24.0, 2.06), mat('slitDark'))
    c.m.box((1.1, 24.6, 2.03), (1.22, 35.6, 2.06), mat('slitDark'))
    for x, y in ((-7.9, 16.0), (-7.9, 21.0), (0.5, 29.0)):
        oil_lamp(c, x + 0.15, y, 0)
        c.light(x + 0.6, y, 1.2, 4.5)
    pool(c, 0.4, 1.9, 33.6, 36, 0.05)
    sky(c, 1.15, 35.8, 0.05, 0, 1.6, 2.1, 7.0, 1.4)
    fence(c, [(0.4, 33.9, 0), (1.9, 33.9, 0)])
    gray, dark = P.flat('#9aa4a6', scale=3), mat('flat3a342c')  # with a heron in it
    pole(c, (1.3, 35.0, 0.0), (1.3, 35.0, 0.62), 0.012, dark, 5)
    pole(c, (1.36, 35.04, 0.0), (1.34, 35.02, 0.62), 0.012, dark, 5)
    P.ball(c.m, (1.32, 35.0, 0.74), 0.13, gray, n=9, squash=(0.75, 1.5, 0.85), rings=6)
    c.m.tube([((1.3, 34.84, 0.8), 0.045), ((1.28, 34.74, 0.98), 0.032), ((1.3, 34.78, 1.12), 0.028), ((1.28, 34.7, 1.24), 0.036)], gray, n=6, cap_end=True)
    c.m.strut((1.28, 34.7, 1.24), (1.24, 34.5, 1.2), 0.03, 0.02, mat('flatb59a6a'))
    thing(c, 'creek', -7.3, 13.2, 0, 180)
    view(c, 1.1, 26.4, 0, 180)
    view(c, -7.3, 15.0, 0, 180)


# -- the Barrow that Floats ------------------------------------------------------------------------------------------------------

turf = ground('Turf', '5b5647', '4c4636', 0.12)


def oar(c, a, b):
    """An oar from its handle at `a` to its blade's end at `b`."""
    a, b = Vector(a), Vector(b)
    t = P.timber('#7a6248')
    d = (b - a).normalized()
    pole(c, a, b - d * 0.3, 0.032, t['Z'], 7)
    c.m.strut(b - d * 0.65, b, 0.17, 0.035, P.timber(P.WOOD_DARK)['Z'])


def barrow(c):
    way, crew, link, rao = (-1.35, 1.35, 0.0, 5.4, 0.0, 2.5), (-3.1, 3.1, 6.2, 15.6, 0.0, 3.0), (-0.75, 0.75, 15.5, 16.9, 0.0, 2.05), (-2.3, 2.3, 16.8, 21.4, 0.0, 2.7)
    P.stone(0.5, 0.2, hexcol='#8a6a58')
    fl, earth = turf()
    stone, plaster, dark = P.stone(0.7, 0.35, hexcol='#7d857e'), P.flat('#b7ab8e', name='wildTombPlaster', bands=True), P.timber(P.WOOD_DARK)
    hew(c, [way, (-0.8, 0.8, 5.3, 6.3, 0.0, 2.1), crew, link, rao], [], fl, stone)
    ways(c)
    sky(c, 0, 0.03, 0, 180, 2.6, 2.4, 8.0)
    for b in (way, crew, rao):  # split logs overhead, and the turf's roots between them
        n = round((b[3] - b[2]) / 1.2)
        for k in range(n):
            y = b[2] + (b[3] - b[2]) * (k + 0.5) / n
            c.m.box((b[0], y - 0.12, b[5] - 0.22), (b[1], y + 0.12, b[5] - 0.02), dark['X'])
            for j in range(3):
                x = b[0] + (b[1] - b[0]) * (0.2 + 0.3 * j + 0.05 * math.sin(k * 2.1 + j))
                c.m.tube([((x, y + 0.45, b[5]), 0.018), ((x + 0.05, y + 0.48, b[5] - 0.2), 0.013), ((x + 0.02, y + 0.5, b[5] - 0.42 - 0.12 * math.sin(k + j)), 0.005)], P.timber('#6b563f')['Z'], n=4)
    for y in (5.8, 16.2):
        frame(c, 0, y, 0, 0, 1.4, 1.98, dark['Z'], t=0.14, d=1.0 if y < 6 else 1.5)
    # .. the passage: a coil of the anchor's rope, a boat hook, a lamp somebody keeps
    for k in range(3):
        c.m.lathe([(0.24 - 0.02 * k, 0.03 + 0.06 * k), (0.31 - 0.02 * k, 0.06 + 0.06 * k), (0.24 - 0.02 * k, 0.09 + 0.06 * k), (0.17 - 0.02 * k, 0.06 + 0.06 * k)], mat('flatb59a6a'), n=12, M=Matrix.Translation((0.95, 4.7, 0)), loop=True)
    pole(c, (-1.2, 4.9, 0.0), (-1.3, 4.6, 2.2), 0.022, P.timber('#7a6248')['Z'])
    sconce(c, 1.35, 3.6, 1.45, -90, 6.0)
    # .. twelve of them, all by one hand that was good at hands and had no gift for ears; each has a cushion
    clay = P.flat('#a9805e', name='underCrewClay', scale=2, depth=0.18)
    rouge, blue, ink = mat('jar8a5a3c'), mat('kitCloth5f6e7a'), mat('flat3a342c')
    for s in (-1, 1):
        x0, x1 = sorted((s * 3.08, s * 2.1))
        c.m.box((x0, 6.9, 0), (x1, 14.9, 0.4), stone, skip=('bottom',))
        c.cols.append([x0, 6.9, 0, x1, 14.9, 1.4])
        for a, b in ((1.72, 1.76), (2.5, 2.54)):  # how it goes, over their heads: reach, in, pull, and rest
            c.m.box((min(s * 3.09, s * 3.075), 6.6, a), (max(s * 3.09, s * 3.075), 15.2, b), rouge)
        for k in range(12):
            y = 6.95 + 0.7 * k
            an = (0.6, 0.0, -0.6, 1.45)[k % 4]
            q, d = Vector((s * 3.07, y, 2.13)), Vector((0, math.sin(an), math.cos(an)))
            c.m.strut(q - d * 0.28, q + d * 0.28, 0.03, 0.012, ink)
            c.m.strut(q - d * 0.32, q - d * 0.12, 0.09, 0.016, blue)
        for k in range(6):
            y = 7.55 + 1.32 * k
            c.m.box((s * 2.5 - 0.24, y - 0.22, 0.4), (s * 2.5 + 0.24, y + 0.26, 0.47), mat(('kitCloth7a3b34', 'kitCloth3f5873', 'kitCloth6f8a5a')[k % 3]), skip=('bottom',))
            statue(c, s * 2.5, y + 0.1, 0.04, 0, clay, pose='sit', arms='give', hat='knot', stops=False)
            oar(c, (s * 2.15, y - 0.42, 0.98), (s * 3.3, y - 0.55, 0.62))
    thing(c, 'crew', 0.0, 9.6, 0, 180)
    for k in range(2):  # it is one's own voice they wait for: a mat, where a stroke is called from
        c.m.box((-0.45, 13.9, 0), (0.45, 14.6, 0.03 + 0.03 * k), mat(('flatb59a6a', 'kitClothc2b28a')[k]), skip=('bottom',))
    c.lights.append(dict(c.lights[-1], x=0.0, y=8.8, z=1.9, reach=7.5))
    sconce(c, -0.95, 6.22, 1.7, 180, 6.0)
    sconce(c, 0.95, 15.58, 1.7, 0, 7.5)
    # .. the inner room: a long shape under a boat cloak, and a pair of oars, crossed
    lo, hi = (-0.75, 18.3, 0), (0.75, 20.6, 0.5)
    c.m.box(lo, hi, stone, skip=('bottom',))
    c.m.box((-0.62, 18.4, 0.5), (0.62, 20.5, 0.6), dark['Y'])
    c.cols.append([-0.8, 18.3, 0, 0.8, 20.6, 0.95])
    rows = [(18.5, 0.46, 0.06), (18.7, 0.44, 0.26), (19.3, 0.45, 0.21), (19.8, 0.52, 0.31), (20.12, 0.42, 0.25), (20.36, 0.24, 0.2), (20.46, 0.1, 0.05)]
    n = 10
    v = [(w * 1.12 * math.cos(math.pi * i / n), y, 0.602 + h * math.sin(math.pi * i / n) ** 0.7) for y, w, h in rows for i in range(n + 1)]
    c.m.add(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(len(rows) - 1) for i in range(n)], mat('kitCloth3f5873'), smooth=True, hint=lambda q: Vector((q.x, (q.y - 19.5) * 0.3, 0.6)))
    for s in (-1, 1):
        oar(c, (s * 1.25, 21.25, 2.35), (-s * 1.2, 21.3, 0.05))
    strokes(c, -2.27, 18.0, 1.7, 90, 3, 9, h=0.09, gap=0.1, line=0.24, five=False)  # what he said, on the wall beside him
    thing(c, 'rao', 0.0, 17.5, 0, 180)
    c.m.lathe([(0, 0), (0.09, 0), (0.12, 0.06), (0.1, 0.06), (0, 0.02)], mat('jarc4b08a'), n=10, M=Matrix.Translation((1.6, 18.4, 0)))
    oil_lamp(c, 1.6, 20.4, 0.0)
    c.light(1.4, 19.4, 1.5, 7.0)
    view(c, 0, 13.6, 0, 0)


PLANS = {'candleCellar': (rubbly('Cellar', '74766c')(cellar), 'cavern_candleCellar', 0.1),
         'barrowThatFloats': (rubbly('Turf', '6a6555')(barrow), 'cavern_barrowThatFloats', 0.1)}
