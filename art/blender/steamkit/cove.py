"""The pirates' village inside a rock of the Thousand Isles (prep/KIT-D2.md, the seventh set; L2499). A set of its own (--set cove).

Two pieces, both on the same place and with the same turn; zero is the water's face, the water gate looks to -Y:
  pirateRock      the limestone round a pool that is open to the sky, the gate through it, the ledges cut in its walls and the stairs between them.
  pirateVillage   what the pirates built on it: six houses, two rope bridges, rails, lanterns, stores.
The way in on foot is the ledge on the gate's west side (its outer end at x -4.2, y -30.5, 0.6 over the water). The pool's bed is part of the rock, 0.9 under
the water, with steps out of it on both sides, so whoever falls in walks out.
"""
import math

from mathutils import Matrix, Vector, noise

import frost
import isles
import kit
import kits
import landmarks as L
import parts as P
from wayside import T, UP, iron, turn

QX, QY, BED, GATE = 17.2, 15.2, -0.9, 6.6  # half the pool's width and depth, its bed, how high the gate is
GX0, GX1 = -5.4, 3.2  # the gate from side to side, the footway in its west part

# the ledges: from x y to x y, their height, and how far down their rock goes
LEDGES = {'quay': (-17.2, -15.2, -3.4, -9.0, 0.6, BED - 0.3), 'landing': (4.0, -15.2, 17.2, -9.0, 0.6, BED - 0.3),
          'west': (-17.2, -6.0, -10.0, 8.0, 3.4, BED - 0.3), 'west corner': (-17.2, 8.0, -14.0, 15.2, 3.4, BED - 0.3),
          'north': (-10.0, 9.0, 8.0, 15.2, 6.2, 4.3), 'east corner': (12.0, 9.0, 17.2, 15.2, 9.0, 7.4), 'east': (10.0, -5.0, 17.2, 9.0, 9.0, 7.7), 'south-east': (12.6, -15.2, 17.2, -5.0, 9.0, 7.7),
          'cranny': (11.4, -3.0, 17.2, 5.6, 4.6, 2.9), 'watch': (-6.0, -15.2, 5.0, -11.4, 8.4, 7.0), 'stump': (0.6, -1.8, 4.6, 2.2, 4.4, BED - 0.3)}
# the stairs: along which axis, where they start and end on it, from and to height, their two sides
STAIRS = (('y', -10.0, -6.0, 0.6, 3.4, -17.2, -15.3), ('x', -14.0, -10.0, 3.4, 6.2, 9.0, 11.0), ('x', 8.0, 12.0, 6.2, 9.0, 9.05, 11.0), ('y', -9.0, -3.0, 0.6, 4.6, 15.3, 17.2),
          ('y', -7.2, -9.0, BED, 0.6, -9.6, -6.6), ('y', -7.2, -9.0, BED, 0.6, 7.0, 10.0))
STACKS = ((-26.5, 11.0, 6.6, 27.0), (-19.5, -23.5, 5.6, 18.0), (13.5, -24.5, 6.0, 23.0), (27.5, -5.0, 6.4, 20.5), (21.0, 21.0, 7.0, 29.0), (-5.0, 25.5, 6.6, 31.0))
BRIDGES = ((-10.0, 0.6, 0.3, 3.4, 4.4), (4.6, 11.4, 0.3, 4.4, 4.6), (5.0, 12.6, -13.2, 8.4, 9.0))


def paint(tag, hexcol, bands=False):
    return P.flat(hexcol, name='co' + tag + hexcol.lstrip('#'), bands=bands)


def shade(x, y, z):
    """Which of the three stones: in upright streaks, as the rain leaves limestone, never in squares."""
    q = noise.noise(Vector((x * 0.5, y * 0.5, z * 0.07 + 3.3)))
    return 0 if abs(q) < 0.12 else 1 if q < 0 else 2


def ledge(m, rnd, box, mats, lod):
    """A ledge: its top true and level, its side cut back under it and ragged."""
    x0, y0, x1, y1, z, low = box
    step = (1.3, 2.6, 9.0)[lod]
    ring = []
    for (ax, ay), (bx, by) in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        n = max(1, round(math.hypot(bx - ax, by - ay) / step))
        ring += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n)]
    c, k = Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0)), len(ring)
    solid = low < 0
    rows = [(0.0, z), (0.05, z - 0.22), (0.16 if not solid else 0.02, z - 0.5), (0.8 if not solid else 0.15, (z + low) / 2), (1.9 if not solid else -0.15, low)]
    v = []
    for at, (inset, h) in enumerate(rows):
        sway = min([0.15] + [0.42 * abs(h - rows[o][1]) for o in (at - 1, at + 1) if 0 <= o < len(rows)])  # never past the row over it or under it
        for x, y in ring:
            d = Vector((x - c.x, y - c.y, 0))
            q = inset * rnd.uniform(0.6, 1.3) - (rnd.uniform(0, 0.2) if 0 < inset else 0)
            wall = (x <= -QX + 0.01) or (x >= QX - 0.01) or (y <= -QY + 0.01) or (y >= QY - 0.01)
            q = min(q, min(x1 - x0, y1 - y0) * 0.35)
            px = x - math.copysign(q, d.x) if abs(abs(d.x) - (x1 - x0) / 2) < 0.01 and not wall else x
            py = y - math.copysign(q, d.y) if abs(abs(d.y) - (y1 - y0) / 2) < 0.01 and not wall else y
            v.append((px, py, h + (rnd.uniform(-0.15, 0.15) * sway / 0.15 if h not in (z, low) else 0)))
        row, corners = v[-k:], [i for i, (x, y) in enumerate(ring) if x in (x0, x1) and y in (y0, y1)]
        for a, b in zip(corners, corners[1:] + [k]):  # the places between two corners keep their order when the corners move in, or the rock folds over itself
            A, B, flat = row[a], row[b % k], 0 if ring[a][1] == ring[b % k][1] else 1
            for i in range(a + 1, b):
                q = list(row[i])
                q[flat] = A[flat] + (B[flat] - A[flat]) * (i - a) / (b - a)
                v[len(v) - k + i] = tuple(q)
    for t in range(3):
        m.add(v, [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(4) for i in range(k) if shade(ring[i][0], ring[i][1], z) == t], mats[t], smooth=False, hint=lambda q: Vector((q.x - c.x, q.y - c.y, 0)))
    m.add([v[i] for i in range(k)], [tuple(range(k))], paint('Path', '#a39c86'), smooth=False, hint=(0, 0, 1))
    if not solid:
        m.add([v[4 * k + i] for i in range(k)], [tuple(range(k))], mats[1], smooth=False, hint=(0, 0, -1))


