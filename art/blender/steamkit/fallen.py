"""The Fallen Battlefield's own: the god who came down here and never got up, the court at his hand, the grave of swords,
the last banner and the one that will not fall, the forts both sides left, and the tents of those who pick it over.
Unity puts them out by the region's plan (Regions/fallenBattlefield.json).

All ((spec, lod) to (model, sockets with 'cols')), front to -Y, heights from the ground. The god also hands over a 'mesh':
the shape he is walked on, from his fingers up his arm to his chest.
"""
import math
import random

from mathutils import Matrix, Vector, noise

import kit
import kits
import parts as P
import landmarks as L
import sect
import gathering as G
import market
import sectspans
import redland as R
from wayside import lump
from soul import _begin as _start

GOD, GOD_DARK, GILT = '#8f8a80', '#6e6a64', '#b48a3c'  # his stone, what is under it, the gold let into his armour
WALL, WORN, SCAR = '#83776a', '#9d907f', '#3f3731'  # the forts: their stone, its worn edges, where it was burnt
IRON, RUST, RED, OLD = '#565a60', '#7a4b35', '#96291f', '#5f4835'


def _begin(spec, lod):
    _, m, rnd = _start(spec, lod)
    return m, rnd


def _stone():
    return P.stone(1.3, 0.6, hexcol=WALL)


def _worn():
    return P.flat(WORN, name='fallenWorn', bands=True)


def _iron():
    return G.dot(IRON)


# -- the god --------------------------------------------------------------------------------------------------

class Limb:
    """A body lying along X: at each station its middle (y, z), its half width and half height, and how square it is."""

    def __init__(self, *stations, bump=None):
        self.at_, self.bump = stations, bump

    def at(self, x):
        s = self.at_
        if x <= s[0][0]:
            return s[0][1:]
        for i in range(len(s) - 1):
            if x <= s[i + 1][0]:
                a, b = s[i], s[i + 1]
                p, n = s[max(0, i - 1)], s[min(len(s) - 1, i + 2)]
                t, w = (x - a[0]) / (b[0] - a[0]), b[0] - a[0]
                out = []
                for k in range(1, 6):  # a smooth curve through the stations (Hermite)
                    u = (b[k] - p[k]) / (b[0] - p[0]) * w
                    v = (n[k] - a[k]) / (n[0] - a[0]) * w
                    out.append(a[k] * (2 * t ** 3 - 3 * t * t + 1) + u * (t ** 3 - 2 * t * t + t) + b[k] * (3 * t * t - 2 * t ** 3) + v * (t ** 3 - t * t))
                return tuple(out)
        return s[-1][1:]

    def point(self, x, a, grow=0.0):
        """The skin at x, round by the angle a (a quarter turn is the top)."""
        y, z, hw, hh, p = self.at(x)
        c, s = math.cos(a), math.sin(a)
        dy, dz = math.copysign(abs(c) ** (2 / p), c), math.copysign(abs(s) ** (2 / p), s)
        up = self.bump(x, dy * hw) * max(0.0, s) if self.bump else 0.0
        return Vector((x, y + dy * (hw + grow), z + dz * (hh + grow) + up))

    def top(self, x, off=0.0, grow=0.0):
        """The skin over the line `off` to the side of its middle."""
        y, z, hw, hh, p = self.at(x)
        q = min(0.999, abs(off) / hw)
        return Vector((x, y + off, z + (1 - q ** p) ** (1 / p) * hh + grow + (self.bump(x, off) if self.bump else 0.0)))


def _rings(limb, rings, n):
    """Points and faces round a limb. rings: (x, how far off the skin). What lies well under the ground is left out."""
    v = [limb.point(x, 2 * math.pi * i / n, g) for x, g in rings for i in range(n + 1)]
    w, f = n + 1, []
    for j in range(len(rings) - 1):
        for i in range(n):
            q = (j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i)
            if max(v[k].z for k in q) > -1.6:
                f.append(q)
    return v, f


def _skin(m, limb, rings, mat, n, smooth=True):
    v, f = _rings(limb, rings, n)
    uv, w = [], n + 1
    for j in range(len(rings)):
        run = 0.0
        for i in range(w):
            run += (v[j * w + i] - v[j * w + i - 1]).length if i else 0.0
            uv.append((run, v[j * w + i].x))
    m.add(v, f, mat, smooth=smooth, uv=uv, hint=lambda c: Vector((0, c.y - limb.at(c.x)[0], c.z - limb.at(c.x)[1] + 0.01)))


def _spread(a, b, step):
    k = max(1, round((b - a) / step))
    return [a + (b - a) * i / k for i in range(k + 1)]


LIP, LOW = 0.8, 0.22  # how far a plate's last edge and its first stand off what is under it


def _plates(m, limb, edges, mat, gilt, n, lod):
    """Plates one under the next, each edged in gold: edges are where they begin and end along the limb."""
    for a, b in zip(edges, edges[1:]):
        step = (2.2, 5.0, 99)[lod]
        xs = _spread(a, b, step)
        _skin(m, limb, [(a, -0.3)] + [(x, LOW + (LIP - LOW) * (x - a) / (b - a)) for x in xs] + [(b + 0.02, -0.3)], mat, n, smooth=True)
        if lod < 2:
            wide = 0.9 if b - a > 5 else 0.6
            g = LIP + 0.12
            _skin(m, limb, [(b - wide, LIP - 0.3), (b - wide, g), (b + 0.06, g), (b + 0.06, LIP - 0.4)], gilt, n, smooth=False)


def _inlay(m, limb, edges, pts, mat, wide, lod):
    """A line of gold let into the plates that begin and end at `edges`: points as (x, off to the side)."""
    if lod == 0:  # bent to the plate between its points
        pts = [(a[0] + (b[0] - a[0]) * t / 3, a[1] + (b[1] - a[1]) * t / 3) for a, b in zip(pts, pts[1:]) for t in range(3)] + [pts[-1]]

    def lift(x):
        a, b = next(((a, b) for a, b in zip(edges, edges[1:]) if a <= x <= b), (edges[0], edges[-1]))
        return LOW + (LIP - LOW) * (x - a) / (b - a) + 0.07
    v = []
    for i, (x, o) in enumerate(pts):
        (xa, oa), (xb, ob) = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        long = math.hypot(xb - xa, ob - oa) or 1
        for s in (-1, 1):
            u, w = x - s * wide * (ob - oa) / long, o + s * wide * (xb - xa) / long
            v.append(tuple(limb.top(u, w, lift(x))))
    m.add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)], mat, smooth=True, hint=(0, 0, 1))


def _curl(x, o, r, way, turns=1.3, k=16):
    return [(x + way[0] * r * (1 - i / k * 0.8) * math.cos(2 * math.pi * turns * i / k), o + way[1] * r * (1 - i / k * 0.8) * math.sin(2 * math.pi * turns * i / k)) for i in range(k + 1)]


def _face(m, at, half, mat, dark, lod, k=1.0, hollow=None):
    """A great stone face, looking at the sky: X runs from its crown to its chin. k: how deep its features are cut.
    hollow: the fallen god's own (its bone, its broken edge): cut open and with an inside, which it then gives back."""
    n, rows = (56, 40) if lod == 0 else (32, 22) if lod == 1 else (16, 10)

    def hill(u, v, cu, cv, su, sv):
        return math.exp(-((u - cu) / su) ** 2 - ((v - cv) / sv) ** 2)

    def feature(u, v):
        w = abs(v)
        nose = math.exp(-(v / (0.085 + 0.06 * max(0.0, u + 0.1))) ** 2) * max(0.0, min(1.0, (u + 0.30) / 0.52)) * (1.0 if u < 0.22 else math.exp(-((u - 0.22) / 0.05) ** 2))
        z = 2.5 * nose + 0.35 * hill(u, w, 0.2, 0.17, 0.05, 0.06)
        z += 0.62 * hill(u, w, -0.25, 0.30, 0.07, 0.24) - 1.25 * hill(u, w, -0.10, 0.33, 0.10, 0.17) + 0.95 * hill(u, w, -0.085, 0.33, 0.055, 0.12)
        z += 0.45 * hill(u, w, 0.18, 0.46, 0.18, 0.16) - 0.35 * hill(u, w, 0.42, 0.36, 0.12, 0.10)
        z += 0.8 * hill(u, w, 0.415, 0.0, 0.035, 0.20) + 0.95 * hill(u, w, 0.505, 0.0, 0.04, 0.16) - 0.5 * hill(u, w, 0.46, 0.0, 0.014, 0.24)
        return k * (z - 0.4 * hill(u, w, 0.59, 0.0, 0.04, 0.2) + 1.1 * hill(u, w, 0.74, 0.0, 0.10, 0.20))
    o, v, f, uv = Vector(at), [], [], []

    def outer(polar, a):
        d = _turned(polar, a)
        p = Vector((d.x * half[0], d.y * half[1] * _jaw(d.x), d.z * half[2] * (0.94 if d.z > 0 else 1)))
        if d.z > 0:
            p.z += feature(d.x, d.y) * min(1.0, d.z * 2.2)
        return o + p
    if hollow:
        polars = [math.pi * (0.5 + 0.5 * (0.72 * s + 0.28 * s ** 3)) for s in (-1 + 2 * j / rows for j in range(rows + 1))]
        turns = [math.pi * (0.4 * t + 0.6 * t ** 3) for t in (-1 + 2 * i / n for i in range(n + 1))]
        if lod == 0:  # a closer net where the way in is cut
            turns = sorted(turns + [(a + b) / 2 for a, b in zip(turns, turns[1:]) if -2.45 < a < -1.5])
        shell = _shell(polars, turns, outer)
        m.add(shell[0], shell[2], mat, smooth=True, hint=lambda c: c - o)
        _hollow(m, (*hollow, dark), shell, lod)
    for j in range(0 if hollow else rows + 1):
        s = -1 + 2 * j / rows
        polar = math.pi * (0.5 + 0.5 * (0.72 * s + 0.28 * s ** 3))
        for i in range(n + 1):
            t = -1 + 2 * i / n
            a = math.pi * (0.4 * t + 0.6 * t ** 3)
            d = Vector((-math.cos(polar), math.sin(polar) * math.sin(a), math.sin(polar) * math.cos(a)))
            jaw = 1 - 0.2 * max(0.0, d.x) ** 2 - 0.10 * max(0.0, d.x)
            z = d.z * half[2] * (0.94 if d.z > 0 else 1)
            p = Vector((d.x * half[0], d.y * half[1] * jaw, z))
            if d.z > 0:
                p.z += feature(d.x, d.y) * min(1.0, d.z * 2.2)
            v.append(o + p)
            uv.append((a * half[1], polar * half[0]))
    w = n + 1
    for j in range(0 if hollow else rows):
        for i in range(n):
            q = (j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i)
            if max(v[k].z for k in q) > -1.5:
                f.append(q)
    if not hollow:
        m.add(v, f, mat, smooth=True, uv=uv, hint=lambda c: c - o)
    if lod < 2:
        for s in (1,) if hollow else (-1, 1):  # the lids, shut
            top = [o + Vector((half[0] * (-0.045 + 0.02 * math.cos(math.pi * j / 4)), s * half[1] * (0.2 + 0.065 * j), 0)) for j in range(5)]
            pts = []
            for p in top:
                q = p - o
                u, e = q.x / half[0], q.y / half[1]
                pts.append((tuple(o + Vector((q.x, q.y * (1 - 0.1 * max(0, u)), math.sqrt(max(0, 1 - u * u - e * e)) * half[2] * 0.94 + feature(u, e)))), 0.09 * k))
            m.tube(pts, dark, n=4)
    return shell if hollow else None


# -- the inside of his head ---------------------------------------------------------------------------------------
# His skull is hollow, and has lain open since he fell: the eye on the side of his open hand is gone, and the bone is broken down
# from it past the temple; under the ear on the same side there is a way in at the ground. A stair of fallen bone goes up inside
# to a shelf, and whoever sits there (SEAT) has a roof over them and the battlefield in front of them, through the eye.

HEAD, HALF, INNER = (-56.5, 4.0, 5.2), (10.2, 7.4, 7.6), (9.4, 6.5, 6.2, 6.8)  # the last: how far the hollow goes up, and down
SHELF, STAIR, SEAT = 6.8, (-52.6, -62.4, 4.8, 6.8), (-57.6, 3.3, 6.8)  # the shelf's height; the stair: from x, to x, and between which y

