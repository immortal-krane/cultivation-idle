"""Parts shared by the abode's furniture (recipes in furniture/): the abode's colours, brushwork drawn
in code, a flat picture laid on a face, and the stand a hanging scroll or board is shown on.

The game fits each piece inside its footprint (abodeRooms.ts FURNITURE: w along X, d along Y, h up),
so a recipe builds to that size, centred on the origin, standing on z 0, its front facing -Y.
"""
import math

import numpy as np

import kit
import parts as P

# The abode's colours (RoomMode.tsx C), so a model sits with the pieces still drawn from shapes.
WOOD, LACQUER, RED, GOLD, CREAM = '#6b4a2e', '#3a2420', '#8f2b22', '#c9a24a', '#ece5d3'
STONE, CLOTH, SOIL, LEAF, PAPER = '#8d8a80', '#a8443a', '#3b2a1c', '#3f6e36', '#efe6cf'
BRONZE, JADE, IRON, WATER, INK = '#8a6a3a', '#4fbf9f', '#4a4d52', '#5fa7b8', '#231b17'


def mat(hexcol, scale=5, depth=0.12):
    return P.flat(hexcol, scale=scale, depth=depth)


class Brush(P.Canvas):
    """A Canvas that can also draw brush strokes: round-ended lines, thick to thin."""

    def stroke(self, pts, w0, w1=None, hexcol=INK):
        """A stroke through points (x, y from 0 to 1), `w0` wide at its start and `w1` at its end
        (shares of the picture's width)."""
        w1 = w0 if w1 is None else w1
        y, x = np.mgrid[0:self.h, 0:self.w]
        px, py = (x + 0.5) / self.w, (y + 0.5) / self.w
        hit = np.zeros(px.shape, bool)
        total = sum(math.dist(a, b) for a, b in zip(pts, pts[1:])) or 1
        run = 0.0
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            ay, by = ay * self.h / self.w, by * self.h / self.w
            dx, dy = bx - ax, by - ay
            ln2 = dx * dx + dy * dy or 1e-9
            t = np.clip(((px - ax) * dx + (py - ay) * dy) / ln2, 0, 1)
            d = np.hypot(px - (ax + t * dx), py - (ay + t * dy))
            seg = math.sqrt(ln2)
            share = (run + t * seg) / total
            hit |= d <= (w0 + (w1 - w0) * share) / 2
            run += seg
        self.px[hit] = P.rgb(hexcol)
        return self

    def glyph(self, cx, cy, size, seed, hexcol=INK, weight=0.13):
        """A made-up character in brushwork, put together the way characters are: split side by side
        or top over bottom, each part a box, level strokes on an upright, dots, or a pair of falling
        strokes, chosen by `seed`. Not a real word, so it says nothing wrong."""
        rng = np.random.default_rng(seed)
        wt = size * weight
        aspect = self.w / self.h

        def to(u, v, box):
            x0, y0, x1, y1 = box
            return (cx + (x0 + (x1 - x0) * (u + 1) / 2) * size / 2, cy + (y0 + (y1 - y0) * (v + 1) / 2) * size / 2 * aspect)

        def line(box, pts, a=1.0, b=None):
            self.stroke([to(u, v, box) for u, v in pts], wt * a, wt * (a if b is None else b), hexcol)

        def part(box, kind):
            if kind == 'box':
                line(box, [(-0.7, 0.7), (-0.75, -0.7)], 0.9)
                line(box, [(-0.7, 0.7), (0.7, 0.72), (0.65, -0.7)], 0.9, 0.7)
                line(box, [(-0.7, -0.68), (0.66, -0.66)], 0.8)
                if rng.random() < 0.5:
                    line(box, [(-0.65, 0.0), (0.6, 0.02)], 0.7)
            elif kind == 'level':
                n = int(rng.integers(2, 5))
                for k in range(n):
                    v = 0.8 - 1.6 * k / (n - 1)
                    w = 0.9 if k in (0, n - 1) and rng.random() < 0.6 else 0.6
                    line(box, [(-w, v), (w, v + 0.05)], 0.9, 0.75)
                u = rng.uniform(-0.2, 0.2)
                line(box, [(u, 0.95), (u, -0.95)] + ([(u - 0.25, -0.75)] if rng.random() < 0.5 else []), 1.0, 0.6)
            elif kind == 'dots':
                for k in range(int(rng.integers(2, 4))):
                    v = 0.65 - k * 0.6
                    line(box, [(-0.3, v + 0.15), (0.15, v - 0.15)], 1.1, 0.5)
            elif kind == 'fall':
                line(box, [(0.1, 0.9), (0.0, 0.2), (-0.85, -0.9)], 0.9, 0.4)
                line(box, [(0.0, 0.2), (0.85, -0.85)], 0.6, 1.3)
                if rng.random() < 0.6:
                    line(box, [(-0.75, 0.45), (0.75, 0.5)], 0.9)
            else:  # 'hook': an upright with a hook and a stroke across
                line(box, [(-0.8, 0.55), (0.8, 0.6)], 0.9)
                line(box, [(0.3, 0.95), (0.3, -0.85), (-0.15, -0.6)], 1.0, 0.5)
                line(box, [(-0.55, 0.15), (-0.75, -0.35)], 0.8, 0.5)

        kinds = ['box', 'level', 'dots', 'fall', 'hook']
        split = rng.random()
        if split < 0.4:
            k = rng.uniform(-0.3, -0.1)
            part((-1, -1, k - 0.05, 1), kinds[int(rng.integers(0, 5))] if rng.random() < 0.6 else 'dots')
            part((k + 0.1, -1, 1, 1), kinds[int(rng.integers(0, 5))])
        elif split < 0.75:
            k = rng.uniform(-0.1, 0.2)
            part((-0.8, k + 0.1, 0.8, 1), kinds[int(rng.integers(0, 5))])
            part((-1, -1, 1, k - 0.05), kinds[int(rng.integers(0, 5))])
        else:
            part((-1, -1, 1, 1), kinds[int(rng.integers(0, 5))])
        return self

