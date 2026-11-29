"""A wooden water wheel for a stream, from art/model-refs/props/waterWheel.png: thick paddles between two
rims, on a timber frame with its axle housings."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('waterWheel')
    wood, dark = P.timber('#9a5f33'), P.timber('#7a4a28')
    # The hub is set so the rims dip just under the water of a terrace channel (channels.ts: 14 cm deep)
    # when the wheel stands on the channel's bed.
    r, hub_z, half = 1.6, 1.71, 0.45
    turn = Matrix.Rotation(-math.pi / 2, 4, 'X')  # the wheel's axle along Y
    # Two rims with their spokes, and the paddles between them.
    for sy in (-1, 1):
        P.wheel(m, Matrix.Translation((0, sy * half, hub_z)) @ turn, r, wood['X'], spokes=12, t=0.12, rim=0.2, hub=0.26)
    for k in range(14):
        at = Matrix.Translation((0, 0, hub_z)) @ Matrix.Rotation(2 * math.pi * k / 14, 4, 'Y')
        m.box((r - 0.42, -half, -0.035), (r - 0.02, half, 0.035), dark['Y'], M=at)
    # The axle through it, and a housing block at each end.
    m.lathe([(0, -0.95), (0.12, -0.95), (0.12, 0.95), (0, 0.95)], dark['Y'], n=8, sharp_rings=True, M=Matrix.Translation((0, 0, hub_z)) @ turn)
    for sy in (-1, 1):
        y = sy * 0.9
        m.box((-0.22, y - 0.16, hub_z - 0.2), (0.22, y + 0.16, hub_z + 0.2), wood['Y'])
        # The frame under each housing: a post, a sleeper on the ground and a brace either side.
        m.box((-0.15, y - 0.13, 0.14), (0.15, y + 0.13, hub_z - 0.19), wood['Z'], skip=('bottom',))
        m.box((-1.05, y - 0.15, 0), (1.05, y + 0.15, 0.2), dark['X'], skip=('bottom',))
        for sx in (-1, 1):
            m.strut((sx * 0.9, y, 0.18), (sx * 0.12, y, 1.1), 0.14, 0.2, dark['Z'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