def tiles(cols, box):
    x0, y0, x1, y1, z, low = box
    cols.append(((x0, y0, low), (x1, y1, z)))


def stack(m, cols, rnd, x, y, r, tall, mats, lod):
    """A stack of limestone leaning on the great rock: fluted, waisted at the tide, its head broken, a few trees on it."""
    n, seed = (18, 11, 7)[lod], Vector((x * 1.7, y * 1.3, 0))
    rows = ((-4.0, 1.06), (0.5, 0.9), (2.4, 1.02), (tall * 0.4, 0.94), (tall * 0.55, 0.99), (tall * 0.8, 0.8), (tall, 0.62)) if lod < 2 else ((-4.0, 1.04), (tall * 0.55, 0.96), (tall, 0.62))
    ring = [2 * math.pi * i / n for i in range(n)]
    out = [noise.noise(isles._turn(a) * 2.6 + seed) for a in ring]
    v = []
    for h, w in rows:
        for a, q in zip(ring, out):
            k = r * w * (1 + 0.42 * q + 0.12 * noise.noise(isles._turn(a) * 2 + seed + Vector((0, 0, h * 0.2))))
            v.append((x + k * math.cos(a), y + k * math.sin(a), h - (1.8 * max(0, q + 0.3) * 1.6 if h == tall else 0)))
    tone = [0 if abs(q) < 0.12 else 1 if q < 0 else 2 for q in out]
    for t in range(3):
        g = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n) if tone[i] == t]
        if g:
            m.add(v, g, mats[t], smooth=False, hint=lambda c: Vector((c.x - x, c.y - y, 0.1)))
    b = (len(rows) - 1) * n
    m.add(v[b:] + [(x, y, tall + 0.2)], [(i, (i + 1) % n, n) for i in range(n)], isles._leaves()[0], smooth=False, hint=(0, 0, 1))
    for i in range((6, 4, 2)[lod]):
        a = 2.4 * i + x
        isles._bush(m, rnd, (x + 0.42 * r * math.cos(a), y + 0.42 * r * math.sin(a), tall + 0.1), r * rnd.uniform(0.28, 0.42), max(1, lod), flat=0.8)
    cols.append(((x - r * 0.72, y - r * 0.72, -4), (x + r * 0.72, y + r * 0.72, tall * 0.9)))


