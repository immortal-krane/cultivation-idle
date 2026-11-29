"""A stack of four crates, from art/model-refs/props/crates.png: roped together, one lid a little open."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('crates')
    boards, frame = P.planked('#a67a48', 0.16), P.timber('#7a5430')['Z']
    rope = kit.painted('crateRope', '#c9a469', scale=30, depth=0.12)
    P.crate(m, (-0.55, -0.45, 0), (0.45, 0.45, 0.72), boards, frame)
    P.crate(m, (0.5, -0.32, 0), (1.22, 0.38, 0.52), boards, frame)
    P.crate(m, (-0.36, -0.3, 0), (0.28, 0.3, 0.42), boards, frame, M=Matrix.Translation((0, 0, 0.72)) @ kit.rot_z(13))
    P.crate(m, (-0.22, -0.2, 0), (0.22, 0.2, 0.3), boards, frame, M=Matrix.Translation((0.86, 0.02, 0.52)) @ kit.rot_z(-9))
    # The top crate's lid, lifted at one edge.
    lid = Matrix.Translation((0, 0, 1.15)) @ kit.rot_z(13) @ Matrix.Translation((-0.36, 0, 0)) @ Matrix.Rotation(math.radians(-14), 4, 'Y')
    m.box((0, -0.32, 0), (0.68, 0.32, 0.04), frame, M=lid)
    # The rope round the big crate, twice.
    for y in (-0.2, 0.2):
        m.box((-0.575, y - 0.025, 0.0), (0.475, y + 0.025, 0.745), rope, skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}
