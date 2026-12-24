"""The Southern Wilds under the ground (undergrounds.py).

`cavern_barrowOfTheWoodsBride`: four rooms among the roots of the oldest tree: her loom, her dyes, her hearth, and the room with the window.
`cavern_drumHoles`: five sea caves side by side that the sea beats on, and over them a dry gallery where a child kept what was worth keeping.
`cavern_galleryOfHands`: three painted rooms, one behind the other. The walls have plain panels: the pictures are the owner's to make.
"""
import math

from mathutils import Matrix, Vector

import parts as P
from cave_parts import bowl, oil_lamp
from caves import mat
from furniture import bed, loom, stool
from underparts import (ahead, blank, candles, carved_steps, cup, deg, disc, fence, footprint, frame, ground, hang, jars, mark, panel, plank_leaf, pole, pool, root_walls, roots, rubbly, shelf, sky,
                        terrace, thing, view, wall_at, wet)

mound = ground('Mound', '6a5a46', '4d3f2f', 0.2)
shore = ground('Shore', '6b6a52', '5a4c38', 0.2)
hands = ground('Hands', '8a7558', '6e5a42', 0.2)


def bride(c):
    A, B, C_, D = (0.0, 9.6, -0.3), (8.0, 13.2, -0.3), (6.4, 21.6, -0.5), (-3.4, 20.0, -0.5)
    c.tunnel([(0, 0, 0), (0, 5.0, 0), A], 1.3, 2.5, 2.6)
    for a, r, h in ((A, 3.6, 3.3), (B, 2.7, 2.9), (C_, 2.9, 3.0), (D, 3.6, 3.2)):
        c.tunnel([a], r, h, 2.4)
    for a, b in ((A, B), (B, C_), (C_, D), (D, A)):  # round, and back to the loom
        c.tunnel([a, b], 1.05, 2.35, 2.5)
    c.carve(*mound())
    c.mouth(1.3, 2.5)
    wood = P.timber('#6b563f')
    # .. the root door, and her red shoes
    for s in (-1, 1):
        roots(c, [(s * 1.35, 5.0, -0.2), (s * 1.12, 4.95, 0.7), (s * 1.2, 5.05, 1.5), (s * 0.7, 5.0, 2.25), (-s * 0.2, 5.02, 2.45)], 0.17)
        roots(c, [(s * 1.4, 5.35, -0.1), (s * 1.3, 5.3, 1.1), (s * 0.9, 5.3, 2.1), (0, 5.3, 2.5)], 0.1, '#5a4a38')
    red = P.flat('#a3352b', scale=3)
    for s in (-1, 1):
        M = c.at(-0.62 + 0.16 * s, 5.9, -0.05, 180 + 6 * s)
        c.m.box((-0.05, -0.13, 0), (0.05, 0.12, 0.045), red, M=M)
        c.m.box((-0.05, 0.0, 0.045), (0.05, 0.12, 0.085), red, M=M)
        c.m.strut(M @ Vector((0, -0.12, 0.03)), M @ Vector((0, -0.17, 0.09)), 0.05, 0.03, red)
    thing(c, 'shoes', 0.1, 6.0, -0.06, -60)
    # .. the loom; its cloth goes over the beam and down into a basket
    x, y, z = A
    L = c.at(x + 0.5, y + 1.3, z, 0)
    loom(c, L)
    c.spots = [s for s in c.spots if s.get('act') != 'sit']
    cloth = [mat(m) for m in ('kitClothd8cdb2', 'kitClotha8864a', 'kitCloth7a3b34', 'kitCloth3f5873')]
    pts = [(0.6, 1.46), (0.85, 1.42), (1.0, 1.1), (1.05, 0.7), (1.12, 0.44), (1.2, 0.36)]
    for k, (p, q) in enumerate(zip(pts, pts[1:])):
        for w in (1, -1):
            v = [L @ Vector((e, b[0] + 0.004 * w, b[1])) for b in (p, q) for e in (-0.45, 0.45)]
            c.m.add(v, [(0, 1, 3, 2)], cloth[k % 4], smooth=False, hint=tuple(L.to_3x3() @ Vector((0, w, 0.2 * w))))
    B_ = L @ Matrix.Translation((0, 1.3, 0))
    c.m.lathe([(0, 0), (0.42, 0), (0.55, 0.42), (0.5, 0.42), (0.4, 0.06), (0, 0.05)], mat('flatb59a6a'), n=14, M=B_, smooth=False)
    for k in range(4):
        c.m.box((-0.33 + 0.03 * k, -0.3, 0.1 + 0.08 * k), (0.33 - 0.02 * k, 0.3, 0.175 + 0.08 * k), cloth[k], M=B_)
    c.solid(B_, (-0.5, -0.5, 0), (0.5, 0.5, 0.45))
    thing(c, 'loom', x - 1.0, y + 0.8, z, 110)
    mark(c, 'pegs', x + 0.5, y - 0.6, z, 180)
    for k in range(4):  # four pegs, for four threads
        p, f = wall_at(c, x, y, z, 158 + 9 * k)
        d = ahead(f)
        pole(c, p + Vector((0, 0, 1.5)) - d * 0.05, p + Vector((0, 0, 1.54)) + d * 0.16, 0.018, wood['Y'])
    # .. where she dyed: jars, hanks of wool, a pan
    x, y, z = B
    jars(c, [(x + 1.5, y - 1.2), (x + 1.9, y - 0.5), (x + 1.0, y - 1.8)], z, 0.8, ('#5a4a38', '#7a3226', '#8a5a3c'))
    M = Matrix.Translation((x + 1.3, y + 1.0, z))
    c.m.lathe([(0, 0.2), (0.35, 0.2), (0.5, 0.5), (0.44, 0.5), (0.3, 0.28), (0, 0.26)], mat('hoopIron'), n=14, M=M, smooth=False)
    c.m.lathe([(0.42, 0.44), (0, 0.44)], P.flat('#7a2f28', scale=3), n=14, M=M, hint=(0, 0, 1))
    for k in range(3):
        c.m.box((x + 1.3 + 0.34 * math.cos(k * 2.1) - 0.05, y + 1.0 + 0.34 * math.sin(k * 2.1) - 0.05, z), (x + 1.3 + 0.34 * math.cos(k * 2.1) + 0.05, y + 1.0 + 0.34 * math.sin(k * 2.1) + 0.05, z + 0.24), P.flat('#6f6a61'))
    c.cols.append([x + 0.85, y + 0.55, z, x + 1.75, y + 1.45, z + 0.5])
    roots(c, [(x - 1.6, y + 1.9, z + 1.9), (x - 0.4, y + 1.7, z + 1.95), (x + 0.9, y + 2.2, z + 1.9)], 0.06)
    for k, tone in enumerate(('#c9a24a', '#e0dccb', '#9b3a2f', '#5d7340', '#c9a24a')):
        u = x - 1.2 + 0.42 * k
        c.m.tube([((u - 0.06, y + 1.8, z + 1.95), 0.035), ((u - 0.08, y + 1.78, z + 1.5), 0.045), ((u, y + 1.78, z + 1.38), 0.045), ((u + 0.08, y + 1.78, z + 1.5), 0.045), ((u + 0.06, y + 1.8, z + 1.95), 0.035)], P.flat(tone, scale=6, depth=0.2), n=6)
    oil_lamp(c, x + 0.3, y - 2.2, z)
    c.light(x + 0.2, y - 0.8, z + 1.6, 6.5)
    # .. her hearth
    x, y, z = C_
    for k in range(9):
        a = k * math.tau / 9
        P.ball(c.m, (x + 1.1 + 0.42 * math.cos(a), y + 0.8 + 0.42 * math.sin(a), z + 0.06), 0.13, P.flat('#6f6a61'), n=7, squash=(1, 1, 0.8), rings=4)
    for k in range(5):
        P.ball(c.m, (x + 1.1 + 0.16 * math.cos(k * 2.4), y + 0.8 + 0.16 * math.sin(k * 2.4), z + 0.07), 0.08, mat('lanternPaperff8a3c'), n=6, rings=4)
    c.cols.append([x + 0.6, y + 0.3, z, x + 1.6, y + 1.3, z + 0.3])
    c.light(x + 0.7, y + 0.4, z + 0.9, 7.0)
    stool(c, c.at(x - 0.2, y + 1.2, z, 30), wood)
    jars(c, [(x + 0.2, y - 2.0), (x + 0.9, y - 1.9)], z, 0.6)
    # .. the inner room: leaves to lie on, two cups, and a window that gives on to roots
    x, y, z = D
    leaf = [P.flat(t, scale=7, depth=0.3) for t in ('#7a6a3a', '#8a5a34', '#66703c')]
    c.m.lathe([(1.15, 0), (1.05, 0.22), (0.7, 0.34), (0, 0.3)], leaf[0], n=16, M=Matrix.Translation((x - 1.6, y - 1.2, z)) @ Matrix.Diagonal((1, 0.72, 1, 1)), smooth=False)
    for k in range(34):
        a, r = k * 2.4, 0.2 + 0.95 * ((k * 7) % 11) / 11
        q = Vector((x - 1.6 + r * math.cos(a), y - 1.2 + 0.72 * r * math.sin(a), z + 0.33 - 0.12 * r))
        s = 0.12
        c.m.add([q + Vector((s * math.cos(a), s * math.sin(a), 0.02)), q + Vector((-s * 0.5 * math.sin(a), s * 0.5 * math.cos(a), 0.05)), q - Vector((s * math.cos(a), s * math.sin(a), 0)), q + Vector((s * 0.5 * math.sin(a), -s * 0.5 * math.cos(a), 0.05))], [(0, 1, 2, 3)], leaf[k % 3], smooth=False, hint=(0, 0, 1))
    c.cols.append([x - 2.5, y - 1.8, z, x - 0.7, y - 0.6, z + 0.3])
    p, f = panel(c, x, y, z, 150, 1.3, 0.05, 1.12, wood['X'], 0.3)
    M = c.at(p.x, p.y, z, f)
    q = M @ Vector((-0.25, 0.12, 1.17))
    cup(c, q.x, q.y, q.z, 'jarc4b08a')
    q = M @ Vector((0.22, 0.12, 1.17))
    cup(c, q.x, q.y, q.z, 'jarc4b08a')
    q = M @ Vector((0, -1.0, 0))
    thing(c, 'cups', q.x, q.y, z, f + 180)
    p, f = panel(c, x, y, z, 78, 1.5, 1.2, 0.85, P.flat('#2e241a', name='underEarth', scale=3, depth=0.3), 0.1)  # the window
    M = c.at(p.x, p.y, z, f)
    for a, b in (((-0.7, 0.92), (-0.72, 1.98)), ((-0.72, 1.98), (0.72, 2.0)), ((0.72, 2.0), (0.7, 0.92)), ((-0.8, 0.92), (0.8, 0.9))):
        pole(c, M @ Vector((a[0], -0.05, a[1])), M @ Vector((b[0], -0.05, b[1])), 0.06, wood['Z'], 7)
    c.m.box((-0.8, -0.3, 0.84), (0.8, 0.02, 0.92), wood['X'], M=M)
    for k in range(7):  # one of them has gone round a stone, and not through it
        u = -0.6 + 0.2 * k
        roots(c, [M @ Vector((u + (0.09 * math.sin(k + j) if k != 3 else (0, 0.02, 0.13, 0.1, 0)[j]), -0.015, 2.0 - 0.27 * j)) for j in range(5)], 0.035 + 0.01 * (k % 2), ('#7a6448', '#5f4d38')[k % 2], 5)
    P.ball(c.m, M @ Vector((-0.02, 0.0, 1.45)), 0.09, P.flat('#8d8678'), n=7, rings=4)
    c.m.lathe([(0.016, 0), (0.013, 0.028), (0, 0.03)], mat('kitBronze'), n=8, M=M @ Matrix.Translation((0.5, -0.17, 0.92)))
    q = M @ Vector((0, -1.0, 0))
    stool(c, c.at(q.x, q.y, z, f), wood)
    q = M @ Vector((0.75, -1.15, 0))
    mark(c, 'stool', q.x, q.y, z, f + 180)
    q = M @ Vector((-0.75, -1.0, 0))
    mark(c, 'roots', q.x, q.y, z, f + 180)
    mark(c, 'learn', x + 0.3, y + 0.2, z, f + 180)
    q = M @ Vector((1.15, -0.95, 0))
    thing(c, 'window', q.x, q.y, z, f + 160)
    oil_lamp(c, *(M @ Vector((-0.55, -0.17, 0.92))))
    c.light(x + 0.1, y + 1.4, z + 1.7, 7.0)
    for (x, y, z), n, k, skip in ((A, 13, 0, (270, 24, 108)), (B, 10, 2, (204, 101)), (C_, 10, 4, (281, 189)), (D, 13, 6, (288, 9, 78, 150))):
        root_walls(c, x, y, z, n, k, skip=skip, top=2.7)
    hang(c, -0.8, 9.0, -0.3, 8)
    view(c, 0.4, 8.0, -0.3, 180)


