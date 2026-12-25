"""Inside the Tower of Six Roads (redland.cross_tower), where every avenue of the city ends.

  the hall of the six roads   the ground floor of the keep: the wheel of the roads in the floor; the counting room and the
                              strongroom, the letter room and the drovers' tea room; a hallway behind, and the stair
  the map room                above it, as high as two storeys, behind the great wheels on the tower's faces; the long stair up
  the watch                   the three galleried storeys: the guards, with a door to the battlements; the keeper; the road shrine
"""
import math

from mathutils import Matrix, Vector

from furniture import (altar, bed, books, cabinet, chest, desk, display, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, stores,
                       stove, table, tea_things, vat)
from insides import House, roof_end, storey_windows
from sectpieces import RED, banner, bench, censer, chair, counter, drawers, map_table, notices, pillar, stacks, sword_rack

STONE = 'stone716d65_1.2_0.45_0'

# The closed tower's own numbers (redland.py): its foot, the keep, and three storeys over it (half size, height, bays).
FOOT, KEEP = 1.5, 13.0
HALF, HIGH, BAYS = (6.3, 5.0, 3.7), (4.0, 3.4, 3.0), (5, 5, 3)
Z1 = KEEP
Z2 = roof_end(Z1 + HIGH[0], HALF[0], 1.5, 1.3, top=HALF[1])
Z3 = roof_end(Z2 + HIGH[1], HALF[1], 1.5, 1.3, top=HALF[2])
Q = 8.0                                                      # the keep's rooms: its walls lean, and are 1.8 m thick at the foot
G, GTOP, M, MTOP = FOOT, 5.25, 5.6, 12.3                     # the hall, the map room
A, B, C = (a - 0.26 for a in HALF)
W1, W1TOP, W2, W2TOP, W3, W3TOP = Z1 + 0.2, Z1 + 3.6, Z2 + 0.2, Z2 + 3.0, Z3 + 0.2, Z3 + 2.75

h = HOUSE = House('crossTower', 'redland', frame='timber8f2f24', wall=0.2)
h.windows = storey_windows((HALF[0],) * 2, 5, 5, Z1, HIGH[0], door='F') + storey_windows((HALF[1],) * 2, 5, 5, Z2, HIGH[1]) + storey_windows((HALF[2],) * 2, 3, 3, Z3, HIGH[2])

UP1 = (-2.7, 0.95, 6.4, 7.9)                                  # the stairs' openings, one a floor
UP2 = (-5.9, -4.5, -4.75, -0.35)
UP3 = (-1.45, 3.5, 3.2, 4.5)
UP4 = (-2.5, 2.45, 1.95, 3.1)

# .. the hall of the six roads
h.wing('office', hours=(5, 22))
h.way_in(0.0, -9.78, G, 2.4, 2.3, step=1.4, wall=9.78 - Q)
h.space(-Q, Q, -Q, Q, G, GTOP, shafts=[UP1], floor='stone', dado=STONE)
h.shaft(*UP1, GTOP, M)
h.stairs('x', (6.4, 7.9), 2.7, -2.7, G, M, rails=(-1,))
F, K = 2.4, 5.0                                              # the hallway's two walls
for s in (-1, 1):
    h.wall_y(-Q, F, s * 4.2, G, GTOP, gaps=[(-5.0, 1.2)])
    h.wall_x(*sorted((s * 4.2, s * Q)), -2.2, G, GTOP)
h.wall_x(-Q, Q, F, G, GTOP, gaps=[(-6.1, 1.2), (0, 2.6, 2.8), (6.1, 1.2)])
h.wall_x(-Q, Q, K, G, GTOP, gaps=[(-6.1, 1.2), (4.6, 1.8, 2.5)])
h.wall_y(K, Q, -4.2, G, GTOP)
h.hallway(-Q, Q, F + 0.06, K - 0.06, G, GTOP, lamps=5.4)
h.leaf(-4.28, -3.9, G, -90)
h.leaf(4.28, -3.9, G, 90)

# .. the map room
h.wing('study', entry=(-3.4, 7.1, M), hours=(6, 21))
h.space(-Q, Q, -Q, Q, M, MTOP, wells=[UP1], shafts=[UP2])
h.shaft(*UP2, MTOP, W1)
h.rails_round(*UP1, M, 'L')
h.stairs('y', (-5.9, -4.5), 5.0, -4.75, M, W1)