SHELF_POSTS = ((-61.2, 3.95), (-56.8, 3.95), (-61.0, -0.4), (-57.6, -0.4))  # what the Stone Reader holds the shelf up with


def _jaw(u):
    return 1 - 0.2 * max(0.0, u) ** 2 - 0.10 * max(0.0, u)


def _turned(polar, a):
    return Vector((-math.cos(polar), math.sin(polar) * math.sin(a), math.sin(polar) * math.cos(a)))


def _within(polar, a):
    """The inner side of the bone, the same way from his head's middle."""
    d = _turned(polar, a)
    return Vector(HEAD) + Vector((d.x * INNER[0], d.y * INNER[1] * _jaw(d.x), d.z * (INNER[2] if d.z > 0 else INNER[3])))


def _gap(polar, a):
    """Under nothing where the bone is gone: the eye, the break down from it, and the way in under the ear."""
    d = _turned(polar, a)
    rough = 0.16 * noise.noise(Vector((d.x * 9, a * 5, 3.0)))
    eye = ((d.x + 0.10) / 0.17) ** 2 + ((a + 0.48) / 0.19) ** 2 - 1
    down = ((d.x + 0.125 - 0.05 * (a + 0.8)) / 0.125) ** 2 + ((a + 0.80) / 0.48) ** 2 - 1
    gap = min(eye, down) + rough
    if d.y < -0.1 and a < -1.2:
        x, z = d.x * HALF[0], HEAD[2] + d.z * HALF[2]
        gap = min(gap, ((x - 1.4) / 1.3) ** 2 + (max(0.0, z - 1.35) / 1.45) ** 2 - 1 + 0.8 * rough)
    return gap


def _shell(polars, turns, outer):
    """The bone of his head with the gaps cut out of it: points of the outside and the inside, the outside's faces, the
    broken edge, and the inside's faces (four to one where the bone is whole: nothing is carved there)."""
    out, inn, faces, edge, whole, inside, seen = [], [], [], [], set(), [], {}
    f = [[_gap(p, a) for a in turns] for p in polars]

    def put(key, p, a):
        if key not in seen:
            seen[key] = len(out)
            out.append(outer(p, a))
            inn.append(_within(p, a))
        return seen[key]

    def cut(j, i, k, h):  # where the gap begins between two places of the net
        key = tuple(sorted(((j, i), (k, h))))
        if key in seen:
            return seen[key]
        (p, a), (q, b) = (polars[j], turns[i]), (polars[k], turns[h])
        if f[j][i] < 0:
            p, a, q, b = q, b, p, a
        for _ in range(9):
            r, c = (p + q) / 2, (a + b) / 2
            if _gap(r, c) > 0:
                p, a = r, c
            else:
                q, b = r, c
        return put(key, p, a)
    for j in range(len(polars) - 1):
        for i in range(len(turns) - 1):
            ring, poly, cuts = ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)), [], []
            for n in range(4):
                (a, b), (c, d) = ring[n], ring[(n + 1) % 4]
                here, there = f[a][b] > 0, f[c][d] > 0
                if here:
                    poly.append(put((a, b), polars[a], turns[b]))
                if here != there:
                    k = cut(a, b, c, d)
                    poly.append(k)
                    cuts.append((k, here))  # `here`: the bone stops at this one
            if len(poly) < 3 or max(out[k].z for k in poly) <= -1.5:
                continue
            some = [tuple(poly)] if len(poly) in (3, 4) else [(poly[0], poly[n], poly[n + 1]) for n in range(1, len(poly) - 1)]
            faces += some
            if cuts:
                inside += some
            else:
                whole.add((j, i))
            for n, (k, stops) in enumerate(cuts):
                if stops:
                    edge.append((k, cuts[(n + 1) % len(cuts)][0]))

    def four(j, i):
        return all(c in whole for c in ((j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)))
    for j, i in sorted(whole):
        a, b = j - j % 2, i - i % 2
        if not four(a, b):
            inside.append(tuple(seen[c] for c in ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))))
        elif (j, i) == (a, b):  # with the places half way along its sides kept where what lies beside it is not so joined
            ring = []
            for corner, half, beside in (((a, b), (a, b + 1), (a - 2, b)), ((a, b + 2), (a + 1, b + 2), (a, b + 2)), ((a + 2, b + 2), (a + 2, b + 1), (a + 2, b)), ((a + 2, b), (a + 1, b), (a, b - 2))):
                ring += [seen[corner]] + ([] if four(*beside) else [seen[half]])
            if len(ring) == 4:
                inside.append(tuple(ring))
            else:
                n = len(inn)
                out.append(outer(polars[a + 1], turns[b + 1]))
                inn.append(_within(polars[a + 1], turns[b + 1]))
                inside += [(n, ring[k], ring[(k + 1) % len(ring)]) for k in range(len(ring))]
    return out, inn, faces, edge, inside


def _hollow(m, mats, shell, lod):
    """What is inside: the bone's own inner side, the shelf, the stair up to it, and what the Stone Reader has left there."""
    bone, pale, dark = mats
    o = Vector(HEAD)
    out, inn, _, edge, inside = shell
    m.add(inn, inside, bone, smooth=True, hint=lambda c: o - c)
    eye, door = Vector((-57.8, -0.2, 11.0)), Vector((-55.1, -2.2, 1.2))
    for a, b in edge:  # the broken edge, as thick as the bone
        mid = (out[a] + out[b] + inn[a] + inn[b]) / 4
        to = door if mid.z < 4.2 else eye if mid.z > 10.6 else Vector((-57.6, mid.y - 0.2, 9.4))
        m.add([out[a], out[b], inn[b], inn[a]], [(0, 1, 2, 3)], pale, smooth=False, hint=to - mid)
    if lod == 2:
        return

    def side(x, z, s):  # how far the hollow goes at this height
        u, h = (x - o.x) / INNER[0], (z - o.z) / (INNER[2] if z > o.z else INNER[3])
        return o.y + s * INNER[1] * _jaw(u) * math.sqrt(max(0.0, 1 - u * u - h * h))
    low, high = SHELF - 0.45, SHELF
    x0, x1, y0, y1 = STAIR
    xs = [-65.3, -64.6, -63.6, x1, -60.8, -59.2, -57.6, -56.0, -54.4, -52.8, -51.2, -49.8, -48.6, -47.9]
    for a, b in zip(xs, xs[1:]):
        left = [side(x, high, -1) - 0.25 for x in (a, b)]
        right = [side(x, high, 1) + 0.25 if b <= x1 else y0 - 0.15 for x in (a, b)]
        right = [max(r, l + 0.05) for l, r in zip(left, right)]
        for z, way in ((high, 1), (low, -1)):
            m.add([(a, left[0], z), (b, left[1], z), (b, right[1], z), (a, right[0], z)], [(0, 1, 2, 3)], pale if way > 0 else bone, smooth=False, hint=(0, 0, way))
        if b > x1:
            m.add([(a, right[0], low), (b, right[1], low), (b, right[1], high), (a, right[0], high)], [(0, 1, 2, 3)], pale, smooth=False, hint=(0, 1, 0))
    m.add([(x1, y0 - 0.15, low), (x1, side(x1, high, 1) + 0.2, low), (x1, side(x1, high, 1) + 0.2, high), (x1, y0 - 0.15, high)], [(0, 1, 2, 3)], pale, smooth=False, hint=(1, 0, 0))
    steps = 20 if lod == 0 else 10
    for k in range(steps):  # the stair: slabs of him, laid by people
        a, b = x0 + (x1 - x0) * k / steps, x0 + (x1 - x0) * (k + 1) / steps
        top, off = SHELF * (k + 1) / steps, 0.09 * math.sin(k * 2.4)
        m.box((b - 0.12, y0 + off * 0.5, max(-0.3, top - 1.1)), (a, y1 + off, top - (0.02 if k == steps - 1 else 0)), (pale, bone)[k % 2])
    if lod:
        return
    wood = P.timber('#5f4835')
    for x, y in SHELF_POSTS:  # props under the shelf
        m.box((x - 0.13, y - 0.13, -0.3), (x + 0.13, y + 0.13, low), wood['Z'])
    for y in (3.95, -0.4):
        m.box((-61.6, y - 0.12, low - 0.24), (-56.2, y + 0.12, low), wood['X'])
    x, y, z = SEAT
    m.box((x - 0.55, y - 0.55, z), (x + 0.55, y + 0.55, z + 0.05), P.flat('#a88f5e', name='godMat'))  # a mat of reeds
    m.lathe([(0, 0), (0.17, 0), (0.2, 0.09), (0.07, 0.13)], dark, n=8, smooth=False, M=Matrix.Translation((x + 1.2, y + 0.75, z)))  # an oil lamp, lit
    m.lathe([(0, 0.11), (0.05, 0.16), (0, 0.32)], G.lit(G.FIRE), n=6, smooth=False, M=Matrix.Translation((x + 1.2, y + 0.75, z)))
    m.box((x - 1.75, y + 0.35, z), (x - 1.1, y + 0.95, z + 0.36), P.flat(OLD, name='godChest'))  # a small box of rubbings
    m.box((x - 1.8, y + 0.3, z + 0.36), (x - 1.05, y + 1.0, z + 0.44), dark)
    for cx, cy, r, t in ((-52.0, 1.2, 0.5, 20), (-60.6, 1.6, 0.7, 50), (-61.4, 2.7, 0.45, 10), (-57.6, 6.0, 0.6, 70)):  # what fell in
        m.box((-r, -r * 0.7, -0.2), (r, r * 0.7, r * 0.7), bone, M=Matrix.Translation((cx, cy, 0)) @ kit.rot_z(t))


def _skull_walk(shell):
    """The same head as something solid: its bone from both sides, the shelf, and a slope where the stair is."""
    out, inn, faces, edge, inside = shell
    n, o = len(out), Vector(HEAD)
    v, f = [tuple(p) for p in out + inn], []

    def turn(q, to):  # its face the right way about
        a, b, c = (Vector(v[k]) for k in q[:3])
        return q if (b - a).cross(c - a).dot(to) > 0 else tuple(reversed(q))
    for q in faces:
        mid = sum((out[k] for k in q), Vector()) / len(q)
        f.append(turn(q, mid - o))
    for q in inside:
        f.append(turn(tuple(k + n for k in q), o - sum((inn[k] for k in q), Vector()) / len(q)))
    for a, b in edge:
        f += [(a, b, b + n, a + n), (a + n, b + n, b, a)]
    x0, x1, y0, y1 = STAIR

    def slab(p, both=True):
        k = len(v)
        v.extend(p)
        q = tuple(range(k, k + len(p)))
        f.append(turn(q, Vector((0, 0, 1))))
        if both:
            f.append(turn(q, Vector((0, 0, -1))))
    slab([(-66, -3, SHELF), (-47.5, -3, SHELF), (-47.5, y0 - 0.15, SHELF), (-66, y0 - 0.15, SHELF)])
    slab([(-66, y0 - 0.15, SHELF), (x1, y0 - 0.15, SHELF), (x1, 11, SHELF), (-66, 11, SHELF)])
    slab([(x0 + 0.15, y0 - 0.1, -0.1), (x0 + 0.15, y1 + 0.1, -0.1), (x1, y1 + 0.1, SHELF), (x1, y0 - 0.1, SHELF)])
    return v, f


