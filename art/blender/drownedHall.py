"""The Drowned Hall in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md, 2): an old hall the
fen rose round, its stone footing under the water, its walls stained to the waterline, a broken
corner of its roof fallen in and its porch posts leaning.

About 16 m by 12 m and 10 m tall. The front faces -Y. In Lampwick's colours (fens.py).
"""
import math

from mathutils import Matrix

import kit
import parts as P
import redcity as C
import fens as F


def build():
    m = kit.Model('drownedHall')
    M = F.mats()
    stain = P.flat('#4a4f44', scale=3, depth=0.2)
    # The footing, mostly drowned, and the water stain up the walls.
    m.box((-7.6, -5.6, -1.2), (7.6, 5.6, 0.3), M['stone'], skip=('bottom',))
    C.storey(m, M, 6.6, 4.6, 0.3, 4.9, door_w=2.4, name='drownedHall', rail=False, windows=2)
    m.box((-6.75, -4.75, 0.3), (6.75, 4.75, 1.3), stain)
    top = 4.9
    P.roof(m, (8.0, 6.0), (5.4, 0.4), top, top + 3.4, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.4)
    # The porch: two posts, one leaning.
    m.box((-2.3, -5.6, 0.3), (-2.0, -5.3, 3.6), M['dark']['Z'])
    m.box((2.0, -5.6, 0.3), (2.3, -5.3, 3.6), M['dark']['Z'], M=Matrix.Translation((2.15, -5.45, 0.3)) @ Matrix.Rotation(0.18, 4, 'Y') @ Matrix.Translation((-2.15, 5.45, -0.3)))
    m.box((-2.6, -5.8, 3.6), (2.8, -5.1, 3.9), M['dark']['X'], M=Matrix.Translation((0, 0, 3.75)) @ Matrix.Rotation(-0.05, 4, 'Y') @ Matrix.Translation((0, 0, -3.75)))
    # Reeds round the footing.
    reed = P.flat('#6e7a4a', scale=3, depth=0.1)
    for k in range(18):
        a = k * 2 * math.pi / 18
        x, y = math.cos(a) * 8.0, math.sin(a) * 6.0
        m.box((x - 0.05, y - 0.05, -0.5), (x + 0.05, y + 0.05, 1.0 + (k % 3) * 0.3), reed)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
