"""The Myriad Beast sect's front gate, deep in the Myriad Venom Jungle (docs/map-sheets/venom-jungle.md):
two living jungle trees for pillars, roots gripping the ground and their crowns joining the canopy, a
log lintel slung between them under a moss-green roof, and a serpent of old jade coiled up each trunk,
its head out over the road to look at whoever comes.

About 14 m wide and 11 m tall, on the plot of the gate every sect shared: the trunks stand where the
game's posts are, and the way between them is about 5 m. The pale board is left blank for the sect's
name. The front faces -Y.
"""
import math

from mathutils import Matrix, Vector

import kit
import parts as P

TRUNK, RX, RY = 3.95, 1.05, 0.85  # where a trunk stands, and its half width and depth above the roots


def tree(m, s, bark, leaf, leaf2):
    """One of the two: `s` is its side, -1 or 1. It leans a little in over the way."""
    def at(z):
        return s * (TRUNK - 0.018 * z * z * 0.35), 0.0
    stations = [(0.0, 1.0), (1.2, 0.86), (3.0, 0.78), (5.0, 0.74), (7.0, 0.68), (8.6, 0.55), (9.6, 0.4)]
    m.tube([((at(max(z, 0))[0], 0, z), r) for z, r in stations], bark, n=12, cap_end=True, side_ref=(0, 1, 0))
    # Roots: long ones along the wall's line and into the ground, short ones front and back.
    for a, reach in ((0, 2.3), (28, 1.7), (-28, 1.7), (72, 1.25), (-72, 1.25), (180, 1.15), (148, 1.2), (-148, 1.2)):
        c, d = math.cos(math.radians(a)) * s, math.sin(math.radians(a))
        x0 = s * TRUNK
        m.tube([((x0 + c * 0.55, d * 0.5, 1.75), 0.34), ((x0 + c * 0.95, d * 0.8, 0.75), 0.33), ((x0 + c * reach * 0.8, d * reach * 0.8, 0.2), 0.2), ((x0 + c * reach, d * reach, 0.06), 0.06)], bark, n=6, cap_end=True, side_ref=(0, 0, 1))
    # Boughs outward and up, and the crown on them.
    top = at(8.6)[0]
    for a, z, reach in ((-10, 7.5, 2.5), (50, 8.0, 2.1), (-58, 8.1, 2.1), (165, 8.9, 1.3), (110, 8.8, 1.5), (-115, 8.9, 1.5)):
        c, d = math.cos(math.radians(a)) * s, math.sin(math.radians(a))
        m.tube([((top, 0, z), 0.32), ((top + c * reach * 0.55, d * reach * 0.55, z + 0.75), 0.22), ((top + c * reach, d * reach, z + 1.0), 0.12)], bark, n=6, cap_end=True, side_ref=(0, 0, 1))
        x, y = top + c * reach, d * reach
        P.ball(m, (x, y, z + 1.3), 1.2, leaf if a in (-10, 165, 110) else leaf2, n=9, squash=(1.15, 1.05, 0.78))
        P.ball(m, (x + c * 0.75, y + d * 0.6 - 0.25, z + 0.95), 0.72, leaf2 if a in (-10, 165, 110) else leaf, n=8, squash=(1.15, 1.05, 0.75))
    P.ball(m, (top + s * 0.3, 0, 10.5), 1.7, leaf, n=10, squash=(1.2, 1.1, 0.8))
    P.ball(m, (top - s * 0.7, -0.4, 11.1), 0.95, leaf2, n=8, squash=(1.15, 1.05, 0.75))


