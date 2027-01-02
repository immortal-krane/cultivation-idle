"""The Mirage Sands under the ground (undergrounds.py).

`cavern_yongsha`: the first stage of the buried city. Down a wind tower's stair to where the lamp keepers live, along the First Street to its
gate, then down to the Second Street, which one walks in the dark by a rail, and back up by the mint's stair. The city goes on behind its doors.
`cavern_coolCellar`: twenty steps down to the room of the two tables, and nine rooms to sleep the noon away in.
`cavern_sandReadersTower`: three floors of the tower, one under the other: the map floor, the library, the cellar.
`cavern_waterUnderTheSand`: 150 m of the two kilometres of water tunnel, as a round: the shaft, the shrine, the fall of roof and the gauge room.
"""
import math

from mathutils import Matrix, Vector

import caverns
import country as C
import parts as P
from cave_parts import I, bowl, box, flight, hew, oil_lamp
from caves import bigjar, mat
from furniture import books, chest, stool, table, tea_things
from underparts import (bench, blank, book, chair, crate, crowd, cup, door_in, frame, ground, hang, hoop, hoops, jars, ladder_in, mark, pallet, person, plank_leaf, pole, pool, rib,
                        rope, rubbly, sacks, sconce, scribble, scroll, sheet, shelf, sluice_gate, statue, stream, thing, vault, view)

sand = ground('Sand', 'b08d56', '9c7c4c', 0.14)
CLAY = '#a67a52'


def clay():
    return P.flat(CLAY, name='underClay', scale=2.0, depth=0.12)


def front(c, x, y, z, face, w=4.2, h=3.4, tone='#c9ab78', door=0, shut=True, window=1, awning=None):
    """A house's front on the street's wall: plaster, a door with its worn step, a window with bars, an awning's poles."""
    M, wood = c.at(x, y, z, face), P.timber('#6b4f38')
    c.m.box((-w / 2, -0.12, 0), (w / 2, 0.02, h), P.flat(tone, scale=1.6), M=M, skip=('bottom',))
    c.m.box((-w / 2 - 0.05, -0.2, h), (w / 2 + 0.05, 0.02, h + 0.18), P.flat('#a88a5e'), M=M)
    d = door * w * 0.24
    c.m.box((d - 0.56, -0.14, 0.12), (d + 0.56, -0.1, 2.2), mat('slitDark'), M=M)
    for a, b in ((d - 0.68, d - 0.56), (d + 0.56, d + 0.68)):
        c.m.box((a, -0.24, 0), (b, -0.02, 2.2), wood['Z'], M=M)
    c.m.box((d - 0.74, -0.26, 2.2), (d + 0.74, -0.02, 2.36), wood['X'], M=M)
    if shut:
        for k in range(4):
            c.m.box((d - 0.55 + 0.275 * k + 0.008, -0.19, 0.13), (d - 0.275 + 0.275 * k - 0.008, -0.14, 2.18), wood['Z'], M=M)
        c.m.box((d - 0.52, -0.21, 1.0), (d + 0.52, -0.18, 1.1), wood['X'], M=M)
    c.m.box((d - 0.8, -0.55, 0), (d - 0.3, -0.1, 0.16), P.flat('#a88a5e'), M=M)  # the step, worn in the middle
    c.m.box((d - 0.3, -0.53, 0), (d + 0.3, -0.1, 0.12), P.flat('#a88a5e'), M=M)
    c.m.box((d + 0.3, -0.55, 0), (d + 0.8, -0.1, 0.16), P.flat('#a88a5e'), M=M)
    if window:
        u = -window * w * 0.26 if door else w * 0.3 * window
        c.m.box((u - 0.42, -0.14, 1.15), (u + 0.42, -0.1, 1.95), mat('slitDark'), M=M)
        for k in range(5):
            c.m.box((u - 0.36 + 0.18 * k - 0.02, -0.17, 1.15), (u - 0.36 + 0.18 * k + 0.02, -0.13, 1.95), wood['Z'], M=M)
        c.m.box((u - 0.5, -0.19, 1.07), (u + 0.5, -0.02, 1.15), wood['X'], M=M)
        c.m.box((u - 0.5, -0.19, 1.95), (u + 0.5, -0.02, 2.03), wood['X'], M=M)
    if awning:
        a = [M @ Vector(p) for p in ((-w * 0.42, -0.12, 2.95), (w * 0.42, -0.12, 2.95), (w * 0.42, -1.35, 2.5), (-w * 0.42, -1.35, 2.5))]
        c.m.add(a, [(0, 1, 2, 3)], mat(awning), smooth=False, hint=(0, 0, 1))
        c.m.add([p - Vector((0, 0, 0.012)) for p in a], [(0, 1, 2, 3)], mat(awning), smooth=False, hint=(0, 0, -1))
        for p in a[2:]:
            q = M @ Vector((-w * 0.42 if p is a[3] else w * 0.42, -0.12, 2.35))
            pole(c, q, p, 0.03, wood['Y'])
    return M, d


def lamp_post(c, name, x, y, z, face, reach=8.0):
    """A street lamp in its niche of clay, shoulder high; its light is named so that the game can start it off."""
    M = c.at(x, y, z, face)
    c.m.box((-0.24, -0.3, 1.15), (0.24, 0.02, 1.27), clay(), M=M)
    c.m.box((-0.24, -0.3, 1.27), (-0.17, 0.02, 1.7), clay(), M=M)
    c.m.box((0.17, -0.3, 1.27), (0.24, 0.02, 1.7), clay(), M=M)
    c.m.box((-0.28, -0.34, 1.7), (0.28, 0.02, 1.8), clay(), M=M)
    c.m.box((-0.15, -0.26, 0.2), (0.15, 0.02, 1.15), clay(), M=M)
    c.solid(M, (-0.24, -0.3, 0), (0.24, 0.02, 1.8))
    q = M @ Vector((0, -0.16, 1.27))
    oil_lamp(c, q.x, q.y, q.z)
    q = M @ Vector((0, -0.7, 1.75))
    c.light(q.x, q.y, q.z, reach)
    c.lights[-1]['id'] = name


