"""Three barrels, from art/model-refs/props/barrels.png: two standing, one on its side against them."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('barrels')
    wood = kit.painted('barrelWood', '#9a5f33', scale=3, depth=0.2, grain='Z')
    iron = P.flat('#4a4744', scale=8, depth=0.14)
    P.barrel(m, wood, iron, M=Matrix.Translation((-0.42, 0.3, 0)))
    P.barrel(m, wood, iron, r=0.36, h=0.9, M=Matrix.Translation((0.42, 0.42, 0)) @ kit.rot_z(20))
    lying = Matrix.Translation((0.05, -0.5, 0.37)) @ kit.rot_z(-28) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Translation((0, 0, -0.45))
    P.barrel(m, wood, iron, r=0.37, h=0.9, M=lying)
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}
