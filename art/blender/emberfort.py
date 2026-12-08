"""Cinderforge's colours and parts, shared by the fortress's buildings (docs/map-sheets/ember-wastes.md).

The map paints the fortress in black stone lit from inside: fire in its windows and arches, the
undersides of its dark tiled roofs glowing orange, red-lacquered pillars on its upper storeys, dull
gilt on the finials. Its buildings are painted once in these colours and keep them
(buildingModels.ts, FIXED).
"""
import kit
import parts as P

STONE, STONE_DARK = '#3d3836', '#2a2625'
EMBER, EMBER_DEEP = '#ff7a22', '#d0481a'
RED, RED_DARK = '#7a2418', '#4e1812'
TILE, TILE_PAN, TILE_CAP = '#2a2729', '#1c1a1c', '#3a3638'
GOLD = '#b8893a'


def mats():
    """The fortress's materials, by name. (The redcity helpers read 'tiles' and 'gold' from here too.)"""
    return {
        'stone': P.stone(1.0, 0.36, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'red': P.timber(RED),
        'dark': P.timber(RED_DARK),
        'ember': P.flat(EMBER, scale=4, depth=0.05),
        'emberDeep': P.flat(EMBER_DEEP),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile=TILE, pan=TILE_PAN, cap=TILE_CAP, under=EMBER_DEEP),
    }


def window(name):
    """A window with fire behind it: dark bars over the glow."""
    return kit.decal(name, EMBER, P.bars(3, STONE_DARK, behind=EMBER))


def windows(m, name, hx, hy, z, w, h, along=(0.0,), sides=(0, 90, 180, -90)):
    """Lit windows on a block `hx` by `hy` either side of its middle, at height `z`, each `w` by `h`;
    `along` places them across each face, as fractions of its half-width."""
    win = window(name)
    for face in sides:
        half = hx if face in (0, 180) else hy
        out = hy if face in (0, 180) else hx
        for f in along:
            t = f * half
            if face == 0:
                P.panel(m, win, (t, -out - 0.03, z), w, h)
            elif face == 180:
                P.panel(m, win, (t, out + 0.03, z), w, h, face=180)
            elif face == 90:
                P.panel(m, win, (out + 0.03, t, z), w, h, face=90)
            else:
                P.panel(m, win, (-out - 0.03, t, z), w, h, face=-90)


def battlement(m, M, hx, hy, z, merlon=0.9, gap=0.9, thick=0.45, h=0.6):
    """A parapet round a block's flat top, `hx` by `hy` either side of its middle, merlons on it."""
    for s in (-1, 1):
        m.box((-hx, s * hy - thick, z), (hx, s * hy + thick, z + 0.55), M['stone'])
        m.box((s * hx - thick, -hy, z), (s * hx + thick, hy, z + 0.55), M['stone'])
    step = merlon + gap
    for s in (-1, 1):
        n = int((2 * hx) // step)
        x0 = -n * step / 2 + step / 2
        for i in range(n):
            x = x0 + i * step
            m.box((x - merlon / 2, s * hy - thick, z + 0.55), (x + merlon / 2, s * hy + thick, z + 0.55 + h), M['stone'])
        n = int((2 * hy) // step)
        y0 = -n * step / 2 + step / 2
        for i in range(n):
            y = y0 + i * step
            m.box((s * hx - thick, y - merlon / 2, z + 0.55), (s * hx + thick, y + merlon / 2, z + 0.55 + h), M['stone'])


def lit_storey(m, M, hx, hy, z0, z1, name):
    """A storey of red pillars with fire showing between them, as the keep's and towers' tops are painted."""
    posts = tuple(hx * f for f in (-0.5, 0.5)) if hx > 3 else ()
    side = tuple(hy * f for f in (-0.5, 0.5)) if hy > 3 else ()
    P.shell(m, -hx, hx, -hy, hy, z0, z1, M['ember'], M['red'], post=0.24, round_posts=False, rail=z0 + 0.9, posts_x=posts, posts_y=side)