def serpent(m, s, jade, belly, amber, dark):
    """A serpent coiled round the trunk: tail at the roots, two turns and a half up it, and the head out in front."""
    pts, n = [], 52
    for k in range(n + 1):
        t = k / n
        a = math.radians(90 + 900 * t)  # from behind, round and round, to the front
        z = 1.15 + 2.95 * t
        r = 0.06 + 0.27 * min(1.0, t * 1.9)
        x = s * (TRUNK - 0.0063 * z * z)
        pts.append((Vector((x + s * math.cos(a) * (0.8 + r * 0.85), math.sin(a) * (0.8 + r * 0.85), z)), r))
    # The neck leaves the bark and rears out over the road, turned a little to the way.
    last = pts[-1][0]
    for dx, dy, dz, r in ((-0.35, -0.2, 0.12, 0.32), (-0.6, -0.5, 0.42, 0.3), (-0.66, -0.75, 0.78, 0.28), (-0.68, -1.1, 0.9, 0.27)):
        pts.append((last + Vector((s * dx, dy, dz)), r))
    m.tube([(tuple(p), r) for p, r in pts], jade, n=8, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    head = pts[-1][0]
    turn = Matrix.Translation(head) @ Matrix.Rotation(-s * 0.3, 4, 'Z') @ Matrix.Rotation(0.18, 4, 'X') @ Matrix.Scale(1.45, 4)
    P.ball(m, (0, -0.22, 0.05), 0.4, jade, n=10, squash=(0.82, 1.35, 0.6), M=turn)
    P.ball(m, (0, -0.5, 0.02), 0.27, jade, n=8, squash=(0.8, 1.3, 0.5), M=turn)
    P.ball(m, (0, -0.32, -0.17), 0.3, belly, n=8, squash=(0.75, 1.5, 0.34), M=turn)
    for e in (-1, 1):
        P.ball(m, (e * 0.24, -0.42, 0.17), 0.085, amber, n=6, M=turn)
        m.tube([(tuple(turn @ Vector((e * 0.2, -0.05, 0.22))), 0.075), (tuple(turn @ Vector((e * 0.3, 0.3, 0.42))), 0.05), (tuple(turn @ Vector((e * 0.3, 0.55, 0.66))), 0.015)], dark, n=5, cap_end=True, side_ref=(1, 0, 0))


def build():
    m = kit.Model('beastGate')
    bark = P.flat('#6b5b48', scale=4, depth=0.4)
    leaf = P.flat('#38662f', scale=3, depth=0.4)
    leaf2 = P.flat('#4a7c38', scale=3, depth=0.4)
    log = P.timber('#6f4a2c')
    rope = P.flat('#b59a63', scale=6, depth=0.25)
    bronze = P.flat('#8a7038', scale=6, depth=0.12)
    tiles = P.tile_mats('#3f6a45', '#345a3a', '#4d7a50', '#4a3524', '#5a3b22')
    jade = P.flat('#5f8f78', scale=5, depth=0.3)
    belly = P.flat('#c3c7a0', scale=5, depth=0.15)
    amber = P.flat('#e8a63a', scale=6, depth=0.05)
    dark = P.flat('#3c3226', scale=5, depth=0.15)

    for s in (-1, 1):
        tree(m, s, bark, leaf, leaf2)
        serpent(m, s, jade, belly, amber, dark)

    # The lintel: two logs through the trunks, their ends out past them, bound with rope; the board between.
    for z, half, r in ((5.15, 5.5, 0.27), (6.75, 5.2, 0.24)):
        m.tube([((-half, 0, z), r), ((half, 0, z), r)], log['X'], n=10, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
        for s in (-1, 1):
            for k in range(3):
                x = s * (2.72 - k * 0.13)
                m.tube([((x - 0.055, 0, z), r + 0.05), ((x + 0.055, 0, z), r + 0.05)], rope, n=10, cap_start=True, cap_end=True, side_ref=(0, 0, 1))
    pw, lo, hi = 3.9, 5.5, 6.45
    m.box((-pw / 2, -0.12, lo), (pw / 2, 0.12, hi), P.flat(P.PAPER, scale=2.0, depth=0.06))
    for z in (lo, hi):
        m.box((-pw / 2 - 0.09, -0.16, z - 0.06), (pw / 2 + 0.09, 0.16, z + 0.06), bronze)
    for s in (-1, 1):
        m.box((s * pw / 2 - 0.06, -0.16, lo), (s * pw / 2 + 0.06, 0.16, hi), bronze)
        m.box((s * 2.35 - 0.09, -0.1, 5.35), (s * 2.35 + 0.09, 0.1, 6.6), log['Z'])
    # Short posts, and the roof over the board, between the two crowns.
    for x in (-2.4, -0.8, 0.8, 2.4):
        m.box((x - 0.11, -0.11, 6.9), (x + 0.11, 0.11, 7.35), log['Z'])
    for y in (-0.75, 0.75):
        m.box((-3.0, y - 0.09, 7.2), (3.0, y + 0.09, 7.38), log['X'])
    for x in (-2.4, -0.8, 0.8, 2.4):
        m.box((x - 0.09, -0.85, 7.1), (x + 0.09, 0.85, 7.24), log['Y'])
    P.roof(m, (3.35, 1.7), (3.35, 0), 7.38, 8.75, tiles, sides='FB', lift=0.42, row_gap=0.42, tile_len=0.5)

    # Creepers off the lower log and the eaves, and a lantern either side of the way.
    for x, z, drop in ((-1.95, 4.95, 0.8), (-1.2, 4.95, 0.45), (0.35, 4.95, 0.35), (1.35, 4.95, 0.6), (2.05, 4.95, 0.95), (-3.0, 7.3, 1.1), (2.9, 7.3, 0.9)):
        y = -0.2 if z < 6 else -1.55
        m.tube([((x, y, z), 0.035), ((x + 0.05, y - 0.03, z - drop * 0.5), 0.03), ((x, y, z - drop), 0.02)], leaf2, n=4, cap_end=True, side_ref=(0, 1, 0))
        for k in range(3):
            P.ball(m, (x + (0.07 if k % 2 else -0.07), y, z - drop * (0.35 + 0.3 * k)), 0.12, leaf if k % 2 else leaf2, n=5, squash=(1.2, 0.6, 0.8))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