def fallen_god(spec, lod=0):
    """The Fallen God, on his back where he came down: his head and its crown of rays, his breast in gilded armour with the
    ground grown up about it, one arm out along the earth and its hand open flat. One can walk up it."""
    m, rnd = _begin(spec, lod)
    stone, dark, gilt = P.flat(GOD, name='godStone', bands=True), P.flat(GOD_DARK, name='godDark', bands=True), P.flat(GILT, name='godGilt')
    plate = P.flat('#857f75', name='godPlate', bands=True)
    n = (34, 20, 12)[lod]

    def breast(x, off):
        return 2.1 * math.exp(-((x + 21) / 8.5) ** 2 - ((abs(off) - 8.5) / 6.0) ** 2) - 0.8 * math.exp(-((x + 15) / 16) ** 2 - (off / 1.6) ** 2)
    trunk = Limb((-48, 4, 4.2, 4.0, 4.4, 2.0), (-42, 4, 4.4, 4.8, 4.8, 2.0), (-38, 4, 4.4, 8.5, 6.4, 2.1), (-33, 4, 4.0, 17.0, 9.2, 2.3), (-26, 4, 3.8, 20.5, 11.2, 2.4), (-16, 4, 3.8, 20.5, 11.9, 2.4),
                 (-6, 4, 3.6, 18.5, 10.6, 2.4), (4, 4, 3.3, 16.2, 8.9, 2.4), (12, 4, 2.9, 17.0, 8.2, 2.4), (22, 4, 2.0, 18.8, 6.9, 2.4), (32, 4, 0.4, 17.0, 5.0, 2.3), (44, 4, -2.0, 12.0, 2.4, 2.2), bump=breast)
    arm = Limb((-37, -14, 5.0, 3.0, 3.4, 2.0), (-33, -18, 5.6, 7.6, 7.2, 2.1), (-26, -21, 5.6, 9.4, 8.5, 2.2), (-16, -22.5, 5.2, 8.0, 7.6, 2.2), (0, -23.5, 4.8, 7.2, 6.8, 2.2), (9, -24.5, 4.6, 7.6, 7.0, 2.2), (24, -25.5, 4.2, 6.8, 6.1, 2.2),
               (38, -25.5, 3.6, 5.2, 4.4, 2.2), (43, -25.5, 3.3, 5.6, 4.2, 2.3), (50, -25.5, 3.0, 8.6, 3.9, 2.6), (56, -25.5, 2.6, 9.0, 3.3, 2.8), (60, -25.5, 1.9, 8.4, 2.5, 2.8), (62.5, -25.5, 1.4, 7.4, 1.0, 2.6))
    fingers = []
    for k, (o, far) in enumerate(((-6.9, 0.90), (-2.4, 1.0), (2.2, 0.98), (6.5, 0.86))):
        x = 57.5
        st = [(x, 2.9, 1.7), (x + 4.4 * far, 3.8, 2.1), (x + 8.4 * far, 3.0, 1.75), (x + 12.4 * far, 1.9, 1.75), (x + 15.6 * far, 0.5, 1.4), (x + 17.8 * far, -0.8, 1.0)]
        fingers.append(Limb(*((a, -25.5 + o * (1 + 0.012 * (a - x)), z, r * 1.02, r, 2.2) for a, z, r in st)))
    thumb = Limb((45, -17.6, 2.2, 1.9, 2.2, 2.2), (50, -14.6, 2.3, 2.2, 2.2, 2.2), (55, -12.0, 1.6, 2.0, 1.9, 2.2), (59, -11.4, 0.8, 1.7, 1.6, 2.2), (62, -11.6, -0.8, 1.1, 1.0, 2.2))
    _skin(m, trunk, [(x, 0) for x in _spread(-48, 44, (3.0, 6, 11)[lod])], stone, n)
    _skin(m, arm, [(-37, -3.3)] + [(x, 0) for x in _spread(-37, 62.5, (2.6, 5, 11)[lod])], stone, n)
    for f in fingers + [thumb]:
        a, b = f.at_[0][0], f.at_[-1][0]
        _skin(m, f, [(x, 0) for x in _spread(a, b, (1.1, 2.4, 5)[lod])] + [(b + 0.4, -0.8)], stone, (16, 10, 6)[lod])
        if lod == 0:
            for x in (a + (b - a) * 0.27, a + (b - a) * 0.52):  # the creases of the knuckles
                for d in (-0.35, 0.3):
                    m.tube([(tuple(f.top(x + d, f.at(x)[2] * s, -0.045)), 0.07) for s in (-0.75, -0.55, -0.35, -0.15, 0, 0.15, 0.35, 0.55, 0.75)], dark, n=4)
            x = b - 1.9  # the nail
            across = (-0.55, -0.3, 0.0, 0.3, 0.55)
            m.add([tuple(f.top(x + u * (1 - 0.45 * s * s if u > 0 else 1), f.at(x)[2] * s, 0.09)) for u in (-1.5, -0.75, 0.0, 0.9) for s in across], [(5 * j + i, 5 * j + i + 1, 5 * j + i + 6, 5 * j + i + 5) for j in range(3) for i in range(4)], P.flat('#a39d92', name='godNail'), smooth=True, hint=(0, 0, 1))
    trunk_at = (-40.5, -35.5, -3.0, 1.5, 6.0, 10.5, 15.5, 23.0, 31.0)
    arm_at = ((-35.5, -29.5, -24.0, -18.5), (-13.5, -8.0, -2.5, 3.0), (5.0, 13.0), (15.5, 21.5, 27.5, 33.0, 38.5), (43.5, 47.0, 50.0))
    _plates(m, trunk, trunk_at, plate, gilt, n, lod)
    for e in arm_at:
        _plates(m, arm, e, plate, gilt, n, lod)
    # The far arm, broken off above the elbow, and the rest of it under the ground.
    other = Limb((-36, 24, 4.0, 4.0, 4.0, 2.1), (-31, 27, 4.2, 7.6, 6.2, 2.2), (-22, 29, 3.2, 8.0, 5.4, 2.2), (-12, 30, 1.6, 6.8, 4.0, 2.2), (-3, 30.5, -0.4, 5.6, 2.8, 2.2), (4, 31, -2.4, 4.0, 1.6, 2.2))
    _skin(m, other, [(x, 0) for x in _spread(-36, 4, (2.4, 5, 10)[lod])], stone, n)
    _plates(m, other, (-34.0, -28.0, -22.0, -16.0), plate, gilt, n, lod)
    # His head. The crown is a band of gold over the brow with rays standing out from it.
    head, half = HEAD, HALF
    bone, pale = P.flat('#a59a86', name='godBone', bands=True), P.flat('#bdb29c', name='godBoneBroken', bands=True)
    shell = _face(m, head, half, stone, dark, lod, hollow=(bone, pale))
    H = Vector(head)
    k = (34, 18, 10)[lod]
    cap = [(0.0, 10.9), (3.0, 10.6), (5.4, 9.2), (7.0, 7.0), (7.7, 5.2), (7.9, 4.5)]  # the hair, swept back under the band
    back = Matrix.Translation(H) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')
    m.lathe(cap, dark, n=k, smooth=True, M=back @ Matrix.Diagonal((1.0, 0.99, 1, 1)))
    m.lathe([(7.5, 4.1), (8.35, 4.1), (8.55, 5.0), (8.3, 5.9), (7.2, 5.9)], gilt, n=k, smooth=False, M=back)
    for i in range(15 if lod < 2 else 9):
        a = math.radians(-28 + (236 / (14 if lod < 2 else 8)) * i)
        long = 9.5 if i % 2 else 6.0
        if rnd.random() < 0.14 and lod < 2:
            long *= 0.35  # snapped
        c, s = math.cos(a), math.sin(a)
        base = H + Vector((-5.0, 8.2 * c, 8.2 * s))
        if base.z < -0.5:
            continue
        tip = base + Vector((-0.30 * long, long * c, long * s))
        side = Vector((0, -s, c)) * 0.85
        deep = Vector((0.36, 0, 0))
        m.add([tuple(base + side - deep), tuple(base - side - deep), tuple(base - side + deep), tuple(base + side + deep), tuple(tip)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], gilt, smooth=False, hint=lambda q, o=(base + tip) / 2: q - o)
    if lod < 2:
        m.lathe([(0.0, -0.5), (1.2, -0.3), (1.5, 0.3), (0.9, 0.9), (0, 1.1)], G.dot('#7d2a24'), n=8, smooth=False, M=Matrix.Translation(H + Vector((-5.0, 0, 8.5))))  # the stone in the band
        for s in (-1, 1):
            # his ears, long in the lobe as a saint's are: the rim, the hollow within it, the lobe
            ear = H + Vector((-0.2, s * 7.15, -0.6))
            k2 = 14 if lod == 0 else 8
            rim = [(ear + Vector((2.7 * -math.cos(t) - 0.2, s * (0.35 + 0.25 * math.sin(t / 2)), 1.55 * math.sin(t) * (1 if t < math.pi else 0.8))), 0.42 + 0.1 * math.sin(t)) for t in (0.15 + (1.72 * math.pi) * i / k2 for i in range(k2 + 1))]
            m.tube([(tuple(p), r) for p, r in rim], stone, n=7 if lod == 0 else 4, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
            m.lathe([(0, -0.6), (1, -0.4), (0.8, 0.3), (0, 0.4)], dark, n=12 if lod == 0 else 7, smooth=True, M=Matrix.Translation(ear) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((2.3, 1.2, 1, 1)))
            m.lathe([(0, -0.6), (0.8, -0.4), (1, 0.1), (0.7, 0.5), (0, 0.6)], stone, n=10 if lod == 0 else 6, smooth=True, M=Matrix.Translation(ear + Vector((2.9, 0, -0.35))) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Diagonal((1.5, 0.95, 1, 1)))
        g = 0.17
        for s in (-1, 1):  # gold let into the breastplate and the shoulder
            for pts in (_curl(-23, s * 9.5, 4.6, (1, s), 1.4, 20), _curl(-11.5, s * 11.0, 3.2, (-1, s), 1.3), [(-33.5, s * 3.0), (-29, s * 3.6), (-24, s * 2.4), (-17, s * 2.6), (-9, s * 4.5), (-5, s * 9.0)], [(-30.5, s * 14.5), (-25, s * 16.5), (-17, s * 16.8), (-9, s * 15.0)]):
                _inlay(m, trunk, trunk_at, pts, gilt, g, lod)
        for pts in (_curl(-26.5, 0.0, 2.6, (1, 1), 1.5), _curl(8.6, 0.0, 2.4, (1, -1), 1.5), _curl(18.6, 1.0, 1.7, (1, 1), 1.3), _curl(30.2, -1.0, 1.6, (1, -1), 1.3)):
            _inlay(m, arm, next(e for e in arm_at if e[0] <= pts[0][0] <= e[-1]), pts, gilt, g, lod)
        m.lathe([(3.3, 0.0), (3.1, 0.55), (2.2, 0.75), (2.0, 0.5), (0.9, 0.5), (0.7, 0.95), (0, 1.05)], gilt, n=20 if lod == 0 else 10, smooth=False, M=Matrix.Translation(trunk.top(3.4, 0, 0.5)))  # the boss of his belt
        black = P.flat('#37332f', name='godCrack')  # where he broke
        for limb, pts in ((trunk, ((-34, -11), (-30, -9.5), (-28.5, -6.6), (-24.6, -6.0), (-23, -3.4))), (trunk, ((1, 10), (-2.2, 8.6), (-4, 9.8), (-8.5, 7.4), (-10.5, 8.6))), (trunk, ((26, -6), (21.5, -4.4), (19, -6.8), (14.8, -5.0))),
                          (arm, ((-17.5, 3), (-16.2, 0.6), (-14.2, 1.4), (-13.6, -2.5))), (arm, ((44, -4), (47, -2.2), (51, -3.6), (54, -1.4))), (arm, ((20, 3.5), (17.4, 1.6), (15.8, 3.2), (13.4, 0.4)))):
            m.tube([(tuple(limb.top(x, o, LIP * 0.55)), 0.34 if 0 < i < len(pts) - 1 else 0.1) for i, (x, o) in enumerate(pts)], black, n=4)
    for i in range((46, 20, 0)[lod]):  # what came off him, lying round about
        a = rnd.uniform(0, 2 * math.pi)
        x, y, r = 66 * math.cos(a) - 2, 33 * math.sin(a) + 2, rnd.uniform(0.5, 2.0)
        M = Matrix.Translation((x, y, r * 0.15)) @ kit.rot_z(rnd.uniform(0, 360)) @ Matrix.Rotation(rnd.uniform(-0.5, 0.5), 4, 'X')
        if (x > 40 and y < -10) or y < -33 and x > -40:
            continue
        m.box((-r * 0.7, -r * 0.5, -r * 0.4), (r * 0.7, r * 0.5, r * 0.35), (stone, plate, dark)[i % 3], M=M)

    # What one walks on: the skin with its plates, the step down past each plate's edge eased off so that a foot finds it.
    def grow(edges):
        marks = []
        for e in edges:
            marks += [(e[0] - 1.0, 0.0), (e[0], LOW)]
            for a, b in zip(e, e[1:]):
                marks += [(b - 0.05, LIP)]
                marks += [(b + 1.4, LOW + (LIP - LOW) * 1.4 / 5)] if b != e[-1] else [(b + 1.5, 0.0)]
        marks.sort()

        def g(x):
            if x <= marks[0][0] or x >= marks[-1][0]:
                return 0.0
            for (a, u), (b, w) in zip(marks, marks[1:]):
                if x <= b:
                    return u + (w - u) * (x - a) / max(b - a, 1e-6)
        return g, [x for x, _ in marks]
    verts, faces = [], []
    if lod == 0:
        for limb, edges, (a, b), step, around in ((trunk, (trunk_at,), (-48, 44), 2.5, 28), (arm, arm_at, (-37, 62.5), 2.0, 24), (other, ((-34.0, -28.0, -22.0, -16.0),), (-36, 4), 3, 16), *((f, (), (f.at_[0][0], f.at_[-1][0]), 1.2, 12) for f in fingers + [thumb])):
            g, marks = grow(edges) if edges else (lambda x: 0.0, [])
            xs = sorted(set(_spread(a, b, step) + [x for x in marks if a < x < b]))
            v, f = _rings(limb, [(x, g(x)) for x in xs], around)
            base = len(verts)
            verts += [tuple(p) for p in v]
            faces += [tuple(base + i for i in reversed(q)) for q in f]
        v, f = _skull_walk(shell)
        faces += [tuple(len(verts) + i for i in q) for q in f]
        verts += v
    cols = [((-67.4, -0.5, -1), (-66.1, 8.5, 9.0))] + [((x - 0.15, y - 0.15, -0.3), (x + 0.15, y + 0.15, SHELF - 0.45)) for x, y in SHELF_POSTS]  # his crown; the rest of his head is in the mesh, for one goes into it
    model, sockets = L._out(m, cols, 22)
    sockets['mesh'] = (verts, faces)
    return model, sockets


# -- what lies about --------------------------------------------------------------------------------------------

def _sword(m, at, long, lean, yaw, steel, lod, hilt='#4a2f26', guard=GILT, rust=0.0):
    """A straight sword stood in the ground by its point, as long from the ground to the pommel as `long`."""
    M = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X')
    grip, w = long * 0.23, long * 0.032
    b = long - grip
    v = [(-w, 0, -0.5), (0, -w * 0.32, -0.5), (w, 0, -0.5), (0, w * 0.32, -0.5), (-w * 1.15, 0, b), (0, -w * 0.36, b), (w * 1.15, 0, b), (0, w * 0.36, b)]
    if lod == 2:
        m.add([v[0], v[2], v[6], v[4]], [(0, 1, 2, 3)], steel, smooth=False, M=M, hint=(0, -1, 0))
        return
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], steel, smooth=False, M=M, hint=lambda c, o=M @ Vector((0, 0, b / 2)), z=(M.to_3x3() @ Vector((0, 0, 1))): (c - o) - z * (c - o).dot(z))
    m.box((-w * 2.6, -w * 0.8, b), (w * 2.6, w * 0.8, b + w * 1.1), G.dot(guard), M=M)
    m.lathe([(w * 0.5, b + w), (w * 0.62, b + grip * 0.5), (w * 0.5, long - w * 1.2)], G.dot(hilt), n=6, smooth=False, M=M)
    m.lathe([(w * 0.4, long - w * 1.3), (w * 0.95, long - w * 0.6), (w * 0.5, long + w * 0.5), (0, long + w * 0.6)], G.dot(guard), n=6, smooth=False, M=M)


