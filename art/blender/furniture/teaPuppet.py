"""The tea-serving puppet: a carved wooden servant on a round base, its robe lacquered, a wide hat, its
jointed arms held out in front with a tray, a teapot and a cup on it."""
from mathutils import Matrix

import kit
import fparts as F
import parts as P


def build():
    m = kit.Model('teaPuppet')
    wood, pale = F.mat(F.WOOD, scale=6), F.mat('#b88a5a', scale=6)
    robe, sash, hat = F.mat('#5b3a52', scale=6), F.mat(F.GOLD, scale=8), F.mat(F.LACQUER)
    cup = F.mat(F.CREAM, scale=8)
    # The round base and the robe, flaring to the floor.
    m.lathe([(0, 0), (0.28, 0), (0.28, 0.05), (0.25, 0.07), (0, 0.07)], wood, n=16, sharp_rings=(1, 2))
    m.lathe([(0.2, 0.06), (0.21, 0.2), (0.16, 0.45), (0.13, 0.58), (0, 0.6)], robe, n=12)
    m.lathe([(0.15, 0.47), (0.165, 0.48), (0.155, 0.53), (0.14, 0.54)], sash, n=12, loop=True)
    # Shoulders, neck and the head, a peg joint at the neck.
    P.ball(m, (0, 0, 0.6), 0.14, robe, n=10, rings=5, squash=(1.15, 0.85, 0.55))
    P.pole(m, (0, 0, 0.62), (0, 0, 0.7), 0.04, pale)
    P.ball(m, (0, 0, 0.77), 0.09, pale, n=10, rings=6, squash=(0.92, 0.95, 1.08))
    # The face: two painted eyes and a red mouth, looking out of the front.
    for sx in (-1, 1):
        m.box((sx * 0.032 - 0.012, -0.088, 0.785), (sx * 0.032 + 0.012, -0.078, 0.795), F.mat(F.INK))
    m.box((-0.015, -0.088, 0.74), (0.015, -0.079, 0.748), F.mat(F.RED))
    # A wide black hat.
    m.lathe([(0, 0.83), (0.22, 0.83), (0.22, 0.845), (0.09, 0.87), (0.07, 0.94), (0, 0.95)], hat, n=14, sharp_rings=(1, 2))
    # Arms: upper arm down, forearm forward, round joints between.
    for sx in (-1, 1):
        sh = (sx * 0.15, 0, 0.6)
        el = (sx * 0.17, -0.06, 0.46)
        wr = (sx * 0.12, -0.24, 0.47)
        m.tube([(sh, 0.045), (el, 0.04)], robe, n=6, cap_start=True)
        P.ball(m, el, 0.045, pale, n=6, rings=4)
        m.tube([(el, 0.035), (wr, 0.03)], pale, n=6, cap_end=True)
    # The tray and the tea things on it.
    m.box((-0.17, -0.36, 0.47), (0.17, -0.18, 0.49), wood)
    m.box((-0.18, -0.37, 0.49), (0.18, -0.355, 0.51), wood)
    m.box((-0.18, -0.185, 0.49), (0.18, -0.17, 0.51), wood)
    m.lathe([(0, 0.49), (0.05, 0.49), (0.065, 0.53), (0.055, 0.57), (0.02, 0.58), (0.02, 0.6), (0, 0.6)], F.mat(F.JADE, scale=8), n=10, M=Matrix.Translation((-0.06, -0.27, 0)))
    m.tube([((-0.005, -0.27, 0.53), 0.01), ((0.03, -0.27, 0.56), 0.008)], F.mat(F.JADE, scale=8), n=5, cap_end=True)
    m.lathe([(0, 0.49), (0.028, 0.49), (0.035, 0.53), (0.03, 0.53), (0, 0.51)], cup, n=10, M=Matrix.Translation((0.09, -0.27, 0)))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
