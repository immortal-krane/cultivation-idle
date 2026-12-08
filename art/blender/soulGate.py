"""The Gate of Wailing, the Nine Star sect's front gate (docs/map-sheets/soul-valley.md, 1): about 20 m
wide, 8 m deep and 16 m tall, closing the long sightline up the valley.

A dusk-violet stone body with a tall round arch, the arch's door-frame lit with soul-light, a gallery
storey over it, two tiers of near-black tiled roof, a gilt finial on the ridge. The front faces -Y;
the way through runs along Y, about 8.4 m wide between the stone.
"""
import kit
import parts as P
import redcity as C
import soulvale as S
import frosthold as F

HW, HD, BODY, WAY, SPRING = 10.0, 4.0, 8.4, 4.2, 5.6


def build():
    m = kit.Model('soulGate')
    M = S.mats()
    F.gate_body(m, M, HW, HD, BODY, WAY, SPRING)
    # Soul-light round the door: glowing jambs and a band over the arch, front and back.
    for y in (-HD - 0.05, HD + 0.05):
        for s in (-1, 1):
            m.box((s * WAY - 0.25, y - 0.05, 0), (s * WAY + 0.25, y + 0.05, SPRING), M['glow'])
        m.box((-WAY - 0.25, y - 0.05, SPRING + 2.6), (WAY + 0.25, y + 0.05, SPRING + 3.0), M['glow'])
    # The lower roof all round the body.
    eave = BODY + 0.2
    P.roof(m, (HW + 1.4, HD + 1.4), (HW - 3.5, 0.6), eave, eave + 1.6, M['tiles'], lift=0.4, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.3)
    # The gallery storey over it, and the top roof with a gilt finial on its ridge.
    C.storey(m, M, 6.0, 2.6, eave + 1.2, eave + 4.4, door_w=0, name='soulGateGallery', rail=True, windows=3)
    top = eave + 4.4
    P.roof(m, (7.6, 4.2), (4.0, 0.3), top, top + 2.6, M['tiles'], lift=0.5, row_gap=0.7, tile_r=0.1, tile_len=0.9, lapped=False, horn=1.5)
    for x in (-4.0, 0.0, 4.0):
        P.ball(m, (x, 0, top + 2.75), 0.28 if x else 0.4, M['gold'])
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
