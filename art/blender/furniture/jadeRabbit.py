"""The jade rabbit: a carved pale-green jade rabbit sitting up on its haunches, pounding the elixir in a
stone mortar with a pestle, on a round lacquer stand with a gold rim."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('jadeRabbit')
    jade, deep = F.mat('#9fd6bf', scale=7), F.mat('#6cb59a', scale=7)
    stand, gold, stone = F.mat(F.LACQUER), F.mat(F.GOLD), F.mat(F.STONE)
    # The stand.
    m.lathe([(0, 0), (0.27, 0), (0.28, 0.03), (0.26, 0.09), (0.27, 0.1), (0, 0.1)], stand, n=16, sharp_rings=(1, 3, 4))
    m.lathe([(0.265, 0.085), (0.282, 0.088), (0.282, 0.104), (0.265, 0.104)], gold, n=16, loop=True)
    # Haunches, body leaning forward a little, the head and its long ears.
    P.ball(m, (0.02, 0.05, 0.22), 0.15, jade, n=12, rings=7, squash=(1, 1.05, 0.85))
    P.ball(m, (0.0, -0.01, 0.37), 0.12, jade, n=12, rings=7, squash=(0.9, 0.9, 1.15))
    P.ball(m, (0.0, -0.05, 0.55), 0.09, jade, n=12, rings=7, squash=(0.95, 1.05, 0.95))
    P.ball(m, (0.0, -0.12, 0.53), 0.035, deep, n=8, rings=4, squash=(1.2, 1, 0.8))
    for sx in (-1, 1):
        M = Matrix.Translation((sx * 0.04, -0.02, 0.62)) @ Matrix.Rotation(sx * -0.25, 4, 'Y') @ Matrix.Rotation(0.2, 4, 'X')
        P.ball(m, (0, 0, 0.11), 0.11, jade, n=8, rings=5, squash=(0.28, 0.14, 1), M=M)
        P.ball(m, (0, -0.01, 0.11), 0.09, deep, n=8, rings=5, squash=(0.18, 0.08, 0.95), M=M)
        P.ball(m, (sx * 0.05, -0.12, 0.57), 0.012, F.mat('#b8433a'), n=6, rings=3)
        # Hind feet, and the forepaws reaching to the pestle.
        P.ball(m, (sx * 0.09, -0.06, 0.12), 0.05, jade, n=8, rings=4, squash=(0.8, 1.6, 0.6))
        m.tube([((sx * 0.08, -0.06, 0.42), 0.03), ((sx * 0.03, -0.16, 0.38), 0.025)], jade, n=6, cap_end=True)
    # The mortar and pestle in front.
    m.lathe([(0, 0.1), (0.07, 0.1), (0.09, 0.2), (0.1, 0.27), (0.08, 0.27), (0.06, 0.2), (0, 0.19)], stone, n=12, M=Matrix.Translation((0, -0.19, 0)), sharp_rings=(3, 4))
    P.pole(m, (0, -0.19, 0.22), (0, -0.17, 0.5), 0.022, F.mat(F.WOOD), n=6)
    P.ball(m, (0, -0.19, 0.22), 0.035, F.mat(F.WOOD), n=6, rings=4, squash=(1, 1, 1.4))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
