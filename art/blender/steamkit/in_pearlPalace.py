"""Inside the Pearl Palace of Pearlhaven (landmarks.great_hall, from isles.py). The plan: plans-9-12.md.

  the ground floor   the audience hall in the middle, the seat at its end; the petition room and the robing room either side of the
                     doors; the weighing room and the pearl vault behind the one, the stair behind the other; a corridor along the back
  the upper floor    a corridor behind; the bedroom, the pearl room over the harbour, the attendants' room and the linen
"""
import parts as P
from furniture import (bed, books, cabinet, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, screen, shift, table, tea_things)
from insides import House, boards, roof_end, storey_windows
from sectpieces import BLUE, banner, bench, censer, chair, counter, cushion, dais, drawers, pillar

PEARL, SEA, SAND = 'kitClothd8cdb2', 'kitCloth4f6470', 'kitClothc2b28a'

# The closed palace's own numbers: its terrace, its walls (half sizes), the posts' height, and the storey under the second roof.
G, H = 1.8, 5.2
IX, IY, UX, UY = 13.1, 7.1, 11.6, 5.8
V = roof_end(G + H, 9.0, 1.6, 2.3, top=UY)                   # where the upper storey is drawn from
U, TOP, UTOP = 8.0, 6.6, V + 2.3 - 0.36                      # the upper floor, inside the timber band; the two ceilings
ax, ay, bx, by = IX - 0.2, IY - 0.2, UX - 0.26, UY - 0.26

h = HOUSE = House('pearlPalace', 'isles', wall=0.2)
W = 2 * IX / 7
for i in range(7):  # the hall's lattices, as great_hall sets them
    x = -IX + W * (i + 0.5)
    h.windows.append([x, -IY, G + 3.4 + (H - 3.7) / 2, W * 0.82, H - 4.0, 0] if i in (2, 3, 4) else [x, -IY, G + H * 0.5, W * 0.78, H * 0.52, 0])
    if i != 3:
        h.windows.append([x, IY, G + H * 0.5, W * 0.7, H * 0.45, 180])
for j in range(5):
    h.windows += [[s * IX, -IY + 2 * IY / 5 * (j + 0.5), G + H * 0.5, 2 * IY / 5 * 0.7, H * 0.45, s * 90] for s in (-1, 1)]
h.windows += storey_windows((UX, UY), 7, 4, V, 2.3, win=(0.78, 0.42))

# The stair: up toward the front, a landing, and back. 6.2 m of it.
LOW, HIGH, FOOT, TURN, HEAD = (10.05, 11.3), (8.75, 10.0), 4.5, -0.2, 3.05
MID = G + (U - G) * (FOOT - TURN) / (FOOT - TURN + HEAD - TURN)
UP, WELL = (8.7, bx, -1.34, HEAD), (8.7, 10.05, -0.55, HEAD)  # the well: long enough for a head coming down

# .. the ground floor
h.wing('hall', hours=(6, 21))
h.way_in(0.0, -IY, G, 3.07, 3.3, step=2.0)
h.space(-ax, ax, -ay, ay, G, TOP, shafts=[UP])
h.shaft(*UP, TOP, U - 0.33)
h.stairs('y', LOW, FOOT, TURN, G, MID, rails=(-1,))
h.landing(HIGH[0], LOW[1], -1.32, TURN, MID, rails='L')
h.stairs('y', HIGH, TURN, HEAD, MID, U, rails=(-1, 1))
S1, BACK, MIDW = W * 1.5, 4.26, -1.42                        # the hall's side walls, the corridor's, and the one across the side rooms
for s in (-1, 1):
    h.wall_y(-ay, BACK, s * S1, G, TOP, gaps=[(-4.2, 1.6, 2.6)])
    h.wall_x(*sorted((s * S1, s * ax)), MIDW, G, TOP)
    h.leaf(s * (S1 + 0.08), -2.85, G, 90 * s)
h.wall_x(-ax, S1, BACK, G, TOP, gaps=[(-11.1, 1.3), (-4.4, 1.4, 2.6), (4.4, 1.4, 2.6)])
h.wall_y(MIDW, BACK, -9.36, G, TOP, gaps=[(1.4, 1.2)])
h.leaf(-9.44, 2.6, G, -90)
h.hallway(-ax, ax, BACK + 0.06, ay, G, TOP, cloth='kitCloth3f5873', lamps=8.0)

