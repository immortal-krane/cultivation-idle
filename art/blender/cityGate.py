"""Red Dust City's South Gate (docs/map-sheets/red-dust.md, number 4): a gatehouse 20 m wide and
10 m deep, the way into the city where every caravan pays.

A body of pale dressed stone with an arched way through it, a red-lacquered vault, a crenellated
parapet round its top, and on it a gate hall of pale wall in a red frame under a double slate roof,
red lanterns at its corners. The front faces -Y; the way through runs along Y.
"""
import math

import kit
import parts as P
import redcity as C

HALF_W, HALF_D, BODY = 10.0, 5.0, 7.2
WAY, SPRING = 2.4, 4.2  # half the way's width, where its arch springs


def arch_infill(m, M, y0, y1, n=16):
    """The stone over the way, from the arch's curve up to the body's top, front and back, and the
    lacquered vault under it."""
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
    m.add(verts, faces, M['lacquer'], smooth=True, hint=lambda c: (-c[0], 0, -(c[2] - SPRING)))


def build():
    m = kit.Model('cityGate')
    M = C.mats()
    # The two piers either side of the way, and the stone over it.
    for s in (-1, 1):
        lo, hi = sorted((s * WAY, s * HALF_W))
        m.box((lo, -HALF_D, 0), (hi, HALF_D, BODY), M['stone'], skip=('bottom',))
        m.box((lo - 0.05 if s < 0 else lo, -HALF_D - 0.08, 0), (hi + 0.05 if s > 0 else hi, HALF_D + 0.08, 0.8), M['stoneFlat'], skip=('bottom',))
    arch_infill(m, M, -HALF_D, HALF_D)
    # A red band round the body's top, and the crenellated parapet on it.
    m.box((-HALF_W - 0.1, -HALF_D - 0.1, BODY - 0.3), (HALF_W + 0.1, HALF_D + 0.1, BODY), M['red']['X'])
    for s in (-1, 1):
        m.box((-HALF_W, s * HALF_D - 0.3, BODY), (HALF_W, s * HALF_D + 0.3, BODY + 0.5), M['stone'])
        m.box((s * HALF_W - 0.3, -HALF_D, BODY), (s * HALF_W + 0.3, HALF_D, BODY + 0.5), M['stone'])
        for t in range(-9, 10, 2):
            m.box((t - 0.4, s * HALF_D - 0.3, BODY + 0.5), (t + 0.4, s * HALF_D + 0.3, BODY + 1.1), M['stone'])
        for t in (-4, -2, 0, 2, 4):
            m.box((s * HALF_W - 0.3, t - 0.4, BODY + 0.5), (s * HALF_W + 0.3, t + 0.4, BODY + 1.1), M['stone'])
    # The gate hall on top, under its two roofs.
    z0 = BODY
    hx, hy, h = 7.0, 3.0, 3.8
    C.storey(m, M, hx, hy, z0, z0 + h, door_w=2.0, name='cityGate', rail=False)
    top = z0 + h
    P.roof(m, (hx + 1.6, hy + 1.5), (hx - 0.6, hy - 0.6), top - 0.15, top + 0.9, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.3)
    z2 = top + 0.9
    P.shell(m, -(hx - 0.6), hx - 0.6, -(hy - 0.6), hy - 0.6, z2, z2 + 1.6, M['plaster'], M['red'], post=0.2, round_posts=False)
    rise = 2.6
    eave = P.eave_for(z2 + 1.6, hy - 0.6, hy + 1.3, rise)
    P.roof(m, (hx + 1.2, hy + 1.3), (hx - 2.2, 0), eave, eave + rise, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    C.lanterns(m, [(sx * (hx + 1.2), sy * (hy + 1.1)) for sx in (-1, 1) for sy in (-1, 1)], top - 0.9)
    C.lanterns(m, [(sx * (WAY + 0.9), -HALF_D - 0.6) for sx in (-1, 1)], 3.4)
    for sx in (-1, 1):
        m.box((sx * (WAY + 0.9) - 0.06, -HALF_D - 0.65, 3.6), (sx * (WAY + 0.9) + 0.06, -HALF_D, 3.72), M['dark']['Y'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
