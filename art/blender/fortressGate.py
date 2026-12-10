"""Cinderforge's Fortress Gate (docs/map-sheets/ember-wastes.md, number 3): a gatehouse 16 m wide and
9 m deep in the south of the wall, its arch glowing, opening onto the Ember Bridge.

A body of black stone with an arched way through it, the vault lit by fire, battlements round its
top, and on it a gate hall of red pillars with fire behind them under a roof glowing underneath.
The front faces -Y; the way through runs along Y.
"""
import math

import kit
import parts as P
import emberfort as E
import redcity as C

HALF_W, HALF_D, BODY = 8.0, 4.5, 8.0
WAY, SPRING = 2.4, 4.6  # half the way's width, where its arch springs


def arch_infill(m, M, y0, y1, n=16):
    """The stone over the way, from the arch's curve up to the body's top, front and back, and the
    fire-lit vault under it."""
    arc = [(WAY * math.cos(math.pi * (1 - t / n)), SPRING + WAY * math.sin(math.pi * (1 - t / n))) for t in range(n + 1)]
    for y, flip in ((y0, False), (y1, True)):
        verts, faces = [], []
        for x, z in arc:
            verts += [(x, y, z), (x, y, BODY)]
        for i in range(n):
            a, b = 2 * i, 2 * (i + 1)
            faces.append((a, b, b + 1, a + 1) if not flip else (a, a + 1, b + 1, b))
        m.add(verts, faces, M['stone'], smooth=False, hint=(0, 1 if flip else -1, 0))
    verts, faces = [], []
    for y in (y0, y1):
        for x, z in arc:
            verts.append((x, y, z))
    k = n + 1
    for i in range(n):
        faces.append((i, k + i, k + i + 1, i + 1))
    m.add(verts, faces, M['ember'], smooth=True, hint=lambda c: (-c[0], 0, -(c[2] - SPRING)))


def build():
    m = kit.Model('fortressGate')
    M = E.mats()
    for s in (-1, 1):
        lo, hi = sorted((s * WAY, s * HALF_W))
        m.box((lo, -HALF_D, 0), (hi, HALF_D, BODY), M['stone'], skip=('bottom',))
        m.box((lo - 0.05 if s < 0 else lo, -HALF_D - 0.08, 0), (hi + 0.05 if s > 0 else hi, HALF_D + 0.08, 0.8), M['stoneFlat'], skip=('bottom',))
        # The way's inner faces glow too, fire seen through the gate.
        m.box((s * WAY - 0.02 if s > 0 else s * WAY - 0.02, -HALF_D, 0), (s * WAY + 0.02, HALF_D, SPRING), M['ember'], skip=('bottom', 'top'))
    arch_infill(m, M, -HALF_D, HALF_D)
    E.windows(m, 'fortressGateSlit', HALF_W, HALF_D, 5.6, 0.5, 1.3, along=(-0.75, 0.75), sides=(0, 180))
    E.battlement(m, M, HALF_W, HALF_D, BODY)
    z0 = BODY + 0.2
    hx, hy = 5.2, 2.6
    E.lit_storey(m, M, hx, hy, z0, z0 + 3.4, 'fortressGateHall')
    top = z0 + 3.4
    rise = 2.4
    eave = P.eave_for(top, hy, hy + 1.6, rise)
    P.roof(m, (hx + 1.6, hy + 1.6), (hx - 1.8, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.6)
    for sx in (-1, 1):
        P.ball(m, (sx * (hx - 1.8), 0, eave + rise + 0.25), 0.3, M['gold'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
