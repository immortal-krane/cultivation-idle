"""Inside the halls of the sects beyond the Foothills, which stand in Azure Cloud's own buildings (landmarks.great_hall) and opened till
now on Azure's hall of errands: the Hundred Pills' furnace hall and herb hall (Ember Wastes), the bell keepers' hall (Frostpeak), the
Nine Star hall (Soul Valley) and the hall of Myriad Beast Mountain (Venom Jungle).

Plans as in sectrooms.py, which lists them; a land's plan asks for one by its name: `"use": "pillHall"` on the hall's place.
"""
import math

from mathutils import Vector

import parts as P
from furniture import (altar, bed, books, chest, desk, display, lamp, mat, pot, rack, rug, shift, stores, stove, table, tea_things, vat, wares, wood)
from sectpieces import BLUE, GREEN, RED, SLATE, STRAW, banner, bench, cauldron, censer, chair, counter, cushion, dais, drawers, long_table, map_table, pillar, stacks, talisman_line

TAU = math.tau


def _pillars(h, xs, cloths, back=0.62):
    for k, x in enumerate(xs):
        for y in (h.f + 2.1, h.f + h.deep * back + 0.8):
            pillar(h.r, h.at(x, y), h.top - h.z)
            banner(h.r, h.r.at(x, y - 0.34, h.top - 0.35), cloth=cloths[k % len(cloths)])


def pillHall(h):
    """The Hundred Pills': a great furnace that is never let go cold, eight small ones in two rows for those who are learning, and the
    long table where every pill is weighed, cut open and argued over."""
    r = h.r
    h.shell('stone')
    _pillars(h, (-5.4, 5.4), (RED, STRAW))
    dais(r, h.at(0, h.b - 1.75), 4.2, 2.9)
    cauldron(r, shift(h.at(0, h.b - 1.7), z=0.18), 1.9)
    r.spot('stand', h.at(-2.75, h.b - 1.9, 90), 0, 0, 0, way=h.way + [(-2.35, h.f + 1.0), (-2.35, h.f + 3.4)], look='elder')
    for s in (-1, 1):
        for k, x in enumerate((3.4, 7.1)):
            for j, y in enumerate((h.f + 1.5, h.b - 2.5)):
                cauldron(r, h.at(s * x, y), 0.75)
                if (k + j + (s > 0)) % 2 == 0:
                    r.spot('stand', h.at(s * x, y + 0.95), 0, 0, 0, way=h.way + [(s * 2.35, h.f + 1.0), (s * 2.35, h.f + 3.4), (s * x, h.f + 3.4)], look='disciple')
        for k in range(3):
            drawers(r, h.at(s * (3.35 + 1.75 * k), h.b - 0.26), w=1.6, h=2.3)
        rack(r, h.at(s * (h.X - 0.24), h.f + 3.6, -90 * s), 2.4, 'pottery' if s < 0 else 'herbs', h=2.1)
        stores(r, h.at(s * 5.3, h.f + 0.42), w=1.7)
        pot(r, h.at(s * 1.75, h.f + 0.4), 1.1)
    T = h.at(0, h.f + 3.15)
    table(r, T, w=3.4, d=0.8, seats=0)
    wares(r, T, -1.55, 1.55, 0.12, 0.76, 'pottery', room=0.38)
    for k in range(9):  # the pills themselves, cut and whole, on their cloth
        P.ball(r.m, T @ Vector((-0.8 + 0.2 * k, -0.24, 0.785)), 0.026, mat('flat7a3b34' if k % 3 else 'kitGilt'), n=6, rings=4)
    r.m.box((-1.0, -0.36, 0.76), (1.0, -0.12, 0.766), mat('kitClothd8cdb2'), M=T)
    h.lamps((-6.6, h.f + 3.6), (-2.4, h.f + 2.2), (2.4, h.f + 2.2), (6.6, h.f + 3.6))


