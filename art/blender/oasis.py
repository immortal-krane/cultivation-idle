"""Ninewells Oasis's colours and parts (docs/map-sheets/mirage-sands.md).

The map paints the oasis in warm sandstone and mud brick under roofs of green-blue glazed tiles, red
lacquered pillars, gilt finials; the ruins out in the dunes in the same stone, sand-worn. Its
buildings are painted once in these colours and keep them (buildingModels.ts, FIXED). The mats carry
the same names as Red Dust's (redcity.py), so its storey, skirt and cap helpers build them too.
"""
import parts as P

RED, RED_DARK = '#a2412a', '#6c2c1e'
PLASTER = '#eadbb8'
STONE, STONE_DARK = '#c9a46a', '#a07f4c'
TILE, TILE_DARK, TILE_CAP = '#3d7c76', '#2a5853', '#529690'
GOLD = '#c9a13c'
SAND = '#dcc28a'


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
        'sand': P.flat(SAND, scale=2, depth=0.3),
        'wood': P.timber('#7a5a3a'),
    }
