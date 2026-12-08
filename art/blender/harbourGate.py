"""The Harbour Gate on Tidewatch Harbour's cliff top (docs/map-sheets/leviathan-coast.md, 2): about 14 m
wide and 11 m tall, at the head of the stair cut down the cliff to the quay.

Grey sea-worn stone, a round arch with a lacquered soffit, a square tower each side under a slate-blue
tiled cap with a gilt finial, a lintel and a little tiled roof over the way through. The front faces
-Y; the way through runs along Y.
"""
import kit
import parts as P
import redcity as C
import harbour as H
import frosthold as F

HW, HD, BODY, WAY, SPRING = 7.0, 1.5, 7.6, 3.0, 4.2


def build():
    m = kit.Model('harbourGate')
    M = H.mats()
    F.gate_body(m, M, HW, HD, BODY, WAY, SPRING)
    for s in (-1, 1):
        x = s * (HW - 1.6)
        m.box((x - 1.6, -1.8, 0), (x + 1.6, 1.8, BODY + 1.4), M['stone'], skip=('bottom',))
        m.box((x - 1.75, -1.95, BODY + 1.4), (x + 1.75, 1.95, BODY + 1.7), M['stoneFlat'])
        C.cap(m, M, 1.75, 2.5, BODY + 1.7, 1.5, horn=1.2, finial=1.2)
    F.slits(m, 'harbourGateSlit', HW, 1.8, (BODY - 1.0,))
    m.box((-WAY - 0.4, -HD - 0.15, BODY - 0.6), (WAY + 0.4, HD + 0.15, BODY), M['red']['X'])
    P.roof(m, (WAY + 1.4, HD + 0.9), (WAY - 0.6, 0), BODY + 0.1, BODY + 1.4, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.1)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