def herbHall(h):
    """Their herb hall: what the valley's slopes give, hung to dry, sorted, sliced and shut away in five hundred drawers."""
    r = h.r
    h.shell()
    for s in (-1, 1):
        for k in range(2):
            drawers(r, h.at(s * (0.95 + 1.75 * k), h.b - 0.26), w=1.65, h=2.3)
        rack(r, h.at(s * (h.X - 0.24), h.f + 2.0, -90 * s), 2.2, 'herbs' if s < 0 else 'basket', h=2.1)
        T = h.at(s * 2.5, h.f + h.deep * 0.5)
        table(r, T, w=1.9, d=0.8, seats=0)
        wares(r, T, -0.85, 0.85, 0.1, 0.76, 'herbs' if s < 0 else 'basket', room=0.36)
        r.spot('stand', h.at(s * 2.5, h.f + h.deep * 0.5 + 0.8), 0, 0, 0, way=h.way + [(s * 0.9, h.f + 1.0), (s * 0.9, h.f + h.deep * 0.5 + 0.8)], look='disciple' if s < 0 else 'elder')
        stores(r, h.at(s * 3.1, h.f + 0.4), w=1.5)
        # bunches on lines under the beams
        for j, y in enumerate((h.f + 1.5, h.f + h.deep * 0.72)):
            z, x0, x1 = h.z + 2.75, 0.8, h.X - 0.7
            P.pole(r.m, (s * x0, y, z), (s * x1, y, z), 0.014, r.dark['X'], n=5)
            for x in (x0 + 0.05, (x0 + x1) / 2, x1 - 0.05):
                P.pole(r.m, (s * x, y, z), (s * x, y, h.top), 0.006, r.dark['Z'], n=3)
            for k in range(int((x1 - x0) / 0.36)):
                x = s * (x0 + 0.2 + 0.36 * k)
                green = mat(('flat6b7a4a', 'flat8a9a48', 'flat7a5a3a', 'flat5f7a3f')[(k + j) % 4])
                at, long = r.at(x, y, z, 50 * k), 0.36 + 0.06 * (k % 3)
                r.m.lathe([(0, 0.02), (0.022, 0.0), (0.03, -0.05), (0.018, -0.08)], r.dark['Z'], n=5, M=at, smooth=False)  # tied by the stalks
                for q in range(6):  # its stalks, hanging out from the string
                    lean = at @ P.Matrix.Rotation(TAU * q / 6, 4, 'Z') @ P.Matrix.Translation((0.008, 0, -0.05)) @ P.Matrix.Rotation(-0.16 - 0.07 * (q % 2), 4, 'Y')
                    n = long * (0.8 + 0.1 * ((q * 2 + k) % 4))
                    r.m.lathe([(0, 0), (0.012, -0.3 * n), (0.05, -0.62 * n), (0.028, -0.85 * n), (0, -n)][::-1], green, n=4, M=lean @ P.Matrix.Diagonal((0.6, 1, 1, 1)), smooth=False)
    h.lamps((-2.4, h.f + 2.6), (2.4, h.f + 2.6), reach=6.5)


def bell(r, M, s=1.0):
    """A bronze bell as tall as a child in a red frame, and the pine trunk on ropes that rings it."""
    bronze = mat('kitBronze')
    H = 2.75
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.strut(M @ Vector((sx * 1.15, sy * 0.72, 0)), M @ Vector((sx * 1.0, sy * 0.3, H)), 0.17, 0.17, r.red['Z'])
            r.solid(M, (sx * 1.1 - 0.16, sy * 0.6 - 0.16, 0), (sx * 1.1 + 0.16, sy * 0.6 + 0.16, 2.4))
        r.m.box((sx * 1.05 - 0.09, -0.72, 0.5), (sx * 1.05 + 0.09, 0.72, 0.64), r.red['Y'], M=M)
    r.m.box((-1.45, -0.42, H), (1.45, -0.2, H + 0.2), r.red['X'], M=M)
    r.m.box((-1.45, 0.2, H), (1.45, 0.42, H + 0.2), r.red['X'], M=M)
    r.m.box((-0.13, -0.5, H + 0.2), (0.13, 0.5, H + 0.4), r.dark['Y'], M=M)
    B = shift(M, z=0.72)
    r.m.lathe([(0.62, 0.0), (0.66, 0.05), (0.6, 0.16), (0.56, 0.5), (0.53, 1.0), (0.46, 1.3), (0.28, 1.47), (0, 1.52)], bronze, n=18, M=B)
    r.m.lathe([(0, 1.3), (0.5, 0.9), (0.55, 0.0), (0.62, 0.0)], mat('dot3f3d3a'), n=18, M=B, hint=(0, 0, -1))
    for z, w in ((0.24, 0.6), (0.62, 0.565), (1.04, 0.54)):
        r.m.lathe([(w, z - 0.03), (w + 0.03, z), (w, z + 0.03)], bronze, n=18, M=B, smooth=False)
    r.m.lathe([(0.1, 1.5), (0.14, 1.62), (0.09, 1.76), (0, 1.8)], bronze, n=8, M=B)
    P.pole(r.m, B @ Vector((0, 0, 1.75)), B @ Vector((0, 0, 2.1)), 0.03, r.dark['Z'], n=5)
    r.solid(M, (-0.62, -0.62, 0.0), (0.62, 0.62, 2.4))