def _spear(m, at, long, lean, yaw, lod, tuft=True):
    M = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X')
    m.lathe([(0.032, -0.4), (0.026, long - 0.3)], P.timber(OLD)['Z'], n=5 if lod == 0 else 3, smooth=False, M=M)
    if lod < 2:
        m.lathe([(0.02, long - 0.34), (0.06, long - 0.2), (0, long + 0.16)], _iron(), n=4, smooth=False, M=M)
        if tuft:
            m.lathe([(0.03, long - 0.34), (0.1, long - 0.5), (0.02, long - 0.62)], G.dot(RED), n=5, smooth=False, M=M)


def _torn(m, at, wide, tall, colour, lod, phase=0.0, drift=(0.0, 1.0), strips=5):
    """A torn banner: strips hung from one edge, each as long as the weather has left it."""
    o, way = Vector(at), Vector((*drift, 0))
    for k in range(strips if lod < 2 else 2):
        n = strips if lod < 2 else 2
        u0, u1 = k / n, (k + 1) / n
        long = tall * (0.62 + 0.38 * abs(math.sin(2.3 * k + phase)))
        market._sheet(m, [market.cloth(colour)], lambda u, v, u0=u0, u1=u1, long=long, k=k: o + Vector((wide * (u0 + (u1 - u0) * (0.5 + (u - 0.5) * (1 - 0.55 * v * v))), 0, -long * v)) + way * (0.24 * math.sin(2.6 * v + phase + 0.5 * k) * v + 0.1 * math.sin(4 * u0 + phase)),
                      1, 7 if lod == 0 else 3, up=Vector((0, -1, 0)))


def _shield(m, at, r, yaw, lean, lod):
    M = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X')
    m.lathe([(r, 0), (r * 0.96, 0.07), (r * 0.5, 0.16), (r * 0.22, 0.18), (r * 0.18, 0.28), (0, 0.32)], G.dot(RUST), n=14 if lod == 0 else 7, smooth=False, M=M)
    m.lathe([(r * 1.02, -0.03), (r * 1.02, 0.09), (r * 0.9, 0.1)], _iron(), n=14 if lod == 0 else 7, smooth=False, M=M)


def _mound(m, r, tall, mat, lod, wobble, rings=5):
    """A low heap of earth, its sides gentle enough to walk up. Returns how high it is at (x, y), and its steps to stand on."""
    n = (26, 14, 9)[lod]

    def high(x, y):
        d = min(1.0, math.hypot(x, y) / r)
        a = math.atan2(y, x)
        return tall * (0.5 + 0.5 * math.cos(math.pi * d)) * (1 + 0.08 * math.sin(3 * a + wobble) * d) - 0.05 - 0.6 * max(0.0, d - 0.93) / 0.07
    v = [(0, 0, high(0, 0))]
    for j in range(1, rings + 1):
        q = r * j / rings
        v += [(q * math.cos(2 * math.pi * i / n), q * math.sin(2 * math.pi * i / n), high(q * math.cos(2 * math.pi * i / n), q * math.sin(2 * math.pi * i / n))) for i in range(n)]
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(rings - 1):
        f += [(1 + j * n + i, 1 + (j + 1) * n + i, 1 + (j + 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n) for i in range(n)]
    m.add(v, f, mat, smooth=True, hint=(0, 0, 1))
    return high, (v, f)


def _earth():
    return P.flat('#6b4a38', name='fallenEarth')


def _trodden(m, high, r, lod, name):
    """The skin of a heap of earth, over the plain shape one stands on: lumpy, in patches of three tones, its foot running out in tongues and
    crumbs instead of ending on a line. It keeps within a hand's breadth of `high`."""
    odd = random.Random(name)
    turn = [odd.uniform(0, 6.28) for _ in range(8)]
    reach = lambda a: r * (0.865 + 0.035 * math.sin(3 * a + turn[0]) + 0.03 * math.sin(7 * a + turn[1]) + 0.022 * math.sin(13 * a + turn[2]) + 0.016 * math.sin(23 * a + turn[3]))
    n, rings = ((72, 15), (36, 8), (18, 4))[lod]
    v = [(0, 0, high(0, 0) + 0.02)]
    for j in range(1, rings + 1):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * (j % 2)) / n
            q = reach(a) * (j / rings) ** 0.9 * (1 + (odd.uniform(-0.35, 0.35) / rings if j < rings else 0))
            x, y = q * math.cos(a), q * math.sin(a)
            v.append((x, y, high(x, y) + 0.05 + (odd.uniform(-0.035, 0.05) if lod == 0 else 0) if j < rings else -0.12))
    f = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    for j in range(rings - 1):
        for i in range(n):
            a, b, c, d = 1 + j * n + i, 1 + j * n + (i + 1) % n, 1 + (j + 1) * n + (i + 1) % n, 1 + (j + 1) * n + i
            f += [(a, d, c), (a, c, b)] if j % 2 else [(a, d, b), (b, d, c)]
    tones = (_earth(), G.dot('#7a4b35'), G.dot('#4a2f26'))
    lots = ([], [], [])
    for t in f:
        x, y = (sum(v[i][k] for i in t) / 3 for k in (0, 1))
        p = math.sin(0.9 * x + turn[4]) * math.sin(0.8 * y + turn[5]) + 0.6 * math.sin(2.1 * x - 1.3 * y + turn[6]) + odd.uniform(-0.55, 0.55)
        lots[2 if p < -1.15 else 1 if p > 0.55 else 0].append(t)
    for mat, lot in zip(tones, lots):
        if lot:
            m.add(v, lot, mat, smooth=False, hint=(0, 0, 1))
    for k in range((150, 40, 0)[lod]):  # clods on it, most of them at its foot and just beyond
        a = odd.uniform(0, 2 * math.pi)
        q = reach(a) * (odd.uniform(0.3, 0.95) if k % 4 == 0 else min(1.12, odd.uniform(0.93, 1.03) + abs(odd.gauss(0, 0.04))))
        x, y, s = q * math.cos(a), q * math.sin(a), odd.uniform(0.05, 0.13) * (1.5 if k % 9 == 0 else 1)
        if math.hypot(x, y) > r + 0.4:
            continue
        lump(m, odd, (x, y, max(0.0, high(x, y) + 0.04 if q < reach(a) else 0.0) - s * 0.1), (s, s * odd.uniform(0.7, 1), s * odd.uniform(0.5, 0.8)), tones[(0, 2, 1, 0, 0)[k % 5]], n=5, rings=2)


def sword_grave(spec, lod=0):
    """The Sword Grave: a hill of red earth with the swords of two armies stood in it, and one in the middle that no one now
    could lift."""
    m, rnd = _begin(spec, lod)
    cols, r = [], spec['w'] / 2 - 0.6
    high, solid = _mound(kit.Model('unseen'), r, 2.9, _earth(), lod, 1.2)  # what one stands on, as it was; what one sees lies over it
    _trodden(m, high, r, lod, 'swordGrave')
    old, bright = P.flat('#767a7e', name='fallenSteel'), P.flat('#9fa6ab', name='fallenBright')
    M = Matrix.Translation((0, 0, 2.6)) @ Matrix.Rotation(0.07, 4, 'Y')  # the great one
    blade = [(-0.62, 0, -1), (0, -0.2, -1), (0.62, 0, -1), (0, 0.2, -1), (-0.74, 0, 8.6), (0, -0.24, 8.6), (0.74, 0, 8.6), (0, 0.24, 8.6)]
    m.add(blade, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], bright, smooth=False, M=M, hint=lambda c: Vector((c.x, c.y, 0)))
    gilt = G.dot(GILT)
    # its guard: two short wings folded down the blade, as a jian's are
    wing = [(0, 9.2), (0.95, 9.12), (1.42, 8.75), (1.5, 8.2), (1.2, 7.85), (1.05, 8.2), (0.78, 8.42), (0, 8.1)]
    for s in (-1, 1):
        v = [(s * x, y, z) for y in (-0.4, 0.4) for x, z in wing]
        k = len(wing)
        m.add(v, [tuple(range(k)), tuple(range(k, 2 * k)), *((i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k - 1))], gilt, smooth=False, M=M)
    m.lathe([(0.3, 9.1), (0.36, 10.5), (0.3, 11.9)], G.dot('#4a2f26'), n=8, smooth=False, M=M)
    m.lathe([(0.3, 11.8), (0.62, 12.0), (0.74, 12.3), (0.42, 12.62), (0.2, 12.7), (0, 12.75)], gilt, n=8, smooth=False, M=M)
    if lod < 2:
        for k in range(5):
            m.lathe([(0.41, 9.4 + 0.5 * k), (0.41, 9.56 + 0.5 * k)], G.dot(RED), n=8, smooth=False, M=M)
        for x, z0, z1, thick in ((0.95, 12.5, 11.2, 0.06), (1.05, 11.2, 10.9, 0.2), (1.1, 10.9, 8.6, 0.3)):  # the tassel from its pommel
            a, b = M @ Vector((x - 0.5 if thick < 0.1 else x, -0.1, z0)), M @ Vector((x, -0.15, z1))
            m.tube([(tuple(a), thick * 0.6), (tuple(b), thick)], gilt if thick == 0.2 else G.dot(RED), n=7 if lod == 0 else 4, smooth=False, cap_end=True, cap_start=True)
    cols.append(((-1.0, -0.6, 0), (1.0, 0.6, 12)))
    count = (110, 60, 26)[lod]
    for k in range(count):
        a, q = k * 2.39996, 1.9 + (r - 2.3) * math.sqrt((k + 0.5) / count)
        x, y = q * math.cos(a), q * math.sin(a)
        if abs(x) < 1.1 and y < 0:
            continue  # the way up
        long = rnd.uniform(0.85, 1.35) * (1.5 if k % 17 == 0 else 1)
        _sword(m, (x, y, high(x, y)), long, rnd.uniform(-0.28, 0.28), rnd.uniform(0, 360), bright if k % 7 == 0 else old, max(lod, 1) if k % 3 else lod, hilt=('#4a2f26', '#2f3b46', '#5d2420')[k % 3], guard=(GILT, IRON, RUST)[k % 3])
    model, sockets = L._out(m, cols, 15)
    sockets['mesh'] = ([tuple(p) for p in solid[0]], [tuple(reversed(q)) if False else tuple(q) for q in solid[1]]) if lod == 0 else ([], [])
    return model, sockets


