"""Shapes several later regions share, so that a gate, a stone lamp or a milestone reads as Chinese from any side: the paifang,
whose beams stop at its posts and whose posts stand between drum stones, and a small stone roof with its corners turned up.

No pieces of its own: cloudland, redland, mire, fens, dunes and wildwood call it.
"""
import math

from mathutils import Matrix, Vector

import kit
import kits
import parts as P
import landmarks as L
import gathering as G

TEAL, GILT, DEEP = '#3c7370', '#d0a03a', '#2f3238'


def stone_roof(m, at, inner, outer, rise, mat, n=4, turn=45, lift=0.26, thick=0.1, lod=0):
    """A little roof cut from one stone: n sides, hollow slopes, every corner turned up. `inner`/`outer`: how far its top and its
    eave reach at a corner. Returns the height it ends at."""
    x, y, z = at
    up = lift * (outer - inner)
    rows = ((outer, up, 0.0), (inner + (outer - inner) * 0.45, up * 0.2 + rise * 0.34, rise * 0.3), (inner, rise, rise)) if lod < 2 else ((outer, up, 0.0), (inner, rise, rise))
    c = math.cos(math.pi / n)

    def ring(r, corner, mid):
        out = []
        for i in range(n):
            a = math.radians(turn) + 2 * math.pi * i / n
            b = a + math.pi / n
            out += [(x + r * math.cos(a), y + r * math.sin(a), z + corner), (x + r * c * math.cos(b), y + r * c * math.sin(b), z + mid)]
        return out
    k, v = 2 * n, ring(outer * 0.97, up - thick, -thick)
    for r in rows:
        v += ring(*r)
    f = [(j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i) for j in range(len(rows)) for i in range(k)]
    m.add(v, f, mat, smooth=False, hint=lambda q: Vector((q.x - x, q.y - y, 0.6)))
    m.add(v[:k], [tuple(range(k))], mat, smooth=False, hint=(0, 0, -1))
    m.add(v[-k:], [tuple(range(k))], mat, smooth=False, hint=(0, 0, 1))
    return z + rise


def gourd(m, at, size, mat, lod=0):
    """The two round swellings and the point that finish a Chinese roof."""
    s = size
    m.lathe([(0.2 * s, 0), (0.34 * s, 0.22 * s), (0.14 * s, 0.46 * s), (0.22 * s, 0.62 * s), (0.06 * s, 0.82 * s), (0, 1.1 * s)], mat, n=8 if lod == 0 else 5, smooth=lod == 0, M=Matrix.Translation(at))


def _drum(m, x, y, mat, lod):
    """A drum stone: a round of stone on edge, on its own small step, holding a gatepost up."""
    s = 1 if y > 0 else -1
    m.box((x - 0.26, y - 0.5, 0.0), (x + 0.26, y + 0.5, 0.62), mat, skip=('bottom',))
    if lod < 2:
        m.lathe([(0, -0.2), (0.46, -0.2), (0.5, -0.12), (0.5, 0.12), (0.46, 0.2), (0, 0.2)], mat, n=14 if lod == 0 else 8, smooth=False,
                M=Matrix.Translation((x, y - s * 0.04, 1.04)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))


