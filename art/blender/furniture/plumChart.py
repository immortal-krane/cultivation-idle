"""The Nine Nines plum chart: a hanging scroll of an ink plum branch with eighty-one blossoms, some filled
in red (the days of winter already counted), the rest left as outlines, in a dark frame."""
import math

import kit
import fparts as F

W, D, H = 1.2, 0.35, 2.0


def chart():
    c = F.Brush('#7a5a3a', 384, 640)
    c.rect(0.08, 0.06, 0.92, 0.94, '#ece2c8')
    trunk = [(0.2, 0.1), (0.32, 0.3), (0.28, 0.46), (0.45, 0.62), (0.58, 0.78), (0.8, 0.86)]
    c.stroke(trunk, 0.05, 0.015)
    branches = [[(0.32, 0.3), (0.55, 0.36), (0.74, 0.34)], [(0.28, 0.46), (0.16, 0.6), (0.2, 0.74)], [(0.45, 0.62), (0.66, 0.6), (0.82, 0.66)], [(0.58, 0.78), (0.46, 0.86)]]
    for b in branches:
        c.stroke(b, 0.022, 0.008)
    # Nine blossoms of nine petals would not fit at this size: nine flowers along the branches, each
    # with a ring of petals, the first five filled.
    spots = [(0.74, 0.34), (0.55, 0.36), (0.2, 0.74), (0.16, 0.6), (0.82, 0.66), (0.66, 0.6), (0.46, 0.86), (0.8, 0.86), (0.36, 0.2)]
    for k, (x, y) in enumerate(spots):
        for p in range(5):
            a = 2 * math.pi * p / 5 + k
            px, py = x + 0.035 * math.cos(a), y + 0.035 * math.sin(a) * 384 / 640
            if k < 5:
                c.disc(px, py * 640 / 640, 0.028, '#c2362b')
            else:
                c.disc(px, py, 0.028, '#7a3a30', ring=0.006)
        c.disc(x, y, 0.012, '#e3b23c')
    for i in range(4):
        c.glyph(0.84, 0.28 - i * 0.05, 0.05, 400 + i, weight=0.12)
    return c.px


def build():
    m = kit.Model('plumChart')
    inner, bar = F.scroll_stand(m, W, D, H, F.mat(F.LACQUER))
    x = inner / 2 - 0.07
    F.hanging_scroll(m, -x, x, 0.48, bar - 0.1, -0.02, kit.decal('plumChart', '#ece2c8', chart()), F.mat(F.WOOD), sharp=2.0)
    for sx in (-1, 1):
        m.strut((sx * x * 0.5, -0.012, bar - 0.08), (0, -0.012, bar - 0.005), 0.012, 0.012, F.mat(F.RED))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
