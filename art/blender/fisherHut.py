"""The fisherman's hut, from art/model-refs/buildings/fisherHut.png.

At the water's edge: a small plank hut on a stone footing, a timber deck out over the water on
posts, a fishing net hung to dry over a pole, wicker fish traps stacked on the deck.
"""
import math

from mathutils import Matrix

import kit
import parts as P

GREY_WOOD = '#8b7358'


def build():
    m = kit.Model('fisherHut')
    wood = P.timber(GREY_WOOD, depth=0.24)
    boards = P.planked(GREY_WOOD, 0.24)
    deck, top = 0.9, 3.2
    x0, x1, y0, y1 = -3.6, -0.4, -1.3, 2.0

    # The hut on its stone footing.
    m.box((x0 - 0.2, y0 - 0.15, 0), (x1 + 0.05, y1 + 0.15, deck), P.stone(0.6, 0.3, '#86837c'), skip=('bottom',))
    P.shell(m, x0, x1, y0, y1, deck, top, boards, wood, post=0.11, round_posts=False, rail=deck + 1.15)
    dark = P.flat('#2a2420', scale=6, depth=0.2)
    m.box((x1 - 0.1, -0.5, deck), (x1 + 0.1, 0.75, deck + 1.9), dark)
    P.panel(m, kit.decal('hutWindow', GREY_WOOD, P.lattice(3, 3, GREY_WOOD, paper='#3a342e')), (-2.0, y0 + 0.02, deck + 1.35), 0.9, 0.9)

    # Its weathered tile roof.
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    reach, rise = 2.35, 1.35
    eave = P.eave_for(top, (y1 - y0) / 2, reach, rise)
    tiles = P.tile_mats(tile='#6f6a66', pan='#4f4b49', cap='#7c7773', under=P.shade(GREY_WOOD, 0.7), fascia=GREY_WOOD)
    under = P.roof(m, (2.2, reach), (2.2, 0), eave, eave + rise, tiles, sides='FB', at=(cx, cy), lift=0.1, row_gap=0.34, horns=False)
    for sx in (-1, 1):
        P.gable(m, sx * (x1 - x0) / 2, (y1 - y0) / 2, top - 0.02, under, boards, wood=wood, face=sx, M=Matrix.Translation((cx, cy, 0)))

    # The deck over the water, on stout posts with braces, a rail along two sides.
    m.box((x1, -2.3, deck - 0.16), (4.3, 2.3, deck), P.planked(GREY_WOOD, 0.3))
    for px in (0.5, 2.4, 4.1):
        for py in (-2.1, 2.1):
            m.lathe([(0, 0), (0.2, 0), (0.2, deck - 0.14), (0, deck - 0.14)], wood['Z'], n=8, M=Matrix.Translation((px, py, 0)), sharp_rings=True)
    for px in (0.5, 2.4, 4.1):
        m.box((px - 0.1, -2.3, deck - 0.36), (px + 0.1, 2.3, deck - 0.15), wood['Y'])
    P.railing(m, (4.2, -2.2), (4.2, 2.2), deck, wood, height=0.8, posts=2, post=0.09)
    P.railing(m, (0.9, 2.2), (4.2, 2.2), deck, wood, height=0.8, posts=2, post=0.09)

    # The net, hung in a heavy drape over a pole between the hut and a tall post.
    m.lathe([(0, 0), (0.14, 0), (0.13, 3.0), (0, 3.0)], wood['Z'], n=8, M=Matrix.Translation((3.9, 1.7, 0)))
    m.tube([((x1 + 0.05, 1.7, 2.7), 0.07), ((4.15, 1.7, 2.7), 0.07)], wood['X'], n=6, cap_start=True, cap_end=True)
    cord = kit.decal('net', '#8a7a58', P.net())
    nu, nv = 8, 5
    grid = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    verts = [(0.5 + 3.0 * u, 1.68 - 1.1 * v ** 1.6, 2.72 - 1.78 * v - 0.3 * math.sin(math.pi * u) * math.sin(math.pi * v)) for u, v in grid]
    faces = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    for hint, shift in (((0, -1, 0.4), 0.0), ((0, 1, -0.4), 4.0)):
        m.add(verts, faces, cord, smooth=True, hint=hint, detail=[(u * 3, v * 2) for u, v in grid], uv=[(shift + 3.0 * u, 2.1 * v) for u, v in grid])

    # Wicker fish traps stacked on the deck.
    wicker = kit.stone_blocks('wickerTrap', '#b08a52', P.shade('#b08a52', 0.62), width=0.09, row=0.09, depth=0.16)
    lie = Matrix.Rotation(math.pi / 2, 4, 'Y')
    for tx, ty, tz in ((1.3, -0.2, 0.36), (1.3, -0.95, 0.36), (1.3, -0.57, 0.98)):
        at = Matrix.Translation((tx, ty, deck + tz)) @ lie
        m.lathe([(0, -0.5), (0.28, -0.5), (0.36, -0.1), (0.36, 0.3), (0.3, 0.5), (0.12, 0.42), (0, 0.42)], wicker, n=9, M=at, sharp_rings=(1, 4))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
