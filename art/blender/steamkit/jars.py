"""Jars of more than one shape, and what a tea master keeps on a shelf. Each stands on its foot at `at` and stays inside the room parts.jar takes
(0.34 m from its middle, 0.7 m high, times `scale`), so it may stand wherever that jar stood. Only colours the shared sheet has: a new one would
lay the sheet out afresh, and every land with it.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P

# from foot to mouth, and what closes it: a cloth tied over, a lid with a knob, a cap, a stopper
SHAPES = (
    None,  # 0: parts.jar, round
    (((0, 0), (0.15, 0), (0.18, 0.16), (0.28, 0.42), (0.26, 0.53), (0.14, 0.6), (0.14, 0.64), (0, 0.64)), 'cloth'),  # 1: high in the shoulder
    (((0, 0), (0.22, 0), (0.33, 0.12), (0.32, 0.24), (0.22, 0.32), (0.23, 0.36), (0, 0.36)), 'lid'),  # 2: low and wide
    (((0, 0), (0.19, 0), (0.2, 0.02), (0.2, 0.46), (0.18, 0.5), (0, 0.5)), 'cap'),  # 3: a straight canister
    (((0, 0), (0.15, 0), (0.27, 0.15), (0.25, 0.28), (0.12, 0.38), (0.17, 0.47), (0.14, 0.57), (0.06, 0.62), (0, 0.62)), 'stopper'),  # 4: a gourd
)


def jar(m, at, scale=1.0, body='#5a2f24', lid='#a83a2a', shape=0, turned=0.0):
    if SHAPES[shape % len(SHAPES)] is None:
        return P.jar(m, at, scale=scale, body=body, lid=lid)
    line, top = SHAPES[shape % len(SHAPES)]
    M = Matrix.Translation(at) @ kit.rot_z(turned) @ Matrix.Scale(scale, 4)
    clay = kit.painted('jar' + body.lstrip('#'), body, scale=6, depth=0.14, rough=0.5)
    cloth = kit.painted('jarLid' + lid.lstrip('#'), lid, scale=8, depth=0.1)
    m.lathe(list(line), clay, n=10, M=M, sharp_rings=(1,))
    r, h = line[-2]
    if top == 'cloth':
        m.lathe([(r + 0.03, h - 0.07), (r + 0.05, h - 0.03), (r + 0.02, h + 0.02), (0, h + 0.05)], cloth, n=10, M=M, hint=(0, 0, 1))
    elif top == 'lid':
        m.lathe([(r + 0.04, h - 0.01), (r + 0.03, h + 0.03), (0.05, h + 0.08), (0.03, h + 0.1), (0.05, h + 0.15), (0, h + 0.16)], clay, n=10, M=M, hint=(0, 0, 1))
    elif top == 'cap':
        m.lathe([(r + 0.03, h - 0.06), (r + 0.03, h + 0.05), (0, h + 0.05)], cloth, n=10, M=M, hint=(0, 0, 1), sharp_rings=(1,))
        m.box((-0.09, -0.206, 0.16), (0.09, -0.19, 0.34), P.flat('#e6dcc6'), M=M)  # its paper label
    else:
        m.lathe([(r, h - 0.03), (r + 0.01, h + 0.05), (0, h + 0.07)], cloth, n=8, M=M, hint=(0, 0, 1))


def cakes(m, at, n=4, turned=0.0):
    """Pressed tea in paper, a pile of round cakes, each with its red seal."""
    M = Matrix.Translation(at) @ kit.rot_z(turned)
    paper = [P.flat(c) for c in ('#e6dcc6', '#c4b899', '#d8cdb2')]
    for k in range(n):
        N = M @ Matrix.Translation((0.012 * math.sin(2.3 * k), 0.012 * math.cos(3.1 * k), 0.045 * k))
        m.lathe([(0, 0), (0.12, 0), (0.15, 0.014), (0.14, 0.036), (0.07, 0.043), (0, 0.043)], paper[k % 3], n=10, M=N)
    m.box((-0.035, -0.035, 0.045 * (n - 1) + 0.04), (0.035, 0.035, 0.045 * n + 0.001), P.flat('#7a3b34'), M=M, skip=('bottom',))


def bricks(m, at, n=3, turned=0.0):
    """Tea pressed in bricks, tied with a strip."""
    M = Matrix.Translation(at) @ kit.rot_z(turned)
    for k in range(n):
        s = 0.012 * (-1) ** k
        m.box((-0.15 + s, -0.1, 0.055 * k), (0.15 + s, 0.1, 0.055 * k + 0.05), P.flat('#4a3a2c' if k % 2 else '#5a4030'), M=M)
    m.box((-0.03, -0.106, 0), (0.03, 0.106, 0.055 * n + 0.001), kit.painted('jarLida83a2a', '#a83a2a', scale=8, depth=0.1), M=M, skip=('bottom',))


def teapot(m, at, body='#8a5a3c', s=1.0, turned=0.0):
    """A small clay pot with its spout and handle."""
    M = Matrix.Translation(at) @ kit.rot_z(turned) @ Matrix.Scale(s, 4)
    clay = kit.painted('jar' + body.lstrip('#'), body, scale=6, depth=0.14, rough=0.5)
    m.lathe([(0, 0), (0.08, 0), (0.12, 0.06), (0.09, 0.13), (0.03, 0.15), (0.025, 0.18), (0, 0.18)], clay, n=10, M=M)
    m.tube([(M @ Vector(p), r * s) for p, r in (((0.09, 0, 0.05), 0.03), ((0.15, 0, 0.09), 0.02), ((0.19, 0, 0.14), 0.013))], clay, n=5, cap_end=True)
    m.tube([(M @ Vector(p), 0.012 * s) for p in ((-0.09, 0, 0.12), (-0.16, 0, 0.12), (-0.17, 0, 0.06), (-0.105, 0, 0.04))], clay, n=4)


BODIES = ('#5a2f24', '#3f4a52', '#7a6a4a', '#8a3a2a', '#52604e', '#c4b899')
LIDS = ('#a83a2a', '#c9bfa4', '#5a2f24', '#c2b28a')


def tea(m, M, x, y, z, room, k):
    """The `k`th place on a tea master's shelf, no taller than `room`; returns how wide it is."""
    def at(dx=0.0, dy=0.0):
        return M @ Vector((x + dx, y + dy, z))
    face, k = math.degrees(math.atan2(M[1][0], M[0][0])), k % 7
    if k == 0:
        for j, dx in enumerate((-0.09, 0.1)):
            jar(m, at(dx, 0.03 - 0.07 * j), min(room / 0.62, 0.42 - 0.08 * j), BODIES[(1, 5)[j]], LIDS[j], 3, face)
    elif k == 1:
        cakes(m, at(), min(5, int(room / 0.05)), face + 12)
    elif k == 2:
        jar(m, at(), min(room / 0.7, 0.48), BODIES[4], LIDS[3], 1, face)
    elif k == 3:
        bricks(m, at(-0.02), min(3, int(room / 0.06)), face - 6)
    elif k == 4:
        jar(m, at(), min(room / 0.55, 0.52), BODIES[3], LIDS[1], 2, face)
    elif k == 5:
        teapot(m, at(-0.03), '#8a5a3c', min(room / 0.2, 1.0), face + 20)
    else:
        jar(m, at(), min(room / 0.78, 0.45), BODIES[0], LIDS[0], 0)
    return 0.42 if k == 0 else 0.39
