"""Inside the bell temple of Frostpeak (frost.bell_temple): a hall made for listening to the great bell that hangs over it.

  Room0  the lower terrace: entrance hall, sledges, a corridor right round the prayer hall, four cells, the wash room, the common room,
         the sick room, rope and timber, the count of strokes, the store; two stairs
  Room1  the prayer hall, two storeys high under the bell, and the gallery that looks down into it: the keepers' names, old counts, old
         bowls, and embers to sit at

The way in is in the lower terrace's front, on the ground, left of the great stair: the lower terrace cannot be walked to. All that is
above stays as it is: both outer stairs, the rails, the bell and the whole upper terrace, where it is struck. Under each of the bell's
four posts stands a pier of stone. `bellHall` has a bell of its own, tea and rows of cushions: none of those here.
"""
import math

from mathutils import Matrix

import landmarks as L
import parts as P
from furniture import altar, bed, books, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, stores, stove, vat
from insides import House
from sectpieces import BLUE, RED, banner, bench, censer, cushion, dais, drawers, long_table, pillar

A1, A2, Z1, Z2 = 16.5, 11.2, 3.6, 7.2          # the closed temple's own numbers: half widths and tops of its two terraces
Z, TOP, HIGH = 0.3, Z1 - 0.35, Z2 - 0.5        # the lower floor, its ceilings, the hall's
IN, OUT = 7.1, 8.3                              # the wall between the hall and the corridor, a pier thick
STONE, PALE = 'stone97938a_0.9_0.34_0', 'stonecbc8be_0.9_0.34_0'
STAIR = (8.3, 9.5, -4.2, 1.2)

h = HOUSE = House('bellTemple', None, wall=0.6)

# -- the plan: each room (x0, x1, y0, y1), and the ways between them -------------------------------------------------------

ROOMS = {
    'entrance': (-13.0, 3.4, -15.9, -11.1), 'sledges': (4.0, 15.9, -15.9, -11.1),
    'front': (-11.5, 11.5, -10.5, -OUT), 'back': (-11.5, 11.5, OUT, 10.5), 'left': (-11.5, -OUT, -OUT, OUT), 'right': (OUT, 11.5, -OUT, OUT),
    **{f'cell{k}': (-15.9, -12.2, -10.5 + 4.24 * k, -6.46 + 4.24 * k) for k in range(5)},  # the fifth is the wash room
    'common': (12.2, 15.9, -10.5, 0.6), 'sick': (12.2, 15.9, 0.9, 10.5),
    'rope': (-15.9, -5.4, 11.2, 15.9), 'count': (-5.0, 5.0, 11.2, 15.9), 'store': (5.4, 15.9, 11.2, 15.9),
}
# from one room's side to another's: (room, side, room, side, middle, width, height)
WAYS = [('entrance', 'B', 'front', 'F', 0.0, 2.4, 2.5), ('entrance', 'R', 'sledges', 'L', -13.5, 1.6, 2.4),
        ('front', 'B', 'hall', 'F', 0.0, 2.8, 2.6), ('left', 'R', 'hall', 'L', 4.4, 2.0, 2.5), ('right', 'L', 'hall', 'R', 4.4, 2.0, 2.5),
        *[(f'cell{k}', 'R', 'left' if 0 < k < 4 else 'front' if k == 0 else 'back', 'L', -8.4 + 4.24 * k, 1.2, 2.2) for k in range(5)],
        ('common', 'L', 'right', 'R', -5.0, 1.3, 2.3), ('sick', 'L', 'right', 'R', 7.5, 1.3, 2.3),
        ('rope', 'F', 'back', 'B', -8.8, 1.6, 2.4), ('count', 'F', 'back', 'B', 0.0, 1.6, 2.4), ('store', 'F', 'back', 'B', 8.8, 1.6, 2.4)]
HALL = (-IN, IN, -IN, IN)


def gaps(name):
    """The openings in a room's walls. The corridor's four lengths are open to each other from floor to ceiling."""
    out = [(q[i + 1], q[4], Z, q[5], q[6]) for q in WAYS for i in (0, 2) if q[i] == name]
    if name in ('front', 'back'):
        side = 'B' if name == 'front' else 'F'
        out += [(side, s * (11.5 + OUT) / 2, Z, 11.5 - OUT, TOP - Z) for s in (-1, 1)]
    if name in ('left', 'right'):
        out += [(side, (11.5 + OUT) / 2 * (-1 if name == 'left' else 1), Z, 11.5 - OUT, TOP - Z) for side in 'FB']
    return out


