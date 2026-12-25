"""Inside the Blood Moon's hall in Blackwind Marsh (mire.blood_hall), out where no road goes. Dark, red and orderly.

  the oath hall       the ground floor's middle: the altar under a red moon, the ring one kneels in, and the red strips of cloth
                      with the names of those who broke their word, as they hang on the willow in the marsh
  the arms room       left of it; the toll room, where the sect's cut of all that moves on the marsh is counted, right of it
  behind              a hallway from end to end with the stair in it; the disciples' beds, and their kitchen
  over it             the elder's council room with the chart of the marsh, and where the elder sleeps
"""
import math

from mathutils import Matrix

from furniture import (altar, bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, rack, rug, screen, shift, stores, stove,
                       table, tea_things, vat)
from insides import House, roof_end, storey_windows
from sectpieces import banner, bench, censer, chair, counter, cushion, dais, drawers, map_table, pillar, sword_rack

CLOTH, DARK, WALL, MOON, LAMP = 'kitCloth7a3b34', 'timber4a4136X', 'flat74473f', 'dotc23a30', '#b8402e'

# The closed hall's own numbers (mire.py): its middle, its floor on the plinth, and its two storeys (half sizes, bays, height).
CY, G = 2.6, 3.4
A, B = (11.4, 7.0), (7.6, 4.2)
E = roof_end(G + 4.4, A[1], 2.3, 2.6, top=B[1])
U = E - 0.4                                                  # the upper floor, in the loft: its windows begin 1.1 m over it
TOP, UTOP = G + 4.0, E + 2.6
x1, y0, y1 = A[0] - 0.26, CY - A[1] + 0.26, CY + A[1] - 0.26
bx, b0, b1 = B[0] - 0.26, CY - B[1] + 0.26, CY + B[1] - 0.26

h = HOUSE = House('bloodHall', 'mire', frame='timber8e2f27')
h.windows = storey_windows(A, 7, 4, G, 4.4, door='F', win=(0.74, 0.55), at=(0, CY)) + storey_windows(B, 5, 3, E, 3.0, at=(0, CY))
H, F, K = 4.7, 3.0, 6.6                                      # the walls: beside the oath hall, before the hallway and behind it
LANE, FOOT, HEAD = (5.2, 6.45), 5.0, -2.5                    # the stair, up along the hallway's back
UP = (HEAD, 2.95, *LANE)

h.wing('hall')
h.way_in(0.0, CY - A[1], G, 1.9, 2.5, step=0.8)      # the steps begin a metre before it
h.space(-x1, x1, y0, y1, G, TOP, wall=WALL, dado=DARK, shafts=[UP])
h.shaft(*UP, TOP, U, wall=WALL)
h.stairs('x', LANE, FOOT, HEAD, G, U, rails=(-1,))
h.wall_x(-x1, x1, F, G, TOP, gaps=[(-3.4, 1.2), (3.4, 1.2)], what=WALL)
h.wall_x(-x1, x1, K, G, TOP, gaps=[(-6.0, 1.2), (7.8, 1.2)], what=WALL)
for s in (-1, 1):
    h.wall_y(y0, F, s * H, G, TOP, gaps=[(-0.6, 1.2)], what=WALL)
h.wall_y(K, y1, 1.6, G, TOP, what=WALL)
h.hallway(-x1, x1, F + 0.06, LANE[0] - 0.1, G, TOP, lamps=6.5, paper=LAMP)

h.wing('quarters', entry=(-3.0, 5.8, U))
h.space(-bx, bx, b0, b1, U, UTOP, wall=WALL, dado=DARK, wells=[UP])
h.slab(-bx, bx, b0, b1, U, holes=[UP])
h.rails_round(*UP, U, 'L')
h.wall_x(-bx, bx, 3.85, U, UTOP, gaps=[(-4.6, 1.2), (4.0, 1.2)], what=WALL)
h.wall_y(b0, 3.85, 1.4, U, UTOP, what=WALL)


def moon(r, M, radius):
    """The sect's red moon, flat on a wall behind M's front, in a bronze ring."""
    N = M @ Matrix.Rotation(math.pi / 2, 4, 'X')
    r.m.lathe([(radius, 0), (radius, 0.05), (0, 0.05)], mat(MOON), n=28, M=N, smooth=False)
    r.m.lathe([(radius, 0), (radius, 0.09), (radius * 1.08, 0.09), (radius * 1.1, 0)], mat('kitBronze'), n=28, M=N, smooth=False)


