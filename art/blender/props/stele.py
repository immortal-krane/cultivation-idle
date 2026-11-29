"""A tall stone stele on the back of a stone tortoise, from art/model-refs/props/stele.png, with a carved
cloud top. Its face is smooth and blank: the game has no words to carve."""
from mathutils import Matrix

import kit
import parts as P

GREY = '#8f8c85'


def build():
    m = kit.Model('stele')
    stone, dark = P.flat(GREY, scale=2.5, depth=0.12), P.flat(P.shade(GREY, 0.82), scale=2.5, depth=0.12)
    shell = kit.stone_blocks('tortoiseShell', P.shade(GREY, 0.92), P.shade(GREY, 0.6), width=0.34, row=0.3, depth=0.12)
    # The tortoise: a domed shell on a flat belly, head raised, four feet and a stub of tail.
    m.box((-0.75, -1.05, 0), (0.75, 1.05, 0.14), dark, skip=('bottom',))
    P.ball(m, (0, 0, 0.3), 1.0, shell, n=12, squash=(0.78, 1.08, 0.46))
    m.strut((0, -0.9, 0.36), (0, -1.38, 0.62), 0.3, 0.26, stone)
    P.ball(m, (0, -1.5, 0.72), 0.26, stone, n=8, squash=(0.9, 1.25, 0.85))
    for sx in (-1, 1):
        for y in (-0.62, 0.6):
            P.ball(m, (sx * 0.72, y, 0.17), 0.27, stone, n=8, squash=(1, 1.3, 0.62), rings=4)
        P.ball(m, (sx * 0.1, -1.6, 0.8), 0.045, dark, n=5, rings=3)
    m.strut((0, 0.95, 0.3), (0, 1.3, 0.16), 0.16, 0.14, stone)
    # The stele on its back, in a low socket, and the cloud-carved top.
    m.box((-0.55, -0.22, 0.62), (0.55, 0.22, 0.86), dark)
    m.box((-0.45, -0.13, 0.85), (0.45, 0.13, 3.25), stone)
    blank = kit.decal('steleFace', GREY, P.carved(GREY))
    for face, y in ((0, -0.13), (180, 0.13)):
        P.panel(m, blank, (0, y, 2.05), 0.8, 2.2, face=face, depth=0.015, sharp=1.2)
    m.box((-0.55, -0.17, 3.24), (0.55, 0.17, 3.5), dark)
    for x, r, z in ((-0.36, 0.24, 3.52), (0.0, 0.31, 3.6), (0.36, 0.24, 3.52)):
        P.ball(m, (x, 0, z), r, stone, n=8, squash=(1, 0.62, 0.9), rings=5)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
