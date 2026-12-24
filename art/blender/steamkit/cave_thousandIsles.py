"""The Thousand Isles under the ground and under the sea (undergrounds.py).

`cavern_unlitSteps`: the smugglers' boat cave, its two boats, the shelf of odd shoes and the store behind the flour.
`cavern_pearlStair`: the forty steps down between two walls of water, and the sunken court: gate, hall, three singing rooms, garden, two more.
`cavern_tideLockTomb`: the navigator's five rooms: the sea door, the lock, the hall of ropes, his charts, and the boat he lies in.
`cavern_lung`: three chambers one inside the other, where the sea breathes in and out.
"""
import math

from mathutils import Matrix, Vector

import caverns
import kit
import parts as P
from cave_parts import hew, oil_lamp
from caves import mat
from furniture import stool, table
from underparts import (bench, blank, boat, candles, carved_steps, chain, coil, coral, crate, crowd, deg, disc, fence, frame, ground, hand_wheel, hang, jars, mark, pallet, person, pole,
                        pool, rope, rubbly, sacks, sconce, scribble, scroll, shell, sheet, shelf, sky, statue, stream, terrace, thing, vault, view, wet)

isle = ground('Isle', '6c7674', '5c5a50', 0.2)


def boats(c):
    z = -1.9
    c.tunnel([(0, 0, 0), (0, 4.6, 0), (0, 12.6, z), (0, 16, z)], 1.75, 2.9, 2.6)
    c.tunnel([(0, 20, z)], 8.0, 6.2, 2.4)
    c.tunnel([(1.5, 31, z - 1.7), (1.5, 45, z - 1.7)], 6.4, 7.4, 2.2)
    c.tunnel([(-6, 19, z), (-12.5, 18, z)], 1.4, 2.5, 3)
    c.tunnel([(-14.6, 18, z)], 3.4, 3.0, 3)
    c.tunnel([(6, 17.5, z), (11.8, 14.5, z)], 1.4, 2.5, 3)
    c.tunnel([(13.2, 13.6, z)], 3.1, 2.9, 3)
    c.carve(*isle())
    c.mouth(1.75, 2.9)
    m = wet()
    carved_steps(c, (0, 4.8, 0), (0, 12.6, z), 2.5, m)
    pool(c, -7.6, 10.6, 24.6, 47, z - 0.42)
    sky(c, 1.5, 47.4, z - 1.6, 0, 15, 8, 16.0, 5.0)
    # .. a quay of old planks, two boats beside it
    wood = P.timber('#6b5a44')
    for k in range(19):
        x = -6.6 + 0.72 * k
        c.m.box((x + 0.012, 23.6 - 0.05 * (k % 3), z - 0.04), (x + 0.708, 27.2 + 0.08 * (k % 2), z + 0.06), wood['Y'])
    c.cols.append([-6.6, 23.5, z - 0.4, 7.1, 27.2, z + 0.06])
    for x in (-5.8, -1.6, 2.6, 6.6):
        pole(c, (x, 27.1, z - 1.9), (x, 27.1, z + 0.85), 0.13, wood['Z'], 8)
    fence(c, [(-7.6, 27.4, z), (8.6, 27.4, z)])
    fence(c, [(7.3, 23.2, z), (7.3, 27.3, z)])
    fence(c, [(-6.9, 24.6, z), (-6.9, 27.3, z)])
    for k, (x, y, f) in enumerate(((-2.6, 28.9, 84), (4.4, 29.1, 94))):
        M = boat(c, x, y, z - 0.68, f, 5.6, 1.7, 0.62, wood='#4a3d2c', stops=False)
        rope(c, [M @ Vector((0, -2.5, 0.8)), ((-5.8, 2.6)[k], 27.1, z + 0.6)], 0.022, sag=0.12)
        for s in (-1, 1):
            pole(c, M @ Vector((s * 0.35, -1.9, 0.62)), M @ Vector((s * 0.28, 1.7, 0.66)), 0.03, wood['Y'], 6)
    pole(c, (6.4, 25.3, z + 0.1), (6.9, 26.6, z + 2.7), 0.035, wood['Z'])  # the stern oar, waiting for a hand
    # .. the shelf of odd shoes, sorted by size and not by pairs
    S, tops = shelf(c, -5.6, 14.9, z, 140, w=2.6, h=1.35, d=0.36, levels=3)
    tones = ('flat3a342c', 'kitCloth7a3b34', 'straw', 'kitCloth3f5873', 'flat6f5a42', 'kitClothc2b28a')
    for k in range(27):
        s = 0.7 + 0.5 * (k % 9) / 8
        N = S @ Matrix.Translation((-1.12 + 0.265 * (k % 9), -0.02, tops[k // 9]))
        c.m.box((-0.045 * s, -0.13 * s, 0), (0.045 * s, 0.12 * s, 0.045 * s), mat(tones[k * 5 % 6]), M=N)
        c.m.box((-0.045 * s, 0.0, 0.045 * s), (0.045 * s, 0.12 * s, 0.09 * s), mat(tones[k * 5 % 6]), M=N)
    for e in (-0.09, 0.09):  # the soldier's boots, straw in the toes
        N = S @ Matrix.Translation((1.05 + e, 0, tops[2] + 0.1))
        c.m.box((-0.07, -0.18, -0.1), (0.07, 0.12, 0), mat('flat2b2826'), M=N)
        c.m.box((-0.065, 0.0, 0.0), (0.065, 0.12, 0.26), mat('flat2b2826'), M=N)
        c.m.box((-0.05, 0.02, 0.26), (0.05, 0.1, 0.32), mat('straw'), M=N)
    thing(c, 'shelf', -4.8, 15.9, z, -40)
    person(c, 'zhu', -3.4, 17.4, z, 30)
    stool(c, c.at(-2.9, 15.7, z), P.timber(P.WOOD))
    # .. the skipper's box and her tin of letters
    T = c.at(4.6, 14.4, z, -25)
    table(c, T, w=1.1, d=0.75, only=(1,))
    c.m.lathe([(0, 0.76), (0.1, 0.76), (0.1, 0.92), (0, 0.92)], mat('kitBronze'), n=12, M=T @ Matrix.Translation((-0.25, 0, 0)), smooth=False)
    for k in range(5):
        q = T @ Vector((0.05 + 0.09 * k, -0.12 + 0.06 * (k % 3), 0.762 + 0.004 * k))
        sheet(c, q.x, q.y, q.z, 0.15, 0.2, 20 * k, ('scroll', 'flate6dcc6')[k % 2])
    thing(c, 'tin', 4.2, 15.9, z, 20)
    person(c, 'hei', 2.4, 18.2, z, 10)
    person(c, 'er', 5.0, 22.4, z, 60)
    mark(c, 'first', -2.8, 25.6, z, 180)
    mark(c, 'second', 0.6, 25.0, z, 160)
    mark(c, 'cave', 4.3, 25.6, z, 180)
    for k, name in enumerate(('reef', 'guard', 'swell')):  # these three are out in the boat; until there is such a journey they are at the quay's edge, looking at the water
        mark(c, name, -1.9 + 1.9 * k, 25.6, z, 180)
    mark(c, 'gone', 0.4, 21.6, z, 180)
    crowd(c, [(-5.4, 21.6, z, 140), (-4.6, 22.6, z, -40), (-1.0, 22.4, z, 170), (3.8, 20.2, z, -60), (2.8, 24.6, z, 180), (-6.2, 18.6, z, 90)])
    # .. the store: flour, and behind the flour a baker
    x, y = -14.6, 18.0
    sacks(c, x + 0.9, y - 0.9, z, 90, ((-0.55, 0), (0, 0), (0.55, 0), (-0.28, 0.42), (0.28, 0.42), (0, 0.84)), 'flatd8cdb2')
    sacks(c, x + 1.0, y + 1.75, z, 90, ((-0.4, 0), (0.15, 0), (-0.12, 0.42)), 'flatd8cdb2')
    jars(c, [(x - 1.0, y + 2.3), (x - 0.3, y + 2.5)], z, 0.9)
    M = c.at(x - 2.1, y - 0.6, z, 90)  # an oven made of a jar
    c.m.lathe([(0.55, 0), (0.6, 0.35), (0.42, 0.75), (0.2, 0.88), (0.14, 0.88), (0.1, 0.8), (0, 0.8)], P.flat('#9a6248', name='underOven', scale=2), n=14, M=M, smooth=False)
    c.m.box((-0.17, -0.6, 0.12), (0.17, -0.45, 0.42), mat('lanternPaperff8a3c'), M=M)
    c.solid(M, (-0.55, -0.6, 0), (0.55, 0.5, 0.9))
    c.light(x - 1.2, y - 0.6, z + 0.7, 5.0)
    B = bench(c, x - 1.7, y + 1.2, z, 60, 1.2)
    for k in range(6):  # buns
        P.ball(c.m, (-0.42 + 0.17 * k, 0.04 * (-1) ** k, 0.47), 0.075, mat('flatc9b48a'), n=7, squash=(1, 1, 0.65), M=B, rings=4)
    person(c, 'bakerHimself', x - 0.6, y - 0.4, z, 90)
    mark(c, 'baker', x + 0.3, y + 0.65, z, -110)
    # .. where the crew sleeps between two tides
    x, y = 13.2, 13.6
    pallet(c, x + 1.7, y + 0.6, z, 90, 'kitCloth3f5873', w=0.9)
    pallet(c, x + 1.6, y - 0.8, z, 90, 'kitCloth5f6e7a', w=0.9)
    pallet(c, x + 0.4, y + 2.0, z, 90, 'kitCloth7a3b34', w=0.9)
    crate(c, x - 1.2, y - 1.6, z, 30)
    coil(c, x - 0.3, y - 2.0, z)
    oil_lamp(c, x - 1.2, y - 1.6, z + 0.42)
    c.light(x - 0.6, y - 0.6, z + 1.7, 6.5)
    hang(c, 0.6, 18.4, z, 10)
    hang(c, -4.0, 20.6, z, 9)
    hang(c, 4.9, 21.0, z, 9)
    c.light(0, 9.5, 0.9, 7.0)
    hang(c, -14.2, 18.4, z, 6)
    c.rubble([(7.0, 20.4, z), (-7.0, 22.4, z)], 0.55)
    view(c, 0, 14.0, z, 180)


# -- the Pearl Stair ----------------------------------------------------------------------------------------------------------

def pearl(c):
    Z = -8.0
    H = Vector((0.0, 41.0, Z))
    c.tunnel([(0, 0, 0), (0, 4.6, 0)], 1.7, 6.4, 6)
    c.tunnel([(0, 4.6, 0), (0, 21.4, Z), (0, 23, Z)], 1.7, 9.0, 6)
    c.tunnel([(0, 25.4, Z)], 3.3, 4.0, 2.6)
    c.tunnel([(0, 25.4, Z), (0, 33, Z)], 1.5, 2.9, 2.4)
    c.tunnel([H], 9.2, 7.4, 2.2)
    rooms = [(k, H.x + far * math.cos(deg(a)), H.y + far * math.sin(deg(a)), r, deg(a)) for k, a, far, r in (
        ('first', -8, 15.6, 3.3), ('second', 42, 15.6, 3.3), ('garden', 90, 17.0, 4.8), ('third', 138, 15.6, 3.3), ('weed', 188, 14.8, 2.8), ('keep', -52, 14.6, 2.6))]
    for k, x, y, r, a in rooms:
        c.tunnel([(H.x + 8 * math.cos(a), H.y + 8 * math.sin(a), Z), (x, y, Z)], 1.25, 2.6, 2.4)
        c.tunnel([(x, y, Z)], r, 2.7 + 0.35 * r, 2.3)
    for q in range(6):
        t = deg(60 * q)
        c.pillar(H.x + 5.6 * math.cos(t), H.y + 5.6 * math.sin(t), 0.5)
    lime = P.flat('#b9b09c', name='underShellFloor', scale=1.8, depth=0.14)
    c.carve(lime, P.flat('#7f9892', name='underShellWall', scale=1.6, depth=0.18))
    # .. the stair of shell between two walls of green water, and the sky in the crack over it
    sea, foam = mat('pondWater'), P.flat('#d8d4c4', scale=2)
    for s in (-1, 1):
        x = s * 1.5
        c.m.add([(x, 0.4, -0.3), (x, 4.7, -0.3), (x, 4.7, 6.6), (x, 0.4, 6.6)], [(0, 1, 2, 3)], sea, smooth=False, hint=(-s, 0, 0))
        c.m.add([(x, 4.7, -0.3), (x, 21.6, Z - 0.3), (x, 21.6, 2.2), (x, 4.7, 9.2)], [(0, 1, 2, 3)], sea, smooth=False, hint=(-s, 0, 0))
        c.cols += [[min(x, x + s * 0.5), 0.4, -0.5, max(x, x + s * 0.5), 4.7, 6], [min(x, x + s * 0.5), 4.7, Z, max(x, x + s * 0.5), 21.8, 3]]
    c.mouth(1.7, 6.0)
    c.m.add([(-1.9, 0.2, 6.2), (1.9, 0.2, 6.2), (1.9, 6.4, 6.2), (-1.9, 6.4, 6.2)], [(0, 1, 2, 3)], P.flat('#cfdbe0', name=caverns.SKY), smooth=False, hint=(0, 0, -1))
    for k in range(40):
        y0, top = 4.8 + 0.42 * k, -0.2 * (k + 1)
        c.m.box((-1.46, y0, top - 0.55), (1.46, y0 + 0.44, top), foam if k % 2 else lime, skip=('bottom',))
        c.m.lathe([(0.0, 0.0), (0.1, 0.02), (0.13, 0.06), (0, 0.07)], P.flat('#c9a59a', scale=2), n=7, M=Matrix.Translation((1.2 * (-1) ** k, y0 + 0.2, top)))
        c.cols.append([-1.5, y0, top - 0.55, 1.5, y0 + 0.44, top])
    for y, zz in ((9, 0.4), (14, -2.0), (19, -4.4)):
        c.light(0, y, zz, 9.0, day=True)
    mark(c, 'top', 0, 4.4, 0, 180)
    y40 = 4.8 + 0.42 * 39.5
    c.m.box((0.75, y40 - 0.05, Z), (0.79, y40 + 0.22, Z + 0.03), mat('hoopIron'))  # a diver's knife
    c.m.box((0.74, y40 + 0.22, Z), (0.8, y40 + 0.36, Z + 0.04), P.timber(P.WOOD)['Y'])
    mark(c, 'step40', 0.2, y40 + 0.5, Z, 120)
    # .. the gate of shells and its scale
    for s in (-1, 1):
        for k in range(4):
            shell(c, s * (1.55 + 0.1 * k), 28.6 - 0.12 * k, Z + 0.55 * k, 0.75 - 0.08 * k, ('#d8cdb8', '#c9a59a')[k % 2], turn=-35 * s, lean=84)
    shell(c, 0, 28.75, Z + 2.55, 0.95, '#d8cdb8', 0, 92)
    x, y, br = -1.7, 25.2, mat('kitBronze')
    c.m.lathe([(0, 0), (0.24, 0), (0.05, 0.1), (0.04, 1.5), (0, 1.55)], br, n=10, M=Matrix.Translation((x, y, Z)))
    pole(c, (x, y - 0.6, Z + 1.5), (x, y + 0.6, Z + 1.38), 0.025, br)
    for s, h in ((-1, 1.5), (1, 1.38)):
        q = Vector((x, y + 0.58 * s, Z + h))
        for t in range(3):
            pole(c, q, q + Vector((0.17 * math.cos(t * 2.09), 0.17 * math.sin(t * 2.09), -0.6)), 0.006, br, 4)
        c.m.lathe([(0, -0.66), (0.12, -0.65), (0.2, -0.6), (0.12, -0.63), (0, -0.64)], br, n=12, M=Matrix.Translation(q))
    c.m.add([(x - 0.02, y - 0.75, Z + 0.88), (x + 0.02, y - 0.75, Z + 0.88), (x + 0.05, y - 0.45, Z + 0.89), (x - 0.03, y - 0.45, Z + 0.89)], [(0, 1, 2, 3)], mat('flate6dfcd'), smooth=False, hint=(0, 0, 1))  # a feather
    c.cols.append([x - 0.25, y - 0.75, Z, x + 0.25, y + 0.75, Z + 1.5])
    mark(c, 'gate', -0.5, 25.2, Z, -90)
    # .. the hall
    for q in range(6):
        t = deg(60 * q)
        coral(c, H.x + 5.6 * math.cos(t) + 0.75 * math.cos(t + 2.5), H.y + 5.6 * math.sin(t) + 0.75 * math.sin(t + 2.5), Z, 0.7, ('#b5695a', '#c9a59a', '#8a6a7c')[q % 3], q)
    c.m.lathe([(2.3, 0), (2.3, 0.14), (0, 0.16)], foam, n=24, M=Matrix.Translation(H), smooth=False)
    c.cols.append([H.x - 1.6, H.y - 1.6, Z, H.x + 1.6, H.y + 1.6, Z + 0.15])
    for k in range(16):
        a = math.tau * k / 16
        shell(c, H.x + 1.95 * math.cos(a), H.y + 1.95 * math.sin(a), Z + 0.13, 0.3, ('#d8cdb8', '#c9a59a')[k % 2], math.degrees(a) + 90, 30)
    glow = mat('lanternPapercfe6d8')
    for k in range(5):  # what light there is hangs in the roof like jellyfish
        a = math.tau * k / 5 + 0.4
        q = Vector((H.x + 3.4 * math.cos(a), H.y + 3.4 * math.sin(a), Z + 4.6 + 0.4 * (k % 2)))
        c.m.lathe([(0.38, 0), (0.34, 0.16), (0.2, 0.3), (0, 0.36)], glow, n=10, M=Matrix.Translation(q))
        for j in range(5):
            b = j * 1.26
            pole(c, q + Vector((0.25 * math.cos(b), 0.25 * math.sin(b), 0)), q + Vector((0.3 * math.cos(b), 0.3 * math.sin(b), -0.7 - 0.1 * (j % 3))), 0.012, glow, 4)
        c.light(q.x, q.y, q.z - 0.6, 9.0, day=True)
    mark(c, 'hall', 0, 35.0, Z, 180)
    thing(c, 'hall', 3.0, 40.0, Z, 90)
    mark(c, 'grabbed', -2.9, 41.6, Z, -90)
    for k, a in enumerate((26, 70, 112, 212)):
        a = deg(a)
        mark(c, f'folk{k + 1}', H.x + 7.5 * math.cos(a), H.y + 7.5 * math.sin(a), Z, math.degrees(math.atan2(-math.cos(a), math.sin(a))), 'crowd')
    # .. three rooms to learn a song in, the garden, a room to sleep in and one where they keep what they keep
    for k, x, y, r, a in rooms:
        d, s, q = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)), Vector((x, y, Z))
        f = math.degrees(math.atan2(d.x, -d.y))
        c.m.lathe([(0.24, 0), (0.22, 0.1), (0.13, 0.19), (0, 0.23)], glow, n=9, M=Matrix.Translation(q + d * (r * 0.35) + Vector((0, 0, 2.6))))
        c.light(x, y, Z + 2.1, 7.0, day=True)
        if k in ('first', 'second', 'third'):
            for e in (-1, 1):
                w = d * math.cos(deg(48 * e)) + s * math.sin(deg(48 * e))
                g = q + w * (r - 0.8)
                c.m.lathe([(0, 0), (0.42, 0), (0.46, 0.3), (0.36, 0.42), (0, 0.4)], lime, n=10, M=Matrix.Translation(g), smooth=False)
                c.cols.append([g.x - 0.35, g.y - 0.35, Z, g.x + 0.35, g.y + 0.35, Z + 0.4])
            g = q + d * (r - 0.35)
            shell(c, g.x, g.y, g.z, 1.5, ('#c9a59a', '#d8cdb8', '#a8b0a4')[len(k) % 3], f, 86)
            p = q - d * 0.6
            mark(c, k, p.x, p.y, Z, f)
            p = q + d * (r - 1.7)
            mark(c, 'singer' + k.capitalize(), p.x, p.y, Z, f + 180, 'person')
        elif k == 'garden':  # grown, not built
            for i in range(11):
                t = i * 2.4
                g = q + Vector((math.cos(t), math.sin(t), 0)) * (2.7 + 1.2 * (i % 2))
                if (g - q).dot(d) < -1.6 and abs((g - q).dot(s)) < 1.6:
                    continue
                coral(c, g.x, g.y, Z, 0.9 + 0.3 * (i % 3), ('#b5695a', '#c9a59a', '#8a6a7c', '#c9b48a')[i % 4], i)
            p = q + d * 1.0
            c.m.lathe([(0, 0), (0.62, 0), (0.55, 0.36), (0.42, 0.44), (0, 0.46)], wet(), n=9, M=Matrix.Translation(p), smooth=False)
            c.cols.append([p.x - 0.45, p.y - 0.45, Z, p.x + 0.45, p.y + 0.45, Z + 0.46])
            mark(c, 'oldOne', p.x, p.y, Z + 0.45, f + 180, 'person', 'sit')
            p = q - d * 0.7
            thing(c, 'garden', p.x, p.y, Z, f)
            p = q + d * 1.3 + s * 0.9
            mark(c, 'smallOne', p.x, p.y, Z, f + 180, 'person')
            c.light(x, y, Z + 2.8, 9.0, day=True)
        elif k == 'weed':  # beds of soft weed in great shells
            for e in (-0.9, 0.9):
                g = q + s * e * 1.35 + d * 0.7
                c.m.lathe([(0, 0.0), (0.7, 0.05), (0.95, 0.3), (0.86, 0.3), (0.6, 0.16), (0, 0.13)], foam, n=14, M=Matrix.Translation(g), smooth=False)
                c.m.lathe([(0.7, 0.24), (0.35, 0.34), (0, 0.3)], P.flat('#57733f', scale=5, depth=0.2), n=10, M=Matrix.Translation(g))
                c.cols.append([g.x - 0.75, g.y - 0.75, Z, g.x + 0.75, g.y + 0.75, Z + 0.32])
        else:  # pearls that are only for looking at, and combs of bone
            for i in range(3):
                t = q + d * (r - 0.8) + s * (0.75 * (i - 1))
                c.m.lathe([(0, 0), (0.16, 0.02), (0.3, 0.22), (0.27, 0.22), (0.13, 0.07), (0, 0.06)], foam, n=10, M=Matrix.Translation(t))
                for j in range(7):
                    P.ball(c.m, (t.x + 0.11 * math.cos(j * 2.4), t.y + 0.11 * math.sin(j * 2.4), Z + 0.13 + 0.03 * (j % 2)), 0.05, mat('flate6dfcd'), n=6, rings=4)
                c.cols.append([t.x - 0.3, t.y - 0.3, Z, t.x + 0.3, t.y + 0.3, Z + 0.25])
            g = q + s * (r - 0.7)
            M = bench(c, g.x, g.y, Z, math.degrees(math.atan2(-s.x, s.y)) + 0.0, 1.4, m=lime)
            for i in range(5):
                c.m.box((-0.6 + 0.26 * i, -0.05, 0.44), (-0.5 + 0.26 * i, 0.07, 0.46), mat('bone'), M=M)
    view(c, 0, 33.6, Z, 180)
    view(c, 0, 12, -3.4, 180)


# -- the Tide-Lock Tomb --------------------------------------------------------------------------------------------------------

def tidelock(c):
    porch = (-2.0, 2.0, 0.0, 6.2, 0.0, 3.0)
    lock = (-4.6, 4.6, 7.4, 16.6, 0.0, 9.0)
    ropes = (-4.4, 4.4, 17.8, 27.2, 0.0, 14.0)
    ship = (-6.0, 6.0, 28.4, 41.0, 0.0, 5.0)
    charts = (5.8, 10.8, 9.4, 14.8, 3.0, 5.7)
    fl, wall = isle()
    ash = P.stone(0.9, 0.42, hexcol='#6c7674')
    st = P.flat('#8a9290', name='underSeaStone', scale=1.2, depth=0.14)
    hew(c, [porch, (-0.95, 0.95, 6.1, 7.5, 0.0, 2.2), lock, (-0.75, 0.75, 16.5, 17.9, 0.0, 2.2), ropes, (-0.85, 0.85, 27.1, 28.5, 0.0, 2.3), ship, charts, (4.5, 5.9, 11.5, 12.7, 3.0, 5.1)], [], fl, ash)
    c.mouth(2.0, 3.0)
    vault(c, *porch[:4], 1.9, 3.0, ash)
    vault(c, *ship[:4], 2.6, 5.0, ash)
    vault(c, *charts[:4], 4.9, 5.7, ash)
    # .. the sea door, round, rolled aside, and over it a ship with nine sails
    c.m.lathe([(0.95, 0.0), (1.4, 0.0), (1.4, 0.24), (0.95, 0.24), (0.95, 0.0)], st, n=24, M=Matrix.Translation((0, 6.2, 1.1)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), smooth=False)
    c.m.lathe([(0, 0), (1.05, 0), (1.05, 0.24), (0.17, 0.24), (0.17, 0.1), (0, 0.1)], P.flat('#7c8684', name='underSeaDoor', scale=1.6, depth=0.16), n=24,
              M=Matrix.Translation((1.5, 5.92, 1.06)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), smooth=False)
    c.cols.append([0.62, 5.6, 0, 2.0, 5.95, 2.1])
    thing(c, 'door', 0.1, 4.7, 0, 150)
    for k in range(9):
        u = -0.8 + 0.2 * k
        c.m.box((u - 0.07, 6.15, 2.56 + 0.02 * (k % 2)), (u + 0.07, 6.2, 2.66 + 0.035 * (4 - abs(k - 4))), st)
    c.m.box((-1.0, 6.14, 2.47), (1.0, 6.2, 2.53), st)
    # .. the lock room: three wheels, a hollow worn before each, one the deepest
    for k, x in enumerate((-3.3, -2.0, 2.2)):
        hand_wheel(c, x, 15.85, 0, 0, r=0.45, h=1.1)
        r = (0.32, 0.42, 0.36)[k]
        c.m.lathe([(r, 0.012), (r * 0.6, 0.006), (0, 0.004)], P.flat('#4c4b43', name='underWorn'), n=14, M=Matrix.Translation((x, 14.85, 0)), hint=(0, 0, 1))
        c.m.box((x - 0.35, 16.54, 1.75), (x + 0.35, 16.6, 1.98), mat('kitBronze'))
        scribble(c, x, 16.54, 1.83, 0, 0.55, 1, size=0.1, off=0.01)
        mark(c, f'wheel{k + 1}', x, 14.9, 0, 180)
    thing(c, 'lock', 0.0, 12.0, 0, 180)
    frame(c, 0, 17.2, 0, 0, 1.5, 2.2, st, t=0.25, d=1.4)
    for k in range(8):  # stairs along the south wall
        x0 = 0.95 + 0.42 * k
        c.m.box((x0, 7.4, 0), (x0 + 0.42, 8.7, 0.2 * (k + 1)), st)
        c.cols.append([x0, 7.4, 0, x0 + 0.42, 8.7, 0.2 * (k + 1)])
    c.m.box((4.31, 7.4, 0), (4.6, 8.7, 1.6), st)
    c.cols.append([4.31, 7.4, 0, 4.6, 8.7, 1.6])
    for k in range(7):  # and along the east one, to the door half way up
        y0 = 8.7 + 0.42 * k
        c.m.box((3.2, y0, 0), (4.6, y0 + 0.42, 1.6 + 0.2 * (k + 1)), st)
        c.cols.append([3.2, y0, 0, 4.6, y0 + 0.42, 1.6 + 0.2 * (k + 1)])
    c.m.box((3.2, 11.64, 0), (4.6, 13.4, 3.0), st)
    c.cols.append([3.2, 11.64, 0, 4.6, 13.4, 3.0])
    frame(c, 5.2, 12.1, 3.0, 90, 1.2, 2.1, st, t=0.2, d=1.4)
    c.m.box((-3.6, 15.5, 5.9), (3.0, 16.6, 6.2), st)  # the third door, up by the ceiling, and a boat on the ledge before it
    c.m.box((-0.75, 16.53, 6.2), (0.75, 16.59, 8.2), mat('slitDark'))
    for a, b in ((-0.9, -0.75), (0.75, 0.9)):
        c.m.box((a, 16.4, 6.2), (b, 16.6, 8.3), st)
    boat(c, -1.9, 15.95, 6.2, 90, 2.4, 0.8, 0.36, wood='#5a4a38', stops=False, thwarts=2)
    chain(c, [(-0.6, 15.45, 6.0), (-0.6, 15.45, 3.0)], 0.05)
    tide = P.flat('#4a5a52', name='underTide')
    for h in (1.6, 3.1, 6.2):  # how far the water comes, at each of the three
        c.m.box((-4.6, 7.42, h), (-4.58, 16.58, h + 0.05), tide)
    # .. his charts
    x0, x1, y0, y1, z = charts[:5]
    S, tops = shelf(c, (x0 + x1) / 2 + 0.3, y1 - 0.22, z, 0, w=3.2, h=1.7, levels=4, woods=P.timber(P.WOOD_DARK))
    for k in range(22):
        q = S @ Vector((-1.4 + 0.28 * (k % 11), 0, tops[k // 11 + 1]))
        scroll(c, q.x, q.y, q.z, 90, 0.035, 0.3)
    T = c.at(8.7, 11.4, z, 90)
    table(c, T, w=1.6, d=0.9, only=(0,), woods=P.timber(P.WOOD_DARK))
    q = T @ Vector((0, 0, 0.762))
    sheet(c, q.x, q.y, q.z, 0.7, 1.2, 0)
    for k in range(4):
        P.ball(c.m, (q.x + 0.33 * (-1) ** k, q.y + 0.55 * (-1) ** (k // 2), q.z + 0.03), 0.05, st, n=6, rings=4)
    c.m.lathe([(0, 0.0), (0.16, 0.0), (0.16, 0.06), (0, 0.06)], mat('kitBronze'), n=14, M=Matrix.Translation((q.x + 0.1, q.y - 0.1, q.z + 0.006)), smooth=False)
    mark(c, 'charts', 7.5, 11.6, z, 90, 'thing')
    candles(c, q.x - 0.25, q.y + 0.68, q.z, 2, 0)
    c.light(8.3, 12.2, z + 1.9, 7.0)
    # .. the hall of ropes
    for k in range(7):
        x, y = -3.0 + 1.0 * k, 22.4 + 1.2 * math.cos(k * 1.1)
        rope(c, [(x, y, 13.8), (x + 0.02, y, 1.35 - 0.12 * (k % 3))], 0.03)
        c.m.lathe([(0.05, 0), (0.06, 0.12), (0.03, 0.2)], mat('flatb59a6a'), n=7, M=Matrix.Translation((x + 0.02, y, 1.2 - 0.12 * (k % 3))))
        c.m.box((x - 0.07, y - 0.05, 1.5), (x + 0.07, y - 0.035, 1.68), P.timber('#a88f6a')['X'])
        scribble(c, x, y - 0.05, 1.56, 0, 0.1, 1, size=0.05, off=0.004)
        mark(c, f'rope{k + 1}', x, y - 0.85, 0, 180)
    thing(c, 'hall', 0.0, 19.6, 0, 180)
    c.m.lathe([(0.36, 0), (0.33, 0.12), (0.24, 0.42), (0.1, 0.58), (0, 0.6)], mat('kitBronze'), n=14, M=Matrix.Translation((3.3, 25.6, 5.2)))  # the bell the six ring
    pole(c, (2.4, 25.6, 5.85), (4.4, 25.6, 5.85), 0.07, P.timber(P.WOOD_DARK)['X'])
    c.m.box((-3.9, 27.12, 1.0), (-1.5, 27.2, 2.0), st)
    scribble(c, -2.7, 27.12, 1.75, 0, 2.0, 4, size=0.12, line=0.2)
    frame(c, 0, 27.8, 0, 0, 1.7, 2.3, st, t=0.25, d=1.3)
    # .. the boat he lies in, on a floor of black water, and his sea round it: plain panels, for the owner to paint
    pool(c, -5.95, 5.95, 30.6, 40.95, 0.03)
    M = boat(c, 0, 35.6, 0.06, 0, 6.4, 2.1, 0.7, wood='#5a4a38', thwarts=2, stops=False)
    c.cols += [[-1.15, 33.0, 0, -0.86, 38.4, 0.95], [0.86, 33.0, 0, 1.15, 34.9, 0.95], [0.86, 36.4, 0, 1.15, 38.6, 0.95], [-0.9, 38.3, 0, 0.9, 39.0, 1.0], [-0.7, 32.3, 0, 0.7, 32.9, 0.9]]
    c.m.box((-0.8, -2.3, 0.28), (0.8, 2.3, 0.33), P.timber('#6b5a44')['Y'], M=M)
    c.cols.append([-0.86, 33.1, 0, 0.86, 38.2, 0.39])
    c.m.box((0.95, 34.9, 0.05), (1.75, 36.4, 0.2), P.timber(P.WOOD)['Y'])  # a plank to go aboard by
    c.cols.append([0.8, 34.9, 0, 1.75, 36.4, 0.2])
    R = M @ Matrix.Translation((-0.42, -1.1, 0.33))  # the navigator, in a good coat
    c.m.box((-0.3, -0.85, 0), (0.3, 0.75, 0.2), mat('kitCloth3f5873'), M=R)
    c.m.box((-0.22, -0.8, 0.2), (0.22, 0.6, 0.3), mat('kitCloth3f5873'), M=R)
    P.ball(c.m, (0, 0.95, 0.16), 0.13, mat('bone'), n=9, M=R)
    c.solid(R, (-0.3, -0.85, 0), (0.3, 1.1, 0.35))
    c.m.box((0.15, -1.9, 0.33), (0.7, -1.4, 0.45), mat('kitCloth7a3b34'), M=M)  # a cushion, for visitors
    statue(c, 0.0, 37.9, 0.39, 0, st, 'sit', 'tiller', 'helm')
    pole(c, (0.42, 37.7, 1.0), (0.1, 38.9, 1.05), 0.045, P.timber('#6b5a44')['Y'])
    thing(c, 'boat', 0.35, 35.4, 0.39, 180)
    mark(c, 'helmsman', 0.35, 36.4, 0.39, 180)
    for x, f in ((-5.98, 90), (5.98, -90)):
        blank(c, 'the painted sea, one side (Tide-Lock Tomb, the coffin boat)', x, 34.8, 1.55, f, 9.0, 1.7)
    blank(c, 'the painted sea, ahead (Tide-Lock Tomb, the coffin boat)', 0, 40.98, 1.55, 0, 9.5, 1.7)
    for x, y in ((-5.2, 29.4), (5.2, 29.4)):
        c.m.lathe([(0, 0), (0.17, 0), (0.06, 0.08), (0.045, 0.95), (0.16, 1.02), (0.19, 1.1), (0, 1.06)], mat('kitBronze'), n=10, M=Matrix.Translation((x, y, 0)))
        oil_lamp(c, x, y, 1.08)
        c.cols.append([x - 0.17, y - 0.17, 0, x + 0.17, y + 0.17, 1.2])
        c.light(x * 0.9, y + 0.5, 1.7, 9.0)
    c.light(0, 38.8, 2.6, 9.0)
    sconce(c, -4.6, 11.0, 1.7, 90, 9.0)
    sconce(c, -1.7, 7.4, 1.7, 180, 7.0)
    c.light(0.5, 13.6, 6.6, 7.0)
    for x, f in ((-4.4, 90), (4.4, -90)):
        sconce(c, x, 24.4, 1.7, f, 8.5)
    view(c, 0, 29.4, 0, 180)
    view(c, -2.6, 9.0, 0, 150)


# -- the Lung ------------------------------------------------------------------------------------------------------------------

def lung(c):
    low = -0.7
    c.tunnel([(0, 0, 0), (0, 7, 0), (1.5, 13, low), (0, 19, low)], 1.7, 2.8, 2.2)
    c.tunnel([(0, 21, low)], 5.0, 4.6, 2.2)
    c.tunnel([(0, 21, low), (-4, 29, low - 0.2), (-3, 37, low - 0.2)], 1.7, 2.7, 2.1)
    c.tunnel([(-1.5, 41, low - 0.2)], 5.4, 5.2, 2.1)
    c.tunnel([(-1.5, 41, low - 0.2), (4, 50, 0.1), (3, 57, 1.1)], 1.6, 2.7, 2.1)
    c.tunnel([(2, 62.5, 1.1)], 4.6, 5.4, 2.0)
    c.carve(*isle())
    c.mouth(1.7, 2.8)
    m, water = wet(), mat('pondWater')
    stream(c, [(0.4, 10, low), (1.5, 13, low), (0, 19, low), (0, 21, low), (-4, 29, low), (-3, 37, low), (-1.5, 41, low), (1.6, 46, low)], 1.7, 0.12)
    disc(c, 0, 21, low + 0.13, 4.9, water)
    disc(c, -1.5, 41, low + 0.13, 5.3, water)
    terrace(c, 3.1, 22.4, low, 2.2, 2.6, 0.85, m, step=-90)
    terrace(c, -5.0, 42.6, low - 0.2, 2.2, 2.8, 1.05, m, step=90)
    mark(c, 'mouth', 0, 6.2, 0, 180)
    mark(c, 'ledge1', 3.0, 22.4, low + 0.85, -90)
    mark(c, 'ledge2', -4.9, 42.6, low + 0.85, 90, dark=True)
    mark(c, 'dry', 2.4, 59.8, 1.1, 180)
    # .. the last chamber: a hollow where people have sat, and four lines at four heights
    x, y, z = 2, 62.5, 1.1
    c.m.lathe([(0.62, 0.02), (0.55, 0.07), (0.42, 0.03), (0, 0.015)], P.flat('#6a695e', name='underSat', scale=2), n=16, M=Matrix.Translation((x, y + 0.6, z)))
    c.m.box((x - 2.1, y + 3.0, z - 0.2), (x + 2.1, y + 4.6, z + 3.2), P.flat('#7f8886', name='underDrySlab', scale=1.4, depth=0.16))
    c.cols.append([x - 2.1, y + 3.0, z - 0.2, x + 2.1, y + 4.6, z + 3.2])
    for u, h, n, s in ((-0.9, 0.55, 2, 0.075), (0.4, 1.15, 1, 0.1), (-0.5, 1.75, 2, 0.085)):
        scribble(c, x + u, y + 3.0, z + h, 0, 1.6, n, size=s, line=0.15)
    pts = [(x - 0.9 + 0.1 * k, y + 2.985, z + 2.42 + 0.12 * math.sin(k * 0.62)) for k in range(19)]
    for p, q in zip(pts, pts[1:]):  # a single stroke, going up a bit, and down a bit
        c.m.strut(p, q, 0.025, 0.012, mat('flat3a342c'))
    for k, u in enumerate((-1.1, 0.5, -0.4, 0.9)):
        mark(c, f'line{k + 1}', x + u, y + 2.15, z, 180)
    thing(c, 'wall', x, y + 0.6, z, 180)
    c.light(1.6, 18.4, low + 2.2, 8.0, day=True)
    for q in ((-2.0, 24.5, low + 1.8, 6.0), (-0.5, 39.6, low + 2.4, 7.0)):
        c.light(*q)
        c.lights[-1]['id'] = 'dim'
    oil_lamp(c, x - 1.7, y + 2.3, z)
    c.light(x - 0.6, y + 1.2, z + 1.8, 8.5)
    c.light(3.7, 53.5, 2.0, 6.0)
    c.spikes(9, (0, 21, low, 4.0), 0.9)
    c.spikes(10, (-1.5, 41, low, 4.4), 1.0)
    c.rubble([(-3.8, 19.6, low), (2.8, 38.8, low - 0.2)], 0.5)
    view(c, 0, 17, low, 180)
    view(c, -2, 36.5, low, 180)


PLANS = {'unlitSteps': (rubbly('Isle', '717b79')(boats), 'cavern_unlitSteps', 0.35),
         'pearlStair': (rubbly('Isle', '717b79')(pearl), 'cavern_pearlStair', 0.12),
         'tideLockTomb': (rubbly('Isle', '717b79')(tidelock), 'cavern_tideLockTomb', 0.1),
         'lung': (rubbly('Isle', '717b79')(lung), 'cavern_lung', 0.4)}
