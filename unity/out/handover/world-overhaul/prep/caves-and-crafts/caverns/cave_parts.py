"""What the caverns of single lands share (cave_kunlun.py, cave_fallenBattlefield.py, cave_soulValley.py): square halls hewn out of
the rock, and small things. caves.py takes the lands' caverns into its set; caverns.py carves and lights the rough ones.
"""
import math

import numpy as np
from mathutils import Matrix, Vector

import country as C
import kit
import parts as P
from caves import mat, rockwall

I = Matrix.Identity(4)


def loose(rock, seam):
    """The country's loose stone, and what lies in its carts, in a land's own colours while a plan is drawn. Each: (name, colour)."""
    def of(plan):
        def dug(c):
            was = C._rockmat, C._seam
            C._rockmat, C._seam = lambda: rockwall(*rock, 0.16), lambda: kit.painted(*seam, scale=4, depth=0.16)
            try:
                plan(c)
            finally:
                C._rockmat, C._seam = was
        return dug
    return of


# -- square halls ------------------------------------------------------------------------------------------------
# A hollow or a block left standing is (x0, x1, y0, y1, z0, z1).

def courses(x0, x1, y0, y1, z0, z1, high=1.5, cut=0.12):
    """A hall sawn out course by course, every other one a hand further into the wall."""
    n = max(1, round((z1 - z0) / high))
    out = []
    for k in range(n):
        g = cut if k % 2 else 0.0
        out.append((x0 - g, x1 + g, y0 - g, y1 + g, z0 + (z1 - z0) * k / n, z0 + (z1 - z0) * (k + 1) / n))
    return out


def flight(axis, start, way, lane, z0, z1, head, run=0.42, rise=0.2):
    """A stair cut in the rock, from `start` along x or y (`way` 1 or -1), as wide as `lane`. Returns its hollows and where it ends."""
    n, up = round(abs(z1 - z0) / rise), 1 if z1 > z0 else -1
    out = []
    for k in range(n):
        a, b = sorted((start + way * run * k, start + way * run * (k + 1)))
        z = z0 + up * rise * (k + 1)
        out.append((a, b, *lane, z, z + head) if axis == 'x' else (*lane, a, b, z, z + head))
    return out, start + way * run * n


def hew(c, hollows, blocks, floor, walls):
    """The halls as one shell of flat faces, and the field everything else in a cavern asks where the rock is."""
    ax = [np.array(sorted({round(b[2 * k + i], 4) for b in hollows + blocks for i in (0, 1)})) for k in range(3)]
    mid = [(a[1:] + a[:-1]) / 2 for a in ax]
    void = np.zeros([len(q) + 2 for q in mid], bool)

    def within(b):
        return np.ix_(*[np.concatenate([[False], (mid[k] > b[2 * k]) & (mid[k] < b[2 * k + 1]), [False]]) for k in range(3)])
    for b in hollows:
        void[within(b)] = True
    for b in blocks:
        void[within(b)] = False
    # Every wall in as few oblongs as cover it. Where one's corner lies on another's edge the other bends there too, so no seam can open.
    slabs, corners = [], set()
    for k in range(3):
        a, b = [q for q in range(3) if q != k]
        for side in (0, 1):
            face = np.moveaxis((void & ~np.roll(void, -1 if side else 1, axis=k))[1:-1, 1:-1, 1:-1], k, 0)
            for i, left in enumerate(face):
                left = left.copy()
                for s, t in np.argwhere(left):
                    if not left[s, t]:
                        continue
                    e = t
                    while e < left.shape[1] and left[s, e]:
                        e += 1
                    d = s
                    while d < left.shape[0] and left[d, t:e].all():
                        d += 1
                    left[s:d, t:e] = False
                    ring = []
                    for u, w in ((s, t), (d, t), (d, e), (s, e)):
                        q = [0, 0, 0]
                        q[k], q[a], q[b] = i + side, int(u), int(w)
                        ring.append(tuple(q))
                    corners.update(ring)
                    slabs.append((k, side, ring))
    on = {}
    for q in corners:  # the corners along each line of the net
        for k in range(3):
            on.setdefault((k,) + q[:k] + q[k + 1:], []).append(q[k])
    verts, at, parts = [], {}, {True: [], False: []}

    def v(p):
        if p not in at:
            at[p] = len(verts)
            verts.append(p)
        return at[p]
    place = lambda q: tuple(float(ax[k][q[k]]) for k in range(3))
    for k, side, ring in slabs:
        edge = []
        for p, q in zip(ring, ring[1:] + ring[:1]):
            j = next(n for n in range(3) if p[n] != q[n])
            lo, hi = sorted((p[j], q[j]))
            between = sorted((n for n in on[(j,) + p[:j] + p[j + 1:]] if lo < n < hi), reverse=p[j] > q[j])
            edge += [place(p)] + [place(p[:j] + (n,) + p[j + 1:]) for n in between]
        if (side == 0) != (k != 1):  # x and z turn one way, y the other: each face looks into the hall
            edge.reverse()
        look = [0, 0, 0]
        look[k] = -1 if side else 1
        if len(edge) == 4:
            fans = [tuple(edge)]
        else:
            mid_ = tuple((place(ring[0])[n] + place(ring[2])[n]) / 2 for n in range(3))
            fans = [(mid_, p, q) for p, q in zip(edge, edge[1:] + edge[:1])]
        for f in fans:
            parts[k == 2 and side == 0].append((tuple(v(p) for p in f), look))
    for up, m in ((True, floor), (False, walls)):
        ways = iter([Vector(n) for _, n in parts[up]])
        c.m.add(verts, [f for f, _ in parts[up]], m, smooth=False, hint=lambda q, ways=ways: next(ways))
    c.shell = (verts, [(f[0], f[i], f[i + 1]) for part in parts.values() for f, _ in part for i in range(1, len(f) - 1)])

    def inside(p, b):  # how deep a point lies in a box; less than nothing outside it
        return np.minimum.reduce([np.minimum(p[..., k] - b[2 * k], b[2 * k + 1] - p[..., k]) for k in range(3)])

    def field(p):
        out = np.full(p.shape[:-1], 9.0)
        for b in hollows:
            out = np.minimum(out, -inside(p, b))
        for b in blocks:
            out = np.maximum(out, inside(p, b))
        return out
    c.field = field


