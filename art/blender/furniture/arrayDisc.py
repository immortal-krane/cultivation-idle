"""The array circle: a great round slab of dark stone let into the floor, inlaid in gold with the eight
trigrams round a ring of runes, and a jade disc at its heart. It lies flat (5 cm)."""
import math

import kit
import fparts as F

R, H = 1.6, 0.05


def inlay():
    c = F.Brush('#2c2a2e', 1024, 1024)
    gold, jade = '#c9a24a', '#4fbf9f'
    c.disc(0.5, 0.5, 0.49, gold, ring=0.012)
    c.disc(0.5, 0.5, 0.45, gold, ring=0.006)
    c.disc(0.5, 0.5, 0.33, gold, ring=0.008)
    c.disc(0.5, 0.5, 0.2, gold, ring=0.006)
    c.disc(0.5, 0.5, 0.12, jade)
    c.disc(0.5, 0.5, 0.06, '#2c2a2e', ring=0.012)
    # The eight trigrams between the outer rings: three bars each, some broken.
    rng = [0b111, 0b000, 0b001, 0b110, 0b010, 0b101, 0b100, 0b011]
    for k, bits in enumerate(rng):
        a = 2 * math.pi * k / 8
        cx, cy = 0.5 + 0.39 * math.cos(a), 0.5 + 0.39 * math.sin(a)
        tx, ty = -math.sin(a), math.cos(a)
        for j in range(3):
            r = 0.39 - 0.03 + j * 0.03
            px, py = 0.5 + r * math.cos(a), 0.5 + r * math.sin(a)
            half = 0.05
            if bits >> j & 1:
                c.stroke([(px - tx * half, py - ty * half), (px + tx * half, py + ty * half)], 0.012, hexcol=gold)
            else:
                for s in (-1, 1):
                    c.stroke([(px + s * tx * half, py + s * ty * half), (px + s * tx * 0.012, py + s * ty * 0.012)], 0.012, hexcol=gold)
    # A ring of rune marks between the middle rings.
    for k in range(24):
        a = 2 * math.pi * (k + 0.5) / 24
        px, py = 0.5 + 0.265 * math.cos(a), 0.5 + 0.265 * math.sin(a)
        c.glyph(px, py, 0.045, 600 + k, gold, weight=0.14)
    # Spokes from the heart to the inner ring.
    for k in range(8):
        a = 2 * math.pi * (k + 0.5) / 8
        c.stroke([(0.5 + 0.13 * math.cos(a), 0.5 + 0.13 * math.sin(a)), (0.5 + 0.19 * math.cos(a), 0.5 + 0.19 * math.sin(a))], 0.006, hexcol=jade)
    return c.px


def build():
    m = kit.Model('arrayDisc')
    F.disc_picture(m, kit.decal('arrayInlay', '#2c2a2e', inlay()), R - 0.01, H, n=64, sharp=0.5)
    m.lathe([(R - 0.01, H), (R, H - 0.01), (R, 0)], F.mat('#2c2a2e'), n=64, sharp_rings=True, hint=lambda c: (c.x, c.y, 0))
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
