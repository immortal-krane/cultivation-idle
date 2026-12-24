"""The Venom Jungle under the ground (undergrounds.py).

`cavern_greenEar`: three rooms behind the ninth fall, where one man kept a jar company for sixty years.
`cavern_envoysTomb`: a stair under a plain slab, a stone clerk with forty chairs before him, three doors, and what lies behind them.
`cavern_tombWithItsDoorOutside`: three small rooms with a stone guard in each, and the last room with a coffin and a garden in it.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from cave_parts import bowl, box, flight, hew, oil_lamp
from caves import mat
from furniture import stool, table
from underparts import (ahead, bench, book, chair, crate, cup, deg, disc, fall, flowers, frame, ground, hang, jars, mark, pallet, plank_leaf, pole, rib, roots, rubbly, sacks, sconce, scribble,
                        scroll, sheet, shelf, statue, thing, vault, view, wall_at)

moss = ground('Moss', '5a6650', '46483a', 0.2)
tomb = ground('Slab', '6a7060', '4c4f40', 0.12)


def ear(c):
    A, B, D = (0.0, 9.4, 0.0), (6.8, 13.6, 0.0), (1.2, 19.4, -0.2)
    c.tunnel([(0, 0, 0), (0, 6, 0), A], 1.35, 2.7, 2.2)
    c.tunnel([A], 3.3, 3.2, 2.3)
    c.tunnel([A, B], 1.05, 2.3, 2.4)
    c.tunnel([B], 2.9, 2.9, 2.4)
    c.tunnel([B, (6.0, 18.4, -0.1), D], 1.05, 2.3, 2.4)
    c.tunnel([D], 2.7, 2.9, 2.3)
    c.carve(*moss())
    c.mouth(1.35, 2.7)
    fall(c, 0, 0.75, -0.2, 180, 3.2, 3.4, P.flat('#a9c2ba', name='underFoamGreen', scale=2, depth=0.2))  # the ninth fall, from behind
    fall(c, 0.2, 0.95, -0.2, 180, 2.6, 3.3)
    mark(c, 'curtain', 0.4, 3.4, 0, 0)
    mark(c, 'inside', 0, 7.4, 0, 180)
    # .. the mat, worn through in one place, and the lamp
    x, y, z = A
    M = c.at(x - 1.6, y + 0.6, z, 60)
    c.m.box((-0.75, -0.55, 0), (0.75, 0.55, 0.035), mat('straw'), M=M)
    c.m.box((-0.34, -0.3, 0.035), (0.3, 0.3, 0.05), mat('flat8a7a5a'), M=M)
    c.m.lathe([(0.19, 0.053), (0, 0.053)], P.flat('#46483a'), n=11, M=M, hint=(0, 0, 1))
    thing(c, 'mat', x - 1.3, y + 0.5, z, 60)
    c.m.box((x - 2.5, y - 0.6, z), (x - 2.1, y - 0.2, z + 0.4), P.timber(P.WOOD)['X'])
    oil_lamp(c, x - 2.3, y - 0.4, z + 0.4)
    c.light(x - 1.4, y - 0.1, z + 1.4, 8.0)
    M = c.at(x + 1.9, y - 1.5, z, -130)  # his water jar, a ladle, a bowl
    jars(c, [(x + 1.9, y - 1.5)], z, 0.9, ('#5a4a38',))
    bowl(c, x + 1.3, y - 1.7, z)
    c.m.box((x + 0.2, y + 2.5, z), (x + 1.7, y + 2.8, z + 0.05), mat('straw'))
    # .. fifty-nine jars, washed, each with its lid beside it, and four leaves
    x, y, z = B
    n = 0
    for f, u in ((90, 0), (0, 0)):
        p, face = wall_at(c, x, y, z, 0 if f == 90 else 62)
        d = ahead(face)
        S, tops = shelf(c, p.x + d.x * 0.38, p.y + d.y * 0.38, z, face, w=2.7, h=1.7, d=0.34, levels=4)
        for lv in range(4):
            for k in range(8 if n < 32 else 7):
                if n >= 59 or (f == 0 and lv == 2 and k in (3,)):
                    continue
                N = S @ Matrix.Translation((-1.18 + 0.32 * k, 0.03, tops[lv]))
                c.m.lathe([(0, 0), (0.06, 0), (0.085, 0.08), (0.055, 0.15), (0.05, 0.16)], P.flat(('#7a5a44', '#8a6a4c', '#6a5a48')[(k + lv) % 3], scale=4), n=8, M=N, smooth=False)
                c.m.lathe([(0, 0), (0.05, 0), (0.05, 0.02), (0, 0.025)], mat('flatd8cdb2'), n=7, M=N @ Matrix.Translation((0.115, -0.08, 0)), smooth=False)
                n += 1
        if f == 90:
            for k in range(4):  # palm leaves with a few lines on each
                q = S @ Vector((-1.0 + 0.62 * k, -0.19, tops[2] + 0.02))
                M = Matrix.Translation(q) @ Matrix.Rotation(deg(face), 4, 'Z') @ Matrix.Rotation(deg(72), 4, 'X')
                c.m.box((-0.045, -0.02, 0), (0.045, 0.24, 0.006), P.flat('#8a9150', scale=5), M=M)
                w = S @ Vector((-1.0 + 0.62 * k, -1.0, 0))
                mark(c, f'leaf{k + 1}', w.x, w.y, z, face + 180)
        else:
            w = S @ Vector((0, -1.0, 0))
            thing(c, 'jarShelf', w.x, w.y, z, face + 180)
    stool(c, c.at(x - 1.2, y - 1.3, z, 30), P.timber(P.WOOD))
    hang(c, x - 0.2, y - 0.2, z, 8)
    # .. the inner room: he is sitting up quite straight
    x, y, z = D
    skin, robe = P.flat('#8a7a62', scale=3), 'kitClothd8cdb2'
    M = c.at(x - 1.0, y + 0.9, z, 40)
    c.m.box((-0.75, -0.7, 0), (0.75, 0.7, 0.12), mat('straw'), M=M)
    c.m.taper((0, 0), 0.12, 0.42, (1.0, 0.82), (0.62, 0.5), mat(robe), M=M)      # his knees and his lap
    c.m.taper((0, 0.08), 0.42, 0.98, (0.46, 0.3), (0.5, 0.26), mat(robe), M=M)
    for s in (-1, 1):  # his hands are still held round the shape of a jar
        c.m.strut(M @ Vector((s * 0.24, 0.05, 0.9)), M @ Vector((s * 0.3, -0.12, 0.62)), 0.11, 0.11, mat(robe))
        c.m.strut(M @ Vector((s * 0.3, -0.12, 0.62)), M @ Vector((s * 0.11, -0.3, 0.56)), 0.09, 0.09, mat(robe))
        P.ball(c.m, (s * 0.1, -0.33, 0.56), 0.045, skin, n=6, M=M, rings=4)
    P.ball(c.m, (0, 0.05, 1.17), 0.115, skin, n=10, squash=(0.88, 1, 1.12), M=M, rings=7)
    c.m.lathe([(0.05, 0), (0.06, 0.06), (0, 0.09)], mat('flatd8d2c4'), n=7, M=M @ Matrix.Translation((0, 0.08, 1.28)))
    c.solid(M, (-0.5, -0.42, 0), (0.5, 0.42, 1.2))
    N = M @ Matrix.Translation((0.1, -0.98, 0))  # the last jar, the size of two fists, and a dish of dust
    c.m.lathe([(0, 0), (0.07, 0), (0.1, 0.09), (0.065, 0.17), (0.07, 0.19), (0, 0.2)], P.flat('#4f6b4a', name='underLastJar', scale=3), n=11, M=N)
    q = N @ Vector((0.3, 0.02, 0))
    bowl(c, q.x, q.y, z)
    q = M @ Vector((0.1, -1.75, 0))
    thing(c, 'innerDoor', q.x, q.y, z, 40 + 180)
    oil_lamp(c, x + 0.9, y + 1.4, z)
    c.light(x + 0.4, y + 0.6, z + 1.5, 6.5)
    for a, b in (((-2.6, 7.9), 2.9), ((2.4, 11.2), 2.8)):
        roots(c, [(a[0], a[1], b), (a[0] * 1.08, a[1] + 0.1, b - 0.8), (a[0] * 1.12, a[1] + 0.2, 1.2), (a[0] * 1.1, a[1] + 0.5, 0.2), (a[0] * 0.9, a[1] + 0.9, -0.05)], 0.08, '#5d5a40')
    view(c, 0.4, 8.2, 0, 180)


# -- the Envoy's Tomb ---------------------------------------------------------------------------------------------------------------

def envoy(c):
    Z = -2.4
    down, foot = flight('y', 5.2, 1, (-1.2, 1.2), 0.0, Z, 3.0)
    y0 = foot
    hall = (-5.6, 5.6, y0 + 1.6, y0 + 10.0, Z, Z + 3.6)
    N = hall[3]
    wait = (-9.6, -4.4, N + 1.0, N + 6.0, Z, Z + 3.0)       # where nobody is sent any more
    mid = (-2.4, 2.4, N + 1.0, N + 6.4, Z, Z + 3.0)
    third = (4.4, 10.0, N + 1.0, N + 6.6, Z, Z + 3.0)
    bed = (4.8, 9.6, N + 7.6, N + 12.6, Z, Z + 2.8)          # the next room
    crane = (-3.4, 3.2, N + 7.4, N + 13.0, Z, Z + 4.2)       # a stall with a very high door
    write = (-9.4, -4.4, N + 7.0, N + 11.4, Z, Z + 2.8)
    ways = [(x - 0.62, x + 0.62, N - 0.1, N + 1.1, Z, Z + 2.1) for x in (-5.0, 0.0, 5.0)] + [
        (6.6, 7.9, third[3] - 0.1, bed[2] + 0.1, Z, Z + 2.1), (-0.8, 0.8, mid[3] - 0.1, crane[2] + 0.1, Z, Z + 3.4), (3.1, 4.9, N + 9.4, N + 10.7, Z, Z + 2.1),
        (-7.6, -6.4, wait[3] - 0.1, write[2] + 0.1, Z, Z + 2.1), (-4.5, -3.3, N + 9.0, N + 10.2, Z, Z + 2.1)]
    fl, wall = tomb()
    ash = P.stone(0.95, 0.44, hexcol='#6a7060')
    st = P.flat('#8b9082', name='underSlabStone', scale=1.2, depth=0.14)
    hew(c, [(-1.2, 1.2, 0.0, 5.3, 0.0, 3.0)] + down + [(-1.2, 1.2, y0 - 0.1, y0 + 1.7, Z, Z + 2.6), hall, wait, mid, third, bed, crane, write] + ways, [], fl, ash)
    c.mouth(1.2, 3.0)
    for b, sp in ((hall, 2.4), (wait, 2.1), (mid, 2.1), (third, 2.1), (bed, 2.0), (crane, 3.4), (write, 2.0)):
        vault(c, *b[:4], b[4] + sp, b[5], ash)
    for w in ways:
        cx, cy = (w[0] + w[1]) / 2, (w[2] + w[3]) / 2
        if w[0] in (3.1, -4.5):
            frame(c, cx, cy, Z, 90, w[3] - w[2], 2.1, st, t=0.2, d=w[1] - w[0] + 0.05)
        else:
            frame(c, cx, cy, Z, 0, w[1] - w[0], w[5] - Z, st, t=0.2, d=w[3] - w[2] + 0.05)
    # .. the clerk, grey stone with ink on his cuff, at his desk
    T = c.at(0, hall[2] + 5.6, Z, 0)
    c.m.box((-1.0, -0.42, 0), (1.0, 0.42, 0.7), st, M=T)
    c.m.box((-1.1, -0.5, 0.7), (1.1, 0.5, 0.8), st, M=T)
    c.solid(T, (-1.1, -0.5, 0), (1.1, 0.5, 0.8))
    statue(c, 0, hall[2] + 6.5, Z, 0, st, 'sit', 'brush', 'cap')
    q = T @ Vector((0.05, -0.05, 0.802))
    book(c, q.x, q.y, q.z, 0)
    c.m.lathe([(0, 0), (0.07, 0), (0.07, 0.05), (0.05, 0.06), (0, 0.04)], mat('flat2b2826'), n=9, M=T @ Matrix.Translation((0.5, 0.1, 0.8)), smooth=False)
    mark(c, 'clerk', 0, hall[2] + 4.3, Z, 180, 'person')
    c.spots[-1]['kind'] = 'thing'
    # .. forty chairs along the walls, and only one that has been sat in
    k = 0
    for s in (-1, 1):
        for row in range(2):
            for i in range(10):
                if k >= 40:
                    break
                x = s * (hall[1] - 0.45 - 0.9 * row)
                y = hall[2] + 0.55 + 0.72 * i
                worn = s > 0 and row == 0 and i == 0
                M = c.at(x, y, Z, -90 * s)
                tone = P.flat('#5b5348' if not worn else '#7d6a50', name='underChair' if not worn else 'underChairWorn', scale=3)
                c.m.box((-0.22, -0.2, 0.38), (0.22, 0.2, 0.44), tone, M=M)
                c.m.box((-0.22, 0.16, 0.44), (0.22, 0.2, 0.9), tone, M=M)
                for u in (-0.19, 0.19):
                    for v in (-0.17, 0.17):
                        c.m.box((u - 0.025, v - 0.025, 0), (u + 0.025, v + 0.025, 0.38), tone, M=M, skip=('bottom', 'top'))
                k += 1
        c.cols.append([min(s * 5.6, s * 4.0), hall[2] + 0.2, Z, max(s * 5.6, s * 4.0), hall[2] + 7.3, Z + 0.9])
    mark(c, 'chairs', 2.9, hall[2] + 1.0, Z, 90)
    # .. an hourglass laid on its side, and half a cup of tea
    x, y = -3.2, hall[3] - 0.55
    c.m.box((x - 0.3, y - 0.25, Z), (x + 0.3, y + 0.25, Z + 0.78), st)
    c.cols.append([x - 0.3, y - 0.25, Z, x + 0.3, y + 0.25, Z + 0.78])
    G = Matrix.Translation((x - 0.2, y, Z + 0.9)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    c.m.lathe([(0, 0), (0.12, 0), (0.12, 0.03), (0.09, 0.05), (0.085, 0.12), (0.015, 0.2), (0.085, 0.28), (0.09, 0.35), (0.12, 0.37), (0.12, 0.4), (0, 0.4)], mat('kitBronze'), n=12, M=G, smooth=False)
    mark(c, 'hourglass', x, y - 0.9, Z, 180)
    x = 3.2
    c.m.box((x - 0.3, y - 0.25, Z), (x + 0.3, y + 0.25, Z + 0.78), st)
    c.cols.append([x - 0.3, y - 0.25, Z, x + 0.3, y + 0.25, Z + 0.78])
    cup(c, x, y, Z + 0.78, 'jarc4b08a')
    mark(c, 'cup', x, y - 0.9, Z, 180)
    hang(c, 0, hall[2] + 2.4, Z, 10)
    hang(c, 0, hall[3] - 1.5, Z, 8)
    # .. the first door: a room to wait in, a bench all round, and a tidy place to write a complaint
    x0, x1, y0_, y1 = wait[:4]
    bench(c, x0 + 0.35, (y0_ + y1) / 2, Z, 90, 3.6, m=st)
    M = c.at((x0 + x1) / 2 + 1.2, y1 - 0.02, Z + 1.5, 0)
    c.m.box((-0.8, -0.06, -0.4), (0.8, 0.02, 0.4), st, M=M)
    scribble(c, (x0 + x1) / 2 + 1.2, y1 - 0.08, Z + 1.72, 0, 1.2, 3, size=0.09, line=0.2)
    sconce(c, x1, (y0_ + y1) / 2, Z + 1.7, -90, 7.0)
    x0, x1, y0_, y1 = write[:4]
    T = c.at(-7.0, y1 - 1.3, Z, 0)
    table(c, T, w=1.8, d=0.8, only=(0,), woods=P.timber(P.WOOD_DARK))
    for k in range(5):
        q = T @ Vector((-0.65 + 0.3 * k, 0.05 * (-1) ** k, 0.762))
        sheet(c, q.x, q.y, q.z, 0.2, 0.28, 8 * k - 15)
    S, tops = shelf(c, x0 + 0.2, y0_ + 1.4, Z, 90, w=1.8, h=1.8, levels=4, woods=P.timber(P.WOOD_DARK))
    for k in range(18):
        q = S @ Vector((-0.72 + 0.18 * (k % 9), 0, tops[1 + k // 9]))
        book(c, q.x, q.y, q.z, 90, ('flat3f5563', 'flat6f4827', 'flat5a5042')[k % 3])
    sconce(c, x0, y1 - 0.9, Z + 1.7, 90, 7.0)
    # .. the second: a passage room with a basin to wash one's hands, and beyond it the crane's stall
    c.m.lathe([(0.2, 0), (0.16, 0.55), (0.36, 0.72), (0.42, 0.86), (0.36, 0.86), (0.2, 0.74), (0, 0.72)], st, n=14, M=Matrix.Translation((-1.6, mid[3] - 0.9, Z)), smooth=False)
    c.m.lathe([(0.35, 0.82), (0, 0.82)], mat('pondWater'), n=14, M=Matrix.Translation((-1.6, mid[3] - 0.9, Z)), hint=(0, 0, 1))
    c.cols.append([-1.95, mid[3] - 1.25, Z, -1.25, mid[3] - 0.55, Z + 0.86])
    sconce(c, 2.4, (mid[2] + mid[3]) / 2, Z + 1.7, -90, 7.0)
    x0, x1, y0_, y1 = crane[:4]
    c.m.box((x0 + 0.3, y1 - 2.2, Z), (x1 - 0.3, y1 - 0.2, Z + 0.06), mat('straw'))
    for k in range(40):
        u, v = x0 + 0.5 + 5.6 * ((k * 7) % 40) / 40, y1 - 2.2 + 1.9 * ((k * 11) % 40) / 40
        a = k * 1.3
        c.m.strut((u - 0.2 * math.cos(a), v - 0.2 * math.sin(a), Z + 0.07), (u + 0.2 * math.cos(a), v + 0.2 * math.sin(a), Z + 0.09), 0.018, 0.012, mat('straw'))
    c.m.box((x0 + 0.02, y1 - 2.0, Z + 1.42), (x0 + 0.5, y1 - 0.5, Z + 1.52), P.timber(P.WOOD)['Y'])  # a trough at the height of one's eyes
    for a, b in (((x0 + 0.02, y1 - 2.0), (x0 + 0.08, y1 - 0.5)), ((x0 + 0.44, y1 - 2.0), (x0 + 0.5, y1 - 0.5))):
        c.m.box((*a, Z + 1.52), (*b, Z + 1.72), P.timber(P.WOOD)['Y'])
    for v in (y1 - 1.9, y1 - 0.65):
        c.m.box((x0 + 0.02, v, Z), (x0 + 0.42, v + 0.1, Z + 1.42), P.timber(P.WOOD)['Z'])
    c.cols.append([x0, y1 - 2.0, Z, x0 + 0.5, y1 - 0.5, Z + 1.72])
    x = 0.7  # a bandage on a nail, washed, and one white feather
    c.m.box((x - 0.02, y1 - 0.1, Z + 1.7), (x + 0.02, y1, Z + 1.74), mat('hoopIron'))
    c.m.box((x - 0.05, y1 - 0.07, Z + 1.0), (x + 0.05, y1 - 0.05, Z + 1.72), mat('flate6dfcd'))
    c.m.box((x + 0.04, y1 - 0.09, Z + 1.2), (x + 0.11, y1 - 0.07, Z + 1.71), mat('flate6dfcd'))
    c.m.add([(1.3, y1 - 2.7, Z + 0.02), (1.38, y1 - 2.55, Z + 0.03), (1.34, y1 - 2.3, Z + 0.03), (1.27, y1 - 2.5, Z + 0.03)], [(0, 1, 2, 3)], mat('flate6dfcd'), smooth=False, hint=(0, 0, 1))
    thing(c, 'stable', 0.4, y0_ + 1.6, Z, 180)
    sconce(c, x1, y1 - 1.6, Z + 1.8, -90, 9.0)
    # .. the third: his shelf, with one place on it that has no dust
    x0, x1, y0_, y1 = third[:4]
    S, tops = shelf(c, x1 - 0.2, y1 - 2.6, Z, -90, w=2.4, h=1.7, d=0.36, levels=4, woods=P.timber(P.WOOD_DARK))
    dust = P.flat('#a39f90', name='underDust', scale=5)
    for u0, u1 in ((-1.15, -0.2), (0.15, 1.15)):
        c.m.box((u0, -0.16, tops[2]), (u1, 0.16, tops[2] + 0.008), dust, M=S)
    q = S @ Vector((0, -1.15, 0))
    thing(c, 'shelf', q.x, q.y, Z, 90)
    B = c.at(x1 - 0.9, y1 - 0.75, Z, -30)  # a basket of drafts, one for each of nine days
    c.m.lathe([(0, 0), (0.24, 0), (0.3, 0.42), (0.27, 0.42), (0.21, 0.05), (0, 0.04)], mat('flatb59a6a'), n=12, M=B, smooth=False)
    for k in range(9):
        q = B @ Vector((0.13 * math.cos(k * 2.4), 0.13 * math.sin(k * 2.4), 0.3 + 0.02 * k))
        scroll(c, q.x, q.y, q.z, 40 * k, 0.03, 0.26)
    mark(c, 'basket', x1 - 1.5, y1 - 1.35, Z, 130)
    T = c.at(x0 + 1.1, y1 - 0.75, Z, 0)
    table(c, T, w=1.5, d=0.7, only=(), woods=P.timber(P.WOOD_DARK))
    q = T @ Vector((-0.35, 0, 0.762))
    book(c, q.x, q.y, q.z, 0, t=0.07)
    pole(c, q + Vector((0.16, -0.1, 0.08)), q + Vector((0.3, 0.12, 0.02)), 0.012, 'flat6f4827', 5)
    q = T @ Vector((0.42, 0, 0.762))
    book(c, q.x, q.y, q.z, 15, 'flat6f4827', 0.03)
    mark(c, 'register', x0 + 0.75, y1 - 1.75, Z, 180)
    mark(c, 'book', x0 + 1.7, y1 - 1.75, Z, 180)
    hang(c, (x0 + x1) / 2, (y0_ + y1) / 2, Z, 8)
    # .. and the next room, where he lay down
    x0, x1, y0_, y1 = bed[:4]
    c.m.box((x1 - 1.5, y1 - 2.7, Z), (x1 - 0.3, y1 - 0.4, Z + 0.7), st)
    c.m.box((x1 - 1.6, y1 - 2.8, Z + 0.7), (x1 - 0.2, y1 - 0.3, Z + 0.86), P.flat('#7c8172', name='underSlabLid', scale=1.4, depth=0.14))
    c.cols.append([x1 - 1.6, y1 - 2.8, Z, x1 - 0.2, y1 - 0.3, Z + 0.86])
    c.m.box((x0 + 0.35, y1 - 0.5, Z), (x0 + 0.95, y1 - 0.15, Z + 0.5), P.timber(P.WOOD)['X'])
    c.m.box((x0 + 0.4, y1 - 0.46, Z + 0.5), (x0 + 0.9, y1 - 0.2, Z + 0.58), mat('kitCloth3f5873'))  # his coat, folded
    oil_lamp(c, x1 - 0.9, y1 - 1.0, Z + 0.86)
    c.light(x1 - 1.5, y1 - 1.6, Z + 1.7, 7.0)
    c.light(0, 9.0, Z + 2.6, 7.0)
    view(c, 0, hall[2] + 0.6, Z, 180)


# -- the Tomb with its Door Outside ---------------------------------------------------------------------------------------------------

def outside(c):
    a = (-1.2, 1.2, 0.0, 6.0, 0.0, 2.8)
    g1 = (-2.6, 2.6, 7.0, 11.6, 0.0, 3.2)
    g2 = (4.0, 9.0, 9.0, 13.8, -0.4, 2.8)
    g3 = (4.4, 9.4, 15.0, 19.8, -0.8, 2.4)
    last = (-6.4, 3.0, 15.4, 25.4, -1.2, 4.0)
    st1 = [(2.5, 3.4, 9.6, 10.9, -0.2, 2.1), (3.4, 4.1, 9.6, 10.9, -0.4, 1.9)]
    hollows = [a, (-0.65, 0.65, 5.9, 7.1, 0.0, 2.1), g1] + st1 + [g2, (6.0, 7.3, 13.7, 14.5, -0.6, 1.7), (6.0, 7.3, 14.4, 15.1, -0.8, 1.5), g3,
               (3.6, 4.5, 16.8, 18.1, -1.0, 1.3), (2.9, 3.7, 16.8, 18.1, -1.2, 1.1), last, (-2.5, -0.9, 19.6, 22.4, 3.9, 9.5)]
    fl, wall = tomb()
    ash = P.stone(0.8, 0.4, hexcol='#737560')
    st = P.flat('#8f907c', name='underGuardStone', scale=1.2, depth=0.14)
    hew(c, hollows, [], fl, ash)
    c.mouth(1.2, 2.8)
    vault(c, *a[:4], 1.9, 2.8, ash)
    for g in (g1, g2, g3):
        vault(c, *g[:4], g[4] + 2.2, g[5], ash)
    frame(c, 0, 6.5, 0, 0, 1.3, 2.1, st, t=0.2, d=1.1)
    frame(c, 3.3, 10.25, -0.3, 90, 1.3, 2.1, st, t=0.2, d=1.6)
    frame(c, 6.65, 14.4, -0.7, 0, 1.3, 2.1, st, t=0.2, d=1.4)
    frame(c, 3.7, 17.45, -1.1, 90, 1.3, 2.1, st, t=0.2, d=1.6)
    # .. three guards, each with its back to the wall and one hand out: they are showing you the way
    for (x, y, z, f, tw) in ((-0.6, 10.9, 0.0, 0, 1), (8.3, 11.2, -0.4, -90, -1), (8.7, 17.6, -0.8, -90, 1)):
        c.m.box((x - 0.45, y - 0.45, z), (x + 0.45, y + 0.45, z + 0.12), st)
        statue(c, x, y, z + 0.12, f, st, 'stand', 'out', 'helm', 1.05)
    thing(c, 'guards', -0.6, 9.2, 0, 180)
    mark(c, 'guard2', 6.4, 11.0, -0.4, 90, 'thing')
    mark(c, 'guard3', 6.8, 17.2, -0.8, 90, 'thing')
    sconce(c, -2.6, 9.0, 1.7, 90, 7.5)
    sconce(c, 6.0, 9.0, 1.3, 180, 7.0)
    sconce(c, 9.4, 16.0, 0.9, -90, 7.0)
    # .. the last room: a crack that lets in an hour of light, and what he planted under it
    z = last[4]
    x, y = -1.7, 21.0
    c.m.add([(-3.0, 19.1, 9.3), (-0.4, 19.1, 9.3), (-0.4, 22.9, 9.3), (-3.0, 22.9, 9.3)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name='caveSky'), smooth=False, hint=(0, 0, -1))
    c.light(x, y, z + 3.0, 13.0, day=True)
    c.light(x, y - 3.5, z + 2.2, 7.0, day=True)
    soil = P.flat('#4a3a2a', name='underSoil', scale=4, depth=0.3)
    for (x0, x1, y0, y1) in ((-5.2, -2.95, 18.4, 23.6), (-0.45, 1.8, 18.4, 23.6)):
        c.m.taper(((x0 + x1) / 2, (y0 + y1) / 2), z - 0.05, z + 0.22, (x1 - x0, y1 - y0), (x1 - x0 - 0.3, y1 - y0 - 0.3), soil)
        for (p, q) in (((x0 - 0.12, y0 - 0.12), (x1 + 0.12, y0)), ((x0 - 0.12, y1), (x1 + 0.12, y1 + 0.12)), ((x0 - 0.12, y0), (x0, y1)), ((x1, y0), (x1 + 0.12, y1))):
            c.m.box((*p, z), (*q, z + 0.24), st)
        c.cols.append([x0 - 0.12, y0 - 0.12, z, x1 + 0.12, y1 + 0.12, z + 0.26])
    leaf = P.flat('#5f8040', name='underBean', scale=5, depth=0.25)
    for k in range(3):  # beans on three poles, for eight hundred years
        px, py = -4.2 + 0.25 * (k % 2), 19.3 + 1.45 * k
        pole(c, (px, py, z), (px + 0.05, py, z + 2.5), 0.03, P.timber(P.WOOD)['Z'])
        for j in range(22):
            a, h = j * 1.1 + k, 0.25 + 0.1 * j
            q = Vector((px + 0.13 * math.cos(a), py + 0.13 * math.sin(a), z + h))
            u, v = Vector((math.cos(a), math.sin(a), 0.2)) * 0.15, Vector((-math.sin(a), math.cos(a), 0.0)) * 0.08
            c.m.add([q, q + u * 0.6 + v, q + u, q + u * 0.6 - v], [(0, 1, 2, 3)], leaf, smooth=False, hint=(math.cos(a), math.sin(a), 1))
        c.cols.append([px - 0.1, py - 0.1, z, px + 0.1, py + 0.1, z + 2])
    for k in range(28):  # onions, in rows
        px, py = 0.0 + 0.42 * (k % 4), 18.9 + 0.62 * (k // 4)
        c.m.lathe([(0, 0.2), (0.045, 0.23), (0.02, 0.29), (0, 0.3)], P.flat('#c9a878'), n=6, M=Matrix.Translation((px, py, z)))
        for s in (-1, 1):
            c.m.strut((px, py, z + 0.27), (px + 0.06 * s, py + 0.03 * s, z + 0.55), 0.018, 0.01, P.flat('#7d9a5a', scale=5))
    for (px, py) in ((-3.3, 18.8), (-3.3, 23.1), (-4.9, 23.2), (1.5, 23.2), (-0.1, 23.3), (1.45, 18.8)):
        flowers(c, px, py, z + 0.2, 7)
    c.m.box((-2.35, 19.6, z), (-1.05, 22.4, z + 0.66), st)  # the coffin, between the beds
    c.m.box((-2.42, 19.5, z + 0.66), (-0.98, 22.5, z + 0.8), P.flat('#9d9e88', name='underGuardLid', scale=1.4, depth=0.14))
    c.cols.append([-2.42, 19.5, z, -0.98, 22.5, z + 0.8])
    M = Matrix.Translation((-1.7, 20.3, z + 0.803))
    for k in range(4):
        for j in range(6 - k % 2):
            u = -0.5 + 0.18 * j
            c.m.box((u, 0.34 - 0.18 * k, 0), (u + 0.1, 0.36 - 0.18 * k, 0.004), mat('flat5a5042'), M=M)
    c.m.lathe([(0, 0), (0.13, 0), (0.17, 0.16), (0.1, 0.3), (0.12, 0.34), (0.07, 0.3)], P.flat('#8a5a3c', name='underJug', scale=3), n=11, M=Matrix.Translation((-2.75, 17.9, z)), smooth=False)
    pole(c, (-3.4, 17.95, z + 0.02), (-3.3, 18.25, z + 1.05), 0.018, P.timber(P.WOOD)['Z'])
    c.m.box((-3.48, 17.85, z), (-3.32, 17.98, z + 0.03), mat('hoopIron'))
    thing(c, 'garden', -1.7, 17.6, z, 180)
    bench(c, -1.7, 25.0, z, 0, 1.8, m=st)
    view(c, 1.8, 16.4, z, 150)


PLANS = {'greenEar': (rubbly('Moss', '68755c')(ear), 'cavern_greenEar', 0.3),
         'envoysTomb': (rubbly('Slab', '777d6c')(envoy), 'cavern_envoysTomb', 0.1),
         'tombWithItsDoorOutside': (rubbly('Slab', '777d6c')(outside), 'cavern_tombWithItsDoorOutside', 0.1)}
