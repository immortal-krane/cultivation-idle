"""The rug: a deep red woven rug with a gold key-fret border, a round medallion of a flower in the middle
and cloud scrolls in its corners, a dark fringe at each short end. It lies flat (2 cm)."""
import math

import kit
import fparts as F

W, D, H = 4.0, 2.8, 0.02


def weave():
    c = F.Brush('#8f2b22', 800, 560)
    c.frame(0.02, 0.03, 0.98, 0.97, 0.035, '#c9a24a')
    c.frame(0.065, 0.095, 0.935, 0.905, 0.008, '#c9a24a')
    # The key fret in the border: small hooks round it.
    for i in range(32):
        x = 0.04 + i * 0.03
        for y in (0.045, 0.935):
            c.rect(x, y, x + 0.016, y + 0.02, '#6e1f19')
    for i in range(22):
        y = 0.06 + i * 0.04
        for x in (0.026, 0.958):
            c.rect(x, y, x + 0.016, y + 0.022, '#6e1f19')
    # The medallion: rings and a flower of eight petals.
    c.disc(0.5, 0.5, 0.17, '#c9a24a').disc(0.5, 0.5, 0.16, '#1f3f5f').disc(0.5, 0.5, 0.12, '#c9a24a', ring=0.006)
    for k in range(8):
        a = 2 * math.pi * k / 8
        c.disc(0.5 + 0.065 * math.cos(a), 0.5 + 0.065 * math.sin(a) * 800 / 560, 0.035, '#e7d9b4')
    c.disc(0.5, 0.5, 0.03, '#c9a24a')
    # Cloud scrolls in the corners.
    for cx, cy in ((0.16, 0.22), (0.84, 0.22), (0.16, 0.78), (0.84, 0.78)):
        for dx, r in ((-0.03, 0.03), (0.0, 0.04), (0.035, 0.028)):
            c.disc(cx + dx, cy, r, '#c9a24a', ring=0.007)
    return c.px


def build():
    m = kit.Model('rug')
    face = kit.decal('rugWeave', '#8f2b22', weave())
    x, y = W / 2 - 0.12, D / 2
    F.picture_on(m, face, [(-x, -y, H), (x, -y, H), (x, y, H), (-x, y, H)], sharp=0.4, hint=kit.UP)
    m.box((-x, -y, 0), (x, y, H - 0.001), F.mat('#6e1f19'), skip=('top', 'bottom'))
    # The fringe at each short end.
    fringe = F.mat('#e7d9b4', scale=12)
    for sx in (-1, 1):
        m.box((sx * x if sx > 0 else -W / 2, -y + 0.05, 0), (W / 2 if sx > 0 else -x, y - 0.05, 0.008), fringe)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
