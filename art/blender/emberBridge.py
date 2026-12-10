"""One span of the Ember Bridge (docs/map-sheets/ember-wastes.md, number 4): 15 m of black stone deck
7 m wide on an arch over the lava, a battlemented parapet either side. The bridge is laid as many
spans as it needs (site.ts), four of them from the Fortress Gate to the bridgehead.

It stands as the lantern bridge does (buildingModels.ts, AFLOAT_OF): its base sits 1 m under the
lava, so its piers stand in it, and the deck top is 6.55 m above the base, level with the fortress's
rock and the bridgehead. The deck runs along Y; each end is half a pier, so spans laid end to end
share one.
"""
import math

import kit
import emberfort as E

DECK = 6.55
UNDER = DECK - 1.0  # the deck slab's underside
HALF_L, HALF_W = 7.5, 3.5
OPEN = 6.5  # half the arch's opening, between the piers
SPRING, RISE = 1.2, 3.6


def build():
    m = kit.Model('emberBridge')
    M = E.mats()
    # The half piers at either end.
    for s in (-1, 1):
        lo, hi = sorted((s * OPEN, s * HALF_L))
        m.box((-HALF_W - 0.15, lo, 0), (HALF_W + 0.15, hi, UNDER), M['stone'], skip=('bottom',))
    # The arch: the stone between its curve and the deck, on both faces, and its vault.
    n = 16
    arc = [(OPEN * math.cos(math.pi * (1 - t / n)), SPRING + RISE * math.sin(math.pi * (1 - t / n))) for t in range(n + 1)]
    for x, flip in ((-HALF_W, False), (HALF_W, True)):
        verts, faces = [], []
        for y, z in arc:
            verts += [(x, y, z), (x, y, UNDER)]
        for i in range(n):
            a, b = 2 * i, 2 * (i + 1)
            faces.append((a, a + 1, b + 1, b) if not flip else (a, b, b + 1, a + 1))
        m.add(verts, faces, M['stone'], smooth=False, hint=(1 if flip else -1, 0, 0))
    verts, faces = [], []
    for x in (-HALF_W, HALF_W):
        for y, z in arc:
            verts.append((x, y, z))
    k = n + 1
    for i in range(n):
        faces.append((i, i + 1, k + i + 1, k + i))
    m.add(verts, faces, M['stoneFlat'], smooth=True, hint=lambda c: (0, -c[1], -(c[2] - SPRING)))
    # The deck, and the parapets either side with merlons on them.
    m.box((-HALF_W - 0.2, -HALF_L, UNDER), (HALF_W + 0.2, HALF_L, DECK), M['stone'])
    m.box((-HALF_W - 0.3, -HALF_L, UNDER - 0.3), (HALF_W + 0.3, HALF_L, UNDER), M['stoneFlat'])
    for s in (-1, 1):
        m.box((s * HALF_W - 0.25, -HALF_L, DECK), (s * HALF_W + 0.25, HALF_L, DECK + 0.75), M['stone'])
        for i in range(8):
            y = -HALF_L + 0.95 + i * 1.9
            m.box((s * HALF_W - 0.25, y - 0.45, DECK + 0.75), (s * HALF_W + 0.25, y + 0.45, DECK + 1.25), M['stone'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
