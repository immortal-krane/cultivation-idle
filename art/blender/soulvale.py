"""The Valley of Wailing Souls' colours and parts (docs/map-sheets/soul-valley.md).

The map paints the Nine Star sect's front in pale lilac-grey plaster and dusk-violet stone under
near-black tiles, dark plum pillars, and soul-light, a cold violet glow, in the gate's door and in the
cracks down the valley. Its buildings are painted once in these colours and keep them
(buildingModels.ts, FIXED). The mats carry the same names as Red Dust's (redcity.py), so its storey,
skirt and cap helpers build them too.
"""
import parts as P

RED, RED_DARK = '#4a3a5a', '#2e2438'
PLASTER = '#cfc8d8'
STONE, STONE_DARK = '#6a6280', '#4a4460'
TILE, TILE_DARK, TILE_CAP = '#2e2a3a', '#211e2a', '#433d52'
GOLD = '#a89060'
GLOW, GLOW_DEEP = '#c9a6ff', '#8a5ce0'
ROCK, ROCK_DARK = '#5a526a', '#433d52'


def mats():
    return {
        'red': P.timber(RED),
        'dark': P.timber(RED_DARK),
        'plaster': P.flat(PLASTER),
        'stone': P.stone(1.0, 0.36, hexcol=STONE),
        'stoneFlat': P.flat(STONE_DARK),
        'gold': P.flat(GOLD, scale=6, depth=0.12),
        'tiles': P.tile_mats(tile=TILE, pan=TILE_DARK, cap=TILE_CAP, under=RED_DARK),
        'lacquer': P.flat(RED_DARK),
        'glow': P.flat(GLOW, scale=3, depth=0.05),
        'glowDeep': P.flat(GLOW_DEEP, scale=3, depth=0.05),
    }
