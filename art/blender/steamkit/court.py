"""What lies behind the face of the buried court in the Mirage Sands: a set with its own colour sheet, `--set court`, as caves.py is.
build.py needs one line for it:  SETS['court'] = ()  # what lies behind the buried court (court.py)

The dead bring their complaints here to be judged. A dark way in, a lamp passage, the hall of audience and its empty seat; behind the
seat eight stone guards and the king's tomb, robbed long ago; and the robbers' own tunnel, which comes back out among the oil jars.

The rooms were hewn square, so they are flat stone and few faces (`hewn`); only the tunnel is rough rock, carved as every cavern is.
Everything stands on one floor, z 0. The way in is at the origin and leads to +y.
"""
import itertools
import math

from mathutils import Matrix, Vector

import caverns
import country as C
import parts as P
import dunes as D
from caves import bigjar, mat, rockwall  # caves.py also teaches the furniture to make its colours when the shared sheet is not there
from furniture import desk, lamp_stand

I = Matrix.Identity(4)

# x0, x1, y0, y1, z0, z1
HALL = (-6.0, 6.0, 8.8, 14.6, 0.0, 5.2)
ROOMS = [
    (-1.5, 1.5, 0.0, 6.0, 0.0, 3.2),        # the way in
    (-14.8, 14.8, 6.0, 8.2, 0.0, 3.0),      # the lamp passage
    HALL,
    (-14.8, -6.6, 8.8, 14.2, 0.0, 3.2),     # the scribes
    (6.6, 14.8, 8.8, 14.2, 0.0, 3.2),       # the jars
    (-6.0, 6.0, 15.2, 17.4, 0.0, 3.0),      # behind the seat
    (-2.0, 2.0, 18.0, 37.0, 0.0, 3.8),      # the guards
    (-5.0, 5.0, 37.6, 45.0, 0.0, 4.4),      # the tomb
]
DOORS = [
    (-1.4, 1.4, 8.2, 8.8, 0.0, 2.9), (-11.3, -9.9, 8.2, 8.8, 0.0, 2.4), (10.0, 11.4, 8.2, 8.8, 0.0, 2.4),
    (-3.2, -1.8, 14.6, 15.2, 0.0, 2.5), (1.8, 3.2, 14.6, 15.2, 0.0, 2.5), (-1.0, 1.0, 17.4, 18.0, 0.0, 2.7), (-1.0, 1.0, 37.0, 37.6, 0.0, 2.7),
]
HOLES = [(9.8, 11.8, 14.2, 15.7, 0.0, 2.2), (5.0, 6.5, 40.4, 42.4, 0.0, 2.2)]  # where the robbers broke through
SILLS = [(8.5, 13.1, 15.3, 16.3), (6.1, 7.1, 39.1, 43.7)]  # trodden, over the join of the holes' floor and the tunnel's
GUARDS = [20.6, 24.8, 29.0, 33.2]
NICHES = [(s * 2.35 - 0.35, s * 2.35 + 0.35, y - 0.6, y + 0.6, 0.0, 3.0) for s in (-1, 1) for y in GUARDS]
LAMPS = [-12.2, -8.4, -4.4, 4.4, 8.4, 12.2]
NICHES += [(x - 0.25, x + 0.25, 5.65, 6.0, 1.2, 1.9) for x in LAMPS]
TUNNEL = [(10.8, 16.4, 0.04), (11.5, 22.0, 0.04), (10.5, 29.5, 0.04), (11.3, 36.5, 0.04), (9.8, 41.0, 0.04), (7.2, 41.4, 0.04)]


def hewn(boxes):
    """The walls of a run of square rooms, seen from inside: (verts, [(face, the way it looks)]). Where two rooms meet there is no wall."""
    ax = [sorted({round(b[2 * k + i], 4) for b in boxes for i in (0, 1)}) for k in range(3)]

    def is_open(i):
        if any(q < 0 or q >= len(a) - 1 for q, a in zip(i, ax)):
            return False
        p = [(a[q] + a[q + 1]) / 2 for q, a in zip(i, ax)]
        return any(all(b[2 * k] < p[k] < b[2 * k + 1] for k in range(3)) for b in boxes)
    void = {i: is_open(i) for i in itertools.product(*[range(len(a) - 1) for a in ax])}
    verts, at, faces = [], {}, []

    def v(q):
        if q not in at:
            at[q] = len(verts)
            verts.append(q)
        return at[q]
    for i, free in void.items():
        if not free:
            continue
        lo, hi = [a[q] for q, a in zip(i, ax)], [a[q + 1] for q, a in zip(i, ax)]
        for k in range(3):
            for side in (0, 1):
                j = list(i)
                j[k] += 1 if side else -1
                if void.get(tuple(j)):
                    continue
                a, b = [q for q in range(3) if q != k]
                ring = []
                for s, t in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    p = [0, 0, 0]
                    p[k], p[a], p[b] = (hi if side else lo)[k], (hi if s else lo)[a], (hi if t else lo)[b]
                    ring.append(v(tuple(p)))
                look = [0, 0, 0]
                look[k] = -1 if side else 1
                if (Vector(verts[ring[1]]) - Vector(verts[ring[0]])).cross(Vector(verts[ring[2]]) - Vector(verts[ring[0]])).dot(Vector(look)) < 0:
                    ring.reverse()
                faces.append((tuple(ring), tuple(look)))
    return verts, faces


