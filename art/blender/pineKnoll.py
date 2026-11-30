"""The great pine on its rocky knoll, from the world map (docs/map-sheets/azure-foothills.md, 5):
behind the Azure Cloud seat to the north-west, the tallest thing on the plateau.

A knoll of grey rock about 11 m across and 5 m high, grass on its top and crags standing out of its
sides, and on it one old pine, 11 m of leaning trunk with long level boughs, each carrying flat
pads of needles in tiers, as the painters draw them.

It is its own rock, bark and needles wherever it stands (buildingModels.ts, FIXED).
"""
import math
import random

from mathutils import Matrix, Vector

import kit
import parts as P

ROCK, ROCK_DARK = '#8a918c', '#737a76'
GRASS = '#6f9a4c'
BARK = '#5a4334'
NEEDLE, NEEDLE_LIGHT = '#2f5a3a', '#3f7048'


def build():
    m = kit.Model('pineKnoll')
    rng = random.Random(7)
    rock = P.flat(ROCK, scale=1.1, depth=0.2)
    rock_dark = P.flat(ROCK_DARK, scale=1.1, depth=0.2)
    grass = P.flat(GRASS, scale=1.6, depth=0.14)
    bark = kit.painted('pineBark', BARK, scale=3.0, depth=0.22, grain='Z')
    needles = [P.flat(NEEDLE, scale=3.5, depth=0.24), P.flat(NEEDLE_LIGHT, scale=3.5, depth=0.24)]

    # The knoll: rings of rock, each point pushed in or out a little so no two faces lie alike.
    n = 14
    levels = [(5.6, 0.0), (5.3, 1.3), (4.5, 2.7), (3.3, 3.8), (2.0, 4.5)]
    verts, rings = [], []
    for k, (r, z) in enumerate(levels):
        ring = []
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * (k % 2)) / n
            rr = r * (1 + rng.uniform(-0.13, 0.13))
            zz = z + (rng.uniform(-0.3, 0.3) if k else 0.0)
            ring.append(len(verts))
            verts.append((rr * math.cos(a), rr * math.sin(a), zz))
        rings.append(ring)
    top = len(verts)
    verts.append((0.2, 0.1, 4.85))

    def outward(c):
        return Vector((c.x, c.y, 1.5))

    for k in range(len(rings) - 1):
        a, b = rings[k], rings[k + 1]
        faces = []
        for i in range(n):
            j = (i + 1) % n
            # Each quad is two triangles, cut the way the staggered rings run.
            if k % 2 == 0:
                faces += [(a[i], a[j], b[i]), (a[j], b[j], b[i])]
            else:
                faces += [(a[i], a[j], b[j]), (a[i], b[j], b[i])]
        m.add(verts, faces, grass if k == len(rings) - 2 else rock, smooth=False, hint=outward)
    m.add(verts, [(rings[-1][i], rings[-1][(i + 1) % n], top) for i in range(n)], grass, smooth=False, hint=outward)

    # Crags standing out of its sides.
    for ang, out, h, w, tilt in ((20, 4.3, 3.4, 2.2, 14), (95, 4.6, 2.6, 1.9, -10), (160, 4.0, 4.0, 2.4, 9), (215, 4.7, 2.2, 2.0, -16), (285, 4.2, 3.2, 2.1, 12), (335, 4.9, 1.8, 1.6, -8)):
        M = kit.rot_z(ang) @ Matrix.Translation((out, 0, -0.2)) @ Matrix.Rotation(math.radians(tilt), 4, 'Y') @ kit.rot_z(rng.uniform(0, 90))
        m.taper((0, 0), 0, h, (w, w * 0.8), (w * 0.45, w * 0.4), rock_dark, M=M, skip=('bottom',))

    # The pine: a leaning trunk, flared at the root.
    trunk = [((0.3, 0.1, 4.0), 0.95), ((0.4, 0.15, 4.7), 0.6), ((0.9, 0.1, 6.8), 0.5), ((0.5, -0.3, 9.2), 0.42), ((1.0, 0.2, 11.6), 0.32), ((0.6, 0.45, 13.6), 0.2), ((0.7, 0.4, 15.0), 0.07)]
    m.tube(trunk, bark, n=8, cap_start=True, cap_end=True, side_ref=(1, 0, 0))

    # Its boughs, each rising a little to its end, with pads of needles along and at the end of it.
    boughs = [((0.8, 0.1, 7.4), (4.6, -1.2, 8.2), 0.2), ((0.5, -0.2, 8.9), (-4.0, 1.3, 9.7), 0.19), ((0.7, 0.0, 10.3), (2.8, 3.2, 11.0), 0.16),
              ((0.9, 0.15, 11.5), (-2.6, -2.6, 12.2), 0.15), ((0.8, 0.3, 12.6), (3.0, -0.6, 13.2), 0.12)]
    tone = 0
    for p0, p1, r in boughs:
        p0, p1 = Vector(p0), Vector(p1)
        mid = (p0 + p1) / 2 + Vector((0, 0, -0.25))
        m.tube([(p0, r), (mid, r * 0.8), (p1, r * 0.45)], bark, n=6, cap_end=True)
        reach = (p1 - p0).length
        for t, size in ((1.0, 0.52), (0.55, 0.4)):
            c = p0 + (p1 - p0) * t + Vector((0, 0, 0.35))
            rad = reach * size
            P.ball(m, c, rad, needles[tone % 2], n=9, squash=(1, 1, 0.3), rings=4)
            tone += 1
    # The crown: two pads, the upper smaller.
    P.ball(m, (0.6, 0.4, 14.3), 2.5, needles[0], n=9, squash=(1, 1, 0.3), rings=4)
    P.ball(m, (0.8, 0.3, 15.3), 1.5, needles[1], n=9, squash=(1, 1, 0.34), rings=4)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
