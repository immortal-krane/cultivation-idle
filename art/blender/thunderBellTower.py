"""The Heavenly Thunder Bell Tower (docs/map-sheets/frostpeak.md, number 1): about 12 m square and
32 m tall, at the back of the seat's court. You enter the sect through its door.

A granite terrace and stair, a tall battered stone shaft with slit windows and a red door, a skirt
roof, the bell storey of pale wall in a red frame, a second skirt roof, a narrower storey, and a
pointed slate roof with a tall gilt finial. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import frosthold as F


def build():
    m = kit.Model('thunderBellTower')
    M = F.mats()
    base = 1.0
    m.box((-6.0, -6.0, 0), (6.0, 6.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -6.0, 3.6, 3, base, M['stone'], run=0.34, cheeks=M['stoneFlat'])
    shaft = 14.0
    m.taper((0, 0), base, shaft, (10.6, 10.6), (9.4, 9.4), M['stone'], skip=('bottom',))
    door = kit.decal('thunderBellDoor', F.RED_DARK, P.door(F.RED_DARK, 2, 4, studs=True))
    P.panel(m, door, (0, -5.32, base + 1.9), 2.6, 3.6, depth=0.1)
    F.slits(m, 'thunderBellSlit', 4.85, 4.85, (7.5, 11.0))
    m.box((-4.85, -4.85, shaft - 0.4), (4.85, 4.85, shaft), M['red']['X'])
    C.skirt(m, M, 6.4, 4.0, shaft, rise=1.2, horn=1.4)
    C.lanterns(m, [(sx * 5.9, sy * 5.9) for sx in (-1, 1) for sy in (-1, 1)], shaft - 0.9)
    z = shaft + 1.1
    C.storey(m, M, 4.0, 4.0, z, z + 4.4, name='thunderBell', rail=True, windows=2)
    top = z + 4.4
    C.skirt(m, M, 5.6, 3.1, top, rise=1.1, horn=1.3)
    C.lanterns(m, [(sx * 5.1, sy * 5.1) for sx in (-1, 1) for sy in (-1, 1)], top - 0.9)
    z = top + 1.0
    C.storey(m, M, 3.1, 3.1, z, z + 3.4, name='thunderBellUp', rail=True, windows=1)
    C.cap(m, M, 3.1, 4.9, z + 3.4, 3.2, horn=1.6, finial=2.8)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
