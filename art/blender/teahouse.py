"""The teahouse, from art/model-refs/buildings/teahouse.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

Two storeys on a stone platform: lattice doors folded open on the tea room, a lattice window either
side over a plank dado, a tiled roof skirting the ground floor with the blank name board standing on
its front edge, a railed balcony above it, lattice windows upstairs, paper lanterns under both
eaves, and a grey tiled roof hipped at both ends.
"""
import kit
import parts as P


# Where the game stands things at this building (scripts/building-anchors.mjs reads these into
# src/world3d/buildingAnchors.json): metres in this recipe's own frame, x across, y back (the front is
# -y), z up. `door` is the threshold, `stepFoot` where the steps meet the ground, `sign` the middle of
# the blank board, `keeper` where the tea master stands, `prompt` where you stand to be offered the door.
ANCHORS = {
    'door': (0, -2.6, 0.6),
    'stepFoot': (0, -4.12, 0),
    'sign': (0, -3.88, 4.0),
    'keeper': (2.94, -6.21, 0),
    'prompt': (0, -6.21, 0),
}


def build():
    m = kit.Model('teahouse')
    red, wood = P.timber(P.RED_DARK), P.timber(P.WOOD)
    plaster = P.flat(P.PLASTER)
    stone = P.flat(P.STONE_DARK)
    x, y0, y1, floor, mid, top = 4.0, -2.6, 2.9, 0.6, 3.7, 6.3
    skirt = 1.4  # how far the lower roof reaches out from the walls

    # The stone platform and its steps.
    m.box((-4.55, -3.4, 0), (4.55, 3.45, floor), P.stone(0.9, 0.3), skip=('bottom',))
    P.steps(m, 0, -3.4, 2.8, 2, floor, P.stone(0.8, 0.3), run=0.36, cheeks=stone)

    # Two storeys of plaster in a dark red frame.
    P.shell(m, -x, x, y0, y1, floor, mid, plaster, red, post=0.16, round_posts=False, rail=floor + 0.95, posts_x=(-1.35, 1.35), posts_y=(0.15,))
    P.shell(m, -x, x, y0, y1, mid, top, plaster, red, post=0.16, round_posts=False, rail=mid + 1.3, sill=False, posts_x=(-1.35, 1.35), posts_y=(0.15,))
    for px in (-x, -1.35, 1.35, x):
        P.foot(m, px, y0, floor - 0.01, stone, size=0.22, height=0.28)

    # Downstairs: the doorway dark behind folded lattice doors, a lattice window and plank dado either side.
    m.box((-1.2, y0 - 0.02, floor), (1.2, y0 + 0.05, floor + 2.5), kit.material('teaRoomDark', '#2a221d'), skip=('bottom',))
    leaf = kit.decal('teaDoor', P.WOOD, P.lattice(2, 4, P.WOOD))
    for sx in (-1, 1):
        P.panel(m, leaf, (sx * 0.98, y0 - 0.16, floor + 1.25), 0.7, 2.45, face=sx * 68, back=True)
    window = kit.decal('teaLattice', P.WOOD, P.lattice(4, 3, P.WOOD))
    dado = P.planked(P.WOOD, 0.3)
    for sx in (-1, 1):
        P.panel(m, window, (sx * 2.68, y0 - 0.03, floor + 1.8), 2.0, 1.35)
        m.box((sx * 2.68 - 1.2, y0 - 0.05, floor), (sx * 2.68 + 1.2, y0 + 0.02, floor + 0.95), dado, skip=('bottom',))
        P.panel(m, window, (sx * (x + 0.03), 0.15, floor + 1.8), 2.0, 1.35, face=sx * 90)

    # The lower roof all round, and the balcony on it with its rail.
    tiles = P.tile_mats(under=P.WOOD_DARK, fascia=P.RED_DARK)
    cy = (y0 + y1) / 2
    wall_r = (y1 - y0) / 2
    P.roof(m, (x + skirt, wall_r + skirt), (x, wall_r), mid - 0.22, mid + 0.5, tiles, at=(0, cy), lift=0.2, row_gap=0.54, tile_len=0.7, lapped=False)
    deck = mid + 0.42
    m.box((-x - 0.75, y0 - 0.75, deck - 0.1), (x + 0.75, y1 + 0.75, deck), wood['X'], skip=('bottom',))
    for a, b in (((-x - 0.7, y0 - 0.7), (x + 0.7, y0 - 0.7)), ((-x - 0.7, y0 - 0.7), (-x - 0.7, y1 + 0.7)), ((x + 0.7, y0 - 0.7), (x + 0.7, y1 + 0.7))):
        P.railing(m, a, b, deck, red, height=0.85, posts=5)

    # The blank board on the front edge of the lower roof: the game hangs the name on it.
    P.panel(m, kit.decal('teaBoard', P.WOOD_DARK, P.board()), (0, y0 - skirt + 0.12, mid + 0.3), 3.0, 0.9, depth=0.09, back=True)

    # Upstairs: lattice windows across the front and one in each side.
    upper = kit.decal('teaUpper', P.WOOD, P.lattice(3, 3, P.WOOD))
    for cx in (-2.68, 0, 2.68):
        P.panel(m, upper, (cx, y0 - 0.03, mid + 2.05), 1.7, 1.2)
    for sx in (-1, 1):
        P.panel(m, upper, (sx * (x + 0.03), 0.15, mid + 2.05), 1.7, 1.2, face=sx * 90)

    # Paper lanterns under both eaves, red and cream by turns.
    for i, px in enumerate((-3.6, -1.35, 1.35, 3.6)):
        paper = '#b23a2c' if i % 2 else '#efe2c0'
        P.lantern(m, (px, y0 - skirt + 0.25, mid - 0.32), r=0.22, paper=paper)
        P.lantern(m, (px, y0 - 0.95, top - 0.2), r=0.22, paper='#efe2c0' if i % 2 else '#b23a2c')

    # The main roof: a ridge along the front, hipped at both ends, the corners swept up.
    half, rise = (5.1, wall_r + 1.25), 1.8
    eave = P.eave_for(top, wall_r, half[1], rise)
    P.roof(m, half, (2.7, 0), eave, eave + rise, tiles, at=(0, cy), lift=0.34, row_gap=0.54, tile_len=0.7, lapped=False)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
