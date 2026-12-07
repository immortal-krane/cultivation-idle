"""The spirit field: a raised bed boxed in weathered planks with corner posts, dark tilled soil in two
ridged rows. The room grows the crop in the rows (RoomMode.tsx FieldCrop: sprouts at 0.18 m, at
x of +-0.75 and +-0.25 of the half width, rows at a quarter of the depth either side)."""
import kit
import fparts as F
import parts as P

W, D, H = 2.2, 1.2, 0.3
SOIL_TOP = 0.18


def build():
    m = kit.Model('field')
    plank, post, soil, ridge = F.mat('#7a5a3a', scale=7), F.mat(F.WOOD), F.mat(F.SOIL, scale=9, depth=0.2), F.mat('#4a3524', scale=9, depth=0.2)
    t = 0.07
    # Plank sides (two boards each) and corner posts a little proud.
    for z0, z1 in ((0, 0.14), (0.145, 0.26)):
        for sy in (-1, 1):
            y0, y1 = sorted((sy * D / 2, sy * (D / 2 - t)))
            m.box((-W / 2 + t, y0, z0), (W / 2 - t, y1, z1), plank)
        for sx in (-1, 1):
            x0, x1 = sorted((sx * W / 2, sx * (W / 2 - t)))
            m.box((x0, -D / 2 + t, z0), (x1, D / 2 - t, z1), plank)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * (W / 2 - 0.05), sy * (D / 2 - 0.05)
            m.box((cx - 0.05, cy - 0.05, 0), (cx + 0.05, cy + 0.05, H), post)
    # The soil, and two long ridges where the crop is planted.
    m.box((-W / 2 + t, -D / 2 + t, 0.02), (W / 2 - t, D / 2 - t, SOIL_TOP - 0.03), soil, skip=('bottom',))
    for y in (-D / 4, D / 4):
        m.taper((0, y), SOIL_TOP - 0.035, SOIL_TOP + 0.005, (W - 2 * t - 0.1, 0.3), (W - 2 * t - 0.16, 0.14), ridge, skip=('bottom',))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
