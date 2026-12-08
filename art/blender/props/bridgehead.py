"""A bridgehead of Cloudpiercer's bridges (docs/map-sheets/cloudpiercer.md, 4): two stone pillars on
the rock either side of the way onto a bridge, 5 m apart, each with a stone lantern on its top.

About 7 m across, 1.6 m deep and 5 m tall. The way runs through along Y. In the city's colours
(redcity.py).
"""
import math

from mathutils import Matrix

import kit
import redcity as C


def build():
    m = kit.Model('bridgehead')
    M = C.mats()
    for s in (-1, 1):
        x = s * 2.9
        m.box((x - 0.7, -0.8, 0), (x + 0.7, 0.8, 0.5), M['stoneFlat'], skip=('bottom',))
        m.box((x - 0.55, -0.55, 0.5), (x + 0.55, 0.55, 3.9), M['stone'])
        m.box((x - 0.7, -0.7, 3.9), (x + 0.7, 0.7, 4.15), M['stoneFlat'])
        # A stone lantern: its box and its little roof.
        m.box((x - 0.35, -0.35, 4.15), (x + 0.35, 0.35, 4.75), M['plaster'])
        m.lathe([(0, 4.75), (0.62, 4.75), (0, 5.2)], M['stoneFlat'], n=4, smooth=False, M=Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 4, 4, 'Z'))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