class Taken:
    """Stands in for the model while the tunnel is carved, so that its rock can be cut away where it opens into a room."""
    def __init__(self):
        self.parts = []

    def add(self, verts, faces, m, smooth=True, hint=None, **_):
        self.parts.append((verts, faces, m, [hint(None) for _ in faces]))


def dig(c, walls, floor):
    """The square rooms and the rough tunnel, and one shell of both to stand on."""
    c.tunnel(TUNNEL, 1.25, 2.6, 3.0)
    for at in (TUNNEL[0], TUNNEL[-1]):  # wider than the holes, so that no edge of the rock shows in them
        c.tunnel([at], 1.75, 3.1, 3.4)
    model, c.m = c.m, Taken()
    c.carve(rockwall('caveRedFloor', '#6b3a28', 0.1), rockwall('caveRed', '#8a4430', 0.24))
    rock, c.m = c.m.parts, model
    points, tris = [], []

    def broken(p, up):  # where a hole has been knocked through. At its far end the tunnel's floor runs a little way in, over the hole's own
        return any(b[0] - q < p.x < b[1] + (0 if b is HOLES[1] else q) and b[2] - q < p.y < b[3] + (0 if b is HOLES[0] else q) and p.z < b[5] + q and not (up and at_end(b, p)) for b, q in ((b, 0.25) for b in HOLES))

    def at_end(b, p):
        return p.y > b[3] - 0.3 if b is HOLES[0] else p.x > b[1] - 0.3
    for verts, faces, m, looks in rock:
        verts = [Vector((v[0], v[1], -0.04)) if v[2] < 0.35 and any(b[0] < v[0] < b[1] and b[2] < v[1] < b[3] for b in HOLES + SILLS) else Vector(v) for v in verts]  # its floor goes under theirs: it came up through the sills
        kept = [(f, n) for f, n in zip(faces, looks) if not broken(sum((Vector(verts[i]) for i in f), Vector((0, 0, 0))) / 3, n.normalized().z > 0.97)]
        ways = iter([n for _, n in kept])
        c.m.add(verts, [f for f, _ in kept], m, smooth=True, hint=lambda q, ways=ways: next(ways))
        tris += [tuple(i + len(points) for i in f) for f, _ in kept]
        points += verts
    verts, faces = hewn(ROOMS + DOORS + HOLES + NICHES)
    ends = [(1, HOLES[0][3]), (0, HOLES[1][1])]  # a hole has no wall at its far end: the tunnel is there
    faces = [f for f in faces if not any(f[1][k] == -1 and all(abs(verts[i][k] - q) < 1e-6 for i in f[0]) for k, q in ends)]
    for m, part in ((floor, [f for f in faces if f[1][2] > 0]), (walls, [f for f in faces if f[1][2] <= 0])):
        ways = iter([Vector(n) for _, n in part])
        c.m.add(verts, [f for f, _ in part], m, smooth=False, hint=lambda q, ways=ways: next(ways))
    tris += [tuple(q[i] + len(points) for i in t) for q, _ in faces for t in ((0, 1, 2), (0, 2, 3))]
    c.shell = (points + verts, tris)


def block(c, lo, hi, m, stops=True):
    c.m.box(lo, hi, m)
    if stops:
        c.cols.append([*lo, *hi])


def flame(c, x, y, z, reach=0.0):
    """An oil lamp: a clay saucer and its flame."""
    M = Matrix.Translation((x, y, z))
    c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=9, M=M)
    if reach:
        c.m.lathe([(0, 0.03), (0.035, 0.07), (0.022, 0.13), (0, 0.19)], mat('lanternPaperffcf7a'), n=6, M=M)
        c.light(x, y + 0.45, z + 0.3, reach)


