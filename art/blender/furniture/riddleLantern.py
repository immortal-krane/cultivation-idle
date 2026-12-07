"""The riddle lantern: a round red silk lantern with gold caps and a tassel, hung from a crooked lacquer
arm on a weighted stand, a paper riddle slip hanging under it."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P


def slip():
    c = F.Brush('#efe2b8', 96, 384)
    for i in range(5):
        c.glyph(0.5, 0.88 - i * 0.17, 0.62, 500 + i, weight=0.12)
    return c.px


def build():
    m = kit.Model('riddleLantern')
    lacquer, gold = F.mat(F.LACQUER), F.mat(F.GOLD)
    # The weighted round foot and the pole.
    m.lathe([(0, 0), (0.25, 0), (0.25, 0.05), (0.18, 0.09), (0.06, 0.11), (0, 0.11)], lacquer, n=14, sharp_rings=(1, 2))
    P.pole(m, (0, 0, 0.1), (0, 0, 1.68), 0.028, lacquer, n=8)
    P.ball(m, (0, 0, 1.7), 0.04, gold, n=8, rings=4)
    # The arm, bending out and down a little at its end.
    m.tube([((0, 0, 1.6), 0.02), ((0.15, 0, 1.64), 0.018), ((0.28, 0, 1.62), 0.015)], lacquer, n=6, cap_end=True)
    P.ball(m, (0.29, 0, 1.62), 0.025, gold, n=6, rings=4)
    # The lantern itself, red silk ribbed by its frame, gold caps.
    P.lantern(m, (0.27, 0, 1.6), r=0.2, paper='#c23a2c', wood='#c9a24a')
    # The tassel under it and the riddle slip.
    # The lantern's foot is 0.62 m under the arm (P.lantern), at 0.98.
    m.tube([((0.27, 0, 0.99), 0.006), ((0.27, 0, 0.9), 0.006)], gold, n=4)
    m.lathe([(0, 0.9), (0.02, 0.89), (0.04, 0.76), (0, 0.75)], F.mat(F.RED), n=8, M=Matrix.Translation((0.27, 0, 0)))
    F.picture_on(m, kit.decal('riddleSlip', '#efe2b8', slip()), [(0.33, -0.01, 0.6), (0.41, -0.01, 0.6), (0.41, -0.01, 0.92), (0.33, -0.01, 0.92)], sharp=4, hint=(0, -1, 0))
    m.box((0.33, -0.009, 0.6), (0.41, 0.0, 0.92), F.mat('#efe2b8'), skip=('top', 'bottom'))
    m.box((0.367, -0.005, 0.92), (0.373, 0.0, 1.0), gold)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
