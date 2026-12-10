"""The fallen sect's castle on the Kunlun plateau (docs/map-sheets/kunlun.md): its colours and parts.

The map paints it in old weathered stone, buff and grey, under dark tiled roofs gone green with age,
its red lacquer faded. Its buildings are painted once in these colours and keep them
(buildingModels.ts, FIXED). The mats carry the same names as Red Dust's (redcity.py), so its storey,
skirt and cap helpers build them too.
"""
import kit
import parts as P

RED, RED_DARK = '#7e3a2c', '#56291f'
PLASTER = '#d9d0bc'
STONE, STONE_DARK = '#9a917f', '#74705f'
SLATE, SLATE_DARK, SLATE_CAP = '#3f4a44', '#2b332f', '#55615a'
GOLD = '#a88a44'
LANTERN = '#a8432e'


def mats():
    return {
        'red': P.timber(RED),
        'dark': P.timber(RED_DARK),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(1.1, 0.4, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile=SLATE, pan=SLATE_DARK, cap=SLATE_CAP, under=RED_DARK),
        'lacquer': P.flat(RED_DARK),
        'moss': P.flat('#5a6a3a', scale=3, depth=0.2),
    }


def ruined_battlement(m, M, hx, hy, z, merlon=0.8, gap=0.8, thick=0.4, h=0.7, missing=(3, 7, 8, 13)):
    """A parapet round a flat top, some of its merlons fallen (`missing`, counted round it)."""
    for s in (-1, 1):
        m.box((-hx, s * hy - thick, z), (hx, s * hy + thick, z + 0.5), M['stone'])
        m.box((s * hx - thick, -hy, z), (s * hx + thick, hy, z + 0.5), M['stone'])
    step = merlon + gap
    k = 0
    for s in (-1, 1):
        for half, along_x in ((hx, True), (hy, False)):
            n = int((2 * half) // step)
            t0 = -n * step / 2 + step / 2
            for i in range(n):
                k += 1
                if k in missing:
                    continue
                t = t0 + i * step
                if along_x:
                    m.box((t - merlon / 2, s * hy - thick, z + 0.5), (t + merlon / 2, s * hy + thick, z + 0.5 + h), M['stone'])
                else:
                    m.box((s * hx - thick, t - merlon / 2, z + 0.5), (s * hx + thick, t + merlon / 2, z + 0.5 + h), M['stone'])