def between(q):
    """The passage through the thickness of a wall."""
    a, b = (HALL if n == 'hall' else ROOMS[n] for n in (q[0], q[2]))
    c, w = q[4], q[5] / 2
    if q[1] in 'FB':
        y0, y1 = sorted((a[2 if q[1] == 'F' else 3], b[2 if q[3] == 'F' else 3]))
        return (c - w, c + w, y0, y1), [(s, c, Z, 2 * w, q[6]) for s in 'FB']
    x0, x1 = sorted((a[0 if q[1] == 'L' else 1], b[0 if q[3] == 'L' else 1]))
    return (x0, x1, c - w, c + w), [(s, c, Z, 2 * w, q[6]) for s in 'LR']


WELLS = [(OUT, 9.5, -3.5, 1.2), (-9.5, -OUT, -3.5, 1.2)]

h.wing('hall')
h.way_in(-7.0, -A1, Z, 2.0, 2.4, step=1.8)
for name, (x0, x1, y0, y1) in ROOMS.items():
    ring = name in ('front', 'back', 'left', 'right')
    h.space(x0, x1, y0, y1, Z, TOP, wall=STONE if ring else 'flate6dfcd', floor='stone' if ring or name in ('entrance', 'sledges', 'cell4', 'rope', 'store') else 'wood',
            shafts=[WELLS[0]] if name == 'right' else [WELLS[1]] if name == 'left' else (), gaps=gaps(name), dark=ring)
for q in WAYS:
    rect, open_ = between(q)
    h.space(*rect, Z, Z + q[6], wall=STONE, floor='stone', gaps=open_, dark=True)
for s, well in zip((1, -1), WELLS):
    h.stairs('y', well[:2], STAIR[2], STAIR[3], Z, Z1, rails=(s,))
    h.shaft(*well, TOP, Z1, wall=STONE)
h.hallway(-11.5, 11.5, -10.5, -OUT, Z, TOP, lamps=12.0, cloth='kitCloth5f6e7a')
h.hallway(-11.5, 11.5, OUT, 10.5, Z, TOP, lamps=12.0, cloth='kitCloth5f6e7a')
for s in (-1, 1):
    h.hallway(*sorted((s * 9.56, s * 11.5)), -OUT, OUT, Z, TOP, lamps=17.0, cloth='kitCloth5f6e7a')

h.wing('hall', entry=(0.0, -OUT + 0.5, Z))
h.space(*HALL, Z, Z1, wall=PALE, floor='stone', ceiling=False, gaps=gaps('hall'))
h.space(-10.6, 10.6, -10.6, 10.6, Z1, HIGH, wall=STONE, wells=[HALL, *WELLS])
for s, well in zip((1, -1), WELLS):
    h.rails_round(*well, Z1, 'B')
PIER = [(x, y) for x in (-7.4, 7.4) for y in (-7.4, 7.4)]
for x, y in PIER:
    h.cols.append(((x - 0.9, y - 0.9, Z), (x + 0.9, y + 0.9, HIGH)))
for s in (-1, 1):
    h.rail((-6.5, s * IN), (6.5, s * IN), Z1)
    h.rail((s * IN, -6.5), (s * IN, 6.5), Z1)

h.voids.append(((-8.5, -A1 - 0.45, 2.0), (-5.5, -A1 - 0.182, Z1 - 0.295)))  # no icicles over the door
for name, (x0, x1, y0, y1) in [*ROOMS.items(), ('gallery', (-10.6, 10.6, -10.6, 10.6))]:
    if name == 'gallery' or name in ('common', 'sick', 'count') or name[:4] == 'cell':  # pale stone must not show between a floor's boards
        q = Z1 if name == 'gallery' else Z
        h.voids.append(((x0, y0, q - 0.04), (x1, y1, q + 0.01)))


def doorstep(m, cols):
    m.box((-8.2, -A1 - 0.5, -0.3), (-5.8, -A1 + 0.02, 0.15), L.Stones(True).dressed)
    return cols + [((-8.2, -A1 - 0.5, -0.3), (-5.8, -A1, 0.15))]


h.mend = doorstep


# -- what stands in it -----------------------------------------------------------------------------------------------------