def pirate_rock(spec, lod):
    _, m, rnd = isles._begin(spec, lod)
    mats, cols = isles._lime(), []
    seed = Vector((13.1, 4.7, 0))
    # once round: the corners of the pool and of the gate are always among the places
    step = (1.7, 3.4, 8.0)[lod]
    marks = [(GX1, -QY), (QX, -QY), (QX, QY), (-QX, QY), (-QX, -QY), (GX0, -QY), (GX1, -QY)]
    ring, gate = [], []
    for (ax, ay), (bx, by) in zip(marks, marks[1:]):
        n = max(1, round(math.hypot(bx - ax, by - ay) / step))
        if (ax, ay) == (GX0, -QY):
            gate = [len(ring) + i for i in range(n)]
        ring += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n)]
    k = len(ring)

    def out_dir(x, y):
        """Where on the outer side the rock ends that begins here."""
        a = math.atan2(y / QY, x / QX)
        return Vector((30.0 * math.copysign(abs(math.cos(a)) ** 0.8, x), 27.5 * math.copysign(abs(math.sin(a)) ** 0.8, y), 0))
    foot = {i: out_dir(*ring[i]) for i in range(k)}
    for i in gate + [(gate[-1] + 1) % k]:  # the gate goes straight through
        foot[i] = Vector((ring[i][0], -27.6, 0))

    def peak(i):
        x, y = ring[i]
        return 18.5 + 7.5 * noise.noise(Vector((x * 0.07, y * 0.07, 0)) + seed) + (3.0 if y > 0 else 0) - (3.5 if i in gate else 0) + 1.2 * noise.noise(Vector((x * 0.3, y * 0.3, 5)))

    def flute(i, h):
        x, y = ring[i]
        return noise.noise(Vector((x * 0.42, y * 0.42, h * 0.05)) + seed)
    fixed = set(gate) | {(gate[-1] + 1) % k}
    outer = (-4.0, -0.5, 0.7, 3.4, GATE, 10.5, 15.0, 1.0)
    shape = (1.03, 0.98, 0.95, 1.02, 1.0, 0.95, 0.9, 0.8)
    if lod == 2:
        outer, shape = (-4.0, GATE, 1.0), (1.02, 1.0, 0.82)
    vo, vi = [], []
    for j, h in enumerate(outer):
        for i in range(k):
            f, z = foot[i], peak(i) if h == 1.0 else h
            w = shape[j] * (1 + (0.13 * flute(i, z) if not (i in fixed and h <= GATE) else 0))
            if i in fixed and h <= GATE:
                vo.append((f.x, f.y * (1.0 if h == GATE else 1.0), z))
            else:
                vo.append((f.x * w if i not in fixed else f.x, f.y * w, z))
    inner = (BED - 0.2, 0.7, 3.4, GATE, 9.5, 14.0, 1.0) if lod < 2 else (BED - 0.2, GATE, 1.0)
    for j, h in enumerate(inner):
        for i in range(k):
            (x, y), z = ring[i], peak(i) if h == 1.0 else h
            q = 0 if (i in fixed and h <= GATE) or h == BED - 0.2 else 0.12 + 0.55 * abs(flute(i, z)) + (0.9 if h == 14.0 else 2.2 if h == 1.0 else 0)
            if h == 1.0 and i % 3 == 0:
                q -= 1.4
            sx, sy = (math.copysign(1, x) if abs(x) > QX - 0.01 else 0), (math.copysign(1, y) if abs(y) > QY - 0.01 else 0)
            vi.append((x + sx * q, y + sy * q, z))

    def skin(v, levels, face):
        rows, top = len(levels), levels.index(GATE)
        tone = [0 if abs(flute(i, 4)) < 0.1 else 1 if flute(i, 4) < 0 else 2 for i in range(k)]
        for t in range(3):
            f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(rows - 1) for i in range(k) if tone[i] == t and not (i in gate and j < top)]
            if f:
                m.add(v, f, mats[t], smooth=False, hint=face)
    skin(vo, outer, lambda c: Vector((c.x, c.y, 0.1)))
    skin(vi, inner, lambda c: Vector((-c.x if abs(c.x) / QX > abs(c.y) / QY else 0, -c.y if abs(c.x) / QX <= abs(c.y) / QY else 0, 0)))
    ra, rb = (len(outer) - 1) * k, (len(inner) - 1) * k
    m.add(vo[ra:] + vi[rb:], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)], isles._leaves()[0], smooth=False, hint=(0, 0, 1))
    # the gate through the rock: two sides and a roof, ragged, and the bed under everything
    n = (7, 3, 1)[lod]
    top = outer.index(GATE) * k
    rough = lambda s: rnd.uniform(0, 0.45) * s
    for x, s in ((GX0, 1), (GX1, -1)):
        v = []
        for j in range(n + 1):
            y = -27.6 + (27.6 - QY) * j / n
            e = 0 if j in (0, n) else 1
            v += [(x, y, BED - 0.2), (x - s * rough(e), y, 1.2), (x - s * rough(e), y, 3.8), (x, y, GATE)]
        for t in range(3):
            m.add(v, [(4 * j + i, 4 * j + i + 1, 4 * j + i + 5, 4 * j + i + 4) for j in range(n) for i in range(3) if shade(x, -27.6 + 1.8 * j, 1) == t], mats[t], smooth=False, hint=(s, 0, 0))
    across = gate + [(gate[-1] + 1) % k]
    v, g = [], len(across)
    for j in range(n + 1):
        for i in across:
            v.append((ring[i][0], -27.6 + (27.6 - QY) * j / n, GATE + (rough(1.6) if 0 < j < n and i not in (across[0], across[-1]) else 0)))
    m.add(v, [(j * g + i, j * g + i + 1, (j + 1) * g + i + 1, (j + 1) * g + i) for j in range(n) for i in range(g - 1)], mats[1], smooth=False, hint=(0, 0, -1))
    m.add([(-QX - 0.5, -QY - 0.5, BED), (QX + 0.5, -QY - 0.5, BED), (QX + 0.5, QY + 0.5, BED), (-QX - 0.5, QY + 0.5, BED)], [(0, 1, 2, 3)], paint('Sand', '#6f7a66'), smooth=False, hint=(0, 0, 1))
    m.add([(GX0, -31.0, BED), (GX1, -31.0, BED), (GX1, -QY, BED), (GX0, -QY, BED)], [(0, 1, 2, 3)], paint('Sand', '#6f7a66'), smooth=False, hint=(0, 0, 1))
    cols += [((-QX - 1, -QY - 1, BED - 1.5), (QX + 1, QY + 1, BED)), ((GX0 - 0.5, -31.0, BED - 1.5), (GX1 + 0.5, -QY, BED))]
    # the footway through the gate, on into the quay
    walk = (GX0 + 0.05, -30.5, -3.4, -QY + 0.05, 0.6, BED - 0.3)
    ledge(m, rnd, walk, mats, lod)
    tiles(cols, walk)
    for name, box in LEDGES.items():
        if name == 'stump' and lod < 2:  # a stump of rock in the middle of the pool: rounder, so it is not one more block
            x0, y0, x1, y1, z, low = box
            m.lathe([(3.5, low), (3.2, 0.2), (2.55, 1.0), (2.7, 2.6), (3.0, 3.9), (2.95, z - 0.01), (0, z - 0.01)], mats[0], n=(13, 9)[lod], smooth=False, M=T((x0 + x1) / 2, (y0 + y1) / 2, 0))
        ledge(m, rnd, box, mats, lod)
        tiles(cols, box)
    stone = paint('Step', '#96907c')
    for axis, a, b, z0, z1, s0, s1 in STAIRS:
        n = max(1, math.ceil(abs(z1 - z0) / 0.27)) if lod < 2 else 3
        for i in range(n):
            p, q = sorted((a + (b - a) * i / n, a + (b - a) * (i + 1) / n))
            z = z0 + (z1 - z0) * (i + 1) / n
            low = min(z0, z) - 0.6 if z0 > 1 else BED - 0.3
            low = max(low, z - 1.4) if z0 > 1 else low
            lo, hi = ((p, s0, low), (q, s1, z)) if axis == 'x' else ((s0, p, low), (s1, q, z))
            m.box(lo, hi, stone)
        n = max(1, math.ceil(abs(z1 - z0) / 0.27))
        for i in range(n):  # what one walks on is the same in every model
            p, q = sorted((a + (b - a) * i / n, a + (b - a) * (i + 1) / n))
            z = z0 + (z1 - z0) * (i + 1) / n
            low = max(min(z0, z) - 0.6, z - 1.4) if z0 > 1 else BED - 0.3
            cols.append(((p, s0, low), (q, s1, z)) if axis == 'x' else ((s0, p, low), (s1, q, z)))
    if lod < 2:
        for x, y, z, r in ((-11.0, 12.6, 0.0, 1.5), (8.8, 11.6, 0.2, 1.6), (6.0, 13.6, 0.5, 1.9), (-3.0, 13.4, -0.2, 1.5), (13.8, 7.8, 0.3, 1.8), (12.2, -1.0, -0.4, 1.3)):  # rocks fallen into the pool, under the ledges
            frost.C._rock(m, rnd, (x, y, z - 0.6), (r, r * 0.85, r * 0.8), mats[int(r * 10) % 3])
            cols.append(((x - r * 0.75, y - r * 0.6, BED), (x + r * 0.75, y + r * 0.6, z + 0.1)))
    for x, y, r, tall in STACKS:  # and stacks the sea has not yet parted from it, so that from outside it is one more broken island
        stack(m, cols, rnd, x, y, r, tall, mats, lod)
    count = (34, 20, 10)[lod]
    for i in range(count):  # woods all over its head, and spilling inwards
        j = int(k * i / count)
        t = (0.1, 0.55, 0.85)[i % 3]
        p, q = Vector(vo[ra + j]), Vector(vi[rb + j])
        c = p.lerp(q, t)
        isles._bush(m, rnd, (c.x, c.y, c.z + 0.2), rnd.uniform(2.0, 3.3), max(1, lod), flat=0.75)
    vine = paint('Vine', '#4c6e3c')
    def creeper(p, along, wide, long):
        """One creeper: a ragged strip with leaves out to both sides, seen from before and behind."""
        d, n = Vector(along), max(3, round(long / 0.7)) if lod == 0 else 3
        left, right = [], []
        for q in range(n + 1):
            t = q / n
            w = wide * (0.5 + 0.22 * (q % 2)) * (1 - 0.75 * t ** 2)
            c = Vector(p) + d * (0.12 * math.sin(3 * t + p[0] + p[1])) - UP * long * t
            left.append(c - d * w)
            right.append(c + d * w - UP * 0.12)
        k = n + 1
        f = [(q, q + 1, k + q + 1, k + q) for q in range(n)]
        m.add(left + right, f + [g[::-1] for g in f], leaf[int(10 * wide + 7 * long) % 3], smooth=False)
    leaf = [vine, paint('Vine', '#5b7f42'), paint('Vine', '#3d5a34')]
    for i in range((24, 12, 5)[lod]):  # a curtain before the gate: from the sea it looks like more rock with green on it
        t = (i + rnd.uniform(0.1, 0.9)) / (24, 12, 5)[lod]
        x = GX0 - 0.2 + (GX1 - GX0 + 0.4) * t
        low = 4.6 if t > 0.55 else 2.6 if t > 0.3 else 3.6  # longest over the water; a head's room over the footway
        creeper((x, -27.95 + rnd.uniform(-0.35, 0.25), GATE + rnd.uniform(0.3, 1.0)), (1, 0.1, 0), rnd.uniform(0.34, 0.62) * (1, 1.6, 3)[lod], rnd.uniform(1.3, low))
    if lod < 2:
        for x, r in ((GX0 + 0.6, 0.9), (-1.6, 1.15), (1.0, 0.8), (GX1 - 0.1, 1.2)):  # bushes on the lip over it
            isles._bush(m, rnd, (x, -27.5, GATE + 1.0), r, 1, flat=0.7)
    for i in range((16, 7, 0)[lod]):
        s = 1 if i % 2 else -1
        creeper((s * (QX - 0.12), rnd.uniform(-13, 14), rnd.uniform(14, 16)), (0, 1, 0), rnd.uniform(0.3, 0.55), rnd.uniform(2.0, 4.6))
    # what is solid of the rock itself
    H = 17.0
    cols += [((-28.5, -20.0, -4), (-QX, 20.0, H)), ((QX, -20.0, -4), (28.5, 20.0, H)), ((-23.0, QY, -4), (23.0, 26.0, H)), ((-23.0, -26.0, -4), (GX0, -QY, H)), ((GX1, -26.0, -4), (23.0, -QY, H)),
             ((GX0 - 1.2, -27.6, -4), (GX0, -26.0, H)), ((GX1, -27.6, -4), (GX1 + 1.2, -26.0, H)), ((GX0, -27.6, GATE), (GX1, -QY, H))]
    return L._out(m, cols, 31)


