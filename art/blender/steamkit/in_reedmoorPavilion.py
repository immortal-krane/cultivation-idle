"""Inside Reedmoor's pavilion (mire.reedmoor_pavilion): the closed floor over the open hall, and the lamp the boats steer by.

  the stair      in the core in the middle of the hall, behind the door that is drawn there: five short flights round a square,
                 the last up through the floor (37.7 degrees)
  the moot room  where the landing settles what cannot be settled on a bench below: a long table, a map of the channels, the
                 tally desk, two beds for those the fog has kept, nets and stores
  the lamp room  up a second stair over the first: the great lamp, its oil, and the keeper's seat at the window

The way in stands open day and night, as the hall round it does.
"""
import insides
import parts as P
from furniture import bed, books, chest, desk, lamp, lamp_stand, mat, pot, rack, rug, shift, stores, table, tea_things, vat
from insides import House, roof_end, storey_windows
from sectpieces import bench, long_table, map_table

F, CORE, HALL, MID, TOP = 1.9, 1.9, 7.2, 5.0, 2.6  # the closed pavilion's own numbers (mire.py)
UP = roof_end(F + 3.9, HALL, 2.0, 1.9, top=MID)
LAMP = roof_end(UP + 3.2, MID, 1.6, 1.5, top=TOP)
F1, F2 = UP + 0.03, LAMP + 0.03
A, B, C = CORE - 0.16, MID - 0.26, TOP - 0.24  # the inner faces of the core, the moot room and the lamp room
Q = 0.64                                        # half the open square the stair turns round
CEIL0, CEIL1, CEIL2 = F + 3.5, UP + 2.88, LAMP + 2.2
RISE = 0.99                                     # of each of the first four flights

h = HOUSE = House('reedmoorPavilion', 'mire')
h.apart = 'its deck stands in the water of the landing, and is come to along the planks'
h.windows += storey_windows((MID, MID), 5, 5, UP, 3.2) + storey_windows((TOP, TOP), 3, 3, LAMP, 2.5, win=(0.8, 0.7))

h.wing('hall')
h.way_in(0.0, -CORE, F, 1.5, 2.3, leaf='none', wall=0.16)
WELL, OVER = (-A, A, -A, 1.0), (-Q, A, 1.0, A)  # the way up through the floor, and what is open over its second flight
h.space(-A, A, -A, A, F, CEIL0, shafts=[WELL, OVER])
z = [F + RISE * k for k in range(5)]
h.stairs('y', (-A, -Q), -Q, Q, z[0], z[1], rails=(1,))
h.landing(-A, -Q, Q, A, z[1])
h.stairs('x', (Q, A), -Q, Q, z[1], z[2], rails=(-1,))
h.landing(Q, A, Q, A, z[2])
h.stairs('y', (Q, A), Q, -Q, z[2], z[3], rails=(-1,))
h.landing(Q, A, -A, -Q, z[3])
h.stairs('x', (-A, -Q), Q, -Q, z[3], z[4], rails=(1,))
h.landing(-A, -Q, -A, -Q, z[4])
h.stairs('y', (-A, -Q), -Q, WELL[3], z[4], F1, rails=(1,))
h.shaft_round([WELL, OVER], CEIL0, F1)

# .. the moot room; the lamp stair starts in its right front corner and climbs to the left, over the first
LANE, HEAD, LOW = (-2.34, -1.2), -1.5, F1 + 0.62
UNDER = C + 0.12  # the way runs on under the lamp room's wall: coming down, one's head is still there while the feet are lower
WAY, FOOT = (HEAD, UNDER, -C, LANE[1]), (UNDER, 3.6, -C, LANE[1])
h.space(-B, B, -B, B, F1, CEIL1, wells=[WELL, OVER], shafts=[WAY, FOOT])
h.rail((OVER[0], WELL[3]), (OVER[0], A), F1)
h.rail((OVER[0], A), (A, A), F1)
h.rail((A, LANE[1]), (A, A), F1)
h.rail((-A, -A), (-A, WELL[3]), F1)
h.rail((-A, -A), (A, -A), F1)
h.stairs('y', (3.3, 4.42), -3.2, LANE[0], F1, LOW, rails=(-1, 1))
h.landing(3.3, 4.42, *LANE, LOW, rails='BR')
h.stairs('x', LANE, 3.3, HEAD, LOW, F2)
SKIRT = 3.3 - 2.1 * (3.3 - HEAD) / (F2 - LOW)  # as far as the flight itself is boarded in: its foot is 0.62 m over the floor
BOARDED = [((SKIRT - 0.1, LANE[0] + 0.03, F1), (3.3, LANE[0] + 0.07, LOW + 0.04)),
           ((1.0, LANE[1] - 0.07, F1), (3.3, LANE[1] - 0.03, LOW + 0.04)),  # the back one hangs over the well: one's head goes by before it begins
           ((SKIRT - 0.12, LANE[0] + 0.03, F1), (SKIRT - 0.08, -A, LOW + 0.04)),
           ((3.3, LANE[1] - 0.05, F1), (4.42, LANE[1] - 0.01, LOW - 0.04)), ((4.37, LANE[0], F1), (4.41, LANE[1], LOW - 0.04))]  # and under the landing, at its back and its right
h.cols += BOARDED
h.shaft_round([WAY, FOOT], CEIL1, UP + 3.7)
h.shaft_round([WAY], UP + 3.7, F2)

h.space(-C, C, -C, C, F2, CEIL2, wells=[WAY], dark=True)  # no beams: there is no height for them
h.rail((HEAD, LANE[1]), (C, LANE[1]), F2)


