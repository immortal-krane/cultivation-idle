"""A stack of split firewood in a low frame, an axe in a chopping stump beside it (art/model-refs/props/firewood.png)."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('firewood')
    wood = P.timber('#7a5430')
    bark = kit.painted('firewoodBark', '#8a6a45', scale=6, depth=0.22, grain='Y')
    ends = kit.decal('firewoodEnds', '#b88a55', P.logs())
    # The stack: sawn ends to the front and the back.
    m.box((-0.8, -0.25, 0.08), (0.8, 0.25, 0.95), bark, skip=('bottom',))
    for face, y in ((0, -0.25), (180, 0.25)):
        P.panel(m, ends, (0, y, 0.515), 1.6, 0.87, face=face, depth=0.02, sharp=1.2)
    # The frame that holds it: a post at each corner and a rail along the foot.
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 0.86 - 0.05, sy * 0.24 - 0.05, 0), (sx * 0.86 + 0.05, sy * 0.24 + 0.05, 1.1), wood['Z'], skip=('bottom',))
    for sy in (-1, 1):
        m.box((-0.9, sy * 0.24 - 0.04, 0), (0.9, sy * 0.24 + 0.04, 0.08), wood['X'], skip=('bottom',))
    # The chopping stump, and the axe stuck in it.
    stump = Matrix.Translation((1.5, -0.1, 0))
    m.lathe([(0, 0), (0.34, 0), (0.31, 0.45), (0, 0.45)], kit.painted('stump', '#b08a58', scale=5, depth=0.18), n=9, M=stump, sharp_rings=True)
    m.strut((1.5, -0.1, 0.44), (1.82, -0.02, 1.05), 0.05, 0.05, wood['Z'])
    head = Matrix.Translation((1.5, -0.1, 0.43)) @ Matrix.Rotation(math.radians(28), 4, 'Y')
    m.taper((0, 0), 0.0, 0.2, (0.03, 0.14), (0.09, 0.16), P.flat('#5d5a5e', scale=8, depth=0.12), M=head)
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}
