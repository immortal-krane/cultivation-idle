"""The Steam world's underground: tunnels and chambers carved as one closed shell of rock, with what is in them
(docs/STEAM-BUILDING-KITS.md, "Underground").

The ground has no holes, so a cavern stands far below its mouth and Unity takes you there behind a short fade
(Underground.cs). A cavern is planned as tunnels: lines of points on the floor, each tunnel with its width and height;
a chamber is a tunnel of one point. They are carved out of solid rock together, so wherever two meet they open into
each other, and pillars, pools and shafts of daylight are cut or left standing in the same way. One recipe serves
every region: PLANS below are the Azure Foothills'.

The way in is at the origin, going in along +y. Besides what a room lists (rooms.py), a cavern's spots are:
  arrive  where one stands on coming in, facing in
  leave   where walking takes you out again
  ore, herb, pool, lair  kept clear for what is gathered, caught or fought there later (`look`: which)
"""
import math
import random

import numpy as np
from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import country as C
import gathering
from furniture import Room, chest, mat, shift

CELL = 0.6
SKY = 'caveSky'  # daylight at a mouth or far up a shaft: Unity gives it the hour's colour


def noise(p, seed):
    """Smooth lumps a metre or two across, about -1 to 1. `p`: (..., 3) metres."""
    rnd, out = random.Random(seed), 0.0
    for size, weight in ((4.3, 0.5), (2.1, 0.32), (1.2, 0.18)):
        for _ in range(3):
            d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized() * (2 * math.pi / size)
            out = out + weight * np.sin(p[..., 0] * d.x + p[..., 1] * d.y + p[..., 2] * d.z + rnd.uniform(0, 6.28)) * 0.8
    return out


