"""The market stall, from art/model-refs/buildings/stall.png. Remade in Blender from the picture the
Meshy one was made from (docs/MESHY-BUILDINGS-REMAKE.md).

A plank counter between four posts under a cloth awning that slopes to the front, a scalloped edge
hanging from it, the counter laid with baskets of roots, dates and mushrooms and a few jars.

The awning is the one colour the game changes (buildingModels.ts, PAINTED_OF.stall): each stall has
its own cloth. Nothing else here is near that grey-green, or it would change with it.
"""
import kit
import parts as P

CLOTH, GOODS, TIMBER, FOOT = '#5a665b', '#b8946a', '#7a5e45', '#5b5a56'


def build():
    m = kit.Model('stall')
    wood = P.timber(TIMBER, depth=0.22)
    cloth = P.flat(CLOTH, scale=1.6, depth=0.12)
    x, yf, yb = 1.85, -0.85, 0.85
    zf, zb = 1.95, 2.5  # the tops of the front and back posts

    # Four posts on blocks, a brace at each back corner.
    for sx in (-1, 1):
        for y, z in ((yf, zf), (yb, zb)):
            m.box((sx * x - 0.08, y - 0.08, 0.1), (sx * x + 0.08, y + 0.08, z), wood['Z'])
            m.box((sx * x - 0.15, y - 0.15, 0), (sx * x + 0.15, y + 0.15, 0.14), P.flat(FOOT), skip=('bottom',))
        m.strut((sx * x, yb, 1.5), (sx * x, yb - 0.75, zb - 0.28), 0.08, 0.1, wood['Y'])
        m.strut((sx * x, yf, zf - 0.04), (sx * x, yb, zb - 0.04), 0.09, 0.1, wood['Y'])

    # The counter: plank sides in a frame, a thick top.
    planks = P.planked(P.shade(TIMBER, 1.12), 0.3)
    m.box((-1.72, -0.7, 0.12), (1.72, 0.4, 0.86), planks, skip=('bottom',))
    for px in (-1.72, -0.57, 0.57, 1.72):
        m.box((px - 0.06, -0.74, 0.06), (px + 0.06, -0.68, 0.88), wood['Z'])
    m.box((-1.82, -0.8, 0.86), (1.82, 0.48, 0.95), wood['X'])

    # The awning, and the scalloped edge hanging from its front.
    # Two sheets of many faces, not a slab, and its edge flared out rather than hung straight down:
    # the game takes a model's roof to be its sloping faces, and lets a face's neighbours outvote it
    # (buildingModels.ts, paintParts), so a slab's four upright edges turned its top into timber.
    profile = [(yb + 0.12, zb + 0.05)]
    for i in range(1, 5):
        t = i / 4
        profile.append((yb + 0.12 + (yf - 0.3 - yb - 0.12) * t, zb + 0.05 + (zf - 0.03 - zb - 0.05) * t))
    profile.append((yf - 0.3 - 0.14, zf - 0.03 - 0.3))
    cols = 7
    for drop, hint in ((0.0, (0, -0.3, 1)), (0.03, (0, 0.3, -1))):
        verts, uvs, run = [], [], 0.0
        for r, (py, pz) in enumerate(profile):
            if r:
                run += ((py - profile[r - 1][0]) ** 2 + (pz - profile[r - 1][1]) ** 2) ** 0.5
            for c in range(cols + 1):
                px = -1.975 + 3.95 * c / cols
                verts.append((px, py, pz - drop))
                uvs.append((px, run))
        faces = [(r * (cols + 1) + c, r * (cols + 1) + c + 1, (r + 1) * (cols + 1) + c + 1, (r + 1) * (cols + 1) + c)
                 for r in range(len(profile) - 1) for c in range(cols)]
        m.add(verts, faces, cloth, smooth=False, hint=hint, uv=uvs)

    # The goods: baskets of roots, dates, mushrooms and nuts, a tray, three jars.
    top = 0.95
    for bx, by, r, col in ((-1.4, -0.42, 0.3, '#c9a24a'), (-0.75, -0.48, 0.26, '#8a2f24'), (-1.05, 0.1, 0.3, '#6e4a2c'),
                           (-0.2, -0.44, 0.25, '#d8cdb4'), (-0.35, 0.12, 0.3, '#b98a52'), (1.2, -0.42, 0.3, '#c9a24a'), (1.45, 0.12, 0.26, '#8b4a2e')):
        P.basket(m, (bx, by, top), r=r, h=0.22, hexcol=GOODS)
        P.ball(m, (bx, by, top + 0.2), r * 0.8, P.flat(col, scale=14, depth=0.3), n=8, squash=(1, 1, 0.42), rings=4)
    m.box((0.2, -0.62, top), (0.85, -0.28, top + 0.07), wood['X'])
    m.box((0.25, -0.57, top + 0.07), (0.8, -0.33, top + 0.12), P.flat('#6e4a2c', scale=14, depth=0.3))
    P.jar(m, (0.45, 0.16, top), 0.42, body='#c9c0ac', lid='#6a4a3a')
    P.jar(m, (0.85, 0.14, top), 0.36, body='#4a352c', lid='#6a4a3a')
    P.jar(m, (0.65, -0.12, top), 0.3, body='#a39a88', lid='#6a4a3a')

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
