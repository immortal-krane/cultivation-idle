"""Wisteria in the Myriad Venom Jungle (docs/map-sheets/venom-jungle.md, 5): a twisted old vine-tree
about 7 m tall, its crown hung with long violet flower trails. The front faces -Y.
"""
import math

from mathutils import Vector

import kit
import parts as P


def build():
    m = kit.Model('wisteria')
    bark = P.flat('#5a4a3a', scale=5, depth=0.3)
    leaf = P.flat('#4a6a34', scale=4, depth=0.2)
    bloom = P.flat('#9a7ad0', scale=4, depth=0.15)
    bloom2 = P.flat('#b89ae0', scale=4, depth=0.15)
    # A trunk twisting up, two great limbs, a broad crown.
    stations = [(Vector((0.4 * math.sin(t * 2.2), 0.3 * math.cos(t * 1.7), 5.0 * t)), 0.35 - 0.12 * t) for t in [i / 8 for i in range(9)]]
    m.tube(stations, bark, n=7, cap_start=True, cap_end=True, side_ref=(0, 1, 0))
    top = stations[-1][0]
    for a in (0.4, 2.6, 4.4):
        end = top + Vector((math.cos(a) * 2.6, math.sin(a) * 2.6, 0.9))
        m.tube([(top, 0.22), (end, 0.12)], bark, n=6, cap_end=True, side_ref=(0, 0, 1))
        P.ball(m, tuple(end + Vector((0, 0, 0.6))), 1.9, leaf, n=8, squash=(1.3, 1.3, 0.6))
    P.ball(m, tuple(top + Vector((0, 0, 1.2))), 2.4, leaf, n=8, squash=(1.3, 1.3, 0.6))
    # The flower trails hanging under the crown.
    for k in range(22):
        a = k * 2.399
        r = 1.0 + 2.4 * ((k * 0.618) % 1)
        x, y = math.cos(a) * r, math.sin(a) * r
        z1 = top.z + 0.6
        z0 = z1 - 1.4 - 1.2 * ((k * 0.37) % 1)
        m.taper((x, y), z0, z1, (0.06, 0.06), (0.32, 0.32), bloom if k % 2 else bloom2)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
