"""A crack of soul-light in the ground of the Valley of Wailing Souls (docs/map-sheets/soul-valley.md,
5): about 9 m long and 1.5 m across, jagged, its depths glowing violet; you walk over it. Its sides
run down below the ground, so on a slope neither end shows a gap.
"""
import math

import kit
import parts as P
import soulvale as S


def build():
    m = kit.Model('soulCrack')
    glow = P.flat(S.GLOW, scale=3, depth=0.05)
    deep = P.flat(S.GLOW_DEEP, scale=3, depth=0.05)
    lip = P.flat('#2b2533', scale=3, depth=0.3)
    # The crack's line: a zigzag along Y, wider in the middle.
    n = 9
    pts = [(0.45 * math.sin(k * 2.1) * (1 if k % 2 else -1), -4.5 + 9.0 * k / n) for k in range(n + 1)]
    for k in range(n):
        (x0, y0), (x1, y1) = pts[k], pts[k + 1]
        w0 = 0.25 + 0.45 * math.sin(math.pi * k / n)
        w1 = 0.25 + 0.45 * math.sin(math.pi * (k + 1) / n)
        # The glowing floor, a little down, and the dark lips either side, sloping into it.
        m.add([(x0 - w0, y0, -0.15), (x0 + w0, y0, -0.15), (x1 + w1, y1, -0.15), (x1 - w1, y1, -0.15)], [(0, 1, 2, 3)], glow, smooth=False, hint=(0, 0, 1))
        m.add([(x0 - w0 * 0.4, y0, -0.12), (x0 + w0 * 0.4, y0, -0.12), (x1 + w1 * 0.4, y1, -0.12), (x1 - w1 * 0.4, y1, -0.12)], [(0, 1, 2, 3)], deep, smooth=False, hint=(0, 0, 1))
        for s in (-1, 1):
            a0, a1 = x0 + s * w0, x1 + s * w1
            b0, b1 = x0 + s * (w0 + 0.35), x1 + s * (w1 + 0.35)
            m.add([(a0, y0, -0.15), (a1, y1, -0.15), (b1, y1, 0.06), (b0, y0, 0.06)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], lip, smooth=False, hint=(0, 0, 1))
            m.add([(b0, y0, 0.06), (b1, y1, 0.06), (b1, y1, -0.8), (b0, y0, -0.8)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], lip, smooth=False)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
