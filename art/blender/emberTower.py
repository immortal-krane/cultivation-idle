"""A tower of Cinderforge's wall (docs/map-sheets/ember-wastes.md, number 2): about 8 m square and
16 m tall, at the fortress wall's corners. Also the bridgehead tower (number 5), drawn a little larger.

A battered black stone foot, a shaft with lit slit windows and battlements, a lookout storey of red pillars with fire behind them, and a pointed horned roof
with a gilt finial. The front faces -Y.
"""
import kit
import emberfort as E
import redcity as C


def build():
    m = kit.Model('emberTower')
    M = E.mats()
    foot = 2.4
    m.taper((0, 0), 0, foot, (8.0, 8.0), (7.4, 7.4), M['stone'], skip=('bottom',))
    shaft = 9.0
    m.box((-3.5, -3.5, foot), (3.5, 3.5, shaft), M['stone'], skip=('bottom',))
    E.windows(m, 'emberTowerSlit', 3.5, 3.5, 4.6, 0.45, 1.2)
    E.windows(m, 'emberTowerSlit2', 3.5, 3.5, 7.2, 0.45, 1.2, along=(-0.5, 0.5))
    E.battlement(m, M, 3.5, 3.5, shaft, merlon=0.7, gap=0.7)
    z2 = shaft + 0.5
    E.lit_storey(m, M, 2.6, 2.6, z2, z2 + 2.7, 'emberTowerTop')
    C.cap(m, M, 2.6, 3.9, z2 + 2.7, 2.4, horn=1.5, finial=1.3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
