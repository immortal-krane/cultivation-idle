"""Spring couplets: two long red papers with gold characters and a short one across the top, pasted on
a red-lacquered door frame standing on its sill, a paper 'fortune' diamond between."""
import kit
import fparts as F

W, D, H = 1.4, 0.3, 2.0


def strip(n, seed, wide=False):
    c = F.Brush('#b52f25', 512 if wide else 128, 128 if wide else 512)
    for i in range(n):
        if wide:
            c.glyph((i + 0.5) / n, 0.5, 0.17, seed + i, '#e3b23c', weight=0.14)
        else:
            c.glyph(0.5, 1 - (i + 0.5) / n, 0.66, seed + i, '#e3b23c', weight=0.14)
    return c.px


def fortune():
    c = F.Brush('#b52f25', 128, 128)
    c.glyph(0.5, 0.5, 0.6, 77, '#1f1613', weight=0.15)
    return c.px


def build():
    m = kit.Model('couplets')
    frame = F.mat('#6a1f1a')
    # The sill, two door posts and the lintel.
    m.box((-W / 2, -D / 2, 0), (W / 2, D / 2, 0.1), F.mat(F.STONE))
    for sx in (-1, 1):
        m.box((sx * (W / 2 - 0.09) - 0.07, -0.08, 0.1), (sx * (W / 2 - 0.09) + 0.07, 0.08, H - 0.12), frame, skip=('bottom',))
    m.box((-W / 2, -0.1, H - 0.14), (W / 2, 0.1, H), frame)
    # The closed doors behind, dark wood with studs.
    m.box((-W / 2 + 0.16, -0.02, 0.1), (W / 2 - 0.16, 0.02, H - 0.14), F.mat(F.WOOD), skip=('top', 'bottom'))
    gold = F.mat(F.GOLD)
    for sx in (-1, 1):
        for k in range(3):
            m.box((sx * 0.12 - 0.02, -0.035, 0.6 + k * 0.4), (sx * 0.12 + 0.02, -0.02, 0.64 + k * 0.4), gold)
    # The couplets on the posts and the cross banner on the lintel.
    for sx, seed in ((-1, 300), (1, 310)):
        x = sx * (W / 2 - 0.09)
        F.picture_on(m, kit.decal(f'couplet{seed}', '#b52f25', strip(7, seed)), [(x - 0.06, -0.085, 0.3), (x + 0.06, -0.085, 0.3), (x + 0.06, -0.085, H - 0.2), (x - 0.06, -0.085, H - 0.2)], sharp=2.5, hint=(0, -1, 0))
    F.picture_on(m, kit.decal('coupletTop', '#b52f25', strip(4, 320, wide=True)), [(-0.42, -0.105, H - 0.125), (0.42, -0.105, H - 0.125), (0.42, -0.105, H - 0.015), (-0.42, -0.105, H - 0.015)], sharp=2.5, hint=(0, -1, 0))
    # The 'fortune' square, turned on its corner, on the doors.
    s = 0.16
    F.picture_on(m, kit.decal('coupletFortune', '#b52f25', fortune()), [(0, -0.025, 1.1 - s), (s, -0.025, 1.1), (0, -0.025, 1.1 + s), (-s, -0.025, 1.1)], sharp=2.5, hint=(0, -1, 0))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
