"""Stepping stones across the cascades in the Myriad Venom Jungle (docs/map-sheets/venom-jungle.md, 7):
a line of flat river stones about 10 m long, their tops just above the water, their feet sunk in the
bed. The line runs along Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('steppingStones')
    stone = P.flat('#7a786a', scale=3, depth=0.3)
    moss = P.flat('#4e6a34', scale=3, depth=0.25)
    for k in range(7):
        y = -4.5 + 1.5 * k
        x = 0.35 * math.sin(k * 1.9)
        r = 0.55 + 0.12 * math.sin(k * 2.7)
        m.lathe([(0, -1.6), (r * 1.15, -1.6), (r * 1.05, 0.25), (r * 0.8, 0.4), (0, 0.42)], stone if k % 3 else moss, n=7, smooth=False, M=Matrix.Translation((x, y, 0)) @ Matrix.Rotation(k * 0.7, 4, 'Z'))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
