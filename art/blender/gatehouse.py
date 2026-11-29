"""A city's gatehouse, from art/model-refs/buildings/gatehouse.png. Remade in Blender from the
picture the Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

A stone arch between two battered towers with battlements, a length of the city's wall running off
from each, studded doors standing open in the passage, and a timber hall over the arch with a rail
before it and a grey tiled roof.

Built to the size the game stands it at (site.ts, layTown): the way through is 6.2 m wide between
the towers you bump into, the towers and wall reach 10.25 m either side, and the stone is as deep as
the wall, 6.2 m. All the stone is in the lower part (buildingModels.ts, PLINTH_OF): stone above the
line where the timber begins would be repainted as plaster.
"""
import math

import kit
import parts as P


def build():
    m = kit.Model('gatehouse')
    red = P.timber(P.RED)
    plaster = P.flat(P.PLASTER)
    stone = P.stone(0.9, 0.45, P.STONE)
    cap = P.flat(P.STONE_DARK)
    way, tower, end = 3.1, 7.4, 10.25  # half the way through, the towers' outer faces, the wall's ends
    deep = 3.1  # half the depth of the stone
    spring, crown = 3.4, 8.2  # where the arch springs, and the top of the stone over it
    walk = 8.9  # the floor of the hall over the arch: nothing of stone stands higher

    # The arch: the stone over the way through, front and back, and the vault between them.
    n = 14
    arc = [(way * math.cos(math.pi * i / n), spring + way * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for y, hint in ((-deep, (0, -1, 0)), (deep, (0, 1, 0))):
        verts = [(ax, y, az) for ax, az in arc] + [(ax, y, crown) for ax, _ in arc]
        faces = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
        m.add(verts, faces, stone, smooth=False, hint=hint, uv=[(v[0], v[2]) for v in verts])
    run = [way * math.pi * i / n for i in range(n + 1)]
    verts = [(ax, -deep, az) for ax, az in arc] + [(ax, deep, az) for ax, az in arc]
    m.add(verts, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], stone, smooth=True, hint=(0, 0, -1),
          uv=[(r, -deep) for r in run] + [(r, deep) for r in run])
    m.box((-way, -deep, crown), (way, deep, walk), cap)

    # The towers, wider at the foot, a string course and battlements round each top.
    for sx in (-1, 1):
        cx = sx * (way + tower) / 2
        w = tower - way
        m.box((cx - w / 2 - 0.25 * (sx < 0), -deep - 0.25, 0), (cx + w / 2 + 0.25 * (sx > 0), deep + 0.25, 1.4), stone, skip=('bottom',))
        m.box((cx - w / 2, -deep, 1.4), (cx + w / 2, deep, crown - 0.5), stone)
        m.box((cx - w / 2 - 0.12 * (sx < 0), -deep - 0.12, crown - 0.5), (cx + w / 2 + 0.12 * (sx > 0), deep + 0.12, crown - 0.2), cap)
        for mx in (-1.5, 0, 1.5):
            for my in (-deep - 0.02, deep - 0.48):
                m.box((cx + mx - 0.42, my, crown - 0.2), (cx + mx + 0.42, my + 0.5, walk - 0.05), stone)
        ox = cx + sx * (w / 2 - 0.24)
        for my in (-1.4, 1.4):
            m.box((ox - 0.25, my - 0.42, crown - 0.2), (ox + 0.25, my + 0.42, walk - 0.05), stone)
        # An arrow slit in the tower's front, and the city wall running off from it.
        m.box((cx - 0.12, -deep - 0.03, 3.6), (cx + 0.12, -deep + 0.02, 5.0), kit.material('slitDark', '#2a2826'))
        lo, hi = sorted((sx * tower, sx * end))
        m.box((lo, -1.5, 0), (hi, 1.5, 6.0), stone, skip=('bottom',))
        for k in range(3):
            mx = lo + 0.5 + k * (hi - lo - 1.0) / 2
            m.box((mx - 0.38, -1.5, 6.0), (mx + 0.38, -1.05, 6.7), stone)
        # A studded door standing open against each side of the passage.
        P.panel(m, kit.decal('gateLeaf', P.WOOD_DARK, P.door(P.WOOD_DARK, 1, 5, studs=True, ring=False)), (sx * (way - 0.06), -0.6, 2.7), 4.4, 5.3, face=-sx * 90, depth=0.1)

    # The hall over the arch: plaster in a red frame, lattice windows, a rail before it.
    hx, hy, top = 3.6, 2.0, 11.5
    P.shell(m, -hx, hx, -hy, hy, walk, top, plaster, red, post=0.14, round_posts=False, rail=walk + 0.85, posts_x=(-1.2, 1.2))
    window = kit.decal('gateLattice', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    for cx in (-2.4, 0, 2.4):
        P.panel(m, window, (cx, -hy - 0.03, walk + 1.6), 1.6, 1.15)
        P.panel(m, window, (cx, hy + 0.03, walk + 1.6), 1.6, 1.15, face=180)
    for z in (walk + 0.45, walk + 0.85):
        m.box((-way, -deep + 0.1, z - 0.05), (way, -deep + 0.2, z + 0.05), red['X'])
    for px in (-way + 0.07, -1.0, 1.0, way - 0.07):
        m.box((px - 0.07, -deep + 0.08, walk), (px + 0.07, -deep + 0.22, walk + 0.95), red['Z'])

    # Its roof: a ridge along the wall, hipped at both ends.
    half, rise = (5.3, 3.6), 1.9
    eave = P.eave_for(top, hy, half[1], rise)
    P.roof(m, half, (2.3, 0), eave, eave + rise, P.tile_mats(), lift=0.4, row_gap=0.55, tile_len=0.7, lapped=False)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
