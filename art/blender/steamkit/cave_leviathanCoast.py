"""The Leviathan Coast under the ground and under the sea (undergrounds.py).

`cavern_thirdTideCave`: a cave that is only there at the third low water, its floor climbing to a cradle of whalebone.
`cavern_streetBehindTheGate`: down a rope from a diver's boat to the gate, and behind it a street of nine houses with their lamps lit. One walks
there; nobody swims in this game.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P
from cave_parts import bowl
from caves import mat
from furniture import cabinet, stove, table
from underparts import (ahead, bench, chair, deep, disc, drowned_house, fence, fish, flowers, ground, ladder_in, mark, pole, rope, rubbly, scribble, shell, street_lamp, strokes, thing, view, weed)

tide = ground('Tide', '526469', '5c5b50', 0.26)
sea = deep('Sea', '6a6856', '17353c')


def rib_bone(c, pts, r, m):
    k = len(pts) - 1
    c.m.tube([(Vector(p), r * (1 - 0.55 * i / k)) for i, p in enumerate(pts)], m, n=6, cap_start=True, cap_end=True, side_ref=(0.21, 0.35, 0.9))


def cradle_cave(c):
    way = [(0, 0, 0), (0, 9, 0.1), (3.0, 20, 0.5), (0.5, 33, 1.2), (-3.5, 45, 2.1), (-2.0, 58, 3.2), (0, 68, 4.0)]
    c.tunnel(way, 1.9, 3.0, 2.2)
    c.tunnel([(2.2, 24, 0.7)], 3.0, 3.8, 2.2)
    c.tunnel([(-2.8, 47, 2.2)], 3.2, 4.2, 2.2)
    c.tunnel([(0, 72.5, 4.0)], 5.0, 5.6, 2.2)
    c.carve(*tide())
    c.mouth(1.9, 3.0)
    water = mat('pondWater')
    for x, y, z, r in ((0.6, 7.4, 0.12, 1.1), (2.0, 15.6, 0.36, 0.9), (3.2, 24.6, 0.74, 1.6), (0.2, 34.6, 1.34, 0.8), (-3.6, 47.6, 2.26, 1.2)):
        disc(c, x, y, z + 0.02, r, water, 13)
    for k in range(26):  # what the sea left on its way out
        t = (k + 0.5) / 26 * (len(way) - 2)
        a, b = Vector(way[int(t)]), Vector(way[int(t) + 1])
        p = a.lerp(b, t - int(t))
        s = (-1) ** k
        if k % 3 == 0:
            weed(c, p.x + s * 1.35, p.y, p.z, 0.45, 4, k, 0.25)
        else:
            shell(c, p.x + s * 1.2, p.y, p.z + 0.02, 0.07 + 0.02 * (k % 4), ('#d8cdb8', '#c9a59a', '#a8b0a4')[k % 3], 40 * k, 25)
    c.rubble([(4.4, 26.4, 0.7), (-5.2, 45.6, 2.2), (3.2, 70.0, 4.0)], 0.6)
    # .. a cradle of whalebone, lashed with a harpooner's knot, and in it every small bone in its place
    x, y, z = 0.0, 73.2, 4.0
    whale, bone, cord = P.flat('#cfc8b4', name='underWhalebone', scale=2, depth=0.16), P.flat('#e4dfd0', name='underSmallBone', scale=3), mat('flatb59a6a')
    long = 3.4
    for s in (-1, 1):  # two long jaws for its sides, on curved feet
        rib_bone(c, [(x + s * 0.62, y - long / 2 - 0.35, z + 1.25), (x + s * 0.78, y - long / 4, z + 0.98), (x + s * 0.82, y, z + 0.92), (x + s * 0.78, y + long / 4, z + 0.98), (x + s * 0.55, y + long / 2 + 0.3, z + 1.2)], 0.1, whale)
    for k in range(9):
        v = y - long / 2 + long * k / 8
        w = 0.76 - 0.12 * abs(k - 4) / 4
        rib_bone(c, [(x + w * math.cos(math.pi * (1 + j / 8)), v, z + 1.02 + 0.6 * math.sin(math.pi * (1 + j / 8))) for j in range(9)], 0.045, whale)
        for s in (-1, 1):
            c.m.lathe([(0.06, -0.03), (0.075, 0), (0.06, 0.03)], cord, n=7, M=Matrix.Translation((x + s * w, v, z + 1.0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    for v in (y - 1.25, y + 1.25):
        rib_bone(c, [(x - 1.15, v, z + 0.22), (x - 0.7, v, z + 0.05), (x, v, z + 0.02), (x + 0.7, v, z + 0.05), (x + 1.15, v, z + 0.22)], 0.09, whale)
        for s in (-1, 1):
            pole(c, (x + s * 0.5, v, z + 0.05), (x + s * 0.6, v, z + 0.6), 0.055, whale, 6)
    c.cols.append([x - 0.85, y - 1.95, z, x + 0.85, y + 1.95, z + 1.2])
    spine = [Vector((x + 0.1 * math.sin(k * 0.45), y - 1.25 + 0.155 * k, z + 0.56 + 0.03 * math.sin(k * 0.4))) for k in range(18)]
    for k, p in enumerate(spine):
        q = 1 - 0.045 * k
        P.ball(c.m, p, 0.055 * q, bone, n=6, rings=4)
        if 2 < k < 12:
            for s in (-1, 1):
                rib_bone(c, [p, p + Vector((s * 0.16 * q, 0.02, 0.1)), p + Vector((s * 0.27 * q, 0.05, 0.02)), p + Vector((s * 0.25 * q, 0.07, -0.08))], 0.014, bone)
    P.ball(c.m, spine[0] + Vector((0, -0.24, 0.05)), 0.17, bone, n=10, squash=(0.8, 1.5, 0.7), rings=6)
    for s in (-1, 1):
        P.ball(c.m, spine[0] + Vector((s * 0.09, -0.24, 0.13)), 0.035, mat('slitDark'), n=6, rings=4)
        rib_bone(c, [spine[3], spine[3] + Vector((s * 0.3, 0.02, 0.02)), spine[3] + Vector((s * 0.5, 0.22, 0.0))], 0.03, bone)   # its fins
        rib_bone(c, [spine[17], spine[17] + Vector((s * 0.1, 0.12, 0.02)), spine[17] + Vector((s * 0.26, 0.2, 0.06))], 0.02, bone)
    for k, (u, v) in enumerate(((-0.35, -0.5), (0.36, 0.1), (-0.3, 0.75), (0.2, 1.1))):  # flowers from this morning, and nothing over the eyes
        flowers(c, x + u, y + v, z + 0.62, 5, ('flate6dfcd', 'flatd8cdb2')[k % 2], 0.12, 0.2)
    c.m.strut((x + 0.4, y + 0.05, z + 0.86), (x + 0.5, y + 0.18, z + 0.87), 0.008, 0.004, P.flat('#5f7a44', scale=5))
    thing(c, 'cradle', x - 1.7, y - 0.5, z, 90)
    mark(c, 'cradle', x, y - 2.8, z, 180)
    mark(c, 'flowers', x + 1.6, y + 0.2, z, -90)
    mark(c, 'mouth', 0, 5.6, 0.05, 180)
    bench(c, x - 2.2, y + 1.5, z, 60, 1.2, m=P.flat('#5f6c6e', name='underTideStone', scale=1.6, depth=0.16))
    for px, py, pz, r in ((1.6, 14, 1.8, 8.0), (2.4, 25, 2.8, 8.0), (-1.0, 38, 3.0, 7.5), (-3, 48, 4.4, 8.0), (-1.6, 60, 5.0, 7.5)):
        c.light(px, py, pz, r, day=True)
        c.lights[-1]['id'] = 'dim'
    c.light(0.4, 71.0, 7.2, 10.0, day=True)
    c.light(0.0, 75.4, 6.4, 7.0, day=True)
    c.spikes(6, (0, 72.5, 4.0, 4.0), 0.8, up=0)
    view(c, -1.8, 62, 3.5, 185)
    view(c, 1.7, 71.4, 4.0, 140)


# -- the Street behind the Gate ------------------------------------------------------------------------------------------------------

def street(c):
    ends = 62.0
    c.tunnel([(0, 0.95, 0), (0, 5, 0)], 1.8, 3.4, 2.4)
    c.tunnel([(0, 5, 0), (0, 10, 0)], 6.0, 6.0, 2.4)
    c.tunnel([(0, 17, 0), (0, ends - 9, 0)], 11.4, 10.0, 3.0)
    c.shaft(0, 1.55, 2.6, 15.0, 1.3)
    c.carve(*sea())
    ladder_in(c, 15.0, reach=11.0)
    P.stone(0.5, 0.2, hexcol='#8a6a58')
    wd, wood = P.timber('#4a4238'), P.timber('#6a5c48')
    # .. the drowned gate, its leaves pushed back
    st = P.flat('#7d8b88', name='underGateStone', scale=1.4, depth=0.16)
    for s in (-1, 1):
        c.m.box((s * 1.95 - 0.35, 8.7, 0), (s * 1.95 + 0.35, 9.5, 3.4), st)
        c.cols.append([s * 1.95 - 0.35, 8.7, 0, s * 1.95 + 0.35, 9.5, 3.4])
        M = Matrix.Translation((s * 1.55, 9.45, 0)) @ kit.rot_z(90 - 12 * s)
        for k in range(5):
            a, b = 0.03 + 0.29 * k, 0.29 * (k + 1)
            c.m.box((a, -0.04, 0.05), (b, 0.04, 2.7), wd['Z'], M=M)
        for h in (0.6, 2.0):
            c.m.box((0.02, -0.07, h), (1.44, 0.07, h + 0.12), mat('hoopIron'), M=M)
        c.solid(M, (0, -0.07, 0), (1.45, 0.07, 2.7))
        c.m.box((s * 3.9 - 1.6, 8.85, 0), (s * 3.9 + 1.6, 9.35, 2.0), st)
        c.cols.append([s * 3.9 - 1.6, 8.85, 0, s * 3.9 + 1.6, 9.35, 2.0])
    c.m.box((-2.7, 8.6, 3.0), (2.7, 9.6, 3.5), st)
    c.m.taper((0, 9.1), 3.5, 4.5, (6.4, 2.2), (4.6, 0.25), P.flat('#46565a', name='underTile46565a', scale=3, depth=0.2, bands=True))
    c.m.box((-0.8, 8.56, 3.08), (0.8, 8.62, 3.42), P.timber(P.WOOD_DARK)['X'])
    mark(c, 'gate', 0, 7.0, 0, 180, 'thing')
    pave = P.flat('#77796a', name='underPavingSea', scale=1.6, depth=0.16)
    for k in range(45):
        c.m.taper((0.7 * math.sin(k * 2.3), 10.4 + 1.05 * k), -0.05, 0.025, (1.2 + 0.3 * (k % 3), 0.95), (1.1 + 0.3 * (k % 3), 0.85), pave)
    # .. nine houses, their doors shut, their flower pots very well kept, and nine lamps
    W, D = 7.0, 6.6
    frames, tones = {}, ('#8d8c7c', '#828a80', '#94897a')
    for k in range(9):
        s, y = (-1 if k % 2 == 0 else 1), 15.0 + 4.7 * k
        n = k + 1
        x = s * (3.5 + D / 2)
        M = frames[n] = drowned_house(c, x, y, 0, 90 if s < 0 else -90, W, D, 2.7, door=(-0.9, 0.9, 0.0)[k % 3] if n not in (3, 7) else 0.0, open_=n in (3, 7), wall=tones[k % 3], lit=True, inner=n in (3, 7))
        if n < 9:
            q = M @ Vector((1.9 if n != 3 else 2.4, -D / 2 - 0.75, 0))
            street_lamp(c, q.x, q.y, 0, 9.0, f'lamp{n}')
        for u in (-2.9, 2.9, -2.35):  # pots
            q = M @ Vector((u, -D / 2 - 0.35, 0))
            c.m.lathe([(0, 0), (0.12, 0), (0.17, 0.24), (0.14, 0.24), (0, 0.18)], P.flat('#8a5a48', name='underPot', scale=3), n=9, M=Matrix.Translation(q), smooth=False)
            weed(c, q.x, q.y, 0.2, 0.7 + 0.2 * (k % 3), 4, k, 0.12)
    street_lamp(c, 1.1, 57.0, 0, 11.0, 'lamp9')
    c.m.box((-3.6, 58.6, 0), (3.6, 58.95, 2.3), P.flat('#94897a', name='underPlaster94897a', scale=1.3, depth=0.16))  # a garden wall under the last lamp
    c.m.taper((0, 58.77), 2.3, 2.55, (7.5, 0.8), (7.3, 0.12), P.flat('#46565a', name='underTile46565a', scale=3, depth=0.2, bands=True))
    c.cols.append([-3.6, 58.6, 0, 3.6, 58.95, 2.4])
    bench(c, -1.4, 58.2, 0, 0, 1.6)
    thing(c, 'lamp9', 0.2, 57.4, 0, 180)
    mark(c, 'lamp9', 0.0, 56.2, 0, 180)
    leaf = P.flat('#8a7a4a', scale=5)
    c.m.add([(0.3, 57.2, 1.75), (0.36, 57.28, 1.78), (0.42, 57.36, 1.74), (0.33, 57.32, 1.72)], [(0, 1, 2, 3)], leaf, smooth=False, hint=(0, 0, 1))
    c.m.add([(0.3, 57.2, 1.748), (0.36, 57.28, 1.778), (0.42, 57.36, 1.738), (0.33, 57.32, 1.718)], [(0, 1, 2, 3)], leaf, smooth=False, hint=(0, 0, -1))
    q = frames[1] @ Vector((1.5, -D / 2 - 1.6, 0))
    mark(c, 'lamp1', q.x, q.y, 0, -90)
    # .. the third house: a hall with shoes in it, toes to the wall; behind it a room and a table laid for five
    M = frames[3]
    pl = P.flat('#a19a86', name='underInnerWall', scale=1.3, depth=0.12)
    f0 = -D / 2 + 2.5
    for lo, hi in (((-W / 2 + 0.16, f0, 0), (-1.6, f0 + 0.12, 2.6)), ((-0.35, f0, 0), (W / 2 - 0.16, f0 + 0.12, 2.6)), ((-1.6, f0, 2.05), (-0.35, f0 + 0.12, 2.6))):
        c.m.box(lo, hi, pl, M=M, skip=('bottom', 'top'))
        c.solid(M, lo, hi)
    for u in (-1.64, -0.31):
        c.m.box((u - 0.07, f0 - 0.04, 0), (u + 0.07, f0 + 0.16, 2.12), wd['Z'], M=M)
    c.m.box((-1.8, f0 - 0.04, 2.05), (-0.15, f0 + 0.16, 2.2), wd['X'], M=M)
    pairs = (('flat3a342c', 1.2), ('kitCloth3f5873', 1.05), ('kitCloth7a3b34', 0.8), ('flat6f5a42', 0.65))
    for k, u in enumerate((0.3, 0.7, 1.1, 1.9)):  # there is a gap in the row
        m, s = pairs[k]
        for e in (-0.075, 0.075):
            N = M @ Matrix.Translation((u + e * s, f0 - 0.2, 0.0)) @ kit.rot_z(180)
            c.m.box((-0.045 * s, -0.13 * s, 0), (0.045 * s, 0.12 * s, 0.045 * s), mat(m), M=N)
            c.m.box((-0.045 * s, 0.0, 0.045 * s), (0.045 * s, 0.12 * s, 0.09 * s), mat(m), M=N)
    q = M @ Vector((0.4, -D / 2 + 1.3, 0))
    mark(c, 'house3', q.x, q.y, 0, -90)
    q = M @ Vector((-0.95, -D / 2, 1.0))  # three marks beside the door, each at a height, and a name at each
    for k, h in enumerate((0.78, 0.98, 1.17)):
        c.m.box((-1.12, -D / 2 - 0.012, h), (-0.84, -D / 2 + 0.01, h + 0.012), mat('flat3a342c'), M=M)
        w = M @ Vector((-1.28, -D / 2, h + 0.05))
        scribble(c, w.x, w.y, w.z, 90, 0.18, 1, size=0.05, line=0.1)
    q = M @ Vector((-1.0, -D / 2 - 1.1, 0))
    thing(c, 'house3', q.x, q.y, 0, -90)
    T = M @ Matrix.Translation((0.2, 1.55, 0))
    table(c, T, w=1.7, d=1.0, only=())
    for k, (u, v) in enumerate(((-0.55, -0.32), (0.05, -0.32), (-0.55, 0.32), (0.05, 0.32), (0.66, 0.0))):
        w = T @ Vector((u, v, 0.762))
        bowl(c, w.x, w.y, w.z, 0.09, 'jarc4b08a' if k < 4 else 'flate6dfcd')
        N = T @ Matrix.Translation((u if k < 4 else 1.35, (0.85 if v > 0 else -0.85) if k < 4 else 0.12, 0)) @ kit.rot_z(0 if v > 0 else 180 if v < 0 else -78)
        c.m.box((-0.2, -0.18, 0.38), (0.2, 0.18, 0.43), wood['X'], M=N)
        c.m.box((-0.2, 0.14, 0.43), (0.2, 0.18, 0.9), wood['X'], M=N)
        for a in (-0.17, 0.17):
            for b in (-0.15, 0.15):
                c.m.box((a - 0.02, b - 0.02, 0), (a + 0.02, b + 0.02, 0.38), wood['Z'], M=N, skip=('bottom', 'top'))
        c.solid(N, (-0.2, -0.18, 0), (0.2, 0.18, 0.8))
    w = T @ Vector((1.9, -0.7, 0))
    mark(c, 'table', w.x, w.y, 0, 90)
    w = M @ Vector((0.6, 0.4, 0))
    c.light(w.x, w.y, 2.0, 7.0)
    w = M @ Vector((0.6, -2.2, 0))
    c.light(w.x, w.y, 1.9, 5.0, day=True)
    # .. the seventh: a kitchen, something still hanging over the hearth, a calendar, a cupboard
    M = frames[7]
    stove(c, M @ Matrix.Translation((-1.5, 2.65, 0)))
    pole(c, M @ Vector((-1.5, 2.6, 2.6)), M @ Vector((-1.5, 2.6, 1.7)), 0.012, mat('hoopIron'), 5)
    c.m.lathe([(0, 0), (0.12, 0.02), (0.18, 0.14), (0.15, 0.26), (0.17, 0.28)], mat('hoopIron'), n=11, M=M @ Matrix.Translation((-1.5, 2.6, 1.42)))
    K = M @ Matrix.Translation((1.5, D / 2 - 0.16, 0))  # one leaf for every day; the last torn half way off
    c.m.box((-0.24, -0.05, 1.2), (0.24, 0, 1.85), P.timber(P.WOOD_DARK)['X'], M=K)
    c.m.box((-0.18, -0.075, 1.25), (0.18, -0.05, 1.68), mat('flate6dcc6'), M=K)
    c.m.add([K @ Vector(p) for p in ((-0.18, -0.08, 1.68), (0.0, -0.08, 1.68), (0.12, -0.13, 1.36), (-0.12, -0.16, 1.27))], [(0, 1, 2, 3)], mat('flatd8cdb2'), smooth=False, hint=tuple(ahead(90)))
    w = K @ Vector((0.05, -0.076, 1.6))
    scribble(c, w.x, w.y, w.z, 90, 0.26, 2, size=0.05, line=0.09)
    w = K @ Vector((0, -1.0, 0))
    mark(c, 'calendar', w.x, w.y, 0, -90)
    cabinet(c, M @ Matrix.Translation((W / 2 - 0.45, 0.6, 0)) @ kit.rot_z(-90))
    w = M @ Vector((W / 2 - 1.6, 0.6, 0))
    thing(c, 'cupboard', w.x, w.y, 0, 180)
    w = M @ Vector((0.0, -1.9, 0))
    mark(c, 'house7', w.x, w.y, 0, -90)
    T = M @ Matrix.Translation((-0.3, 0.4, 0))
    table(c, T, w=1.3, d=0.75, only=())
    w = M @ Vector((0.2, 0.2, 0))
    c.light(w.x, w.y, 2.0, 7.5)
    c.spots = [s for s in c.spots if s.get('id') or s['act'] in ('arrive', 'leave')]
    q = frames[3] @ Vector((-1.6, -0.4, 0))
    view(c, q.x, q.y, 0, -120)
    # .. small fish that keep to the left, weed, and the dark
    q = frames[3] @ Vector((3.2, -D / 2 - 1.2, 0))
    for k in range(15):
        fish(c, -2.6 + 0.22 * (k % 4), 28.3 + 0.38 * k - 0.1 * (k % 3), 1.7 + 0.2 * (k % 5), 180, 0.18 + 0.03 * (k % 3), ('#8a9a9c', '#a39a7c')[k % 2])
    for k in range(30):
        s = 1 if k % 2 else -1
        weed(c, s * (10.2 + 0.7 * math.sin(k * 1.7)), 13.0 + 1.5 * k, 0, 1.6 + 1.8 * ((k * 5) % 9) / 9, 5, k)
    for x, y in ((-4.2, 6.4), (4.4, 7.2), (-3.0, 4.0), (5.0, 60.0), (-5.4, 59.4), (0.6, 60.6)):
        weed(c, x, y, 0, 1.8, 6, round(y))
    c.rubble([(-4.6, 5.4, 0), (4.8, 10.6, 0)], 0.6)
    for y in (20, 33, 46):
        c.light(0, y, 6.0, 13.0, day=True)
        c.lights[-1]['id'] = 'sea'
    c.light(0, 7.0, 3.2, 9.0, day=True)
    view(c, 0, 12.0, 0, 180)
    view(c, 0, 40.0, 0, 180)
    view(c, 0, 50.0, 0, 0)


PLANS = {'thirdTideCave': (rubbly('Tide', '5f7276')(cradle_cave), 'cavern_thirdTideCave', 0.36),
         'streetBehindTheGate': (rubbly('Sea', '5f6c66')(street), 'cavern_streetBehindTheGate', 0.3)}
