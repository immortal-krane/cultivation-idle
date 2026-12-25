"""The bench the later small sets are made on (housetrade, housework, househall, houseyard, waterthings, spotthings, marshworks, underworks, dustthings, farthings, junglethings):
each piece is one short function with a `Piece` to build on, and its far models are made from its near one.

  @piece('whetstone', 1.0, 0.7)
  def _(p): p.w(lo, hi) ...

Fronts to -Y, metres, z 0 the floor or the ground. The origin is the middle of the piece on the plan, also where it stands against a wall:
its back is then at +d/2, as the houses' dealer reckons (unity Editor/HouseDeal.cs). `wall=True`: it hangs, its origin on the wall.
Further off (LOD1, LOD2) round things have fewer sides and small parts are left out: only what is small to look at beside the whole piece (so a
table keeps its legs and a statue its head), and never more than a tenth of the surface at LOD1 and a quarter at LOD2 (so a row of cups never
vanishes as a whole).
"""
import math
import random

from mathutils import Matrix, Vector

import hotworks as HW
import kit
import landmarks as L
import parts as P
import twolands as TL
from twolands import BLUE, CANE, CLAY, DARK, EARTH, IRON, MID, OLD, PALE, ROPE, T, cloth, dot, point, slack, tilt, turned, water, wood
from wildsouth import flat

__all__ = ['math', 'Matrix', 'Vector', 'HW', 'kit', 'P', 'TL', 'BLUE', 'CANE', 'CLAY', 'DARK', 'EARTH', 'IRON', 'MID', 'OLD', 'PALE', 'ROPE', 'T',
           'cloth', 'dot', 'slack', 'tilt', 'water', 'wood', 'flat', 'pieces', 'RED', 'INK', 'PAPER', 'STONE', 'GREY', 'SNOW', 'LAMP', 'BRONZE']
RED, INK, PAPER, LAMP = '#a8322a', '#3a3430', '#e2d8bf', '#f0c070'
STONE, GREY, SNOW, BRONZE = '#8d8a80', '#77756c', '#e8ecee', '#8a6a3a'
SIDES, LEFT_OUT, SMALL = (1.0, 0.62, 0.42), (0.0, 0.10, 0.25), (0.0, 0.055, 0.10)


class Far(kit.Model):
    """A model that knows how far off it is seen from."""

    def __init__(self, name, lod):
        super().__init__(name)
        self.lod, self.parts = lod, []

    def add(self, *a, **k):
        new = super().add(*a, **k)
        self.parts.append(new)
        return new

    def lathe(self, profile, mat, n=12, **k):
        return super().lathe(profile, mat, n=n if self.lod == 0 or n <= 4 else max(5 - (self.lod == 2), round(n * SIDES[self.lod])), **k)

    def tube(self, stations, mat, n=6, **k):
        if self.lod and len(stations) > 5:  # a rope keeps its ends and its bend
            stations = [stations[round(i * (len(stations) - 1) / (6 - 2 * self.lod))] for i in range(7 - 2 * self.lod)]
        return super().tube(stations, mat, n=n if self.lod == 0 else max(3, round(n * SIDES[self.lod])), **k)

    def finish(self, collection_name=None):
        if self.lod:
            def span(at):
                return sorted((max(v[k] for v in at) - min(v[k] for v in at) for k in range(3)), reverse=True)

            def seen(q):  # how large it looks: the middle of its two longer sides, against the whole
                s = span([v.co for f in q for v in f.verts]) if q else (0, 0)
                return math.sqrt(s[0] * s[1]) / whole
            whole = span([v.co for v in self.bm.verts])[0]
            sized = sorted(((sum(f.calc_area() for f in q), i) for i, q in enumerate(self.parts)), key=lambda t: t[0])
            spare = sum(a for a, _ in sized) * LEFT_OUT[self.lod]
            gone = []
            for area, i in sized[:-1]:
                if seen(self.parts[i]) > SMALL[self.lod]:
                    continue
                spare -= area
                if spare < 0:
                    break
                gone += self.parts[i]
            for f in gone:
                self.bm.faces.remove(f)
        self.parts = []
        return super().finish(collection_name)


