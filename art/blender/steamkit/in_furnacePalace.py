"""Inside the Furnace Palace of Cinderforge (ember.furnace_palace): five floors' worth of the closed model, front to back.

  the city's great furnace   in the rock under the terraces, down two flights
  the palace floor           an entrance hall; a hallway from end to end behind it; the guards' room and the petitions office either
                             side of the entrance; a kitchen and the steward's room at the hallway's ends; the stairs behind its
                             middle, up on the right and down on the left; and the feast gallery along the back
  the throne room            on the second floor, a passage with the next stair behind it
  the furnace lord's rooms   under the last roof
"""
import math

from mathutils import Matrix, Vector

import insides
import parts as P
from furniture import (bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, stores, stove,
                       table, tea_things, vat)
from insides import House, roof_end, storey_windows
from sectpieces import RED, banner, bench, censer, chair, counter, dais, drawers, map_table, pillar, sword_rack

FIRE, GLOW, BRICK, IRON, BLACK = 'lanternPaperffa040', 'lanternPaperffcf7a', 'stone8a6a58_0.5_0.2_0', 'hoopIron', 'mineDark'

# The closed palace's own numbers (ember.py): its upper terrace, and its three storeys (half sizes, bays, height).
G = 8.4
(A, B, C) = (12.2, 8.6), (8.4, 5.5), (4.9, 3.0)
U = roof_end(G + 5.4, A[1], 2.4, 2.1, top=5.9) - 0.15        # the throne room's floor
T = roof_end(U + 4.4, B[1], 2.1, 1.9, top=3.3) - 0.15        # the lord's
LOW, UNDER = 0.6, 7.4                                        # the furnace hall's floor and ceiling
ax, ay, bx, by, cx, cy = A[0] - 0.26, A[1] - 0.26, B[0] - 0.26, B[1] - 0.26, C[0] - 0.26, C[1] - 0.26
TOP, UTOP, TTOP = G + 5.05, U + 4.05, T + 3.65               # the ceilings, under the timbers

h = HOUSE = House('furnacePalace', 'ember', frame='timber8f2f26', wall=0.2)
h.windows = storey_windows(A, 7, 5, G, 5.4, door='F') + storey_windows(B, 5, 3, U, 4.4) + storey_windows(C, 3, 3, T, 4.0)

DOWN, UP, LOFT = (-6.2, -1.6, 1.55, 3.15), (1.6, 7.5, 1.55, 4.85), (-1.75, 3.4, 1.55, 2.7)
WELL = (1.6, 5.5, 3.25, 4.85)                                # where the stair comes out into the throne room's passage

# .. the palace floor, with the flight up to the next
h.wing('office', hours=(5, 22))
h.way_in(0.0, -(A[1] - 0.06), G, 1.9, 2.5)
h.space(-ax, ax, -ay, ay, G, TOP, wells=[DOWN], shafts=[UP])
h.shaft(*UP, TOP, U - 0.33)
mid = (G + U) / 2
h.stairs('x', (1.6, 3.1), 1.6, 6.1, G, mid, rails=(1,))
h.landing(6.1, 7.5, 1.6, 4.8, mid)
h.stairs('x', (3.3, 4.8), 6.1, 1.6, mid, U, rails=(-1,))
h.rails_round(*DOWN, G, 'R')
F, K, E = -1.6, 1.45, 5.35      # the hallway's front and back walls, and the wall behind the stairs
h.wall_x(-ax, ax, F, G, TOP, gaps=[(-8.5, 1.3), (0, 2.6, 3.2), (8.5, 1.3)])
h.wall_y(-ay, F, -5.2, G, TOP, gaps=[(-4.9, 1.2)])
h.wall_y(-ay, F, 5.2, G, TOP, gaps=[(-4.9, 1.2)])
for s in (-1, 1):
    h.wall_x(*sorted((s * 1.6, s * ax)), K, G, TOP, gaps=[(s * 10.2, 1.3)])
    h.wall_y(K, ay, s * 8.5, G, TOP, gaps=[(6.6, 1.2)])
    h.leaf(s * 9.6, F - 0.08, G, 0)
    h.leaf(s * 5.2 - s * 0.08, -3.8, G, -90 * s)