# .. the upper floor. Nothing in the closed palace stops you there, so its floor and walls are given here
h.wing('quarters', entry=(9.4, HEAD + 0.5, U))
h.space(-bx, bx, -by, by, U, UTOP, wells=[WELL])
h.shaft(*WELL, U - 0.33, U)
h.slab(-UX, UX, -UY, UY, U, holes=[WELL])
h.cols += [((-UX, -UY, U), (UX, -by, UTOP)), ((-UX, by, U), (UX, UY, UTOP)), ((-UX, -by, U), (-bx, by, UTOP)), ((bx, -by, U), (UX, by, UTOP)),
           ((-UX, -UY, UTOP), (UX, UY, UTOP + 0.3))]
h.rails_round(*WELL, U, 'B')
B = 2 * UX / 7
h.wall_x(-bx, B * 2.5, 2.9, U, UTOP, gaps=[(-8.2, 1.2, 2.2), (0, 1.6, 2.2), (6.63, 1.2, 2.2)])
for x, gap in ((-B * 1.5, [(-2.0, 1.2, 2.2)]), (B * 1.5, []), (B * 2.5, [(-4.2, 1.2, 2.2)])):
    h.wall_y(-by, 2.9, x, U, UTOP, gaps=gap)
h.wall_x(B * 2.5, bx, -2.9, U, UTOP)
h.hallway(-bx, 8.2, 2.96, by, U, UTOP, cloth='kitCloth3f5873', lamps=6.5)


