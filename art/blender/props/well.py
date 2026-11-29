"""A plain village well with no roof, from art/model-refs/props/well.png: a round stone curb, two timber
posts and a crossbar windlass with a coiled rope and a wooden bucket."""
import math

from mathutils import Matrix, Vector

import kit
import parts as P


def build():
    m = kit.Model('well')
    wood = P.timber('#a36f3e', depth=0.24)
    rope = kit.painted('rope', '#c9a469', scale=30, depth=0.12)
    iron = P.flat('#66666b', scale=8, depth=0.1)
    # The curb: three courses of stone, each set a little back, dark inside, water at the bottom.
    ring = [(0.86, 0), (0.86, 0.28), (0.81, 0.28), (0.81, 0.55), (0.77, 0.55), (0.77, 0.82), (0.54, 0.82), (0.54, 0.05)]
    m.lathe(ring, P.stone(0.42, 0.27, '#918e84', P.JOINT, round_radius=0.8), n=16, sharp_rings=True, loop=True)
    m.lathe([(0.535, 0.805), (0.535, 0.25)], kit.material('wellDark', '#2c2b2d'), n=16, hint=lambda c: (-c.x, -c.y, 0))
    m.lathe([(0, 0.27), (0.535, 0.27)], kit.material('water', '#1f3038', rough=0.4), n=16, hint=kit.UP)
    # The windlass: two posts with braced feet, the drum between them, the rope wound on it.
    axle = 1.5
    for s in (-1, 1):
        x = s * 1.02
        m.box((x - 0.075, -0.075, 0), (x + 0.075, 0.075, 1.77), wood['Z'], skip=('bottom',))
        m.taper((x, 0), 1.77, 1.85, (0.15, 0.15), (0.075, 0.075), wood['Z'])
        for f in (-1, 1):
            m.strut((x, f * 0.5, 0), (x, f * 0.05, 0.85), 0.1, 0.1, P.timber('#7b4d2c', depth=0.24)['Z'])
    along_x = Matrix.Translation((0, 0, axle)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -1.14), (0.035, -1.14), (0.035, 1.18), (0, 1.18)], iron, n=8, sharp_rings=True, M=along_x)
    m.lathe([(0, -0.94), (0.14, -0.94), (0.14, 0.94), (0, 0.94)], wood['X'], n=12, sharp_rings=True, M=along_x)
    coil = [(0, -0.34)]
    for i in range(8):
        z = -0.32 + 0.08 * i
        coil += [(0.16, z), (0.186, z + 0.04)]
    coil += [(0.16, 0.32), (0, 0.34)]
    m.lathe(coil, rope, n=12, M=along_x)
    m.tube([((-0.06, -0.176, axle), 0.022), ((-0.06, -0.176, 0.35), 0.022)], rope, n=5)
    # The crank, and the bucket standing on the curb.
    m.strut((1.17, 0, axle), (1.21, -0.05, axle - 0.33), 0.045, 0.045, iron)
    grip = Matrix.Translation((1.21, -0.05, axle - 0.33)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    m.lathe([(0, -0.03), (0.02, -0.03), (0.02, 0.06), (0.048, 0.07), (0.048, 0.4), (0, 0.41)], wood['X'], n=8, sharp_rings=(2, 3), M=grip)
    at = Matrix.Translation((0.52, -0.42, 0.82)) @ Matrix.Scale(1.2, 4)
    m.lathe([(0, 0), (0.13, 0), (0.172, 0.3), (0.15, 0.3), (0.118, 0.035), (0, 0.035)], wood['Z'], n=12, sharp_rings=(1, 2, 3, 4), M=at)
    for z in (0.05, 0.2):
        r = 0.13 + 0.042 * z / 0.3
        m.lathe([(r + 0.002, z), (r + 0.012, z), (r + 0.017, z + 0.035), (r + 0.007, z + 0.035)], iron, n=12, sharp_rings=True, loop=True, M=at)
    arc = [((at @ Vector((0.165 * math.cos(a), 0, 0.27 + 0.21 * math.sin(a)))), 0.014) for a in (math.pi * q / 8 for q in range(9))]
    m.tube(arc, iron, n=4, side_ref=(0, 1, 0))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
