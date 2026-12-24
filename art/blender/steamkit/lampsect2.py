"""The Returning Lamp Soul Sect's later stages (docs/world-plan/sects.md, stages 2 to 5): what lampsect.py, its first, has not got.

  the craft quarter    the lamp foundry with its stack; the paper, puppet and enchanting houses, one shell told apart by what
                       stands on the roof; the open drying shed
  the inner court      the soul lecture hall, the dream hall under its great low roof, the quiet cell, the bath
  the trial ground     the mirror hall, and a stand to watch the ring from
  the needles          the lookout and the bell tower, each on a collar of its own
  the head's court     the council hall, and the founder's shrine
  the quiet ward       the ward tower with its chains, and the sealed hall

Look, stones and lamps are lampsect.py's; how a house is put together is sectframe.py's; the rooms are in lamprooms2.py. What is
under the ward's seals, and who did what to the old sect, is told by nothing here: papers, boards and plaques are blank.
"""
import math
import random

from mathutils import Matrix, Vector

import country as C
import gathering as G
import kit
import kits
import lampsect as LS
import landmarks as L
import parts as P
import sect
import sectframe as F
from sectframe import shape

PAPER, STRAW, OLD = '#d8cdb2', '#c9b48a', '#a39a86'
V2 = (0.55, 0.42)

SHAPES = {
    'lampFoundry': shape(17.0, 14.0, [dict(half=(6.4, 4.4), bays=(5, 3), h=4.2)], g=0.5, at=(0.0, 0.0), roof=dict(reach=1.5, rise=2.0, top=(2.7, 0.95))),
    'lampPaperHouse': shape(12.5, 11.5, [dict(half=(4.6, 3.8), bays=(3, 2), h=3.5)], g=0.45, at=(0.0, 0.4), roof=dict(reach=1.3, rise=1.1, top=(3.3, 2.5))),
    'lampPuppetHouse': shape(12.5, 11.5, [dict(half=(4.6, 3.8), bays=(3, 2), h=3.5)], g=0.45, at=(0.0, 0.4), roof=dict(reach=1.3, rise=3.6, pearl=True)),
    'lampEnchantHouse': shape(12.5, 11.5, [dict(half=(4.6, 3.8), bays=(3, 2), h=3.5)], g=0.45, at=(0.0, 0.4), roof=dict(reach=1.3, rise=1.9, top=(1.5, 1.5))),
    'lampBath': shape(18.0, 13.5, [dict(half=(7.0, 4.3), bays=(5, 3), h=3.8)], g=0.5, at=(0.0, 0.5), roof=dict(reach=1.4, rise=1.6, top=(3.6, 1.2))),
    'soulLecture': shape(23.0, 18.5, [dict(half=(8.0, 5.4), bays=(5, 3), h=5.0, skirt=(2.3, 1.7), win=(0.7, 0.52)), dict(half=(5.4, 3.2), bays=(5, 3), h=2.0, win=(0.74, 0.5))],
                         g=1.0, at=(0.0, 0.6), stair=5.0, roof=dict(reach=1.9, rise=2.7, pearl=True), walk=1.5, ramp=True),
    'dreamHall': shape(20.0, 13.5, [dict(half=(7.6, 4.2), bays=(5, 3), h=3.4, win=(0.3, 0.26))], g=0.4, at=(0.0, 0.3), roof=dict(reach=2.1, rise=4.3, lift=0.6, horn=1.5)),
    'quietCell': shape(6.6, 7.4, [dict(half=(2.3, 2.2), h=3.1, stone=True, slits=(0, 1, 0.3, 0.5))], g=0.4, at=(0.0, 0.5), stair=1.8, door=(1.1, 2.1), roof=dict(reach=0.9, rise=1.9, lift=0.35, horn=0.7)),
    'mirrorHall': shape(17.0, 19.0, [dict(half=(5.6, 5.6), h=4.6, stone=True, skirt=(1.7, 1.3), slits=(0, 0, 0, 0)), dict(half=(3.6, 3.6), bays=(3, 3), h=1.7, win=(0.76, 0.5))],
                        g=0.7, at=(0.0, 1.6), stair=2.8, roof=dict(reach=1.6, rise=2.5, lift=0.5, horn=1.1, ball=True)),
    'wardTower': shape(9.6, 10.2, [dict(half=(2.8, 2.8), h=4.4, stone=True, slits=(0, 1, 0.26, 0.7))], g=0.5, at=(0.0, 0.3), stair=1.9, door=(1.2, 2.2), roof=dict(top='none')),
    'sealedHall': shape(16.5, 14.5, [dict(half=(6.0, 4.6), h=4.6, stone=True, slits=(0, 3, 0.24, 0.6))], g=0.9, at=(0.0, 0.4), stair=3.0, door=(2.0, 2.7), roof=dict(reach=1.5, rise=2.8, lift=0.35, horn=1.0)),
    'needleBell': shape(9.4, 10.0, [dict(half=(2.5, 2.3), h=3.3, stone=True, slits=(1, 1, 0.3, 0.6))], g=0.5, base='collar', at=(0.0, 0.7), door=(1.1, 2.1), roof=dict(reach=0.9, rise=0.7, top=(1.75, 1.6))),
    'lampCouncil': shape(27.0, 21.0, [dict(half=(8.4, 5.8), bays=(5, 3), h=4.8, skirt=(2.2, 2.2), win=(0.68, 0.5)), dict(half=(5.8, 3.6), bays=(5, 3), h=3.5, win=(0.66, 0.46))],
                         g=1.5, at=(0.0, 0.6), stair=5.2, roof=dict(reach=1.9, rise=2.8, pearl=True), walk=1.4, ramp=True),
}


class Look(LS.Look):
    plain, tilehex = LS.ASH, LS.TILE


def _up(spec, lod):
    return F.raised(spec, lod, SHAPES[spec['name'].replace('Open', '')], Look(), LS.Stones())


def _bronze():
    return kit.painted('kitBronze', '#5c5236', scale=5, depth=0.16, rough=0.5)


def _tallies(b, x, y, z, long, n=3):
    """Slips of blank paper on a cord."""
    if b.lod:
        return
    b.m.box((x - 0.012, y - 0.012, z - long), (x + 0.012, y + 0.012, z), G.dot(LS.BLACK), skip=('bottom', 'top'))
    for k in range(n):
        q = z - long * (k + 0.55) / n
        b.m.box((x - 0.07, y - 0.022, q - 0.2), (x + 0.07, y - 0.014, q), G.dot((PAPER, OLD)[(k + int(x * 5)) % 2]))


# -- the craft quarter ------------------------------------------------------------------------------------------------------