h.wall_x(-8.5, 8.5, E, G, TOP, gaps=[(0, 1.8, 2.6)])
h.hallway(-ax, ax, F + 0.06, K - 0.06, G, TOP, lamps=8.0)

# .. the furnace under it, with the flights down
h.wing('forge', entry=(-1.0, 2.35, G))
h.space(-11.9, 11.9, -8.2, 8.2, LOW, UNDER, wall=BRICK, floor='stone', shafts=[DOWN], dado='stone716d65_1.2_0.45_0')
h.shaft(*DOWN, UNDER, G, wall=BRICK)
mid = (G + LOW) / 2
h.stairs('x', (1.6, 3.1), -1.6, -6.8, G, mid, rails=(1,))
h.landing(-8.2, -6.8, 1.6, 4.8, mid, rails='LFB')
h.stairs('x', (3.3, 4.8), -6.8, -1.6, mid, LOW)

# .. the throne room, the passage behind it, and one long flight to the lord's rooms
h.wing('hall', entry=(1.0, 4.05, U))
h.space(-bx, bx, -by, by, U, UTOP, wells=[WELL], shafts=[LOFT])
h.space(-cx, cx, -cy, cy, T, TTOP, wells=[LOFT])
h.shaft(*WELL, U - 0.33, U)
h.shaft(*LOFT, UTOP, T)
h.slab(-bx, bx, -by, by, U, holes=[WELL])
h.slab(-cx, cx, -cy, cy, T, holes=[LOFT])
h.rails_round(*WELL, U, 'L')
h.stairs('x', (1.55, 2.7), -3.9, 3.4, U, T, rails=(1,))
h.rails_round(*LOFT, T, 'RB')
h.wall_x(-bx, bx, 1.45, U, UTOP, gaps=[(-6.2, 1.6, 2.6)])


def great_furnace(r, x, y, z, top):
    """The furnace the city lives by: as wide as a house, red brick in iron hoops, its mouth to the stairs and its flues into the rock."""
    m, M = r.m, Matrix.Translation((x, y, z))
    brick, iron, fire = mat(BRICK), mat(IRON), mat(FIRE)
    m.lathe([(2.75, 0), (2.7, 0.5), (2.5, 0.55), (2.45, 2.2), (2.1, 3.6), (1.45, 4.7), (1.15, 5.2), (1.15, top - z)], brick, n=20, M=M, smooth=False)
    for zz, q in ((0.95, 2.52), (2.15, 2.5), (3.55, 2.16), (4.65, 1.53)):
        m.lathe([(q, zz), (q + 0.09, zz + 0.03), (q + 0.09, zz + 0.2), (q - 0.03, zz + 0.24)], iron, n=20, M=M, smooth=False)
    for k in range(5):  # draught holes round its waist, the fire behind them
        a = math.radians(60 + 60 * k + 180)
        N = M @ Matrix.Rotation(a, 4, 'Z')
        m.box((2.2, -0.16, 2.55), (2.42, 0.16, 3.0), fire, M=N)
        m.box((2.2, -0.24, 3.0), (2.5, 0.24, 3.12), iron, M=N)
    # the mouth, to -x: two piers, a lintel, the fire, and the melt running out along its channel to the moulds
    for s in (-1, 1):
        m.box((-3.1, s * 0.95 - 0.3, 0), (-2.0, s * 0.95 + 0.3, 1.9), mat('stone716d65_1.2_0.45_0'), M=M, skip=('bottom',))
    m.box((-3.2, -1.35, 1.9), (-2.0, 1.35, 2.35), iron, M=M)
    m.box((-2.75, -0.65, 0.1), (-2.5, 0.65, 1.9), fire, M=M)
    m.box((-8.0, -0.2, 0.0), (-2.6, 0.2, 0.09), fire, M=M, skip=('bottom',))
    for s in (-1, 1):
        m.box((-8.0, s * 0.3 - 0.1, 0), (-3.1, s * 0.3 + 0.1, 0.15), mat('stone716d65_1.2_0.45_0'), M=M, skip=('bottom',))
    for k in range(4):  # a row of ingots cooling at the channel's end
        for s in (-1, 1):
            m.taper((-8.0 + 0.9 * k, s * 0.95), 0, 0.2, (0.6, 0.34), (0.5, 0.24), mat((FIRE, GLOW, IRON, IRON)[k]), M=M, skip=('bottom',))
    r.solid(M, (-2.3, -2.3, 0), (2.3, 2.3, 5)), r.solid(M, (-3.2, -1.35, 0), (-2.0, 1.35, 2.4))
    r.solid(M, (-2.7, -1.2, 0), (2.7, 1.2, 1)), r.solid(M, (-1.2, -2.7, 0), (1.2, 2.7, 1))
    r.light(x - 3.6, y, z + 1.4, 9.0)
    for s in (-1, 1):  # flues to the chimneys at the back corners
        m.tube([((x + 0.4 * s, y + 0.8, z + 4.6), 0.5), ((x + 1.6 * s, y + 3.4, z + 5.6), 0.45), ((x + 2.6 * s, 8.2, z + 5.9), 0.45)], iron, n=9, smooth=False)