def pearls(r, M, w=0.9, d=0.4, z=0.0):
    """A flat tray of pearls, sorted by colour and size."""
    r.m.box((-w / 2, -d / 2, z), (w / 2, d / 2, z + 0.05), mat(BLUE), M=M, skip=('bottom',))
    n = max(3, round(w / 0.13))
    for i in range(n):
        for j in range(3):
            c = M @ P.Vector((-w / 2 + w * (i + 0.5) / n, -d / 2 + d * (j + 0.5) / 3, z + 0.07))
            P.ball(r.m, c, 0.03 + 0.006 * j, mat((PEARL, SAND, PEARL)[(i // 2 + j) % 3]), n=5, rings=3)


def scales(r, M, z=1.0):
    """A pearl weigher's balance: a post, a beam and two pans."""
    b = mat('kitBronze')
    r.m.lathe([(0, z), (0.13, z), (0.03, z + 0.05), (0.02, z + 0.62), (0, z + 0.62)], b, n=8, M=M)
    r.m.box((-0.36, -0.015, z + 0.56), (0.36, 0.015, z + 0.59), b, M=M)
    for s in (-1, 1):
        r.m.box((s * 0.34 - 0.006, -0.006, z + 0.2), (s * 0.34 + 0.006, 0.006, z + 0.56), b, M=M)
        r.m.lathe([(0, z + 0.17), (0.09, z + 0.18), (0.12, z + 0.22), (0, z + 0.2)], b, n=10, M=shift(M, s * 0.34))


def zither(r, M):
    """A long zither on its low stand."""
    r.m.box((-0.8, -0.16, 0.42), (0.8, 0.16, 0.52), r.dark['X'], M=M)
    for s in (-1, 1):
        r.m.box((s * 0.6 - 0.05, -0.14, 0), (s * 0.6 + 0.05, 0.14, 0.42), r.dark['Z'], M=M, skip=('bottom',))
    for k in range(7):
        y = -0.12 + 0.04 * k
        r.m.box((-0.74, y - 0.004, 0.525), (0.74, y + 0.004, 0.531), mat(PEARL), M=M, skip=('bottom',))
    r.solid(M, (-0.8, -0.16, 0), (0.8, 0.16, 0.52))


def ground(h, r):
    boards(r, UP, U - 0.33, [WELL], beams=False)              # under the upper floor, over the stair
    z, door = G, [(0, -ay + 0.3), (0, -ay + 2.3)]  # past the open doors before one turns
    hall = [*door, (0, -2.0)]

    # .. the audience hall
    M = r.at(0, 2.85, z)
    dais(r, M, 5.0, 2.4)
    chair(r, r.at(0, 3.0, z + 0.18), grand=True)
    screen(r, r.at(0, 3.75, z + 0.18), w=3.0, h=2.4)
    rug(r, r.at(0, -2.4, z + 0.016), 2.4, 7.0, cloth='kitCloth3f5873')
    for s in (-1, 1):
        lamp_stand(r, r.at(s * 1.9, 2.9, z + 0.18))
        censer(r, r.at(s * 1.8, 0.95, z), 1.2)
        for y in (-2.9, -0.1):  # clear of the side doorways at -4.2
            pillar(r, r.at(s * 3.5, y, z), TOP - z, radius=0.25)
            banner(r, r.at(s * 3.5, y - 0.4, TOP - 0.5), w=0.8, h=2.4, cloth=BLUE)
        pot(r, r.at(s * 5.1, 2.6, z), 1.5)
        r.spot('stand', r.at(s * 2.4, -5.2, z, -60 * s), 0, 0, 0, way=[*door, (s * 2.4, -4.6)], look='guard')
        r.spot('stand', r.at(s * 2.9, 1.1, z, 0), 0, 0, 0, way=[*hall, (s * 2.7, -0.9), (s * 2.7, 0.6)], look='guard' if s > 0 else 'elder')
    r.spot('stand', r.at(-0.7, -0.7, z, 180), 0, 0, 0, way=hall, look='pilgrim')
    for y in (-5.0, -1.4):
        for s in (-1, 1):
            lamp(r, s * 1.9, y, TOP - 0.2, drop=3.2, reach=7.0)
    lamp(r, 0, 2.2, TOP - 0.2, drop=2.4, reach=7.0)

    # .. the petition room, left of the doors
    way = [*door, (0, -4.2), (-6.4, -4.2)]
    bench(r, r.at(-12.55, -4.6, z, 90), 2.8)
    r.spot('sit', r.at(-12.47, -5.2, z, 90), 0, 0, 0, way=[*way, (-11.4, -5.2)], look='petitioner')
    r.spot('sit', r.at(-12.47, -4.0, z, 90), 0, 0, 0, way=[*way, (-10.8, -4.4), (-11.4, -3.6)], look='petitioner')
    desk(r, r.at(-8.6, -2.9, z), way=way)
    r.spots[-1]['look'] = 'clerk'
    books(r, r.at(-11.4, MIDW - 0.28, z), w=1.8, h=2.1)
    pot(r, r.at(-6.2, -6.3, z), 1.3)
    lamp(r, -9.2, -4.4, TOP - 0.2, drop=3.2, reach=7.5)

    # .. the robing room, right of them
    way = [*door, (0, -4.2), (6.4, -4.2)]
    for x in (8.6, 10.0, 11.4):
        cabinet(r, r.at(x, MIDW - 0.36, z), w=1.2, h=2.0)
    table(r, r.at(12.3, -4.6, z, -90), w=1.5, d=0.6, woods=r.dark, only=(0,))
    r.m.lathe([(0, 0), (0.3, 0), (0.33, 0.02), (0, 0.03)], mat('kitBronze'), n=16, M=r.at(12.6, -4.6, z + 1.12) @ P.Matrix.Rotation(-1.45, 4, 'Y'))
    r.m.box((12.5, -4.75, z + 0.76), (12.68, -4.45, z + 0.86), r.dark['Y'])
    screen(r, r.at(8.8, -6.2, z, 180), w=2.2, h=1.8)
    chest(r, r.at(6.4, -6.5, z, 180))
    rug(r, r.at(9.3, -4.2, z + 0.016), 2.6, 1.9, cloth=SEA)
    r.spot('stand', r.at(10.6, -3.4, z, 60), 0, 0, 0, way=way, look='disciple')
    lamp(r, 9.2, -4.4, TOP - 0.2, drop=3.2, reach=7.5)

    # .. behind the petition room: the weighing room, and the vault whose one door is in there
    way = [*hall, (-4.3, -1.5), (-4.3, 5.5), (-11.1, 5.5), (-11.1, 3.2)]
    M = r.at(-12.3, 1.4, z, 90)
    counter(r, M, 2.4)
    scales(r, M), pearls(r, shift(M, 0.8), 0.6, 0.4, 1.0), pearls(r, shift(M, -0.8), 0.6, 0.4, 1.0)
    drawers(r, r.at(-11.2, MIDW + 0.3, z, 180), w=2.2, h=2.0)
    r.spot('stand', r.at(-11.2, 1.0, z, -90), 0, 0, 0, way=way, look='clerk')
    lamp(r, -11.1, 1.4, TOP - 0.2, drop=3.2, reach=5.5)
    for x in (-8.7, -7.5, -6.3):
        for y, f in ((BACK - 0.34, 0), (MIDW + 0.34, 180)):
            M = r.at(x, y, z, f)
            chest(r, M, w=1.0, d=0.5, h=0.62)
            pearls(r, M, 0.8, 0.36, 0.63)
    rack(r, r.at(-5.95, 1.4, z, -90), 1.8, 'box', h=1.8)
    lamp(r, -7.5, 1.4, TOP - 0.2, drop=3.2, reach=5.0)

    # .. the stair, and the corridor's ends
    pot(r, r.at(6.3, -0.8, z), 1.5)
    bench(r, r.at(6.0, 1.6, z, 90), 1.8)
    lamp(r, 7.3, 1.6, TOP - 0.2, drop=3.2, reach=6.0)
    cabinet(r, r.at(-12.55, 5.6, z, 90))
    pot(r, r.at(12.4, 6.4, z), 1.4)
    r.spot('stand', r.at(6.6, 6.4, z, 0), 0, 0, 0, way=[*hall, (4.3, -1.5), (4.3, 5.5)], look='guard')


def upper(h, r):
    z = U
    # .. the pearl room: one steps up to the seat to look out over the harbour
    dais(r, r.at(0, -by + 0.66, z), 9.4, 1.2, h=0.42)
    for x in (-3.4, -1.7, 1.7, 3.4):
        cushion(r, r.at(x, -by + 0.7, z + 0.42), cloth=BLUE)
    M = r.at(0, -2.3, z)
    rug(r, shift(M, z=0.016), 3.4, 2.4, cloth='kitCloth3f5873')
    table(r, M, w=1.5, d=0.8, h=0.45, seats=0, woods=r.dark)
    tea_things(r, M, h=0.45)
    for s in (-1, 1):
        cushion(r, r.at(s * 1.2, -2.3, z + 0.03), cloth=BLUE)
        pot(r, r.at(s * 4.4, 2.3, z), 1.4)
    zither(r, r.at(3.4, -0.6, z, -90))
    r.spot('stand', r.at(2.2, 0.6, z, 0), 0, 0, 0, way=[(9.4, 4.3), (0, 4.3), (0, 2.2)], look='disciple')
    for s in (-1, 1):
        lamp(r, s * 2.4, -1.0, UTOP - 0.2, drop=0.6, reach=6.5)
    # .. the bedroom
    bed(r, r.at(-bx + 1.1, -1.9, z, 90), w=1.7, cloth='kitCloth3f5873', canopy=True, way=[(9.4, 4.3), (0, 4.3), (0, 2.2), (-4.3, -2.0), (-8.5, -2.0)])
    chest(r, r.at(-8.0, -by + 0.3, z, 180), w=1.2)
    chest(r, r.at(-6.5, -by + 0.3, z, 180), w=1.2)
    cabinet(r, r.at(-10.5, 2.5, z))
    table(r, r.at(-6.4, 1.6, z), w=1.0, d=0.6, woods=r.dark, only=(0,))
    rug(r, r.at(-7.9, -1.9, z + 0.016), 1.8, 2.4, cloth=SEA)
    lamp(r, -7.8, -1.0, UTOP - 0.2, drop=0.6, reach=7.0, paper='#efe2c0')
    # .. the attendants', and the linen past it
    for y, way in ((-0.6, [(9.4, 4.3), (0, 4.3), (0, 2.2), (4.4, 0.2), (4.7, -0.1)]), (1.6, [(9.4, 4.3), (7.1, 3.3), (6.3, 2.5)])):
        bed(r, r.at(B * 1.5 + 0.6, y - 0.6, z), w=0.9, cloth='kitCloth4f6470', way=way)
    chest(r, r.at(5.7, -by + 0.3, z, 180))
    lamp(r, 6.7, -1.2, UTOP - 0.2, drop=0.6, reach=5.0)
    rack(r, r.at(bx - 0.26, -4.2, z, -90), 1.9, 'cloth', h=1.9)
    lamp(r, 9.7, -4.2, UTOP - 0.2, drop=0.6, reach=4.0)
    # .. the corridor
    cabinet(r, r.at(-bx + 0.3, 4.2, z, 90))
    r.spot('stand', r.at(3.4, 5.1, z, 0), 0, 0, 0, way=[(9.4, 4.3)], look='guard')


h.furnish = [ground, upper]
