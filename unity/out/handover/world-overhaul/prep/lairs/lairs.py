"""What lies behind two mouths where a terror lives: Whitefang's cave (Frostpeak, `iceDen`) and the noon tomb (Mirage Sands,
`tombMouth`). A set with its own colour sheet, `--set lairs`, as court.py is. build.py needs three lines for it (build-set.patch):
the set, and the two colours of rock under the ice.

The terrors themselves stay outside. Nothing here can be taken and nothing makes anyone stronger: one goes in to see and to read.
The way in is at the origin and leads to +y.
"""
import math

from mathutils import Matrix, Vector

import caverns
import country as C
import dunes as D
import frost as F
import kits
import parts as P
from caves import bigjar, mat, rockwall  # first: caves.py loads cave_parts itself, and not the other way about
from cave_parts import I, flight, hew, oil_lamp, way_out


def slab(c, points, m, look):
    """One flat face, looking the way of `look`."""
    c.m.add(points, [tuple(range(len(points)))], m, smooth=False, hint=look)


# -- Whitefang's cave --------------------------------------------------------------------------------------------

RUN = [(0, 0, 0), (0.6, 4, 0), (2.6, 9, 0.1), (0.4, 15.5, 0)]
RING = (0.0, 22.6, 4.6)  # where it sleeps: the middle, and how far across to each side


def coiled(x, y):
    """The coil it has pressed: 1 on the ridges between its turns, -1 where the body lay; 0 outside."""
    dx, dy = x - RING[0], y - RING[1]
    r = math.hypot(dx, dy) / RING[2]
    return math.cos(2 * math.pi * (r * 2.6 - math.atan2(dy, dx) / (2 * math.pi))) if r < 0.97 else 0.0


def ringed(x, y):
    """The floor where it lies all winter: a dish in the ice, pressed into a coil. Its height at a point."""
    dx, dy = x - RING[0], y - RING[1]
    r = math.hypot(dx, dy) / RING[2]
    if r >= 1:
        return 0.02
    return 0.02 - 0.36 * math.sqrt(1 - r * r) + 0.13 * coiled(x, y) * min(1, 4 * r) * min(1, 6 * (1 - r))


