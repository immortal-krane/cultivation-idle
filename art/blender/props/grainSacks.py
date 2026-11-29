"""A heap of five tied grain sacks, from art/model-refs/props/grainSacks.png, slumped against each other."""
import math

from mathutils import Matrix

import kit
import parts as P


def build():
    m = kit.Model('grainSacks')
    hemp = kit.painted('hemp', '#b59a6a', scale=18, depth=0.16)
    rope = kit.painted('sackRope', '#8f6f3e', scale=30, depth=0.12)

    def at(x, y, z, turn, lean, squash=(1.0, 0.82, 1.0)):
        return Matrix.Translation((x, y, z)) @ kit.rot_z(turn) @ Matrix.Rotation(math.radians(lean), 4, 'Y') @ Matrix.Diagonal((*squash, 1))

    P.sack(m, hemp, 0.62, 0.8, M=at(-0.38, 0.12, 0, 10, -8), rope=rope)
    P.sack(m, hemp, 0.6, 0.76, M=at(0.3, 0.2, 0, -25, 10), rope=rope)
    P.sack(m, hemp, 0.58, 0.72, M=at(-0.05, -0.38, 0, 70, 14), rope=rope)
    # Two lying across the others.
    P.sack(m, hemp, 0.56, 0.74, M=at(0.62, -0.3, 0.27, 20, 82, (1.0, 0.9, 1.0)), rope=rope)
    P.sack(m, hemp, 0.54, 0.7, M=at(-0.28, 0.08, 0.98, -40, 84, (1.0, 0.9, 1.0)), rope=rope)
    return m.finish()


obj, tris = build()
result = {"object": obj.name, "triangles": tris, "size": [round(d, 2) for d in obj.dimensions]}
