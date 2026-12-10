"""The Gate of Dunes (docs/map-sheets/mirage-sands.md, number 4): the desert's great arch, about 14 m
wide and 12 m tall, a square tower at each side, turned so the Oasis Pagoda stands framed in it from
where you arrive.

Two sand-worn sandstone towers with slit windows and broken tops, a round arch between them with a
lacquered soffit, a lintel and a little green-tiled roof over it, sand drifted against its feet. The
front faces -Y; the way through runs along Y.
"""
import kit
import parts as P
import oasis as O
import frosthold as F
import kunlunfort as K

HW, HD, BODY, WAY, SPRING = 7.0, 1.5, 8.6, 3.4, 4.6


def build():
    m = kit.Model('duneGate')
    M = O.mats()
    F.gate_body(m, M, HW, HD, BODY, WAY, SPRING)
    for s in (-1, 1):
        x = s * (HW - 1.6)
        m.box((x - 1.6, -1.8, 0), (x + 1.6, 1.8, BODY + 2.6), M['stone'], skip=('bottom',))
        K.ruined_battlement(m, M, 1.6, 1.8, BODY + 2.6, merlon=0.7, gap=0.6, missing=(2, 5) if s < 0 else (1, 4, 6))
        m.taper((x, 0), 0, 1.1, (4.4, 4.6), (3.2, 3.6), M['sand'], skip=('bottom',))
    for sl in ('duneGateSlit',):
        F.slits(m, sl, HW, 1.8, (BODY + 0.8,))
    m.box((-WAY - 0.4, -HD - 0.15, BODY - 0.6), (WAY + 0.4, HD + 0.15, BODY), M['red']['X'])
    rise = 1.4
    P.roof(m, (WAY + 1.4, HD + 0.9), (WAY - 0.6, 0), BODY + 0.1, BODY + 0.1 + rise, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.1)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