# .. the watch: three storeys, one stair to each
h.wing('guard')
h.way_in(0.0, -(HALF[0] - 0.06), W1, 1.9, 2.3, step=1.2)
h.space(-A, A, -A, A, W1, W1TOP, wells=[UP2], shafts=[UP3])
h.shaft(*UP3, W1TOP, W2)
h.space(-B, B, -B, B, W2, W2TOP, wells=[UP3], shafts=[UP4])
h.shaft(*UP4, W2TOP, W3)
h.space(-C, C, -C, C, W3, W3TOP, wells=[UP4])
h.slab(-A, A, -A, A, W1, holes=[UP2])
h.slab(-B, B, -B, B, W2, holes=[UP3])
h.slab(-C, C, -C, C, W3, holes=[UP4])
h.rails_round(*UP2, W1, 'F')
h.stairs('x', (3.2, 4.5), -2.8, 3.5, W1, W2, rails=(-1,))
h.rails_round(*UP3, W2, 'R')
h.stairs('x', (1.95, 3.1), 3.0, -2.5, W2, W3)
h.rails_round(*UP4, W3, 'L')
for a, b, c, d in ((-8.45, 8.45, -8.45, -8.0), (-8.45, 8.45, 8.0, 8.45), (-8.45, -8.0, -8.0, 8.0), (8.0, 8.45, -8.0, 8.0)):
    h.cols.append(((a, c, KEEP), (b, d, KEEP + 1.5)))        # the battlements stop whoever walks out to them


def wheel(r, M, radius, thick=0.02):
    """The wheel of the six roads: a ring, a hub and six spokes, flat on its place."""
    red, gold = mat('kitCloth7a3b34'), mat('kitClotha8864a')
    for a, b in ((radius, radius * 0.9), (radius * 0.5, radius * 0.44)):
        r.m.lathe([(a, 0), (a, thick), (b, thick), (b, 0)], gold, n=36, M=M, smooth=False)
    for k in range(6):
        r.m.box((-radius * 0.035, radius * 0.2, 0), (radius * 0.035, radius * 0.9, thick), red, M=M @ Matrix.Rotation(math.pi * k / 3, 4, 'Z'), skip=('bottom',))
    r.m.lathe([(radius * 0.2, 0), (radius * 0.18, thick * 1.5), (0, thick * 1.5)], gold, n=18, M=M, smooth=False)


def dial(r, M):
    """The back of a great wheel on the tower's face: the light comes through its paper, the roads stand dark before it."""
    m, N = r.m, M @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.lathe([(2.1, 0.03), (0, 0.03)], mat('lanternPaperefe2c0'), n=36, M=N, smooth=False, hint=tuple(N.to_3x3() @ Vector((0, 0, 1))))
    m.lathe([(2.1, 0), (2.1, 0.16), (2.35, 0.16), (2.4, 0)], mat('kitBronze'), n=36, M=N, smooth=False)
    for k in range(6):
        m.box((-0.08, 0.3, 0.04), (0.08, 2.12, 0.12), r.dark['Z'], M=N @ Matrix.Rotation(math.pi * k / 3, 4, 'Z'))
    m.lathe([(0.4, 0.03), (0.4, 0.14), (0, 0.18)], mat('kitBronze'), n=18, M=N, smooth=False)
    at = M @ Vector((0, -1.3, 0.4))
    r.light(at.x, at.y, at.z, 9.0)