def foundry(spec, lod=0):
    """Where the lamps are cast: a broad low house, a louvre along its ridge, and behind it the tallest stack in the sect."""
    b = _up(spec, lod)
    g, m = b.g, b.m
    F.louvre(b, (2.7, 0.95), high=1.1)
    F.chimney(b, 4.1, 5.15, g, 10.4, w=1.35)
    F.sign(b, g + 3.1)
    F.lamps(b, (-1.7, 1.7), b.front - 0.6, g + 3.15, r=0.2)
    F.logs(b, -6.2, -3.2, 4.65, 5.5, g, rows=6)
    # the great lamp that waits for its rim to be chased, on a sledge
    x, y = -4.6, b.front - 1.35
    if lod < 2:
        for s in (-1, 1):
            m.box((x - 0.85, y + s * 0.38 - 0.08, g), (x + 0.85, y + s * 0.38 + 0.08, g + 0.18), b.look.wood['X'], skip=('bottom',))
        for q in (-0.5, 0, 0.5):
            m.box((x + q - 0.09, y - 0.55, g + 0.18), (x + q + 0.09, y + 0.55, g + 0.26), b.look.wood['Y'])
    m.lathe([(0, 0.26), (0.42, 0.26), (0.3, 0.4), (0.3, 0.52), (0.72, 0.8), (0.86, 1.16), (0.78, 1.16), (0.62, 0.84), (0, 0.74)], _bronze(), n=(20, 10, 6)[lod], M=Matrix.Translation((x, y, g)))
    F.solid(b, (x - 0.86, y - 0.66, g), (x + 0.86, y + 0.66, g + 1.16))
    # clay moulds in their straps, and jars of sand
    for k, (q, r) in enumerate(((3.6, 0.3), (4.35, 0.36), (5.2, 0.28))):
        y = b.front - 1.0 - 0.12 * (k % 2)
        if lod < 2:
            m.lathe([(0, 0), (r, 0), (r * 1.08, 0.3), (r * 0.8, 0.72), (r * 0.35, 0.8), (0, 0.8)], P.flat('#8a6a54'), n=12 if lod == 0 else 6, M=Matrix.Translation((q, y, g)))
        if lod == 0:
            for z in (0.2, 0.5):
                m.lathe([(r * 1.06, z), (r * 1.1, z), (r * 1.09, z + 0.05), (r * 1.02, z + 0.05)], LS._iron(), n=12, M=Matrix.Translation((q, y, g)), loop=True)
        F.solid(b, (q - r, y - r, g), (q + r, y + r, g + 0.8))
    F.jars(b, [(7.2, -1.0, g), (7.3, -0.2, g), (-7.2, 1.2, g)])
    F.patches(b, 9, shade=0.8)
    F.broom(b, -2.6, b.front - 0.24, g)
    b.things += [LS._thing('greatLamp', 'look', (-4.6, b.front - 1.35, g + 0.9), (-4.6, b.front - 2.45, g), 180), LS._thing('mouldRow', 'look', (4.35, b.front - 1.0, g + 0.5), (4.35, b.front - 1.95, g), 180)]
    return F.done(b)


def craft_house(spec, lod=0):
    """One shell for three crafts. Paper: an open loft where the sheets dry. Puppets: a steep roof, and a frame on the terrace
    with one hanging in it. Enchanting: a bronze ring that turns on the roof."""
    b, craft = _up(spec, lod), spec['craft']
    m, look, g, wood, dark, front = b.m, b.look, b.g, b.look.wood, b.look.frame, b.front
    cy = b.sh.at[1]
    F.sign(b, g + 2.86, w=1.6, h=0.36)
    if craft == 'paper':
        floor, beam = F.loft(b, (3.3, 2.5), high=2.6, bays=(3, 2))
        for k, y in enumerate((-1.9, -0.65, 0.65, 1.9)):
            F.papers(b, -3.0, 3.0, cy + y, beam - 0.05, (PAPER, '#e6dcc6', STRAW, '#cfc4d6')[k:] + (PAPER, '#e6dcc6', STRAW)[:k], long=1.15, w=0.42)
        x = 3.35  # the vat the pulp stands in, a frame leaning on it
        F.P.barrel(m, P.planked(LS.WOOD, 0.14), LS._iron(), r=0.42, h=0.74, M=Matrix.Translation((x, front - 0.8, g))) if lod < 2 else None
        F.solid(b, (x - 0.42, front - 1.22, g), (x + 0.42, front - 0.38, g + 0.74))
        if lod == 0:
            M = Matrix.Translation((x - 0.95, front - 0.42, g)) @ Matrix.Rotation(math.radians(14), 4, 'X')
            for s in (-1, 1):
                m.box((s * 0.36 - 0.03, -0.02, 0), (s * 0.36 + 0.03, 0.02, 1.1), wood['Z'], M=M)
                m.box((-0.36, -0.018, 0.55 + s * 0.5 - 0.025), (0.36, 0.018, 0.55 + s * 0.5 + 0.025), wood['X'], M=M)
            m.box((-0.33, -0.006, 0.08), (0.33, 0.006, 1.02), P.flat(PAPER), M=M)
        b.things.append(LS._thing('pulpVat', 'work', (x, front - 0.8, g + 0.7), (x, front - 1.75, g), 180))
    elif craft == 'puppet':
        x0, x1, y, z = -5.5, -4.0, front - 1.6, g + 2.55  # a frame of black timber, and one that hangs in it, waiting for its foot
        px = 2.75  # the finished ones stand to either side of the door, a cold lamp in the raised hand
        for s in (-1, 1):
            F.solid(b, (s * px - 0.4, front - 0.95, g), (s * px + 0.4, front - 0.35, g + 1.75))
            if lod < 2:
                F.figure(m, Matrix.Translation((s * px, front - 0.65, g)) @ kit.rot_z(-8 * s), P.timber('#8a6a48'), dark, s=1.05, arms=((-0.15, 0.2), (0.35, 1.35)) if s < 0 else ((-0.35, 1.35), (0.15, 0.2)), legs=(0.05, -0.05), n=8 if lod == 0 else 5)
            else:
                m.box((s * px - 0.22, front - 0.78, g), (s * px + 0.22, front - 0.55, g + 1.7), P.timber('#8a6a48')['Z'], skip=('bottom',))
        for x in (x0, x1):
            m.box((x - 0.08, y - 0.08, g), (x + 0.08, y + 0.08, z), dark['Z'], skip=('bottom',))
            m.box((x - 0.1, y - 0.5, g), (x + 0.1, y + 0.5, g + 0.14), dark['Y'], skip=('bottom',))
            if lod < 2:
                for t in (-1, 1):
                    m.strut((x, y + t * 0.42, g + 0.1), (x, y + t * 0.06, g + 0.8), 0.08, 0.08, dark['Y'])
        m.box((x0 - 0.3, y - 0.09, z), (x1 + 0.3, y + 0.09, z + 0.18), dark['X'])
        F.solid(b, (x0 - 0.12, y - 0.5, g), (x1 + 0.12, y + 0.5, z + 0.18))
        if lod < 2:
            mid = (x0 + x1) / 2
            P.pole(m, (mid, y, g + 1.98), (mid, y, z), 0.014, LS._iron(), n=4)
            F.figure(m, Matrix.Translation((mid, y, g + 0.42)), P.timber('#8a6a48'), dark, s=0.95, arms=((-0.5, 0.4), (0.35, 0.7)), legs=(0.12, -0.02), n=8 if lod == 0 else 5)
        b.things.append(LS._thing('hungPuppet', 'look', ((x0 + x1) / 2, y, g + 1.4), (-2.9, y, g), 90))
    else:
        z, k = b.end, 1.5  # a stone drum, and on it a ring that turns, a small lamp at each of eight places
        m.box((-k - 0.12, cy - k - 0.12, z - 0.3), (k + 0.12, cy + k + 0.12, z + 0.14), dark['X'], skip=('bottom',))
        n = (28, 12, 8)[lod]
        m.lathe([(1.1, 0.14), (1.0, 0.7), (1.12, 0.78), (1.12, 0.9), (0, 0.9)], b.S.face, n=n, M=Matrix.Translation((0, cy, z)), smooth=False)
        R = Matrix.Translation((0, cy, z + 2.35)) @ kit.rot_z(24) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(1.12, -0.07), (1.3, -0.07), (1.3, 0.07), (1.12, 0.07)], _bronze(), n=n, M=R, loop=True, smooth=lod == 0)
        if lod < 2:
            R2 = Matrix.Translation((0, cy, z + 2.35)) @ kit.rot_z(-50) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(0.8, -0.05), (0.92, -0.05), (0.92, 0.05), (0.8, 0.05)], _bronze(), n=n, M=R2, loop=True)
        m.box((-0.08, cy - 0.08, z + 0.9), (0.08, cy + 0.08, z + 1.1), dark['Z'], skip=('bottom', 'top'))
        P.ball(m, (0, cy, z + 2.35), 0.36, G.lit(LS.WARM), n=(14, 8, 6)[lod], rings=(9, 5, 4)[lod])
        if lod < 2:
            P.pole(m, (0, cy, z + 1.0), (0, cy, z + 2.05), 0.035, _bronze(), n=6)
            for j in range(8):
                a = 2 * math.pi * j / 8
                p = R @ Vector((1.21 * math.cos(a), 1.21 * math.sin(a), 0))
                m.box(tuple(p + Vector((-0.09, -0.09, -0.12))), tuple(p + Vector((0.09, 0.09, 0.14))), LS._paper(j % 3 != 1))
        F.solid(b, (-k, cy - k, z - 0.3), (k, cy + k, z + 3.6))
        b.end = z + 3.65
        for s in (-1, 1):  # a stone table outside for what is to be read before it is touched
            x = s * 3.3
            m.box((x - 0.55, front - 1.0, g + 0.62), (x + 0.55, front - 0.4, g + 0.74), b.S.dressed)
            m.box((x - 0.36, front - 0.88, g), (x + 0.36, front - 0.52, g + 0.62), b.S.face, skip=('bottom', 'top'))
            F.solid(b, (x - 0.55, front - 1.0, g), (x + 0.55, front - 0.4, g + 0.74))
            if lod == 0:
                LS._cup(m, (x - 0.25, front - 0.7, g + 0.74), s > 0, s=1.4)
                m.lathe([(0.1, 0.74), (0.17, 0.74), (0.17, 0.78), (0.1, 0.78)], _bronze(), n=14, M=Matrix.Translation((x + 0.2, front - 0.7, g)), loop=True)
    F.lamps(b, (-1.45, 1.45), front - 0.55, g + 2.95, r=0.16)
    F.patches(b, 6, shade=0.82)
    F.jars(b, [(-5.4, 2.6, g), (-5.45, 1.85, g)], scale=0.8)
    if craft != 'puppet':
        F.bench(b, -3.4, front - 0.45, g, w=1.5)
        b.things.append(LS._thing('bench', 'sit', (-3.4, front - 0.45, g + 0.47), (-3.4, front - 1.05, g), 0))
    return F.done(b)


