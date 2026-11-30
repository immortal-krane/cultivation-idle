"""The gate hall of a great sect's seat, from the world map (docs/map-sheets/azure-foothills.md, 1):
the front of the Azure Cloud seat, drawn at the size it is painted, about 26 m wide, 13 m deep and
18 m tall.

A long block of dressed stone with an arched way through it, tall enough to walk under, studded
doors standing open in the passage and a dark gilt-framed name board over the arch. On the stone,
two storeys of plaster in a red frame, each smaller than the one below: a pillared front and a
tiled roof skirting the first, a railed gallery round the second, and a great hipped roof with
stone beasts on its ridge. It is seen from behind as much as from in front, so both faces are
finished.

All the stone is in the lower part (buildingModels.ts, PLINTH_OF): stone above the line where the
timber begins would be repainted as plaster.
"""
import math

from mathutils import Matrix

import kit
import parts as P

GOLD = P.BRASS


def build():
    m = kit.Model('gateHall')
    red, wood = P.timber(P.RED), P.timber(P.WOOD_DARK)
    plaster = P.flat(P.PLASTER)
    stone = P.stone(1.2, 0.5, P.STONE)
    cap = P.flat(P.STONE_DARK)
    gold = P.flat(GOLD, scale=6, depth=0.12)
    dark = kit.material('slitDark', '#2a2826')
    W, D = 12.7, 6.5  # half the stone's width and depth
    way, spring = 2.6, 3.0  # half the way through, and where its arch springs
    crown, walk = 7.2, 7.6  # the top of the stone, and the floor of the hall on it

    # The arch: the stone over the way through, front and back, and the vault between them.
    n = 14
    arc = [(way * math.cos(math.pi * i / n), spring + way * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for y, hint in ((-D, (0, -1, 0)), (D, (0, 1, 0))):
        verts = [(ax, y, az) for ax, az in arc] + [(ax, y, crown) for ax, _ in arc]
        m.add(verts, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], stone, smooth=False, hint=hint, uv=[(v[0], v[2]) for v in verts])
    run = [way * math.pi * i / n for i in range(n + 1)]
    verts = [(ax, -D, az) for ax, az in arc] + [(ax, D, az) for ax, az in arc]
    m.add(verts, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], stone, smooth=True, hint=(0, 0, -1),
          uv=[(r, -D) for r in run] + [(r, D) for r in run])
    # A ring of darker stones round the arch's mouth, front and back.
    ring = [((way + 0.45) * math.cos(math.pi * i / n), spring + (way + 0.45) * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for y, s in ((-D - 0.08, -1), (D + 0.08, 1)):
        verts = [(ax, y, az) for ax, az in arc] + [(ax, y, az) for ax, az in ring]
        m.add(verts, [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], cap, smooth=False, hint=(0, s, 0), uv=[(v[0], v[2]) for v in verts])
    m.box((-way, -D, crown), (way, D, walk), cap)

    # The stone either side of the way: a footing course, a string course, pilasters, arrow slits.
    for sx in (-1, 1):
        lo, hi = sorted((sx * way, sx * W))
        m.box((lo - 0.3 * (sx < 0), -D - 0.3, 0), (hi + 0.3 * (sx > 0), D + 0.3, 1.3), stone, skip=('bottom',))
        m.box((lo, -D, 1.3), (hi, D, crown - 0.5), stone)
        m.box((lo - 0.14 * (sx < 0), -D - 0.14, crown - 0.5), (hi + 0.14 * (sx > 0), D + 0.14, walk), cap)
        for y, s in ((-D, -1), (D, 1)):
            for px in (way + 0.75, W - 0.6):
                a, b = sorted((y, y + s * 0.3))
                m.box((sx * px - 0.5, a, 1.3), (sx * px + 0.5, b, crown - 0.5), stone, skip=('bottom', 'top'))
            for cx in (5.6, 9.0):
                a, b = sorted((y + s * 0.03, y - s * 0.02))
                m.box((sx * cx - 0.14, a, 3.3), (sx * cx + 0.14, b, 5.1), dark)
        # A studded door standing open against each side of the passage, at its front.
        P.panel(m, kit.decal('gateHallLeaf', P.WOOD_DARK, P.door(P.WOOD_DARK, 1, 5, studs=True, ring=False)), (sx * (way - 0.06), -D + 2.5, 2.45), 4.2, 4.7, face=-sx * 90, depth=0.1)

    # The name board over the arch, dark in a gilt frame.
    by, bz, bw, bh = -D - 0.12, 6.38, 4.4, 0.95
    P.panel(m, kit.decal('hallBoard', '#33261f', P.board('#33261f')), (0, by, bz), bw, bh, depth=0.1)
    for z in (bz - bh / 2, bz + bh / 2):
        m.box((-bw / 2 - 0.07, by - 0.14, z - 0.06), (bw / 2 + 0.07, by + 0.02, z + 0.06), gold)
    for sx in (-1, 1):
        m.box((sx * bw / 2 - 0.06, by - 0.14, bz - bh / 2), (sx * bw / 2 + 0.06, by + 0.02, bz + bh / 2), gold)

    # A red rail round the edge of the stone's top.
    def rail(x0, x1, y0, y1, z, posts):
        for h in (0.5, 0.95):
            m.box((x0, y0 - 0.06, z + h - 0.06), (x1, y0 + 0.06, z + h + 0.06), red['X'])
            m.box((x0, y1 - 0.06, z + h - 0.06), (x1, y1 + 0.06, z + h + 0.06), red['X'])
            for x in (x0, x1):
                m.box((x - 0.06, y0, z + h - 0.06), (x + 0.06, y1, z + h + 0.06), red['Y'])
        for i in range(posts + 1):
            px = x0 + (x1 - x0) * i / posts
            for py in (y0, y1):
                m.box((px - 0.09, py - 0.09, z), (px + 0.09, py + 0.09, z + 1.08), red['Z'], skip=('bottom',))
        for py in (0.0,):
            for px in (x0, x1):
                m.box((px - 0.09, py - 0.09, z), (px + 0.09, py + 0.09, z + 1.08), red['Z'], skip=('bottom',))

    rail(-W + 0.25, W - 0.25, -D + 0.25, D - 0.25, walk, 8)

    # The first storey on the stone: plaster in a red frame, a row of round pillars before its front.
    hx, hy, mid = 10.2, 4.4, 11.6
    bays = (-6.12, -2.04, 2.04, 6.12)
    P.shell(m, -hx, hx, -hy, hy, walk, mid, plaster, red, post=0.17, round_posts=False, rail=walk + 0.9, posts_x=bays, posts_y=(0,))
    for s, py in ((-1, -hy - 0.95), (1, hy + 0.95)):
        for px in (-hx, *bays, hx):
            at = Matrix.Translation((px, py, 0))
            m.lathe([(0, walk + 0.3), (0.27, walk + 0.3), (0.27, mid - 0.3), (0, mid - 0.3)], red['Z'], n=10, sharp_rings=True, M=at)
            m.lathe([(0, walk), (0.4, walk), (0.4, walk + 0.2), (0.31, walk + 0.32), (0, walk + 0.32)], cap, n=10, sharp_rings=True, M=at)
            m.box((px - 0.24, py - 0.24, mid - 0.58), (px + 0.24, py + 0.24, mid - 0.3), gold)
        m.box((-hx - 0.3, py - 0.15, mid - 0.3), (hx + 0.3, py + 0.15, mid - 0.02), red['X'])
    door = kit.decal('hallDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 4, studs=True))
    window = kit.decal('hallLattice', P.RED_DARK, P.lattice(3, 4, P.RED_DARK))
    for face, y in ((0, -hy - 0.03), (180, hy + 0.03)):
        P.panel(m, door, (0, y, walk + 1.65), 2.9, 3.2, face=face, depth=0.09)
        for cx in (-8.16, -4.08, 4.08, 8.16):
            P.panel(m, window, (cx, y, walk + 2.1), 2.4, 1.9, face=face)
    for sx in (-1, 1):
        for cy in (-2.2, 2.2):
            P.panel(m, window, (sx * (hx + 0.03), cy, walk + 2.1), 2.4, 1.9, face=sx * 90)

    # The roof skirting it, the gallery on that roof, and the gallery's rail.
    tiles = P.tile_mats()
    P.roof(m, (hx + 1.9, hy + 1.9), (hx, hy), mid - 0.25, mid + 0.7, tiles, lift=0.4, row_gap=0.9, tile_r=0.12, tile_len=1.1, lapped=False)
    deck = mid + 0.6
    ux, uy, top = 7.6, 3.0, 15.4
    m.box((-hx + 0.1, -hy + 0.1, deck - 0.12), (hx - 0.1, hy - 0.1, deck), wood['X'], skip=('bottom',))
    rail(-hx + 0.3, hx - 0.3, -hy + 0.3, hy - 0.3, deck, 6)

    # The second storey: its door over the gate with windows either side, front and back.
    ubays = (-4.56, -1.52, 1.52, 4.56)
    P.shell(m, -ux, ux, -uy, uy, deck, top, plaster, red, post=0.16, round_posts=False, rail=deck + 1.2, sill=False, posts_x=ubays, posts_y=(0,))
    upper = kit.decal('hallUpper', P.RED_DARK, P.lattice(3, 3, P.RED_DARK))
    updoor = kit.decal('hallUpperDoor', P.RED_DARK, P.door(P.RED_DARK, 2, 3))
    for face, y in ((0, -uy - 0.03), (180, uy + 0.03)):
        # The front's middle bay is left as plain plaster: the sect's emblem hangs there
        # (buildingModels.ts, SIGN_AT). The door out to the gallery is at the back.
        if face == 180:
            P.panel(m, updoor, (0, y, deck + 1.2), 2.2, 2.3, face=face, depth=0.07)
        for cx in (-6.08, -3.04, 3.04, 6.08):
            P.panel(m, upper, (cx, y, deck + 1.95), 1.9, 1.35, face=face)
    for sx in (-1, 1):
        for cy in (-1.5, 1.5):
            P.panel(m, upper, (sx * (ux + 0.03), cy, deck + 1.95), 1.9, 1.35, face=sx * 90)
    for sx in (-1, 1):
        for px in (-ux, *ubays, ux):
            P.brackets(m, px, sx * uy, top - 0.24, wood, [(0, sx)], n=2, reach=0.7)

    # The great roof, hipped at both ends, and the stone beasts on its ridge.
    half, rise = (ux + 2.3, uy + 2.3), 3.0
    eave = P.eave_for(top, uy, half[1], rise)
    P.roof(m, half, (5.6, 0), eave, eave + rise, tiles, lift=0.6, row_gap=0.9, tile_r=0.12, tile_len=1.1, ridge_r=0.13, lapped=False)
    peak = eave + rise
    for sx in (-1, 1):
        m.taper((sx * 5.5, 0), peak + 0.05, peak + 0.85, (0.6, 0.34), (0.22, 0.18), cap)
    m.taper((0, 0), peak + 0.05, peak + 0.55, (0.7, 0.34), (0.24, 0.16), cap)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