def bellows(r, M):
    """A box bellows as tall as a man, its rod and handle, and the pipe to the fire."""
    wood = r.brown
    r.m.box((-0.5, -0.9, 0.15), (0.5, 0.9, 1.3), wood['Y'], M=M)
    for y in (-0.8, 0.0, 0.8):
        r.m.box((-0.54, y - 0.06, 0.0), (0.54, y + 0.06, 1.36), r.dark['Z'], M=M)
    P.pole(r.m, M @ Vector((0, -0.9, 0.75)), M @ Vector((0, -1.7, 0.75)), 0.04, mat(IRON), n=6)
    r.m.box((-0.35, -1.74, 0.7), (0.35, -1.66, 0.8), r.dark['X'], M=M)
    P.pole(r.m, M @ Vector((0, 0.9, 0.5)), M @ Vector((0, 1.7, 0.5)), 0.13, mat(IRON), n=8)
    r.solid(M, (-0.54, -0.96, 0), (0.54, 0.96, 1.36))


def anvil(r, M):
    r.m.lathe([(0, 0), (0.34, 0), (0.3, 0.5), (0, 0.5)], mat('logEnd'), n=10, M=M, sharp_rings=True)
    r.m.box((-0.3, -0.12, 0.5), (0.3, 0.12, 0.76), mat(IRON), M=M)
    r.m.taper((0.42, 0), 0.6, 0.74, (0.26, 0.1), (0.3, 0.18), mat(IRON), M=M)
    r.solid(M, (-0.34, -0.34, 0), (0.5, 0.34, 0.76))


def ore(r, x, y, z, s):
    """A heap of ore against the wall."""
    for k in range(9):
        a, q = k * 2.4, 0.22 * s * math.sqrt(k)
        P.ball(r.m, Vector((x + q * math.cos(a), y + q * math.sin(a), z + 0.3 * s * (1 - q / s))), (0.34 - 0.02 * (k % 4)) * s, mat((BLACK, 'flat3d3a36', 'oreSeam')[k % 3]), n=6, rings=4)
    r.solid(r.at(x, y, z), (-0.7 * s, -0.7 * s, 0), (0.7 * s, 0.7 * s, 0.6 * s))


