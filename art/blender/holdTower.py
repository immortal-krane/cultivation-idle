"""A tower of Frostmarch Hold's wall (docs/map-sheets/frostpeak.md, number 6): about 8 m square at
its foot and 14 m tall, at the wall's corners and along it.

A battered granite foot, a square stone shaft with slit windows, a red band and a crenellated top.
The front faces -Y.
"""
import kit
import frosthold as F


def build():
    m = kit.Model('holdTower')
    M = F.mats()
    foot = 2.4
    m.taper((0, 0), 0, foot, (8.0, 8.0), (7.2, 7.2), M['stone'], skip=('bottom',))
    shaft = 12.4
    m.box((-3.5, -3.5, foot), (3.5, 3.5, shaft), M['stone'], skip=('bottom',))
    F.slits(m, 'holdTowerSlit', 3.5, 3.5, (5.0, 8.6))
    m.box((-3.6, -3.6, shaft - 0.35), (3.6, 3.6, shaft), M['red']['X'])
    F.battlement(m, M, 3.6, 3.6, shaft)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