def _lintel(m, look, x0, x1, lo, lod, board=None, deep=0.16, post=None):
    """Between two posts: a beam, a row of carved panels, a beam, and a bracing carved like a cloud under each end."""
    paint, gilt = G.dot(TEAL), G.dot(GILT)
    post = post or look.frame
    for z, h in ((lo, 0.42), (lo + 1.12, 0.4)):
        m.box((x0, -deep, z), (x1, deep, z + h), post['X'])
        if lod == 0:  # painted: a blue field in the middle of the beam, a gold line either side of it
            for y in (-1, 1):
                a, b = x0 + (x1 - x0) * 0.2, x1 - (x1 - x0) * 0.2
                y0, y1 = sorted((y * deep, y * (deep + 0.02)))
                m.box((a, y0, z + 0.08), (b, y1, z + h - 0.08), paint)
                for e in (a, b):
                    m.box((e - 0.05, y0, z + 0.05), (e + 0.05, y1 + (0.01 if y > 0 else 0), z + h - 0.05), gilt)
    m.box((x0, -deep * 0.5, lo + 0.42), (x1, deep * 0.5, lo + 1.12), look.wall if lod == 2 else post['X'])
    if lod < 2:
        bays = max(2, round((x1 - x0) / 1.5))
        for y in (-1, 1):
            for k in range(bays):
                c, w = x0 + (x1 - x0) * (k + 0.5) / bays, (x1 - x0) / bays
                y0, y1 = sorted((y * deep * 0.5, y * (deep * 0.5 + 0.04)))
                m.box((c - w / 2 + 0.1, y0, lo + 0.5), (c + w / 2 - 0.1, y1, lo + 1.04), paint)
                m.box((c - w * 0.2, y0, lo + 0.66), (c + w * 0.2, y1 + (0.015 if y > 0 else 0), lo + 0.88), gilt)
        for x, s in ((x0, 1), (x1, -1)):
            for y in (-0.07, 0.07):
                w = min(1.15, (x1 - x0) * 0.3)
                m.add([(x, y, lo), (x + s * w, y, lo), (x + s * w * 0.72, y, lo - 0.2), (x + s * w * 0.4, y, lo - 0.28), (x + s * w * 0.22, y, lo - 0.62), (x, y, lo - 0.75)], [(0, 1, 2, 3, 4, 5)], paint, smooth=False, hint=(0, y, 0))
            # the edge of it, seen from below
            m.add([(x, -0.07, lo - 0.75), (x, 0.07, lo - 0.75), (x + s * w * 0.4, 0.07, lo - 0.28), (x + s * w * 0.4, -0.07, lo - 0.28), (x + s * w, 0.07, lo), (x + s * w, -0.07, lo)], [(0, 1, 2, 3), (3, 2, 4, 5)], paint, smooth=False, hint=(s, 0, -1))
    if board and lod < 2:  # the name, in three gilded squares on black, leaning out over whoever comes
        c, z, (w, h) = (x0 + x1) / 2, lo + 0.82, board
        for y in (-1, 1):
            T = Matrix.Translation((c, y * (deep + 0.1), z)) @ Matrix.Rotation(-y * 0.14, 4, 'X')
            m.box((-w / 2 - 0.1, -0.05, -h / 2 - 0.1), (w / 2 + 0.1, 0.05, h / 2 + 0.1), gilt, M=T)
            m.box((-w / 2, -0.07, -h / 2), (w / 2, 0.07, h / 2), G.dot(DEEP), M=T)
            for k in (-1, 0, 1):
                q = min(w * 0.12, h * 0.3)
                m.box((k * w * 0.31 - q, -0.085, -q), (k * w * 0.31 + q, 0.085, q), gilt, M=T)


