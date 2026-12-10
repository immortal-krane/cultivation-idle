"""Tidewatch Harbour's colours and parts, and the leviathan's bone (docs/map-sheets/leviathan-coast.md).

The map paints the harbour in pale plaster and grey sea-worn stone under slate-blue tiles, red-brown
pillars; the leviathan in old bone, its sockets dark. Its buildings are painted once in these colours
and keep them (buildingModels.ts, FIXED). The mats carry the same names as Red Dust's (redcity.py),
so its storey, skirt and cap helpers build them too.
"""
import parts as P

RED, RED_DARK = '#7a3a2a', '#4e2519'
PLASTER = '#d9d2c0'
STONE, STONE_DARK = '#7d8184', '#5a5e62'
TILE, TILE_DARK, TILE_CAP = '#2f4656', '#22333f', '#45606f'
GOLD = '#b8963c'
BONE, BONE_DARK, SOCKET = '#e4dcc4', '#b9ae92', '#2a2622'
ROCK, ROCK_DARK = '#4a4e52', '#3a3d40'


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
    }


def bone_mats():
    return {
        'bone': P.flat(BONE, scale=3, depth=0.25),
        'boneDark': P.flat(BONE_DARK, scale=3, depth=0.25),
        'socket': P.flat(SOCKET, scale=4, depth=0.1),
    }


def rib(m, mat, x_side, y, top, half_w, foot=-1.2, r=0.55):
    """One rib: from the spine on top, arching out and down into the sand at `half_w` from the middle."""
    s = x_side
    pts = [(0.0, top), (0.35 * half_w, top - 0.04 * top), (0.7 * half_w, top - 0.22 * top), (0.95 * half_w, top - 0.55 * top), (half_w, foot)]
    stations = [((s * x, y, z), r * (1.0 - 0.35 * k / (len(pts) - 1))) for k, (x, z) in enumerate(pts)]
    m.tube(stations, mat, n=6, cap_end=True, side_ref=(0, 1, 0))


def spine(m, M, y0, y1, z0, z1, r0, r1, every=2.2):
    """A run of the spine from y0 to y1, rising or falling from z0 to z1 and narrowing from r0 to r1,
    a vertebra's knob standing on it every `every` metres."""
    m.tube([((0, y0, z0), r0), ((0, y1, z1), r1)], M['boneDark'], n=7, cap_start=True, cap_end=True, side_ref=(1, 0, 0))
    n = max(1, int(abs(y1 - y0) / every))
    for k in range(n + 1):
        t = k / n
        y = y0 + (y1 - y0) * t
        z = z0 + (z1 - z0) * t
        r = r0 + (r1 - r0) * t
        m.taper((0, y), z + r * 0.6, z + r * 2.0, (r * 0.9, r * 1.1), (r * 0.25, r * 0.4), M['bone'])