def ice_den(c):
    """A wyrm sleeps here under the pass all winter: the run it has rubbed smooth, its hall with the ring worn in the ice and last
    year's skin, a hollow with what climbers left, and a fall of old ice."""
    rock, floor, ice = rockwall('caveIce', '#8fa3b0', 0.16), rockwall('caveIceFloor', '#a4b4bd', 0.1), F._ice()
    c.tunnel(RUN, 1.7, 2.6)
    c.tunnel([(-1.5, 22.5, 0), (1.5, 22.5, 0)], 7.0, 7.0, 2.2)
    c.tunnel([(-6.0, 21.0, 0), (-11.5, 19.0, 0.2)], 1.45, 2.5)
    c.chamber((-12.4, 18.7, 0.2), 2.6, 3.0)
    c.bowl(RING[0], RING[1], 0.0, RING[2] + 0.25, 0.95)
    c.shaft(1.2, 24.6, 5.0, 13.5, 1.15)
    c.carve(floor, rock)
    c.mouth(1.7, 2.6)
    c.daylight(0, 17)

    # The ring: a sheet of ice over the hollow in the rock. One walks on it, so it is part of what one stands on.
    n, rings = 60, 19
    pts = [(RING[0], RING[1], ringed(RING[0], RING[1]))]
    for j in range(1, rings + 2):
        r = RING[2] * min(j / rings, 1.0) + (0.5 if j > rings else 0)
        for i in range(n):
            x, y = RING[0] + r * math.cos(2 * math.pi * i / n), RING[1] + r * math.sin(2 * math.pi * i / n)
            pts.append((x, y, ringed(x, y) if j <= rings else -0.16))
    tris = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(rings):
        for i in range(n):
            a, b, e, f = 1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n
            tris += [(a, b, e), (a, e, f)]
    # By fours, so that the edge of a turn is no saw.
    deep = {q for q in range(n, len(tris), 2) if sum(coiled(*pts[i][:2]) for t in tris[q:q + 2] for i in t) < -1.2}
    low = [q - (q - n) % 2 in deep for q in range(len(tris))]
    for m, part in ((ice, [t for t, d in zip(tris, low) if not d]), (P.flat('#8dc0ce', name='iceWorn'), [t for t, d in zip(tris, low) if d])):  # the coil shows by its colour too
        c.m.add(pts, part, m, smooth=False, hint=(0, 0, 1))
    v, f = c.shell
    c.shell = (v + pts, f + [tuple(len(v) + i for i in t) for t in tris])

    # Rubbed smooth at the height of its flank, both sides of the run.
    line = [Vector(p) for p in RUN]
    marks = []
    for a, b in zip(line, line[1:]):
        k = max(2, round((b - a).length / 0.7))
        marks += [(a.lerp(b, t / k), (b - a).normalized()) for t in range(k)]
    marks = [q for q in marks if 2.2 < q[0].y < 14.2]
    for s in (-1, 1):
        rows = []
        for p, d in marks:
            side = Vector((d.y, -d.x, 0)).normalized() * s
            rows.append([c.reach(p + Vector((0, 0, h)), side, 4.0) - side * w for h, w in ((0.5, 0.0), (0.75, 0.1), (1.1, 0.14), (1.45, 0.1), (1.75, 0.0))])
        for (p, _), a, b in zip(marks, rows, rows[1:]):
            for j in range(4):
                slab(c, [a[j], b[j], b[j + 1], a[j + 1]], P.flat('#b9cad3', name='iceRubbed'), tuple(p + Vector((0, 0, 1.1)) - a[2]))

    # Spears of ice where it does not pass: round the edge of its hall.
    was, C._rockmat = C._rockmat, F._ice
    try:
        c.spikes(46, (0, 22.5, 0, 8.2), 1.25, up=0.5)
    finally:
        C._rockmat = was
    for x, y, tall, w in ((6.6, 19.6, 1.7, 0.8), (7.3, 20.5, 1.1, 0.7), (-6.4, 26.4, 1.9, 0.9), (-5.6, 27.3, 1.2, 0.7), (6.3, 26.8, 1.4, 0.8)):
        F._shard(c.m, c.rnd, (x, y, 0), tall, w, ice, lean=(c.rnd.uniform(-0.1, 0.1), c.rnd.uniform(-0.1, 0.1)))
        c.cols.append([x - w * 0.45, y - w * 0.45, -0.2, x + w * 0.45, y + w * 0.45, tall])

    # Last year's skin, half round the ring: empty, sunk in on itself, torn in two places.
    skin = [P.flat(h, name='wyrmSkin' + h[1:]) for h in ('#d3d6c6', '#c0c5b5')]
    m, rad = 44, RING[2] + 0.75
    hoops = []
    for k in range(m + 1):
        t = k / m
        a = math.radians(-35 + 200 * t)
        w = 0.55 * math.sin(math.pi * (0.12 + 0.8 * t)) ** 0.6
        h = w * (0.75 + 0.2 * math.sin(9 * t) + c.rnd.uniform(-0.08, 0.08))
        o, out = Vector((RING[0] + rad * math.cos(a), RING[1] + rad * math.sin(a) * 0.98, 0.0)), Vector((math.cos(a), math.sin(a), 0))
        hoops.append([o + out * w * math.cos(q) + Vector((0, 0, h * math.sin(q))) for q in (math.pi * i / 7 for i in range(8))])
    for k in range(m):
        if k in (15, 16, 31):
            continue
        mid = sum(hoops[k], Vector((0, 0, 0))) / 8
        for i in range(7):
            q = [hoops[k][i], hoops[k][i + 1], hoops[k + 1][i + 1], hoops[k + 1][i]]
            for way in (1, -1):  # seen from inside too, where it is torn
                for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                    slab(c, tri, skin[1 if i == 3 or k % 6 == 0 else 0], tuple((q[0] + q[1] - mid * 2 + Vector((0, 0, 0.2))) * way))

    # The frozen fall: folds of ice down the end wall as the rock runs, and something dark a long way in.
    wall = lambda x, z: c.reach((x, 26.0, z), (0, 1, 0), 8.0).y
    for k in range(13):
        x, r = -3.1 + 0.52 * k, c.rnd.uniform(0.34, 0.52)
        top = 5.4 - 0.07 * (k - 6) ** 2 + c.rnd.uniform(-0.3, 0.3)
        hs = [(-0.3, 1.5), (0.4, 1.1), (1.4, 0.95), (2.6, 0.9), (0.8 * top, 0.8), (top, 0.55)]
        way = [((x + 0.05 * math.sin(3 * z + k), wall(x, max(z, 0.4)) - 0.1, z), r * q) for z, q in sorted(hs)]
        c.m.tube(way, ice, n=7, smooth=False, cap_start=True, cap_end=True)
        c.cols.append([x - 0.35, way[1][0][1] - 0.6, -0.3, x + 0.35, way[1][0][1] + 0.5, 3.0])
    y = min(wall(x, z) for x in (-1.2, 0, 1.2) for z in (0.6, 1.8, 3.0)) - 0.62
    for k, (h, wide, high) in enumerate((('#97cbd7', 1.45, 2.0), ('#8abdca', 1.1, 1.72), ('#7eb0be', 0.8, 1.42), ('#72a2b1', 0.52, 1.1))):
        rim = []
        for i in range(14):  # it leans, as something would that stood there
            t = 2 * math.pi * i / 14
            q = 1 + 0.08 * math.sin(3 * t + 1)
            rim.append((wide * q * math.cos(t) + 0.2 * math.sin(t) * high - 0.09 * k, y - 0.012 * k, 2.15 - 0.12 * k + high * q * math.sin(t)))
        slab(c, rim, P.flat(h, name='icePane' + h[1:]), (0, -1, 0))
        if not k:  # its edge runs back into the folds
            for a, b in zip(rim, rim[1:] + rim[:1]):
                slab(c, [a, b, (b[0], b[1] + 0.9, b[2]), (a[0], a[1] + 0.9, a[2])], ice, ((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2 - 2.15))

    # What climbers left: a pack, two staffs, a rope, a lamp gone out, and a cairn as high as a hip.
    x0, y0, z0 = -13.2, 19.4, 0.2
    canvas, rope, wood = P.flat('#7a6a4c', name='climbPack'), P.flat('#b59a6a', name='climbRope'), P.timber(P.WOOD)
    M = Matrix.Translation((x0, y0, z0)) @ Matrix.Rotation(math.radians(-10), 4, 'X')
    c.m.taper((0, 0), 0.0, 0.52, (0.46, 0.3), (0.38, 0.22), canvas, M=M)
    P.ball(c.m, (x0, y0 + 0.02, z0 + 0.54), 0.2, canvas, n=9, squash=(1.05, 0.7, 0.55), rings=4)
    c.m.tube([((x0 - 0.3, y0, z0 + 0.7), 0.1), ((x0 + 0.3, y0, z0 + 0.7), 0.1)], P.flat('#8a4a3a', name='climbRoll'), n=8, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    lean = c.reach((x0, y0, 1.6), (-1, 0.35, 0), 5.0)
    for k in range(2):
        P.pole(c.m, (x0 - 0.35 + 0.16 * k, y0 - 0.55 - 0.3 * k, z0 - 0.05), (lean.x + 0.12, lean.y - 0.5 - 0.35 * k, 1.75), 0.028, wood['Z'], n=6)
    for r, up in ((0.27, 0.05), (0.24, 0.13), (0.27, 0.21)):
        c.m.tube([((x0 + 0.85 + r * math.cos(a), y0 + 0.35 + r * math.sin(a), z0 + up), 0.045) for a in (q * math.pi / 7 for q in range(15))], rope, n=5)
    c.m.lathe([(0.12, 0), (0.12, 0.05), (0.09, 0.07), (0.09, 0.28), (0.12, 0.3), (0.05, 0.38), (0, 0.4)], P.flat('#4b4a48', name='climbLamp'), n=8, M=Matrix.Translation((x0 + 0.5, y0 - 0.35, z0)), smooth=False)
    c.cols.append([x0 - 0.35, y0 - 0.3, z0 - 0.2, x0 + 0.35, y0 + 0.3, z0 + 0.8])
    cx, cy = -12.4, 17.6
    for k, s in enumerate((0.3, 0.27, 0.29, 0.22, 0.2, 0.15, 0.1)):
        a = 2.1 * k
        off = 0.2 if k < 3 else 0.09 if k < 5 else 0.0
        C._rock(c.m, c.rnd, (cx + off * math.cos(a), cy + off * math.sin(a), z0 + (0.13, 0.13, 0.13, 0.36, 0.38, 0.55, 0.7)[k]), (s, s * 0.9, s * 0.55), rock)
    c.cols.append([cx - 0.42, cy - 0.42, z0 - 0.2, cx + 0.42, cy + 0.42, z0 + 0.6])
    was, C._rockmat = C._rockmat, lambda: rock
    try:
        c.rubble([(7.0, 24.0, 0.0), (-10.6, 16.9, 0.2)], 0.45)
    finally:
        C._rockmat = was

    c.light(2.0, 9.0, 1.9, 7, day=True)   # the ice carries the day a little way in
    c.light(-3.6, 19.2, 3.0, 9, day=True)
    c.light(0.0, 26.2, 2.6, 7.5, day=True)
    c.light(-12.0, 19.0, 2.1, 6)


# -- the noon tomb -----------------------------------------------------------------------------------------------

LOW = -1.8
JARS = (-5.5, 5.5, 9.6, 17.6, LOW, LOW + 4.2)
NOON, HALF = (0.0, 23.7), 5.5
CELL = (-2.0, 2.0, 29.8, 34.8, LOW, LOW + 3.0)


def dry_jar(c, x, y, s, m, turn):
    """A jar on its side, its mouth to `turn`."""
    before = len(c.m.bm.verts)
    n = len(c.cols)
    bigjar(c, 0, 0, 0, s, m)
    del c.cols[n:]
    c._move(before, Matrix.Translation((x, y, LOW + 0.4 * s)) @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(94), 4, 'X') @ Matrix.Translation((0, 0, -0.5 * s)))
    c.cols.append([x - 0.45 * s, y - 0.45 * s, LOW, x + 0.45 * s, y + 0.45 * s, LOW + 0.8 * s])


def noon_tomb(c):
    """Seen by daylight for an hour and a half, and by nobody after: a way down, water jars all dry, a round walk about a dry basin
    under one shaft of sun, and a bed whose lid was pushed off from inside."""
    pale, dark, block = D._pale(), D._dark(), D._block()
    floor = P.stone(1.2, 1.2, hexcol='#a98a58')
    x, y = NOON
    steps, end = flight('y', 2.6, 1, (-1.5, 1.5), 0.0, LOW, 3.1, run=0.6)
    hollows = [(-1.5, 1.5, 0.0, 2.6, 0.0, 3.1)] + steps + [
        (-1.5, 1.5, end, 9.0, LOW, LOW + 3.1), (-1.1, 1.1, 9.0, 9.6, LOW, LOW + 2.6), JARS, (-1.1, 1.1, 17.6, 18.2, LOW, LOW + 2.6),
        (x - HALF, x + HALF, y - HALF, y + HALF, LOW, LOW + 6.0), (x - 0.55, x + 0.55, y - 0.55, y + 0.55, LOW + 6.0, 13.0),
        (-0.8, 0.8, y + HALF, CELL[2], LOW, LOW + 2.3), CELL]
    hew(c, hollows, [], floor, block)

    # The way in, and the day behind it.
    slab(c, [(-1.5, 0.03, 0), (1.5, 0.03, 0), (1.5, 0.03, 3.1), (-1.5, 0.03, 3.1)], P.flat('#cfdbe0', name=caverns.SKY), (0, 1, 0))
    c.cols.append([-1.6, -0.6, -0.5, 1.6, 0.1, 3.3])
    c.light(0, 1.5, 1.8, 8, day=True)
    c.spot('arrive', I, 0, 3.6, 180, z=-0.4)
    c.spot('leave', I, 0, 1.5, 0)
    way_out(c, 0, 0.6, 0, 1.15)

    # The doorways, framed in paler stone.
    for half, y0, y1, h in ((1.1, 9.0, 9.6, 2.6), (1.1, 17.6, 18.2, 2.6), (0.8, y + HALF, CELL[2], 2.3)):
        for at, s in ((y0, -1), (y1, 1)):
            a, b = sorted((at - s * 0.02, at + s * 0.08))
            for q in (-half - 0.22, half):
                c.m.box((q, a, LOW), (q + 0.22, b, LOW + h), pale, skip=('bottom',))
            c.m.box((-half - 0.36, a, LOW + h), (half + 0.36, b, LOW + h + 0.3), pale)

    # The hall of jars: two rows down each side, and not a drop in any of them.
    glaze = [P.flat(h, name='tombJar' + h[1:]) for h in ('#8a5a3c', '#a9784e', '#6d4a38', '#b8936a')]
    for s in (-1, 1):
        for k in range(9):
            big, jy = c.rnd.uniform(0.95, 1.12), 10.15 + 0.86 * k
            if k in ((2, 6) if s < 0 else (4,)):
                dry_jar(c, s * 4.75, jy, big, glaze[k % 4], 90 * s + c.rnd.uniform(-15, 15))
            else:
                bigjar(c, s * 4.95, jy, LOW, big, glaze[(k + (s > 0)) % 4])
        for k in range(8):
            small, jy = c.rnd.uniform(0.6, 0.78), 10.55 + 0.86 * k
            if k in ((1, 4, 7) if s < 0 else (0, 3, 5)):
                dry_jar(c, s * 3.95, jy, small, glaze[(k + 2) % 4], 90 * s + c.rnd.uniform(-50, 50))
            else:
                bigjar(c, s * 4.1, jy, LOW, small, glaze[(k + 1) % 4])
    # Water skins on a line across the end wall, over the doorway: flat, for they are empty.
    hide, line = [P.flat(h, name='tombSkin' + h[1:]) for h in ('#7b5638', '#91694a', '#5f4230')], P.flat('#b59a6a', name='climbRope')
    z = lambda q: LOW + 3.15 - 0.22 * (1 - (q / 5.4) ** 2)
    c.m.tube([((-5.45 + 10.9 * k / 12, 17.32, z(-5.45 + 10.9 * k / 12)), 0.02) for k in range(13)], line, n=5)
    for k in range(13):
        q = -4.8 + 0.8 * k
        if abs(q) < 1.4:
            continue
        long, wide, m, top = c.rnd.uniform(0.75, 0.95), c.rnd.uniform(0.2, 0.26), hide[k % 3], z(q)
        shape = [(0.03, 0), (0.05, -0.16), (wide * 0.8, -0.3), (wide, -0.6 * long), (wide * 0.8, -0.88 * long), (0, -long)]
        rim = [(q + a, top + b) for a, b in shape] + [(q - a, top + b) for a, b in shape[-2::-1]]
        for side in (-1, 1):
            slab(c, [(a, 17.32 + side * 0.03, b) for a, b in rim], m, (0, side, 0))
        for a, b in zip(rim, rim[1:] + rim[:1]):
            slab(c, [(a[0], 17.29, a[1]), (b[0], 17.29, b[1]), (b[0], 17.35, b[1]), (a[0], 17.35, a[1])], m, ((a[0] + b[0]) / 2 - q, 0, (a[1] + b[1]) / 2 - top + long / 2))

    # The noon room: eight sides, for the square's corners are walled off.
    cut, top = HALF * (2 - math.sqrt(2)), LOW + 6.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            a, b = (x + sx * (HALF - cut), y + sy * HALF), (x + sx * HALF, y + sy * (HALF - cut))
            slab(c, [(*a, LOW), (*b, LOW), (*b, top), (*a, top)], block, (-sx, -sy, 0))
            for k in range(8):  # what stops one, in steps behind that wall
                p, q = cut * k / 8, cut * (k + 1) / 8
                xs, ys = sorted((x + sx * (HALF - cut + p), x + sx * (HALF - cut + q))), sorted((y + sy * (HALF - p), y + sy * (HALF + 0.2)))
                c.cols.append([xs[0], ys[0], LOW, xs[1], ys[1], top])
    for k in range(8):  # a pale band under the roof
        a, b = [(x + HALF / math.cos(math.pi / 8) * math.cos(t), y + HALF / math.cos(math.pi / 8) * math.sin(t)) for t in (math.pi / 8 + math.pi / 4 * k, math.pi / 8 + math.pi / 4 * (k + 1))]
        mid = Vector(((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 0)).normalized() * 0.1
        z0, z1 = top - 0.75, top - 0.4
        slab(c, [(a[0] - mid.x, a[1] - mid.y, z0), (b[0] - mid.x, b[1] - mid.y, z0), (b[0] - mid.x, b[1] - mid.y, z1), (a[0] - mid.x, a[1] - mid.y, z1)], pale, (-mid.x, -mid.y, 0))
        for zz, up in ((z0, -1), (z1, 1)):
            slab(c, [(a[0] - mid.x, a[1] - mid.y, zz), (b[0] - mid.x, b[1] - mid.y, zz), (*b, zz), (*a, zz)], pale, (0, 0, up))
    slab(c, [(x - 0.55, y - 0.55, 12.9), (x + 0.55, y - 0.55, 12.9), (x + 0.55, y + 0.55, 12.9), (x - 0.55, y + 0.55, 12.9)], P.flat('#cfdbe0', name=caverns.SKY), (0, 0, -1))
    c.light(x, y, LOW + 4.4, 16, day=True)
    c.light(x, y, LOW + 1.9, 9, day=True)  # and where it falls
    slab(c, [(x + 0.8 * math.cos(math.pi * k / 7), y + 0.8 * math.sin(math.pi * k / 7), LOW + 0.505) for k in range(14)], P.flat('#f6ecd0', name='tombSun'), (0, 0, 1))  # the sun on its floor
    # The basin, dry and cracked.
    M = Matrix.Translation((x, y, LOW))
    c.m.lathe([(1.15, 0), (1.15, 0.12), (0.95, 0.2), (1.0, 0.72), (1.18, 0.8), (1.18, 0.9), (0.98, 0.9), (0.88, 0.5), (0, 0.49)], pale, n=16, M=M, smooth=False)
    for k in range(7):
        a = 0.9 * k + 0.3
        p, q, w = Vector((x + 0.08 * math.cos(a), y + 0.08 * math.sin(a), LOW + 0.512)), Vector((x + 0.72 * math.cos(a + 0.2), y + 0.72 * math.sin(a + 0.2), LOW + 0.512)), Vector((-math.sin(a), math.cos(a), 0)) * 0.02
        slab(c, [p - w, p + w, q], dark, (0, 0, 1))
    c.cols.append([x - 1.05, y - 1.05, LOW, x + 1.05, y + 1.05, LOW + 0.9])
    # A walk worn round it, a hand's breadth of dust left on either side; and the last prints in it, of one pair of bare feet.
    c.m.lathe([(2.2, 0.012), (2.95, 0.012)], P.flat('#8f7347', name='tombWorn'), n=36, M=M, smooth=False, hint=(0, 0, 1))
    foot = P.flat('#6f5836', name='tombFoot')
    for k in range(34):
        a = 2 * math.pi * k / 34
        r = 2.575 + (0.13 if k % 2 else -0.13)
        o, on, side = Vector((x + r * math.cos(a), y + r * math.sin(a), LOW + 0.02)), Vector((-math.sin(a), math.cos(a), 0)), Vector((math.cos(a), math.sin(a), 0))
        slab(c, [o + on * f + side * w for f, w in ((-0.13, 0.025), (-0.13, -0.025), (-0.06, -0.035), (0.05, -0.045), (0.12, -0.035), (0.13, 0.035), (0.05, 0.05), (-0.06, 0.035))], foot, (0, 0, 1))

    # The cell: a stone bed, and its lid on the floor beyond it.
    bx, by = -0.35, 32.7
    for lo, hi in (((-0.75, -1.25, 0), (0.75, 1.25, 0.25)), ((-0.75, -1.25, 0.25), (-0.55, 1.25, 0.85)), ((0.55, -1.25, 0.25), (0.75, 1.25, 0.85)), ((-0.55, -1.25, 0.25), (0.55, -1.05, 0.85)), ((-0.55, 1.05, 0.25), (0.55, 1.25, 0.85))):
        c.m.box((bx + lo[0], by + lo[1], LOW + lo[2]), (bx + hi[0], by + hi[1], LOW + hi[2]), pale)
    c.cols.append([bx - 0.75, by - 1.25, LOW, bx + 0.75, by + 1.25, LOW + 0.85])
    M = Matrix.Translation((bx + 1.1, by + 0.1, LOW + 0.45)) @ Matrix.Rotation(math.radians(6), 4, 'Z') @ Matrix.Rotation(math.radians(56), 4, 'Y')
    c.m.box((-0.52, -1.25, -0.08), (0.52, 1.25, 0.08), P.flat('#c9b184', name='tombLid'), M=M)
    c.cols.append([bx + 0.75, by - 1.2, LOW, bx + 1.5, by + 1.45, LOW + 0.8])
    for k, (gx, gy) in enumerate(((-0.22, -0.5), (-0.08, -0.55), (0.06, -0.52), (0.2, -0.45), (-0.15, 0.1), (0.0, 0.05), (0.14, 0.12))):  # scratched from within
        slab(c, [M @ Vector((gx - 0.018, gy - 0.18, -0.083)), M @ Vector((gx + 0.018, gy - 0.16, -0.083)), M @ Vector((gx + 0.008, gy + 0.2, -0.083)), M @ Vector((gx - 0.008, gy + 0.2, -0.083))], dark, tuple(M.to_3x3() @ Vector((0, 0, -1))))

    # Sand that has come down the steps, and in the hall's near corners.
    for sx, sy, r, tall in ((-1.35, 2.0, 0.9, 0.3), (1.3, 8.4, 1.0, 0.4), (-1.4, 8.7, 0.8, 0.3)):
        D._drift(c.m, (sx, sy, 0 if sy < 2.6 else LOW), r, tall, 1, sx, 0.8)
    for sx in (-1, 1):
        D._drift(c.m, (sx * 2.4, 9.75, LOW), 1.3, 0.45, 1, sx, 0.5)

    for lx, ly, reach in ((-1.32, 7.4, 6.5), (-3.2, 11.2, 7.5), (3.2, 15.6, 7.5), (1.5, 30.4, 6.5)):
        oil_lamp(c, lx, ly, LOW, reach)


caverns.PLANS['iceDen'] = ice_den
caverns.PLANS['noonTomb'] = noon_tomb
CAVERNS = [('cavernIceDen', 10.0, 10.0, {'cavern': 'iceDen', 'rough': 0.34}), ('cavernNoonTomb', 10.0, 10.0, {'cavern': 'noonTomb'})]
BUILDINGS = []