def last_banner(spec, lod=0):
    """The Last Banner: still up, on a cairn of helmets and stones, its cloth in ribbons."""
    m, rnd = _begin(spec, lod)
    cols, worn, wood = [], _worn(), P.timber(OLD)
    for z0, z1, h in ((-1.4, 0.35, 3.3), (0.35, 0.7, 2.5), (0.7, 1.05, 1.7)):
        m.taper((0, 0), z0, z1, (2 * h + 0.2, 2 * h + 0.2), (2 * h, 2 * h), worn, skip=('bottom',))
        cols.append(((-h, -h, z0), (h, h, z1)))
    m.strut((0, 0, 0.9), (0.35, 0.1, 15.5), 0.34, 0.34, wood['Z'])
    cols.append(((-0.25, -0.25, 1), (0.35, 0.35, 8)))
    m.strut((-0.7, 0.1, 14.6), (4.6, 0.1, 14.9), 0.16, 0.16, wood['X'])
    m.lathe([(0.2, 15.4), (0.34, 15.8), (0.12, 16.3), (0.3, 16.7), (0, 18.0)], G.dot(GILT), n=8, smooth=False, M=Matrix.Translation((0.35, 0.1, 0)))
    _torn(m, (0.55, 0.0, 14.75), 3.9, 9.6, RED, lod, 0.4, drift=(0.35, 1.0), strips=6)
    if lod < 2:
        for k in range(9):  # the helmets of those who held it
            a = 0.7 * k + 0.4
            M = Matrix.Translation((1.15 * math.cos(a) * (1 + 0.9 * (k % 2)), 1.15 * math.sin(a) * (1 + 0.9 * (k % 2)), 1.05 if k % 2 == 0 else 0.7)) @ kit.rot_z(50 * k) @ Matrix.Rotation(0.25 * (k % 3 - 1), 4, 'X')
            m.lathe([(0.24, 0), (0.22, 0.16), (0.12, 0.3), (0.03, 0.36), (0.02, 0.5)], G.dot((IRON, RUST)[k % 2]), n=8, smooth=False, M=M)
        for x, y, l, t, yaw in ((-2.4, -1.6, 3.2, 0.2, 30), (2.2, -2.0, 2.8, -0.3, 70), (2.6, 1.8, 3.0, 0.25, 160), (-1.9, 2.3, 2.6, 0.35, 250)):
            _spear(m, (x, y, 0.2), l, t, yaw, lod)
        m.strut((0.15, 0.05, 8), (-3.0, -2.9, 0.3), 0.05, 0.05, wood['X'])
        m.strut((0.15, 0.05, 8), (3.1, 2.6, 0.3), 0.05, 0.05, wood['X'])
    return L._out(m, cols, 18)


def broken_banner(spec, lod=0):
    """The Banner That Will Not Fall: its pole was cut through at the height of a man's knee. The rest of it stands where it
    stood, a hand's breadth over the stump, on nothing."""
    m, rnd = _begin(spec, lod)
    cols, wood = [((-1.5, -1.1, -1), (1.5, 1.1, 0.32))], P.timber(OLD)
    m.taper((0, 0), -1.0, 0.32, (3.2, 2.4), (3.0, 2.2), _worn(), skip=('bottom',))
    n = 8 if lod == 0 else 5
    m.lathe([(0.12, 0.3), (0.12, 0.92), (0.05, 1.04), (0, 0.98)], wood['Z'], n=n, smooth=False)
    m.lathe([(0, 1.42), (0.06, 1.36), (0.12, 1.5), (0.11, 6.6), (0, 6.7)], wood['Z'], n=n, smooth=False)
    m.strut((-0.2, 0, 6.3), (2.3, 0, 6.3), 0.08, 0.08, wood['X'])
    m.lathe([(0.1, 6.6), (0.19, 6.8), (0.06, 7.0), (0, 7.5)], G.dot(GILT), n=6, smooth=False)
    market._sheet(m, [market.cloth('#a5322a')], lambda u, v: Vector((0.14 + 2.0 * u, 0.22 * math.sin(3 * v + u), 6.24 - 3.5 * v)), 3 if lod == 0 else 1, 8 if lod == 0 else 3, up=Vector((0, -1, 0)))  # whole, every thread
    if lod < 2:
        market._sheet(m, [market.cloth('#d9b565')], lambda u, v: Vector((0.75 + 0.8 * u, 0.22 * math.sin(3 * (0.3 + 0.25 * v) + u) - 0.03, 6.24 - 3.5 * (0.3 + 0.25 * v))), 1, 2, up=Vector((0, -1, 0)))
        for k in range(7):
            a = rnd.uniform(0, 6.28)
            _spear(m, (1.9 * math.cos(a), 1.6 * math.sin(a), 0.0), rnd.uniform(0.6, 1.6), rnd.uniform(0.6, 1.2), math.degrees(a), lod, tuft=False)
    cols.append(((-0.15, -0.15, 0.3), (0.15, 0.15, 6.5)))
    return L._out(m, cols, 7.5)


# -- what both sides built ----------------------------------------------------------------------------------------

def _hangings(m, x0, x1, y, z, lod, rnd, cloths=2):
    """Chains slung from one side to the other, with red cloth knotted on them."""
    iron = _iron()
    for k in range(2):
        a, b = Vector((x0, y, z - 0.5 * k)), Vector((x1, y, z - 1.3 * k))
        sag = (x1 - x0) * (0.14 + 0.07 * k)
        pts = [tuple(a.lerp(b, t / 10) - Vector((0, 0, sag * 4 * (t / 10) * (1 - t / 10)))) for t in range(11)]
        sectspans._chain(m, pts, 0.07, max(1, lod), iron)
        if k == 0 and lod < 2:
            for c in range(cloths):
                p = pts[2 + (c * 5) % 8]
                _torn(m, (p[0] - 0.5, p[1] - 0.06, p[2]), 1.0, rnd.uniform(1.6, 3.0), RED, lod, 1.7 * c, strips=3)


def war_arch(spec, lod=0):
    """A gateway of the old lines: two piers as thick as houses and the arch between them, its top shot away. `two`: the next
    bay stands too, as far as it goes."""
    m, rnd = _begin(spec, lod)
    two, cols, stone, worn = spec.get('two', False), [], _stone(), _worn()
    A = type('Arch', (), {'face': stone, 'dressed': worn, 'dark': worn})
    piers = (-10.0, 0.0, 10.0) if two else (-5.2, 5.2)
    top = 11.5
    for k, x in enumerate(piers):
        h = top if k < 2 else 7.0
        m.taper((x, 0), -1.8, 1.6, (4.6, 5.4), (4.0, 4.8), worn, skip=('bottom',))
        cols.append(((x - 2.1, -2.5, -1.8), (x + 2.1, 2.5, 1.6)))
        m.taper((x, 0), 1.6, h, (3.6, 4.2), (3.2, 3.6), stone, skip=('bottom',))
        cols.append(((x - 1.75, -2.0, 1.6), (x + 1.75, 2.0, h)))
        m.box((x - 1.95, -2.2, 5.6), (x + 1.95, 2.2, 6.0), worn)
        if lod < 2 and k < 2:
            L._cloth(m, x, -2.15, 10.4, 1.5, 5.0, 0, RED)
    cx, span = (piers[0] + piers[1]) / 2, (piers[1] - piers[0]) / 2 - 1.7
    L._arch(m, A, span, 5.9, top, -1.8, 1.8, lod, cx=cx)
    m.box((piers[0] - 1.8, -2.1, top), (piers[1] + 1.8, 2.1, top + 0.5), worn)
    cols.append(((piers[0] - 1.6, -1.9, 5.9 + span), (piers[1] + 1.6, 1.9, top + 0.5)))
    R._jagged(m, cols, rnd, (piers[0] - 1.6, 0), (piers[1] + 1.5, 0), top + 1.3, (3.4, 2.7, 1.2, 1.6, 0.6, 1.9, 0.5), stone, t=3.2)
    if two:
        R._jagged(m, cols, rnd, (1.7, 0), (4.6, 0), 8.0, (3.6, 2.4, 0.6), stone, t=3.4)
    _hangings(m, piers[0] + 1.7, piers[1] - 1.7, -1.9, 8.2, lod, rnd)
    R._rubble(m, rnd, [(rnd.uniform(piers[0], piers[-1] + 3), rnd.choice((-1, 1)) * rnd.uniform(3.2, 5.2), rnd.uniform(0.6, 1.8)) for _ in range(14)], stone, lod)
    return L._out(m, cols, top + 4)


def war_wall(spec, lod=0):
    """A length of the old lines: a wall three men thick, its walk gone at one end and the stair up to it still good."""
    m, rnd = _begin(spec, lod)
    cols, stone, worn, hw = [], _stone(), _worn(), spec['w'] / 2
    m.box((-hw, -1.9, -1.8), (hw, 1.9, 0.9), worn, skip=('bottom',))
    cols.append(((-hw, -1.9, -1.8), (hw, 1.9, 0.9)))
    R._jagged(m, cols, rnd, (-hw + 0.2, 0), (hw - 0.2, 0), 1.7, (5.6, 5.4, 4.2, 4.6, 3.0, 1.2, 2.0, 0.5), stone, t=2.9)
    R._jagged(m, cols, rnd, (-hw + 0.2, -1.2), (-hw * 0.25, -1.2), 6.6, (1.5, 0.6, 1.4, 0.3), stone, t=0.5)
    for s in (-0.55, 0.1):
        m.box((hw * s - 0.14, -1.52, 3.0), (hw * s + 0.14, -1.3, 4.4), G.dot('#231f1d'))
    if lod < 2:
        for k in range(3):  # what was shot into it
            x, z = rnd.uniform(-hw * 0.8, 0), rnd.uniform(2.2, 5.4)
            m.strut((x, -1.45, z), (x + rnd.uniform(-0.3, 0.3), -3.2, z + rnd.uniform(0.2, 0.6)), 0.09, 0.09, P.timber(OLD)['X'])
        _torn(m, (-hw * 0.8, -1.55, 6.4), 1.6, 3.8, RED, lod, 0.9, strips=4)
    R._rubble(m, rnd, [(rnd.uniform(0, hw + 1), rnd.choice((-1, 1)) * rnd.uniform(2.3, 4.0), rnd.uniform(0.5, 1.5)) for _ in range(12)], stone, lod)
    return L._out(m, cols, 8)


