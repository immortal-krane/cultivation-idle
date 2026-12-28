"""Inside the great tent of a camp on the battlefield (fallen.camp_pavilion), and what the round tents share with it.

  the great tent   the names of those who were found, and mats before them; a table everyone eats at; the way in is tied back
  the right tent   three beds
  the left tent    what was dug up and has no name yet: a sorting table, racks and chests

Its walls are round, which insides.py does not do. So they are lined here panel by panel (`lining`), and what stops you is
set out in rows (`ring`). `HOUSE.space` is not used: `hall` gives the same three things by hand.
"""
import math

import insides
from furniture import bed, chest, display, lamp, mat, rack, rug, stores
from insides import House
from sectpieces import bench, cushion, long_table, tablet_wall

Z = 0.05  # a floor of mats on the ground


def lining(r, at, n, points, wall, roof, skip=()):
    """The cloth as it is seen from within. points: (how far out, how high) up the wall and the roof; skip: (panel, step) left out."""
    for i in range(n):
        a = [2 * math.pi * (i + s) / n - math.pi / 2 for s in (-0.5, 0.5)]
        for k, ((q0, z0), (q1, z1)) in enumerate(zip(points, points[1:])):
            if (i, k) in skip:
                continue
            v = [(at[0] + q * math.cos(b), at[1] + q * math.sin(b), z) for b, q, z in ((a[0], q0, z0), (a[1], q0, z0), (a[1], q1, z1), (a[0], q1, z1))]
            mid = (a[0] + a[1]) / 2
            r.m.add(v, [(0, 1, 2, 3)], mat(wall if k == 0 else roof), smooth=False, hint=(-math.cos(mid), -math.sin(mid), -0.6 if k else 0))


def ground(r, at, n, q, what='reedMat'):
    pts = [(at[0], at[1], Z)] + [(at[0] + q * math.cos(2 * math.pi * (i - 0.5) / n - math.pi / 2), at[1] + q * math.sin(2 * math.pi * (i - 0.5) / n - math.pi / 2), Z) for i in range(n)]
    r.m.add(pts, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], mat(what), smooth=False, hint=(0, 0, 1))


def ring(at, q, top, step=0.4, thick=0.3):
    """What stops you at a round wall whose inside is `q` out: a box to each side of every row."""
    out, k = [], math.ceil((q + thick) / step)
    for j in range(-k, k):
        y0, y1 = max(j * step, -q - thick), min((j + 1) * step, q + thick)
        far, near = max(abs(y0), abs(y1)), min(abs(y0), abs(y1))
        xi, xo = math.sqrt(max(0, q * q - far * far)), math.sqrt(max(0, (q + thick) ** 2 - near * near))
        if xo - xi > 0.05:
            out += [((at[0] + s, at[1] + y0, 0), (at[0] + e, at[1] + y1, top)) for s, e in ([(-xo, xo)] if xi < 0.05 else [(-xo, -xi), (xi, xo)])]
    return out


def lid(at, q, z0, z1):
    """What stops the camera at a tent's roof: low at its edge, higher in the middle."""
    x, y, s = *at, q * 0.55
    return [((a, c, z0), (b, d, z0 + 0.2)) for a, b, c, d in insides.rects_less((x - q, x + q, y - q, y + q), [(x - s, x + s, y - s, y + s)])] + [((x - s, y - s, z1), (x + s, y + s, z1 + 0.2))]


def hall(h, at, q, z1, top):
    """A round room as boxes: three that fit within it, and a floor of mats to stand on. top: how high the middle one goes."""
    g = h.wings[-1]
    for a, b, z in ((0.70, 0.70, z1), (0.94, 0.30, z1), (0.30, 0.94, z1), (0.40, 0.40, top)):
        g['spaces'].append(((at[0] - a * q, at[1] - b * q, Z), (at[0] + a * q, at[1] + b * q, z)))
    h.cols += [((at[0] - a * q, at[1] - b * q, -0.3), (at[0] + a * q, at[1] + b * q, Z)) for a, b in ((0.72, 0.72), (0.96, 0.34), (0.34, 0.96))]
    g['levels'].append((Z, round(Z + z1, 2)))