class Cavern(Room):
    def __init__(self, name, seed, rough=0.45):
        super().__init__(name, seed)
        self.seed, self.rough = seed, rough
        self.tunnels, self.pillars, self.bowls, self.shafts = [], [], [], []
        self.frame = None  # a land's own way of shoring up a gallery (mines.py), instead of the timbers of `sets`

    def light(self, x, y, z, reach, day=False):
        super().light(x, y, z, reach)
        self.lights[-1]['day'] = day  # the sky's own light, not a lamp

    # -- planning it ---------------------------------------------------------------------------------------

    def tunnel(self, pts, r, h, square=2.6):
        """A way along points on the floor, `r` to each side and `h` high. `square`: 2 a round vault, 6 a cut gallery."""
        self.tunnels.append(([Vector(p) for p in pts], r, h, square))

    def chamber(self, at, r, h):
        self.tunnel([at], r, h, 2.2)

    def pillar(self, x, y, r):
        self.pillars.append((x, y, r))

    def bowl(self, x, y, z, r, depth):
        """A hollow in the floor, for water to stand in."""
        self.bowls.append((x, y, z, r, depth))

    def shaft(self, x, y, z0, z1, r):
        """A chimney up to the day."""
        self.shafts.append((x, y, z0, z1, r))

    def field(self, p):
        """How far each point is from the rock, negative in the open. `p`: (..., 3)."""
        out = np.full(p.shape[:-1], 9.0)
        rough = noise(p, self.seed) * self.rough
        for pts, r, h, n in self.tunnels:
            for a, b in (zip(pts, pts[1:]) if len(pts) > 1 else ((pts[0], pts[0]),)):
                d = b - a
                flat = d.x * d.x + d.y * d.y
                t = np.clip(((p[..., 0] - a.x) * d.x + (p[..., 1] - a.y) * d.y) / flat, 0, 1) if flat else 0.0
                side = np.hypot(p[..., 0] - a.x - t * d.x, p[..., 1] - a.y - t * d.y)
                up = p[..., 2] - a.z - t * d.z
                wall = ((side / r) ** n + (np.maximum(up, 0) / h) ** n) ** (1 / n)
                out = np.minimum(out, np.maximum((wall - 1) * min(r, h) + rough, -up))
                if flat:  # down the middle no lump of rock ever leaves less than a body's room
                    core = ((side / 1.15) ** 4 + (np.maximum(up, 0) / 2.4) ** 4) ** 0.25
                    out = np.minimum(out, np.maximum((core - 1) * 1.15, -up))
        for x, y, z, r, depth in self.bowls:
            q = np.sqrt(((p[..., 0] - x) / r) ** 2 + ((p[..., 1] - y) / r) ** 2 + ((p[..., 2] - z) / depth) ** 2)
            out = np.minimum(out, (q - 1) * min(depth, r) + rough * 0.3)
        for x, y, z0, z1, r in self.shafts:
            q = np.hypot(p[..., 0] - x, p[..., 1] - y) - r + rough * 0.6
            out = np.minimum(out, np.maximum(q, np.maximum(z0 - p[..., 2], p[..., 2] - z1)))
        for x, y, r in self.pillars:
            out = np.maximum(out, r - np.hypot(p[..., 0] - x, p[..., 1] - y) + rough * 0.6)
        return out

    def open(self, x, y, z):
        return float(self.field(np.array([[x, y, z]], float))[0]) < 0

    # -- finding one's way about it --------------------------------------------------------------------------

    def reach(self, at, towards, most=20.0):
        """Where a line from an open place meets the rock."""
        at, d = Vector(at), Vector(towards).normalized()
        t = np.arange(0, most, 0.05)
        f = self.field(np.array([at + d * float(s) for s in t]))
        hit = np.nonzero(f > 0)[0]
        return at + d * float(t[hit[0]] if len(hit) else most)

    def roof(self, x, y, z):
        return self.reach((x, y, z + 1.0), (0, 0, 1)).z

    # -- carving it ------------------------------------------------------------------------------------------

    def carve(self, floor, walls, low=None, toe=None):
        """The shell: one point in each cell the rock's face passes through, a face between every four. `low`: under this height a
        steeper face is floor too. `toe`: there the floor ends along a smooth line instead, where the rock grows steeper than this (the up part of
        its normal), and not in the corners of the cells."""
        pts = [q for t in self.tunnels for q in t[0]]
        r = max(t[1] for t in self.tunnels) + 2
        lo = np.array([min(q.x for q in pts) - r, min(q.y for q in pts) - r, min([q.z for q in pts] + [b[2] - b[4] for b in self.bowls]) - 1.5])
        hi = np.array([max(q.x for q in pts) + r, max(q.y for q in pts) + r, max([q.z for q in pts]) + max(t[2] for t in self.tunnels) + 2])
        hi[2] = max([hi[2]] + [s[3] + 1 for s in self.shafts])
        n = np.ceil((hi - lo) / CELL).astype(int) + 1
        axes = [lo[k] + np.arange(n[k]) * CELL for k in range(3)]
        V = self.field(np.stack(np.meshgrid(*axes, indexing='ij'), -1))
        V[[0, -1]] = V[:, [0, -1]] = V[:, :, [0, -1]] = 1.0
        inside = V < 0
        near, total = np.zeros(tuple(n - 1) + (3,)), np.zeros(tuple(n - 1))

        def cut(a, k):  # a grid of points, all but the last (0) or the first (1) along each other axis
            return a[tuple(slice(None, -1) if c == 0 else slice(1, None) if c == 1 else slice(None) for c in k)]

        for axis in range(3):
            a, b = (tuple((e if k == axis else None) for k in range(3)) for e in (0, 1))
            va, vb, ia, ib = cut(V, a), cut(V, b), cut(inside, a), cut(inside, b)
            cross = ia != ib
            t = np.where(cross, va / np.where(cross, va - vb, 1), 0)
            others = [k for k in range(3) if k != axis]
            for i in (0, 1):
                for j in (0, 1):
                    k = [None] * 3
                    k[others[0]], k[others[1]] = i, j
                    c, w = cut(cross, k), cut(t, k)
                    total += c
                    near[..., axis] += np.where(c, w, 0)
                    near[..., others[0]] += c * i
                    near[..., others[1]] += c * j
        has = total > 0
        index = np.full(has.shape, -1)
        index[has] = np.arange(has.sum())
        cells = np.argwhere(has)
        verts = lo + (cells + near[has] / total[has][:, None]) * CELL
        faces = []
        for axis in range(3):
            a, b = (tuple((e if k == axis else None) for k in range(3)) for e in (0, 1))
            ia, ib = cut(inside, a), cut(inside, b)
            u, v = [k for k in range(3) if k != axis]
            for e in np.argwhere(ia != ib):
                q = []
                for i, j in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    c = e.copy()
                    c[u] -= i
                    c[v] -= j
                    q.append(int(index[tuple(c)]))
                # towards the open: the face looks back along the axis where the open is on its low side
                under = bool(ia[tuple(e)])
                faces.append((q[::-1] if under != (axis == 1) else q, axis, -1.0 if under else 1.0))
        groups, near_floor = {}, []
        for q, axis, side in faces:
            # Split along the diagonal that leaves both halves facing the open, as the whole does.
            halves = [((q[0], q[1], q[2]), (q[0], q[2], q[3])), ((q[0], q[1], q[3]), (q[1], q[2], q[3]))]
            ways = [[np.cross(verts[b] - verts[a], verts[c] - verts[a]) for a, b, c in two] for two in halves]
            best = max((0, 1), key=lambda k: min(side * n[axis] / (np.linalg.norm(n) + 1e-9) for n in ways[k]))
            for tri, n in zip(halves[best], ways[best]):
                long = np.linalg.norm(n)
                if long > 1e-7 and toe is not None and max(verts[i][2] for i in tri) < low:
                    near_floor.append((tri, n))
                elif long > 1e-7:
                    groups.setdefault(floor if n[2] / long > (0.5 if low is not None and max(verts[i][2] for i in tri) < low else 0.75) else walls, []).append((tri, n))
        whole = [t for tris in groups.values() for t, _ in tris] + [t for t, _ in near_floor]
        if near_floor:
            verts = self._toe(verts, near_floor, groups, floor, walls, toe)
        for m, tris in groups.items():
            own = sorted({i for t, _ in tris for i in t})
            to = {i: k for k, i in enumerate(own)}
            ways = iter([n for _, n in tris])
            self.m.add([tuple(verts[i]) for i in own], [tuple(to[i] for i in t) for t, _ in tris], m, smooth=True, hint=lambda q, ways=ways: Vector(next(ways)))
        self.shell = ([tuple(p) for p in verts], whole)
        return self

    @staticmethod
    def _toe(verts, tris, groups, floor, walls, toe):
        """Cuts the triangles low down along the line where the rock turns up out of the floor. No point of the shell moves."""
        up = np.zeros((len(verts), 3))
        for t, n in tris:
            for i in t:
                up[i] += n
        for part in groups.values():  # the rock above them pulls at their upper points too
            for t, n in part:
                for i in t:
                    up[i] += n
        f = up[:, 2] / (np.linalg.norm(up, axis=1) + 1e-9) - toe
        f = np.where(np.abs(f) < 0.02, 0.02, f)  # no slivers
        more, cuts = [], {}

        def cut(a, b):
            k = (min(a, b), max(a, b))
            if k not in cuts:
                t = f[k[0]] / (f[k[0]] - f[k[1]])
                more.append(verts[k[0]] + (verts[k[1]] - verts[k[0]]) * min(0.94, max(0.06, t)))
                cuts[k] = len(verts) + len(more) - 1
            return cuts[k]

        for tri, n in tris:
            on = [f[i] > 0 for i in tri]
            if all(on) or not any(on):
                groups.setdefault(floor if on[0] else walls, []).append((tri, n))
                continue
            k = next(k for k in range(3) if on[k] != on[k - 1] and on[k] != on[(k + 1) % 3])  # the one that is alone on its side
            a, b, c = tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]
            p, q = cut(a, b), cut(a, c)
            alone, others = (floor, walls) if f[a] > 0 else (walls, floor)
            groups.setdefault(alone, []).append(((a, p, q), n))
            groups.setdefault(others, []).extend([((p, b, c), n), ((p, c, q), n)])
        return np.concatenate([verts, np.array(more)]) if more else verts

    def _trodden(self, x, y, keep=1.5):
        """On a way somebody walks, or in the water."""
        p = Vector((x, y))
        for pts, _, _, _ in self.tunnels:
            for a, b in zip(pts, pts[1:]):
                a, d = a.to_2d(), (b - a).to_2d()
                if (p - a - d * max(0.0, min(1.0, (p - a).dot(d) / d.length_squared))).length < keep:
                    return True
        return any((p - Vector((q[0], q[1]))).length < q[3] for q in self.bowls)

    # -- what is in it ---------------------------------------------------------------------------------------

    def mouth(self, r, h, reach=9.0, back=-1.6):
        """The way out at the origin: daylight over the whole end of the passage. `back`: how far outside the light stands. Within the passage it is
        so near the rock that the first wall burns white."""
        sky = P.flat('#cfdbe0', name=SKY)
        y = 0.35
        self.m.add([(-r - 1, y, -0.3), (r + 1, y, -0.3), (r + 1, y, h + 1.2), (-r - 1, y, h + 1.2)], [(0, 1, 2, 3)], sky, smooth=False, hint=(0, 1, 0))
        self.light(0, -back, h * 0.55, reach, day=True)
        self.cols.append([-r - 1, -0.6, -0.5, r + 1, 0.4, h + 2])
        M = Matrix.Identity(4)
        self.spot('arrive', M, 0, 4.2, 180)
        self.spot('leave', M, 0, 1.7, 0)

    def foot(self, y0, y1, r):
        """Loose stones where the wall of a passage meets its floor, from `y0` to `y1`: carved in cells, the floor ends there in ragged corners."""
        rnd, rock = random.Random(self.seed + 77), C._rockmat()  # dice of its own: all that was here lies where it lay
        for s in (-1, 1):
            y = y0
            while y < y1:
                x, z = next(((a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) for pts, _, _, _ in self.tunnels for a, b in zip(pts, pts[1:])
                             if a.y <= y <= b.y and b.y > a.y for t in ((y - a.y) / (b.y - a.y),)), (0, 0))
                size = rnd.uniform(0.13, 0.3)
                w = self.reach((x, y, z + 0.25), (s, 0, 0), r + 2.5)
                C._rock(self.m, rnd, (w.x - s * size * 0.35, y, z + size * 0.12), (size * 1.25, size * 1.1, size * 0.7), rock)
                y += size * rnd.uniform(1.5, 2.1)

    def daylight(self, i=0, reach=13.0):
        """The sky at the top of a shaft, and the light that falls from it."""
        x, y, z0, z1, r = self.shafts[i]
        ring = [(x + (r + 0.9) * math.cos(a), y + (r + 0.9) * math.sin(a), z1 - 0.5) for a in (k * math.pi / 6 for k in range(12))]
        self.m.add(ring, [tuple(range(12))], P.flat('#cfdbe0', name=SKY), smooth=False, hint=(0, 0, -1))
        self.light(x, y, z0 + (z1 - z0) * 0.25, reach, day=True)

    def crack(self, x, y, z, reach=7.0, r=0.42, up=5.0):
        """A split in the roof over the first steps, and the daylight that comes down it. `z`: the floor there. To be cut before `carve`;
        returns what hangs the light in it, for after."""
        self.shaft(x, y, z + 1.9, z + up, r)
        i = len(self.shafts) - 1

        def lit():
            self.daylight(i, reach)
            self.lights[-1]['z'] = z + 2.15  # under the split, or the roof keeps it
        return lit

    def water(self, i=0, down=0.22):
        """Still water in a hollow: a sheet that runs into the rock all round."""
        x, y, z, r, depth = self.bowls[i]
        n = 20
        ring = [(x + r * 1.02 * math.cos(2 * math.pi * k / n), y + r * 1.02 * math.sin(2 * math.pi * k / n), z - down) for k in range(n)]
        self.m.add(ring, [tuple(range(n))], mat('pondWater'), smooth=False, hint=(0, 0, 1))

    def spikes(self, n, where, size=1.0, up=0.45):
        """Dripstone: it hangs from the roof, and some has grown up to meet it. `where`: (x, y, floor, how far about)."""
        rock = C._rockmat()
        x0, y0, z, far = where
        for _ in range(n):
            a, d = self.rnd.uniform(0, 6.28), far * math.sqrt(self.rnd.random())
            x, y = x0 + d * math.cos(a), y0 + d * math.sin(a)
            if not self.open(x, y, z + 1.0):
                continue
            top, s = self.roof(x, y, z), size * self.rnd.uniform(0.6, 1.5)
            if top - z < 3.2:
                continue
            ln = min(s * self.rnd.uniform(0.9, 1.7), (top - z) - 2.4)
            self.m.lathe([(0.24 * s, 0.4), (0.15 * s, -0.25 * ln), (0.07 * s, -0.7 * ln), (0, -ln)], rock, n=6, smooth=False, M=Matrix.Translation((x, y, top)))
            if self.rnd.random() < up and d > far * 0.55 and not self._trodden(x, y):
                g = ln * 0.55
                self.m.lathe([(0, g), (0.1 * s, g * 0.7), (0.24 * s, g * 0.15), (0.34 * s, -0.3)], rock, n=6, smooth=False, M=Matrix.Translation((x, y, z)))
                self.cols.append([x - 0.22 * s, y - 0.22 * s, z, x + 0.22 * s, y + 0.22 * s, z + g])

    def rubble(self, spots, size=0.5):
        for x, y, z in spots:
            for _ in range(4):
                s = size * self.rnd.uniform(0.4, 1.1)
                C._rock(self.m, self.rnd, (x + self.rnd.uniform(-0.7, 0.7) * size * 2, y + self.rnd.uniform(-0.7, 0.7) * size * 2, z + s * 0.3), (s, s * 0.85, s * 0.75), C._rockmat())
            self.cols.append([x - size, y - size, z, x + size, y + size, z + size * 0.8])

    def vein(self, at, towards, look, seam, n=26, wide=1.5):
        """A seam of ore across a face of rock, and the place to stand to work it."""
        p = self.reach((at[0], at[1], at[2] + 1.25), (*towards, 0))
        d = Vector((*towards, 0)).normalized()
        side = Vector((-d.y, d.x, 0))
        for k in range(n):
            t = self.rnd.uniform(-1, 1)
            z = at[2] + 1.35 + t * 0.55 + self.rnd.uniform(-0.28, 0.28)
            q = self.reach(Vector((p.x, p.y, z)) - d * 1.2 + side * t * wide, d, 4.0)
            s = self.rnd.choice((0.1, 0.13, 0.17, 0.24, 0.34)) * (1.15 - abs(t) * 0.4)
            C._rock(self.m, self.rnd, tuple(q + d * s * 0.45), (s * self.rnd.uniform(1.1, 2.0), s * 0.9, s * self.rnd.uniform(0.6, 1.1)), seam)
        stand = p - d * 1.15
        lamp = stand + side * 0.95 - d * 0.15  # set down on the floor by whoever works the seam
        P.lantern(self.m, (lamp.x, lamp.y, at[2] + 0.62), r=0.16, paper=kits.LANTERN_CREAM)
        self.light(lamp.x, lamp.y, at[2] + 0.95, 6.0)
        self.spot('ore', Matrix.Identity(4), stand.x, stand.y, math.degrees(math.atan2(d.x, -d.y)), z=at[2], look=look)

    def sets(self, pts, r, h, every=3.0, light=3, ends=True, first=0):
        """A gallery's timbers: two posts and a cap every few metres, boards over them, a lantern on every `light`th, from the `first` on."""
        wood, run, k = P.timber(P.WOOD_DARK), 0.0, 0
        for a, b in zip(pts, pts[1:]):
            a, b = Vector(a), Vector(b)
            d = b - a
            flat = Vector((d.x, d.y, 0))
            face = math.degrees(math.atan2(-d.x, d.y))
            n = max(1, round(flat.length / every))
            for i in range(n + (1 if ends else 0)):
                p = a + d * (i / n)
                M = Matrix.Translation(p) @ kit.rot_z(face)
                if self.frame:
                    self.frame(self, M, r, h, k)
                for s in () if self.frame else (-1, 1):
                    x = s * (r - 0.16)
                    self.m.box((x - 0.12, -0.12, -0.3), (x + 0.12, 0.12, h), wood['Z'], M=M, skip=('bottom',))
                    self.m.strut(M @ Vector((x, 0, h - 0.6)), M @ Vector((x - s * 0.55, 0, h)), 0.11, 0.11, wood['X'])
                    self.solid(M, (x - 0.14, -0.14, 0), (x + 0.14, 0.14, h))
                if not self.frame:
                    self.m.box((-r - 0.05, -0.14, h), (r + 0.05, 0.14, h + 0.26), wood['X'], M=M)
                for x in () if self.frame else (-0.95, -0.3, 0.35, 1.0):
                    w = self.rnd.uniform(0.2, 0.28)
                    self.m.box((x - w, -0.9, h + 0.26), (x + w, 0.9, h + 0.31), P.timber(P.WOOD)['Y'], M=M)
                if k >= first and (k - first) % light == 0:
                    side = 1 if (k - first) % (2 * light) else -1
                    q = M @ Vector((side * (r - 0.55), -0.05, h - 0.32))  # under the cap, or its cord ends beside it
                    P.lantern(self.m, tuple(q), r=0.17, paper=kits.LANTERN_CREAM)
                    P.pole(self.m, tuple(q), (q.x, q.y, p.z + h + 0.04), 0.012, wood['Z'], n=4)
                    self.light(q.x, q.y, q.z - 0.15, 8.5)
                k += 1

    def track(self, pts):
        """Sleepers and two thin iron rails."""
        iron, wood = mat('hoopIron'), P.timber('#5a4632')
        for a, b in zip(pts, pts[1:]):
            a, b = Vector(a), Vector(b)
            d = b - a
            flat = math.hypot(d.x, d.y)
            M = Matrix.Translation(a) @ kit.rot_z(math.degrees(math.atan2(-d.x, d.y)))
            slope = d.z / flat
            for k in range(int(flat / 0.75) + 1):
                y = k * 0.75
                self.m.box((-0.6, y - 0.09, y * slope - 0.05), (0.6, y + 0.09, y * slope + 0.05), wood['X'], M=M, skip=('bottom',))
            for s in (-1, 1):
                p, q = M @ Vector((s * 0.42, -0.1, 0.1)), M @ Vector((s * 0.42, flat + 0.1, flat * slope + 0.1))
                self.m.strut(p, q, 0.06, 0.07, iron)

    def cart(self, x, y, z, face):
        """A mine cart (country.py draws it along x)."""
        M = Matrix.Translation((x, y, z + 0.09)) @ kit.rot_z(face)
        before = len(self.m.bm.verts)
        C._cart(self.m, {'seed': self.rnd.randrange(999)})
        self._move(before, M)
        self.solid(M, (-0.8, -0.55, 0), (0.8, 0.55, 1.05))

    def heap(self, x, y, z, w=2.2):
        before = len(self.m.bm.verts)
        C._ore(self.m, {'seed': self.rnd.randrange(999), 'w': w})
        self._move(before, Matrix.Translation((x, y, z)))
        self.cols.append([x - w * 0.36, y - w * 0.36, z, x + w * 0.36, y + w * 0.36, z + 0.6])

    def _move(self, before, M):
        self.m.bm.verts.ensure_lookup_table()
        for v in list(self.m.bm.verts)[before:]:
            v.co = M @ v.co

    def hang(self, x, y, z, reach=9.0, paper=None, low=2.75):
        """A lantern on a cord from the roof."""
        top = self.roof(x, y, z)
        P.lantern(self.m, (x, y, z + low), r=0.2, paper=paper or kits.LANTERN_CREAM)
        P.pole(self.m, (x, y, z + low - 0.02), (x, y, top + 0.2), 0.012, P.timber(P.WOOD_DARK)['Z'], n=4)
        self.light(x, y, z + low - 0.2, reach)


