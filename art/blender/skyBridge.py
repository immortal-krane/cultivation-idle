"""One span of Cloudpiercer's bridges, the Saddle Bridge and the Sky Bridge
(docs/map-sheets/cloudpiercer.md, 4): 15 m of pale stone deck 5 m wide on tall piers out of the cloud
far below, a high arch between them, a low balustrade either side. The bridge is laid as many spans
as it needs (site.ts, outskirts bridges).

It stands as the Ember Bridge does (buildingModels.ts, AFLOAT_OF): its base sits 1 m under the
region's water line, down in the gorge, and the deck top is 15 m above the base, level with the
monastery's saddle and the spires' rock. The deck runs along Y; each end is half a pier, so spans
laid end to end share one.
"""
import math

import kit
import redcity as C

DECK = 15.0
UNDER = DECK - 1.0
HALF_L, HALF_W = 7.5, 2.6
OPEN = 6.0
SPRING, RISE = 8.0, 4.6


def build():
    m = kit.Model('skyBridge')
    M = C.mats()
    for s in (-1, 1):
        lo, hi = sorted((s * OPEN, s * HALF_L))
        m.box((-HALF_W + 0.2, lo, 0), (HALF_W - 0.2, hi, UNDER), M['stone'], skip=('bottom',))
    n = 16
    arc = [(OPEN * math.cos(math.pi * (1 - t / n)), SPRING + RISE * math.sin(math.pi * (1 - t / n))) for t in range(n + 1)]
    for x, flip in ((-HALF_W + 0.2, False), (HALF_W - 0.2, True)):
        verts, faces = [], []
        for y, z in arc:
            verts += [(x, y, z), (x, y, UNDER)]
        for i in range(n):
            a, b = 2 * i, 2 * (i + 1)
            faces.append((a, a + 1, b + 1, b) if not flip else (a, b, b + 1, a + 1))
        m.add(verts, faces, M['stone'], smooth=False, hint=(1 if flip else -1, 0, 0))
    verts, faces = [], []
    for x in (-HALF_W + 0.2, HALF_W - 0.2):
        for y, z in arc:
            verts.append((x, y, z))
    k = n + 1
    for i in range(n):
        faces.append((i, i + 1, k + i + 1, k + i))
    m.add(verts, faces, M['stoneFlat'], smooth=True, hint=lambda c: (0, -c[1], -(c[2] - SPRING)))
    # The deck, and a low balustrade of posts and a rail either side.
    m.box((-HALF_W, -HALF_L, UNDER), (HALF_W, HALF_L, DECK), M['stone'])
    m.box((-HALF_W - 0.1, -HALF_L, UNDER - 0.25), (HALF_W + 0.1, HALF_L, UNDER), M['stoneFlat'])
    for s in (-1, 1):
        m.box((s * HALF_W - 0.18, -HALF_L, DECK + 0.75), (s * HALF_W + 0.18, HALF_L, DECK + 0.95), M['stoneFlat'])
        for i in range(8):
            y = -HALF_L + 0.95 + i * 1.9
            m.box((s * HALF_W - 0.14, y - 0.14, DECK), (s * HALF_W + 0.14, y + 0.14, DECK + 0.95), M['stone'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
