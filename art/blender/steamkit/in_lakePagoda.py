"""Inside the pagoda on the lake (willow.lake_pagoda; in the Isles, the pavilion in the ring): one room up under the roofs, over the water.

  the open hall   as it is, with a stair in its back corner: one flight up the left side, one along the back
  the lake room   a seat at the window, tea, a scroll or two, and the paper boats people fold here and let go from the terrace; its
                  middle is open to the top storey, whose windows light it, and one great lamp hangs down through both

No third floor to stand on: it is 3.4 m wide, and a stair to it would leave no room below. Nobody shuts the open hall, so its way in
is the front bay between its own posts.
"""
import math

import insides
import parts as P
from furniture import chest, lamp, mat, rug, table, tea_things, books
from insides import House
from sectpieces import BLUE, RED, bench, cushion

Z, HALL, F1, TOP1, TOP2 = 0.7, 3.24, 4.75, 7.55, 10.5  # the terrace, the hall within its posts; the lake room's floor and ceiling, the top storey's
B, C, Y = 2.36, 1.72, 1.22                            # the half widths of the two closed storeys inside; the back stair's near side
BEAM = Z + 3.4                                        # the timbers over the open hall
SIDE = (-3.2, -2.1)      # the first flight's lane, and the landing's
LAND = BEAM - 2.19       # the landing: low enough for a head under the opening's side, which cannot go further out than the wall above
HEAD = SIDE[1] + (F1 - LAND) / 0.7808  # where the upper flight ends; past 1.55 its rail shuts the way into the room
WAY = (-2.35, HEAD, Y, B)

h = HOUSE = House('lakePagoda', None, wall=0.1)
for half, z0, tall in ((2.6, Z + 4.5, 2.3), (1.95, Z + 7.7, 2.1)):  # its two closed storeys (willow.py)
    q = half - 0.03
    h.windows += [[0, -q, z0 + tall * 0.52, half * 0.95, 1.15, 0], [0, q, z0 + tall * 0.52, half * 0.95, 1.15, 180],
                  [q, 0, z0 + tall * 0.52, half * 0.95, 1.15, 90], [-q, 0, z0 + tall * 0.52, half * 0.95, 1.15, -90]]

h.wing('hall')
h.way_in(0.0, -3.4, Z, 2 * 3.4 / 3, 3.42, leaf='none')  # its posts and beam hide the frame
h.voids.pop()                                            # and nothing of them is cut
hall = ((-HALL, -HALL, Z), (HALL, HALL, BEAM))
h.wings[-1]['spaces'].append(hall)
h.wings[-1]['levels'].append((Z, BEAM))
h.cols.append(((-0.75, -0.75, Z), (0.75, 0.75, Z + 0.7)))  # the round stone in the middle stands where it did
mid = LAND
h.stairs('y', SIDE, Y - (mid - Z) / 0.7808, Y, Z, mid)
h.landing(*SIDE, Y, B, mid, rails='LB')
h.stairs('x', (Y, B), SIDE[1], HEAD, mid, F1)
h.shaft(*WAY, BEAM, F1)

h.space(-B, B, -B, B, F1, TOP1, wells=[WAY], shafts=[(-C, C, -C, C)])
h.slab(-B, B, -B, B, F1, holes=[WAY])
for s in (-1, 1):  # the closed pagoda has nothing solid up here
    h.cols += [((min(s * B, s * 2.6), -2.6, F1 - 0.3), (max(s * B, s * 2.6), 2.6, TOP1)), ((-2.6, min(s * B, s * 2.6), F1 - 0.3), (2.6, max(s * B, s * 2.6), TOP1))]
h.rail((-B, Y), (1.3, Y), F1)
h.shaft(-C, C, -C, C, TOP1, TOP2)  # for light, not for a stair: try.sh says a floor lies across it, and that is its ceiling
h.wings[-1]['spaces'].append(((-C, -C, TOP1), (C, C, TOP2)))  # for its windows


