"""The gate, from art/model-refs/buildings/gate.png. Remade in Blender from the picture the Meshy one
was made from (docs/MESHY-BUILDINGS-REMAKE.md). A town's gate, and every sect's.

Four round red pillars on tall stone pedestals carrying three tiled roofs, the middle one higher,
beams of pale carved stone between the pillars, and a pale blank panel in a gilt frame over the
middle way: the game writes the place's name on it, and stands a sect's emblem above the ridge.

The outer pillars stand where the game's posts are (site.ts: you bump into those two); the inner
pair are set wide enough for the street to pass between them.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('gate')
    red = P.timber(P.RED)
    stone = P.stone(0.5, 0.33, P.STONE_DARK)
    band = P.flat(P.PLASTER, scale=2.0, depth=0.12)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    tiles = P.tile_mats()
    outer, inner = 3.78, 2.3
    low, high = 4.75, 6.05  # the pillars' tops: the outer pair and the inner pair

    # Four pillars on stepped stone pedestals, a gilt collar at each head.
    for px, top in ((-outer, low), (-inner, high), (inner, high), (outer, low)):
        m.box((px - 0.54, -0.54, 0), (px + 0.54, 0.54, 0.28), stone, skip=('bottom',))
        m.box((px - 0.45, -0.45, 0.28), (px + 0.45, 0.45, 1.25), stone)
        m.box((px - 0.38, -0.38, 1.25), (px + 0.38, 0.38, 1.42), stone)
        at = Matrix.Translation((px, 0, 0))
        m.lathe([(0, 1.42), (0.25, 1.42), (0.25, top), (0, top)], red['Z'], n=10, sharp_rings=True, M=at)
        m.lathe([(0.255, top - 0.5), (0.29, top - 0.5), (0.29, top - 0.22), (0.255, top - 0.22)], gold, n=10, loop=True, sharp_rings=True, M=at)

    # The side ways: two bands of pale stone between each outer pillar and its neighbour, a red beam over them.
    for sx in (-1, 1):
        lo, hi = sorted((sx * inner, sx * outer))
        for z0, z1 in ((3.55, 3.95), (4.1, 4.5)):
            m.box((lo, -0.11, z0), (hi, 0.11, z1), band)
        m.box((lo - 0.35, -0.2, low - 0.2), (hi + 0.35, 0.2, low + 0.05), red['X'])
        P.roof(m, (1.55, 1.15), (1.55, 0), low + 0.05, low + 0.9, tiles, sides='FB', at=((lo + hi) / 2, 0), lift=0.22, row_gap=0.42, tile_len=0.5)

    # The middle way: a band of stone, the blank panel in its gilt frame, a band above, and the high roof.
    m.box((-inner, -0.12, 4.1), (inner, 0.12, 4.5), band)
    m.box((-inner, -0.12, 5.55), (inner, 0.12, 5.85), band)
    pw, pz0, pz1 = 3.9, 4.6, 5.45
    m.box((-pw / 2, -0.09, pz0), (pw / 2, 0.09, pz1), P.flat(P.PAPER, scale=2.0, depth=0.06))
    for z in (pz0, pz1):
        m.box((-pw / 2 - 0.06, -0.12, z - 0.05), (pw / 2 + 0.06, 0.12, z + 0.05), gold)
    for sx in (-1, 1):
        m.box((sx * pw / 2 - 0.05, -0.12, pz0), (sx * pw / 2 + 0.05, 0.12, pz1), gold)
    m.box((-inner - 0.45, -0.22, high - 0.2), (inner + 0.45, 0.22, high + 0.05), red['X'])
    for px in (-inner, inner):
        P.brackets(m, px, 0, high - 0.2, red, [(-1, 0), (1, 0)], n=2, reach=0.4)
    P.roof(m, (3.25, 1.35), (3.25, 0), high + 0.05, high + 1.05, tiles, sides='FB', lift=0.3, row_gap=0.42, tile_len=0.5)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
