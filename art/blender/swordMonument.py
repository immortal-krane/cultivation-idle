"""The sword monument, from art/model-refs/buildings/swordMonument.png. Remade in Blender from the
picture the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md). It stands in a sword sect's courtyard.

A great steel sword set point down in a stepped stone plinth: four square steps with a stone block
at each corner, wedges of stone holding the blade, a broad blade with a ridge down its middle, a
gilt guard with upturned ends, a dark green grip between gilt collars, and a faceted jade pommel.
"""
import kit
import parts as P

STEEL, GOLD, GRIP, JADE = '#8e9196', '#9a7f3e', '#2f4a41', '#3f7260'
STONE = '#77767b'


def build():
    m = kit.Model('swordMonument')
    steel = P.flat(STEEL, scale=2.2, depth=0.14)
    gold = P.flat(GOLD, scale=4, depth=0.16)
    stone = P.stone(0.95, 0.45, hexcol=STONE, joint=P.shade(STONE, 0.64))
    block = P.flat(P.shade(STONE, 0.9), scale=3, depth=0.14)

    # The plinth: four steps, a block at the corners of the lower three.
    for half, z0, z1 in ((2.7, 0, 0.45), (2.2, 0.45, 0.9), (1.7, 0.9, 1.35), (1.2, 1.35, 1.75)):
        m.box((-half, -half, z0), (half, half, z1), stone, skip=('bottom',))
    for at, half, z0, z1 in ((2.44, 0.26, 0, 0.72), (1.97, 0.23, 0.45, 1.14), (1.49, 0.21, 0.9, 1.56)):
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.box((sx * at - half, sy * at - half, z0), (sx * at + half, sy * at + half, z1), block, skip=('bottom',))

    # The wedges that hold the blade.
    for sx in (-1, 1):
        m.taper((sx * 0.66, 0), 1.75, 2.4, (0.44, 0.62), (0.2, 0.46), block, skip=('bottom',))
    for sy in (-1, 1):
        m.taper((0, sy * 0.3), 1.75, 2.25, (0.95, 0.36), (0.72, 0.14), block, skip=('bottom',))

    # The blade: its flat to the front, a ridge down the middle, broadening to its shoulders.
    rings = ((1.75, 0.5), (7.0, 0.6), (7.5, 0.74))
    verts = []
    for z, w in rings:
        verts += [(-w, 0, z), (0, -0.17, z), (w, 0, z), (0, 0.17, z)]
    faces = [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(2) for j in range(4)]
    m.add(verts, faces + [(0, 1, 2, 3), (8, 9, 10, 11)], steel, smooth=False)

    # The guard, its ends turned up, and the boss that comes down to a point on the blade.
    m.box((-1.45, -0.3, 7.5), (1.45, 0.3, 8.0), gold)
    for sx in (-1, 1):
        a, b = sorted((sx * 1.18, sx * 1.5))
        m.box((a, -0.3, 7.9), (b, 0.3, 8.22), gold)
    m.box((-0.42, -0.36, 7.3), (0.42, 0.36, 8.05), gold)
    m.taper((0, 0), 6.95, 7.3, (0.2, 0.4), (0.84, 0.72), gold, skip=('top',))

    # The grip between its collars, and the pommel.
    m.lathe([(0, 8.0), (0.4, 8.0), (0.4, 8.25), (0.3, 8.3), (0, 8.3)], gold, n=8, sharp_rings=True)
    m.lathe([(0, 8.28), (0.27, 8.3), (0.3, 8.95), (0.27, 9.55), (0, 9.55)], P.flat(GRIP, scale=7, depth=0.2), n=8, smooth=False)
    m.lathe([(0, 9.5), (0.38, 9.5), (0.42, 9.8), (0.3, 9.86), (0, 9.86)], gold, n=8, sharp_rings=True)
    m.lathe([(0, 9.8), (0.3, 9.93), (0.44, 10.2), (0.3, 10.45), (0, 10.57)], P.flat(JADE, scale=5, depth=0.2), n=8, smooth=False)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