def sledge(r, x, y, face, load=None):
    """A sledge the sick are brought down on: two runners turned up before, slats, and a rope."""
    M, t, d = r.at(x, y, Z, face), r.brown, r.dark
    for s in (-1, 1):
        r.m.box((-1.0, s * 0.3 - 0.03, 0), (0.95, s * 0.3 + 0.03, 0.07), d['X'], M=M)
        r.m.strut(tuple(M @ Matrix.Translation((0.93, s * 0.3, 0.035)).translation), tuple(M @ Matrix.Translation((1.25, s * 0.3, 0.3)).translation), 0.06, 0.07, d['X'])
        for u in (-0.8, 0.0, 0.8):
            r.m.box((u - 0.03, s * 0.3 - 0.025, 0.07), (u + 0.03, s * 0.3 + 0.025, 0.27), d['Z'], M=M)
    for k in range(7):
        r.m.box((-0.98 + 0.29 * k, -0.38, 0.27), (-0.76 + 0.29 * k, 0.38, 0.31), t['Y'], M=M)
    if load:
        r.m.box((-0.9, -0.32, 0.31), (0.75, 0.32, 0.4), mat(load), M=M)
        r.m.lathe([(0, -0.3), (0.11, -0.28), (0.11, 0.28), (0, 0.3)], mat('kitClothc2b28a'), n=8, M=M @ Matrix.Translation((-0.72, 0, 0.47)) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
    r.solid(M, (-1.0, -0.4, 0), (1.2, 0.4, 0.45))


def leaning(r, x, y, foot, head, blade=None):
    """A staff, or a snow shovel with its broad blade up, leaning on a wall behind it (+y)."""
    P.pole(r.m, (x, y - foot, Z), (x + 0.05, y - 0.04, Z + head), 0.022, r.brown['Z'], n=5)
    if blade:
        r.m.box((x - 0.17, y - 0.1, Z + head - 0.05), (x + 0.27, y - 0.05, Z + head + 0.4), r.dark['Z'])


def cloak(r, x, y, cloth):
    """Hung on its peg, its hem not quite at the floor."""
    r.m.box((x - 0.03, y - 0.12, Z + 1.72), (x + 0.03, y, Z + 1.77), r.dark['Y'])
    r.m.taper((x, y - 0.1), Z + 0.45, Z + 1.72, (0.52, 0.16), (0.16, 0.1), mat(cloth))


def rope(r, x, y, s=1.0, turns=4):
    for k in range(turns):
        q = (0.34 - 0.03 * (k % 2)) * s
        r.m.tube([((x + q * math.cos(a), y + q * math.sin(a), Z + 0.05 + 0.085 * k), 0.05 * s) for a in (i * math.pi / 6 for i in range(13))], mat('flatb59a6a'), n=5)
    r.cols.append([x - 0.4 * s, y - 0.4 * s, Z, x + 0.4 * s, y + 0.4 * s, Z + 0.35])


def bowl(r, x, y, z, s):
    """A bronze bowl on its cushion, that sounds when the bell does."""
    M = r.at(x, y, z)
    r.m.lathe([(0, 0), (0.2 * s, 0), (0.25 * s, 0.05), (0.2 * s, 0.1), (0, 0.1)], mat('kitCloth7a3b34'), n=10, M=M)
    r.m.lathe([(0, 0.1), (0.1 * s, 0.1), (0.2 * s, 0.2), (0.23 * s, 0.36), (0.205 * s, 0.36), (0.17 * s, 0.2), (0, 0.13)], mat('kitBronze'), n=14, M=M)


def brazier(r, x, y, z):
    """A bronze bowl of embers, low enough to warm one's hands at sitting down."""
    M = r.at(x, y, z)
    r.m.lathe([(0, 0), (0.3, 0), (0.24, 0.12), (0.42, 0.34), (0.44, 0.42), (0.36, 0.42), (0.3, 0.34), (0, 0.32)], mat('kitBronze'), n=12, M=M, smooth=False)
    r.m.lathe([(0.3, 0.36), (0.18, 0.44), (0, 0.47)], mat('lanternPaperffa040'), n=8, M=M, smooth=False)
    r.solid(M, (-0.4, -0.4, 0), (0.4, 0.4, 0.45))
    r.light(x, y, z + 0.9, 5.0)


def bowl_shelf(r, x, y, z):
    """Along the left wall: the bowls that have rung themselves thin, kept because they were listened to."""
    t = r.dark
    for v in (-1.3, 0.0, 1.3):
        r.m.box((x - 0.2, y + v - 0.03, z), (x + 0.2, y + v + 0.03, z + 1.5), t['Z'])
    for k in range(3):
        top = z + 0.4 + 0.52 * k
        r.m.box((x - 0.22, y - 1.36, top - 0.04), (x + 0.22, y + 1.36, top), t['Y'])
        for i, v in enumerate((-1.02, -0.66, -0.28, 0.3, 0.68, 1.02)):
            if (i + 2 * k) % 5 != 4:  # a gap here and there
                bowl(r, x, y + v, top, 0.55 + 0.12 * ((i + k) % 3))
    r.cols.append([x - 0.22, y - 1.36, z, x + 0.22, y + 1.36, z + 1.6])


def lower(h, r):
    door = [(-7.0, -17.3), (-7.0, -14.6)]
    into = [*door, (0.0, -13.4), (0.0, -9.4)]
    right, left, rear = [*into, (10.5, -9.4)], [*into, (-10.5, -9.4)], [*into, (10.5, -9.4), (10.5, 9.4)]

    # .. the entrance: where the snow is left behind
    bench(r, r.at(-12.7, -13.4, Z, 90), 3.2)
    r.m.box((-11.7, -11.17, Z + 1.66), (-2.3, -11.1, Z + 1.84), r.dark['X'])
    for k, cloth in enumerate(('kitCloth5f6e7a', None, 'kitCloth4f6470', 'kitCloth8f6a4a', None, 'kitCloth5f6e7a', 'kitCloth3f5a6e', None, 'kitCloth5d6b55')):
        x = -11.3 + 1.05 * k
        cloak(r, x, -11.17, cloth) if cloth else leaning(r, x, -11.12, 0.32, 1.95)
    r.cols.append([-11.7, -11.4, Z, -2.3, -11.1, Z + 1.8])
    stove(r, r.at(1.9, -15.44, Z, 180), w=1.3, way=[*door, (0.6, -14.2)])
    lamp(r, -4.6, -13.4, TOP, drop=0.4, reach=8.0)

    # .. the sledges
    sledge(r, 7.2, -14.5, 0, 'kitCloth5d6b55')
    sledge(r, 10.8, -14.5, 0)
    for k in range(7):
        leaning(r, 6.2 + 1.3 * k, -11.12, 0.4, 1.25, blade=True)
    r.cols.append([5.9, -11.5, Z, 14.4, -11.1, Z + 1.6])
    chest(r, r.at(15.6, -13.4, Z, -90), w=1.2)
    rope(r, 14.6, -15.2, 0.9)
    lamp(r, 9.6, -13.2, TOP, drop=0.4, reach=7.0)

    # .. four cells: a bed, a chest, and one thing of its keeper's own
    for k in range(4):
        y0 = ROOMS[f'cell{k}'][2]
        bed(r, r.at(-14.86, y0 + 0.62, Z, 90), w=1.0, cloth=('kitCloth5f6e7a', 'kitCloth8f6a4a', 'kitCloth4f6470', 'kitCloth5d6b55')[k], way=[*left, (-10.5, y0 + 2.1), (-13.2, y0 + 2.1)])
        chest(r, r.at(-15.4, y0 + 3.74, Z), w=0.85, woods=r.brown)
    books(r, r.at(-15.72, -8.2, Z, 90), w=1.0, h=1.6)
    pot(r, r.at(-15.5, -4.0, Z), 1.1)
    for k, s in enumerate((0.5, 0.75, 1.05)):  # small bowls of their own, to learn by
        bowl(r, -15.5, 0.0 + 0.55 * k, Z, s)
    desk(r, r.at(-15.2, 4.4, Z, 90))
    r.spots.pop()
    lamp_stand(r, r.at(-12.6, ROOMS['cell2'][3] - 0.4, Z))  # one of them is awake

    # .. the wash room
    for x, y, s in ((-15.4, 7.2, 1.3), (-15.4, 8.3, 1.3), (-15.45, 9.3, 1.1)):
        vat(r, r.at(x, y, Z), s)
    r.m.box((-14.6, 10.36, Z + 1.5), (-12.5, 10.42, Z + 1.56), r.dark['X'])
    for k, cloth in enumerate(('kitClothd8cdb2', 'kitClothc2b28a', 'kitClothd8cdb2')):
        r.m.box((-14.4 + 0.7 * k, 10.33, Z + 0.85), (-13.95 + 0.7 * k, 10.45, Z + 1.57), mat(cloth))
    lamp(r, -14.0, 8.6, TOP, drop=0.4, reach=5.0)

    # .. the common room
    way = [*right, (10.5, -5.0), (12.9, -5.0)]
    long_table(r, r.at(14.2, -6.4, Z, 90), 4.6, 'monk', way)
    del r.spots[-4:]  # two of them sit down in the evening, not the whole house
    brazier(r, 14.0, -1.6, Z)
    rack(r, r.at(15.66, -1.4, Z, -90), 2.2, 'pottery', h=1.7)
    lamp(r, 13.6, -6.4, TOP, drop=0.4, reach=7.0)

    # .. the sick room: climbers come in frozen
    way = [*right, (10.5, 7.5), (12.9, 7.5), (13.2, 4.0)]
    for k in range(3):
        bed(r, r.at(14.86, 1.75 + 2.3 * k, Z, -90), w=1.05, cloth='kitClothd8cdb2' if k != 1 else 'kitCloth5f6e7a', way=way)
        if k != 1:
            r.spots.pop()
    r.spots[-1]['look'] = 'pilgrim'
    drawers(r, r.at(15.6, 9.0, Z, -90), w=1.5, h=1.8)
    r.spot('stand', r.at(13.3, 2.9, Z, 90), 0, 0, 0, way=way, look='monk')
    lamp(r, 13.4, 5.4, TOP, drop=0.4, reach=6.5)

    # .. rope and timber: a second trunk to strike with, for the day the first one splits
    trunk = r.at(-12.4, 13.7, Z)
    r.m.tube([((-14.9, 13.7, Z + 0.62), 0.3), ((-9.6, 13.7, Z + 0.62), 0.27)], mat('timber6e5236X'), n=10, cap_start=True, cap_end=True)
    for x in (-14.2, -10.4):
        r.m.box((x - 0.12, 13.25, Z), (x + 0.12, 14.15, Z + 0.34), r.dark['Y'])
    r.solid(trunk, (-2.6, -0.45, 0), (2.8, 0.45, 0.95))
    for k in range(4):
        rope(r, -14.9 + 1.5 * k, 15.3, 1.0, 3 + k % 3)
    lamp(r, -9.4, 12.6, TOP, drop=0.4, reach=7.0)

    # .. the count of strokes: a stroke of the brush for every stroke of the bell, a scroll a year
    desk(r, r.at(0.0, 13.6, Z, 0), way=[*rear, (0.0, 9.4), (0.0, 12.0), (1.2, 13.0), (1.2, 14.3)])
    r.spots[-1]['look'] = 'monk'
    for x in (-3.9, -2.6, -1.3, 1.3, 2.6, 3.9):
        books(r, r.at(x, 15.7, Z), w=1.15, h=2.1)
    for s in (-1, 1):
        r.m.box((s * 4.98 - 0.03, 12.2, Z + 0.9), (s * 4.98 + 0.03, 14.6, Z + 2.2), r.dark['Y'])
        for i in range(9):
            for j in range(3):
                q, w = 12.4 + 0.25 * i, Z + 1.05 + 0.38 * j
                r.m.box(*[tuple(v) for v in ((min(s * 4.94, s * 4.92), q - 0.015, w), (max(s * 4.94, s * 4.92), q + 0.015, w + 0.26))], mat('flate6dcc6'))
    lamp(r, 0.0, 13.0, TOP, drop=0.4, reach=6.5)

    # .. the store
    for x, w in ((7.0, 2.4), (10.0, 2.4)):
        rack(r, r.at(x, 15.64, Z), w, 'pottery' if x < 8 else 'mixed', h=2.0)
    stores(r, r.at(12.6, 15.5, Z), w=2.0)
    for k in range(18):  # firewood, sawn and stacked
        P.pole(r.m, (15.15 + 0.0 * k, 11.6 + 0.24 * (k % 6) + 0.12 * (k // 6 % 2), Z + 0.12 + 0.21 * (k // 6)), (15.85, 11.6 + 0.24 * (k % 6) + 0.12 * (k // 6 % 2), Z + 0.12 + 0.21 * (k // 6)), 0.11, r.brown['X'], n=6)
    r.cols.append([15.1, 11.4, Z, 15.9, 13.1, Z + 0.7])
    lamp(r, 10.4, 13.2, TOP, drop=0.4, reach=7.0)


def hall(h, r):
    way = [(0.0, -7.8), (0.0, -5.6)]
    for x, y in PIER:
        r.m.box((x - 0.9, y - 0.9, Z), (x + 0.9, y + 0.9, HIGH), mat(STONE), skip=('bottom', 'top'))
        r.m.box((x - 1.0, y - 1.0, HIGH - 0.4), (x + 1.0, y + 1.0, HIGH), mat(PALE), skip=('top',))
    for x in (-3.8, 3.8):
        for y in (-3.8, 3.8):
            pillar(r, r.at(x, y, Z), HIGH - Z, radius=0.24)
    # Nine bowls in a ring, right under the bell: when it is struck above, they answer.
    r.m.lathe([(1.75, 0.0), (1.75, 0.1), (1.62, 0.14), (0, 0.14)], mat(PALE), n=32, M=r.at(0, 0, Z), smooth=False)
    for k in range(9):
        a = 2 * math.pi * k / 9 + math.pi / 2
        bowl(r, 1.25 * math.cos(a), 1.25 * math.sin(a), Z + 0.14, 0.75 + 0.1 * (k % 5))
    bowl(r, 0, 0, Z + 0.14, 2.0)
    r.cols.append([-1.5, -1.5, Z, 1.5, 1.5, Z + 0.55])
    dais(r, r.at(0, 6.1, Z), 4.4, 1.9)
    altar(r, r.at(0, 6.4, Z + 0.18))
    censer(r, r.at(0, 4.1, Z), 1.2)
    for s in (-1, 1):
        banner(r, r.at(s * 1.75, IN - 0.08, Z + 3.1), w=0.7, h=2.4, cloth=BLUE)
        banner(r, r.at(s * 4.6, IN - 0.08, Z + 3.1), w=0.7, h=2.4, cloth='kitClothd8cdb2')
    for s in (-1, 1):
        for k, y in enumerate((-4.9, -2.7, 2.7)):
            M = r.at(s * 2.4, y, Z, 180)
            cushion(r, M, RED if k % 2 else BLUE, look='monk' if s < 0 and k == 1 else 'pilgrim' if s > 0 and k == 0 else None, way=way)
    # The gallery: the keepers' names, one board each, from the first of them on.
    for k in range(17):
        x = -7.2 + 0.9 * k
        r.m.box((x - 0.17, -10.6, Z1 + 0.9), (x + 0.17, -10.55, Z1 + 2.3), r.dark['Z'])
        if k < 14:  # three boards are still empty
            r.m.box((x - 0.07, -10.555, Z1 + 1.05), (x + 0.07, -10.545, Z1 + 2.15), mat('kitGilt'))
    bench(r, r.at(0, 10.3, Z1), 4.0)
    r.spot('sit', r.at(-1.0, 10.3, Z1), 0, -0.05, 0, way=[])
    for x in (-3.2, 3.2):
        pot(r, r.at(x, 10.25, Z1), 1.2)
    # Where the old ones sit when the bell is struck: a rug, embers, and two seats at them.
    rug(r, r.at(0, 8.75, Z1 + 0.016), 4.2, 1.9, cloth=BLUE)
    brazier(r, 0, 8.75, Z1)
    for s in (-1, 1):
        cushion(r, r.at(s * 1.3, 8.75, Z1 + 0.03), RED)
        banner(r, r.at(s * 5.3, 10.56, Z1 + 2.7), w=0.9, h=2.1, cloth='kitClothd8cdb2')
        for y, cloth in ((-6.6, 'kitClothd8cdb2'), (-3.8, BLUE), (-1.0, 'kitClothd8cdb2'), (1.8, BLUE), (7.0, BLUE)):
            banner(r, r.at(s * 10.56, y, Z1 + 2.7, -s * 90), w=0.9, h=2.1, cloth=cloth)
    # Against the side walls, past the heads of the stairs: the years' counts that no longer fit below, and the old bowls.
    for y in (3.75, 5.0):
        books(r, r.at(10.38, y, Z1, -90), w=1.15, h=1.9)
    bowl_shelf(r, -10.36, 4.4, Z1)
    for x in (-8.9, 8.9):
        for y in (-8.9, 8.9):
            lamp(r, x * 1.05, y * 1.05, HIGH, drop=1.0, reach=8.0)
    for x, y in ((0, 0), (0, 5.4), (0, -5.2)):
        lamp(r, x, y, HIGH, drop=2.4, reach=9.0)


h.furnish = [lower, hall]
