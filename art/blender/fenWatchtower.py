"""A stone watchtower of Lampwick in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md, 4):
a square tower of mossy grey stone on a deck of black piles, a lookout room under a dark roof at
its top, a lamp burning in it.

About 7 m square and 17 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import math

from mathutils import Matrix

import kit
import parts as P
import redcity as C
import fens as F


def build():
    m = kit.Model('fenWatchtower')
    M = F.mats()
    z0 = F.piles(m, M, 3.4, 3.4, 1.6, every=2.2, gap=0.8)
    # The stone shaft, a little narrower as it rises.
    m.lathe([(0, z0), (2.4, z0), (2.1, z0 + 9.0), (0, z0 + 9.0)], M['stone'], n=4, smooth=False, M=Matrix.Rotation(math.pi / 4, 4, 'Z'))
    P.panel(m, C.door('fenWatchtowerDoor', 1), (0, -1.72, z0 + 1.0), 1.0, 2.0, depth=0.08)
    top = z0 + 9.0
    m.box((-2.3, -2.3, top), (2.3, 2.3, top + 0.3), M['stoneFlat'])
    C.storey(m, M, 1.9, 1.9, top + 0.3, top + 2.6, door_w=0, name='fenWatchtower', rail=True, windows=1)
    F.glow(m, M, 0.9, 0.9, (0, -1.96, top + 1.6))
    C.cap(m, M, 1.9, 3.0, top + 2.6, 1.7, horn=1.2, finial=0.8)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
