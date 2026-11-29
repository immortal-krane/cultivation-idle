"""The stone memorial archway, from art/model-refs/buildings/memorialArch.png.

A paifang over a road: four square stone pillars making three openings, the middle one tallest,
stone beams, small tiled stone roofs, and a blank panel in the middle where words would be carved.
The middle opening is wide enough for a street: people pass two abreast under it.
"""
import kit
import parts as P

PALE = '#9d9b96'


def build():
    m = kit.Model('memorialArch')
    stone, dark = P.flat(PALE, scale=1.6, depth=0.1), P.flat(P.shade(PALE, 0.86), scale=1.6, depth=0.1)
    tiles = P.tile_mats(tile='#807e79', pan='#5f5d59', cap='#8c8a85', under=P.shade(PALE, 0.8), fascia=PALE)
    inner, outer, d = 2.6, 5.0, 0.3

    def pillar(x, height):
        m.box((x - 0.55, -0.55, 0), (x + 0.55, 0.55, 0.28), dark, skip=('bottom',))
        m.box((x - 0.45, -0.45, 0.27), (x + 0.45, 0.45, 0.8), stone)
        m.box((x - 0.5, -0.5, 0.79), (x + 0.5, 0.5, 0.95), dark)
        m.box((x - d, -d, 0.94), (x + d, d, height), stone)
        m.box((x - d - 0.07, -d - 0.07, height - 0.02), (x + d + 0.07, d + 0.07, height + 0.2), dark)

    for sx in (-1, 1):
        pillar(sx * inner, 5.2)
        pillar(sx * outer, 3.75)

    # The middle span: a beam, the blank panel, a top beam, and its roof.
    m.box((-inner, -0.24, 3.55), (inner, 0.24, 4.05), stone)
    m.box((-inner, -0.2, 4.04), (inner, 0.2, 5.0), dark)
    blank = kit.decal('archPanel', PALE, P.carved(PALE))
    for face in (0, 180):
        P.panel(m, blank, (0, -0.2 if face == 0 else 0.2, 4.52), 4.4, 0.8, face=face, depth=0.04, sharp=1.2)
    m.box((-inner - 0.3, -0.27, 4.99), (inner + 0.3, 0.27, 5.3), stone)
    for bx in (-1.95, -0.65, 0.65, 1.95):
        m.box((bx - 0.14, -0.4, 5.29), (bx + 0.14, 0.4, 5.5), dark)
    under = P.roof(m, (3.6, 0.95), (3.6, 0), 5.5, 6.1, tiles, sides='FB', lift=0.3, row_gap=0.3, tile_len=0.34, tile_r=0.08)
    for sx in (-1, 1):
        P.gable(m, sx * 3.3, 0.5, 5.48, under, dark, face=sx)
        # A corbel under the beam, against the pillar.
        x0, x1 = sorted((sx * (inner - 0.28), sx * (inner - 0.8)))
        m.box((x0, -0.2, 3.3), (x1, 0.2, 3.56), dark)

    # The side spans, lower.
    for sx in (-1, 1):
        cx = sx * (inner + outer) / 2
        x0, x1 = sorted((sx * inner, sx * outer))
        m.box((x0, -0.22, 2.75), (x1, 0.22, 3.2), stone)
        m.box((x0, -0.18, 3.19), (x1, 0.18, 3.62), dark)
        m.box((x0 - (0.3 if sx < 0 else 0.0), -0.25, 3.61), (x1 + (0.3 if sx > 0 else 0.0), 0.25, 3.85), stone)
        for bx in (cx - 0.6, cx + 0.6):
            m.box((bx - 0.12, -0.36, 3.84), (bx + 0.12, 0.36, 4.02), dark)
        u2 = P.roof(m, (1.75, 0.85), (1.75, 0), 4.02, 4.55, tiles, sides='FB', at=(cx, 0), lift=0.26, row_gap=0.3, tile_len=0.34, tile_r=0.08)
        for s2 in (-1, 1):
            P.gable(m, cx + s2 * 1.5, 0.45, 4.0, u2, dark, face=s2)

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
