"""A carved stone medicinal bath for body tempering, from art/model-refs/props/stoneBath.png: a deep oval tub
cut from one block of dark stone, a carved band round its rim, a small step at one side. Empty."""
from mathutils import Matrix

import kit
import parts as P

# Lighter than the picture's stone: in the walk the picture's own dark grey went black in any shade.
DARK = '#8a867f'


def build():
    m = kit.Model('stoneBath')
    stone = P.flat(DARK, scale=2.2, depth=0.14)
    band = kit.stone_blocks('bathBand', P.shade(DARK, 1.22), P.shade(DARK, 0.7), width=0.22, row=0.2, depth=0.1)
    oval = Matrix.Diagonal((1.5, 1.0, 1, 1))
    # The tub: thick walls, a deep hollow, and a lighter carved band under the rim.
    tub = [(0, 0), (0.6, 0), (0.68, 0.14), (0.7, 0.62), (0.7, 0.86), (0.56, 0.86), (0.52, 0.2), (0, 0.16)]
    m.lathe(tub, stone, n=16, M=oval, sharp_rings=(1, 4, 5))
    m.lathe([(0.705, 0.64), (0.725, 0.64), (0.725, 0.84), (0.705, 0.84)], band, n=16, M=oval, loop=True, sharp_rings=True)
    # The step at one side.
    m.box((1.0, -0.4, 0), (1.42, 0.4, 0.3), P.flat(P.shade(DARK, 1.1), scale=2.2, depth=0.14), skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