def yongsha(c):
    A, S2 = -5.0, -10.0
    lane, n = 5.8, 5
    # the wind tower's stair: once round a square core and a quarter more
    f1 = flight('y', 6.8, 1, (-0.9, 0.9), 0.0, -1.0, 2.7)[0]
    f2 = flight('x', 0.9, 1, (8.9, 10.7), -1.0, -2.0, 2.7)[0]
    f3 = flight('y', 8.9, -1, (3.0, 4.8), -2.0, -3.0, 2.7)[0]
    f4 = flight('x', 3.0, -1, (5.0, 6.8), -3.0, -4.0, 2.6)[0]
    f5 = flight('y', 6.8, 1, (-0.9, 0.9), -4.0, A, 2.6)[0]
    landings = [(-0.9, 0.9, 0.2, 6.9, 0.0, 2.7), (-0.9, 0.9, 8.9, 10.7, -1.0, 1.7), (3.0, 4.8, 8.9, 10.7, -2.0, 0.7), (3.0, 4.8, 5.0, 6.8, -3.0, -0.3), (-0.9, 0.9, 5.0, 6.8, -4.0, -1.4)]
    niches = [(-1.25, -0.9, 9.5, 10.1, 0.1, 0.7), (4.8, 5.15, 9.5, 10.1, -0.9, -0.3), (4.8, 5.15, 5.6, 6.2, -1.9, -1.3), (-1.25, -0.9, 5.6, 6.2, -2.9, -2.3), (-1.25, -0.9, 3.0, 3.6, 1.1, 1.7)]
    street = (-3.0, 3.0, 17.0, 63.0, A, A + 5.4)
    home = (-8.6, -3.7, 19.0, 26.0, A, A + 2.9)
    library = (3.7, 11.2, 31.0, 38.5, A, A + 3.8)
    guard = (-8.2, -3.7, 47.0, 52.0, A, A + 2.9)
    to2 = flight('x', 3.7, 1, (57.0, 59.4), A, S2, 3.0)
    second = (to2[1] - 0.02, to2[1] + 5.0, 25.0, 60.0, S2, S2 + 4.2)
    x2 = second[0]
    back = flight('x', x2, -1, (26.0, 28.4), S2, A, 3.0)
    hollows = [(-0.9, 0.9, 0.3, 2.6, 0.0, 9.0)] + landings + f1 + f2 + f3 + f4 + f5 + niches + [
        (-0.9, 0.9, 8.9, 11.6, A, A + 2.6), (-3.4, 3.4, 11.5, 16.2, A, A + 3.0), (-1.1, 1.1, 16.1, 17.1, A, A + 2.7), street,
        home, (-3.8, -2.9, 21.8, 22.9, A, A + 2.1), library, (2.9, 3.8, 34.0, 35.3, A, A + 2.2), guard, (-3.8, -2.9, 48.9, 50.0, A, A + 2.1),
        (2.9, 3.8, 57.0, 59.4, A, A + 3.0), (back[1] - 0.02, back[1] + 0.02, 26.0, 28.4, A, A + 3.0), (2.9, back[1], 26.0, 28.4, A, A + 3.0)] + to2[0] + back[0] + [second,
        (x2 + 1.2, x2 + 6.4, 19.0, 25.1, S2, S2 + 3.4)]
    hew(c, hollows, [], *sand())
    ladder_in(c, 9.0, reach=9.0, half=0.9)
    for (x, y, z, r) in ((-1.05, 9.8, 0.1, 4.5), (4.98, 9.8, -0.9, 4.5), (4.98, 5.9, -1.9, 4.5), (-1.05, 5.9, -2.9, 4.5)):
        oil_lamp(c, x, y, z)
        c.light(x + (0.6 if x < 0 else -0.6), y, z + 0.5, r)
    oil_lamp(c, -1.05, 3.3, 1.1)
    mark(c, 'shaft', 0, 5.0, 0, 180)
    mark(c, 'stair', 3.9, 9.6, -2.0, 0)
    # .. the foot of it: onions
    z = A
    person(c, 'wick', 1.5, 13.6, z, -60)
    mark(c, 'onions', 0.2, 12.9, z, 120)
    stool(c, c.at(2.2, 13.9, z), P.timber(P.WOOD))
    P.basket(c.m, (2.0, 13.0, z), r=0.3, h=0.3)
    for k in range(9):
        P.ball(c.m, (2.0 + 0.13 * math.cos(k * 2.4), 13.0 + 0.13 * math.sin(k * 2.4), z + 0.28 + 0.03 * (k % 2)), 0.065, mat('jarc4b08a'), n=7, squash=(1, 1, 0.9), rings=4)
    for k in range(7):
        P.ball(c.m, (1.55 + 0.09 * (k % 4), 13.05 + 0.1 * (k // 4), z + 0.03), 0.055, mat('flate6dcc6'), n=6, rings=4)
    hang(c, 0, 13.9, z, 9)
    chest(c, c.at(-2.9, 13.0, z, 90))
    # .. the First Street
    tones = ('#c9ab78', '#bf9d6c', '#d0b88c', '#b99566')
    cloths = ('kitCloth7a3b34', None, 'kitCloth3f5873', None, 'kitClotha8864a')
    k = 0
    for s, rows in ((-1, (28.6, 33.4, 38.2, 43.6, 55.2)), (1, (20.4, 41.6, 46.4, 51.2))):
        for y in rows:
            front(c, s * 3.0, y, z, 90 if s < 0 else -90, tone=tones[k % 4], door=(k % 3) - 1, window=1 if k % 2 else -1, awning=cloths[k % 5], shut=k != 6)
            k += 1
    for y in (18.6, 24.6, 30.3, 36.0, 40.8, 45.8, 53.0, 60.2):  # the roofs, joined: beams, and what lies on them
        for u in (-0.7, 0.0, 0.7):
            pole(c, (-3.05, y + u, z + 4.55), (3.05, y + u, z + 4.55), 0.1, P.timber('#6b4f38')['X'], 7)
        c.m.box((-3.0, y - 1.1, z + 4.65), (3.0, y + 1.1, z + 4.7), mat('straw'))
    for s, y0, y1 in ((-1, 21.0, 24.0), (1, 33.2, 36.2), (-1, 48.1, 51.0)):  # the doors that open
        frame(c, s * 3.35, {-1: (22.35, 49.45)[y0 > 40], 1: 34.65}[s], z, 90, 1.1 if s < 0 else 1.3, 2.1 if s < 0 else 2.2, P.timber('#6b4f38')['Z'], t=0.14, d=0.96)
    for name, x, y, f in (('lamp1', -2.98, 25.9, 90), ('lamp2', 2.98, 29.4, -90), ('lamp3', -2.98, 36.0, 90), ('lamp4', 2.98, 44.0, -90), ('lamp5', -2.98, 52.6, 90)):
        lamp_post(c, name, x, y, z, f)
        mark(c, name, x - math.copysign(1.05, x), y, z, -90 if x < 0 else 90)
    lamp_post(c, 'home', -2.98, 19.6, z, 90, 9.0)
    blank(c, 'the wall with fish on it (Yongsha, First Street)', 2.98, 31.7, z + 1.6, -90, 3.4, 1.7)
    M = c.at(2.55, 47.2, z, 0)  # a jar of buttons, put down for a moment
    P.jar(c.m, (2.3, 45.55, z + 0.0), 0.5, body='#4a2f24')
    y = 62.96  # the gate: very high, and the bolts are on this side
    wood = P.timber('#5a4230')
    c.m.box((-2.5, y - 0.5, z), (-1.95, y, z + 4.5), clay())
    c.m.box((1.95, y - 0.5, z), (2.5, y, z + 4.5), clay())
    c.m.box((-2.5, y - 0.55, z + 4.05), (2.5, y, z + 4.6), clay())
    for k in range(12):
        c.m.box((-1.95 + 0.325 * k + 0.008, y - 0.2, z), (-1.625 + 0.325 * k - 0.008, y - 0.08, z + 4.05), wood['Z'])
    for h in (0.9, 1.9, 2.9):
        c.m.box((-1.9, y - 0.33, z + h), (1.9, y - 0.2, z + h + 0.2), wood['X'])
        for u in (-1.2, 0.0, 1.2):
            c.m.box((u - 0.1, y - 0.38, z + h - 0.08), (u + 0.1, y - 0.18, z + h + 0.28), mat('hoopIron'))
    c.cols.append([-2.5, y - 0.55, z, 2.5, y, z + 4.5])
    mark(c, 'gate', 0, 61.0, z, 180)
    c.light(-1.6, 60.6, z + 2.4, 9.0)
    c.lights[-1]['id'] = 'gate'
    oil_lamp(c, -2.72, 62.6, z)
    # .. where the three live
    x0, x1, y0, y1 = home[:4]
    M = pallet(c, -7.9, 24.6, z, 0, 'kitCloth3f5873')
    pallet(c, -6.6, 24.7, z, 0, 'kitCloth7a3b34')
    pallet(c, -5.35, 24.9, z, 0, 'kitCloth6f8a5a', w=0.75)
    table(c, c.at(-6.0, 21.6, z, 0), w=1.2, d=0.8, only=(0, 2, 3))
    tea_things(c, c.at(-6.0, 21.6, z, 0))
    S, tops = shelf(c, -8.35, 21.4, z, 90, w=2.2, h=1.7, levels=3)
    for k in range(9):  # lamps, waiting for their turn
        q = S @ Vector((-0.9 + 0.225 * k, 0, tops[k % 3]))
        c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=8, M=Matrix.Translation(q))
    jars(c, [(-4.3, 19.5), (-4.95, 19.45)], z, 0.8)
    disc = c.at(-5.35, 25.985, z + 1.6, 0)  # what the boy drew over his bed
    for k in range(18):
        a, b = (Vector((0.24 * math.cos(math.tau * (k + e) / 18), -0.012, 0.24 * math.sin(math.tau * (k + e) / 18))) for e in (0, 1))
        c.m.strut(disc @ a, disc @ b, 0.02, 0.01, mat('flat3a342c'))
    hang(c, -6.1, 22.6, z, 8)
    person(c, 'anming', -1.6, 21.2, z, 60)
    # .. the library
    for k in range(3):
        books(c, c.at(4.9 + 2.5 * k, 38.3, z, 0), w=1.9, h=2.5)
        books(c, c.at(4.9 + 2.5 * k, 31.2, z, 180), w=1.9, h=2.5)
    for y in (33.4, 36.0):
        books(c, c.at(11.0, y, z, -90), w=1.9, h=2.5)
    T = c.at(7.4, 34.8, z, 90)
    table(c, T, w=1.9, d=0.9, only=(0, 1))
    c.m.box((-0.3, -0.2, 0.76), (0.3, 0.2, 0.8), P.timber(P.WOOD_DARK)['X'], M=T)  # the tray
    for k in range(4):
        q = T @ Vector((-0.66 + 0.28 * (k % 2) * 4.4, -0.2 + 0.36 * (k // 2), 0.765))
        sheet(c, q.x, q.y, q.z, turn=90 + 9 * k, m=('scroll', 'flate6dcc6')[k % 2])
        q = T @ Vector((0, 0, 0.805 + 0.008 * k))
        sheet(c, q.x, q.y, q.z, turn=90 - 5 * k)
    pole(c, T @ Vector((0.5, 0.0, 0.76)), T @ Vector((0.5, 0.0, 0.88)), 0.04, 'kitCloth7a3b34', 8)  # the stamp
    for name, x, y, f in (('heat', 6.1, 34.3, 90), ('raid', 6.2, 35.6, 80), ('roof', 8.6, 35.4, -90), ('child', 8.6, 34.0, -80)):
        mark(c, name, x, y, z, f)
    person(c, 'lan', 9.9, 34.7, z, -90)
    thing(c, 'library', 7.4, 37.3, z, 180)
    hang(c, 7.4, 33.0, z, 9)
    hang(c, 5.0, 36.6, z, 7)
    # .. the guard room
    S, tops = shelf(c, -8.0, 49.5, z, 90, w=2.4, h=1.9, d=0.42, levels=4, woods=P.timber(P.WOOD_DARK))
    for k in range(5):
        q = S @ Vector((-0.9 + 0.36 * k, 0, tops[2]))
        bowl(c, q.x, q.y, q.z, 0.12, 'flat2b2826')
    q = S @ Vector((0.9, 0, tops[2] + 0.004))
    c.m.lathe([(0.055, 0), (0.075, 0.003), (0.075, 0.0)], mat('flatd8cdb2'), n=12, M=Matrix.Translation(q), smooth=False)
    q = S @ Vector((0.4, -0.16, tops[2]))
    sheet(c, q.x, q.y, q.z, 0.12, 0.2, 90)
    thing(c, 'cupboard', -6.6, 49.5, z, -90)
    bench(c, -6.0, 47.4, z, 180, 2.2)
    for k in range(3):  # spears nobody took down
        pole(c, (-6.9 + 0.35 * k, 51.55, z), (-6.85 + 0.35 * k, 51.93, z + 2.2), 0.025, wood['Z'])
        c.m.lathe([(0.05, 0), (0.03, 0.12), (0, 0.32)], mat('hoopIron'), n=6, M=Matrix.Translation((-6.85 + 0.35 * k, 51.93, z + 2.2)))
    sconce(c, -5.6, 52.0, z + 1.6, 0, 7.5)
    # .. the Second Street, in the dark
    z, x3 = S2, second[1]
    mark(c, 'bottom', x2 + 1.6, 58.2, z, 0, dark=True)
    pts = [(x3 - 0.22, y, z + 0.95) for y in (57.0, 48.0, 39.0, 31.0, 26.4)]
    rope_ = P.timber('#8a6a48')['Y']
    for a, b in zip(pts, pts[1:]):
        pole(c, a, b, 0.045, rope_, 8)
    for y in range(27, 58, 3):
        c.m.strut((x3 + 0.02, y, z + 0.85), (x3 - 0.22, y, z + 0.93), 0.05, 0.05, wood['X'])
    c.cols.append([x3 - 0.28, 26.4, z, x3, 57.0, z + 1.0])
    for y, f in ((47.0, 78), (37.5, 62)):
        statue(c, x2 + 1.1, y, z, f, clay(), 'stand', 'held', 'helm', s=1.28)
        pole(c, (x2 + 1.55, y - 0.35, z), (x2 + 1.55, y - 0.35, z + 2.7), 0.035, wood['Z'])
    mark(c, 'guard1', x3 - 1.0, 47.0, z, 0, dark=True)
    mark(c, 'guard2', x3 - 1.0, 37.5, z, 0, dark=True)
    k = 0
    for y in (52.4, 42.4, 32.2):
        front(c, x2, y, z, 90, tone='#8f7350', door=(k % 3) - 1, window=1)
        k += 1
    c.light(x2 + 2.0, 57.6, z + 2.4, 7.0)
    c.lights[-1]['id'] = 'secondA'
    c.light(x2 + 2.4, 42.0, z + 2.6, 9.0)
    c.lights[-1]['id'] = 'secondB'
    # .. the mint: six broad clay backs, looking the other way
    mx = x2 + 3.8
    for k in range(6):
        statue(c, x2 + 1.75 + 0.86 * k, 22.6 + 0.16 * (k % 2), z, 0, clay(), 'stand', 'held', 'helm', s=1.22)
    mark(c, 'mint', mx, 25.4, z, 0)
    mark(c, 'lamps', mx - 1.6, 24.2, z, 0)
    for k in range(3):
        table_y = 19.7
        c.m.box((x2 + 1.7 + 1.6 * k, table_y - 0.4, z), (x2 + 2.9 + 1.6 * k, table_y + 0.35, z + 0.8), clay())
        c.cols.append([x2 + 1.7 + 1.6 * k, table_y - 0.4, z, x2 + 2.9 + 1.6 * k, table_y + 0.35, z + 0.8])
        for i in range(6):
            c.m.lathe([(0, 0), (0.05, 0), (0.05, 0.05 + 0.03 * (i % 3)), (0, 0.05 + 0.03 * (i % 3))], mat('kitBronze'), n=8, M=Matrix.Translation((x2 + 1.9 + 1.6 * k + 0.16 * i, table_y + 0.1 * (i % 2), z + 0.8)), smooth=False)
    oil_lamp(c, x2 + 1.5, 24.7, z)
    c.light(mx, 24.6, z + 2.0, 8.5)
    c.lights[-1]['id'] = 'mint'
    c.light(5.4, 27.2, A + 1.2, 7.0)
    c.light(9.0, 58.2, A - 0.6, 8.0)
    oil_lamp(c, 3.5, 57.2, A)
    view(c, 0, 20.0, A, 180)
    view(c, 0, 55.0, A, 0)
    view(c, x2 + 2.4, 30.0, S2, 180)


# -- the Cool Cellar ---------------------------------------------------------------------------------------------------------

def cool(c):
    Z = -4.0
    down, foot = flight('y', 5.2, 1, (-1.2, 1.2), 0.0, Z, 2.8)
    room = (-4.6, 4.6, foot + 0.6, foot + 10.6, Z, Z + 3.6)
    a = room[3]
    hall = (-1.3, 1.3, a - 0.1, a + 17.6, Z, Z + 2.9)
    cells, doors = [], []
    for k in range(4):
        y = a + 1.0 + 4.1 * k
        for s in (-1, 1):
            cells.append((min(s * 1.9, s * 5.2), max(s * 1.9, s * 5.2), y, y + 3.2, Z, Z + 2.6))
            doors.append((min(s * 1.2, s * 2.0), max(s * 1.2, s * 2.0), y + 1.1, y + 2.1, Z, Z + 2.0))
    ice = (-2.4, 2.4, a + 18.4, a + 23.0, Z, Z + 3.2)
    cells.append((-7.6, -3.4, a + 18.9, a + 22.4, Z, Z + 2.6))
    doors += [(-0.65, 0.65, a + 17.5, a + 18.5, Z, Z + 2.1), (-3.5, -2.3, a + 20.2, a + 21.2, Z, Z + 2.0)]
    fl, wall = sand()
    white = P.flat('#cdbb98', name='underLime', scale=1.4, depth=0.14)
    hew(c, [(-1.2, 1.2, 0.0, 5.3, 0.0, 2.8)] + down + [(-1.2, 1.2, foot - 0.02, foot + 0.7, Z, Z + 2.8), room, hall, ice] + cells + doors, [], fl, white)
    door_in(c, 1.5, 2.2, wood='#6b4f38')
    vault(c, room[0], room[1], room[2], room[3], Z + 2.3, Z + 3.6, white)
    vault(c, -1.3, 1.3, a - 0.02, a + 17.6, Z + 2.2, Z + 2.9, white)
    vault(c, -2.4, 2.4, a + 18.4, a + 23.0, Z + 2.2, Z + 3.2, white)
    for d in doors:
        mid = ((d[0] + d[1]) / 2, (d[2] + d[3]) / 2)
        side = d[1] - d[0] < 0.9 or d is doors[-1]
        frame(c, mid[0], mid[1], Z, 90 if side else 0, (d[3] - d[2]) if side else (d[1] - d[0]), d[5] - Z, P.timber('#6b4f38')['Z'], t=0.12, d=(d[1] - d[0] if side else d[3] - d[2]) + 0.1)
    # .. shoes at the top
    S, tops = shelf(c, -0.98, 3.6, 0, 90, w=1.5, h=0.75, d=0.34, levels=3)
    for k in range(11):
        q = S @ Vector((-0.62 + 0.25 * (k % 6), 0.02, tops[k // 6]))
        for e in (-0.045, 0.045):
            c.m.box((e - 0.035, -0.12, 0), (e + 0.035, 0.12, 0.05), mat(('flat3a342c', 'kitCloth7a3b34', 'straw', 'kitCloth3f5873')[k % 4]), M=Matrix.Translation(q))
    mark(c, 'steps', 0.4, 3.6, 0, 180)
    mark(c, 'up', 0.5, foot + 1.6, Z, 0)
    # .. the two tables, the tea, the board
    y0 = room[2]
    for s, name in ((1, 'east'), (-1, 'west')):
        T = c.at(s * 2.75, y0 + 4.2, Z, 90)
        table(c, T, w=2.6, d=0.95, seats=0)
        for e in (-0.78, 0.78):
            N = T @ Matrix.Translation((0, e, 0))
            c.m.box((-1.2, -0.16, 0.4), (1.2, 0.16, 0.45), P.timber(P.WOOD)['X'], M=N)
            for u in (-0.95, 0.95):
                c.m.box((u - 0.03, -0.13, 0), (u + 0.03, 0.13, 0.4), P.timber(P.WOOD)['Z'], M=N)
            c.solid(N, (-1.2, -0.16, 0), (1.2, 0.16, 0.45))
        for k in range(4):
            q = T @ Vector((-0.9 + 0.6 * k, 0.2 * (-1) ** k, 0.76))
            bowl(c, q.x, q.y, q.z, 0.09, 'jar4a2f24' if s > 0 else 'jarc4b08a')
        q = T @ Vector((0, 0, 0.76))
        tea_things(c, T, cups=2)
    B = c.at(0.0, y0 + 8.4, Z, 0)  # the board, a game laid out
    table(c, B, w=0.9, d=0.9, h=0.72, seats=2)
    c.m.box((-0.36, -0.36, 0.72), (0.36, 0.36, 0.76), P.timber('#b98a52')['X'], M=B)
    for k in range(9):
        u = -0.32 + 0.08 * k
        c.m.box((u - 0.003, -0.34, 0.76), (u + 0.003, 0.34, 0.762), mat('flat3a342c'), M=B)
        c.m.box((-0.33, u - 0.003, 0.76), (0.33, u + 0.003, 0.762), mat('flat3a342c'), M=B)
    for k in range(18):
        s = 1 if k < 9 else -1
        q = B @ Vector((-0.32 + 0.08 * (k % 9), s * (0.32 - 0.16 * (k % 3 == 1)), 0.762))
        c.m.lathe([(0, 0), (0.03, 0), (0.033, 0.012), (0.03, 0.024), (0, 0.024)], mat('flat2b2826' if s > 0 else 'kitCloth7a3b34'), n=8, M=Matrix.Translation(q))
    thing(c, 'board', 0.0, y0 + 7.3, Z, 180)
    person(c, 'dong', 0.0, y0 + 9.27, Z, 0, 'sit')
    person(c, 'ji', -0.6, y0 + 2.4, Z, 20)
    person(c, 'sui', 1.0, y0 + 5.6, Z, 60)
    mark(c, 'road', 1.05, y0 + 3.6, Z, 90)
    mark(c, 'rope', -1.05, y0 + 4.6, Z, -90)
    mark(c, 'baby', -1.05, y0 + 3.3, Z, -90)
    crowd(c, [(4.2, y0 + 3.2, Z, -90), (4.2, y0 + 5.0, Z, -90), (-4.2, y0 + 3.4, Z, 90), (-4.2, y0 + 5.0, Z, 90), (3.6, y0 + 8.3, Z, -110)])
    bench(c, 4.25, y0 + 8.7, Z, -90, 1.8)
    thing(c, 'chessTableA', 2.5, y0 + 6.9, Z, 180)  # on the day of the chess a second table comes here, a mat, and somebody who loses
    thing(c, 'chessMat', -2.7, y0 + 6.9, Z, 180)
    person(c, 'loser', 1.0, y0 + 6.3, Z, 90)
    S, tops = shelf(c, -4.35, y0 + 8.4, Z, 90, w=2.0, h=1.7, levels=4)
    for k in range(14):
        q = S @ Vector((-0.8 + 0.27 * (k % 7), 0, tops[1 + k // 7]))
        cup(c, q.x, q.y, q.z, 'jar4a2f24' if k < 7 else 'jarc4b08a', 1.3)
    bigjar(c, -4.0, y0 + 0.75, Z, 0.95, mat('jar8a5a3c'), mat('flatc2a27a'))
    bigjar(c, 4.0, y0 + 0.75, Z, 0.95, mat('jar7a3226'), mat('flatc2a27a'))
    # .. nine rooms, each with straw and a jar of cold water
    cloths = ('kitCloth3f5873', 'kitCloth7a3b34', 'kitCloth5f6e7a', 'kitCloth6f8a5a')
    for k, b in enumerate(cells):
        s = -1 if b[0] < 0 else 1
        far = b[0] + 0.75 if s < 0 else b[1] - 0.75
        pallet(c, far, b[2] + 1.35, Z, 0, cloths[k % 4])
        jars(c, [((b[1] - 0.55) if s < 0 else (b[0] + 0.55), b[3] - 0.45)], Z, 0.72, tones=('#8a5a3c',), lids=('#c2a27a',))
        q = ((b[1] - 1.05) if s < 0 else (b[0] + 1.05), b[3] - 0.4)
        cup(c, q[0], q[1], Z, 'flatd8cdb2', 1.2)
        if k % 2 == 0:
            c.m.box((far - 0.5, b[3] - 0.05, Z + 1.3), (far + 0.5, b[3], Z + 1.36), P.timber('#6b4f38')['X'])
            c.m.box((far - 0.3, b[3] - 0.09, Z + 0.75), (far + 0.12, b[3] - 0.03, Z + 1.33), mat(cloths[(k + 1) % 4]))
    mid = cells[2]
    mark(c, 'bed', -3.3, mid[2] + 1.4, Z, -90)
    mark(c, 'dream', -3.2, mid[2] + 0.8, Z, -90, act='sleep')
    c.spots[-1].update(x=mid[0] + 0.75, y=mid[2] + 2.0, z=Z + 0.2, face=0)
    # the way to it from the foot of the steps: between the tables, round the board, down the passage and in at the second door on the left
    c.spots[-1]['way'] = [round(v, 3) for q in ((0, foot + 1.6), (0, y0 + 6.5), (-1.3, y0 + 7.4), (-1.3, y0 + 9.5), (0, a + 0.6), (0, mid[2] + 1.6), (-1.6, mid[2] + 1.6), (-3.4, mid[2] + 1.6)) for v in q]
    person(c, 'peng', -3.0, cells[4][2] + 1.5, Z, 70)
    for k, b in enumerate(cells):
        s = -1 if b[0] < 0 else 1
        if k in (0, 3, 4, 7, 2, 8):
            oil_lamp(c, (b[0] + b[1]) / 2 + s * 0.4, b[3] - 0.25, Z)
            c.light((b[0] + b[1]) / 2, b[3] - 0.7, Z + 1.0, 4.5)
    # .. the ice well
    M = c.at(0.4, a + 21.0, Z, 0)
    c.m.lathe([(0.75, 0), (1.05, 0), (1.05, 0.62), (0.75, 0.62), (0.75, 0)], P.flat('#8f887a', name='underDressed', scale=1.2, depth=0.16), n=16, M=M, smooth=False)
    c.m.lathe([(0, 0.4), (0.76, 0.4)], P.flat('#b9d2d8', name='underIce', scale=2), n=16, M=M, hint=(0, 0, 1))
    c.m.lathe([(0, 0.66), (0.85, 0.66), (0.85, 0.72), (0, 0.72)], P.timber(P.WOOD)['X'], n=12, M=M @ Matrix.Translation((0.55, 0.35, -0.02)), smooth=False)
    for k in range(6):
        c.m.box((-0.2, -0.16, 0), (0.2, 0.16, 0.24), P.flat('#b9d2d8', name='underIce', scale=2), M=c.at(1.85, a + 19.0 + 0.45 * (k % 3), Z + 0.26 * (k // 3), 7 * k))
    c.cols += [[-0.65, a + 19.95, Z, 1.45, a + 22.05, Z + 0.7], [1.6, a + 18.8, Z, 2.1, a + 20.2, Z + 0.5]]
    c.m.box((-2.3, a + 22.0, Z), (-1.2, a + 22.9, Z + 0.3), mat('straw'))
    thing(c, 'icewell', -0.5, a + 19.7, Z, 160)
    # .. light
    for x, y, r in ((-2.7, y0 + 2.0, 8), (2.7, y0 + 2.0, 8), (0, y0 + 6.4, 8), (0, a + 3.4, 7), (0, a + 9.4, 7), (0, a + 15.4, 7), (-0.6, a + 21.6, 7)):
        hang(c, x, y, Z, r)
    c.light(0, foot - 3.0, -1.0, 7.0)
    view(c, 0, a + 6.0, Z, 180)
    view(c, 0, y0 + 1.2, Z, 180)


# -- the Water Under the Sand ------------------------------------------------------------------------------------------------

def qanat(c):
    r, h, sq = 1.7, 2.75, 3.0
    way = [(0, 3.4, 0), (0, 16, -0.1), (6, 27, -0.2), (18, 33, -0.3), (30, 32, -0.4), (38, 40, -0.5)]
    gauge, back = (38, 48.5, -0.6), [(38, 48.5, -0.6), (26, 55, -0.5), (12, 54, -0.4), (2, 46, -0.3), (-6, 36, -0.2), (-4, 24, -0.1), (0, 16, -0.1)]
    for w in (way + [gauge], back):
        c.tunnel(w, r, h, sq)
    c.tunnel([(0, 3.0, 0)], 2.2, 3.0, 3.0)
    c.tunnel([gauge], 5.0, 3.9, 2.6)
    c.tunnel([(31.7, 32.0, -0.4)], 2.9, 3.1, 2.6)
    c.tunnel([(18, 34.0, -0.3)], 2.7, 3.2, 2.6)
    c.tunnel([(12, 54.8, -0.4)], 2.8, 3.1, 2.6)
    c.shaft(0, 1.6, 2.0, 15.0, 1.05)
    c.shaft(-6.2, 36, 2.0, 14.0, 0.75)
    c.carve(*sand())
    ladder_in(c, 15.0, reach=11.0)
    c.daylight(1, 9)
    st = P.flat('#a88a5e')
    hoops(c, way, r, h, sq, st, every=8.5)
    hoops(c, back, r, h, sq, st, every=8.5)
    stream(c, way[1:] + [gauge], 0.62, 0.05)
    stream(c, back, 0.62, 0.05)
    # .. the pipe one talks along, and lunch in its bucket
    pole(c, (1.5, 2.6, 0), (1.5, 2.6, 6.0), 0.07, 'kitBronze', 8)
    pole(c, (1.5, 2.6, 1.3), (1.15, 2.75, 1.25), 0.09, 'kitBronze', 8)
    c.cols.append([1.4, 2.5, 0, 1.75, 2.75, 2.6])
    thing(c, 'pipe', 0.95, 3.7, 0, 45)
    person(c, 'ba', -1.0, 5.4, 0, 0)
    P.barrel(c.m, mat('planked96673a_0.14'), mat('flat3d3a36'), r=0.17, h=0.26, M=c.at(-1.1, 2.8, 0))
    rope(c, [(-1.1, 2.8, 0.26), (-0.5, 1.9, 7.0)], 0.018)
    M = c.at(-1.85, 3.9, 0, 90)
    P.ladder(c.m, M @ Vector((0.1, -0.35, 0)), M @ Vector((0.1, 0.1, 2.6)), 0.5, P.timber(P.WOOD_DARK), rungs=7)
    q = M @ Vector((0.1, -0.17, 0.98))
    c.m.box((q.x - 0.03, q.y - 0.27, q.z), (q.x + 0.05, q.y + 0.27, q.z + 0.07), P.timber('#d2ab6a')['Y'])  # the new rung
    thing(c, 'ladder', -0.9, 4.2, 0, -100)
    # .. the shrine of the first digger
    x, y, z = 18, 34.0, -0.3
    c.m.box((x - 0.75, y + 2.0, z), (x + 0.75, y + 2.75, z + 0.7), st)
    c.m.box((x - 0.75, y + 2.35, z + 0.7), (x + 0.75, y + 2.75, z + 2.0), mat('slitDark'))
    for s in (-1, 1):
        c.m.box((x + s * 0.75 - 0.12, y + 2.0, z), (x + s * 0.75 + 0.12, y + 2.8, z + 2.0), st)
    c.m.box((x - 0.95, y + 1.95, z + 2.0), (x + 0.95, y + 2.8, z + 2.25), st)
    c.cols.append([x - 0.9, y + 1.95, z, x + 0.9, y + 2.8, z + 2.2])
    pole(c, (x - 0.25, y + 2.2, z + 0.72), (x - 0.12, y + 2.33, z + 1.5), 0.024, P.timber(P.WOOD)['Z'])  # a short spade, worn to a spoon
    P.ball(c.m, (x - 0.27, y + 2.18, z + 0.8), 0.08, mat('hoopIron'), n=8, squash=(1, 0.25, 1.35), rings=5)
    c.m.lathe([(0.26, 0), (0.12, 0.1), (0.0, 0.19)], mat('straw'), n=12, M=Matrix.Translation((x + 0.3, y + 2.2, z + 0.7)))
    c.m.lathe([(0.0, 0.17), (0.12, 0.08), (0.26, -0.01)], mat('straw'), n=12, M=Matrix.Translation((x + 0.3, y + 2.2, z + 0.7)))
    oil_lamp(c, x + 0.62, y + 2.15, z + 0.7, 7.0)
    bench(c, x - 1.8, y + 1.4, z, 55, 1.2, m=st)
    thing(c, 'shrine', x, y + 0.9, z, 180)
    # .. where the roof came down: a way is left past it, for the way round is long
    fx, fy, fz = 31.0, 33.0, -0.41
    rock = P.flat('#a07f4e', name='underFallen', scale=1.6, depth=0.16)
    for k, (u, v, s) in enumerate(((0.4, 1.0, 0.8), (1.1, 0.4, 0.6), (-0.2, 1.4, 0.7), (0.6, 0.1, 0.4), (1.3, 1.3, 0.75), (0.0, 0.75, 0.35), (-0.5, 0.9, 0.3), (0.9, 1.6, 0.9))):
        C._rock(c.m, c.rnd, (fx + u, fy + v, fz + s * 0.35 + (0.5 if k in (4, 7) else 0)), (s, s * 0.9, s * 0.8), rock)
    c.cols.append([fx - 0.4, fy + 0.35, fz, fx + 1.7, fy + 2.0, fz + 1.4])
    for k, (u, v) in enumerate(((-1.0, 0.2), (-0.6, -0.35), (0.2, -0.75), (1.0, -0.85))):
        mark(c, f'stone{k + 1}', fx + u, fy + v, fz, 160 - 12 * k)
    mark(c, 'big', fx + 2.7, fy + 0.6, fz, -130)
    # .. the gauge room: nine sluices to nine wells, and the tenth
    x, y, z = gauge
    for k in range(10):
        a = math.radians(126 - 21 * k)
        px, py = x + 4.15 * math.cos(a), y + 4.15 * math.sin(a)
        f = math.degrees(a) - 90
        S = c.at(px, py, z, f)
        iron = (P.flat('#7a4a30', name='underRust') if k == 9 else mat('kitBronze'))
        for s in (-1, 1):
            c.m.box((s * 0.36 - 0.09, -0.12, 0), (s * 0.36 + 0.09, 0.2, 1.25), st, M=S)
        c.m.box((-0.45, -0.12, 1.25), (0.45, 0.2, 1.42), st, M=S)
        c.m.box((-0.28, -0.04, 0.0 if k == 9 else 0.3), (0.28, 0.02, 1.0 if k == 9 else 1.2), iron, M=S)
        c.m.box((-0.03, -0.07, 0.6), (0.03, -0.03, 1.7), iron, M=S)
        c.solid(S, (-0.45, -0.12, 0), (0.45, 0.2, 1.42))
    P.lantern(c.m, (x - 0.4, y - 0.6, z + 2.7), r=0.2)
    c.light(x - 0.4, y - 0.6, z + 2.4, 10)
    pole(c, (x - 0.4, y - 0.6, z + 2.6), (x - 0.4, y - 0.6, z + 3.9), 0.012, P.timber(P.WOOD_DARK)['Z'], 4)
    c.m.lathe([(0.9, 0), (1.15, 0), (1.15, 0.5), (0.9, 0.5), (0.9, 0)], st, n=16, M=Matrix.Translation((x, y + 0.9, z)), smooth=False)
    c.m.lathe([(0, 0.38), (0.92, 0.38)], mat('pondWater'), n=16, M=Matrix.Translation((x, y + 0.9, z)), hint=(0, 0, 1))
    c.cols.append([x - 1.05, y - 0.15, z, x + 1.05, y + 1.95, z + 0.5])
    mark(c, 'which', x, y - 1.3, z, 180)
    # .. half way back, where a keeper sits down: a store of clay and spare rungs
    x, y, z = 12, 54.8, -0.4
    crate(c, x - 1.2, y + 1.7, z, 12)
    sacks(c, x + 0.2, y + 1.75, z, 0)
    bench(c, x + 1.7, y + 1.0, z, -60, 1.2)
    for x, y, z, q in ((0, 10.5, -0.05, 8), (2.7, 21, -0.15, 8), (11.5, 29.8, -0.25, 8), (25, 32.4, -0.36, 8), (34.6, 36.6, -0.46, 8), (30, 52.8, -0.53, 8), (18.5, 54.4, -0.45, 8), (10.5, 53.6, -0.38, 8), (1.5, 45.4, -0.3, 8), (-4.7, 28.5, -0.14, 8)):
        hang(c, x, y, z, q)
    view(c, 8, 28, -0.2, 120)
    view(c, -5, 30, -0.15, 0)


# -- the Sand Reader's Tower ---------------------------------------------------------------------------------------------------

def reader(c):
    """Three of the tower's four floors, one under the other below its doorway: the map floor, the library, the cellar. The stair turns back on
    itself behind them. The fourth is the star deck, and that is outside."""
    L1, L2 = -4.0, -8.0
    stone, wood = P.flat('#cdbb98', name='underLime', scale=1.4, depth=0.14), P.timber('#6b4f38')
    maps, lib, cell = (-4.4, 4.4, 1.5, 10.6, 0.0, 3.4), (-3.4, 5.7, 2.4, 10.6, L1, L1 + 2.9), (-5.2, 2.4, 3.6, 10.6, L2, L2 + 2.6)
    a1, y1 = flight('y', 10.7, 1, (2.6, 3.9), 0.0, -2.0, 2.6)
    a2, _ = flight('y', y1, -1, (4.4, 5.7), -2.0, L1, 2.6)
    b1, y2 = flight('y', 10.7, 1, (-3.4, -2.1), L1, -6.0, 2.6)
    b2, _ = flight('y', y2, -1, (-5.2, -3.9), -6.0, L2, 2.4)
    hollows = [(-0.9, 0.9, 0.0, 1.6, 0.0, 2.5), maps, (2.6, 3.9, 10.5, 10.72, 0.0, 2.6), *a1, (2.6, 5.7, y1 - 0.02, y1 + 1.5, -2.0, 0.6), *a2, (4.4, 5.7, 10.5, 10.72, L1, L1 + 2.6), lib,
               (-3.4, -2.1, 10.5, 10.72, L1, L1 + 2.6), *b1, (-5.2, -2.1, y2 - 0.02, y2 + 1.5, -6.0, -3.4), *b2, (-5.2, -3.9, 10.5, 10.72, L2, L2 + 2.4), cell]
    hew(c, hollows, [], sand()[0], stone)
    door_in(c, 1.5, 2.2, wood='#6b4f38', light=False)
    for x, y, z, w, h in ((3.25, 10.6, 0.0, 1.3, 2.6), (5.05, 10.6, L1, 1.3, 2.6), (-2.75, 10.6, L1, 1.3, 2.6), (-4.55, 10.6, L2, 1.3, 2.4)):
        frame(c, x, y, z, 0, w, h, wood['Z'], t=0.12, d=0.3)
    for x0, x1, y0, y1_, top in ((maps[0], maps[1], maps[2], maps[3], 3.4), (lib[0], lib[1], lib[2], lib[3], L1 + 2.9), (cell[0], cell[1], cell[2], cell[3], L2 + 2.6)):
        n = max(2, round((y1_ - y0) / 1.6))
        for k in range(n):  # the beams of the floor above
            y = y0 + (y1_ - y0) * (k + 0.5) / n
            c.m.box((x0, y - 0.09, top - 0.2), (x1, y + 0.09, top), wood['X'])

    # .. the map floor: the sands in grey and yellow stone, 6.4 by 6 m, north to the back wall
    X, Y, W, D = -3.7, 3.0, 6.2, 6.0
    grey, pale, dark, brown = (P.flat(h, name=n, scale=1.2, depth=0.08) for h, n in (('#8f887a', 'underDressed'), ('#d2b67c', 'underMapPale'), ('#4f4a42', 'underMapDark'), ('#8a6a48', 'underMapBrown')))
    up = (0, 0, 1)

    def flat(pts, m, z=0.024):
        c.m.add([(X + W * u, Y + D * v, z) for u, v in pts], [tuple(range(len(pts)))], m, smooth=False, hint=up)

    def dune(u, v, r, turn, m, z=0.03):
        """A new moon lying on its back, its horns the way the wind goes."""
        t, out = math.radians(turn), []
        for k in range(9):
            a = math.pi * k / 8
            for q in ((r * math.cos(a), r * math.sin(a)), (r * math.cos(a), r * 0.42 * math.sin(a))):
                out.append((X + W * u + q[0] * math.cos(t) - q[1] * math.sin(t), Y + D * v + q[0] * math.sin(t) + q[1] * math.cos(t), z))
        c.m.add(out, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(8)], m, smooth=False, hint=up)

    c.m.box((X - 0.12, Y - 0.12, 0), (X + W + 0.12, Y + D + 0.12, 0.02), grey, skip=('bottom',))
    nx, ny = 10, 10
    for i in range(nx):  # laid in slabs, two yellows and a grey, a finger apart
        for j in range(ny):
            m = (pale, grey, pale, P.flat('#bf9d6c', name='underMapSand', scale=1.2, depth=0.08))[(i * 7 + j * 5 + (i * j) % 3) % 4]
            flat([((i + 0.02) / nx, (j + 0.02) / ny), ((i + 0.98) / nx, (j + 0.02) / ny), ((i + 0.98) / nx, (j + 0.98) / ny), ((i + 0.02) / nx, (j + 0.98) / ny)], m)
    for k in range(17):  # the dunes where they were on the day it was laid
        u, v = 0.36 + 0.58 * ((k * 0.618) % 1.0), 0.06 + 0.86 * ((k * 0.381 + 0.07) % 1.0)
        dune(u, v, 0.17 + 0.05 * (k % 4), -30 + 11 * (k % 5), (dark, brown)[k % 3 == 0])
    for i in range(3):  # and in the north-west, where he had never been: all of one size, like buns on a tray
        for j in range(4):
            dune(0.055 + 0.095 * i, 0.60 + 0.105 * j, 0.15, 0, dark)
    for k in range(9):  # Ninewells
        flat([(0.62 + 0.03 * (k % 3) + 0.008 * math.cos(math.tau * e / 6), 0.42 + 0.03 * (k // 3) + 0.008 * math.sin(math.tau * e / 6)) for e in range(6)], dark, 0.034)
    kx, ky = X + W * 0.80, Y + D * 0.24  # the kiln, worn where people have pointed at it
    c.m.lathe([(0, 0.05), (0.09, 0.045), (0.15, 0.03), (0.17, 0.024)], brown, n=10, M=Matrix.Translation((kx, ky, 0)))
    for k in range(12):  # twelve little camels
        x, y = X + W * (0.46 + 0.022 * k), Y + D * (0.70 + 0.012 * math.sin(k * 0.9))
        for lo, hi in (((-0.03, -0.02), (0.03, 0.02)), ((-0.012, 0.02), (0.012, 0.04)), ((0.03, 0.01), (0.045, 0.05)), ((-0.028, -0.05), (-0.018, -0.02)), ((0.018, -0.05), (0.028, -0.02))):
            c.m.add([(x + lo[0], y + lo[1], 0.034), (x + hi[0], y + lo[1], 0.034), (x + hi[0], y + hi[1], 0.034), (x + lo[0], y + hi[1], 0.034)], [(0, 1, 2, 3)], mat('flat2b2826'), smooth=False, hint=up)
    thing(c, 'floor', 0.0, 4.6, 0, 180)
    mark(c, 'kiln', kx - 0.55, ky, 0, 90)
    mark(c, 'camels', X + W * 0.56, Y + D * 0.60, 0, 180)
    mark(c, 'even', X + W * 0.37, Y + D * 0.74, 0, -90)
    # .. shoes by the door: one walks on it in one's stockings
    S, tops = shelf(c, -2.1, 1.72, 0, 180, w=1.5, h=0.75, d=0.34, levels=3)
    for k in range(3):
        q = S @ Vector((-0.5 + 0.42 * k, 0.0, tops[k % 2]))
        for e in (-0.045, 0.045):
            c.m.box((e - 0.035, -0.12, 0), (e + 0.035, 0.12, 0.05), mat(('flat3a342c', 'kitCloth7a3b34', 'straw')[k]), M=Matrix.Translation(q))
    # .. her wall, where she draws the stars, and her table under the lamp
    for name, y in (('wall1', 4.2), ('wall2', 7.4)):
        c.m.box((4.33, y - 1.2, 0.9), (4.4, y + 1.2, 2.5), mat('flatd8cdb2'), skip=())
        for k in range(26):  # a sky, in pencil: dots and the lines that join a few
            v, w = y - 1.1 + 2.2 * ((k * 0.618) % 1.0), 1.0 + 1.4 * ((k * 0.414 + (0.2 if name == 'wall2' else 0)) % 1.0)
            r = 0.014 + 0.008 * (k % 3)
            c.m.box((4.318, v - r, w - r), (4.332, v + r, w + r), mat('flat3a342c'))
            if k % 4 == 0:
                v2, w2 = y - 1.1 + 2.2 * (((k + 5) * 0.618) % 1.0), 1.0 + 1.4 * (((k + 5) * 0.414 + (0.2 if name == 'wall2' else 0)) % 1.0)
                c.m.strut((4.324, v, w), (4.324, v2, w2), 0.008, 0.008, mat('flat3a342c'))
        mark(c, name, 3.4, y, 0, 90)
    T = c.at(2.95, 2.55, 0, 0)
    table(c, T, w=1.5, d=0.8, only=(1,))
    for k in range(4):
        q = T @ Vector((-0.45 + 0.28 * k, 0.05 * (-1) ** k, 0.765))
        sheet(c, q.x, q.y, q.z, turn=12 * k - 20)
    q = T @ Vector((0.58, 0.2, 0.76))
    oil_lamp(c, q.x, q.y, q.z)
    crowd(c, [(-3.4, 2.4, 0, 180), (3.7, 9.6, 0, -90), (3.6, 9.2, L1, 180), (-4.0, 5.0, L2, 180)])
    thing(c, 'stairs', 2.1, 10.0, 0, 90)
    mark(c, 'down', 5.05, 9.9, L1, 0)

    # .. the library: eleven books and a kettle
    S, tops = shelf(c, 5.48, 6.6, L1, -90, w=2.2, h=1.9, d=0.36, levels=4)
    tones = ('flat3f5563', 'flat7a3b34', 'flat5a4a38', 'flat4f6a4a')
    for k in range(11):
        q = S @ Vector(((-0.75, -0.2, 0.6)[k // 4], 0.0, tops[2] + 0.055 * (k % 4)))
        book(c, q.x, q.y, q.z, turn=-90 + 7 * (k % 3), m=tones[k % 4])  # she lays them down, in three piles
    for x in (-1.9, -0.2):  # and shelves that wait for more
        shelf(c, x, 2.62, L1, 180, w=1.5, h=1.9, d=0.36, levels=4)
    T = c.at(1.2, 7.2, L1, 0)
    table(c, T, w=1.4, d=0.8, only=(0,))
    tea_things(c, T, cups=1)
    q = T @ Vector((-0.4, 0.1, 0.765))
    sheet(c, q.x, q.y, q.z, turn=15)
    c.m.lathe([(0.0, 0.0), (0.2, 0.0), (0.24, 0.1), (0.24, 0.42), (0.19, 0.42), (0.19, 0.12), (0, 0.12)], mat('jar8a5a3c'), n=12, M=c.at(-1.4, 9.6, L1))  # a clay stove, the kettle on it
    c.m.lathe([(0.0, 0.44), (0.13, 0.44), (0.18, 0.52), (0.15, 0.64), (0.05, 0.68), (0.03, 0.72), (0, 0.72)], mat('hoopIron'), n=12, M=c.at(-1.4, 9.6, L1))
    c.m.strut((-1.26, 9.6, L1 + 0.56), (-1.1, 9.6, L1 + 0.68), 0.035, 0.035, mat('hoopIron'))
    c.cols.append([-1.65, 9.35, L1, -1.15, 9.85, L1 + 0.7])
    bench(c, -3.05, 6.2, L1, 90, 1.8)
    thing(c, 'kettle', -1.4, 8.7, L1, 180)
    thing(c, 'books', 4.4, 6.6, L1, 90)

    # .. the cellar: for sleeping, in theory. It has been swept
    pallet(c, 1.4, 9.0, L2, 0, 'kitCloth3f5873')
    mark(c, 'bed', 0.4, 9.0, L2, 90)
    jars(c, [(1.9, 4.2), (1.15, 4.15), (1.85, 4.95)], L2, 0.9)
    chest(c, c.at(-2.0, 3.95, L2, 180))
    for k in range(4):  # a shelf of candles, for a cloudy night
        c.m.lathe([(0, 0), (0.03, 0), (0.028, 0.16), (0, 0.17)], mat('candle'), n=7, M=c.at(-0.3 + 0.14 * k, 3.78, L2 + 1.36))
    c.m.box((-0.5, 3.6, L2 + 1.28), (0.4, 3.92, L2 + 1.34), wood['X'])
    pole(c, (2.25, 6.5, L2 + 0.05), (2.36, 6.5, L2 + 1.35), 0.018, wood['Z'])  # the broom, against the wall
    c.m.box((2.12, 6.36, L2), (2.3, 6.64, L2 + 0.3), mat('straw'))

    # .. light
    for x, y, z, r in ((-1.8, 6.0, 0, 9), (1.9, 6.0, 0, 9), (1.2, 7.2, L1, 9), (-1.8, 5.2, L1, 8), (-1.2, 7.0, L2, 8)):
        hang(c, x, y, z, r)
    for x, y, z in ((4.15, y1 + 1.25, -2.0), (-3.65, y2 + 1.25, -6.0)):  # a saucer on each landing
        oil_lamp(c, x, y, z)
        c.light(x, y - 0.4, z + 1.2, 5.5)
    view(c, 0.0, 2.6, 0, 180)
    view(c, 4.6, 3.4, L1, 150)


PLANS = {'yongsha': (rubbly('Sand', 'a88a5e')(yongsha), 'cavern_yongsha', 0.1),
         'sandReadersTower': (rubbly('Sand', 'a88a5e')(reader), 'cavern_sandReadersTower', 0.1),
         'coolCellar': (rubbly('Sand', 'a88a5e')(cool), 'cavern_coolCellar', 0.1),
         'waterUnderTheSand': (rubbly('Sand', 'a88a5e')(qanat), 'cavern_waterUnderTheSand', 0.12)}
