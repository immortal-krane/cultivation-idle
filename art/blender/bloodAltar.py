"""The Blood Moon Palace's blood altar (docs/map-sheets/blackwind-marsh.md), behind the main hall:
about 10 m by 7 m.

A dais of three dark stone steps, a red lacquered altar on top with a basin of dark blood, four red
pillars holding a small black tiled canopy with horned ridges over it, and a bronze brazier at each
front corner of the dais. The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P
import palace as B


def build():
    m = kit.Model('bloodAltar')
    M = B.mats()
    for (hx, hy, z0, z1) in ((5.0, 3.5, 0, 0.5), (4.1, 2.8, 0.5, 0.95), (3.2, 2.1, 0.95, 1.35)):
        m.box((-hx, -hy, z0), (hx, hy, z1), M['stone'], skip=('bottom',))
    top = 1.35
    m.box((-1.6, -0.8, top), (1.6, 0.8, top + 0.95), M['lacquer'], skip=('bottom',))
    m.box((-1.75, -0.95, top + 0.95), (1.75, 0.95, top + 1.08), M['black']['X'])
    m.lathe([(0, top + 1.08), (0.85, top + 1.08), (0.95, top + 1.35), (0.82, top + 1.38), (0, top + 1.2)], M['stoneFlat'], n=14)
    m.lathe([(0, top + 1.3), (0.8, top + 1.3), (0, top + 1.31)], M['blood'], n=14)
    for sx in (-1, 1):
        for sy in (-1, 1):
            at = Matrix.Translation((sx * 2.7, sy * 1.7, 0))
            m.lathe([(0, top), (0.18, top), (0.18, top + 3.6), (0, top + 3.6)], M['red']['Z'], n=8, sharp_rings=True, M=at)
    ctop = top + 3.6
    m.box((-2.9, -1.9, ctop - 0.25), (2.9, 1.9, ctop), M['red']['X'])
    P.roof(m, (3.7, 2.7), (1.5, 0), ctop - 0.05, ctop + 1.5, M['tiles'], lift=0.4, row_gap=0.6, tile_r=0.1, tile_len=0.8, lapped=False, horn=1.2)
    B.finial(m, M, ctop + 1.5, height=0.9)
    for sx in (-1, 1):
        at = Matrix.Translation((sx * 4.4, -2.9, 0))
        m.lathe([(0, 0.5), (0.22, 0.5), (0.12, 1.2), (0.42, 1.55), (0.36, 1.7), (0, 1.62)], P.flat('#5f5848'), n=10, M=at)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
