"""Three hollow-log beehives on a low bench, from art/model-refs/props/beehives.png, each capped with a flat stone."""
from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('beehives')
    wood = P.timber(P.WOOD_DARK)
    bark = kit.painted('hiveBark', '#6b5238', scale=5, depth=0.24, grain='Z')
    m.box((-1.0, -0.28, 0.38), (1.0, 0.28, 0.46), P.planked(P.WOOD, 0.2))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.strut((sx * 0.85, sy * 0.3, 0), (sx * 0.8, sy * 0.2, 0.39), 0.08, 0.08, wood['Z'])
        m.box((sx * 0.82 - 0.04, -0.26, 0.2), (sx * 0.82 + 0.04, 0.26, 0.27), wood['Y'])
    for x, r, h, turn in ((-0.64, 0.24, 0.58, 0), (0.0, 0.26, 0.64, 20), (0.64, 0.23, 0.55, -15)):
        at = Matrix.Translation((x, 0, 0.46)) @ kit.rot_z(turn)
        m.lathe([(0, 0), (r, 0), (r * 1.04, h * 0.5), (r * 0.97, h), (0, h)], bark, n=9, M=at, smooth=False)
        # The bees' doorway, and the stone that keeps the rain out.
        m.box((-0.05, -r - 0.012, 0.06), (0.05, -r + 0.02, 0.13), P.flat('#231c1a', scale=8, depth=0.2), M=at)
        m.lathe([(0, 0), (r * 1.2, 0), (r * 1.12, 0.09), (0, 0.11)], P.flat(P.STONE), n=6, M=at @ Matrix.Translation((0, 0, h)), smooth=False)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
