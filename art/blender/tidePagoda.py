"""The Tide Pagoda at the head of Pearlhaven's street (docs/map-sheets/thousand-isles.md, 1): 10 m
square and about 26 m tall, the first thing you see of the town over the lagoon.

A grey stone plinth and stair, five storeys of pale wall in a red-brown frame, each narrower than the
one below, skirt roofs of slate-blue tiles with lanterns at their corners, and a pointed top roof with
a tall gilt finial. The front faces -Y. In the harbour's sea colours (harbour.py).
"""
import kit
import parts as P
import redcity as C
import harbour as H


def build():
    m = kit.Model('tidePagoda')
    M = H.mats()
    base = 1.0
    m.box((-5.0, -5.0, 0), (5.0, 5.0, base), M['stone'], skip=('bottom',))
    P.steps(m, 0, -5.0, 2.6, 3, base, M['stone'], run=0.3, cheeks=M['stoneFlat'])
    halves = [3.7, 3.3, 2.9, 2.5, 2.1]
    heights = [3.6, 3.0, 2.8, 2.6, 2.4]
    z = base
    for k, (a, h) in enumerate(zip(halves, heights)):
        C.storey(m, M, a, a, z, z + h, door_w=1.8 if k == 0 else 0, name=f'tidePagoda{k}', rail=k > 0, windows=1)
        top = z + h
        if k < len(halves) - 1:
            reach = a + (1.3 if k == 0 else 1.1)
            C.skirt(m, M, reach, halves[k + 1], top, rise=0.9, horn=1.1)
            C.lanterns(m, [(sx * (reach - 0.3), sy * (reach - 0.3)) for sx in (-1, 1) for sy in (-1, 1)], top - 0.8)
            z = top + 0.8
        else:
            C.cap(m, M, a, a + 1.3, top, 2.6, horn=1.3, finial=2.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
