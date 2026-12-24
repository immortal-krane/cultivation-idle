"""Inside a ward's bell tower (landmarks.bell_tower; three stand in Azure): the ward's own office, and over it the ringer's room.

  below   the bench where people wait, the desk where they are heard, the ward's notices, and the ledgers of who lives where
  above   the ringer's bunk and tea, and in the middle of the floor the rope. The ceiling over it is open: one looks up at the bell
"""
import parts as P
from furniture import bed, books, chest, desk, lamp, lamp_stand, mat, pot, rug, stool, table, tea_things
from insides import House, storey_windows
from sectpieces import bench, notices

Z, A, B = 1.2, 3.44, 2.69                       # the terrace; the half widths of the two storeys inside
TOP0, F1, TOP1, BELFRY = 4.7, 5.62, 8.6, 9.72   # ceilings, the upper floor, and just over the belfry's
LEFT, BACK, FOOT_X, HEAD = (-A, -2.2), (1.45, 2.65), -2.2, 1.67
MID = F1 - (HEAD - FOOT_X) * 0.7808             # the landing in the corner
WAY = (-B + 0.04, HEAD, BACK[0] - 0.05, BACK[1])
EYE = 0.8                                       # half the opening under the bell

h = HOUSE = House('wardBellTower', None)
h.windows += storey_windows((3.7, 3.7), 3, 3, Z, 3.9, door='F') + storey_windows((2.95, 2.95), 3, 3, 5.708, 3.3)

h.wing('hall', hours=(6, 22))
h.way_in(0.0, -3.64, Z, 1.6, 2.5, wall=0.2)
h.space(-A, A, -A, A, Z, TOP0, shafts=[WAY])
h.stairs('y', LEFT, BACK[0] - (MID - Z) / 0.7808, BACK[0], Z, MID, rails=(1,))
h.landing(*LEFT, *BACK, MID, rails='LB')
h.stairs('x', BACK, FOOT_X, HEAD, MID, F1)
h.shaft(*WAY, TOP0, F1)
h.space(-B, B, -B, B, F1, TOP1, wells=[WAY], shafts=[(-EYE, EYE, -EYE - 0.4, EYE - 0.4)])
h.slab(-B, B, -B, B, F1, holes=[WAY])
h.rails_round(*WAY, F1, 'R')
h.shaft(-EYE, EYE, -EYE - 0.4, EYE - 0.4, TOP1, BELFRY)  # up to the bell


def ward(h, r):
    z, door = Z, [(0, -4.4), (0, -2.0)]
    desk(r, r.at(1.5, 0.35, z, 0), way=[*door, (0.1, 0.0), (0.1, 1.2), (0.9, 1.2)])  # beside the stool, not on it
    r.spots[-1]['look'] = 'clerk'
    rug(r, r.at(1.4, -1.0, z + 0.016), 2.0, 1.3, cloth='kitCloth3f5873')
    r.spot('stand', r.at(1.4, -1.0, z, 180), 0, 0, 0, way=[*door], look='petitioner')
    bench(r, r.at(-A + 0.26, -1.9, z, 90), 2.2)
    r.spot('sit', r.at(-A + 0.26, -2.1, z, -90), 0, -0.05, 0, way=[*door, (-2.4, -2.0)], look='')
    notices(r, r.at(A - 0.12, -1.6, z, -90), w=2.2)
    books(r, r.at(A - 0.22, 1.7, z, -90), w=1.6, h=1.9)
    chest(r, r.at(2.6, A - 0.35, z), w=0.9)
    lamp(r, 0.9, -0.8, TOP0, drop=0.5, reach=7.0)
    lamp(r, -1.6, -1.2, TOP0, drop=0.5, reach=6.0)

    z, up = F1, [(2.15, 2.0)]  # from the stair's head: nobody but the player climbs it
    P.pole(r.m, (0, -0.4, z + 0.75), (0, -0.4, 10.9), 0.022, mat('flatb59a6a'), n=6)  # the rope, and the knot one pulls
    r.m.lathe([(0, 0.6), (0.06, 0.66), (0.075, 0.75), (0.05, 0.85), (0, 0.9)], mat('flat8f3a2e'), n=8, M=r.at(0, -0.4, z))
    rug(r, r.at(0, -0.4, z + 0.016), 1.5, 1.5, cloth='kitCloth7a3b34')
    r.spot('stand', r.at(0.45, -0.4, z, 90), 0, 0, 0, way=[*up, (2.15, 0.6), (1.2, 0.2)], look='')
    bed(r, r.at(-B + 0.55, -B + 1.1, z, 0), w=0.95, cloth='kitCloth5d6b55', way=[*up, (1.9, 0.7), (-0.9, 0.7), (-1.2, -0.6)])
    T = r.at(1.9, -1.85, z)
    table(r, T, w=0.75, d=0.75, seats=0)
    stool(r, r.at(1.2, -1.95, z), r.brown)
    tea_things(r, T)
    chest(r, r.at(0.0, -B + 0.32, z, 180), w=0.8)
    pot(r, r.at(-B + 0.35, 0.95, z))
    lamp_stand(r, r.at(-B + 0.3, 0.35, z))
    lamp(r, 1.75, -0.7, TOP1, drop=0.5, reach=5.0)


h.furnish = [ward]
