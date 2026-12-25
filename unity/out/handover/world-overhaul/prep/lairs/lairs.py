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


TURNS, LANE = 2.7, (0.0, 0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1.0)  # how often the groove runs round, and the points across it


def ringed(turn, across):
    """The hollow where it lies all winter, a point on the groove that runs round and in: (x, y, z). One steps down into it over a lip
    of ice; between two turns stands a worn ridge."""
    a = 2 * math.pi * turn
    r = min(1.0, max(0.0, (turn + across - 1) / TURNS))
    q = r + 0.16 * r * (1 - r) * (math.sin(2 * a + 1.3) + 0.5 * math.sin(3 * a))  # no turn as wide as the next
    lip = min(1.0, (1 - r) / 0.24)  # no steeper than one can walk out of: 37 degrees
    lip = lip * lip * (3 - 2 * lip)
    ridge = abs(2 * across - 1) ** 2.4 * (0.2 + 0.05 * math.sin(3 * a + 5 * r)) * min(1, 4 * r) * lip
    z = 0.03 - 0.55 * lip - 0.42 * (1 - r * r) + ridge
    return (RING[0] + RING[2] * q * math.cos(a), RING[1] + RING[2] * q * math.sin(a), z)


def ice_den(c):
    """A wyrm sleeps here under the pass all winter: the run it has rubbed smooth, its hall with the ring worn in the ice and last
    year's skin, a hollow with what climbers left, and a fall of old ice."""
    rock, floor, ice = rockwall('caveIce', '#8fa3b0', 0.16), rockwall('caveIceFloor', '#a4b4bd', 0.1), F._ice()
    c.tunnel(RUN, 1.7, 2.6)
    c.tunnel([(-1.5, 22.5, 0), (1.5, 22.5, 0)], 7.0, 7.0, 2.2)
    c.tunnel([(-6.0, 21.0, 0), (-11.5, 19.0, 0.2)], 1.45, 2.5)
    c.chamber((-12.4, 18.7, 0.2), 2.6, 3.0)
    c.bowl(RING[0], RING[1], 0.0, RING[2] - 0.05, 1.6)
    c.shaft(1.2, 24.6, 5.0, 13.5, 1.15)
    c.carve(floor, rock)
    c.mouth(1.7, 2.6)
    c.daylight(0, 17)

    # The ring: a sheet of ice over the hollow in the rock. One walks on it, so it is part of what one stands on.
    n, w = 44, len(LANE)
    long = math.ceil(n * (TURNS + 1))
    pts = [ringed(k / n, t) for k in range(long + 1) for t in LANE]
    lanes = {}
    for k in range(long):
        for i in range(w - 1):
            q = [k * w + i, k * w + i + 1, (k + 1) * w + i + 1, (k + 1) * w + i]
            for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                a, b, e = [Vector(pts[g]) for g in t]
                if (b - a).cross(e - a).length > 1e-4:  # nothing is left of a turn outside the rim or at the very middle
                    lanes.setdefault('ridge' if i in (0, w - 2) else 'bed' if i in (2, 3, 4) else 'side', []).append(t)
    for part, h in (('ridge', '#b4d9e1'), ('side', '#9ccbd7'), ('bed', '#88bccb')):  # the ice is darker where the body lay
        c.m.add(pts, lanes[part], P.flat(h, name='iceRing' + h[1:]), smooth=True, hint=(0, 0, 1))
    tris = sum(lanes.values(), [])
    rim = [(RING[0] + r * math.cos(2 * math.pi * k / 48), RING[1] + r * math.sin(2 * math.pi * k / 48), z) for r, z in ((RING[2] - 0.03, 0.02), (RING[2] + 0.16, 0.02), (RING[2] + 0.3, -0.2)) for k in range(48)]
    band = [t for j in (0, 1) for k in range(48) for a, b, e, g in [(j * 48 + k, j * 48 + 48 + k, j * 48 + 48 + (k + 1) % 48, j * 48 + (k + 1) % 48)] for t in ((a, b, e), (a, e, g))]
    c.m.add(rim, band, P.flat('#b4d9e1', name='iceRingb4d9e1'), smooth=True, hint=(0, 0, 1))
    tris += [tuple(len(pts) + g for g in t) for t in band]
    pts += rim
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

    # Last year's skin, half round the ring: thin, sunk in on itself and creased, torn through in two places.
    hide, scale = P.flat('#dad9ca', name='wyrmSkin', depth=0.05), P.flat('#bfc2b0', name='wyrmScale', depth=0.05)
    m, rad, wide = 66, RING[2] + 0.95, 9
    crease = [c.rnd.uniform(0, 6.28) for _ in range(4)]

    def hoop(k, slip=None):
        """One crossing of the skin, from its outer edge over the back to the inner. `slip`: how far along each point is torn away."""
        out = []
        for i in range(wide + 1):
            t = (k + (slip[i] if slip else 0)) / m
            a, q = math.radians(-35 + 200 * t), math.pi * i / wide
            w = 0.62 * math.sin(math.pi * (0.1 + 0.82 * t)) ** 0.7 * (1 + 0.12 * math.sin(23 * t + crease[0]))
            h = w * (0.4 + 0.22 * math.sin(11 * t + crease[1]) + 0.12 * math.sin(29 * t + crease[2]))
            sag = 1 - 0.42 * math.exp(-((q - 1.57 - 0.5 * math.sin(7 * t + crease[3])) / 0.38) ** 2)  # the back has fallen in along a wandering line
            far = rad + w * math.cos(q) + 0.12 * math.sin(6 * t + 1)
            z = -0.06 if i in (0, wide) else max(0.03, h * math.sin(q) * sag + 0.03 * math.sin(40 * t + 2.3 * i) * math.sin(q))  # its long edges are frozen in
            out.append(Vector((RING[0] + far * math.cos(a), RING[1] + far * math.sin(a), z)))
        return out
    for k0, k1 in ((0, 22), (25, 45), (47, m)):  # its three lengths
        rows = [hoop(k) for k in range(k0, k1 + 1)]
        rows[0] = hoop(k0, [c.rnd.uniform(-1.3, 0.6) for _ in range(wide + 1)])
        rows[-1] = hoop(k1, [c.rnd.uniform(-0.6, 1.3) for _ in range(wide + 1)])
        n1, n2 = len(rows), wide + 1
        for side in (1, -1):  # and seen from within, a finger's breadth under, but for its edges
            v = []
            for a, row in enumerate(rows):
                for b, q in enumerate(row):
                    edge = a in (0, n1 - 1) or b in (0, n2 - 1)
                    if side == 1 or edge:
                        v.append(q)
                    else:  # straight in from the skin where it lies, creases and all
                        v.append(q - (rows[a + 1][b] - rows[a - 1][b]).cross(row[b + 1] - row[b - 1]).normalized() * 0.012)
            f, ways = [], []
            for a in range(n1 - 1):
                for b in range(n2 - 1):
                    i = a * n2 + b
                    for t in ((i, i + 1, i + n2 + 1), (i, i + n2 + 1, i + n2)):  # by threes: both sides bend along the same line
                        f.append(t)
                        ways.append((v[t[2]] - v[t[0]]).cross(v[t[1]] - v[t[0]]) * side)
            looks = iter(ways)
            c.m.add(v, f, hide, smooth=True, hint=lambda q, looks=looks: next(looks))
        for a in range(1, n1 - 2):  # a hint of scales along the back
            for b in range(2 + a % 2, wide - 1, 2):
                q = [rows[a][b], (rows[a][b] + rows[a + 1][b + 1]) / 2, rows[a + 1][b], (rows[a][b] + rows[a + 1][b - 1]) / 2]
                up = (q[1] - q[0]).cross(q[3] - q[0]).normalized()
                up = up if up.z > 0 else -up
                q = [e + up * 0.006 for e in q]
                for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                    slab(c, tri, scale, tuple(up))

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
    z0, canvas, rope, wood = 0.2, P.flat('#7a6a4c', name='climbPack'), P.flat('#b59a6a', name='climbRope'), P.timber(P.WOOD)
    flap, roll, strap = P.flat('#66573d', name='climbFlap'), P.flat('#8a4a3a', name='climbRoll'), P.flat('#4a3a2a', name='climbStrap')
    into = Vector((1, -0.4, 0)).normalized()
    back = min((c.reach((-13.0, 19.3, z0 + h), -into, 5.0) for h in (0.15, 0.4, 0.7)), key=lambda q: (q - Vector((-13.0, 19.3, q.z))).length)
    x0, y0 = back.x + into.x * 0.24, back.y + into.y * 0.24  # sat down with its back to the rock
    M = Matrix.Translation((x0, y0, z0)) @ Matrix.Rotation(math.atan2(into.x, -into.y), 4, 'Z')
    c.m.taper((0, 0), 0.0, 0.3, (0.44, 0.3), (0.5, 0.34), canvas, M=M)
    c.m.taper((0, 0), 0.3, 0.56, (0.5, 0.34), (0.36, 0.22), canvas, M=M)
    c.m.taper((0, -0.02), 0.44, 0.6, (0.47, 0.36), (0.36, 0.26), flap, M=M)
    c.m.box((-0.15, -0.23, 0.06), (0.15, -0.13, 0.27), flap, M=M)
    for s in (-1, 1):
        c.m.box((s * 0.12 - 0.02, -0.215, 0.28), (s * 0.12 + 0.02, -0.17, 0.5), strap, M=M)
        c.m.tube([(M @ Vector((s * 0.17, 0.0, 0.69 + 0.1 * math.sin(q))) + (M.to_3x3() @ Vector((0, 0.1 * math.cos(q), 0))), 0.014) for q in (math.pi * k / 5 for k in range(11))], strap, n=4)
    c.m.tube([(M @ Vector((-0.33, 0, 0.68)), 0.09), (M @ Vector((0.33, 0, 0.68)), 0.09)], roll, n=9, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    for (ax, ay), (bx, by) in (((-12.9, 18.55), (-11.15, 19.05)), ((-12.75, 18.3), (-11.25, 19.3))):  # two staffs, laid down one across the other
        up = 0.026 if ay > 18.4 else 0.045
        P.pole(c.m, (ax, ay, z0 + 0.026), (bx, by, z0 + up + 0.03), 0.026, wood['X'], n=6)
    x0, y0 = -12.75, 19.55
    for r, up in ((0.27, 0.05), (0.24, 0.13), (0.27, 0.21)):
        c.m.tube([((x0 + 0.95 + r * math.cos(a), y0 + 0.3 + r * math.sin(a), z0 + up), 0.045) for a in (q * math.pi / 7 for q in range(15))], rope, n=5)
    c.m.lathe([(0.12, 0), (0.12, 0.05), (0.09, 0.07), (0.09, 0.28), (0.12, 0.3), (0.05, 0.38), (0, 0.4)], P.flat('#4b4a48', name='climbLamp'), n=8, M=Matrix.Translation((x0 + 0.42, y0 - 0.1, z0)), smooth=False)
    p = M @ Vector((0, 0, 0))
    c.cols.append([p.x - 0.3, p.y - 0.3, z0 - 0.2, p.x + 0.3, p.y + 0.3, z0 + 0.8])
    cx, cy = -12.4, 17.6
    for count, far, s, up in ((5, 0.23, 0.25, 0.09), (4, 0.15, 0.21, 0.27), (3, 0.08, 0.17, 0.43), (1, 0.0, 0.19, 0.57), (1, 0.0, 0.13, 0.7)):
        for k in range(count):  # course on course, each leaning in on the one below
            a = 2 * math.pi * k / count + 9 * up
            C._rock(c.m, c.rnd, (cx + far * math.cos(a), cy + far * math.sin(a), z0 + up), (s, s * 0.9, s * 0.62), rock)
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


STONES, FLAGS, JOINT, TRODDEN = ('#c0a06a', '#b69560', '#ab8a56', '#c6a874'), ('#a98a58', '#a08152'), '#5f4729', '#ceb685'


def _cut(poly, a, b):
    """What of a flat polygon lies to the left of the line from a to b."""
    side = lambda q: (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
    out = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        s, t = side(p), side(q)
        if s >= 0:
            out.append(p)
        if (s > 0) != (t > 0) and abs(s - t) > 1e-12:
            out.append((p[0] + (q[0] - p[0]) * s / (s - t), p[1] + (q[1] - p[1]) * s / (s - t)))
    return out


def _courses(u0, u1, w0, w1, wide, high, base=0.0, joints=False):
    """The stones of a wall between these lines, laid in bond, each with a narrow joint round it: (which, its four corners).
    With `joints` those too, as None, so that nothing is left open between them."""
    j = 0.013
    for row in range(math.floor((w0 - base) / high) - joints, math.ceil((w1 - base) / high) + joints):
        off = wide / 2 * (row % 2)
        if joints:
            d, e = max(w0, base + row * high - j), min(w1, base + row * high + j)
            if e > d:
                yield None, [(u0, d), (u1, d), (u1, e), (u0, e)]
            d, e = max(w0, base + row * high + j), min(w1, base + (row + 1) * high - j)
            for k in range(math.floor((u0 - off) / wide) - 1, math.ceil((u1 - off) / wide) + 2) if e > d else ():
                a, b = max(u0, off + k * wide - j), min(u1, off + k * wide + j)
                if b > a:
                    yield None, [(a, d), (b, d), (b, e), (a, e)]
        for k in range(math.floor((u0 - off) / wide) - joints, math.ceil((u1 - off) / wide) + joints):
            a, b = max(u0, off + k * wide + j), min(u1, off + (k + 1) * wide - j)
            d, e = max(w0, base + row * high + j), min(w1, base + (row + 1) * high - j)
            if b - a > (0 if joints else 0.02) and e - d > (0 if joints else 0.02):
                yield (k * 7 + row * 13 + k * row) % 11, [(a, d), (b, d), (b, e), (a, e)]


def dress(c, walls, flags):
    """The halls faced with their own stones, the joints between them narrow and dark: one closed skin a finger before the rock."""
    verts, faces = c.shell[:2]
    for f in faces:
        q = [Vector(verts[i]) for i in f]
        lo, hi = [[g(p[k] for p in q) for k in range(3)] for g in (min, max)]
        k = min(range(3), key=lambda k: hi[k] - lo[k])
        a, b = [i for i in range(3) if i != k]
        n = sum(((q[i] - q[0]).cross(q[i + 1] - q[0]) for i in range(1, len(q) - 1)), Vector())
        up = 1 if n[k] > 0 else -1
        if k == 2 and up > 0 and NOON[0] - HALF - 0.01 < lo[0] and hi[0] < NOON[0] + HALF + 0.01 and NOON[1] - HALF - 0.01 < lo[1] and hi[1] < NOON[1] + HALF + 0.01:
            continue  # the noon room's floor is laid with its walk (trodden)
        under = k == 2 and up > 0
        for which, r in _courses(lo[a] - 0.014, hi[a] + 0.014, lo[b] - 0.014, hi[b] + 0.014, 1.2 if under else 1.7, 1.2 if under else 0.8, 0.0 if k == 2 else LOW, True):
            pts = []
            for u, w in r:
                e = [0, 0, 0]
                e[k], e[a], e[b] = lo[k] + up * 0.014, u, w
                pts.append(tuple(e))
            slab(c, pts, P.flat(JOINT, name='tombJoint') if which is None else flags[which % 2] if under else walls[which % 4], tuple(up if i == k else 0 for i in range(3)))


def trodden(c, x, y):
    """The noon room's floor. Round the basin its own flags are worn pale and a little hollow, most in the middle of the walk."""
    rings = ((0.9, 1.9, 0.0), (1.9, 2.08, 0.25), (2.08, 2.28, 0.55), (2.28, 2.87, 0.85), (2.87, 3.07, 0.55), (3.07, 3.25, 0.25), (3.25, HALF * 1.5, 0.0))
    deep = lambda r: 0.03 - 0.024 * max(0.0, 1 - ((r - 2.575) / 0.68) ** 2)
    blend = lambda h, t: '#' + ''.join('%02x' % round(int(h[i:i + 2], 16) * (1 - t) + int(TRODDEN[i:i + 2], 16) * t) for i in (1, 3, 5))
    n = 40
    for which, r in _courses(x - HALF, x + HALF, y - HALF, y + HALF, 1.2, 1.2):
        for k in range(n):
            a, b = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
            wedge = _cut(_cut(r, (x, y), (x + math.cos(a), y + math.sin(a))), (x + math.cos(b), y + math.sin(b)), (x, y))
            for r0, r1, worn in rings if len(wedge) > 2 else ():
                at = lambda q, t: (x + q * math.cos(t), y + q * math.sin(t))
                piece = _cut(_cut(wedge, at(r1, a), at(r1, b)), at(r0, b), at(r0, a))
                piece = [p for i, p in enumerate(piece) if math.dist(p, piece[i - 1]) > 1e-4]
                if len(piece) > 2 and abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(piece, piece[1:] + piece[:1]))) > 2e-3:
                    h = blend(FLAGS[which % 2], worn)
                    c.m.add([(*p, LOW + deep(math.dist(p, (x, y)))) for p in piece], [tuple(range(len(piece)))], P.flat(h, name='tombFlag' + h[1:]), smooth=False, hint=(0, 0, 1))