def dry_shed(spec, lod=0):
    """An open roof over drying racks: sticks of incense on trays along the back, sheets of paper hung in front of them."""
    look, S, m, rnd, cols = LS._begin(spec, lod)
    w, d, h, g = spec['w'], spec['d'], 3.0, 0.25
    b = F.NS(m=m, look=look, S=S, rnd=rnd, cols=cols, lod=lod, g=g)
    m.box((-w / 2, -d / 2, -0.8), (w / 2, d / 2, g), S.dressed, skip=('bottom',))
    cols.append(((-w / 2, -d / 2, -0.8), (w / 2, d / 2, g)))
    hx, hy, n = w / 2 - 0.55, d / 2 - 0.55, 3
    xs = [-hx + 2 * hx * i / n for i in range(n + 1)]
    for x in xs:
        for y in (-hy, hy):
            m.box((x - 0.1, y - 0.1, g), (x + 0.1, y + 0.1, g + h), look.frame['Z'], skip=('bottom', 'top'))
            cols.append(((x - 0.12, y - 0.12, g), (x + 0.12, y + 0.12, g + h)))
            if lod == 0:
                P.foot(m, x, y, g - 0.01, S.dark, size=0.14, height=0.16)
    for y in (-hy, hy):
        m.box((-hx - 0.25, y - 0.09, g + h - 0.24), (hx + 0.25, y + 0.09, g + h), look.frame['X'])
    if lod == 0:
        for x in xs:
            for y in (-hy, hy):
                for s in (-1, 1):
                    if -hx <= x + s * 0.7 <= hx:
                        m.strut((x, y, g + h - 0.95), (x + s * 0.7, y, g + h - 0.16), 0.08, 0.08, look.frame['X'])
    end = LS._hip(m, look, (0, 0), (hx, hy), g + h, 0.95, 1.6, lod, lift=0.3, horn=0.8)
    things = []
    for i, (a, c) in enumerate(zip(xs, xs[1:])):  # a rack in each bay, five trays high
        x0, x1, y0, y1 = a + 0.25, c - 0.25, hy - 1.05, hy - 0.2
        for x in (x0, x1):
            for y in (y0, y1):
                m.box((x - 0.035, y - 0.035, g), (x + 0.035, y + 0.035, g + 2.0), look.wood['Z'], skip=('bottom',)) if lod < 2 else None
        for k in range(5):
            z = g + 0.3 + 0.4 * k
            m.box((x0, y0, z), (x1, y1, z + 0.035), look.wood['X'])
            if lod < 2:
                run = (x1 - x0 - 0.1) / 3
                for j in range(3):
                    if (i + j + k) % 5 == 3:
                        continue
                    q = x0 + 0.05 + run * (j + 0.5)
                    m.box((q - run * 0.44, y0 + 0.06, z + 0.035), (q + run * 0.44, y1 - 0.06, z + 0.07 + 0.02 * (j % 2)), P.flat(('#6a4038', '#7a6238', '#5d4a52')[(i + k + j) % 3]), skip=('bottom',))
        cols.append(((x0, y0, g), (x1, y1, g + 2.0)))
        things.append(LS._thing(f'dryRack{i}', 'work', ((x0 + x1) / 2, y0, g + 1.1), ((x0 + x1) / 2, y0 - 0.65, g), 180))
        F.papers(b, a + 0.2, c - 0.2, -hy + 0.12, g + h - 0.36, (PAPER, STRAW, '#e6dcc6'), long=0.62, w=0.3)
    if lod < 2:
        for x in (-1.6, 1.6):
            P.basket(m, Vector((x, -hy + 0.75, g)), r=0.26, h=0.3)
        cols += [((x - 0.26, -hy + 0.49, g), (x + 0.26, -hy + 1.01, g + 0.3)) for x in (-1.6, 1.6)]
    LS._hanging(m, (0, 0, g + h + 0.2), 0.18, True, lod)
    return L._out(m, cols, end, things=things)