# -- the Azure Foothills' ------------------------------------------------------------------------------------

def mine(c):
    """The mining village's workings: an adit to a hall with a hoist, copper to the west, iron down the incline to the
    east, and under them, round by a flooded drift, the old level where spirit jade still shows."""
    adit = [(0, 0, 0), (0, 22, 0)]
    west = [(0, 27, 0), (-13, 30, 0.6), (-21, 38, 1.2)]
    east = [(0, 27, 0), (12, 26, -0.6), (25, 33, -4.2)]
    under = [(25, 33, -4.2), (23, 45, -6.0), (10, 51, -6.4)]
    back = [(10, 51, -6.4), (0, 45, -3.6), (0, 32, 0)]
    for way in (adit, west, east, under, back):
        c.tunnel(way, 1.95, 2.95, 5)
    c.chamber((0, 28, 0), 6.6, 6.4)
    c.chamber((-23, 40, 1.2), 4.6, 4.2)
    c.chamber((27, 35, -4.2), 5.2, 4.6)
    c.chamber((9, 52.5, -6.4), 5.4, 5.0)
    c.bowl(4.6, 55.4, -6.4, 3.0, 0.9)
    c.carve(P.flat('#3a322a', name='mineFloor'), mat('caveDark1'))
    c.mouth(1.95, 2.95)
    c.water(0)
    g, h = 1.72, 2.5
    c.sets([(0, 2.6, 0), (0, 21, 0)], g, h, light=2, first=1)  # none on the first: it would hang before the eye of whoever comes in
    c.sets([(-7.0, 28.6, 0.32), (-13, 30, 0.6), (-19.2, 36.2, 1.1)], g, h)
    c.sets([(7.0, 26.4, -0.35), (12, 26, -0.6), (22.2, 31.5, -3.45)], g, h)
    c.sets([(24.2, 38.5, -5.0), (23, 45, -6.0), (14.6, 48.9, -6.25)], g, h, light=2)
    c.sets([(5.2, 48.1, -5.1), (0, 45, -3.6), (0, 35, -0.85)], g, h)
    c.track([(0, 1.2, 0.02), (0, 27.5, 0.02)])
    c.track([(0, 27.5, 0.02), (12, 26, -0.58), (24, 32.4, -3.9)])
    c.track([(0, 27.5, 0.02), (-13, 30, 0.62), (-20, 37, 1.15), (-22.2, 39.2, 1.2)])
    c.cart(0, 24.6, 0, 90)
    c.cart(24.6, 32.7, -4.15, 33)  # where the rails end, clear of the galleries
    c.cart(-22.0, 39.0, 1.2, -45)
    # The hoist in the hall: a windlass over a boarded shaft.
    wood, dark = P.timber(P.WOOD), P.timber(P.WOOD_DARK)
    H = c.at(-3.2, 31.2, 0, 20)
    c.m.box((-1.1, -1.1, -0.1), (1.1, 1.1, 0.16), wood['X'], M=H)
    for s in (-1, 1):
        for y in (-0.9, 0.9):
            c.m.strut(H @ Vector((s * 1.15, y, 0)), H @ Vector((s * 1.15, 0, 2.5)), 0.16, 0.16, dark['Z'])
    P.pole(c.m, tuple(H @ Vector((-1.6, 0, 2.5))), tuple(H @ Vector((1.6, 0, 2.5))), 0.11, dark['X'], n=8)
    P.pole(c.m, tuple(H @ Vector((0, 0, 0.1))), tuple(H @ Vector((0, 0, 2.5))), 0.03, mat('flat8a7a4a'), n=5)
    c.solid(H, (-1.3, -1.1, 0), (1.3, 1.1, 2.4))
    chest(c, c.at(4.6, 31.6, 0, -30))
    P.barrel(c.m, wood['Z'], mat('hoopIron'), M=Matrix.Translation((5.0, 24.6, 0)))
    P.barrel(c.m, wood['Z'], mat('hoopIron'), M=Matrix.Translation((4.2, 24.0, 0)))
    c.cols.append([3.8, 23.6, 0, 5.4, 25.0, 0.95])
    c.hang(1.6, 28.4, 0, 12, low=2.9)
    c.hang(-22.6, 40.2, 1.2, 10)
    c.hang(26.6, 35.2, -4.2, 10)
    c.heap(3.6, 30.8, 0)
    c.heap(-25.2, 37.6, 1.2, 1.8)
    c.heap(29.4, 32.4, -4.2, 1.8)
    copper, iron, jade = mat('flatc27a3a'), mat('jar8a3a2a'), P.flat('#63b394', name='jadeVein')
    c.vein((-23, 40, 1.2), (-0.7, 0.7), 'copper', copper)
    c.vein((-23, 40, 1.2), (0.3, 1), 'copper', copper)
    c.vein((27, 35, -4.2), (1, 0.15), 'iron', iron)
    c.vein((27, 35, -4.2), (0.5, 1), 'iron', iron)
    c.vein((9, 52.5, -6.4), (0.45, 1), 'jade', jade, n=18, wide=1.1)
    c.light(6.2, 55.4, -4.7, 7)
    c.rubble([(12.4, 55.2, -6.4), (30.2, 37.8, -4.2), (-20.2, 43.0, 1.2), (-4.9, 25.4, 0)], 0.55)
    c.spikes(7, (9, 52.5, -6.4, 4.2), 0.8)
    for x, y, z, f, look in ((-2.2, 26.0, 0, 120, 'miner'), (2.5, 32.4, 0, 160, 'miner'), (-21.4, 41.9, 1.2, 215, 'miner'), (28.6, 36.6, -4.2, 120, 'miner')):
        c.spot('stand', Matrix.Identity(4), x, y, f, z=z, look=look)


