"""Bark for trees as wide as a house: plates with deep furrows between them, drawn with inked cracks, and moss on one side.

The skin goes through exactly the points the plain tube or bole had; a furrow only ever goes inwards. So a tree's outline, its door, what stands on it
and what one bumps into stay as they are. Near by (lod 0) a furrow is cut in; further off it is a dark strip; far off the plates alone are drawn, in two halves.

  b = Rind('#7c6a4e')                      the colours, made once for a tree
  b.tube(m, stations, n=16, lod=lod)       for Model.tube: a bole, a root, a bough
  b.skin(m, rings, centres, lod, gone)     for a skin whose rings are given, with holes: `gone` holds (row, side)
"""
import math

import numpy as np
from mathutils import Vector

import kit
import parts as P

UP = Vector((0, 0, 1))
MOSSY = Vector((-0.77, -0.6, 0.22)).normalized()  # the damp side: to the left of who comes to the front
WIDE = 1.5  # metres of bark across one picture; along the grain it is laid once from ring to ring, there and back


def _rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def _waves(size, seed, low, high):
    """Soft blotches that meet themselves at the edges, about -1..1."""
    rnd = np.random.default_rng(seed)
    y, x = np.mgrid[0:size, 0:size] / size * 2 * math.pi
    out = sum(np.sin(a * x + b * y + p) / math.hypot(a, b * 0.6 + 0.3) for a, b, p in
              ((int(rnd.integers(-high, high + 1)), int(rnd.integers(low, high + 1)), rnd.uniform(0, 6.283)) for _ in range(14)))
    return out / np.abs(out).max()


def drawn(hexcol, moss=None, size=256, seed=3):
    """The picture: long plates in three tones, a lit left edge, a dark crack round each, fine lines down the grain; and moss over them in clumps."""
    rnd = np.random.default_rng(seed)
    across, tall = 6, 2
    y, x = (np.mgrid[0:size, 0:size] + 0.5) / size
    x = x + 0.018 * np.sin(2 * math.pi * (2 * y + 0.3)) + 0.012 * np.sin(2 * math.pi * (3 * y + x))
    pts = [((i + 0.5 + rnd.uniform(-0.3, 0.3)) / across, (j + 0.5 * (i % 2) + rnd.uniform(-0.25, 0.25)) / tall, rnd.uniform()) for i in range(across) for j in range(tall)]
    near, next_, tone, side, end = np.full(x.shape, 9.0), np.full(x.shape, 9.0), np.zeros(x.shape), np.zeros(x.shape), np.zeros(x.shape)
    for px, py, t in pts:
        dx, dy = (x - px + 0.5) % 1 - 0.5, (y - py + 0.5) % 1 - 0.5
        d = np.sqrt((dx * across) ** 2 + (dy * tall * 0.8) ** 2)
        closer = d < near
        next_ = np.where(closer, near, np.minimum(next_, d))
        tone, side, end, near = np.where(closer, t, tone), np.where(closer, dx * across, side), np.where(closer, np.abs(dy * tall), end), np.where(closer, d, near)
    edge = next_ - near
    value = np.choose((tone * 3).astype(int).clip(0, 2), (0.88, 1.0, 1.1))
    grain = np.sin(2 * math.pi * (23 * x + 1.5 * np.sin(2 * math.pi * y) + 5 * tone))
    value = value * np.where(grain > 0.82, 0.88, 1.0)
    value = np.where((edge < 0.34) & (side < -0.05), value * 1.16, np.where((edge < 0.3) & (side > 0.05), value * 0.84, value))
    out = _rgb(hexcol)[None, None] * value[..., None]
    crack = edge < (0.15 + 0.05 * np.sin(2 * math.pi * 3 * y)) * np.where(end > 0.42, 0.4, 1.0)  # broad down the grain, thin across it
    out[crack] = _rgb(hexcol) * 0.42
    if moss:
        w = _waves(size, seed + 5, 1, 5) + 0.35 * _waves(size, seed + 9, 6, 14)
        w = w - 0.6 * np.exp(-(np.minimum(y, 1 - y) / 0.07) ** 2)  # thin at both ends, where the next plate may have none
        for level, lit in ((0.1, 0.72), (0.17, 1.0), (0.5, 1.12)):
            out = np.where((w > level)[..., None], _rgb(moss)[None, None] * lit, out)
        out = np.where((crack & (w < 0.3))[..., None], _rgb(moss)[None, None] * 0.5, out)
    return np.clip(out, 0, 1).astype(np.float32)


