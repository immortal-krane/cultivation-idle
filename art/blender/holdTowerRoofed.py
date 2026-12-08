"""The roofed tower of Frostmarch Hold's south wall (docs/map-sheets/frostpeak.md, number 11): the
wall's tower with a small lookout storey and pagoda roof on its battlements.
"""
import kit
import redcity as C
import frosthold as F


def build():
    m = kit.Model('holdTowerRoofed')
    M = F.mats()
    foot = 2.4
    m.taper((0, 0), 0, foot, (8.0, 8.0), (7.2, 7.2), M['stone'], skip=('bottom',))
    shaft = 12.4
    m.box((-3.5, -3.5, foot), (3.5, 3.5, shaft), M['stone'], skip=('bottom',))
    F.slits(m, 'holdTowerRoofedSlit', 3.5, 3.5, (5.0, 8.6))
    m.box((-3.6, -3.6, shaft - 0.35), (3.6, 3.6, shaft), M['red']['X'])
    F.battlement(m, M, 3.6, 3.6, shaft)
    z = shaft + 0.5
    C.storey(m, M, 2.4, 2.4, z, z + 2.6, name='holdTowerRoofed', rail=False, windows=1)
    C.cap(m, M, 2.4, 3.6, z + 2.6, 2.4, horn=1.3, finial=1.4)
    C.lanterns(m, [(sx * 3.3, sy * 3.3) for sx in (-1, 1) for sy in (-1, 1)], shaft + 2.4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
