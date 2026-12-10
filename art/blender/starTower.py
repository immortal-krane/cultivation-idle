"""The star-watching tower on Soul Valley's east slope (docs/map-sheets/soul-valley.md, 5): about 5 m
square and 9 m tall, a lantern room on top lit with soul-light.

A dusk-violet stone shaft, a pale lantern room in a dark plum frame with its windows glowing, and a
near-black tiled pointed roof with a gilt finial. The front faces -Y.
"""
import kit
import redcity as C
import soulvale as S


def build():
    m = kit.Model('starTower')
    M = S.mats()
    m.taper((0, 0), 0, 5.0, (5.0, 5.0), (4.2, 4.2), M['stone'], skip=('bottom',))
    m.box((-0.7, -2.36, 0), (0.7, -2.3, 2.1), M['dark']['Y'])
    m.box((-2.3, -2.3, 5.0), (2.3, 2.3, 5.3), M['stoneFlat'])
    C.storey(m, M, 1.8, 1.8, 5.3, 7.3, door_w=0, name='starTowerLantern', rail=True, windows=1)
    for x0, y0, x1, y1 in ((-1.0, -1.86, 1.0, -1.82), (-1.0, 1.82, 1.0, 1.86), (-1.86, -1.0, -1.82, 1.0), (1.82, -1.0, 1.86, 1.0)):
        m.box((x0, y0, 5.9), (x1, y1, 6.9), M['glow'])
    C.cap(m, M, 1.8, 2.6, 7.3, 1.6, horn=1.2, finial=1.0)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
