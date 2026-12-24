"""The Red Dust under the ground (undergrounds.py).

`cavern_dryAqueduct`: down the rope into the settling tank where the tinkers live, and along the covered channel past the bats and two of
its three breaks, to the sluice keeper's dry room and the sluice itself.
`cavern_tombOfTheTollSaint`: six rooms under a mound, with four doors that each ask for something.
"""
import math

from mathutils import Matrix, Vector

import country as C
import parts as P
from cave_parts import I, bowl, box, flight, hew, oil_lamp
from caves import mat
from furniture import pot, stool, stove, table
from underparts import (ahead, bench, book, candles, chair, crate, cup, deg, disc, frame, ground, hand_wheel, hang, jars, ladder_in, mark, pallet, person, plank_leaf, pole, rib, rope,
                        rubbly, sconce, scribble, sheet, shelf, sluice_gate, statue, thing, vault, view, ways)
import caverns

dust = ground('Dust', '8a5a44', '6b4230', 0.14)


def aqueduct(c):
    tank = (-5.6, 5.6, 0.6, 11.6, 0.0, 9.6)
    way = (-1.5, 1.5, 12.4, 66.0, 0.0, 2.9)
    room = (-7.4, -2.6, 54.6, 59.4, 0.0, 2.7)
    gutter = [(-0.55, 0.55, 12.5, 65.4, -0.24, 0.1)]
    hole1, hole2 = (-1.2, 1.5, 28.4, 31.4, 2.8, 8.5), (-0.3, 0.9, 45.0, 46.4, 2.8, 7.5)
    slump = (1.4, 3.1, 43.2, 48.4, 0.0, 2.0)
    fl, wall = dust()
    cut = P.stone(0.9, 0.42, hexcol='#a07a5c')
    hew(c, [tank, (-1.0, 1.0, 11.5, 12.5, 0.0, 2.3), way, room, (-2.7, -1.4, 56.4, 57.5, 0.0, 2.1), hole1, hole2, slump] + gutter, [], fl, cut)
    # .. the tank, open to the sky, as deep as two houses
    c.m.add([(-6.4, -0.2, 9.4), (6.4, -0.2, 9.4), (6.4, 12.4, 9.4), (-6.4, 12.4, 9.4)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    c.light(0, 6.0, 7.2, 15.0, day=True)
    c.light(0, 3.0, 2.4, 9.0, day=True)
    rope(c, [(0, 1.0, 9.6), (0, 1.0, 0.3)], 0.035)
    for k in range(3):
        c.m.lathe([(0.24 - 0.03 * k, 0.03 + 0.06 * k), (0.3 - 0.03 * k, 0.06 + 0.06 * k), (0.24 - 0.03 * k, 0.09 + 0.06 * k), (0.18 - 0.03 * k, 0.06 + 0.06 * k)], mat('flatb59a6a'), n=12, M=Matrix.Translation((0.0, 1.0, 0)), loop=True)
    ways(c)
    for s in (-1, 1):  # nobody walks off along the wall behind the rope
        c.cols.append([min(s * 0.9, s * 5.6), 0.6, 0, max(s * 0.9, s * 5.6), 1.75, 1.2])
    st = P.flat('#8a6a50', name='underSill', scale=1.2, depth=0.14)
    for s in (-1, 1):
        c.m.box((min(s * 0.95, s * 5.6), 0.62, 0), (max(s * 0.95, s * 5.6), 1.7, 0.62), st)
    for k in range(5):  # how high the water stood when there was water
        c.m.box((-5.59, 0.62, 5.2 - 0.35 * k), (-5.58, 11.58, 5.26 - 0.35 * k), mat('flat6f5a42'))
        c.m.box((5.58, 0.62, 5.2 - 0.35 * k), (5.59, 11.58, 5.26 - 0.35 * k), mat('flat6f5a42'))
    pot(c, c.at(-1.6, 1.2, 0.62), 1.0)
    for k in range(5):  # the geranium is in flower
        P.ball(c.m, (-1.6 + 0.16 * math.cos(k * 1.3), 1.2 + 0.16 * math.sin(k * 1.3), 1.42 + 0.06 * (k % 3)), 0.06, P.flat('#b8402e'), n=7, rings=4)
    mark(c, 'rope', 0.9, 3.0, 0, -20)
    thing(c, 'tank', -1.3, 3.6, 0, 160)
    P.stone(0.5, 0.2, hexcol='#8a6a58')
    stove(c, c.at(4.6, 5.4, 0, -90), w=1.6)
    c.spots.pop()
    M = c.at(4.6, 5.8, 0.93, -90)
    c.m.lathe([(0, 0), (0.13, 0), (0.17, 0.09), (0.13, 0.19), (0.05, 0.22), (0, 0.25)], mat('kitBronze'), n=12, M=M)
    c.m.tube([(M @ Vector((-0.13, 0, 0.14)), 0.012), (M @ Vector((0, 0, 0.36)), 0.012), (M @ Vector((0.13, 0, 0.14)), 0.012)], mat('hoopIron'), n=5)
    mark(c, 'stove', 3.3, 5.0, 0, 90)
    mark(c, 'kettle', 3.3, 6.2, 0, 90)
    c.light(3.6, 5.4, 1.2, 5.0)
    for k, (x, y, cl, w) in enumerate(((-4.9, 10.3, 'kitCloth5f6e7a', 1.0), (-3.7, 10.3, 'kitCloth7a3b34', 1.0), (-4.9, 7.6, 'kitCloth6f8a5a', 0.75))):
        pallet(c, x, y, 0, 0, cl, w=w)
    mark(c, 'beds', -3.3, 8.6, 0, -120)
    a, b = Vector((-5.5, 5.2, 2.35)), Vector((5.5, 8.6, 2.5))
    rope(c, [a, a.lerp(b, 0.5) - Vector((0, 0, 0.18)), b], 0.014)
    for k in range(9):  # the washing: the only place they have lived in where nothing blows away
        t = 0.08 + 0.095 * k
        q = a.lerp(b, t) - Vector((0, 0, 0.72 * t * (1 - t)))
        N = Matrix.Translation(q) @ Matrix.Rotation(math.atan2(b.y - a.y, b.x - a.x), 4, 'Z')
        h = (0.7, 0.45, 0.9)[k % 3]
        c.m.box((-0.3, -0.012, -h), (0.3, 0.012, 0), mat(('kitClothd8cdb2', 'kitCloth7a3b34', 'kitCloth3f5873', 'kitClothc2b28a')[k % 4]), M=N)
    mark(c, 'washing', -1.2, 5.6, 0, 160)
    table(c, c.at(2.6, 9.6, 0, 0), w=1.3, d=0.8, seats=3)
    for k in range(7):  # pots and pans to be mended
        x, y = 4.7 - 0.5 * (k % 2), 8.0 + 0.5 * (k // 2)
        c.m.lathe([(0, 0), (0.12, 0), (0.2, 0.16), (0.19, 0.17), (0.11, 0.02), (0, 0.02)], mat(('kitBronze', 'hoopIron')[k % 2]), n=12, M=Matrix.Translation((x, y, 0)))
    c.cols.append([4.0, 7.8, 0, 5.0, 9.8, 0.3])
    person(c, 'pu', 3.2, 8.3, 0, 30)
    person(c, 'lan', 1.4, 5.0, 0, 60)
    person(c, 'rivet', 1.7, 2.7, 0, 200)
    C_ = c.at(-5.2, 3.6, 0, 90)
    c.m.box((-0.8, -0.5, 0), (0.8, 0.35, 0.5), P.timber(P.WOOD)['X'], M=C_)  # their cart's box, set down for a bench
    c.solid(C_, (-0.8, -0.5, 0), (0.8, 0.35, 0.5))
    # .. the channel
    red = P.flat('#7a4a36', name='underBand', scale=1.2, depth=0.14)
    y = way[2]
    for a_, b_ in ((12.4, 28.4), (31.4, 45.0), (46.4, 66.0)):
        vault(c, -1.5, 1.5, a_, b_, 2.0, 2.9, cut, ends=('' if a_ < 13 else '-') + ('' if b_ > 65 else '+'))
    for k in range(9):
        yy = 14.8 + 6.0 * k
        if 28 < yy < 32 or 43 < yy < 49 or 56 < yy < 58:
            continue
        rib(c, -1.5, 1.5, yy, 2.0, 2.9, red, foot=0, proud=0.12)
    frame(c, 0, 12.0, 0, 0, 1.8, 2.25, red, t=0.24, d=1.1)
    # the bats, asleep in the vault
    dark = mat('flat3a342c')
    for k in range(44):
        x, yy = c.rnd.uniform(-0.75, 0.75), 20.6 + c.rnd.uniform(-2.0, 2.0)
        z = 2.0 + 0.9 * math.sqrt(max(0.05, 1 - (x / 1.5) ** 2)) - 0.03
        c.m.lathe([(0, 0.02), (0.03, -0.02), (0.05, -0.12), (0.035, -0.2), (0, -0.23)], dark, n=5, M=Matrix.Translation((x, yy, z)), smooth=False)
    mark(c, 'bats', 0.9, 18.6, 0, 180)
    # the first break: a tree has come in through the roof
    earth = P.flat('#7a5038', name='underEarth', scale=2, depth=0.2)
    c.m.lathe([(1.25, -0.02), (0.9, 0.25), (0.45, 0.5), (0, 0.58)], earth, n=11, M=Matrix.Translation((-0.75, 29.9, 0)) @ Matrix.Diagonal((0.62, 1.1, 1, 1)), smooth=False)
    c.cols.append([-1.5, 28.9, 0, -0.35, 30.9, 0.45])
    bark = P.timber('#6b563f')['Z']
    for pts in (((0.3, 30.0, 8.6), (0.1, 29.9, 5.0), (-0.5, 30.1, 2.6), (-0.9, 30.0, 0.35)), ((0.1, 29.9, 4.8), (0.9, 30.6, 2.9), (1.32, 31.4, 1.6), (1.4, 32.3, 0.2)), ((-0.1, 29.9, 3.9), (-0.9, 28.9, 2.6), (-1.35, 28.0, 1.4), (-1.42, 27.4, 0.1)), ((0.2, 30.0, 4.2), (0.8, 29.1, 2.95), (1.36, 28.5, 1.9), (1.44, 28.1, 0.2))):
        n = len(pts)
        c.m.tube([(Vector(p), (0.26 if pts[0][2] > 8 else 0.12) * (1 - 0.62 * i / (n - 1))) for i, p in enumerate(pts)], bark, n=7, cap_end=True)
    c.m.add([(-1.8, 27.8, 8.3), (2.1, 27.8, 8.3), (2.1, 32.0, 8.3), (-1.8, 32.0, 8.3)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    c.light(0.4, 29.6, 3.2, 9.0, day=True)
    mark(c, 'first', 0.9, 27.2, 0, 180)
    mark(c, 'root', 0.75, 30.2, 0, -90)
    mark(c, 'stone1', 0.7, 28.9, 0, -80)
    mark(c, 'stone2', 0.6, 31.3, 0, -110)
    mark(c, 'clay1', 0.4, 32.3, 0, -30)
    for k in range(5):  # stones to mend it with
        C._rock(c.m, c.rnd, (-1.15 + 0.12 * (k % 2), 32.4 + 0.42 * k, 0.12), (0.22, 0.2, 0.17), red)
    c.cols.append([-1.5, 32.2, 0, -0.95, 34.3, 0.35])
    # the second break: half the wall has lain down across the channel
    for k, (x, yy, w, t) in enumerate(((1.3, 44.0, 0.9, 12), (0.4, 44.9, 0.8, -20), (1.5, 45.6, 1.0, 5), (0.3, 46.6, 0.7, 30), (1.4, 47.3, 0.9, -8), (0.9, 46.2, 0.7, 50))):
        M = c.at(x, yy, 0.02, t) @ Matrix.Rotation(0.09 * (k % 3 - 1), 4, 'X')
        c.m.box((-w / 2, -0.32, -0.1), (w / 2, 0.32, 0.26), P.flat('#a07a5c', name='underFell', scale=1.6, depth=0.18), M=M)
    c.m.lathe([(1.6, -0.02), (1.1, 0.5), (0.4, 1.05), (0, 1.2)], earth, n=9, M=Matrix.Translation((2.9, 45.9, 0)), smooth=False)
    c.cols += [[0.75, 43.6, 0, 3.0, 47.9, 0.5], [1.75, 44.6, 0, 3.1, 47.2, 1.2], [0.0, 44.6, -0.2, 0.8, 47.0, 0.27]]
    c.m.add([(-0.9, 44.4, 7.3), (1.5, 44.4, 7.3), (1.5, 47.0, 7.3), (-0.9, 47.0, 7.3)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    c.light(0.3, 45.7, 3.1, 8.0, day=True)
    mark(c, 'second', -0.7, 42.4, 0, 170)
    for name, yy, f in (('bottom', 44.4, 90), ('middle', 45.6, 90), ('top', 46.8, 90), ('clay2', 48.6, 40)):
        mark(c, name, -0.9, yy, 0, f)
    # the sluice keeper's dry room
    frame(c, -2.05, 56.95, 0, 90, 1.1, 2.1, P.timber(P.WOOD_DARK)['Z'], t=0.13, d=1.25)
    plank_leaf(c, c.at(-2.72, 57.5, 0, 170), 1.05, 2.05)
    table(c, c.at(-5.4, 55.7, 0, 0), w=1.2, d=0.7, only=(1,), woods=P.timber(P.WOOD_DARK))
    candles(c, -5.0, 55.7, 0.76, 1, 0)
    cup(c, -5.7, 55.6, 0.76)
    B = c.at(-5.6, 59.38, 1.55, 0)
    c.m.box((-0.75, -0.05, -0.42), (0.75, 0.0, 0.42), P.planked('#8a6a48', 0.2), M=B)
    scribble(c, -5.6, 59.33, 1.75, 0, 1.2, 4, size=0.1, line=0.17, m='flate6dcc6')
    thing(c, 'board', -5.6, 58.2, 0, 180)
    mark(c, 'room', -3.5, 57.0, 0, -90)
    pole(c, (-3.4, 59.4, 1.8), (-3.4, 59.2, 1.86), 0.02, 'hoopIron', 5)  # a hook, and dust where a coat was
    for k in range(3):
        c.m.box((-3.75 + 0.35 * k, 59.36, 1.72), (-3.67 + 0.35 * k, 59.4, 1.88), P.timber(P.WOOD)['Z'])
    c.m.box((-3.85, 59.35, 1.76), (-2.9, 59.38, 1.84), P.timber(P.WOOD)['X'])
    bench(c, -7.0, 57.6, 0, 90, 1.8)
    S, tops = shelf(c, -7.15, 55.6, 0, 90, w=1.3, h=1.5, levels=3)
    for k in range(3):
        q = S @ Vector((-0.4 + 0.4 * k, 0, tops[1]))
        book(c, q.x, q.y, q.z, 90 + 8 * k, ('flat3f5563', 'flat7a3b34', 'flatb7a57c')[k])
    c.light(-5.0, 57.0, 1.9, 7.0)
    oil_lamp(c, -6.9, 58.9, 0.0)
    # the sluice at the end
    sluice_gate(c, 0, 65.3, 0, 0, 2.0, 2.2, stone=red)
    hand_wheel(c, 1.0, 62.6, 0, -90, r=0.42, h=1.05)
    for k, (x, yy, f) in enumerate(((0.05, 62.3, 90), (-0.3, 63.0, 100), (-0.75, 62.4, 90))):
        mark(c, f'turn{k + 1}', x, yy, 0, f)
    sconce(c, -1.38, 63.8, 1.6, 90, 7.0)
    for yy, s in ((15.6, 1), (24.4, -1), (37.0, 1), (51.4, -1)):  # lamps the tinkers have hung, further and further in
        sconce(c, s * 1.38, yy, 1.65, -90 * s, 7.0)
    view(c, 0, 34.0, 0, 180)
    view(c, 0, 3.4, 0, 180)


def toll(c):
    Z = -1.8
    down, foot = flight('y', 5.4, 1, (-1.1, 1.1), 0.0, Z, 2.6)
    r1 = (-2.4, 2.4, foot + 0.7, foot + 5.5, Z, Z + 3.0)                 # the porch, and the door with a slot
    r2 = (-4.0, 4.0, r1[3] + 0.8, r1[3] + 7.4, Z, Z + 3.3)              # the three saints, and a door that asks a name
    r3 = (4.9, 10.1, r2[2] + 0.6, r2[2] + 5.4, Z, Z + 2.9)             # the bench: an hour
    r4 = (4.9, 10.1, r3[3] + 0.8, r3[3] + 6.0, Z, Z + 2.9)             # a grudge
    r5 = (-1.4, 4.0, r4[2] + 1.2, r4[2] + 5.4, Z, Z + 2.9)             # a room to put oneself together in
    r6 = (-7.6, -2.3, r2[3] + 0.9, r2[3] + 7.1, Z, Z + 3.4)            # the last
    y12, y23, y34, y45, y56 = r1[3] + 0.4, r3[2] + 2.4, r3[3] + 0.4, r4[2] + 2.8, r5[2] + 2.0
    doors = [(-1.1, 1.1, foot - 0.02, foot + 0.8, Z, Z + 2.6), (-0.6, 0.6, y12 - 0.5, y12 + 0.5, Z, Z + 2.1), (3.9, 5.0, y23 - 0.6, y23 + 0.6, Z, Z + 2.1), (6.9, 8.1, y34 - 0.5, y34 + 0.5, Z, Z + 2.1),
             (3.9, 5.0, y45 - 0.6, y45 + 0.6, Z, Z + 2.1), (-2.4, -1.3, y56 - 0.6, y56 + 0.6, Z, Z + 2.1)]
    fl, wall = dust()
    cut = P.stone(0.7, 0.32, hexcol='#9a6a50')
    hew(c, [(-1.1, 1.1, 0.0, 5.5, 0.0, 2.6)] + down + doors + [r1, r2, r3, r4, r5, r6], [], fl, cut)
    c.mouth(1.1, 2.6)
    for r in (r1, r2, r5, r6):
        vault(c, *r[:4], Z + 2.1, r[5], cut)
    for r in (r3, r4):
        vault(c, *r[:4], Z + 2.0, r[5], cut, axis='x')
    red, wood = P.flat('#7a4a36', name='underBand', scale=1.2, depth=0.14), P.timber('#6b3a2a')
    for x, y, f in ((0, y12, 0), (4.45, y23, 90), (7.5, y34, 0), (4.45, y45, 90), (-1.85, y56, 90)):
        frame(c, x, y, Z, f, 1.2, 2.1, red, t=0.24, d=1.05)
    for M in (c.at(-0.6, y12 + 0.45, Z, -95), c.at(4.9, y23 - 0.6, Z, 10), c.at(6.9, y34 + 0.45, Z, -100), c.at(4.0, y45 + 0.6, Z, -175)):  # four doors, and each stands open once it has been paid
        N = M
        plank_leaf(c, N, 1.15, 2.05, wood='#6b3a2a')
    # the first: a slot, worn bright, in a post beside the door
    c.m.box((0.95, r1[3] - 0.4, Z), (1.55, r1[3], Z + 1.35), red)
    c.m.box((1.08, r1[3] - 0.415, Z + 0.95), (1.42, r1[3] - 0.39, Z + 1.02), mat('slitDark'))
    c.m.box((1.02, r1[3] - 0.41, Z + 0.9), (1.48, r1[3] - 0.4, Z + 1.07), mat('kitGilt'))
    c.cols.append([0.95, r1[3] - 0.42, Z, 1.55, r1[3], Z + 1.35])
    mark(c, 'slot', 1.1, r1[3] - 1.2, Z, 180)
    bench(c, -2.0, foot + 3.0, Z, 90, 2.0, m=red)
    # the saints
    clays = [P.flat(h, name=n, scale=2, depth=0.14) for h, n in (('#a8765a', 'underSaintA'), ('#9a6248', 'underSaintB'), ('#b48a6c', 'underSaintC'))]
    c.m.box((-4.0, r2[2] + 0.6, Z), (-3.0, r2[3] - 0.6, Z + 0.35), red)
    c.cols.append([-4.0, r2[2] + 0.6, Z, -3.0, r2[3] - 0.6, Z + 0.35])
    for k, (sx, hat) in enumerate(((1.35, 'knot'), (0.82, 'cap'), (1.0, 'knot'))):
        y = r2[2] + 1.5 + 1.8 * k
        before = len(c.m.bm.verts)
        statue(c, 0, 0, 0, 0, clays[k], 'sit', 'give', hat, stops=False)
        c._move(before, c.at(-3.35, y, Z + 0.33, 90) @ Matrix.Diagonal((sx, 1.0 if k != 0 else 1.15, 1.0, 1)))
        c.cols.append([-3.95, y - 0.45, Z, -2.75, y + 0.45, Z + 1.6])
    thing(c, 'saints', -1.7, r2[2] + 3.3, Z, -90)
    mark(c, 'name', 2.9, y23, Z, 90)
    # the hour
    bench(c, r3[1] - 0.5, y23, Z, -90, 2.6, m=red)
    mark(c, 'bench', r3[1] - 1.3, y23, Z, 90)
    mark(c, 'hour', r3[1] - 0.6, y23 + 0.5, Z, -90, act='sit')
    G = c.at(5.5, r3[3] - 0.6, Z, 0)
    c.m.lathe([(0, 0), (0.3, 0), (0.3, 0.7), (0, 0.7)], red, n=8, M=G, smooth=False)
    for a_, b_ in ((0.7, 0.78), (1.32, 1.4)):
        c.m.lathe([(0, a_), (0.18, a_), (0.18, b_), (0, b_)], wood['X'], n=10, M=G, smooth=False)
    c.m.lathe([(0.14, 0.78), (0.15, 0.92), (0.02, 1.05), (0.15, 1.18), (0.14, 1.32)], P.flat('#c9c2b0', name='underGlass', scale=2), n=10, M=G)
    for k in range(3):
        t = k * math.tau / 3
        pole(c, G @ Vector((0.165 * math.cos(t), 0.165 * math.sin(t), 0.78)), G @ Vector((0.165 * math.cos(t), 0.165 * math.sin(t), 1.32)), 0.014, wood['Z'], 5)
    c.cols.append([5.2, r3[3] - 0.9, Z, 5.8, r3[3] - 0.3, Z + 1.4])
    # the grudge: three hollows in the wall, one for what is left behind
    for k in range(3):
        c.m.box((r4[1] - 0.3, r4[2] + 0.7 + 1.5 * k, Z + 0.75), (r4[1], r4[2] + 1.5 + 1.5 * k, Z + 0.87), red)
        bowl(c, r4[1] - 0.16, r4[2] + 1.1 + 1.5 * k, Z + 0.87, 0.11, 'jar7a3226')
    mark(c, 'grudge', 6.3, y45, Z, -90)
    mark(c, 'behind', 7.8, y45 + 0.9, Z, -90)
    # a room to put oneself together in
    bench(c, 1.3, r5[3] - 0.35, Z, 0, 2.4, m=red)
    jars(c, [(3.4, r5[2] + 0.5)], Z, 0.9)
    cup(c, 1.9, r5[3] - 0.35, Z + 0.44, 'flatd8cdb2', 1.3)
    # the last: four walls and a floor, and the lines of a broom, all running to the door
    lx, ly = r6[1], y56
    for k in range(46):
        t = -1.2 + 2.4 * c.rnd.random()
        d0, d1 = c.rnd.uniform(0.7, 2.4), c.rnd.uniform(1.0, 2.4)
        p = Vector((lx - math.cos(t) * d0, ly + math.sin(t) * d0, Z + 0.006))
        q = Vector((lx - math.cos(t * 1.02) * (d0 + d1), ly + math.sin(t * 1.02) * (d0 + d1), Z + 0.006))
        if not (r6[0] + 0.1 < q.x and r6[2] + 0.1 < q.y < r6[3] - 0.1 and r6[2] + 0.1 < p.y < r6[3] - 0.1):
            continue
        n = (q - p).normalized().cross(Vector((0, 0, 1))) * 0.018
        c.m.add([p - n, p + n, q + n, q - n], [(0, 1, 2, 3)], P.flat('#805440', name='underBroom'), smooth=False, hint=(0, 0, 1))
    thing(c, 'last', -5.2, y56 + 0.4, Z, 90)
    mark(c, 'empty', -3.4, y56, Z, -90)
    mark(c, 'seen', -5.6, y56 - 1.6, Z, 60)
    pole(c, (-7.35, r6[2] + 0.25, Z), (-7.5, r6[2] + 0.1, Z + 1.4), 0.018, P.timber(P.WOOD)['Z'])  # the broom
    c.m.lathe([(0.14, 0), (0.05, 0.4), (0.0, 0.42)], mat('straw'), n=9, M=Matrix.Translation((-7.33, r6[2] + 0.27, Z)))
    for x, y, r in ((0, foot + 3.2, 7), (0.6, r2[2] + 3.2, 8.5), (7.2, y23 - 0.2, 7), (7.6, y45 - 0.2, 7), (1.3, y56 + 0.2, 7)):
        hang(c, x, y, Z, r)
    c.light(-5.0, y56 + 0.6, Z + 2.2, 7.5)
    oil_lamp(c, -2.6, r6[3] - 0.35, Z)
    c.light(0, foot - 1.5, 0.4, 5.0)


PLANS = {'dryAqueduct': (rubbly('Dust', '96604a')(aqueduct), 'cavern_dryAqueduct', 0.1),
         'tombOfTheTollSaint': (rubbly('Dust', '96604a')(toll), 'cavern_tombOfTheTollSaint', 0.1)}
