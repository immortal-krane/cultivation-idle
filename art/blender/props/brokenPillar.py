"""A broken pillar of the fallen sect (docs/map-sheets/kunlun.md, number 7): its stone foot, the
stump of its shaft standing, and the rest of it lying in drums on the grass beside it. About 3.2 m
by 1.6 m. The front faces -Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('brokenPillar')
    stone = P.stone(0.7, 0.3, hexcol='#a39a86')
    worn = P.flat('#8a826f', scale=3, depth=0.15)
    moss = P.flat('#5a6a3a', scale=3, depth=0.25)
    # The foot, and the stump standing on it, broken off at a slant.
    m.box((-1.6, -0.8, 0), (-0.2, 0.6, 0.35), worn, skip=('bottom',))
    m.lathe([(0, 0.35), (0.5, 0.35), (0.5, 1.5), (0.45, 1.8), (0, 1.6)], stone, n=10, M=Matrix.Translation((-0.9, -0.1, 0)))
    # Two drums of the shaft lying beside it, the moss on their tops.
    for x, y, rz, ln in ((0.6, 0.0, 0.3, 1.1), (1.2, -0.5, -0.5, 0.8)):
        M = Matrix.Translation((x, y, 0.42)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        m.lathe([(0, -ln / 2), (0.42, -ln / 2), (0.42, ln / 2), (0, ln / 2)], stone, n=10, sharp_rings=True, M=M)
    m.box((0.3, -0.25, 0.8), (0.9, 0.2, 0.86), moss)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