def hall(h, r):
    door = [(0, -Q + 0.5), (0, -6.2)]
    back = door + [(0, 1.2), (0, 3.7)]
    z = G
    wheel(r, r.at(0, -2.4, z + 0.014), 2.3)
    for s in (-1, 1):
        for y in (-5.6, 0.8):
            pillar(r, r.at(s * 3.0, y, z), GTOP - z, radius=0.24)
            banner(r, r.at(s * 3.0, y - 0.36, GTOP - 0.35), w=0.75, h=1.8, cloth=RED)
        r.spot('stand', r.at(s * 1.9, -7.3, z), 0, 0, 180 - 30 * s, way=door, look='guard')
        censer(r, r.at(s * 2.0, F - 0.6, z), 1.2)
        bench(r, r.at(s * 3.85, -0.6, z, -90 * s), 1.6)
        lamp(r, 0, -5.2 if s < 0 else -0.4, GTOP - 0.2, drop=1.4, reach=7.5, paper='#b8402e')
    notices(r, r.at(-4.05, -2.6, z, 90), 1.7)
    r.spot('stand', r.at(-3.0, -3.0, z, -90), 0, 0, 0, way=door + [(-1.6, -4.0)], look='pilgrim')
    r.spot('sit', r.at(3.77, -0.6, z, -90), 0, 0, 0, way=door + [(1.8, -2.2)], look='petitioner')

    # .. the counting room and, behind it, the strongroom
    way = door + [(-1.8, -4.4), (-3.4, -4.4), (-4.2, -5.0), (-5.0, -5.0)]
    for y in (-6.7, -3.4):
        desk(r, r.at(-6.3, y, z, 90), way=way)
        r.spots[-1]['look'] = 'clerk'
    books(r, r.at(-Q + 0.2, -5.05, z, 90), w=1.0, h=2.0)
    drawers(r, r.at(-5.4, -Q + 0.3, z, 180), w=1.5)
    lamp(r, -6.1, -5.0, GTOP - 0.2, drop=1.4, reach=6.0)
    for k, x in enumerate((-7.4, -6.2, -5.0)):
        chest(r, r.at(x, -1.75, z, 180), w=1.0)
    rack(r, r.at(-Q + 0.25, 0.3, z, 90), 2.0, 'pottery', h=2.0)
    r.spot('stand', r.at(-5.4, 1.2, z, 60), 0, 0, 0, way=back + [(-6.1, 3.7), (-6.1, 1.8)], look='guard')
    lamp(r, -6.1, 0.2, GTOP - 0.2, drop=1.4, reach=5.0)

    # .. the letter room, and the drovers' tea room
    way = door + [(1.8, -4.4), (3.4, -4.4), (4.2, -5.0), (5.0, -5.0)]
    counter(r, r.at(6.0, -6.6, z, 90), 1.8)
    r.spot('stand', r.at(6.75, -6.6, z, -90), 0, 0, 0, way=way + [(6.0, -5.0), (6.75, -5.4)], look='clerk')
    for y in (-6.5, -3.6):
        books(r, r.at(Q - 0.2, y, z, -90), w=1.6, h=2.1)
    stores(r, r.at(5.9, -2.65, z), w=1.8)
    lamp(r, 6.1, -5.0, GTOP - 0.2, drop=1.4, reach=6.0)
    way = back + [(6.1, 3.7), (6.1, 1.8)]
    T = r.at(5.6, -0.6, z)
    table(r, T, w=1.0, d=1.0, woods=r.dark, only=(1, 2), sitters=[(1, way)])
    r.spots[-1]['look'] = 'miner'
    tea_things(r, T)
    stove(r, r.at(Q - 0.45, -0.6, z, -90), w=1.4)
    r.spots.pop()
    lamp(r, 6.0, 0.2, GTOP - 0.2, drop=1.4, reach=5.0)

    # .. behind the hallway: the stair, and the lamp store
    stores(r, r.at(-6.2, Q - 0.4, z), w=2.2)
    vat(r, r.at(-7.3, 5.9, z), 0.9)
    pot(r, r.at(7.4, 7.4, z), 1.3)
    chest(r, r.at(6.4, Q - 0.35, z))
    lamp(r, 4.6, 6.2, GTOP - 0.2, drop=1.0, reach=6.0)