def paifang(m, look, cols, mid, high, lod, side=None, low=None, stone=None, post=None, foot=-1.5, lamps=None, board=(2.5, 0.95)):
    """A memorial gateway across a road: posts at +-mid (and +-side), each on a block of stone between its drum stones, the beams
    held between them, brackets, and a roof to every bay, the middle one highest. Returns the height it ends at."""
    stone, post = stone or L.Stones().dressed, post or look.frame
    rows = [(mid, high, 0.34)] + ([(side, low, 0.27)] if side else [])
    for s in (-1, 1):
        for x, h, r in rows:
            x *= s
            m.box((x - r - 0.24, -0.62, foot), (x + r + 0.24, 0.62, 0.42), stone, skip=('bottom',))
            for y in (-0.92, 0.92):
                _drum(m, x, y, stone, lod)
            m.lathe([(r, 0.42), (r * 0.94, h)], post['Z'], n=(12, 8, 5)[lod], smooth=lod == 0, M=Matrix.Translation((x, 0, 0)))
            cols += [((x - r - 0.24, -1.42, foot), (x + r + 0.24, 1.42, 0.62)), ((x - r, -0.75, 0.6), (x + r, 0.75, 1.5)), ((x - r, -r, 1.5), (x + r, r, h))]
    _lintel(m, look, -mid, mid, high - 1.62, lod, board=board, post=post)
    if side:
        for s in (-1, 1):
            a, b = sorted((s * mid, s * side))
            _lintel(m, look, a, b, low - 1.62, lod, deep=0.13, post=post)
    if lod == 0:
        for k in range(5):
            P.brackets(m, -mid + mid * k / 2, 0, high + 0.12, look.frame, [(0, -1), (0, 1)], n=3, reach=0.8)
        for s in (-1, 1) if side else ():
            for k in (0.5, 1):
                P.brackets(m, s * (mid + (side - mid) * k), 0, low + 0.12, look.frame, [(0, -1), (0, 1)], n=2, reach=0.6)
    for s in (-1, 1) if side else ():
        L._hip(m, look, (s * ((mid + side) / 2 + 0.2), 0), ((side - mid) / 2 + 0.05, 0.4), low + 0.18, 0.8, 1.0, lod, lift=0.42, horn=0.8, plate=False)
    end = L._hip(m, look, (0, 0), (mid + 0.25, 0.5), high + 0.18, 1.05, 1.4, lod, lift=0.5, horn=1.2, plate=False, pearl=lod == 0)
    if lamps and lod < 2:
        for s in (-1, 1):
            P.lantern(m, (s * mid * 0.62, 0, high - 1.62), r=0.32, paper=lamps)
    return end


def ragged(m, rnd, at, r, leaf, lod, flat=0.5, count=26, clumps=2):
    """A heap of leaves with a torn edge, made for trees there are many of: one dark ball, a clump or two over it, and sprays
    standing out all round. `leaf`: dark, middle, lit."""
    c, up = Vector(at), Vector((0, 0, 1))
    P.ball(m, tuple(c), r * 0.84, leaf[0], n=(7, 6, 5)[lod], rings=3, squash=(1, 1, flat))
    if lod == 2:
        P.ball(m, tuple(c + up * r * flat * 0.4), r * 0.6, leaf[1], n=5, rings=3, squash=(1, 1, flat))
        return
    for j in range(clumps if lod == 0 else 1):
        a, q = 3.1 * j + c.x * 7, r * rnd.uniform(0.2, 0.42)
        P.ball(m, tuple(c + Vector((q * math.cos(a), q * math.sin(a), r * flat * 0.42))), r * rnd.uniform(0.46, 0.58), leaf[1 + j % 2], n=6, rings=3, squash=(1, 1, flat * 1.1))
    count = count if lod == 0 else count // 2
    for j in range(count):
        a, h = j * 2.399 + c.y, 1 - 1.45 * (j + 0.5) / count
        w = math.sqrt(max(0, 1 - h * h))
        d = Vector((w * math.cos(a), w * math.sin(a), h * flat * 1.1))
        root, side = c + Vector((d.x * 0.74, d.y * 0.74, d.z * 0.86)) * r, Vector((-math.sin(a), math.cos(a), rnd.uniform(-0.35, 0.35)))
        tip = root + Vector((d.x, d.y, d.z * 0.5 + rnd.uniform(-0.2, 0.22))) * r * rnd.uniform(0.36, 0.56) - up * 0.07 * r
        wide = r * rnd.uniform(0.17, 0.25) * (1 if lod == 0 else 1.45)
        mid = root.lerp(tip, 0.45) + up * 0.05 * r
        m.add([tuple(root), tuple(mid - side * wide), tuple(tip), tuple(mid + side * wide)], [(0, 1, 2, 3)], leaf[j % 3], smooth=False, hint=tuple(d + up * 0.6))
