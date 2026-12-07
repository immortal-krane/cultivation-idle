"""A fallen star fragment: a jagged shard of pale gold star-metal, still bright at its heart, set upright
in a rough black rock that it scorched in landing, with smaller splinters about it."""
import math

from mathutils import Matrix, Vector

import kit
import fparts as F
import parts as P


def shard(m, base, tip, r, mat, sides=5, twist=0.0):
    """A long faceted crystal from `base` to `tip`, `r` wide at its widest."""
    base, tip = Vector(base), Vector(tip)
    axis = tip - base
    q = axis.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    M = Matrix.Translation(base) @ q
    L = axis.length
    prof = [(0, 0), (r * 0.7, L * 0.08), (r, L * 0.35), (r * 0.8, L * 0.7), (0, L)]
    m.lathe(prof, mat, n=sides, M=M @ kit.rot_z(twist), smooth=False)


def build():
    m = kit.Model('starFragment')
    rock, scorch = F.mat('#2f2c2b', scale=6, depth=0.25), F.mat('#4a3a2c', scale=6, depth=0.25)
    star, core = F.mat('#e8d58e', scale=9), F.mat('#fff2c4', scale=9)
    # The rock: a low lumpy mound of a few stones.
    P.ball(m, (0, 0, 0.1), 0.38, rock, n=9, rings=5, squash=(1, 0.95, 0.42))
    P.ball(m, (0.2, 0.15, 0.08), 0.18, scorch, n=7, rings=4, squash=(1.1, 1, 0.7))
    P.ball(m, (-0.22, -0.12, 0.07), 0.15, scorch, n=7, rings=4, squash=(1.2, 1, 0.6))
    # The great shard, leaning, with two lesser ones grown from its foot.
    shard(m, (0, 0, 0.12), (0.06, -0.04, 1.0), 0.16, star, sides=5)
    shard(m, (0.02, 0.0, 0.25), (0.05, -0.03, 0.82), 0.07, core, sides=5, twist=36)
    shard(m, (0.08, 0.05, 0.15), (0.32, 0.1, 0.55), 0.08, star, sides=4, twist=20)
    shard(m, (-0.06, -0.03, 0.15), (-0.3, -0.12, 0.48), 0.07, star, sides=4, twist=10)
    # Splinters scattered on the rock.
    for k, (x, y) in enumerate(((0.25, -0.18), (-0.2, 0.2), (0.3, 0.05))):
        shard(m, (x, y, 0.1), (x * 1.2, y * 1.2, 0.22), 0.03, star, sides=4, twist=k * 30)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
