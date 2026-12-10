"""A giant tree of Nineleaf, the camp that lives in the canopy of the Myriad Venom Jungle
(docs/map-sheets/venom-jungle.md, 1 to 4): a trunk about 10 m across at its buttress roots and 30 m
tall, a platform wrapped round it 8 m up with two small houses on it, a canopy house 16 m up, and a
spiral stair climbing the trunk to both.

Grey-brown bark, dark green crowns, the houses of plank and thatch. The front faces -Y.
"""
import math

from mathutils import Matrix

import kit
import parts as P

LOW, HIGH = 8.0, 16.0


def house(m, x, y, z, turn, wood, thatch, dark):
    """A little plank house, about 3 m square, on a platform at (x, y, z), its door facing out."""
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Z')
    m.box((-1.5, -1.3, 0), (1.5, 1.3, 2.2), wood, M=M, skip=('bottom',))
    m.box((-0.45, -1.33, 0), (0.45, -1.3, 1.7), dark, M=M)
    m.lathe([(0, 2.2), (2.3, 2.2), (0, 3.6)], thatch, n=4, smooth=False, M=M @ Matrix.Rotation(math.pi / 4, 4, 'Z'))


def platform(m, z, r_in, r_out, wood, rail):
    m.lathe([(r_in, z - 0.3), (r_out, z - 0.3), (r_out, z), (r_in, z)], wood, n=16, smooth=False)
    for k in range(16):
        a = k * math.pi / 8
        m.box((math.cos(a) * r_out - 0.08, math.sin(a) * r_out - 0.08, z), (math.cos(a) * r_out + 0.08, math.sin(a) * r_out + 0.08, z + 1.0), rail)
    m.lathe([(r_out - 0.06, z + 0.92), (r_out + 0.06, z + 0.92), (r_out + 0.06, z + 1.02), (r_out - 0.06, z + 1.02)], rail, n=16, smooth=False)


def stair(m, z0, z1, r, start, wood):
    """Treads spiralling up round the trunk from z0 to z1."""
    n = int((z1 - z0) / 0.32)
    for k in range(n):
        a = start + k * 0.22
        z = z0 + (z1 - z0) * k / n
        M = Matrix.Translation((math.cos(a) * r, math.sin(a) * r, z)) @ Matrix.Rotation(a, 4, 'Z')
        m.box((-0.6, -0.35, -0.08), (0.6, 0.35, 0.0), wood, M=M)


def build(name='canopyTree', mother=False):
    """`mother`: the Mother Tree (2), four houses on its lower platform instead of two."""
    m = kit.Model(name)
    bark = P.flat('#5e5244', scale=4, depth=0.4)
    leaf = P.flat('#2f5a2a', scale=3, depth=0.4)
    leaf2 = P.flat('#3d6e30', scale=3, depth=0.4)
    wood = P.planked('#8a6a44')
    rail = P.flat('#5a4228', scale=4, depth=0.1)
    thatch = P.flat('#9a8458', scale=3, depth=0.3)
    dark = P.flat('#2e241a', scale=4, depth=0.1)
    m.lathe([(0, -0.5), (3.4, -0.5), (2.6, 2.0), (2.2, 6), (2.0, 14), (1.7, 22), (1.2, 28), (0, 30)], bark, n=12)
    # Buttress roots, flaring out across the forest floor.
    for k in range(6):
        a = k * math.pi / 3 + 0.3
        m.tube([((math.cos(a) * 1.6, math.sin(a) * 1.6, 3.2), 0.9), ((math.cos(a) * 3.4, math.sin(a) * 3.4, 1.0), 0.75), ((math.cos(a) * 5.2, math.sin(a) * 5.2, -0.3), 0.45)], bark, n=6, cap_end=True, side_ref=(0, 0, 1))
    # Boughs and the crown over it all.
    for k in range(5):
        a = k * 2 * math.pi / 5 + 0.6
        z = 19 + (k % 3) * 2.5
        m.tube([((0, 0, z), 0.8), ((math.cos(a) * 4.5, math.sin(a) * 4.5, z + 2.5), 0.5), ((math.cos(a) * 7.0, math.sin(a) * 7.0, z + 3.5), 0.3)], bark, n=6, cap_end=True, side_ref=(0, 0, 1))
        P.ball(m, (math.cos(a) * 6.5, math.sin(a) * 6.5, z + 5.0), 4.2, leaf if k % 2 else leaf2, n=8, squash=(1.2, 1.2, 0.7))
    P.ball(m, (0, 0, 29.0), 5.5, leaf, n=10, squash=(1.3, 1.3, 0.7))
    # The platform and its two houses, the canopy house above, and the stair up to both.
    platform(m, LOW, 2.1, 6.2, wood, rail)
    house(m, 4.2, 0, LOW, math.pi / 2, wood, thatch, dark)
    house(m, -4.2, 0, LOW, -math.pi / 2, wood, thatch, dark)
    if mother:
        house(m, 0, 4.2, LOW, math.pi, wood, thatch, dark)
        house(m, 0, -4.2, LOW, 0, wood, thatch, dark)
    platform(m, HIGH, 1.9, 4.4, wood, rail)
    house(m, 0, 2.9, HIGH, math.pi, wood, thatch, dark)
    stair(m, 0, LOW, 2.9, -math.pi / 2, wood)
    stair(m, LOW, HIGH, 2.5, -math.pi / 2 + 0.22 * 25, wood)
    return m.finish()


if __name__ == '<run_path>':
    obj, tris = build()
    result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
