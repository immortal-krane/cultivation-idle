"""Frostmarch Hold's east gatehouse (docs/map-sheets/frostpeak.md, number 8): about 16 m wide and
22 m tall, where the Kunlun and Cloudpiercer roads leave.

A granite body with an arched way through it, a crenellated parapet, a stone tower rising from its
middle with slit windows, a lookout storey of pale wall in a red frame, and a pointed slate roof with
a gilt finial. The front faces -Y; the way through runs along Y.
"""
import kit
import redcity as C
import frosthold as F

HW, HD, BODY, WAY, SPRING = 8.0, 4.0, 8.0, 2.4, 4.4


def build():
    m = kit.Model('holdGate')
    M = F.mats()
    F.gate_body(m, M, HW, HD, BODY, WAY, SPRING)
    m.box((-HW - 0.1, -HD - 0.1, BODY - 0.3), (HW + 0.1, HD + 0.1, BODY), M['red']['X'])
    F.battlement(m, M, HW, HD, BODY)
    tx, ty, tz = 4.4, 3.2, BODY + 7.0
    m.box((-tx, -ty, BODY), (tx, ty, tz), M['stone'], skip=('bottom',))
    F.slits(m, 'holdGateSlit', tx, ty, (BODY + 2.6, BODY + 5.2))
    m.box((-tx - 0.1, -ty - 0.1, tz - 0.35), (tx + 0.1, ty + 0.1, tz), M['red']['X'])
    C.skirt(m, M, tx + 1.3, 3.0, tz, rise=1.0)
    z = tz + 0.9
    C.storey(m, M, 3.0, 2.6, z, z + 2.8, name='holdGate', rail=True, windows=1)
    C.cap(m, M, 3.0, 4.4, z + 2.8, 2.6, horn=1.4, finial=1.8)
    C.lanterns(m, [(sx * (WAY + 0.9), -HD - 0.6) for sx in (-1, 1)], 3.6)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