# -- what they built -----------------------------------------------------------------------------------------------------------------------

def put(cols, M, lo, hi):
    """A solid box given in a house's own measure; the houses only ever turn by quarters."""
    c = [M @ Vector((x, y, z)) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
    cols.append((tuple(min(p[i] for p in c) for i in range(3)), tuple(max(p[i] for p in c) for i in range(3))))


def house(m, cols, rnd, M, w, d, h, kind, tone, lod, open_front=False):
    """A house made of what the sea and other people's ships had to spare, its back against the rock. Front to -Y in its own measure, zero at the middle of
    its floor. kind: 'thatch', 'boat' (a hull turned over for a roof), 'sail', 'board'."""
    wall, post, dark, a, b = P.planked(tone, 0.3), P.timber(isles.POST), P.timber('#46352a'), w / 2, d / 2
    if open_front:
        for lo, hi in (((-a, b - 0.12, 0), (a, b, h + 1.2 if kind != 'boat' else h)), ((-a, -b, 0), (-a + 0.12, b, h)), ((a - 0.12, -b, 0), (a, b, h))):
            m.box(lo, hi, wall, M=M, skip=('bottom',))
            put(cols, M, lo, hi)
        m.box((-a + 0.3, -b, 0), (a - 1.3, -b + 0.55, 0.95), wall, M=M, skip=('bottom',))  # the counter
        m.box((-a + 0.2, -b - 0.12, 0.95), (a - 1.2, -b + 0.65, 1.02), dark['X'], M=M)
        put(cols, M, (-a + 0.2, -b - 0.1, 0), (a - 1.2, -b + 0.6, 1.02))
    else:
        m.box((-a, -b, 0), (a, b, h), wall, M=M, skip=('bottom', 'top'))
        put(cols, M, (-a, -b, 0), (a, b, h + 0.6))
    for x in (-a, a):
        for y in (-b, b):
            m.box((x - 0.1, y - 0.1, 0), (x + 0.1, y + 0.1, h + 0.05), post['Z'], M=M, skip=('bottom',))
    m.box((-a - 0.05, -b - 0.12, h - 0.1), (a + 0.05, -b + 0.05, h + 0.08), dark['X'], M=M)
    e, up = 0.75, 1.25
    if kind == 'boat':  # her keel along the ridge
        n, k = (9, 6, 4)[lod], (8, 6, 4)[lod]
        hull = P.logged(tone, 0.24)
        v = []
        for i in range(n + 1):
            t = -1 + 2 * i / n
            q = max(0.04, 1 - abs(t) ** 2.6)
            for j in range(k + 1):
                g = math.pi * j / k
                v.append((t * (a + 1.1), -(b + e) * q * math.cos(g), h - 0.12 + 0.35 * abs(t) ** 3 + (1.75 * q ** 0.5) * math.sin(g) ** 0.8))
        f = [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(n) for j in range(k)]
        c = M @ Vector((0, 0, h - 1))
        m.add(v, f, hull, smooth=False, M=M, hint=lambda q: q - c)
        m.add([(x, y, z - 0.05) for x, y, z in v], f, dark['X'], smooth=False, M=M, hint=lambda q: c - q + UP * 3)
        if lod < 2:
            m.tube([(M @ Vector((t * (a + 1.1), 0, h + 0.27 + 1.45 * max(0.04, 1 - abs(t) ** 2.6) ** 0.5 - 0.02 + 0.35 * abs(t) ** 3 - 0.02)), 0.09) for t in (-1, -0.7, -0.3, 0.3, 0.7, 1)], dark['X'], n=4, cap_start=True, cap_end=True)
        peak = h + 1.7
    else:  # one slope, up to the rock
        mat = {'thatch': P.flat('#a38a55', name='isleReed', bands=True), 'sail': paint('Sail', '#8d8470', True), 'board': P.planked('#7c6a55', 0.34)}[kind]
        thick, n = {'thatch': 0.26, 'sail': 0.03, 'board': 0.07}[kind], (8, 4, 2)[lod]
        at = lambda x, t, z=0.0: (x, -b - e + (2 * b + e) * t, h - 0.22 + (up + 0.22) * t + z - (0.13 * math.sin(math.pi * t) * abs(math.sin(math.pi * (x / w + 0.5) * 2)) if kind == 'sail' else 0))
        xs = [-a - 0.45 + (w + 0.9) * i / n for i in range(n + 1)]
        ts = (0, 0.33, 0.66, 1)
        rag = {x: rnd.uniform(-0.06, 0.06) if kind == 'thatch' else 0 for x in xs}
        top = [at(x, max(t, 0) + (rag[x] if t == 0 else 0), thick) for t in ts for x in xs]
        low = [at(x, max(t, 0) + (rag[x] if t == 0 else 0)) for t in ts for x in xs]
        q = n + 1
        f = [(j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i) for j in range(3) for i in range(n)]
        m.add(top, f, mat, smooth=False, M=M, hint=(M.to_3x3() @ Vector((0, -0.5, 1))))
        m.add(low, f, mat, smooth=False, M=M, hint=(M.to_3x3() @ Vector((0, 0.5, -1))))
        if thick > 0.05:
            for ids, look in (([i for i in range(q)], (0, -1, 0)), ([j * q for j in range(4)], (-1, 0, 0)), ([j * q + n for j in range(4)], (1, 0, 0))):
                s = [top[i] for i in ids] + [low[i] for i in ids]
                c_ = len(ids)
                m.add(s, [(i, i + 1, c_ + i + 1, c_ + i) for i in range(c_ - 1)], mat, smooth=False, M=M, hint=M.to_3x3() @ Vector(look))
        for s in (-1, 1):  # the walls close up to the slope
            x = s * (a - 0.02)
            m.add([(x, -b, h - 0.05), (x, b, h - 0.05), (x, b, h + up - 0.1), (x, -b, h + 0.02)], [(0, 1, 2, 3)], wall, smooth=False, M=M, hint=M.to_3x3() @ Vector((s, 0, 0)))
        if lod < 2 and kind != 'thatch':  # held down with spars and stones
            for t in (0.2, 0.72):
                P0, P1 = Vector(at(-a - 0.4, t, thick + 0.05)), Vector(at(a + 0.4, t, thick + 0.05))
                m.strut(M @ P0, M @ P1, 0.09, 0.09, post['X'])
            for i in range(4 if kind == 'board' else 0):
                P.ball(m, tuple(M @ Vector(at(-a + (w - 0.6) * i / 3 + 0.3, 0.28 + 0.12 * (i % 2), thick + 0.1))), 0.16, isles._lime()[1], n=6, rings=3, squash=(1, 1, 0.7))
        peak = h + up
    if open_front:
        return peak
    door = -a * 0.35 if w > 4 else -a * 0.3
    m.box((door - 0.5, -b - 0.05, 0), (door + 0.5, -b + 0.02, 1.95), P.planked('#5b4433', 0.25), M=M, skip=('bottom',))
    if lod < 2:
        for x in (door - 0.58, door + 0.5):
            m.box((x, -b - 0.09, 0), (x + 0.08, -b + 0.02, 2.0), dark['Z'], M=M, skip=('bottom',))
        m.box((door - 0.66, -b - 0.1, 1.95), (door + 0.66, -b + 0.02, 2.05), dark['X'], M=M)
        x, y = a * 0.48, -b
        m.box((x - 0.42, y - 0.04, 1.05), (x + 0.42, y + 0.02, 1.75), P.flat('#e8c98a', name='lanternPapere8c98a'), M=M)  # light in the window
        for u in (-0.42, 0, 0.42):
            m.box((x + u - 0.03, y - 0.07, 1.0), (x + u + 0.03, y, 1.8), dark['Z'], M=M)
        for z in (1.0, 1.75):
            m.box((x - 0.47, y - 0.08, z), (x + 0.47, y, z + 0.06), dark['X'], M=M)
        m.box((x + 0.5, y - 0.06, 1.0), (x + 0.92, y - 0.01, 1.8), P.planked('#5f7f86', 0.2), M=M)
    return peak


def rope_bridge(m, cols, rnd, x0, x1, y, z0, z1, lod):
    """Planks on two ropes with a rope to hold on each side, slung along X between two heads of posts."""
    sag, half, wood, line = 0.05 * abs(x1 - x0), 0.72, P.timber('#8d7350'), paint('Rope', '#a8905f')
    post = P.timber(isles.POST)
    low = lambda t: z0 + (z1 - z0) * t - 4 * sag * t * (1 - t)
    n = round((x1 - x0) / 0.42)
    for k in range(n if lod == 0 else 0):
        t = (k + 0.5) / n
        x = x0 + (x1 - x0) * t
        m.box((-0.18, -half - rnd.uniform(0, 0.08), -0.06), (0.18, half + rnd.uniform(0, 0.08), 0), wood['Y'], M=T(x, y, low(t) + rnd.uniform(-0.012, 0)) @ turn(rnd.uniform(-2, 2)))
    q = 8
    if lod:
        m.add([(x0 + (x1 - x0) * k / q, y + s * half, low(k / q)) for k in range(q + 1) for s in (-1, 1)], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(q)], wood['Y'], smooth=False, hint=(0, 0, 1))
    c = 2 * n
    for k in range(c):  # what bears: short lengths, none a step above the last
        t = (k + 0.5) / c
        x, w = x0 + (x1 - x0) * t, (x1 - x0) / c / 2
        cols.append(((x - w, y - half, low(t) - 0.15), (x + w, y + half, low(t))))
    for k in range(6):
        a, b = k / 6, (k + 1) / 6
        z = min(low(a), low(b), low((a + b) / 2))
        for s in (-1, 1):
            cols.append(((x0 + (x1 - x0) * a, y + s * (half + 0.05) - 0.05, z - 0.1), (x0 + (x1 - x0) * b, y + s * (half + 0.05) + 0.05, max(low(a), low(b)) + 1.05)))
    for s in (-1, 1):
        for x, z in ((x0 - 0.12, z0), (x1 + 0.12, z1)):
            m.box((x - 0.1, y + s * (half + 0.1) - 0.1, z - 0.3), (x + 0.1, y + s * (half + 0.1) + 0.1, z + 1.35), post['Z'])
            cols.append(((x - 0.1, y + s * (half + 0.1) - 0.1, z), (x + 0.1, y + s * (half + 0.1) + 0.1, z + 1.3)))
        if lod < 2:
            for up, r in ((1.02, 0.03), (0.52, 0.02), (-0.09, 0.035))[:3 if lod == 0 else 1]:
                m.tube([((x0 + (x1 - x0) * k / 10, y + s * (half + 0.03), low(k / 10) + up), r) for k in range(0, 11, 1 if lod == 0 else 2)], line, n=4 if lod == 0 else 3)
            for k in range(1, 10 if lod == 0 else 1):
                m.tube([((x0 + (x1 - x0) * k / 10, y + s * (half + 0.03), low(k / 10) + z), 0.014) for z in (-0.09, 1.02)], line, n=3)


