"""The Sea Pavilion on its islet off Pearlhaven (docs/map-sheets/thousand-isles.md, 4): a teahouse on
stilts, about 9 m square and 14 m tall, reached by the stilt walk and the rope ferry.

Posts standing in the shallows under a plank deck with a rail, a pale teahouse in a red-brown frame,
two slate-blue tiled roofs, the upper one pointed with a gilt finial. The front faces -Y. In the
harbour's sea colours (harbour.py).
"""
import kit
import parts as P
import redcity as C
import harbour as H


def build():
    m = kit.Model('seaPavilion')
    M = H.mats()
    deck = 2.2
    for x in (-4.0, -1.3, 1.3, 4.0):
        for y in (-4.0, -1.3, 1.3, 4.0):
            m.box((x - 0.18, y - 0.18, -1.5), (x + 0.18, y + 0.18, deck), M['dark']['Z'])
    m.box((-4.5, -4.5, deck), (4.5, 4.5, deck + 0.25), P.planked('#8a6a44'))
    for x0, y0, x1, y1 in ((-4.4, 4.4, 4.4, 4.4), (-4.4, -4.4, -4.4, 4.4), (4.4, -4.4, 4.4, 4.4), (-4.4, -4.4, -1.2, -4.4), (1.2, -4.4, 4.4, -4.4)):
        m.box((min(x0, x1) - 0.06, min(y0, y1) - 0.06, deck + 0.95), (max(x0, x1) + 0.06, max(y0, y1) + 0.06, deck + 1.05), M['red']['X'])
    z0 = deck + 0.25
    C.storey(m, M, 3.2, 3.2, z0, z0 + 3.4, door_w=1.6, name='seaPavilionLow', rail=False, windows=2)
    top = z0 + 3.4
    C.skirt(m, M, 4.6, 2.4, top, rise=1.0, horn=1.3)
    C.storey(m, M, 2.4, 2.4, top + 0.8, top + 3.2, door_w=0, name='seaPavilionHigh', rail=True, windows=1)
    C.cap(m, M, 2.4, 3.4, top + 3.2, 2.0, horn=1.4, finial=1.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