def spring(c):
    """Behind the fall at the lake's outlet: a dripping passage to a hall with a pool under a chimney of daylight, and
    stepping stones over it to the alcove where the dew lotus grows."""
    c.tunnel([(0, 0, 0), (0.6, 8, 0), (-2.2, 15, -0.5), (0, 21, -0.8)], 1.75, 2.9)
    c.chamber((0, 28, -0.8), 8.2, 7.4)
    c.chamber((7.4, 37.0, -0.6), 3.4, 3.6)
    c.tunnel([(0, 28, -0.8), (7.4, 37.0, -0.6)], 3.0, 4.2)
    c.bowl(2.6, 31.4, -0.8, 5.2, 1.0)
    c.shaft(2.4, 31.0, 4.0, 15.0, 1.5)
    c.pillar(-5.0, 30.6, 0.75)
    c.carve(mat('caveFloor'), C._rockmat())
    c.mouth(1.75, 2.9, 12.0, 2.2)
    c.foot(0.6, 9.0, 1.75)
    c.daylight(0, 17)
    c.water(0)
    c.spikes(16, (0, 27.5, -0.8, 7.0), 1.3)
    c.spikes(6, (-1.6, 15, -0.5, 4.0), 0.8, up=0)
    stone = C._rockmat()
    a, b = Vector((-1.6, 28.6, 0)), Vector((6.0, 35.4, 0))
    n = 8
    for k in range(n):  # stones over the water
        p = a.lerp(b, (k + 0.5) / n) + Vector((c.rnd.uniform(-0.12, 0.12), c.rnd.uniform(-0.12, 0.12), 0))
        c.m.lathe([(0.66, -1.9), (0.62, -0.9), (0.5, -0.82), (0, -0.8)], stone, n=8, smooth=False, M=Matrix.Translation(p) @ kit.rot_z(k * 37))
        c.cols.append([p.x - 0.52, p.y - 0.52, -1.9, p.x + 0.52, p.y + 0.52, -0.8])
    # The shrine somebody keeps, by the near shore.
    S = c.at(-4.6, 24.2, -0.8, -55)
    c.m.box((-0.7, -0.4, 0), (0.7, 0.5, 0.5), mat('stone8e877a_1.0_0.5_0'), M=S, skip=('bottom',))
    c.m.box((-0.28, 0.0, 0.5), (0.28, 0.25, 1.2), mat('kitTablet'), M=S)
    c.solid(S, (-0.75, -0.45, 0), (0.75, 0.55, 1.1))
    for s in (-1, 1):
        c.m.lathe([(0, 0), (0.07, 0), (0.06, 0.16), (0, 0.16)], mat('jarLida83a2a'), n=7, M=S @ Matrix.Translation((s * 0.45, -0.2, 0.5)))
    c.m.lathe([(0.45, 0.02), (0.45, 0.13), (0, 0.15)], mat('straw'), n=14, M=c.at(-2.9, 27.2, -0.8))
    c.spot('meditate', Matrix.Identity(4), -2.9, 27.2, 130, z=-0.68)
    c.hang(-4.0, 24.9, -0.8, 8)
    c.hang(0.2, 8.6, 0, 7)
    c.light(7.4, 37.4, 1.4, 8)
    # Dew lotus round the alcove's edge, and leaves on the pool.
    for k in range(9):
        t = k * 0.7 + 0.3
        x, y = 7.4 + 2.3 * math.cos(t), 37.2 + 2.1 * math.sin(t)
        if c.open(x, y, 0.2):
            lotus(c, x, y, -0.6)
    for k in range(7):
        t = k * 0.9
        x, y = 2.9 + 3.4 * math.cos(t) * c.rnd.uniform(0.5, 1), 31.6 + 3.4 * math.sin(t) * c.rnd.uniform(0.5, 1)
        c.m.lathe([(0.3, 0.0), (0.16, 0.015), (0, 0.0)], mat('flat5f7a3f'), n=9, M=Matrix.Translation((x, y, -1.0)), smooth=False, hint=(0, 0, 1))
    c.spot('herb', Matrix.Identity(4), 7.6, 37.6, 180, z=-0.6, look='dewLotus')
    c.spot('pool', Matrix.Identity(4), -0.9, 33.6, 90, z=-0.8, look='cavefish')
    c.rubble([(5.6, 23.4, -0.8), (-6.4, 27.0, -0.8)], 0.6)