# -- the inner court ---------------------------------------------------------------------------------------------------------

def bath(spec, lod=0):
    """The bath: a long louvre that steams all evening, the furnace's stack and its wood behind, buckets by the door."""
    b = _up(spec, lod)
    g, m = b.g, b.m
    F.louvre(b, (3.6, 1.2), high=1.25, rise=1.1)
    F.chimney(b, -5.6, 5.45, g, 8.0, w=1.0)
    F.logs(b, -4.4, -0.8, 5.0, 5.8, g, rows=7)
    F.sign(b, g + 2.92, w=1.7, h=0.38)
    F.lamps(b, (-1.6, 1.6, -6.2, 6.2), b.front - 0.6, g + 2.95, r=0.17)
    for s in (-1, 1):
        F.bench(b, s * 3.9, b.front - 0.45, g, w=2.2)
        b.things.append(LS._thing(f'bench{int(s > 0)}', 'sit', (s * 3.9, b.front - 0.45, g + 0.47), (s * 3.9, b.front - 1.05, g), 0))
    x = 6.35  # buckets on a stand, a dipper over each
    if lod < 2:
        for z in (0.35, 0.95):
            m.box((x - 0.55, b.front - 0.62, g + z), (x + 0.55, b.front - 0.22, g + z + 0.05), b.look.wood['X'])
        for s in (-1, 1):
            m.box((x + s * 0.5 - 0.04, b.front - 0.62, g), (x + s * 0.5 + 0.04, b.front - 0.22, g + 1.3), b.look.wood['Z'], skip=('bottom',))
        if lod == 0:
            for z in (0.4, 1.0):
                for q in (-0.28, 0.02, 0.32):
                    m.lathe([(0, 0), (0.11, 0), (0.14, 0.2), (0.12, 0.2), (0.1, 0.03), (0, 0.03)], P.planked('#9a7a52', 0.08), n=9, smooth=False, M=Matrix.Translation((x + q, b.front - 0.42, g + z)))
    F.solid(b, (x - 0.55, b.front - 0.65, g), (x + 0.55, b.front - 0.2, g + 1.3))
    b.things.append(LS._thing('buckets', 'take', (x, b.front - 0.42, g + 1.0), (x, b.front - 1.25, g), 180))
    F.patches(b, 8, shade=0.8)
    return F.done(b)


def lecture(spec, lod=0):
    """The soul lecture hall: a posted walk all round, and over the ridge a band of lattice so that the middle of the room is lit
    from above. One bell at the corner of the terrace calls the hour."""
    b = _up(spec, lod)
    g, m, S, (w, d) = b.g, b.m, b.S, (spec['w'], spec['d'])
    F.sign(b, g + 3.3, w=2.6, h=0.6)
    y = b.front - 1.5
    F.lamps(b, (-7.6, -4.6, -1.7, 1.7, 4.6, 7.6), y, g + 3.98, r=0.21)
    e, f = w / 2 - 0.25, d / 2 - 0.25
    for p, q in (((-e, -f), (-3.2, -f)), ((3.2, -f), (e, -f)), ((-e, -f), (-e, f)), ((e, -f), (e, f)), ((-e, f), (e, f))):
        L._balustrade(m, S, p, q, g, lod) if lod < 2 else None
        F.solid(b, (min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, g), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, g + 0.95))
    x, y = -9.9, -7.6  # the hour bell in its frame
    for s in (-1, 1):
        m.box((x + s * 0.8 - 0.1, y - 0.1, g), (x + s * 0.8 + 0.1, y + 0.1, g + 2.5), b.look.frame['Z'], skip=('bottom',))
        F.solid(b, (x + s * 0.8 - 0.12, y - 0.12, g), (x + s * 0.8 + 0.12, y + 0.12, g + 2.5))
    m.box((x - 1.15, y - 0.09, g + 2.25), (x + 1.15, y + 0.09, g + 2.45), b.look.frame['X'])
    m.taper((x, y), g + 2.5, g + 2.95, (2.9, 1.2), (2.2, 0.12), b.look.roof(1)['tile'])
    L._bell(m, (x, y, g + 2.05), r=0.42) if lod < 2 else m.box((x - 0.36, y - 0.36, g + 1.1), (x + 0.36, y + 0.36, g + 2.0), _bronze())
    F.solid(b, (x - 0.42, y - 0.42, g + 1.0), (x + 0.42, y + 0.42, g + 2.2))
    b.things.append(LS._thing('hourBell', 'ring', (x, y, g + 1.5), (x, y - 0.95, g), 180))
    return F.done(b)


def dream_hall(spec, lod=0):
    """Low walls under a roof as tall as they are twice over, hardly a window: a house drawn down over its ears. Bronze rods hang
    in rows under the eaves and sound against each other when the wind is right."""
    b = _up(spec, lod)
    g, m = b.g, b.m
    F.sign(b, g + 2.9, w=1.5, h=0.32)
    z, y = g + 2.95, b.front - 1.35
    for s in (-1, 1):
        for i in range(3 if lod < 2 else 0):
            x = s * (2.6 + 2.0 * i)
            m.box((x - 0.55, y - 0.03, z - 0.06), (x + 0.55, y + 0.03, z), b.look.wood['X'])
            P.pole(m, (x, y, z), (x, y, z + 0.5), 0.012, G.dot(LS.BLACK), n=4)
            for k in range(5 if lod == 0 else 0):
                q = x - 0.42 + 0.21 * k
                P.pole(m, (q, y, z - 0.42 - 0.07 * ((k * 3) % 5)), (q, y, z - 0.12), 0.022, _bronze(), n=6)
                m.box((q - 0.004, y - 0.004, z - 0.13), (q + 0.004, y + 0.004, z - 0.05), G.dot(LS.BLACK), skip=('bottom', 'top'))
        LS._standing(m, (s * 1.75, b.front - 1.6, g + 0.55), s < 0, lod)
        m.box((s * 1.75 - 0.2, b.front - 1.8, g), (s * 1.75 + 0.2, b.front - 1.4, g + 0.55), b.S.face, skip=('bottom',))
        F.solid(b, (s * 1.75 - 0.22, b.front - 1.82, g), (s * 1.75 + 0.22, b.front - 1.38, g + 1.3))
    b.things.append(LS._thing('windRods', 'look', (2.6, y, z - 0.3), (2.6, y - 0.95, g), 180))
    F.patches(b, 6, shade=0.86)
    return F.done(b)


