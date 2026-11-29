"""The bamboo stilt house, from art/model-refs/buildings/bambooHouse.png.

For jungle and southern wilds: raised a man's height on thick bamboo posts, woven bamboo walls, a
steep palm-thatch roof, a bamboo ladder up to a small front veranda.
"""
from mathutils import Matrix

import kit
import parts as P

BAMBOO, WOVEN, PALM = '#c7a84f', '#c9a55c', '#b3974c'


def build():
    m = kit.Model('bambooHouse')
    cane = P.timber(BAMBOO, depth=0.14)
    woven = kit.stone_blocks('wovenBamboo', WOVEN, P.shade(WOVEN, 0.68), width=0.2, row=0.2, depth=0.14)
    deck, top = 2.0, 4.4
    x, front, wall, back = 3.3, -2.8, -1.2, 2.4

    # Thick bamboo posts; the corner ones run on up to the roof.
    for px in (-3.4, -1.15, 1.15, 3.4):
        for py in (front + 0.15, -0.2, back - 0.05):
            tall = top - 0.05 if abs(px) > 3 and py < 0 or (abs(px) > 3 and py > 2) else deck
            m.lathe([(0, 0), (0.15, 0), (0.15, tall), (0, tall)], cane['Z'], n=8, M=Matrix.Translation((px, py, 0)), sharp_rings=True)

    # The floor, with a pole along each edge.
    m.box((-3.6, front - 0.05, deck - 0.02), (3.6, back + 0.15, deck + 0.14), P.planked(BAMBOO, 0.16))
    for py in (front, back + 0.1):
        m.tube([((-3.85, py, deck + 0.02), 0.13), ((3.85, py, deck + 0.02), 0.13)], cane['X'], n=7, cap_start=True, cap_end=True)

    # Woven walls in a bamboo frame, a dark doorway, a propped window.
    floor = deck + 0.14
    P.shell(m, -x, x, wall, back, floor, top, woven, cane, post=0.1, sill=True, rail=floor + 1.0, posts_x=(-0.75, 0.75))
    dark = P.flat('#2a2018', scale=6, depth=0.2)
    m.box((-0.62, wall - 0.1, floor), (0.62, wall + 0.14, floor + 1.85), dark)
    m.box((1.5, wall - 0.1, floor + 1.12), (2.6, wall + 0.14, floor + 1.75), dark)
    P.panel(m, kit.decal('bambooShutter', WOVEN, P.weave(WOVEN, 6)), (2.05, wall - 0.32, floor + 1.72), 1.15, 0.7, depth=0.04, back=True)

    # The veranda rail, open in the middle for the ladder.
    for a, b in (((-3.45, front + 0.05), (-0.75, front + 0.05)), ((0.75, front + 0.05), (3.45, front + 0.05))):
        P.railing(m, a, b, floor, cane, height=0.8, posts=2, post=0.06)
    for sx in (-1, 1):
        P.railing(m, (sx * 3.45, front + 0.05), (sx * 3.45, wall), floor, cane, height=0.8, posts=1, post=0.06)
    P.ladder(m, (0, front - 1.55, 0), (0, front - 0.02, deck + 0.1), 1.0, cane, rungs=6, rail=0.13)

    # The steep palm roof over house and veranda together.
    cy = (front + back) / 2
    reach, rise = 3.7, 2.5
    eave = P.eave_for(top, back - cy, reach, rise, curve=1.0, thick=0.12)
    palm = P.plain_mats(PALM, under=P.shade(BAMBOO, 0.75), name='palm')
    under = P.roof(m, (4.4, reach), (4.4, 0), eave, eave + rise, palm, sides='FB', at=(0, cy), cover='courses', courses=5, step=0.11,
                   lift=0.0, curve=1.0, thick=0.12, ridge_r=0.09)
    for sx in (-1, 1):
        P.gable(m, sx * x, back - cy, top - 0.02, under, woven, face=sx, M=Matrix.Translation((0, cy, 0)))
    # Crossed poles at each end of the ridge.
    peak = eave + rise
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.tube([((sx * 4.3, cy + sy * 0.6, peak - 0.45), 0.07), ((sx * 4.3, cy - sy * 0.35, peak + 0.4), 0.07)], cane['Z'], n=5, cap_start=True, cap_end=True, side_ref=(1, 0, 0))

    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