def war_keep(spec, lod=0):
    """What is left of a keep: a square of walls with the sky for a roof, an arch in its front, its back corner still up
    three floors. The floors are gone; the beams that bore them are charred."""
    m, rnd = _begin(spec, lod)
    cols, stone, worn, burnt, a, b, t = [], _stone(), _worn(), P.timber('#2d2724'), 8.0, 7.0, 1.6
    for lo, hi in (((-a - 1.1, -b - 1.1), (-2.2, -b + t)), ((2.2, -b - 1.1), (a + 1.1, -b + t)), ((-a - 1.1, b - t), (a + 1.1, b + 1.1)), ((-a - 1.1, -b + t), (-a + t, b - t)), ((a - t, -b + t), (a + 1.1, b - t))):
        R._solid(m, cols, (*lo, -1.8), (*hi, 1.5), worn, skip=('bottom',))
    A = type('Arch', (), {'face': stone, 'dressed': worn, 'dark': worn})
    o, p = a - t / 2, b - t / 2
    L._arch(m, A, 2.2, 3.4, 7.6, -p - t / 2, -p + t / 2, lod)
    cols.append(((-2.2, -p - t / 2, 5.7), (2.2, -p + t / 2, 7.6)))
    m.box((-2.6, -p - t / 2 - 0.15, 7.5), (2.6, -p + t / 2 + 0.15, 7.95), worn)
    z = 2.3
    R._jagged(m, cols, rnd, (-o, -p), (-2.2, -p), z, (7.0, 6.4, 5.9, 5.3), stone, t=t)
    R._jagged(m, cols, rnd, (2.2, -p), (o, -p), z, (5.3, 4.2, 4.8, 3.0), stone, t=t)
    R._jagged(m, cols, rnd, (-o, p), (o, p), z, (14.6, 14.9, 13.2, 10.0, 8.6, 5.0, 5.8), stone, t=t)
    R._jagged(m, cols, rnd, (-o, -p), (-o, p), z, (7.0, 7.8, 10.2, 12.0, 14.6), stone, t=t)
    R._jagged(m, cols, rnd, (o, -p), (o, p), z, (3.0, 1.6, 2.4, 4.4, 5.8), stone, t=t)
    dark = G.dot('#231f1d')
    for x, zz in ((-5.4, 6.2), (-5.4, 11.0), (-1.4, 6.2), (2.6, 6.2)):
        m.box((x - 0.45, p - t / 2 - 0.04, zz), (x + 0.45, p + t / 2 + 0.04, zz + 1.8), dark)
        m.box((x - 0.65, p - t / 2 - 0.12, zz - 0.25), (x + 0.65, p + t / 2 + 0.12, zz), worn)
    if lod < 2:
        for x, y, zz, u, v, w in ((-o, -2, 5.4, 4.5, -1.2, 0.3), (-o, 1.2, 5.4, 2.5, 1.5, 5.2), (-o, 3.6, 5.4, 4.8, p, 5.2), (-o, 2.0, 10.2, -2.0, p, 10.0), (-o, 4.4, 10.2, 0.6, p, 10.0)):
            m.strut((x, y, zz), (u, v, w), 0.36, 0.36, burnt['X'])
        for s in (-1, 1):
            L._cloth(m, s * 4.4, -p - t / 2 - 0.03, 6.4, 1.4, 4.2, 0, RED)
    _hangings(m, -2.2, 2.2, -p - t / 2 - 0.2, 7.2, lod, rnd, 1)
    R._rubble(m, rnd, [(rnd.uniform(0, a - 2), rnd.uniform(-b + 2, b - 2), rnd.uniform(0.5, 1.6)) for _ in range(9)] + [(rnd.uniform(a, a + 2.6), rnd.uniform(-b, b), rnd.uniform(0.5, 1.8)) for _ in range(8)], stone, lod)
    return L._out(m, cols, 17)


def god_court(spec, lod=0):
    """The court at the Fallen God's hand: a round floor laid by those who came after, a ring of wall half down, and a bronze
    cauldron in the middle where people still burn incense to him."""
    m, rnd = _begin(spec, lod)
    S, cols, r = L.Stones(), [], spec['w'] / 2 - 1.4
    worn, stone, n = _worn(), _stone(), (48, 24, 14)[lod]
    sect._round(m, r, -2.0, 0.3, worn, lod, stone)
    cols += sect._round_cols(r, -2.0, 0.3)
    sect._round(m, 4.4, 0.2, 0.62, S.dressed, lod, S.face)
    cols += sect._round_cols(4.4, 0.2, 0.62)
    if lod < 2:
        for q, w in ((6.4, 0.35), (10.4, 0.5), (13.4, 0.3)):
            m.lathe([(q, 0.305), (q + w, 0.305)], S.dark, n=n, smooth=False, hint=(0, 0, 1))
        for k in range(12):  # the points of the round, cut in the floor
            a = math.pi * k / 6
            m.add([(x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), 0.31) for x, y in ((7.2, -0.35), (10.0, 0), (7.2, 0.35), (6.8, 0))], [(0, 1, 2, 3)], G.dot('#7a5a34'), smooth=False, hint=(0, 0, 1))
    broken = {3, 4, 9, 13}
    for k in range(18):  # the ring of wall: open in front and at its back, and down in places
        a0, a1 = 2 * math.pi * (k + 0.06) / 18 - math.pi / 2, 2 * math.pi * (k + 0.94) / 18 - math.pi / 2
        if k in (0, 17, 8, 9):
            continue
        h = 0.7 if k in broken else 2.5
        for q0, q1, z0, z1, mat in ((r - 1.5, r - 0.8, 0.3, 0.3 + h, stone), (r - 1.65, r - 0.65, 0.3 + h, 0.55 + h, worn)):
            v = [(q * math.cos(a), q * math.sin(a), z) for z in (z0, z1) for a in (a0, a1) for q in (q0, q1)]
            mid = sum((Vector(c) for c in v), Vector()) / 8
            m.add(v, [(0, 1, 3, 2), (4, 5, 7, 6), (0, 1, 5, 4), (2, 3, 7, 6), (0, 2, 6, 4), (1, 3, 7, 5)], mat, smooth=False, hint=lambda c, o=mid: c - o)
        for j in range(3):
            a = a0 + (a1 - a0) * (j + 0.5) / 3
            x, y = (r - 1.15) * math.cos(a), (r - 1.15) * math.sin(a)
            cols.append(((x - 0.65, y - 0.65, 0.3), (x + 0.65, y + 0.65, 0.5 + h)))
    bronze, gilt, z = sect._bronze(), G.dot(GILT), 0.62
    for k in range(3):
        a = math.radians(90 + 120 * k)
        c, s = math.cos(a), math.sin(a)
        m.tube([((1.5 * c, 1.5 * s, z + 1.9), 0.3), ((1.85 * c, 1.85 * s, z + 1.1), 0.26), ((1.7 * c, 1.7 * s, z + 0.3), 0.2), ((1.9 * c, 1.9 * s, z), 0.3)], bronze, n=7 if lod == 0 else 4, cap_start=True, cap_end=True, side_ref=(-s, c, 0))
    k = (24, 12, 8)[lod]
    m.lathe([(0, z + 0.9), (1.2, z + 1.0), (2.0, z + 1.7), (2.1, z + 2.5), (1.8, z + 2.9), (2.15, z + 3.2), (2.15, z + 3.5), (1.85, z + 3.5), (1.75, z + 3.1)], bronze, n=k, smooth=lod == 0)
    m.lathe([(1.8, z + 3.15), (0, z + 3.3)], G.dot('#a69c8e'), n=k, smooth=False, hint=(0, 0, 1))  # ash
    cols.append(((-1.9, -1.9, z), (1.9, 1.9, z + 3.5)))
    if lod < 2:
        m.lathe([(2.12, z + 2.0), (2.2, z + 2.1), (2.12, z + 2.25)], gilt, n=k, smooth=False)
        for j in range(11):  # sticks of incense, lit
            a, q = 2.4 * j, 0.25 + 0.11 * j
            x, y = q * math.cos(a), q * math.sin(a)
            m.strut((x, y, z + 3.2), (x * 1.05, y * 1.05, z + 4.1), 0.035, 0.035, G.dot('#8b3a2a'))
            m.box((x * 1.05 - 0.03, y * 1.05 - 0.03, z + 4.1), (x * 1.05 + 0.03, y * 1.05 + 0.03, z + 4.17), G.lit('#e8783a'))
        for s in (-1, 1):
            m.tube([((s * 2.1, 0, z + 2.8), 0.12), ((s * 2.75, 0, z + 3.0), 0.14), ((s * 2.85, 0, z + 3.8), 0.14), ((s * 2.3, 0, z + 4.0), 0.1)], bronze, n=6, cap_end=True)
        for k2, (x, y) in enumerate(((-7.5, -7.5), (7.5, -7.5), (-7.5, 7.5), (7.5, 7.5))):  # what has been left for him
            m.box((x - 0.9, y - 0.45, 0.3), (x + 0.9, y + 0.45, 1.05), S.dressed, skip=('bottom',))
            cols.append(((x - 0.9, y - 0.45, 0.3), (x + 0.9, y + 0.45, 1.05)))
            for j in range(3):
                m.lathe([(0.1, 1.05), (0.16, 1.2), (0.09, 1.34), (0, 1.36)], G.dot(('#c98b3a', '#a8442f', '#d8cbb0')[(j + k2) % 3]), n=7, smooth=False, M=Matrix.Translation((x - 0.5 + 0.5 * j, y, 0)))
        for s in (-1, 1):
            R._flag(m, P.timber('#8e2f27'), (s * 4.6, -r + 1.2), 6.4, 1.1, 3.9, RED, lod, phase=s)
    return L._out(m, cols, 6)


def generals_mound(spec, lod=0):
    """The General's Mound: a barrow on the hill where his banner stands, its door stone pushed out from within, with the
    lances of his guard still round it."""
    m, rnd = _begin(spec, lod)
    cols, r, stone, worn = [], spec['w'] / 2 - 1.6, _stone(), _worn()
    high, solid = _mound(m, r, 4.0, _earth(), lod, 0.3, rings=6)
    f, deep = -r * 0.62, 5.2
    for s in (-1, 1):  # the passage in, cut into its front
        R._solid(m, cols, (min(s * 1.2, s * 2.1), f - 2.6, -1.2), (max(s * 1.2, s * 2.1), f + deep, 2.9), stone, skip=('bottom',))
        _shield(m, (s * 3.0, f - 1.6, 0.75), 0.75, s * 18, 1.2, lod) if lod < 2 else None
    R._solid(m, cols, (-2.4, f - 2.8, 2.9), (2.4, f + deep, 3.5), worn)
    m.box((-1.2, f + deep - 2.9, -0.2), (1.2, f + deep, 2.9), G.dot('#171416'))
    cols.append(((-1.2, f + deep - 2.8, 0), (1.2, f + deep, 2.9)))
    M = Matrix.Translation((0.9, f - 4.6, 0.12)) @ kit.rot_z(24) @ Matrix.Rotation(0.06, 4, 'X')
    m.box((-1.15, -1.4, -0.2), (1.15, 1.4, 0.2), worn, M=M)  # the door, where it landed
    cols.append(((-0.4, f - 6.0, -0.3), (2.2, f - 3.2, 0.3)))
    if lod < 2:
        for k in range(16):
            a = math.pi * (0.13 + 1.74 * k / 15) - math.pi / 2 + math.pi * 0.5 - math.pi / 2 + 0.0
            x, y = (r - 1.4) * math.cos(a + math.pi / 2), (r - 1.4) * math.sin(a + math.pi / 2)
            if abs(x) < 3.2 and y < 0:
                continue
            _spear(m, (x, y, high(x, y)), rnd.uniform(2.6, 3.6), rnd.uniform(-0.1, 0.14), rnd.uniform(0, 360), lod)
    top = high(0, 2.5)
    R._flag(m, P.timber('#4a2a24'), (0, 2.5), top + 7.5, 1.5, 4.6, '#7a221b', lod, 0.8)
    cols.append(((-0.2, 2.3, 0), (0.2, 2.7, top + 6)))
    model, sockets = L._out(m, cols, 13)
    sockets['mesh'] = ([tuple(p) for p in solid[0]], [q for q in solid[1]]) if lod == 0 else ([], [])
    return model, sockets


# -- those who pick it over -------------------------------------------------------------------------------------

