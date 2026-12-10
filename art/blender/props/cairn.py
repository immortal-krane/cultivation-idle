"""A waymark cairn on Red Dust's caravan track (docs/map-sheets/red-dust.md, numbers 10 and 12):
flat stones stacked to about 1.7 m on a ring of footing stones. About 1.6 m across.
"""
import kit
from rocks import boulder, mats

# (height of this stone's foot, its radius, its height, turn)
STACK = [(0.0, 0.62, 0.42, 0.0), (0.4, 0.5, 0.36, 0.7), (0.74, 0.4, 0.32, 1.9), (1.04, 0.31, 0.28, 0.4), (1.3, 0.21, 0.24, 2.6),
         (1.52, 0.12, 0.18, 1.1)]
FOOT = [(0.62, -0.25, 0.22, 0.2), (-0.55, 0.35, 0.2, 1.4), (0.05, 0.66, 0.18, 2.2), (-0.35, -0.55, 0.17, 0.9)]


def build():
    m = kit.Model('cairn')
    stone, dark = mats()
    for i, (z, r, h, rz) in enumerate(STACK):
        boulder(m, stone if i % 2 == 0 else dark, 0, 0, r, h, rz=rz, squash=0.85, z=z)
    for i, (x, y, r, rz) in enumerate(FOOT):
        boulder(m, dark if i % 2 == 0 else stone, x, y, r, r * 1.1, rz=rz)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
