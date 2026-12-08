"""Frostmarch Hold's great lodge (docs/map-sheets/frostpeak.md, number 7): about 18 m by 12 m and
11 m tall, on its green in the Hold's north-east, red banners before it.

A granite plinth and stair, a storey of pale wall in a red frame with its doors, a skirt roof, a
narrower upper storey, a hipped slate roof, and four banners on poles across its front. The front
faces -Y.
"""
import kit
import parts as P
import redcity as C
import frosthold as F


def build():
    m = kit.Model('greatLodge')
    M = F.mats()
    base = 1.1
    m.box((-9.0, -6.0, 0), (9.0, 6.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -6.0, 4.0, 3, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    z1 = base + 4.2
    C.storey(m, M, 8.0, 4.6, base, z1, door_w=3.0, name='greatLodge', rail=False)
    P.roof(m, (9.0, 5.8), (6.8, 3.6), z1 - 0.15, z1 + 0.9, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.3)
    z2 = z1 + 0.9
    C.storey(m, M, 6.8, 3.6, z2, z2 + 2.2, name='greatLodgeUp', rail=False, windows=2)
    top = z2 + 2.2
    rise = 2.4
    eave = P.eave_for(top, 3.6, 5.0, rise)
    P.roof(m, (8.6, 5.0), (5.0, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    for x in (-7.4, -4.4, 4.4, 7.4):
        F.banner(m, M, x, -5.6, base, h=3.4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
