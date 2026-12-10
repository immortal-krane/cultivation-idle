"""A harbour pagoda on Tidewatch Harbour's cliff top (docs/map-sheets/leviathan-coast.md, 1): the
harbour master's to the north of the town, the sea god's to the south, each about 7 m square and 18 m
tall, looking out over the tide flats.

A grey stone plinth and stair, four storeys of pale wall in a red-brown frame, each narrower than the
one below, skirt roofs of slate-blue tiles with lanterns at their corners, and a pointed top roof with
a gilt finial. The front faces -Y.
"""
import kit
import parts as P
import redcity as C
import harbour as H


def build():
    m = kit.Model('harbourPagoda')
    M = H.mats()
    base = 0.8
    m.box((-3.5, -3.5, 0), (3.5, 3.5, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -3.5, 2.0, 2, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    halves = [2.8, 2.4, 2.0, 1.7]
    heights = [3.4, 2.8, 2.6, 2.4]
    z = base
    for k, (a, h) in enumerate(zip(halves, heights)):
        C.storey(m, M, a, a, z, z + h, door_w=1.5 if k == 0 else 0, name=f'harbourPagoda{k}', rail=k > 0, windows=1)
        top = z + h
        if k < len(halves) - 1:
            reach = a + (1.1 if k == 0 else 0.9)
            C.skirt(m, M, reach, halves[k + 1], top, rise=0.8, horn=1.1)
            C.lanterns(m, [(sx * (reach - 0.3), sy * (reach - 0.3)) for sx in (-1, 1) for sy in (-1, 1)], top - 0.7)
            z = top + 0.7
        else:
            C.cap(m, M, a, a + 1.1, top, 2.2, horn=1.3, finial=1.8)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