def spread(r, x, y, face=0, cloth='kitCloth8f6a4a', way=None):
    """A bedroll on the mats, for one who sleeps on the ground."""
    M = r.at(x, y, Z, face)
    r.m.box((-0.42, -0.95, 0), (0.42, 0.95, 0.09), mat('kitClothd8cdb2'), M=M, skip=('bottom',))
    r.m.box((-0.45, -0.97, 0.05), (0.45, 0.42, 0.15), mat(cloth), M=M, skip=('bottom',))
    r.m.box((-0.24, 0.6, 0.09), (0.24, 0.88, 0.18), mat('kitClothc2b28a'), M=M)
    if way:
        r.spot('sleep', M, 0, 0.75, 0, z=0.12, way=way)


BIG, SIDE = (0.0, 1.2), 6.4                            # the closed tent's own numbers (fallen.py)
Q, P = 4.4, 2.18                                       # the linings: the great tent's and the two at its sides
DOOR = (0.0, -3.3)

h = HOUSE = House('campPavilion', 'fallen', wall=0.4)
PASS = [((min(s * 3.9, s * 4.8), 1.4, 0), (max(s * 3.9, s * 4.8), 2.6, 2.05)) for s in (-1, 1)]


def tied_back(m, cols):
    """The way in was a dark sheet: that goes, and the cloth is closed again round the door. The tents stop you as they are round."""
    import fallen
    import market
    cloth = market.cloth('#d8c7a3')
    for x0, x1, z0, z1 in ((-1.03, -0.75, 0, 2.7), (0.75, 1.03, 0, 2.7), (-0.75, 0.75, 2.1, 2.7)):
        m.box((x0, DOOR[1] + 0.02, z0), (x1, DOOR[1] + 0.06, z1), cloth)
    for s in (-1, 1):  # the side tents' dark sheets hung inside their rooms: they hang behind the tied flaps instead, out to the wall
        x0, x1 = s * SIDE - 0.94, s * SIDE + 0.94
        m.add([(x0, -0.26, 0), (x1, -0.26, 0), (x1, -0.26, 1.9), (x0, -0.26, 1.9)], [(0, 1, 2, 3)], fallen.G.dot('#2b211d'), smooth=False, hint=(0, -1, 0))
    cols = [c for c in cols if c[1][2] < 2.0 or c[0][2] > 0.1]  # what is laid out before the door stays
    cols += ring(BIG, Q, 2.7) + lid(BIG, Q, 3.2, 4.7)
    for s in (-1, 1):
        cols += ring((s * SIDE, 1.8), P, 1.9) + lid((s * SIDE, 1.8), P, 2.5, 3.3)
    solid = [((x0, DOOR[1], 0), (x1, DOOR[1] + 0.35, 2.7)) for x0, x1 in ((-1.2, -0.75), (0.75, 1.2))]
    # no tent's wall stands within the next one
    return insides.boxes_less([c for c in cols if len(c) < 3], [((-3.0, -1.8, 0.01), (3.0, 4.2, 2.6)), *PASS]) + solid


h.mend = tied_back
h.wing('hall')
h.way_in(DOOR[0], DOOR[1], 0.0, 1.5, 2.1, leaf='none')
h.voids += [((-1.05, -2.99, -0.1), (1.05, -2.88, 2.8)), *PASS,
            *(((s * SIDE - 0.95, 0.0, -0.1), (s * SIDE + 0.95, 0.05, 1.95)) for s in (-1, 1)),  # the side tents' sheets: see tied_back
            *(((min(s * 3.6, s * 4.39), 0.35, 1.3), (max(s * 3.6, s * 4.39), 3.3, 2.4)) for s in (-1, 1)),  # the side tents' hems with their trim, where they hung inside the great one
            *(((min(s * 4.9, s * 5.35), 1.2, 1.9), (max(s * 4.9, s * 5.35), 2.6, 2.45)) for s in (-1, 1))]  # the great tent's hem, where it hung inside the next one
hall(h, BIG, Q, 2.6, 4.4)
for s in (-1, 1):
    hall(h, (s * SIDE, 1.8), P, 1.9, 2.6)
    h.wings[-1]['spaces'].append((((PASS[s > 0][0][0], 1.4, Z), (PASS[s > 0][1][0], 2.6, 2.05))))
    h.cols.append(((PASS[s > 0][0][0], 1.4, -0.3), (PASS[s > 0][1][0], 2.6, Z)))