def boat(r, x, y, z, turn, paper, s=1.0):
    """A folded paper boat, a hand long."""
    a, w, k = 0.17 * s, 0.06 * s, 0.07 * s
    pts = [(-a, 0, k * 1.2), (a, 0, k * 1.2), (0, -w, k), (0, w, k), (-a * 0.55, 0, 0), (a * 0.55, 0, 0), (-a * 0.3, 0, k * 0.6), (a * 0.3, 0, k * 0.6), (0, 0, k * 2.1)]
    r.m.add(pts, [(0, 2, 5, 4), (2, 1, 5), (0, 4, 5, 3), (3, 5, 1), (6, 7, 8), (7, 6, 8)], mat(paper), smooth=False, M=r.at(x, y, z, turn))


def lake(h, r):
    # .. below: somebody listens to the water
    for k, (x, y) in enumerate(((2.3, 0.4), (2.3, -0.9))):
        cushion(r, r.at(x, y, Z, -90), RED if k else BLUE, look='pilgrim' if not k else None, way=[(0, -4.0), (0, -2.0), (1.7, -1.6), (1.7, 0.4)] if not k else ())
    lamp(r, 1.9, -0.2, BEAM, drop=0.5, reach=6.0)

    # .. the lake room
    up = [(1.95, 1.75)]  # from the stair's head: nobody but the player climbs it
    bench(r, r.at(0, -B + 0.24, F1, 180), 2.6)
    r.spot('sit', r.at(-0.4, -B + 0.24, F1, 180), 0, -0.05, 0, way=[*up, (1.95, 0.5), (0.3, -1.4)])
    T = r.at(1.6, -1.15, F1)
    rug(r, r.at(0.0, -0.3, F1 + 0.016), 2.4, 1.9, cloth='kitCloth3f5873')
    table(r, T, w=0.7, d=0.7, h=0.6, seats=0)
    tea_things(r, T, h=0.6, cups=2)
    books(r, r.at(-B + 0.2, -0.2, F1, 90), w=1.2, h=1.7)
    chest(r, r.at(-1.75, -B + 0.3, F1, 180), w=0.85)
    papers = ('flate6dcc6', 'flatd8cdb2', 'flatc4b899', 'flata8483a')
    r.m.box((-1.9, Y - 0.42, F1 + 0.62), (0.9, Y - 0.1, F1 + 0.68), r.brown['X'])  # a shelf of them along the stair's rail
    for x in (-1.75, -0.5, 0.75):
        r.m.box((x - 0.04, Y - 0.38, F1), (x + 0.04, Y - 0.14, F1 + 0.62), r.brown['Z'], skip=('bottom',))
    r.cols.append([-1.9, Y - 0.42, F1, 0.9, Y - 0.06, F1 + 0.9])
    for k in range(9):
        boat(r, -1.7 + 0.3 * k, Y - 0.26 + 0.05 * (k % 2), F1 + 0.68, (k * 37) % 70 - 35, papers[(k * 3) % 4], 0.85 + 0.1 * (k % 3))
    boat(r, -0.7, -0.1, F1 + 0.035, 20, papers[0])
    # .. and the lamp down the middle, great and round, with little ones about it
    P.pole(r.m, (0, 0, 8.4), (0, 0, TOP2), 0.015, r.dark['Z'], n=5)
    P.lantern(r.m, (0, 0, 8.6), r=0.42, paper='#e8d9b4')
    r.light(0, 0, 7.7, 8.0)
    for k in range(6):
        a, z = k * math.pi / 3, 8.75 + 0.3 * (k % 3)
        x, y = 1.05 * math.cos(a), 1.05 * math.sin(a)
        P.pole(r.m, (x, y, z), (x, y, TOP2), 0.01, r.dark['Z'], n=4)
        P.lantern(r.m, (x, y, z), r=0.14, paper=('#e8d9b4', '#b8402e')[k % 2])
    insides.boards(r, (-C, C, -C, C), TOP2)


h.furnish = [lake]