def lid(r):
    """Boards over the low end of the stair's way, where it lies under the roof and under the lamp room's wall."""
    r.m.box((FOOT[0], FOOT[2], UP + 3.7), (FOOT[1], FOOT[3], UP + 3.73), mat(insides.BOARDS), skip=('top',))
    r.m.box((C, -C, F2 - 0.03), (UNDER, LANE[1], F2), mat(insides.BOARDS), skip=('top',))  # and under the lamp room's wall


h._draw(lid)
h._draw(lambda r: [r.m.box(lo, hi, r.brown['X']) for lo, hi in BOARDED])



def great_lamp(r, x, y, z):
    """The lamp the boats steer by: a wide bronze dish on a stand, a paper drum round the flame."""
    M = r.at(x, y, z)
    r.m.lathe([(0, 0), (0.42, 0), (0.36, 0.08), (0.1, 0.16), (0.08, 0.7), (0.46, 0.86), (0.5, 0.94), (0, 0.9)], mat('kitBronze'), n=16, M=M, sharp_rings=True)
    r.m.lathe([(0.4, 0.95), (0.44, 1.25), (0.4, 1.6)], mat('lanternPaperefe2c0'), n=16, M=M)
    r.m.lathe([(0.42, 1.6), (0.3, 1.7), (0.12, 1.74)], mat('kitBronze'), n=16, M=M)
    r.solid(M, (-0.46, -0.46, 0), (0.46, 0.46, 1.7))
    r.light(x, y, z + 1.35, 9.0)


def nets(r, x, y, z, face, w=1.8):
    """Eel nets drying on a pole against a wall."""
    M = r.at(x, y, z, face)
    P.pole(r.m, M @ insides.Vector((-w / 2, -0.12, 1.9)), M @ insides.Vector((w / 2, -0.12, 1.9)), 0.03, r.brown['X'])
    for k in range(3):
        a = -w / 2 + 0.1 + k * (w - 0.1) / 3
        r.m.box((a, -0.15, 0.7 + 0.18 * (k % 2)), (a + w / 3 - 0.14, -0.09, 1.9), mat('kitNet'), M=M)


def moot(h, r):
    lamp_stand(r, r.at(0.0, 0.2, F))
    r.spot('stand', r.at(1.15, -1.05, F, -90), 0, 0, 0, way=[(0.0, -1.3), (0.4, -1.1)], look='petitioner')  # who sweeps the stair
    for x, y, high in ((0.95, 0.0, 0.9), (1.42, 0.12, 0.75), (0.98, 0.62, 0.75), (1.42, 0.72, 0.9)):  # under the third flight, where one would knock one's head
        vat(r, r.at(x, y, F), high)
    r.solid(r.at(0, 0, F), (0.66, -0.35, 0), (A, A, 1.0))
    # .. the back: the table everyone sits down to, and the channels laid out beside it
    long_table(r, r.at(1.9, 3.1, F1), 3.6, 'clerk', ())
    map_table(r, r.at(-3.1, 3.55, F1), w=2.2, d=1.3)
    r.spot('stand', r.at(-3.1, 3.55, F1), 0.0, -1.05, 180, look='elder')
    lamp(r, 1.9, 2.4, CEIL1 - 0.02, reach=6.5)
    lamp(r, -3.1, 2.6, CEIL1 - 0.02, reach=6.0)
    # .. the right: what each boat owes, and what it has paid
    books(r, r.at(B - 0.24, 1.3, F1, -90), w=1.3)
    M = r.at(3.45, 0.2, F1, 90)
    desk(r, M)
    # .. the left: two beds for those the fog has kept
    up = [(0.0, -1.3), (-1.19, -1.19), (-1.19, 1.19), (1.19, 1.19), (1.19, -1.19), (-1.19, -1.19), (-1.19, 1.4)]  # round the square, five flights
    for y in (-0.2, 1.55):
        bed(r, r.at(-B + 1.08, y, F1, 90), w=1.0, way=up + [(-2.2, 1.4)] + ([(-2.2, 0.68)] if y < 0 else []))
    chest(r, r.at(-B + 0.3, 0.68, F1, 90), w=0.55)
    lamp(r, -3.3, -0.9, CEIL1 - 0.02, reach=5.5)
    # .. the front: nets, stores, a seat to watch the water from
    nets(r, -3.3, -B + 0.02, F1, 180)
    stores(r, r.at(-3.3, -B + 0.32, F1, 180), w=1.9)
    rack(r, r.at(-B + 0.25, -2.6, F1, 90), 1.5, 'herbs')
    M = r.at(-0.2, -B + 0.28, F1, 180)
    bench(r, M, 1.9)
    r.spot('sit', M, 0, -0.05, 0, look='pilgrim')
    lamp(r, -0.2, -3.6, CEIL1 - 0.02, reach=6.0)
    pot(r, r.at(2.2, -B + 0.35, F1))
    # .. the lamp room
    great_lamp(r, 0.55, 0.45, F2)
    vat(r, r.at(C - 0.42, C - 0.42, F2), 0.9)
    vat(r, r.at(C - 1.1, C - 0.38, F2), 0.75)
    chest(r, r.at(-0.4, C - 0.3, F2), w=0.8)
    M = r.at(-C + 0.22, 1.0, F2, 90)
    bench(r, M, 1.3)
    r.spot('sit', M, 0, -0.05, 0, look='guard')


h.furnish = [moot]