def lotus(c, x, y, z):
    """A dew lotus growing out of wet stone: round leaves and one pale flower that holds its own light."""
    leaf = mat('flat5f7a3f')
    for k in range(4):
        a, d = k * 1.6 + x, 0.2 + 0.07 * k
        M = Matrix.Translation((x + d * math.cos(a), y + d * math.sin(a), z + 0.1 + 0.05 * k))
        c.m.lathe([(0.2, 0.03), (0.1, 0.0), (0, 0.01)], leaf, n=8, M=M, smooth=False, hint=(0, 0, 1))
    P.pole(c.m, (x, y, z), (x, y, z + 0.36), 0.014, leaf, n=4)
    for k in range(6):
        a = k * math.pi / 3
        t = Vector((math.cos(a), math.sin(a), 0))
        s = Vector((-t.y, t.x, 0))
        o = Vector((x, y, z + 0.36))
        tip = o + t * 0.13 + Vector((0, 0, 0.12))
        gathering.sheet(c.m, [o, o + t * 0.08 + s * 0.045 + Vector((0, 0, 0.05)), tip, o + t * 0.08 - s * 0.045 + Vector((0, 0, 0.05))], [(0, 1, 2, 3)], mat('lanternPapere8d9b4'))


def longbone(m, a, b, r, bone):
    """A bone from `a` to `b`: a thin shaft with two knuckles at each end."""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    side = Vector((-d.y, d.x, 0)) * r * 0.75
    P.pole(m, tuple(a), tuple(b), r * 0.72, bone, n=5)
    for end in (a, b):
        for s in (-1, 1):
            P.ball(m, tuple(end + side * s), r * 1.15, bone, n=5, rings=3)