class Piece:
    def __init__(self, spec, lod):
        self.m, self.rnd, self.cols, self.points, self.lod, self.spec = Far(L._name(spec, lod), lod), random.Random(spec['seed']), [], [], lod, spec
        self.w2, self.d2 = spec['w'] / 2, spec['d'] / 2

    # .. boxes: of timber, its grain along the longest side; of anything; and with a box that stops one
    def w(self, lo, hi, hexcol=MID, M=None, stop=False, skip=()):
        a, b = turned(M, lo, hi) if M else (lo, hi)
        s = [b[k] - a[k] for k in range(3)]
        self.b(lo, hi, wood(hexcol)['XYZ'[s.index(max(s))]], M, stop, skip)

    def b(self, lo, hi, mat, M=None, stop=False, skip=()):
        self.m.box(lo, hi, mat, M=M, skip=skip)
        if stop:
            self.stop(lo, hi, M)

    def stop(self, lo, hi, M=None):
        self.cols.append(turned(M, lo, hi) if M else (tuple(lo), tuple(hi)))

    def legs(self, x0, x1, y0, y1, z0, z1, r=0.035, hexcol=MID, M=None):
        for x in (x0 + r, x1 - r):
            for y in (y0 + r, y1 - r):
                self.w((x - r, y - r, z0), (x + r, y + r, z1), hexcol, M, skip=('top',))

    # .. round things
    def rod(self, p, q, r=0.02, mat=None, n=6, M=None, hexcol=MID):
        d = [abs(b - a) for a, b in zip(p, q)]
        P.pole(self.m, tuple(M @ Vector(p)) if M else p, tuple(M @ Vector(q)) if M else q, r, mat or wood(hexcol)['XYZ'[d.index(max(d))]], n=n)

    def drum(self, x, y, z0, z1, r, mat, n=12, r1=None, M=None):
        r1 = r if r1 is None else r1
        self.m.lathe([(0, z0), (r, z0), (r1, z1), (0, z1)], mat, n=n, M=(M or Matrix()) @ T(x, y), sharp_rings=(1, 2))

    def disc(self, at, r, t, mat, axis='Y', n=14, hole=0.0):
        """A wheel or a plate: round about X or Y (or lying, Z), `t` thick, about `at`."""
        M = Matrix.Translation(at) @ (tilt(90, 'X') if axis == 'Y' else tilt(90, 'Y') if axis == 'X' else Matrix())
        if hole:
            self.m.lathe([(hole, -t / 2), (r, -t / 2), (r, t / 2), (hole, t / 2)], mat, n=n, M=M, sharp_rings=True, loop=True)
        else:
            self.m.lathe([(0, -t / 2), (r, -t / 2), (r, t / 2), (0, t / 2)], mat, n=n, M=M, sharp_rings=(1, 2))

    def turn(self, at, prof, mat, n=12, M=None, **k):
        self.m.lathe(prof, mat, n=n, M=(M or Matrix()) @ Matrix.Translation(at), **k)

    def ball(self, at, r, mat, n=8, squash=(1, 1, 1), rings=5):
        P.ball(self.m, at, r, mat, n=n, squash=squash, rings=rings)

    def bowl(self, at, r, mat, n=10, deep=0.55, full=None):
        TL.bowl(self.m, Matrix.Translation(at), r, mat, n=n, deep=deep)
        if full:
            self.m.lathe([(r * 0.88, r * deep * 0.86), (0, r * deep * 0.86)], full, n=n, M=Matrix.Translation(at), hint=(0, 0, 1))

    def pot(self, at, r, h, mat, n=10, neck=0.55):
        TL.pot(self.m, Matrix.Translation(at), r, h, mat, n=n, neck=neck)

    def rope(self, pts, r=0.015, mat=None, n=5):
        TL.rope(self.m, pts, r, n, mat)

    def coil(self, at, r, mat=None, turns=3, t=0.022, axis='Z'):
        for k in range(turns):
            q = r * (1 - 0.13 * (k % 2))
            M = Matrix.Translation(at) @ (tilt(90, 'X') if axis == 'Y' else Matrix()) @ T(0, 0, t * (2 * k + 1))
            self.m.lathe([(q - t, 0), (q, -t), (q + t, 0), (q, t)], mat or dot(ROPE), n=14, M=M, loop=True)

    # .. sheets, seen from both sides
    def sheet(self, v, mat, faces=None):
        TL.two(self.m, v, faces or [tuple(range(len(v)))], mat)

    def drape(self, p, q, drop, mat, folds=6, deep=0.035, hem=0.04):
        """Cloth hung from the line p to q in soft folds."""
        p, q = Vector(p), Vector(q)
        side = (q - p).cross(Vector((0, 0, 1))).normalized()
        n = folds * 2 if self.lod == 0 else max(2, folds)
        top = [p.lerp(q, i / n) + side * deep * 0.4 * (-1) ** i for i in range(n + 1)]
        low = [v + side * deep * 0.6 * (-1) ** i - Vector((0, 0, drop + hem * self.rnd.uniform(-1, 1))) for i, v in enumerate(top)]
        self.sheet([tuple(v) for v in top + low], mat, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)])

    def strokes(self, M, w, h, rows, seed=1, y=-0.003, mat=None):
        """Lines nobody can read, on a face that looks to -y at `y`."""
        if self.lod:
            return
        for r in range(rows):
            x, z, k = -w / 2, h / 2 - h * (r + 0.5) / rows, 0
            end = w / 2 * (0.9 if (r + seed) % 4 else 0.1)
            while x < end:
                n = 0.35 * h / rows * (1.6 + ((k * 7 + r * 5 + seed) % 5) * 0.6)
                self.m.box((x, y - 0.002, z - 0.005), (min(end, x + n) + 0.002, y + 0.002, z + 0.005), mat or dot(INK), M=M, skip=('back',))
                x += n + 0.02 * (w + 0.4)
                k += 1

    def boulder(self, at, size, mat=None, n=8, foot=True):
        TL.boulder(self.m, self.rnd, at, size, mat or flat('boulder8d8a80', STONE, bands=True), n=n, foot=foot)

    def at(self, name, at, stand=None, face=180, **more):
        """A place Unity reads: the thing, where one stands to it, which way one then looks (180: to +y, from before the piece)."""
        self.points.append(point(name, at, stand, face, **more))

    def done(self):
        top = max((v.co.z for v in self.m.bm.verts), default=0.1)
        return L._out(self.m, self.cols, max(top, 0.02), **({'points': self.points} if self.points else {}))


def pieces():
    """A set's list and the way to put a piece on it."""
    rows = []

    def piece(name, w, d, **extra):
        def take(build):
            def recipe(spec, lod=0):
                p = Piece(spec, lod)
                build(p, **{k: v for k, v in extra.items() if k != 'wall'})
                return p.done()
            L.RECIPES['bench_' + name] = recipe
            rows.append((name, w, d, dict({'land': 'bench_' + name}, **({'wall': True} if extra.get('wall') else {}))))
            return build
        return take
    return rows, piece