def brazier(c, x, y, reach):
    """A stone foot as high as a man's chest, and fire in the bowl on it."""
    M, stone = Matrix.Translation((x, y, 0)), D._pale()
    c.m.lathe([(0.3, 0), (0.3, 0.12), (0.13, 0.24), (0.1, 0.85), (0.18, 0.98), (0.34, 1.1), (0.36, 1.2), (0.3, 1.2), (0, 1.12)], stone, n=10, M=M, smooth=False)
    c.m.lathe([(0.24, 1.13), (0.2, 1.3), (0.08, 1.52), (0, 1.62)], mat('lanternPaperffcf7a'), n=7, M=M, smooth=False)
    c.cols.append([x - 0.28, y - 0.28, 0, x + 0.28, y + 0.28, 1.25])
    c.light(x, y, 1.75, reach)


def turned(c, draw, x, y, face):
    """Something its recipe draws at the origin and looking to the front, set down elsewhere and turned."""
    before = len(c.m.bm.verts)
    draw()
    c._move(before, c.at(x, y, 0, face))


def guard(c, x, y, face):
    """One of the eight: a courtier's long robe and winged cap, and a halberd held upright before him."""
    def draw():
        D._official(c.m, (0, 0, 0), 2.5, 0)
        pole, blade = D._dark(), D._pale()
        c.m.box((0.27, -0.42, 0), (0.33, -0.36, 2.35), pole)
        c.m.taper((0.3, -0.39), 2.3, 2.75, (0.12, 0.04), (0.02, 0.02), blade)
        c.m.box((0.33, -0.405, 2.0), (0.52, -0.375, 2.3), blade)
    turned(c, draw, x, y, face)
    c.cols.append([x - 0.42, y - 0.42, 0, x + 0.42, y + 0.42, 2.6])


def tablets(c, x0, x1, y0, y1, face_y):
    """Stone shelves along a wall, the kingdom's judgements on them in clay, stood on edge."""
    pale, clay = D._pale(), [mat(q) for q in ('flatb7a57c', 'flata5673f', 'flat8a5a3a')]
    n = round((x1 - x0) / 2.0)
    for i in range(n + 1):
        x = x0 + (x1 - x0 - 0.16) * i / n
        c.m.box((x, y0, 0), (x + 0.16, y1, 2.0), pale, skip=('bottom', 'back'))
    for k in range(4):
        z = 0.12 + 0.6 * k
        c.m.box((x0, y0 + 0.02, z), (x1, y1, z + 0.07), pale, skip=('back',))
        x = x0 + 0.24
        while k < 3 and x < x1 - 0.3:
            if min(abs(x - (x0 + (x1 - x0 - 0.16) * i / n) - 0.08) for i in range(n + 1)) > 0.17 and c.rnd.random() < 0.86:
                h, w = c.rnd.uniform(0.26, 0.42), c.rnd.uniform(0.035, 0.05)
                c.m.box((x - w, y0 + 0.08, z + 0.07), (x + w, y0 + 0.38, z + 0.07 + h), c.rnd.choice(clay), skip=('bottom', 'back'))
            x += c.rnd.uniform(0.12, 0.17)
    c.cols.append([x0, y0, 0, x1, y1, 2.1])


def seat(c):
    """The judge's seat, cut from one stone, with nobody in it; over it the sun that sees everything."""
    pale, stone = D._pale(), D._block()
    block(c, (-1.75, 12.35, 0), (1.75, 14.6, 0.17), pale)
    block(c, (-1.4, 12.75, 0.17), (1.4, 14.6, 0.34), pale)
    block(c, (-0.62, 13.45, 0.34), (0.62, 14.3, 0.82), stone)
    for s in (-1, 1):
        block(c, (s * 0.72 - 0.14, 13.3, 0.34), (s * 0.72 + 0.14, 14.3, 1.14), pale)
        P.ball(c.m, (s * 0.72, 13.36, 1.2), 0.13, D._paint(D.GILT), n=10, rings=6)
    c.m.taper((0, 14.4), 0.34, 2.5, (1.7, 0.3), (1.3, 0.22), pale)
    c.cols.append([-0.85, 14.25, 0.34, 0.85, 14.6, 2.5])
    D._sign(c.m, (0, 14.52, 3.75), 3.4, 0)


def rope(c, x, y, z=0.0):
    """A coil of the robbers' rope, one turn on another."""
    for k, (r, up) in enumerate(((0.3, 0.05), (0.27, 0.13), (0.3, 0.21), (0.2, 0.05))):
        c.m.tube([((x + r * math.cos(a), y + r * math.sin(a), z + up), 0.045) for a in (q * math.pi / 7 for q in range(15))], mat('flatb59a6a'), n=5)


