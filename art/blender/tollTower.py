"""The Toll Fort's tower outside Red Dust City (docs/map-sheets/red-dust.md, number 8): about 9 m
square and 15 m tall, among the red maples on the road south-east.

A stone base with the toll-house door, a broad storey of pale wall, a skirt roof, a narrower storey
above, and a pointed slate roof with a gilt finial. The front faces -Y.
"""
import kit
import parts as P
import redcity as C


def build():
    m = kit.Model('tollTower')
    M = C.mats()
    base = 2.2
    m.taper((0, 0), 0, base, (9.0, 9.0), (8.8, 8.8), M['stone'], skip=('bottom',))
    m.box((-4.4, -4.4, base - 0.1), (4.4, 4.4, base + 0.15), M['stoneFlat'])
    P.steps(m, 0, -4.5, 2.6, 3, base + 0.15, M['stone'], run=0.32, cheeks=M['stoneFlat'])
    z1 = base + 0.15
    C.storey(m, M, 3.7, 3.7, z1, z1 + 4.0, door_w=1.8, name='tollTower', rail=False)
    top1 = z1 + 4.0
    C.skirt(m, M, 5.3, 2.8, top1)
    C.lanterns(m, [(sx * 4.9, sy * 4.9) for sx in (-1, 1) for sy in (-1, 1)], top1 - 0.9)
    z2 = top1 + 0.9
    C.storey(m, M, 2.8, 2.8, z2, z2 + 3.0, name='tollTower2', rail=True, windows=1)
    C.cap(m, M, 2.8, 4.1, z2 + 3.0, 2.5, finial=1.4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