def skull(m, x, y, z, bone, dark):
    """A deer's or an ox's: a brow, a long muzzle, dark sockets, horns that curve."""
    P.ball(m, (x, y, z), 0.16, bone, n=8, rings=5, squash=(1, 1.15, 0.85))
    m.tube([((x, y - 0.08, z - 0.01), 0.125), ((x, y - 0.28, z - 0.05), 0.085), ((x, y - 0.44, z - 0.08), 0.06)], bone, n=7, cap_end=True)
    for s in (-1, 1):
        P.ball(m, (x + s * 0.105, y - 0.13, z + 0.035), 0.042, dark, n=6, rings=3)
        m.tube([((x + s * 0.09, y + 0.04, z + 0.08), 0.035), ((x + s * 0.27, y + 0.08, z + 0.15), 0.028), ((x + s * 0.36, y + 0.02, z + 0.34), 0.01)], bone, n=5, cap_end=True)


def nest(m, x, y, z, r, seed):
    """Where a great wolf sleeps: old straw and brushwood trodden into a hollow with a thick, untidy rim."""
    rnd, n = random.Random(seed), 17
    straw, dry = mat('strawOld'), mat('straw')
    out = [rnd.uniform(0.86, 1.13) for _ in range(n)]
    v = []
    for part, h, wild in ((1.0, -0.04, 0), (0.93, 0.2, 0.05), (0.8, 0.36, 0.09), (0.62, 0.22, 0.05), (0.36, 0.1, 0.03)):
        v += [(x + r * part * out[k] * math.cos(2 * math.pi * k / n), y + r * part * out[k] * math.sin(2 * math.pi * k / n), z + h + rnd.uniform(-wild, wild)) for k in range(n)]
    v.append((x, y, z + 0.08))
    f = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(4) for k in range(n)] + [(4 * n + k, 4 * n + (k + 1) % n, 5 * n) for k in range(n)]
    m.add(v, f, straw, smooth=False, hint=(0, 0, 1))
    for k in range(int(46 * r)):  # stalks and twigs, laid round and sticking out
        a, d = rnd.uniform(0, 6.28), r * rnd.uniform(0.5, 1.05)
        p = Vector((x + d * math.cos(a), y + d * math.sin(a), z + 0.3 - 0.22 * max(0.0, d / r - 0.82) / 0.23 + rnd.uniform(-0.03, 0.08)))
        b, long_ = a + math.pi / 2 + rnd.uniform(-0.7, 0.7), rnd.uniform(0.18, 0.42)
        q = Vector((math.cos(b), math.sin(b), rnd.uniform(-0.12, 0.3))) * long_
        twig = k % 5 == 0
        m.strut(tuple(p - q), tuple(p + q), 0.03 if twig else 0.016, 0.022 if twig else 0.012, P.timber(P.WOOD_DARK)['X'] if twig else dry if k % 2 else straw)
    for k in range(int(75 * r)):  # chaff over all of it
        a, d, b = rnd.uniform(0, 6.28), r * math.sqrt(rnd.uniform(0.0, 0.95)), rnd.uniform(0, 6.28)
        u = d / r
        top = 0.12 + 0.2 * max(0.0, u - 0.36) / 0.44 if u < 0.8 else 0.34 - 0.2 * (u - 0.8) / 0.2
        p, q = Vector((x + d * math.cos(a), y + d * math.sin(a), z + top + 0.05)), Vector((math.cos(b), math.sin(b), rnd.uniform(-0.1, 0.2))) * rnd.uniform(0.14, 0.32)
        side = Vector((-math.sin(b), math.cos(b), 0)) * 0.014
        m.add([tuple(p - q - side), tuple(p - q + side), tuple(p + q)], [(0, 1, 2)], dry if k % 3 else straw, hint=(0, 0, 1))


