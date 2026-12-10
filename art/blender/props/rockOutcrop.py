"""A rocky outcrop for Red Dust's stony ground round the stone tower and the beacon
(docs/map-sheets/red-dust.md, numbers 10 and 12): one big boulder with smaller ones leaning on it.
About 6 m by 5 m, 2.6 m tall.
"""
import kit
from rocks import boulder, mats

# (x, y, radius, height, turn, squash)
ROCKS = [(0.0, 0.0, 2.0, 2.6, 0.3, 0.75), (1.9, -0.6, 1.25, 1.6, 1.2, 0.8), (-1.8, 0.5, 1.1, 1.3, 2.0, 0.85),
         (0.6, 1.6, 0.9, 1.0, 0.8, 0.9), (-0.9, -1.5, 0.7, 0.7, 2.6, 0.8), (2.6, 1.0, 0.5, 0.5, 0.1, 0.9)]


def build():
    m = kit.Model('rockOutcrop')
    stone, dark = mats()
    for i, (x, y, r, h, rz, sq) in enumerate(ROCKS):
        boulder(m, stone if i % 3 else dark, x, y, r, h, rz=rz, squash=sq)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
