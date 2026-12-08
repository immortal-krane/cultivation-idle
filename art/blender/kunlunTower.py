"""A tower of the fallen sect's curtain wall (docs/map-sheets/kunlun.md, number 5): about 7 m square
and 12 m tall, along the wall and either side of the Great Gate.

A battered stone foot, a weathered square shaft with slit windows, moss in its joints, and a
crenellated top with some of its merlons fallen. The front faces -Y.
"""
import kit
import kunlunfort as K
import frosthold as F


def build():
    m = kit.Model('kunlunTower')
    M = K.mats()
    foot = 2.0
    m.taper((0, 0), 0, foot, (7.0, 7.0), (6.4, 6.4), M['stone'], skip=('bottom',))
    shaft = 10.8
    m.box((-3.1, -3.1, foot), (3.1, 3.1, shaft), M['stone'], skip=('bottom',))
    F.slits(m, 'kunlunTowerSlit', 3.1, 3.1, (4.6, 7.8))
    m.box((-3.15, -3.15, 2.0), (3.15, 3.15, 2.3), M['moss'])
    K.ruined_battlement(m, M, 3.2, 3.2, shaft)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