def quiet_cell(spec, lod=0):
    """One room for one person, of stone a forearm thick. A lamp over the door says whether somebody is in it."""
    b = _up(spec, lod)
    g, m, y = b.g, b.m, b.front
    m.box((-0.05, y - 0.62, g + 2.82), (0.05, y, g + 2.9), b.look.frame['Y'])
    LS._hanging(m, (0, y - 0.52, g + 2.84), 0.12, True, lod)
    x = 1.65  # a bowl set down, a flat stone to sit and take shoes off
    m.box((-x - 0.45, y - 0.62, g), (-x + 0.4, y - 0.2, g + 0.36), b.S.dressed, skip=('bottom',))
    F.solid(b, (-x - 0.45, y - 0.62, g), (-x + 0.4, y - 0.12, g + 0.36))
    if lod == 0:
        m.lathe([(0, 0), (0.07, 0), (0.12, 0.08), (0.1, 0.08), (0, 0.03)], G.dot(LS.FOOT), n=10, M=Matrix.Translation((x, y - 0.35, g)))
        _tallies(b, x + 0.35, y - 0.12, g + 2.1, 0.8, n=2)
    b.things.append(LS._thing('doorStone', 'sit', (-x, y - 0.42, g + 0.36), (-x, y - 1.0, g), 0))
    return F.done(b)


# -- the trial ground ------------------------------------------------------------------------------------------------------------

