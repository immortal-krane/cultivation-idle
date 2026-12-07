"""The hanging ward scroll: a long yellow talisman paper in red brushwork, hung in a dark lacquer frame,
three red seals down it and paper tassels at its foot."""
import kit
import fparts as F
import parts as P

W, D, H = 0.9, 0.35, 2.1


def talisman():
    c = F.Brush('#e3cf8a', 256, 640)
    c.frame(0.06, 0.03, 0.94, 0.97, 0.025, F.RED)
    c.rect(0.3, 0.86, 0.7, 0.93, F.RED)
    for i, (y, seed) in enumerate(((0.74, 11), (0.58, 12), (0.42, 13))):
        c.glyph(0.5, y, 0.42, seed, F.RED, weight=0.11)
    # A long running stroke down the foot, as a ward is written in one breath.
    c.stroke([(0.5, 0.3), (0.42, 0.22), (0.58, 0.15), (0.46, 0.07)], 0.05, 0.02, F.RED)
    for y in (0.62, 0.46):
        c.rect(0.74, y, 0.86, y + 0.05, '#b33a2c')
    return c.px


def build():
    m = kit.Model('wardScroll')
    lacquer = F.mat(F.LACQUER)
    inner, bar = F.scroll_stand(m, W, D, H, lacquer)
    paper = kit.decal('wardTalisman', '#e3cf8a', talisman())
    roller = F.mat(F.WOOD)
    x = inner / 2 - 0.08
    top, foot = bar - 0.12, 0.5
    F.hanging_scroll(m, -x, x, foot, top, -0.02, paper, roller)
    # The cord over the crossbar.
    for sx in (-1, 1):
        m.strut((sx * x * 0.7, -0.01, top + 0.02), (0, -0.01, bar - 0.005), 0.012, 0.012, F.mat(F.RED))
    # Paper tassels under the foot.
    tassel = F.mat('#e3cf8a', scale=9)
    for k in range(5):
        tx = -x * 0.7 + k * x * 0.35
        m.box((tx - 0.018, -0.025, foot - 0.26), (tx + 0.018, -0.015, foot - 0.05), tassel)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