def buried(c):
    P.flat('#d8cdb2', name='scroll')  # the shared kit's places.py makes it there; this set has to make its own, for the desk
    dig(c, D._block(), P.stone(1.2, 1.2, hexcol='#a98a58'))
    pale, dark = D._pale(), D._dark()

    # .. the way in: at its end the dark hall behind the great doorway, not the sky
    c.m.add([(-1.5, 0.02, 0), (1.5, 0.02, 0), (1.5, 0.02, 3.2), (-1.5, 0.02, 3.2)], [(0, 1, 2, 3)], P.flat('#2a2320', name='duneNight'), smooth=False, hint=(0, 1, 0))
    c.cols.append([-1.6, -0.6, -0.5, 1.6, 0.1, 3.4])
    c.spot('arrive', I, 0, 3.6, 180)
    c.spot('leave', I, 0, 1.5, 0)
    # the rooms' doorways, framed in paler stone
    for x0, x1, y0, y1, _, h in DOORS:
        for y, s in ((y0, -1), (y1, 1)):
            a, b = sorted((y - s * 0.02, y + s * 0.07))
            for x in (x0 - 0.22, x1):
                c.m.box((x, a, 0), (x + 0.22, b, h), pale, skip=('bottom',))
            c.m.box((x0 - 0.36, a, h), (x1 + 0.36, b, h + 0.32), pale)

    # .. the lamp passage: a lamp to each niche, two of them out, and the desert coming in at both ends
    for x in LAMPS:
        flame(c, x, 5.84, 1.2, 0.0 if abs(x) == 8.4 else 7.0)
    for s in (-1, 1):
        D._drift(c.m, (s * 14.6, 7.1, 0), 2.2, 1.15, 0, s)
        c.cols.append([min(s * 13.3, s * 14.9), 6.0, 0, max(s * 13.3, s * 14.9), 8.2, 1.0])

    # .. the hall of audience
    own = []
    for x in (-4.4, 4.4):
        for y in (10.2, 13.0):
            D._pillar(c.m, own, c.rnd, x, y, 4.3, 0.36, 0)
    c.cols += [[*lo, *hi] for lo, hi in own]
    for x0, x1, y0, y1 in ((-6.0, 6.0, 8.8, 8.92), (-6.0, 6.0, 14.48, 14.6), (-6.0, -5.88, 8.8, 14.6), (5.88, 6.0, 8.8, 14.6)):  # a painted band under the roof
        c.m.box((x0, y0, 4.55), (x1, y1, 4.85), D._paint(D.RED))
        c.m.box((x0, y0, 4.43), (x1, y1, 4.52), D._paint(D.GILT))
    seat(c)
    block(c, (-0.62, 10.85, 0), (0.62, 11.35, 0.72), pale)  # where a petition is laid; its edge worn hollow by hands
    c.m.box((-0.72, 10.78, 0.72), (0.72, 11.42, 0.82), D._block())
    for x, r in ((-0.36, 12), (0.02, -7), (0.33, 20)):
        c.m.box((-0.1, -0.14, 0.82), (0.1, 0.14, 0.855), mat('flata5673f'), M=Matrix.Translation((x, 11.1, 0)) @ Matrix.Rotation(math.radians(r), 4, 'Z'))
    for s in (-1, 1):
        brazier(c, s * 2.35, 12.0, 8.5)
    c.spot('stand', I, -2.9, 11.0, 40, look='guard', way=[(0, 7.4), (0, 9.6), (-1.6, 10.4)])

    # .. the scribes: rows of judgements, and one lamp still lit
    tablets(c, -14.8, -6.6, 13.55, 14.2, 13.55)
    desk(c, c.at(-11.2, 11.3, 0, 0), way=[(-10.6, 7.4), (-10.0, 9.6), (-10.0, 12.2)])
    c.spots[-1]['look'] = 'clerk'
    desk(c, c.at(-8.2, 11.5, 0, 12))
    c.spots.pop()  # nobody sits at the second
    lamp_stand(c, c.at(-12.5, 11.5, 0))
    for k in range(5):  # tablets waiting to be copied
        c.m.box((-13.9, 9.6 + 0.02 * k, 0.05 * k), (-13.35, 10.0 + 0.02 * k, 0.05 * k + 0.045), mat('flatb7a57c' if k % 2 else 'flata5673f'))
    c.cols.append([-13.95, 9.55, 0, -13.3, 10.1, 0.3])

    # .. the jars, and between them the hole the robbers came out of
    glaze, lid = [mat(q) for q in ('jar8a5a3c', 'jar4a2f24', 'jarc4b899')], mat('flatc2a27a')
    for k, (x, y, s) in enumerate(((7.2, 13.5, 1.15), (8.3, 13.55, 1.0), (9.2, 13.6, 0.75), (7.15, 12.4, 0.85), (12.6, 13.5, 1.05), (13.7, 13.5, 1.25), (14.15, 12.3, 1.0), (14.2, 11.2, 1.2), (14.25, 10.1, 0.8), (13.4, 12.6, 0.7))):
        bigjar(c, x, y, 0, s, glaze[k % 3], lid if k % 4 else None)
    lamp_stand(c, c.at(7.3, 9.5, 0))
    was, C._rockmat = C._rockmat, D._block
    try:
        c.rubble([(9.0, 12.6, 0)], 0.3)
    finally:
        C._rockmat = was

    # .. the guards
    for y in GUARDS:
        guard(c, -2.12, y, 90)
        guard(c, 2.12, y, -90)
    for x, y in ((-1.8, 22.7), (1.8, 31.1)):
        block(c, (x - 0.16, y - 0.16, 0), (x + 0.16, y + 0.16, 0.95), pale)
        flame(c, x, y, 0.95, 7.0)
    block(c, (-5.6, 16.95, 0), (-3.4, 17.35, 0.42), pale)  # behind the seat: a stone bench, and nothing else
    flame(c, 5.4, 16.3, 0, 6.5)

    # .. the tomb: the stone bed open, its lid thrown down
    for lo, hi in (((-1.2, 41.0, 0), (1.2, 43.4, 0.3)), ((-1.2, 41.0, 0.3), (-0.95, 43.4, 1.0)), ((0.95, 41.0, 0.3), (1.2, 43.4, 1.0)), ((-0.95, 41.0, 0.3), (0.95, 41.25, 1.0)), ((-0.95, 43.15, 0.3), (0.95, 43.4, 1.0))):
        c.m.box(lo, hi, pale)
    c.cols.append([-1.2, 41.0, 0, 1.2, 43.4, 1.0])
    M = Matrix.Translation((-2.05, 42.3, 0.42)) @ Matrix.Rotation(math.radians(38), 4, 'Y')
    c.m.box((-1.0, -1.2, -0.11), (1.0, 1.2, 0.11), D._block(), M=M)
    c.cols.append([-3.0, 41.1, 0, -1.2, 43.5, 0.9])
    D._sign(c.m, (0, 44.92, 2.9), 3.0, 0)
    rope(c, 4.1, 38.7)
    c.m.lathe([(0, 0), (0.24, 0), (0.33, 0.42), (0.36, 0.44), (0.3, 0.42), (0.22, 0.05), (0, 0.05)], mat('flatb08a46'), n=12, M=Matrix.Translation((3.3, 38.4, 0)))
    c.cols.append([2.95, 38.05, 0, 4.5, 39.1, 0.45])
    P.lantern(c.m, (2.2, 40.2, 0.62), r=0.16, paper='#efe2c0')
    c.light(2.2, 40.2, 1.0, 9.0)
    for x, y in ((-4.2, 38.4), (-4.4, 44.2), (4.3, 44.3)):  # what they did not want
        bigjar(c, x, y, 0, 0.6, glaze[0])

    # .. the robbers' tunnel: stone broken out round both its mouths, and a few old props
    # each stands 3 cm into its hole: with their faces in one plane with the hole's own, the two showed through each other in shards
    for x0, x1, y0, y1 in ((8.5, 9.83, 15.0, 15.7), (11.77, 13.1, 15.0, 15.7), (6.0, 6.5, 39.1, 40.43), (6.0, 6.5, 42.37, 43.7)):
        c.m.box((x0, y0, -0.2), (x1, y1, 3.7), dark)
    c.m.box((9.83, 15.0, 2.17), (11.77, 15.7, 3.7), dark)
    c.m.box((6.0, 40.43, 2.17), (6.5, 42.37, 3.7), dark)
    for x0, x1, y0, y1 in SILLS:
        block(c, (x0, y0, -0.2), (x1, y1, 0.07), dark)
    c.sets(TUNNEL[1:4], 1.12, 2.24, every=3.6, light=4, ends=False)


caverns.PLANS['buriedCourt'] = buried
CAVERNS = [('cavernCourt', 10.0, 10.0, {'cavern': 'buriedCourt', 'rough': 0.22})]
BUILDINGS = []
