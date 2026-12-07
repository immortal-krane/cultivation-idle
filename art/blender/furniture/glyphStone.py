"""The glyph stone (roadmap stage 58): a squat dressed-stone block, carved panels on its sides, an iron
plate let into its top with a jade ring round the place a glyph is cut, and a gold chisel and mallet
lying ready."""
import math

import kit
import fparts as F
import parts as P

W, D, H = 1.2, 0.9, 0.95
TOP = 0.8


def plate():
    c = F.Brush('#4a4d52', 512, 384)
    c.frame(0.03, 0.04, 0.97, 0.96, 0.012, '#6a6d72')
    c.disc(0.5, 0.5, 0.3, '#4fbf9f', ring=0.04)
    c.disc(0.5, 0.5, 0.25, '#2f3236')
    c.glyph(0.5, 0.5, 0.3, 700, '#8fe0c8', weight=0.14)
    for k in range(12):
        a = 2 * math.pi * k / 12
        c.disc(0.5 + 0.36 * math.cos(a), 0.5 + 0.36 * math.sin(a) * 512 / 384, 0.012, '#c9a24a')
    return c.px


def build():
    m = kit.Model('glyphStone')
    stone = P.stone(width=0.6, row=0.25)
    carved = kit.decal('glyphStoneSide', P.STONE, P.carved(P.STONE))
    # A plinth and the block, its top a little smaller.
    m.box((-W / 2, -D / 2, 0), (W / 2, D / 2, 0.08), stone)
    m.taper((0, 0), 0.08, TOP, (W - 0.08, D - 0.08), (W - 0.16, D - 0.14), stone)
    # Carved panels on the front and the sides.
    P.panel(m, carved, (0, -(D - 0.1) / 2 + 0.005, 0.44), 0.7, 0.45, face=0, depth=0.02)
    for face, sx in ((90, 1), (-90, -1)):
        P.panel(m, carved, (sx * ((W - 0.11) / 2 - 0.005), 0, 0.44), 0.5, 0.45, face=face, depth=0.02)
    # The iron plate with its jade ring and glyph.
    m.box((-0.5, -0.36, TOP), (0.5, 0.36, TOP + 0.04), F.mat(F.IRON))
    F.picture_on(m, kit.decal('glyphPlate', '#4a4d52', plate()), [(-0.47, -0.33, TOP + 0.041), (0.47, -0.33, TOP + 0.041), (0.47, 0.33, TOP + 0.041), (-0.47, 0.33, TOP + 0.041)], sharp=2, hint=kit.UP)
    # The chisel and the mallet.
    gold, wood = F.mat(F.GOLD), F.mat(F.WOOD)
    P.pole(m, (0.3, 0.2, TOP + 0.06), (0.45, 0.05, TOP + 0.06), 0.015, gold, n=6)
    m.box((0.27, 0.19, TOP + 0.045), (0.32, 0.25, TOP + 0.075), wood)
    P.pole(m, (-0.42, 0.25, TOP + 0.06), (-0.22, 0.2, TOP + 0.06), 0.014, wood, n=6)
    m.box((-0.46, 0.21, TOP + 0.04), (-0.4, 0.31, TOP + 0.1), wood)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
