"""The thousand-year spirit pine: a bonsai pine with a twisting trunk and flat pads of needles, the
newest a pale spirit green, in a low glazed pot on four feet, moss and a stone on its soil."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('spiritPine')
    pot, soil, moss = F.mat('#4e6a78', scale=6), F.mat(F.SOIL, scale=8), F.mat('#5d7a3a', scale=9)
    bark, needles, young = F.mat('#5a3e2b', scale=10, depth=0.2), F.mat('#2f5a34', scale=10, depth=0.2), F.mat('#7fc49a', scale=10, depth=0.2)
    # The pot: a low rounded rectangle-ish bowl on four feet.
    m.lathe([(0.3, 0.06), (0.4, 0.07), (0.44, 0.2), (0.45, 0.25), (0.42, 0.25), (0.38, 0.1), (0, 0.1)], pot, n=12, sharp_rings=(3, 4))
    for k in range(4):
        M = kit.rot_z(45 + 90 * k)
        m.box((0.24, -0.05, 0), (0.33, 0.05, 0.07), pot, M=M)
    m.lathe([(0, 0.22), (0.41, 0.22)], soil, n=12, hint=kit.UP)
    P.ball(m, (0.12, -0.18, 0.22), 0.12, moss, n=8, rings=4, squash=(1.3, 1, 0.35))
    P.ball(m, (-0.22, 0.1, 0.22), 0.09, moss, n=8, rings=4, squash=(1.2, 1, 0.35))
    P.ball(m, (-0.2, -0.2, 0.24), 0.06, F.mat(F.STONE), n=6, rings=4, squash=(1.3, 1, 0.8))
    # The trunk: thick at the root, leaning out and back over the pot.
    trunk = [((0, 0.05, 0.2), 0.1), ((0.06, 0.04, 0.4), 0.08), ((-0.05, 0.02, 0.6), 0.065), ((-0.12, 0.05, 0.78), 0.05), ((0.0, 0.08, 0.95), 0.04), ((0.14, 0.06, 1.05), 0.03)]
    m.tube(trunk, bark, n=8, cap_end=True)
    m.tube([((-0.05, 0.02, 0.6), 0.04), ((0.2, -0.02, 0.68), 0.025), ((0.33, -0.05, 0.66), 0.015)], bark, n=6, cap_end=True)
    m.tube([((-0.12, 0.05, 0.78), 0.035), ((-0.3, 0.0, 0.86), 0.02)], bark, n=6, cap_end=True)
    # Flat pads of needles, dark underneath and pale spirit green on the top layer.
    pads = [((0.3, -0.06, 0.72), 0.2), ((-0.3, 0.0, 0.92), 0.19), ((0.15, 0.07, 1.1), 0.22), ((-0.08, 0.02, 1.2), 0.16)]
    for (x, y, z), r in pads:
        P.ball(m, (x, y, z), r, needles, n=10, rings=5, squash=(1.2, 1, 0.38))
        P.ball(m, (x + 0.02, y - 0.02, z + r * 0.18), r * 0.7, young, n=10, rings=5, squash=(1.2, 1, 0.3))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
