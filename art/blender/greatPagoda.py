"""The great pagoda of a sect's seat, from the world map (docs/map-sheets/azure-foothills.md, 2):
three broad tiers, about 14 m square at its eaves and 24 m tall. The town pagoda (pagoda.py) is five
narrow storeys and half the width.

A stone terrace with a broad stair; a first storey ringed by round red pillars, its studded doors
in front; two more storeys, each smaller, with a railed gallery round it and lattice windows in
every face; a deep tiled roof over each with a gilt bell at every corner; and a tall gilt finial of
stacked rings on the topmost roof.
"""
from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('greatPagoda')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    tiles = P.tile_mats()
    half = [4.3, 3.5, 2.7]
    tall = [5.2, 4.4, 4.0]
    reach = [7.0, 5.9, 4.9]
    base, T = 1.3, 6.3

    # The terrace, its stair, and stone posts with a rail between them round its edge.
    m.box((-T, -T, 0), (T, T, base), P.stone(1.0, 0.33), skip=('bottom',))
    P.steps(m, 0, -T, 4.0, 5, base, P.stone(0.9, 0.22), run=0.34, cheeks=stone)
    spots = [(sx * (T - 0.22), sy * (T - 0.22)) for sx in (-1, 1) for sy in (-1, 1)]
    spots += [(sx * 2.4, -T + 0.22) for sx in (-1, 1)] + [(0, T - 0.22)] + [(sx * (T - 0.22), 0) for sx in (-1, 1)]
    for nx, ny in spots:
        m.box((nx - 0.2, ny - 0.2, base), (nx + 0.2, ny + 0.2, base + 0.85), stone, skip=('bottom',))
    e = T - 0.22
    for sx in (-1, 1):
        m.box((sx * 2.6, -e - 0.08, base + 0.4), (sx * (e - 0.2), -e + 0.08, base + 0.55), stone)
        m.box((sx * e - 0.08, -e + 0.2, base + 0.4), (sx * e + 0.08, e - 0.2, base + 0.55), stone)
    m.box((-e + 0.2, e - 0.08, base + 0.4), (e - 0.2, e + 0.08, base + 0.55), stone)

    window = kit.decal('pagodaLattice', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    door = kit.decal('hallDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 4, studs=True))
    z = base
    for k, (a, h, r) in enumerate(zip(half, tall, reach)):
        P.shell(m, -a, a, -a, a, z, z + h, plaster, red, post=0.17, round_posts=False, rail=z + 0.9 if k else None, sill=k == 0, posts_x=(-a / 3, a / 3), posts_y=(-a / 3, a / 3))
        if k == 0:
            # The ring of pillars round the first storey, each on a stone drum with a gilt head, and their beam.
            c = a + 1.1
            for i in range(4):
                for t in (-1, -1 / 3, 1 / 3):
                    px, py = (t * c, -c) if i == 0 else (c, t * c) if i == 1 else (-t * c, c) if i == 2 else (-c, -t * c)
                    at = Matrix.Translation((px, py, 0))
                    m.lathe([(0, z + 0.3), (0.24, z + 0.3), (0.24, z + h - 0.3), (0, z + h - 0.3)], red['Z'], n=10, sharp_rings=True, M=at)
                    m.lathe([(0, z), (0.36, z), (0.36, z + 0.2), (0.28, z + 0.32), (0, z + 0.32)], stone, n=10, sharp_rings=True, M=at)
                    m.box((px - 0.22, py - 0.22, z + h - 0.58), (px + 0.22, py + 0.22, z + h - 0.3), gold)
            for s in (-1, 1):
                m.box((-c - 0.25, s * c - 0.14, z + h - 0.3), (c + 0.25, s * c + 0.14, z + h - 0.04), red['X'])
                m.box((s * c - 0.14, -c - 0.25, z + h - 0.32), (s * c + 0.14, c + 0.25, z + h - 0.06), red['Y'])
        wide = min(2.0, a * 0.5)
        for face, cx, cy in ((0, 0, -a - 0.03), (180, 0, a + 0.03), (90, a + 0.03, 0), (-90, -a - 0.03, 0)):
            if k == 0 and face == 0:
                P.panel(m, door, (0, -a - 0.03, z + 1.85), 2.6, 3.5, depth=0.09)
            else:
                P.panel(m, window, (cx, cy, z + h * 0.55), wide, wide * 0.9, face=face)
        last = k == len(half) - 1
        eave = z + h - 0.45
        crown = z + h + (3.6 if last else 1.5)
        top = (0.16, 0.16) if last else (half[k + 1], half[k + 1])
        P.roof(m, (r, r), top, eave, crown, tiles, lift=0.5, curve=1.6 if last else 1.4, row_gap=0.9, tile_r=0.12, tile_len=1.1, ridge_r=0.13, lapped=False)
        # Brackets under the eaves at each corner, and a gilt bell hung from each.
        for sx in (-1, 1):
            for sy in (-1, 1):
                P.brackets(m, sx * a, sy * a, z + h - 0.26, wood, [(sx, 0), (0, sy)], n=2, reach=0.9)
                m.lathe([(0, 0), (0.07, 0), (0.15, -0.28), (0.19, -0.42), (0, -0.42)], gold, n=6,
                        M=Matrix.Translation((sx * (r - 0.15), sy * (r - 0.15), eave + 0.2)))
        if last:
            # The finial: a gilt block, a globe, a stack of rings growing smaller, and a point.
            m.box((-0.36, -0.36, crown - 0.08), (0.36, 0.36, crown + 0.22), gold)
            prof = [(0, 0.22), (0.4, 0.32), (0.5, 0.62), (0.36, 0.92), (0.16, 1.02)]
            for i in range(4):
                zz = 1.12 + i * 0.3
                rr = 0.36 - i * 0.06
                prof += [(0.12, zz), (rr, zz + 0.06), (rr, zz + 0.16), (0.12, zz + 0.22)]
            prof += [(0.08, 2.4), (0.16, 2.52), (0.06, 2.7), (0, 3.0)]
            m.lathe(prof, gold, n=10, M=Matrix.Translation((0, 0, crown)))
        else:
            # The gallery round the next storey, on this roof's top: a floor, two rails and their posts.
            g = half[k + 1] + 0.85
            m.box((-g, -g, crown - 0.1), (g, g, crown), wood['X'], skip=('bottom',))
            for hgt in (0.5, 0.95):
                for s in (-1, 1):
                    m.box((-g, s * g - 0.05, crown + hgt - 0.05), (g, s * g + 0.05, crown + hgt + 0.05), red['X'])
                    m.box((s * g - 0.05, -g, crown + hgt - 0.05), (s * g + 0.05, g, crown + hgt + 0.05), red['Y'])
            for i in range(4):
                for t in (-1, -1 / 3, 1 / 3):
                    px, py = (t * g, -g) if i == 0 else (g, t * g) if i == 1 else (-t * g, g) if i == 2 else (-g, -t * g)
                    m.box((px - 0.08, py - 0.08, crown), (px + 0.08, py + 0.08, crown + 1.06), red['Z'], skip=('bottom',))
        z = crown

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
