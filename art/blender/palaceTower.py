"""A side tower of the Blood Moon Palace (docs/map-sheets/blackwind-marsh.md, number 3): about 7 m
square, on the corners and sides of the palace wall.

A battered stone base as tall as the wall, two storeys of pale wall in a red frame above it, a tiled
skirt between them, a pointed roof with curled horns and a gilt finial, red lanterns at its corners.
The front faces -Y.
"""
import kit
import parts as P
import palace as B


def build():
    m = kit.Model('palaceTower')
    M = B.mats()
    base = 3.4
    m.taper((0, 0), 0, base, (3.5, 3.5), (3.2, 3.2), M['stone'], skip=('bottom',))
    m.box((-3.3, -3.3, base - 0.1), (3.3, 3.3, base + 0.15), M['stoneFlat'])
    z1, top1 = base + 0.15, base + 3.3
    B.storey(m, M, 2.7, -2.7, 2.7, z1, top1, door_w=0, name='palaceTower')
    P.roof(m, (3.45, 3.45), (2.7, 2.7), top1 - 0.15, top1 + 0.7, M['tiles'], lift=0.3, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.1)
    z2, top2 = top1 + 0.7, top1 + 3.2
    B.storey(m, M, 2.05, -2.05, 2.05, z2, top2, door_w=0, name='palaceTower2', rail=False)
    rise = 2.6
    eave = P.eave_for(top2, 2.05, 3.4, rise)
    P.roof(m, (3.4, 3.4), (0.22, 0.22), eave, eave + rise, M['tiles'], lift=0.55, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.4)
    B.finial(m, M, eave + rise, height=1.3)
    B.eave_lanterns(m, [(-3.0, -3.0), (3.0, -3.0), (-3.0, 3.0), (3.0, 3.0)], top1 - 1.0)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
