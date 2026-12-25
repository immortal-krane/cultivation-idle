"""Inside a water mill (willow.mill), the working one; in_canalMill.py is the same house with its wheel stopped.

  the meal floor    the great gear in its frame at the back, where the axle comes in; the meal bin, sacks, the scales' table
  the stone floor   up the stair at the right: the stones and their hopper, grain to grind, the miller's bed under the roof

The shaft goes up through both floors, whatever height the wheel hangs at (1.0 m here, 0.35 m on the canal), so one inside
fits both. Each floor is 2.1 m under its ceiling: the house is no higher.
"""
import math

import kit
import parts as P
from mathutils import Matrix
from furniture import bed, chest, lamp, mat, table
from insides import House
from sectpieces import bench

G0, C0, G1, C1 = 0.75, 2.87, 3.17, 5.3           # the two floors and their ceilings
X, Y0, Y1 = 3.8, -3.7, 1.7
STAIR, FOOT, HEAD = (2.68, 3.8), -2.6, 0.55
GEAR = (-0.3, 0.98)                              # where the upright shaft stands
SACK = 'flatc9b48a'


def mill(name, set_, still):
    h = House(name, set_, wall=0.2)
    h.windows += [[x, -3.85, z, 1.2, t, 0] for x in (-2.65, 2.65) for z, t in ((2.0, 1.1), (4.3, 1.0))]

    def steps(m, cols):
        """The steps to the door were only drawn. And the sack on the hoist hung before one's face: it is drawn up to the loft."""
        hung = [f for f in m.bm.faces if all(abs(v.co.x) < 0.5 and -5.6 < v.co.y < -4.6 and 1.4 < v.co.z < 5.21 for v in f.verts)]
        for f in hung:
            m.bm.faces.remove(f)
        if hung:
            rope, sack = (next(q for q in m.mats if q.name == n) for n in ('dotb39a6a', 'millSack'))
            P.pole(m, (0, -5.1, 5.2), (0, -5.1, 4.55), 0.025, rope, n=5)
            P.sack(m, sack, M=Matrix.Translation((0, -5.1, 3.85)))
        return cols + [((-1.2, -5.4, 0.0), (1.2, -4.14, G0), 'ramp')]

    h.mend = steps
    h.wing('shop' if not still else 'house', hours=(6, 20) if not still else None)
    h.way_in(0.0, -3.9, G0, 1.4, 2.08, step=0.5)
    well = (STAIR[0], STAIR[1], Y0, HEAD)  # open to the front wall: with a ceiling this low, an edge near the foot would catch one's head coming down
    h.space(-X, X, Y0, Y1, G0, C0, shafts=[well], wall='flate6dfcd', dark=True)
    h.stairs('y', STAIR, FOOT, HEAD, G0, G1, rails=(-1,))
    h.shaft(*well, C0, G1, wall='flate6dfcd')  # its front and right sides are the room's own walls going on
    h.space(-X, X, Y0, Y1, G1, C1, wells=[well], wall='flate6dfcd', dark=True)
    h.rail((STAIR[0], Y0), (STAIR[0], HEAD), G1)
    h.furnish = [lambda h, r: furnish(r, still)]
    return h


def cog(r, x, y, z, q, n, thick=0.12):
    """A wooden gear lying flat, its teeth round the edge."""
    M = r.at(x, y, z)
    r.m.lathe([(0, 0), (q, 0), (q, thick), (0, thick)], r.brown['X'], n=16, M=M, sharp_rings=True)
    for k in range(n):
        a = 2 * math.pi * k / n
        r.m.box((q - 0.01, -0.035, 0.02), (q + 0.09, 0.035, thick - 0.02), r.dark['X'], M=M @ kit.rot_z(math.degrees(a)))


def sacks(r, x, y, z, n, face=0):
    """A row of full sacks against a wall, two more lying on them."""
    M = r.at(x, y, z, face)
    for k in range(n):
        P.sack(r.m, mat(SACK), w=0.5, h=0.68, M=M @ Matrix.Translation((-0.27 * (n - 1) + 0.54 * k, 0, 0)) @ kit.rot_z(r.rnd.uniform(0, 90)))
    r.solid(M, (-0.27 * n, -0.27, 0), (0.27 * n, 0.27, 0.7))


