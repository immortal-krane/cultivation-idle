"""A war banner of the Way of Banners on the Fallen Battlefield (docs/map-sheets/fallen-battlefield.md,
"Changed after your notes", 4): a long red cloth hanging from a crossbar on a tall dark pole, a gilt
spearhead on top, the pole set in a block of stone. They stand in pairs up the way to the Giant's Hand.

About 9 m tall; the cloth faces -Y.
"""
import math

import kit
import parts as P

RED, RED_DARK, POLE, STONE, GOLD = '#a3281e', '#6e1c16', '#2e2622', '#8a8378', '#c9a13c'


def build():
    m = kit.Model('warBanner')
    pole = P.flat(POLE, name='bannerPole', scale=5, depth=0.08)
    stone = P.stone(0.6, 0.25, hexcol=STONE)
    red = P.flat(RED, name='bannerRed', scale=3, depth=0.1, bands=True)
    dark = P.flat(RED_DARK, name='bannerRedDark', scale=3, depth=0.1)
    gold = P.flat(GOLD, name='bannerGold', scale=6, depth=0.12)
    m.box((-0.7, -0.7, 0), (0.7, 0.7, 0.6), stone, skip=('bottom',))
    m.lathe([(0, 0.6), (0.12, 0.6), (0.1, 8.6), (0, 8.6)], pole, n=8)
    m.lathe([(0, 8.6), (0.16, 8.6), (0, 9.3)], gold, n=6, smooth=False)
    m.box((-0.95, -0.08, 8.0), (0.95, 0.08, 8.18), pole)
    for x in (-0.95, 0.95):
        P.ball(m, (x, 0, 8.09), 0.13, gold, n=6, rings=3)
    # The cloth: a long panel with a gentle ripple.
    w, top, bot = 0.85, 7.95, 3.2
    verts, faces = [], []
    rows = 10
    for j in range(rows + 1):
        z = top - (top - bot) * j / rows
        ripple = 0.12 * math.sin(j * 1.3)
        verts += [(-w, -0.14 + ripple, z), (w, -0.14 - ripple, z)]
    for j in range(rows):
        a = 2 * j
        faces.append((a, a + 1, a + 3, a + 2))
    m.add(verts, faces, red, smooth=True, hint=(0, -1, 0))
    back = [(x, y + 0.04, z) for x, y, z in verts]
    m.add(back, [tuple(reversed(f)) for f in faces], dark, smooth=True, hint=(0, 1, 0))
    # A gilt band across the cloth's head.
    m.box((-w - 0.02, -0.24, top - 0.55), (w + 0.02, -0.06, top - 0.35), gold)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