# -- the Drum Holes -------------------------------------------------------------------------------------------------------------

def drums(c):
    xs = (-15.0, -7.6, 0.0, 7.6, 15.0)
    up = 1.8
    c.tunnel([(0, 0, 0), (0, 12, -0.5)], 1.6, 2.7, 2.4)
    for k, x in enumerate(xs):  # five holes, each with the sea in it
        c.tunnel([(x, 15.0, -0.6), (x + 0.8 * math.sin(k * 2), 22, -0.9), (x, 32, -1.8)], 2.7 + 0.25 * (k % 2), 4.6, 2.2)
    c.tunnel([(-15.0, 14.6, -0.6), (15.0, 14.6, -0.6)], 1.5, 2.6, 2.4)
    c.tunnel([(15.0, 14.6, -0.6), (21.5, 14.4, -0.5)], 1.4, 2.6, 2.6)
    c.tunnel([(21.5, 14.0, -0.5), (21.5, 8.2, up)], 1.35, 2.7, 2.8)
    c.tunnel([(21.5, 7.6, up), (13.5, 6.2, up), (8.6, 6.0, up)], 1.55, 2.6, 2.6)     # the dry gallery, over the others' back
    c.tunnel([(7.4, 6.0, up)], 2.1, 2.7, 2.5)
    c.carve(*shore())
    c.mouth(1.6, 2.7)
    m = wet()
    carved_steps(c, (21.5, 13.4, -0.5), (21.5, 8.2, up), 2.1, m)
    for k, x in enumerate(xs):
        pool(c, x - 3.2, x + 3.2, 20.2, 33.5, -0.86)
        sky(c, x, 32.6, -2.6, 0, 8.4, 8.0, 10.0, 7.0)
        fence(c, [(x - 3.2, 21.4, -0.9), (x + 3.2, 21.4, -0.9)])
        c.rubble([(x + 2.2 * (-1) ** k, 20.6, -0.8)], 0.55)
        c.m.lathe([(1.2, 0.0), (1.4, 0.05), (1.65, 0.0)], P.flat('#c4d2d2', name='underFoam', scale=2, depth=0.2), n=16, M=Matrix.Translation((x - 0.7 * (-1) ** k, 21.6, -0.84)) @ Matrix.Diagonal((1.5, 0.45, 1, 1)), hint=(0, 0, 1))
        mark(c, f'hole{k + 1}', x, 18.6, -0.75, 180)
    thing(c, 'mouth', 0.4, 10.0, -0.4, 180)
    oil_lamp(c, -1.3, 13.4, -0.55)
    c.light(-0.6, 13.6, 0.9, 6.5)
    # .. the dry gallery: a ledge the spray never reaches, a hole with a stone set before it, nine small hands
    q, f = panel(c, 14.0, 6.3, up, 90, 3.0, 1.1, 0.55, P.flat('#807c62', name='underShoreFace', scale=1.2, depth=0.14), 0.1)
    blank(c, 'nine small red hands in a row, by size (Drum Holes, the dry gallery)', q.x, q.y, up + 1.1, f, 2.5, 0.75)
    thing(c, 'hands', q.x, q.y - 1.2, up, 180)
    x, y = 7.4, 6.0
    p, f = wall_at(c, x, y, up, 180, 0.9)
    M = c.at(p.x, p.y, up, f)
    c.m.lathe([(0.27, 0), (0.24, -0.05), (0, -0.06)], mat('slitDark'), n=11, M=M @ Matrix.Translation((0, -0.12, 0.95)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    N = M @ Matrix.Translation((0.08, -0.17, 0.62)) @ Matrix.Rotation(deg(9), 4, 'X')
    c.m.lathe([(0, 0), (0.33, 0), (0.36, 0.04), (0.33, 0.08), (0, 0.08)], P.flat('#8d8a72', name='underFlatStone', scale=2), n=9, M=N @ Matrix.Translation((0, 0, 0.33)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), smooth=False)
    c.m.box((-0.55, -0.42, 0), (0.6, 0.1, 0.62), P.flat('#6b6a52', name='underShoreLedge', scale=2), M=M)
    c.solid(M, (-0.5, -0.4, 0), (0.55, 0.1, 1.0))
    for k in range(5):  # shells along the ledge, and the stones that did not fit
        q = M @ Vector((-0.42 + 0.18 * k, -0.3, 0.64))
        P.ball(c.m, q, 0.045, P.flat(('#d8cdb8', '#c9a59a', '#b3a48c')[k % 3]), n=7, squash=(1, 0.8, 0.6), rings=4)
    for k in range(3):
        c.m.lathe([(0, 0), (0.24 + 0.05 * k, 0), (0.22 + 0.05 * k, 0.07), (0, 0.08)], P.flat('#7a775f'), n=7 + k, M=Matrix.Translation((x - 0.7 + 0.5 * k, y - 1.35 + 0.1 * k, up)), smooth=False)
    q = M @ Vector((0, -1.25, 0))
    thing(c, 'hoard', q.x, q.y, up, f + 180)
    terrace(c, 18.0, 5.9, up, 2.2, 0.9, 0.42, m, turn=0)
    mark(c, 'ledge', 18.0, 7.0, up, 0, 'thing')
    for x_, y_ in ((8.6, 7.4), (16.6, 8.2)):
        oil_lamp(c, x_, y_, up)
        c.light(x_, y_ - 0.7, up + 1.6, 6.5)
    c.light(21.5, 11.6, 2.2, 6.0)
    c.light(20.6, 14.4, 1.2, 5.0)
    view(c, 11.5, 6.2, up, 90)
    view(c, -9, 14.6, -0.6, 90)


# -- the Gallery of Hands ---------------------------------------------------------------------------------------------------------

def gallery(c):
    A, B, D = (0.0, 20.0, -0.6), (-6.0, 47.0, -1.4), (3.0, 75.0, -2.0)
    c.tunnel([(0, 0, 0), (0, 8, -0.2), A], 1.5, 2.6, 2.4)
    c.tunnel([A, (3.4, 31, -0.9), (-1.6, 39, -1.2), B], 1.5, 2.6, 2.4)
    c.tunnel([B, (-7.0, 57, -1.6), (0.6, 65, -1.8), D], 1.5, 2.6, 2.4)
    for p, r, h in ((A, 5.0, 4.4), (B, 5.4, 4.8), (D, 5.6, 4.6)):
        c.tunnel([p], r, h, 2.5)
    c.carve(*hands())
    c.mouth(1.5, 2.6)
    face = P.flat('#a08a68', name='underPaintFace', scale=1.1, depth=0.12)

    def wall(p, turn, w, h, low, name):
        q, f = panel(c, *p, turn, w + 0.4, h + 0.3, low - 0.15, face, 0.05)
        blank(c, name, q.x, q.y, p[2] + low + h / 2, f, w, h)
        return q, f
    wall(A, 0, 4.2, 1.9, 0.6, 'a tusker lowering her head, on a bulge of the rock (Gallery of Hands, first room, right)')
    wall(A, 180, 4.2, 1.9, 0.6, 'the tusker charging (Gallery of Hands, first room, left)')
    wall(B, 0, 4.4, 1.9, 0.6, 'a tiger lying along a crack (Gallery of Hands, middle room)')
    wall(B, 180, 4.0, 1.9, 0.6, 'beasts of the Wilds going one way (Gallery of Hands, middle room, left)')
    wall(D, 0, 5.0, 1.5, 0.8, 'eleven people as thin as twigs lying in a row, watching (Gallery of Hands, last room)')
    q, f = wall(D, 118, 1.5, 0.9, 0.35, 'a fawn in white clay, two small buds with a lick of red, one hand beside it and room for another (Gallery of Hands, last room)')
    M = c.at(q.x, q.y, D[2], f)
    mark(c, 'fawn', *(M @ Vector((0, -1.1, 0))), f + 180, 'thing')
    N = M @ Matrix.Translation((1.35, -0.55, 0))  # a hollow of the rock with some of the red left
    c.m.lathe([(0.36, 0), (0.3, 0.26), (0.17, 0.3), (0.1, 0.22), (0, 0.2)], face, n=11, M=N, smooth=False)
    c.m.lathe([(0.13, 0.25), (0, 0.24)], P.flat('#9b3a2f', scale=4), n=11, M=N, hint=(0, 0, 1))
    c.solid(N, (-0.25, -0.25, 0), (0.25, 0.25, 0.3))
    mark(c, 'room1', A[0], A[1] - 0.4, A[2], 90)
    mark(c, 'room2', B[0], B[1] - 0.6, B[2], 90)
    mark(c, 'room3', D[0], D[1] - 0.6, D[2], 90)
    thing(c, 'walls', A[0] - 1.2, A[1] + 1.2, A[2], -90)
    mark(c, 'floor', B[0] - 0.8, B[1] + 1.6, B[2], 0, 'thing')
    disc(c, B[0], B[1], B[2] + 0.03, 3.4, P.flat('#7a644a', name='underTrodden', scale=1.6, depth=0.12))
    for k in range(9):  # two people walking, and one small one who jumped
        footprint(c, B[0] - 2.2 + 0.52 * k, B[1] - 0.5 + 0.12 * (-1) ** k, B[2] + 0.03, -90, 1.25)
    for k, u in enumerate((0, 0.34, 0.7, 1.05, 2.5, 2.8)):
        footprint(c, B[0] - 1.9 + u, B[1] + 0.35 + 0.07 * (-1) ** k, B[2] + 0.03, -90, 0.75)
    # .. no lamp but what is brought; three small ones left by somebody, that can be put out
    for k, (x, y, z) in enumerate((A, B, D)):
        oil_lamp(c, x + 0.4, y + 2.4, z)
        c.light(x + 0.2, y + 0.9, z + 1.2, 8.5)
        c.lights[-1]['id'] = f'lamp{k + 1}'
    for x, y, z in ((2.6, 30, 0.6), (-6.4, 57, 0.0)):
        c.light(x, y, z, 5.0)
        c.lights[-1]['id'] = 'dim'
    c.spikes(7, (0, 20, -0.6, 4.0), 0.7, up=0)
    c.rubble([(3.0, 23.4, -0.6), (-9.6, 50.4, -1.4), (6.6, 78.4, -2.0)], 0.5)
    for p in (A, B, D):
        view(c, p[0], p[1] - 3.6, p[2], 180)


PLANS = {'barrowOfTheWoodsBride': (rubbly('Mound', '77654d')(bride), 'cavern_barrowOfTheWoodsBride', 0.24),
         'drumHoles': (rubbly('Shore', '7b795e')(drums), 'cavern_drumHoles', 0.34),
         'galleryOfHands': (rubbly('Hands', '927d60')(gallery), 'cavern_galleryOfHands', 0.34)}
