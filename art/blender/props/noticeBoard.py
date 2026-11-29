"""A village notice board, from art/model-refs/props/noticeBoard.png: a wide timber board on two posts under
a small tiled roof, a few blank sheets pinned to it."""
import kit
import parts as P


def sheets():
    """The board with its pinned papers: no writing, the game has none to give."""
    c = P.Canvas(P.WOOD, 512, 320)
    c.grain(0.08, across=False)
    c.frame(0, 0, 1, 1, 0.018, P.shade(P.WOOD, 0.62))
    for x0, y0, x1, y1 in ((0.08, 0.3, 0.3, 0.86), (0.36, 0.18, 0.6, 0.7), (0.66, 0.34, 0.9, 0.88), (0.4, 0.74, 0.56, 0.92)):
        c.rect(x0, y0, x1, y1, '#e6dcc0')
        c.disc((x0 + x1) / 2, y1 - 0.035, 0.008, '#8a2e1e')
    return c.px


def build():
    m = kit.Model('noticeBoard')
    wood = P.timber(P.WOOD_DARK)
    for sx in (-1, 1):
        m.box((sx * 0.95 - 0.07, -0.07, 0), (sx * 0.95 + 0.07, 0.07, 2.45), wood['Z'], skip=('bottom',))
        m.box((sx * 0.95 - 0.09, -0.35, 0), (sx * 0.95 + 0.09, 0.35, 0.12), wood['Y'], skip=('bottom',))
    m.box((-0.9, -0.04, 1.05), (0.9, 0.04, 2.2), wood['X'])
    board = kit.decal('noticeSheets', P.WOOD, sheets())
    for face, y in ((0, -0.04), (180, 0.04)):
        P.panel(m, board, (0, y, 1.625), 1.76, 1.1, face=face, depth=0.02, sharp=1.4)
    m.box((-1.1, -0.06, 2.38), (1.1, 0.06, 2.5), wood['X'])
    under = P.roof(m, (1.3, 0.5), (1.3, 0), 2.5, 2.82, P.tile_mats(under=P.WOOD_DARK, fascia=P.WOOD), sides='FB', lift=0.08,
                   row_gap=0.26, tile_r=0.07, tile_len=0.3, ridge_r=0.07, horns=False)
    for sx in (-1, 1):
        P.gable(m, sx * 1.05, 0.2, 2.48, under, P.timber(P.WOOD)['Y'], face=sx, thick=0.06)
    return m.finish()


obj, tris = build()
result = {'object': obj.name, 'triangles': tris, 'size': [round(d, 2) for d in obj.dimensions]}