def map_room(h, r):
    z, way = M, [(-3.4, 7.1), (-3.0, 5.6), (-3.0, 3.6)]
    dial(r, r.at(0, -Q, z + 2.3, 180))
    dial(r, r.at(0, Q, z + 2.3))
    dial(r, r.at(Q, 0, z + 2.3, -90))
    rug(r, r.at(1.2, -0.4, z + 0.016), 6.6, 4.6)
    map_table(r, r.at(1.2, -0.4, z), w=4.6, d=2.4)
    r.spot('stand', r.at(1.2, 1.4, z), 0, 0, 0, way=way + [(1.2, 3.0)], look='governor')
    r.spot('stand', r.at(-1.9, -0.6, z, 90), 0, 0, 0, way=way + [(-2.2, 0.6)], look='elder')
    r.spot('stand', r.at(3.0, -2.3, z, 180), 0, 0, 0, look='clerk')
    for s in (-1, 1):
        for y in (-5.0, 4.4):
            pillar(r, r.at(s * 3.9, y, z), MTOP - z, radius=0.26)
            banner(r, r.at(s * 3.9, y - 0.38, MTOP - 0.6), w=0.9, h=2.6, cloth=RED)
    for y in (-6.4, -4.4, 4.4, 6.4):  # the road books
        stacks(r, r.at(6.0, y, z), 2.1)
    for y in (-5.8, -3.6, 1.0, 3.2):
        books(r, r.at(-Q + 0.2, y, z, 90), w=1.7, h=2.2)
    desk(r, r.at(-2.2, -6.0, z, 0))
    r.spots[-1]['look'] = 'clerk'
    desk(r, r.at(2.2, -6.0, z, 0))
    r.spots[-1]['look'] = 'clerk'
    pot(r, r.at(7.3, 2.9, z), 1.4)
    pot(r, r.at(7.3, -2.9, z), 1.4)
    for x, y in ((1.2, -0.4), (-3.2, 1.6), (5.6, -5.5), (5.6, 5.5), (-6.6, 2.0)):
        lamp(r, x, y, MTOP - 0.2, drop=8.4, reach=8.0)


def watch(h, r):
    z = W1
    way = [(0, -A + 0.4), (0, -4.4)]
    sword_rack(r, r.at(3.0, -A + 0.25, z, 180), w=2.0, n=6)
    T = r.at(1.2, -1.2, z)
    table(r, T, w=1.3, d=1.1, woods=r.dark, sitters=[(2, way), (3, way + [(3.0, -3.0), (3.2, -1.2)])])
    for q in r.spots[-2:]:
        q['look'] = 'guard'
    tea_things(r, T)
    for y, to in ((-3.4, (3.8, -2.5)), (-1.2, (3.3, -1.1)), (1.0, (3.8, 0.2))):
        bed(r, r.at(A - 1.06, y, z, -90), w=0.95, cloth='kitCloth7a3b34', way=way + [(3.0, -3.0), (3.2, -1.2), to])
    r.spot('stand', r.at(-1.6, -5.0, z, 180), 0, 0, 0, way=way, look='guard')
    chest(r, r.at(-1.4, -0.4, z, 90))
    stores(r, r.at(-3.6, A - 0.35, z), w=1.8)
    for x, y in ((0.6, -2.4), (-3.0, 1.2), (3.6, 2.2)):
        lamp(r, x, y, W1TOP - 0.2, drop=1.2, reach=7.0)
    # .. the keeper of the tower
    z = W2
    up = way + [(-2.2, -2.5), (-2.4, 2.5), (-3.2, 3.85), (3.9, 3.85)]  # the stair along the back, foot and head
    desk(r, r.at(0.4, -2.6, z, 0))
    r.spots[-1]['look'] = 'sword'
    books(r, r.at(-B + 0.2, -1.0, z, 90), w=2.0, h=2.0)
    bed(r, r.at(-B + 1.06, -3.7, z, 90), w=1.1, cloth='kitCloth4f6470', way=up + [(3.9, 1.2), (-1.6, 0.4), (-2.9, -1.2), (-3.1, -2.7)])
    cabinet(r, r.at(3.2, -B + 0.28, z, 180))
    screen(r, r.at(-2.2, -2.9, z, 90), w=1.6)
    rug(r, r.at(0.4, -0.4, z + 0.016), 2.6, 1.8)
    pot(r, r.at(-4.2, 4.2, z), 1.2)
    lamp(r, 0.6, -0.6, W2TOP - 0.2, drop=0.9, reach=7.0)
    # .. and at the very top the shrine for all who are on the road
    z = W3
    altar(r, r.at(0, -C + 0.35, z, 180))
    r.spot('stand', r.at(0, -1.9, z, 180), 0, 0, 0, look='monk')
    for s in (-1, 1):
        lamp_stand(r, r.at(s * 1.5, -2.9, z))
        pot(r, r.at(s * 2.9, -2.9, z), 1.0)
    wheel(r, r.at(0, -0.6, z + 0.014), 1.2)
    lamp(r, 0, -0.4, W3TOP - 0.2, drop=0.6, reach=6.0, paper='#b8402e')


h.furnish = [hall, map_room, watch]