def rail(m, cols, a, b, z, lod):
    """Posts out of driftwood and two ropes along a ledge's edge."""
    a, b = Vector((*a, z)), Vector((*b, z))
    post, line = P.timber(isles.POST), paint('Rope', '#a8905f')
    n = max(1, round((b - a).length / 2.0))
    for k in range(n + 1 if lod < 2 else 0):
        p = a.lerp(b, k / n)
        m.box((p.x - 0.07, p.y - 0.07, z - 0.05), (p.x + 0.07, p.y + 0.07, z + 1.08), post['Z'], skip=('bottom',))
    for k in range(n if lod < 2 else 0):
        p, q = a.lerp(b, k / n), a.lerp(b, (k + 1) / n)
        for up in (1.0, 0.52)[:2 if lod == 0 else 1]:
            m.tube([(p + UP * up, 0.026), (p.lerp(q, 0.5) + UP * (up - 0.08), 0.026), (q + UP * up, 0.026)][::1 if lod == 0 else 2], line, n=4 if lod == 0 else 3)
    cols.append(((min(a.x, b.x) - 0.06, min(a.y, b.y) - 0.06, z - 0.1), (max(a.x, b.x) + 0.06, max(a.y, b.y) + 0.06, z + 1.08)))


def pirate_village(spec, lod):
    _, m, rnd = isles._begin(spec, lod)
    cols, post, wood = [], P.timber(isles.POST), P.timber('#8d7350')
    at = lambda x, y, z, a: T(x, y, z) @ turn(a)
    # six houses, each with its back to the rock: who lives lowest has the stores, who lives highest has the view
    house(m, cols, rnd, at(-10.6, -13.5, 0.6, 180), 5.6, 3.2, 2.5, 'sail', '#8a7458', lod, open_front=True)
    house(m, cols, rnd, at(-14.95, -2.75, 3.4, 90), 3.5, 4.3, 2.4, 'thatch', '#7d6850', lod)
    house(m, cols, rnd, at(-14.95, 4.1, 3.4, 90), 4.6, 4.3, 2.5, 'boat', '#6d5846', lod)
    house(m, cols, rnd, at(-3.6, 13.35, 6.2, 0), 8.0, 3.5, 2.7, 'board', '#857055', lod)
    low_house(m, cols, rnd, at(15.25, 2.6, 4.6, -90), 5.0, 3.6, 2.6, '#75604b', lod)
    house(m, cols, rnd, at(14.9, 3.0, 9.0, -90), 6.4, 4.4, 2.8, 'boat', '#5f4d40', lod)
    for x0, x1, y, z0, z1 in BRIDGES:
        rope_bridge(m, cols, rnd, x0, x1, y, z0, z1, lod)
    g = 0.95  # half a bridge's head
    for a, b, z in (((-10.06, -5.94), (-10.06, 0.3 - g), 3.4), ((-10.06, 0.3 + g), (-10.06, 7.94), 3.4), ((-15.2, -5.94), (-10.06, -5.94), 3.4), ((-13.9, 7.94), (-10.06, 7.94), 3.4),
                    ((-9.9, 9.06), (7.9, 9.06), 6.2), ((10.06, 8.94), (10.06, -4.94), 9.0), ((10.06, -4.94), (12.66, -4.94), 9.0), ((12.66, -4.94), (12.66, -13.2 + g), 9.0),
                    ((11.46, 0.3 + g), (11.46, 5.54), 4.6), ((11.46, -2.94), (11.46, 0.3 - g), 4.6), ((11.46, -2.94), (15.2, -2.94), 4.6), ((11.46, 5.54), (17.1, 5.54), 4.6), ((10.06, 8.94), (11.9, 8.94), 9.0),
                    ((-5.94, -11.46), (4.94, -11.46), 8.4), ((-5.94, -15.1), (-5.94, -11.46), 8.4), ((4.94, -11.46), (4.94, -13.2 + g), 8.4),
                    ((0.66, -1.74), (4.54, -1.74), 4.4), ((0.66, 2.14), (4.54, 2.14), 4.4), ((0.66, 0.3 + g), (0.66, 2.14), 4.4), ((0.66, -1.74), (0.66, 0.3 - g), 4.4), ((4.54, 0.3 + g), (4.54, 2.14), 4.4), ((4.54, -1.74), (4.54, 0.3 - g), 4.4)):
        rail(m, cols, a, b, z, lod)
    for (axis, a, b, z0, z1, s0, s1), side in ((((STAIRS[0]), 1)), ((STAIRS[1]), 0), ((STAIRS[2]), 0), ((STAIRS[3]), 0)):  # a slanting rope on each stair's open side
        s = (s1 - 0.08) if side else (s0 + 0.08)
        p, q = (Vector((a, s, z0)), Vector((b, s, z1))) if axis == 'x' else (Vector((s, a, z0)), Vector((s, b, z1)))
        if lod < 2:
            for t in (0.12, 0.5, 0.9):
                c = p.lerp(q, t)
                m.box((c.x - 0.06, c.y - 0.06, c.z - 0.2), (c.x + 0.06, c.y + 0.06, c.z + 1.1), post['Z'], skip=('bottom',))
            m.tube([(p.lerp(q, t) + UP * 1.05, 0.026) for t in (0.12, 0.5, 0.9)], paint('Rope', '#a8905f'), n=4)
        for k in range(8):
            u, v = p.lerp(q, k / 8), p.lerp(q, (k + 1) / 8)
            cols.append(((min(u.x, v.x) - 0.04, min(u.y, v.y) - 0.04, u.z), (max(u.x, v.x) + 0.04, max(u.y, v.y) + 0.04, v.z + 1.0)))
    # the stump in the middle: a mast with their flag, black and clean, and a ring of lanterns
    m.lathe([(0.19, 4.2), (0.13, 14.6), (0, 14.7)], wood['Z'], n=(8, 6, 4)[lod], smooth=False, M=T(3.7, 1.35, 0))
    cols.append(((3.5, 1.15, 4.4), (3.9, 1.55, 9)))
    for s in (1, -1):
        w = [(3.7 + 0.55 * u, 1.35 + 0.18 * math.sin(2.2 * u) + 0.005 * s, 14.3 - 0.12 * u - 1.9 * t) for t in (0, 1) for u in range(6)]
        m.add(w, [(u, u + 1, 7 + u, 6 + u) for u in range(5)], paint('Flag', '#201d1f'), smooth=False, hint=(0, s, 0))
    lamps = [(-6.4, -11.4, 3.2, 0.6), (-10.3, 7.7, 5.6, 3.4), (-10.3, -5.7, 5.6, 3.4), (7.6, 9.3, 8.4, 6.2), (-9.6, 9.3, 8.4, 6.2), (10.3, 8.7, 11.2, 9.0), (10.3, -4.7, 11.2, 9.0), (11.7, 5.3, 6.8, 4.6), (4.6, -11.8, 10.6, 8.4), (13.0, -9.6, 2.8, 0.6), (-4.0, -16.4, 2.8, 0.6), (-4.0, -26.0, 2.8, 0.6)]
    for x, y, z, z0 in lamps if lod < 2 else ():
        m.box((x - 0.06, y - 0.06, z0), (x + 0.06, y + 0.06, z + 0.1), post['Z'], skip=('bottom',))
        s = -1 if x > 0 else 1
        m.strut((x, y, z), (x + 0.35 * s, y, z + 0.02), 0.06, 0.06, post['X'])
        shade = kits.LANTERN_RED if z0 < 4 else '#efe2c0'
        if lod == 0:
            P.lantern(m, (x + 0.33 * s, y, z), r=0.2, paper=shade)
        else:
            m.lathe([(0, -0.6), (0.19, -0.42), (0, -0.24)], P.flat(shade, name='lanternPaper' + shade.lstrip('#')), n=5, smooth=False, M=T(x + 0.33 * s, y, z))
        cols.append(((x - 0.06, y - 0.06, z0), (x + 0.06, y + 0.06, z)))
    # the gate's boom: a trunk on a chain, swung open along the footway, and the winch that draws it
    if lod < 2:
        P.pole(m, (-3.2, -24.8, 0.1), (-3.0, -17.0, 0.1), 0.2, wood['Y'])
        for x in (-5.1, -4.3):
            m.box((x - 0.08, -20.2, 0.6), (x + 0.08, -19.9, 1.5), post['Z'], skip=('bottom',))
        m.lathe([(0.17, -0.42), (0.17, 0.42)], wood['X'], n=8, smooth=False, M=T(-4.7, -20.05, 1.35) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
        cols.append(((-5.25, -20.3, 0.6), (-4.15, -19.8, 1.6)))
        for x, y, s in ((-16.2, -14.2, 0.45), (-15.2, -14.4, 0.4), (-15.7, -14.3, 0.36), (14.5, -14.4, 0.45), (13.5, -14.5, 0.4)):  # what came in on the last tide
            z = 0.6 if s != 0.36 else 1.5
            P.crate(m, (-s, -s, 0), (s, s, 2 * s), wood['X'], post['Z'], M=T(x, y, z) @ turn(rnd.uniform(-12, 12)))
        cols += [((-16.7, -14.9, 0.6), (-14.7, -13.7, 1.5)), ((13.0, -14.95, 0.6), (15.0, -13.9, 1.5))]
        for x, y, z in ((5.6, -14.5, 0.6), (6.4, -14.6, 0.6), (-16.6, 14.5, 3.4), (-15.8, 14.6, 3.4), (2.0, 14.5, 6.2), (2.9, 14.6, 6.2), (16.5, 14.5, 9.0), (15.7, 14.6, 9.0)):
            if lod == 0:
                P.barrel(m, wood['Z'], iron(), r=0.36, h=0.94, M=T(x, y, z))
            else:
                m.lathe([(0.3, 0), (0.36, 0.47), (0.3, 0.94), (0, 0.94)], wood['Z'], n=7, smooth=False, M=T(x, y, z))
            cols.append(((x - 0.36, y - 0.36, z), (x + 0.36, y + 0.36, z + 0.94)))
        for x0, x1, y, z in ((4.2, 7.6, 14.2, 6.2),):  # washing
            for x in (x0, x1):
                m.box((x - 0.05, y - 0.05, z), (x + 0.05, y + 0.05, z + 2.0), post['Z'], skip=('bottom',))
                cols.append(((x - 0.05, y - 0.05, z), (x + 0.05, y + 0.05, z + 2)))
            m.tube([((x0, y, z + 1.95), 0.012), (((x0 + x1) / 2, y, z + 1.85), 0.012), ((x1, y, z + 1.95), 0.012)], paint('Rope', '#a8905f'), n=3)
            for k, tone in enumerate(('#8c3b32', '#d9d0b8', '#5f7f86')):
                a = x0 + 0.35 + 1.0 * k
                for s in (1, -1):
                    m.add([(a, y + 0.005 * s, z + 1.86), (a + 0.75, y + 0.005 * s, z + 1.86), (a + 0.72, y + 0.06, z + 0.95), (a + 0.05, y - 0.05, z + 1.05)], [(0, 1, 2, 3)], paint('Cloth', tone), smooth=False, hint=(0, s, 0))
        # a glass on a stand over the gate, looking out through a cleft
        for a in (0.4, 2.5, 4.6):
            m.strut((-3.6 + 0.35 * math.cos(a), -14.0 + 0.35 * math.sin(a), 8.4), (-3.6, -14.0, 9.6), 0.05, 0.05, post['Z'])
        m.tube([((-3.6, -13.7, 9.62), 0.05), ((-3.6, -14.1, 9.66), 0.06), ((-3.6, -14.6, 9.7), 0.075)], paint('Brass', '#b08a3c'), n=7, cap_start=True, cap_end=True)
        cols.append(((-3.9, -14.4, 8.4), (-3.3, -13.7, 9.6)))
    return L._out(m, cols, 15)


def low_house(m, cols, rnd, M, w, d, h, tone, lod):
    """The house in the cranny under the east ledge: no roof but the rock, a front of planks from wall to wall."""
    wall, dark, a, b = P.planked(tone, 0.3), P.timber('#46352a'), w / 2, d / 2
    m.box((-a, -b, 0), (a, b, h + 0.6), wall, M=M, skip=('bottom',))
    put(cols, M, (-a, -b, 0), (a, b, h + 0.6))
    for lo, hi in (((-0.55, -b - 0.05, 0), (0.45, -b + 0.02, 1.95)),):
        m.box(lo, hi, P.planked('#5b4433', 0.25), M=M, skip=('bottom',))
    if lod == 2:
        return
    for x in (-a, -0.63, 0.45, a - 0.12):
        m.box((x, -b - 0.1, 0), (x + 0.12, -b + 0.02, h + 0.6), dark['Z'], M=M, skip=('bottom',))
    m.box((-a, -b - 0.11, 2.05), (a, -b + 0.02, 2.2), dark['X'], M=M)
    for x in (-1.6, 1.5):
        m.box((x - 0.4, -b - 0.04, 1.05), (x + 0.4, -b + 0.02, 1.7), P.flat('#e8c98a', name='lanternPapere8c98a'), M=M)
        for u in (-0.4, 0, 0.4):
            m.box((x + u - 0.03, -b - 0.07, 1.0), (x + u + 0.03, -b, 1.75), dark['Z'], M=M)
    red = paint('Awning', '#7c3f36', True)
    p = [(-a, -b - 0.02, 2.55), (a, -b - 0.02, 2.55), (a, -b - 0.95, 2.2), (-a, -b - 0.95, 2.2)]
    for s in (1, -1):
        m.add([(x, y, z + 0.005 * s) for x, y, z in p], [(0, 1, 2, 3)], red, smooth=False, M=M, hint=(0, 0, s))
    for x in (-a + 0.05, a - 0.05):
        m.strut(M @ Vector((x, -b, 1.75)), M @ Vector((x, -b - 0.93, 2.19)), 0.05, 0.05, dark['Y'])


_LAND = [('pirateRock', pirate_rock, 72.0, 68.0), ('pirateVillage', pirate_village, 36.0, 54.0)]
STAND = {row[0]: row[1] for row in _LAND}
L.RECIPES['cove'] = lambda spec, lod=0: STAND[spec['name']](dict(spec, seed=spec['name']), lod)
BUILDINGS = [(name, w, d, {'land': 'cove'}) for name, _, w, d in _LAND]
PROPS = []
