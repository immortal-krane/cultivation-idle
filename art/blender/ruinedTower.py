"""A ruined watchtower in the dunes (docs/map-sheets/mirage-sands.md, number 5): about 7 m square and
10 m tall, half sunk in drifted sand, its battlements broken, along the old road north to the Ember
Wastes and by the Half-Buried Gate.

A sandstone shaft with slit windows, one corner of its top fallen away, sand piled against its foot
on two sides. The front faces -Y.
"""
import kit
import oasis as O
import frosthold as F
import kunlunfort as K


def build():
    m = kit.Model('ruinedTower')
    M = O.mats()
    m.box((-3.1, -3.1, 0), (3.1, 3.1, 8.6), M['stone'], skip=('bottom',))
    m.box((0.6, 0.6, 8.6), (3.1, 3.1, 9.6), M['stone'])
    F.slits(m, 'ruinedTowerSlit', 3.1, 3.1, (5.2,))
    K.ruined_battlement(m, M, 3.2, 3.2, 8.6, missing=(1, 2, 3, 6, 9, 12))
    m.taper((-1.2, -1.6), 0, 2.4, (7.0, 4.2), (3.0, 1.2), M['sand'], skip=('bottom',))
    m.taper((-2.0, 0.8), 0, 1.6, (3.6, 6.8), (1.0, 3.0), M['sand'], skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
