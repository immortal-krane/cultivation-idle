"""A hall of the Heavenly Thunder seat (docs/map-sheets/frostpeak.md, number 2): about 16 m by 10 m
and 12 m tall, one either side of the court (the main hall and the hall of rites).

A granite platform and stair, a storey of pale wall in a red frame with its door, a skirt roof, a
narrower upper storey, and a hipped slate roof on top. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import frosthold as F


def build():
    m = kit.Model('thunderHall')
    M = F.mats()
    base = 0.9
    m.box((-8.0, -5.0, 0), (8.0, 5.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -5.0, 3.4, 2, base, M['stone'], run=0.32, cheeks=M['stoneFlat'])
    z1 = base + 4.2
    C.storey(m, M, 7.0, 4.0, base, z1, door_w=2.4, name='thunderHall', rail=False)
    P.roof(m, (8.4, 5.4), (6.0, 2.9), z1 - 0.15, z1 + 0.9, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.3)
    z2 = z1 + 0.9
    C.storey(m, M, 6.0, 2.9, z2, z2 + 2.4, name='thunderHallUp', rail=False, windows=2)
    top = z2 + 2.4
    rise = 2.6
    eave = P.eave_for(top, 2.9, 4.4, rise)
    P.roof(m, (7.8, 4.4), (4.4, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    C.lanterns(m, [(sx * 7.8, -5.0) for sx in (-1, 1)], z1 - 0.9)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