def noon_tomb(c):
    """Seen by daylight for an hour and a half, and by nobody after: a way down, water jars all dry, a round walk about a dry basin
    under one shaft of sun, and a bed whose lid was pushed off from inside."""
    pale, dark, joint = D._pale(), D._dark(), P.flat(JOINT, name='tombJoint')
    walls = [P.flat(h, name='tombStone' + h[1:]) for h in STONES]
    x, y = NOON
    steps, end = flight('y', 2.6, 1, (-1.5, 1.5), 0.0, LOW, 3.1, run=0.6)
    hollows = [(-1.5, 1.5, 0.0, 2.6, 0.0, 3.1)] + steps + [
        (-1.5, 1.5, end, 9.0, LOW, LOW + 3.1), (-1.1, 1.1, 9.0, 9.6, LOW, LOW + 2.6), JARS, (-1.1, 1.1, 17.6, 18.2, LOW, LOW + 2.6),
        (x - HALF, x + HALF, y - HALF, y + HALF, LOW, LOW + 6.0), (x - 0.55, x + 0.55, y - 0.55, y + 0.55, LOW + 6.0, 13.0),
        (-0.8, 0.8, y + HALF, CELL[2], LOW, LOW + 2.3), CELL]
    hew(c, hollows, [], joint, joint)
    dress(c, walls, [P.flat(h, name='tombFlag' + h[1:]) for h in FLAGS])
    trodden(c, x, y)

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
            slab(c, [(*a, LOW), (*b, LOW), (*b, top), (*a, top)], joint, (-sx, -sy, 0))
            long = math.dist(a, b)
            for which, r in _courses(0, long, LOW, top, 1.7, 0.8, LOW):
                slab(c, [(a[0] + (b[0] - a[0]) * u / long - sx * 0.01, a[1] + (b[1] - a[1]) * u / long - sy * 0.01, w) for u, w in r], walls[which % 4], (-sx, -sy, 0))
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
    slab(c, [(x + 0.8 * math.cos(math.pi * k / 7), y + 0.8 * math.sin(math.pi * k / 7), LOW + 0.505) for k in range(14)], P.flat('#ecdcb4', name='tombSun'), (0, 0, 1))  # the sun on its floor
    # The basin, dry and cracked.
    M = Matrix.Translation((x, y, LOW))
    c.m.lathe([(1.15, 0), (1.15, 0.12), (0.95, 0.2), (1.0, 0.72), (1.18, 0.8), (1.18, 0.9), (0.98, 0.9), (0.88, 0.5), (0, 0.49)], pale, n=16, M=M, smooth=False)
    for a, bends in ((0.4, (0.78, 0.55, 0.38, 0.12)), (2.1, (0.78, 0.6, 0.41)), (3.5, (0.78, 0.5, 0.22, 0.05)), (5.2, (0.78, 0.66, 0.5))):  # cracks, from the rim in
        way = [Vector((x + r * math.cos(a + 0.35 * (-1) ** k * (0.9 - r)), y + r * math.sin(a + 0.35 * (-1) ** k * (0.9 - r)), LOW + 0.512)) for k, r in enumerate(bends)]
        for k, (p, q) in enumerate(zip(way, way[1:])):
            w, side = 0.016 * (1 - k / len(way)), Vector((-(q - p).y, (q - p).x, 0)).normalized()
            slab(c, [p - side * w, p + side * w, q + side * w * 0.7, q - side * w * 0.7], P.flat('#8f7347', name='tombWorn'), (0, 0, 1))
    c.cols.append([x - 1.05, y - 1.05, LOW, x + 1.05, y + 1.05, LOW + 0.9])
    # The last prints in the walk round it, of one pair of bare feet.
    foot = P.flat('#a88a5a', name='tombFoot')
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