def strips(r, a, b, x, z, face):
    """The names of oath-breakers: strips of red cloth on a cord along a wall, no two quite as long."""
    r.m.box((x - 0.012, a, z), (x + 0.012, b, z + 0.024), r.dark['Y'])
    n = round((b - a) / 0.24)
    for k in range(n):
        y = a + (b - a) * (k + 0.5) / n
        r.m.box((x - 0.008, y - 0.055, z - 0.75 - 0.3 * ((k * 7) % 5) / 4), (x + 0.008, y + 0.055, z), mat(CLOTH if k % 3 else 'flat6b2f2a'))


def ground(h, r):
    z, door = G, [(0, y0 + 0.5), (0, y0 + 1.7)]
    back = door + [(0, -0.9), (3.4, -0.2), (3.4, 4.1)]

    # .. the oath hall
    for a, b in ((1.7, 1.55), (0.55, 0.0)):  # the ring let into the floor, as on the oath stage
        r.m.lathe([(a, 0), (a, 0.012), (b, 0.012)] + ([(b, 0)] if b else []), mat(CLOTH), n=32, M=r.at(0, -1.2, z + 0.034), smooth=False)
    dais(r, r.at(0, 2.2, z), 4.0, 1.5)
    altar(r, r.at(0, 2.6, z + 0.18))
    moon(r, r.at(0, F - 0.07, z + 2.75), 0.85)
    for s in (-1, 1):
        censer(r, r.at(s * 1.55, 1.0, z), 1.0)
        lamp_stand(r, r.at(s * 1.6, 2.5, z + 0.18))
        for y in (-2.9, 1.1):
            pillar(r, r.at(s * 3.3 if y < 0 else s * 2.45, y, z), TOP - z, radius=0.2)
            banner(r, r.at(s * 3.3 if y < 0 else s * 2.45, y - 0.32, TOP - 0.4), w=0.6, h=2.0, cloth=CLOTH)
        strips(r, 0.25, 2.6, s * (H - 0.2), z + 2.9, s)
        r.spot('stand', r.at(s * 2.1, -3.2, z), 0, 0, 180, way=door, look='guard')
        lamp(r, s * 2.1, -0.9, TOP - 0.2, drop=2.6, reach=7.0, paper=LAMP)
    cushion(r, r.at(0, -1.2, z + 0.04), CLOTH, look='disciple', way=door[:1] + [(0, y0 + 1.6)])

    # .. the arms room
    way = door + [(-2.6, -0.9), (-3.8, -0.6), (-5.6, -0.6)]
    for x in (-9.8, -7.4):
        sword_rack(r, r.at(x, F - 0.3, z), w=1.9, n=7)
    sword_rack(r, r.at(-x1 + 0.25, -1.6, z, 90), w=1.8, n=5)
    chest(r, r.at(-6.2, F - 0.36, z), w=1.0)
    bench(r, r.at(-9.6, y0 + 0.4, z), 1.8)
    T = r.at(-8.2, -1.2, z)
    table(r, T, w=1.3, d=1.1, woods=r.dark, only=(1, 3), sitters=[(1, way), (3, way)])
    for q in r.spots[-2:]:
        q['look'] = 'guard'
    tea_things(r, T)
    lamp(r, -8.2, -0.8, TOP - 0.2, drop=2.6, reach=7.0, paper=LAMP)

    # .. the toll room
    way = door + [(2.6, -0.9), (3.8, -0.6), (5.7, -0.6)]
    counter(r, r.at(7.6, -1.6, z, 90), 2.6)
    desk(r, r.at(9.4, -1.9, z, -90), way=way + [(6.6, 0.6), (8.9, 0.6)])
    r.spots[-1]['look'] = 'clerk'
    r.spot('stand', r.at(6.5, -1.6, z, 90), 0, 0, 0, way=way, look='petitioner')
    books(r, r.at(x1 - 0.2, 0.7, z, -90), w=1.7)
    drawers(r, r.at(9.9, F - 0.3, z), w=1.7)
    rack(r, r.at(7.4, F - 0.3, z), 2.2, 'pottery')
    stores(r, r.at(9.6, y0 + 0.4, z, 180), w=2.2)
    lamp(r, 8.2, -0.6, TOP - 0.2, drop=2.6, reach=7.0)

    # .. the disciples' beds
    way = door + [(0, -0.9), (-3.4, -0.2), (-3.4, 4.1), (-6.0, 4.6), (-6.0, 7.2)]
    for k, x in enumerate((-9.9, -6.9, -3.2, -0.2)):  # along the wall: the room is too narrow for them to stand out into it
        bed(r, r.at(x, y1 - 0.58, z, 90), w=0.95, cloth=CLOTH, way=way if k < 3 else way + [(-1.0, 7.75)])
        if k < 3:
            r.spots[-1]['look'] = r.spots[-1].get('look') or 'disciple'
    for x in (-8.4, -5.05, -1.7):
        chest(r, r.at(x, y1 - 0.34, z), w=0.8)
    lamp(r, -7.0, 7.6, TOP - 0.2, drop=2.6, reach=6.0, paper=LAMP)
    lamp(r, -1.6, 7.6, TOP - 0.2, drop=2.6, reach=5.0, paper=LAMP)

    # .. the kitchen
    way = back + [(7.8, 4.1), (7.8, 7.3)]
    stove(r, r.at(3.6, y1 - 0.5, z), w=1.7, way=way + [(4.4, 7.4)])
    r.spots[-1]['look'] = r.spots[-1].get('look') or 'disciple'
    T = r.at(6.5, 8.3, z)
    table(r, T, w=1.3, d=0.9, only=(1, 3))
    vat(r, r.at(2.2, 7.3, z), 1.1)
    rack(r, r.at(x1 - 0.3, 8.0, z, -90), 1.9, 'pottery')
    stores(r, r.at(9.2, y1 - 0.4, z), w=1.7)
    lamp(r, 5.6, 7.7, TOP - 0.2, drop=2.6, reach=6.0)


