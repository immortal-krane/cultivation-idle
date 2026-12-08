"""The Heavenly Thunder seat's gatehouse on the cliff's edge (docs/map-sheets/frostpeak.md,
number 3): about 18 m wide and 12 m tall, at the head of the Thunder Stair, the way into the court.

A granite body with an arched way through it and a lacquered vault, a red band and a parapet, and on
it a gate hall of pale wall in a red frame under a slate roof, lanterns at its corners. The front
faces -Y; the way through runs along Y.
"""
import kit
import parts as P
import redcity as C
import frosthold as F

HW, HD, BODY, WAY, SPRING = 9.0, 3.5, 6.4, 2.6, 3.8


def build():
    m = kit.Model('thunderGate')
    M = F.mats()
    F.gate_body(m, M, HW, HD, BODY, WAY, SPRING)
    m.box((-HW - 0.1, -HD - 0.1, BODY - 0.3), (HW + 0.1, HD + 0.1, BODY), M['red']['X'])
    for s in (-1, 1):
        m.box((-HW, s * HD - 0.3, BODY), (HW, s * HD + 0.3, BODY + 0.6), M['stone'])
        m.box((s * HW - 0.3, -HD, BODY), (s * HW + 0.3, HD, BODY + 0.6), M['stone'])
    hx, hy, h = 6.4, 2.4, 3.2
    C.storey(m, M, hx, hy, BODY, BODY + h, door_w=2.0, name='thunderGate', rail=False)
    top = BODY + h
    rise = 2.4
    eave = P.eave_for(top, hy, hy + 1.6, rise)
    P.roof(m, (hx + 1.6, hy + 1.6), (hx - 2.0, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    C.lanterns(m, [(sx * (hx + 1.3), sy * (hy + 1.3)) for sx in (-1, 1) for sy in (-1, 1)], top - 0.8)
    C.lanterns(m, [(sx * (WAY + 0.9), -HD - 0.6) for sx in (-1, 1)], 3.2)
    for sx in (-1, 1):
        m.box((sx * (WAY + 0.9) - 0.06, -HD - 0.65, 3.4), (sx * (WAY + 0.9) + 0.06, -HD, 3.52), M['dark']['Y'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