def cloths(r):
    lining(r, BIG, 14, [(Q, 0), (Q, 2.72), (2.0, 3.68), (0.25, 5.1)], 'kitClothd8cdb2', 'kitCloth8f4a3c')
    for s in (-1, 1):
        lining(r, (s * SIDE, 1.8), 8, [(P, 0), (P, 1.95), (1.0, 2.6), (0.12, 3.5)], 'kitClothd8cdb2', 'kitClothd8cdb2')
    insides.carve(r.m, [((-0.75, -3.4, -0.1), (0.75, -2.6, 2.1)), *PASS])
    ground(r, BIG, 14, Q)
    for s in (-1, 1):
        ground(r, (s * SIDE, 1.8), 8, P)
        x0, x1 = s * 3.9, s * 4.75
        for y, out in ((1.4, 1), (2.6, -1)):  # between two tents
            r.m.add([(x0, y, 0), (x1, y, 0), (x1, y, 2.05), (x0, y, 2.05)], [(0, 1, 2, 3)], mat('kitClothc2b28a'), smooth=False, hint=(0, out, 0))
        r.m.add([(x0, 1.4, 2.05), (x1, 1.4, 2.05), (x1, 2.6, 2.05), (x0, 2.6, 2.05)], [(0, 1, 2, 3)], mat('kitClothc2b28a'), smooth=False, hint=(0, 0, -1))
        r.m.add([(x0, 1.4, Z), (x1, 1.4, Z), (x1, 2.6, Z), (x0, 2.6, Z)], [(0, 1, 2, 3)], mat('reedMat'), smooth=False, hint=(0, 0, 1))


h._draw(cloths)


def pavilion(h, r):
    way = [(0.0, -3.9), (0.0, -1.9)]
    for x, y in ((-1.95, 1.2), (1.95, 1.2)):  # the poles that hold it up
        r.m.lathe([(0.09, 0), (0.08, 3.62)], r.dark['Z'], n=8, M=r.at(x, y, Z))
        r.solid(r.at(x, y, Z), (-0.1, -0.1, 0), (0.1, 0.1, 3.4))
    # .. at the back, those who were found
    tablet_wall(r, r.at(0.0, 4.75, Z), 2.6)
    rug(r, r.at(0.0, 2.6, Z), 2.8, 1.9)
    for x, who in ((-0.8, 'pilgrim'), (0.0, None), (0.8, 'elder')):
        cushion(r, r.at(x, 2.7, Z, 180), 'kitCloth8f4a3c', look=who, way=[*way, (0.6 * x, 1.4)] if who else ())
    # .. in front, a table to the left and the stores to the right
    long_table(r, r.at(-2.35, -0.35, Z, 90), 1.9, 'pilgrim', [*way, (-0.9, -0.9)])
    stores(r, r.at(2.6, -1.25, Z, 40), w=1.5)
    M = r.at(2.9, 0.1, Z, -90)
    bench(r, M, 1.1)
    r.spot('sit', M, 0, -0.05, 0, way=[*way, (1.4, -0.4), (1.7, 0.1)], look='petitioner')
    lamp(r, 0.0, 1.2, 4.75, drop=5.5, reach=8.0)
    # .. the right tent: beds
    for x, y, f, to in ((6.2, 3.05, 90, (5.2, 2.3)), (6.2, 0.55, 90, (5.2, 1.4))):
        bed(r, r.at(x, y, Z, f), w=0.85, cloth='kitCloth5f6e7a', way=[*way, (1.4, -0.4), (1.7, 0.1), (2.6, 1.0), (3.6, 2.0), (4.9, 2.0), to])
    chest(r, r.at(7.95, 1.8, Z, -90), w=0.7)
    lamp(r, 6.4, 1.8, 3.2, drop=1.7, reach=4.5)
    # .. the left tent: what has no name yet
    display(r, r.at(-6.5, 0.7, Z), 1.7, 0.7, 'mixed')
    rack(r, r.at(-6.4, 3.45, Z), 1.4, 'mixed', h=1.5, levels=3)
    chest(r, r.at(-8.0, 1.8, Z, 90), w=0.7)
    r.spot('stand', r.at(-6.4, 1.6, Z), 0, 0, 0, way=[*way, (-0.9, 0.9), (-0.9, 2.0), (-5.2, 2.0)], look='clerk')
    lamp(r, -6.4, 1.8, 3.2, drop=1.7, reach=4.5)


h.furnish = [pavilion]
