"""A date palm at the water's edge in Ninewells (docs/map-sheets/mirage-sands.md: palms crowd the pool).
About 9 m tall, its crown about 5 m across.

A ringed trunk leaning a little and curving up, a crown of arching fronds, and clusters of dates
hanging under it. The front faces -Y.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P


def build():
    m = kit.Model('datePalm')
    bark = P.flat('#7a6247', scale=5, depth=0.3)
    leaf = P.flat('#4f7a3a', scale=4, depth=0.1)
    dates = P.flat('#8a4a1e', scale=6, depth=0.1)
    # The trunk: rings of bark, leaning east and curving back up.
    stations = []
    for i in range(9):
        t = i / 8
        stations.append((Vector((0.9 * math.sin(t * 1.3), 0, 8.0 * t)), 0.32 - 0.1 * t))
    m.tube(stations, bark, n=8, cap_start=True, cap_end=True, sharp_rings=True, side_ref=(0, 1, 0))
    top = stations[-1][0]
    # Fronds: each a long tapering strip arching out and down.
    for k in range(9):
        a = k * 2 * math.pi / 9 + 0.2
        verts, faces = [], []
        for j in range(7):
            t = j / 6
            reach = 2.7 * t
            drop = 1.4 * t * t - 0.5 * t
            w = 0.45 * math.sin(math.pi * min(1, t * 1.1)) + 0.05
            c = top + Vector((math.cos(a) * reach, math.sin(a) * reach, -drop))
            side = Vector((-math.sin(a), math.cos(a), 0)) * w
            verts += [tuple(c - side), tuple(c + side)]
        for j in range(6):
            faces.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1))
        m.add(verts, faces, leaf, smooth=True, hint=(0, 0, 1))
    for k in range(3):
        a = k * 2 * math.pi / 3 + 0.6
        P.ball(m, tuple(top + Vector((math.cos(a) * 0.45, math.sin(a) * 0.45, -0.6))), 0.3, dates, squash=(1, 1, 1.4))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