def _canvas(m, at, r, wall, peak, cloths, lod, n=10, trim='#b98d3c', door=True, post=True):
    """A round tent: panels of cloth from its wall to its peak, their hem scalloped, a way in at the front."""
    n = n if lod < 2 else 6
    o = Vector(at)
    can = [market.cloth(cloths[0]), market.cloth(cloths[-1])]  # the walls, and the roof
    for i in range(n):
        a0, a1 = 2 * math.pi * (i - 0.5) / n - math.pi / 2, 2 * math.pi * (i + 0.5) / n - math.pi / 2
        p = [o + Vector((q * math.cos(a), q * math.sin(a), z)) for a in (a0, a1) for q, z in ((r, 0), (r, wall), (r * 1.14, wall - 0.12), (r * 0.46, wall + (peak - wall) * 0.42), (0.12, peak))]
        way = Vector((math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2), 0))
        if not (door and i == 0):
            m.add([p[0], p[5], p[6], p[1]], [(0, 1, 2, 3)], can[0], smooth=False, hint=tuple(way))
        if lod < 2:  # cloth behind the seam: between the wall's top and the roof one saw the sky
            q = [o + Vector((r * k * math.cos(a), r * k * math.sin(a), z)) for a in (a0, a1) for k, z in ((1.0, wall - 0.01), (0.965, wall + (peak - wall) * 0.11))]
            for look in (way, -way):
                m.add([q[0], q[2], q[3], q[1]], [(0, 1, 2, 3)], can[0], smooth=False, hint=tuple(look))
        m.add([p[2], p[7], p[8], p[3], p[9], p[4]], [(0, 1, 2, 3), (3, 2, 4, 5)], can[1], smooth=False, hint=tuple(way + Vector((0, 0, 0.6))))
        if lod < 2:
            m.strut(tuple(p[2]), tuple(p[3] + Vector((0, 0, 0.02))), 0.06, 0.06, G.dot(trim))
            mid = (p[2] + p[7]) / 2 - Vector((0, 0, 0.42))
            m.add([p[2], p[7], mid], [(0, 1, 2)], G.dot(trim), smooth=False, hint=tuple(way))
            m.add([p[2], p[7], mid], [(0, 1, 2)], G.dot(trim), smooth=False, hint=tuple(-way))
    if door:
        a0, a1 = 2 * math.pi * -0.5 / n - math.pi / 2, 2 * math.pi * 0.5 / n - math.pi / 2
        w = r * math.sin(math.pi / n)
        y = o.y - r * math.cos(math.pi / n) + 0.35
        m.add([(o.x - w, y, o.z), (o.x + w, y, o.z), (o.x + w, y, o.z + wall), (o.x - w, y, o.z + wall)], [(0, 1, 2, 3)], G.dot('#2b211d'), smooth=False, hint=(0, -1, 0))
        for s in (-1, 1):  # its flaps, tied back: full at the top, drawn in at the cord, loose again below, in folds that go in and out
            if lod == 2:
                m.add([(o.x + s * w, y - 0.3, o.z), (o.x + s * w * 0.55, y - 0.36, o.z + 0.1), (o.x + s * w * 0.86, y - 0.4, o.z + wall * 0.5), (o.x + s * w * 0.1, y - 0.32, o.z + wall), (o.x + s * w, y - 0.3, o.z + wall)], [(0, 1, 2, 3, 4)], can[0], smooth=False, hint=(0, -1, 0))
                continue
            rows, folds = ((0.0, 0.5, 0.06), (0.2, 0.42, 0.06), (0.4, 0.2, 0.035), (0.46, 0.15, 0.02), (0.54, 0.24, 0.035), (0.75, 0.6, 0.06), (1.0, 0.94, 0.05)), 8
            g = [(o.x + s * w * (1 - wide * i / folds), y - 0.33 - deep * (1 if i % 2 else -0.2) - 0.05 * math.sin(math.pi * i / folds), o.z + wall * t) for t, wide, deep in rows for i in range(folds + 1)]
            f = [(j * (folds + 1) + i, j * (folds + 1) + i + 1, (j + 1) * (folds + 1) + i + 1, (j + 1) * (folds + 1) + i) for j in range(len(rows) - 1) for i in range(folds)]
            m.add(g, f, can[0], smooth=True, hint=(0, -1, 0))
            m.add([(x, yy + 0.012, z) for x, yy, z in g], f, can[0], smooth=True, hint=(0, 1, 0))
            m.box(tuple(Vector((min(o.x + s * w, o.x + s * w * 0.83), y - 0.4, o.z + wall * 0.445))), tuple(Vector((max(o.x + s * w, o.x + s * w * 0.83), y - 0.3, o.z + wall * 0.475))), G.dot(trim))
    if post:
        m.lathe([(0.07, peak - 0.3), (0.06, peak + 0.7), (0.15, peak + 0.8), (0, peak + 1.2)], G.dot(GILT), n=6, smooth=False, M=Matrix.Translation(o))


def camp_tent(spec, lod=0):
    m, rnd = _begin(spec, lod)
    r = spec['w'] / 2 - 0.7
    _canvas(m, (0, 0, 0), r, 1.75, 3.5, spec['cloths'], lod)
    if lod < 2:
        for k in range(8):
            a = math.pi * (k + 0.5) / 4
            m.strut((r * 1.12 * math.cos(a), r * 1.12 * math.sin(a), 1.62), ((r + 1.2) * math.cos(a), (r + 1.2) * math.sin(a), 0), 0.03, 0.03, P.timber('#8a7a58')['X'])
    q = r * 0.72
    return L._out(m, [((-q, -q, 0), (q, q, 2.6)), ((-r * 0.95, -r * 0.4, 0), (r * 0.95, r * 0.4, 1.8)), ((-r * 0.4, -r * 0.8, 0), (r * 0.4, r * 0.95, 1.8))], 4.5)


def camp_pavilion(spec, lod=0):
    """The great tent of a relic hunters' camp: a round hall of cloth with a second roof over the smoke hole, two smaller
    tents joined to its sides, and what they dug up laid out before the door."""
    m, rnd = _begin(spec, lod)
    cols = []
    _canvas(m, (0, 1.2, 0), 4.6, 2.7, 5.4, spec['cloths'], lod, n=14, post=False)
    _canvas(m, (0, 1.2, 4.5), 1.9, 0.9, 3.2, spec['cloths'], lod, n=10, door=False)
    for s in (-1, 1):
        _canvas(m, (s * 6.4, 1.8, 0), 2.3, 1.9, 3.7, spec['cloths'][:1], lod, n=8)
        cols.append(((s * 6.4 - 1.9, 0.0, 0), (s * 6.4 + 1.9, 3.6, 2.4)))
    cols += [((-3.4, -2.2, 0), (3.4, 4.6, 3.2)), ((-4.4, -0.6, 0), (4.4, 3.0, 2.8)), ((-1.6, -3.1, 0), (1.6, 5.5, 2.8))]
    if lod < 2:
        wood = P.timber(OLD)
        for s in (-1, 1):
            m.box((s * 3.4 - 1.1, -5.3, 0.55), (s * 3.4 + 1.1, -4.3, 0.65), wood['X'])
            for x in (-0.95, 0.95):
                m.box((s * 3.4 + x - 0.05, -5.2, 0), (s * 3.4 + x + 0.05, -4.4, 0.55), wood['Z'])
            cols.append(((s * 3.4 - 1.1, -5.3, 0), (s * 3.4 + 1.1, -4.3, 0.65)))
            m.lathe([(0.24, 0.65), (0.22, 0.81), (0.12, 0.95), (0.02, 1.15)], G.dot(RUST), n=8, smooth=False, M=Matrix.Translation((s * 3.4 - 0.6, -4.8, 0)))
            m.box((s * 3.4 - 0.2, -4.86, 0.65), (s * 3.4 + 0.9, -4.78, 0.69), G.dot('#8d9398'))
            R._flag(m, P.timber('#8e2f27'), (s * 5.6, -4.4), 5.2, 0.9, 2.8, RED if s < 0 else '#c08a35', lod, s)
        _shield(m, (2.0, -3.6, 0.6), 0.6, 10, 1.25, lod)
        P.crate(m, (-2.4, -4.0, 0), (-1.5, -3.2, 0.8), P.timber('#8a6b49')['X'], wood['X'])
        cols.append(((-2.4, -4.0, 0), (-1.5, -3.2, 0.8)))
    return L._out(m, cols, 8.5)


def siege_bow(spec, lod=0):
    """A siege bow on its carriage, one arm gone and a wheel off, with the bolt still in it."""
    m, rnd = _begin(spec, lod)
    wood, dark, iron = P.timber(OLD), P.timber('#42332a'), _iron()
    T = Matrix.Translation((0, 0, 0.1)) @ Matrix.Rotation(0.13, 4, 'Y')

    def beam(a, b, w, d, mat):
        m.strut(tuple(T @ Vector(a)), tuple(T @ Vector(b)), w, d, mat)
    for s in (-1, 1):
        beam((s * 0.8, -2.6, 0.9), (s * 0.8, 2.8, 0.9), 0.24, 0.3, wood['X'])
        beam((s * 0.8, 0.6, 0.9), (s * 0.35, -0.6, 2.2), 0.18, 0.18, wood['X'])
    for y in (-2.0, 0.4, 2.4):
        beam((-1.0, y, 0.9), (1.0, y, 0.9), 0.2, 0.2, dark['X'])
    beam((0, 3.2, 1.6), (0, -3.6, 2.75), 0.36, 0.32, wood['X'])  # the stock, and the groove of the bolt
    beam((0, 2.6, 1.95), (0, -4.3, 3.12), 0.1, 0.1, dark['X'])
    m.lathe([(0.0, 0.9), (0.14, 0), (0, -0.1)], iron, n=4, smooth=False, M=T @ Matrix.Translation((0, -4.3, 3.12)) @ Matrix.Rotation(math.radians(80), 4, 'X'))
    bow = [((0, -2.9, 2.7), 0.2), ((1.1, -3.0, 2.8), 0.17), ((2.2, -2.5, 2.8), 0.13), ((2.9, -1.6, 2.75), 0.08)]
    m.tube([(tuple(T @ Vector(p)), r) for p, r in bow], dark['X'], n=7 if lod == 0 else 4, cap_end=True)
    m.tube([(tuple(T @ Vector((-p[0] * 0.42, p[1] - 0.02, p[2]))), r) for p, r in bow[:3]], dark['X'], n=7 if lod == 0 else 4, cap_end=True)
    k = 16 if lod == 0 else 9
    for M in (T @ Matrix.Translation((-1.15, 1.7, 0.75)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), T @ Matrix.Translation((1.15, 1.7, 0.75)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), T @ Matrix.Translation((-1.15, -1.8, 0.75)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), Matrix.Translation((2.4, -1.9, 0.1)) @ Matrix.Rotation(0.1, 4, 'X')):
        m.lathe([(0.62, -0.09), (0.8, -0.09), (0.8, 0.09), (0.62, 0.09)], dark['X'], n=k, smooth=False, loop=True, M=M)
        m.lathe([(0.0, -0.14), (0.16, -0.14), (0.16, 0.14), (0, 0.14)], iron, n=7, smooth=False, M=M)
        if lod < 2:
            for j in range(4):
                a = math.pi * j / 4
                m.strut(tuple(M @ Vector((0.7 * math.cos(a), 0.7 * math.sin(a), 0))), tuple(M @ Vector((-0.7 * math.cos(a), -0.7 * math.sin(a), 0))), 0.09, 0.07, wood['X'])
    if lod < 2:
        for j in range(4):
            m.strut((-2.4 + 0.2 * j, -2.4, 0.1 + 0.02 * j), (-2.1 + 0.22 * j, 1.6, 0.12), 0.1, 0.1, wood['X'])
    return L._out(m, [((-1.4, -2.9, 0), (1.4, 3.0, 1.9)), ((-0.4, -4.2, 1.6), (0.4, 3.2, 3.2)), ((1.6, -2.7, 0), (3.2, -1.1, 0.3))], 3.6)


def _lying(x, y, bearing, up=0.02):
    """A place on level ground for a thing that lies: its length (Z) runs at `bearing`, its flat side (Y) looks up."""
    d = Vector((math.cos(bearing), math.sin(bearing), 0))
    n = Vector((0, 0, 1))
    return Matrix.Translation((x, y, up)) @ Matrix((n.cross(d), n, d)).transposed().to_4x4()


def _blade(m, M, z0, z1, w, steel, point=False):
    """A length of a snapped blade from z0 to z1: broken across aslant at its upper end, or the point's half, broken at its lower one."""
    v = []
    for z, end in ((z0, 0), (z1, 1)):
        for x, y, tooth in ((-w, 0, 0.6), (0, -w * 0.34, -0.7), (w, 0, -1.9), (0, w * 0.34, 0.2)):
            k = 0.04 if point and end else 1
            v.append((x * k, y * k, z + (0 if point == bool(end) else tooth * w * (-1 if point else 1))))
    o, up = M @ Vector((0, 0, (z0 + z1) / 2)), M.to_3x3() @ Vector((0, 0, 1))
    m.add(v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], steel, smooth=False, M=M, hint=lambda c: (c - o) - up * (c - o).dot(up))
    m.add(v[:4] if point else v[4:], [(0, 1, 2, 3)], steel, smooth=False, M=M, hint=-up if point else up)


