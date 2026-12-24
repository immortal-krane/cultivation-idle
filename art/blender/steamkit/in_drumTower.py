"""Inside the drum tower on Cloudrest's market gateway (cityhalls.drum_tower): the room of the watch, up behind the lattices.

  the open hall    as it is, the great drum in the middle; a stair goes up round two sides of the drum
  the watch        whoever beats the hours lives by a water clock: three jars, each dripping into the next. The duty list, spare
                   sticks and skins, a desk, and a bunk behind the stair for the one who beats the drum before dawn

Nobody shuts the hall, so its way in is the front bay between its own posts.
"""
import math

from mathutils import Vector

import parts as P
from furniture import bed, chest, desk, lamp, mat, stores, table, tea_things
from insides import House, storey_windows
from sectpieces import notices, sword_rack

Z, HALL, BEAM = 0.32, 4.38, 4.76        # the hall: its floor, its edge within the rails, the timbers over it
F1, B, TOP = 5.45, 3.34, 8.5            # the watch room: its floor, its half width inside, its ceiling
RIGHT, BACK = (1.9, 3.05), (0.95, 2.15)  # the two flights' lanes
HEAD = -1.4
WAY = (HEAD, RIGHT[1], 0.44, BACK[1])  # far enough forward for a head coming down the first flight
MID = F1 - (RIGHT[0] - HEAD) * 0.7808   # the landing between them

h = HOUSE = House('drumTower', None)
h.windows += storey_windows((3.6, 3.6), 3, 3, 5.536, 3.4)

h.wing('hall')
h.way_in(0.0, -4.5, Z, 3.0, 4.42, leaf='none', wall=0.1)  # its posts and beam hide the frame
h.voids.pop()                                              # and nothing of them is cut
h.wings[-1]['spaces'].append(((-HALL, -HALL, Z), (HALL, HALL, BEAM)))
h.wings[-1]['levels'].append((Z, BEAM))
h.cols.append(((-1.15, -0.85, Z), (1.15, 0.85, Z + 3.2)))  # the drums stand where they did
h.cols += [((x - 0.4, y - 0.4, Z), (x + 0.4, y + 0.4, Z + 1.65)) for x in (-3.5, 3.5) for y in (-3.5, 3.5)]
h.stairs('y', RIGHT, BACK[0] - (MID - Z) / 0.7808, BACK[0], Z, MID)
h.landing(*RIGHT, *BACK, MID, rails='RB')
h.stairs('x', BACK, RIGHT[0], HEAD, MID, F1)
h.shaft(*WAY, BEAM, F1)

h.space(-B, B, -B, B, F1, TOP, wells=[WAY])
h.slab(-B, B, -B, B, F1, holes=[WAY])
h.rails_round(*WAY, F1, 'L')


def clock(r, x, y, z):
    """The water clock: three jars on steps, each dripping into the next, and in the last a float with the hours on its stick."""
    M = r.at(x, y, z)
    for k, top in enumerate((1.25, 0.8, 0.35)):
        u = -0.72 + 0.72 * k
        r.m.box((u - 0.33, -0.33, 0), (u + 0.33, 0.33, top), r.dark['X'], M=M, skip=('bottom',))
        r.m.lathe([(0, 0), (0.2, 0), (0.27, 0.2), (0.25, 0.42), (0.22, 0.42), (0.22, 0.36), (0, 0.36)], mat('jar52604e'), n=12, M=r.at(x + u, y, z + top))
        if k < 2:
            r.m.strut((x + u + 0.24, y, z + top + 0.1), (x + u + 0.48, y, z + top + 0.03), 0.03, 0.03, mat('kitGilt'))
    r.m.box((0.7, -0.015, 0.7), (0.74, 0.015, 1.5), mat('flatd2b456'), M=M)
    for k in range(6):
        r.m.box((0.67, -0.02, 0.86 + 0.1 * k), (0.77, 0.02, 0.875 + 0.1 * k), mat('flat7a3b34'), M=M)
    r.solid(M, (-1.05, -0.33, 0), (1.05, 0.33, 1.3))


def skin(r, M, s):
    """A spare drum skin on its hoop, leaning on the wall behind it."""
    n = 14
    pts = [(s * math.cos(2 * math.pi * k / n), -0.18 * s * (1 - math.sin(2 * math.pi * k / n)), s + s * math.sin(2 * math.pi * k / n)) for k in range(n)]
    r.m.add(pts, [tuple(range(n))], mat('flate6dcc6'), smooth=False, hint=(0, -1, 0), M=M)
    for p, q in zip(pts, pts[1:] + pts[:1]):
        r.m.strut(tuple(M @ Vector(p)), tuple(M @ Vector(q)), 0.05, 0.05, r.red['X'])


def watch(h, r):
    r.spot('stand', r.at(-1.9, -0.9, Z, 0), 0, 0, 0, way=[(0, -5.0), (0, -2.6), (-1.9, -2.2)], look='guard')
    lamp(r, -2.4, 0.6, BEAM, drop=0.5, reach=7.0)
    z = F1
    up = [(-2.1, 1.5)]  # from the stair's head: nobody but the player climbs it
    clock(r, 1.6, -B + 0.42, z)
    desk(r, r.at(-1.5, -B + 0.75, z, 0), way=[*up, (-2.1, -1.0), (-1.5, -1.3)])
    r.spots[-1]['look'] = 'clerk'
    notices(r, r.at(-B + 0.12, -0.9, z, 90), w=1.9)
    sword_rack(r, r.at(B - 0.25, -1.3, z, -90))
    skin(r, r.at(B - 0.04, -0.12, z, -90), 0.5)
    r.cols.append([B - 0.35, -0.62, z, B, 0.38, z + 1.0])
    T = r.at(0.7, -0.75, z)
    table(r, T, w=1.1, d=0.8, seats=2, sitters=[(0, [*up, (-2.1, -0.1), (-0.6, -0.15)])])
    tea_things(r, T)
    bed(r, r.at(0.9, B - 0.5, z, 90), w=0.95, cloth='kitCloth5f6e7a', way=[*up, (-1.8, 2.5), (-0.5, 2.65)])
    chest(r, r.at(-B + 0.35, 2.6, z, 90), w=0.8)
    stores(r, r.at(-B + 0.4, 0.75, z, 90))
    lamp(r, -0.9, -1.4, TOP, drop=0.5, reach=6.5)
    lamp(r, 2.2, -1.9, TOP, drop=0.5, reach=5.0)


h.furnish = [watch]
