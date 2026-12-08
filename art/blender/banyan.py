"""A great banyan of Redcord Watch in the Southern Wilds (docs/map-sheets/southern-wilds.md, "Changed
after your notes"): a trunk of many fused stems, long limbs reaching out over the village's roofs, roots
dropping from them to the ground like pillars, and a broad flat crown about 36 m across and 24 m up.

`elder`: the Elder Banyan, the Elder of All Trees (4): 40 m across on six root buttresses, walls of
root taller than a man at the trunk, running out 14 m across the forest floor, the trail between
them. Its first buttress points along +X; the rest follow every 60 degrees (site.ts, ELDER_ROOTS).

Grey-brown bark, dark green leaves. Nothing goes under the ground: the game stands a model's lowest
point on it.
"""
import math

import kit
import parts as P


def buttress(m, a, r0, r1, h, thick, mat):
    """A wall of root from the trunk out along angle `a`: `h` tall at the trunk, down to the ground at `r1`."""
    c, s = math.cos(a), math.sin(a)
    nx, ny = -s * thick / 2, c * thick / 2
    pts = [(r0, 0), (r0, h), (r0 + (r1 - r0) * 0.45, h * 0.55), (r1, 0.25), (r1, 0)]
    verts = []
    for side in (-1, 1):
        for r, z in pts:
            verts.append((c * r + side * nx * (1 - 0.5 * (r - r0) / (r1 - r0)), s * r + side * ny * (1 - 0.5 * (r - r0) / (r1 - r0)), z))
    n = len(pts)
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, n + i, n + j, j))
    m.add(verts, faces, mat, smooth=False)


def build(name='banyan', elder=False):
    m = kit.Model(name)
    k = 1.15 if elder else 1.0
    bark = P.flat('#5f554a', name='banyanBark', scale=4, depth=0.4)
    bark2 = P.flat('#6f6456', name='banyanBarkPale', scale=4, depth=0.4)
    leaf = P.flat('#2c5426', name='banyanLeaf', scale=3, depth=0.4)
    leaf2 = P.flat('#3a6a2e', name='banyanLeafPale', scale=3, depth=0.4)
    # The trunk, flaring at its foot, and the stems fused round it.
    m.lathe([(0, 0), (4.4 * k, 0), (3.4 * k, 1.5), (2.8 * k, 5), (2.6 * k, 10), (2.2 * k, 13 * k), (0, 14 * k)], bark, n=14)
    for i in range(7):
        a = i * 2 * math.pi / 7 + 0.2
        r = 2.7 * k
        m.tube([((math.cos(a) * (r + 0.6), math.sin(a) * (r + 0.6), 0), 0.9 * k), ((math.cos(a) * r, math.sin(a) * r, 5), 0.75 * k),
                ((math.cos(a) * r * 0.8, math.sin(a) * r * 0.8, 11 * k), 0.6 * k)], bark2, n=6, cap_end=True)
    # The limbs, out over the ground, each with roots dropping from it like pillars.
    limbs = 8
    for i in range(limbs):
        a = i * 2 * math.pi / limbs + 0.4
        z0 = (10 + (i % 3) * 1.5) * k
        reach = (14 + (i % 2) * 3) * k
        c, s = math.cos(a), math.sin(a)
        m.tube([((c * 1.5, s * 1.5, z0 - 1), 1.3 * k), ((c * reach * 0.5, s * reach * 0.5, z0 + 1.2), 0.85 * k), ((c * reach, s * reach, z0 + 2.4), 0.5 * k)], bark, n=6, cap_end=True)
        for f in (0.55, 0.9):
            x, y = c * reach * f, s * reach * f
            top = z0 + 1.2 + 1.2 * f
            m.tube([((x, y, top), 0.22 * k), ((x * 1.02, y * 1.02, top * 0.5), 0.3 * k), ((x * 1.04, y * 1.04, 0), 0.45 * k)], bark2, n=5)
        P.ball(m, (c * reach * 0.8, s * reach * 0.8, z0 + 6.0 * k), 6.2 * k, leaf if i % 2 else leaf2, n=9, squash=(1.3, 1.3, 0.55))
    P.ball(m, (0, 0, 19.5 * k), 9.0 * k, leaf, n=12, squash=(1.35, 1.35, 0.5))
    if elder:
        for i in range(6):
            buttress(m, i * math.pi / 3, 3.2, 14.0, 5.5, 1.1, bark)
    return m.finish()


if __name__ == '<run_path>':
    obj, tris = build()
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
