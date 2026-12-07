"""The counter: a long dark lacquered shop counter, its front in framed panels with a red cloth runner, a
pale wooden top with an overhang, an abacus and an account book lying on it."""
import kit
import fparts as F
import parts as P

W, D, H = 2.6, 0.8, 1.0
TOP = 0.95


def panels():
    c = F.Brush('#3a2420', 640, 192)
    for i in range(4):
        x0 = 0.03 + i * 0.2425
        c.frame(x0, 0.1, x0 + 0.21, 0.9, 0.008, '#6b4a2e')
        c.frame(x0 + 0.02, 0.17, x0 + 0.19, 0.83, 0.004, '#c9a24a')
    return c.px


def build():
    m = kit.Model('counter')
    lacquer, top, red = F.mat(F.LACQUER), F.mat('#9a7048', scale=4), F.mat(F.RED, scale=8)
    x, y = W / 2 - 0.05, D / 2 - 0.05
    m.box((-x, -y, 0.06), (x, y, TOP - 0.05), lacquer, skip=('bottom',))
    m.box((-x - 0.02, -y - 0.02, 0), (x + 0.02, y + 0.02, 0.08), F.mat('#2a1a17'))
    F.picture_on(m, kit.decal('counterFront', '#3a2420', panels()), [(-x, -y - 0.005, 0.12), (x, -y - 0.005, 0.12), (x, -y - 0.005, TOP - 0.1), (-x, -y - 0.005, TOP - 0.1)], sharp=1.2, hint=(0, -1, 0))
    m.box((-W / 2, -D / 2, TOP - 0.05), (W / 2, D / 2, TOP), top)
    # The red runner hanging down the front from under the top.
    m.box((-0.6, -y - 0.02, 0.45), (0.6, -y - 0.008, TOP - 0.05), red)
    m.box((-0.62, -y - 0.025, 0.42), (0.62, -y - 0.006, 0.46), F.mat(F.GOLD))
    # An abacus: frame, rods and beads.
    ab, bead = F.mat(F.WOOD), F.mat('#2a1a17')
    ax0, ax1, ay0, ay1 = 0.25, 0.75, -0.2, 0.05
    for (a, b) in (((ax0, ay0), (ax1, ay0 + 0.03)), ((ax0, ay1 - 0.03), (ax1, ay1)), ((ax0, ay0), (ax0 + 0.03, ay1)), ((ax1 - 0.03, ay0), (ax1, ay1))):
        m.box((a[0], a[1], TOP), (b[0], b[1], TOP + 0.04), ab)
    m.box((ax0, -0.08, TOP), (ax1, -0.07, TOP + 0.035), ab)
    for k in range(9):
        rx = ax0 + 0.05 + k * 0.05
        for j, by in enumerate((-0.15, -0.12, -0.04, -0.01)):
            P.ball(m, (rx, by + (0.02 if j == 3 and k % 3 == 0 else 0), TOP + 0.02), 0.016, bead, n=6, rings=3, squash=(1, 0.8, 1))
    # The account book, closed, and a brush.
    m.box((-0.7, -0.15, TOP), (-0.38, 0.08, TOP + 0.035), F.mat('#3f5a7a'))
    m.box((-0.69, -0.14, TOP + 0.002), (-0.39, 0.07, TOP + 0.032), F.mat(F.PAPER), skip=('bottom',))
    P.pole(m, (-0.3, -0.1, TOP + 0.01), (-0.05, -0.05, TOP + 0.01), 0.008, F.mat(F.WOOD), n=5)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