def den(c):
    """Behind the crag by Twin Falls: a low run the great wolves keep, two side hollows, and the den with its nest under
    a crack of moonlight."""
    c.tunnel([(0, 0, 0), (-1.2, 7, 0.2), (2.4, 13, 0.7), (1.0, 20, 0.4)], 1.7, 2.6)
    c.tunnel([(2.4, 13, 0.7), (8.0, 15.5, 0.9)], 1.4, 2.2)
    c.chamber((9.2, 16.2, 0.9), 2.6, 2.6)
    c.chamber((0, 27, 0.2), 7.4, 6.0)
    c.tunnel([(0, 27, 0.2), (-9.5, 30.5, 0.9)], 1.6, 2.5)
    c.chamber((-10.5, 31, 0.9), 2.8, 2.7)
    c.shaft(1.8, 29.6, 3.5, 13.0, 1.0)
    c.pillar(3.9, 23.8, 0.8)
    lit = c.crack(-0.85, 5.6, 0.16)
    c.carve(mat('caveFloor'), C._rockmat())
    c.mouth(1.7, 2.6, 12.0, 2.2)
    c.foot(0.6, 10.0, 1.7)
    c.daylight(0, 15)
    lit()
    bone = mat('flatd8cdb2')
    for x, y, z, r in ((1.4, 30.6, 0.2, 2.1), (-10.6, 31.4, 0.9, 1.4), (9.6, 16.4, 0.9, 1.3)):
        nest(c.m, x, y, z, r, round(r * 100))
        c.light(x, y - 1.5, z + 2.1, 7)
    for _ in range(46):
        a, d = c.rnd.uniform(0, 6.28), 6.2 * math.sqrt(c.rnd.random())
        x, y, ln, b = d * math.cos(a), 26.6 + d * math.sin(a), c.rnd.uniform(0.2, 0.6), c.rnd.uniform(0, 6.28)
        if c.open(x, y, 0.7):
            longbone(c.m, (x, y, 0.26), (x + ln * math.cos(b), y + ln * math.sin(b), 0.27 + c.rnd.uniform(0, 0.06)), 0.032, bone)
    for x, y in ((-3.6, 25.0), (4.6, 28.8), (-1.2, 31.6)):  # skulls of deer and ox
        skull(c.m, x, y, 0.34, bone, mat('hoopIron'))
    c.light(0.4, 12.4, 2.2, 6)
    c.light(0, 24.5, 3.2, 9)
    c.spikes(9, (0, 27, 0.2, 6.4), 1.1)
    c.rubble([(-5.2, 22.8, 0.2), (5.6, 31.0, 0.2), (-1.6, 9.4, 0.3)], 0.7)
    I = Matrix.Identity(4)
    for x, y, z, f, look in ((1.4, 29.6, 0.3, 0, 'den'), (-9.6, 30.6, 0.95, 100, 'wolf'), (8.6, 15.8, 0.95, -80, 'wolf'), (-3.2, 27.4, 0.25, 20, 'wolf')):
        c.spot('lair', I, x, y, f, z=z, look=look)