def palace_floor(h, r):
    door = [(0, -ay + 0.3), (0, -ay + 1.4)]
    hall = door + [(0, F - 1.0), (0, 0)]

    # .. the entrance hall
    z = G
    for s in (-1, 1):
        for y in (-6.4, -3.4):
            pillar(r, r.at(s * 2.9, y, z), TOP - z, radius=0.24)
            banner(r, r.at(s * 2.9, y - 0.36, TOP - 0.5), w=0.8, h=2.4, cloth=RED)
        censer(r, r.at(s * 1.9, F - 0.75, z), 1.3)
        r.spot('stand', r.at(s * 1.7, -7.3, z, 0), 0, 0, 180, way=door, look='guard')
        bench(r, r.at(s * 4.65, -7.0, z, -90 * s), 1.8)
        pot(r, r.at(s * 4.6, -2.3, z), 1.4)
    r.spot('sit', r.at(4.57, -7.0, z, -90), 0, 0, 0, way=door + [(3.8, -5.0)], look='petitioner')
    r.spot('stand', r.at(-1.2, -4.6, z, 90), 0, 0, 0, way=door, look='pilgrim')
    rug(r, r.at(0, -5.0, z + 0.016), 2.6, 5.6)
    for y in (-6.6, -3.2):
        lamp(r, 0, y, TOP - 0.2, drop=3.5, reach=7.0, paper='#b8402e')

    # .. the guards' room, left of it
    way = hall + [(-8.5, 0), (-8.5, F - 0.9)]
    sword_rack(r, r.at(-10.4, -8.1, z, 180), w=2.0, n=6)
    for y in (-7.0, -4.6):
        bed(r, r.at(-ax + 1.06, y, z, 90), w=0.95, cloth='kitCloth7a3b34', way=way + [(-9.6, y + 0.85)])
    M = r.at(-7.6, -5.2, z)
    table(r, M, w=1.3, d=1.1, woods=r.dark, only=(0, 1, 2), sitters=[(1, way)])
    r.spots[-1]['look'] = 'guard'
    tea_things(r, M)
    chest(r, r.at(-6.2, -8.0, z, 180))
    stores(r, r.at(-10.9, F - 0.45, z), w=1.8)
    lamp(r, -8.6, -5.0, TOP - 0.2, drop=3.5, reach=7.0)

    # .. the petitions office, right of it
    way = hall + [(8.5, 0), (8.5, F - 0.9)]
    for y, look in ((-6.6, 'clerk'), (-3.9, 'clerk')):
        desk(r, r.at(10.0, y, z, -90), way=way)
        r.spots[-1]['look'] = look
    for y in (-5.25, -2.6):
        books(r, r.at(ax - 0.2, y, z, -90), w=1.0, h=2.0)
    drawers(r, r.at(7.2, -8.0, z, 180), w=1.9)
    bench(r, r.at(5.65, -6.9, z, 90), 1.8)
    r.spot('sit', r.at(5.73, -6.9, z, 90), 0, 0, 0, way=way + [(6.6, -4.9)], look='petitioner')
    lamp(r, 8.2, -5.0, TOP - 0.2, drop=3.5, reach=7.0)

    # .. at the hallway's ends: the kitchen, and the steward's room
    way = hall + [(-10.2, 0), (-10.2, 2.4)]
    stove(r, r.at(-ax + 0.45, 4.2, z, 90), w=1.8, way=way)
    r.spots[-1]['look'] = 'miner'
    stove(r, r.at(-ax + 0.45, 6.9, z, 90), w=1.5, logs=-1)
    r.spots.pop()
    vat(r, r.at(-9.0, 2.0, z), 1.0)
    counter(r, r.at(-9.0, 4.4, z, -90), 2.2)
    stores(r, r.at(-10.0, ay - 0.35, z), w=1.6)
    lamp(r, -10.2, 4.8, TOP - 0.2, drop=3.5, reach=6.0)
    way = hall + [(10.2, 0), (10.2, 2.4)]
    bed(r, r.at(ax - 0.8, ay - 1.1, z), w=1.1, cloth='kitCloth4f6470', way=way + [(11.0, 5.5)])
    desk(r, r.at(9.2, 3.5, z, 90), way=way)
    r.spots[-1]['look'] = 'governor'
    cabinet(r, r.at(ax - 0.28, 3.4, z, -90))
    books(r, r.at(ax - 0.2, 5.2, z, -90), w=1.6, h=2.0)
    lamp(r, 10.2, 4.6, TOP - 0.2, drop=3.5, reach=6.0)

    # .. the feast gallery along the back
    way = hall + [(0, E + 0.8)]
    for s in (-1, 1):
        for k, x in enumerate((3.0, 6.2)):  # tables in a row, a stool at either end of each, room to pass before and behind
            M = r.at(s * x, 6.88, z)
            seat = 2 + ((s > 0) == (k == 1))
            table(r, M, w=1.7, d=0.9, woods=r.dark, only=(seat,), sitters=[(seat, way)] if k == 0 else [])
            r.spots[-1]['look'] = 'disciple' if k == 0 else r.spots[-1].get('look')
            tea_things(r, M)
        pot(r, r.at(s * 1.2, ay - 0.4, z), 1.3)
        lamp(r, s * 4.4, 6.95, TOP - 0.2, drop=3.5, reach=6.5)
    censer(r, r.at(0, ay - 0.6, z), 1.2)


