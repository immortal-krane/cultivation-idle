"""A heap of rubble from the fallen sect's walls (docs/map-sheets/kunlun.md, number 7): broken dressed
stones piled low, a lintel across them. About 3 m by 2.6 m. The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P

PILE = [(-0.9, -0.5, 0.7, 0.5, 0.45, 0.2), (0.2, -0.6, 0.6, 0.5, 0.4, -0.4), (0.9, 0.3, 0.55, 0.45, 0.4, 0.5),
        (-0.4, 0.5, 0.6, 0.55, 0.42, 0.9), (0.1, 0.0, 0.5, 0.45, 0.85, 0.1), (-1.1, 0.6, 0.4, 0.35, 0.3, -0.2)]


def build():
    m = kit.Model('rubbleHeap')
    stone = P.stone(0.6, 0.3, hexcol='#9a917f')
    dark = P.flat('#74705f', scale=3, depth=0.2)
    for i, (x, y, hx, hy, h, rz) in enumerate(PILE):
        M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rz, 4, 'Z')
        m.box((-hx, -hy, 0), (hx, hy, h), stone if i % 2 == 0 else dark, M=M, skip=('bottom',))
    lintel = Matrix.Translation((0, 0.1, 0.62)) @ Matrix.Rotation(0.3, 4, 'Z') @ Matrix.Rotation(0.08, 4, 'Y')
    m.box((-1.3, -0.25, 0), (1.3, 0.25, 0.4), stone, M=lintel)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
