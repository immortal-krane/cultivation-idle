"""The Skeleton Overlook on Leviathan Coast's south headland (docs/map-sheets/leviathan-coast.md, 9):
an open pavilion about 6 m square, looking across the water at the leviathan's ribs side-on.

A grey stone platform with a stair at the front and a low rail of red-brown posts, four pillars under
a slate-blue tiled roof with a gilt finial, a bench along the seaward side. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import harbour as H


def build():
    m = kit.Model('overlook')
    M = H.mats()
    base = 0.7
    m.box((-3.0, -3.0, 0), (3.0, 3.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -3.0, 1.6, 2, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    top = base + 3.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 2.4 - 0.18, sy * 2.4 - 0.18, base), (sx * 2.4 + 0.18, sy * 2.4 + 0.18, top), M['red']['Z'])
    # The rail round three sides, open at the stair.
    for x0, y0, x1, y1 in ((-2.4, 2.4, 2.4, 2.4), (-2.4, -2.4, -2.4, 2.4), (2.4, -2.4, 2.4, 2.4)):
        m.box((min(x0, x1) - 0.06, min(y0, y1) - 0.06, base + 0.85), (max(x0, x1) + 0.06, max(y0, y1) + 0.06, base + 0.97), M['red']['X'])
    m.box((-2.0, 1.9, base), (2.0, 2.3, base + 0.45), M['stoneFlat'])
    # Beams on the pillars, and the roof over them.
    m.box((-2.6, -2.6, top - 0.3), (2.6, 2.6, top), M['dark']['X'])
    C.cap(m, M, 2.6, 3.4, top, 1.7, horn=1.3, finial=1.2)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
