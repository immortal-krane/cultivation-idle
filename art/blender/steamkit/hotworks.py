"""Fire, hot coals, glass and weathered rock, for the lands that burn: shapes ember.py builds with. Nothing here draws on the caller's dice.
On a near model Unity gives them surfaces of their own (build.py material_target, FoothillsFire.cs): fire that moves, coals that breathe,
glass that shines, rock with beds and cracks. Further off each is its colour on the sheet, the fire lit after dark as lantern paper is.
"""
import math
import random

from mathutils import Matrix, Vector

import kit


def flame():
    return kit.painted('lanternPaperFlameff9a36', '#ff9a36', scale=3, depth=0.2)


def coals():
    return kit.painted('lanternPaperCoalse0561c', '#e0561c', scale=9, depth=0.45)


def glass(hexcol):
    return kit.painted('glassShine' + hexcol.lstrip('#'), hexcol, scale=2, depth=0.16)


def rock(hexcol):
    """Rock under ash: beds, cracks, and pale ash lying where it faces up."""
    return kit.painted('ashRock' + hexcol.lstrip('#'), hexcol, scale=1.4, depth=0.2)


def flames(m, at, r, tall, lod=0, seed=1, bed=True):
    """A fire standing at `at`: a heap of coals `r` across its half, and tongues that lean and twist, the tallest in the middle."""
    own, o = random.Random(seed), Vector(at)
    if bed:
        m.lathe([(r, -0.02), (r * 0.86, r * 0.2), (r * 0.45, r * 0.34), (0, r * 0.38)], coals(), n=(11, 8, 5)[lod], smooth=False, M=Matrix.Translation(o))
    count = (8, 4, 1)[lod]
    for k in range(count):
        a, d = 2.4 * k + own.uniform(-0.3, 0.3), r * 0.62 * math.sqrt(k / count)
        h, w = tall * (1 - 0.52 * d / r) * own.uniform(0.8, 1.05), r * (0.5 if k == 0 else own.uniform(0.26, 0.38)) * (1.5 if lod == 2 else 1)
        foot, turn, sway = o + Vector((d * math.cos(a), d * math.sin(a), r * 0.12)), own.uniform(0, 6.28), own.uniform(0.05, 0.1) * h
        spine = []
        for t, s in ((0.0, 0.72), (0.16, 1.0), (0.36, 0.86), (0.58, 0.52), (0.8, 0.22), (1.0, 0.02)):
            b = turn + 4.4 * t
            spine.append((foot + Vector((sway * t * math.cos(b) - d * 0.35 * t * math.cos(a), sway * t * math.sin(b) - d * 0.35 * t * math.sin(a), h * t)), w * s))
        m.tube(spine, flame(), n=(6, 5, 4)[lod], cap_start=True, cap_end=True)


# -- a body made of rings, and what is laid on it ---------------------------------------------------------

def ring_at(rings, a, z, out=0.0):
    """The point of a body of rings (z, middle x, middle y, half width, half depth) at a bearing (radians, -90 degrees to the front) and
    a height, `out` from its face; and which way the face looks there."""
    z = min(max(z, rings[0][0]), rings[-1][0])
    for lo, hi in zip(rings, rings[1:]):
        if z <= hi[0]:
            break
    t = (z - lo[0]) / max(hi[0] - lo[0], 1e-6)
    cx, cy, rx, ry = (p + (q - p) * t for p, q in zip(lo[1:], hi[1:]))
    n = Vector((math.cos(a) / max(rx, 0.01), math.sin(a) / max(ry, 0.01), 0)).normalized()
    slope = ((hi[3] + hi[4]) - (lo[3] + lo[4])) / 2 / max(hi[0] - lo[0], 1e-6)
    n = Vector((n.x, n.y, -slope)).normalized()
    return Vector((cx + rx * math.cos(a), cy + ry * math.sin(a), z)) + n * out, n


def body(m, rings, mat, n, shape=None, smooth=True):
    """A closed body of rings; `shape`(bearing, height) swells or draws in its skin."""
    v, f = [], []
    for z, cx, cy, rx, ry in rings:
        for k in range(n):
            a = 2 * math.pi * k / n
            s = shape(a, z) if shape else 1.0
            v.append((cx + rx * s * math.cos(a), cy + ry * s * math.sin(a), z))
    for j in range(len(rings) - 1):
        f += [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
    f += [tuple(range(n)), tuple(range((len(rings) - 1) * n, len(rings) * n))]
    m.add(v, f, mat, smooth=smooth)


def crack(m, rings, path, lip, wide=0.17, high=1.0):
    """A crack in a body of rings along (bearing in degrees, height) points: hot at the bottom, with broken lips standing up on both sides,
    so the glow lies between them. It thins to nothing at its last point. `high`: how far the lips stand up."""
    pts = []
    for (a, z), (b, y) in zip(path, path[1:]):  # broken into shorter runs, each thrown a little to one side
        for t in (0.0, 0.33, 0.66):
            j = 0.0 if t == 0 else 0.22 * math.sin(a * 3.1 + z * 7.7 + t * 40)
            pts.append((math.radians(a + (b - a) * t + j * 9), z + (y - z) * t + j))
    pts.append((math.radians(path[-1][0]), path[-1][1]))
    for k, ((a, z), (b, y)) in enumerate(zip(pts, pts[1:])):
        (p, n), (q, _) = ring_at(rings, a, z), ring_at(rings, b, y)
        side, w0, w1 = (q - p).cross(n).normalized(), wide * (1 - k / len(pts)), wide * (1 - (k + 1) / len(pts))
        m.add([p + side * w0 + n * 0.05, p - side * w0 + n * 0.05, q - side * w1 + n * 0.05, q + side * w1 + n * 0.05], [(0, 1, 2, 3)], coals(), smooth=False, hint=n)
        for s in (-1, 1):
            u, v = p + side * s * (w0 + 0.1) + n * 0.03, q + side * s * (w1 + 0.1) + n * 0.03
            m.add([u - side * 0.14, u + side * 0.14, u + n * (0.2 + 0.07 * math.sin(k * 2.3 + s)) * high, v - side * 0.12, v + side * 0.12, v + n * (0.2 + 0.07 * math.sin(k * 2.3 + 2.3 + s)) * high],
                  [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], lip, smooth=False)


def band(m, rings, path, wide, thick, mat):
    """A flat band of cloth cut in the stone, laid along (bearing in degrees, height) points of a body of rings."""
    row = []
    for k, (a, z) in enumerate(path):
        p, n = ring_at(rings, math.radians(a), z)
        a1, z1 = path[min(k + 1, len(path) - 1)]
        a0, z0 = path[max(k - 1, 0)]
        side = (ring_at(rings, math.radians(a1), z1)[0] - ring_at(rings, math.radians(a0), z0)[0]).cross(n).normalized() * wide / 2
        row.append((p - side - n * 0.3, p - side + n * thick, p + side + n * thick, p + side - n * 0.3))
    v = [q for r in row for q in r]
    f = [(4 * j + i, 4 * j + (i + 1) % 4, 4 * j + 4 + (i + 1) % 4, 4 * j + 4 + i) for j in range(len(row) - 1) for i in range(4)]
    m.add(v, f + [(0, 1, 2, 3), tuple(range(len(v) - 4, len(v)))], mat, smooth=False)
