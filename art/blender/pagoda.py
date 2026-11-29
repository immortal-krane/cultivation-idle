"""The pagoda, from art/model-refs/buildings/pagoda.png. Remade in Blender from the picture the Meshy
one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

Five storeys on a stone terrace, each smaller than the one below: plaster in a red frame with a
lattice window in every face, a grey tiled roof round each storey with a gilt bell at every corner,
a red rail round each upper storey, and a gilt finial of stacked globes on the topmost roof.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('pagoda')
    red = P.timber(P.RED)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    tiles = P.tile_mats()
    half = [2.6, 2.25, 1.9, 1.55, 1.2]
    tall = [3.2, 2.7, 2.6, 2.5, 2.4]
    base = 0.9

    # The terrace, its steps, and a stone post at each corner.
    m.box((-3.7, -3.7, 0), (3.7, 3.7, base), P.stone(0.9, 0.3), skip=('bottom',))
    P.steps(m, 0, -3.7, 2.4, 4, base, P.stone(0.8, 0.22), run=0.32, cheeks=stone)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.box((sx * 3.5 - 0.18, sy * 3.5 - 0.18, base), (sx * 3.5 + 0.18, sy * 3.5 + 0.18, base + 0.7), stone, skip=('bottom',))

    window = kit.decal('pagodaLattice', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    z = base
    for k, (a, h) in enumerate(zip(half, tall)):
        P.shell(m, -a, a, -a, a, z, z + h, plaster, red, post=0.15, round_posts=k == 0, rail=z + 0.75 if k else None, sill=k == 0)
        size = min(1.5, a * 0.72)
        for face, cx, cy in ((0, 0, -a - 0.03), (180, 0, a + 0.03), (90, a + 0.03, 0), (-90, -a - 0.03, 0)):
            if k == 0 and face == 0:
                P.panel(m, kit.decal('pagodaDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 3)), (0, -a - 0.03, z + 1.25), 1.7, 2.3, depth=0.08)
            else:
                P.panel(m, window, (cx, cy, z + h * 0.56), size, size * 0.85, face=face)
        if k < len(half) - 1:
            nxt = half[k + 1]
            reach = a + 1.45 - 0.07 * k
            eave, crown = z + h - 0.28, z + h + 0.55
            P.roof(m, (reach, reach), (nxt, nxt), eave, crown, tiles, lift=0.32, row_gap=0.8, tile_r=0.11, tile_len=1.0, lapped=False)
            # The rail round the next storey: a top rail and a post at each corner and the middle of each side.
            r = nxt + 0.55
            for lo, hi in (((-r, -r - 0.05), (r, -r + 0.05)), ((-r, r - 0.05), (r, r + 0.05))):
                m.box((lo[0], lo[1], crown + 0.6), (hi[0], hi[1], crown + 0.7), red['X'])
            for sx in (-1, 1):
                m.box((sx * r - 0.05, -r, crown + 0.6), (sx * r + 0.05, r, crown + 0.7), red['Y'])
                for sy in (-1, 0, 1):
                    m.box((sx * r - 0.06, sy * r - 0.06, crown - 0.05), (sx * r + 0.06, sy * r + 0.06, crown + 0.75), red['Z'])
                m.box((-0.06, sx * r - 0.06, crown - 0.05), (0.06, sx * r + 0.06, crown + 0.75), red['Z'])
        else:
            reach = a + 1.3
            eave, crown = z + h - 0.28, z + h + 1.55
            P.roof(m, (reach, reach), (0.14, 0.14), eave, crown, tiles, lift=0.32, row_gap=0.8, tile_r=0.11, tile_len=1.0, lapped=False)
            # The finial: a gilt block, two globes and a point.
            m.box((-0.3, -0.3, crown - 0.05), (0.3, 0.3, crown + 0.2), gold)
            m.lathe([(0, 0.2), (0.34, 0.3), (0.42, 0.55), (0.3, 0.8), (0.16, 0.9), (0.26, 1.05), (0.24, 1.25), (0.1, 1.4), (0.05, 1.75), (0, 1.9)],
                    gold, n=10, M=Matrix.Translation((0, 0, crown)))
        # A gilt bell under each corner of the eaves.
        for sx in (-1, 1):
            for sy in (-1, 1):
                m.lathe([(0, 0), (0.05, 0), (0.11, -0.2), (0.14, -0.3), (0, -0.3)], gold, n=6,
                        M=Matrix.Translation((sx * (reach - 0.12), sy * (reach - 0.12), eave + 0.12)))
        z = crown

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
