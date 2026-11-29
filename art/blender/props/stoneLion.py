"""A stone guardian lion on a square plinth, from art/model-refs/props/stoneLion.png: sitting upright, one
front paw on a ball. Weathered grey stone. The game mirrors it for the pair.

Built from simple rounded masses, so it is a plain, blocky lion: the curls of the mane, the snarl and
the carving on the plinth in the picture are beyond what this way of building can do well."""
import math

from mathutils import Matrix

import kit
import parts as P

GREY = '#8a8780'


def build():
    m = kit.Model('stoneLion')
    stone = P.flat(GREY, scale=2.4, depth=0.14)
    dark = P.flat(P.shade(GREY, 0.82), scale=2.4, depth=0.14)
    # The plinth: a base, a body with a cut panel on each side, a cap.
    m.box((-0.62, -0.82, 0), (0.62, 0.82, 0.14), dark, skip=('bottom',))
    m.box((-0.55, -0.75, 0.13), (0.55, 0.75, 0.6), stone)
    m.box((-0.6, -0.8, 0.59), (0.6, 0.8, 0.72), dark)
    panel = kit.decal('lionPlinth', GREY, P.carved(GREY))
    for face, at, w in ((0, (0, -0.75, 0.365), 0.9), (180, (0, 0.75, 0.365), 0.9), (90, (0.55, 0, 0.365), 1.3), (-90, (-0.55, 0, 0.365), 1.3)):
        P.panel(m, panel, at, w, 0.36, face=face, depth=0.012, sharp=1.2)
    top = 0.72
    # The lion faces -Y. Haunches behind, the chest rising in front of them, the head high and forward.
    P.ball(m, (0, 0.3, top + 0.3), 0.42, stone, n=10, squash=(1.0, 1.05, 0.8))
    for sx in (-1, 1):
        P.ball(m, (sx * 0.3, 0.2, top + 0.22), 0.26, stone, n=8, squash=(0.8, 1.2, 0.95))
        P.ball(m, (sx * 0.3, -0.12, top + 0.07), 0.13, stone, n=7, squash=(1, 1.5, 0.6), rings=4)
    P.ball(m, (0, -0.05, top + 0.72), 0.36, stone, n=10, squash=(0.95, 0.8, 1.25))
    # The head, its muzzle and brow, two ears, and the mane as a ring of curls round it.
    head = (0, -0.22, top + 1.32)
    P.ball(m, head, 0.3, stone, n=10, squash=(1.0, 0.95, 0.95))
    P.ball(m, (0, -0.47, top + 1.24), 0.17, stone, n=8, squash=(1.1, 0.9, 0.75))
    m.box((-0.11, -0.63, top + 1.12), (0.11, -0.5, top + 1.18), dark)
    P.ball(m, (0, -0.44, top + 1.4), 0.12, stone, n=7, squash=(1.9, 0.7, 0.5), rings=4)
    for sx in (-1, 1):
        P.ball(m, (sx * 0.11, -0.5, top + 1.36), 0.035, dark, n=5, rings=3)
        m.lathe([(0, 0), (0.08, 0), (0.05, 0.1), (0, 0.16)], stone, n=5, M=Matrix.Translation((sx * 0.2, -0.16, top + 1.55)))
    for k in range(9):
        a = math.radians(-20 + 220 * k / 8)
        P.ball(m, (0.34 * math.cos(a), -0.1 + 0.08 * abs(math.cos(a)), top + 1.3 + 0.33 * math.sin(a)), 0.12, dark, n=6, rings=4)
    for k in range(5):
        P.ball(m, (-0.24 + 0.12 * k, 0.1, top + 1.0 + (0.05 if k % 2 else 0)), 0.13, dark, n=6, rings=4)
    # The front legs: one planted, one raised onto the ball.
    m.tube([((-0.2, -0.3, top + 0.72), 0.13), ((-0.2, -0.42, top + 0.06), 0.11)], stone, n=7, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    P.ball(m, (-0.2, -0.5, top + 0.07), 0.13, stone, n=7, squash=(1, 1.4, 0.6), rings=4)
    P.ball(m, (0.24, -0.52, top + 0.2), 0.2, dark, n=9)
    m.tube([((0.22, -0.28, top + 0.74), 0.13), ((0.24, -0.5, top + 0.44), 0.11)], stone, n=7, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    P.ball(m, (0.24, -0.55, top + 0.42), 0.12, stone, n=7, squash=(1, 1.3, 0.6), rings=4)
    # A bell on its collar, and the tail curled up behind.
    m.lathe([(0.3, 0.0), (0.34, 0.02), (0.34, 0.1), (0.3, 0.12)], dark, n=10, M=Matrix.Translation((0, -0.1, top + 0.98)) @ Matrix.Diagonal((1, 0.85, 1, 1)), hint=lambda c: (c.x, c.y + 0.1, 0))
    P.ball(m, (0, -0.4, top + 0.9), 0.08, dark, n=6, rings=4)
    for k, (y, z, r) in enumerate(((0.68, 0.3, 0.14), (0.74, 0.52, 0.13), (0.66, 0.72, 0.12), (0.52, 0.84, 0.1))):
        P.ball(m, (0, y, top + z), r, dark, n=6, rings=4)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
