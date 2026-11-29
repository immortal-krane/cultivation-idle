"""The town watchtower, from art/model-refs/buildings/watchtower.png.

A square tower: stone to half its height, plaster and timber above, an open lookout with a railing
under a small tiled roof, and a bronze alarm gong hung beneath it.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('watchtower')
    red, wood = P.timber(P.RED), P.timber(P.WOOD)
    stone = P.stone(1.1, 0.55)
    base, deck, top = 3.4, 5.9, 8.2

    # The battered stone base, a block at each corner.
    m.taper((0, 0), 0, base, (5.0, 5.0), (3.8, 3.8), stone, skip=('bottom',))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 1.9 - 0.32, sy * 1.9 - 0.32, base - 0.5), (sx * 1.9 + 0.32, sy * 1.9 + 0.32, base + 0.18), P.flat(P.STONE_DARK))

    # The timber storey: plaster panels in a brown frame between red posts.
    P.shell(m, -1.7, 1.7, -1.7, 1.7, base, deck, P.flat(P.PLASTER), red, post=0.17, round_posts=False, rail=base + 1.3, posts_x=(0,), posts_y=(0,))

    # The lookout deck, its brackets and its railing.
    m.box((-2.4, -2.4, deck - 0.02), (2.4, 2.4, deck + 0.2), red['X'])
    for sx in (-1, 1):
        for sy in (-1, 1):
            P.brackets(m, sx * 1.7, sy * 1.7, deck - 0.02, wood, [(sx, 0), (0, sy)], n=2, reach=0.6)
    floor = deck + 0.2
    r = 2.28
    for a, b in (((-r, -r), (r, -r)), ((r, -r), (r, r)), ((r, r), (-r, r)), ((-r, r), (-r, -r))):
        P.railing(m, a, b, floor, wood, height=0.8, posts=2, post=0.075)

    # Four red posts carry the roof; a beam round their tops.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 1.5 - 0.15, sy * 1.5 - 0.15, floor), (sx * 1.5 + 0.15, sy * 1.5 + 0.15, top), red['Z'], skip=('bottom',))
            P.brackets(m, sx * 1.5, sy * 1.5, top - 0.24, wood, [(-sx, 0), (0, -sy)], n=2, reach=0.5)
    for s in (-1, 1):
        m.box((-1.8, s * 1.5 - 0.1, top - 0.24), (1.8, s * 1.5 + 0.1, top), wood['X'])
        m.box((s * 1.5 - 0.1, -1.8, top - 0.26), (s * 1.5 + 0.1, 1.8, top - 0.02), wood['Y'])

    # The gong, hung from the front beam on two straps.
    brass = P.flat('#b08a3a', scale=7, depth=0.12)
    face = Matrix.Translation((0, -1.5, top - 1.15)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    m.lathe([(0, 0.17), (0.16, 0.13), (0.2, 0.07), (0.72, 0.07), (0.74, 0.0), (0, 0.0)], brass, n=14, M=face, sharp_rings=(2, 3, 4))
    for sx in (-1, 1):
        m.box((sx * 0.4 - 0.05, -1.56, top - 0.55), (sx * 0.4 + 0.05, -1.5, top - 0.2), brass)

    # The roof and its finial.
    P.roof(m, (2.7, 2.7), (0.2, 0.2), top, top + 1.25, P.tile_mats(), lift=0.3, row_gap=0.32, tile_len=0.38)
    m.box((-0.27, -0.27, top + 1.12), (0.27, 0.27, top + 1.34), P.flat(P.STONE_DARK))
    m.lathe([(0, 0), (0.2, 0), (0.22, 0.1), (0.1, 0.24), (0.14, 0.34), (0, 0.5)], P.flat(P.STONE), n=4, sharp_rings=True, M=Matrix.Translation((0, 0, top + 1.33)) @ kit.rot_z(45))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
