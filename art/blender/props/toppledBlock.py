"""A toppled block of the fallen sect's walls (docs/map-sheets/kunlun.md, number 7): a great dressed
stone lying tilted in the grass, a smaller one leaning on it, moss along their tops. About 3.4 m by
2.2 m. The front faces -Y.
"""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('toppledBlock')
    stone = P.stone(0.9, 0.36, hexcol='#9a917f')
    moss = P.flat('#5a6a3a', scale=3, depth=0.25)
    tilt = Matrix.Translation((-0.4, 0, 0)) @ Matrix.Rotation(0.18, 4, 'Y') @ Matrix.Rotation(0.12, 4, 'Z')
    m.box((-1.3, -0.9, 0), (1.3, 0.9, 1.3), stone, M=tilt, skip=('bottom',))
    m.box((-1.2, -0.8, 1.3), (1.2, 0.6, 1.36), moss, M=tilt)
    lean = Matrix.Translation((1.3, -0.1, 0)) @ Matrix.Rotation(-0.35, 4, 'Y')
    m.box((-0.45, -0.6, 0), (0.45, 0.6, 1.1), stone, M=lean, skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