def over(h, r):
    z, way = U, [(-3.0, 5.8), (-4.0, 4.9), (-4.6, 4.6), (-4.6, 2.9)]
    # .. the council room
    rug(r, r.at(-3.0, 1.0, z + 0.034), 5.2, 3.4, cloth=CLOTH)
    map_table(r, r.at(-3.0, 0.9, z), w=2.6, d=1.4)
    chair(r, r.at(0.4, 0.9, z, -90), look='elder', way=way + [(-1.0, 2.6), (-0.4, 1.8)], grand=True)
    moon(r, r.at(1.33, 0.9, z + 2.1, -90), 0.6)
    r.spot('stand', r.at(-3.6, 2.2, z), 0, 0, 0, way=way, look='disciple')
    for x in (-5.0, -1.0):
        banner(r, r.at(x, 3.77, UTOP - 0.3), w=0.7, h=1.9, cloth=CLOTH) if x > -2 else None
    books(r, r.at(-6.3, 3.6, z), w=1.4)
    sword_rack(r, r.at(-bx + 0.25, 1.2, z, 90), w=1.7, n=4)
    censer(r, r.at(0.6, b0 + 0.6, z), 0.9)
    for x in (-4.4, -1.4):
        lamp(r, x, 0.9, UTOP - 0.2, drop=0.3, reach=6.5, paper=LAMP)
    # .. where the elder sleeps
    bed(r, r.at(6.4, 2.6, z), w=1.4, cloth=CLOTH, canopy=True, way=way + [(-4.5, 4.4), (5.9, 4.4)])
    screen(r, r.at(5.2, 3.1, z, 90), w=1.5)
    cabinet(r, r.at(2.2, 3.5, z))
    desk(r, r.at(3.6, -0.2, z, 180))
    r.spots[-1]['look'] = None
    chest(r, r.at(6.7, b0 + 0.4, z, 180))
    lamp(r, 4.6, 1.6, UTOP - 0.2, drop=0.3, reach=6.0, paper=LAMP)
    lamp(r, 0.2, 4.6, UTOP - 0.2, drop=0.3, reach=6.0, paper=LAMP)


h.furnish = [ground, over]
