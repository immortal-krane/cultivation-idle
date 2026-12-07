"""An immortal's calligraphy: a wide scroll of bold running script, mounted in blue-grey silk with a red
seal, hung in a dark wooden frame."""
import kit
import fparts as F

W, D, H = 1.6, 0.35, 2.0


def scroll():
    c = F.Brush('#5f6b74', 512, 640)
    c.rect(0.07, 0.06, 0.93, 0.94, '#e9dfc6')
    c.rect(0.07, 0.8, 0.93, 0.82, '#5f6b74')
    # Two great characters, and a column of small ones and the seal to the left.
    c.glyph(0.62, 0.62, 0.42, 101, weight=0.16)
    c.glyph(0.62, 0.3, 0.42, 102, weight=0.16)
    for i in range(6):
        c.glyph(0.2, 0.72 - i * 0.075, 0.08, 200 + i, weight=0.12)
    c.rect(0.16, 0.18, 0.25, 0.25, '#b0352a')
    c.rect(0.18, 0.2, 0.23, 0.23, '#e9dfc6')
    return c.px


def build():
    m = kit.Model('calligraphy')
    wood = F.mat(F.LACQUER)
    inner, bar = F.scroll_stand(m, W, D, H, wood)
    x = inner / 2 - 0.08
    F.hanging_scroll(m, -x, x, 0.48, bar - 0.1, -0.02, kit.decal('immortalScroll', '#e9dfc6', scroll()), F.mat(F.WOOD), sharp=1.6)
    cord = F.mat(F.GOLD)
    for sx in (-1, 1):
        m.strut((sx * x * 0.5, -0.012, bar - 0.08), (0, -0.012, bar - 0.005), 0.012, 0.012, cord)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