def furnish(r, still):
    gx, gy = GEAR
    way = [(0.0, -4.4), (0.0, -2.2)]
    # .. the gear in its frame, from the floor to the stones
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((gx + sx * 0.85 - 0.08, gy + sy * 0.6 - 0.08, G0), (gx + sx * 0.85 + 0.08, gy + sy * 0.6 + 0.08, C0), r.dark['Z'], skip=('bottom', 'top'))
        r.m.box((gx + sx * 0.85 - 0.05, gy - 0.6, G0 + 0.5), (gx + sx * 0.85 + 0.05, gy + 0.6, G0 + 0.62), r.dark['Y'])
    r.m.box((gx - 0.85, gy - 0.64, G0 + 0.5), (gx + 0.85, gy - 0.56, G0 + 0.62), r.dark['X'])
    r.m.lathe([(0.09, G0), (0.09, C0)], r.brown['Z'], n=10, M=r.at(gx, gy, 0))
    cog(r, gx, gy, G0 + 1.35, 0.52, 16)
    r.m.lathe([(0, -0.1), (0.42, -0.1), (0.42, 0.02), (0, 0.02)], r.brown['Y'], n=14, M=r.at(gx, gy + 0.45, G0 + 0.92) @ Matrix.Rotation(math.pi / 2, 4, 'X'), sharp_rings=True)
    r.solid(r.at(gx, gy, G0), (-0.93, -0.68, 0), (0.93, 0.68, 2.1))
    # .. the meal floor
    M = r.at(-1.75, 1.2, G0)
    r.m.box((-0.42, -0.4, 0), (0.42, 0.4, 0.62), mat('planked7d6145_0.34'), M=M, skip=('bottom', 'top'))  # the bin the meal comes down into
    r.m.box((-0.38, -0.36, 0.3), (0.38, 0.36, 0.5 if not still else 0.32), mat('flate6dcc6'), M=M)
    r.m.strut((-1.15, 1.2, G0 + 1.5), (-1.5, 1.2, G0 + 0.72), 0.24, 0.16, r.brown['Z'])
    r.solid(M, (-0.42, -0.4, 0), (0.42, 0.4, 0.62))
    sacks(r, -X + 0.32, 0.55 if not still else 1.2, G0, 4 if not still else 1, 90)
    T = r.at(-2.75, -2.6, G0)
    table(r, T, w=1.1, d=0.7, seats=0, woods=r.dark)
    P.basket(r.m, (-2.95, -2.6, G0 + 0.76), r=0.17, h=0.14)
    lamp(r, -2.75, -2.6, C0, drop=0.2, reach=6.5)  # over the table: the floors are too low for a lamp where one walks
    if still:
        bench(r, r.at(-X + 0.2, -0.6, G0, 90), 1.3)
        r.spot('sit', r.at(-X + 0.2, -0.6, G0, 90), 0, -0.05, 0, way=[*way, (-1.8, -0.9)])
    else:
        r.spot('stand', r.at(-2.75, -1.7, G0), 0, 0, 0, way=[*way, (-1.2, -1.7)], look='clerk')
        r.spot('stand', r.at(-1.75, 0.3, G0, 180), 0, 0, 0, way=[*way, (-1.5, -1.0)], look='petitioner')
        sacks(r, 1.6, 1.36, G0, 2)
    # .. the stone floor: the stones on their bed, the hopper over them
    for lo, hi, q, what in ((0, 0.34, 0.8, 'planked7d6145_0.34'), (0.34, 0.52, 0.62, 'flata9a69c'), (0.54, 0.72, 0.6, 'flat7b786f')):
        r.m.lathe([(0, lo), (q, lo), (q, hi), (0, hi)], mat(what), n=18, M=r.at(gx, gy - 0.12, G1), sharp_rings=True)
    M = r.at(gx, gy - 0.12, G1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            r.m.box((sx * 0.42 - 0.03, sy * 0.42 - 0.03, 0.72), (sx * 0.42 + 0.03, sy * 0.42 + 0.03, 1.12), r.dark['Z'], M=M)
    r.m.lathe([(0.1, 0.8), (0.52, 1.35), (0.5, 1.35), (0.08, 0.84)], r.brown['Z'], n=4, M=M @ kit.rot_z(45), smooth=False)
    if not still:
        r.m.box((-0.3, -0.3, 1.2), (0.3, 0.3, 1.24), mat('straw'), M=M)
    r.solid(M, (-0.76, -0.76, 0), (0.76, 0.76, 1.35))
    sacks(r, -1.9, 1.36, G1, 2 if not still else 1)
    bed(r, r.at(-X + 1.08, -2.9, G1, 90), w=1.0, cloth='kitCloth5d6b55',
        way=[*way, (3.24, -2.95), (3.24, 0.95), (2.25, 0.95), (1.6, -1.4), (-1.2, -1.6), (-2.2, -2.1)])  # the stair's foot and head, and round the stones
    chest(r, r.at(-X + 0.3, -1.7, G1, 90), w=0.75)
    if not still:
        sacks(r, -X + 0.32, 0.6, G1, 3, 90)
        sacks(r, 0.9, -3.4, G1, 2)
        r.spot('stand', r.at(gx, -0.72, G1, 180), 0, 0, 0, look='petitioner')
    lamp(r, -1.9, -2.9, C1, drop=0.2, reach=6.5)  # over the foot of the bed


HOUSE = mill('waterMill', None, False)
