"""The Azure River's bridge (Steam world, layer 3: unity/AscendantDaoSteam/Assets/World/Regions/azureFoothills.json):
a single arch of pale foothills stone, 26 m long and 4.4 m wide. The deck humps 2.2 m over the water and
comes down level with the banks at either end; a low balustrade of posts and rails runs along both sides,
with taller posts at the four ends. It spans a river up to about 15 m across.

The deck runs along Y. Its base is the bottom of the abutments, sunk 2.5 m into the banks: the deck's ends
stand at BANK (2.5 m) above the base, which the world builder sets on the bank's height.
Painted in the Foothills colours (parts.py), as a town building is.
"""
import math

import kit
import parts as P

HALF_L, HALF_W = 13.0, 2.2
BANK, HUMP, SLAB = 2.5, 2.2, 0.38
OPEN, SPRING, RISE = 7.5, 0.9, 3.1
N = 52


def deck(y):
    return BANK + HUMP * math.cos(math.pi * y / (2 * HALF_L)) ** 2


def arch(y):
    return SPRING + RISE * math.sqrt(max(0.0, 1 - (y / OPEN) ** 2))


def strip(m, pts_a, pts_b, mat, hint, uv_of):
    """A sheet between two runs of points of equal length."""
    verts = list(pts_a) + list(pts_b)
    k = len(pts_a)
    faces = [(i, i + 1, k + i + 1, k + i) for i in range(k - 1)]
    m.add(verts, faces, mat, smooth=False, hint=hint, uv=[uv_of(v) for v in verts])


def build():
    m = kit.Model('riverBridge')
    wall = P.stone(0.85, 0.3)
    paving = P.stone(0.6, 0.6, hexcol='#a19d92', joint=P.STONE_DARK)
    coping = P.flat(P.STONE_DARK)
    ys = [-HALF_L + 2 * HALF_L * i / N for i in range(N + 1)]
    # Open the arch exactly at its springing: put the opening's ends among the samples.
    ys = sorted(set([round(y, 4) for y in ys] + [-OPEN, OPEN]))

    def bottom(y):
        return arch(y) if abs(y) < OPEN else 0.0

    # The two faces: stone from the ground or the arch up to the coping.
    for s in (-1, 1):
        x = s * HALF_W
        strip(m, [(x, y, bottom(y)) for y in ys], [(x, y, deck(y) - SLAB) for y in ys], wall, (s, 0, 0), lambda v: (v[1], v[2]))
        # The coping band, standing a little proud of the face.
        xo = s * (HALF_W + 0.1)
        strip(m, [(xo, y, deck(y) - SLAB) for y in ys], [(xo, y, deck(y)) for y in ys], coping, (s, 0, 0), lambda v: (v[1], v[2]))
        strip(m, [(x, y, deck(y) - SLAB + 0.01) for y in ys], [(xo, y, deck(y) - SLAB + 0.01) for y in ys], coping, (0, 0, -1), lambda v: (v[1], v[0]))
    # The underside of the arch.
    inner = [y for y in ys if -OPEN <= y <= OPEN]
    strip(m, [(-HALF_W, y, arch(y)) for y in inner], [(HALF_W, y, arch(y)) for y in inner], wall,
          lambda c: (0, -c[1], -(c[2] - SPRING)), lambda v: (v[1], v[0]))
    # The deck, and the abutments' ends where they meet the banks.
    strip(m, [(-HALF_W - 0.1, y, deck(y)) for y in ys], [(HALF_W + 0.1, y, deck(y)) for y in ys], paving, (0, 0, 1), lambda v: (v[0], v[1]))
    for s in (-1, 1):
        y = s * HALF_L
        m.add([(-HALF_W - 0.1, y, 0), (HALF_W + 0.1, y, 0), (HALF_W + 0.1, y, deck(y)), (-HALF_W - 0.1, y, deck(y))], [(0, 1, 2, 3)],
              wall, smooth=False, hint=(0, s, 0))

    # The balustrade: posts, a top rail and a low rail, following the hump.
    for s in (-1, 1):
        x = s * (HALF_W - 0.06)
        for lo, hi in ((0.82, 0.96), (0.2, 0.3)):
            for side in (-1, 1):
                xs = x + side * 0.09
                strip(m, [(xs, y, deck(y) + lo) for y in ys], [(xs, y, deck(y) + hi) for y in ys], coping, (side, 0, 0), lambda v: (v[1], v[2]))
            strip(m, [(x - 0.09, y, deck(y) + hi) for y in ys], [(x + 0.09, y, deck(y) + hi) for y in ys], coping, (0, 0, 1), lambda v: (v[1], v[0]))
        n_posts = 12
        for i in range(n_posts + 1):
            y = -HALF_L + 0.25 + (2 * HALF_L - 0.5) * i / n_posts
            end = i in (0, n_posts)
            r, h = (0.2, 1.25) if end else (0.13, 1.02)
            m.box((x - r, y - r, deck(y) - 0.1), (x + r, y + r, deck(y) + h), coping if end else wall)
            if end:
                m.box((x - r - 0.04, y - r - 0.04, deck(y) + h), (x + r + 0.04, y + r + 0.04, deck(y) + h + 0.14), coping)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