def furnace_hall(h, r):
    # .. the furnace, under the rock
    z = LOW
    great_furnace(r, 5.2, -1.2, z, UNDER)
    for s in (-1, 1):
        bellows(r, r.at(8.9, -1.2 + s * 2.0, z, -90 + 35 * s))
    for px in (-8.6, 0.0, 9.6):
        for py in (-5.2, 5.9):
            r.m.box((px - 0.45, py - 0.45, z), (px + 0.45, py + 0.45, UNDER), mat('stone716d65_1.2_0.45_0'), skip=('bottom', 'top'))
            r.solid(r.at(px, py, z), (-0.45, -0.45, 0), (0.45, 0.45, 6))
    for k, (x, y, f) in enumerate(((-4.6, -3.6, 0), (-1.6, -4.4, 20), (-6.6, -2.4, -30))):
        anvil(r, r.at(x, y, z, f))
        r.spot('stand', r.at(x, y, z, f + 180), 0, -0.85, 0, look='miner' if k else 'disciple')
    r.spot('stand', r.at(8.9, 2.9, z, 0), 0, 0, 0, look='miner')
    r.spot('stand', r.at(0.2, -2.9, z, 150), 0, 0, 0, way=[(-1.0, 2.35), (-7.5, 2.35), (-7.5, 4.05), (-0.8, 4.05), (-0.8, -2.0)], look='elder')
    for x, y, s in ((10.9, -7.2, 1.3), (9.4, -7.4, 1.0), (10.9, 7.0, 1.1), (3.0, -7.4, 0.9)):
        ore(r, x, y, z, s)
    sword_rack(r, r.at(-6.0, -7.85, z, 180), w=2.4, n=8)
    rack(r, r.at(-2.6, -7.9, z, 180), 2.2, 'pottery', h=2.0)
    stores(r, r.at(-10.0, 7.6, z), w=2.6)
    vat(r, r.at(-3.0, -5.6, z), 1.2)
    bench(r, r.at(-11.4, -1.0, z, 90), 2.4)
    for x, y in ((-9.6, 2.4), (-5.0, -5.8), (9.8, 4.6), (1.0, 5.4)):
        lamp(r, x, y, UNDER - 0.2, drop=5.0, reach=8.0, paper='#b8402e')
    for x in (-0.4, -3.0):  # the melt lights the floor along its channel
        r.light(x, -1.2, z + 0.7, 6.0)
    lamp_stand(r, r.at(-1.3, 5.2, z))  # and one stands at the foot of the stair