def mirror_hall(spec, lod=0):
    """Dark walls with no window in them and three great steel mirrors on each side; before the door two still basins, so that
    one walks in between one's own reflections."""
    b = _up(spec, lod)
    g, m, S, (w, d), (cx, cy), (hx, hy) = b.g, b.m, b.S, (spec['w'], spec['d']), b.sh.at, b.lv[0].half
    steel, n = sect._steel(), (28, 14, 8)[lod]
    for face, out in ((90, hx), (-90, hx), (180, hy)):
        for k in (-1, 0, 1):
            M = Matrix.Translation((cx, cy, g + 2.35)) @ kit.rot_z(face) @ Matrix.Translation((k * 3.45, -out + 0.06, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            m.lathe([(1.22, 0), (1.22, 0.14), (1.02, 0.18), (1.02, 0.1)], _bronze(), n=n, M=M, smooth=False)
            m.lathe([(1.03, 0.1), (0.6, 0.125), (0, 0.13)], steel, n=n, M=M)
    for s in (-1, 1):
        M = Matrix.Translation((s * 3.55, cy - hy, g + 2.35)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        m.lathe([(1.22, -0.05), (1.22, 0.14), (1.02, 0.18), (1.02, 0.1)], _bronze(), n=n, M=M, smooth=False)
        m.lathe([(1.03, 0.1), (0.6, 0.125), (0, 0.13)], steel, n=n, M=M)
        x0, x1, y0, y1 = s * 4.4 - 2.2, s * 4.4 + 2.2, -d / 2 + 0.9, cy - hy - 1.9  # the basins
        for lo, hi in (((x0, y0, g), (x1, y0 + 0.24, g + 0.4)), ((x0, y1 - 0.24, g), (x1, y1, g + 0.4)), ((x0, y0 + 0.24, g), (x0 + 0.24, y1 - 0.24, g + 0.4)), ((x1 - 0.24, y0 + 0.24, g), (x1, y1 - 0.24, g + 0.4))):
            m.box(lo, hi, S.dressed, skip=('bottom',))
        F.solid(b, (x0, y0, g), (x1, y1, g + 0.42))
        m.box((x0 + 0.24, y0 + 0.24, g), (x1 - 0.24, y1 - 0.24, g + 0.28), kit.painted('stillWater', '#17121f', scale=2, depth=0.03, rough=0.5), skip=('bottom',))
        if lod == 0:
            for q in ((x0 + 1.1, y0 + 0.9), (x1 - 0.9, y1 - 0.8)):
                LS.kits.PROPS['lampFloat'](_At(m, (q[0], q[1], g + 0.27)), {'lit': s > 0})
    F.sign(b, g + 3.75, w=1.7, h=0.4, out=0.2)
    F.lamps(b, (-1.75, 1.75), b.front - 0.7, g + 3.7, r=0.19)
    b.things += [LS._thing('basinL', 'look', (-4.4, -6.5, g + 0.3), (-1.7, -6.5, g), 90), LS._thing('basinR', 'look', (4.4, -6.5, g + 0.3), (1.7, -6.5, g), -90)]
    return F.done(b)


class _At:
    """A model seen from another place: a prop's recipe, which draws at the origin, set down where it is wanted."""
    def __init__(self, m, at):
        self._m, self._t = m, Matrix.Translation(at)

    def __getattr__(self, name):
        f, T = getattr(self._m, name), self._t

        def go(*a, M=None, **k):
            return f(*a, M=T @ (M or Matrix.Identity(4)), **k)
        return go


def lamp_stand(spec, lod=0):
    b = F.stand(spec, lod, Look(), LS.Stones())
    F.lamps(b, [(p + q) / 2 for p, q in zip(b.xs, b.xs[1:])], b.y0 - 0.1, b.beam, r=0.2)
    F.jars(b, [(-spec['w'] / 2 + 0.5, b.y0 - 0.3, b.g)], scale=0.7)
    return F.done(b)


# -- the needles --------------------------------------------------------------------------------------------------------------------

def lookout(spec, lod=0):
    """An open pavilion on a needle: a bench on three sides, a roof in two steps, and a lamp the whole basin can see."""
    look, S, m, rnd, cols = LS._begin(spec, lod)
    w, d, g, k = spec['w'], spec['d'], 0.35, 2.15
    F.collar(m, S, look, w, d, lod, cols)
    m.box((-k - 0.55, -k - 0.55, 0), (k + 0.55, k + 0.55, g), S.face, skip=('bottom',))
    m.box((-1.2, -k - 0.95, 0), (1.2, -k - 0.55, g / 2), S.dressed, skip=('bottom',))
    cols += [((-k - 0.55, -k - 0.55, 0), (k + 0.55, k + 0.55, g)), ((-1.2, -k - 0.95, 0), (1.2, -k - 0.55, g / 2))]
    L._posts(m, look, S, (0, 0), (k, k), 1, 1, g, g + 3.3, 0.16, lod)
    cols += [((sx * k - 0.18, sy * k - 0.18, g), (sx * k + 0.18, sy * k + 0.18, g + 3.3)) for sx in (-1, 1) for sy in (-1, 1)]
    L._eaves(m, look, [-k, k], [-k, k], g + 3.3, lod, n=2, reach=0.5)
    things = []
    for i, (a, c, f) in enumerate((((-k + 0.2, k - 0.2), (k - 0.2, k - 0.2), 0), ((-k + 0.2, -k + 0.5), (-k + 0.2, k - 0.2), 90), ((k - 0.2, -k + 0.5), (k - 0.2, k - 0.2), -90))):  # seats with a leaning rail
        x0, x1, y0, y1 = min(a[0], c[0]) - 0.2, max(a[0], c[0]) + 0.2, min(a[1], c[1]) - 0.2, max(a[1], c[1]) + 0.2
        if lod < 2:
            m.box((x0, y0, g + 0.4), (x1, y1, g + 0.46 + 0.004 * i), look.wood['X' if f == 0 else 'Y'])
            for p in (a, c, ((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)):
                m.box((p[0] - 0.06, p[1] - 0.06, g), (p[0] + 0.06, p[1] + 0.06, g + 0.4), look.wood['Z'], skip=('bottom', 'top'))
            o = Vector((0, 1, 0)) if f == 0 else Vector((-1 if f == 90 else 1, 0, 0))
            p, q = Vector((*a, 0)) + o * 0.32, Vector((*c, 0)) + o * 0.32
            m.strut(p + Vector((0, 0, g + 0.95)), q + Vector((0, 0, g + 0.95)), 0.07, 0.07, look.frame['X' if f == 0 else 'Y'])
            for j in range(9 if lod == 0 else 0):
                t = p + (q - p) * j / 8
                m.strut(t - o * 0.16 + Vector((0, 0, g + 0.45)), t + Vector((0, 0, g + 0.95)), 0.03, 0.03, look.frame['Z'])
        cols.append(((x0, y0, g), (x1, y1, g + 0.47)))
        mid = ((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
        things.append(LS._thing(f'seat{i}', 'sit', (*mid, g + 0.46), (mid[0] * 0.62, mid[1] * 0.62, g), f))
    z = LS._hip(m, look, (0, 0), (k, k), g + 3.3, 1.35, 1.25, lod, top=(1.1, 1.1), lift=0.5, horn=1.1)
    if lod < 2:
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * 1.0 - 0.08, sy * 1.0 - 0.08, z - 0.2), (sx * 1.0 + 0.08, sy * 1.0 + 0.08, z + 0.95), look.frame['Z'], skip=('bottom', 'top'))
    m.box((-1.12, -1.12, z - 0.2), (1.12, 1.12, z + 0.06), look.frame['X'], skip=('bottom',))
    m.lathe([(0.3, 0.06), (0.52, 0.3), (0.52, 0.62), (0.3, 0.88)], G.lit(LS.WARM), n=(12, 8, 6)[lod], M=Matrix.Translation((0, 0, z)), hint=lambda c: Vector((c.x, c.y, 0)))
    end = LS._hip(m, look, (0, 0), (1.0, 1.0), z + 0.95, 1.0, 1.7, lod, lift=0.4, horn=0.8, ball=True)
    cols.append(((-k - 0.4, -k - 0.4, g + 3.1), (k + 0.4, k + 0.4, end)))
    # the sighting stone: a slab with a notch cut for each needle
    y = 0.35
    m.taper((0, y), g, g + 0.85, (0.5, 0.5), (0.4, 0.4), S.face, skip=('bottom',))
    m.lathe([(0, 0.85), (0.42, 0.85), (0.42, 0.95), (0.16, 0.95), (0.14, 0.93), (0, 0.93)], S.dressed, n=(12, 8, 6)[lod], M=Matrix.Translation((0, y, g)), smooth=False)
    cols.append(((-0.42, y - 0.42, g), (0.42, y + 0.42, g + 0.95)))
    things.append(LS._thing('sightingStone', 'look', (0, y, g + 0.95), (0, y - 0.95, g), 180))
    return L._out(m, cols, end, things=things)


def needle_bell(spec, lod=0):
    """The bell of the needles: a small stone room for whoever keeps the hours, the open bell over it, a pointed roof."""
    b = _up(spec, lod)
    m, look, g, (cx, cy) = b.m, b.look, b.g, b.sh.at
    z0 = b.end
    F.loft(b, (1.7, 1.55), high=3.3, bays=(1, 1), rail=True, reach=1.3, rise=2.7, r=0.16, ball=True, horn=1.2)
    m.box((-1.7, cy - 0.14, z0 + 2.62), (1.7, cy + 0.14, z0 + 2.92), look.frame['X'])
    L._bell(m, (0, cy, z0 + 2.62), r=0.78) if lod < 2 else m.lathe([(0.78, 0.8), (0.6, 1.4), (0.35, 2.55), (0, 2.6)], _bronze(), n=6, M=Matrix.Translation((0, cy, z0)))
    if lod < 2:  # the log that strikes it, on two ropes
        zz = z0 + 1.35
        P.pole(m, (0.95, cy - 0.0, zz), (2.4, cy, zz), 0.1, look.wood['X'], n=8 if lod == 0 else 5)
        for x in (1.25, 1.62):
            P.pole(m, (x, cy, zz), (x, cy, z0 + 2.62), 0.014, G.dot(LS.BLACK), n=4)
    LS._hanging(m, (0, b.front - 0.62, g + 2.92), 0.13, True, lod)
    m.box((-0.05, b.front - 0.72, g + 2.9), (0.05, b.front, g + 2.98), look.frame['Y'])
    F.ladder(b, (-2.75, cy + 0.6, g - 0.1), (-1.95, cy + 0.6, z0 + 0.3))
    F.solid(b, (-2.8, cy + 0.36, 0), (-2.5, cy + 0.84, 2.2))
    return F.done(b)


# -- the head's court -----------------------------------------------------------------------------------------------------------------

def council(spec, lod=0):
    """The council hall, at the foot of the great needle: broad, grave, two storeys behind a posted walk, and at the corners of its
    terrace two stone lamp towers a man could stand in."""
    b = _up(spec, lod)
    g, m, S, look, (w, d) = b.g, b.m, b.S, b.look, (spec['w'], spec['d'])
    F.sign(b, g + 3.3, w=2.8, h=0.62)
    F.lamps(b, (-8.0, -4.9, -1.75, 1.75, 4.9, 8.0), b.front - 1.4, g + 3.78, r=0.22)
    e, f = w / 2 - 0.25, d / 2 - 0.25
    for s in (-1, 1):
        x, y = s * (w / 2 - 1.7), -d / 2 + 1.7
        m.taper((x, y), g, g + 0.9, (2.1, 2.1), (1.8, 1.8), S.base, skip=('bottom',))
        m.box((x - 1.0, y - 1.0, g + 0.9), (x + 1.0, y + 1.0, g + 1.1), S.dressed)
        m.box((x - 0.52, y - 0.52, g + 1.1), (x + 0.52, y + 0.52, g + 3.0), G.lit(LS.WARM), skip=('bottom', 'top'))
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((x + sx * 0.62 - 0.13, y + sy * 0.62 - 0.13, g + 1.1), (x + sx * 0.62 + 0.13, y + sy * 0.62 + 0.13, g + 3.0), S.face, skip=('bottom', 'top'))
        if lod < 2:
            for z in (1.72, 2.34):
                m.box((x - 0.6, y - 0.6, g + z), (x + 0.6, y + 0.6, g + z + 0.09), look.frame['X'])
        m.box((x - 0.95, y - 0.95, g + 3.0), (x + 0.95, y + 0.95, g + 3.2), S.dressed)
        LS._hip(m, look, (x, y), (0.7, 0.7), g + 3.2, 0.75, 1.25, lod, lift=0.3, horn=0.7, ball=True, plate=False)
        F.solid(b, (x - 1.05, y - 1.05, g), (x + 1.05, y + 1.05, g + 5.0))
        for p, q in (((s * 3.3, -f), (s * (w / 2 - 2.9), -f)), ((s * e, -f + 2.6), (s * e, f)), ((0, f), (s * e, f))):
            L._balustrade(m, S, min(p, q), max(p, q), g, lod) if lod < 2 else None
            F.solid(b, (min(p[0], q[0]) - 0.12, min(p[1], q[1]) - 0.12, g), (max(p[0], q[0]) + 0.12, max(p[1], q[1]) + 0.12, g + 0.95))
    return F.done(b)


def founder_shrine(spec, lod=0):
    """The founder's shrine: four posts and a steep roof over the first lamp, an old clay bowl on a stone as high as a child, with
    a flame somebody has never let go out. No statue and no name."""
    look, S, m, rnd, cols = LS._begin(spec, lod)
    w, d, k = spec['w'], spec['d'], 2.35
    tiers = [(w / 2, 0.28), (w / 2 - 0.55, 0.56), (w / 2 - 1.1, 0.84)]
    z = 0.0
    for i, (r, top) in enumerate(tiers):  # square steps on all four sides
        m.box((-r, -r, -0.8 if i == 0 else z), (r, r, top), (S.base, S.face, S.dressed)[i], skip=('bottom',))
        cols.append(((-r, -r, -0.8 if i == 0 else z), (r, r, top)))
        z = top
    L._posts(m, look, S, (0, 0), (k, k), 1, 1, z, z + 4.1, 0.2, lod)
    cols += [((sx * k - 0.22, sy * k - 0.22, z), (sx * k + 0.22, sy * k + 0.22, z + 4.1)) for sx in (-1, 1) for sy in (-1, 1)]
    L._eaves(m, look, [-k, k], [-k, k], z + 4.1, lod, n=3, reach=0.7)
    end = LS._hip(m, look, (0, 0), (k, k), z + 4.1, 1.4, 3.7, lod, lift=0.6, horn=1.5, ball=True)
    cols.append(((-k - 0.4, -k - 0.4, z + 3.8), (k + 0.4, k + 0.4, end)))
    n = (18, 10, 6)[lod]
    m.lathe([(0, 0), (0.95, 0), (0.95, 0.16), (0.6, 0.26), (0.5, 0.95), (0.64, 1.05), (0.64, 1.16), (0, 1.16)], P.stone(0.6, 0.3, hexcol=LS.WORN), n=n, M=Matrix.Translation((0, 0.2, z)), smooth=False)
    m.lathe([(0, 1.16), (0.24, 1.16), (0.5, 1.42), (0.46, 1.44), (0.3, 1.34), (0, 1.32)], P.flat('#6f5644'), n=n, M=Matrix.Translation((0, 0.2, z)))
    m.lathe([(0.12, 1.34), (0.17, 1.56), (0.1, 1.8), (0, 2.05)], G.lit(LS.WARM), n=max(6, n // 2), M=Matrix.Translation((0, 0.2, z)), hint=lambda c: Vector((c.x, c.y - 0.2, 0.1)))
    cols.append(((-0.8, -0.6, z), (0.8, 1.0, z + 1.5)))
    for s in (-1, 1):
        m.lathe([(0, 0), (0.36, 0), (0.4, 0.06), (0.34, 0.12), (0, 0.12)], kit.painted('kitCloth4f6470', '#4f6470', scale=3, depth=0.08), n=12, M=Matrix.Translation((s * 0.75, -1.45, z))) if lod == 0 else None
        x = s * 1.55
        if lod < 2:  # offerings on low tables: bowls, a folded cloth
            m.box((x - 0.4, 0.1, z + 0.4), (x + 0.4, 0.7, z + 0.46), look.wood['X'])
            for q in (-0.32, 0.32):
                m.box((x + q - 0.04, 0.16, z), (x + q + 0.04, 0.64, z + 0.4), look.wood['Z'], skip=('bottom', 'top'))
        if lod == 0:
            for q in (-0.2, 0.12):
                LS._cup(m, (x + q, 0.4, z + 0.46), q < 0, s=1.3)
        cols.append(((x - 0.4, 0.1, z), (x + 0.4, 0.7, z + 0.6)))
    b = F.NS(m=m, lod=lod, look=look)
    for s in (-1, 1):
        _tallies(b, s * 1.5, -k - 0.02, z + 3.6, 1.2)
    things = [LS._thing('firstLamp', 'offer', (0, 0.2, z + 1.4), (0, -0.95, z), 180), LS._thing('mat0', 'sit', (-0.75, -1.45, z + 0.12), (-0.75, -1.45, z), 180), LS._thing('mat1', 'sit', (0.75, -1.45, z + 0.12), (0.75, -1.45, z), 180)]
    return L._out(m, cols, end, things=things)


# -- the quiet ward ------------------------------------------------------------------------------------------------------------------------

def ward_tower(spec, lod=0):
    """A stone shaft with a room at its foot and a cage of lamps at its head. Four chains come down from it and are made fast in
    the ground, blank papers tied along them: they hold something, and it is not the tower."""
    b = _up(spec, lod)
    m, S, look, g, (cx, cy) = b.m, b.S, b.look, b.g, b.sh.at
    z = g + 4.4
    m.box((-2.95, cy - 2.95, z - 0.3), (2.95, cy + 2.95, z + 0.02), S.dressed)
    m.taper((0, cy), z, z + 5.6, (5.3, 5.3), (4.0, 4.0), S.face, skip=('bottom', 'top'))
    F.solid(b, (-2.65, cy - 2.65, z), (2.65, cy + 2.65, z + 6.0))
    for zz, t in ((z + 2.0, 0.36), (z + 3.9, 0.75)):  # a band, and slits that nobody looks out of
        for f in range(4):
            c = kit.rot_z(90 * f) @ Vector((0, -(2.65 - 0.65 * (zz - z) / 5.6) - 0.01, 0))
            P.panel(m, look.window, (c.x, cy + c.y, zz), 0.32, 0.9, face=90 * f, depth=0.05)
    top = z + 5.6
    m.box((-2.3, cy - 2.3, top - 0.25), (2.3, cy + 2.3, top + 0.12), S.dressed)
    b.end = top + 0.1
    F.loft(b, (1.75, 1.75), high=2.5, bays=(1, 1), reach=1.35, rise=2.4, r=0.15, ball=True, lift=0.5, horn=1.2)
    m.box((-0.75, cy - 0.75, top + 0.2), (0.75, cy + 0.75, top + 1.75), G.lit(LS.WARM), skip=('bottom', 'top'))
    if lod < 2:
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * 0.78 - 0.06, cy + sy * 0.78 - 0.06, top + 0.12), (sx * 0.78 + 0.06, cy + sy * 0.78 + 0.06, top + 1.9), look.frame['Z'], skip=('bottom',))
        for zz in (0.2, 0.95, 1.75):
            m.box((-0.86, cy - 0.86, top + zz - 0.05), (0.86, cy + 0.86, top + zz + 0.05), look.frame['X'])
    # the chains: from under the cage to a block at each corner of the ground
    for sx in (-1, 1):
        for sy in (-1, 1):
            p, q = Vector((sx * 2.15, cy + sy * 2.15, top - 0.3)), Vector((sx * 4.25, sy * 4.55, g + 0.75))
            pts = [p + (q - p) * t + Vector((0, 0, -1.1 * 4 * t * (1 - t) * 0.5)) for t in [i / 8 for i in range(9)]]
            if lod < 2:
                LS.sectspans._chain(m, [tuple(v) for v in pts], 0.07, lod, LS._iron())
            else:
                m.strut(p, q, 0.08, 0.08, LS._iron())
            m.taper((q.x, q.y), g, g + 0.85, (0.8, 0.8), (0.5, 0.5), S.base, skip=('bottom',))
            F.solid(b, (q.x - 0.4, q.y - 0.4, g), (q.x + 0.4, q.y + 0.4, g + 0.9))
            for v in pts[1:-1] if lod == 0 else ():
                _tallies(b, v.x, v.y, v.z - 0.05, 0.55, n=2)
    LS._hanging(m, (0, b.front - 0.6, g + 3.05), 0.15, True, lod)
    m.box((-0.05, b.front - 0.7, g + 3.03), (0.05, b.front, g + 3.12), look.frame['Y'])
    b.things.append(LS._thing('wardChain', 'look', (-3.9, -4.0, g + 1.3), (-3.1, -4.5, g), 90))
    return F.done(b)


def sealed_hall(spec, lod=0):
    """A hall made to keep something in: stone to the eaves, three lights a side no wider than a hand, two chains round it with
    papers tied on, a bar as thick as a leg that leans by the door, and a low shelf where the food is set down."""
    b = _up(spec, lod)
    m, S, look, g, (cx, cy), (hx, hy) = b.m, b.S, b.look, b.g, b.sh.at, b.lv[0].half
    iron = LS._iron()
    e = 0.2
    for z in (g + 1.55, g + 3.1):
        run = [(-1.75, cy - hy - e), (-hx - e, cy - hy - e), (-hx - e, cy + hy + e), (hx + e, cy + hy + e), (hx + e, cy - hy - e), (1.75, cy - hy - e)]
        for p, q in zip(run, run[1:]):
            n = max(1, round(math.dist(p, q) / 3.0))
            pts = [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, z - (0.1 if 0 < i < n else 0.0)) for i in range(n + 1)]
            LS.sectspans._chain(m, pts, 0.055, lod, iron) if lod < 2 else m.strut(pts[0], pts[-1], 0.09, 0.09, iron)
            for x, y, zz in pts[1:-1] if lod == 0 else ():
                _tallies(b, x, y - (0.08 if y < cy else 0), zz - 0.05, 0.5, n=2)
        for s in (-1, 1):  # rings the chains end in, by the door
            m.box((s * 1.75 - 0.12, cy - hy - 0.24, z - 0.12), (s * 1.75 + 0.12, cy - hy + 0.05, z + 0.12), iron)
    y = b.front
    if lod < 2:  # the bar, stood by
        m.strut((-2.35, y - 0.62, g), (-2.2, y - 0.16, g + 2.75), 0.24, 0.24, look.frame['Z'])
        for s in (-1, 1):
            m.box((s * 1.24 - 0.1, y - 0.42, g + 1.25), (s * 1.24 + 0.1, y - 0.12, g + 1.36), iron)
            m.box((s * 1.24 - 0.1, y - 0.42, g + 1.36), (s * 1.24 + 0.1, y - 0.34, g + 1.62), iron)
    F.solid(b, (-2.5, y - 0.75, g), (-2.05, y, g + 2.7))
    x = 2.75  # the shelf
    m.box((x - 0.6, y - 0.62, g + 0.7), (x + 0.6, y - 0.14, g + 0.8), S.dressed)
    m.box((x - 0.4, y - 0.5, g), (x + 0.4, y - 0.16, g + 0.7), S.face, skip=('bottom', 'top'))
    F.solid(b, (x - 0.6, y - 0.62, g), (x + 0.6, y - 0.1, g + 0.8))
    if lod == 0:
        for q in (-0.3, 0.05):
            m.lathe([(0, 0), (0.07, 0), (0.13, 0.09), (0.11, 0.09), (0, 0.03)], G.dot('#8f8578'), n=10, M=Matrix.Translation((x + q, y - 0.38, g + 0.8)))
        m.box((x + 0.24, y - 0.5, g + 0.8), (x + 0.5, y - 0.26, g + 0.84), G.dot(PAPER))
    for sx in (-1, 1):  # four lamps out, one at each corner of the terrace: a warden lights them, and counts
        for sy in (-1, 1):
            q = (sx * (spec['w'] / 2 - 0.6), sy * (spec['d'] / 2 - 0.6))
            m.box((q[0] - 0.18, q[1] - 0.18, g), (q[0] + 0.18, q[1] + 0.18, g + 0.95), S.face, skip=('bottom',))
            LS._standing(m, (*q, g + 0.95), sx * sy > 0, lod)
            F.solid(b, (q[0] - 0.2, q[1] - 0.2, g), (q[0] + 0.2, q[1] + 0.2, g + 1.7))
    b.things += [LS._thing('foodShelf', 'offer', (x, y - 0.38, g + 0.85), (x, y - 1.25, g), 180), LS._thing('sealPapers', 'read', (-4.2, y - 0.25, g + 1.4), (-4.2, y - 1.1, g), 180)]
    return F.done(b)


L.RECIPES.update({'lampFoundry': foundry, 'lampCraftHouse': craft_house, 'lampDryShed': dry_shed, 'lampBath': bath, 'soulLecture': lecture, 'dreamHall': dream_hall, 'quietCell': quiet_cell,
                  'mirrorHall': mirror_hall, 'lampStand': lamp_stand, 'needleLookout': lookout, 'needleBell': needle_bell, 'lampCouncil': council, 'founderShrine': founder_shrine,
                  'wardTower': ward_tower, 'sealedHall': sealed_hall})


def _row(name, recipe=None, **more):
    return name, SHAPES[name].w, SHAPES[name].d, dict({'land': recipe or name}, **more)


# name, footprint, recipe
BUILDINGS = [
    _row('lampFoundry'),
    _row('lampPaperHouse', 'lampCraftHouse', craft='paper'),
    _row('lampPuppetHouse', 'lampCraftHouse', craft='puppet'),
    _row('lampEnchantHouse', 'lampCraftHouse', craft='enchant'),
    ('lampDryShed', 10.5, 4.6, {'land': 'lampDryShed'}),
    _row('lampBath'),
    _row('soulLecture'),
    _row('dreamHall'),
    _row('quietCell'),
    _row('mirrorHall'),
    ('lampStand', 13.0, 5.4, {'land': 'lampStand'}),
    ('needleLookout', 9.0, 9.0, {'land': 'needleLookout'}),
    _row('needleBell'),
    _row('lampCouncil'),
    ('founderShrine', 8.4, 8.4, {'land': 'founderShrine'}),
    _row('wardTower'),
    _row('sealedHall'),
]
PROPS = []