def hermit(c):
    """What lies behind the hermit's cave: a short stair of worn rock to a round cell under an opening in the hill. A bowl,
    a mat, and a cup of tea still half full."""
    c.tunnel([(0, 0, 0), (0.8, 6, 0.4), (-1.0, 12, 1.4), (0, 16, 1.6)], 1.55, 2.6)
    c.chamber((0, 21.5, 1.6), 5.0, 5.2)
    c.chamber((-6.2, 23.2, 1.6), 2.2, 2.6)
    c.tunnel([(0, 21.5, 1.6), (-6.2, 23.2, 1.6)], 1.3, 2.4)
    c.shaft(0.4, 22.4, 4.5, 13.0, 1.5)
    c.bowl(3.1, 24.4, 1.6, 1.5, 0.6)
    lit = c.crack(0.6, 5.4, 0.36)
    c.carve(mat('caveFloor'), C._rockmat(), 0.95, toe=0.6)  # its wall comes in low over the floor by the mouth: a pale slab of it otherwise
    c.mouth(1.55, 2.6, 12.0, 2.2)
    c.foot(0.6, 9.0, 1.55)
    c.daylight(0, 13)
    lit()
    dice = random.Random(41)
    for x, y, z, s in ((1.55, 1.3, 0.2, 0.3), (1.7, 1.95, 0.26, 0.38), (1.72, 2.6, 0.28, 0.27), (1.3, 1.7, 0.15, 0.13), (1.62, 4.3, 0.36, 0.26)):  # and fallen stones along it
        C._rock(c.m, dice, (x, y, z), (s, s * 1.1, s * 0.75), C._rockmat())
    c.water(0, 0.16)
    stone = mat('stone8e877a_1.0_0.5_0')
    z = 1.6
    c.m.lathe([(1.25, -0.3), (1.25, 0.2), (1.15, 0.26), (0, 0.26)], stone, n=18, smooth=False, M=Matrix.Translation((0.3, 22.2, z)))
    c.cols.append([-0.75, 21.15, z - 0.2, 1.35, 23.25, z + 0.26])
    c.m.lathe([(0.48, 0.26), (0.48, 0.34), (0, 0.36)], mat('straw'), n=16, M=Matrix.Translation((0.3, 22.2, z)))
    c.spot('meditate', Matrix.Identity(4), 0.3, 22.2, 0, z=z + 0.35)
    # The bowl and the cup, on a flat stone before the mat.
    c.m.box((-0.62, 20.3, z - 0.1), (0.12, 20.75, z + 0.2), stone, skip=('bottom',))
    c.cols.append([-0.65, 20.28, z, 0.15, 20.78, z + 0.2])
    for x, r in ((-0.42, 0.12), (-0.08, 0.06)):
        c.m.lathe([(r * 0.5, 0.2), (r, 0.2 + r * 0.8), (r * 0.9, 0.2 + r * 0.8), (r * 0.45, 0.22)], mat('jar3f4a52'), n=12, M=Matrix.Translation((x, 20.52, z)))
        c.m.lathe([(r * 0.8, 0.2 + r * 0.55), (0, 0.2 + r * 0.55)], mat('jar7a6a4a'), n=10, M=Matrix.Translation((x, 20.52, z)), hint=(0, 0, 1))
    for k in range(5):  # scrolls in a niche
        P.pole(c.m, (-6.9 + 0.2 * k, 24.6, z + 0.08), (-6.9 + 0.2 * k, 24.1, z + 0.08), 0.07, mat('scroll'), n=7)
    chest(c, c.at(-7.0, 22.4, z, 80))
    c.light(-6.0, 23.0, z + 1.8, 6)
    c.light(-0.2, 11, 3.0, 6)
    c.spikes(5, (0, 21.5, z, 4.2), 0.7)
    for k in range(5):
        a = 0.6 + k * 0.5
        if c.open(3.1 + 1.7 * math.cos(a), 24.4 + 1.7 * math.sin(a), z + 0.6):
            lotus(c, 3.1 + 1.7 * math.cos(a), 24.4 + 1.7 * math.sin(a), z)


PLANS = {'mine': mine, 'spring': spring, 'den': den, 'hermit': hermit}


def variants():
    return [('cavern', 'cavern' + p[0].upper() + p[1:], 10.0, 10.0, 1, 0, {'cavern': p}) for p in PLANS]


def cavern(spec, lod=0):
    c = Cavern(spec['name'], spec['seed'], rough=spec.get('rough', 0.2 if spec['cavern'] == 'mine' else 0.5))
    PLANS[spec['cavern']](c)
    boxes = [dict(zip(('x0', 'y0', 'z0', 'x1', 'y1', 'z1'), b)) for b in c.cols]
    spec['shell'] = c.shell  # build.py sends it along for Unity to stand on
    return c.m, {'boxes': boxes, 'spots': c.spots, 'lights': c.lights, 'use': spec['cavern']}