class Rind:
    def __init__(self, hexcol, moss='#5f6b3a'):
        tag = hexcol.lstrip('#')
        self.plate = kit.decal('woodRind' + tag, hexcol, drawn(hexcol))
        self.moss = kit.decal('woodRindMoss' + tag, hexcol, drawn(hexcol, moss))
        self.cleft = P.flat('#' + ''.join(f'{int(255 * v * 0.46):02x}' for v in _rgb(hexcol)), name='woodCleft' + tag)

    @property
    def mats(self):
        return self.plate, self.moss, self.cleft

    def tube(self, m, stations, n=6, lod=0, side_ref=UP, cap_start=False, cap_end=False, row=2.6, furrows=None):
        """As Model.tube, through the same points. `furrows`: None, only where it is thick enough to be worth them."""
        pts, rad = [Vector(p) for p, _ in stations], [r for _, r in stations]
        rings = []
        for i, p in enumerate(pts):
            along = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            x = along.cross(Vector(side_ref))
            x = x.normalized() if x.length > 1e-4 else Vector((1, 0, 0))
            up = x.cross(along).normalized()
            rings.append([p + rad[i] * (math.cos(2 * math.pi * j / n) * x + math.sin(2 * math.pi * j / n) * up) for j in range(n)])
        self.skin(m, rings, pts, lod, row=row, cap_start=cap_start, cap_end=cap_end, furrows=max(rad) > 0.7 if furrows is None else furrows)

    def skin(self, m, rings, centres, lod, gone=(), row=2.6, cap_start=False, cap_end=False, furrows=True):
        n, centres = len(rings[0]), [Vector(c) for c in centres]
        rings = [[Vector(p) for p in r] for r in rings]
        side = sum((r[1] - r[0]).length for r in rings) / len(rings)
        parts = 2 if lod == 0 and furrows and side > 1.75 else 1  # a very wide side carries two plates
        side /= parts
        row = max(row, 2.6 * side)  # broad plates are long ones
        fine = []  # (row it belongs to, points round, centre)
        for j in range(len(rings) - 1):
            far = max((q - p).length for p, q in zip(rings[j], rings[j + 1]))
            k = max(1, math.ceil(far / (row if lod == 0 else row * 2.2))) if furrows and lod < 2 else 1
            for a in range(k):
                fine.append((j, [p.lerp(q, a / k) for p, q in zip(rings[j], rings[j + 1])], centres[j].lerp(centres[j + 1], a / k)))
        fine.append((len(rings) - 2, rings[-1], centres[-1]))
        cells, verts, wide = n * parts, [], 3 if furrows and lod == 0 else 2 if furrows else 1
        for h, (_, ring, mid) in enumerate(fine):
            for c in range(cells):
                p, q = ring[c // parts], ring[(c // parts + 1) % n]
                a, b = p.lerp(q, (c % parts) / parts), p.lerp(q, (c % parts + 1) / parts)
                verts.append(a)
                if wide > 1:
                    e = 0.7 + 0.13 * math.sin(2.4 * c + 1.9 * h) + 0.05 * math.sin(5.1 * c - 0.8 * h)  # where this plate ends: the furrow winds
                    verts.append(a.lerp(b, e))
                    if wide == 3:
                        g, size = a.lerp(b, (e + 1) / 2), (a - mid).length
                        verts.append(g.lerp(mid, min(0.42, 0.15 * size, 0.55 * (b - a).length) * (0.75 + 0.25 * math.sin(3.7 * c + h)) / max(size, 1e-6)))
        step = cells * wide
        mids = [f[2] for f in fine]
        shown = [wide == 1 or sum((fine[h][1][c // parts] + fine[h][1][(c // parts + 1) % n]).z / 2 - mids[h].z for h in range(len(fine))) > -0.45 * sum((fine[h][1][c // parts] - mids[h]).length for h in range(len(fine)))
                 for c in range(cells)]  # the side a root lies on has no furrow: nobody sees it
        faces, kinds = [], []
        for h in range(len(fine) - 1):
            for c in range(cells):
                if (fine[h][0], c // parts) in gone:
                    continue
                for w in range(wide if shown[c] else 1):
                    a, b = c * wide + w, (c * wide + (w + 1 if shown[c] else wide)) % step
                    faces.append((h * step + a, h * step + b, (h + 1) * step + b, (h + 1) * step + a))
                    kinds.append((h, c, w))

        def out(c):  # away from the middle line, whichever way it runs there
            i = min(range(len(mids) - 1), key=lambda k: (mids[k].lerp(mids[k + 1], 0.5) - c).length_squared)
            line = mids[i + 1] - mids[i]
            t = max(0.0, min(1.0, (c - mids[i]).dot(line) / max(line.length_squared, 1e-9)))
            return c - mids[i].lerp(mids[i + 1], t)
        used = {k: i for i, k in enumerate(sorted({k for f in faces for k in f}))}
        new = m.add([verts[k] for k in used], [tuple(used[k] for k in f) for f in faces], self.plate, smooth=True, hint=out)
        assert len(new) == len(faces), 'a face of the bark fell away'
        broad = [sum((verts[(h * cells + c) * wide + 1 if wide > 1 else h * step + (c + 1) % cells] - verts[(h * cells + c) * wide]).length for h in range(len(fine))) / len(fine) for c in range(cells)]
        cleft, moss = m._slot(self.cleft), m._slot(self.moss)
        for face, want, (h, c, w) in zip(new, faces, kinds):
            if w:
                face.material_index = cleft
                continue
            face.normal_update()
            way = face.normal
            damp = way.dot(MOSSY) + 0.16 * math.sin(1.7 * c + 0.9 * h) + 0.12 * math.sin(4.3 * h - c)
            if damp > 0.74:
                face.material_index = moss
            span = min(1.0, max(broad[c], 0.12) / WIDE)  # one width for the whole length, so that the drawing runs on over every joint
            u0 = (0.5 + 0.5 * math.sin(12.9 * c + 0.7)) * (1 - span)
            uv = {want[0]: (u0, h % 2), want[1]: (u0 + span, h % 2), want[2]: (u0 + span, (h + 1) % 2), want[3]: (u0, (h + 1) % 2)}
            for loop in face.loops:
                co = loop.vert.co
                i = min(want, key=lambda k: (verts[k] - co).length_squared)
                loop[m.detail].uv = uv[i]
        for on, h, sign in ((cap_start, 0, -1), (cap_end, len(fine) - 1, 1)):
            if on:
                axis = (mids[-1] - mids[-2]) if sign > 0 else (mids[0] - mids[1])
                m.add(verts[h * step:(h + 1) * step], [tuple(c * wide + w for c in range(cells) for w in range(wide if shown[c] else 1))], self.cleft, smooth=False, hint=tuple(axis))


class Smooth(Rind):
    """Bark of one plain colour, laid smoothly along the trunk as before the plates and furrows: for trees that keep that look, and their sheet."""
    def __init__(self, mat):
        self.plate = self.moss = self.cleft = mat

    @property
    def mats(self):
        return (self.plate,)

    def tube(self, m, stations, n=6, lod=0, side_ref=UP, cap_start=False, cap_end=False, row=2.6, furrows=None):
        m.tube(stations, self.plate, n=n, smooth=True, cap_start=cap_start, cap_end=cap_end, side_ref=side_ref)