def upstairs(h, r):
    # .. the throne room
    z = U
    dais(r, r.at(0, 0.15, z), 4.6, 2.3)
    chair(r, r.at(0, 0.45, z + 0.18), look='governor', grand=True)
    screen(r, r.at(0, 1.1, z + 0.18), w=2.6, h=2.2)
    for s in (-1, 1):
        lamp_stand(r, r.at(s * 1.7, 0.2, z + 0.18))
        censer(r, r.at(s * 1.7, -1.6, z), 1.4)
        for y in (-3.6, -0.6):
            pillar(r, r.at(s * 3.4, y, z), UTOP - z, radius=0.22)
            banner(r, r.at(s * 3.4, y - 0.34, UTOP - 0.4), w=0.8, h=2.2, cloth=RED)
        r.spot('stand', r.at(s * 2.6, -1.9, z, -40 * s), 0, 0, 0, way=[(1.0, 4.05), (-6.2, 4.05), (-6.2, -2.6), (s * 2.4, -2.6)], look='guard')
        for k, x in enumerate((5.0, 6.4)):
            chair(r, r.at(s * x, -4.6, z, 180), look='elder' if k == (s > 0) else None)
    map_table(r, r.at(5.9, -0.9, z), w=2.6, d=1.5)
    rack(r, r.at(-bx + 0.24, -2.6, z, 90), 2.2, 'pottery', h=2.0)
    rug(r, r.at(0, -2.9, z + 0.016), 2.4, 4.0)
    for x, y in ((-5.4, -2.4), (0, -2.6), (5.4, -2.4)):
        lamp(r, x, y, UTOP - 0.2, drop=2.0, reach=7.5, paper='#b8402e' if x == 0 else '#efe2c0')
    # .. and the passage behind it
    books(r, r.at(-bx + 0.2, 3.6, z, 90), w=2.0, h=2.2)
    chest(r, r.at(-4.0, by - 0.3, z), w=1.2)
    pot(r, r.at(0.4, by - 0.4, z), 1.2)
    lamp(r, -3.2, 3.9, UTOP - 0.2, drop=2.0, reach=6.5)

    # .. the lord's own rooms
    z = T
    up = [(1.0, 4.05), (-4.7, 4.05), (-4.7, 2.12), (3.95, 2.12)]  # through the passage, and the stair's foot and head
    bed(r, r.at(-cx + 1.1, -1.5, z, 90), w=1.6, cloth='kitCloth7a3b34', canopy=True, way=up + [(3.9, 0.6), (-1.9, 0.4), (-2.1, -0.6)])
    desk(r, r.at(2.9, -1.6, z, -90))
    r.spots[-1]['look'] = 'sword'
    cabinet(r, r.at(-3.4, cy - 0.28, z))
    M = r.at(0.4, -1.5, z)
    rug(r, shift(M, z=0.016), 2.4, 1.8)
    table(r, M, w=0.9, d=0.9, woods=r.dark, only=(2, 3))
    tea_things(r, M)
    lamp(r, 0.4, -0.9, TTOP - 0.2, drop=1.4, reach=7.0)
    lamp_stand(r, r.at(-cx + 0.4, 0.2, z))


IN = 1.35


def meet(m, cols):
    """The two flights before the palace do not meet: the upper one is 1 m longer than the lower terrace is deep, and ends 0.8 m over
    the steps below. Here it starts 1.35 m further in, in a notch of the upper terrace; both flights and the footprint stay."""
    ours = [v for v in m.bm.verts if min(abs(abs(v.co.x) - 2.75), abs(abs(v.co.x) - 3.2)) < 1e-3 and -18.6 < v.co.y < -11.9 and 3.5 < v.co.z < 8.8]
    for v in ours:  # out of the way of the knife, then back, further in
        v.co.y += 100.0 + IN
    notch = ((-3.2, -12.4, 4.2), (3.2, -12.0 + IN, 8.44))
    insides.carve(m, [notch])
    for v in ours:
        v.co.y -= 100.0
    stone = next(q for q in m.mats if q.name == 'emberTrim')
    for s in (-1, 1):  # the notch's sides, over the stair's cheeks
        m.box(*zip(*(sorted(p) for p in ((s * 3.2, s * 3.24), (-12.0, -12.0 + IN), (7.0, 8.4)))), stone, skip=('bottom', 'back'))
    m.box((-3.2, -12.0 + IN - 0.001, 7.8), (3.2, -12.0 + IN + 0.04, 8.399), stone, skip=('bottom', 'back'))  # and its last riser
    out = [c for c in cols if not (abs(c[0][0]) < 3.21 and abs(c[1][0]) < 3.21 and -18.6 < c[0][1] and c[1][1] < -11.9 and abs(c[0][2] - 3.6) < 0.01)]
    flight = [((c[0][0], c[0][1] + IN, c[0][2]), (c[1][0], c[1][1] + IN, c[1][2])) for c in cols if c not in out]
    return insides.boxes_less(out, [((-3.2, -12.4, 4.2), (3.2, -12.0 + IN, 8.4))]) + flight


h.mend = meet
h.furnish = [palace_floor, furnace_hall, upstairs]
