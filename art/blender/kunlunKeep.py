"""The Stone Keep of the fallen sect (docs/map-sheets/kunlun.md, number 1): a raised stone base 34 m
square and 3 m high, and on it the keep, 24 m square and about 40 m tall, a pagoda roof on its top.

A battered base with a broad stair up its front, a great stone shaft with slit windows and a shut red
door, a skirt roof, a storey of pale wall in a red frame, a narrower storey, and a pointed roof with a
gilt finial. Shut and silent: a ruin to look at. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import kunlunfort as K
import frosthold as F


def build():
    m = kit.Model('kunlunKeep')
    M = K.mats()
    base = 3.0
    m.taper((0, 0), 0, base, (34.0, 34.0), (33.0, 33.0), M['stone'], skip=('bottom',))
    P.steps(m, 0, -16.5, 8.0, 8, base, M['stone'], run=0.4, cheeks=M['stoneFlat'])
    shaft = base + 22.0
    m.taper((0, 0), base, shaft, (24.0, 24.0), (21.0, 21.0), M['stone'], skip=('bottom',))
    door = kit.decal('kunlunKeepDoor', K.RED_DARK, P.door(K.RED_DARK, 2, 4, studs=True))
    P.panel(m, door, (0, -11.9, base + 2.6), 4.0, 5.2, depth=0.12)
    F.slits(m, 'kunlunKeepSlit', 11.0, 11.0, (base + 9.0, base + 15.0, base + 19.5))
    m.box((-10.5, -10.5, shaft - 0.5), (10.5, 10.5, shaft), M['red']['X'])
    C.skirt(m, M, 12.6, 8.0, shaft, rise=1.8, horn=2.0)
    C.lanterns(m, [(sx * 11.8, sy * 11.8) for sx in (-1, 1) for sy in (-1, 1)], shaft - 1.0)
    z = shaft + 1.7
    C.storey(m, M, 8.0, 8.0, z, z + 5.0, name='kunlunKeep', rail=True, windows=2)
    top = z + 5.0
    C.skirt(m, M, 10.0, 5.6, top, rise=1.4, horn=1.8)
    z = top + 1.3
    C.storey(m, M, 5.6, 5.6, z, z + 3.4, name='kunlunKeepUp', rail=True, windows=2)
    C.cap(m, M, 5.6, 7.6, z + 3.4, 3.4, horn=2.0, finial=2.2)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