def bellHall(h):
    """The bell keepers': the small bell that answers the great one, mats for those who listen, and a stove, for it is Frostpeak."""
    r = h.r
    h.shell()
    _pillars(h, (-5.6, 5.6), (SLATE, BLUE))
    dais(r, h.at(0, h.b - 1.45), 4.0, 2.4)
    bell(r, shift(h.at(0, h.b - 1.4), z=0.18))
    a = r.at(2.2, h.b - 1.9, h.z + 1.42)
    P.pole(r.m, a @ Vector((-0.95, 0.4, 0)), a @ Vector((0.95, 0.4, 0.02)), 0.1, r.brown['X'], n=8)  # the log, drawn back
    for x in (-0.5, 0.6):
        P.pole(r.m, a @ Vector((x, 0.4, 0.08)), (2.2 + x, h.b - 1.5, h.top), 0.014, r.dark['Z'], n=4)
    for s in (-1, 1):
        for k in range(3):
            for j in range(2):
                look = ('elder' if s < 0 else 'disciple') if (k, j) == (0, 1) else 'disciple' if (k + 2 * j + (s > 0)) % 3 == 0 else None
                cushion(r, h.at(s * (1.35 + 1.25 * k), h.f + 1.7 + 1.45 * j, 180), STRAW if j else SLATE, look, h.way + [(s * 0.72, h.f + 1.7 + 1.45 * j)])
        books(r, h.at(s * 3.4, h.b - 0.22), w=1.7, h=2.1)
        bench(r, h.at(s * 7.4, h.f + 0.42), 2.4)
    stove(r, h.at(-h.X + 0.5, h.f + h.deep * 0.45, 90), w=1.7, way=h.way + [(-6.6, h.f + 1.2), (-7.4, h.f + h.deep * 0.45)])
    h.who('disciple')
    table(r, h.at(-7.5, h.b - 1.3), w=1.4, d=0.9, seats=0)
    tea_things(r, h.at(-7.5, h.b - 1.3), cups=4)
    stores(r, h.at(-5.4, h.b - 0.4), w=1.5)
    for k in range(2):  # who has the night watch sleeps here
        bed(r, h.at(h.X - 1.08, h.f + 2.0 + 2.6 * k, -90), w=1.0, cloth='kitCloth5f6e7a', way=h.way + [[(0.72, h.f + 1.7), (6.4, h.f + 1.5), (6.6, h.f + 1.8)], [(0.72, h.f + 3.15), (6.6, h.f + 4.4)]][k])
    chest(r, h.at(5.4, h.b - 0.35), w=1.0)
    h.lamps((-7.2, h.f + 3.4), (-2.4, h.f + 2.6), (2.4, h.f + 2.6), (7.2, h.f + 3.4))


