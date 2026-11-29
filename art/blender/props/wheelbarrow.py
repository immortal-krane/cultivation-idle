"""A Chinese wheelbarrow, from art/model-refs/props/wheelbarrow.png: one large wheel in the middle, a load
platform either side of it, two baskets of vegetables."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('wheelbarrow')
    wood = P.timber(P.WOOD)
    deck = P.planked(P.WOOD, 0.16)
    # The wheel, and the frame over it that the load leans against.
    P.wheel(m, Matrix.Translation((0, 0, 0.46)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), 0.46, wood['Y'], spokes=8, t=0.09)
    for sy in (-1, 1):
        m.box((-0.05, sy * 0.52 - 0.04, 0.5), (0.05, sy * 0.52 + 0.04, 1.05), wood['Z'])
    m.box((-0.05, -0.56, 1.0), (0.05, 0.56, 1.08), wood['Y'])
    for sx in (-1, 1):
        # A long beam ending in a handle, and the leg under it.
        m.strut((sx * 0.14, -0.75, 0.5), (sx * 0.3, 1.45, 0.72), 0.07, 0.07, wood['Y'])
        m.strut((sx * 0.26, 0.95, 0.66), (sx * 0.3, 1.0, 0.0), 0.06, 0.06, wood['Z'])
        # A platform beside the wheel, with a basket of vegetables on it.
        lo, hi = sorted((sx * 0.16, sx * 0.72))
        m.box((lo, -0.5, 0.56), (hi, 0.5, 0.61), deck)
        P.basket(m, (sx * 0.44, 0.0, 0.61), 0.25, 0.34)
        greens = P.flat('#7fa24a' if sx > 0 else '#d0d2c0', scale=16, depth=0.18)
        P.ball(m, (sx * 0.44, 0.0, 0.93), 0.21, greens, n=8, squash=(1, 1, 0.55), rings=4)
    m.box((-0.3, -0.72, 0.5), (0.3, -0.64, 0.57), wood['X'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
