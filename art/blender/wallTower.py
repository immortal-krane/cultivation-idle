"""A tower on Red Dust City's wall (docs/map-sheets/red-dust.md, number 5): about 8 m square and
15 m tall, at the wall's corners and along it.

A battered stone foot, a tall plastered shaft with slit windows, a skirt roof, a lookout storey with
lattice windows, and a pointed slate roof with a gilt finial. The front faces -Y.
"""
import kit
import parts as P
import redcity as C


def build():
    m = kit.Model('wallTower')
    M = C.mats()
    foot = 2.4
    m.taper((0, 0), 0, foot, (8.0, 8.0), (7.4, 7.4), M['stone'], skip=('bottom',))
    shaft = 8.2
    m.box((-3.5, -3.5, foot), (3.5, 3.5, shaft), M['plaster'], skip=('bottom',))
    m.box((-3.65, -3.65, shaft - 0.35), (3.65, 3.65, shaft), M['red']['X'])
    slit = kit.decal('wallTowerSlit', C.RED_DARK, P.bars(2, C.RED_DARK))
    for z in (4.2, 6.4):
        for face, (x, y) in ((0, (0, -3.53)), (180, (0, 3.53)), (90, (3.53, 0)), (-90, (-3.53, 0))):
            P.panel(m, slit, (x, y, z), 0.45, 1.1, face=face)
    C.skirt(m, M, 4.4, 2.7, shaft)
    C.lanterns(m, [(sx * 4.0, sy * 4.0) for sx in (-1, 1) for sy in (-1, 1)], shaft - 0.9)
    z2 = shaft + 0.9
    C.storey(m, M, 2.7, 2.7, z2, z2 + 2.8, name='wallTower', rail=False, windows=1)
    C.cap(m, M, 2.7, 3.9, z2 + 2.8, 2.4, finial=1.3)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
