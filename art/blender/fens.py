"""Lampwick's colours and parts, in the Ghostlight Fens (docs/map-sheets/ghostlight-fens.md).

The map paints Lampwick in weathered grey wood and pale lime-washed walls under dark moss-green
tiles, each building upright on its own black piles over the knee-deep fen, lit warm from inside.
Its buildings are painted once in these colours and keep them (buildingModels.ts, FIXED). The mats
carry the same names as Red Dust's (redcity.py), so its storey, skirt and cap helpers build them too.
"""
import parts as P

WOOD, WOOD_DARK, PILE = '#6a6258', '#3e3a34', '#24221f'
PLASTER = '#cfcbbd'
STONE, STONE_DARK = '#6f7a72', '#505a54'
TILE, TILE_DARK, TILE_CAP = '#2f3f34', '#223028', '#41554a'
GOLD = '#a8925a'
GLOW = '#f2c86a'


def mats():
    return {
        'red': P.timber(WOOD),
        'dark': P.timber(WOOD_DARK),
        'pile': P.timber(PILE),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(0.9, 0.34, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'glow': P.flat(GLOW, scale=6, depth=0.02),
        'tiles': P.tile_mats(tile=TILE, pan=TILE_DARK, cap=TILE_CAP, under=WOOD_DARK),
        'lacquer': P.flat(WOOD_DARK),
        'plank': P.planked('#5e564c'),
    }


def piles(m, M, hx, hy, deck, every=2.6, foot=-1.5, rail=True, gap=1.4):
    """A plank deck `hx` by `hy` either side of the middle at height `deck`, on black piles driven
    into the fen bed, a rail round it with a gap in the front (-Y) `gap` wide."""
    nx = max(2, round(2 * hx / every) + 1)
    ny = max(2, round(2 * hy / every) + 1)
    for i in range(nx):
        x = -hx + 0.3 + (2 * hx - 0.6) * i / (nx - 1)
        for j in range(ny):
            y = -hy + 0.3 + (2 * hy - 0.6) * j / (ny - 1)
            if 0 < i < nx - 1 and 0 < j < ny - 1:
                continue
            m.box((x - 0.17, y - 0.17, foot), (x + 0.17, y + 0.17, deck), M['pile']['Z'])
    # Cross beams under the deck, then the boards.
    for j in range(ny):
        y = -hy + 0.3 + (2 * hy - 0.6) * j / (ny - 1)
        m.box((-hx, y - 0.12, deck - 0.3), (hx, y + 0.12, deck - 0.05), M['dark']['X'])
    m.box((-hx, -hy, deck - 0.05), (hx, hy, deck + 0.2), M['plank'])
    if rail:
        top = deck + 1.05
        for x0, y0, x1, y1 in ((-hx + 0.1, hy - 0.1, hx - 0.1, hy - 0.1), (-hx + 0.1, -hy + 0.1, -hx + 0.1, hy - 0.1), (hx - 0.1, -hy + 0.1, hx - 0.1, hy - 0.1),
                               (-hx + 0.1, -hy + 0.1, -gap, -hy + 0.1), (gap, -hy + 0.1, hx - 0.1, -hy + 0.1)):
            m.box((min(x0, x1) - 0.05, min(y0, y1) - 0.05, top - 0.08), (max(x0, x1) + 0.05, max(y0, y1) + 0.05, top), M['dark']['X'])
        for x, y in ((-hx + 0.1, -hy + 0.1), (hx - 0.1, -hy + 0.1), (-hx + 0.1, hy - 0.1), (hx - 0.1, hy - 0.1), (-gap, -hy + 0.1), (gap, -hy + 0.1)):
            m.box((x - 0.07, y - 0.07, deck + 0.2), (x + 0.07, y + 0.07, top), M['dark']['Z'])
    return deck + 0.2


def glow(m, M, w, h, at, face=0):
    """A warm lit window, the light from within: a pane in front of the lattice."""
    P.panel(m, M['glow'], at, w, h, face=face, depth=0.02)