def _splinters(m, M, z, way, lod):
    """The torn end of a shaft: slivers of unlike length."""
    for k in range(4 if lod == 0 else 2):
        a = 1.7 * k
        m.lathe([(0.013, z - way * 0.03), (0, z + way * (0.2 - 0.04 * k))], P.timber(OLD)['Z'], n=3, smooth=False, M=M @ Matrix.Translation((0.016 * math.cos(a), 0.016 * math.sin(a), 0)),
                hint=lambda c, o=M: Vector((c - o.translation).cross((o.to_3x3() @ Vector((0, 0, 1)))).cross((o.to_3x3() @ Vector((0, 0, 1)))) * -1))


def _spear_broken(m, odd, at, long, lean, yaw, lod, tuft, hangs):
    """A spear whose shaft snapped half way: the stump stands in the line, the rest hangs from the break or lies before it."""
    wood, n = P.timber(OLD)['Z'], 5 if lod == 0 else 3
    M, b = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X'), long * odd.uniform(0.4, 0.58)
    m.lathe([(0.032, -0.4), (0.029, b)], wood, n=n, smooth=False, M=M)
    _splinters(m, M, b, 1, lod)
    top, rest = M @ Vector((0, 0, b)), long - b
    if hangs:  # still held by a few threads of the wood, its head on the ground
        a = math.radians(yaw - 90 + odd.uniform(25, 50))
        flat = math.sqrt(max(0.01, rest ** 2 - (top.z - 0.04) ** 2))
        d = (Vector((top.x + flat * math.cos(a), top.y + flat * math.sin(a), 0.04)) - top).normalized()
        side = d.cross(Vector((0, 0, 1))).normalized()
        A = Matrix.Translation(top) @ Matrix((side, d.cross(side), d)).transposed().to_4x4()
    else:
        a = odd.uniform(-0.5, 0.5) + (0 if odd.random() < 0.5 else math.pi)
        A = _lying(at[0] - 0.5 * rest * math.cos(a), -0.95 + odd.uniform(-0.2, 0.15) - 0.5 * rest * math.sin(a), a, 0.035)
        _splinters(m, A, 0, -1, lod)
    m.lathe([(0.028, 0), (0.026, rest - 0.3)], wood, n=n, smooth=False, M=A)
    m.lathe([(0.02, rest - 0.34), (0.06, rest - 0.2), (0, rest + 0.16)], _iron(), n=4, smooth=False, M=A)
    if tuft:
        m.lathe([(0.03, rest - 0.34), (0.1, rest - 0.5), (0.02, rest - 0.62)], G.dot(RED), n=5, smooth=False, M=A)


def _shield_split(m, at, r, yaw, lean, lod):
    """A shield cloven from its rim to its foot: two halves that gape above."""
    S, n = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X'), 7 if lod == 0 else 4
    ring = ((1.02, 0.0), (0.96, 0.07), (0.5, 0.16), (0.22, 0.2), (0.03, 0.27))
    for s in (-1, 1):
        M = S @ Matrix.Translation((s * 0.03, -r, 0)) @ kit.rot_z(-s * 9) @ Matrix.Translation((0, r, 0))
        v = [(s * r * q * math.sin(math.pi * k / n) + s * (0.035 * ((k + j) % 2) if k in (0, n) else 0), r * q * math.cos(math.pi * k / n), z) for j, (q, z) in enumerate(ring) for k in range(n + 1)]
        f = [(j * (n + 1) + k, j * (n + 1) + k + 1, (j + 1) * (n + 1) + k + 1, (j + 1) * (n + 1) + k) for j in range(4) for k in range(n)]
        up = M.to_3x3() @ Vector((0, 0, 1))
        m.add(v, f, G.dot(RUST), smooth=False, M=M, hint=up)
        m.add([(x, y, z - 0.03) for x, y, z in v], f, G.dot(RUST), smooth=False, M=M, hint=-up)
        rim = [M @ Vector((s * r * 1.01 * math.sin(math.pi * k / n), r * 1.01 * math.cos(math.pi * k / n), 0.02)) for k in range(n + 1)]
        m.tube([(tuple(p), 0.03) for p in rim], _iron(), n=4, smooth=False, cap_start=True, cap_end=True)


def spear_line(spec, lod=0):
    """Where a line stood: spears set in the ground at a slant, shields between them. About one spear in three is broken, two shields are cloven,
    and two blades snapped off in the earth before them."""
    m, rnd = _begin(spec, lod)
    cols, hw = [], spec['w'] / 2 - 0.4
    n, odd = 15 if lod < 2 else 8, random.Random('snapped')  # a run of its own, so every whole spear stands as it stood
    for k in range(n):
        x = -hw + 2 * hw * k / (n - 1)
        if k % 6 == 4:
            continue
        at, long, lean, yaw = (x, rnd.uniform(-0.3, 0.5), 0), rnd.uniform(2.3, 3.0), 0.62 + rnd.uniform(-0.12, 0.16), rnd.uniform(-14, 14)
        if lod < 2 and k in (1, 6, 9, 13):
            _spear_broken(m, odd, at, long, lean, yaw, lod, k % 2 == 0, k == 9)
            continue
        _spear(m, at, long, lean, yaw, lod, tuft=k % 2 == 0)
    if lod < 2:
        for k in range(6):
            x = -hw + 0.8 + (2 * hw - 1.6) * k / 5
            at, yaw, lean = (x, 0.5 + rnd.uniform(-0.2, 0.2), 0.55 if k % 3 else 0.12), rnd.uniform(-20, 20), 1.25 if k % 3 else 0.1
            (_shield_split if k in (1, 3) else _shield)(m, at, 0.62, yaw, lean, lod)
            if k in (2, 4, 5):  # the back of one that leans: one walks round the line
                A = Matrix.Translation(at) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X')
                m.lathe([(0.6, 0.01), (0, 0.01)], P.timber(OLD)['Z'], n=14 if lod == 0 else 7, smooth=False, M=A, hint=A.to_3x3() @ Vector((0, 0, -1)))
        steel = P.flat('#767a7e', name='fallenSteel')
        for x, y, tall, lean, yaw in ((-2.9, -0.85, 0.42, 0.2, 40), (2.2, -1.05, 0.3, -0.25, 130)):  # snapped blades, and the point of one
            _blade(m, Matrix.Translation((x, y, 0)) @ kit.rot_z(yaw) @ Matrix.Rotation(lean, 4, 'X'), -0.3, tall, 0.036, steel)
        _blade(m, _lying(2.75, -1.2, 0.5), -0.2, 0.34, 0.036, steel, point=True)
    _torn(m, (-hw * 0.4, 0.75, 3.2), 1.5, 2.2, RED, lod, 0.3, strips=3)
    for x in (-hw * 0.4 - 0.05, -hw * 0.4 + 1.55):
        m.strut((x, 0.75, -0.3), (x, 0.75, 3.35), 0.07, 0.07, P.timber(OLD)['Z'])
    cols.append(((-hw, -0.4, 0), (hw, 1.0, 1.0)))
    return L._out(m, cols, 3.6)


def generals_seat(spec, lod=0):
    """Where the general would not lie down: a stone seat facing the enemy, empty, the ground before it worn to a hollow by
    pacing; his black banner behind it, whole, and a horseshoe of lances nobody has dared to move."""
    m, rnd = _begin(spec, lod)
    cols, worn, wood = [], _worn(), P.timber(OLD)
    for z0, z1, h in ((-1.6, 0.4, 4.4), (0.4, 0.8, 3.0)):
        m.lathe([(h + 0.15, z0), (h, z1), (0, z1)], worn, n=8, smooth=False, M=Matrix.Translation((0, 1.2, 0)) @ kit.rot_z(22.5))
        w = h * 0.9
        cols.append(((-w, 1.2 - w, z0), (w, 1.2 + w, z1)))
        cols.append(((-w - 0.35, 0.85 - w, z0), (w + 0.35, 1.55 + w, z1 - 0.2)))  # half a step before each: one walks up 0.3 m and no more, and there is no leaping
    m.box((-1.1, 0.4, 0.8), (1.1, 1.9, 1.55), worn)
    m.taper((0, 2.0), 0.8, 3.6, (2.5, 0.5), (2.0, 0.4), worn)
    for s in (-1, 1):
        m.box((s * 1.05 - 0.2, 0.35, 1.5), (s * 1.05 + 0.2, 1.9, 2.1), worn)
        m.box((s * 1.05 - 0.24, 0.3, 2.1), (s * 1.05 + 0.24, 1.0, 2.25), G.dot(GILT))
    cols += [((-1.25, 0.35, 0.8), (1.25, 1.85, 1.6)), ((-1.25, 1.75, 0.8), (1.25, 2.25, 3.6))]
    m.strut((0, 3.1, 0.5), (0, 3.1, 13.0), 0.26, 0.26, wood['Z'])
    m.strut((-2.0, 3.0, 12.3), (2.0, 3.0, 12.3), 0.14, 0.14, wood['X'])
    m.lathe([(0.16, 13.0), (0.3, 13.3), (0.08, 13.8), (0, 15.0)], G.dot(GILT), n=8, smooth=False, M=Matrix.Translation((0, 3.1, 0)))
    cols.append(((-0.2, 2.9, 0.5), (0.2, 3.3, 8)))
    hang = lambda u, v: Vector((-1.8 + 3.6 * u, 2.9 - 0.25 * math.sin(2.6 * v + 1.5 * u), 12.2 - 8.0 * v))
    market._sheet(m, [market.cloth('#2c2a2e')], hang, 4 if lod == 0 else 2, 8 if lod == 0 else 3, up=Vector((0, -1, 0)))
    if lod < 2:
        for u0, u1 in ((0.0, 0.08), (0.92, 1.0)):  # its gold edges
            market._sheet(m, [market.cloth('#c79a45')], lambda u, v, a=u0, b=u1: hang(a + (b - a) * u, v) + Vector((0, -0.03, 0)), 1, 8 if lod == 0 else 3, up=Vector((0, -1, 0)))
        market._sheet(m, [market.cloth(RED)], lambda u, v: hang(0.3 + 0.4 * u, 0.18 + 0.2 * v) + Vector((0, -0.03, 0)), 2, 2, up=Vector((0, -1, 0)))
    for k in range(13 if lod < 2 else 7):
        a = math.radians(-35 + 250 * k / (12 if lod < 2 else 6))
        _spear(m, (6.3 * math.cos(a), 1.0 + 6.0 * math.sin(a), 0), rnd.uniform(3.2, 3.7), rnd.uniform(-0.05, 0.05), rnd.uniform(0, 360), lod, tuft=True)
    return L._out(m, cols, 15)


BUILDINGS = [
    ('generalsSeat', 14.0, 14.0, {'land': 'generalsSeat'}),
    ('fallenGod', 148.0, 76.0, {'land': 'fallenGod'}),
    ('swordGrave', 26.0, 26.0, {'land': 'swordGrave'}),
    ('lastBanner', 8.0, 8.0, {'land': 'lastBanner'}),
    ('brokenBanner', 5.0, 5.0, {'land': 'brokenBanner'}),
    ('warArch', 17.0, 8.0, {'land': 'warArch'}),
    ('warArches', 27.0, 8.0, {'land': 'warArch', 'two': True}),
    ('warWall', 16.0, 6.0, {'land': 'warWall'}),
    ('warKeep', 21.0, 18.0, {'land': 'warKeep'}),
    ('godCourt', 38.0, 38.0, {'land': 'godCourt'}),
    ('generalsMound', 26.0, 28.0, {'land': 'generalsMound'}),
    ('campTentRed', 6.4, 6.4, {'land': 'roundTent', 'cloths': ('#d8c7a3', '#a8473a')}),
    ('campTentPlain', 6.0, 6.0, {'land': 'roundTent', 'cloths': ('#d8c7a3',)}),
    ('campPavilion', 19.0, 13.0, {'land': 'campPavilion', 'cloths': ('#d8c7a3', '#9c382c')}),
    ('siegeBow', 7.0, 9.0, {'land': 'siegeBow'}),
    ('spearLine', 10.0, 3.0, {'land': 'spearLine'}),
]
L.RECIPES.update({'generalsSeat': generals_seat, 'fallenGod': fallen_god, 'swordGrave': sword_grave, 'lastBanner': last_banner, 'brokenBanner': broken_banner, 'warArch': war_arch, 'warWall': war_wall, 'warKeep': war_keep,
                  'godCourt': god_court, 'generalsMound': generals_mound, 'roundTent': camp_tent, 'campPavilion': camp_pavilion, 'siegeBow': siege_bow, 'spearLine': spear_line})