def picture_on(m, material, corners, sharp=2.0, hint=None):
    """A flat picture (a `decal` material) on the four corners given, bottom-left first going round."""
    a, b, c, d = corners
    w = math.dist(a, b)
    h = math.dist(a, d)
    m.add([a, b, c, d], [(0, 1, 2, 3)], material, smooth=False, hint=hint,
          detail=[(0, 0), (1, 0), (1, 1), (0, 1)], uv=[(0, 0), (w * sharp, 0), (w * sharp, h * sharp), (0, h * sharp)])


def disc_picture(m, material, r, z, n=48, sharp=1.5, centre=(0, 0)):
    """A round picture lying face up at height `z`."""
    cx, cy = centre
    verts = [(cx, cy, z)] + [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
    detail = [((v[0] - cx) / (2 * r) + 0.5, (v[1] - cy) / (2 * r) + 0.5) for v in verts]
    uv = [((v[0] - cx + r) * sharp, (v[1] - cy + r) * sharp) for v in verts]
    m.add(verts, faces, material, smooth=False, hint=kit.UP, detail=detail, uv=uv)


def scroll_stand(m, w, d, h, wood, foot_mat=None, cap_ends=True):
    """The upright frame a scroll or a board hangs in: two posts on long feet, a crossbar with turned-up
    ends. Returns the inner width and the height under the crossbar."""
    foot_mat = foot_mat or wood
    post = 0.07
    x = w / 2 - post / 2 - 0.02
    for sx in (-1, 1):
        m.box((sx * x - post / 2, -post / 2, 0.08), (sx * x + post / 2, post / 2, h - 0.04), wood, skip=('bottom',))
        # A long foot, rounded by a taper at each end, and a small brace up the post.
        m.taper((sx * x, 0), 0, 0.09, (0.12, d), (0.09, d - 0.06), foot_mat)
        for sy in (-1, 1):
            m.strut((sx * x, sy * 0.1, 0.08), (sx * x, sy * 0.02, 0.28), 0.04, 0.03, wood)
    bar = h - 0.06
    m.box((-w / 2, -0.045, bar), (w / 2, 0.045, bar + 0.07), wood)
    if cap_ends:
        for sx in (-1, 1):
            m.taper((sx * (w / 2 - 0.03), 0), bar + 0.07, h, (0.07, 0.09), (0.04, 0.07), wood)
    m.box((-x, -0.03, 0.3), (x, 0.03, 0.35), wood)
    return 2 * x - post, bar


def hanging_scroll(m, x0, x1, z0, z1, y, picture_mat, roller_mat, sharp=2.0):
    """A scroll hung from a rod: the picture on its front, rollers at the top and the foot, a cord."""
    picture_on(m, picture_mat, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], sharp=sharp, hint=(0, -1, 0))
    m.box((x0, y + 0.001, z0), (x1, y + 0.012, z1), roller_mat, skip=('top', 'bottom'))
    for z, r in ((z1 + 0.02, 0.022), (z0 - 0.02, 0.03)):
        P.pole(m, (x0 - 0.05, y + 0.006, z), (x1 + 0.05, y + 0.006, z), r, roller_mat, n=6)