def starHall(h):
    """The Nine Star Formation Pavilion's: a formation laid in the floor, the nine stars hung over it in the order they are walked, and
    the valley on a table, with pins where the qi runs backwards."""
    r = h.r
    h.shell('stone')
    cx, cy, K = 0.0, h.f + 1.55, 0.76
    gilt, pale, dark = mat('kitGilt'), mat('flate6dcc6'), mat('flat2f3a44')
    O = h.at(cx, cy)
    r.m.lathe([(1.78 * K, 0.0), (1.74 * K, 0.02), (0, 0.021)], dark, n=32, M=O, smooth=False, hint=(0, 0, 1))
    for a, b, z in ((1.62, 1.56, 0.028), (1.02, 0.97, 0.028)):
        r.m.lathe([(a * K, z), (b * K, z)], gilt, n=32, M=O, smooth=False, hint=(0, 0, 1))
    star = [Vector((1.3 * K * math.cos(TAU * k / 8 + TAU / 16), 1.3 * K * math.sin(TAU * k / 8 + TAU / 16), 0.024)) for k in range(8)] + [Vector((0, 0, 0.024))]
    walked = (5, 2, 7, 4, 8, 1, 6, 3, 0)
    for p, q in zip(walked, walked[1:]):  # the way from star to star
        r.m.strut(O @ star[p], O @ star[q], 0.035, 0.012, pale)
    for k, p in enumerate(star):
        r.m.lathe([(0.1, 0.024), (0.08, 0.045), (0, 0.046)], gilt, n=8, M=shift(O, p.x, p.y), smooth=False, hint=(0, 0, 1))
        z = h.top - h.z - 0.55 - 0.09 * walked.index(k)
        P.ball(r.m, O @ Vector((p.x, p.y, z)), 0.085, mat('lanternPaper9cc4ee'), n=8, rings=6)
        P.pole(r.m, O @ Vector((p.x, p.y, z + 0.07)), O @ Vector((p.x, p.y, h.top - h.z)), 0.008, r.dark['Z'], n=3)
    r.light(cx, cy, h.top - 0.9, 5.0)
    cushion(r, h.at(0, cy + 0.0, 0), SLATE, 'elder', h.way + [(0, cy - 1.0)])
    map_table(r, h.at(0, h.b - 0.45), w=2.0, d=0.8)
    for k in range(5):
        x, y = -0.6 + 0.29 * k, h.b - 0.55 + 0.1 * (k % 3)
        P.pole(r.m, (x, y, h.z + 0.77), (x, y, h.z + 1.0), 0.006, r.dark['Z'], n=3)
        r.m.box((x, y - 0.003, h.z + 0.93), (x + 0.09, y + 0.003, h.z + 1.0), mat('kitCloth7a3b34' if k % 2 else 'kitCloth3f5873'))
    r.spot('stand', h.at(-1.5, h.b - 0.75, 90), 0, 0, 0, way=h.way + [(-1.6, h.f + 1.0)], look='disciple')
    for s in (-1, 1):
        books(r, h.at(s * 3.0, h.b - 0.22), w=1.7, h=2.3)
        books(r, h.at(s * (h.X - 0.22), h.f + 1.6, -90 * s), w=1.9, h=2.1)
        cushion(r, h.at(s * 2.9, h.f + 1.7, 90 * s), STRAW, 'disciple' if s > 0 else None, h.way + [(s * 1.7, h.f + 1.0)])
        pot(r, h.at(s * 2.4, h.f + 0.4), 0.9)
    h.lamps((-3.2, h.f + 2.0), (3.2, h.f + 2.0), reach=6.0)