# -- small things ------------------------------------------------------------------------------------------------

def box(c, lo, hi, m, M=I, stops=True):
    c.m.box(lo, hi, m, M=M)
    if stops:
        c.solid(M, lo, hi)


def way_out(c, x, y, z, half, face=0, h=2.35):
    """The two red lanterns that hang at every way out, seen from inside. Red hangs nowhere else underground."""
    M, wood = c.at(x, y, z, face), P.timber(P.WOOD_DARK)
    for s in (-1, 1):
        q = M @ Vector((s * half, 0.32, h))
        c.m.strut(M @ Vector((s * half, -0.25, h + 0.02)), M @ Vector((s * half, 0.4, h + 0.02)), 0.07, 0.07, wood['Y'])
        P.lantern(c.m, tuple(q), r=0.17, paper='#b8402e')
    p = M @ Vector((0, 1.0, h - 0.1))
    c.light(p.x, p.y, p.z, 7.5)


def oil_lamp(c, x, y, z, reach=0.0):
    """A clay saucer with a flame in it, set down on the ground or a shelf."""
    M = Matrix.Translation((x, y, z))
    c.m.lathe([(0, 0), (0.07, 0), (0.12, 0.05), (0.1, 0.05), (0, 0.03)], mat('jar8a5a3c'), n=9, M=M)
    c.m.lathe([(0, 0.03), (0.035, 0.07), (0.022, 0.13), (0, 0.19)], mat('lanternPaperffcf7a'), n=6, M=M)
    if reach:
        c.light(x, y, z + 0.5, reach)


def bowl(c, x, y, z, r=0.11, m='jarc4b08a'):
    c.m.lathe([(r * 0.45, 0), (r, r * 0.7), (r * 0.9, r * 0.7), (r * 0.4, 0.02), (0, 0.02)], mat(m), n=10, M=Matrix.Translation((x, y, z)), hint=lambda q, o=Vector((x, y, z + r)): (o - q) if (q - o).to_2d().length < r * 0.62 else (q - o))


def sheerlegs(c, x, y, z, high, foot=1.3):
    """Three poles tied at the top and a rope over a block between them."""
    wood, rope, top = P.timber(P.WOOD_DARK)['Z'], mat('flatb59a6a'), Vector((x, y, z + high))
    for k in range(3):
        a = math.radians(90 + 120 * k)
        p = Vector((x + foot * math.cos(a), y + foot * math.sin(a), z))
        P.pole(c.m, tuple(p), tuple(top + (top - p).normalized() * 0.3), 0.085, wood, n=7)
        c.cols.append([p.x - 0.14, p.y - 0.14, z, p.x + 0.14, p.y + 0.14, z + 1.6])
    c.m.lathe([(0.13, -0.16), (0.16, 0.0), (0.13, 0.16)], rope, n=8, M=Matrix.Translation(top), smooth=False, hint=lambda q: Vector((q.x - x, q.y - y, 0)))
    c.m.box((x - 0.09, y - 0.13, z + high - 0.62), (x + 0.09, y + 0.13, z + high - 0.3), P.timber(P.WOOD)['X'])
    return top - Vector((0, 0, 0.6))