def beastHall(h):
    """Myriad Beast Mountain's: half a hall to eat in and half a stable with nobody in it at noon. Straw stalls along one wall, perches
    along the other, collars and bells and feed, and claw marks nobody has planed off the pillars."""
    r = h.r
    h.shell()
    _pillars(h, (-5.2, 5.2), (GREEN, RED))
    straw, oak = mat('straw'), r.brown
    for x in (-5.2, 5.2):
        for y in (h.f + 2.1, h.f + h.deep * 0.62 + 0.8):
            for k in range(4):  # raked down and round the shaft, in the wood itself
                line = [(x + 0.199 * math.sin(a), y - 0.199 * math.cos(a), h.z + z) for a, z in ((-0.45 + 0.24 * k, 1.5 - 0.05 * abs(k - 1.5)), (-0.6 + 0.24 * k, 1.22), (-0.8 + 0.24 * k, 0.92 + 0.06 * k))]
                for p, q in zip(line, line[1:]):
                    r.m.strut(p, q, 0.018, 0.018, mat('flatcdbf9c'))
    for k in range(4):  # the stalls, along the left end and the back
        x0 = -h.X + 0.05
        y0 = h.f + 0.45 + k * (h.deep - 0.7) / 4
        y1 = y0 + (h.deep - 0.7) / 4 - 0.14
        for y in (y0, y1):
            r.m.box((x0, y - 0.05, h.z), (x0 + 2.2, y + 0.05, h.z + 1.05), oak['X'], skip=('bottom',))
            r.m.box((x0 + 2.12, y - 0.08, h.z), (x0 + 2.28, y + 0.08, h.z + 1.3), oak['Z'], skip=('bottom',))
            r.cols.append([round(v, 3) for v in (x0, y - 0.07, h.z, x0 + 2.28, y + 0.07, h.z + 1.3)])
        r.m.lathe([(0.98, 0.0), (0.8, 0.14), (0.45, 0.09), (0, 0.07)], straw, n=11, M=h.at(x0 + 1.05, (y0 + y1) / 2) @ _flat(1.0, 0.72), smooth=False)
        r.m.lathe([(0, 0.02), (0.19, 0.02), (0.24, 0.16), (0.2, 0.16), (0.16, 0.06), (0, 0.06)], mat('vat4a4740'), n=9, M=h.at(x0 + 1.95, y1 - 0.32), smooth=False)
        r.m.box((x0 + 0.02, (y0 + y1) / 2 - 0.2, h.z + 1.5), (x0 + 0.05, (y0 + y1) / 2 + 0.2, h.z + 1.72), mat('kitTablet'))
    r.spot('stand', h.at(-h.X + 3.0, h.f + h.deep * 0.4, 90), 0, 0, 0, way=h.way + [(-3.6, h.f + 1.0), (-h.X + 3.1, h.f + 1.4)], look='disciple')
    for k in range(3):  # the perches, along the right end
        x, y = h.X - 0.95, h.f + 1.5 + k * (h.deep - 3.0) / 2
        zz = 1.55 + 0.25 * (k % 2)
        r.m.box((x - 0.06, y - 0.06, h.z), (x + 0.06, y + 0.06, h.z + zz), oak['Z'], skip=('bottom',))
        P.pole(r.m, (x, y - 0.62, h.z + zz), (x, y + 0.62, h.z + zz), 0.045, oak['Y'], n=7)
        r.m.lathe([(0.055, -0.2), (0.07, 0), (0.055, 0.2)], mat('kitClotha8864a'), n=7, M=r.at(x, y, h.z + zz) @ P.kit.rot_z(0) @ _tip(), smooth=False)
        r.m.lathe([(0.34, 0), (0.3, 0.08), (0, 0.06)], straw, n=9, M=h.at(x, y), smooth=False)
        r.cols.append([round(v, 3) for v in (x - 0.12, y - 0.12, h.z, x + 0.12, y + 0.12, h.z + zz)])
    for x in (-2.6, 2.6):
        long_table(r, h.at(x, h.f + h.deep * 0.48), 3.0, 'disciple', h.way)
    for k, goods in enumerate(('basket', 'mixed', 'herbs')):
        rack(r, h.at(-2.7 + 2.7 * k, h.b - 0.24), 2.3, goods, h=2.1)
    for x in (3.85, 6.5):  # a rail on two posts, before the window
        r.m.box((x - 0.05, h.b - 0.14, h.z), (x + 0.05, h.b - 0.04, h.z + 2.05), oak['Z'], skip=('bottom',))
    r.m.box((3.8, h.b - 0.08, h.z + 1.84), (6.55, h.b - 0.03, h.z + 1.98), oak['X'])
    for k in range(9):  # collars and leads and bells on their pegs, over the feed
        x = 5.2 - 0.02 + (k - 4) * 0.3
        z = h.z + 1.9
        r.m.box((x - 0.02, h.b - 0.19, z), (x + 0.02, h.b - 0.07, z + 0.04), oak['Y'])
        if k % 3 == 2:
            r.m.lathe([(0.07, -0.2), (0.05, -0.08), (0, -0.05)], mat('kitBronze'), n=8, M=r.at(x, h.b - 0.16, z), smooth=False)
        else:
            r.m.lathe([(0.12, -0.02), (0.14, 0), (0.12, 0.02)], mat('kitCloth7a3b34' if k % 2 else 'timber6f4827X'), n=9, M=r.at(x, h.b - 0.15, z - 0.12) @ _tip(), smooth=False)
    stores(r, h.at(5.2, h.b - 0.42), w=2.2)
    vat(r, h.at(7.4, h.b - 0.6), 1.0)
    chair(r, h.at(0, h.b - 1.15), 'elder', h.way + [(0, h.b - 2.2)], grand=True)
    rug(r, shift(h.at(0, h.b - 1.5), z=0.016), 2.6, 1.6, cloth=GREEN)
    h.lamps((-6.6, h.f + 3.4), (-2.2, h.f + 3.4), (2.2, h.f + 3.4), (6.6, h.f + 3.4))


def _flat(x, y):
    return P.Matrix.Diagonal((x, y, 1, 1))


def _tip():
    return P.Matrix.Rotation(math.pi / 2, 4, 'X')


PLANS = {f.__name__: f for f in (pillHall, herbHall, bellHall, starHall, beastHall)}
